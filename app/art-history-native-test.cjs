/* Opt-in native browser history QA: pinned art sources, synthetic photos,
 * isolated QA database, no production approval, data, or deployment. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{createCanvas}=require('@napi-rs/canvas');
const A=require('./art-pack.js'),I=require('./import-art-pack.cjs'),{loadFixtures,verifyShell}=require('./browser-runner.cjs');
const OLD={commit:'5b2a196ca271356bfd7d98258812c131156a1268',sha:'03c2d6c0d18ae4276e6860b70ae04245ae3ad039ab8cad717bdf1523e06123e3'};
const NEW={commit:'b9971eab16dd079289d3e738f19f732c716f8e3f',sha:'dc4c0c8ba75f474cef9308f8d9a112291a9c72fe0853269456f8f6f2ba5b900b'};
const CASE='bottom-b09-f09-tuck-linen',NEW_CASE='top-t02-b09-f09-full_tuck';
const [oldRoot,newRoot,flag,...rest]=process.argv.slice(2),deadline=30000;
const action=(p,a,v)=>p.locator('[data-act="'+a+'"]'+(v===undefined?'':'[data-val='+JSON.stringify(v)+']')+':visible').first();
async function compile(root,pin,ids){
 const source=I.readSource(root);assert.equal(source.manifestSha256,pin.sha,'Pinned manifest SHA');
 const r=await I.compile(root,{sourceCommit:pin.commit,caseIds:ids,qa:true});
 assert.throws(()=>A.registry([r.pack]),/approval channel/);
 const ref=require(path.resolve(root,'render.cjs')),goldens={};
 assert.deepEqual(A.inspect(ref.m),source.normalized);
 const pixels=cv=>Buffer.from(cv.getContext('2d').getImageData(0,0,...A.POSE.canvas).data);
 for(const id of ids){
  const g=ref.compose({master:r.master,files:r.images},id),cv=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas);
  A.compose(cv,scratch,r.pack,id,r.master,r.images);assert(pixels(g).equals(pixels(cv)),id+' independent native RGBA mismatch');
  goldens[id]={png:g.toBuffer('image/png'),sha:I.sha(pixels(g))};
  for(const c of [g,cv,scratch])c.width=c.height=1;
 }
 return {...r,goldens};
}
async function run(){
 assert(oldRoot&&newRoot&&flag?.startsWith('--chromium-executable=')&&!rest.length,'Usage: node app/art-history-native-test.cjs OLD_ROOT NEW_ROOT --chromium-executable=/absolute/path');
 const executablePath=flag.slice(22);assert(path.isAbsolute(executablePath)&&fs.existsSync(executablePath));
 const old=await compile(oldRoot,OLD,[CASE]),next=await compile(newRoot,NEW,[CASE,NEW_CASE]),op=old.pack,np=next.pack;
 assert.notEqual(op.packId,np.packId);assert.equal(old.goldens[CASE].sha,next.goldens[CASE].sha,'Retained recipe RGBA differs');
 const fx=loadFixtures(),qa=fx.staticFiles.get('/qa-app.html').toString(),marker='A.registry(globalThis.WardrobeApprovedArtPacks||[])';
 assert.equal(qa.split(marker).length,2);assert.equal(qa.split('globalThis.WardrobeApprovedArtPacks=[];').length,2);
 const html=packs=>qa.replace('globalThis.WardrobeApprovedArtPacks=[];','globalThis.WardrobeApprovedArtPacks=[];globalThis.WardrobeHistoryQA='+JSON.stringify(packs)+';').replace(marker,'A.registry(globalThis.WardrobeHistoryQA,{qa:true})');
 const modes={old:html([op]),both:html([op,np]),new:html([np])},files=new Map();
 for(const r of [old,next]){
  for(const [name,bytes] of Object.entries(r.files))files.set('/art-packs/'+r.pack.packId+'/'+name,bytes);
  for(const [id,g] of Object.entries(r.goldens))files.set('/golden/'+r.pack.packId+'/'+id+'.png',g.png);
 }
 let mode='old',blocked=false,requests=[],refused=0;
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1');
  if(req.method!=='GET'){res.writeHead(405);res.end();return;}
  if(u.pathname==='/qa-app.html'&&/^\?run=history-[a-z0-9-]+$/.test(u.search)){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(modes[mode]);return;
  }
  const f=files.get(u.pathname);
  if(!f||u.search){res.writeHead(404);res.end();return;}
  if(u.pathname.startsWith('/art-packs/')){requests.push(u.pathname.split('/')[2]);if(blocked){refused++;req.socket.destroy();return;}}
  res.writeHead(200,{'Content-Type':'image/png','Content-Length':f.length,'Cache-Control':'no-store'});res.end(f);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/qa-app.html?run=history-'+crypto.randomUUID();
 const report={date:new Date().toISOString(),sourceBuild:verifyShell(fx.initial),packs:[old,next].map(r=>({id:r.pack.packId,sourceCommit:r.pack.sourceCommit,manifestSha256:r.pack.manifestSha256,cases:Object.fromEntries(Object.entries(r.goldens).map(([id,g])=>[id,g.sha])),files:Object.keys(r.files).length,bytes:r.total})),scope:'Actual isolated browser QA, pinned internally reviewed art only; programmatic synthetic fixture/draft setup, real Save/Wear, edit, history, reuse and restore controls. No production approvals or device acceptance.',checks:[],frames:[],pageErrors:[],status:'fail'};
 let browser,context,page;
 const check=s=>{report.checks.push(s);console.log('PASS '+s);};
 const out=path.join(__dirname,'qa/local/art-history-native.json');
 try{
  browser=await chromium.launch({headless:true,executablePath});report.browserVersion=browser.version();report.binary='explicit Chromium override';
  context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  async function open(which){mode=which;await page?.close();page=await context.newPage();page.on('pageerror',e=>report.pageErrors.push(e.message));await page.goto(url,{waitUntil:'load',timeout:deadline});await page.waitForFunction(()=>storageStatus==='ready',null,{timeout:deadline});}
  const click=async(a,v)=>action(page,a,v).click({timeout:deadline});
  const idle=()=>page.waitForFunction(()=>!busy,null,{timeout:deadline});
  const read=()=>page.evaluate(async()=>{const r=await store.load();
   const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
   const item=async i=>({...i,photo:i.photo?await sha(i.photo):null});
   const look=async s=>({...s,items:await Promise.all(s.items.map(item)),photo:s.photo?await sha(s.photo):null});
   return {...r,data:{...r.data,items:await Promise.all(r.data.items.map(item)),looks:await Promise.all(r.data.looks.map(look)),worn:await Promise.all(r.data.worn.map(look))}};
  });
  const setDraft=()=>page.evaluate(({id,packId})=>{const p=approvedArtRegistry.get(packId),c=p.cases[id],w=work();w.outfit=blank();w.locked=[];w.tuck='full';for(const a of c.assets){const g=w.items.find(g=>g.id==='qa-'+a.id);w.outfit[itemSlot(g)]=g.id;}w.manual=true;w.match=null;w.requestMissing=false;w.view='Layout';state.tab='Style';render({reset:true});return imageKey(w.outfit,'own',w);},{id:CASE,packId:mode==='old'?op.packId:np.packId});
  const pin=(s,p)=>{assert.equal(s.construction.tuck,'full');assert.equal(s.items.length,3);assert(s.items.every(g=>g.artLink?.packId===p.packId&&g.artLink.assetVersion===1&&g.artLink.poseId===A.POSE.id));};
  const tab=async value=>{await click('nav','Looks');await click('lookTab',value);};
  const history=async(collection,id)=>{await tab(collection);await click('look',id);};
  const openSnapshot=async(collection,s,p)=>{await history(collection,s.id);await click('snapshotMannequin',s.id);const box=page.locator('#sheet [data-art-pack-key]');await box.waitFor({state:'visible',timeout:deadline});await page.waitForFunction(()=>['composed','unavailable'].includes(document.querySelector('#sheet [data-art-pack-key]')?.dataset.renderMode),null,{timeout:deadline});assert.equal(await box.getAttribute('data-art-pack-key'),'pack:'+p.packId+':'+CASE);return box;};
  async function frame(collection,s,p){
   const box=await openSnapshot(collection,s,p);assert.equal(await box.getAttribute('data-render-mode'),'composed','Exact historical art missing');
   const result=await page.evaluate(async({pack,caseId})=>{
    const im=document.querySelector('#sheet [data-art-pack-key] img');await im.decode();
    const g=new Image();g.src='/golden/'+pack+'/'+caseId+'.png';await g.decode();
    const cv=document.createElement('canvas');cv.width=660;cv.height=Math.round(660*1585/992);const cx=cv.getContext('2d');cx.fillStyle='#e8e3d8';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(g,0,0,cv.width,cv.height);
    const jpeg=new Image();jpeg.src=cv.toDataURL('image/jpeg',.94);await jpeg.decode();
    const get=image=>{cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(image,0,0);return cx.getImageData(0,0,cv.width,cv.height).data;};
    const a=get(im),b=get(jpeg);let error=0,over=0;for(let i=0;i<a.length;i+=4){const d=[0,1,2].map(k=>Math.abs(a[i+k]-b[i+k]));error+=d[0]+d[1]+d[2];if(Math.max(...d)>12)over++;}
    return {natural:[im.naturalWidth,im.naturalHeight],mean:error/(a.length/4)/3,overPercent:over/(a.length/4)*100};
   },{pack:p.packId,caseId:CASE});
   assert.deepEqual(result.natural,[660,1055]);assert(result.mean<=1.5&&result.overPercent<=1.5,'Historical golden mismatch');report.frames.push({collection,pack:p.packId,...result});await click('close');
  }
  await open('old');
  await page.evaluate(async({id,pid})=>{
   const pack=approvedArtRegistry.get(pid),d=W.empty(),cv=document.createElement('canvas');cv.width=64;cv.height=96;const cx=cv.getContext('2d');let n=0;
   for(const a of pack.cases[id].assets){
    const x=pack.assets[a.id],r=C.find(x.referenceCell);
    cx.fillStyle=['#46525c','#b3a07f','#624c55'][n++];cx.fillRect(0,0,64,96);const photo=await new Promise(ok=>cv.toBlob(ok,'image/png'));
    const g={id:'qa-'+x.slug,name:'Synthetic '+r.name,role:r.role,color:x.primaryColor,cut:r.cut||'regular',asset:null,lanes:['everyday','street','refined'],provenance:'owned',available:true,archived:false,photo,details:{subtype:r.subtype,...(r.modelTarget?{model:r.modelTarget}:{})},reference:{id:r.id,version:C.version},contentVersion:'qa-'+x.slug};
    const links=A.candidates(approvedArtRegistry,g);if(links.length!==1)throw Error('Missing old mapping');g.artLink=links[0];d.items.push(g);
   }
   W.validate(d);record=await store.save(record.revision,d);syncOwned(record.data,{reset:true});render({reset:true});
  },{id:CASE,pid:op.packId});
  const initial=await read();assert.equal(new Set(initial.data.items.map(i=>i.photo)).size,3);
  assert.equal(await setDraft(),'pack:'+op.packId+':'+CASE);
  await click('save');await idle();await click('wear');await idle();
  let r=await read();assert.equal(r.data.looks.length,1);assert.equal(r.data.worn.length,1);pin(r.data.looks[0],op);pin(r.data.worn[0],op);
  // Actual worn photo has priority in the record's ordinary history view.
  await history('Worn',r.data.worn[0].id);
  const png=createCanvas(31,37);png.getContext('2d').fillStyle='#8a4b36';png.getContext('2d').fillRect(0,0,31,37);const bytes=png.toBuffer('image/png');
  await page.locator('#worn-input').setInputFiles({name:'synthetic-worn.png',mimeType:'image/png',buffer:bytes});await idle();
  await page.waitForFunction(()=>document.querySelector('#worn-status')?.textContent.includes('Actual worn photo saved.'),null,{timeout:deadline});
  await click('close');r=await read();assert.equal(r.data.worn[0].photo,I.sha(bytes));const savedOld=r.data.looks[0],wornOld=r.data.worn[0];
  await frame('Saved',savedOld,op);await frame('Worn',wornOld,op);
  await page.evaluate(pid=>artOffline.download(pid),op.packId);assert((await page.evaluate(pid=>artOffline.inspectPack(pid),op.packId)).ready);
  check('actual Save and Wear preserve old pack/asset/pose/full tuck, distinct original photos and optional actual worn photo; independent golden and old cache verified');
  await open('both');
  // Rebind the three current garments via real edit UI, keeping the old history.
  await click('nav','Closet');
  for(const g of initial.data.items){
   await click('item',g.id);await click('editPiece',g.id);
   const key=await page.evaluate(({id,pid})=>A.linkKey(formArtOptions(state.form).find(l=>l.packId===pid)),{id:g.id,pid:np.packId});
   assert(key);await page.locator('#optional-details summary').click();await click('formArtLink',key);await click('savePiece');await idle();
   await page.waitForFunction(()=>!state.form,null,{timeout:deadline});
  }
  r=await read();assert.deepEqual(r.data.looks,[savedOld]);assert.deepEqual(r.data.worn,[wornOld]);assert.deepEqual(r.data.items.map(g=>g.photo),initial.data.items.map(g=>g.photo));assert(r.data.items.every(g=>g.artLink.packId===np.packId));
  await history('Saved',savedOld.id);await click('reuseLook',savedOld.id);
  assert((await page.locator('#sheet').innerText()).includes('Updated since this snapshot'));
  await click('confirmReuse',savedOld.id);assert.equal(await page.evaluate(()=>imageKey(work().outfit,'own',work())),'pack:'+np.packId+':'+CASE);
  await click('save');await idle();await click('wear');await idle();
  r=await read();assert.equal(r.data.looks.length,2);assert.equal(r.data.worn.length,2);const savedNew=r.data.looks[0],wornNew=r.data.worn[0];pin(savedNew,np);pin(wornNew,np);
  assert.deepEqual(r.data.looks[1],savedOld);assert.deepEqual(r.data.worn[1],wornOld);assert(savedNew.id!==savedOld.id&&wornNew.id!==wornOld.id);
  check('explicit current equivalent edits and Use these pieces again select newer version without modifying old saved/worn records; same recipe stays two distinct saved histories');
  await page.evaluate(pid=>artOffline.download(pid),np.packId);assert((await page.evaluate(pid=>artOffline.inspectPack(pid),np.packId)).ready);
  let stable=await read();await open('both');blocked=true;const before=requests.length;
  for(const [collection,s,p] of [['Saved',savedOld,op],['Worn',wornOld,op],['Saved',savedNew,np],['Worn',wornNew,np]])await frame(collection,s,p);
  assert.equal(requests.length,before);assert.deepEqual(await read(),stable);
  check('fresh browser page with both pinned packs cached and art transport blocked replays four exact historical golden frames without network or writes');
  // Both codecs and actual restore controls preserve canonical data including
  // every original photo, worn photo, revision and nested art link.
  const backups=await page.evaluate(async()=>{const {data}=await store.load(),out=[];
   for(const codec of [WardrobeBackup,WardrobeCompactBackup]){const blob=await codec.encode(data);out.push({type:blob.type,size:blob.size,bytes:Array.from(new Uint8Array(await blob.arrayBuffer()))});}
   return out;
  });
  for(const [i,b] of backups.entries()){
   await click('settings');
   await page.locator('#backup-input').setInputFiles({name:i?'fixture.wardrobe-backup':'fixture.json',mimeType:b.type,buffer:Buffer.from(b.bytes)});
   await idle();await action(page,'confirmRestore').waitFor({state:'visible',timeout:deadline});
   assert.deepEqual(await read(),stable,'Restore preview must not write');
   await click('confirmRestore');await idle();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.includes('Backup restored.'),null,{timeout:deadline});
   const restored=await read();assert.equal(restored.revision,stable.revision+1);assert.deepEqual(restored.data,stable.data,'Restore changed canonical data or exact original/history bytes');stable=restored;
  }
  report.backups=backups.map(({type,size})=>({type,size}));
  await open('both');
  await frame('Worn',wornOld,op);await frame('Saved',savedNew,np);assert.deepEqual(await read(),stable);
  check('native JSON and compact restores through actual controls preserve every exact canonical field and photo digest; old and current historical golden replay after restart');
  // Test absent metadata with the historical PNGs still cached and an identical
  // eligible case in the current pack. No version substitution is permitted.
  await open('new');assert((await page.evaluate(()=>artOffline.inspect())).older.includes(op.packId),'Old cache must still be retained');const absentBefore=requests.length;
  for(const [collection,s] of [['Saved',savedOld],['Worn',wornOld]]){
   await history(collection,s.id);assert.equal(await action(page,'snapshotMannequin',s.id).count(),0);
   const sheet=page.locator('#sheet');assert.equal(await sheet.locator('[data-art-pack-key]').count(),0);
   assert((await sheet.innerText()).includes('Historical illustration unavailable for these exact pieces.'),'Missing historical illustration explanation');
   if(collection==='Saved')assert.equal(await sheet.locator('.flatlay img[src^="blob:"]').count(),3);
   else assert((await sheet.innerText()).includes('Actual photo'));
   await click('close');
  }
  assert.equal(requests.length,absentBefore);assert.deepEqual(await read(),stable);
  check('missing historical registry explicitly refuses illustration even with old PNG cache and identical current recipe; original layout/worn photo and data remain intact');
  await frame('Saved',savedNew,np);
  await open('both');
  // Native Cache Storage corruption of a shared, byte-identical master must
  // never fall through to another pack's cache. Damage only the old entry.
  await page.evaluate(async pid=>{
   const names=(await caches.keys()).filter(k=>k.startsWith('wardrobe-art:v1:')&&k.endsWith(':'+pid));
   if(names.length!==1)throw Error('Expected exactly one old cache');
   const cache=await caches.open(names[0]),uri=new URL('art-packs/'+pid+'/master.png',document.baseURI).href;
   const response=await cache.match(uri);if(!response)throw Error('Old master absent');
   const bytes=new Uint8Array(await response.arrayBuffer());bytes[bytes.length-1]^=1;
   await cache.put(uri,new Response(bytes,{headers:{'Content-Type':'image/png'}}));
  },op.packId);
  const broken=await page.evaluate(pid=>artOffline.inspectPack(pid),op.packId);
  assert.equal(broken.count,broken.total-1);assert(!broken.ready);
  assert((await page.evaluate(pid=>artOffline.inspectPack(pid),np.packId)).ready);
  const beforeCorrupt=requests.length,badFrame=await openSnapshot('Saved',savedOld,op);
  assert.equal(await badFrame.getAttribute('data-render-mode'),'unavailable');
  assert(requests.slice(beforeCorrupt).length>0&&requests.slice(beforeCorrupt).every(id=>id===op.packId));
  await click('close');await frame('Saved',savedNew,np);
  blocked=false;const repairOne=requests.length;await click('settings');await click('artDownloads');await click('artDownload',op.packId);
  await page.waitForFunction(()=>!artJob&&document.querySelector('#art-download-status')?.textContent.includes('Artwork verified and saved'),null,{timeout:deadline});
  assert.deepEqual(requests.slice(repairOne),[op.packId]);assert((await page.evaluate(pid=>artOffline.inspectPack(pid),op.packId)).ready);
  await click('close');await open('both');blocked=true;const healedStart=requests.length;
  await frame('Saved',savedOld,op);assert.equal(requests.length,healedStart);assert.deepEqual(await read(),stable);
  check('native cache checksum corruption in shared old master cannot substitute a newer cached byte; actual Settings repair downloads one old file and restores offline golden');
  // Exercise the real owner-facing removal and confirmation; do not bypass the UI.
  await click('settings');await click('artDownloads');await click('artRemoveAsk',op.packId);
  assert((await page.locator('#sheet').innerText()).includes(op.packId.slice(0,12)));
  await click('artRemove',op.packId);await page.waitForFunction(()=>!artJob&&document.querySelector('#art-download-status')?.textContent.includes('Offline copy removed.'),null,{timeout:deadline});
  assert(!(await page.evaluate(pid=>artOffline.inspectPack(pid),op.packId)).retained);
  assert((await page.evaluate(pid=>artOffline.inspectPack(pid),np.packId)).ready);
  await click('close');
  const box=await openSnapshot('Saved',savedOld,op);assert.equal(await box.getAttribute('data-render-mode'),'unavailable');assert((await box.innerText()).includes('Original-photo layout is unchanged'));assert(refused>0);
  await click('close');await frame('Saved',savedNew,np);assert.deepEqual(await read(),stable);assert.deepEqual(report.pageErrors,[]);
  check('old cached bytes removed while metadata exists: exact old composition refuses when transport fails, current cached history still renders, no record changes or page errors');
  // Restore the exact historical pack via the public Settings action.
  // With both caches warm, only the explicitly restored old version may fetch.
  blocked=false;const repairStart=requests.length;
  await click('settings');await click('artDownloads');await click('artDownload',op.packId);
  await page.waitForFunction(()=>!artJob&&document.querySelector('#art-download-status')?.textContent.includes('Artwork verified and saved'),null,{timeout:deadline});
  assert.deepEqual(requests.slice(repairStart),Array(Object.keys(op.parts).length+1).fill(op.packId));
  assert((await page.evaluate(pid=>artOffline.inspectPack(pid),op.packId)).ready);
  assert((await page.evaluate(pid=>artOffline.inspectPack(pid),np.packId)).ready);
  await click('close');await open('both');blocked=true;const recoveredStart=requests.length;
  await frame('Saved',savedOld,op);await frame('Worn',wornOld,op);await frame('Saved',savedNew,np);
  assert.equal(requests.length,recoveredStart);assert.deepEqual(await read(),stable);assert.deepEqual(report.pageErrors,[]);
  check('actual Settings removal and re-download recover exact old version only; fresh offline page renders historical and current records without requests or writes');
  report.status='pass';
 }catch(e){report.error=String(e.stack||e);console.error(report.error);process.exitCode=1;}
 finally{report.transport={requests:requests.length,refused};await context?.close();await browser?.close();await new Promise(r=>server.close(r));fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log('Evidence: '+out);}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
