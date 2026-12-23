// The runner's infrastructure is independently tested without any browser.
// This suite never claims that a browser scenario has passed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {scenarios,sha,verifyShell,nextShell,loadFixtures,serve,waitForBuild,parseArgs,persistentProfiles}=require('./browser-runner.cjs');
const vm=require('node:vm');
(async()=>{
 // Catch syntax errors in staged QA before a native browser is available.
 for(const f of fs.readdirSync(__dirname).filter(f=>/-qa\.js$|-native-test\.cjs$|^vision-upgrade-test\.cjs$/.test(f)))new vm.Script(fs.readFileSync(path.join(__dirname,f),'utf8'),{filename:f});
 const fixtures=loadFixtures(),base=fixtures.initial,old=verifyShell(base),next=nextShell(base),newBuild=verifyShell(next);
 // Run the serialized wait predicate against both versions, missing control
 // and not-ready states; verify the Node argument is defined before calling.
 let waitCalled=false;
 await waitForBuild({waitForFunction:async(fn,arg,opts)=>{
  waitCalled=true;assert.equal(arg,old);assert(opts.timeout>0);
  const evaluate=(build,ready,controller)=>vm.runInNewContext('('+fn.toString()+')(argument)',{argument:arg,window:{WardrobePWA:{build,ready}},navigator:{serviceWorker:{controller}}});
  assert(evaluate(old,true,{}));assert(!evaluate(newBuild,true,{}));assert(!evaluate(old,false,{}));assert(!evaluate(old,true,null));
 }},old);assert(waitCalled);
 assert.deepEqual(parseArgs(['--only=catalog,pwa']).selected,['catalog','pwa']);
 assert.equal(parseArgs([]).selected.length,11);assert.deepEqual(parseArgs(['--only=accessibility']).selected,['accessibility']);assert.equal(parseArgs(['--webkit']).engine,'webkit');
 assert.throws(()=>parseArgs(['--only=pwa,pwa']),/duplicate/);assert.throws(()=>parseArgs(['--only=unknown']),/Unknown/);
 assert.equal(parseArgs(['--chromium-executable='+path.resolve('chromium')]).override,path.resolve('chromium'));assert.throws(()=>parseArgs(['--chromium-executable=relative']),/absolute/);assert.throws(()=>parseArgs(['--webkit','--chromium-executable='+path.resolve('chromium')]),/only with Chromium/);
 assert.equal(parseArgs(['--webkit','--persistent-profile']).persistent,true);
 assert.equal(parseArgs(['--webkit']).persistent,false);
 assert.throws(()=>parseArgs(['--persistent-profile']),/only with WebKit/);
 assert.equal(parseArgs(['--webkit','--persistent-profile','--only=pwa','--origin-outage-only']).originOutageOnly,true);
 assert.equal(parseArgs(['--webkit','--persistent-profile','--only=pwa']).originOutageOnly,false);
 assert.throws(()=>parseArgs(['--webkit','--origin-outage-only']),/Origin-only diagnostic requires/);
 const created=[],closed=[];
 const fake=persistentProfiles({name:()=> 'webkit',launchPersistentContext:async(dir,options)=>{
  assert(fs.existsSync(dir)&&options.headless&&options.isMobile);created.push(dir);
  return{close:async()=>{closed.push(dir)}};
 }});
 assert.equal(fake.browserType().name(),'webkit');await fake.newContext({isMobile:true});await fake.newContext({isMobile:true});
 assert.notEqual(created[0],created[1]);await fake.close();assert.deepEqual(closed,created);assert(created.every(dir=>!fs.existsSync(dir)));
 const failedDirs=[],failed=persistentProfiles({launchPersistentContext:async dir=>{failedDirs.push(dir);throw Error('synthetic launch failure');}});
 await assert.rejects(failed.newContext({}),/synthetic launch failure/);await failed.close();assert(failedDirs.every(dir=>!fs.existsSync(dir)));
 assert.notEqual(old,newBuild);assert.equal(verifyShell(base),old,'The original fixture was not mutated');
 assert(next['app-shell.txt'].toString().includes('name="wardrobe-qa-update" content="fixture-only"'));
 assert(next['index.html'].toString().includes("const NAME='wardrobe-v1-pwa-qa'"));
 assert.throws(()=>verifyShell({...base,'app-shell.txt':Buffer.from('corrupt')}),/shell bytes differ/);
 assert.throws(()=>verifyShell({...base,'icon-192.png':Buffer.from('corrupt')}),/Invalid QA digest/);
 const nonQa={...base,'index.html':Buffer.from(base['index.html'].toString().replace('wardrobe-v1-pwa-qa','wardrobe-v1-local'))};
 assert.throws(()=>verifyShell(nonQa),/Not a QA-only database/);
 const server=await serve(fixtures);
 try{
  // Every scenario and expected completion marker is present in the exact
  // generated page; no stale/missing path can count as success.
  for(const [id,file,sentinel] of scenarios){
   const r=await fetch(server.base+'/'+file);assert.equal(r.status,200,id);
   assert((await r.text()).includes(sentinel),id+' expected sentinel absent');
  }
  const r=await fetch(server.base+'/qa-app.html?run=fixture-123');assert.equal(r.status,200);
  assert((await r.text()).includes("const NAME='wardrobe-v1-intake-qa-'+"));
  assert.equal((await fetch(server.base+'/qa-app.html?run=fixture-123&refresh=1234')).status,200);
  assert.equal((await fetch(server.base+'/qa-app.html?run=fixture&owner=true')).status,404);
  // No access to production, repository, arbitrary art, or backup paths.
  for(const p of ['/','/index.html','/release/','/release/index.html','/.git/config','/docs/42-consolidated-app-regression.md','/backup.json','/art-packs/x/master.png','/pwa-qa/foo','/pwa-qa/%2e%2e/index.html','/qa-app.html?run=../secret'])assert.equal((await fetch(server.base+p)).status,404,p);
  assert.equal((await fetch(server.base+'/qa-app.html',{method:'POST'})).status,404);
  for(const name of Object.keys(base)){
   const res=await fetch(server.base+'/pwa-qa/'+name);assert.equal(res.status,200);assert.equal(sha(Buffer.from(await res.arrayBuffer())),sha(base[name]));
  }
  assert((await fetch(server.base+'/pwa-qa/sw.js')).headers.get('content-type').includes('javascript'));
  assert.equal((await fetch(server.base+'/pwa-qa/')).headers.get('cache-control'),'no-store');
  // A transport outage must prevent even the service worker from retrieving
  // fresh shell bytes; previously an online hint alone could be misleading.
  const served=server.requests.length;
  server.setNetworkBlocked(true);
  await assert.rejects(fetch(server.base+'/pwa-qa.html',{cache:'no-store'}));
  await assert.rejects(fetch(server.base+'/pwa-qa/app-shell.txt',{cache:'no-store'}));
  assert.equal(server.requests.length,served);
  assert(server.blockedRequests.includes('/pwa-qa.html')&&server.blockedRequests.includes('/pwa-qa/app-shell.txt'));
  server.setNetworkBlocked(false);
  assert.equal((await fetch(server.base+'/pwa-qa.html',{cache:'no-store'})).status,200);
  server.advance();
  for(const name of Object.keys(next)){
   const res=await fetch(server.base+'/pwa-qa/'+name);assert.equal(sha(Buffer.from(await res.arrayBuffer())),sha(next[name]));
  }
  assert(server.requests.some(r=>r.path==='/pwa-qa/sw.js'&&r.build===old));
  assert(server.requests.some(r=>r.path==='/pwa-qa/sw.js'&&r.build===newBuild));
  for(const [route,bytes] of fixtures.staticFiles)if(route.endsWith('.png'))assert.equal(sha(Buffer.from(await (await fetch(server.base+route)).arrayBuffer())),sha(bytes));
  const production=fs.readFileSync(path.join(__dirname,'dist/release/index.html'),'utf8');
  assert(!production.includes('wardrobe-qa-update')&&production.includes("const NAME='wardrobe-v1-local'"));
  for(const html of [production,base['index.html'].toString()]){
   assert(html.indexOf('<main id="main"')<html.indexOf('<div id="toast"'));
   assert(html.indexOf('<div id="toast"')<html.indexOf('<nav id="nav"'));
   assert(html.includes('<style id="app-feedback-layout">#toast{position:static;'));
   assert(html.includes('#toast[hidden]{display:none}'));
  }
  console.log('PASS: browser-runner infrastructure — exact QA allowlist, manifest digests, staged QA update bytes, protected production paths, synthetic asset integrity, loopback transport outage, feedback layout and scenario completion markers and QA script syntax. No browser executed.');
 }finally{await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
