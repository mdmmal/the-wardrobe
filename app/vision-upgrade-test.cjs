/* Exact v5 -> optional candidate -> protected rollback refusal -> recovery.
 * Uses disposable local browser and synthetic data only. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{chromium}=require('playwright'),{scene}=require('./vision-lab/fixtures.cjs');
const [oldDir,newDir,override]=process.argv.slice(2);assert(oldDir&&newDir);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function load(dir,vision){
 const names=['index.html','app-shell.txt','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
 const files=new Map(names.map(n=>[n,fs.readFileSync(path.join(dir,n))])),html=files.get('index.html').toString(),sw=files.get('sw.js').toString(),build=html.match(/name="wardrobe-release" content="([a-f0-9]+)"/)[1];
 const digests=JSON.parse(sw.match(/^const DIGESTS=(.*);$/m)[1]);assert(files.get('index.html').equals(files.get('app-shell.txt')));
 for(const [n,d] of Object.entries(digests))assert.equal(hash(files.get(n)),d);
 if(vision){const pack=JSON.parse(sw.match(/^const VISION=(.*);$/m)[1]);assert(pack.id);for(const [n,d] of Object.entries(pack.digests)){const b=fs.readFileSync(path.join(dir,n));assert.equal(hash(b),d);files.set(n,b);}}
 const hashes=Object.fromEntries([...files].map(([n,b])=>[n,hash(b)]));return {build,files,hashes};
}
const old=load(oldDir,false),next=load(newDir,true);
assert.deepEqual({build:old.build,hashes:old.hashes},require('./qa/evidence/2026-12-20-iphone-intake-v4-upgrade-chromium152.json').current);
const report={scope:'Exact published v5 static files to optional model candidate, disposable synthetic localhost origin, not owner device or deployment',prior:{build:old.build,hashes:old.hashes},current:{build:next.build,hashes:next.hashes},checks:[],errors:[],date:new Date().toISOString()};
let served=old;
const server=http.createServer((req,res)=>{
 const n=req.url==='/'?'index.html':req.url.slice(1),b=served.files.get(n);
 if(!b||req.method!=='GET'){res.writeHead(404);return res.end();}
 const mime=n.endsWith('.js')||n.endsWith('.mjs')?'text/javascript':n.endsWith('.wasm')?'application/wasm':n.endsWith('.onnx')?'application/octet-stream':n.endsWith('.png')?'image/png':n.endsWith('.txt')?'text/plain':n.endsWith('.webmanifest')?'application/manifest+json':'text/html';
 res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store','Content-Length':b.length});res.end(b);
});
const pass=s=>{report.checks.push(s);console.log('PASS '+s)};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser,context,page;
 try{
  browser=await chromium.launch({headless:true,...(override?{executablePath:override.replace('--chromium-executable=','')}:{})});report.browser=browser.version();
  context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  const ready=async build=>page.waitForFunction(b=>window.WardrobePWA?.build===b&&window.WardrobePWA.ready&&navigator.serviceWorker.controller,build,{timeout:40000});
  const open=async build=>{page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto(url+'/');await ready(build);await page.waitForFunction(()=>!document.querySelector('#main')?.textContent.includes('Opening your closet'));};
  const click=(act,val)=>page.locator('[data-act="'+act+'"]'+(val===undefined?'':'[data-val="'+val+'"]')+':visible').first().click({timeout:20000});
  const idle=()=>page.waitForFunction(()=>!document.body.hasAttribute('aria-busy'),null,{timeout:40000});
  const raw=()=>page.evaluate(async()=>{
   const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('wardrobe-v1-local',1);q.onupgradeneeded=()=>{q.transaction.abort();reject(Error('Missing record'));};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
   let v;try{v=await new Promise((resolve,reject)=>{const tx=db.transaction('state','readonly'),os=tx.objectStore('state'),q=os.get('wardrobe');let raw;
    q.onsuccess=()=>{raw=q.result;if(raw.version===7)for(const p of raw.photoPayloads){const r=os.get(p.key);r.onsuccess=()=>{p.bytes=r.result;};}};tx.oncomplete=()=>resolve(raw);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
   async function walk(x){if(x instanceof Blob)return {mime:x.type,size:x.size,sha:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await x.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')};if(Array.isArray(x))return Promise.all(x.map(walk));if(x&&typeof x==='object')return Object.fromEntries(await Promise.all(Object.entries(x).map(async([k,v])=>[k,await walk(v)])));return x;}if([6,7].includes(v.version)){
    const table=v.photoPayloads;
    const blobs=await Promise.all(table.map(async p=>{if(!(p.bytes instanceof ArrayBuffer))throw Error('Raw photo is not an ArrayBuffer');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',p.bytes)),n=>n.toString(16).padStart(2,'0')).join('');if(hash!==p.sha)throw Error('Raw photo digest mismatch');return new Blob([p.bytes],{type:p.mime});}));
    function expand(x){if(x&&typeof x==='object'){if(Object.keys(x).join(',')==='photoRef'){if(!Number.isSafeInteger(x.photoRef)||!blobs[x.photoRef])throw Error('Invalid raw photo reference');return blobs[x.photoRef];}if(x instanceof Blob)throw Error('Unexpected raw Blob');if(Array.isArray(x))return x.map(expand);return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,expand(v)]));}return x;}
    return walk({version:v.version,revision:v.revision,data:expand(v.data)});
   }return walk(v);
  });
  async function switchTo(release){
   served=release;
   await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
   await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:40000});
   await page.close();page=null;
   // New page is allowed to retry only after waiting workers have had time to
   // activate. No forced skipWaiting or storage reset.
   for(let i=0;i<8;i++){await new Promise(r=>setTimeout(r,300));page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto(url+'/');if(await page.locator('meta[name="wardrobe-release"]').getAttribute('content')===release.build){await ready(release.build);return;}await page.close();page=null;}
   throw Error('Expected release did not activate');
  }
  await open(old.build);
  const fixture=(await scene('tee-ecru__worn-cutout.png',{clutter:true,darkGarment:true})).c.toBuffer('image/png');
  await page.evaluate(async bytes=>{
   const original=new Blob([new Uint8Array(bytes)],{type:'image/png'}),c=document.createElement('canvas');c.width=512;c.height=640;c.getContext('2d').fillRect(50,70,390,480);const prepared=await new Promise(r=>c.toBlob(r,'image/png'));
   const d=Wardrobe.empty();for(const [i,g] of Wardrobe.demo().filter(g=>['tee','denim','runner'].includes(g.asset)).entries())d.items.push({...g,asset:null,id:'trial-'+i,provenance:'owned',contentVersion:'trial-'+i,photo:original,...(i===0?{photoView:{...Wardrobe.photoPrep.initial(),edges:[0,5,0,5],image:prepared}}:{})});
   const snapshot=(id,worn)=>({...Wardrobe.snapshot(d.items,'everyday',id,worn?original:null),id,construction:Wardrobe.construction.infer(d.items),method:'manual'});
   d.looks=[snapshot('saved',false)];d.worn=[snapshot('worn',true)];const s=await LocalStore.open();try{await s.save((await s.load()).revision,d);}finally{s.close();}
  },Array.from(fixture));await page.reload();await ready(old.build);
  const baseline=await raw();assert.equal(baseline.version,2);assert.equal(baseline.data.items[0].photo.sha,hash(fixture));assert.equal(baseline.data.looks.length,1);assert.equal(baseline.data.worn.length,1);
  pass('pinned published v5 creates protected synthetic original, prepared photo and saved/worn history');
  await switchTo(next);assert.deepEqual(await raw(),baseline);
  await click('nav','Closet');await click('item','trial-0');await click('editPiece','trial-0');await click('preparePhoto');
  await page.waitForFunction(()=>document.querySelector('#vision-status')?.textContent.includes('Download once'));await click('visionDownload');await page.waitForFunction(()=>document.querySelector('#vision-status')?.textContent.includes('Model downloaded'),null,{timeout:50000});await idle();
  await click('visionCutout');await page.waitForFunction(()=>document.querySelector('#vision-status')?.textContent.includes('Review the removed area'),null,{timeout:40000});await idle();await click('inspectPhotoRemoval');await click('applyPhotoFrame');await idle();await click('savePiece');await idle();
  const protectedRecord=await raw();assert.equal(protectedRecord.version,7);assert.equal(protectedRecord.revision,baseline.revision+1);assert.deepEqual(protectedRecord.data.items[0].photo,baseline.data.items[0].photo);assert.equal(protectedRecord.data.items[0].photoView.background,'u2netp-309c8469-v1');assert.deepEqual(protectedRecord.data.items.slice(1),baseline.data.items.slice(1));assert.deepEqual(protectedRecord.data.looks,baseline.data.looks);assert.deepEqual(protectedRecord.data.worn,baseline.data.worn);
  pass('real updated editor saves learned derivative on prior prepared garment; original, other records and immutable historical snapshots preserved');
  await switchTo(old);await page.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('unsupported local wardrobe record'));
  assert.deepEqual(await raw(),protectedRecord);const denied=await page.evaluate(async()=>{const s=await LocalStore.open();try{for(const run of [()=>s.load(),()=>s.save(0,Wardrobe.empty())]){try{await run();return false;}catch(e){if(!/unsupported local wardrobe record/i.test(e.message))return false;}}return true;}finally{s.close();}});assert(denied);assert.deepEqual(await raw(),protectedRecord);
  pass('exact old v5 active app refuses native marker-7 load and write, without resetting or changing any bytes');
  await switchTo(next);assert.deepEqual(await raw(),protectedRecord);await click('nav','Closet');assert.equal(await page.locator('.tile:visible').count(),3);
  pass('forward activation recovers all three garments and exact protected record; no private data or real rollback');
  assert.deepEqual(report.errors,[]);report.status='pass';
 }finally{await context?.close();await browser?.close();await new Promise(r=>server.close(r));fs.mkdirSync(path.join(__dirname,'qa/local'),{recursive:true});fs.writeFileSync(path.join(__dirname,'qa/local/vision-upgrade.json'),JSON.stringify(report,null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
