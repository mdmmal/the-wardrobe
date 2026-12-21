// Experimental local saliency inference. NOT semantic garment recognition.
// Fixed 320x320 opaque RGB input, returned mask in the same normalized space.
// Consumers must project it back to the original aspect and explicitly review.
import {SIDE} from './pin.mjs';
const N=SIDE*SIDE;
export function inputTensor(rgba){
 if(!(rgba instanceof Uint8ClampedArray)||rgba.length!==4*N)throw Error('Expected complete 320x320 RGBA photo');
 let peak=0;
 for(let i=0;i<rgba.length;i+=4){if(rgba[i+3]!==255)throw Error('Opaque photo required for this experiment');peak=Math.max(peak,rgba[i],rgba[i+1],rgba[i+2]);}
 const mean=[.485,.456,.406],std=[.229,.224,.225],out=new Float32Array(3*N);
 for(let i=0;i<N;i++)for(let ch=0;ch<3;ch++)out[ch*N+i]=(rgba[i*4+ch]/(peak||255)-mean[ch])/std[ch];
 return out;
}
function componentInfo(mask,threshold,visit=null,diagonal=false){
 const seen=new Uint8Array(N),q=new Int32Array(N),components=[];
 for(let start=0;start<N;start++){
  if(seen[start]||mask[start]<threshold)continue;
  let head=0,end=1,left=SIDE,top=SIDE,right=-1,bottom=-1,peak=0;seen[start]=1;q[0]=start;
  while(head<end){
   const i=q[head++],x=i%SIDE,y=Math.floor(i/SIDE);
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);peak=Math.max(peak,mask[i]);
   const add=j=>{if(!seen[j]&&mask[j]>=threshold){seen[j]=1;q[end++]=j;}};
   if(x>0)add(i-1);if(x<SIDE-1)add(i+1);if(y>0)add(i-SIDE);if(y<SIDE-1)add(i+SIDE);
   if(diagonal){if(y>0){if(x>0)add(i-SIDE-1);if(x<SIDE-1)add(i-SIDE+1);}if(y<SIDE-1){if(x>0)add(i+SIDE-1);if(x<SIDE-1)add(i+SIDE+1);}}
  }
  const component={size:end,bounds:[left,top,right+1,bottom+1]};
  if(visit)visit(component,peak,q);else components.push(component);
 }
 return components.sort((a,b)=>b.size-a.size);
}
// Bounded mask-only repair. Never erode an attached silhouette, fill a hole,
// suppress a strong disconnected prediction, or choose between large objects.
// Protect the entire accepted envelope (including space between a shoe pair).
// Inspect weak support at .40 with diagonal connectivity, so even a weak
// connection to a garment prevents removal. Thresholds are conservative
// engineering limits, not calibrated model probabilities or proof of fabric.
function refineDetached(mask,significant,first){
 const envelope=[SIDE,SIDE,0,0],pad=12;
 for(const {bounds:[l,t,r,b]} of significant){
  envelope[0]=Math.min(envelope[0],l);envelope[1]=Math.min(envelope[1],t);
  envelope[2]=Math.max(envelope[2],r);envelope[3]=Math.max(envelope[3],b);
 }
 const single=Math.min(24,Math.floor(first.size*.003)),budget=Math.min(64,Math.floor(first.size*.005));
 let total=0,count=0;const candidates=[];
 componentInfo(mask,.40,({size,bounds:[l,t,r,b]},peak,q)=>{
  if(size>single||peak<.50||peak>.59)return;
  if(!(r+pad<=envelope[0]||b+pad<=envelope[1]||l-pad>=envelope[2]||t-pad>=envelope[3]))return;
  total+=size;count++;
  if(total<=budget&&count<=8)candidates.push(q.slice(0,size));
 },true);
 if(total>budget||count>8)return {ok:false,reason:'Too many detached uncertain mask regions'};
 for(const indices of candidates)for(const i of indices)mask[i]=0;
 return {ok:true,refinedPixels:total};
}
export function assessMask(raw,{allowPair=false}={}){
 const fail=reason=>({ok:false,reason});
 if(!(raw instanceof Float32Array)||raw.length!==N)return fail('Invalid mask size');
 let peak=0,low=1;
 for(const v of raw){if(!Number.isFinite(v)||v<-.001||v>1.001)return fail('Invalid mask values');peak=Math.max(peak,v);low=Math.min(low,v);}
 // Raw magnitude check BEFORE min/max scaling: scaling blank noise can give
 // the appearance of a strong object. These limits are empirical guardrails,
 // not calibrated certainty and not proof the foreground is a garment.
 if(peak<.70||peak-low<.55)return fail('No sufficiently distinct foreground');
 const mask=Float32Array.from(raw,v=>Math.max(0,Math.min(1,(v-low)/(peak-low))));
 const cs=componentInfo(mask,.5),first=cs[0],second=cs[1];
 if(!first||first.size/N<.025)return fail('Foreground too small');
 const significant=cs.filter(c=>c.size>Math.max(32,first.size*.035));
 if(significant.length>1&&(!allowPair||significant.length!==2||second.size<first.size*.38))return fail('Separate competing foreground objects');
 // Never remove significant regions or select a garment by color.
 // If a significant region reaches the boundary, the original may be clipped.
 for(const c of significant){const [l,t,r,b]=c.bounds;if(l<3||t<3||r>SIDE-3||b>SIDE-3)return fail('Foreground touches photo edge');}
 // Repair only after competing-object and major edge checks. All quality
 // gates still run after repair, so a clipped/unstable item cannot be forced.
 const refined=refineDetached(mask,significant,first);if(!refined.ok)return refined;
 let loCount=0,midCount=0,hiCount=0,l=SIDE,t=SIDE,r=0,b=0;
 for(let i=0;i<N;i++){const v=mask[i];if(v>=.40)loCount++;if(v>=.60)hiCount++;if(v>=.50){midCount++;const x=i%SIDE,y=Math.floor(i/SIDE);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}}
 if(midCount/N>.82||loCount/N>.88)return fail('Too little background remains');
 if(l<2||t<2||r>SIDE-2||b>SIDE-2)return fail('Foreground reaches photo edge');
 if(hiCount/Math.max(1,loCount)<.86)return fail('Foreground boundary unstable');
 return {ok:true,mask,bounds:[l,t,r,b],area:midCount/N,componentCount:significant.length,refinedPixels:refined.refinedPixels};
}
export function maskMetrics(raw,truth){
 if(raw.length!==N||truth.length!==N)throw Error('Mismatched mask');
 let tp=0,fp=0,fn=0;
 for(let i=0;i<N;i++){const a=raw[i]>=.5,b=truth[i]>127;if(a&&b)tp++;else if(a)fp++;else if(b)fn++;}
 const round=v=>Math.round(v*10000)/10000;
 return {iou:round(tp/(tp+fp+fn||1)),recall:round(tp/(tp+fn||1)),precision:round(tp/(tp+fp||1))};
}
// The original image is never modified. Use original-aspect source pixels,
// projecting the fixed-size mask by bilinear interpolation. Preserve RGB of
// retained pixels exactly, zero only removed pixels. Use in a separate preview.
export function renderCutout(source,w,h,mask){
 if(!(source instanceof Uint8ClampedArray)||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>512*640||source.length!==w*h*4||mask.length!==N)throw Error('Invalid bounded preview');
 const pixels=new Uint8ClampedArray(source);let l=w,t=h,r=0,b=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=Math.max(0,Math.min(SIDE-1,(x+.5)*SIDE/w-.5)),sy=Math.max(0,Math.min(SIDE-1,(y+.5)*SIDE/h-.5));
  const x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(x0+1,SIDE-1),y1=Math.min(y0+1,SIDE-1),dx=sx-x0,dy=sy-y0;
  const a=mask[y0*SIDE+x0]*(1-dx)+mask[y0*SIDE+x1]*dx,z=mask[y1*SIDE+x0]*(1-dx)+mask[y1*SIDE+x1]*dx;
  const i=(y*w+x)*4;
  if(a*(1-dy)+z*dy<.5){pixels.fill(0,i,i+4);continue;}
  if(source[i+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
 }
 if(r<=l||b<=t)throw Error('No retained foreground');
 return {pixels,bounds:[l,t,r,b]};
}

// Model-mask crop proposal in original-photo percentages. Outward rounding and
// generous independent margins; no pixel removal, no semantic claim.
// Mask is the stretched full photo (no letterbox), so coordinate fractions
// map to original dimensions without changing its aspect ratio.
export function cropProposal(assessment){
 if(!assessment?.ok||!Array.isArray(assessment.bounds)||assessment.bounds.length!==4)return {ok:false,reason:'No reviewed foreground envelope'};
 const [l,t,r,b]=assessment.bounds;
 if(![l,t,r,b].every(Number.isInteger)||l<0||t<0||r>SIDE||b>SIDE||l>=r||t>=b)return {ok:false,reason:'Invalid envelope'};
 const mx=Math.max(SIDE*.08,(r-l)*.12),my=Math.max(SIDE*.08,(b-t)*.12);
 const trim=x=>Math.max(0,Math.min(45,Math.floor(100*x/SIDE)));
 const edges=[trim(l-mx),trim(t-my),trim(SIDE-r-mx),trim(SIDE-b-my)];
 return edges.some(e=>e>=3)?{ok:true,edges}:{ok:false,reason:'Already closely framed'};
}
