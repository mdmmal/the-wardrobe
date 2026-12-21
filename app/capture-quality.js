/* Bounded local photo assessment; no semantic identity or calibrated confidence.
 * A stable background is evidence, not a requirement: patterned floors and
 * shadows abstain to visual review rather than being mistaken for garments. */
(function(root){
'use strict';
const LIMIT=192;
const result=(state,code,message)=>({state,code,message});
const unavailable=()=>result('review','unavailable','Automatic checks could not verify this photo. Check the entire item, lighting and background yourself.');
function assess(src,w,h,{sourceWidth=w,sourceHeight=h,pair=false}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>LIMIT*LIMIT||src?.length!==w*h*4)return unavailable();
 if(Math.min(sourceWidth,sourceHeight)<32)return result('reject','resolution','This photo is too small to show the garment. Choose a larger photo.');
 const n=w*h,channels=[[],[],[]],border=[],maxDiff=(i,b)=>Math.max(Math.abs(src[i*4]-b[0]),Math.abs(src[i*4+1]-b[1]),Math.abs(src[i*4+2]-b[2]));
 let visible=0;
 for(let i=0;i<n;i++){
  if(src[i*4+3]<32)continue;
  visible++;for(let c=0;c<3;c++)channels[c].push(src[i*4+c]);
  const x=i%w,y=Math.floor(i/w);if(!x||!y||x===w-1||y===h-1)border.push(i);
 }
 if(visible/n<.015)return result('reject','empty','No usable item is visible. Choose a photo with the whole garment.');
 const percentile=(a,p)=>a[Math.floor((a.length-1)*p)];
 channels.forEach(a=>a.sort((a,b)=>a-b));
 const med=channels.map(a=>percentile(a,.5));
 const span=Math.max(...channels.map(a=>percentile(a,.999)-percentile(a,.001)));
 // Nearly uniform opaque rectangle: not just a dark or white garment on a
 // contrasting background. Transparent flat-color silhouettes remain valid.
 if(visible/n>.99&&span<=6){
  if(Math.max(...med)<18)return result('reject','dark','The photo is almost completely dark. Retake in even light.');
  if(Math.min(...med)>240)return result('reject','bright','The photo is almost completely white. Retake away from glare.');
  return result('reject','detail','No distinct garment or background detail is visible. Retake on a contrasting surface.');
 }
 // Only make shape judgments against a stable opaque border or true alpha.
 // Unknown surfaces and heavily filled frames are not reliable foreground.
 const transparent=n-visible>n*.12&&border.length<(2*w+2*h-4)*.25;
 let bg=null;
 if(!transparent){
  if(border.length<(2*w+2*h-4)*.96)return unavailable();
  bg=[0,1,2].map(c=>percentile(border.map(i=>src[i*4+c]).sort((a,b)=>a-b),.5));
  const d=border.map(i=>maxDiff(i,bg)).sort((a,b)=>a-b);
  if(percentile(d,.8)>12)return result('review','surface','Background or lighting is uneven. Check that only the intended garment is in the frame.');
 }
 const mask=new Uint8Array(n);let count=0;
 for(let i=0;i<n;i++)if(src[i*4+3]>=32&&(transparent||maxDiff(i,bg)>24)){mask[i]=1;count++;}
 if(count/n<.025)return result('review','contrast','The item is small or difficult to separate from its background. Move closer or improve contrast.');
 const parts=[],q=new Int32Array(n);
 for(let seed=0;seed<n;seed++){
  if(!mask[seed])continue;mask[seed]=0;let head=0,tail=1;q[0]=seed;
  let l=w,t=h,r=-1,b=-1,edges=0;
  const visit=i=>{if(mask[i]){mask[i]=0;q[tail++]=i;}};
  while(head<tail){const i=q[head++],x=i%w,y=Math.floor(i/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   if(!x||!y||x===w-1||y===h-1)edges++;
   if(x)visit(i-1);if(x<w-1)visit(i+1);if(y)visit(i-w);if(y<h-1)visit(i+w);
  }
  parts.push({count:tail,l,r,t,b,edges});
 }
 parts.sort((a,b)=>b.count-a.count);
 const primary=parts[0],significant=parts.filter(p=>p.count>=Math.max(n*.015,primary.count*.15));
 if(significant.some(p=>p.edges>=Math.max(4,Math.min(w,h)*.06)))return result('adjust','edge','A substantial object reaches the photo edge. Retake with space around every edge, or crop out unrelated objects.');
 const paired=significant.length===2&&significant[1].count>=primary.count*.45;
 if(significant.length>1&&!paired)return result('adjust','multiple','Several distinct objects are visible. Crop to the intended piece, or retake it separately.');
 if(paired&&!pair)return {...result('adjust','multiple','Several distinct objects are visible. Crop to the intended piece, or retake it separately.'),pairCandidate:true};
 const total=significant.reduce((s,p)=>s+p.count,0);
 if(total/n<.08)return {...result('review','distance','The item appears small in the photo. Move closer if possible; check the entire garment.'),paired};
 if(total/count<.88||total/n>.83)return {...result('review','boundary','The garment boundary is uncertain. Check the full item and surrounding background.'),paired};
 if(Math.min(sourceWidth,sourceHeight)<160)return {...result('review','resolution','This photo has limited detail. Check whether the whole item is clear enough, or choose a larger copy.'),paired};
 // On clear sources only, expose the observed contrasting/alpha foreground
 // envelope to cross-check a learned proposal in the SAME selected region.
 // This is not ground truth: it cannot see fabric matching the background.
 const bounds=[Math.min(...significant.map(p=>p.l))/w,Math.min(...significant.map(p=>p.t))/h,(Math.max(...significant.map(p=>p.r))+1)/w,(Math.max(...significant.map(p=>p.b))+1)/h];
 return {...result('clear','framing','Framing check found distinct foreground with room around it. Check the actual garment before saving.'),paired,evidence:{bounds,fraction:total/n}};
}
// Assess the real selected source region, never the padded display canvas.
// Coordinates follow the already visually-oriented decoder and quarter turns.
function fromImage(image,makeCanvas,view={turn:0,edges:[0,0,0,0]},opts={}){
 const sw=image.naturalWidth||image.width,sh=image.naturalHeight||image.height;
 const {turn,edges:[l,t,r,b]}=view,rw=turn%2?sh:sw,rh=turn%2?sw:sh;
 const cw=rw*(100-l-r)/100,ch=rh*(100-t-b)/100,x=rw*l/100,y=rh*t/100;
 const s=Math.min(1,LIMIT/Math.max(cw,ch)),w=Math.max(1,Math.round(cw*s)),h=Math.max(1,Math.round(ch*s));
 const canvas=makeCanvas();
 try{
  canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');
  c.scale(w/cw,h/ch);c.translate(-x,-y);
  if(turn===1){c.translate(sh,0);c.rotate(Math.PI/2);}
  if(turn===2){c.translate(sw,sh);c.rotate(Math.PI);}
  if(turn===3){c.translate(0,sw);c.rotate(-Math.PI/2);}
  c.drawImage(image,0,0,sw,sh);
  return assess(c.getImageData(0,0,w,h).data,w,h,{...opts,sourceWidth:cw,sourceHeight:ch});
 }catch{return unavailable();}finally{canvas.width=canvas.height=1;}
}
async function inspectBlob(blob,opts={}){
 let lease;
 try{lease=await root.WardrobePhotoInput.openDecoded(blob);return fromImage(lease.image,()=>document.createElement('canvas'),undefined,opts);}
 catch{return unavailable();}finally{lease?.release();}
}
const api={assess,fromImage,inspectBlob,unavailable};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeCaptureQuality=api;
})(globalThis);
