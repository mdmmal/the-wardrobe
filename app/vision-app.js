/* Optional verified/downloaded local foreground. Never sends image bytes
 * through fetch or a service-worker message; only a dedicated Worker gets them. */
const localVisionPack=globalThis.WardrobeVisionPack;
function visionAsk(op){
 const controller=navigator.serviceWorker?.controller,build=document.querySelector('meta[name="wardrobe-release"]')?.content;
 if(!localVisionPack||!controller||!build)return Promise.reject(Error('Reopen the app while connected to enable the local model.'));
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  const finish=()=>{clearTimeout(timer);channel.port1.close();};
  const timer=setTimeout(()=>{finish();reject(Error('Model check timed out.'));},op==='DOWNLOAD'?110000:20000);
  channel.port1.onmessage=({data})=>{finish();if(navigator.serviceWorker.controller!==controller||data?.type!=='WARDROBE_VISION_RESULT'||data.build!==build||data.pack!==localVisionPack.id||data.error)reject(Error('Model unavailable. Reopen or download again.'));else resolve(data.ready===true);};
  try{controller.postMessage({type:'WARDROBE_VISION_'+op,build,pack:localVisionPack.id},[channel.port2]);}catch(e){finish();reject(e);}
 });
}
function visionControls(){
 if(!localVisionPack)return '';
 const size=(localVisionPack.bytes/1e6).toFixed(1);
 return '<div class="stack" id="vision-controls"><p class="strong">Smart foreground · optional</p><p id="vision-status" role="status" class="caption" aria-live="polite">Checking local model…</p>'+btn('Download local model ('+size+' MB)','visionDownload','','btn','','id="vision-download" hidden')+btn('Smart crop','visionCrop','','btn','','id="vision-crop" hidden')+btn('Smart background removal','visionCutout','','btn','','id="vision-cutout" hidden')+btn('Remove local model download','visionRemove','','btn','','id="vision-remove" hidden')+'<a id="vision-notice" class="caption" href="'+localVisionPack.prefix+'NOTICE.txt" target="_blank" rel="noopener noreferrer" hidden>Model licenses and attribution</a></div>';
}
function visionState(e,message){
 if(!localVisionPack||!currentPhotoEditor(e)||!el('vision-controls'))return;
 const ready=e.visionReady===true,working=!!e.visionJob;
 el('vision-notice').hidden=!ready;el('vision-download').hidden=ready||working;el('vision-remove').hidden=!ready||working;
 for(const id of ['vision-crop','vision-cutout']){const b=el(id);b.hidden=!ready;b.disabled=working||!e.ready||!!e.view.background;}
 if(message)el('vision-status').textContent=message;
}
async function visionCheck(e){
 if(!localVisionPack||!currentPhotoEditor(e))return;
 try{const ready=await visionAsk('STATUS');if(!currentPhotoEditor(e)||e.visionJob)return;e.visionReady=ready;visionState(e,ready?'Local model downloaded. Review all results; no photo leaves this device.':'Download once to use smart crop and removal offline. Manual tools remain available.');}
 catch{if(currentPhotoEditor(e)&&!e.visionJob){e.visionReady=false;visionState(e,'Local model unavailable until the app is reopened online. Manual tools remain available.');}}
}
function endVision(e,job){
 if(e.visionJob!==job)return;
 job.client?.cancel();e.visionJob=null;
 busy=false;document.body.removeAttribute('aria-busy');
 if(currentPhotoEditor(e)){refreshVisionControlsAfterJob(e);}
 else render();
}
function refreshVisionControlsAfterJob(e){
 for(const input of el('sheet').querySelectorAll('[data-photo-trim]'))input.disabled=false;
 updateRemovalReview();updateCropStatus();visionState(e);
}
function startVision(e,kind,message){
 if(!currentPhotoEditor(e)||busy||e.drag||e.visionJob)return null;
 const job={kind};e.visionJob=job;busy=true;document.body.setAttribute('aria-busy','true');
 for(const input of el('sheet').querySelectorAll('[data-photo-trim]'))input.disabled=true;
 updateRemovalReview();el('apply-photo-frame').disabled=true;visionState(e,message);el('cancel-photo-frame')?.focus();
 return job;
}
function cancelVision(e){
 const job=e?.visionJob;if(!job)return;
 if(job.kind==='DOWNLOAD')visionAsk('CANCEL').catch(()=>{});
 job.client?.cancel();e.visionJob=null;busy=false;document.body.removeAttribute('aria-busy');
}
async function visionDownload(remove=false){
 const e=photoEditor;if(!e?.ready||!localVisionPack)return;
 const job=startVision(e,remove?'REMOVE':'DOWNLOAD',remove?'Removing model download…':'Downloading verified model files… Cancel to return to the garment.');
 if(!job)return;
 try{const ready=await visionAsk(job.kind);if(!currentPhotoEditor(e)||e.visionJob!==job)return;e.visionReady=ready;
  visionState(e,ready?'Model downloaded. Smart crop and removal now available offline.':'Model removed; existing photos are unchanged.');}
 catch{if(currentPhotoEditor(e)&&e.visionJob===job){e.visionReady=false;visionState(e,'Could not finish model operation. Reconnect and retry; current framing kept.');}}
 finally{endVision(e,job);}
}
async function visionPrepare(cutout){
 const e=photoEditor;if(!e?.ready||!e.visionReady||e.view.background||!localVisionPack)return;
 setAutoPhotoStatus('');
 const job=startVision(e,'INFERENCE','Analyzing the selected photo region on this device… Cancel to keep the previous framing.');
 if(!job)return;
 const valid=()=>currentPhotoEditor(e)&&e.visionJob===job;
 const previous={view:W.photoPrep.geometry(e.view),preserved:e.preserved,savedImage:e.savedImage};
 try{
  if(!await visionAsk('STATUS')){e.visionReady=false;throw Error('Model files missing or damaged. Download again.');}
  if(!valid())return;
  const module=await import(new URL(localVisionPack.prefix+'preview.mjs',location.href).href);
  if(!valid())return;
  job.client=new module.ForegroundClient({timeout:30000});
  const result=await module.analyze(job.client,e.image,previous.view,e.form.role==='shoes');
  if(!valid())return;
  // A single stricter local alternative is allowed only for a weak or
  // unstable mask, not when a model indicates clipping/competing objects.
  // It uses the same region and retains the existing review-before-save gate.
  let alternate=null;
  if(!result.ok&&cutout)alternate=W.photoPrep.automaticPlainFallback(e.image,previous.view,e.form.role,result.reason,()=>document.createElement('canvas'));
  if(!result.ok&&!alternate?.ok){visionState(e,'No smart suggestion. '+result.reason+'. '+(alternate?.attempted?'Plain-background alternative also declined. ':'')+'Current framing kept.');return;}
  if(!cutout){
   const proposed=module.cropProposal(result,previous.view);if(!proposed.ok){visionState(e,proposed.reason+'. Current framing kept.');return;}
   e.cropUndo=previous;forgetPreserved(e);if(e.previewMode==='original')e.previewMode='prepared';e.view={...W.photoPrep.initial(),turn:e.view.turn,edges:proposed.edges};e.cropMessage='Smart crop · check every garment edge. Undo or adjust before applying.';e.contrastAvailable=false;refreshPhotoFrame();
   if(!e.ready){clearCropSuggestion(e);Object.assign(e,previous);refreshPhotoFrame();throw Error('Could not draw suggested crop.');}
   visionState(e,'Smart crop suggested; '+(result.refinedPixels?'tiny isolated mask regions suppressed. ':'')+'check the preview and choose Use framing.');
  }else{
   const preview=alternate?.ok?alternate:module.previews(e.image,previous.view,result.mask);
   try{
    for(const [id,source] of [['photo-frame',preview.frame],['photo-removal-review',preview.review]]){
     const dest=el(id);dest.width=source.width;dest.height=source.height;dest.getContext('2d').drawImage(source,0,0);
    }
   }catch(error){drawEditorFrame(e);shrinkPhotoCanvas('photo-removal-review');throw error;}
   finally{preview.frame.width=preview.frame.height=preview.review.width=preview.review.height=1;}
   clearCropSuggestion(e);forgetPreserved(e);e.visionUndo=previous;e.view={...previous.view,background:alternate?.ok?W.photoPrep.BACKGROUND:W.photoPrep.LEARNED};
   for(let i=0;i<4;i++){const x=el('photo-trim-'+i);const edge=e.view.edges[i];x.value=edge;x.max=90-e.view.edges[(i+2)%4];x.setAttribute('aria-valuetext',edge+' percent trimmed');el('photo-trim-value-'+i).textContent=edge+'%';}
   e.reviewAvailable=true;e.inspecting=true;e.ready=true;
   updateBackgroundStatus((alternate?.ok?'Automatic plain-background alternative':'Smart cutout')+' · inspect the pink removed area within your selected crop for missing fabric. Show cutout to apply; keep background if unsure.');
   visionState(e,'Review the removed area. '+(alternate?.ok?'Local plain-background alternative used. ':'')+(result.refinedPixels?'Tiny isolated mask regions were suppressed. ':'')+'No changes saved.');
  }
 }catch(error){if(valid())visionState(e,'Smart preparation unavailable. '+(e.visionReady?'Current framing kept.':'Download the model again.'));}
 finally{endVision(e,job);}
}

