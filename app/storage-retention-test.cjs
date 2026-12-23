// Synthetic transaction test; not proof of native browser durability.
const assert=require('node:assert/strict');
const W=require('./wardrobe-core'),S=require('./store');
const {fakeFactory}=require('./storage-test-fixture.cjs');
const {createCanvas}=require('@napi-rs/canvas');
const picture=color=>{const c=createCanvas(20,24);const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,20,24);return new Blob([c.toBuffer('image/png')],{type:'image/png'});};
async function setup(){
 const d=W.empty();
 d.items=W.demo().slice(0,4).map((g,i)=>({...g,id:'g'+i,provenance:'owned',asset:null,photo:picture(['red','blue','green','yellow'][i]),contentVersion:'v'+i}));
 d.items[0].photoView={...W.photoPrep.initial(),image:picture('purple')};
 const pieces=d.items.slice(0,3);
 d.looks=[{...W.snapshot(pieces,'everyday','Saved',null),id:'s',construction:W.construction.infer(pieces),method:'manual'}];
 d.worn=[{...W.snapshot(pieces,'everyday','Worn',picture('black')),id:'w',construction:W.construction.infer(pieces),method:'manual'}];
 d.items[0].archived=true;
 const f=fakeFactory(S.envelope()),a=await S.open({factory:f.factory});
 const first=await a.save(0,d),old=f.read();
 const draft=S.cloneDraft(first.data);draft.items[0].photo=picture('white');delete draft.items[0].photoView;draft.items[3].photo=picture('orange');
 const second=await a.save(1,draft);
 const oldKey=old.photoPayloads[old.data.items[3].photo.photoRef].key;
 const active=f.read(),roots=active.photoPayloads.map(p=>p.key);
 assert(!roots.includes(oldKey));
 const bytes=f.payloads().get(oldKey);
 return {f,a,first,second,old,oldKey,active,roots,bytes};
}
(async()=>{
 const {f,a,second,oldKey,active,roots,bytes}=await setup();
 f.hold('wardrobe-photo-0-99',new Uint8Array([1,2]).buffer);
 f.hold('wardrobe-photo-2-99',new Uint8Array([3]).buffer); // same revision always retained
 const before=f.requests.length,t=await a.prepareCleanup(2);
 assert.deepEqual(t,{revision:2,count:2,bytes:bytes.byteLength+2,more:false,recoveryCount:0});
 assert.equal(f.requests.length,before);
 await assert.rejects(a.cleanup({...t}),/Review/);
 const clean=await a.cleanup(t);assert.equal(clean.count,2);assert.equal(clean.photoVerificationFailed,false);
 assert.deepEqual(f.read(),active);assert(!f.payloads().has(oldKey));assert(!f.payloads().has('wardrobe-photo-0-99'));assert(f.payloads().has('wardrobe-photo-2-99'));
 assert.deepEqual(f.requests.slice(before).map(x=>x.kind),['delete','delete']);
 for(const key of roots)assert(f.payloads().has(key));
 await S.verifySavedPhotos(second,await a.load());
 await assert.rejects(a.cleanup(t),/Review/);
 assert.equal((await a.prepareCleanup(2)).count,0);
 console.log('PASS explicit, bounded old-orphan removal; active, archived, original, prepared, saved/worn photos exact on fresh load; no manifest or revision write.');
 const q=await setup();
 q.f.hold('wardrobe-recovery-1',q.old);
 // A corrupt recovery payload is a protected root, not collectible.
 q.f.hold(q.oldKey,new Uint8Array([0]).buffer);
 q.f.hold('wardrobe-photo-0-1',new Uint8Array([1]).buffer);
 const qt=await q.a.prepareCleanup(2);assert.equal(qt.count,1);assert.equal(qt.recoveryCount,1);
 await q.a.cleanup(qt);assert(q.f.payloads().has(q.oldKey));assert.deepEqual(q.f.quarantine('wardrobe-recovery-1'),q.old);
 console.log('PASS damaged recovery photo remains protected; recovery manifest unchanged.');
 const c=await setup();const ct=await c.a.prepareCleanup(2);c.a.cancelCleanup();await assert.rejects(c.a.cleanup(ct),/Review/);
 const changed=await c.a.prepareCleanup(2);c.f.beforeWrite(records=>records.set('wardrobe-recovery-1',c.old));
 await assert.rejects(c.a.cleanup(changed),/changed/);assert(c.f.payloads().has(c.oldKey));assert.equal(c.f.requests.filter(x=>x.kind==='delete').length,0);
 c.f.remove('wardrobe-recovery-1');const stale=await c.a.prepareCleanup(2);await c.a.save(2,c.second.data);await assert.rejects(c.a.cleanup(stale),/changed/);
 console.log('PASS cancelled, forged, consumed and stale tickets rejected; new recovery roots rechecked atomically.');
 const bad=await setup();bad.f.hold('unknown',new ArrayBuffer(1));await assert.rejects(bad.a.prepareCleanup(2),/safely/);bad.f.remove('unknown');
 bad.f.hold('wardrobe-recovery-1',{...bad.old,photoPayloads:[]});await assert.rejects(bad.a.prepareCleanup(2),/safely|invalid/);bad.f.remove('wardrobe-recovery-1');
 bad.f.setFault('key-read-error');await assert.rejects(bad.a.prepareCleanup(2),/key scan/);bad.f.setFault(null);
 for(const fault of ['delete-error','abort-after-delete']){
  const ticket=await bad.a.prepareCleanup(2),snapshot=bad.f.payloads();
  bad.f.setFault(fault);await assert.rejects(bad.a.cleanup(ticket),/delete failed|interrupted cleanup/);bad.f.setFault(null);
  assert.deepEqual(bad.f.payloads(),snapshot);assert.deepEqual(bad.f.read(),bad.active);
 }
 console.log('PASS unknown keys, malformed recovery, failed key scan and aborted deletes fail closed without changing retained data.');
 const post=await setup(),pt=await post.a.prepareCleanup(2);
 post.f.setFault('read-error-after-delete');
 const uncertain=await post.a.cleanup(pt);assert(uncertain.photoVerificationFailed);assert(!post.f.payloads().has(post.oldKey));
 post.f.setFault(null);assert.deepEqual(post.f.read(),post.active);
 await assert.rejects(post.a.save(2,post.second.data),/Writes paused/);
 await assert.rejects(post.a.prepareCleanup(2),/safely/);
 console.log('PASS committed cleanup with failed independent readback reports uncertainty and blocks future writes.');
 const batch=await setup();
 for(let i=0;i<70;i++)batch.f.hold('wardrobe-photo-0-'+i,new Uint8Array([1]).buffer);
 const bt=await batch.a.prepareCleanup(2);assert.equal(bt.count,64);assert(bt.more);await batch.a.cleanup(bt);
 const remaining=await batch.a.prepareCleanup(2);assert.equal(remaining.count,7);assert(!remaining.more);
 const legacy=fakeFactory(S.envelope());const la=await S.open({factory:legacy.factory});await assert.rejects(la.prepareCleanup(0),/safely/);
 console.log('PASS 64-copy batch limit; further review required; legacy records cannot be collected.');
})().catch(e=>{console.error(e);process.exitCode=1;});
