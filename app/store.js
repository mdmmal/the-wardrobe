/* Private V1 storage. Never opens or mutates the historical pilot database. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('../prototype/closet-v0101/core.js'):null);
const NAME='wardrobe-v1-local', VERSION=1, KEY='wardrobe';
function envelope(data=W.empty(),revision=0){
 W.validate(data);
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Invalid storage revision.');
 return {version:VERSION,revision,data};
}
function check(record){
 if(!record||record.version!==VERSION||!Number.isSafeInteger(record.revision)||record.revision<0)throw Error('Missing or unsupported local wardrobe record. No data was reset.');
 return envelope(record.data,record.revision);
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
    save:(expected,data)=>{
     const next=envelope(W.clone(data),expected+1);
     return transaction(db,'readwrite',{expected,next});
    }
   });
  };
 });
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
      store.put(change.next,KEY);
      output=change.next;
     }else output=current;
    }catch(e){problem=e;tx.abort();}
   };
   tx.oncomplete=()=>resolve(output);
   tx.onabort=()=>reject(problem||tx.error||Error('Local storage transaction was aborted.'));
   tx.onerror=()=>{ /* onabort is the final outcome */ };
  }catch(e){reject(e);}
 });
}
const api={NAME,VERSION,envelope,check,open};
if(typeof module!=='undefined')module.exports=api;else root.LocalStore=api;
})(globalThis);