// Primary preparation path, with a single model inference. The mask envelope
// is used to tightly frame the cutout; saved edges continue to describe the
// selected rotated source, not an invented second crop coordinate system.
function setAutoPhotoStatus(message){
 const status=el('photo-auto-status');if(!status)return;
 status.textContent=message;status.hidden=!message;
}
async function autoPhotoPrepare(){
 const e=photoEditor;if(!e?.ready||e.view.background||busy||e.drag)return;
 const job=startVision(e,'AUTO','Checking local photo preparation…');if(!job)return;
 const valid=()=>currentPhotoEditor(e)&&e.visionJob===job;
 const previous={view:W.photoPrep.geometry(e.view),preserved:e.preserved,savedImage:e.savedImage};
 setAutoPhotoStatus('Checking photo and preparing the garment…');
 let candidate;
 try{
  const probe=async(image,geometry,pair)=>{
   if(!localVisionPack)return {available:false};
   try{
    const ready=await visionAsk('STATUS');if(!valid())return {available:false};
    e.visionReady=ready;
    visionState(e,ready?'Preparing with the local model…':'No verified model downloaded. Trying local plain-background preparation.');
    if(!ready)return {available:false};
    const module=await import(new URL(localVisionPack.prefix+'preview.mjs',location.href).href);
    if(!valid())return {available:false};
    job.client=new module.ForegroundClient({timeout:30000});
    const assessment=await module.analyze(job.client,image,geometry,pair);
    return {available:true,assessment,preview:()=>module.previews(image,geometry,assessment.mask)};
   }catch{if(valid())visionState(e,'Local model unavailable for this photo. Checking a safe local alternative.');return {available:false};}
  };
  candidate=await WardrobeAutoPrep.run({image:e.image,view:previous.view,role:e.form.role,prep:W.photoPrep,quality:WardrobeCaptureQuality,makeCanvas:()=>document.createElement('canvas'),probe,active:valid});
  if(!valid())return;
  if(!candidate.ok){setAutoPhotoStatus(candidate.reason+' Current framing kept.');return;}
  // Paint both temporary canvases successfully before modifying any draft
  // state. On paint failure reconstruct the untouched previous preview.
  try{
   for(const [id,source] of [['photo-frame',candidate.frame],['photo-removal-review',candidate.review]]){
    const dest=el(id);dest.width=source.width;dest.height=source.height;dest.getContext('2d').drawImage(source,0,0);
   }
  }catch{try{drawEditorFrame(e);}catch{e.ready=false;}shrinkPhotoCanvas('photo-removal-review');throw Error('Could not display preparation.');}
  clearCropSuggestion(e);forgetPreserved(e);e.visionUndo=previous;e.view={...previous.view,background:candidate.method};
  e.reviewAvailable=true;e.inspecting=true;e.ready=true;
  updateBackgroundStatus('Check the pink area for missing fabric, then show the prepared garment. Keep background if unsure.');
  setAutoPhotoStatus((candidate.method===W.photoPrep.LEARNED?'Smart preparation':'Local plain-background preparation')+' ready. Review the cutout before applying.');
  if(localVisionPack)visionState(e,'Review the removed area. '+(candidate.refinedPixels?'Tiny isolated mask regions were suppressed. ':'')+'No changes saved.');
 }catch{if(valid())setAutoPhotoStatus('Automatic preparation unavailable. '+(e.ready?'Current framing kept.':'Cancel to keep your previous photo.'));}
 finally{WardrobeAutoPrep.release(candidate);endVision(e,job);}
}
