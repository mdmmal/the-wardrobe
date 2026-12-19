/* Test the exact generated worker without browser or network. Actual cold
 * offline navigation is tested separately in Chromium on the isolated build. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const folder=path.join(__dirname,'dist/release');
const read=n=>fs.readFileSync(path.join(folder,n));
const source=read('sw.js').toString(),index=read('index.html').toString();
const build=index.match(/name="wardrobe-release" content="([a-f0-9]+)"/)[1];
const digestMap=JSON.parse(source.match(/^const DIGESTS=(.*);$/m)[1]);
const names=['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','app-shell.txt'];
assert.deepEqual(Object.keys(digestMap).sort(),names.sort());
for(const [file,digest] of Object.entries(digestMap))assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),digest);
assert.equal(read('app-shell.txt').toString(),index);
assert(source.includes("const BUILD='"+build+"'"));
assert.deepEqual(fs.readdirSync(folder).sort(),[...names,'index.html','sw.js'].sort());
assert(index.includes("const NAME='wardrobe-v1-local'")&&!index.includes("const NAME='wardrobe-v1-pwa-qa'"));
// Baseline release only: QA prototypes, disposable stores/controls and
// unapproved expanded artwork must not reach the production shell.
for(const marker of ['WRDBQ001','wardrobe-qa-compact','wardrobe-v1-intake-qa-','TEST_ART_PACK'])assert(!index.includes(marker),'Unexpected QA code in release: '+marker);
assert(index.includes('globalThis.WardrobeApprovedArtPacks=[];'),'Default production build must not activate expanded art');
assert(!fs.readFileSync(path.join(__dirname,'dist/index.html'),'utf8').includes('<meta name="wardrobe-release"'));
assert(fs.readFileSync(path.join(__dirname,'dist/pwa-qa/index.html'),'utf8').includes("const NAME='wardrobe-v1-pwa-qa'"));
const manifest=JSON.parse(read('manifest.webmanifest'));assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');
for(const size of [180,192,512]){let png=read('icon-'+size+'.png');assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);}
for(const m of [index,fs.readFileSync(path.join(__dirname,'dist/pwa-qa/index.html'),'utf8')])for(const [,script] of m.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
const scope='https://private.invalid/wardrobe/',prefix='wardrobe-shell:'+scope+':',key=prefix+build,previous=prefix+'previous',other='wardrobe-shell:https://private.invalid/another/:old',external='unrelated-app',art='wardrobe-art:v1:'+scope+'test';
const state=new Map([[previous,new Map([['old','old shell']])],[other,new Map()],[external,new Map()],[art,new Map()]]);
let net=true,tamper=false,claim=0,requests=[];
const caches={open:async k=>{if(!state.has(k))state.set(k,new Map());const c=state.get(k);return {put:async(u,r)=>c.set(u,r.clone()),match:async u=>c.get(u)?.clone?.()};},keys:async()=>[...state.keys()],delete:async k=>state.delete(k)};
const listeners={};
const ctx={self:{registration:{scope},clients:{claim:async()=>claim++},addEventListener:(k,f)=>listeners[k]=f},caches,URL,Response,Uint8Array,crypto:crypto.webcrypto,
 fetch:async(url,opts)=>{requests.push(typeof url==='string'?url:url.url);if(!net)throw Error('network down');const name=new URL(typeof url==='string'?url:url.url).pathname.split('/').pop();return new Response(tamper&&name==='app-shell.txt'?'Login page':read(name),{status:200});}
};
vm.runInNewContext(source,ctx);
function lifecycle(type){let promise;listeners[type]({waitUntil:p=>promise=p});return promise;}
function request(url,method='GET',mode='navigate'){let promise;listeners.fetch({request:{url,method,mode},respondWith:p=>promise=p});return promise;}
async function status(type='WARDROBE_SHELL_STATUS',requestedBuild=build){let promise,result;listeners.message({data:{type,build:requestedBuild},ports:[{postMessage:x=>result=x}],waitUntil:p=>promise=p});await promise;return result;}
(async()=>{
 tamper=true;await assert.rejects(lifecycle('install'),/integrity mismatch/);
 assert(!state.has(key)&&state.has(previous));assert.equal(claim,0);
 tamper=false;await lifecycle('install');assert.equal(state.get(key).size,names.length);assert(state.has(previous));assert.equal(claim,0);
 await lifecycle('activate');assert.equal(claim,1);assert(!state.has(previous)&&state.has(other)&&state.has(external)&&state.has(art));
 net=false;requests=[];assert.equal(await (await request(scope)).text(),index);assert.equal(await (await request(scope+'index.html')).text(),index);
 assert.equal(await (await request(scope+'manifest.webmanifest','GET','cors')).text(),read('manifest.webmanifest').toString());assert.equal(requests.length,0);
 for(const [url,method,mode] of [[scope+'?code=auth','GET','navigate'],[scope+'index.html?auth=1','GET','navigate'],[scope+'backup.json','GET','cors'],[scope+'qa.html','GET','navigate'],['https://example.invalid/script.js','GET','cors'],[scope+'index.html','POST','navigate']])assert.equal(request(url,method,mode),undefined);
 assert.equal((await status()).complete,true);
 const brokenIcon=scope+'icon-192.png';
 state.get(key).set(brokenIcon,new Response('corrupt icon'));
 const bad=await status();assert.equal(bad.complete,false);assert.deepEqual(Array.from(bad.missing),['icon-192.png']);
 const wrong=await status('WARDROBE_SHELL_REPAIR','wrong-build');assert.equal(wrong.complete,false);assert.match(wrong.error,/different build/);
 await assert.rejects(request(brokenIcon,'GET','cors'));
 state.get(key).delete(scope+'app-shell.txt');assert.equal((await status()).complete,false);
 const fallback=await request(scope);assert.equal(fallback.status,503);assert((await fallback.text()).includes('No closet records'));
 net=true;const repair=await status('WARDROBE_SHELL_REPAIR');assert.equal(repair.complete,true);assert.equal(repair.missing.length,0);assert.equal(repair.error,null);assert.equal((await status()).complete,true);
 assert.equal(Buffer.compare(Buffer.from(await (await request(brokenIcon,'GET','cors')).arrayBuffer()),read('icon-192.png')),0);
 state.get(key).set(scope+'app-shell.txt',new Response('corrupt shell'));
 assert.equal((await status()).complete,false);
 net=false;assert.equal((await request(scope)).status,503);
 net=true;tamper=true;assert.equal((await request(scope)).status,503);
 tamper=false;assert.equal(await (await request(scope)).text(),index);assert.equal((await status()).complete,true);
 assert(state.has(art));

 state.get(key).delete(scope+'app-shell.txt');tamper=true;const failure=await status('WARDROBE_SHELL_REPAIR');assert.equal(failure.complete,false);assert.match(failure.error,/integrity mismatch: app-shell.txt/);assert(failure.missing.includes('app-shell.txt'));assert(state.get(key).size>0);assert(state.has(other)&&state.has(external)&&state.has(art));
 console.log('PASS: release manifest, exact icon dimensions, integrity map, isolated QA, staged install, failed-update isolation, scoped cleanup, offline navigation, request allowlist, cache eviction, cached corruption, mixed-version rejection and verified repair.');
})().catch(e=>{console.error(e);process.exitCode=1;});
