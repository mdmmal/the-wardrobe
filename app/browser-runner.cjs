/* Local-only release-validation driver. Never opens production or an existing
 * profile. All browser storage belongs to new disposable contexts and QA-only
 * generated pages served by an ephemeral loopback server. */
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'dist');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const scenarios=[
 ['foundation','qa.html','ALL BROWSER CHECKS PASSED'],
 ['intake','intake-qa.html','ALL INTAKE UI CHECKS PASSED'],
 ['catalog','catalog-qa.html','ALL CATALOG UI CHECKS PASSED'],
 ['construction','construction-qa.html','ALL CONSTRUCTION UI CHECKS PASSED'],
 ['matcher','matcher-qa.html','ALL MATCHER UI CHECKS PASSED'],
 ['shop','shop-qa.html','ALL SHOP UI CHECKS PASSED'],
 ['looks','looks-qa.html','ALL LOOKS & BACKUP UI CHECKS PASSED'],
 ['mannequin','mannequin-qa.html','ALL MANNEQUIN UI CHECKS PASSED'],
 ['art-offline','art-offline-qa/','ALL ART OFFLINE BROWSER CHECKS PASSED']
];
const pwaNames=['index.html','app-shell.txt','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','sw.js'];
function shellSet(folder){
 const files=Object.fromEntries(pwaNames.map(n=>[n,fs.readFileSync(path.join(folder,n))]));
 verifyShell(files);return files;
}
function verifyShell(files){
 const index=files['index.html'].toString(),worker=files['sw.js'].toString();
 const build=index.match(/name="wardrobe-release" content="([a-f0-9]{20})"/)?.[1];
 assert(build&&worker.includes("const BUILD='"+build+"'"),'QA version mismatch');
 assert(index.includes("const NAME='wardrobe-v1-pwa-qa'")&&!index.includes("const NAME='wardrobe-v1-local'"),'Not a QA-only database');
 assert(files['index.html'].equals(files['app-shell.txt']),'QA shell bytes differ');
 const digests=JSON.parse(worker.match(/^const DIGESTS=(.*);$/m)[1]);
 assert.deepEqual(Object.keys(digests).sort(),pwaNames.filter(x=>!['index.html','sw.js'].includes(x)).sort());
 for(const [name,hash] of Object.entries(digests))assert.equal(sha(files[name]),hash,'Invalid QA digest: '+name);
 return build;
}
function nextShell(base){
 const old=verifyShell(base),build=sha(Buffer.from(old+' explicit local QA update fixture')).slice(0,20);
 const html=base['index.html'].toString().replace('name="wardrobe-release" content="'+old+'"','name="wardrobe-release" content="'+build+'"').replace('</head>','<meta name="wardrobe-qa-update" content="fixture-only"></head>');
 const files={...base,'index.html':Buffer.from(html),'app-shell.txt':Buffer.from(html)};
 const worker=base['sw.js'].toString().replace("const BUILD='"+old+"'","const BUILD='"+build+"'").replace(/^const DIGESTS=(.*);$/m,(_,raw)=>{
  const digests=JSON.parse(raw);for(const n of Object.keys(digests))digests[n]=sha(files[n]);
  return 'const DIGESTS='+JSON.stringify(digests)+';';
 });
 files['sw.js']=Buffer.from(worker);verifyShell(files);return files;
}
function loadFixtures(dir=dist){
 const staticFiles=new Map();
 for(const [,file] of scenarios)if(!file.endsWith('/'))staticFiles.set('/'+file,fs.readFileSync(path.join(dir,file)));
 const qaApp=fs.readFileSync(path.join(dir,'qa-app.html'));
 assert(qaApp.toString().includes("const NAME='wardrobe-v1-intake-qa-'+")&&!qaApp.toString().includes("const NAME='wardrobe-v1-local'"),'Unexpected UI QA store');
 staticFiles.set('/qa-app.html',qaApp);staticFiles.set('/pwa-qa.html',fs.readFileSync(path.join(dir,'pwa-qa.html')));
 const artDir=path.join(dir,'art-offline-qa'),art=fs.readFileSync(path.join(artDir,'index.html'));
 const pack=JSON.parse(art.toString().match(/globalThis.TEST_ART_PACK=(\{[^\n]+\});/)[1]);
 assert(/^[a-f0-9]{64}$/.test(pack.packId),'Invalid art QA fixture ID');
 staticFiles.set('/art-offline-qa/',art);
 for(const f of [pack.pose,...Object.values(pack.parts)]){
  assert(/^(master\.png|assets\/[a-z0-9-]+\.png)$/.test(f.path),'Unexpected QA fixture path');
  const relative='art-packs/'+pack.packId+'/'+f.path,bytes=fs.readFileSync(path.join(artDir,relative));
  assert.equal(sha(bytes),f.sha256,'Invalid art QA fixture checksum');
  staticFiles.set('/art-offline-qa/'+relative,bytes);
 }
 const initial=shellSet(path.join(dir,'pwa-qa')),updated=nextShell(initial);
 return {staticFiles,initial,updated};
}
function mime(name){
 return name.endsWith('.js')?'application/javascript; charset=utf-8':name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':name.endsWith('.txt')?'text/plain; charset=utf-8':'text/html; charset=utf-8';
}
async function serve(fixtures){
 let current=fixtures.initial,networkBlocked=false;const requests=[],blockedRequests=[];
 const server=http.createServer((req,res)=>{
  // Exact allowlist, no filesystem path construction from request URLs.
  const raw=req.url||'',parts=raw.split('?'),pathname=parts[0];
  // Simulate an origin transport outage independently of browser online hints.
  // No QA bytes may leak through even if a worker can still reach loopback.
  if(networkBlocked){blockedRequests.push(pathname);req.socket.destroy();return;}
  const validQuery=parts.length===1||parts.length===2&&pathname==='/qa-app.html'&&/^run=[a-zA-Z0-9-]+(?:&refresh=[0-9]+)?$/.test(parts[1]);
  let file=pathname==='/pwa-qa/'?'index.html':pathname.startsWith('/pwa-qa/')?pathname.slice('/pwa-qa/'.length):null;
  let bytes=validQuery?(file&&Object.hasOwn(current,file)?current[file]:fixtures.staticFiles.get(pathname)):null;
  if(!['GET','HEAD'].includes(req.method)||!bytes){res.writeHead(404,{'Cache-Control':'no-store'});res.end('QA route not found');return;}
  requests.push({path:pathname,build:current['sw.js'].toString().match(/const BUILD='([^']+)'/)[1]});
  res.writeHead(200,{'Content-Type':mime(file||pathname),'Content-Length':bytes.length,'Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:bytes);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 return {base:'http://127.0.0.1:'+server.address().port,requests,blockedRequests,setNetworkBlocked:value=>{networkBlocked=!!value;},advance:()=>{current=fixtures.updated;},close:()=>new Promise(resolve=>server.close(resolve))};
}
const deadline=60_000;
const mobile={viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce',acceptDownloads:true};
async function runHarness(browser,server,scenario){
 const [id,file,sentinel]=scenario,context=await browser.newContext(mobile),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));let output='';
 try{
  await page.goto(server.base+'/'+file,{waitUntil:'load',timeout:deadline});
  if(id==='art-offline')await page.locator('#run').click();
  await page.waitForFunction(s=>{const t=document.querySelector('pre')?.textContent||'';return t.includes(s)||/^FAIL /m.test(t);},sentinel,{timeout:deadline});
  output=await page.locator('pre').innerText();
  assert(output.includes(sentinel)&&!/^FAIL /m.test(output),output||'Missing pass sentinel');
  if(id==='intake'){
   const touch=await context.newPage();touch.on('pageerror',e=>errors.push(e.message));
   const act=(name,val)=>touch.locator('[data-act="'+name+'"]'+(val?'[data-val="'+val+'"]':'')).filter({visible:true}).first();
   await touch.goto(server.base+'/qa-app.html?run='+crypto.randomUUID(),{waitUntil:'load'});
   await touch.waitForFunction(()=>document.querySelector('#main')&&!document.querySelector('#main').textContent.includes('Opening your closet'));
   await act('nav','Closet').tap();await act('add').tap();
   await act('formRole','top').tap();await act('formColor','Cream').tap();
   const bitmap=require('@napi-rs/canvas').createCanvas(64,96),ctx=bitmap.getContext('2d');
   ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,64,96);ctx.fillStyle='#3e526d';ctx.fillRect(10,10,44,76);
   await touch.locator('#photo-input').setInputFiles({name:'synthetic-touch.png',mimeType:'image/png',buffer:bitmap.toBuffer('image/png')});
   await touch.locator('.photo-box img').waitFor();await act('openColorSampler').tap();
   await touch.waitForFunction(()=>document.getElementById('color-sample-frame')?.width===512);
   const canvas=touch.locator('#color-sample-frame');await canvas.scrollIntoViewIfNeeded();
   const bounds=await canvas.boundingBox();assert(bounds);
   await canvas.tap({position:{x:bounds.width/2,y:bounds.height/2}});
   await touch.waitForFunction(()=>document.getElementById('sample-color-result')?.textContent.includes('#3E526D'));
   assert((await touch.locator('#main .palette-current').textContent()).includes('Cream'));
   await touch.locator('#sample-color-result [data-act="formColor"][data-val="Navy"]').tap();
   assert((await touch.locator('#main .palette-current').textContent()).includes('Navy'));
   output+='\nPASS native mobile-context touch tap samples synthetic fabric and only explicit swatch changes color';
   await touch.close();
  }
  assert.equal(errors.length,0,'Uncaught browser errors: '+errors.join('; '));
  return {id,status:'pass',checks:output.split('\n').filter(l=>l.startsWith('PASS ')).length,log:output,errors};
 }catch(e){try{output=await page.locator('pre').innerText({timeout:1500});}catch{}return {id,status:'fail',error:e.message,log:output,errors};}
 finally{await context.close();}
}
// Pass the Node-side build explicitly into the serialized browser callback.
function waitForBuild(page,build){
 return page.waitForFunction(expected=>window.WardrobePWA?.ready===true&&window.WardrobePWA.build===expected&&!!navigator.serviceWorker.controller,build,{timeout:deadline});
}
async function runPwa(browser,server,fixtures,{originOutageOnly=false}={}){
 const context=await browser.newContext(mobile),setup=await context.newPage(),steps=[],errors=[];
 const scope=server.base+'/pwa-qa/',oldBuild=verifyShell(fixtures.initial),newBuild=verifyShell(fixtures.updated);
 let app=null,offline=false,stage='setup';
 const transportChecks=[],failedRequests=[];
 // Passive QA-only transport evidence helps distinguish an actual failed
 // worker fetch from a stale readiness message or corrupt cache.
 context.on('requestfailed',req=>{
  if(req.url().startsWith(server.base+'/')&&failedRequests.length<40)failedRequests.push({path:new URL(req.url()).pathname,error:req.failure()?.errorText||null});
 });
 const pass=s=>steps.push('PASS '+s);
 const openApp=async()=>{
  app=await context.newPage();app.on('pageerror',e=>errors.push(e.message));
  if(offline&&!originOutageOnly)await context.setOffline(true);
  const response=await app.goto(scope,{waitUntil:'load',timeout:deadline});
  if(offline)assert(response?.fromServiceWorker(),'Offline cold navigation must be served by the worker');
  return response;
 };
 const setOffline=async value=>{
  offline=value;
  server.setNetworkBlocked(value);
  if(!originOutageOnly)await context.setOffline(value);
  // This page is outside the worker scope; no cached shell can satisfy it.
  const probe=await setup.evaluate(async url=>{
   try{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(5000)});return {received:true,status:r.status,online:navigator.onLine};}
   catch(e){return {received:false,error:e.name,online:navigator.onLine};}
  },server.base+'/pwa-qa.html');
  transportChecks.push({offline,...probe});
  if(value)assert(!probe.received,'Offline transport probe unexpectedly received an HTTP response');
  else assert(probe.received&&probe.status===200,'Online transport probe failed');
 };
 const ready=build=>waitForBuild(app,build);
 const nav=tab=>app.locator('[data-act="nav"][data-val="'+tab+'"]').click();
 const count=async()=>{await app.waitForFunction(()=>document.getElementById('main')&&!document.getElementById('main').textContent.includes('Opening your closet')&&!document.getElementById('main').textContent.includes('could not be opened'));await nav('Closet');await app.locator('.tile').first().waitFor();assert.equal(await app.locator('.tile').count(),3);};
 const hasHistory=async()=>{await app.waitForFunction(()=>document.getElementById('main')&&!document.getElementById('main').textContent.includes('Opening your closet')&&!document.getElementById('main').textContent.includes('could not be opened'));await nav('Looks');await app.locator('[data-act="lookTab"][data-val="Saved"]').click();await app.locator('[data-act="look"]').first().waitFor();assert.equal(await app.locator('[data-act="look"]').count(),1);await app.locator('[data-act="lookTab"][data-val="Worn"]').click();await app.locator('[data-act="look"]').first().waitFor();assert.equal(await app.locator('[data-act="look"]').count(),1);};
 const cacheEvidence=()=>setup.evaluate(async ({scope,build,expected})=>{
  const key='wardrobe-shell:'+scope+':'+build;if(!(await caches.keys()).includes(key))return {cache:'absent'};
  const cache=await caches.open(key);
  const results={};
  for(const [name,digest] of Object.entries(expected)){
   const response=await cache.match(new URL(name,scope).href);
   if(!response){results[name]='missing';continue;}
   const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
   results[name]=actual===digest?'verified':'digest-mismatch';
  }
  return results;
 },{scope,build:oldBuild,expected:JSON.parse(fixtures.initial['sw.js'].toString().match(/^const DIGESTS=(.*);$/m)[1])});
 const corrupt=async name=>setup.evaluate(async ({scope,build,name})=>{
  const cache=await caches.open('wardrobe-shell:'+scope+':'+build),url=new URL(name,scope).href;
  await cache.put(url,new Response('synthetic corruption'));return (await (await cache.match(url)).text())==='synthetic corruption';
 },{scope,build:oldBuild,name});
 try{
  await setup.goto(server.base+'/pwa-qa.html');await setup.locator('#seed').click();
  await setup.waitForFunction(()=>document.querySelector('pre').textContent.includes('Seeded 3 synthetic owned garments'),null,{timeout:deadline});
  stage='install and control';await setOffline(false);await openApp();await ready(oldBuild);await count();pass('secure loopback install, verified worker control and synthetic closet');
  stage='cold offline launch';await setOffline(true);await app.close();await openApp();await ready(oldBuild);await count();pass('cold offline navigation from worker with origin unreachable and three persisted items');
  stage='offline Save and Wear';await nav('Style');await app.locator('[data-act="save"]').click();await app.waitForFunction(()=>!document.body.hasAttribute('aria-busy'));
  // Regression: normal pointer click must work while persistent Save Undo is
  // still present. No force click, dismissal or programmatic event.
  const feedback=app.locator('#toast');
  await feedback.waitFor({state:'visible'});
  assert((await feedback.innerText()).includes('Look saved.'));
  await feedback.locator('[data-act="undo"]').waitFor({state:'visible'});
  const bounds=await app.evaluate(()=>{
   const main=document.querySelector('#main').getBoundingClientRect(),toast=document.querySelector('#toast'),feedback=toast.getBoundingClientRect(),nav=document.querySelector('#nav').getBoundingClientRect();
   return {position:getComputedStyle(toast).position,mainBottom:main.bottom,feedbackTop:feedback.top,feedbackBottom:feedback.bottom,navTop:nav.top};
  });
  assert(bounds.position==='static'&&bounds.mainBottom<=bounds.feedbackTop+1&&bounds.feedbackBottom<=bounds.navTop+1,'Persistent feedback must not overlay actions or navigation: '+JSON.stringify(bounds));
  await app.locator('[data-act="wear"]').click();await app.waitForFunction(()=>!document.body.hasAttribute('aria-busy'));await feedback.waitFor({state:'visible'});assert((await feedback.innerText()).includes('Marked worn'));await hasHistory();pass('offline saved and worn writes; persistent Save Undo did not block Wear');
  stage='offline history restart';await app.close();await openApp();await ready(oldBuild);await hasHistory();pass('offline history survives page restart');
  stage='reconnect transport';await setOffline(false);pass('origin reachable after reconnect');
  stage='inject and repair icon corruption';assert(await corrupt('icon-192.png'),'Corruption fixture must actually replace the icon bytes');
  await app.reload();await ready(oldBuild);
  const repaired=await setup.evaluate(async ({scope,build})=>{const c=await caches.open('wardrobe-shell:'+scope+':'+build),r=await c.match(new URL('icon-192.png',scope).href);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');},{scope,build:oldBuild});
  assert.equal(repaired,sha(fixtures.initial['icon-192.png']));pass('damaged cached icon detected and repaired to exact bytes');
  stage='corrupt offline shell';assert(await corrupt('app-shell.txt'),'Corruption fixture must actually replace the shell bytes');await setOffline(true);await app.close();
  const failed=await openApp();assert.equal(failed.status(),503);assert((await app.locator('body').innerText()).includes('No closet records'));pass('damaged offline shell shows explicit reconnect instead of executing');
  stage='recover shell online';await setOffline(false);await app.reload();await ready(oldBuild);await hasHistory();pass('online exact shell recovery preserves history');
  // A synthetic, digest-consistent new build is served only by this QA server.
  // It must wait while old controlled windows remain, never force activation.
  stage='staged worker update';server.advance();
  await app.evaluate(async scope=>{const r=await navigator.serviceWorker.getRegistration(scope);await r.update();},scope);
  await app.waitForFunction(async scope=>{const r=await navigator.serviceWorker.getRegistration(scope);return r?.waiting?.state==='installed';},scope,{timeout:deadline});
  // Verify the old controlled client is still functional after the new worker
  // has installed, without a forced reload or bypass of its active build.
  assert.equal(await app.locator('meta[name="wardrobe-release"]').getAttribute('content'),oldBuild);
  const another=await context.newPage();try{await another.goto(scope);assert.equal(await another.locator('meta[name="wardrobe-release"]').getAttribute('content'),oldBuild);assert.equal(await another.locator('meta[name="wardrobe-qa-update"]').count(),0);}finally{await another.close();}
  pass('updated worker waits; active and newly controlled pages retain exact old shell');
  stage='activate verified update';await app.close();
  await setup.waitForFunction(async scope=>{const r=await navigator.serviceWorker.getRegistration(scope);return !!r?.active&&r.active.state==='activated'&&!r.waiting&&!r.installing;},scope,{timeout:deadline});
  await openApp();await ready(newBuild);
  assert.equal(await app.locator('meta[name="wardrobe-qa-update"]').getAttribute('content'),'fixture-only');
  await count();await hasHistory();pass('new verified build activates after old clients close; closet and history unchanged');
  const names=await setup.evaluate(()=>caches.keys());assert(names.includes('wardrobe-shell:'+scope+':'+newBuild)&&!names.includes('wardrobe-shell:'+scope+':'+oldBuild));
  assert.equal(errors.length,0,'Uncaught browser errors: '+errors.join('; '));
  pass('previous scoped shell removed only after activation');
  return {id:'pwa',status:'pass',checks:steps.length,log:steps.join('\n'),errors,transportChecks,blockedRequests:server.blockedRequests.length};
 }catch(e){
  let diagnostic={stage};
  try{if(app&&!app.isClosed())Object.assign(diagnostic,await app.evaluate(()=>({url:location.pathname,build:document.querySelector('meta[name="wardrobe-release"]')?.content||null,readiness:window.WardrobePWA?.message||null,lastCheck:window.WardrobePWA?.lastCheck||null,lastRepair:window.WardrobePWA?.lastRepair||null,controlled:!!navigator.serviceWorker?.controller,online:navigator.onLine})));}catch{}
  try{diagnostic.initialCache=await cacheEvidence();}catch{}
  diagnostic.failedRequests=failedRequests;
  diagnostic.recentServed=server.requests.slice(-20);
  return {id:'pwa',status:'fail',error:e.message,log:steps.join('\n'),errors,diagnostic,transportChecks,transportBlocked:offline,blockedRequests:server.blockedRequests.length};
 }
 finally{server.setNetworkBlocked(false);await context.close();}
}
function output(report){
 const dir=path.join(__dirname,'qa/local');fs.mkdirSync(dir,{recursive:true});
 const dest=path.join(dir,'browser-'+report.engine+(report.networkMode==='origin outage only'?'-origin-outage':'')+(report.focused?'-focused':'')+'.json');
 fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
 console.log('Evidence: '+path.relative(process.cwd(),dest));
}
// A newly created disposable profile is useful for native legacy-Blob and
// service-worker tests on WebKit implementations whose ephemeral contexts have
// different persistence behavior. Never accept a caller-supplied profile path.
function persistentProfiles(type){
 const profiles=[];
 return {
  browserType:()=>type,
  async newContext(options){
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-qa-profile-')),entry={dir,context:null};profiles.push(entry);
   entry.context=await type.launchPersistentContext(dir,{...options,headless:true});
   return entry.context;
  },
  async close(){
   const failures=[];
   for(const {dir,context} of profiles){
    try{await context?.close();}catch(e){failures.push(e);}
    try{fs.rmSync(dir,{recursive:true,force:true});}catch(e){failures.push(e);}
   }
   if(failures.length)throw new AggregateError(failures,'Disposable profile cleanup failed');
  }
 };
}
function parseArgs(flags){
 const engine=flags.includes('--webkit')?'webkit':'chromium',ids=[...scenarios.map(([id])=>id),'accessibility','pwa'];
 const only=flags.filter(x=>x.startsWith('--only=')),overrides=flags.filter(x=>x.startsWith('--chromium-executable='));
 if(only.length>1||overrides.length>1||flags.some(x=>!['--webkit','--preflight','--persistent-profile','--origin-outage-only'].includes(x)&&!x.startsWith('--only=')&&!x.startsWith('--chromium-executable=')))throw Error('Usage: node app/browser-runner.cjs [--webkit] [--preflight] [--persistent-profile] [--origin-outage-only] [--only=catalog,pwa] [--chromium-executable=/absolute/path]');
 const selected=only.length?only[0].slice(7).split(','):ids;
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(x=>!ids.includes(x)))throw Error('Unknown or duplicate browser scenario.');
 const override=overrides.length?overrides[0].slice('--chromium-executable='.length):null;
 if(overrides.length&&(engine!=='chromium'||!path.isAbsolute(override)))throw Error('An explicit absolute Chromium executable is allowed only with Chromium.');
 const persistent=flags.includes('--persistent-profile');
 if(persistent&&engine!=='webkit')throw Error('Disposable persistent profiles are currently supported only with WebKit.');
 const originOutageOnly=flags.includes('--origin-outage-only');
 if(originOutageOnly&&(!persistent||engine!=='webkit'||selected.length!==1||selected[0]!=='pwa'))throw Error('Origin-only diagnostic requires --webkit --persistent-profile --only=pwa.');
 return {engine,selected,focused:!!only.length,preflight:flags.includes('--preflight'),override,persistent,originOutageOnly};
}
async function main(){
 const {engine,selected,focused,preflight,override,persistent,originOutageOnly}=parseArgs(process.argv.slice(2));
 const results=[...scenarios.map(([id])=>({id,status:'not-run'})),{id:'accessibility',status:'not-run'},{id:'pwa',status:'not-run'}];
 const report={date:new Date().toISOString(),engine,platform:process.platform,sourceBuild:null,browserVersion:null,binary:override?'explicit Chromium override':'Playwright-managed',selected,focused,profile:persistent?'disposable persistent per scenario':'ephemeral per scenario',networkMode:originOutageOnly?'origin outage only':'browser offline plus origin outage',results,scope:'synthetic localhost; not target phone or released app'};
 let browser,server,profiles;
 try{
  const fixtures=loadFixtures();report.sourceBuild=verifyShell(fixtures.initial);
  let playwright;try{playwright=require('playwright');}catch{throw Error('Playwright missing. Run npm install, then npx playwright install '+engine+'.');}
  const type=playwright[engine],installed=override||type.executablePath();
  if(!fs.existsSync(installed))throw Error('Browser executable not installed: '+installed+'. Run npx playwright install '+engine+' on a suitable local development machine.');
  if(preflight){report.preflight='fixture and executable checks only; not browser evidence';output(report);return;}
  browser=await type.launch({headless:true,...(override?{executablePath:override}:{})});report.browserVersion=browser.version();
  if(persistent){await browser.close();browser=null;profiles=persistentProfiles(type);browser=profiles;}
  server=await serve(fixtures);
  for(const [i,scenario] of scenarios.entries()){
   if(!selected.includes(scenario[0]))continue;
   results[i]=await runHarness(browser,server,scenario);console.log(results[i].status.toUpperCase()+' '+results[i].id+(results[i].error?': '+results[i].error:''));
  }
  if(selected.includes('accessibility')){
   const a11y=await require('./accessibility-native-test.cjs').runAccessibility(browser,server);
   results[scenarios.length]=a11y;
   console.log(a11y.status.toUpperCase()+' accessibility'+(a11y.error?': '+a11y.error:''));
   if(a11y.log)console.log(a11y.log);
  }
  if(selected.includes('pwa')){
   results[scenarios.length+1]=await runPwa(browser,server,fixtures,{originOutageOnly});
   const pwa=results.at(-1);
   console.log(pwa.status.toUpperCase()+' pwa'+(pwa.error?': '+pwa.error:''));
   if(pwa.log)console.log(pwa.log);
   if(pwa.diagnostic)console.log('PWA state on failure: '+JSON.stringify(pwa.diagnostic));
   if(pwa.transportChecks)console.log('PWA transport checks: '+JSON.stringify(pwa.transportChecks));
  }
  if(results.some(r=>selected.includes(r.id)&&r.status!=='pass'))process.exitCode=1;
  else if(focused)console.log('Selected scenarios passed; full browser gate not asserted.');
 }catch(e){report.blocker=e.message;console.error('NOT RUN: '+e.message);process.exitCode=2;}
 finally{await browser?.close();await server?.close();if(!preflight||report.blocker)output(report);}
}
module.exports={scenarios,sha,verifyShell,nextShell,loadFixtures,serve,waitForBuild,parseArgs,persistentProfiles};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=2;});
