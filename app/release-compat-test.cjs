/* Phase 8 release boundary. Default regression runs current source only;
 * optionally point to the exact source checkout of the deployed v3 release.
 * Synthetic files and event fixture only; does not open the owner's storage. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto'),fs=require('node:fs');
const {createCanvas}=require('@napi-rs/canvas');
const W=require('./wardrobe-core'),S=require('./store'),B=require('./backup');
const sha=async b=>crypto.createHash('sha256').update(Buffer.from(await b.arrayBuffer())).digest('hex');
const pack=x=>new Blob([JSON.stringify(x)],{type:'application/json'});
const view=(g,photoView)=>({...g,photoView});
function makeData(){
 const canvas=createCanvas(22,30);canvas.getContext('2d').fillRect(4,5,10,15);
 const original=new Blob([canvas.toBuffer('image/png')],{type:'image/png'});
 const framed=createCanvas(512,640),ctx=framed.getContext('2d');
 ctx.fillStyle='#455f4c';ctx.fillRect(30,60,440,510);
 const derivative=new Blob([framed.toBuffer('image/png')],{type:'image/png'});
 const base={...W.empty(),items:W.demo().slice(0,3).map(({terms,alt,...g},i)=>({...g,id:'piece-'+i,asset:null,provenance:'owned',contentVersion:'initial-'+i,photo:original}))};
 const make=(data,id,worn)=>({...W.snapshot(data.items,'everyday',id,worn?original:null),id,construction:W.construction.infer(data.items),method:'rules',styleAssessment:{engine:'style-rules-1',recipe:'legacy'}});
 base.looks=[make(base,'saved',false)];base.worn=[make(base,'worn',true)];
 const prepared=W.clone(base);prepared.items[0]=view(prepared.items[0],{...W.photoPrep.initial(),turn:1,edges:[5,9,8,6],image:derivative});
 prepared.looks[0].items[0]=W.clone(prepared.items[0]);prepared.worn[0].items[0]=W.clone(prepared.items[0]);
 return {base,prepared,original,derivative};
}
// Minimal staged transaction event fixture shared by independent reader
// versions. Failed writes and rejected reads cannot replace the record.
function storage(initial){
 let durable=structuredClone(initial),fail=false,puts=0;
 const factory={open(name,version){
  assert.equal(version,1);const req={result:{close(){},transaction(_store,mode){
   let next,aborted=false;
   const tx={abort(){if(aborted)return;aborted=true;queueMicrotask(()=>tx.onabort?.())}};
   tx.objectStore=()=>({get(){const req={};queueMicrotask(()=>{req.result=structuredClone(durable);req.onsuccess?.();queueMicrotask(()=>{if(!aborted){if(next!==undefined)durable=next;tx.oncomplete?.();}});});return req;},
    put(value){assert.equal(mode,'readwrite');puts++;const req={};
     if(fail){queueMicrotask(()=>{req.error=Error('fixture interrupted write');req.onerror?.();tx.abort()});}
     else next=structuredClone(value);return req;
    }});
   return tx;
  }}};
  queueMicrotask(()=>req.onsuccess?.());return req;
 }};
 return {factory,read:()=>structuredClone(durable),puts:()=>puts,fail:v=>{fail=v;}};
}
async function exact(a,b){
 assert.deepEqual(JSON.parse(JSON.stringify(a,(_k,v)=>v instanceof Blob?{type:v.type,size:v.size}:v)),JSON.parse(JSON.stringify(b,(_k,v)=>v instanceof Blob?{type:v.type,size:v.size}:v)));
 const gather=async(d)=>{const blobs=[];const walk=async v=>{if(v instanceof Blob){blobs.push(await sha(v));return;}if(v&&typeof v==='object')for(const k of Object.keys(v).sort())await walk(v[k]);};await walk(d);return blobs;};
 assert.deepEqual(await gather(a),await gather(b));
}
(async()=>{
 const {base,prepared,original,derivative}=makeData(),verify=async b=>{assert(b.size>0);return b;};
 W.validate(base);W.validate(prepared);
 const cleanRecord=S.envelope(base,7),richRecord=S.envelope(prepared,8);
 assert.equal(cleanRecord.version,1,'legacy-compatible records retain version 1');
 assert.equal(richRecord.version,2,'prepared photos require record compatibility fence');
 assert.equal(S.check({...richRecord,version:1}).version,2,'prior development records still readable; promote only on write');
 const preFence=storage({...richRecord,version:1}),pre=await S.open({factory:preFence.factory,name:'synthetic-development-upgrade'});
 assert.equal((await pre.load()).version,2);assert.equal(preFence.read().version,1);assert.equal(preFence.puts(),0);
 await exact((await pre.load()).data,prepared);
 await pre.save(8,prepared);assert.equal(preFence.read().version,6);pre.close();
 
 assert.equal(S.VERSION,1,'IndexedDB object-store version stays unchanged');
 // Historical-only derivative must trigger the same protection.
 for(const field of ['looks','worn']){
  const historyOnly=W.clone(base);historyOnly[field][0].items[0]=prepared[field][0].items[0];
  assert.equal(S.envelope(historyOnly,1).version,2);
  const encoded=JSON.parse(await (await B.encode(historyOnly)).text());assert.equal(encoded.format,'wardrobe-local-backup-prepared-v1');
 }
 const legacyBackup=await B.encode(base),richBackup=await B.encode(prepared);
 assert.equal(JSON.parse(await legacyBackup.text()).format,'wardrobe-local-backup');
 const raw=JSON.parse(await richBackup.text());
 assert.equal(raw.format,'wardrobe-local-backup-prepared-v1','older readers must refuse prepared exports, not silently drop views');
 assert.equal(richBackup.size,B.estimate(prepared));
 await exact(await B.decode(richBackup,{verify}),prepared);
 // Pre-fence JSON from earlier development remains readable in updated code.
 raw.format='wardrobe-local-backup';await exact(await B.decode(pack(raw),{verify}),prepared);
 // Unknown wrappers/record compatibility versions are not silently accepted.
 raw.format='unknown-future-format';await assert.rejects(B.decode(pack(raw),{verify}),/Wardrobe backup/i);
 assert.throws(()=>S.check({...richRecord,version:6}),/unsupported/i);
 const sim=storage(cleanRecord),current=await S.open({factory:sim.factory,name:'synthetic-upgrade'});
 await exact((await current.load()).data,base);assert.equal(sim.read().version,1);assert.equal(sim.puts(),0);
 sim.fail(true);await assert.rejects(current.save(7,prepared),/interrupted write/);assert.equal(sim.read().version,1);assert.equal(sim.read().revision,7);
 sim.fail(false);const commit=await current.save(7,prepared);assert.equal(commit.version,6);assert.equal(sim.read().revision,8);await exact(S.check(sim.read()).data,prepared);
 await assert.rejects(current.save(7,base),/another tab/);
 // Optional exact prior candidate source: verify the source pin, not a mock
 // claiming to be the preceding reader. Never touches any real closet.
 if(process.env.WARDROBE_PRIOR_STORE){
  const source=fs.readFileSync(process.env.WARDROBE_PRIOR_STORE);
  assert.equal(crypto.createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex'),'f2dfbd40b0dabfafeb2cca7421720b9820654b2f');
  const prior={exports:{}};
  require('node:vm').runInNewContext(source.toString(),{globalThis:{Wardrobe:W,crypto:globalThis.crypto},module:prior,require,Blob,Error,Number,Math,Array,Map,Set,WeakMap,WeakSet,Uint8Array,setTimeout,clearTimeout});
  const old=await prior.exports.open({factory:sim.factory}),n=sim.puts();
  await assert.rejects(old.load(),/unsupported local wardrobe record/i);
  await assert.rejects(old.save(8,base),/unsupported local wardrobe record/i);
  assert.equal(sim.puts(),n);await exact(S.check(sim.read()).data,prepared);old.close();
  console.log('PASS pinned previous candidate store reader rejects marker 6 load/save, without a write or lost bytes.');
 }

 const oldDir=process.argv[2]&&path.resolve(process.argv[2]);
 if(oldDir){
  // Verify the actual deployed-source readers, not a similarly labeled
  // checkout. Git blob IDs from the documented pinned release tree.
  const pins={'store.js':'8c65d0e314e650a305cc88d54eae80d3500e108c','backup.js':'a704bf9eb7a92fcc543eee4f4b8d23cc18d52e93','wardrobe-core.js':'dca023dd239b1e5f0a7cd82769619c1c158fc123'};
  for(const [file,pin] of Object.entries(pins)){const bytes=fs.readFileSync(path.join(oldDir,'app',file));assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),pin);}
  const oldS=require(path.join(oldDir,'app/store.js')),oldB=require(path.join(oldDir,'app/backup.js'));
  // Before the compatibility fence this exact older reader would accept
  // and silently omit all three prepared views from a schema-3 JSON export.
  const unsafe=JSON.parse(await richBackup.text());unsafe.format='wardrobe-local-backup';
  const dropped=await oldB.decode(pack(unsafe),{verify});
  assert(!dropped.items[0].photoView&&!dropped.looks[0].items[0].photoView&&!dropped.worn[0].items[0].photoView);
  assert.equal(await sha(dropped.items[0].photo),await sha(original));
  assert(oldS.check({...richRecord,version:1}).data.items[0].photoView,'old validator did not guard the incompatible extension');
  await exact(await B.decode(await oldB.encode(base),{verify}),base);
  await exact(await oldB.decode(legacyBackup,{verify}),base);
  const old=await oldS.open({factory:sim.factory,name:'synthetic-upgrade'});
  await assert.rejects(old.load(),/unsupported local wardrobe record/i);
  await assert.rejects(old.save(8,base),/unsupported local wardrobe record/i);
  await assert.rejects(oldB.decode(richBackup,{verify}),/Not a Wardrobe backup/i);
  await exact(S.check(sim.read()).data,prepared);assert.equal(sim.read().revision,8);
  assert.equal(await sha(S.check(sim.read()).data.worn[0].items[0].photoView.image),await sha(derivative));
  old.close();
  console.log('PASS pinned deployed v3 reader: reproduced three silent omissions in unfenced JSON, compatible plain backup both ways, guarded older reads/writes/restores refused, prepared bytes unchanged.');
 }
 // Once a newer capability has been successfully written, avoid silently
 // downgrading its record marker even if photos are explicitly removed.
 const reduced=await current.save(8,base);
 assert.equal(reduced.version,6);assert.equal(sim.read().revision,9);
 await exact(S.check(sim.read()).data,base);
 sim.fail(true);await assert.rejects(current.save(9,prepared,{requiresCompact:true}),/interrupted write/);
 assert.equal(sim.read().version,6);assert.equal(sim.read().revision,9);
 sim.fail(false);const compact=await current.save(9,prepared,{requiresCompact:true});
 assert.equal(compact.version,6);assert.equal(sim.read().revision,10);await exact(S.check(sim.read()).data,prepared);
 await assert.rejects(current.save(9,base),/another tab/);
 assert.equal((await current.save(10,base)).version,6);assert.equal(sim.read().version,6);
 await exact(S.check(sim.read()).data,base);
 const feedbackData={...base,feedback:W.feedback.empty()};feedbackData.feedback.enabled=true;
 sim.fail(true);await assert.rejects(current.save(11,feedbackData),/interrupted write/);assert.equal(sim.read().version,6);assert.equal(sim.read().revision,11);
 sim.fail(false);assert.equal((await current.save(11,feedbackData)).version,6);assert.deepEqual(S.check(sim.read()).data.feedback,feedbackData.feedback);
 await assert.rejects(current.save(11,base),/another tab/);
 assert.equal((await current.save(12,base)).version,6);assert.equal(sim.read().version,6);assert.equal(S.check(sim.read()).data.feedback,undefined);current.close();
 console.log('PASS feedback with protected binary record commits atomically and remains sticky after clearing feedback, without modifying history.');
 console.log('PASS compact-only capacity with protected binary record commits atomically, refuses stale writes, sticks after reducing capacity.');
 console.log('PASS release compatibility: no automatic migration write, failed update preserves v1, atomic v6 binary fence, history-only detection, exact original/prepared bytes, previous JSON import and sticky compatibility marker.');
})().catch(e=>{console.error(e);process.exitCode=1;});
