'use strict';
const assert=require('node:assert/strict'),H=require('./storage-health');
const M=1048576;
(async()=>{
 let requests=0,reads=0;
 const fixture={async persisted(){assert.equal(this,fixture);reads++;return false;},async estimate(){assert.equal(this,fixture);return {usage:8*M,quota:100*M};},persist(){assert.equal(this,fixture);requests++;return Promise.resolve(true);}};
 assert.equal(H.manager({storage:fixture}),fixture);
 assert.equal(H.manager({get storage(){throw Error('unavailable');}}),null);
 const read=await H.inspect(fixture);
 assert.deepEqual(read,{persistence:{status:'not-granted'},quota:{status:'ok',usage:8*M,limit:100*M,remaining:92*M,low:false},canRequest:true});
 assert.equal(reads,1);assert.equal(requests,0);
 const requested=H.request(fixture);assert.equal(requests,1,'persist invoked during explicit action, before any await');
 assert.deepEqual(await requested,{status:'granted'});assert.equal(reads,1);
 console.log('PASS: storage health is read-only until explicitly requested, binds native methods, reports origin quota and persistence separately.');
 for(const [usage,limit,low,remaining] of [[84,100,false,16],[85,100,true,15],[900,1000,true,100],[110,100,true,0],[0,100,false,100]]){
  const health=await H.inspect({persisted:()=>true,estimate:()=>({usage:usage*M,quota:limit*M})});
  assert.equal(health.quota.low,low);assert.equal(health.quota.remaining,remaining*M);assert.equal(health.persistence.status,'granted');
 }
 for(const fake of [null,{},{usage:NaN,quota:100},{usage:-1,quota:1},{usage:1,quota:0},{usage:1,quota:Infinity},{usage:'1',quota:2},{usage:1,quota:Number.MAX_SAFE_INTEGER+1}]){
  assert.equal((await H.inspect({estimate:()=>fake})).quota.status,'unavailable');
 }
 console.log('PASS: low remaining bytes / high ratio / over-quota estimates are advisory; malformed estimates are never represented as free space.');
 assert.deepEqual(await H.inspect(null),{persistence:{status:'unsupported'},quota:{status:'unsupported'},canRequest:false});
 assert.equal((await H.request(null)).status,'unsupported');
 assert.equal((await H.request({persist:()=>false})).status,'not-granted');
 assert.equal((await H.request({persist:()=>undefined})).status,'unavailable');
 assert.equal((await H.request({persist:()=>{throw Error('rejected');}})).status,'unavailable');
 assert.equal((await H.request({persist:()=>Promise.reject(Error('rejected'))})).status,'unavailable');
 const failed=await H.inspect({persisted:()=>Promise.reject(Error('denied')),estimate:()=>({usage:1,quota:3})});
 assert.equal(failed.persistence.status,'unavailable');assert.equal(failed.quota.status,'ok');
 const stalled=await H.inspect({persisted:()=>new Promise(()=>{}),estimate:()=>new Promise(()=>{})},{timeout:5});
 assert.equal(stalled.persistence.status,'timeout');assert.equal(stalled.quota.status,'timeout');
 assert.equal((await H.request({persist:()=>new Promise(()=>{})},{timeout:5})).status,'timeout');
 console.log('PASS: absent, denied, rejected, malformed and slow browser APIs degrade without treating a failed request as granted.');
})().catch(e=>{console.error(e);process.exitCode=1;});
