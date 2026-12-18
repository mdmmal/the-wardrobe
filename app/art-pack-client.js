/* Lazy, version-pinned approved-art loader. No generated outfits or user data
 * leave the browser. Missing/invalid static files fail closed. */
(function(root){
'use strict';
const A=root.WardrobeArtPack, MAX=6*1024*1024;
function browserClient(index){
 const cache=new Map(),pending=new Map();let chain=Promise.resolve();
 const getCase=key=>{const m=/^pack:([a-f0-9]{64}):([a-z0-9-]+)$/.exec(key||''),pack=m&&index.get(m[1]);return pack&&Object.hasOwn(pack.cases,m[2])?{pack,id:m[2]}:null;};
 async function decode(pack,p){
  if(!root.crypto?.subtle)throw Error('Secure connection required');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  let bytes;
  try{
   const res=await fetch(new URL('art-packs/'+pack.packId+'/'+p.path,document.baseURI),{credentials:'same-origin',redirect:'error',cache:'no-store',signal:controller.signal});
   if(!res.ok||Number(res.headers.get('content-length'))>MAX)throw Error('Art download unavailable');
   const reader=res.body.getReader(),chunks=[];let size=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();throw Error('Art file too large');}chunks.push(value);}}finally{reader.releaseLock();}
   bytes=new Uint8Array(size);let offset=0;for(const b of chunks){bytes.set(b,offset);offset+=b.length;}
  }finally{clearTimeout(timer);}
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(digest!==p.sha256)throw Error('Art checksum mismatch');
  const uri=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
  try{return await new Promise((ok,no)=>{const im=new Image(),timeout=setTimeout(()=>no(Error('Art decode timed out')),10000);im.onload=()=>{clearTimeout(timeout);im.naturalWidth===p.width&&im.naturalHeight===p.height?ok(im):no(Error('Art dimensions mismatch'));};im.onerror=()=>{clearTimeout(timeout);no(Error('Art decode failed'));};im.src=uri;});}
  finally{URL.revokeObjectURL(uri);}
 }
 async function composeFrame({pack,id}){
  const images={},master=await decode(pack,{...pack.pose,width:A.POSE.canvas[0],height:A.POSE.canvas[1]});
  for(const part of A.needed(pack.cases[id]))images[part]=await decode(pack,pack.parts[part]);
  const native=document.createElement('canvas'),scratch=document.createElement('canvas'),output=document.createElement('canvas');
  [native.width,native.height]=[scratch.width,scratch.height]=A.POSE.canvas;
  output.width=660;output.height=Math.round(660*A.POSE.canvas[1]/A.POSE.canvas[0]);
  try{
   A.compose(native,scratch,pack,id,master,images);
   const c=output.getContext('2d');c.fillStyle='#e8e3d8';c.fillRect(0,0,output.width,output.height);c.drawImage(native,0,0,output.width,output.height);
   const uri=output.toDataURL('image/jpeg',.94);if(!uri.startsWith('data:image/jpeg'))throw Error('Art encode failed');return uri;
  }finally{for(const cv of [native,scratch,output])cv.width=cv.height=1;}
 }
 function frame(key,node){
  const selected=getCase(key);if(!selected)return Promise.reject(Error('Unsupported illustration'));
  if(cache.has(key)){const uri=cache.get(key);cache.delete(key);cache.set(key,uri);return Promise.resolve(uri);}
  if(pending.has(key)){const entry=pending.get(key);entry.nodes.push(node);return entry.promise;}
  if(pending.size>=4)return Promise.reject(Error('Illustration queue busy'));
  const entry={nodes:[node],promise:null};
  entry.promise=chain.then(async()=>{
   if(entry.nodes.every(n=>!n.isConnected))throw Error('Obsolete illustration');
   const uri=await composeFrame(selected);cache.set(key,uri);while(cache.size>4)cache.delete(cache.keys().next().value);return uri;
  }).finally(()=>pending.delete(key));
  chain=entry.promise.catch(()=>{});pending.set(key,entry);return entry.promise;
 }
 function hydrate(node=document){
  for(const view of node.querySelectorAll('[data-art-pack-key]')){
   if(view.dataset.renderMode!=='idle')continue;
   const key=view.dataset.artPackKey;view.dataset.renderMode='loading';
   frame(key,view).then(uri=>{
    if(!view.isConnected||view.dataset.artPackKey!==key)return;
    const im=new Image();im.className=view.dataset.imageClass||'';im.alt=view.dataset.imageAlt||'Illustrated outfit approximation';im.src=uri;
    view.replaceChildren(im);view.dataset.renderMode='composed';
   },()=>{if(view.isConnected&&view.dataset.artPackKey===key){view.dataset.renderMode='unavailable';view.textContent='Illustration unavailable. Original-photo layout is unchanged.';}});
  }
 }
 return {hydrate};
}
root.WardrobeArtPackClient={browserClient};
})(globalThis);
