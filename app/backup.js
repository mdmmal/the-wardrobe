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
   if(d.schema!==3||!W.photoPrep.validGeometry(v)||Object.keys(v).sort().join(',')!=='edges,image,turn,version'||!g.photo)throw Error('Invalid garment photo framing.');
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
 return {schema:d.schema,items:d.items.map(garment),looks:d.looks.map(look),worn:d.worn.map(look)};
}
const wrapper=(state,exported=new Date().toISOString())=>({format:'wardrobe-local-backup',exported,state});
function estimate(d){
 const data=canonical(W.validate(d));let imageBytes=0;
 const skeleton=JSON.stringify(wrapper(data),(_k,v)=>{
  if(v instanceof Blob){imageBytes+=4*Math.ceil(v.size/3);return {__photo:true,mime:v.type,data:''};}
  return v;
 });
 return new TextEncoder().encode(skeleton).length+imageBytes;
}
// Never make a normal V1 collection impossible to back up within the supported
// size. A legacy oversized collection can still make non-increasing changes.
function checkWrite(previous,next,cap=CAP){
 const size=estimate(next);
 if(size>cap&&size>estimate(previous))throw Error('This change would exceed the 100 MB backup limit. Export your closet and use smaller photos or remove unneeded look entries first.');
 return size;
}
async function encode(d,{cap=CAP}={}){
 if(estimate(d)>cap)throw Error('Backup exceeds the 100 MB limit. Keep originals and reduce the collection size before exporting.');
 const data=canonical(W.validate(d));
 const walk=async v=>{
  if(v instanceof Blob){
   if(!v.size)throw Error('A stored photo is empty; backup not prepared.');
   const bytes=new Uint8Array(await v.arrayBuffer());let raw='';
   for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
   return {__photo:true,mime:v.type,data:btoa(raw)};
  }
  if(Array.isArray(v)){const out=[];for(const x of v)out.push(await walk(x));return out;}
  if(v&&typeof v==='object'){const out={};for(const [k,x] of Object.entries(v))out[k]=await walk(x);return out;}
  return v;
 };
 const file=new Blob([JSON.stringify(wrapper(await walk(data)))],{type:'application/json'});
 if(file.size>cap)throw Error('Backup exceeds the 100 MB limit.');
 return file;
}
async function decode(file,{verify=root.WardrobeStorage?.verifyPhoto,cap=CAP}={}){
 if(!file||!file.size||file.size>cap)throw Error('Choose a non-empty Wardrobe JSON backup up to 100 MB.');
 let parsed;
 try{parsed=JSON.parse(await file.text());}catch{throw Error('Backup is not valid JSON.');}
 if(parsed?.format!=='wardrobe-local-backup')throw Error('Not a Wardrobe backup.');
 let data=canonical(parsed.state);
 // Validate the record structure before any image decode. Each photo wrapper
 // is checked at its canonical position; unknown fields are not imported.
 const photos=[],views=[];
 const inspectPhoto=(p,cap=PHOTO_CAP,types=['image/png','image/jpeg','image/webp'])=>{
  if(!p||p.__photo!==true||!types.includes(p.mime)||typeof p.data!=='string'||!p.data.length||p.data.length>4*Math.ceil(cap/3))throw Error('Invalid backup photo.');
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
 const restore=async(p,cap)=>{
  let binary;try{binary=atob(p.data);}catch{throw Error('Invalid backup photo encoding.');}
  if(!binary.length||binary.length>cap)throw Error('Invalid backup photo size.');
  const blob=new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:p.mime});
  await verify(blob);return blob;
 };
 for(const [g,p] of photos)g.photo=await restore(p,PHOTO_CAP);
 for(const [g,v,p] of views){
  const image=await restore(p,W.photoPrep.CAP);await W.photoPrep.verifyImage(image);
  g.photoView={...W.photoPrep.geometry(v),image};
 }
 W.validate(data);
 if(estimate(data)>cap)throw Error('Restored data exceeds the backup limit.');
 return data;
}
const api={CAP,canonical,estimate,checkWrite,encode,decode};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeBackup=api;
})(globalThis);
