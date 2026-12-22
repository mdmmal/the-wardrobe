/* Native optional-model release candidate, synthetic localhost only. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright'),{scene}=require('./vision-lab/fixtures.cjs'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'dist/release'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const pack=JSON.parse(worker.match(/^const VISION=(.*);$/m)[1]);assert(pack?.id);
const build=html.match(/name="wardrobe-release" content="([a-f0-9]+)"/)[1];
const shell=JSON.parse(worker.match(/^const DIGESTS=(.*);$/m)[1]);
const files=new Map([...Object.keys(shell),'index.html','sw.js',...Object.keys(pack.digests)].map(name=>[name,fs.readFileSync(path.join(root,name))]));
for(const [name,digest] of Object.entries({...shell,...pack.digests}))assert.equal(sha(files.get(name)),digest);
const report={scope:'Synthetic localhost optional model production candidate; alternate Chromium on Linux, not actual iPhone or deployed app',build,pack:pack.id,bytes:pack.bytes,date:new Date().toISOString(),checks:[],errors:[],requests:[]};
const pass=s=>{report.checks.push(s);console.log('PASS '+s)};
let blocked=false,corrupt=false;
const server=http.createServer((req,res)=>{
 report.requests.push({path:req.url,method:req.method,blocked});if(blocked){req.socket.destroy();return;}
 const name=req.url==='/'?'index.html':req.url.slice(1),b=files.get(name);
 if(!b||req.method!=='GET'){res.writeHead(404);res.end();return;}
 const mime=name.endsWith('.mjs')||name.endsWith('.js')?'text/javascript':name.endsWith('.wasm')?'application/wasm':name.endsWith('.onnx')?'application/octet-stream':name.endsWith('.png')?'image/png':name.endsWith('.txt')?'text/plain':name.endsWith('.webmanifest')?'application/manifest+json':'text/html';
 const bytes=corrupt&&name.endsWith('u2netp.onnx')?Buffer.from('corrupt'):b;
 res.writeHead(200,{'Content-Type':mime,'Content-Length':bytes.length,'Cache-Control':'no-store'});res.end(bytes);
});
const override=process.argv[2]?.replace('--chromium-executable=','');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser,context,page;
 try{
  browser=await chromium.launch({headless:true,...(override?{executablePath:override}:{})});report.browser=browser.version();
  context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  const open=async()=>{page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));const response=await page.goto(url+'/',{timeout:45000});await page.waitForFunction(()=>window.WardrobePWA?.ready&&navigator.serviceWorker.controller,{},{timeout:45000});return response;};
  const click=(act,val)=>page.locator('[data-act="'+act+'"]'+(val===undefined?'':'[data-val="'+val+'"]')+':visible').first().click({timeout:20000});
  const idle=()=>page.waitForFunction(()=>!document.body.hasAttribute('aria-busy'),null,{timeout:45000});
  const status=()=>page.locator('#vision-status').innerText();
  const waitStatus=pattern=>page.waitForFunction(s=>document.querySelector('#vision-status')?.textContent.includes(s),pattern,{timeout:45000});
  const fixture=await scene('tee-ecru__worn-cutout.png',{clutter:true,darkGarment:true}),photo=fixture.c.toBuffer('image/png');
  const intake=async(b=photo)=>{await click('nav','Closet');await click('add');await click('formRole','top');await click('formColor','Black');await page.locator('#photo-input').setInputFiles({name:'synthetic-tee.png',mimeType:'image/png',buffer:b});await idle();await click('preparePhoto');await page.locator('#vision-status').waitFor();};
  await open();await intake();await waitStatus('Download once');assert(!report.requests.some(r=>r.path.startsWith('/vision/')));pass('shell ready and editor opening makes zero model requests before consent');
  corrupt=true;await click('visionDownload');await waitStatus('Could not finish');await idle();const cacheKey='wardrobe-vision:'+url+'/:'+pack.id;
  assert(!(await page.evaluate(()=>caches.keys())).includes(cacheKey));corrupt=false;pass('tampered weight download refused; partial pack removed; editor and existing shell remain usable');
  await click('visionDownload');await waitStatus('Model downloaded');await idle();assert.equal(await page.evaluate(async(k)=>(await (await caches.open(k)).keys()).length,cacheKey),Object.keys(pack.digests).length);
  await click('close');await page.close();page=null;blocked=true;await context.setOffline(true);
  assert((await open()).fromServiceWorker());await intake();await waitStatus('Local model downloaded');pass('new browser page opens exact cached shell and complete model with origin transport unavailable');
  const notice=page.locator('#vision-notice');assert(await notice.isVisible());
  const noticePath=await notice.getAttribute('href');assert.equal(noticePath,pack.prefix+'NOTICE.txt');
  const noticePage=await context.newPage();const noticeResponse=await noticePage.goto(url+'/'+noticePath);
  assert.equal(noticeResponse.status(),200);assert.match(noticeResponse.headers()['content-type'],/^text\/plain/);
  const noticeText=await noticePage.locator('body').innerText();assert.match(noticeText,/U2NETP/);assert.match(noticeText,/THIRD PARTY SOFTWARE NOTICES/);assert.match(noticeText,/MIT License/);
  assert.equal(sha(await noticeResponse.body()),pack.digests[noticePath]);await noticePage.close();
  pass('full pinned license and attribution text opens from verified cache while offline');
  await click('visionCrop');await waitStatus('Smart crop suggested');await idle();
  assert(await page.locator('#photo-trim-0').inputValue()!=='0'||await page.locator('#photo-trim-1').inputValue()!=='0');
  await click('suggestPhotoCrop');assert.equal(await page.locator('#photo-trim-0').inputValue(),'0');pass('cold offline real model inference proposes a reversible crop; undo restores the actual prior geometry');
  // Modest trims exclude top/bottom clutter without clipping the centered tee.
  // Verify actual model path preserves these percentages through accepted PNG.
  const selected=[2,9,2,12];
  for(let i=0;i<4;i++)await page.locator('#photo-trim-'+i).evaluate((input,value)=>{input.value=String(value);input.dispatchEvent(new Event('input',{bubbles:true}));},selected[i]);
  await click('visionCutout');await waitStatus('Review the removed area');await idle();
  const readEdges=()=>Promise.all([0,1,2,3].map(i=>page.locator('#photo-trim-'+i).inputValue())).then(a=>a.map(Number));
  assert.deepEqual(await readEdges(),selected);
  await click('togglePhotoBackground');assert.deepEqual(await readEdges(),selected);
  assert(await page.locator('#photo-frame').isVisible());
  await click('visionCutout');await waitStatus('Review the removed area');await idle();assert.deepEqual(await readEdges(),selected);
  pass('real smart cutout respects manual crop and keep-background undo preserves exact selected region');
  assert(await page.locator('#photo-removal-review').isVisible());assert(await page.locator('#apply-photo-frame').isDisabled());
  await click('inspectPhotoRemoval');assert(await page.locator('#photo-frame').isVisible());
  const counts=await page.locator('#photo-frame').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let clear=0,opaque=0;for(let i=3;i<d.length;i+=4){if(d[i]===0)clear++;if(d[i]===255)opaque++;}return {clear,opaque};});
  assert(counts.clear>10000&&counts.opaque>30000);report.previewPixels=counts;
  await click('applyPhotoFrame');await idle();
  await click('openColorSampler');await page.locator('#sample-visible-tones [data-act=choosePhotoTone]').first().waitFor({state:'visible'});
  await click('choosePhotoTone','0');assert((await page.locator('#sample-color-result').textContent()).includes('Visible cutout tone'));
  await click('close');assert((await page.locator('#main .palette-current').textContent()).includes('Black'));
  pass('learned cutout provides local visible-tone review without changing selected family');
  if(await page.locator('[data-act=confirmPhotoQuality]:visible').count())await click('confirmPhotoQuality');await click('savePiece');await idle();
  const record=await page.evaluate(async()=>{const s=await LocalStore.open();try{const r=await s.load(),g=r.data.items[0];const h=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');const j=await WardrobeBackup.encode(r.data),c=await WardrobeCompactBackup.encode(r.data);const a=await WardrobeBackup.decode(j),b=await WardrobeCompactBackup.decode(c);return {version:r.version,background:g.photoView.background,edges:g.photoView.edges,orig:await h(g.photo),derivative:await h(g.photoView.image),json:await h(a.items[0].photoView.image),compact:await h(b.items[0].photoView.image)};}finally{s.close();}});
  assert.deepEqual(record.edges,selected);assert.equal(record.version,6);assert.equal(record.background,'u2netp-309c8469-v1');assert.equal(record.orig,sha(photo));assert.equal(record.derivative,record.json);assert.equal(record.derivative,record.compact);pass('actual reviewed cutout persisted as protected learned derivative, original hash unchanged, both native backup readers preserve exact bytes');
  await page.close();page=null;await open();
  // Inject only the worker's weak-mask refusal; exercise the actual UI and
  // bounded deterministic alternative with the verified pack and a safe scene.
  const simple=createCanvas(160,120),sc=simple.getContext('2d');
  sc.fillStyle='#eee';sc.fillRect(0,0,160,120);sc.fillStyle='#24384d';sc.fillRect(48,18,64,84);
  await intake(simple.toBuffer('image/png'));await waitStatus('Local model downloaded');
  await page.evaluate(()=>{window.autoInferenceCalls=0;window.Worker=class {postMessage({id}){window.autoInferenceCalls++;queueMicrotask(()=>this.onmessage?.({data:{id,ok:false,reason:'No sufficiently distinct foreground'}}));}terminate(){}};});
  await click('autoPhotoPrepare');await page.waitForFunction(()=>document.querySelector('#photo-auto-status')?.textContent.includes('Local plain-background preparation ready'));await idle();assert.equal(await page.evaluate(()=>window.autoInferenceCalls),1);
  assert(await page.locator('#photo-removal-review').isVisible());assert(await page.locator('#apply-photo-frame').isDisabled());
  await click('togglePhotoBackground');assert(await page.locator('#photo-frame').isVisible());
  await click('close');assert.equal(await page.evaluate(async()=>{const s=await LocalStore.open();try{return (await s.load()).data.items.length;}finally{s.close();}}),1);
  pass('injected weak-mask refusal triggers single local alternative, requires pixel review, supports undo and never auto-saves');
  await page.close();page=null;await open();
  // Real clipped scene should abstain, without writing or losing the draft.
  const clipped=(await scene('tee-ecru__worn-cutout.png',{clipped:true,darkGarment:true})).c.toBuffer('image/png');
  await intake(clipped);await waitStatus('Local model downloaded');await click('visionCutout');await waitStatus('No smart suggestion');await idle();assert(await page.locator('#photo-frame').isVisible());assert.equal(await page.locator('#photo-trim-0').inputValue(),'0');await click('close');
  pass('actual clipped garment inference abstains and leaves the draft framing intact');
  await page.close();page=null;await open();await intake();await waitStatus('Local model downloaded');
  await page.evaluate(()=>{const Native=window.Worker;window.visionWorkerStarts=0;window.visionWorkerStops=0;window.Worker=class extends Native{constructor(...args){super(...args);window.visionWorkerStarts++;}terminate(){window.visionWorkerStops++;return super.terminate();}};});
  await click('visionCutout');await page.waitForFunction(()=>window.visionWorkerStarts>0);await click('close');await idle();await page.waitForFunction(()=>window.visionWorkerStops>0);assert(await page.locator('#overlay').isHidden());
  pass('cancel during actual worker startup terminates the job and does not reopen the editor or commit a garment');
  await page.close();page=null;await open();await click('nav','Closet');await click('item');await click('editPiece');await click('preparePhoto');await waitStatus('Local model downloaded');
  await click('visionRemove');await waitStatus('Model removed');await idle();assert(!(await page.evaluate(()=>caches.keys())).includes(cacheKey));assert(await page.locator('#photo-frame').isVisible());await click('close');
  assert.equal(await page.evaluate(async()=>{const s=await LocalStore.open();try{return (await s.load()).data.items.length;}finally{s.close();}}),1);
  pass('model eviction/removal does not remove saved prepared photo or require online recovery');
  assert(report.requests.every(r=>r.method==='GET'));assert(!report.requests.filter(r=>r.blocked).some(r=>r.path.startsWith('/vision/')));assert.deepEqual(report.errors,[]);pass('no image uploads, no model network traffic during cold offline inference, no uncaught browser errors');
 }finally{await context?.close();await browser?.close();await new Promise(r=>server.close(r));fs.mkdirSync(path.join(__dirname,'qa/local'),{recursive:true});fs.writeFileSync(path.join(__dirname,'qa/local/vision-native.json'),JSON.stringify(report,null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
