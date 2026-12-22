/* Private V1 storage. Never opens or mutates the historical pilot database. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const NAME='wardrobe-v1-local', VERSION=1, KEY='wardrobe';
// IndexedDB database/object-store version remains 1. This separate record
// compatibility marker protects prepared photos and compact-only capacity from older readers.
const LEGACY_RECORD=1,PREPARED_RECORD=2,COMPACT_RECORD=3,FEEDBACK_RECORD=4,VISION_RECORD=5;
function envelope(data=W.empty(),revision=0,previousVersion=LEGACY_RECORD,requiresCompact=false){
 W.validate(data);
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Invalid storage revision.');
 return {version:previousVersion===VISION_RECORD||W.requiresVisionReader(data)?VISION_RECORD:previousVersion===FEEDBACK_RECORD||W.requiresFeedbackReader(data)?FEEDBACK_RECORD:previousVersion===COMPACT_RECORD||requiresCompact?COMPACT_RECORD:previousVersion===PREPARED_RECORD||W.requiresPreparedReader(data)?PREPARED_RECORD:LEGACY_RECORD,revision,data};
}
function check(record){
 if(!record||![LEGACY_RECORD,PREPARED_RECORD,COMPACT_RECORD,FEEDBACK_RECORD,VISION_RECORD].includes(record.version)||!Number.isSafeInteger(record.revision)||record.revision<0)throw Error('Missing or unsupported local wardrobe record. No data was reset.');
 return envelope(W.migrate(record.data),record.revision,record.version);
}
// Preserve photo identity when cloning metadata. In particular, do not
// repeatedly structured-clone browser-backed Blob handles before reading them.
function photoSlots(data){
 const slots=[],add=(g,scope)=>{slots.push([g,'photo',scope==='closet'?'original':'history']);if(g.photoView)slots.push([g.photoView,'image',scope==='closet'?'prepared':'history']);};
 data.items.forEach(g=>add(g,'closet'));
 for(const look of [...data.looks,...data.worn]){slots.push([look,'photo','history']);look.items.forEach(g=>add(g,'history'));}
 return slots;
}
function cloneDraft(data){
 const garment=g=>{
  const {photo,photoView,...metadata}=g,copy={...W.clone(metadata),photo};
  if(photoView!==undefined){const {image,...frame}=photoView;copy.photoView={...W.clone(frame),image};}
  return copy;
 };
 const look=s=>{const {photo,items,...metadata}=s;return {...W.clone(metadata),photo,items:items.map(garment)};};
 const {items,looks,worn,...metadata}=data;
 return {...W.clone(metadata),items:items.map(garment),looks:looks.map(look),worn:worn.map(look)};
}
// Copy readable bytes into independent memory before writing a whole-record
// revision. The persisted schema and Blob representation are unchanged.
// Match identical content within a pass to bound memory for repeated history.
// An unreadable legacy image remains referenced on read, so records can still
// be inspected and an explicitly chosen valid backup can replace them.
async function materialize(data,owned,{strict}){
 const copy=cloneDraft(data),seen=new WeakMap(),content=new Map();
 for(const [g,k] of photoSlots(copy)){
  const blob=g[k];if(blob===null)continue;
  if(seen.has(blob)){g[k]=seen.get(blob);continue;}
  let ready;
  try{
   const bytes=new Uint8Array(await blob.arrayBuffer());
   if(!bytes.length||bytes.length!==blob.size)throw Error('Incomplete photo bytes.');
   if(owned.has(blob))ready=blob;
   else{
    // SHA-256 is available on this secure local app. Compare exact bytes as
    // well before sharing one immutable Blob between historical records.
    const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    const key=blob.type+':'+blob.size+':'+hash;
    ready=content.get(key);
    if(ready){
     const prior=new Uint8Array(await ready.arrayBuffer());
     if(prior.length!==bytes.length||!prior.every((n,i)=>n===bytes[i]))throw Error('Photo byte mismatch.');
    }else{ready=new Blob([bytes],{type:blob.type});content.set(key,ready);}
    owned.add(ready);
   }
  }catch(e){
   if(strict)throw Error('A garment or outfit photo could not be read completely. No changes saved. Keep your existing private backup and original photos.');
   ready=blob;
  }
  seen.set(blob,ready);g[k]=ready;
 }
 return copy;
}
// Diagnostic only. Inspect a fresh durable snapshot, not projected preview URLs
// or materialized in-memory copies. Never write, decode more than one image
// concurrently, or expose photo names, hashes, bytes or personal metadata.
async function inspectPhotos(data,{signal,timeout=5000,decode,onProgress=()=>{}}={}){
 const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
 const slots=photoSlots(data).filter(([g,k])=>g[k]!==null);
 const report={total:slots.length,checked:0,complete:true,groups:{}};
 for(const g of ['original','prepared','history'])report.groups[g]={readable:0,unreadable:0,undecodable:0};
 const seen=new WeakMap(),cancelled=()=>{if(signal?.aborted)throw Error('Photo check cancelled.');};
 cancelled();
 for(const [g,k,scope] of slots){
  const blob=g[k];let result=seen.get(blob);
  if(!result){
   let bytes;
   try{
    bytes=await P.runPhotoTask(()=>blob.arrayBuffer(),{signal,timeout});
    if(!bytes.byteLength||bytes.byteLength!==blob.size)throw Error('Incomplete bytes.');
   }catch(e){
    cancelled();
    if(e?.code==='photo-timeout'){report.complete=false;break;}
    result='unreadable';
   }
   if(!result){
    try{
     // Independent copy: a stale browser URL does not count as missing bytes.
     const copy=new Blob([bytes],{type:blob.type});
     await P.runPhotoTask(()=> (decode||P.browserDecode)(copy,{signal,timeout}),{signal,timeout});
     result='readable';
    }catch(e){
     cancelled();
     if(e?.code==='photo-timeout'){report.complete=false;break;}
     result='undecodable';
    }
   }
   bytes=null;
   seen.set(blob,result);
  }
  cancelled();report.groups[scope][result]++;report.checked++;
  onProgress({checked:report.checked,total:report.total});
 }
 cancelled();return report;
}
// Validate from a fresh readonly transaction, never from the returned write
// object or card URLs. Compare exact bytes across every logical photo slot.
// Verification occurs after commit, so an error cannot claim rollback.
async function verifySavedPhotos(expected,actual,{timeout=5000}={}){
 const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
 if(expected.revision!==actual.revision||expected.version!==actual.version)throw Error('Saved revision changed before photo verification.');
 const left=photoSlots(expected.data),right=photoSlots(actual.data),seen=new WeakMap();
 if(left.length!==right.length)throw Error('Saved photo references differ.');
 for(let i=0;i<left.length;i++){
  const [a,k,scope]=left[i],[b,j,other]=right[i],x=a[k],y=b[j];
  if(k!==j||scope!==other||(x===null)!==(y===null))throw Error('Saved photo references differ.');
  if(x===null)continue;
  if(x.type!==y.type||x.size!==y.size)throw Error('Saved photo metadata differs.');
  let pairs=seen.get(x);if(!pairs){pairs=new WeakSet();seen.set(x,pairs);}
  if(pairs.has(y))continue;
  const u=new Uint8Array(await P.runPhotoTask(()=>x.arrayBuffer(),{timeout}));
  const v=new Uint8Array(await P.runPhotoTask(()=>y.arrayBuffer(),{timeout}));
  if(!u.length||u.length!==x.size||v.length!==u.length||!u.every((n,i)=>n===v[i]))throw Error('Saved photo bytes differ.');
  pairs.add(y);
 }
}
function open({factory=root.indexedDB,name=NAME,timeout=6000,onVersionChange=()=>{}}={}){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(Error('Local browser storage is unavailable.'));return;}
  let done=false,req;
  const fail=e=>{if(!done){done=true;clearTimeout(timer);reject(e);}};
  const timer=setTimeout(()=>fail(Error('Local storage timed out. Close other tabs and retry.')),timeout);
  try{req=factory.open(name,VERSION);}catch(e){fail(e);return;}
  req.onupgradeneeded=e=>{
   if(done){req.transaction.abort();return;}
   if(e.oldVersion!==0){req.transaction.abort();return;}
   req.result.createObjectStore('state').add(envelope(),KEY);
  };
  req.onblocked=()=>fail(Error('Close other Wardrobe tabs, then retry.'));
  req.onerror=()=>fail(req.error||Error('Could not open local storage.'));
  req.onsuccess=()=>{
   const db=req.result;
   if(done){db.close();return;}
   done=true;clearTimeout(timer);
   db.onversionchange=()=>{db.close();onVersionChange();};
   const owned=new WeakSet();let writeBlocked=false;
   resolve({
    close:()=>db.close(),
    load:async()=>{const r=await transaction(db,'readonly',null);return {...r,data:await materialize(r.data,owned,{strict:false})};},
    auditPhotos:async options=>{
     const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
     const r=await P.runPhotoTask(()=>transaction(db,'readonly',null),options);
     return {revision:r.revision,...await inspectPhotos(r.data,options)};
    },
    save:async(expected,data,{requiresCompact=false}={})=>{
     if(writeBlocked)throw Object.assign(Error('Writes paused because the last saved photos could not be verified. Export the current private backup before further changes.'),{code:'photo-save-unverified'});
     W.validate(data);
     const next=envelope(await materialize(data,owned,{strict:true}),expected+1,LEGACY_RECORD,requiresCompact);
     const committed=await transaction(db,'readwrite',{expected,next});
     // Keep independent in-memory copies usable if durable readback fails.
     // Never attempt a second write or auto-restore over a possibly newer revision.
     try{
      const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
      const actual=await P.runPhotoTask(()=>transaction(db,'readonly',null),{timeout:6000});
      await verifySavedPhotos(committed,actual);
      return committed;
     }catch(e){
      writeBlocked=true;
      return {...committed,photoVerificationFailed:true};
     }
    }
   });
  };
 });
}
function storageFailure(e){
 if(e?.name==='QuotaExceededError')return Object.assign(Error('Browser storage is full or its quota was reached. Existing data was not overwritten. Keep your originals, export a current private backup if possible, and free storage safely before retrying.'),{name:e.name});
 if(e?.name==='InvalidStateError')return Object.assign(Error('Local storage connection is closed. Reload before retrying.'),{name:e.name});
 return e||Error('Local storage transaction was aborted.');
}
function transaction(db,mode,change){
 return new Promise((resolve,reject)=>{
  let tx,output,problem;
  try{
   tx=db.transaction('state',mode);
   const store=tx.objectStore('state'),get=store.get(KEY);
   get.onsuccess=()=>{
    try{
     const current=check(get.result);
     if(change){
      if(current.revision!==change.expected)throw Error('Closet changed in another tab. Reload before retrying; your current draft has not been saved.');
      // Never demote a protected record implicitly. A failed transaction
      // commits neither data nor this compatibility marker.
      change.next.version=Math.max(current.version,change.next.version);
      const put=store.put(change.next,KEY);
      put.onerror=()=>{problem=put.error;};
      output=change.next;
     }else output=current;
    }catch(e){problem=e;tx.abort();}
   };
   get.onerror=()=>{problem=get.error;};
   tx.oncomplete=()=>resolve(output);
   tx.onabort=()=>reject(storageFailure(problem||tx.error));
   tx.onerror=()=>{ /* onabort is the final outcome */ };
  }catch(e){reject(storageFailure(e));}
 });
}
const api={NAME,VERSION,envelope,check,open,cloneDraft,inspectPhotos,verifySavedPhotos};
if(typeof module!=='undefined')module.exports=api;else root.LocalStore=api;
})(globalThis);
