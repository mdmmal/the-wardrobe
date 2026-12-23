/* Cross-feature regression with actual application event handlers, original
 * synthetic PNG bytes and an in-memory revisioned store. Not a browser test:
 * DOM rendering/decoding, IndexedDB, service workers and phone remain separate. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const W=require('./wardrobe-core'),C=require('./catalog'),M=require('./matcher'),Shop=require('./shop'),B=require('./backup');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),preparedFixture=new Blob([createCanvas(512,640).toBuffer('image/png')],{type:'image/png'});
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=','base64');
const nodes=new Map(),listeners={};
const node=id=>{if(!nodes.has(id))nodes.set(id,{hidden:true,inert:false,textContent:'',innerHTML:'',style:{},focusCount:0,focus(){this.focusCount++;},setAttribute(){},removeAttribute(){},isConnected:true});return nodes.get(id)};
const document={body:node('body'),activeElement:node('main'),getElementById:node,addEventListener:(type,fn)=>listeners[type]=fn};
const verify=async blob=>{assert.equal(blob.type,'image/png');assert(Buffer.from(await blob.arrayBuffer()).equals(png));return blob;};
const inputVerifier=blob=>require('./photo-input').verifyPhoto(blob,{decode:async p=>{const im=await loadImage(Buffer.from(await p.arrayBuffer()));return {width:im.width,height:im.height}}});
const context={LocalStore:require('./store'),inputVerifier,Wardrobe:W,WardrobeShapeSuggest:require('./shape-suggest'),WardrobeFocus:require('./focus-policy'),WardrobeCatalog:C,WardrobeMatcher:M,WardrobeShop:Shop,WardrobeOrderPlanner:require('./order-planner'),WardrobeCapture:require('./capture-guide'),WardrobeAutoPrep:require('./auto-prep'),WardrobeCaptureQuality:{inspectBlob:async()=>({state:"clear",code:"framing",message:"Fixture framing"}),fromImage:()=>({state:"clear",code:"framing",message:"Fixture framing"})},WardrobeBackup:B,WardrobePhotoInput:require('./photo-input'),WardrobeCompactBackup:require('./compact-backup'),WardrobeStorage:{verifyPhoto:verify},Blob,URL,AbortController,console,assert,structuredClone,document,ART:{},mannequinClient:{hydrate(){}},artPackClient:{hydrate(){}},setTimeout:()=>0,clearTimeout(){},image:new Blob([png],{type:'image/png'}),preparedFixture,verify,Buffer};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Keep real UI action registration and rendering helpers; skip only live boot.
const ui=read('ui.js').split("document.addEventListener('error'")[0];
const source=['model.js','domain.js','order-ui.js','capture-ui.js','feedback-ui.js','vision-app.js'].map(read).join('\n')+'\n'+ui;
const run=vm.runInNewContext(source+`
(async()=>{
 let durable={data:W.empty(),revision:0},writes=0,fail=false;
 store={load:async()=>structuredClone(durable),save:async(rev,data)=>{
  if(fail==='quota')throw Object.assign(Error('Browser storage is full or its quota was reached.'),{name:'QuotaExceededError'});
  if(fail||rev!==durable.revision)throw Error('Closet changed in another tab.');
  durable={revision:rev+1,data:structuredClone(data)};writes++;return structuredClone(durable);
 }};
 record=await store.load();storageStatus='ready';syncOwned(record.data);
 // Closing a sheet that is already closed cannot steal current focus.
 el('nav').hidden=false;el('main').hidden=false;document.activeElement=el('nav');const mainFocus=el('main').focusCount,navFocus=el('nav').focusCount;
 actions.close();assert.equal(el('main').focusCount,mainFocus);
 openSheet('Focus fixture','<p>Focus test</p>');assert(el('nav').inert);actions.close();
 assert(!el('nav').inert);assert.equal(el('nav').focusCount,navFocus+1);
 document.activeElement=el('main');
 console.log('PASS actual dialog handlers: no focus steal when already closed, inert background and focus returned to opening control.');

 // Render pages as HTML with real source; no native layout or DOM simulation.
 let markup='';
 render=()=>{markup=state.form?addPage():state.tab==='Style'?stylePage():state.tab==='Closet'?closetPage():state.tab==='Shop'?shopPage():looksPage()};
 // Synthetic photo bytes enter through the same intake validator callback.
 async function add(role,color,cut,name,details){
  actions.add();actions.formRole(role);await intakePhoto(image);assert.equal(state.form.photo,image);
  actions.formColor(color);if(cut)actions.formFit(cut);
  state.form.name=name;state.form.details=details;state.form.tags=['Everyday','Streetwear','Elevated casual'];await actions.savePiece('');
  assert.equal(state.form,null);return record.data.items.find(g=>g.name===name).id;
 }
 actions.add();assert(!markup.includes('openCaptureGuide'));
 actions.formRole('top');assert(markup.includes('openCaptureGuide'));
 state.form.details={sleeves:'long'};actions.openCaptureGuide();
 assert(el('sheet').innerHTML.includes('Long-sleeve top or knit')&&captureGuideSession.key==='long-top');
 assert(el('capture-controls').innerHTML.includes('Choose photo instead'));
 assert(!el('capture-controls').innerHTML.includes('Start camera'));
 await actions.captureStart();assert.equal(captureGuideSession.camera.status().phase,'idle');
 setCaptureGuide('sleeveless');assert(captureGuideSession.key==='sleeveless');
 setCaptureGuide('belt');assert(captureGuideSession.key==='sleeveless');
 assert.equal(state.form.details.sleeves,'long');assert.equal(state.form.photo,null);
 actions.close();assert(!captureGuideSession);actions.discardAdd();assert.equal(writes,0);
 console.log('PASS: category-first guided intake, metadata-guided but nonmutating, unavailable camera fallback, category-scoped guide choice and cancellation.');
 // Verify actual form decisions with injected assessment (raster behavior
 // independently exercised by capture-quality-test.cjs).
 actions.add();await intakePhoto(image);assert.equal(state.form.photo,null);
 actions.formRole('top');actions.formColor('Cream');
 const originalCheck=WardrobeCaptureQuality.inspectBlob;
 try{
  WardrobeCaptureQuality.inspectBlob=async()=>({state:'review',code:'surface',message:'Check background'});
  await intakePhoto(image);assert(!canSaveIntake(state.form));assert(markup.includes('confirmPhotoQuality'));await actions.savePiece('');assert.equal(writes,0);
  actions.confirmPhotoQuality();assert(canSaveIntake(state.form));
  const existingQuality=state.form.quality;
  WardrobeCaptureQuality.inspectBlob=async()=>({state:'reject',code:'dark',message:'Retake in even light'});
  await intakePhoto(new Blob([image],{type:'image/png'}));assert.equal(state.form.photo,image);assert.equal(state.form.quality,existingQuality);assert.equal(writes,0);
  WardrobeCaptureQuality.inspectBlob=async()=>({state:'adjust',code:'multiple',pairCandidate:true,message:'Several objects'});
  await intakePhoto(image);assert(!canSaveIntake(state.form));actions.confirmPhotoQuality();assert(!canSaveIntake(state.form));await actions.savePiece('');assert.equal(writes,0);
  actions.formRole('shoes');assert(!canSaveIntake(state.form));actions.confirmPhotoQuality();assert(canSaveIntake(state.form));
  // Pair review must never silently unlock a single garment.
  actions.formRole('top');assert(!canSaveIntake(state.form));
 }finally{WardrobeCaptureQuality.inspectBlob=originalCheck;actions.discardAdd();}
 console.log('PASS: real intake actions require category, assess new photo, block uncertain or clipped drafts, require explicit review, retain accepted original on failed replacement and never write blocked drafts.');
 // A granted synthetic stream invokes the real review/accept action. The
 // native canvas encoder itself is exercised in capture-guide-test.cjs.
 globalThis.isSecureContext=true;const cameraPhoto=new Blob(['fixture'],{type:'image/jpeg'}),tracks=[];
 globalThis.navigator={mediaDevices:{getUserMedia:async c=>{
  assert.equal(c.audio,false);assert.equal(c.video.facingMode.ideal,'environment');
  const track={stop(){this.stopped=true},addEventListener(){},removeEventListener(){}};
  tracks.push(track);return {getTracks:()=>[track],getVideoTracks:()=>[track]};
 }}};
 Object.assign(el('capture-video'),{videoWidth:640,videoHeight:480,readyState:2,play:async()=>{},pause(){}});
 document.createElement=()=>({getContext:()=>({drawImage(){}}),toBlob:cb=>cb(cameraPhoto)});
 actions.add();actions.formRole('top');await intakePhoto(image);actions.formColor('Cream');
 actions.openCaptureGuide();assert.equal(tracks.length,0);
 await actions.captureStart();assert.equal(captureGuideSession.camera.status().phase,'live');
 await actions.captureTake();assert.equal(captureGuideSession.camera.status().phase,'review');
 assert(tracks[0].stopped);assert.equal(state.form.photo,image);
 actions.close();assert.equal(state.form.photo,image);assert.equal(writes,0);
 actions.openCaptureGuide();await actions.captureStart();await actions.captureTake();
 await actions.captureStart();assert(tracks[1].stopped);assert.equal(state.form.photo,image);
 await actions.captureTake();assert(tracks[2].stopped);
 WardrobeStorage.verifyPhoto=async p=>{assert.equal(p,cameraPhoto);return p};
 await actions.captureUse();assert(!captureGuideSession);assert.equal(state.form.photo,cameraPhoto);
 assert.equal(state.form.color,'Cream');assert.equal(writes,0);
 WardrobeStorage.verifyPhoto=verify;delete globalThis.navigator;delete globalThis.isSecureContext;
 actions.discardAdd();
 console.log('PASS: guided capture review, cancel, retake and explicit intake acceptance; no automatic persistence.');
 // Actual intake handler uses the canonical verified Blob, not the picker
 // wrapper when MIME metadata is absent. Rejected replacements preserve
 // the exact old original and accepted view without storage writes.
 actions.add();WardrobeStorage.verifyPhoto=inputVerifier;
 try{
  actions.formRole('top');await intakePhoto(image);actions.formColor('Cream');state.form.details={subtype:'tee'};
  const oldPhoto=state.form.photo,oldView={...W.photoPrep.initial(),image:preparedFixture};state.form.photoView=oldView;
  await intakePhoto(new Blob([image],{type:'image/jpeg'}));
  assert.equal(state.form.photo,oldPhoto);assert.equal(state.form.photoView,oldView);assert(state.form.error.includes('does not match'));assert.equal(state.form.details.subtype,'tee');
  await intakePhoto(new Blob([image],{type:''}));
  assert.equal(state.form.photo.type,'image/png');assert.equal(state.form.photoView,null);assert.equal(state.form.details.subtype,'tee');assert.equal(state.form.color,'Cream');assert(Buffer.from(await state.form.photo.arrayBuffer()).equals(Buffer.from(await oldPhoto.arrayBuffer())));assert.equal(writes,0);
 }finally{WardrobeStorage.verifyPhoto=verify;actions.discardAdd();}
 console.log('PASS: actual intake handler preserves accepted original/framing on failed replacement; empty MIME normalized without changing source bytes or other metadata.');
 
 // Actual photo editor actions: inspect is a separate view, cannot be saved;
 // accepted prior derivative is never reconstructed if Apply is unchanged.
 actions.add();actions.formRole('top');await intakePhoto(image);actions.formColor('Cream');
 const savedView={...W.photoPrep.initial(),background:W.photoPrep.BACKGROUND,image:new Blob(['synthetic saved derivative bytes'],{type:'image/png'})};
 state.form.photoView=savedView;const frameNode=el('photo-frame');frameNode.dataset={};let draws=0;
 frameNode.getContext=()=>({drawImage(){draws++;}});frameNode.toBlob=()=>assert.fail('Do not re-encode accepted view');
 openSheet('Prepare photo','fixture');photoEditor={form:state.form,source:image,view:W.photoPrep.geometry(savedView),image:{width:128,height:128},preserved:savedView,savedImage:{},ready:true,reviewAvailable:false,inspecting:false};
 refreshPhotoFrame();assert.equal(draws,1);assert.equal(photoEditor.view.background,W.photoPrep.BACKGROUND);assert(el('photo-removal-toggle').hidden);assert.equal(state.form.photoView,savedView);
 await actions.applyPhotoFrame();assert(!photoEditor);assert.equal(state.form.photoView,savedView);assert.equal(writes,0);
 openSheet('Prepare photo','fixture');photoEditor={form:state.form,source:image,view:W.photoPrep.geometry(savedView),image:{},ready:true,reviewAvailable:true,inspecting:false};
 actions.inspectPhotoRemoval();assert(photoEditor.inspecting);assert(frameNode.hidden);assert(!el('photo-removal-review').hidden);await actions.applyPhotoFrame();assert(photoEditor);assert.equal(state.form.photoView,savedView);
 actions.inspectPhotoRemoval();assert(!photoEditor.inspecting);assert(!frameNode.hidden);assert(el('photo-removal-review').hidden);actions.close();assert.equal(state.form.photoView,savedView);assert.equal(state.form.photo,image);assert.equal(writes,0);actions.discardAdd();
 console.log('PASS: actual editor controls keep prior accepted derivative bytes, inspection cannot persist, return/cancel retain original and draft, no writes.');
 // Actual source action transitions; crop geometry and Canvas pixels are
 // independently tested with the native raster fixtures in photo-crop-test.
 actions.add();actions.formRole('top');await intakePhoto(image);actions.formColor('Cream');
 const previousView={...W.photoPrep.initial(),edges:[4,7,2,3],image:preparedFixture};state.form.photoView=previousView;
 const originalSuggest=W.photoPrep.suggestCrop,originalDraw=W.photoPrep.draw,proposed={...W.photoPrep.initial(),edges:[12,6,11,8]};let proposal={ok:true,view:proposed},throwDraw=false,cropCalls=0;
 const openCrop=()=>{openSheet('Prepare photo','fixture');photoEditor={form:state.form,source:image,view:W.photoPrep.geometry(previousView),image:{width:300,height:400},preserved:previousView,savedImage:{},ready:true,reviewAvailable:false,inspecting:false,cropUndo:null,cropMessage:''};refreshPhotoFrame();};
 try{
  W.photoPrep.suggestCrop=(source,turn,scratch)=>{cropCalls++;assert.equal(source,photoEditor.image);assert.equal(turn,photoEditor.view.turn);return proposal;};
  W.photoPrep.draw=(_canvas,_source,view)=>{if(throwDraw&&view.edges[0]===12)throw Error('fixture drawing failure');};
  openCrop();actions.suggestPhotoCrop();assert.deepEqual(photoEditor.view,proposed);assert(photoEditor.cropUndo);assert.equal(photoEditor.preserved,null);assert.equal(state.form.photoView,previousView);assert.equal(writes,0);
  assert(el('photo-crop-status').textContent.includes('Suggested crop'));assert.equal(el('photo-suggest-crop').textContent,'Undo suggested crop');
  actions.suggestPhotoCrop();assert.equal(photoEditor.view.edges.join(','),previousView.edges.join(','));assert.equal(photoEditor.preserved,previousView);assert(!photoEditor.cropUndo);assert.equal(cropCalls,1);
  proposal={ok:false,reason:'Synthetic ambiguity'};actions.suggestPhotoCrop();assert.equal(photoEditor.preserved,previousView);assert(el('photo-crop-status').textContent.includes('Current framing kept'));assert.equal(writes,0);
  proposal={ok:true,view:proposed};throwDraw=true;actions.suggestPhotoCrop();assert.equal(photoEditor.preserved,previousView);assert(photoEditor.ready);assert(!photoEditor.cropUndo);assert(el('photo-crop-status').textContent.includes('Previous framing kept'));throwDraw=false;
  actions.suggestPhotoCrop();actions.rotatePhoto('right');assert.equal(photoEditor.view.turn,1);assert(!photoEditor.cropUndo);actions.close();assert.equal(state.form.photoView,previousView);assert.equal(state.form.photo,image);
  openCrop();actions.suggestPhotoCrop();frameNode.toBlob=cb=>cb(preparedFixture);
  const qualityCheck=WardrobeCaptureQuality.fromImage;
  try{
   WardrobeCaptureQuality.fromImage=()=>({state:'adjust',code:'edge',message:'Edge problem'});
   await actions.applyPhotoFrame();assert(photoEditor);assert.equal(state.form.photoView,previousView);assert(el('photo-frame-error').textContent.includes('Previous framing')||el('photo-frame-error').textContent.includes('previous framing'));assert.equal(writes,0);
  }finally{WardrobeCaptureQuality.fromImage=qualityCheck;}
  await actions.applyPhotoFrame();assert(!photoEditor);assert.equal(state.form.photoView.edges.join(','),proposed.edges.join(','));assert.equal(state.form.photoView.image,preparedFixture);assert.equal(state.form.photo,image);assert.equal(writes,0);
  // Exercise the actual direct pointer handlers with a controlled DOM stub.
  // Native pointer capture and hit testing still require browser/device QA.
  openCrop();const cropBox=el('photo-crop-stage'),cropImage=el('photo-crop-image'),gestureHandlers={};
  const originalCropDraw=W.photoPrep.drawCropSource;
  try{
   cropBox.getBoundingClientRect=()=>({width:324,height:424});
   cropImage.getBoundingClientRect=()=>({width:300,height:400});
   cropImage.addEventListener=(kind,handler)=>gestureHandlers[kind]=handler;
   cropImage.setPointerCapture=()=>{};cropImage.releasePointerCapture=()=>{};
   W.photoPrep.drawCropSource=()=>({width:300,height:400});
   bindCropStage(photoEditor);actions.photoPreview('original');assert(frameNode.hidden);assert(!el('photo-original-preview').hidden);assert(el('apply-photo-frame').disabled);
   await actions.applyPhotoFrame();assert(photoEditor);assert.equal(state.form.photoView.edges.join(','),proposed.edges.join(','));
   actions.photoPreview('crop');assert(!cropBox.hidden);assert(frameNode.hidden);
   const event=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:{dataset:{cropHandle:'nw'}},preventDefault(){}});
   const accepted=state.form.photoView;
   gestureHandlers.pointerdown(event(12,28));gestureHandlers.pointermove(event(42,68));assert(el('apply-photo-frame').disabled);assert.equal(photoEditor.view.edges.join(','),previousView.edges.join(','));
   await actions.applyPhotoFrame();assert.equal(state.form.photoView,accepted);
   gestureHandlers.pointercancel(event(42,68));assert(!photoEditor.drag);assert.equal(photoEditor.preserved,previousView);assert.equal(photoEditor.view.edges.join(','),previousView.edges.join(','));
   gestureHandlers.pointerdown(event(12,28));gestureHandlers.pointerup(event(12,28));assert.equal(photoEditor.preserved,previousView);
   gestureHandlers.pointerdown(event(12,28));gestureHandlers.pointermove(event(42,68));gestureHandlers.pointerup(event(42,68));
   assert.equal(photoEditor.view.edges.join(','),'14,17,2,3');assert.equal(photoEditor.preserved,null);assert.equal(state.form.photoView,accepted);assert.equal(writes,0);
   actions.photoPreview('prepared');assert(!frameNode.hidden);actions.close();assert.equal(state.form.photoView,accepted);
   console.log('PASS actual direct crop handlers: original comparison and open drag block apply, cancel/no-op retain geometry and derivative, completed drag changes draft only, prepared view restored.');
  }finally{W.photoPrep.drawCropSource=originalCropDraw;delete cropBox.getBoundingClientRect;delete cropImage.getBoundingClientRect;delete cropImage.addEventListener;}
  // Actual orchestration/review handlers, with a deferred preparation result.
  // Pixel and model-policy behavior independently tested in auto-prep-test.
  openCrop();const runAuto=WardrobeAutoPrep.run,oldQueries=el('sheet').querySelectorAll;el('sheet').querySelectorAll=()=>[];
  const autoFixture=()=>({ok:true,method:W.photoPrep.BACKGROUND,frame:{width:512,height:640},review:{width:512,height:640},refinedPixels:0});
  const priorAuto=state.form.photoView;el('photo-removal-review').getContext=()=>({drawImage(){}});
  try{
   let result=autoFixture();WardrobeAutoPrep.run=async({active,view,probe})=>{assert(active());assert.equal(view.edges.join(','),previousView.edges.join(','));assert(!(await probe()).available);return result;};
   await actions.autoPhotoPrepare();assert(photoEditor.inspecting);assert(el('apply-photo-frame').disabled);assert(el('photo-auto-status').textContent.includes('ready'));assert.equal(state.form.photoView,priorAuto);assert.equal(result.frame.width,1);assert.equal(writes,0);
   await actions.applyPhotoFrame();assert(photoEditor);actions.inspectPhotoRemoval();assert(!el('apply-photo-frame').disabled);actions.togglePhotoBackground();assert.equal(photoEditor.preserved,previousView);assert.equal(photoEditor.view.edges.join(','),previousView.edges.join(','));assert.equal(state.form.photoView,priorAuto);
   let resume;const delayed=autoFixture();WardrobeAutoPrep.run=()=>new Promise(r=>resume=r);
   const pending=actions.autoPhotoPrepare();assert(busy);actions.close();assert(!busy);resume(delayed);await pending;assert(!photoEditor);assert.equal(state.form.photoView,priorAuto);assert.equal(delayed.frame.width,1);assert.equal(writes,0);
   openCrop();WardrobeAutoPrep.run=async()=>({ok:false,reason:'Fixture uncertain'});await actions.autoPhotoPrepare();assert.equal(photoEditor.preserved,previousView);assert(el('photo-auto-status').textContent.includes('Current framing kept'));actions.close();
   console.log('PASS actual automatic preparation handlers: one explicit action, review blocks Apply, keep-background restores prior draft, late cancelled result released, refusal preserves derivative and zero wardrobe writes.');
  }finally{WardrobeAutoPrep.run=runAuto;el('sheet').querySelectorAll=oldQueries;}
  openCrop();photoEditor.view={...photoEditor.view,background:W.photoPrep.BACKGROUND};updateCropStatus();assert(el('photo-suggest-crop').disabled);const count=cropCalls;actions.suggestPhotoCrop();assert.equal(cropCalls,count);actions.close();
 }finally{W.photoPrep.suggestCrop=originalSuggest;W.photoPrep.draw=originalDraw;}
 actions.discardAdd();
 console.log('PASS: actual crop actions preview/undo, refusal, failed preview rollback, manual rotation, cancellation, explicit apply and cutout-first guard; original and prior draft untouched until apply, zero writes.');



 // Manual reference browse remains available even for a conflicting shape;
 // the actual intake markup explains why it cannot become on-body art.
 actions.add();actions.formRole('top');await intakePhoto(image);actions.formColor('White');actions.formFit('Oversized');
 assert(setFormDetail(state.form,'subtype','tee'));actions.formReference('T02');
 assert.equal(formReference(state.form).id,'T02');assert.equal(formArtOptions(state.form).length,0);
 assert(markup.includes('Recorded garment details conflict with the selected reference')&&markup.includes('Oversized')&&markup.includes('Regular'));
 assert.equal(state.form.photo,image);assert.equal(writes,0);
 actions.clearReference();assert(!markup.includes('Recorded garment details conflict'));actions.discardAdd();
 console.log('PASS: manual reference browsing remains usable; intake reports explicit silhouette conflict, preserves photo and makes no storage write.');

 const top=await add('top','White','Regular','White shirt',{subtype:'dress-shirt',collar:'point',length:'regular',material:'cotton'});
 const bottom=await add('bottom','Navy','Wide','Navy trouser',{subtype:'trousers',front:'pleated',waist:'high',waistband:'belt-loops',hem:'cuffed'});
 const shoe=await add('shoes','Brown','Regular','Brown penny',{subtype:'loafer',material:'leather'});
 const belt=await add('accessory','Brown','','Brown belt',{subtype:'belt',material:'leather'});
 const other=await add('shoes','White','Regular','White sneaker',{subtype:'sneaker',shoeHeight:'low'});
 assert.equal(record.data.items.length,5);assert.equal(writes,5);
 actions.nav('Style');actions.setIntent('Elevated casual');actions.anchorChoose(shoe);
 const w=work();
 assert.equal(w.outfit.shoes,shoe);assert(w.locked.includes('shoes'));
 assert.equal(w.match.status,'suggested');assert.equal(w.outfit.top,top);assert.equal(w.outfit.bottom,bottom);
 assert.match(markup,/Rule-checked|Suggested/);
 assert.equal(imageKey(w.outfit,'own',w),null);
 // Unsupported art keeps original-photo Layout, not made-up mannequin.
 assert.equal(w.view,'Layout');
 const suggested=draftCheckpoint(w);
 assert.equal(changePiece(w,'belt',belt),true);assert.equal(setTuck(w,'full'),true);
 assert.equal(w.match,null);assert.equal(w.manual,true);
 assert.equal(restoreDraft(w,suggested),true);assert.equal(w.match.status,'suggested');
 // A recommendation checkpoint from the old occasion must not be restored.
 actions.setIntent('Everyday');assert.equal(restoreDraft(w,suggested),false);
 actions.setIntent('Elevated casual');actions.choose('belt|'+belt);actions.setTuck('full');
 assert.equal(w.outfit.shoes,shoe);assert.equal(w.outfit.belt,belt);assert.equal(w.tuck,'full');
 assert.equal(w.manual,true);assert.equal(draftIssues(w).hard.length,0);
 // Modal interaction excludes background Undo; close restores it.
 openSheet('QA test','<p>Test</p>');assert(el('toast').inert);closeSheet();assert(!el('toast').inert);
 await actions.save();await actions.wear();
 assert.equal(record.data.looks.length,1);assert.equal(record.data.worn.length,1);
 const saved=record.data.looks[0],worn=record.data.worn[0],oldKey=currentLookKey(w);
 assert.equal(saved.construction.tuck,'full');assert.equal(saved.construction.slots.belt,belt);assert.equal(saved.method,'manual');
 // Same attachment persistence path used by the real change callback.
 state.looks='Worn';state.viewLook=worn.id;
 let pendingPhoto;const realRequestPhoto=requestPhoto;
 requestPhoto=(...args)=>pendingPhoto=realRequestPhoto(...args);
 listeners.change({target:{id:'worn-input',files:[image],value:'fixture'}});
 assert(pendingPhoto);await pendingPhoto;requestPhoto=realRequestPhoto;
 assert(record.data.worn[0].photo);assert(getWornPhoto(w));actions.view('Worn');assert.equal(w.view,'Worn');
 const historical=record.data.looks[0].items.find(g=>g.id===top);
 // Edit real live garment; original saved/worn state must remain unchanged.
 actions.editPiece(top);state.form.name='Renamed tee';await actions.savePiece('');
 assert.notEqual(currentLookKey(w),oldKey);assert.equal(getWornPhoto(w),null);assert.equal(w.view,'Layout');
 assert.equal(record.data.looks[0].items.find(g=>g.id===top).name,historical.name);
 // Same-intent undo after metadata edit may restore pieces but not stale rules.
 actions.setIntent('Elevated casual');assert.equal(w.match.status,'suggested');
 const oldSuggestion=draftCheckpoint(w);
 actions.editPiece(top);state.form.name='Revised again';await actions.savePiece('');
 assert.equal(restoreDraft(w,oldSuggestion),true);assert.equal(w.match,null);assert(w.manual);
 // Historical exact render identity survives backup, but genuine changed item
 // resolution is disclosed and reusing the current item is manual.
 state.looks='Saved';assert(resolveSavedLook(w,w.saved[0]).changed.includes('Revised again'));
 actions.confirmReuse(saved.id);assert(w.manual);assert.equal(w.tuck,'full');
 assert.equal(w.locked.length,0);
 const beforeShop=writes;actions.nav('Shop');actions.setShopIntent('Elevated casual');actions.setShopCat('Footwear');
 actions.foundShop();assert(el('sheet').innerHTML.includes('Shoe height (needed for refined sneakers)'));
 for(const [id,value] of Object.entries({'found-type':'sneaker','found-color':'navy','found-cut':'regular','found-height':'','found-material':''}))el(id).value=value;
 actions.checkFound();assert(el('sheet').innerHTML.includes('Record sneaker height'));assert(!el('sheet').innerHTML.includes('Found piece · described'));assert.equal(writes,beforeShop);
 actions.close();actions.setShopCat('Accessories');
 console.log('PASS: actual found-piece action refuses refined sneaker with missing height, preserves records.');
 const result=shopResult();assert(result.targets.length>0&&result.targets.length<=3);
 assert.match(markup,/Hypothetical · not owned/);
 for(const t of result.targets){assert(!record.data.items.some(g=>g.id===t.id));assert.equal(t.target.provenance,'hypothetical');assert(t.complements.every(W.usable));assert.equal(t.example.filter(g=>g.provenance==='hypothetical').length,1);}
 assert.equal(writes,beforeShop);
 // Order planner uses actual current Shop targets and the same UI actions.
 actions.orderOpen();assert(markup.includes('Plan an order'));assert(markup.includes('Add retailer'));
 const fill=values=>Object.entries(values).forEach(([id,value])=>{el(id).value=value;});
 actions.orderRetailerEditor('');
 fill({'retailer-name':'Synthetic retailer','retailer-min':'0','retailer-min-basis':'before','retailer-discount':'0','retailer-discount-min':'0','retailer-shipping':'threshold','retailer-fee':'8','retailer-threshold':'75','retailer-shipping-basis':'after','retailer-tax':'exempt','retailer-tax-rate':'','retailer-tax-shipping':'','retailer-note':'Synthetic terms'});
 actions.saveOrderRetailer('');assert.equal(orderDraft.retailers.length,1);
 const rid=orderDraft.retailers[0].id;
 actions.orderSettings();fill({'order-mode':'single','order-single':rid,'order-budget':'100'});actions.saveOrderSettings();
 assert.equal(orderDraft.mode,'single');assert.equal(orderDraft.budget,10000);
 const target=orderTargets().find(t=>t.target.role==='accessory');assert(target);
 function enterOffer(name,price,stock='available',fit='confirmed',id='',chosenTarget=target,url=''){
  if(id)actions.orderOfferEditor(id);else actions.orderOfferTarget(chosenTarget.id);
  fill({'offer-target':chosenTarget.id,'offer-retailer':rid,'offer-name':name,'offer-url':url,'offer-variant':'Black','offer-price':price,'offer-desired-size':'34x34','offer-size':'34×34','offer-stock':stock,'offer-fit':fit,'offer-fit-note':''});
  el('offer-checked').checked=true;actions.saveOrderOffer(id);
 }
 enterOffer('Synthetic offer A','45');enterOffer('Synthetic offer B','50');
 assert.equal(orderDraft.offers.length,2);assert.equal(orderResult().plan.total,5300);
 assert(markup.includes('Suggested order plan')&&markup.includes('$53.00'));
 const first=orderDraft.offers[0].id,second=orderDraft.offers[1].id;
 actions.orderLock(first);assert(orderDraft.locks.includes(first));
 actions.orderReplace(first);assert(!orderDraft.excludedIds.includes(first));
 actions.orderLock(first);actions.orderReplace(first);assert.equal(orderResult().plan.offers[0].id,second);
 assert.equal(orderDraft.sameStore[target.target.role],rid);
 enterOffer('Synthetic offer B','50','unavailable','confirmed',second);
 assert.equal(orderResult().plan,null);assert(markup.includes('Recorded variant unavailable'));
 actions.orderInclude(first);assert.equal(orderResult().plan.offers[0].id,first);
 actions.orderRemove(first);assert.equal(orderResult().plan,null);
 actions.orderAllowOther(target.target.role);assert(!orderDraft.sameStore[target.target.role]);
 enterOffer('Initially unavailable offer','25','unavailable','confirmed');
 assert.equal(orderDraft.sameStore[target.target.role],rid);
 assert.equal(orderResult().plan,null);assert(markup.includes('stays at Synthetic retailer'));
 assert(markup.includes('Replace at same store'));
 for(const o of [...orderDraft.offers])actions.orderRemove(o.id);
 actions.orderAllowOther(target.target.role);
 function reviseTerms(minimum){
  actions.orderRetailerEditor(rid);
  fill({'retailer-name':'Synthetic retailer','retailer-min':minimum,'retailer-min-basis':'unknown','retailer-discount':'0','retailer-discount-min':'0','retailer-shipping':'threshold','retailer-fee':'8','retailer-threshold':'75','retailer-shipping-basis':'unknown','retailer-tax':'exempt','retailer-tax-rate':'','retailer-tax-shipping':'','retailer-note':'Synthetic terms'});
  actions.saveOrderRetailer(rid);
 }
 reviseTerms('50');enterOffer('Possible duplicate','25');
 assert.equal(orderResult().plan,null);assert.equal(orderResult().conditional,null);
 assert(markup.includes('No suitable basket')&&!markup.includes('Conditional plan'));
 reviseTerms('0');assert.equal(orderResult().plan.total,3300);
 assert(markup.includes('Recorded budget remaining'));
 const otherTarget=orderTargets().find(t=>t.target.role==='top');assert(otherTarget);
 enterOffer(' Possible duplicate ','25','available','confirmed','',otherTarget,'https://example.invalid/product/123');
 assert.equal(orderDraft.offers.length,2);assert.equal(orderResult().plan.offers.length,1);
 assert(markup.includes('Possible duplicate listing of a selected offer'));
 assert.equal(writes,beforeShop);
 console.log('PASS: actual order actions reject provably unmet minimum with unknown basis, calculate invariant shipping, and disclose possible duplicate URL/manual entry without inventory writes.');
 actions.orderClear();actions.orderClearConfirm();assert.equal(orderDraft.offers.length,0);assert.equal(orderDraft.retailers.length,0);
 actions.orderBack();assert(markup.includes('Check a found piece'));
 assert.equal(writes,beforeShop);assert.equal(record.data.items.length,5);
 console.log('PASS: actual contextual order UI actions, cost, store setting, locks, same-retailer replacement, unavailable variant, remove and discard; no closet or history writes.');
 // The sample workspace cannot write any real owned records.
 actions.switch('sample');await actions.save();await actions.wear();assert.equal(writes,beforeShop);actions.switch('own');
 // Quota/conflict simulation: failed form changes do not mutate durable state.
 actions.add();actions.formRole('top');await intakePhoto(image);actions.formColor('Black');fail='quota';
 const before=record.revision;await actions.savePiece('');
 assert.equal(record.revision,before);assert(state.form&&state.form.photo===image);assert.match(state.form.error,/Not saved.*storage is full/);
 fail=false;actions.discardAdd();
 // Backup contains originals, snapshots, construction and exact bytes.
 const backup=await WardrobeBackup.encode(record.data),decoded=await WardrobeBackup.decode(backup,{verify});
 assert.equal(decoded.items.length,5);assert.equal(decoded.looks[0].construction.tuck,'full');
 assert.equal(decoded.worn[0].photo.size,image.size);
 const bad=JSON.parse(await backup.text());
 // Legacy no-construction snapshot cannot reuse one ID across distinct roles.
 delete bad.state.looks[0].construction;bad.state.looks[0].items=bad.state.looks[0].items.filter(g=>['top','bottom','shoe'].includes(g.role));
 bad.state.looks[0].items[1].id=bad.state.looks[0].items[0].id;
 const toBackup=x=>new Blob([JSON.stringify(x)],{type:'application/json'});
 await assert.rejects(WardrobeBackup.decode(toBackup(bad),{verify:async()=>assert.fail('Must reject before photo decode')}),/duplicate garment ID/);
  for(const schema of [1,2,3]){
  const broken=W.empty();broken.schema=schema;
  const trio=decoded.looks[0].items.filter(g=>['top','bottom','shoe'].includes(g.role)).map(g=>({...g,id:'duplicate'}));
  broken.looks=[W.snapshot(trio,'everyday','Invalid identity')];
  assert.throws(()=>W.migrate(broken),/duplicate garment ID/);
 }
 const revision=JSON.parse(await backup.text());revision.state.items[0].contentVersion=[];
 await assert.rejects(WardrobeBackup.decode(toBackup(revision),{verify:async()=>assert.fail('Must reject before photo decode')}),/Invalid garment revision/);
 // Exercise actual validation, cancel and confirmation actions, not only
 // direct assignment to the candidate. A paused verifier represents a
 // single active image decode; no write can happen while it is ongoing.
 const restoreWrites=writes,restoreRevision=record.revision;
 let release,entered;const ready=new Promise(r=>entered=r);
 WardrobeStorage.verifyPhoto=async p=>{entered();await new Promise(r=>release=r);return verify(p)};
 const validating=prepareRestore(backup);await ready;assert(busy&&restoreValidation);
 assert.equal(el('backup-validation-cancel').hidden,false);
 actions.cancelRestoreValidation();assert(restoreValidation.signal.aborted);release();await validating;
 assert(!busy&&!restoreValidation&&!pendingRestore);assert.equal(writes,restoreWrites);
 assert.equal(record.revision,restoreRevision);assert.match(el('backup-status').textContent,/cancelled. No changes made/);
 WardrobeStorage.verifyPhoto=async()=>{throw Error('broken photo')};
 await prepareRestore(backup);assert(!pendingRestore);assert.equal(writes,restoreWrites);
 assert.match(el('backup-status').textContent,/Backup rejected. No changes made/);
 WardrobeStorage.verifyPhoto=verify;
 await prepareRestore(backup);assert(pendingRestore);assert.equal(writes,restoreWrites);
 actions.close();assert(!pendingRestore);await actions.confirmRestore();assert.equal(writes,restoreWrites);
 await prepareRestore(backup);fail='quota';await actions.confirmRestore();
 assert(pendingRestore&&!busy);assert.equal(record.revision,restoreRevision);assert.equal(writes,restoreWrites);
 assert.match(el('backup-status').textContent,/Restore failed. No changes made/);fail=false;
 // A different tab commits during the explicitly confirmed replacement.
 durable.revision++;durable.data.items[0].name='Concurrent edit';
 await actions.confirmRestore();assert.equal(writes,restoreWrites);assert.equal(durable.data.items[0].name,'Concurrent edit');
 assert.match(el('backup-status').textContent,/Closet changed in another tab/);
 actions.close();record=await store.load();syncOwned(record.data);
 await prepareRestore(backup);await actions.confirmRestore();
 assert.equal(writes,restoreWrites+1);assert(!pendingRestore);
 console.log('PASS: actual restore handlers validate, cancel during image decode, reject invalid image, preview without writes, preserve candidate on quota/conflict, and commit only explicit latest-revision replacement.');
 // Worn/saved restore is transaction-bound, does not import sample state.
 assert.equal(record.data.items.length,5);assert.equal(w.outfit.top,null);
 assert.equal(record.data.worn[0].items.find(g=>g.id===top).name,historical.name);
 assert.equal(record.data.items.find(g=>g.id===top).name,'Revised again');
 assert.equal(record.data.worn[0].photo.size,image.size);
 // Unavailable owner closet correctly abstains, preserves history.
 await actions.confirmArchive(shoe);await actions.confirmArchive(other);
 actions.nav('Style');actions.another();assert.equal(w.match.status,'none');assert(w.requestMissing);
 assert.equal(record.data.looks.length,1);assert.equal(record.data.worn.length,1);
 // Color picker on the actual add form and its expanded sheet: both have
 // canonical swatches and accessible selection, not text-only buttons.
 actions.add();
 assert(markup.includes('palette-quick')&&markup.includes('background-color:#e9dfcc'));
 actions.moreColors();
 const palette=el('sheet').innerHTML;
 assert(palette.includes('palette-full')&&palette.includes('background-color:#813d48'));
 for(const c of Object.keys(colors).filter(c=>c!=='Ivory')){
  assert(palette.includes('data-val="'+c+'"')&&palette.includes('background-color:'+colors[c]),'missing swatch: '+c);
 }
 actions.formColor('Burgundy');
 assert(markup.includes('palette-current')&&markup.includes('background-color:#813d48')&&state.form.color==='Burgundy');
 actions.moreColors();assert(el('sheet').innerHTML.includes('data-val="Burgundy" aria-pressed="true"'));actions.close();
 assert(intakeSaveFooter(state.form).includes('Choose a category.'));
 const compactBefore=writes;
 actions.formRole('top');assert(intakeSaveFooter(state.form).includes('Add a garment photo.'));
 await intakePhoto(image);
 assert(markup.includes('id="intake-category"')&&markup.includes('id="intake-photo-options" class="intake-photo-options" hidden'));
 assert(markup.includes('Prepare automatically')&&markup.includes('Change color')&&!markup.includes('palette-quick'));
 assert(!markup.includes('data-act="savePiece"')&&intakeSaveFooter(state.form).includes('Save &amp; add another'));
 assert(markup.includes('<details id="optional-details" >'));
 const compactDraft=state.form,priorRecord=compactDraft.photo;
 actions.toggleIntakePhoto();assert(compactDraft.photoOptionsOpen&&markup.includes('aria-expanded="true"'));
 actions.toggleIntakePhoto();assert(!compactDraft.photoOptionsOpen&&compactDraft.photo===priorRecord&&writes===compactBefore);
 actions.moreColors();assert(el('intake-footer').inert);actions.close();assert(!el('intake-footer').inert);
 console.log('PASS compact intake review: category control after photo, visible confirmed color, optional details, reserved guarded save renderer, photo fallback disclosure and inert footer; draft/data unchanged.');
 // Supply bounded synthetic pixel buffers directly (no browser decoding).
 actions.formRole('top');await intakePhoto(image);
 assert(markup.includes('openColorSampler'));
 const photoSession=rgb=>{const data=new Uint8ClampedArray(12*12*4);for(let i=0;i<data.length;i+=4)data.set([...rgb,255],i);
  return {form:state.form,source:state.form.photo,prepared:state.form.photoView,point:[.5,.5],pixels:{data,width:12,height:12},tones:[]};
 };
 colorSampler=photoSession([62,82,109]);actions.sampleColorPoint();
 assert(el('sample-color-result').innerHTML.includes('#3E526D'));
 assert(el('sample-color-result').innerHTML.includes('data-val="Navy"'));
 assert(state.form.color==='Burgundy'&&state.form.photo===image);
 actions.close();assert(colorSampler===null&&state.form.color==='Burgundy');
 colorSampler=photoSession([0,255,0]);actions.sampleColorPoint();
 assert(el('sample-color-result').innerHTML.includes('No close swatch'));
 assert(!el('sample-color-result').innerHTML.includes('data-act="formColor"'));
 actions.close();
 colorSampler=photoSession([62,82,109]);actions.sampleColorPoint();actions.formColor('Navy');
 assert(state.form.color==='Navy'&&state.form.photo===image&&colorSampler===null);
 actions.cancelAdd();actions.discardAdd();
 // Synthetic reviewed-color evidence is bound to the current draft view
 // and recorded context. Render best match separately from selected color.
 actions.add();actions.formRole('bottom');await intakePhoto(image);actions.formColor('Charcoal');
 state.form.details={subtype:'jeans'};
 const reviewDraft=state.form,reviewed={image:preparedFixture,background:W.photoPrep.LEARNED};
 reviewDraft.photoView=reviewed;
 const rgb=[73,98,116],suggestion=W.colorSample.suggest({ok:true,rgb},W.palette,sampleContext(reviewDraft));
 reviewDraft.colorEvidence={view:reviewed,context:contextKey(reviewDraft),profile:{dominant:{ok:true,rgb},suggestion}};
 const choices=intakeColorControl(reviewDraft,'');
 assert(choices.includes('Suggested from your cutout')&&choices.includes('Closest match')&&choices.includes('Medium blue tone'));
 assert(choices.includes('data-val="Denim" aria-pressed="false"')&&reviewDraft.color==='Charcoal');
 assert(!choices.includes('palette-quick')&&choices.includes('Choose another color'));
 reviewDraft.details={subtype:'trousers'};assert(!intakeColorControl(reviewDraft,'').includes('Suggested from your cutout'));
 reviewDraft.details={subtype:'jeans'};reviewDraft.photoView=null;
 assert(!intakeColorControl(reviewDraft,'').includes('Suggested from your cutout'));
 reviewDraft.photoView=reviewed;actions.formColor('Denim');
 assert.equal(reviewDraft.color,'Denim');assert.equal(reviewDraft.colorEvidence,null);
 assert(reviewDraft.photo===image&&reviewDraft.photoView===reviewed);
 actions.cancelAdd();actions.discardAdd();
 console.log('PASS: automatic reviewed-cutout choices highlight without preselecting, manual fallback stays accessible, stale context/photo hidden, explicit confirmation clears suggestion without changing image.');
 // Actual accepted-raster review helper: a synthetic two-leg cutout,
 // context-bound to its view; no automatic metadata or durable writes.
 actions.add();actions.formRole('bottom');await intakePhoto(image);actions.formColor('Olive');
 const shapeDraft=state.form,shapeView={...W.photoPrep.initial(),image:preparedFixture,background:W.photoPrep.LEARNED};
 shapeDraft.photoView=shapeView;
 const px=new Uint8ClampedArray(512*640*4);
 for(let y=155;y<467;y++)for(let x=112;x<400;x++)if(y<279||x<234||x>=278){const i=(y*512+x)*4;px[i]=80;px[i+1]=100;px[i+2]=65;px[i+3]=255;}
 const shapeCanvas={width:512,height:640,getContext:()=>({getImageData:()=>({data:px,width:512,height:640})})};
 updateReviewedEvidence(shapeCanvas,shapeView,shapeDraft);
 assert.equal(currentShapeHint(shapeDraft).value,'shorts');
 assert(shapeSuggestion(shapeDraft,'').includes('Use Shorts'));
 assert(!shapeDraft.details?.subtype);
 const shapeWrites=writes;
 assert(!Object.hasOwn(formRecord(shapeDraft),'shapeEvidence'));
 actions.confirmShapeHint('subtype|jeans');assert(!shapeDraft.details?.subtype);
 shapeDraft.details={subtype:'trousers'};assert.equal(currentShapeHint(shapeDraft),null);
 shapeDraft.details={};shapeDraft.photoView=null;assert.equal(currentShapeHint(shapeDraft),null);
 shapeDraft.photoView=shapeView;
 actions.skipShapeHint();assert.equal(currentShapeHint(shapeDraft),null);
 updateReviewedEvidence(shapeCanvas,shapeView,shapeDraft);
 actions.confirmShapeHint('subtype|shorts');assert.equal(shapeDraft.details.subtype,'shorts');
 assert.equal(writes,shapeWrites);assert.equal(shapeDraft.photoView,shapeView);assert.equal(shapeDraft.photo,image);
 assert.equal(formRecord(shapeDraft).details.subtype,'shorts');assert(!Object.hasOwn(formRecord(shapeDraft),'shapeEvidence'));
 assert.equal(currentShapeHint(shapeDraft),null);
 shapeDraft.details={};updateReviewedEvidence(shapeCanvas,shapeView,shapeDraft);
 actions.formRole('top');assert.equal(shapeDraft.shapeEvidence,null);
 actions.cancelAdd();actions.discardAdd();
 console.log('PASS: accepted-raster shape review, explicit confirmation only, skip, stale view/role, existing metadata and no writes or source changes.');
 console.log('PASS: local sample suggestion markup, distant-color abstention, explicit confirmation and untouched original/draft on cancel.');
 console.log('PASS: quick and full color picker display swatches, labels and accessible selection without changing canonical color keys.');
 // Reproduce catalog QA's hidden-sheet situation using actual action paths:
 // reference is restored to the edit form, changing fit unlinks it even when
 // the closed historical detail sheet still retains its reference markup.
 await actions.restorePiece(other);
 actions.editPiece(other);state.form.details.model='Nike Air Force 1 Low';
 const beforeSuggest=writes,originalPhoto=state.form.photo,originalView=state.form.photoView;
 actions.suggestReferences();assert(el('sheet').innerHTML.includes('Recorded model: Nike Air Force 1 Low'));
 assert(el('sheet').innerHTML.includes('data-val="F05"'));
 assert.equal(formReference(state.form),null);assert.equal(writes,beforeSuggest);
 actions.close();assert.equal(state.form.photo,originalPhoto);assert.equal(state.form.photoView,originalView);
 actions.suggestReferences();actions.formReference('F05');assert(markup.includes('reference-summary'));
 assert.equal(formAsset(state.form),null);assert.equal(formArtLink(state.form),null);assert.equal(state.form.photo,originalPhoto);
 assert.equal(writes,beforeSuggest);
 await actions.savePiece('');
 actions.item(other);assert(el('sheet').innerHTML.includes('reference-summary'));
 actions.editPiece(other);assert(markup.includes('reference-summary'));
 actions.formFit('Wide');
 assert(el('overlay').hidden&&el('sheet').innerHTML.includes('reference-summary'));
 assert(!markup.includes('reference-summary'));assert.equal(formReference(state.form),null);
 assert.equal(state.form.fit,'Wide');await actions.savePiece('');
 const editedShoe=record.data.items.find(g=>g.id===other);
 assert.equal(editedShoe.cut,'wide');assert.equal(editedShoe.reference,undefined);
 assert.equal(editedShoe.details.model,'Nike Air Force 1 Low');
 await verify(editedShoe.photo);
 console.log('PASS: active edit form removes the selected reference despite retained hidden sheet markup; saved cut, owned identity and exact original photo verified.');
 // Actual UI actions with a controlled store adapter. The real recovery
 // adapter and atomic quarantine are independently fault-tested.
 const activeStore=store,activeRecord=record,activeMode=state.mode;
 const oldOpen=LocalStore.open;let recoveryCalls=0,cancelCalls=0,prepareCalls=0,openCloses=0,failRecovery=false;
 const ticket={revision:55,items:5,looks:1,worn:1,ratings:0,favorites:0};
 const candidateStore={
  load:async()=>{throw Object.assign(Error('Stored photo integrity check failed. No data was reset.'),{code:'photo-record-corrupt'});},
  close:()=>openCloses++,
  prepareRecovery:async(file,opts)=>{prepareCalls++;assert.equal(file,backup);assert.equal(typeof opts.verify,'function');return ticket;},
  cancelRecovery:t=>{assert.equal(t,ticket);cancelCalls++;},
  recover:async t=>{assert.equal(t,ticket);recoveryCalls++;if(failRecovery)throw Error('Quota exceeded');return {version:7,revision:56,data:structuredClone(activeRecord.data),recovered:true};}
 };
 try{
  LocalStore.open=async()=>candidateStore;
  await boot();assert.equal(storageStatus,'recovery');assert.equal(openCloses,0);
  await prepareRestore(backup);assert.equal(prepareCalls,1);assert.equal(recoveryCalls,0);
  assert(el('sheet').innerHTML.includes('damaged record will be kept separately'));
  closeSheet();assert.equal(cancelCalls,1);await actions.confirmRestore();assert.equal(recoveryCalls,0);
  await prepareRestore(backup);failRecovery=true;await actions.confirmRestore();
  assert.equal(storageStatus,'recovery');assert(pendingRestore);assert.match(el('backup-status').textContent,/Damaged record not replaced/);
  failRecovery=false;await actions.confirmRestore();assert.equal(storageStatus,'ready');assert.equal(record.revision,56);assert(!pendingRestore);assert.equal(recoveryCalls,2);
  // Confirmed save readback failure: export from retained session, not the
  // failing durable load. Capture the actual Blob passed to the download.
  const originalURL=URL.createObjectURL,oldCreate=document.createElement,oldAppend=document.body.append;
  let download,downloadName,attempts=0;
  store={load:async()=>{attempts++;throw Error('disk unreadable');}};
  storageWarning=unverifiedPhotoMessage;
  URL.createObjectURL=blob=>{download=blob;return 'blob:fixture-session';};
  document.createElement=()=>({click(){downloadName=this.download;},remove(){}});
  document.body.append=()=>{};
  try{await exportPrivateBackup(true);assert.equal(attempts,0);assert(downloadName.startsWith('wardrobe-session-'));assert.match(el('backup-status').textContent,/Retained session backup/);
   const exported=await WardrobeCompactBackup.decode(download,{verify});assert.equal(exported.items.length,record.data.items.length);assert.deepEqual(await Promise.all(exported.items.map(g=>g.photo.arrayBuffer())),await Promise.all(record.data.items.map(g=>g.photo.arrayBuffer())));
   await prepareRestore(backup);assert(!pendingRestore);
  }finally{URL.createObjectURL=originalURL;document.createElement=oldCreate;document.body.append=oldAppend;}
 }finally{LocalStore.open=oldOpen;store=activeStore;record=activeRecord;storageWarning='';storageStatus='ready';state.mode=activeMode;syncOwned(record.data);}
 console.log('PASS: actual cold-recovery UI permits only explicit validated confirmation, cancels safely, keeps damaged status on refusal, and exports retained session bytes without reading failed storage.');
 {
 const maintenanceStore=store,maintenanceRecord=record;
 const cleanupPlan=Object.freeze({revision:record.revision,count:2,bytes:2500,more:false,recoveryCount:1});
 let reviewed=0,removed=0,cancelled=0;
 try{
  store={prepareCleanup:async rev=>{assert.equal(rev,cleanupPlan.revision);reviewed++;return cleanupPlan;},cancelCleanup:()=>cancelled++,cleanup:async t=>{assert.equal(t,cleanupPlan);removed++;return {count:2,bytes:2500,more:false,photoVerificationFailed:removed===2};}};
  record={...record,version:7};
  await actions.reviewPhotoCleanup();assert.equal(reviewed,1);assert.equal(removed,0);assert(el('cleanup-status').innerHTML.includes('Remove unused photo copies'));
  closeSheet();assert(cancelled>0);await actions.confirmPhotoCleanup();assert.equal(removed,0);
  await actions.reviewPhotoCleanup();await actions.confirmPhotoCleanup();assert.equal(removed,1);assert.match(el('cleanup-status').textContent,/Retained photo bytes verified/);assert.equal(record.revision,cleanupPlan.revision);
  closeSheet();await actions.reviewPhotoCleanup();await actions.confirmPhotoCleanup();assert.equal(removed,2);assert.equal(storageWarning,unverifiedPhotoMessage);
  assert.match(el('cleanup-status').textContent,/Writes are paused/);closeSheet();
  await actions.reviewPhotoCleanup();assert.equal(reviewed,3);
 }finally{store=maintenanceStore;record=maintenanceRecord;storageWarning='';}
 }
 console.log('PASS: actual maintenance UI reviews without deletion, requires fresh explicit confirmation, retains revision, and blocks maintenance after failed readback.');
 console.log('PASS: integrated action workflow: photo intake, styling/lock/tuck/belt, unsupported art, revision-aware undo, save/wear/photo history, shop/sample isolation, failed save, backup/restore and archive/no-match.');
})()
`,{...context,listeners});
run.catch(e=>{console.error(e);process.exitCode=1;});
