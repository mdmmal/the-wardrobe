/* Private V1 storage. Never opens or mutates the historical pilot database. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const NAME='wardrobe-v1-local', VERSION=1, KEY='wardrobe';
// IndexedDB database/object-store version remains 1. This separate record
// compatibility marker protects newer data and binary photo storage from older readers.
const LEGACY_RECORD=1,PREPARED_RECORD=2,COMPACT_RECORD=3,FEEDBACK_RECORD=4,VISION_RECORD=5,BINARY_RECORD=6;
function envelope(data=W.empty(),revision=0,previousVersion=LEGACY_RECORD,requiresCompact=false){
 W.validate(data);
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Invalid storage revision.');
 return {version:previousVersion===BINARY_RECORD?BINARY_RECORD:previousVersion===VISION_RECORD||W.requiresVisionReader(data)?VISION_RECORD:previousVersion===FEEDBACK_RECORD||W.requiresFeedbackReader(data)?FEEDBACK_RECORD:previousVersion===COMPACT_RECORD||requiresCompact?COMPACT_RECORD:previousVersion===PREPARED_RECORD||W.requiresPreparedReader(data)?PREPARED_RECORD:LEGACY_RECORD,revision,data};
}
function check(record){
 if(!record||![LEGACY_RECORD,PREPARED_RECORD,COMPACT_RECORD,FEEDBACK_RECORD,VISION_RECORD,BINARY_RECORD].includes(record.version)||!Number.isSafeInteger(record.revision)||record.revision<0)throw Error('Missing or unsupported local wardrobe record. No data was reset.');
 return envelope(W.migrate(record.version===BINARY_RECORD?hydrateBinary(record):record.data),record.revision,record.version);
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
// Store exact bytes as structured-cloned ArrayBuffers, not browser-managed
// Blob backing-file handles. The reference table and metadata are committed in
// the same atomic record. Runtime and backup consumers still receive Blobs.
const corruptError=message=>Object.assign(Error(message),{code:'photo-record-corrupt'});
const photoError=()=>corruptError('Missing or unsupported local wardrobe record: invalid binary photo table. No data was reset.');
const binaryHeader=r=>r?.version===BINARY_RECORD&&Number.isSafeInteger(r.revision)&&r.revision>=0&&r.revision<Number.MAX_SAFE_INTEGER;
const conflict=()=>Error('Closet changed in another tab. Reload before retrying; your current draft has not been saved.');
const readError=()=>Error('A garment or outfit photo could not be read completely. No changes saved. Keep your existing private backup and original photos.');
const digest=async bytes=>Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const bytesEqual=(a,b)=>{const left=new Uint8Array(a),right=new Uint8Array(b);return left.length===right.length&&left.every((n,i)=>n===right[i]);};
function hydrateBinary(record){
 try{
  const data=cloneDraft(record.data),slots=photoSlots(data),table=record.photoPayloads;
  if(!Array.isArray(table)||table.length>slots.length)throw photoError();
  const used=new Set(),blobs=table.map(p=>{
   if(!p||Object.keys(p).sort().join(',')!=='bytes,mime,sha'||
     !(p.bytes instanceof ArrayBuffer)||!p.bytes.byteLength||p.bytes.byteLength>8*1024*1024||
     !['image/jpeg','image/png','image/webp'].includes(p.mime)||typeof p.sha!=='string'||!/^[a-f0-9]{64}$/.test(p.sha))throw photoError();
   return new Blob([p.bytes],{type:p.mime});
  });
  for(const [g,k] of slots){
   const ref=g[k];if(ref===null)continue;
   if(!ref||Object.keys(ref).join(',')!=='photoRef'||!Number.isSafeInteger(ref.photoRef)||ref.photoRef<0||ref.photoRef>=blobs.length)throw photoError();
   used.add(ref.photoRef);g[k]=blobs[ref.photoRef];
  }
  if(used.size!==table.length)throw photoError();
  return data;
 }catch(e){throw photoError();}
}
async function encodeBinary(data,revision,owned){
 const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
 const raw=cloneDraft(data),logical=cloneDraft(data),table=[],blobs=[],seen=new WeakMap(),content=new Map();
 const slots=photoSlots(raw),runtime=photoSlots(logical);
 try{
  for(let i=0;i<slots.length;i++){
   const [g,k]=slots[i],blob=g[k];if(blob===null)continue;
   let index=seen.get(blob);
   if(index===undefined){
    const bytes=await P.runPhotoTask(()=>blob.arrayBuffer(),{timeout:5000});
    if(!(bytes instanceof ArrayBuffer)||!bytes.byteLength||bytes.byteLength!==blob.size)throw readError();
    const sha=await digest(bytes),key=blob.type+':'+blob.size+':'+sha;
    index=content.get(key);
    if(index===undefined){index=table.length;table.push({mime:blob.type,sha,bytes});const detached=owned.has(blob)?blob:new Blob([bytes],{type:blob.type});blobs.push(detached);owned.add(detached);content.set(key,index);}
    else if(!bytesEqual(table[index].bytes,bytes))throw readError();
    seen.set(blob,index);
   }
   g[k]={photoRef:index};const [target,field]=runtime[i];target[field]=blobs[index];
  }
  return {raw:{version:BINARY_RECORD,revision,data:raw,photoPayloads:table},logical:envelope(logical,revision,BINARY_RECORD)};
 }catch(e){throw readError();}
}
async function verifyRecord(record){
 const logical=check(record);
 if(record.version===BINARY_RECORD){
  for(const p of record.photoPayloads)if(await digest(p.bytes)!==p.sha)throw corruptError('Stored photo bytes did not pass the integrity check. No data was reset. Keep your private backup and original photos.');
 }
 return logical;
}
// Only a positively identified damaged, supported binary record qualifies.
 // Missing storage, unknown/later schemas, unavailable crypto and ordinary
 // transaction errors must not be treated as permission to replace a closet.
async function damagedRevision(db,expected){
 const raw=await transaction(db,'readonly',null);
 if(!binaryHeader(raw))throw Error('No supported damaged photo record is available for recovery. No data was reset.');
 if(expected!==undefined&&raw.revision!==expected)throw conflict();
 try{await verifyRecord(raw);}
 catch(e){if(e?.code==='photo-record-corrupt')return raw.revision;throw e;}
 throw Error('Closet photos now pass integrity checks. Reload before making changes.');
}
// Copy readable bytes into independent memory before writing a whole-record
// revision. Legacy records retain their original representation until an explicit save.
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
   const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
   const bytes=new Uint8Array(await P.runPhotoTask(()=>blob.arrayBuffer(),{timeout:5000}));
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
   const owned=new WeakSet();let writeBlocked=false,preparedRecovery=null,recovering=false,recoverySequence=0;
   async function finishCommit(committed){
    // Preserve detached session copies, even if post-commit readback fails.
    try{
     const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
     const actual=await P.runPhotoTask(async()=>verifyRecord(await transaction(db,'readonly',null)),{timeout:6000});
     await verifySavedPhotos(committed,actual);
     return committed;
    }catch(e){writeBlocked=true;return {...committed,photoVerificationFailed:true};}
   }
   resolve({
    close:()=>{recoverySequence++;preparedRecovery=null;db.close();},
    load:async()=>{const raw=await transaction(db,'readonly',null),r=await verifyRecord(raw);if(raw.version===BINARY_RECORD){for(const [g,k] of photoSlots(r.data))if(g[k]!==null)owned.add(g[k]);return r;}return {...r,data:await materialize(r.data,owned,{strict:false})};},
    auditPhotos:async options=>{
     const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
     const r=await P.runPhotoTask(async()=>verifyRecord(await transaction(db,'readonly',null)),options);
     return {revision:r.revision,...await inspectPhotos(r.data,options)};
    },
    prepareRecovery:async(file,options={})=>{
     if(writeBlocked||recovering)throw Error('Export your current session backup and reload before recovery.');
     preparedRecovery=null;const sequence=++recoverySequence;
     const revision=await damagedRevision(db);
     const K=root.WardrobeCompactBackup||(typeof require==='function'?require('./compact-backup.js'):null);
     // Use the normal private backup parser, including all photo decodes,
     // exact payload checks and prepared-view validation. A caller cannot
     // supply a replacement logical object directly to recover().
     const data=await K.decode(file,options);
     if(options.signal?.aborted||sequence!==recoverySequence)throw Error('Backup validation cancelled.');
     await damagedRevision(db,revision);
     if(options.signal?.aborted||sequence!==recoverySequence)throw Error('Backup validation cancelled.');
     const ticket=Object.freeze({revision,items:data.items.length,looks:data.looks.length,worn:data.worn.length,ratings:data.feedback?.ratings.length||0,favorites:data.feedback?.favorites.length||0});
     preparedRecovery={ticket,data};
     return ticket;
    },
    cancelRecovery:ticket=>{if(preparedRecovery?.ticket===ticket)preparedRecovery=null;},
    recover:async ticket=>{
     if(writeBlocked||recovering||!preparedRecovery||preparedRecovery.ticket!==ticket)throw Error('Recovery requires a freshly validated backup and explicit confirmation.');
     recovering=true;
     try{
      const {data}=preparedRecovery,expected=ticket.revision;
      await damagedRevision(db,expected);
      const {raw:next,logical:committed}=await encodeBinary(data,expected+1,owned);
      // Recheck after the potentially lengthy encoding; the atomic write
      // also fences concurrent revisions. No automatic recovery attempt.
      await damagedRevision(db,expected);
      await transaction(db,'readwrite',{expected,next,recovery:true});
      preparedRecovery=null;
      return {...await finishCommit(committed),recovered:true};
     }finally{recovering=false;}
    },
    save:async(expected,data,{requiresCompact=false}={})=>{
     if(recovering)throw Error('Recovery is in progress. No changes saved.');
     if(writeBlocked)throw Object.assign(Error('Writes paused because the last saved photos could not be verified. Export the current private backup before further changes.'),{code:'photo-save-unverified'});
     W.validate(data);
     // Validate the current durable binary table before replacing it. The
     // subsequent transaction still fences concurrent revisions.
     {const previous=await verifyRecord(await transaction(db,'readonly',null));
      if(previous.revision!==expected)throw conflict();}
     const {raw:next,logical:committed}=await encodeBinary(data,expected+1,owned);
     await transaction(db,'readwrite',{expected,next});
     return finishCommit(committed);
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
     if(change){
      const current=change.recovery?get.result:check(get.result);
      if(change.recovery&&!binaryHeader(current))throw Error('Unsupported recovery record. No changes saved.');
      if(current.revision!==change.expected)throw conflict();
      if(change.recovery){
       // add (not put) retains a damaged record at a unique revision key.
       // Both writes are in one transaction; a duplicate/quota/abort leaves
       // the prior active record and all previous quarantine copies intact.
       const held=store.add(current,'wardrobe-recovery-'+current.revision);
       held.onerror=()=>{problem=held.error;};
      }
      // Never demote a protected record implicitly. A failed transaction
      // commits neither data nor this compatibility marker.
      change.next.version=Math.max(current.version,change.next.version);
      const put=store.put(change.next,KEY);
      put.onerror=()=>{problem=put.error;};
      output=change.next;
     }else output=get.result;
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
