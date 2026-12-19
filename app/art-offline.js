/* Explicit, version-pinned static PNG storage. Separate from shell worker and
 * wardrobe IndexedDB. No record, photo, URL query, or arbitrary request enters it. */
(function(root){
'use strict';
const MAX_FILE=6*1024*1024,MAX_PACK=32*1024*1024,MAX_PACKS=3;
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const pngMagic=[137,80,78,71,13,10,26,10];
function files(pack){return [{...pack.pose,width:pack.pose.canvas[0],height:pack.pose.canvas[1]},...Object.values(pack.parts)];}
// Storage accessors may throw in private/opaque embedded contexts. Do not block app boot.
const safely=fn=>{try{return fn();}catch{return undefined;}};
function manager(index,{base=safely(()=>root.document?.baseURI),cacheStorage=safely(()=>root.caches),locks=safely(()=>root.navigator?.locks),fetcher=safely(()=>root.fetch?.bind(root)),crypto=safely(()=>root.crypto),secure=safely(()=>root.isSecureContext),ResponseClass=safely(()=>root.Response)}={}){
 const resolved=safely(()=>new URL('./',base)),scope=resolved||new URL('https://invalid.invalid/'),supportedOrigin=!!resolved&&['https:','http:'].includes(resolved.protocol),prefix='wardrobe-art:v1:'+scope.href+':',lockName=prefix+'mutation';
 const canRead=!!(supportedOrigin&&secure&&cacheStorage&&crypto?.subtle),canWrite=!!(canRead&&locks?.request&&ResponseClass);
 const name=id=>prefix+id;
 function pack(id){const p=index.get(id);if(!hash(id)||!p||p.packId!==id)throw Error('Artwork version is not in this app.');return p;}
 function part(p,path){return files(p).find(f=>f.path===path);}
 function fileURL(p,f){
  if(!hash(p.packId)||!(f.path==='master.png'||/^assets\/[a-z0-9][a-z0-9-]{0,95}\.png$/.test(f.path)))throw Error('Unsupported art path.');
  return new URL('art-packs/'+p.packId+'/'+f.path,scope).href;
 }
 // Cancellation is best-effort cleanup, not a gate to rejection. A
 // producer/tee branch can leave its cancel promise pending indefinitely.
 function abandonBody(body){try{Promise.resolve(body?.cancel()).catch(()=>{});}catch{/* preserve the original failure */}}
 async function bounded(response){
  if(!response||response.status!==200||response.redirected||Number(response.headers.get('content-length'))>MAX_FILE||!response.body){abandonBody(response?.body);throw Error('Art download unavailable.');}
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_FILE)throw Error('Art file too large.');chunks.push(value);}}
  catch(e){abandonBody(reader);throw e;}
  finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return bytes;
 }
 async function checked(response,p,f){
  const bytes=await bounded(response);
  if(bytes.length<33||!pngMagic.every((x,i)=>bytes[i]===x)||String.fromCharCode(...bytes.subarray(12,16))!=='IHDR'||bytes[24]!==8||bytes[25]!==6)throw Error('Art file is not an RGBA PNG.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(view.getUint32(16)!==f.width||view.getUint32(20)!==f.height)throw Error('Art dimensions mismatch.');
  if(hex(await crypto.subtle.digest('SHA-256',bytes))!==f.sha256)throw Error('Art checksum mismatch.');
  return bytes;
 }
 async function fromCache(cache,p,f){
  if(!cache)return null;
  try{const res=await cache.match(fileURL(p,f));return res?await checked(res,p,f):null;}catch{return null;}
 }
 async function network(p,f){
  if(!supportedOrigin||!secure||!crypto?.subtle||!fetcher)throw Error('Secure connection required for artwork.');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000),url=fileURL(p,f);
  try{const res=await fetcher(url,{credentials:'same-origin',redirect:'error',cache:'no-store',signal:controller.signal});
   if(res.url&&res.url!==url){abandonBody(res.body);throw Error('Unexpected art response URL.');}
   return await checked(res,p,f);
  }catch(e){controller.abort();throw e;}finally{clearTimeout(timer);}
 }
 async function retained(){
  if(!canRead)return [];
  return (await cacheStorage.keys()).filter(k=>k.startsWith(prefix)&&hash(k.slice(prefix.length))).map(k=>k.slice(prefix.length)).sort();
 }
 async function existing(id){
  if(!canRead||!(await retained()).includes(id))return null;
  return {match:url=>cacheStorage.match(url,{cacheName:name(id)})};
 }
 // Renderer reads verified bytes without making a persistent download; any
 // missing/corrupt cached file can fall back online, never becomes trusted.
 async function read(id,path){
  const p=pack(id),f=part(p,path);if(!f)throw Error('Artwork file is not in the approved manifest.');
  let cache=null;try{cache=await existing(id);}catch{/* storage unavailable; online works */}
  return (await fromCache(cache,p,f))||network(p,f);
 }
 async function inspectPack(id){
  const p=pack(id),all=files(p),cache=await existing(id);let count=0,bytes=0;
  if(cache)for(const f of all){const b=await fromCache(cache,p,f);if(b){count++;bytes+=b.byteLength;}}
  return {id,total:all.length,count,bytes,ready:count===all.length&&bytes<=MAX_PACK,retained:!!cache};
 }
 async function inspect(){
  const ids=await retained(),current=[];
  for(const id of index.keys())current.push(await inspectPack(id));
  return {current,older:ids.filter(id=>!index.has(id)),canRead,canWrite,retained:ids.length,maxPacks:MAX_PACKS};
 }
 async function download(id,progress=()=>{}){
  const p=pack(id);if(!canWrite)throw Error('Offline artwork storage is unavailable in this browser. Online artwork still works.');
  return locks.request(lockName,{mode:'exclusive'},async()=>{
   const ids=await retained();if(!ids.includes(id)&&ids.length>=MAX_PACKS)throw Error('Three artwork versions are already retained. Remove a saved version before downloading.');
   const cache=await cacheStorage.open(name(id)),all=files(p);let count=0,bytes=0;
   // Do not trust a completion flag: validate each file before resuming.
   progress({count,total:all.length,bytes});
   for(const f of all){
    let b=await fromCache(cache,p,f),cached=!!b;
    if(!b)b=await network(p,f);
    if(bytes+b.byteLength>MAX_PACK)throw Error('Artwork exceeds the 32 MiB pack limit.');
    if(!cached){
     try{await cache.put(fileURL(p,f),new ResponseClass(b,{status:200,headers:{'Content-Type':'image/png'}}));}
     catch{throw Error('Artwork storage failed. Free browser space and repair the download.');}
    }
    bytes+=b.byteLength;count++;progress({count,total:all.length,bytes});
   }
   const result=await inspectPack(id);
   if(!result.ready)throw Error('Some artwork did not remain saved. Repair when connected.');
   return result;
  });
 }
 async function remove(id){
  if(!canWrite||!hash(id))throw Error('Offline artwork storage is unavailable.');
  return locks.request(lockName,{mode:'exclusive'},async()=>{
   if(!(await retained()).includes(id))return false;
   return cacheStorage.delete(name(id));
  });
 }
 return {read,inspect,inspectPack,download,remove,canRead,canWrite};
}
const api={manager,MAX_FILE,MAX_PACK,MAX_PACKS,files};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeArtOffline=api;
})(globalThis);
