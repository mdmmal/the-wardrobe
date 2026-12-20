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
   resolve({
    close:()=>db.close(),
    load:()=>transaction(db,'readonly',null),
    save:(expected,data,{requiresCompact=false}={})=>{
     const next=envelope(W.clone(data),expected+1,LEGACY_RECORD,requiresCompact);
     return transaction(db,'readwrite',{expected,next});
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
const api={NAME,VERSION,envelope,check,open};
if(typeof module!=='undefined')module.exports=api;else root.LocalStore=api;
})(globalThis);
