/* Production codec and guarded capacity, including real-size synthetic
 * byte-identical snapshots. No owner photos or hosted/browser quota claims. */
'use strict';
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),path=require('node:path');
const W=require('./wardrobe-core'),B=require('./backup'),C=require('./compact-backup'),S=require('./store');
const {fixture,fingerprint,verify}=require('./qa/compact-backup-test.cjs');
const result=spawnSync(process.execPath,[path.join(__dirname,'qa/compact-backup-test.cjs'),'--runtime'],{stdio:'inherit'});
assert.equal(result.status,0,'runtime codec must pass the full prototype regression independently');
(async()=>{
 const d=fixture(),file=await C.encode(d),legacy=B.estimate(d);
 assert(file.size<legacy);const cap=file.size;
 assert.equal((await C.checkWrite(W.empty(),d,{cap:legacy})).requiresCompact,false);
 const allowed=await C.checkWrite(W.empty(),d,{cap});
 assert.equal(allowed.requiresCompact,true);assert.equal(allowed.compactBytes,file.size);
 assert.deepEqual(await fingerprint(await C.decode(file,{verify})),await fingerprint(d));
 // Refuse new oversized records and prevent a previously exportable compact
 // collection from becoming unexportable even if its JSON size falls.
 await assert.rejects(C.checkWrite(W.empty(),d,{cap:cap-1}),/backup limit/);
 const prior=fixture();for(let i=0;i<20;i++)prior.looks.push({...prior.looks[0],id:'extra'+i});
 const priorCap=(await C.encode(prior)).size;
 const bad=fixture();bad.items[0].photo=new Blob([new Uint8Array(priorCap)],{type:'image/png'});
 assert(B.estimate(bad)<B.estimate(prior));
 await assert.rejects(C.checkWrite(prior,bad,{cap:priorCap}),/backup limit/);
 // Legacy oversized maintenance remains possible only if both formats are
 // already incapable of exporting and the legacy byte budget does not grow.
 const old=fixture(),smaller={...old,looks:old.looks.slice(0,1)};
 assert.equal((await C.checkWrite(old,smaller,{cap:100})).oversized,true);
 await assert.rejects(C.checkWrite(smaller,old,{cap:100}),/backup limit/);
 // Same MIME + bytes, not contentVersion or name, is the dedup criterion.
 const base=fixture();const big=new Blob([new Uint8Array(7*1048576)],{type:'image/jpeg'});
 base.items=base.items.map(g=>({...g,photo:big}));base.looks=[];base.worn=[];
 for(let i=0;i<8;i++)base.looks.push({...W.snapshot(base.items,'everyday','Large repeated snapshot'),id:'big'+i});
 const plan=await C.checkWrite(W.empty(),base);
 assert(B.estimate(base)>B.CAP);assert(plan.requiresCompact);assert(plan.compactBytes<8*1048576);
 assert.equal(S.envelope(base,2,1,plan.requiresCompact).version,3);
 assert.equal(S.check(S.envelope(base,2,1,true)).version,3);
 assert.equal(S.envelope(W.empty(),3,3).version,3);
 assert.equal(S.envelope(d,1).version,2);
 console.log('PASS production capacity fast JSON path, compact-only guarded writes, fail-closed new capacity, oversized legacy remediation, 252 MiB repeated JSON payload within 8 MiB compact, sticky marker 3.');
})().catch(e=>{console.error(e);process.exitCode=1;});
