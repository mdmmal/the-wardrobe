/* Synthetic byte fixtures and fault-injected transaction event semantics.
 * NOT a native IndexedDB implementation or physical browser quota test. */
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const W=require('./wardrobe-core'),B=require('./backup'),S=require('./store');
const {createCanvas}=require('@napi-rs/canvas');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=','base64');
const original=new Blob([png],{type:'image/png'});
const sha=async b=>crypto.createHash('sha256').update(Buffer.from(await b.arrayBuffer())).digest('hex');
const json=d=>new Blob([JSON.stringify(d)],{type:'application/json'});
function fixture(count,saved,worn){
 const d=W.empty(),seed=W.demo().slice(0,3);
 d.items=Array.from({length:count},(_,i)=>({...seed[i%3],id:'g'+i,name:'Synthetic Écru 🧥 '+i,asset:null,provenance:'owned',photo:original,contentVersion:'v'+i}));
 const c=createCanvas(512,640),ctx=c.getContext('2d');ctx.fillStyle='#4b6654';ctx.fillRect(12,12,450,600);
 d.items[0].photoView={...W.photoPrep.initial(),image:new Blob([c.toBuffer('image/png')],{type:'image/png'})};
 const pieces=d.items.slice(0,3),make=(n,wear)=>({...W.snapshot(pieces,'everyday','Historical '+n,wear?original:null),id:(wear?'w':'s')+n,construction:W.construction.infer(pieces),method:'manual'});
 d.looks=Array.from({length:saved},(_,i)=>make(i,false));
 d.worn=Array.from({length:worn},(_,i)=>make(i,true));
 d.items[0].name='Edited current record';d.items[0].contentVersion='edited';d.items[0].archived=true;
 return d;
}
const {fakeFactory}=require('./storage-test-fixture.cjs');
(async()=>{
 const d=fixture(150,100,100),backup=await B.encode(d),budget=B.budget(d);
 assert.equal(backup.size,B.estimate(d));assert.equal(budget.size,backup.size);
 assert.equal(budget.remaining,B.CAP-backup.size);assert(budget.closet+budget.saved+budget.worn<budget.size);
 assert(budget.saved>budget.closet&&budget.worn>budget.saved);
 let verified=0,inFlight=0;const ph=await sha(original),view=await sha(d.items[0].photoView.image);
 const progress=[];
 const recovered=await B.decode(backup,{verify:async photo=>{
  assert.equal(++inFlight,1);const hash=await sha(photo);assert([ph,view].includes(hash));verified++;inFlight--;
 },onProgress:p=>progress.push(p)});
 assert.equal(verified,2); // two distinct byte/MIME payloads, 1051 logical references
 assert.equal(progress[0].completed,0);assert.equal(progress.at(-1).completed,1051);
 const payloads=[];const collect=g=>{if(g.photo)payloads.push(g.photo);if(g.photoView)payloads.push(g.photoView.image);};
 recovered.items.forEach(collect);for(const h of [...recovered.looks,...recovered.worn]){collect(h);h.items.forEach(collect);}
 assert.equal(payloads.length,1051);for(const p of payloads)assert([ph,view].includes(await sha(p)));
 assert.equal(new Set(payloads).size,2);
 assert.equal(recovered.items.length,150);assert.equal(recovered.looks.length,100);assert.equal(recovered.worn.length,100);
 assert.equal(recovered.items[0].contentVersion,'edited');assert.equal(recovered.looks[0].items[0].contentVersion,'v0');
 assert.notEqual(recovered.looks[0].items[0].name,recovered.items[0].name);
 assert.equal(await sha(recovered.looks[99].items[0].photoView.image),view);
 assert.equal(await sha(recovered.worn[99].photo),ph);
 for(const field of ['items','looks','worn']){
  const over={...d,[field]:[...d[field],{...d[field][0],id:'overflow'}]};
  assert.throws(()=>B.estimate(over),/record limit/);
  await assert.rejects(B.encode(over),/record limit/);
 }
 await assert.rejects(B.encode(d,{cap:backup.size-1}),/limit/);
 assert.equal((await B.encode(d,{cap:backup.size})).size,backup.size);
 assert.throws(()=>B.checkWrite(W.empty(),d,backup.size-1),/backup limit/);
 assert.equal(B.checkWrite(d,d,backup.size-1),backup.size);
 const trimmed={...d,worn:d.worn.slice(1)};assert(B.checkWrite(d,trimmed,backup.size-1)<backup.size);
 // Archived still occupies the same encoded image payload. Original bytes
 // are immutable even when the historical photo is repeated.
 const active=W.clone(d);active.items[0].archived=false;assert.equal(B.budget(active).closet,budget.closet);
 console.log('PASS max record counts 150/100/100, exact estimate, 1051 exact photo references, two unique payload verifications, history versions, derivative, worn image, count/cap/legacy reduction guards.');
 const raw=JSON.parse(await backup.text());raw.state.worn[99].items[2].photo.data='!!!!';
 let calls=0;await assert.rejects(B.decode(json(raw),{verify:async()=>{calls++;}}),/encoding/);assert.equal(calls,0);
 const ac=new AbortController();let decoded=0;
 await assert.rejects(B.decode(backup,{signal:ac.signal,verify:async()=>{decoded++;ac.abort();}}),/cancelled/);assert.equal(decoded,1);
 const later=new AbortController();await assert.rejects(B.decode(backup,{signal:later.signal,verify:async()=>{},onProgress:({completed})=>{if(completed===3)later.abort();}}),/cancelled/);
 const stopped=new AbortController();stopped.abort();
 await assert.rejects(B.decode(backup,{signal:stopped.signal,verify:async()=>assert.fail()}),/cancelled/);
 const late=JSON.parse(await backup.text());late.state.worn[99].photo.data=btoa('not an image');
 let rejected=0;await assert.rejects(B.decode(json(late),{verify:async p=>{if(++rejected===2){assert.equal(await p.text(),'not an image');throw Error('simulated undecodable photo');}}}),/undecodable photo/);assert.equal(rejected,2);
 console.log('PASS late corrupt base64 rejected before image verification, cancellation before/during sequential validation and failed image validation never return restorable data.');
 // Exercise store.js with fault events including a requested write that
 // succeeds before an abort. Use smaller, realistic exact fixtures.
 const start=fixture(3,1,1),fake=fakeFactory(S.envelope(start,7));
 const a=await S.open({factory:fake.factory,name:'synthetic-resilience'}),next=W.clone(start);next.items[0].name='Next edit';
 const before=await a.load();
 const auditPuts=fake.requests.length;
 const audit=await a.auditPhotos({decode:async p=>assert([ph,view].includes(await sha(p)))});
 assert.equal(audit.revision,7);assert.equal(audit.complete,true);assert.equal(audit.checked,13);
 assert.deepEqual(audit.groups,{original:{readable:3,unreadable:0,undecodable:0},prepared:{readable:1,unreadable:0,undecodable:0},history:{readable:9,unreadable:0,undecodable:0}});
 assert.equal(fake.requests.length,auditPuts);assert.equal(fake.read().revision,7);
 const faulty=W.clone(start),badRead=new Blob([png],{type:'image/png'});
 badRead.arrayBuffer=async()=>{throw Error('unreadable');};
 faulty.items[0].photo=badRead;
 const corrupt=new Blob(['not an image'],{type:'image/png'});faulty.items[1].photo=corrupt;
 const results=await S.inspectPhotos(faulty,{decode:async p=>{if(await p.text()==='not an image')throw Error('cannot decode');}});
 assert.deepEqual(results.groups.original,{readable:1,unreadable:1,undecodable:1});
 assert.equal(results.checked,13);assert.equal(faulty.items[0].photo,badRead);assert.equal(faulty.items[1].photo,corrupt);
 const slow=W.clone(start);slow.items[0].photo=new Blob([png],{type:'image/png'});slow.items[0].photo.arrayBuffer=()=>new Promise(()=>{});
 const timed=await S.inspectPhotos(slow,{timeout:5,decode:async()=>assert.fail()});assert.equal(timed.complete,false);assert.equal(timed.checked,0);
 const cancel=new AbortController();await assert.rejects(S.inspectPhotos(start,{signal:cancel.signal,decode:async()=>{},onProgress:()=>cancel.abort()}),/cancelled/);
 console.log('PASS fresh read-only photo audit, scope counts, unreadable vs undecodable, bounded timeout and cancellation, no writes or revision changes.');

 // A valid Blob header is not evidence that its backing bytes are readable.
 // The edit must never overwrite the entire record when any retained image
 // fails a read, even if the edited garment itself has no photo change.
 const unreadable=W.clone(start),bad=new Blob([png],{type:'image/png'});
 bad.arrayBuffer=async()=>{throw Error('simulated stale backing file');};
 unreadable.items[1].photo=bad;unreadable.items[0].name='Do not commit';
 const beforeFault=fake.requests.length;
 await assert.rejects(a.save(7,unreadable),/photo.*read/i);
 assert.equal(fake.requests.length,beforeFault);assert.equal(fake.read().revision,7);
 const short=W.clone(start),shortBlob=new Blob([png],{type:'image/png'});
 shortBlob.arrayBuffer=async()=>new ArrayBuffer(1);short.worn[0].photo=shortBlob;
 await assert.rejects(a.save(7,short),/photo.*read/i);
 assert.equal(fake.requests.length,beforeFault);assert.equal(fake.read().revision,7);
 const truncated=W.clone(start),partial=new Blob([png],{type:'image/png'});
 partial.slice=()=>new Blob([png.subarray(0,1)],{type:'image/png'});
 truncated.items[1].photo=partial;
 await assert.rejects(B.encode(truncated),/photo.*read/i);
 await assert.rejects(require('./compact-backup').encode(short),/photo.*read/i);
 console.log('PASS unreadable unrelated original and truncated historical photo refuse the whole metadata edit before put; short reads refuse both backup codecs.');
 fake.setFault('quota');await assert.rejects(a.save(7,next),e=>e.name==='QuotaExceededError'&&/storage is full/.test(e.message));
 assert.equal((await fake.read()).revision,7);assert.equal(fake.read().data.items[0].name,before.data.items[0].name);
 fake.setFault('abort-after-put');await assert.rejects(a.save(7,next),/interrupted transaction/);assert.equal(fake.read().revision,7);
 fake.setFault(null);const committed=await a.save(7,next);assert.equal(committed.revision,8);assert.equal(fake.read().data.items[0].name,'Next edit');
 const stored=fake.read();assert.equal(stored.version,7);assert.equal(stored.photoPayloads.length,2);
 assert(stored.photoPayloads.every(p=>!p.bytes&&fake.payloads().get(p.key) instanceof ArrayBuffer&&fake.payloads().get(p.key).byteLength===p.size));
 function noBlob(x){if(x instanceof Blob)return false;if(x&&typeof x==='object'&&!(x instanceof ArrayBuffer))return Object.values(x).every(noBlob);return true;}
 assert(noBlob(stored));assert.equal(stored.data.items[0].photo.photoRef,stored.data.worn[0].photo.photoRef);
 const cold=await S.open({factory:fake.factory});const reopened=await cold.load();
 await S.verifySavedPhotos(committed,reopened);assert.equal(reopened.data.items[0].name,'Next edit');
 const auditBinary=await cold.auditPhotos({decode:async p=>assert([ph,view].includes(await sha(p)))});assert.equal(auditBinary.checked,13);
 cold.close();
 for(const version of [1,2,3,4,5]){
  const legacy=fakeFactory({...S.envelope(start,3),version}),adapter=await S.open({factory:legacy.factory});
  const loaded=await adapter.load();assert.equal(legacy.requests.length,0);assert.equal(legacy.read().version,version);
  const change=S.cloneDraft(loaded.data);change.items[0].name='Metadata-only edit';
  const saved=await adapter.save(3,change);assert.equal(saved.version,7);assert.equal(legacy.read().version,7);
  await S.verifySavedPhotos(saved,await adapter.load());adapter.close();
 }
 console.log('PASS separate immutable payloads and atomic manifest, two exact deduplicated payloads, cold reopen and audit, all five legacy markers migrate only on explicit save.');
 const puts=fake.requests.length;await assert.rejects(a.save(7,start),/another tab/);assert.equal(fake.requests.length,puts);assert.equal(fake.read().revision,8);
 assert.equal(await sha(S.check(fake.read(),fake.payloads()).data.worn[0].photo),ph);assert.equal(await sha(S.check(fake.read(),fake.payloads()).data.looks[0].items[0].photoView.image),view);
 fake.setFault('read-error');await assert.rejects(a.load(),/read failed/);assert.equal(fake.read().revision,8);
 fake.setFault('closed');await assert.rejects(a.load(),/connection is closed/);a.close();
 fake.setFault(null);fake.setOpen('blocked');await assert.rejects(S.open({factory:fake.factory}),/Close other/);
 fake.setOpen('late');const closes=fake.closes();await assert.rejects(S.open({factory:fake.factory,timeout:1}),/timed out/);await new Promise(r=>setTimeout(r,30));assert.equal(fake.closes(),closes+1);
 // This is a storage test, not a recognition test: each synthetic image
 // has different valid PNG bytes. Alternate metadata edits and fresh opens
 // so an unrelated image cannot hide behind deduplication of identical bytes.
 const mixed=fixture(5,1,1);
 for(let i=0;i<mixed.items.length;i++){
  const c=createCanvas(40+i,50+i),ctx=c.getContext('2d');ctx.fillStyle=['#222222','#355778','#785d49','#646b3d','#dfd2bb'][i];ctx.fillRect(1,1,c.width-2,c.height-2);
  mixed.items[i].photo=new Blob([c.toBuffer('image/png')],{type:'image/png'});
 }
 const hashes=await Promise.all(mixed.items.map(g=>sha(g.photo)));assert.equal(new Set(hashes).size,5);
 const repeated=fakeFactory(S.envelope(mixed,40));
 const first=await S.open({factory:repeated.factory});await first.save(40,mixed);first.close();
 const initialManifest=repeated.read(),initialPayloads=repeated.payloads(),migratedWrites=repeated.requests.length;
 for(let i=0;i<12;i++){
  const adapter=await S.open({factory:repeated.factory}),r=await adapter.load(),draft=S.cloneDraft(r.data);
  assert.deepEqual(await Promise.all(r.data.items.map(g=>sha(g.photo))),hashes);
  draft.items[i%5].name='Repeated metadata edit '+i;
  const saved=await adapter.save(r.revision,draft);assert.equal(saved.version,7);
  for(let j=0;j<5;j++)assert.equal(saved.data.items[j].photo,r.data.items[j].photo,'retain live detached preview identity');
  assert.equal(saved.photoVerificationFailed,undefined);
  await S.verifySavedPhotos(saved,await adapter.load());adapter.close();
 }
 const tableBytes=repeated.read().photoPayloads.reduce((n,p)=>n+p.size,0);
 const photoAdds=repeated.requests.filter(p=>p.kind==='add');
 assert.equal(repeated.puts(),13);assert.equal(photoAdds.length,repeated.read().photoPayloads.length);
 assert.equal(photoAdds.reduce((n,p)=>n+p.payloadBytes,0),tableBytes);
 assert.equal(repeated.requests.slice(migratedWrites).length,12);
 assert(repeated.requests.slice(migratedWrites).every(p=>p.kind==='put'&&p.key==='wardrobe'&&p.payloadBytes===0));
 assert.deepEqual(repeated.read().photoPayloads,initialManifest.photoPayloads);assert.deepEqual(repeated.payloads(),initialPayloads);
 console.log('PASS immutable payloads: '+tableBytes+' photo bytes inserted on migration; 12 later metadata-only edits submit zero photo bytes (logical writes, not physical disk I/O).');
 const r=await S.open({factory:repeated.factory}),last=await r.load();
 assert.equal(last.revision,53);assert.deepEqual(await Promise.all(last.data.items.map(g=>sha(g.photo))),hashes);
 await S.verifySavedPhotos({version:7,revision:last.revision,data:mixed},last);
 assert.deepEqual(last.data.looks,mixed.looks);assert.equal(await sha(last.data.worn[0].photo),ph);
 const lastBackup=await B.encode(last.data);const restored=await B.decode(lastBackup,{verify:async()=>{}});
 assert.deepEqual(await Promise.all(restored.items.map(g=>sha(g.photo))),hashes);
 // An image replacement adds exactly one payload, retains prior history and
 // doesn't rewrite any of the existing keys. Removing references is not GC.
 const edited=S.cloneDraft(last.data),oldKeys=repeated.payloads();
 edited.items[1].photo=new Blob([png],{type:'image/png'}); // already in history: reuse
 const mark=repeated.requests.length,shared=await r.save(last.revision,edited);
 assert.equal(repeated.requests.length,mark+1);assert.deepEqual(repeated.payloads(),oldKeys);
 const custom=createCanvas(31,27);custom.getContext('2d').fillRect(1,1,25,23);
 const newPhoto=new Blob([custom.toBuffer('image/png')],{type:'image/png'}),newDraft=S.cloneDraft(shared.data);
 newDraft.items[2].photo=newPhoto;
 const beforeAdd=repeated.read(),beforeKeys=repeated.payloads(),nextRev=shared.revision+1;
 for(const failure of ['payload-quota','quota','abort-after-put']){
  repeated.setFault(failure);await assert.rejects(r.save(shared.revision,newDraft));assert.deepEqual(repeated.read(),beforeAdd);assert.deepEqual(repeated.payloads(),beforeKeys);
 }
 repeated.setFault(null);
 // An existing key with the would-be new revision must not be overwritten.
 const probe=fakeFactory(beforeAdd,beforeKeys),probeAdapter=await S.open({factory:probe.factory});
 await probeAdapter.save(shared.revision,newDraft);const inserted=probe.requests.find(p=>p.kind==='add').key;probeAdapter.close();
 repeated.hold(inserted,new Uint8Array([4,5,6]).buffer);
 await assert.rejects(r.save(shared.revision,newDraft),e=>e.name==='ConstraintError');
 assert.deepEqual(repeated.read(),beforeAdd);assert.deepEqual(repeated.quarantine(inserted),new Uint8Array([4,5,6]).buffer);
 repeated.remove(inserted); // test-only removal of injected collision
 const freshMark=repeated.requests.length,newSaved=await r.save(shared.revision,newDraft);
 assert.equal(newSaved.revision,nextRev);assert.equal(repeated.requests.length-freshMark,2);
 assert.deepEqual(repeated.requests.slice(freshMark).map(p=>p.payloadBytes),[newPhoto.size,0]);
 for(const [key,bytes] of oldKeys)assert.deepEqual(repeated.payloads().get(key),bytes);
 await S.verifySavedPhotos(newSaved,await r.load());assert.deepEqual(newSaved.data.looks,last.data.looks);
 // Tamper with one current payload after preflight but before the write
 // transaction. The edit must abort instead of concealing the damage.
 const committedRaw=repeated.read(),target=committedRaw.photoPayloads[0].key;
 repeated.beforeWrite(records=>{new Uint8Array(records.get(target))[0]^=255;});
 await assert.rejects(r.save(newSaved.revision,newSaved.data),e=>e.code==='photo-record-corrupt');assert.deepEqual(repeated.read(),committedRaw);
 r.close();
 console.log('PASS reuse of history payload, one new photo inserts only its bytes; quota, commit abort, occupied key and preflight/write tamper fence preserve existing data and history.');
 console.log('PASS 12 successive metadata-only edits across fresh connections with five independently encoded photos, unchanged history and exact private backup roundtrip.');
 // Reproduce the owner edit sequence with five independent logical pieces,
 // including prepared and original data. Fault corrupts an unrelated durable
 // photo *after* the commit, despite valid MIME and length.
 const five=fixture(5,1,1),f=fakeFactory(S.envelope(five,21)),guard=await S.open({factory:f.factory});
 const session=await guard.load(),edit=S.cloneDraft(session.data);edit.items[0].cut='boxy';
 const exact=await guard.save(21,edit);assert.equal(exact.photoVerificationFailed,undefined);
 assert.equal(f.read().revision,22);await S.verifySavedPhotos(exact,S.check(f.read(),f.payloads()));
 const second=S.cloneDraft(exact.data);second.items[0].cut='regular';
 f.setFault('corrupt-after-put');
 const warning=await guard.save(22,second);
 assert.equal(warning.photoVerificationFailed,true);assert.equal(warning.revision,23);
 assert.equal(await sha(warning.data.items[1].photo),ph);
 assert.notEqual(await sha(S.check(f.read(),f.payloads()).data.items[1].photo),ph);
 assert.equal(await sha(warning.data.items[0].photoView.image),view);
 const badTable=f.read();badTable.photoPayloads[0].sha='bad';assert.throws(()=>S.check(badTable,f.payloads()),/binary photo table/);
 const badRef=f.read();badRef.data.items[0].photo.photoRef=99;assert.throws(()=>S.check(badRef,f.payloads()),/binary photo table/);
 const badCold=await S.open({factory:f.factory});await assert.rejects(badCold.load(),/integrity check/);
 const writes=f.requests.length;await assert.rejects(badCold.save(23,second),/integrity check/);assert.equal(f.requests.length,writes);badCold.close();
 await assert.rejects(guard.save(23,second),e=>e.code==='photo-save-unverified');assert.equal(f.requests.length,writes);
 const sessionBackup=await B.encode(warning.data);assert.equal(await sha((await B.decode(sessionBackup,{verify:async()=>{}})).items[1].photo),ph);
 // Recovery uses the session's verified backup and preserves the failed raw
 // record, including data newer than the backup. Test the real adapter's
 // event order using this deliberately limited transactional fixture.
 f.setFault(null);const damaged=f.read(),damagedPayloads=f.payloads(),recovery=await S.open({factory:f.factory});
 await assert.rejects(recovery.load(),e=>e.code==='photo-record-corrupt');
 const options={verify:async p=>{const im=await require('@napi-rs/canvas').loadImage(Buffer.from(await p.arrayBuffer()));assert(im.width>0&&im.height>0);}};
 const backupFile=await require('./compact-backup').encode(warning.data);
 const noWrites=f.requests.length;
 await assert.rejects(recovery.recover({revision:23}),/freshly validated/);
 await assert.rejects(recovery.prepareRecovery(new Blob(['bad']),options));
 await assert.rejects(recovery.prepareRecovery(backupFile,{verify:async()=>{throw Error('decode refused');}}),/decode refused/);
 const stop=new AbortController();stop.abort();await assert.rejects(recovery.prepareRecovery(backupFile,{...options,signal:stop.signal}),/cancelled/);
 const cancelled=await recovery.prepareRecovery(backupFile,options);assert.equal(cancelled.items,5);recovery.cancelRecovery(cancelled);
 await assert.rejects(recovery.recover(cancelled),/freshly validated/);assert.equal(f.requests.length,noWrites);
 const ticket=await recovery.prepareRecovery(backupFile,options);assert.equal(ticket.revision,23);
 await assert.rejects(recovery.recover({...ticket}),/freshly validated/);
 assert.deepEqual(f.read(),damaged);assert.equal(f.requests.length,noWrites);
 for(const fault of ['quarantine-quota','payload-quota','quota','abort-after-put']){
  f.setFault(fault);await assert.rejects(recovery.recover(ticket));assert.deepEqual(f.read(),damaged);assert.equal(f.quarantine('wardrobe-recovery-23'),undefined);
 }
 f.setFault(null);
 const moved=structuredClone(damaged);moved.revision++;f.replace(moved);
 await assert.rejects(recovery.recover(ticket),/another tab/);assert.deepEqual(f.read(),moved);
 f.replace(damaged);
 // A previously retained key must never be overwritten.
 const duplicate=fakeFactory(damaged,f.payloads());duplicate.hold('wardrobe-recovery-23',damaged);
 const dupe=await S.open({factory:duplicate.factory}),dt=await dupe.prepareRecovery(backupFile,options);
 await assert.rejects(dupe.recover(dt));assert.deepEqual(duplicate.read(),damaged);assert.deepEqual(duplicate.quarantine('wardrobe-recovery-23'),damaged);dupe.close();
 // A same-revision change after the last async integrity check must
 // not turn a stale recovery confirmation into a new active record.
 const damagedKey=damaged.photoPayloads[damaged.data.items[1].photo.photoRef].key;
 const healthyBytes=await warning.data.items[1].photo.arrayBuffer();
 for(const action of ['repair','metadata','read-error']){
  const racing=fakeFactory(damaged,damagedPayloads),adapter=await S.open({factory:racing.factory});
  const plan=await adapter.prepareRecovery(backupFile,options);
  racing.beforeWrite(records=>{
   if(action==='repair')records.set(damagedKey,healthyBytes.slice(0));
   if(action==='metadata'){const changed=records.get('wardrobe');changed.data.items[0].name='Changed at same revision';}
   if(action==='read-error')racing.setFault('payload-read-error');
  });
  const count=racing.requests.length;
  await assert.rejects(adapter.recover(plan),/changed|read failed/i);
  racing.setFault(null);
  assert.equal(racing.read().revision,23);assert.equal(racing.requests.length,count);
  assert.equal(racing.quarantine('wardrobe-recovery-23'),undefined);
  if(action==='repair'){assert.deepEqual(racing.payloads().get(damagedKey),healthyBytes);await adapter.load();}
  if(action==='metadata')assert.equal(racing.read().data.items[0].name,'Changed at same revision');
  adapter.close();
 }
 console.log('PASS recovery refuses same-revision byte repair, metadata mutation and fresh payload-read error inside the write transaction.');
 const repaired=await recovery.recover(ticket);assert.equal(repaired.recovered,true);assert.equal(repaired.photoVerificationFailed,undefined);assert.equal(repaired.revision,24);
 assert.deepEqual(f.quarantine('wardrobe-recovery-23'),damaged);
 for(const [key,bytes] of damagedPayloads)assert.deepEqual(f.payloads().get(key),bytes);
 await S.verifySavedPhotos(repaired,await recovery.load());await S.verifySavedPhotos({...warning,revision:24},repaired);
 await assert.rejects(recovery.recover(ticket),/freshly validated/);await assert.rejects(recovery.prepareRecovery(backupFile,options),/now pass integrity/);
 const recoveryReopen=await S.open({factory:f.factory});await S.verifySavedPhotos(repaired,await recoveryReopen.load());recoveryReopen.close();
 assert.deepEqual(f.quarantine('wardrobe-recovery-23'),damaged);
 recovery.close();
 console.log('PASS cold integrity recovery: verified compact backup, no writes on validation/cancel/forged ticket; quarantine plus replacement atomic on quota/abort/duplicate/conflict; exact recovered photos/history and fresh open.');
 // Structural corruption uses the same explicit recovery; unknown versions
 // and missing or simply unreadable storage must not qualify.
 for(const raw of [badTable,badRef]){
  const sim=fakeFactory(raw,damagedPayloads),adapter=await S.open({factory:sim.factory});
  await assert.rejects(adapter.load(),e=>e.code==='photo-record-corrupt');
  const plan=await adapter.prepareRecovery(sessionBackup,options),done=await adapter.recover(plan);
  assert.equal(done.photoVerificationFailed,undefined);assert.deepEqual(sim.quarantine('wardrobe-recovery-23'),raw);await S.verifySavedPhotos(done,await adapter.load());adapter.close();
 }
 for(const raw of [null,{...damaged,version:99},S.envelope(start,7)]){
  const sim=fakeFactory(raw,damagedPayloads),adapter=await S.open({factory:sim.factory});
  await assert.rejects(adapter.prepareRecovery(backupFile,options),/No supported damaged/);assert.equal(sim.requests.length,0);adapter.close();
 }
 const failed=fakeFactory(damaged,damagedPayloads),adapter=await S.open({factory:failed.factory});failed.setFault('read-error');
 await assert.rejects(adapter.prepareRecovery(backupFile,options),/read failed/);assert.equal(failed.requests.length,0);
 failed.setFault(null);const plan=await adapter.prepareRecovery(backupFile,options);failed.setFault('corrupt-after-put');
 const unverified=await adapter.recover(plan);assert.equal(unverified.photoVerificationFailed,true);assert.deepEqual(failed.quarantine('wardrobe-recovery-23'),damaged);
 await S.verifySavedPhotos({...warning,revision:24},unverified);
 await assert.rejects(adapter.save(24,unverified.data),e=>e.code==='photo-save-unverified');adapter.close();
 console.log('PASS recovery refuses unknown/missing/unavailable storage, accepts validated JSON for structural photo corruption, and preserves session plus quarantine on unverified recovery commit.');
 // Marker 6 compatibility remains supported, but the exact old adapter
 // must reject a new marker 7 record. Fixture matches the checked-in format.
 const raw6={...initialManifest,version:6,photoPayloads:initialManifest.photoPayloads.map(p=>({mime:p.mime,sha:p.sha,bytes:initialPayloads.get(p.key)}))};
 const migration=fakeFactory(raw6),m=await S.open({factory:migration.factory});
 const migratedFrom=await m.load();assert.equal(migratedFrom.version,6);assert.equal(migration.requests.length,0);
 migration.setFault('quota');await assert.rejects(m.save(migratedFrom.revision,migratedFrom.data));assert.deepEqual(migration.read(),raw6);assert.equal(migration.payloads().size,0);
 migration.setFault(null);const migratedTo=await m.save(migratedFrom.revision,migratedFrom.data);assert.equal(migratedTo.version,7);
 await S.verifySavedPhotos({...migratedFrom,revision:migratedTo.revision,version:7},migratedTo);
 await S.verifySavedPhotos(migratedTo,await m.load());m.close();
 const damaged6=structuredClone(raw6);new Uint8Array(damaged6.photoPayloads[0].bytes)[0]^=255;
 const legacyRace=fakeFactory(damaged6),legacyAdapter=await S.open({factory:legacyRace.factory});
 const legacyTicket=await legacyAdapter.prepareRecovery(await B.encode(migratedFrom.data),options);
 legacyRace.beforeWrite(records=>{records.get('wardrobe').photoPayloads[0].bytes=raw6.photoPayloads[0].bytes.slice(0);});
 await assert.rejects(legacyAdapter.recover(legacyTicket),/changed/);
 assert.deepEqual(legacyRace.read(),raw6);assert.equal(legacyRace.requests.length,0);
 await S.verifySavedPhotos(migratedFrom,await legacyAdapter.load());legacyAdapter.close();
 console.log('PASS marker-6 recovery compares and preserves repaired inline ArrayBuffer bytes, not just JSON metadata.');
 const oldDamage=fakeFactory(damaged6),oldRecover=await S.open({factory:oldDamage.factory});
 await assert.rejects(oldRecover.load(),e=>e.code==='photo-record-corrupt');
 const oldPlan=await oldRecover.prepareRecovery(await B.encode(migratedFrom.data),options),oldFixed=await oldRecover.recover(oldPlan);
 assert.equal(oldFixed.version,7);assert.deepEqual(oldDamage.quarantine('wardrobe-recovery-'+damaged6.revision),damaged6);
 await S.verifySavedPhotos(oldFixed,await oldRecover.load());oldRecover.close();
 if(process.env.WARDROBE_MARKER6_STORE){
  const fs=require('node:fs'),source=fs.readFileSync(process.env.WARDROBE_MARKER6_STORE);
  assert.equal(crypto.createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex'),'3971dca9318d9636a046f53056517c14d3c14ef5');
  const prior={exports:{}};require('node:vm').runInThisContext('(function(module,require){'+source.toString()+'\n})')(prior,require);
  const pinned=await prior.exports.open({factory:migration.factory}),writes=migration.requests.length;
  await assert.rejects(pinned.load(),/unsupported local wardrobe record/i);
  await assert.rejects(pinned.save(migratedTo.revision,migratedTo.data),/unsupported local wardrobe record/i);
  assert.equal(migration.requests.length,writes);pinned.close();
  const exactOld=fakeFactory(raw6),pre=await prior.exports.open({factory:exactOld.factory});const decodedOld=await pre.load();
  const writtenOld=await pre.save(decodedOld.revision,decodedOld.data);assert.equal(writtenOld.version,6);pre.close();
  const modern=await S.open({factory:exactOld.factory}),writtenNew=await modern.save(writtenOld.revision,writtenOld.data);
  await S.verifySavedPhotos({...writtenOld,version:7,revision:writtenNew.revision},await modern.load());modern.close();
  console.log('PASS exact pinned marker-6 reader: legacy write and forward migration, subsequent older read/write refusal with no write.');
 }
 const missing=fakeFactory(initialManifest,initialPayloads),missingAdapter=await S.open({factory:missing.factory});
 missing.remove(initialManifest.photoPayloads[0].key);await assert.rejects(missingAdapter.load(),e=>e.code==='photo-record-corrupt');
 await assert.rejects(missingAdapter.save(initialManifest.revision,mixed),e=>e.code==='photo-record-corrupt');
 const missingPlan=await missingAdapter.prepareRecovery(await B.encode(mixed),options),missingFixed=await missingAdapter.recover(missingPlan);
 await S.verifySavedPhotos(missingFixed,await missingAdapter.load());assert.deepEqual(missing.quarantine('wardrobe-recovery-'+initialManifest.revision),initialManifest);missingAdapter.close();
 const unavailable=fakeFactory(initialManifest,initialPayloads),unavail=await S.open({factory:unavailable.factory});unavailable.setFault('payload-read-error');
 await assert.rejects(unavail.prepareRecovery(backupFile,options),/read failed/);assert.equal(unavailable.requests.length,0);unavail.close();
 const badMetadata=structuredClone(initialManifest);delete badMetadata.data.items;
 const brokenMetadata=fakeFactory(badMetadata,initialPayloads),badAdapter=await S.open({factory:brokenMetadata.factory});
 await assert.rejects(badAdapter.prepareRecovery(backupFile,options),e=>e.code!=='photo-record-corrupt');assert.equal(brokenMetadata.requests.length,0);badAdapter.close();
 const malformed=structuredClone(initialManifest);malformed.photoPayloads[0].key='wardrobe';
 const invalid=fakeFactory(malformed,initialPayloads),invalidAdapter=await S.open({factory:invalid.factory});
 await assert.rejects(invalidAdapter.load(),e=>e.code==='photo-record-corrupt');assert.equal(invalid.requests.length,0);invalidAdapter.close();
 console.log('PASS marker-6 no-write read, failed and successful migration, guarded recovery, missing-key recovery, invalid-key refusal and ordinary payload read errors do not authorize recovery.');
 guard.close();
 console.log('PASS five-piece metadata-only fit edit verifies fresh durable photo bytes; injected same-length corruption after commit preserves session originals/derivatives, pauses writes and allows private session backup.');
 const broken=fakeFactory(null),b=await S.open({factory:broken.factory});await assert.rejects(b.load(),/Missing or unsupported/);await assert.rejects(b.save(0,start),/Missing or unsupported/);assert.equal(broken.read(),null);b.close();
 console.log('PASS fault-injected actual storage adapter: quota request error, post-put abort, commit, stale revision, closed/read failure, blocked/timed-out open and missing-record no reset.');
})().catch(e=>{console.error(e);process.exitCode=1;});
