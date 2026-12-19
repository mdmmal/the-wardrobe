/* Optional exact two-release artifact audit:
 * node app/release-boundary-test.cjs /path/to/old-checkout
 * Both checkouts must have built default app/dist/release. No real browser,
 * network, owner data or release publication. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const oldDir=process.argv[2];if(!oldDir)throw Error('Supply the pinned previous release source checkout.');
const rawHash=data=>crypto.createHash('sha256').update(data).digest('hex');
const allow=['app-shell.txt','index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','sw.js'].sort();
function load(folder){
 const files=Object.fromEntries(fs.readdirSync(folder).map(k=>[k,fs.readFileSync(path.join(folder,k))]));
 assert.deepEqual(Object.keys(files).sort(),allow);
 assert(files['index.html'].equals(files['app-shell.txt']));
 const html=files['index.html'].toString(),worker=files['sw.js'].toString(),build=html.match(/name="wardrobe-release" content="([a-f0-9]+)"/)[1];
 const digests=JSON.parse(worker.match(/^const DIGESTS=(.*);$/m)[1]);assert(worker.includes("const BUILD='"+build+"'"));
 assert.deepEqual(Object.keys(digests).sort(),allow.filter(x=>!['sw.js','index.html'].includes(x)));
 for(const [name,hash] of Object.entries(digests))assert.equal(rawHash(files[name]),hash);
 assert(html.includes("const NAME='wardrobe-v1-local'"));assert(html.includes('globalThis.WardrobeApprovedArtPacks=[];'));
 for(const marker of ['WRDBQ001','wardrobe-qa-compact','wardrobe-v1-intake-qa-','wardrobe-v1-pwa-qa','TEST_ART_PACK'])assert(!html.includes(marker),marker);
 return {files,worker,build,digests,indexHash:rawHash(files['index.html']),total:Object.values(files).reduce((n,b)=>n+b.length,0)};
}
const prior=load(path.join(path.resolve(oldDir),'app/dist/release')),current=load(path.join(__dirname,'dist/release'));
assert.notEqual(prior.build,current.build);
const scope='https://wardrobe-private.invalid/wardrobe/',prefix='wardrobe-shell:'+scope+':';
const oldKey=prefix+prior.build,newKey=prefix+current.build,other='wardrobe-shell:https://wardrobe-private.invalid/sibling/:other',art='wardrobe-art:v1:'+scope+'approved-fixture',unrelated='separate-app';
const cacheState=new Map([[other,new Map()],[art,new Map()],[unrelated,new Map()]]);
let served=prior,transport=true,mixed=null,requests=[];
const caches={open:async key=>{
 if(!cacheState.has(key))cacheState.set(key,new Map());
 const c=cacheState.get(key);return {match:async u=>c.get(u)?.clone(),put:async(u,r)=>c.set(u,r.clone())};
},keys:async()=>[...cacheState.keys()],delete:async k=>cacheState.delete(k)};
function create(release){
 const listeners={};let claims=0;
 const ctx={self:{registration:{scope},clients:{claim:async()=>{claims++}},addEventListener:(name,fn)=>{listeners[name]=fn}},caches,URL,Response,Uint8Array,crypto:crypto.webcrypto,
  fetch:async(url,opts)=>{
   const u=new URL(url);requests.push(u.href);
   assert.equal(u.origin,new URL(scope).origin);assert.equal(opts.credentials,'same-origin');assert.equal(opts.redirect,'error');
   if(!transport)throw Error('offline fixture');const name=u.pathname.split('/').pop();
   assert(Object.hasOwn(served.files,name));
   return new Response(name===mixed?.name?mixed.release.files[name]:served.files[name],{status:200});
  }};
 vm.runInNewContext(release.worker,ctx);
 function life(type){let p;listeners[type]({waitUntil:x=>p=x});return p;}
 function request(url=scope,mode='navigate',method='GET'){let p;listeners.fetch({request:{url,mode,method},respondWith:x=>p=x});return p;}
 async function status(type='WARDROBE_SHELL_STATUS',build=release.build){let p,result;listeners.message({data:{type,build},ports:[{postMessage:x=>result=x}],waitUntil:x=>p=x});await p;return result;}
 return {life,request,status,claims:()=>claims};
}
const preserved=()=>assert(cacheState.has(other)&&cacheState.has(art)&&cacheState.has(unrelated));
const bodyHash=async promise=>rawHash(Buffer.from(await (await promise).arrayBuffer()));
async function shell(w,r){assert.equal(await bodyHash(w.request()),r.indexHash);assert.equal(await bodyHash(w.request(scope+'index.html')),r.indexHash);}
(async()=>{
 const old=create(prior),next=create(current);
 await old.life('install');await old.life('activate');assert.equal(old.claims(),1);await shell(old,prior);
 transport=false;requests=[];await shell(old,prior);assert.equal(requests.length,0);transport=true;
 // Mixed rollout: all fetched resources except app-shell from next release.
 served=current;mixed={name:'app-shell.txt',release:prior};
 await assert.rejects(next.life('install'),/integrity mismatch/);assert(!cacheState.has(newKey));assert(cacheState.has(oldKey));await shell(old,prior);preserved();
 // A fully verified waiting version can be installed while prior cache
 // remains intact. The lifecycle transition is explicitly simulated here.
 mixed=null;await next.life('install');assert(cacheState.has(oldKey)&&cacheState.has(newKey));assert.equal(next.claims(),0);
 assert((await next.status()).complete);transport=false;await shell(old,prior);await shell(next,current);
 const wrong=await old.status('WARDROBE_SHELL_REPAIR',current.build);assert.match(wrong.error,/different build/);assert(wrong.complete);
 await next.life('activate');assert.equal(next.claims(),1);assert(!cacheState.has(oldKey));preserved();await shell(next,current);
 for(const file of ['icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'])assert.equal(await bodyHash(next.request(scope+file,'cors')),rawHash(current.files[file]));
 // Cached corruption cannot be silently repaired with bytes from the
 // rollback build. Recover only after exact current bytes are served.
 cacheState.get(newKey).delete(scope+'app-shell.txt');assert.equal((await next.request()).status,503);
 transport=true;served=prior;assert.equal((await next.request()).status,503);
 assert(!(await next.status()).complete);served=current;
 assert((await next.status('WARDROBE_SHELL_REPAIR')).complete);await shell(next,current);
 // Simulate a candidate rollback installation without activating an older
 // production app against unknown data. The data fence is separate.
 const rollback=create(prior);await assert.rejects(rollback.life('install'),/integrity mismatch/);
 assert(cacheState.has(newKey)&&!cacheState.has(oldKey));served=prior;
 await rollback.life('install');assert(cacheState.has(oldKey)&&cacheState.has(newKey));assert.equal(rollback.claims(),0);await shell(next,current);preserved();
 for(const [url,method,mode] of [[scope+'?login=abc','GET','navigate'],[scope+'backup.json','GET','cors'],[scope+'closet.json','GET','cors'],[scope+'qa.html','GET','navigate'],['https://other.invalid/x','GET','cors'],[scope+'index.html','POST','navigate']])assert.equal(next.request(url,mode,method),undefined);
 console.log('PASS exact two-release package and worker simulation: '+prior.build+' ('+prior.total+' bytes) -> '+current.build+' ('+current.total+' bytes); failed mixed install, waiting cache isolation, explicit activation, offline hashes, corruption/refusal and exact repair, reverse staging without activation, scoped privacy allowlist.');
 console.log(JSON.stringify({prior:{build:prior.build,indexHash:prior.indexHash,bytes:prior.total},current:{build:current.build,indexHash:current.indexHash,bytes:current.total}}));
})().catch(e=>{console.error(e);process.exitCode=1;});
