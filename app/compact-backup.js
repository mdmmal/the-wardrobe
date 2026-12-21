/* Private local binary backup v1. No compression, uploads or image changes.
 * Only the file encoding is deduplicated; IndexedDB remains canonical. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core'):null);
const B=root.WardrobeBackup||(typeof require==='function'?require('./backup'):null);
const MAGIC='WRDBK001', HEADER=44, MANIFEST_CAP=8*1024*1024, PHOTO_CAP=8*1024*1024;
const MAX_REFS=150*2+200*(W.construction.slots.length*2+1);
const TYPES=['image/jpeg','image/png','image/webp'];
const utf8=new TextEncoder(),utf8Strict=new TextDecoder('utf-8',{fatal:true});
const bytesEqual=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const hex=b=>Array.from(b,n=>n.toString(16).padStart(2,'0')).join('');
const digest=async bytes=>{
 if(!root.crypto?.subtle)throw Error('Compact backup requires a secure browser context with SHA-256 support.');
 return new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes));
};
const limit=()=>Object.assign(Error('Compact backup exceeds the 100 MiB file or manifest limit.'),{code:'compact-limit'});
const keys=(x,expected)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===expected;
const cancelled=signal=>{if(signal?.aborted)throw Error('Backup validation cancelled.');};
function positions(state){
 const refs=[];
 const photo=(g,k,prepared=false)=>refs.push({g,k,prepared});
 const garment=g=>{photo(g,'photo');if(g.photoView!==undefined)photo(g.photoView,'image',true);};
 state.items.forEach(garment);
 for(const look of [...state.looks,...state.worn]){photo(look,'photo');look.items.forEach(garment);}
 if(refs.length>MAX_REFS)throw Error('Too many photo positions.');
 return refs;
}
function photoShape(blob,prepared){
 if(!(blob instanceof Blob)||!blob.size||blob.size>(prepared?W.photoPrep.CAP:PHOTO_CAP)||!(prepared?blob.type==='image/png':TYPES.includes(blob.type)))throw Error('Invalid compact photo type or size.');
}
async function encode(data,{cap=B.CAP,signal}={}){
 cancelled(signal);
 const state=B.canonical(W.validate(data)),table=[],payloads=[],byHash=new Map(),byIdentity=new WeakMap();let payloadSize=0;
 for(const {g,k,prepared} of positions(state)){
  cancelled(signal);const blob=g[k];if(blob===null&&!prepared)continue;photoShape(blob,prepared);
  let i=byIdentity.get(blob);
  if(i===undefined){
   const bytes=new Uint8Array(await blob.arrayBuffer());if(bytes.length!==blob.size)throw Error('A stored photo could not be read completely; backup not prepared.');const sha256=hex(await digest(bytes));cancelled(signal);
   const key=blob.type+':'+blob.size+':'+sha256;i=byHash.get(key);
   if(i===undefined){
    i=table.length;payloadSize+=blob.size;if(payloadSize+HEADER>cap)throw limit();
    table.push({mime:blob.type,size:blob.size,sha256});payloads.push(new Blob([bytes],{type:blob.type}));byHash.set(key,i);
   }else if(!bytesEqual(bytes,new Uint8Array(await payloads[i].arrayBuffer())))throw Error('Photo hash collision; no backup prepared.');
   byIdentity.set(blob,i);
  }
  g[k]={photoRef:i};
 }
 const manifest=utf8.encode(JSON.stringify({format:'wardrobe-compact-backup',version:W.requiresVisionReader(state)?3:W.requiresFeedbackReader(state)?2:1,exported:new Date().toISOString(),state,table}));
 if(manifest.length>MANIFEST_CAP||HEADER+manifest.length+payloadSize>cap)throw limit();
 const header=new Uint8Array(HEADER);header.set(utf8.encode(MAGIC));new DataView(header.buffer).setUint32(8,manifest.length);header.set(await digest(manifest),12);cancelled(signal);
 return new Blob([header,manifest,...payloads],{type:'application/octet-stream'});
}
async function decodeCompact(file,{cap=B.CAP,verify=root.WardrobeStorage?.verifyPhoto,signal,onProgress=()=>{}}={}){
 cancelled(signal);
 if(!(file instanceof Blob)||file.size<HEADER||file.size>cap)throw Error('Invalid compact backup size.');
 const h=new Uint8Array(await file.slice(0,HEADER).arrayBuffer());
 if(!bytesEqual(h.subarray(0,8),utf8.encode(MAGIC)))throw Error('Unsupported compact backup magic.');
 const n=new DataView(h.buffer).getUint32(8);if(n===0||n>MANIFEST_CAP||HEADER+n>file.size)throw Error('Invalid compact manifest length.');
 const m=new Uint8Array(await file.slice(HEADER,HEADER+n).arrayBuffer());
 if(!bytesEqual(await digest(m),h.subarray(12)))throw Error('Compact manifest checksum mismatch.');
 let raw;try{raw=JSON.parse(utf8Strict.decode(m));}catch{throw Error('Invalid compact manifest JSON.');}
 if(!keys(raw,'exported,format,state,table,version')||raw.format!=='wardrobe-compact-backup'||![1,2,3].includes(raw.version)||(raw.version!==3&&(raw.version===2)!==(raw.state?.feedback!==undefined))||typeof raw.exported!=='string'||!Number.isFinite(Date.parse(raw.exported))||raw.state?.schema!==3||!Array.isArray(raw.table)||raw.table.length>MAX_REFS)throw Error('Unsupported compact manifest.');
 const state=B.canonical(raw.state);if((raw.version===3)!==W.requiresVisionReader(state))throw Error("Unsupported vision backup format.");const blobs=[],table=raw.table,seen=new Set();let offset=HEADER+n;
 for(const row of table){
  if(!keys(row,'mime,sha256,size')||!TYPES.includes(row.mime)||!Number.isSafeInteger(row.size)||row.size<1||row.size>PHOTO_CAP||typeof row.sha256!=='string'||!/^[a-f0-9]{64}$/.test(row.sha256)||offset+row.size>file.size)throw Error('Invalid compact photo table.');
  const key=row.mime+':'+row.size+':'+row.sha256;if(seen.has(key))throw Error('Duplicate compact photo entry.');seen.add(key);
  blobs.push(file.slice(offset,offset+row.size,row.mime));offset+=row.size;
 }
 if(offset!==file.size)throw Error('Unexpected compact trailing bytes.');
 const references=new Set();let total=0;
 for(const {g,k,prepared} of positions(state)){
  if(g[k]===null&&!prepared)continue;
  const ref=g[k];if(!keys(ref,'photoRef')||!Number.isSafeInteger(ref.photoRef)||ref.photoRef<0||ref.photoRef>=blobs.length)throw Error('Invalid compact photo reference.');
  const i=ref.photoRef;photoShape(blobs[i],prepared);g[k]=blobs[i];references.add(i);total++;
 }
 if(references.size!==table.length)throw Error('Unused compact photo entry.');
 // Native record/domain and derivative geometry validation before image I/O.
 W.validate(state);
 if(total&&typeof verify!=='function')throw Error('Photo validation is unavailable.');
 onProgress({completed:0,total});cancelled(signal);
 // Validate all digests before image decoding, so late corruption causes no
 // image decode or candidate. Checksums are not encryption/authentication.
 for(let i=0;i<table.length;i++){
  cancelled(signal);if(hex(await digest(await blobs[i].arrayBuffer()))!==table[i].sha256)throw Error('Compact photo checksum mismatch.');
 }
 cancelled(signal);
 const verified=new Set();let completed=0;
 for(const {g,k,prepared} of positions(state)){
  cancelled(signal);const blob=g[k];if(blob===null&&!prepared)continue;
  if(!verified.has(blob)){await verify(blob);verified.add(blob);}
  if(prepared)await W.photoPrep.verifyImage(blob);
  cancelled(signal);onProgress({completed:++completed,total});cancelled(signal);
 }
 return state;
}
// Legacy JSON exports stay exactly unchanged;
// never fall back to legacy parsing after recognizing a broken compact file.
async function decode(file,options={}){
 cancelled(options.signal);
 if(!(file instanceof Blob)||!file.size||file.size>(options.cap??B.CAP))throw Error('Invalid backup size.');
 const prefix=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(bytesEqual(prefix,utf8.encode(MAGIC)))return decodeCompact(file,options);
 return B.decode(file,options);
}
// Preserve the fast legacy budget path. Only cross the previous capacity
// boundary after constructing a bounded, exact, exportable compact file.
// Existing oversized legacy records can still reduce their legacy budget if
// neither before nor after fits either codec. Never turn an exportable
// collection into an unexportable one.
async function checkWrite(previous,next,{cap=B.CAP}={}){
 const legacyBytes=B.estimate(next);
 if(legacyBytes<=cap)return {requiresCompact:false,legacyBytes};
 try{
  const file=await encode(next,{cap});
  return {requiresCompact:true,legacyBytes,compactBytes:file.size};
 }catch(error){
  if(error.code!=='compact-limit')throw error;
  const priorBytes=B.estimate(previous);
  if(priorBytes>cap&&legacyBytes<=priorBytes){
   try{await encode(previous,{cap});}
   catch(priorError){
    if(priorError.code==='compact-limit')return {requiresCompact:true,legacyBytes,oversized:true};
    throw priorError;
   }
  }
  throw Error('This change would exceed the 100 MiB backup limit, even with compact photo storage. Keep your originals and export the current closet if possible. Remove only unneeded look entries or use smaller photo copies; archiving alone cannot free backup capacity.');
 }
}
const api={encode,decode,decodeCompact,checkWrite,positions,MAGIC,HEADER,MANIFEST_CAP,MAX_REFS};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeCompactBackup=api;
})(globalThis);
