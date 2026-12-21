/* Local reversible framing. Only the display derivative changes; the caller
 * keeps the verified original blob, including its original encoding. */
(function(root){
'use strict';
const Input=root.WardrobePhotoInput||(typeof require==='function'?require('./photo-input.js'):null);
const WIDTH=512,HEIGHT=640,PAD=26,CAP=2*1024*1024,BACKGROUND='plain-border-v1',LEARNED='u2netp-309c8469-v1';
const backgrounds=[BACKGROUND,LEARNED];
const initial=()=>({version:1,turn:0,edges:[0,0,0,0]}); // left, top, right, bottom, %
function validGeometry(v){
 return !!v&&v.version===1&&Number.isInteger(v.turn)&&v.turn>=0&&v.turn<4&&Array.isArray(v.edges)&&v.edges.length===4&&v.edges.every(n=>Number.isInteger(n)&&n>=0&&n<=90)&&v.edges[0]+v.edges[2]<=90&&v.edges[1]+v.edges[3]<=90&&(v.background===undefined||backgrounds.includes(v.background));
}
const geometry=v=>({version:1,turn:v.turn,edges:[...v.edges],...(backgrounds.includes(v.background)?{background:v.background}:{})});
const plainGeometry=v=>{const g=geometry(v);delete g.background;return g;};
const validViewShape=v=>validGeometry(v)&&Object.keys(v).sort().join(',')===(backgrounds.includes(v.background)?'background,edges,image,turn,version':'edges,image,turn,version');
function validView(v,original){
 return v===undefined||validViewShape(v)&&original instanceof Blob&&original.size>0&&v.image instanceof Blob&&v.image.type==='image/png'&&v.image.size>0&&v.image.size<=CAP;
}
function rotate(v,clockwise=true){
 if(!validGeometry(v))throw Error('Invalid framing.');
 const [l,t,r,b]=v.edges;
 return {...plainGeometry(v),turn:(v.turn+(clockwise?1:3))%4,edges:clockwise?[b,l,t,r]:[t,r,b,l]};
}
function trim(v,i,value){
 if(!validGeometry(v)||!Number.isInteger(i)||i<0||i>3||!Number.isFinite(value))throw Error('Invalid framing.');
 const next=plainGeometry(v);next.edges[i]=Math.max(0,Math.min(90-next.edges[(i+2)%4],Math.round(value)));return next;
}
// Direct crop gestures use the same whole-percentage, rotated coordinates
// as the persisted v1 framing. No pixels or metadata change during a drag.
function dragCrop(v,handle,dx,dy){
 if(!validGeometry(v)||v.background||!['move','n','s','w','e','nw','ne','sw','se'].includes(handle)||!Number.isFinite(dx)||!Number.isFinite(dy))throw Error('Invalid crop gesture.');
 const [l,t,r,b]=v.edges,clamp=(n,a,z)=>Math.max(a,Math.min(z,Math.round(n)));
 let edges=[l,t,r,b];
 if(handle==='move'){
  const x=clamp(dx,-l,r),y=clamp(dy,-t,b);
  edges=[l+x,t+y,r-x,b-y];
 }else{
  if(handle.includes('w'))edges[0]=clamp(l+dx,0,90-r);
  if(handle.includes('n'))edges[1]=clamp(t+dy,0,90-b);
  if(handle.includes('e'))edges[2]=clamp(r-dx,0,90-l);
  if(handle.includes('s'))edges[3]=clamp(b-dy,0,90-t);
 }
 return {...plainGeometry(v),edges};
}
function drawCropSource(canvas,image,v){
 const {w,h,rw,rh}=frameMapping(image,v),scale=Math.min(1,768/Math.max(rw,rh));
 canvas.width=Math.max(1,Math.round(rw*scale));canvas.height=Math.max(1,Math.round(rh*scale));
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Crop source unavailable.');
 ctx.save();try{ctx.scale(canvas.width/rw,canvas.height/rh);
 if(v.turn===1){ctx.translate(h,0);ctx.rotate(Math.PI/2);}
 if(v.turn===2){ctx.translate(w,h);ctx.rotate(Math.PI);}
 if(v.turn===3){ctx.translate(0,w);ctx.rotate(-Math.PI/2);}
 ctx.drawImage(image,0,0,w,h);}finally{ctx.restore();}
 return {width:rw,height:rh};
}
function frameMapping(image,v){
 if(!validGeometry(v))throw Error('Invalid framing.');
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Photo not decoded.');
 const rw=v.turn%2?h:w,rh=v.turn%2?w:h,[l,t,r,b]=v.edges;
 const x=rw*l/100,y=rh*t/100,cw=rw*(100-l-r)/100,ch=rh*(100-t-b)/100;
 const scale=Math.min((WIDTH-2*PAD)/cw,(HEIGHT-2*PAD)/ch),dx=(WIDTH-cw*scale)/2,dy=(HEIGHT-ch*scale)/2;
 return {w,h,rw,rh,x,y,cw,ch,scale,dx,dy};
}
function draw(canvas,image,v){
 const {w,h,x,y,cw,ch,scale,dx,dy}=frameMapping(image,v);
 canvas.width=WIDTH;canvas.height=HEIGHT;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo framing unavailable.');
 ctx.save();try{ctx.beginPath();ctx.rect(dx,dy,cw*scale,ch*scale);ctx.clip();
 ctx.translate(dx-x*scale,dy-y*scale);ctx.scale(scale,scale);
 if(v.turn===1){ctx.translate(h,0);ctx.rotate(Math.PI/2);}
 if(v.turn===2){ctx.translate(w,h);ctx.rotate(Math.PI);}
 if(v.turn===3){ctx.translate(0,w);ctx.rotate(-Math.PI/2);}
 ctx.drawImage(image,0,0,w,h);}finally{ctx.restore();}
}
// Conservative deterministic background candidate. No semantic inference:
 // remove ONLY pixels reachable from the border and similar to its stable color.
 // The source is the bounded prepared frame, not the full-resolution upload.
 // Failure never changes the caller's canvas or stored original.
function isolatePixels(src,w,h,{automatic=false,allowPair=false}={}){
 const fail=reason=>({ok:false,reason});
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<24||h<24||w*h>WIDTH*HEIGHT||src.length!==w*h*4)return fail('Photo is too small or unsupported for this preview.');
 const n=w*h;let x0=w,y0=h,x1=-1,y1=-1,opaque=0;
 for(let i=0;i<n;i++)if(src[i*4+3]>=250){
  opaque++;const x=i%w,y=Math.floor(i/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
 }
 const bw=x1-x0+1,bh=y1-y0+1,area=bw*bh;
 if(bw<32||bh<32||opaque<area*.96)return fail('The photo has an irregular or transparent edge. Keep the current framing.');
 // Sample just inside all four boundaries; use per-channel medians and a
 // deliberately narrow range, not the majority color of the garment.
 const sides=[[],[],[],[]];
 for(let x=x0;x<=x1;x++){sides[0].push((y0*w+x)*4);sides[2].push((y1*w+x)*4);}
 for(let y=y0;y<=y1;y++){sides[1].push((y*w+x1)*4);sides[3].push((y*w+x0)*4);}
 const border=sides.flat(),median=c=>{const values=border.map(i=>src[i+c]).sort((a,b)=>a-b);return values[Math.floor(values.length/2)];};
 const bg=[median(0),median(1),median(2)],distance=i=>Math.max(Math.abs(src[i]-bg[0]),Math.abs(src[i+1]-bg[1]),Math.abs(src[i+2]-bg[2]));
 const distances=border.map(distance).sort((a,b)=>a-b);
 const p95=distances[Math.floor((distances.length-1)*.95)];
 if(p95>(automatic?5:19))return fail('The border has several colors or uneven lighting. Use framing instead.');
 const tolerance=Math.min(26,Math.max(10,p95+7));
 // Even a single sustained non-background run at the edge may be part of a
 // cut-off garment. Decline rather than attempt to reconstruct the missing edge.
 for(const side of sides){let mismatches=0,run=0,maxRun=0;for(const i of side){if(src[i+3]<250||distance(i)>tolerance){mismatches++;maxRun=Math.max(maxRun,++run);}else run=0;}
  if(mismatches>side.length*.02||maxRun>4)return fail('A garment or clutter may touch the edge. Leave a little space around it.');
 }
 const queue=new Int32Array(n);
 function flood(limit){
  const mask=new Uint8Array(n);let head=0,tail=0;
  function add(i){if(!mask[i]&&src[i*4+3]>=250&&distance(i*4)<=limit){mask[i]=1;queue[tail++]=i;}}
  for(const i of border)add(i/4);
  while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);if(x>x0)add(i-1);if(x<x1)add(i+1);if(y>y0)add(i-w);if(y<y1)add(i+w);}
  return {mask,tail};
 }
 const {mask,tail}=flood(tolerance),strict=flood(Math.max(4,tolerance-5));
 // A tiny tolerance adjustment should not swallow a large part of an item.
 // This catches many low-contrast white-on-white and dark-on-dark failures;
 // it cannot prove that retained pixels are a real garment.
 if(tail-strict.tail>Math.max(area*.045,(area-tail)*.12))return fail('The foreground changes too much with small color shifts. Use a contrasting background.');
 let left=w,top=h,right=-1,bottom=-1,foreground=0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const i=y*w+x;if(!mask[i]&&src[i*4+3]>8){foreground++;left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
 }
 if(tail<area*.12||foreground<area*.075||right-left<24||bottom-top<24)return fail('Could not separate a clear garment from the background.');
 const fw=right-left+1,fh=bottom-top+1;
 // Reject sparse remnants (e.g. seams of a white garment on white) or
 // highly fragmented clutter. Two major components are allowed for shoe pairs.
 if(foreground/(fw*fh)<.28)return fail('Too little solid foreground remains. Try a contrasting background.');
 let major=0,second=0;
 const seen=new Uint8Array(n);
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const seed=y*w+x;if(seen[seed]||mask[seed]||src[seed*4+3]<=8)continue;
  let head=0,end=1;queue[0]=seed;seen[seed]=1;
  const visit=i=>{if(!seen[i]&&!mask[i]&&src[i*4+3]>8){seen[i]=1;queue[end++]=i;}};
  while(head<end){const i=queue[head++],xx=i%w,yy=Math.floor(i/w);if(xx>left)visit(i-1);if(xx<right)visit(i+1);if(yy>top)visit(i-w);if(yy<bottom)visit(i+w);}
  if(end>major){second=major;major=end;}else if(end>second)second=end;
 }
 if((major+second)<foreground*.88)return fail('The foreground looks fragmented. A crop is safer.');
 // A fallback after an uncertain model must be more conservative than the
 // owner-initiated manual tool. Never let two detected objects stand in for
 // one garment. Shoes may form a comparable, nearly complete pair.
 if(automatic&&((foreground<area*.12||foreground>area*.72)||!(major>=foreground*.97||(allowPair&&second>=major*.38&&major+second>=foreground*.98))))return fail('The alternate foreground is ambiguous. Keep the current framing.');
 // Two specific ambiguity checks: a coherent subtly different region inside
 // an almost uniform removed background, and a substantial retained exterior
 // region that resembles a shaded version of the background. Neither test can
 // identify fabric or shadow semantically; refuse rather than guess.
 const neighbors=(i,visit)=>{const x=i%w,y=Math.floor(i/w);if(x>x0)visit(i-1);if(x<x1)visit(i+1);if(y>y0)visit(i-w);if(y<y1)visit(i+w);};
 function ambiguousRegion(eligible,adjacent,minimum){
  const visited=new Uint8Array(n);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const seed=y*w+x;if(visited[seed]||!eligible(seed))continue;
   let head=0,end=1,touches=false;queue[0]=seed;visited[seed]=1;
   while(head<end){const i=queue[head++];neighbors(i,j=>{if(adjacent(j))touches=true;if(!visited[j]&&eligible(j)){visited[j]=1;queue[end++]=j;}});}
   if(touches&&end>=minimum)return true;
  }
  return false;
 }
 if(p95<=1&&ambiguousRegion(i=>mask[i]&&distance(i*4)>=p95+2,i=>!mask[i]&&src[i*4+3]>8,Math.max(area*.008,foreground*.035)))return fail('A subtle color patch touches the garment and may be fabric. Use a more contrasting background.');
 const shade=i=>{if(mask[i]||src[i*4+3]<250)return false;const d0=src[i*4]-bg[0],d1=src[i*4+1]-bg[1],d2=src[i*4+2]-bg[2],d=distance(i*4);return d>tolerance&&d<=tolerance+45&&Math.max(d0,d1,d2)-Math.min(d0,d1,d2)<=10;};
 let contrast=0;for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){const i=y*w+x;if(!mask[i]&&src[i*4+3]>8&&distance(i*4)>tolerance+45)contrast++;}
 if(contrast>=foreground*.25&&ambiguousRegion(shade,i=>mask[i],Math.max(area*.012,foreground*.075)))return fail('A background-like edge may be shadow or fabric. Try more even light or keep the background.');
 // A clearly detached, small-but-visible secondary region may be clutter.
 // Two comparable components remain supported (shoe pairs). We do not
 // silently delete either region: an accessory or unusual garment may be real.
 if(second>=foreground*.02&&second<major*.15)return fail('A separate smaller object remains. Remove clutter or keep the background.');
 const pixels=new Uint8ClampedArray(src);
 for(let i=0;i<n;i++)if(mask[i]){const off=i*4;pixels[off]=pixels[off+1]=pixels[off+2]=pixels[off+3]=0;}
 return {ok:true,pixels,bounds:[left,top,fw,fh],removed:tail,foreground,background:bg,tolerance};
}
// Optional crop proposal, not segmentation or a change to the original.
// Analyze the full rotated image, never the already-trimmed/cutout preview:
// repeated suggestions cannot progressively eat into a photo. Keep the
// entire candidate envelope including any retained clutter/shadow; no
// pixels inside the proposed crop are removed. Use the same cautious
// background analysis as cutout, then add generous independent margins.
// Convert either independently derived candidate envelope to a reversible
// outward-rounded crop of the full rotated original. No segmentation is
// persisted, and the explicit preview remains the acceptance boundary.
function cropFromEnvelope(m,v,bounds){
 const [left,top,width,height]=bounds;
 const lx=(left-m.dx-2)/m.scale,ty=(top-m.dy-2)/m.scale,
  rx=(left+width-m.dx+2)/m.scale,by=(top+height-m.dy+2)/m.scale;
 const marginX=Math.max(m.rw*.08,(rx-lx)*.12),marginY=Math.max(m.rh*.08,(by-ty)*.12);
 const percent=(space,dimension)=>Math.max(0,Math.min(28,Math.floor(100*space/dimension)));
 const edges=[percent(lx-marginX,m.rw),percent(ty-marginY,m.rh),percent(m.rw-rx-marginX,m.rw),percent(m.rh-by-marginY,m.rh)];
 const view={...v,edges};
 if(!validGeometry(view))return {ok:false,reason:'Could not suggest a safe crop.'};
 if(!edges.some(n=>n>=3))return {ok:false,reason:'The photo is already closely framed. Keep the current crop or adjust the edges yourself.'};
 return {ok:true,view};
}
function suggestCrop(image,turn,scratch){
 const v={...initial(),turn},m=frameMapping(image,v);
 try{
  draw(scratch,image,v);
  const result=isolatePixels(scratch.getContext('2d').getImageData(0,0,WIDTH,HEIGHT).data,WIDTH,HEIGHT);
  return result.ok?cropFromEnvelope(m,v,result.bounds):{ok:false,reason:result.reason};
 }finally{scratch.width=scratch.height=1;}
}
// An explicitly requested second crop method for a single well-separated,
// centrally framed dark/light garment on the opposite-tone surface. Unlike
// cutout, this never removes pixels inside the crop or chooses a garment
// identity. Threshold stability and competing-component checks reject
// ambiguous cases. Edge-connected clutter may be excluded by the crop.
function contrastEnvelope(src,w,h,cutout=false){
 const fail=()=>({ok:false,reason:cutout?'No stable single high-contrast foreground with a clear border. Keep the photo or retake.':'No stable centered high-contrast shape. Adjust the edges or retake with a clearer background.'});
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<24||h<24||w*h>WIDTH*HEIGHT||src.length!==w*h*4)return fail();
 const n=w*h,tones=new Uint8Array(n);let x0=w,y0=h,x1=-1,y1=-1,opaque=0;
 for(let i=0;i<n;i++){const o=i*4;if(src[o+3]<250)continue;const x=i%w,y=Math.floor(i/w);opaque++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);tones[i]=Math.round(.2126*src[o]+.7152*src[o+1]+.0722*src[o+2]);}
 const bw=x1-x0+1,bh=y1-y0+1,area=bw*bh;
 if(bw<40||bh<40||opaque<area*.96)return fail();
 const cx=Math.floor((x0+x1)/2),cy=Math.floor((y0+y1)/2),seed=cy*w+cx;
 const middle=[];for(let y=cy-Math.max(2,Math.round(bh*.035));y<=cy+Math.max(2,Math.round(bh*.035));y++)for(let x=cx-Math.max(2,Math.round(bw*.035));x<=cx+Math.max(2,Math.round(bw*.035));x++)middle.push(tones[y*w+x]);
 const percentile=(a,p)=>a[Math.floor((a.length-1)*p)];
 middle.sort((a,b)=>a-b);
 const center=percentile(middle,.5);if(percentile(middle,.9)-percentile(middle,.1)>36)return fail();
 const sides=[[],[],[],[]];
 for(let x=x0;x<=x1;x++){sides[0].push(tones[y0*w+x]);sides[2].push(tones[y1*w+x]);}
 for(let y=y0;y<=y1;y++){sides[1].push(tones[y*w+x1]);sides[3].push(tones[y*w+x0]);}
 const border=sides.flat().sort((a,b)=>a-b),outer=percentile(border,.5),gap=outer-center;
 if(Math.abs(gap)<65)return fail();
 const dark=gap>0,opposite=v=>dark?v>center+Math.abs(gap)*.6:v<center-Math.abs(gap)*.6;
 if(border.filter(opposite).length<border.length*.72||sides.filter(a=>a.filter(opposite).length>=a.length*.6).length<3)return fail();
 const queue=new Int32Array(n);
 function connected(factor){
  const threshold=center+gap*factor;
  const eligible=i=>src[i*4+3]>=250&&(dark?tones[i]<=threshold:tones[i]>=threshold);
  const seen=new Uint8Array(n);
  function component(i){
   let head=0,end=1,l=w,t=h,r=-1,b=-1,edge=false;queue[0]=i;seen[i]=1;
   const visit=j=>{if(!seen[j]&&eligible(j)){seen[j]=1;queue[end++]=j;}};
   while(head<end){
    const j=queue[head++],x=j%w,y=Math.floor(j/w);
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
    if(x-x0<=2||x1-x<=2||y-y0<=2||y1-y<=2)edge=true;
    if(x>x0)visit(j-1);if(x<x1)visit(j+1);if(y>y0)visit(j-w);if(y<y1)visit(j+w);
   }
   return {count:end,box:[l,t,r,b],edge};
  }
  if(!eligible(seed))return null;
  const target=component(seed),[l,t,r,b]=target.box;
  if(target.edge||target.count<area*.055||target.count>area*.60||r-l<bw*.12||b-t<bh*.12||target.count/((r-l+1)*(b-t+1))<.42)return null;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const i=y*w+x;if(seen[i]||!eligible(i))continue;
   const c=component(i);
   if(cutout&&(c.edge||c.count>Math.max(10,target.count*.008)))return null;
   if(!cutout&&!c.edge&&c.count>Math.max(area*.018,target.count*.13))return null;
  }
  return target;
 }
 const low=connected(.35),mid=connected(.50),high=connected(.65);if(!low||!mid||!high)return fail();
 for(const c of [low,high])if(Math.abs(c.count-mid.count)>mid.count*.12||c.box.some((v,i)=>Math.abs(v-mid.box[i])>Math.max(3,(i%2?bh:bw)*.025)))return fail();
 const [l,t,r,b]=mid.box;if(!cutout)return {ok:true,bounds:[l,t,r-l+1,b-t+1]};
 const threshold=center+gap*.5;
 const background=i=>src[i*4+3]>=250&&(dark?tones[i]>threshold:tones[i]<threshold);
 const removedMask=new Uint8Array(n);let head=0,end=0;
 const add=i=>{if(!removedMask[i]&&background(i)){removedMask[i]=1;queue[end++]=i;}};
 for(let x=x0;x<=x1;x++){const a=y0*w+x,b=y1*w+x;if(!background(a)||!background(b))return fail();add(a);add(b);}
 for(let y=y0;y<=y1;y++){const a=y*w+x0,b=y*w+x1;if(!background(a)||!background(b))return fail();add(a);add(b);}
 while(head<end){const i=queue[head++],x=i%w,y=Math.floor(i/w);if(x>x0)add(i-1);if(x<x1)add(i+1);if(y>y0)add(i-w);if(y<y1)add(i+w);}
 if(end<area*.15||area-end>area*.68)return fail();
 let left=w,top=h,right=-1,bottom=-1,foreground=0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const i=y*w+x;if(!removedMask[i]&&src[i*4+3]>8){foreground++;left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
 }
 // Foreground envelope must agree with the stable center component. A
 // detached retained piece, wider shadow, or blocked border invalidates it.
 if(foreground>mid.count*1.28||[left,top,right,bottom].some((v,i)=>Math.abs(v-mid.box[i])>Math.max(3,(i%2?bh:bw)*.025)))return fail();
 const pixels=new Uint8ClampedArray(src);
 for(let i=0;i<n;i++)if(removedMask[i]){const o=i*4;pixels[o]=pixels[o+1]=pixels[o+2]=pixels[o+3]=0;}
 return {ok:true,pixels,bounds:[left,top,right-left+1,bottom-top+1],removed:end,foreground};
}
function suggestContrastCrop(image,turn,scratch){
 const v={...initial(),turn},m=frameMapping(image,v);
 try{draw(scratch,image,v);const result=contrastEnvelope(scratch.getContext('2d').getImageData(0,0,WIDTH,HEIGHT).data,WIDTH,HEIGHT);
  return result.ok?cropFromEnvelope(m,v,result.bounds):result;
 }finally{scratch.width=scratch.height=1;}
}
// Only after a candidate is accepted for review do we project it into the
// normalized frame. No Mask or third-party inference is required.
const isolateContrastPixels=(pixels,w,h)=>contrastEnvelope(pixels,w,h,true);
function isolate(canvas,scratch,review=null,contrast=false,options={}){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const frame=ctx.getImageData(0,0,w,h),result=contrast?isolateContrastPixels(frame.data,w,h):isolatePixels(frame.data,w,h,options);
 if(!result.ok)return result;
 // Show the exact removed pixels on the unscaled prepared frame, rather
 // than asking the owner to compare a recentered silhouette to the original.
 // Review canvas is separate and never used as the persisted derivative.
 if(review){
  review.width=w;review.height=h;const overlay=review.getContext('2d').createImageData(w,h);overlay.data.set(frame.data);
  for(let i=0;i<frame.data.length;i+=4)if(frame.data[i+3]>=250&&result.pixels[i+3]===0){overlay.data[i]=Math.round(frame.data[i]*.35+255*.65);overlay.data[i+1]=Math.round(frame.data[i+1]*.35+54*.65);overlay.data[i+2]=Math.round(frame.data[i+2]*.35+104*.65);}
  review.getContext('2d').putImageData(overlay,0,0);
 }
 try{
  frame.data.set(result.pixels);scratch.width=w;scratch.height=h;
  scratch.getContext('2d').putImageData(frame,0,0);
  const [x,y,cw,ch]=result.bounds,scale=Math.min((WIDTH-2*PAD)/cw,(HEIGHT-2*PAD)/ch);
  ctx.clearRect(0,0,w,h);ctx.drawImage(scratch,x,y,cw,ch,(w-cw*scale)/2,(h-ch*scale)/2,cw*scale,ch*scale);
  return {ok:true,bounds:result.bounds};
 }finally{scratch.width=scratch.height=1;}
}
// One bounded, non-learned alternative only after a weak or unstable model
// mask. Never override a competing-object, clipped, or invalid-mask refusal.
// Work exclusively in temporary canvases; no draft or visible frame writes.
function automaticPlainFallback(image,view,role,reason,makeCanvas){
 if(!['No sufficiently distinct foreground','Foreground boundary unstable'].includes(reason))return {ok:false,attempted:false};
 return automaticPlainCandidate(image,view,role,makeCanvas);
}
// Also used when no verified learned model is available, only after a clear
// independent source assessment. Same strict checks, no weaker retry.
function automaticPlainCandidate(image,view,role,makeCanvas){
 if(!validGeometry(view)||view.background)return {ok:false,attempted:false};
 let frame,review,scratch,keep=false;
 try{
  frame=makeCanvas();review=makeCanvas();scratch=makeCanvas();
  draw(frame,image,view);
  const candidate=isolate(frame,scratch,review,false,{automatic:true,allowPair:role==='shoes'});
  if(!candidate.ok)return {ok:false,attempted:true};
  keep=true;return {ok:true,attempted:true,frame,review};
 }catch{return {ok:false,attempted:true};}
 finally{
  if(scratch)scratch.width=scratch.height=1;
  if(!keep){if(frame)frame.width=frame.height=1;if(review)review.width=review.height=1;}
 }
}
async function verifyImage(blob){
 if(!(blob instanceof Blob)||blob.type!=='image/png'||blob.size<24||blob.size>CAP)throw Error('Invalid prepared photo.');
 let info;try{info=await Input.inspect(blob);}catch{throw Error('Invalid prepared photo data.');}
 if(info.mime!=='image/png'||info.width!==WIDTH||info.height!==HEIGHT)throw Error('Invalid prepared photo dimensions.');
 return blob;
}
const api={WIDTH,HEIGHT,CAP,BACKGROUND,LEARNED,initial,validGeometry,geometry,plainGeometry,validViewShape,validView,rotate,trim,dragCrop,drawCropSource,draw,suggestCrop,suggestContrastCrop,isolatePixels,isolateContrastPixels,isolate,automaticPlainCandidate,automaticPlainFallback,verifyImage};
if(typeof module!=='undefined')module.exports=api;else root.WardrobePhotoPrep=api;
})(globalThis);
