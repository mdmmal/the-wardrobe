/* Optional native rehearsal of EXACT production shell bytes (no publication).
 * Uses only a fresh Playwright browser/context, random loopback origin, and
 * synthetic records. Never connect to a deployed app or persistent profile.
 * Usage: node app/release-native-test.cjs <pinned-v3-checkout> [--chromium-executable=/absolute/path]
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const names=['app-shell.txt','index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','sw.js'].sort();
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const deadline=45000;
function load(folder){
 assert.deepEqual(fs.readdirSync(folder).sort(),names,'Only the seven exact release files are allowed');
 const files=Object.fromEntries(names.map(n=>{assert(fs.lstatSync(path.join(folder,n)).isFile());return [n,fs.readFileSync(path.join(folder,n))];}));
 const html=files['index.html'].toString(),worker=files['sw.js'].toString();
 const build=html.match(/name="wardrobe-release" content="([a-f0-9]{20})"/)?.[1],digests=JSON.parse(worker.match(/^const DIGESTS=(.*);$/m)[1]);
 assert(build&&worker.includes("const BUILD='"+build+"'"));
 assert(files['index.html'].equals(files['app-shell.txt']));
 assert.deepEqual(Object.keys(digests).sort(),names.filter(n=>!['index.html','sw.js'].includes(n)));
 for(const [n,digest] of Object.entries(digests))assert.equal(sha(files[n]),digest,n);
 assert(html.includes("const NAME='wardrobe-v1-local'")&&html.includes('globalThis.WardrobeApprovedArtPacks=[];'));
 for(const marker of ['wardrobe-v1-intake-qa-','wardrobe-v1-pwa-qa','TEST_ART_PACK','WRDBQ001'])assert(!html.includes(marker));
 return {build,files,hashes:Object.fromEntries(names.map(n=>[n,sha(files[n])]))};
}
async function serve(prior,current){
 let served=prior,blocked=false,mixed=false,requests=0,denied=0;
 const server=http.createServer((req,res)=>{
  if(blocked){denied++;req.socket.destroy();return;}
  const raw=req.url||'';
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  if(raw==='/probe'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><title>Isolated release rehearsal</title>');return;}
  const n=raw==='/trial/'?'index.html':raw.startsWith('/trial/')?raw.slice(7):null;
  if(!names.includes(n)){res.writeHead(404);res.end();return;}
  const bytes=(mixed&&n==='app-shell.txt'?prior:served).files[n];requests++;
  const mime=n.endsWith('.js')?'application/javascript':n.endsWith('.png')?'image/png':n.endsWith('.webmanifest')?'application/manifest+json':n.endsWith('.txt')?'text/plain':'text/html';
  res.writeHead(200,{'Content-Type':mime,'Content-Length':bytes.length,'Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:bytes);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 return {base:'http://127.0.0.1:'+server.address().port,select:(release,bad=false)=>{served=release;mixed=bad;},block:x=>{blocked=x;},counts:()=>({requests,denied}),close:()=>new Promise(resolve=>server.close(resolve))};
}
async function main(){
 const [oldDir,flag,...extra]=process.argv.slice(2);
 if(!oldDir||oldDir.startsWith('-')||extra.length||flag&&(!flag.startsWith('--chromium-executable=')||!path.isAbsolute(flag.slice(22))))throw Error('Supply pinned v3 checkout and optional absolute Chromium executable.');
 const override=flag?.slice('--chromium-executable='.length);
 const prior=load(path.join(path.resolve(oldDir),'app/dist/release')),current=load(path.join(__dirname,'dist/release'));
 assert.equal(prior.build,'41741e1e150cfb7ebd54');assert.equal(prior.hashes['index.html'],'7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49');
 assert.notEqual(current.build,prior.build);
 const report={date:new Date().toISOString(),scope:'Exact seven-file production bundles; synthetic disposable localhost browser only; not release publication or target phone',browserVersion:null,binary:override?'explicit Chromium override':'Playwright-managed',prior:{build:prior.build,hashes:prior.hashes},current:{build:current.build,hashes:current.hashes},checks:[],errors:[]};
 const pass=s=>{report.checks.push(s);console.log('PASS '+s);};
 let browser,server,context,app,probe,stage='preflight';
 try{
  browser=await chromium.launch({headless:true,...(override?{executablePath:override}:{})});report.browserVersion=browser.version();
  server=await serve(prior,current);
  const scope=server.base+'/trial/',cacheKey=build=>'wardrobe-shell:'+scope+':'+build;
  context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce',acceptDownloads:true});
  await context.route('**/*',async route=>{if(new URL(route.request().url()).origin===server.base)await route.continue();else await route.abort();});
  const newTab=async()=>{const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));return page;};
  probe=await newTab();await probe.goto(server.base+'/probe');
  // Raw native read only, from outside worker scope. No auto-creation/reset.
  // Compare all ordered metadata and full SHA-256 of every Blob, not display names.
  const raw=()=>probe.evaluate(async()=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('wardrobe-v1-local',1);r.onupgradeneeded=()=>{r.transaction.abort();reject(Error('Unexpected missing database'));};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   let value;try{value=await new Promise((resolve,reject)=>{const tx=db.transaction('state','readonly'),r=tx.objectStore('state').get('wardrobe');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}finally{db.close();}
   const walk=async v=>{if(v instanceof Blob)return {blobType:v.type,bytes:v.size,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await v.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')};if(Array.isArray(v))return Promise.all(v.map(walk));if(v&&typeof v==='object'){const result={};for(const k of Object.keys(v).sort())result[k]=await walk(v[k]);return result;}return v;};
   return walk(value);
  });
  const ready=async build=>app.waitForFunction(b=>window.WardrobePWA?.ready&&window.WardrobePWA.build===b&&!!navigator.serviceWorker.controller,build,{timeout:deadline});
  const open=async(build,offline=false)=>{app=await newTab();const r=await app.goto(scope,{waitUntil:'load',timeout:deadline});if(offline)assert(r?.fromServiceWorker());await ready(build);};
  const close=async()=>{await app.close();app=null;};
  const action=(act,val)=>app.locator('[data-act="'+act+'"]'+(val===undefined?'':'[data-val="'+val+'"]')+':visible').first();
  const click=(act,val)=>action(act,val).click({timeout:deadline});
  const idle=()=>app.waitForFunction(()=>document.querySelector('#main')&&!document.body.hasAttribute('aria-busy')&&!document.querySelector('#main').textContent.includes('Opening your closet'),null,{timeout:deadline});
  const exactCache=async release=>{
   const got=await probe.evaluate(async ({scope,build,names})=>{
    const key='wardrobe-shell:'+scope+':'+build;if(!(await caches.keys()).includes(key))return null;
    const cache=await caches.open(key),result={};
    for(const n of names){const r=await cache.match(new URL(n,scope));if(!r)return null;result[n]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');}
    return result;
   },{scope,build:release.build,names:names.filter(n=>!['index.html','sw.js'].includes(n))});
   assert.deepEqual(got,Object.fromEntries(Object.entries(release.hashes).filter(([n])=>!['index.html','sw.js'].includes(n))));
  };
  const cachesNow=()=>probe.evaluate(()=>caches.keys());
  const update=async expected=>{
   // Observe actual state transition, including install failure.
   const state=await app.evaluate(async scope=>{
    const r=await navigator.serviceWorker.getRegistration(scope);
    return new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('No worker update completion')),30000);
     const inspect=w=>{if(!w)return;const check=()=>{if(['installed','redundant','activated'].includes(w.state)){clearTimeout(timer);resolve(w.state);}};w.addEventListener('statechange',check);check();};
     r.addEventListener('updatefound',()=>inspect(r.installing),{once:true});
     r.update().then(()=>{if(r.installing)inspect(r.installing);else if(r.waiting)inspect(r.waiting);}).catch(e=>{clearTimeout(timer);reject(e);});
    });
   },scope);assert.equal(state,expected);
  };
  const switchAfterClose=async build=>{
   await close();
   await probe.waitForFunction(async scope=>{const r=await navigator.serviceWorker.getRegistration(scope);return r?.active?.state==='activated'&&!r.installing&&!r.waiting;},scope,{timeout:deadline});
   await open(build);await exactCache(build===prior.build?prior:current);
  };
  stage='exact deployed v3, synthetic seed and UI history';
  await open(prior.build);await idle();assert.equal((await raw()).revision,0);
  await app.evaluate(async()=>{
   const s=await LocalStore.open();try{const r=await s.load();if(r.data.items.length)throw Error('Unexpected nonempty trial');
   const d=Wardrobe.empty();for(const [i,g] of Wardrobe.demo().filter(g=>['tee','denim','runner'].includes(g.asset)).entries()){
    const c=document.createElement('canvas');c.width=64;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#eee8db';ctx.fillRect(0,0,64,96);ctx.fillStyle=['#bfc5b4','#333b46','#856e52'][i];ctx.fillRect(8+i,8,46,78);
    const photo=await new Promise(resolve=>c.toBlob(resolve,'image/png'));d.items.push({...g,id:'release-qa-'+g.asset,name:'Synthetic release '+g.name,asset:null,provenance:'owned',photo,contentVersion:'release-qa-'+g.asset});
   }await s.save(r.revision,d);}finally{s.close();}
  });
  await app.reload();await ready(prior.build);await idle();
  await click('save');await app.waitForFunction(()=>document.getElementById('toast').textContent.includes('Look saved.'));
  await click('wear');await app.waitForFunction(()=>document.getElementById('toast').textContent.includes('Marked worn'));
  const baseline=await raw();assert.equal(baseline.version,1);assert.equal(baseline.data.items.length,3);assert.equal(baseline.data.looks.length,1);assert.equal(baseline.data.worn.length,1);await exactCache(prior);
  pass('exact pinned v3 shell installed; three distinct synthetic photos and UI-created saved/worn history committed in native IndexedDB');
  stage='mixed release fails without replacing active prior';
  server.select(current,true);await update('redundant');assert((await cachesNow()).includes(cacheKey(prior.build)));assert(!(await cachesNow()).includes(cacheKey(current.build)));await exactCache(prior);assert.deepEqual(await raw(),baseline);
  pass('mixed old/new network bundle rejected by real worker; prior verified cache and exact record preserved');
  stage='install current while prior clients stay open';
  server.select(current);await update('installed');
  assert((await cachesNow()).includes(cacheKey(prior.build)));await exactCache(current);
  const another=await newTab();await another.goto(scope);assert.equal(await another.locator('meta[name="wardrobe-release"]').getAttribute('content'),prior.build);await another.close();
  assert.equal(await app.locator('meta[name="wardrobe-release"]').getAttribute('content'),prior.build);assert.deepEqual(await raw(),baseline);
  pass('full current bundle waits; prior controlled clients retain old exact build and unchanged storage');
  stage='activate actual current release and verify migration';
  await switchAfterClose(current.build);await idle();assert.deepEqual(await raw(),baseline);await click('nav','Closet');assert.equal(await app.locator('.tile:visible').count(),3);await click('nav','Looks');await click('lookTab','Saved');assert.equal(await app.locator('[data-act="look"]:visible').count(),1);await click('lookTab','Worn');assert.equal(await app.locator('[data-act="look"]:visible').count(),1);
  assert(!(await cachesNow()).includes(cacheKey(prior.build)));pass('actual current release activates, reads the prior native record without writing and renders intact saved/worn history');
  stage='protected write offline';
  await close();server.block(true);await context.setOffline(true);
  const transport=await probe.evaluate(async()=>{try{await fetch('/probe',{cache:'no-store',signal:AbortSignal.timeout(4000)});return true;}catch{return false;}});assert(!transport);
  await open(current.build,true);await idle();await click('rateSuggestion');await app.locator('#feedback-reason').fill('Synthetic recovery rehearsal');await click('saveFeedbackRating','wearable');await app.waitForFunction(()=>document.getElementById('toast').textContent.includes('Rating recorded privately.'));
  const protectedRecord=await raw();assert.equal(protectedRecord.version,4);assert.equal(protectedRecord.revision,baseline.revision+1);assert.equal(protectedRecord.data.feedback.ratings[0].verdict,'wearable');
  for(const k of ['items','looks','worn'])assert.deepEqual(protectedRecord.data[k],baseline.data[k],k);
  pass('cold offline actual current shell writes sticky marker 4 via rating UI, preserving every prior photo byte and history field');
  stage='reconnect and intentionally stage old release only on disposable profile';
  server.block(false);await context.setOffline(false);server.select(prior);
  // Reopen online with current worker, explicit old staging; avoid race with
  // automatic online update by observing already waiting workers if present.
  const existing=await app.evaluate(async scope=>(await navigator.serviceWorker.getRegistration(scope))?.waiting?.state,scope);
  if(existing!=='installed')await update('installed');
  assert.deepEqual(await raw(),protectedRecord);await switchAfterClose(prior.build);await idle();
  assert.match(await app.locator('#main').innerText(),/unsupported local wardrobe record/i);
  assert.equal(await action('save').count(),0);assert.equal(await action('add').count(),0);
  const denied=await app.evaluate(async()=>{
   const s=await LocalStore.open();try{const out=[];for(const run of [()=>s.load(),()=>s.save(0,Wardrobe.empty())])try{await run();out.push('unexpected success');}catch(e){out.push(e.message);}return out;}finally{s.close();}
  });assert(denied.every(e=>/unsupported local wardrobe record/i.test(e)));assert.deepEqual(await raw(),protectedRecord);
  pass('exact v3 rollback refuses protected native record and direct older load/save attempts; no reset, revision or byte change');
  stage='forward recovery with exact current bundle';
  server.select(current);await update('installed');await switchAfterClose(current.build);await idle();
  assert.deepEqual(await raw(),protectedRecord);await click('feedbackLog');assert.match(await app.locator('#sheet').innerText(),/Synthetic recovery rehearsal/);await click('close');
  pass('forward-compatible exact bundle recovers full record and visible rating after rejected older rollback');
  stage='explicit clear retains sticky rollback fence';
  await click('feedbackLog');await click('clearFeedbackAsk');await click('clearFeedback');await app.waitForFunction(()=>document.getElementById('toast').textContent.includes('Feedback cleared.'));
  const cleared=await raw();assert.equal(cleared.version,4);assert.equal(cleared.revision,protectedRecord.revision+1);assert.equal(cleared.data.feedback,undefined);
  for(const k of ['items','looks','worn'])assert.deepEqual(cleared.data[k],baseline.data[k],k);
  await close();await open(current.build);assert.deepEqual(await raw(),cleared);
  assert.equal(report.errors.length,0,report.errors.join('; '));pass('explicit clear and cold reopen retain marker 4 and all original bytes/history; no uncaught page errors');
  report.status='pass';
 }catch(e){report.status='fail';report.stage=stage;report.failure=String(e.stack||e);console.error('FAIL '+stage+': '+e.message);process.exitCode=1;}
 finally{if(server){server.block(false);report.transport=server.counts();}await context?.close();await browser?.close();await server?.close();const dest=path.join(__dirname,'qa/local/release-native.json');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');console.log('Evidence: '+dest);}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={load};
