// Loaded only from the verified, versioned same-origin model pack.
// The full rotated original is used rather than a possibly clipped draft.
import {ForegroundClient} from './client.mjs';
import {cropProposal,renderCutout} from './foreground.mjs';
export {ForegroundClient};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function rotated(image,turn,w,h){
 const c=canvas(w,h),ctx=c.getContext('2d'),iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
 ctx.scale(w/(turn%2?ih:iw),h/(turn%2?iw:ih));
 if(turn===1){ctx.translate(ih,0);ctx.rotate(Math.PI/2);}
 if(turn===2){ctx.translate(iw,ih);ctx.rotate(Math.PI);}
 if(turn===3){ctx.translate(0,iw);ctx.rotate(-Math.PI/2);}
 ctx.drawImage(image,0,0);return c;
}
export async function analyze(client,image,turn,allowPair){
 const c=rotated(image,turn,320,320);
 try{return await client.run(c.getContext('2d').getImageData(0,0,320,320).data,{allowPair});}
 finally{c.width=c.height=1;}
}
export {cropProposal};
export function previews(image,turn,mask){
 const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
 const rw=turn%2?ih:iw,rh=turn%2?iw:ih,scale=Math.min(460/rw,588/rh);
 const w=Math.max(1,Math.round(rw*scale)),h=Math.max(1,Math.round(rh*scale));
 const src=rotated(image,turn,w,h),cut=canvas(w,h),frame=canvas(512,640),review=canvas(512,640);
 try{
  const original=src.getContext('2d').getImageData(0,0,w,h),result=renderCutout(original.data,w,h,mask);
  const out=cut.getContext('2d').createImageData(w,h);out.data.set(result.pixels);cut.getContext('2d').putImageData(out,0,0);
  const [l,t,r,b]=result.bounds,cw=r-l,ch=b-t,s=Math.min(460/cw,588/ch);
  frame.getContext('2d').drawImage(cut,l,t,cw,ch,(512-cw*s)/2,(640-ch*s)/2,cw*s,ch*s);
  for(let i=0;i<original.data.length;i+=4)if(original.data[i+3]&&result.pixels[i+3]===0){
   original.data[i]=Math.round(original.data[i]*.35+255*.65);original.data[i+1]=Math.round(original.data[i+1]*.35+54*.65);original.data[i+2]=Math.round(original.data[i+2]*.35+104*.65);
  }
  src.getContext('2d').putImageData(original,0,0);review.getContext('2d').drawImage(src,(512-w)/2,(640-h)/2);
  return {frame,review};
 }finally{src.width=src.height=cut.width=cut.height=1;}
}
