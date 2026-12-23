/* Synthetic integration QA: actual app UI + actual isolated IndexedDB.
 * FileList events simulate files; an export click is intercepted in this
 * disposable iframe so the generated download Blob can be checked directly. */
(async()=>{
 const logEl=document.querySelector('pre'),frame=document.querySelector('iframe'),log=s=>logEl.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+12000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run=crypto.randomUUID?.()||String(Date.now()),name='wardrobe-v1-intake-qa-'+run;
 const doc=()=>frame.contentDocument;
 const b=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const x=b(a,v);if(!x||x.disabled)throw Error('Missing or disabled action '+a+' '+v);x.click();};
 const main=()=>doc().getElementById('main').textContent,sheet=()=>doc().getElementById('sheet').textContent,toast=()=>doc().getElementById('toast').textContent;
 const overlay=()=>doc().getElementById('overlay');
 const busy=()=>doc().body.getAttribute('aria-busy')==='true',idle=()=>wait(()=>!busy(),'idle');
 const png=async(hex)=>{const c=document.createElement('canvas');c.width=192;c.height=288;const ctx=c.getContext('2d');ctx.scale(3,3);ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,64,96);ctx.fillStyle=hex;ctx.fillRect(10,10,44,76);return await new Promise(r=>c.toBlob(r,'image/png'));};
 const bytes=async f=>String(new Uint8Array(await f.arrayBuffer()));
 const file=async(blob,id,filename='fixture.png')=>{
  const dt=new frame.contentWindow.DataTransfer();dt.items.add(new frame.contentWindow.File([blob],filename,{type:blob.type}));
  const x=doc().getElementById(id);if(!x)throw Error('Missing file input '+id);
  x.files=dt.files;x.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));await idle();
 };
 const read=async()=>{const s=await LocalStore.open({name});try{return await s.load();}finally{s.close();}};
 const mutate=async(fn)=>{const s=await LocalStore.open({name});try{const r=await s.load();fn(r.data);await s.save(r.revision,r.data);}finally{s.close();}};
 const open=async()=>{frame.src='about:blank';await pause(100);frame.src='qa-app.html?run='+encodeURIComponent(run)+'&refresh='+Date.now();await wait(()=>doc()?.getElementById('main')&&b('nav','Looks')&&!main().includes('Opening your closet'),'boot');};
 const lookTab=v=>{click('nav','Looks');click('lookTab',v);};
 const settings=()=>click('settings');
 const escKey=()=>doc().dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
 const previewFits=async root=>{
  const outer=doc().querySelector(root),layout=outer?.querySelector('.flatlay'),imgs=[...layout?.querySelectorAll('.art:not(.none) img')||[]];
  if(!outer||!layout||imgs.length!==3)return false;
  await Promise.all(imgs.map(i=>i.decode()));
  const bounds=outer.getBoundingClientRect(),within=r=>r.width>0&&r.height>0&&r.left>=bounds.left-1&&r.top>=bounds.top-1&&r.right<=bounds.right+1&&r.bottom<=bounds.bottom+1;
  return within(layout.getBoundingClientRect())&&imgs.every(i=>i.naturalWidth>0&&within(i.getBoundingClientRect())&&frame.contentWindow.getComputedStyle(i).objectFit==='contain');
 };
 const separatedMeta=()=>{
  const spans=[...doc().querySelectorAll('.look-tile > .meta')];if(spans.length!==2)return false;
  return spans[1].getBoundingClientRect().top>=spans[0].getBoundingClientRect().bottom-1;
 };
 const json=x=>new Blob([JSON.stringify(x)],{type:'application/json'});
 try{
  const img=await png('#52694d'),wornImg=await png('#5a365b'),replacement=await png('#293a54');
  const d=Wardrobe.empty();d.items=Wardrobe.demo().filter(g=>['tee','denim','runner'].includes(g.asset)).map(g=>({...g,id:'qa-'+g.asset,name:'QA '+g.name,asset:null,provenance:'owned',photo:img,contentVersion:'fixture-'+g.asset}));
  await mutate(r=>Object.assign(r,d));await open();
  ok(main().includes('Rule-checked suggestion'),'boot yields owned suggestion on existing data');
  click('save');await idle();let now=await read();
  ok(now.data.looks.length===1&&now.data.worn.length===0,'save distinct from worn');
  const sid=now.data.looks[0].id,oldName=now.data.looks[0].items.find(g=>g.role==='top').name;
  lookTab('Saved');
  ok(await previewFits('.look-tile > .art'),'saved thumbnail contains all three decoded original photos, including shoes');
  ok(separatedMeta(),'look date and representation have separate readable lines');
  click('look',sid);
  ok(await previewFits('#sheet .look-detail-art'),'saved detail contains all three original photos');
  click('close');click('nav','Style');
  click('wear');await idle();ok((await read()).data.worn.length===1&&b('undo'),'wear persisted and undo reachable');
  click('undo');await idle();ok((await read()).data.worn.length===0&&(await read()).data.looks.length===1,'undo wear leaves saved look');
  click('wear');await idle();const wid=(await read()).data.worn[0].id;
  lookTab('Worn');
  ok(await previewFits('.look-tile > .art')&&separatedMeta(),'worn thumbnail before photo attachment contains complete layout and readable metadata');
  click('look',wid);
  ok(await previewFits('#sheet .look-detail-art'),'worn detail before photo attachment contains all original photos');
  ok(sheet().includes('Historical pieces stay unchanged')&&b('chooseFile','worn-input')&&doc().getElementById('worn-input').tabIndex===-1,'worn photo has visible keyboard button, historical context');
  await file(new Blob(['invalid png'],{type:'image/png'}),'worn-input');
  ok(doc().getElementById('worn-error').textContent.includes('Photo not accepted')&&!(await read()).data.worn[0].photo,'invalid worn photo does not mutate snapshot');
  await file(wornImg,'worn-input');now=await read();
  ok(doc().getElementById('worn-status').textContent.includes('saved')&&await bytes(now.data.worn[0].photo)===await bytes(wornImg),'actual worn original photo saved byte-for-byte');
  ok(sheet().includes('Actual photo')&&doc().querySelector('#sheet img').alt==='Actual outfit photo','worn photo explicitly displayed');
  await file(new Blob(['bad again'],{type:'image/png'}),'worn-input');
  ok(await bytes((await read()).data.worn[0].photo)===await bytes(wornImg),'failed replacement retains actual photo');
  click('close');click('nav','Style');click('view','Worn');
  ok(main().includes('Actual worn photo')&&doc().querySelector('.worn-photo')?.src.startsWith('blob:'),'matching garment revision displays actual worn photo in Style');
  click('nav','Closet');click('item','qa-tee');click('editPiece','qa-tee');
  click('editName');doc().getElementById('editname').value='QA revised top';click('applyName');await file(replacement,'photo-input');click('savePiece');await idle();
  now=await read();
  ok(now.data.items.find(g=>g.id==='qa-tee').name==='QA revised top'&&now.data.looks[0].items.find(g=>g.role==='top').name===oldName&&now.data.worn[0].items.find(g=>g.role==='top').name===oldName,'editing live item leaves saved and worn names immutable');
  ok(await bytes(now.data.looks[0].items.find(g=>g.role==='top').photo)===await bytes(img)&&await bytes(now.data.items.find(g=>g.id==='qa-tee').photo)===await bytes(replacement),'photo replacement preserves original historical garment bytes');
  click('nav','Style');click('view','Worn');ok(main().includes('No worn photo yet')&&!doc().querySelector('.worn-photo'),'edited outfit cannot display stale worn photo');
  lookTab('Saved');click('look',sid);click('reuseLook',sid);
  ok(sheet().includes('Updated since this snapshot: QA revised top')&&sheet().includes('clears its locks'),'reuse warns about changed current versions and clearing draft locks');
  click('confirmReuse',sid);
  ok(main().includes('Manually assembled')&&b('piece','top').getAttribute('aria-label').includes('QA revised top'),'reuse loads actual current garment manually, not historical copy');
  lookTab('Saved');click('look',sid);click('removeLook',sid);await idle();
  ok((await read()).data.looks.length===0&&main().includes('Nothing saved')&&b('undo'),'remove saved entry with undo');
  click('undo');await idle();ok((await read()).data.looks[0].id===sid,'undo restores exact saved snapshot ID');
  click('nav','Closet');click('item','qa-tee');click('toggleAvailability','qa-tee');await idle();
  lookTab('Saved');click('look',sid);
  ok(!b('reuseLook',sid)&&sheet().includes('Unavailable or changed category'),'unavailable historical piece blocks full reuse');
  click('close');click('nav','Closet');click('item','qa-tee');click('toggleAvailability','qa-tee');await idle();
  await open();lookTab('Worn');click('look',wid);
  ok(sheet().includes('Actual photo')&&await bytes((await read()).data.worn[0].photo)===await bytes(wornImg),'worn photo persists across application restart');
  click('close');settings();
  ok(sheet().includes('Estimated backup size')&&sheet().includes('not encrypted')&&sheet().includes('Backups with prepared photos require the updated app')&&b('chooseFile','backup-input'),'settings shows backup budget/privacy and keyboard-accessible restore');
  // Native read-only StorageManager check on the disposable QA origin.
  // Never request real persistence or use a user's actual closet.
  await wait(()=>!doc().getElementById('storage-durability').textContent.includes('Checking'),'storage probe finished');
  const quotaText=()=>doc().getElementById('storage-quota').textContent,protection=()=>doc().getElementById('storage-durability').textContent,requestText=()=>doc().getElementById('storage-request-status').textContent;
  const nav=frame.contentWindow.navigator,priorStorage=Object.getOwnPropertyDescriptor(nav,'storage');
  const nativeStorage=frame.contentWindow.WardrobeStorageHealth.manager(nav);
  const native=await frame.contentWindow.WardrobeStorageHealth.inspect(nativeStorage);
  ok(native.quota.status==='ok'?quotaText().includes('Estimated browser capacity for this site')&&quotaText().includes('not the backup size'):quotaText().includes('estimate unavailable'),'native browser storage estimate shown honestly and separate from backup capacity');
  const storageRevision=(await read()).revision,MiB=1048576;
  let requests=0,granted=false,low=true,releaseRequest,releaseOldEstimate;
  const fake={
   persisted:async()=>granted,
   estimate:async()=>({usage:(low?95:10)*MiB,quota:100*MiB}),
   persist:()=>{requests++;return new Promise(resolve=>releaseRequest=resolve);}
  };
  const useStorage=value=>Object.defineProperty(nav,'storage',{value,configurable:true});
  try{
   useStorage(fake);click('close');settings();
   await wait(()=>b('protectStorage')&&!b('protectStorage').disabled,'read-only storage info ready');
   ok(requests===0&&protection().includes('not granted')&&quotaText().includes('5.0 MiB estimated remaining')&&!doc().getElementById('storage-low').hidden,'opening settings never requests protection; low browser quota only warns');
   click('protectStorage');await wait(()=>releaseRequest,'explicit request initiated');
   ok(requests===1&&b('protectStorage').disabled&&!busy()&&requestText().includes('Waiting'),'request uses explicit action, does not block unrelated application actions');
   click('close');settings();await wait(()=>protection().includes('not granted'),'reopened while request pending');
   ok(b('protectStorage').disabled&&requests===1,'pending request cannot duplicate on settings reopen');
   releaseRequest(false);await wait(()=>requestText().includes('did not grant')&&b('protectStorage')&&!b('protectStorage').disabled,'denied result');
   ok(protection().includes('not granted')&&(await read()).revision===storageRevision,'persistence refusal leaves closet untouched and retry available');
   releaseRequest=null;click('protectStorage');await wait(()=>releaseRequest,'retry initiated');
   granted=true;low=false;releaseRequest(true);await wait(()=>protection()==='Persistent storage is granted.'&&requestText().includes('was granted'),'grant result');
   ok(!b('protectStorage')&&doc().getElementById('storage-low').hidden&&quotaText().includes('90.0 MiB estimated remaining'),'granted protection and updated quota shown; obsolete low-storage warning cleared');
   // Two overlapping status refreshes: the slow earlier estimate cannot
   // overwrite newer values when it eventually resolves.
   useStorage({persisted:()=>false,estimate:()=>new Promise(resolve=>releaseOldEstimate=resolve),persist:()=>false});
   click('refreshStorage');await wait(()=>releaseOldEstimate,'held stale estimate');
   useStorage({persisted:()=>false,estimate:()=>({usage:25*MiB,quota:100*MiB}),persist:()=>false});
   click('refreshStorage');await wait(()=>quotaText().includes('75.0 MiB estimated remaining'),'fresh estimate');
   releaseOldEstimate({usage:99*MiB,quota:100*MiB});await pause(50);
   ok(quotaText().includes('75.0 MiB estimated remaining')&&doc().getElementById('storage-low').hidden,'stale estimate cannot overwrite newer health status');
   useStorage({persisted:()=>Promise.reject(Error('fixture unavailable')),estimate:()=>({usage:NaN,quota:0})});
   click('refreshStorage');await wait(()=>quotaText().includes('estimate unavailable'),'unsupported estimate');
   ok(protection().includes('unavailable')&&!b('protectStorage')&&doc().getElementById('storage-low').hidden&&(await read()).revision===storageRevision,'unsupported/rejected APIs remain honest; storage check performs no wardrobe writes');
  }finally{
   releaseRequest?.(false);releaseOldEstimate?.({usage:0,quota:100*MiB});
   if(priorStorage)Object.defineProperty(nav,'storage',priorStorage);else delete nav.storage;
   click('close');settings();
  }
  // A concurrent write must be included in the export, even though the
  // current view is stale. Capture only the synthetic download artifact.
  await mutate(data=>{data.items.find(g=>g.id==='qa-denim').name='QA latest other-tab denim';});
  let downloaded=null,downloadName='';
  const capture=e=>{const a=e.target.closest?.('a[download]');if(!a)return;e.preventDefault();downloadName=a.download;downloaded=fetch(a.href).then(r=>r.blob());};
  doc().addEventListener('click',capture,true);
  click('exportBackup');await idle();await wait(()=>downloaded,'download initiated');let backup=await downloaded;
  doc().removeEventListener('click',capture,true);
  const decoded=await WardrobeBackup.decode(backup);
  ok(JSON.parse(await backup.text()).format==='wardrobe-local-backup','ordinary legacy-compatible backup retains its JSON wrapper');
  ok(downloadName.endsWith('.wardrobe-backup.json')&&sheet().includes('Private backup prepared')&&decoded.items.find(g=>g.id==='qa-denim').name==='QA latest other-tab denim','export initiates valid file with latest committed revision');
  ok(decoded.looks[0].id===sid&&decoded.worn[0].id===wid&&await bytes(decoded.worn[0].photo)===await bytes(wornImg),'actual exported file includes saved/worn history and exact photo bytes');
  await open();settings();
  let revision=(await read()).revision;
  await file(new Blob(['not json'],{type:'application/json'}),'backup-input','invalid.json');
  ok(sheet().includes('Backup rejected. No changes made')&&(await read()).revision===revision,'invalid file rejected before confirmation and mutation');
  const bad=JSON.parse(await backup.text());bad.state.worn[0].photo.data=btoa('not an image');
  await file(json(bad),'backup-input','bad-photo.json');
  ok(sheet().includes('Backup rejected. No changes made')&&(await read()).revision===revision,'valid JSON with corrupt photo rejected before write');
  // Pause one verifier in the disposable app realm so cancellation cannot
  // race a tiny synthetic image. This does not simulate real camera input.
  const verifier=frame.contentWindow.WardrobeStorage.verifyPhoto;let releaseValidation;
  frame.contentWindow.WardrobeStorage.verifyPhoto=async blob=>{await new Promise(r=>releaseValidation=r);return verifier(blob);};
  try{
   const pending=file(backup,'backup-input','valid.json');await wait(()=>releaseValidation&&b('cancelRestoreValidation'),'validation started');
   click('cancelRestoreValidation');releaseValidation();await pending;
   ok(sheet().includes('Backup validation cancelled. No changes made')&&!b('confirmRestore')&&(await read()).revision===revision,'cancel active validation keeps current data and no restore candidate');
  }finally{frame.contentWindow.WardrobeStorage.verifyPhoto=verifier;releaseValidation?.();}
  await file(backup,'backup-input','valid.json');ok(sheet().includes('Replace your local closet?')&&sheet().includes('3 garments')&&(await read()).revision===revision,'valid backup previews counts without write');
  escKey();ok(overlay().hidden&&(await read()).revision===revision,'Escape cancels restore without write');
  settings();await file(backup,'backup-input','valid.json');click('close');
  ok(overlay().hidden&&(await read()).revision===revision,'close cancels confirmation and retains current records');
  settings();await file(backup,'backup-input','valid.json');
  await mutate(data=>{data.items[0].name='QA concurrent edit';});
  click('confirmRestore');await idle();now=await read();
  ok(sheet().includes('Restore failed. No changes made')&&now.data.items[0].name==='QA concurrent edit','stale restore cannot overwrite newer local data');
  click('close');await open();settings();
  await file(backup,'backup-input','valid.json');click('confirmRestore');await idle();
  now=await read();ok(main().includes('Closet')&&toast().includes('Backup restored')&&now.data.items[0].name===decoded.items[0].name,'explicit validated replacement commits successfully');
  await open();lookTab('Worn');click('look',wid);now=await read();
  ok(now.data.looks[0].id===sid&&now.data.worn[0].id===wid&&await bytes(now.data.worn[0].photo)===await bytes(wornImg)&&sheet().includes('Actual photo'),'export/restore/restart preserves exact worn bytes and original snapshot IDs');
  ok(now.data.items.find(g=>g.id==='qa-denim').name==='QA latest other-tab denim','latest exported metadata restored');
  // A modal with a real visible file action uses tab navigation, without
  // focusing the deliberately clipped native input.
  doc().getElementById('sheet').focus();doc().dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));
  ok(doc().activeElement?.dataset.act==='close','modal tab starts on visible close button');
  // Schema-1 allows equal IDs across the separate collections. Never select
  // or delete the other collection's record merely because IDs coincide.
  click('close');await mutate(data=>{data.looks[0].id=wid;});await open();lookTab('Worn');click('look',wid);
  ok(sheet().includes('Actual photo')&&b('chooseFile','worn-input'),'shared legacy ID still resolves worn entry, not saved entry');
  click('removeLook',wid);await idle();now=await read();
  ok(now.data.looks.length===1&&now.data.worn.length===0,'shared ID removal only affects selected collection');
  click('undo');await idle();ok((await read()).data.worn[0].id===wid,'shared ID undo restores worn entry');
  lookTab('Worn');click('look',wid);
  // Native focus policy and narrow viewport checks. No device-specific
  // VoiceOver or text enlargement is inferred from these synthetic actions.
  click('close');const navStyle=b('nav','Style');navStyle.focus();click('nav','Style');
  ok(doc().activeElement?.dataset.act==='nav'&&doc().activeElement?.dataset.val==='Style','navigation rerender keeps visible logical focus');
  b('settings').focus();settings();ok(doc().activeElement===doc().getElementById('sheet'),'dialog initial focus moves to sheet');
  click('close');ok(doc().activeElement?.dataset.act==='settings','close returns to opening settings control');
  frame.style.width='320px';await pause(100);
  const fits=x=>x&&x.scrollWidth<=x.clientWidth+2;
  ok(fits(doc().getElementById('header'))&&fits(doc().getElementById('main'))&&fits(doc().querySelector('.stage-head'))&&fits(doc().querySelector('.actionline')),'320px style controls fit their horizontal scroll region');
  settings();ok(fits(doc().getElementById('sheet')),'320px backup settings sheet has no horizontal overflow');click('close');
  frame.style.width='390px';
  // Native compact file path, actual IndexedDB capacity crossing and restart.
  // Distinct deterministic noise JPEGs, never real wardrobe photographs.
  const sha=async blob=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
  const currentSmall=await read();settings();downloaded=null;doc().addEventListener('click',capture,true);
  click('exportCompact');await idle();await wait(()=>downloaded,'compact download initiated');const smallCompact=await downloaded;
  doc().removeEventListener('click',capture,true);
  const smallBack=await WardrobeCompactBackup.decode(smallCompact);
  ok(downloadName.endsWith('.wardrobe-backup')&&smallCompact.size<WardrobeBackup.estimate(currentSmall.data)&&smallBack.worn[0].id===wid&&await sha(smallBack.worn[0].photo)===await sha(wornImg),'optional compact export deduplicates exact history bytes and uses distinct extension');
  const damage=new Uint8Array([255]);await file(new Blob([smallCompact.slice(0,-1),damage]),'backup-input','damaged.wardrobe-backup');
  ok(sheet().includes('Backup rejected. No changes made')&&(await read()).revision===currentSmall.revision&&!b('confirmRestore'),'corrupt compact bytes rejected without a restore candidate or write');
  click('close');
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1536;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(canvas.width,canvas.height);let seed=0x74b21fa;
  const large=Wardrobe.empty();
  for(let i=0;i<decoded.items.length;i++){
   for(let j=0;j<pixels.data.length;j+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    pixels.data[j]=seed>>>24;pixels.data[j+1]=seed>>>16&255;pixels.data[j+2]=seed>>>8&255;pixels.data[j+3]=255;
   }
   ctx.putImageData(pixels,0,0);
   const photo=await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.94));
   large.items.push({...decoded.items[i],photo});
  }
  const expectedHashes=new Map(await Promise.all(large.items.map(async g=>[g.id,await sha(g.photo)])));
  ok(new Set(expectedHashes.values()).size===3&&large.items.every(g=>g.photo.size>1048576),'three distinct multi-megabyte native JPEGs used for capacity test');
  for(let i=0;i<100;i++){
   const snap={...Wardrobe.snapshot(large.items,'everyday','Synthetic capacity look'),id:'capacity-worn-'+i};
   if(WardrobeBackup.estimate({...large,worn:[...large.worn,snap]})>WardrobeBackup.CAP)break;
   large.worn.push(snap);
  }
  ok(large.worn.length>0&&large.worn.length<99&&WardrobeBackup.estimate(large)<=WardrobeBackup.CAP,'fixture approaches old JSON cap without exceeding it');
  await mutate(d=>Object.assign(d,large));await open();
  const beforeCapacity=await read();click('wear');await idle();const crossed=await read();
  ok(crossed.revision===beforeCapacity.revision+1&&crossed.data.worn.length===large.worn.length+1&&crossed.version===7&&WardrobeBackup.estimate(crossed.data)>WardrobeBackup.CAP,'actual wear crosses legacy capacity only with sticky separate-photo record and compact guard');
  settings();ok(sheet().includes('compact backup required'),'settings discloses when the legacy JSON budget is exceeded');
  downloaded=null;doc().addEventListener('click',capture,true);click('exportBackup');await idle();await wait(()=>downloaded,'automatic compact download');
  const automatic=await downloaded;doc().removeEventListener('click',capture,true);
  ok(downloadName.endsWith('.wardrobe-backup')&&automatic.size<WardrobeBackup.CAP,'standard backup automatically selects compact when JSON no longer fits');
  const roundtrip=await WardrobeCompactBackup.decode(automatic);
  let exactCount=0;
  for(const g of [...roundtrip.items,...roundtrip.worn.flatMap(w=>w.items)]){
   if(await sha(g.photo)!==expectedHashes.get(g.id))throw Error('Compact photo bytes changed');exactCount++;
  }
  ok(roundtrip.worn.length===crossed.data.worn.length&&exactCount===3*(1+crossed.data.worn.length),'native compact import preserves all '+exactCount+' exact original and historical photo positions');
  log('CAPACITY JSON '+WardrobeBackup.estimate(crossed.data)+' bytes; compact '+automatic.size+' bytes; worn '+crossed.data.worn.length);
  await file(automatic,'backup-input','capacity.wardrobe-backup');
  ok(sheet().includes('Replace your local closet?')&&(await read()).revision===crossed.revision,'compact restore validates before replacement');
  click('confirmRestore');await idle();await open();const restored=await read();
  ok(restored.version===7&&restored.data.worn.length===crossed.data.worn.length&&restored.data.worn[0].id===crossed.data.worn[0].id,'actual compact restore persists full history and binary fence through restart');
  await mutate(d=>Object.assign(d,Wardrobe.empty()));await open();ok((await read()).version===7,'native IndexedDB never demotes v7 even after reducing collection');
  // Corrupt only this disposable QA database, using native IndexedDB and
  // independent raw probes. The active record must never disappear on cancel.
  await mutate(d=>Object.assign(d,decoded));
  const raw=async(key='wardrobe',damage=false)=>{
   const db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
   try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('state',damage?'readwrite':'readonly'),os=tx.objectStore('state'),q=os.get(key);let value;
    q.onsuccess=()=>{value=q.result;if(damage){new Uint8Array(value)[0]^=255;os.put(value,key);}};
    tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(tx.error);
   });}finally{db.close();}
  };
  const damaged=await raw(),recoveryRev=damaged.revision,damageKey=damaged.photoPayloads[0].key,damagedBytes=await bytes(new Blob([await raw(damageKey,true)]));
  await open();ok(main().includes('Recover from private backup')&&main().includes('integrity check'),'cold native photo integrity failure exposes guarded recovery, not a reset');
  click('settings');ok(sheet().includes('Choose recovery backup')&&!b('exportBackup'),'recovery offers a separate backup, not an invalid export');
  await file(backup,'backup-input','recovery.json');ok(sheet().includes('Recover your local closet?')&&(await raw()).revision===recoveryRev,'validated recovery confirmation does not write');
  click('close');ok(!(await raw('wardrobe-recovery-'+recoveryRev))&&(await raw()).revision===recoveryRev,'cancel retains damaged active record without quarantine write');
  // Queue a real native readwrite repair immediately before the recovery
  // transaction begins, without advancing the revision. The hook exists
  // only in this synthetic harness and is restored even on failure.
  const raceStore=await LocalStore.open({name});
  const raceTicket=await raceStore.prepareRecovery(new Blob([backup],{type:backup.type}));
  const fixedBytes=await raw(damageKey);new Uint8Array(fixedBytes)[0]^=255;
  const originalTransaction=IDBDatabase.prototype.transaction;
  let injected=false,refused=false;
  try{
   IDBDatabase.prototype.transaction=function(stores,mode,...options){
    if(!injected&&this.name===name&&mode==='readwrite'){
     injected=true;
     const repair=originalTransaction.call(this,'state','readwrite');
     repair.objectStore('state').put(fixedBytes,damageKey);
    }
    return originalTransaction.call(this,stores,mode,...options);
   };
   try{await raceStore.recover(raceTicket);}catch(e){refused=/changed/i.test(e.message);}
  }finally{IDBDatabase.prototype.transaction=originalTransaction;raceStore.close();}
  ok(injected&&refused&&(await read()).revision===recoveryRev&&!(await raw('wardrobe-recovery-'+recoveryRev)),'native recovery refuses repair queued immediately before write without advancing revision');
  ok(await bytes(new Blob([await raw(damageKey,true)]))===damagedBytes,'restore synthetic corruption for ordinary recovery acceptance scenario');
  settings();await file(backup,'backup-input','recovery.json');click('confirmRestore');await idle();await open();
  const repaired=await read(),held=await raw('wardrobe-recovery-'+recoveryRev);
  ok(repaired.revision===recoveryRev+1&&held.revision===recoveryRev&&held.photoPayloads[0].key===damageKey&&await bytes(new Blob([await raw(damageKey)]))===damagedBytes,'confirmed native recovery keeps exact damaged record and advances active revision');
  ok(JSON.stringify(held.data)===JSON.stringify(damaged.data)&&repaired.data.items.length===decoded.items.length&&repaired.data.looks.length===decoded.looks.length&&repaired.data.worn.length===decoded.worn.length,'recovery retains prior metadata and restores full backup history');
  for(let i=0;i<decoded.items.length;i++)ok(await sha(repaired.data.items[i].photo)===await sha(decoded.items[i].photo),'recovered exact original '+i);
  // Construct a disposable marker-6 fixture using the exact recovered
  // bytes. This exercises native migration, not an actual old release shell.
  const goodManifest=await raw(),inline={...goodManifest,version:6,photoPayloads:await Promise.all(goodManifest.photoPayloads.map(async p=>({mime:p.mime,sha:p.sha,bytes:await raw(p.key)})))};
  frame.src='about:blank';await pause(100);
  const fixtureDb=await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
  try{await new Promise((resolve,reject)=>{const tx=fixtureDb.transaction('state','readwrite');tx.objectStore('state').put(inline,'wardrobe');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});}finally{fixtureDb.close();}
  await open();const legacy=await read();
  ok(legacy.version===6&&(await raw()).version===6&&legacy.revision===repaired.revision,'native marker-6 fixture cold opens without an automatic migration');
  await LocalStore.verifySavedPhotos({...repaired,version:6},legacy);
  await mutate(data=>{data.items[0].name='Synthetic migration metadata edit';});
  await open();const forward=await read(),newManifest=await raw();
  ok(forward.version===7&&forward.revision===legacy.revision+1&&newManifest.photoPayloads.every(p=>!('bytes' in p)),'explicit native marker-6 edit migrates to a separate-photo manifest');
  await LocalStore.verifySavedPhotos({...legacy,version:7,revision:forward.revision},forward);
  ok(await bytes(new Blob([await raw(damageKey)]))===damagedBytes,'migration retains the earlier quarantined payload');
  // The dedicated maintenance page must not delete anything until approval.
  settings();click('reviewPhotoCleanup');
  await wait(()=>b('confirmPhotoCleanup'),'unused photo review');
  const oldUnreferenced=goodManifest.photoPayloads[0].key;
  ok(!!(await raw(oldUnreferenced))&&JSON.stringify(await raw())===JSON.stringify(newManifest),'native cleanup review is read-only');
  click('close');ok(!!(await raw(oldUnreferenced)),'cancel cleanup leaves unused copies untouched');
  settings();click('reviewPhotoCleanup');await wait(()=>b('confirmPhotoCleanup'),'fresh unused review');
  click('confirmPhotoCleanup');await idle();
  ok(sheet().includes('Retained photo bytes verified')&&!(await raw(oldUnreferenced)),'explicit native cleanup removes only reviewed old unused copies');
  ok(JSON.stringify(await raw())===JSON.stringify(newManifest)&&await bytes(new Blob([await raw(damageKey)]))===damagedBytes&&!!(await raw('wardrobe-recovery-'+recoveryRev)),'native cleanup leaves manifest and damaged recovery root intact');
  await open();await LocalStore.verifySavedPhotos(forward,await read());
  ok(true,'cold native reopen after cleanup preserves exact active and historical photo bytes');
  log('ALL LOOKS & BACKUP UI CHECKS PASSED');
 }catch(e){log('FAIL '+e.stack);}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};}
})();
