/* V1 bounded private backup, compatible with the pilot's schema-1 JSON.
 * Canonical records only; sequential photo processing limits decode concurrency.
 * No network activity. The backup is not encrypted. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const C=root.WardrobeCatalog||(typeof require==='function'?require('./catalog.js'):null);
const CAP=100*1024*1024,PHOTO_CAP=8*1024*1024;
const garmentFields=['id','role','name','color','cut','lanes','asset','provenance','available','archived','photo'];
const lookFields=['id','name','lane','created','photo'];
const select=(v,keys)=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid backup record.');return Object.fromEntries(keys.map(k=>[k,v[k]]));};
function canonical(d){
 if(!d||![1,2,3].includes(d.schema)||!Array.isArray(d.items)||!Array.isArray(d.looks)||!Array.isArray(d.worn))throw Error('Unsupported backup schema.');
 if(d.items.length>150||d.looks.length>100||d.worn.length>100)throw Error('Pilot record limit exceeded.');
 const garment=g=>{
  const fields=select(g,garmentFields);
  // Keep only canonical extension fields. Reject malformed schema-2 details,
  // not a silent reset or coercion. Schema-1 had no catalog fields.
  if(d.schema>=2){
   if(!C.validDetails(g.role,g.details)||!C.validReference(g.role,g.details,g.reference))throw Error('Invalid garment catalog details.');
   if(g.details!==undefined)fields.details=C.normalizeDetails(g.details);
   if(g.reference!==undefined)fields.reference=g.reference===null?null:{...g.reference};
  }
  if(g.photoView!==undefined){
   const v=g.photoView;
   if(d.schema!==3||!W.photoPrep.validViewShape(v)||!g.photo)throw Error('Invalid garment photo framing.');
   fields.photoView={...W.photoPrep.geometry(v),image:v.image};
  }
  if(g.artLink!==undefined){if(d.schema!==3||!W.artPack.validLink(g))throw Error('Invalid garment art link.');fields.artLink=g.artLink===null?null:{...g.artLink};}
  if(g.contentVersion!==undefined){if(typeof g.contentVersion!=='string'||!g.contentVersion||g.contentVersion.length>120)throw Error('Invalid garment revision.');fields.contentVersion=g.contentVersion;}
  return fields;
 };
 const look=s=>{
  const fields=select(s,lookFields);
  if(!Array.isArray(s.items)||s.items.length<3||s.items.length>(d.schema===3?W.construction.slots.length:5))throw Error('Invalid outfit record.');
  if(s.construction!==undefined&&d.schema!==3)throw Error('Unsupported outfit construction in older schema.');
  if(!W.validAssessment(s,d.schema))throw Error('Invalid historical style assessment.');
  const items=s.items.map(garment);
  if(s.construction!==undefined)W.construction.validate(items,s.construction);
  return {...fields,items,...(s.construction!==undefined?{construction:W.construction.make(s.construction.slots,s.construction.tuck)}:{}),...(['rules','manual'].includes(s.method)?{method:s.method}:{}),...(s.styleAssessment!==undefined?{styleAssessment:{...s.styleAssessment}}:{})};
 };
 if(d.feedback!==undefined&&d.schema!==3)throw Error('Unsupported outfit feedback in older schema.');
 return {schema:d.schema,items:d.items.map(garment),looks:d.looks.map(look),worn:d.worn.map(look),...(d.feedback!==undefined?{feedback:W.feedback.canonical(d.feedback)}:{})};
}
const LEGACY_FORMAT='wardrobe-local-backup',PREPARED_FORMAT='wardrobe-local-backup-prepared-v1',FEEDBACK_FORMAT='wardrobe-local-backup-feedback-v1',VISION_FORMAT='wardrobe-local-backup-vision-v1';
// Same JSON schema and photo representation, but a distinct wrapper tells
// pre-photo readers to refuse rather than silently discard the derivatives.
const wrapper=(state,exported=new Date().toISOString())=>({format:W.requiresVisionReader(state)?VISION_FORMAT:W.requiresFeedbackReader(state)?FEEDBACK_FORMAT:W.requiresPreparedReader(state)?PREPARED_FORMAT:LEGACY_FORMAT,exported,state});
// The existing JSON format repeats photo data in exact historical snapshots.
// Report encoded payload contribution, not a browser's physical disk usage.
const encodedBytes=b=>b instanceof Blob?4*Math.ceil(b.size/3):0;
const garmentPhotoBytes=g=>encodedBytes(g.photo)+encodedBytes(g.photoView?.image);
function measure(data){
 let imageBytes=0;
 const skeleton=JSON.stringify(wrapper(data),(_k,v)=>{
  if(v instanceof Blob){imageBytes+=encodedBytes(v);return {__photo:true,mime:v.type,data:''};}
  return v;
 });
 return new TextEncoder().encode(skeleton).length+imageBytes;
}
function estimate(d){return measure(canonical(W.validate(d)));}
function budget(d){
 const data=canonical(W.validate(d)),size=measure(data);
 const sum=(a,fn)=>a.reduce((n,x)=>n+fn(x),0),history=s=>encodedBytes(s.photo)+sum(s.items,garmentPhotoBytes);
 return {size,remaining:Math.max(0,CAP-size),cap:CAP,closet:sum(data.items,garmentPhotoBytes),saved:sum(data.looks,history),worn:sum(data.worn,history)};
}
// Never make a normal V1 collection impossible to back up within the supported
// size. A legacy oversized collection can still make non-increasing changes.
function checkWrite(previous,next,cap=CAP){
 const size=estimate(next);
 if(size>cap&&size>estimate(previous))throw Error('This change would exceed the 100 MiB backup limit. Keep your originals and export the current closet if it fits. Smaller photo copies or removing unneeded look entries can free backup capacity; archiving alone cannot.');
 return size;
}
// Encode in aligned chunks and assemble Blob parts, not a full base64 object
// graph followed by a second giant JSON string. Same JSON schema and field order.
const BINARY_CHUNK=48*1024,BASE64_CHUNK=64*1024;
async function encode(d,{cap=CAP}={}){
 const data=canonical(W.validate(d));
 if(measure(data)>cap)throw Error('Backup exceeds the 100 MiB limit. Keep originals and reduce the collection size before exporting.');
 const parts=[];let pending='';
 const flush=()=>{if(pending){parts.push(new Blob([pending]));pending='';}};
 const emit=s=>{pending+=s;if(pending.length>=32768)flush();};
 const walk=async v=>{
  if(v instanceof Blob){
   if(!v.size)throw Error('A stored photo is empty; backup not prepared.');
   emit('{"__photo":true,"mime":'+JSON.stringify(v.type)+',"data":"');flush();
   for(let i=0;i<v.size;i+=BINARY_CHUNK){
    const bytes=new Uint8Array(await v.slice(i,i+BINARY_CHUNK).arrayBuffer());if(bytes.length!==Math.min(BINARY_CHUNK,v.size-i))throw Error('A stored photo could not be read completely; backup not prepared.');let raw='';
    for(let j=0;j<bytes.length;j+=16384)raw+=String.fromCharCode(...bytes.subarray(j,j+16384));
    parts.push(new Blob([btoa(raw)]));
   }
   emit('"}');return;
  }
  if(Array.isArray(v)){
   emit('[');for(let i=0;i<v.length;i++){if(i)emit(',');await walk(v[i]===undefined?null:v[i]);}emit(']');return;
  }
  if(v&&typeof v==='object'){
   emit('{');let first=true;
   for(const [k,x] of Object.entries(v)){if(x===undefined)continue;if(!first)emit(',');first=false;emit(JSON.stringify(k)+':');await walk(x);}
   emit('}');return;
  }
  emit(JSON.stringify(v));
 };
 await walk(wrapper(data));flush();
 const file=new Blob(parts,{type:'application/json'});
 if(file.size>cap)throw Error('Backup exceeds the 100 MiB limit.');
 return file;
}
const abortIf=signal=>{if(signal?.aborted)throw new Error('Backup validation cancelled.');};
async function decode(file,{verify=root.WardrobeStorage?.verifyPhoto,cap=CAP,signal,onProgress=()=>{}}={}){
 abortIf(signal);
 if(!file||!file.size||file.size>cap)throw Error('Choose a non-empty Wardrobe JSON backup up to 100 MiB.');
 let parsed;
 try{parsed=JSON.parse(await file.text());}catch{throw Error('Backup is not valid JSON.');}
 abortIf(signal);
 if(![LEGACY_FORMAT,PREPARED_FORMAT,FEEDBACK_FORMAT,VISION_FORMAT].includes(parsed?.format))throw Error('Not a Wardrobe backup or unsupported backup format.');
 if(parsed.format!==VISION_FORMAT&&(parsed.format===FEEDBACK_FORMAT)!==(parsed.state?.feedback!==undefined))throw Error('Unsupported feedback backup format.');
 let data=canonical(parsed.state);if((parsed.format===VISION_FORMAT)!==W.requiresVisionReader(data))throw Error("Unsupported vision backup format.");parsed=null;
 // Validate the record structure before any image decode. Each photo wrapper
 // is checked at its canonical position; unknown fields are not imported.
 const photos=[],views=[],repeated=new Map();
 const inspectPhoto=(p,cap=PHOTO_CAP,types=['image/png','image/jpeg','image/webp'])=>{
  if(!p||p.__photo!==true||!types.includes(p.mime)||typeof p.data!=='string'||!p.data.length||p.data.length>4*Math.ceil(cap/3))throw Error('Invalid backup photo.');
  // Exports are standard padded base64. Check every payload before image
  // verification; a late syntactically corrupt image must not waste decodes.
  if(p.data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(p.data))throw Error('Invalid backup photo encoding.');
  const size=p.data.length/4*3-(p.data.endsWith('==')?2:p.data.endsWith('=')?1:0);
  if(!size||size>cap)throw Error('Invalid backup photo size.');
  let byData=repeated.get(p.mime);if(!byData){byData=new Map();repeated.set(p.mime,byData);}
  const count=byData.get(p.data);if(count)count.remaining++;else byData.set(p.data,{remaining:1,blob:null});
  return p;
 };
 const inspect=g=>{
  if(g.photoView!==undefined){
   if(!g.photo)throw Error('Prepared photo needs its original.');
   views.push([g,g.photoView,inspectPhoto(g.photoView.image,W.photoPrep.CAP,['image/png'])]);delete g.photoView;
  }
  if(g.photo===null)return;
  photos.push([g,inspectPhoto(g.photo)]);g.photo=null;
 };
 data.items.forEach(inspect);
 for(const s of [...data.looks,...data.worn]){inspect(s);s.items.forEach(inspect);}
 data=W.migrate(data);
 if((photos.length||views.length)&&typeof verify!=='function')throw Error('Photo validation is unavailable.');
 const total=photos.length+views.length;let completed=0;
 onProgress({completed,total});abortIf(signal);
 const restore=async(p,cap)=>{
  abortIf(signal);
  const byData=repeated.get(p.mime),key=p.data,entry=byData.get(key);
  // Equal MIME plus exact encoded string means equal bytes, not a hash
  // approximation. Reuse only within this one validated import.
  const finish=blob=>{if(--entry.remaining===0)byData.delete(key);else entry.blob=blob;p.data='';return blob;};
  if(entry.blob)return finish(entry.blob);
  const parts=[];let size=0;
  for(let i=0;i<p.data.length;i+=BASE64_CHUNK){
   let binary;try{binary=atob(p.data.slice(i,i+BASE64_CHUNK));}catch{throw Error('Invalid backup photo encoding.');}
   size+=binary.length;
   if(size>cap)throw Error('Invalid backup photo size.');
   const bytes=new Uint8Array(binary.length);for(let j=0;j<bytes.length;j++)bytes[j]=binary.charCodeAt(j);
   parts.push(new Blob([bytes]));
  }
  if(!size)throw Error('Invalid backup photo size.');
  const blob=new Blob(parts,{type:p.mime});
  // Releasing the private parsed wrapper lets already-decoded base64 become
  // collectible without touching the caller's input Blob or restored bytes.
  parts.length=0;
  await verify(blob);abortIf(signal);return finish(blob);
 };
 const progress=()=>{onProgress({completed:++completed,total});abortIf(signal);};
 for(const [g,p] of photos){g.photo=await restore(p,PHOTO_CAP);progress();}
 for(const [g,v,p] of views){
  const image=await restore(p,W.photoPrep.CAP);await W.photoPrep.verifyImage(image);abortIf(signal);
  g.photoView={...W.photoPrep.geometry(v),image};progress();
 }
 abortIf(signal);
 W.validate(data);
 if(estimate(data)>cap)throw Error('Restored data exceeds the backup limit.');
 return data;
}
const api={CAP,canonical,estimate,budget,checkWrite,encode,decode};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeBackup=api;
})(globalThis);
