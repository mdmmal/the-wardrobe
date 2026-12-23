/* Deterministic staged IDB event fixture. Not a native browser implementation. */
const assert=require('node:assert/strict');
function fakeFactory(initial,initialPayloads=new Map()){
 const records=new Map([['wardrobe',structuredClone(initial)],...structuredClone([...initialPayloads])]);
 let fault=null,openFault=null,closes=0,beforeWrite=null;const requests=[];
 const factory={open(){
  const req={result:{close(){closes++;},transaction(_name,mode){
   if(mode==='readwrite'&&beforeWrite){const hook=beforeWrite;beforeWrite=null;hook(records);}
   if(fault==='closed')throw Object.assign(Error('closed'),{name:'InvalidStateError'});
   const staged=new Map(),deleted=new Set();let pending=0,completed=false;
   const tx={error:null,aborted:false,abort(){if(tx.aborted)return;tx.aborted=true;queueMicrotask(()=>tx.onabort?.());}};
   const finish=()=>{
    if(pending||completed||tx.aborted)return;
    completed=true;
    for(const key of deleted)records.delete(key);
    if(fault==='read-error-after-delete'&&deleted.size)fault='read-error';
    for(const [key,value] of staged)records.set(key,value);
    if(fault==='corrupt-after-put'&&staged.has('wardrobe')){
     const raw=records.get('wardrobe'),p=raw.photoPayloads[raw.data.items[1].photo.photoRef];
     const bytes=raw.version===7?records.get(p.key):p.bytes;
     new Uint8Array(bytes).fill(0);
    }
    tx.oncomplete?.();
   };
   function event(action){pending++;const r={};queueMicrotask(()=>{
    if(tx.aborted)return;
    try{action(r);}finally{pending--;queueMicrotask(finish);}
   });return r;}
   function error(r,name,message){r.error=Object.assign(Error(message),{name});r.onerror?.();tx.abort();}
   tx.objectStore=()=>({
    get(key='wardrobe'){return event(r=>{
     if(fault==='read-error'||(fault==='payload-read-error'&&key.startsWith('wardrobe-photo-'))){error(r,'Error','read failed');return;}
     r.result=structuredClone(staged.has(key)?staged.get(key):records.get(key));r.onsuccess?.();
    });},
    getAllKeys(_query,limit){return event(r=>{
     if(fault==='key-read-error'){error(r,'Error','key scan failed');return;}
     r.result=[...new Set([...records.keys(),...staged.keys()])].filter(k=>!deleted.has(k)).slice(0,limit);r.onsuccess?.();
    });},
    delete(key){assert.equal(mode,'readwrite');requests.push({key,kind:'delete'});return event(r=>{
     if(fault==='delete-error'){error(r,'Error','delete failed');return;}
     deleted.add(key);r.onsuccess?.();
     if(fault==='abort-after-delete'){tx.error=Error('interrupted cleanup');tx.abort();}
    });},
    add(value,key){
     assert.equal(mode,'readwrite');const isPhoto=key.startsWith('wardrobe-photo-');
     requests.push({key,kind:'add',payloadBytes:isPhoto?value.byteLength:0});
     return event(r=>{
      if(records.has(key)||staged.has(key)){error(r,'ConstraintError','add collision');return;}
      if(fault==='quarantine-quota'&&!isPhoto||fault==='payload-quota'&&isPhoto){error(r,'QuotaExceededError','add quota');return;}
      staged.set(key,structuredClone(value));r.onsuccess?.();
     });
    },
    put(value,key='wardrobe'){
     assert.equal(mode,'readwrite');requests.push({key,kind:'put',payloadBytes:value?.version===6?value.photoPayloads.reduce((n,p)=>n+p.bytes.byteLength,0):0});
     return event(r=>{
      if(fault==='quota'){error(r,'QuotaExceededError','quota');return;}
      if(fault==='interrupted'){error(r,'Error','fixture interrupted write');return;}
      staged.set(key,structuredClone(value));r.onsuccess?.();
      if(fault==='abort-after-put'){tx.error=Error('interrupted transaction');tx.abort();}
     });
    }
   });
   return tx;
  }}};if(openFault==='blocked')queueMicrotask(()=>req.onblocked?.());
  else if(openFault==='late')setTimeout(()=>req.onsuccess?.(),20);
  else queueMicrotask(()=>req.onsuccess?.());return req;
 }};
 return {factory,beforeWrite:fn=>beforeWrite=fn,setFault:v=>fault=v,setOpen:v=>openFault=v,read:()=>structuredClone(records.get('wardrobe')),replace:v=>records.set('wardrobe',structuredClone(v)),quarantine:key=>structuredClone(records.get(key)),hold:(key,v)=>records.set(key,structuredClone(v)),remove:key=>records.delete(key),payloads:()=>new Map(structuredClone([...records].filter(([key])=>key.startsWith('wardrobe-photo-')))),requests,closes:()=>closes,puts:()=>requests.filter(p=>p.kind==='put').length,fail:v=>fault=v?'interrupted':null};
}
module.exports={fakeFactory};
