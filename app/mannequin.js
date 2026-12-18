/* Versioned, bounded native-canvas compositor. The assets are prepared from
 * v0.9 at build time; no runtime Path2D, AI, or generated whole outfits. */
(function(root){
 const partsFor=key=>{
  if(typeof key!=='string'||!/^(runner|loafer)-[01]-[01]$/.test(key))return null;
  const [shoe,layer,cap]=key.split('-');
  return [layer==='1'?'bodyLayer':'body',shoe,'denim',layer==='1'?'teeLayer':'tee',...(layer==='1'?['jacketCut','jacket']:[]),...(cap==='1'?['cap']:[])];
 };
 function compose(canvas,key,pack,images){
  const parts=partsFor(key);if(!parts||canvas.width!==pack.canvas[0]||canvas.height!==pack.canvas[1])throw Error('Unsupported illustration');
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const id of parts){
   const p=pack.layers[id],im=images[id];if(!p||!im)throw Error('Missing illustration layer');
   ctx.globalCompositeOperation=id==='jacketCut'?'destination-out':'source-over';
   ctx.drawImage(im,p.x,p.y);
  }
  ctx.globalCompositeOperation='source-over';return canvas;
 }
 function browserClient(pack){
  const images=new Map(),cache=new Map();let chain=Promise.resolve();
  function image(id){
   if(!images.has(id))images.set(id,new Promise((resolve,reject)=>{const p=pack.layers[id];if(!p)return reject(Error('Unknown layer'));const im=new Image();im.onload=()=>im.naturalWidth===p.width&&im.naturalHeight===p.height?resolve(im):reject(Error('Invalid layer dimensions'));im.onerror=()=>reject(Error('Layer failed'));im.src=p.src;}));
   return images.get(id);
  }
  function frame(key){
   if(!partsFor(key))return Promise.reject(Error('Unsupported illustration'));
   if(cache.has(key))return cache.get(key);
   const pending=chain.then(async()=>{
    const parts=partsFor(key),decoded=Object.fromEntries(await Promise.all(parts.map(async id=>[id,await image(id)])));
    const native=document.createElement('canvas');[native.width,native.height]=pack.canvas;
    try{
     compose(native,key,pack,decoded);
     const output=document.createElement('canvas');output.width=660;output.height=Math.round(660*native.height/native.width);
     const c=output.getContext('2d');c.fillStyle='#e8e3d8';c.fillRect(0,0,output.width,output.height);c.drawImage(native,0,0,output.width,output.height);
     try {const uri=output.toDataURL('image/jpeg',.94);if(!uri.startsWith('data:image/jpeg'))throw Error('Canvas encode failed');return uri;}
     finally{output.width=output.height=1;}
    }finally{native.width=native.height=1;}
   });
   chain=pending.catch(()=>{});cache.set(key,pending);pending.catch(()=>cache.delete(key));return pending;
  }
  function hydrate(node=document){
   for(const im of node.querySelectorAll('img[data-mannequin-key]')){
    if(im.dataset.renderMode!=='fallback')continue;const key=im.dataset.mannequinKey;
    im.dataset.renderMode='preparing';
    frame(key).then(uri=>{if(im.isConnected&&im.dataset.mannequinKey===key){im.src=uri;im.dataset.renderMode='composed';}},()=>{if(im.isConnected)im.dataset.renderMode='fallback-only';});
   }
  }
  return {frame,hydrate};
 }
 const api={partsFor,compose,browserClient};
 if(typeof module!=='undefined')module.exports=api;else root.WardrobeMannequin=api;
})(typeof globalThis!=='undefined'?globalThis:this);
