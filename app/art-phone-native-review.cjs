/* Opt-in, read-only art review using a pinned source checkout. QA only.
 * Run after the ordinary default build. No production registry, deployment,
 * owner wardrobe, approval ledger, or external network requests. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas'),I=require('./import-art-pack.cjs'),A=require('./art-pack'),{compare}=require('./art-handoff-audit.cjs');
const {verifyShell,loadFixtures}=require('./browser-runner.cjs');
const {chromium}=require('playwright');
const [rootArg,sourceCommit,priorArg,selectionArg,flag,...rest]=process.argv.slice(2);
const deadline=30000;
const box=(p)=>p.locator('.visual [data-art-pack-key]');
const action=(p,a,v)=>p.locator('[data-act="'+a+'"]'+(v===undefined?'':'[data-val="'+v+'"]')+':visible').first();
async function run(){
 assert(rootArg&&priorArg&&selectionArg&&/^[a-f0-9]{40}$/.test(sourceCommit)&&flag?.startsWith('--chromium-executable=')&&!rest.length,
  'Usage: node app/art-phone-native-review.cjs ART_ROOT PINNED_COMMIT PRIOR_MANIFEST SELECTION_JSON --chromium-executable=/absolute/path');
 const executablePath=flag.slice('--chromium-executable='.length);assert(path.isAbsolute(executablePath)&&fs.existsSync(executablePath));
 const root=path.resolve(rootArg),selection=JSON.parse(fs.readFileSync(selectionArg,'utf8')),source=I.readSource(root);
 assert.equal(sourceCommit,selection.sourceCommit,'Pinned selection commit mismatch');
 assert.equal(source.manifestSha256,selection.sha,'Pinned selection manifest mismatch');
 assert.equal(I.sha(fs.readFileSync(priorArg)),selection.priorSha,'Pinned prior manifest mismatch');
 assert.equal(new Set(selection.ids).size,selection.ids.length,'Duplicate case ID');
 assert(Object.keys(selection.historicalHashes).every(id=>selection.ids.includes(id)),'Historical case outside selection');
 const prior=A.inspect(JSON.parse(fs.readFileSync(priorArg,'utf8'))),compatibility=compare(prior,source.normalized);
 const result=await I.compile(root,{sourceCommit,caseIds:selection.ids,qa:true}),{pack,master,images,total}=result;
 assert.throws(()=>A.registry([pack]),/approval channel/);
 const ref=require(path.join(root,'render.cjs'));assert.deepEqual(A.inspect(ref.m),source.normalized);
 const fixture=loadFixtures(),sourceBuild=verifyShell(fixture.initial),qa=fixture.staticFiles.get('/qa-app.html').toString();
 const registry='A.registry(globalThis.WardrobeApprovedArtPacks||[])';
 assert.equal(qa.split(registry).length,2);assert.equal(qa.split('globalThis.WardrobeApprovedArtPacks=[];').length,2,'Use default build with no approved pack');
 const html=qa.replace('globalThis.WardrobeApprovedArtPacks=[];','globalThis.WardrobeApprovedArtPacks=[];globalThis.WardrobePhoneQA='+JSON.stringify([pack])+';').replace(registry,'A.registry(globalThis.WardrobePhoneQA,{qa:true})');
 assert(html.includes("const NAME='wardrobe-v1-intake-qa-'+")&&!html.includes("const NAME='wardrobe-v1-local'"));
 const files=new Map([['/qa-app.html',{bytes:Buffer.from(html),type:'text/html; charset=utf-8'}]]),native=[];
 for(const [name,bytes] of Object.entries(result.files))files.set('/art-packs/'+pack.packId+'/'+name,{bytes,type:'image/png'});
 const refImages={master,files:images};
 for(const id of selection.ids){
  const golden=ref.compose(refImages,id),ours=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas);
  A.compose(ours,scratch,pack,id,master,images);
  const rgba=cv=>Buffer.from(cv.getContext('2d').getImageData(0,0,...A.POSE.canvas).data),g=rgba(golden);
  assert(rgba(ours).equals(g),id+' native RGBA differs from independent art renderer');
  const hash=I.sha(g);
  if(Object.hasOwn(selection.historicalHashes,id))assert.equal(hash,selection.historicalHashes[id],id+' historical RGBA hash mismatch');
  native.push({id,rgbaSha256:hash});
  files.set('/golden/'+id+'.png',{bytes:golden.toBuffer('image/png'),type:'image/png'});
  golden.width=golden.height=ours.width=ours.height=scratch.width=scratch.height=1;
 }
 let blocked=false,artRequests=0,refused=0;const pageErrors=[],checks=[],phone=[],rejections=[];
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1'),f=files.get(u.pathname);
  const queryOk=u.pathname==='/qa-app.html'?/^\?run=phone-[a-z0-9-]+$/.test(u.search):!u.search;
  if(!f||!queryOk||req.method!=='GET'){res.writeHead(404);res.end();return;}
  if(u.pathname.startsWith('/art-packs/')){artRequests++;if(blocked){refused++;req.socket.destroy();return;}}
  res.writeHead(200,{'Content-Type':f.type,'Content-Length':f.bytes.length,'Cache-Control':'no-store'});res.end(f.bytes);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/qa-app.html?run=phone-'+crypto.randomUUID();
 const browser=await chromium.launch({executablePath,headless:true});let con,page;
 const report={date:new Date().toISOString(),sourceCommit,manifestSha256:source.manifestSha256,sourceBuild,browserVersion:browser.version(),binary:'explicit Chromium override',
  scope:'Actual app QA-only registry injected in memory; synthetic records and loopback; no owner approval, app publication or device test.',pack:{id:pack.packId,channel:pack.channel,parts:Object.keys(pack.parts).length,cases:selection.ids.length,bytes:total},compatibility,priorCommit:selection.priorCommit,priorManifestSha256:selection.priorSha,historicalHashesMatched:Object.keys(selection.historicalHashes).length,native,threshold:{wholeMean:1.5,wholePixelsOver12Percent:1.5,contactMean:3,contactPixelsOver12Percent:3},phone,rejections,checks,pageErrors,status:'fail'};
 const out=path.join(__dirname,'qa/local/art-phone-native.json');
 const check=s=>{checks.push(s);console.log('PASS '+s);};
 const ready=async p=>p.waitForFunction(()=>typeof storageStatus!=='undefined'&&storageStatus==='ready',null,{timeout:deadline});
 async function newPage(){
  const p=await con.newPage();p.on('pageerror',e=>pageErrors.push(e.message));await p.goto(url,{waitUntil:'load',timeout:deadline});await ready(p);return p;
 }
 async function setCase(p,id,view='Mannequin'){
  return p.evaluate(({id,view})=>{
   const pack=globalThis.WardrobePhoneQA[0],c=pack.cases[id],w=work();
   w.outfit=blank();w.locked=[];w.tuck=c.presentation.tuck==='full_tuck'?'full':'untucked';
   for(const a of c.assets){const item=w.items.find(g=>g.id==='qa-'+a.id);if(!item)throw Error('Missing fixture '+a.id);w.outfit[itemSlot(item)]=item.id;}
   w.match=null;w.manual=true;w.requestMissing=false;w.constructionNotice='';w.view=view;state.tab='Style';render({reset:true});
   return {key:imageKey(w.outfit,state.mode,w),hard:draftIssues(w).hard,slots:{...w.outfit}};
  },{id,view});
 }
 async function compareFrame(p,id,width){
  await p.setViewportSize({width,height:844});
  await box(p).waitFor({state:'visible',timeout:deadline});
  await p.waitForFunction(()=>['composed','unavailable'].includes(document.querySelector('.visual [data-art-pack-key]')?.dataset.renderMode),null,{timeout:deadline});
  assert.equal(await box(p).getAttribute('data-render-mode'),'composed',id+' runtime art failed');
  assert.equal(await box(p).getAttribute('data-art-pack-key'),'pack:'+pack.packId+':'+id);
  const measurement=await p.evaluate(async({id,width})=>{
   const im=document.querySelector('.visual .pack-figure img');await im.decode();
   const gold=new Image();gold.src='/golden/'+id+'.png';await gold.decode();
   const goldenOutput=document.createElement('canvas');goldenOutput.width=660;goldenOutput.height=Math.round(660*1585/992);
   const gc=goldenOutput.getContext('2d');gc.fillStyle='#e8e3d8';gc.fillRect(0,0,goldenOutput.width,goldenOutput.height);gc.drawImage(gold,0,0,goldenOutput.width,goldenOutput.height);
   const jpeg=new Image();jpeg.src=goldenOutput.toDataURL('image/jpeg',.94);await jpeg.decode();
   const rect=im.getBoundingClientRect(),frame=im.closest('.visual').getBoundingClientRect(),scale=Math.min(rect.width/im.naturalWidth,rect.height/im.naturalHeight);
   const w=Math.round(im.naturalWidth*scale),h=Math.round(im.naturalHeight*scale);
   if(w<100||h<150)throw Error('Unreadable image dimensions');
   const pixels=image=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.drawImage(image,0,0,w,h);const x=c.getImageData(0,0,w,h).data;cv.width=cv.height=1;return x;};
   const real=pixels(im),exp=pixels(jpeg);
   function score(lo,hi){let sum=0,over=0,count=0,max=0;for(let y=Math.floor(h*lo);y<Math.ceil(h*hi)&&y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,ds=[0,1,2].map(k=>Math.abs(real[i+k]-exp[i+k]));sum+=ds.reduce((a,b)=>a+b,0);const d=Math.max(...ds);if(d>12)over++;max=Math.max(d,max);count++;}
    return {mean:Math.round(sum/count/3*1e5)/1e5,pixelsOver12Percent:Math.round(over/count*1e7)/1e5,max};}
   return {id,width,display:[w,h],natural:[im.naturalWidth,im.naturalHeight],fit:getComputedStyle(im).objectFit,
    inside:rect.left>=frame.left-1&&rect.top>=frame.top-1&&rect.right<=frame.right+1&&rect.bottom<=frame.bottom+1,
    whole:score(0,1),collar:score(.09,.27),waist:score(.34,.59),foot:score(.78,1)};
  },{id,width});
  phone.push(measurement);
  assert(measurement.inside&&measurement.fit==='contain'&&measurement.natural[0]===660,id+' clipped or not actual runtime frame');
  const t=report.threshold;assert(measurement.whole.mean<=t.wholeMean&&measurement.whole.pixelsOver12Percent<=t.wholePixelsOver12Percent,id+' whole-phone golden mismatch '+JSON.stringify(measurement.whole));
  for(const k of ['collar','waist','foot'])assert(measurement[k].mean<=t.contactMean&&measurement[k].pixelsOver12Percent<=t.contactPixelsOver12Percent,id+' '+k+' crop mismatch '+JSON.stringify(measurement[k]));
 }
 try{
  con=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page=await newPage();
  await page.evaluate(async()=>{
   const pack=globalThis.WardrobePhoneQA[0],d=W.empty(),c=document.createElement('canvas');c.width=64;c.height=96;const cx=c.getContext('2d');cx.fillStyle='#e9e3d8';cx.fillRect(0,0,64,96);cx.fillStyle='#485b65';cx.fillRect(12,12,40,72);
   const photo=await new Promise(r=>c.toBlob(r,'image/png'));
   for(const a of Object.values(pack.assets)){
    let item;if(a.referenceCell===null){const id=Object.keys(A.legacy).find(k=>A.legacy[k]===a.slug);item={...W.demo().find(g=>g.asset===id),id:'qa-'+a.slug,provenance:'owned',photo};}
    else{const r=C.find(a.referenceCell);
     item={id:'qa-'+a.slug,name:'Synthetic '+r.name,role:r.role,color:a.primaryColor,cut:r.cut||'regular',asset:null,lanes:['everyday','street','refined'],provenance:'owned',available:true,archived:false,photo,details:{subtype:r.subtype,...(r.modelTarget?{model:r.modelTarget}:{})},reference:{id:r.id,version:C.version}};
     const links=A.candidates(approvedArtRegistry,item);if(links.length!==1)throw Error('No exact fixture mapping '+a.slug);item.artLink=links[0];}
    item.contentVersion='qa-'+a.slug;d.items.push(item);
   }
   W.validate(d);record=await store.save(record.revision,d);syncOwned(record.data,{reset:true});render({reset:true});
  });
  const coherent=()=>page.evaluate(async()=>{const r=await store.load();return {record:JSON.stringify(r),photos:await Promise.all(r.data.items.map(async g=>[g.id,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await g.photo.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')]))};});
  const initial=await coherent();
  for(const id of selection.ids){
   const draft=await setCase(page,id);if(draft.key!=='pack:'+pack.packId+':'+id){
    rejections.push({id,...draft});assert((await page.locator('.visual').innerText()).includes('Illustration unavailable'),id+' did not fail closed');continue;
   }
   for(const w of [390,320])await compareFrame(page,id,w);
   console.log('PASS runtime phone golden '+id);
  }
  assert.equal(rejections.length,0,'Reviewed cases failed real app resolution: '+rejections.map(x=>x.id).join(', '));
  check(selection.ids.length+' exact app cases and '+phone.length+' two-width golden/crop comparisons');
  // Repeated real UI shoe swaps between two exact, same-outfit belt cases.
  const from='s07-belt-f09-black-penny',to='s07-belt-f05-af1-white';
  if(selection.ids.includes(from)&&selection.ids.includes(to)){
   await setCase(page,from);await compareFrame(page,from,390);
   const before=await page.evaluate(()=>({...work().outfit}));
   for(const [id,asset] of [[to,'f05-af1-white'],[from,'f09-black-penny'],[to,'f05-af1-white']]){
    await action(page,'piece','shoes').click();await action(page,'choose','shoes|qa-'+asset).click();
    await compareFrame(page,id,390);
    const x=await page.evaluate(()=>({...work().outfit}));assert.deepEqual({...x,shoes:before.shoes},before);
   }
   check('three actual shoe swaps preserve every other selected slot and exact golden case');
  }
  assert.deepEqual(await coherent(),initial);
  assert(!(await page.evaluate(id=>artOffline.inspectPack(id),pack.packId)).retained,'Online reads must not persist pack');
  await page.evaluate(id=>artOffline.download(id),pack.packId);
  assert((await page.evaluate(id=>artOffline.inspectPack(id),pack.packId)).ready);
  check('actual browser Cache Storage download verified all exact pack bytes');
  await page.close();blocked=true;const count=artRequests;page=await newPage();
  for(const id of [selection.ids[0],selection.ids.at(-1)]){await setCase(page,id);await compareFrame(page,id,390);}
  assert.equal(artRequests,count,'Cold artwork replay requested network');assert.equal(refused,0);
  check('fresh app page, art transport blocked: verified cached bytes compose exact representative frames without art requests');
  // Explicitly remove QA cache, clear only frame cache; force a missing art
  // transport failure and then check Layout is still the very same draft.
  await page.evaluate(async id=>{await artOffline.remove(id);artPackClient.clearFrames();},pack.packId);
  const draft=await setCase(page,selection.ids[0]);
  await page.waitForFunction(()=>document.querySelector('.visual [data-art-pack-key]')?.dataset.renderMode==='unavailable',null,{timeout:deadline});
  assert(refused>0);assert((await page.locator('.visual').innerText()).includes('Original-photo layout is unchanged'));
  await action(page,'view','Layout').click();
  assert.deepEqual(await page.evaluate(()=>({...work().outfit})),draft.slots);
  assert(await page.locator('.visual img[src^="blob:"]').count()>=3);
  assert.deepEqual(await coherent(),initial);assert.deepEqual(pageErrors,[]);
  check('missing cache and refused transport produce explicit fallback; original photos, revision, history and selected slots unchanged');
  report.status='pass';
 }catch(e){report.error=String(e.stack||e);console.error(report.error);process.exitCode=1;}
 finally{report.artTransport={requests:artRequests,refused};await con?.close();await browser.close();await new Promise(r=>server.close(r));fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log('Evidence: '+out);}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
