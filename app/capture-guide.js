/* Functional framing guides, not mannequin artwork or measurements.
 * Paths exist only in the UI. Camera pixels are captured from video alone. */
(function(root){
'use strict';
const guide=(label,tip,...paths)=>Object.freeze({label,tip,paths:Object.freeze(paths)});
const guides=Object.freeze({
 'short-top':guide('Regular short-sleeve top','Lay it flat. Keep both sleeve ends, neckline and hem visible; the outline is a guide, not an exact fit.','M121 96 Q160 118 199 96 L232 112 281 153 246 197 215 173 215 307 105 307 105 173 74 197 39 153 88 112 Z'),
 'boxy-top':guide('Boxy or cropped short-sleeve top','Use this wider, shorter outline for a boxy tee. Keep the entire garment visible; do not stretch it to fit.','M117 116 Q160 137 203 116 L239 129 285 160 252 195 228 180 228 283 92 283 92 180 68 195 35 160 81 129 Z'),
 'long-top':guide('Long-sleeve top or knit','Keep shoulders, both cuffs and the entire hem inside the frame.','M121 64 Q160 85 199 64 L231 86 285 275 245 287 214 170 214 332 106 332 106 170 75 287 35 275 89 86 Z'),
 'sleeveless':guide('Sleeveless top or vest','Keep both shoulder straps, arm openings and hem visible.','M113 67 137 65 Q160 99 183 65 L207 67 Q197 131 224 152 L215 333 105 333 96 152 Q123 131 113 67 Z'),
 'open-layer':guide('Open outer layer','Lay the fronts naturally open; keep collar, cuffs, both fronts and hem visible.','M121 64 87 86 35 275 75 287 106 170 104 333 146 334 160 100 174 334 216 333 214 170 245 287 285 275 233 86 199 64 160 100 Z','M121 64 139 114 160 100 181 114 199 64'),
 'closed-layer':guide('Closed outer layer','Lay flat in the closure state you want to document. Keep cuffs and hem visible.','M121 64 88 86 35 275 75 287 106 170 104 333 216 333 214 170 245 287 285 275 232 86 199 64 160 94 Z','M160 94 160 331'),
 'long-bottom':guide('Long bottoms','Keep the full waistband, both legs and hems visible; do not fold away length.','M91 48 229 48 240 124 226 352 174 352 160 186 146 352 94 352 80 124 Z','M87 77 233 77'),
 'shorts':guide('Shorts','Keep waistband and both leg openings visible; leave space around the hems.','M83 92 237 92 246 151 229 277 174 277 160 205 146 277 91 277 74 151 Z','M79 116 241 116'),
 'shoe-pair':guide('Pair of shoes','Place both shoes side by side facing the same direction; show toes and heels. Leave a gap between them.','M94 81 Q125 80 132 121 L136 237 Q151 297 112 320 L65 320 Q34 301 51 240 L62 123 Q66 82 94 81 Z','M225 81 Q254 82 258 123 L269 240 Q286 301 255 320 L208 320 Q169 297 184 237 L188 121 Q195 80 225 81 Z'),
 'belt':guide('Belt','Lay the belt in a loose curve, buckle and tip visible. Do not force it into a tight shape.','M68 166 Q52 72 165 72 Q269 72 268 181 Q266 263 195 263 L82 263 82 237 194 237 Q242 237 242 181 Q242 98 165 98 Q81 98 94 166 Z','M61 166 102 166 102 211 61 211 Z'),
 'tie':guide('Tie','Lay the entire tie flat with its blade and narrow end visible.','M135 58 185 58 183 98 205 291 160 344 115 291 137 98 Z'),
 'socks':guide('Pair of socks','Keep both socks fully visible, unfolded, with a gap between them.','M51 77 117 77 116 213 Q155 227 139 275 L89 315 Q47 322 39 283 L51 215 Z','M203 77 269 77 269 215 281 283 Q273 322 231 315 L181 275 Q165 227 204 213 Z'),
 'cap':guide('Cap or hat','Show the whole crown and brim from a clear front view.','M57 209 Q54 92 159 89 Q266 92 263 209 Q293 223 286 255 Q160 303 34 255 Q27 223 57 209 Z','M57 209 Q160 180 263 209'),
 'eyewear':guide('Eyewear','Show both lenses, bridge and frame on a contrasting surface.','M35 162 Q87 142 128 170 Q139 190 140 204 Q160 183 180 204 Q181 190 192 170 Q233 142 285 162 L280 221 Q268 263 222 257 Q184 253 181 224 Q160 208 139 224 Q136 253 98 257 Q52 263 40 221 Z'),
 'watch':guide('Watch or bracelet','Keep the face, strap and fastener visible.','M139 55 181 55 184 147 Q210 170 210 200 Q210 230 184 253 L181 345 139 345 136 253 Q110 230 110 200 Q110 170 136 147 Z','M160 155 A45 45 0 1 0 160 245 A45 45 0 1 0 160 155 Z'),
 'bag':guide('Bag','Show the entire bag, handles and straps; spread long straps naturally.','M88 139 Q92 56 160 56 Q228 56 232 139 L253 139 273 325 47 325 67 139 Z','M114 139 Q117 87 160 87 Q203 87 206 139'),
 'free':guide('Flexible frame','Keep every part of the item visible with breathing room on all sides.')
});
const choices=Object.freeze({
 top:Object.freeze(['short-top','boxy-top','long-top','sleeveless','free']),
 bottom:Object.freeze(['long-bottom','shorts','free']),
 layer:Object.freeze(['closed-layer','open-layer','long-top','sleeveless','free']),
 shoe:Object.freeze(['shoe-pair','free']),
 accessory:Object.freeze(['belt','tie','socks','cap','eyewear','watch','bag','free'])
});
const forRole=role=>Object.hasOwn(choices,role)?choices[role]:['free'];
function preferred(role,details={}){
 details=details||{};let key;
 if(role==='top')key=details.sleeves==='sleeveless'||details.subtype==='tank'?'sleeveless':details.sleeves==='long'||details.subtype==='dress-shirt'?'long-top':details.length==='cropped'?'boxy-top':'short-top';
 if(role==='bottom')key=details.subtype==='shorts'||details.length==='knee'?'shorts':'long-bottom';
 if(role==='layer')key=details.subtype==='vest'?'sleeveless':details.closure==='open'?'open-layer':'closed-layer';
 if(role==='shoe')key='shoe-pair';
 if(role==='accessory')key=details.subtype==='jewelry'?'free':details.subtype;
 return forRole(role).includes(key)?key:'free';
}
function frameSize(w,h,max=2048){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||!Number.isInteger(max)||max<1||max>2048)throw Error('Camera frame is not ready.');
 const s=Math.min(1,max/Math.max(w,h));
 return {width:Math.max(1,Math.round(w*s)),height:Math.max(1,Math.round(h*s))};
}
function stopTracks(stream){try{for(const track of stream?.getTracks?.()||[]){try{track.stop();}catch{}}}catch{}}
const constraints=()=>({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
const cameraError=e=>({NotAllowedError:'Camera permission was not granted. Use Choose photo or try again.',SecurityError:'Camera access is not available here. Use Choose photo.',NotFoundError:'No available camera was found. Use Choose photo.',NotReadableError:'Camera could not be opened. Close other camera apps or use Choose photo.'})[e?.name]||'Camera could not start. Try again or use Choose photo.';
// Dependency-injected lifecycle. A generation token invalidates pending
// permission and encoding; late streams are always stopped, never attached.
function controller({request,attach,detach,encode,notify=()=>{}}){
 let seq=0,stream=null,phase='idle',photo=null,message='',closed=false;
 const status=()=>({phase,photo,message});
 const emit=(p,m='')=>{phase=p;message=m;notify(status());};
 function release(){const s=stream;stream=null;stopTracks(s);try{detach();}catch{}}
 function pause(m='Camera stopped. Start again when ready.'){
  if(closed)return;seq++;release();photo=null;emit('idle',m);
 }
 async function start(){
  if(closed||!['idle','error','review'].includes(phase))return false;
  const token=++seq;photo=null;emit('requesting','Waiting for camera permission…');
  try{
   const s=await request(constraints());
   if(closed||seq!==token){stopTracks(s);return false;}
   stream=s;
   const tracks=s?.getVideoTracks?.()||[];
   if(!tracks.length)throw Error('No video track');
   for(const track of tracks)track.addEventListener?.('ended',()=>{if(!closed&&stream===s)pause('Camera disconnected. Try again or use Choose photo.');},{once:true});
   await attach(s);
   if(closed||seq!==token)return false;
   if(!tracks.some(t=>t.readyState!=='ended'))throw Error('Camera stopped');
   emit('live','Keep the full garment inside the frame.');return true;
  }catch(e){if(!closed&&seq===token){release();emit('error',cameraError(e));}return false;}
 }
 async function take(){
  if(closed||phase!=='live')return false;
  const token=++seq;
  emit('encoding','Preparing the captured frame…');
  try{
   // encode synchronously copies the full visible video frame before the
   // asynchronous JPEG encode. Overlay elements are not passed to it.
   let pending;try{pending=encode();}finally{release();}
   const blob=await pending;
   if(closed||seq!==token)return false;
   if(!blob||blob.type!=='image/jpeg'||!blob.size||blob.size>8*1024*1024)throw Error('Invalid capture');
   photo=blob;emit('review','Review the captured photo. Nothing has been added yet.');return true;
  }catch{if(!closed&&seq===token){release();emit('error','Could not capture the frame. Try again or use Choose photo.');}return false;}
 }
 function close(){if(closed)return;closed=true;seq++;release();photo=null;phase='closed';message='';}
 return {status,start,take,pause,close};
}
function captureFrame(video,makeCanvas){
 const {width,height}=frameSize(video.videoWidth,video.videoHeight);
 if(video.readyState<2)throw Error('Camera frame is not ready.');
 const canvas=makeCanvas();canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas unavailable');
 ctx.drawImage(video,0,0,width,height);
 return new Promise((resolve,reject)=>{try{canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Encoding failed')),'image/jpeg',.9);}catch(e){reject(e);}});
}
const api={guides,forRole,preferred,frameSize,constraints,stopTracks,controller,captureFrame};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeCapture=api;
})(globalThis);
