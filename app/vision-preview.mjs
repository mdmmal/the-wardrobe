// Loaded only from the verified, versioned same-origin model pack.
// Inference and mask projection share the exact selected rotated rectangle.
import {ForegroundClient} from './client.mjs';
import {cropProposal as localCropProposal,renderCutout} from './foreground.mjs';
export {ForegroundClient};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function validEdges(edges){return Array.isArray(edges)&&edges.length===4&&edges.every(x=>Number.isInteger(x)&&x>=0&&x<=90)&&edges[0]+edges[2]<=90&&edges[1]+edges[3]<=90;}
function region(image,view){
 const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
 if(!view||view.version!==1||!Number.isInteger(view.turn)||view.turn<0||view.turn>3||!validEdges(view.edges)||!Number.isFinite(iw)||!Number.isFinite(ih)||iw<=0||ih<=0)throw Error('Invalid selected photo region');
 const turn=view.turn,rw=turn%2?ih:iw,rh=turn%2?iw:ih,[l,t,r,b]=view.edges;
 return {iw,ih,turn,x:rw*l/100,y:rh*t/100,cw:rw*(100-l-r)/100,ch:rh*(100-t-b)/100};
}
function rotatedRegion(image,g,w,h){
 const {iw,ih,turn,x,y,cw,ch}=g,c=canvas(w,h),ctx=c.getContext('2d');
 ctx.scale(w/cw,h/ch);ctx.translate(-x,-y);
 if(turn===1){ctx.translate(ih,0);ctx.rotate(Math.PI/2);}
 if(turn===2){ctx.translate(iw,ih);ctx.rotate(Math.PI);}
 if(turn===3){ctx.translate(0,iw);ctx.rotate(-Math.PI/2);}
 ctx.drawImage(image,0,0);return c;
}
export async function analyze(client,image,view,allowPair){
 const c=rotatedRegion(image,region(image,view),320,320);
 try{return await client.run(c.getContext('2d').getImageData(0,0,320,320).data,{allowPair});}
 finally{c.width=c.height=1;}
}
// Transform relative trims into the original ROTATED photo's percentages.
// Round towards the outside to retain the proposed foreground/margins.
// Never broaden an intentional crop or exceed representable geometry.
export function cropProposal(assessment,view){
 if(!view||!validEdges(view.edges))return {ok:false,reason:'Invalid selected region'};
 const local=localCropProposal(assessment);if(!local.ok)return local;
 const [l,t,r,b]=view.edges,available=[100-l-r,100-t-b,100-l-r,100-t-b];
 const edges=view.edges.map((e,i)=>e+Math.floor(local.edges[i]*available[i]/100));
 if(!validEdges(edges))return {ok:false,reason:'Selected crop is too tight for further trimming'};
 return edges.some((e,i)=>e!==view.edges[i])?{ok:true,edges}:{ok:false,reason:'Already closely framed'};
}
export function previews(image,view,mask){
 const g=region(image,view),scale=Math.min(460/g.cw,588/g.ch);
 const w=Math.max(1,Math.round(g.cw*scale)),h=Math.max(1,Math.round(g.ch*scale));
 const src=rotatedRegion(image,g,w,h),cut=canvas(w,h),frame=canvas(512,640),review=canvas(512,640);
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
