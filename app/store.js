/* Private V1 storage. Never opens or mutates the historical pilot database. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const NAME='wardrobe-v1-local', VERSION=1, KEY='wardrobe';
// IndexedDB database/object-store version remains 1. This separate record
// compatibility marker protects newer data and binary photo storage from older readers.
const LEGACY_RECORD=1,PREPARED_RECORD=2,COMPACT_RECORD=3,FEEDBACK_RECORD=4,VISION_RECORD=5,BINARY_RECORD=6,SEPARATE_RECORD=7;
function envelope(data=W.empty(),revision=0,previousVersion=LEGACY_RECORD,requiresCompact=false){
 W.validate(data);
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Invalid storage revision.');
 return {version:previousVersion===SEPARATE_RECORD?SEPARATE_RECORD:previousVersion===BINARY_RECORD?BINARY_RECORD:previousVersion===VISION_RECORD||W.requiresVisionReader(data)?VISION_RECORD:previousVersion===FEEDBACK_RECORD||W.requiresFeedbackReader(data)?FEEDBACK_RECORD:previousVersion===COMPACT_RECORD||requiresCompact?COMPACT_RECORD:previousVersion===PREPARED_RECORD||W.requiresPreparedReader(data)?PREPARED_RECORD:LEGACY_RECORD,revision,data};
}
function check(record,payloads){
 if(!record||![LEGACY_RECORD,PREPARED_RECORD,COMPACT_RECORD,FEEDBACK_RECORD,VISION_RECORD,BINARY_RECORD,SEPARATE_RECORD].includes(record.version)||!Number.isSafeInteger(record.revision)||record.revision<0)throw Error('Missing or unsupported local wardrobe record. No data was reset.');
 return envelope(W.migrate(record.version>=BINARY_RECORD?hydrateBinary(record,payloads):record.data),record.revision,record.version);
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
// Blob backing-file handles. Marker 6 uses an inline table; marker 7 uses
// immutable separate payloads plus a manifest in the same transaction.
// Runtime and backup consumers still receive Blobs.
const corruptError=message=>Object.assign(Error(message),{code:'photo-record-corrupt'});
const photoError=()=>corruptError('Missing or unsupported local wardrobe record: invalid binary photo table. No data was reset.');
const binaryHeader=r=>[BINARY_RECORD,SEPARATE_RECORD].includes(r?.version)&&Number.isSafeInteger(r.revision)&&r.revision>=0&&r.revision<Number.MAX_SAFE_INTEGER;
const conflict=()=>Error('Closet changed in another tab. Reload before retrying; your current draft has not been saved.');
const readError=()=>Error('A garment or outfit photo could not be read completely. No changes saved. Keep your existing private backup and original photos.');
const digest=async bytes=>Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const bytesEqual=(a,b)=>{const left=new Uint8Array(a),right=new Uint8Array(b);return left.length===right.length&&left.every((n,i)=>n===right[i]);};
// Marker 7 uses revision-scoped insert-only keys, never content-addressed
// overwrites. A recovered image can have the same digest as a damaged entry
// without replacing it. Only the active verified manifest is eligible for reuse.
const validMime=m=>['image/jpeg','image/png','image/webp'].includes(m);
const validSha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const validSize=n=>Number.isSafeInteger(n)&&n>0&&n<=8*1024*1024;
const identity=p=>p.mime+':'+(p.size??p.bytes.byteLength)+':'+p.sha;
function manifestEntries(record){
 const slotCount=photoSlots(record.data).length; // malformed metadata is not photo-integrity evidence
 try{
  const table=record.photoPayloads,keys=new Set(),identities=new Set();
  if(!Array.isArray(table)||table.length>slotCount)throw photoError();
  for(const p of table){
   if(!p||Object.keys(p).sort().join(',')!=='key,mime,sha,size'||!validMime(p.mime)||!validSha(p.sha)||!validSize(p.size)||typeof p.key!=='string')throw photoError();
   const match=/^wardrobe-photo-(0|[1-9][0-9]{0,15})-(0|[1-9][0-9]{0,5})$/.exec(p.key);
   if(!match||!Number.isSafeInteger(+match[1])||+match[1]>record.revision||keys.has(p.key)||identities.has(identity(p)))throw photoError();
   keys.add(p.key);identities.add(identity(p));
  }
  return table;
 }catch(e){throw photoError();}
}
function tableFor(record,payloads){
 if(record.version===BINARY_RECORD)return record.photoPayloads;
 return manifestEntries(record).map(p=>{
  const bytes=payloads?.get(p.key);
  if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==p.size)throw photoError();
  return {mime:p.mime,sha:p.sha,bytes};
 });
}
function hydrateBinary(record,payloads){
 const data=cloneDraft(record.data),slots=photoSlots(data);
 try{
  const table=tableFor(record,payloads);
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
// The old binary encoder remains an exact byte preparation step; the
// returned bytes are never written inline in a new active record.
async function encodeSeparate(data,revision,owned,previous){
 const {raw,logical}=await encodeBinary(data,revision,owned),adds=new Map(),reuse=new Map();
 if(previous?.record.version===SEPARATE_RECORD){
  for(const p of manifestEntries(previous.record))reuse.set(identity(p),p);
 }
 const table=raw.photoPayloads.map((p,i)=>{
  const prior=reuse.get(identity(p));
  if(prior){
   if(!bytesEqual(previous.payloads.get(prior.key),p.bytes))throw readError();
   return {...prior};
  }
  const key='wardrobe-photo-'+revision+'-'+i;adds.set(key,p.bytes);
  return {key,mime:p.mime,sha:p.sha,size:p.bytes.byteLength};
 });
 return {raw:{...raw,version:SEPARATE_RECORD,photoPayloads:table},logical:{...logical,version:SEPARATE_RECORD},adds};
}
async function verifyRecord(record,payloads){
 const logical=check(record,payloads);
 if(record.version>=BINARY_RECORD){
  for(const p of tableFor(record,payloads))if(await digest(p.bytes)!==p.sha)throw corruptError('Stored photo bytes did not pass the integrity check. No data was reset. Keep your private backup and original photos.');
 }
 return logical;
}
// Only a positively identified damaged, supported binary record qualifies.
 // Missing storage, unknown/later schemas, unavailable crypto and ordinary
 // transaction errors must not be treated as permission to replace a closet.
async function damagedSnapshot(db,expected){
 const snapshot=await transaction(db,'readonly',null),{record:raw,payloads}=snapshot;
 if(!binaryHeader(raw))throw Error('No supported damaged photo record is available for recovery. No data was reset.');
 if(expected!==undefined&&raw.revision!==expected)throw conflict();
 try{await verifyRecord(raw,payloads);}
 catch(e){if(e?.code==='photo-record-corrupt')return snapshot;throw e;}
 throw Error('Closet photos now pass integrity checks. Reload before making changes.');
}
// Compare the last verified-damaged read with the write transaction's own
// snapshot. JSON equality alone would omit marker-6 inline ArrayBuffers.
// Unsupported structured values or excessive nesting fail closed; no digest
// awaits inside the native transaction and no durable format change.
function sameStoredValue(a,b,depth=0){
 if(Object.is(a,b))return a===null||typeof a!=='object';
 if(depth>64||a===null||b===null||typeof a!=='object'||typeof b!=='object')return false;
 if(a instanceof ArrayBuffer||b instanceof ArrayBuffer)return a instanceof ArrayBuffer&&b instanceof ArrayBuffer&&bytesEqual(a,b);
 if(Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a)){if(a.length!==b.length)return false;}
 else if(Object.getPrototypeOf(a)!==Object.prototype||Object.getPrototypeOf(b)!==Object.prototype)return false;
 const left=Object.keys(a),right=Object.keys(b);
 return left.length===right.length&&left.every((key,i)=>key===right[i]&&sameStoredValue(a[key],b[key],depth+1));
}
function sameDamagedSnapshot(prior,record,payloads){
 if(!prior||!sameStoredValue(prior.record,record)||prior.payloads.size!==payloads.size)return false;
 for(const [key,value] of payloads){
  if(!prior.payloads.has(key)||!sameStoredValue(prior.payloads.get(key),value))return false;
 }
 return true;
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
// Explicit, bounded collection of old, unreachable payloads. Recovery
// manifests are roots even when their bytes are damaged or missing.
const cleanupKey=/^wardrobe-photo-(0|[1-9][0-9]{0,15})-(0|[1-9][0-9]{0,5})$/;
const recoveryKey=/^wardrobe-recovery-(0|[1-9][0-9]{0,15})$/;
const cleanupError=()=>Error('Unused photo storage could not be safely reviewed. No photos were removed.');
function recoveryRoots(raw,revision){
 if(!binaryHeader(raw)||raw.revision!==revision)throw cleanupError();
 if(raw.version===BINARY_RECORD){check(raw);return [];}
 const table=manifestEntries(raw),used=new Set();
 for(const [g,k] of photoSlots(raw.data)){
  const ref=g[k];if(ref===null)continue;
  if(!ref||Object.keys(ref).join(',')!=='photoRef'||!Number.isSafeInteger(ref.photoRef)||ref.photoRef<0||ref.photoRef>=table.length)throw cleanupError();
  used.add(ref.photoRef);
 }
 if(used.size!==table.length)throw cleanupError();
 return table.map(p=>p.key);
}
function scanCleanup(db,prior,approved){
 return new Promise((resolve,reject)=>{
  let tx,output,problem;
  try{
   tx=db.transaction('state',approved?'readwrite':'readonly');
   const store=tx.objectStore('state'),abort=e=>{problem=e;tx.abort();};
   const request=(req,fn)=>{
    req.onerror=()=>{problem=req.error;};
    req.onsuccess=()=>{try{fn(req.result);}catch(e){abort(e);}};
   };
   const each=(list,fn,done)=>{let i=0;const next=()=>i===list.length?done():fn(list[i++],next);next();};
   tx.oncomplete=()=>resolve(output);
   tx.onabort=()=>reject(storageFailure(problem||tx.error));
   tx.onerror=()=>{};
   request(store.getAllKeys(undefined,10001),keys=>{
    if(keys.length>10000||!keys.includes(KEY))throw cleanupError();
    const photos=[],recoveries=[];
    for(const key of keys){
     if(key===KEY)continue;
     if(typeof key!=='string')throw cleanupError();
     const p=cleanupKey.exec(key),r=recoveryKey.exec(key);
     if(p&&Number.isSafeInteger(+p[1])&&+p[1]<=prior.record.revision)photos.push(key);
     else if(r&&Number.isSafeInteger(+r[1])&&+r[1]<prior.record.revision)recoveries.push([key,+r[1]]);
     else throw cleanupError();
    }
    if(recoveries.length>32)throw cleanupError();
    request(store.get(KEY),raw=>{
     if(raw?.version!==SEPARATE_RECORD||JSON.stringify(raw)!==JSON.stringify(prior.record))throw conflict();
     const entries=manifestEntries(raw),protectedKeys=new Set(entries.map(p=>p.key));
     each(entries,(p,next)=>request(store.get(p.key),bytes=>{
      if(!(bytes instanceof ArrayBuffer)||!bytesEqual(bytes,prior.payloads.get(p.key)))throw photoError();
      next();
     }),()=>each(recoveries,([key,revision],next)=>request(store.get(key),recovery=>{
      for(const key of recoveryRoots(recovery,revision))protectedKeys.add(key);
      next();
     }),()=>{
      const possible=photos.filter(key=>!protectedKeys.has(key)&&+cleanupKey.exec(key)[1]<raw.revision).sort();
      const plan={revision:raw.revision,recoveryCount:recoveries.length,candidates:[],bytes:0,more:false};
      let i=0;
      const complete=()=>{
       if(approved&&JSON.stringify(plan)!==JSON.stringify(approved))throw Error('Unused photo storage changed. Review it again before removing anything.');
       output=plan;
       if(approved)each(plan.candidates,(entry,next)=>request(store.delete(entry.key),next),()=>{});
      };
      const next=()=>{
       if(i===possible.length){complete();return;}
       if(plan.candidates.length===64){plan.more=true;complete();return;}
       const key=possible[i++];
       request(store.get(key),bytes=>{
        if(!(bytes instanceof ArrayBuffer)||!validSize(bytes.byteLength))throw cleanupError();
        if(plan.bytes+bytes.byteLength>64*1024*1024){plan.more=true;complete();return;}
        plan.candidates.push({key,size:bytes.byteLength});plan.bytes+=bytes.byteLength;next();
       });
      };
      next();
     }));
    });
   });
  }catch(e){if(tx){problem=e;tx.abort();}else reject(storageFailure(e));}
 });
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
   const owned=new WeakSet();let writeBlocked=false,preparedRecovery=null,recovering=false,recoverySequence=0,preparedCleanup=null,cleanupSequence=0,cleaning=false;
   async function finishCommit(committed){
    // Preserve detached session copies, even if post-commit readback fails.
    try{
     const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
     const actual=await P.runPhotoTask(async()=>readVerified(db),{timeout:6000});
     await verifySavedPhotos(committed,actual);
     return committed;
    }catch(e){writeBlocked=true;return {...committed,photoVerificationFailed:true};}
   }
   resolve({
    close:()=>{recoverySequence++;cleanupSequence++;preparedRecovery=null;preparedCleanup=null;db.close();},
    load:async()=>{const {record:raw,payloads}=await transaction(db,'readonly',null),r=await verifyRecord(raw,payloads);if(raw.version>=BINARY_RECORD){for(const [g,k] of photoSlots(r.data))if(g[k]!==null)owned.add(g[k]);return r;}return {...r,data:await materialize(r.data,owned,{strict:false})};},
    auditPhotos:async options=>{
     const P=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
     const r=await P.runPhotoTask(async()=>readVerified(db),options);
     return {revision:r.revision,...await inspectPhotos(r.data,options)};
    },
    prepareCleanup:async expected=>{
     if(writeBlocked||recovering||cleaning)throw cleanupError();
     preparedCleanup=null;const sequence=++cleanupSequence;
     const prior=await transaction(db,'readonly',null),logical=await verifyRecord(prior.record,prior.payloads);
     if(logical.version!==SEPARATE_RECORD||logical.revision!==expected)throw cleanupError();
     const plan=await scanCleanup(db,prior);
     if(sequence!==cleanupSequence)throw Error('Storage review cancelled.');
     const ticket=Object.freeze({revision:plan.revision,count:plan.candidates.length,bytes:plan.bytes,more:plan.more,recoveryCount:plan.recoveryCount});
     preparedCleanup={ticket,plan};return ticket;
    },
    cancelCleanup:()=>{cleanupSequence++;preparedCleanup=null;},
    cleanup:async ticket=>{
     if(writeBlocked||recovering||cleaning||preparedCleanup?.ticket!==ticket||!ticket?.count)throw Error('Review unused photo storage before confirming removal.');
     cleaning=true;const {plan}=preparedCleanup;preparedCleanup=null;cleanupSequence++;
     try{
      const prior=await transaction(db,'readonly',null),logical=await verifyRecord(prior.record,prior.payloads);
      if(logical.version!==SEPARATE_RECORD||logical.revision!==ticket.revision)throw conflict();
      await scanCleanup(db,prior,plan);
      const verified=await finishCommit(logical);
      return {count:ticket.count,bytes:ticket.bytes,more:ticket.more,photoVerificationFailed:!!verified.photoVerificationFailed};
     }finally{cleaning=false;}
    },
    prepareRecovery:async(file,options={})=>{
     if(writeBlocked||recovering||cleaning)throw Error('Export your current session backup and reload before recovery.');
     preparedRecovery=null;const sequence=++recoverySequence;
     const revision=(await damagedSnapshot(db)).record.revision;
     const K=root.WardrobeCompactBackup||(typeof require==='function'?require('./compact-backup.js'):null);
     // Use the normal private backup parser, including all photo decodes,
     // exact payload checks and prepared-view validation. A caller cannot
     // supply a replacement logical object directly to recover().
     const data=await K.decode(file,{verify:options.verify,signal:options.signal,onProgress:options.onProgress});
     if(options.signal?.aborted||sequence!==recoverySequence)throw Error('Backup validation cancelled.');
     await damagedSnapshot(db,revision);
     if(options.signal?.aborted||sequence!==recoverySequence)throw Error('Backup validation cancelled.');
     const ticket=Object.freeze({revision,items:data.items.length,looks:data.looks.length,worn:data.worn.length,ratings:data.feedback?.ratings.length||0,favorites:data.feedback?.favorites.length||0});
     preparedRecovery={ticket,data};
     return ticket;
    },
    cancelRecovery:ticket=>{if(preparedRecovery?.ticket===ticket)preparedRecovery=null;},
    recover:async ticket=>{
     if(writeBlocked||recovering||cleaning||!preparedRecovery||preparedRecovery.ticket!==ticket)throw Error('Recovery requires a freshly validated backup and explicit confirmation.');
     recovering=true;
     try{
      const {data}=preparedRecovery,expected=ticket.revision;
      await damagedSnapshot(db,expected);
      const {raw:next,logical:committed,adds}=await encodeSeparate(data,expected+1,owned);
      // Recheck after the potentially lengthy encoding; the atomic write
      // also fences concurrent revisions. No automatic recovery attempt.
      const previous=await damagedSnapshot(db,expected);
      await transaction(db,'readwrite',{expected,next,adds,recovery:true,previous});
      preparedRecovery=null;
      return {...await finishCommit(committed),recovered:true};
     }finally{recovering=false;}
    },
    save:async(expected,data,{requiresCompact=false}={})=>{
     if(recovering||cleaning)throw Error('Storage maintenance is in progress. No changes saved.');
     if(writeBlocked)throw Object.assign(Error('Writes paused because the last saved photos could not be verified. Export the current private backup before further changes.'),{code:'photo-save-unverified'});
     W.validate(data);
     // Validate the current durable manifest and payloads before replacing it.
     // The subsequent transaction still fences concurrent revisions.
     const previous=await transaction(db,'readonly',null);
     const verified=await verifyRecord(previous.record,previous.payloads);
     if(verified.revision!==expected)throw conflict();
     const {raw:next,logical:committed,adds}=await encodeSeparate(data,expected+1,owned,previous);
     await transaction(db,'readwrite',{expected,next,adds,previous});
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
async function readVerified(db){
 const {record,payloads}=await transaction(db,'readonly',null);
 return verifyRecord(record,payloads);
}
function transaction(db,mode,change){
 return new Promise((resolve,reject)=>{
  let tx,output,problem;
  try{
   tx=db.transaction('state',mode);
   const store=tx.objectStore('state'),get=store.get(KEY);
   const abort=e=>{problem=e;tx.abort();};
   const add=(value,key)=>{const req=store.add(value,key);req.onerror=()=>{problem=req.error;};};
   get.onsuccess=()=>{
    const raw=get.result,payloads=new Map();
    const finish=()=>{
     try{
      if(!change){output={record:raw,payloads};return;}
      const current=change.recovery?raw:check(raw,payloads);
      if(change.recovery&&!binaryHeader(current))throw Error('Unsupported recovery record. No changes saved.');
      if(current.revision!==change.expected||(!change.recovery&&raw.version!==change.previous?.record.version))throw conflict();
      if(!change.recovery&&raw.version===SEPARATE_RECORD){
       // Verify the still-current manifest and every payload (including any
       // about to be removed) against the preflight's exact validated bytes.
       // No crypto promises inside the active IDB transaction.
       const prior=change.previous;
       if(prior?.record.version!==SEPARATE_RECORD||JSON.stringify(raw.photoPayloads)!==JSON.stringify(prior.record.photoPayloads))throw conflict();
       for(const p of raw.photoPayloads)if(!bytesEqual(payloads.get(p.key),prior.payloads.get(p.key)))throw photoError();
      }
      if(change.recovery){
       if(!sameDamagedSnapshot(change.previous,raw,payloads))throw Error('Damaged closet data changed or could not be compared safely. Reload and review before recovery; nothing was replaced.');
       add(raw,'wardrobe-recovery-'+raw.revision);
      }
      // New payloads and the manifest commit together. add() protects every
      // prior key, including orphaned and quarantined photo bytes.
      for(const [key,bytes] of change.adds)add(bytes,key);
      change.next.version=Math.max(current.version,change.next.version);
      const put=store.put(change.next,KEY);
      put.onerror=()=>{problem=put.error;};
      output=change.next;
     }catch(e){abort(e);}
    };
    if(raw?.version!==SEPARATE_RECORD){finish();return;}
    let entries;
    try{entries=manifestEntries(raw);}catch(e){
     // Return an invalid read snapshot so the recovery path can classify it;
     // never issue arbitrary requests using malformed keys.
     if(!change||change.recovery){finish();return;}abort(e);return;
    }
    if(!entries.length){finish();return;}
    let pending=entries.length;
    try{
     for(const p of entries){
      const req=store.get(p.key);
      req.onerror=()=>{problem=req.error;};
      req.onsuccess=()=>{payloads.set(p.key,req.result);if(!--pending)finish();};
     }
    }catch(e){abort(e);}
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
