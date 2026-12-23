/* Drives the actual bundled UI in an isolated disposable database, using
 * synthetic PNG files and DOM FileList events. NOT a native phone-picker test. */
(async()=>{
 const logEl=document.querySelector('pre'),frame=document.querySelector('iframe');
 const log=s=>logEl.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n)};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+9000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run=crypto.randomUUID?.()||String(Date.now()),name='wardrobe-v1-intake-qa-'+run;
 const doc=()=>frame.contentDocument;
 const button=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const b=button(a,v);if(!b||b.disabled)throw Error('Missing or disabled action '+a+' '+v);b.click();};
 const busy=()=>doc().body.getAttribute('aria-busy')==='true';
 const idle=()=>wait(()=>!busy(),'app idle');
 const main=()=>doc().getElementById('main').textContent;
 const sheet=()=>doc().getElementById('sheet').textContent;
 const input=async(file,id='photo-input')=>{
  const dt=new frame.contentWindow.DataTransfer();dt.items.add(new frame.contentWindow.File([file],file.name,{type:file.type}));
  const x=doc().getElementById(id);if(!x)throw Error('Missing photo input '+id);
  x.files=dt.files;x.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));await idle();
 };
 async function read(){const s=await LocalStore.open({name});try{return await s.load();}finally{s.close();}}
 const find=(d,n)=>d.items.find(g=>g.name===n);
 const png=async(hex)=>{const c=document.createElement('canvas');c.width=192;c.height=288;const ctx=c.getContext('2d');ctx.scale(3,3);ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,64,96);ctx.fillStyle=hex;ctx.fillRect(10,10,44,76);const b=await new Promise(r=>c.toBlob(r,'image/png'));return new File([b],'synthetic-qa.png',{type:'image/png'});};
 const fixture=await png('#3e526d'),replacement=await png('#8c523c');
 const bytes=async f=>String(new Uint8Array(await f.arrayBuffer()));
 const changeRole=r=>{const field=doc().getElementById('intake-category');if(!field){click('formRole',r);return;}field.value=r;field.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));};
 const photoOptions=()=>{if(button('toggleIntakePhoto')?.getAttribute('aria-expanded')==='false')click('toggleIntakePhoto');};
 const setName=n=>{click('editName');doc().getElementById('editname').value=n;click('applyName');};
 const search=q=>{const x=doc().getElementById('search');x.value=q;x.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));};
 const waitReady=()=>wait(()=>doc()?.getElementById('main')&&button('nav','Closet')&&!main().includes('Opening your closet')&&!main().includes('could not be opened'),'boot complete');
 try{
  frame.src='qa-app.html?run='+encodeURIComponent(run);
  await waitReady();click('nav','Closet');click('add');
  ok(button('savePiece').disabled,'new piece requires photo, category and color');
  // Both the quick selector and the expanded picker must expose meaningful,
  // visible swatches, labels and an accessible selected state.
  const swatchVisible=b=>{
   const sw=b?.querySelector('.palette-swatch');if(!sw)return false;
   const style=frame.contentWindow.getComputedStyle(sw),rect=sw.getBoundingClientRect();
   return rect.width>=23&&rect.height>=23&&style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.display!=='none';
  };
  ok([...doc().querySelectorAll('#main .palette-choice')].length===7&&[...doc().querySelectorAll('#main .palette-choice')].every(swatchVisible),'quick color choices display visible swatches');
  click('moreColors');
  const all=[...doc().querySelectorAll('#sheet .palette-choice')];
  ok(all.length>=20&&all.every(swatchVisible)&&all.every(b=>b.textContent.trim()),'expanded colors are visual swatches with readable labels');
  click('formColor','Burgundy');
  ok(doc().querySelector('#main .palette-current')?.textContent.includes('Burgundy')&&swatchVisible(doc().querySelector('#main .palette-current')),'selected extended color remains visible in intake');
  click('moreColors');
  ok(doc().querySelector('#sheet [data-act="formColor"][data-val="Burgundy"]').getAttribute('aria-pressed')==='true','expanded palette shows selected color state');
  click('close');
  click('formRole','top');click('formColor','Cream');setName('QA cream tee');
  await input(new File(['not an image'],'invalid.png',{type:'image/png'}));
  ok(doc().getElementById('form-error').textContent.includes('Choose a JPEG, PNG or WebP')&&main().includes('QA cream tee')&&button('savePiece').disabled,'unrecognized image is refused before decode, retains metadata and blocks empty photo save');
  await input(new File([fixture.slice(0,24)],'truncated.png',{type:'image/png'}));
  ok(doc().getElementById('form-error').textContent.includes('could not be decoded')&&main().includes('QA cream tee')&&button('savePiece').disabled,'damaged PNG refusal retains draft metadata and blocks empty photo save');
  const qualityCanvas=document.createElement('canvas');qualityCanvas.width=320;qualityCanvas.height=400;const qc=qualityCanvas.getContext('2d');
  qc.fillStyle='#111';qc.fillRect(0,0,320,400);
  const qualityFile=async()=>new File([await new Promise(r=>qualityCanvas.toBlob(r,'image/png'))],'synthetic-quality.png',{type:'image/png'});
  await input(await qualityFile());ok(button('savePiece').disabled&&doc().getElementById('form-error').textContent.includes('dark'),'no-detail dark import refused before replacing photo');
  qc.fillStyle='#eee8db';qc.fillRect(0,0,320,400);qc.fillStyle='#303947';qc.fillRect(55,70,85,240);qc.fillRect(180,70,85,240);
  await input(await qualityFile());ok(button('savePiece').disabled&&doc().getElementById('photo-quality').textContent.includes('Several distinct objects'),'multi-item top import requires crop or retake');
  changeRole('shoes');ok(button('savePiece').disabled&&button('confirmPhotoQuality'),'category change to pair still requires review');
  click('confirmPhotoQuality');ok(!button('savePiece').disabled,'explicit pair review unlocks save without writing');
  changeRole('top');ok(button('savePiece').disabled,'return to single-item role blocks pair');
  await input(fixture);
  ok(!button('savePiece').disabled&&doc().querySelector('.photo-box img'),'valid PNG previews and enables save');
  const footer=doc().getElementById('intake-footer'),mainScroll=doc().getElementById('main');
  ok(footer.contains(button('savePiece'))&&!mainScroll.contains(button('savePiece'))&&doc().getElementById('intake-category').value==='top'&&!doc().getElementById('optional-details').open,'compact review: reserved save row, category select, optional metadata collapsed');
  ok(!button('openCaptureGuide')&&button('toggleIntakePhoto').getAttribute('aria-expanded')==='false'&&main().includes('Prepare automatically'),'photo fallback controls are collapsed while preparation is prominent');
  const footerAt=footer.getBoundingClientRect().top;mainScroll.scrollTop=mainScroll.scrollHeight;await pause(30);
  ok(Math.abs(footer.getBoundingClientRect().top-footerAt)<1&&mainScroll.getBoundingClientRect().bottom<=footerAt+1,'save row remains visible and does not cover scrolling fields');
  mainScroll.scrollTop=0;photoOptions();ok(button('openCaptureGuide')&&button('chooseFile','photo-input'),'retake and replacement reachable in Photo options');click('toggleIntakePhoto');
  const autoOriginal=doc().querySelector('.photo-box img').src,autoRevision=(await read()).revision;
  click('preparePhotoAuto');await wait(()=>doc().getElementById('photo-auto-status')?.textContent.includes('ready.'),'automatic local preparation');
  await idle();ok(!doc().getElementById('photo-removal-review').hidden&&button('applyPhotoFrame').disabled,'one-tap automatic preparation produces a reviewed cutout without model download');
  click('inspectPhotoRemoval');ok(!button('applyPhotoFrame').disabled&&!doc().getElementById('photo-frame').hidden,'automatic preparation needs explicit inspection and apply');
  click('togglePhotoBackground');click('close');ok(doc().querySelector('.photo-box img').src===autoOriginal&&(await read()).revision===autoRevision,'undo/cancel automatic preparation preserves original and revision');
  // Regress the actual stalled decoder: close must release its private Image
  // promptly, not wait for the browser's unresolved decode or revoke the
  // independently retained garment preview.
  const imageProto=frame.contentWindow.HTMLImageElement.prototype,nativeDecode=imageProto.decode;
  const originalPreview=doc().querySelector('.photo-box img').src;
  let blockedImage,unblockDecode;
  try{
   imageProto.decode=function(){blockedImage=this;return new Promise(r=>unblockDecode=r);};
   click('preparePhoto');await wait(()=>blockedImage&&button('close'),'stalled editor decode');
   click('close');await pause(50);
   ok(!blockedImage.getAttribute('src')&&doc().querySelector('.photo-box img').src===originalPreview,'cancel stalled preparation releases decoder without changing retained preview');
   unblockDecode();await pause(50);
   ok(doc().getElementById('overlay').hidden&&(await read()).data.items.length===0,'late original decode cannot reopen cancelled editor or write');
  }finally{imageProto.decode=nativeDecode;unblockDecode?.();}
  blockedImage=null;let rejectSample;
  try{
   imageProto.decode=function(){blockedImage=this;return new Promise((_,reject)=>rejectSample=reject);};
   click('openColorSampler');await wait(()=>blockedImage&&button('close'),'stalled sampler decode');
   click('close');await pause(50);rejectSample(Error('late sampler failure'));await pause(50);
   ok(!blockedImage.getAttribute('src')&&doc().getElementById('overlay').hidden&&doc().querySelector('.photo-box img').src===originalPreview,'cancel stalled color sampler releases decoder and ignores late failure');
  }finally{imageProto.decode=nativeDecode;rejectSample?.(Error('test cleanup'));}
  // Inject disposable streams, never prompt for or read a physical camera.
  const beforeGuided=doc().querySelector('.photo-box img').src;
  const md=frame.contentWindow.navigator.mediaDevices;
  if(md&&frame.contentWindow.isSecureContext){
   const prior=Object.getOwnPropertyDescriptor(md,'getUserMedia');
   let requested=0,stream=null,timer=null;
   const replace=fn=>Object.defineProperty(md,'getUserMedia',{value:fn,configurable:true});
   try{
    replace(async()=>{requested++;throw Object.assign(new Error('Synthetic permission rejection'),{name:'NotAllowedError'});});
    photoOptions();click('openCaptureGuide');
    ok(requested===0&&doc().querySelector('#capture-outline svg')&&button('capturePicker'),'guides visible with native picker and no implicit camera request');
    const guide=doc().getElementById('capture-guide-choice');guide.value='boxy-top';guide.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));
    ok(guide.value==='boxy-top'&&doc().getElementById('capture-guide-tip').textContent.includes('wider, shorter'),'boxy short top guide gives proportions choice');
    guide.value='long-top';guide.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));
    ok(doc().getElementById('capture-guide-tip').textContent.length>0&&guide.value==='long-top','category-specific outline selectable');
    click('captureStart');await wait(()=>doc().getElementById('capture-status').textContent.includes('permission was not granted'),'synthetic denial');
    ok(requested===1&&button('capturePicker'),'denied permission offers native fallback');click('close');
    ok(doc().querySelector('.photo-box img').src===beforeGuided,'cancel preserves accepted original');
    const src=doc().createElement('canvas');src.width=320;src.height=240;
    const ctx=src.getContext('2d');const paint=()=>{ctx.fillStyle='#eee6dc';ctx.fillRect(0,0,320,240);ctx.fillStyle='#3e526d';ctx.fillRect(75,40,170,160);ctx.fillStyle='#c23c27';ctx.fillRect(0,0,12,12);};
    if(typeof src.captureStream==='function'){
     let track;
     replace(async constraints=>{
      requested++;if(constraints.audio!==false||constraints.video.facingMode.ideal!=='environment')throw Error('Unexpected camera constraints');
      paint();stream=src.captureStream(12);track=stream.getVideoTracks()[0];clearInterval(timer);timer=setInterval(paint,80);return stream;
     });
     const take=async()=>{photoOptions();click('openCaptureGuide');click('captureStart');await wait(()=>button('captureTake'),'synthetic stream live');
      const stage=doc().getElementById('capture-stage').getBoundingClientRect();
      ok(Math.abs(stage.width/stage.height-4/3)<.04,'preview retains full synthetic camera aspect');
      click('captureTake');await wait(()=>button('captureUse'),'synthetic review');
      const img=doc().getElementById('capture-review');await img.decode();
      ok(track.readyState==='ended'&&doc().getElementById('capture-outline').hidden&&img.naturalWidth===320&&img.naturalHeight===240,'review preserves full frame and stops camera');
      const verify=doc().createElement('canvas');verify.width=320;verify.height=240;const v=verify.getContext('2d');v.drawImage(img,0,0);const pixel=v.getImageData(5,5,1,1).data;const center=v.getImageData(160,120,1,1).data;
      ok(pixel[0]>150&&pixel[2]<80&&center[2]>80&&center[0]<100,'clean JPEG review includes corners and center without guide');
     };
     await take();click('close');ok(doc().querySelector('.photo-box img').src===beforeGuided,'cancel captured review leaves draft original');
     await take();click('captureUse');await idle();
     ok(!button('savePiece').disabled&&doc().querySelector('.photo-box img').src!==beforeGuided&&(await read()).data.items.length===0,'explicit capture acceptance changes draft only');
     await input(fixture);
    }else log('NOT RUN synthetic live stream: canvas.captureStream unavailable');
   }finally{clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());if(prior)Object.defineProperty(md,'getUserMedia',prior);else delete md.getUserMedia;}
  }else log('NOT RUN guided camera scenario: secure camera API unavailable');

  click('openColorSampler');await wait(()=>button('sampleColorPoint')&&doc().getElementById('color-sample-frame')?.width===512,'sampling photo loaded');
  doc().querySelector('.sample-position').open=true;click('sampleColorPoint');
  ok(doc().getElementById('sample-color-result').textContent.includes('#3E526D')&&sheet().includes('Closest wardrobe colors')&&doc().querySelector('#sample-color-result [data-act="formColor"][data-val="Navy"]'),'center photo sample offers actual swatch and close navy family');
  const sampleCanvas=doc().getElementById('color-sample-frame');
  click('close');ok(doc().querySelector('#main .palette-current').textContent.includes('Cream'),'cancel photo sampling does not assign a color');
  ok(sampleCanvas.width===1&&sampleCanvas.height===1,'closed sampler releases its pixel canvas');
  click('openColorSampler');await wait(()=>button('sampleColorPoint')&&doc().getElementById('color-sample-frame')?.width===512,'reopen photo sample');
  const canvas=doc().getElementById('color-sample-frame'),rect=canvas.getBoundingClientRect();
  // iOS may not propagate a synthesized/noninteractive-element click to a
  // document-level handler. Exercise direct target notification independently.
  canvas.dispatchEvent(new frame.contentWindow.MouseEvent('click',{bubbles:false,clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2}));
  ok(doc().getElementById('sample-color-result').textContent.includes('#3E526D'),'direct photo tap works without document click propagation');
  const PEvent=frame.contentWindow.PointerEvent;
  if(PEvent){
    const at=(type,x,y)=>canvas.dispatchEvent(new PEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:false}));
    at('pointerdown',rect.left+rect.width/2,rect.top+rect.height/2);
    at('pointerup',rect.left+rect.width/2,rect.top+rect.height/2);
    ok(doc().getElementById('sample-color-result').textContent.includes('#3E526D'),'direct touch notification samples fabric without document delegation');
    const before=doc().getElementById('sample-color-result').textContent;
    at('pointerdown',rect.left+rect.width*.5,rect.top+rect.height*.5);at('pointerup',rect.left+rect.width*.5,rect.top+rect.height*.9);
    ok(doc().getElementById('sample-color-result').textContent===before,'touch scroll movement does not change sampled color');
  }
  doc().querySelector('#sample-color-result [data-act="formColor"][data-val="Navy"]').click();ok(doc().querySelector('#main .palette-current').textContent.includes('Navy'),'only explicit suggestion confirmation changes existing color');
  click('moreColors');click('formColor','Cream');

  // Owner-reported uneven floor case, replicated using only synthetic
  // pixels rather than private device images. Standard crop refuses;
  // the explicit second method offers a reversible high-contrast preview.
  const floorCanvas=document.createElement('canvas');floorCanvas.width=360;floorCanvas.height=520;
  const fc=floorCanvas.getContext('2d');
  for(let x=0;x<360;x+=18){fc.fillStyle=x%36===0?'#dbd1c1':'#b5a89b';fc.fillRect(x,0,18,520);}
  fc.fillStyle='#831a18';fc.fillRect(0,0,95,40);fc.fillStyle='#332a24';fc.fillRect(285,480,75,40);
  fc.fillStyle='#201b19';fc.fillRect(112,172,137,161);fc.fillRect(54,177,252,67);
  const floorFile=new File([await new Promise(r=>floorCanvas.toBlob(r,'image/png'))],'synthetic-floor.png',{type:'image/png'});
  await input(floorFile);click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'uneven photo loaded');
  click('suggestPhotoCrop');ok(doc().getElementById('photo-crop-status').textContent.includes('No crop suggested')&&!!button('suggestContrastCrop'),'ordinary crop refusal visible and optional contrast method offered');
  click('suggestContrastCrop');ok(doc().getElementById('photo-crop-status').textContent.includes('Contrast-based crop')&&button('suggestPhotoCrop').textContent==='Undo suggested crop','optional contrast crop offers a reversible preview');
  click('suggestPhotoCrop');ok([...doc().querySelectorAll('[data-photo-trim]')].every(i=>Number(i.value)===0),'contrast crop undo restores complete original frame');
  click('close');ok((await read()).data.items.length===0,'contrast crop did not write wardrobe data');
  // Separate high-contrast textured-floor case without competing clutter.
  fc.clearRect(0,0,360,520);
  for(let x=0;x<360;x+=18){fc.fillStyle=x%36===0?'#dbd1c1':'#b5a89b';fc.fillRect(x,0,18,520);}
  fc.fillStyle='#201b19';fc.fillRect(112,172,137,161);fc.fillRect(54,177,252,67);
  await input(new File([await new Promise(r=>floorCanvas.toBlob(r,'image/png'))],'synthetic-texture.png',{type:'image/png'}));
  const unchangedFloor=doc().querySelector('.photo-box img').src;
  click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'textured photo loaded');
  click('togglePhotoBackground');ok(!!button('tryContrastBackground')&&button('togglePhotoBackground').getAttribute('aria-pressed')==='false','plain removal refuses uneven surface and offers bounded alternate');
  click('tryContrastBackground');ok(doc().getElementById('photo-background-status').textContent.includes('Contrast-based cutout preview')&&button('togglePhotoBackground').getAttribute('aria-pressed')==='true','contrast-based removal previews an isolated garment');
  ok(doc().getElementById('photo-mode-crop').disabled&&doc().getElementById('photo-trim-0').disabled,'cutout guards crop edits until background is explicitly restored');
  click('inspectPhotoRemoval');ok(!doc().getElementById('photo-removal-review').hidden&&button('applyPhotoFrame').disabled,'contrast removal inspection prevents accidental apply');
  click('inspectPhotoRemoval');click('applyPhotoFrame');await wait(()=>!busy()&&button('useOriginalPhoto'),'apply contrast derivative');
  const contrastSrc=doc().querySelector('.photo-box img').src;
  ok(contrastSrc!==unchangedFloor&&doc().querySelector('.photo-box img').getAttribute('data-original-src')===unchangedFloor&&(await read()).data.items.length===0,'accepted contrast derivative retains original and does not save draft');
  click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame').dataset.cutout==='true','reopen accepted contrast derivative');
  click('applyPhotoFrame');await idle();ok(doc().querySelector('.photo-box img').src===contrastSrc,'unchanged contrast derivative is retained without re-encoding');
  click('useOriginalPhoto');await idle();ok(doc().querySelector('.photo-box img').src===unchangedFloor,'use original restores unchanged photo after contrast removal');
  await input(fixture);

  await input(new File([new Uint8Array(8*1024*1024+1)],'oversize.png',{type:'image/png'}));
  ok(doc().getElementById('form-error').textContent.includes('8 MB')&&doc().querySelector('.photo-box img')&&!button('savePiece').disabled,'oversized replacement retains accepted original');
  await input(new File(['fake'],'test.heic',{type:'image/heic'}));
  ok(doc().getElementById('form-error').textContent.includes('HEIC')&&doc().querySelector('.photo-box img'),'unsupported HEIC is explained without losing accepted original');
  await input(new File([fixture],'wrong.jpeg',{type:'image/jpeg'}));
  ok(doc().getElementById('form-error').textContent.includes('does not match')&&doc().querySelector('.photo-box img'),'mismatched container/declared type refuses replacement');
  const bigHeader=new Uint8Array(await fixture.arrayBuffer()),header=new DataView(bigHeader.buffer);header.setUint32(16,8000);header.setUint32(20,8000);
  await input(new File([bigHeader],'large-dimensions.png',{type:'image/png'}));
  ok(doc().getElementById('form-error').textContent.includes('36 MP')&&doc().querySelector('.photo-box img'),'large dimensions refused before native decoder');
  await input(new File([fixture],'generic-photo',{type:''}));
  ok(doc().querySelector('.photo-box img')&&!button('savePiece').disabled,'missing MIME accepted for verified PNG bytes');
  // Synthetic EXIF orientation 6 JPEG. Real browser natural dimensions and
  // Canvas framing must agree; the decoder, not a second EXIF transform,
  // determines visual coordinates. Not an actual phone-camera fixture.
  const orientCanvas=document.createElement('canvas');orientCanvas.width=60;orientCanvas.height=40;
  const oc=orientCanvas.getContext('2d');oc.fillStyle='#e52214';oc.fillRect(0,0,30,20);oc.fillStyle='#24c335';oc.fillRect(30,0,30,20);oc.fillStyle='#2258da';oc.fillRect(0,20,30,20);oc.fillStyle='#e4d32c';oc.fillRect(30,20,30,20);
  const rawJpeg=new Uint8Array(await (await new Promise(r=>orientCanvas.toBlob(r,'image/jpeg',.95))).arrayBuffer());
  const exif=new Uint8Array(36),ed=new DataView(exif.buffer);exif.set([255,225,0,34,69,120,105,102,0,0,73,73]);ed.setUint16(12,42,true);ed.setUint32(14,8,true);ed.setUint16(18,1,true);ed.setUint16(20,0x0112,true);ed.setUint16(22,3,true);ed.setUint32(24,1,true);ed.setUint16(28,6,true);
  const oriented=new Blob([rawJpeg.subarray(0,2),exif,rawJpeg.subarray(2)],{type:'image/jpeg'}),info=await WardrobePhotoInput.inspect(oriented),u=URL.createObjectURL(oriented);
  try{const im=new Image();im.src=u;await im.decode();ok(info.width===60&&info.height===40&&im.naturalWidth===40&&im.naturalHeight===60,'EXIF orientation decoded once in actual browser');const prepared=document.createElement('canvas');Wardrobe.photoPrep.draw(prepared,im,Wardrobe.photoPrep.initial());const [r,g,b]=prepared.getContext('2d').getImageData(345,172,1,1).data;ok(r>g+60&&r>b+60,'prepared preview retains visually oriented red quadrant');}finally{URL.revokeObjectURL(u);}
 
  click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'framing preview ready');
  // Simulate a browser encoder that never calls back, then a late valid
  // image. Prior framing is unchanged; cancel and retry are both available.
  const canvasProto=frame.contentWindow.HTMLCanvasElement.prototype,nativeEncode=canvasProto.toBlob;
  const prepCanvas=doc().getElementById('photo-frame'),validPrepared=await new Promise(r=>nativeEncode.call(prepCanvas,r,'image/png'));
  const beforeEncode=doc().querySelector('.photo-box img').src,revisionBefore=(await read()).revision;
  let heldEncode;
  try{
   canvasProto.toBlob=function(callback,...args){if(this.id==='photo-frame'){heldEncode=callback;return;}return nativeEncode.call(this,callback,...args);};
   click('applyPhotoFrame');await wait(()=>heldEncode&&busy(),'stalled frame encoder');
   doc().getElementById('cancel-photo-frame').click();await idle();
   ok(doc().getElementById('overlay').hidden&&prepCanvas.width===1&&prepCanvas.height===1&&doc().querySelector('.photo-box img').src===beforeEncode,'cancel stalled encoding releases canvas and keeps original');
   heldEncode(validPrepared);await pause(80);
   ok(!button('useOriginalPhoto')&&doc().getElementById('overlay').hidden&&(await read()).revision===revisionBefore,'late encoded frame cannot change draft or write');
  }finally{canvasProto.toBlob=nativeEncode;heldEncode?.(validPrepared);}
  click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'reopen after cancelled encoding');
  const P=frame.contentWindow.WardrobePhotoInput,defaultTask=P.runPhotoTask;
  heldEncode=null;
  try{
   canvasProto.toBlob=function(callback,...args){if(this.id==='photo-frame'){heldEncode=callback;return;}return nativeEncode.call(this,callback,...args);};
   P.runPhotoTask=(task,options)=>defaultTask(task,{...options,timeout:20});
   click('applyPhotoFrame');await idle();
   ok(heldEncode&&doc().getElementById('photo-frame-error').textContent.includes('took too long')&&!button('applyPhotoFrame').disabled&&!doc().getElementById('overlay').hidden,'encoder timeout restores usable editor and explains retry');
   heldEncode(validPrepared);await pause(80);
   ok(!button('useOriginalPhoto')&&doc().querySelector('.photo-box img').src===beforeEncode&&(await read()).revision===revisionBefore,'late timeout result cannot become accepted framing');
  }finally{P.runPhotoTask=defaultTask;canvasProto.toBlob=nativeEncode;heldEncode?.(validPrepared);}
  click('applyPhotoFrame');await wait(()=>!busy()&&button('useOriginalPhoto'),'retry actual framing encode');
  ok(doc().querySelector('.photo-box img').getAttribute('data-original-src')===beforeEncode&&(await read()).revision===revisionBefore,'retry succeeds with separate derivative and no database write');
  click('useOriginalPhoto');await idle();click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'reopen original for crop tests');
  // The fixture runs in a 390 × 844 iframe, not on physical iPhone.
  const stage=doc().getElementById('photo-editor-stage'),tools=doc().getElementById('photo-editor-tools'),editorApply=doc().getElementById('apply-photo-frame');
  ok(doc().getElementById('sheet').getAttribute('data-photo-editor')==='true'&&stage.getBoundingClientRect().height>150,'full-height editor reserves useful preview area');
  click('photoPreview','original');ok(!doc().getElementById('photo-original-preview').hidden&&editorApply.disabled,'original comparison cannot silently accept framing');
  click('photoPreview','crop');ok(!doc().getElementById('photo-crop-stage').hidden&&doc().getElementById('photo-crop-source').width>1&&doc().querySelectorAll('[data-crop-handle]').length===8,'crop view renders rotated source and eight handles');
  const stageBefore=stage.getBoundingClientRect(),editorApplyBefore=editorApply.getBoundingClientRect();
  tools.scrollTop=tools.scrollHeight;
  ok(Math.abs(stageBefore.top-stage.getBoundingClientRect().top)<1&&Math.abs(editorApplyBefore.top-editorApply.getBoundingClientRect().top)<1,'scrolling tools keeps preview and apply stationary');
  tools.scrollTop=0;click('photoPreview','prepared');
  const initialTrim=[...doc().querySelectorAll('[data-photo-trim]')].map(i=>Number(i.value));
  click('suggestPhotoCrop');ok(button('suggestPhotoCrop').textContent==='Undo suggested crop'&&[...doc().querySelectorAll('[data-photo-trim]')].some(i=>Number(i.value)>0)&&doc().getElementById('photo-crop-status').textContent.includes('Suggested crop'),'suggested crop changes only preview edges');
  click('suggestPhotoCrop');ok([...doc().querySelectorAll('[data-photo-trim]')].every((i,k)=>Number(i.value)===initialTrim[k])&&(await read()).data.items.length===0,'undo suggestion restores framing without database writes');

  click('togglePhotoBackground');ok(button('togglePhotoBackground').getAttribute('aria-pressed')==='true'&&doc().getElementById('photo-background-status').textContent.includes('Cutout preview')&&button('suggestPhotoCrop').disabled,'plain contrasting background offers reviewed cutout; restore background to suggest crop');
  click('inspectPhotoRemoval');ok(!doc().getElementById('photo-removal-review').hidden&&doc().getElementById('photo-frame').hidden&&button('applyPhotoFrame').disabled,'inspection highlights removed pixels separately and blocks apply');
  click('inspectPhotoRemoval');ok(doc().getElementById('photo-removal-review').hidden&&!doc().getElementById('photo-frame').hidden&&!button('applyPhotoFrame').disabled,'return to cutout before applying');
  click('togglePhotoBackground');ok(button('togglePhotoBackground').getAttribute('aria-pressed')==='false','restoring the background does not change the original');
  const trim=doc().getElementById('photo-trim-0');trim.value='15';trim.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
  ok(doc().getElementById('photo-trim-value-0').textContent==='15%','framing edge control reports crop');
  click('rotatePhoto','right');ok(doc().getElementById('photo-trim-value-1').textContent==='15%','rotation preserves selected crop');
  click('close');ok(!button('useOriginalPhoto'),'cancel leaves original selected');
  click('preparePhoto');await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-frame')?.width===512,'reopen framing');
  const edge=doc().getElementById('photo-trim-2');edge.value='8';edge.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
  click('togglePhotoBackground');ok(button('togglePhotoBackground').getAttribute('aria-pressed')==='true','cutout can be created after safe crop');
  click('applyPhotoFrame');await wait(()=>!busy()&&button('useOriginalPhoto'),'apply framed preview');
  ok(doc().querySelector('.photo-color-review')?.textContent.includes('Suggested from your cutout')&&doc().querySelector('.photo-color-review [data-act="formColor"][data-val="Navy"]')?.getAttribute('aria-pressed')==='false'&&doc().querySelector('#main .palette-current').textContent.includes('Cream'),'accepted plain cutout immediately offers color families without overriding recorded Cream');
  ok(!doc().querySelector('.photo-shape-review'),'rectangular cutout gives no garment-detail guess');
  const previousFrameSrc=doc().querySelector('.photo-box img').src;
  await input(new File([fixture],'incorrect.png',{type:'image/webp'}));
  ok(doc().querySelector('.photo-box img').src===previousFrameSrc&&doc().querySelector('.photo-box img').alt.includes('Prepared'),'failed replacement retains the accepted prepared preview');
 
  ok(doc().querySelector('.photo-box img').alt==='Prepared garment cutout','framed preview is labeled separately');
  const photoBox=doc().querySelector('.photo-box'),photoImg=photoBox.querySelector('img');
  const boxRect=photoBox.getBoundingClientRect(),imageRect=photoImg.getBoundingClientRect();
  ok(imageRect.top>=boxRect.top-1&&imageRect.bottom<=boxRect.bottom+1&&imageRect.left>=boxRect.left-1&&imageRect.right<=boxRect.right+1&&frame.contentWindow.getComputedStyle(photoImg).objectFit==='contain','whole prepared photo is contained inside intake preview');
  click('openColorSampler');await wait(()=>button('choosePhotoTone','0'),'reviewed cutout offers visible tones');
  ok(doc().getElementById('sample-color-result').textContent.includes('Dominant visible cutout tone'),'single dominant cutout tone is reviewed without another sampling tap');
  click('choosePhotoTone','0');ok(doc().getElementById('sample-color-result').textContent.includes('Visible cutout tone')&&doc().querySelector('#sample-color-result [data-act="formColor"][data-val="Navy"]'),'cutout tone can be compared and confirmed');
  click('close');ok(doc().querySelector('#main .palette-current').textContent.includes('Cream'),'declining cutout color leaves previous color intact');

  doc().getElementById('optional-details').open=true;await pause(50);click('formFit','Boxy');click('formTag','Everyday');
  click('savePiece','again');await wait(()=>!busy()&&main().includes('New garment'),'clean repeated intake form');
  const batch=[['bottom','Charcoal','QA trousers'],['shoes','Cream','QA runners'],['layer','Olive','QA jacket'],['accessory','Black','QA cap'],['top','White','QA white tee'],['bottom','Denim','QA denim'],['shoes','Brown','QA loafers']];
  for(let i=0;i<batch.length;i++){
   const [r,c,n]=batch[i];click('formRole',r);await input(fixture);
   if(!button('formColor',c)){click('moreColors');}click('formColor',c);setName(n);
   click('savePiece',i===batch.length-1?'':'again');await idle();
  }
  let record=await read(),d=record.data;
  ok(d.items.length===8&&d.items.every(g=>g.provenance==='owned'&&g.asset===null&&g.photo instanceof Blob),'eight synthetic garments saved, no inferred equivalents');
  ok(await bytes(find(d,'QA cream tee').photo)===await bytes(fixture),'original photo bytes preserved');
  ok(find(d,'QA cream tee').photoView?.edges[2]===8&&find(d,'QA cream tee').photoView.background==='plain-border-v1'&&find(d,'QA cream tee').photoView.image.type==='image/png','prepared derivative persisted separately from original');
  const durableProbe=async()=>await new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('state','readonly'),os=tx.objectStore('state'),q=os.get('wardrobe'),payloads=[];let manifest;
   q.onsuccess=()=>{manifest=q.result;for(const p of manifest.photoPayloads){const get=os.get(p.key);get.onsuccess=()=>payloads.push({key:p.key,bytes:get.result,size:p.size});}};
   tx.oncomplete=()=>{db.close();resolve({manifest,payloads});};tx.onabort=()=>{db.close();reject(tx.error);};
  };});
  const {manifest:durableRecord,payloads}=await durableProbe();
  const noBlob=v=>!(v instanceof Blob)&&(!v||typeof v!=='object'||v instanceof ArrayBuffer||Object.values(v).every(noBlob));
  ok(record.version===7&&durableRecord.version===7&&payloads.length>0&&payloads.length===durableRecord.photoPayloads.length&&durableRecord.photoPayloads.every(p=>!('bytes' in p))&&payloads.every(p=>p.bytes instanceof ArrayBuffer&&p.bytes.byteLength===p.size)&&noBlob(durableRecord),'prepared photos commit separate exact ArrayBuffer keys and a metadata-only manifest with no Blob handles or IndexedDB version change');
  ok(find(d,'QA cream tee').cut==='boxy'&&find(d,'QA cream tee').lanes.includes('everyday'),'optional fit and occasion retained');
  frame.contentWindow.location.reload();await pause(350);await waitReady();click('nav','Closet');
  ok(main().includes('8 active')&&doc().querySelectorAll('.tile').length===8,'same-origin reload repopulates eight real-mode cards');
  const preparedCard=()=>doc().querySelector('.tile img[data-presentation-cutout]');
  await wait(()=>preparedCard()?.dataset.presentationFit==='true','visible alpha-normalized closet card');
  function withinVisibleSlot(im){
   const c=doc().createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
   const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
   const b=frame.contentWindow.WardrobePresentation.alphaBounds(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);
   const a=im.getBoundingClientRect(),host=im.parentElement.getBoundingClientRect(),scale=a.width/c.width;
   return b&&Math.abs(a.height/c.height-scale)<.01&&a.left+b.x*scale>host.left&&a.right-(c.width-b.x-b.width)*scale<host.right&&a.top+b.y*scale>host.top&&a.bottom-(c.height-b.y-b.height)*scale<host.bottom;
  }
  ok(withinVisibleSlot(preparedCard())&&[...doc().querySelectorAll('.tile .presentation-framed img')].every(im=>frame.contentWindow.getComputedStyle(im).objectFit==='contain'),'closet alpha bounds entirely visible; original photos contained');
  ok((await read()).revision===record.revision,'live presentation does not persist writes');
  click('item',find(d,'QA cream tee').id);ok(button('viewOriginal',find(d,'QA cream tee').id),'stored item exposes original photo');click('viewOriginal',find(d,'QA cream tee').id);ok(sheet().includes('Original photo'),'view original after reload');click('close');
  click('filter','shoes');ok(doc().querySelectorAll('.tile').length===2,'category filter shows two shoes');
  search('loafers');ok(doc().querySelectorAll('.tile').length===1&&main().includes('QA loafers'),'search combines with category');
  search('notpresent');ok(main().includes('No pieces match'),'search no-results state');click('clearClosetFilters');
  click('add');click('formRole','top');click('cancelAdd');ok(sheet().includes('unsaved'),'changed draft requires discard confirmation');click('close');ok(main().includes('Add a piece'),'keep editing returns to form');click('cancelAdd');click('discardAdd');
  const top=find(d,'QA cream tee'),bottom=find(d,'QA trousers'),shoe=find(d,'QA runners');
  // Anchor top and shoes, choose the bottom in the independent role tray.
  click('item',top.id);click('styleItem',top.id);
  click('piece','bottom');click('choose','bottom|'+bottom.id);
  click('piece','shoes');click('choose','shoes|'+shoe.id);
  click('piece','shoes');click('lock','shoes');click('close');
  await wait(()=>doc().querySelector('.editorial-layout img[data-presentation-fit]'),'live editorial normalized cutout');
  ok(withinVisibleSlot(doc().querySelector('.editorial-layout img[data-presentation-fit]'))&&doc().querySelectorAll('.editorial-layout img').length===3,'three selected actual garment photos remain in role-specific live layout');
  click('save');await idle();click('wear');await idle();
  d=(await read()).data;
  ok(d.looks.length===1&&d.worn.length===1,'saved and worn records are separate snapshots');
  click('nav','Looks');click('lookTab','Worn');click('look',d.worn[0].id);await input(replacement,'worn-input');click('close');
  click('nav','Closet');click('item',top.id);click('editPiece',top.id);ok(main().includes('QA cream tee'),'edit loads stored metadata and original photo');
  const acceptedSrc=doc().querySelector('.photo-box img').src;
  // Reopening an accepted cutout uses two distinct temporary decoder
  // leases. Failed or cancelled second decode must retain the accepted view.
  const reopenProto=frame.contentWindow.HTMLImageElement.prototype,reopenDecode=reopenProto.decode;
  let reopening=[],finishDerivative;const acceptedRevision=(await read()).revision;
  try{
   reopenProto.decode=function(){reopening.push(this);return reopening.length===1?reopenDecode.call(this):new Promise(r=>finishDerivative=r);};
   click('preparePhoto');await wait(()=>finishDerivative,'pending accepted derivative decode');
   click('close');await pause(50);
   ok(reopening.length===2&&reopening.every(im=>!im.getAttribute('src'))&&doc().querySelector('.photo-box img').src===acceptedSrc,'closing reopened cutout releases both decoder leases without changing accepted derivative');
   finishDerivative();await pause(50);
   ok(doc().getElementById('overlay').hidden&&(await read()).revision===acceptedRevision,'late accepted-derivative decode cannot reopen editor or write');
  }finally{reopenProto.decode=reopenDecode;finishDerivative?.();}
  reopening=[];
  try{
   reopenProto.decode=function(){reopening.push(this);return reopening.length===1?reopenDecode.call(this):Promise.reject(Error('synthetic accepted derivative failure'));};
   click('preparePhoto');await wait(()=>sheet().includes('previously accepted framing are unchanged'),'accepted derivative failure');
   ok(reopening.every(im=>!im.getAttribute('src'))&&doc().querySelector('.photo-box img').src===acceptedSrc&&doc().querySelector('#sheet [data-act="preparePhoto"]'),'accepted derivative failure offers retry and retains prior draft');
  }finally{reopenProto.decode=reopenDecode;}
  doc().querySelector('#sheet [data-act="preparePhoto"]').click();await wait(()=>button('applyPhotoFrame')&&doc().getElementById('photo-background-status')?.textContent.includes('Previously accepted'),'retry opens exact accepted view');

  ok(button('togglePhotoBackground').getAttribute('aria-pressed')==='true'&&!button('inspectPhotoRemoval')&&doc().getElementById('photo-removal-toggle').hidden,'old cutout has honest review state without regenerated mask');
  click('applyPhotoFrame');await wait(()=>doc().getElementById('overlay').hidden,'close unchanged framing');ok(doc().querySelector('.photo-box img').src===acceptedSrc,'unchanged framing retains existing derivative URL');
  click('cancelAdd');ok(main().includes('Closet')&&doc().getElementById('overlay').hidden,'unchanged edit cancels without confirmation');
  click('item',top.id);click('editPiece',top.id);setName('QA revised tee');await input(replacement);click('savePiece');await idle();
  d=(await read()).data;
  ok(find(d,'QA revised tee').id===top.id&&d.items.length===8&&await bytes(find(d,'QA revised tee').photo)===await bytes(replacement),'edit updates same item with replacement photo');
  ok(!find(d,'QA revised tee').photoView&&d.looks[0].items.find(g=>g.id===top.id).photoView?.edges[2]===8&&d.looks[0].items.find(g=>g.id===top.id).photoView.background==='plain-border-v1','replacement clears framing only on live item; historical framing retained');
  ok(d.looks[0].items.find(g=>g.id===top.id).name==='QA cream tee'&&await bytes(d.looks[0].items.find(g=>g.id===top.id).photo)===await bytes(fixture)&&await bytes(d.worn[0].photo)===await bytes(replacement),'old snapshot photo/name and worn photo immutable');
  click('nav','Style');ok(button('save').getAttribute('aria-pressed')==='false','changed outfit not mistaken for old saved snapshot');click('view','Worn');ok(main().includes('No worn photo yet'),'changed garment does not reuse obsolete worn photo');click('view','Layout');
  click('nav','Closet');
  const decodeCloset=async()=>{
   const photos=[...doc().querySelectorAll('.tile img')];
   if(photos.length!==8)throw Error('Expected all eight closet photos.');
   await Promise.all(photos.map(im=>im.decode()));
   return photos.every(im=>im.naturalWidth>0)&&!doc().querySelector('.image-error');
  };
  const allMedia=async d=>{
   const photo=async g=>[g.id,g.photo&&await bytes(g.photo),g.photoView&&await bytes(g.photoView.image)];
   return JSON.stringify([await Promise.all(d.items.map(photo)),await Promise.all([...d.looks,...d.worn].map(async l=>[l.id,l.photo&&await bytes(l.photo),await Promise.all(l.items.map(photo))]))]);
  };
  const beforeMedia=await allMedia(d),beforeRaw=await durableProbe();
  ok(await decodeCloset(),'all eight closet photos decode before unrelated metadata edit');
  const urlsBefore=[...doc().querySelectorAll('.tile img')].map(im=>im.src);
  click('item',top.id);click('editPiece',top.id);changeRole('layer');click('savePiece');await idle();
  ok(await decodeCloset()&&JSON.stringify([...doc().querySelectorAll('.tile img')].map(im=>im.src))===JSON.stringify(urlsBefore),'metadata-only edit retains live preview URLs and all eight images decode');
  ok(await allMedia((await read()).data)===beforeMedia,'independent native read after metadata-only edit preserves every original, derivative and historical photo byte');
  const afterRaw=await durableProbe();
  ok(JSON.stringify(afterRaw.manifest.photoPayloads)===JSON.stringify(beforeRaw.manifest.photoPayloads),'metadata-only edit retains the same immutable photo keys');
  click('nav','Style');ok(button('piece','top').getAttribute('aria-label').includes('empty'),'category change clears invalid selected slot and lock');
  click('nav','Closet');ok(await decodeCloset(),'Style-to-Closet navigation retains all eight image previews');
  const priorAudit=await read();
  click('settings');click('auditPhotos');
  await wait(()=>doc().getElementById('photo-audit-status')?.textContent.includes('Check finished'),'native photo audit');
  ok(doc().getElementById('photo-audit-status').textContent.includes('0 unreadable; 0 read but could not decode')&&doc().getElementById('photo-audit-status').textContent.includes('All saved photos checked in this snapshot decoded'),'native photo audit reads and decodes saved originals, prepared and historical photos');
  try{
   imageProto.decode=function(){return Promise.reject(Error('QA decode refusal'));};
   click('auditPhotos');
   await wait(()=>doc().getElementById('photo-audit-status')?.textContent.includes('Check finished'),'decode failure audit');
   ok(/0 unreadable; [1-9][0-9]* read but could not decode/.test(doc().getElementById('photo-audit-status').textContent),'photo audit distinguishes readable bytes from image decoding failure');
   let auditImage;imageProto.decode=function(){auditImage=this;return new Promise(()=>{});};
   click('auditPhotos');await wait(()=>auditImage&&button('stopPhotoAudit'),'audit stalled native decode');
   click('stopPhotoAudit');
   await wait(()=>!auditImage.hasAttribute('src'),'cancel releases native audit decoder');
   ok(doc().getElementById('photo-audit-status').textContent.includes('cancelled')&&!button('auditPhotos').disabled,'photo audit cancellation releases decoder and permits retry');
  }finally{imageProto.decode=nativeDecode;}
  click('close');const afterAudit=await read();
  ok(afterAudit.revision===priorAudit.revision&&await allMedia(afterAudit.data)===await allMedia(priorAudit.data)&&await decodeCloset(),'photo audit never alters saved revision, original/derived/history bytes or display');

  click('nav','Closet');click('item',shoe.id);click('toggleAvailability',shoe.id);await idle();ok(main().includes('Unavailable'),'unavailable state visible in active closet');click('nav','Style');ok(button('piece','shoes').getAttribute('aria-label').includes('empty'),'unavailable piece removed from draft and lock');
  click('nav','Closet');click('item',shoe.id);click('archivePiece',shoe.id);ok(sheet().includes('Saved and worn outfits remain unchanged'),'archive impact explicit');click('confirmArchive',shoe.id);await idle();
  ok(main().includes('7 active')&&!button('item',shoe.id),'archive hides piece from active closet');
  click('closetView','Archived');click('item',shoe.id);click('restorePiece',shoe.id);await idle();click('closetView','Active');click('item',shoe.id);
  ok(sheet().includes('Unavailable')&&!button('styleItem',shoe.id),'restore retains previous unavailable status');
  click('toggleAvailability',shoe.id);await idle();
  d=(await read()).data;ok(d.items.find(g=>g.id===shoe.id).available&&!d.items.find(g=>g.id===shoe.id).archived,'piece restores and becomes available explicitly');
  // Another connection commits while a new draft is open. Assert no silent
  // overwrite and an explicit refresh recovers the unsaved photo.
  click('add');click('formRole','top');await input(fixture);click('formColor','Black');setName('QA retry tee');
  const other=await LocalStore.open({name});const newer=await other.load();newer.data.items[0].name='QA external update';await other.save(newer.revision,newer.data);other.close();
  click('savePiece');await idle();
  ok(doc().getElementById('form-error').textContent.includes('another tab')&&doc().querySelector('.photo-box img')&&main().includes('QA retry tee')&&button('refreshDraft'),'stale write visibly fails and draft survives');
  ok((await read()).data.items.length===8,'failed save creates no record');
  click('refreshDraft');await idle();ok(main().includes('QA retry tee')&&doc().querySelector('.photo-box img'),'explicit refresh keeps draft');
  click('savePiece');await idle();
  d=(await read()).data;ok(d.items.length===9&&find(d,'QA external update')&&find(d,'QA retry tee'),'retry retains concurrent edit and adds draft once');
  // Real UI path with a synthetic flat short-sleeve silhouette. No stored
  // garment is changed: confirm one draft field and then discard the draft.
  const shapeRevision=(await read()).revision;
  const sc=document.createElement('canvas');sc.width=512;sc.height=640;const sx=sc.getContext('2d');
  sx.fillStyle='#f6f3ec';sx.fillRect(0,0,512,640);sx.fillStyle='#3e526d';
  sx.fillRect(145,104,222,406);sx.fillRect(54,158,404,106);
  click('add');click('formRole','top');
  await input(new File([await new Promise(r=>sc.toBlob(r,'image/png'))],'synthetic-sleeves.png',{type:'image/png'}));
  if(button('confirmPhotoQuality'))click('confirmPhotoQuality');
  click('preparePhotoAuto');await wait(()=>doc().getElementById('photo-auto-status')?.textContent.includes('ready.'),'automatic silhouette preparation');await idle();
  click('inspectPhotoRemoval');click('applyPhotoFrame');await wait(()=>!busy()&&button('confirmShapeHint','sleeves|short'),'accepted shape hint');
  ok(doc().getElementById('catalog-field-sleeves').value===''&&button('skipShapeHint'),'silhouette hint leaves sleeves unassigned');
  const shapeSrc=doc().querySelector('.photo-box img').src;
  click('confirmShapeHint','sleeves|short');
  ok(doc().getElementById('catalog-field-sleeves').value==='short'&&!button('confirmShapeHint','sleeves|short')&&doc().querySelector('.photo-box img').src===shapeSrc&&(await read()).revision===shapeRevision,'explicit sleeve confirmation changes only draft detail');
  click('cancelAdd');click('discardAdd');
  // Sample studio remains a separate non-persistent workspace.
  click('workspace');click('switch','sample');click('nav','Closet');
  ok(doc().querySelectorAll('.tile').length===6&&main().includes('not owned'),'example closet remains separate');
  click('workspace');click('switch','own');click('nav','Closet');
  ok(doc().querySelectorAll('.tile').length===9,'owned closet remains separate after workspace switch');
  ok(doc().documentElement.scrollWidth<=390,'390px viewport has no document-level horizontal overflow');
  log('ALL INTAKE UI CHECKS PASSED');
 }catch(e){log('FAIL '+String(e)+'\n'+(e?.stack||''));}
 finally{
  log(navigator.userAgent);
  // Close isolated connections and delete only this generated test database
  // when the tester clicks Clean up. Never use or delete the actual DB.
  document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};
 }
})();
