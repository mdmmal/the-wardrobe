/* UI bridge: camera permission only after explicit Start camera. A review
 * photo becomes the form's original only through the existing intake path. */
let captureGuideSession=null;
const captureRole=f=>f?.role==='shoes'?'shoe':f?.role;
function captureOverlay(key){
 const guide=WardrobeCapture.guides[key]||WardrobeCapture.guides.free;
 // Static trusted guide geometry; separate vector overlay, never drawn to photo.
 return '<svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" class="capture-outline"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M160 34 V366 M36 200 H284" stroke-dasharray="2 9" opacity=".35"/>'+guide.paths.map(d=>'<path d="'+attr(d)+'" stroke-dasharray="7 5"/>').join('')+'</g></svg>';
}
function captureGuideControl(f,disabled){
 if(!f.role)return '';
 return btn(f.photo?'Retake with guide':'Take guided photo','openCaptureGuide','',f.photo?'btn':'btn primary','camera',disabled);
}
function currentCapture(){const s=captureGuideSession;return s&&state.form===s.form&&state.mode==='own'?s:null;}
function releaseCaptureReview(s){
 if(s?.reviewUrl){URL.revokeObjectURL(s.reviewUrl);s.reviewUrl=null;}
}
function closeCaptureGuide(){
 const s=captureGuideSession;captureGuideSession=null;
 if(s){s.camera.close();releaseCaptureReview(s);}
}
function setCameraAspect(stage,w,h){
 if(!stage||!(w>0&&h>0))return;
 const ratio=w/h;
 stage.style.aspectRatio=w+' / '+h;
 stage.style.width='min(100%, 340px, calc(48vh * '+ratio.toFixed(5)+'))';
}
function captureGuideMarkup(s){
 return '<p class="sub">Lay the garment flat on a contrasting plain surface in even light. Remove clutter and keep the entire item visible. The outline is a framing hint, not a crop or measurement.</p>'+
 '<label class="catalog-option" for="capture-guide-choice"><span>Framing guide</span><select id="capture-guide-choice">'+WardrobeCapture.forRole(captureRole(s.form)).map(k=>'<option value="'+attr(k)+'"'+(k===s.key?' selected':'')+'>'+esc(WardrobeCapture.guides[k].label)+'</option>').join('')+'</select></label>'+
 '<p class="caption" id="capture-guide-tip">'+esc(WardrobeCapture.guides[s.key].tip)+'</p>'+
 '<div id="capture-stage" class="capture-stage"><video id="capture-video" autoplay muted playsinline aria-label="Local camera preview" hidden></video><img id="capture-review" alt="Captured garment photo, without guide" hidden><div id="capture-outline">'+captureOverlay(s.key)+'</div></div>'+
 '<p id="capture-status" class="caption" role="status" aria-live="polite">Camera is off. Start it only when ready.</p><div id="capture-controls" class="stack"></div>'+
 '<p class="caption">No audio, upload, or automatic save. A captured photo stays in your draft only after you choose Use photo.</p>';
}
function openCaptureGuide(){
 const f=state.form;if(!f?.role||busy||state.mode!=='own')return;
 closeCaptureGuide();
 const s={form:f,key:WardrobeCapture.preferred(captureRole(f),f.details||{}),reviewUrl:null,camera:null};
 const supported=typeof navigator!=='undefined'&&typeof navigator.mediaDevices?.getUserMedia==='function'&&globalThis.isSecureContext===true;
 s.supported=supported;
 s.camera=WardrobeCapture.controller({
  request:c=>navigator.mediaDevices.getUserMedia(c),
  attach:async stream=>{
   const video=el('capture-video');if(currentCapture()!==s||!video)throw Error('Camera dialog closed');
   video.srcObject=stream;video.hidden=false;video.muted=true;
   await video.play();
   if(currentCapture()!==s||video.srcObject!==stream)return;
   if(!video.videoWidth||!video.videoHeight)throw Error('No camera frame');
   setCameraAspect(el('capture-stage'),video.videoWidth,video.videoHeight);
  },
  detach:()=>{const video=el('capture-video');if(video){try{video.pause();}catch{}video.srcObject=null;video.hidden=true;}},
  encode:()=>WardrobeCapture.captureFrame(el('capture-video'),()=>document.createElement('canvas')),
  notify:()=>{if(currentCapture()===s)refreshCaptureGuide(s);}
 });
 captureGuideSession=s;openSheet('Guided photo',captureGuideMarkup(s));
 const video=el('capture-video');video.onresize=()=>{if(currentCapture()===s&&video.srcObject)setCameraAspect(el('capture-stage'),video.videoWidth,video.videoHeight);};
 refreshCaptureGuide(s);
}
function refreshCaptureGuide(s){
 if(currentCapture()!==s)return;
 const {phase,photo,message}=s.camera.status(),review=phase==='review',live=phase==='live',pending=phase==='requesting'||phase==='encoding';
 const img=el('capture-review'),outline=el('capture-outline'),video=el('capture-video'),stage=el('capture-stage');
 if(review&&photo){
  if(!s.reviewUrl)s.reviewUrl=URL.createObjectURL(photo);
  img.src=s.reviewUrl;img.hidden=false;outline.hidden=true;video.hidden=true;
 }else{
  releaseCaptureReview(s);img.removeAttribute('src');img.hidden=true;outline.hidden=false;
  if(!['live','requesting','encoding'].includes(phase)){video.hidden=true;setCameraAspect(stage,4,5);}
 }
 el('capture-guide-choice').disabled=review||pending;
 el('capture-status').textContent=!s.supported?'Live camera is unavailable in this browser or connection. The guide is still visible; use Choose photo.':message||'Camera is off. Start it only when ready.';
 const controls=el('capture-controls'),restoreFocus=controls.contains?.(document.activeElement);
 controls.innerHTML=(review?
  btn('Use photo','captureUse','','btn primary','check')+btn('Retake','captureStart','','btn','camera'):
  live?btn('Capture photo','captureTake','','btn primary','camera')+btn('Stop camera','captureStop','','btn'):
  pending?btn(phase==='requesting'?'Cancel camera request':'Cancel capture','captureStop','','btn'):
  s.supported?btn('Start camera','captureStart','','btn primary','camera'):'')+
  btn('Choose photo instead','capturePicker','','btn','photo')+btn('Cancel','close','','textbtn');
 if(restoreFocus)controls.querySelector?.('button')?.focus();
}
function setCaptureGuide(key){
 const s=currentCapture();if(!s||!WardrobeCapture.forRole(captureRole(s.form)).includes(key)||el('capture-guide-choice').disabled)return;
 s.key=key;el('capture-outline').innerHTML=captureOverlay(key);el('capture-guide-tip').textContent=WardrobeCapture.guides[key].tip;
}
function captureStart(){const s=currentCapture();if(s?.supported)return s.camera.start();}
function captureTake(){const s=currentCapture();if(s)return s.camera.take();}
function captureStop(){const s=currentCapture();if(s)s.camera.pause();}
async function captureUse(){
 const s=currentCapture(),photo=s?.camera.status().photo;
 if(!photo||s.camera.status().phase!=='review'||busy)return;
 closeSheet();await intakePhoto(photo);
}
function capturePicker(){
 if(!currentCapture())return;closeSheet();el('photo-input')?.click();
}
function captureVisibility(){
 const s=currentCapture();if(s&&document.hidden&&['requesting','live','encoding'].includes(s.camera.status().phase))s.camera.pause('Camera stopped when the app went into the background. Start again when ready.');
}
const captureActions={openCaptureGuide,captureStart,captureTake,captureStop,captureUse,capturePicker};
