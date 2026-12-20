/* Fault-injected resource/cancellation boundary; not real phone decode. */
'use strict';
const assert=require('node:assert/strict'),P=require('./photo-input'),F=require('./photo-prep');
const blob=new Blob(['synthetic'],{type:'image/png'});
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
(async()=>{
 const savedImage=global.Image,create=URL.createObjectURL,revoke=URL.revokeObjectURL;
 let created=0,revoked=0,removed=0,mode='success',pending=null;
 const active=new Set();
 try{
  global.Image=class{
   constructor(){this.naturalWidth=32;this.naturalHeight=64;}
   decode(){if(mode==='success')return Promise.resolve();if(mode==='fail')return Promise.reject(Error('native decode failed'));if(mode==='large'){this.naturalWidth=6001;this.naturalHeight=6000;return Promise.resolve();}pending=deferred();return pending.promise;}
   removeAttribute(name){assert.equal(name,'src');removed++;this.src='';}
  };
  URL.createObjectURL=()=>{const u='blob:lease-'+(++created);active.add(u);return u;};
  URL.revokeObjectURL=u=>{assert(active.delete(u),'double or unknown revoke');revoked++;};
  const first=await P.openDecoded(blob);assert.equal(first.width,32);assert.equal(first.height,64);assert.equal(active.size,1);
  first.release();first.release();assert.equal(active.size,0);assert.equal(removed,1);
  mode='fail';await assert.rejects(P.openDecoded(blob),/decode failed/);assert.equal(active.size,0);
  mode='large';await assert.rejects(P.openDecoded(blob),e=>e.code==='photo-resolution');assert.equal(active.size,0);
  mode='pending';const cancel=new AbortController(),opening=P.openDecoded(blob,{signal:cancel.signal});
  await Promise.resolve();assert.equal(active.size,1);const old=pending;cancel.abort();
  await assert.rejects(opening,e=>e.code==='photo-cancelled');assert.equal(active.size,0);
  old.resolve();await Promise.resolve();assert.equal(active.size,0);
  await assert.rejects(P.openDecoded(blob,{signal:cancel.signal}),e=>e.code==='photo-cancelled');assert.equal(created,4);
  await assert.rejects(P.openDecoded(blob,{timeout:5}),e=>e.code==='photo-timeout');assert.equal(active.size,0);
  pending.reject(Error('late rejection'));await Promise.resolve();
  mode='success';assert.deepEqual(await P.browserDecode(blob),{width:32,height:64});assert.equal(active.size,0);
  assert.equal(created,revoked);assert.equal(created,removed);
 }finally{if(savedImage===undefined)delete global.Image;else global.Image=savedImage;URL.createObjectURL=create;URL.revokeObjectURL=revoke;}
 console.log('PASS bounded image decode leases: success, failure, oversized decoded dimensions, cancellation before/after start, timeout, late completion and idempotent release.');
 const controller=new AbortController(),task=deferred(),p=P.runPhotoTask(()=>task.promise,{signal:controller.signal});
 await Promise.resolve();controller.abort();await assert.rejects(p,e=>e.code==='photo-cancelled');task.resolve('late frame');
 await assert.rejects(P.runPhotoTask(()=>new Promise(()=>{}),{timeout:5}),e=>e.code==='photo-timeout');
 assert.equal(await P.runPhotoTask(()=>Promise.resolve(blob)),blob);
 await assert.rejects(P.runPhotoTask(()=>{throw Error('encoder failure');}),/encoder failure/);
 console.log('PASS bounded native encode/verification tasks: cancellation, timeout and retry; late results cannot settle abandoned work.');
 let saved=0,restored=0;
 const ctx={save(){saved++;},restore(){restored++;},beginPath(){},rect(){},clip(){},translate(){},scale(){},drawImage(){throw Error('synthetic draw fault');}};
 assert.throws(()=>F.draw({getContext:()=>ctx},{width:30,height:40},F.initial()),/draw fault/);
 assert.equal(saved,1);assert.equal(restored,1);
 console.log('PASS failed canvas draw restores native context state before retry.');
})().catch(e=>{console.error(e);process.exitCode=1;});
