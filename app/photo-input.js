/* App-only still photo boundary. Historical pilot storage is unchanged.
 * Bound compressed bytes and inspect actual container dimensions BEFORE
 * browser decoding; browser decoding is still required for acceptance. */
(function(root){
'use strict';
const CAP=8*1024*1024,MAX_PIXELS=36e6;
const supported=['image/jpeg','image/png','image/webp'];
const fail=(code,message)=>Object.assign(Error(message),{code:'photo-'+code});
const damaged=()=>fail('damaged','This photo could not be decoded. Its image data may be incomplete or damaged. Try a new JPEG, PNG or WebP copy.');
const unsupported=()=>fail('format','Choose a JPEG, PNG or WebP photo. HEIC/HEIF and other formats are not supported in this build.');
const animation=()=>fail('animation','Choose a still JPEG, PNG or WebP photo. Animated images are not supported; export a still copy first.');
function dimensions(width,height){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0)throw damaged();
 if(width>MAX_PIXELS/height)throw fail('resolution','Photo resolution too large (36 MP maximum). Choose a smaller copy.');
 return {width,height};
}
const tag=(b,i,t)=>i>=0&&i+t.length<=b.length&&[...t].every((c,n)=>b[i+n]===c.charCodeAt(0));
const PNG=[137,80,78,71,13,10,26,10];
const crcTable=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function pngCRC(b,start,end){let n=0xffffffff;for(let i=start;i<end;i++)n=crcTable[(n^b[i])&255]^(n>>>8);return (n^0xffffffff)>>>0;}
function png(b,d){
 if(b.length<33||d.getUint32(8)!==13||!tag(b,12,'IHDR'))throw damaged();
 const dim=dimensions(d.getUint32(16),d.getUint32(20));
 let data=false,ended=false;
 for(let i=8;i+12<=b.length;){
  const n=d.getUint32(i);if(n>b.length-i-12||pngCRC(b,i+4,i+8+n)!==d.getUint32(i+8+n))throw damaged();
  if(i!==8&&tag(b,i+4,'IHDR'))throw damaged();
  if(tag(b,i+4,'acTL'))throw animation();
  if(tag(b,i+4,'IDAT'))data=true;
  if(tag(b,i+4,'IEND')){if(n!==0)throw damaged();ended=true;break;}
  i+=n+12;
 }
 if(!data||!ended)throw damaged();
 return dim;
}
const sof=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
function jpeg(b,d){
 let dim=null,i=2;
 while(i<b.length){
  if(b[i++]!==255)throw damaged();while(i<b.length&&b[i]===255)i++;
  if(i>=b.length)throw damaged();
  const mark=b[i++];
  if(mark===0x01)continue;
  if(mark===0||mark===0xd8||mark===0xd9||mark>=0xd0&&mark<=0xd7||i+2>b.length)throw damaged();
  const len=d.getUint16(i);if(len<2||len>b.length-i)throw damaged();
  if(sof.has(mark)){
   if(dim||len<8)throw damaged();
   dim=dimensions(d.getUint16(i+5),d.getUint16(i+3));
  }
  if(mark===0xda){ // scan begins; require a complete end marker and let the
   // native decoder verify compressed data. No EXIF pixel transformation.
   if(!dim||len<6)throw damaged();
   for(let j=i+len;j+1<b.length;j++)if(b[j]===255&&b[j+1]===0xd9)return dim;
   throw damaged();
  }
  i+=len;
 }
 throw damaged();
}
const u24=(b,i)=>b[i]+256*b[i+1]+65536*b[i+2];
function webp(b,d){
 if(b.length<12||d.getUint32(4,true)!==b.length-8)throw damaged();
 let extended=null,frame=null;
 for(let i=12;i<b.length;){
  if(i+8>b.length)throw damaged();
  const n=d.getUint32(i+4,true),p=i+8,end=p+n+(n%2);
  if(end>b.length)throw damaged();
  if(tag(b,i,'ANIM')||tag(b,i,'ANMF'))throw animation();
  if(tag(b,i,'VP8X')){
   if(i!==12||n!==10||extended)throw damaged();
   if(b[p]&2)throw animation();
   extended=dimensions(u24(b,p+4)+1,u24(b,p+7)+1);
  }else if(tag(b,i,'VP8 ')){
   if(frame||n<10||b[p]&1||b[p+3]!==0x9d||b[p+4]!==0x01||b[p+5]!==0x2a)throw damaged();
   frame=dimensions(d.getUint16(p+6,true)&0x3fff,d.getUint16(p+8,true)&0x3fff);
  }else if(tag(b,i,'VP8L')){
   if(frame||n<5||b[p]!==0x2f)throw damaged();
   const bits=d.getUint32(p+1,true);if(bits>>>29)throw damaged();
   frame=dimensions((bits&0x3fff)+1,((bits>>>14)&0x3fff)+1);
  }
  i=end;
 }
 if(!frame||extended&&(extended.width!==frame.width||extended.height!==frame.height))throw damaged();
 return frame;
}
function inspectBytes(b){
 if(!(b instanceof Uint8Array)||!b.length||b.length>CAP)throw fail('size','Choose a non-empty photo no larger than 8 MB.');
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(PNG.every((v,i)=>b[i]===v))return {mime:'image/png',...png(b,d)};
 if(b[0]===255&&b[1]===216)return {mime:'image/jpeg',...jpeg(b,d)};
 if(tag(b,0,'RIFF')&&tag(b,8,'WEBP'))return {mime:'image/webp',...webp(b,d)};
 throw unsupported();
}
async function inspect(file){
 if(!file||!Number.isSafeInteger(file.size)||file.size<=0||file.size>CAP)throw fail('size','Choose a non-empty photo no larger than 8 MB.');
 const declared=file.type||'',alias=declared==='image/jpg'?'image/jpeg':declared;
 if(alias&&!supported.includes(alias)&&alias!=='application/octet-stream')throw unsupported();
 let b;try{b=new Uint8Array(await file.arrayBuffer());}catch{throw damaged();}
 const info=inspectBytes(b);
 if(supported.includes(alias)&&info.mime!==alias)throw fail('mismatch','The photo format does not match its actual image data. Choose a correctly exported JPEG, PNG or WebP.');
 return info;
}
// Bound native operations independently of a decoder/encoder that never
// settles. A late native completion is observed but cannot change the result.
const cancelled=()=>fail('cancelled','Photo preparation cancelled.');
function runPhotoTask(action,{signal,timeout=30000}={}){
 return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(cancelled());return;}
  let done=false,timer;
  const finish=(fn,value)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);fn(value);};
  const abort=()=>finish(reject,cancelled());
  signal?.addEventListener('abort',abort,{once:true});
  timer=setTimeout(()=>finish(reject,fail('timeout','Photo processing took too long. Try again with a smaller compatible copy.')),timeout);
  Promise.resolve().then(()=>{if(signal?.aborted)throw cancelled();if(done)return;return action();}).then(v=>finish(resolve,v),e=>finish(reject,e));
 });
}
// Own the decoder URL separately from the visible garment's cached preview.
// On success the caller holds an explicit lease while drawing; cancel/error
// removes the decoder source and revokes only that lease's URL.
async function openDecoded(blob,{signal,timeout=30000}={}){
 if(signal?.aborted)throw cancelled();
 const image=new root.Image(),url=root.URL.createObjectURL(blob);
 let released=false;
 const release=()=>{if(released)return;released=true;try{image.removeAttribute('src');}finally{root.URL.revokeObjectURL(url);}};
 try{
  image.src=url;
  await runPhotoTask(()=>image.decode(),{signal,timeout});
  if(signal?.aborted)throw cancelled();
  const size=dimensions(image.naturalWidth||image.width,image.naturalHeight||image.height);
  return {...size,image,release};
 }catch(e){release();throw e;}
}
// Browser's decoded, visually oriented dimensions are authoritative for
// preparation. Never apply EXIF rotation a second time.
async function browserDecode(blob,options={}){
 const lease=await openDecoded(blob,options);
 try{return {width:lease.width,height:lease.height};}finally{lease.release();}
}
async function verifyPhoto(file,{decode=browserDecode}={}){
 const info=await inspect(file);
 // Generic MIME from a file picker is not identity evidence. Normalize only
 // the MIME wrapper after identifying supported bytes; never re-encode.
 const original=file.type===info.mime?file:file.slice(0,file.size,info.mime);
 let decoded;try{decoded=await decode(original);}catch(e){if(['photo-timeout','photo-resolution','photo-cancelled'].includes(e?.code))throw e;throw damaged();}
 dimensions(decoded?.width,decoded?.height);
 return original;
}
const api={CAP,MAX_PIXELS,inspectBytes,inspect,verifyPhoto,browserDecode,openDecoded,runPhotoTask};
if(typeof module!=='undefined')module.exports=api;
else{root.WardrobePhotoInput=api;root.WardrobeStorage.verifyPhoto=verifyPhoto;}
})(globalThis);
