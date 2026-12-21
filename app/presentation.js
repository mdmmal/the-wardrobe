/* Read-only presentation of accepted cutouts. Never recrops, recolors,
 * encodes, or writes a garment. Unverified/opaque images stay contained. */
(function(root){
'use strict';
const FRAME_W=512,FRAME_H=640;
function alphaBounds(rgba,w,h){
 if(w!==FRAME_W||h!==FRAME_H||rgba?.length!==w*h*4)return null;
 let l=w,t=h,r=0,b=0,visible=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(!rgba[(y*w+x)*4+3])continue;
  visible++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);
 }
 // Preserve every nonzero alpha pixel, including halos and small details.
 // Decline extreme or nontransparent images instead of magnifying noise.
 if(visible<w*h*.01||visible>w*h*.95||l>=r||t>=b||l===0||t===0||r===w||b===h)return null;
 return {x:l,y:t,width:r-l,height:b-t};
}
function inset(role,context){
 if(context==='closet')return .075;
 if(['top','bottom','layer','midlayer'].includes(role))return .055;
 if(role==='shoes'||role==='bag')return .10;
 return .17;
}
function fit(bounds,width,height,pad=.075){
 const {x,y,width:bw,height:bh}=bounds||{};
 if(![x,y,bw,bh,width,height,pad].every(Number.isFinite)||x<0||y<0||bw<=0||bh<=0||x+bw>FRAME_W||y+bh>FRAME_H||width<=0||height<=0||pad<0||pad>=.5)return null;
 const scale=Math.min(width*(1-2*pad)/bw,height*(1-2*pad)/bh);
 return {left:(width-bw*scale)/2-x*scale,top:(height-bh*scale)/2-y*scale,width:FRAME_W*scale,height:FRAME_H*scale,scale};
}
function reset(im){
 if(!im?.dataset?.presentationFit)return;
 delete im.dataset.presentationFit;
 for(const k of ['left','top','width','height'])im.style.removeProperty(k);
}
let observer=null,active=new Map();
function hydrate(container){
 observer?.disconnect();observer=null;active=new Map();
 if(!container?.querySelectorAll||typeof root.ResizeObserver!=='function')return;
 const current=active;
 observer=new root.ResizeObserver(entries=>{
  for(const e of entries){const i=current.get(e.target);if(i)position(i);}
 });
 function position(entry){
  const {im,host,bounds,src}=entry;
  if(active!==current||!im.isConnected||im.src!==src||!im.dataset.presentationCutout)return;
  const result=fit(bounds,host.clientWidth,host.clientHeight,inset(host.dataset.presentationRole,host.dataset.presentationContext));
  if(!result){reset(im);return;}
  im.dataset.presentationFit='true';
  for(const k of ['left','top','width','height'])im.style[k]=result[k]+'px';
 }
 for(const im of container.querySelectorAll('img[data-presentation-cutout]')){
  const host=im.parentElement;
  function read(){
   if(active!==current||!im.isConnected||!im.dataset.presentationCutout)return;
   reset(im);observer?.unobserve(host);current.delete(host);
   if(im.naturalWidth!==FRAME_W||im.naturalHeight!==FRAME_H)return;
   const canvas=root.document.createElement('canvas');
   try{
    canvas.width=FRAME_W;canvas.height=FRAME_H;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
    const bounds=alphaBounds(ctx.getImageData(0,0,FRAME_W,FRAME_H).data,FRAME_W,FRAME_H);
    if(!bounds)return;
    const entry={im,host,bounds,src:im.src};current.set(host,entry);observer.observe(host);position(entry);
   }catch{/* Contained original/derivative remains visible. */}
   finally{canvas.width=canvas.height=1;}
  }
  im.addEventListener('load',read);
  if(im.complete&&im.naturalWidth)read();
 }
}
const api={alphaBounds,inset,fit,hydrate,reset};
if(typeof module!=='undefined')module.exports=api;else root.WardrobePresentation=api;
})(globalThis);
