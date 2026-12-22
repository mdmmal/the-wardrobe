/* Conservative, local silhouette hints for an explicitly accepted cutout.
 * No photo recognition, material, fit or calibrated confidence claims.
 * Image coordinates are only meaningful when the piece is laid flat upright. */
(function(root){
'use strict';
const W=512,H=640;
function suggest(rgba,w,h,role){
 if(!['top','layer','bottom'].includes(role)||w!==W||h!==H||rgba?.length!==w*h*4)return null;
 let l=w,r=-1,t=h,b=-1,n=0,soft=0;
 const mask=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++){
  const a=rgba[i*4+3];if(a&&a<200)soft++;if(a<200)continue;
  mask[i]=1;n++;const x=i%w,y=Math.floor(i/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 const bw=r-l+1,bh=b-t+1;
 if(n<10000||bw<90||bh<90||l<3||r>w-4||t<3||b>h-4||soft>n*.12||n/(bw*bh)<.32||n/(w*h)>.85)return null;
 // Reject disconnected masks, which can be competing pieces or fragments.
 const q=new Int32Array(n),seen=new Uint8Array(mask.length);
 const start=mask.indexOf(1);let head=0,tail=1;q[0]=start;seen[start]=1;
 while(head<tail){
  const i=q[head++],x=i%w;
  const add=j=>{if(mask[j]&&!seen[j]){seen[j]=1;q[tail++]=j;}};
  if(x>l)add(i-1);if(x<r)add(i+1);if(i>=w)add(i-w);if(i+w<mask.length)add(i+w);
 }
 if(tail<n*.99)return null;
 // Require bilateral shape evidence; no guesses for angled, folded or
 // significantly asymmetric pieces. Center is derived from the whole mask.
 const center=(l+r)/2;let matching=0;
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(mask[y*w+x]&&mask[y*w+l+r-x])matching++;
 if(matching/n<.86)return null;
 function row(f){
  const y=t+Math.round(f*(bh-1)),runs=[];let start=-1;
  for(let x=l;x<=r+1;x++){
   if(x<=r&&mask[y*w+x]){if(start<0)start=x;}
   else if(start>=0){runs.push({a:start,z:x-1,n:x-start});start=-1;}
  }
  // No material gaps or loose pixels silently removed by this analysis.
  if(!runs.length)return null;
  return {runs,span:runs.at(-1).z-runs[0].a+1,mid:runs.find(s=>s.a<=center&&s.z>=center)};
 }
 const rows=fs=>fs.map(row);
 const contiguous=(v,min,max)=>v&&v.runs.length===1&&v.mid&&v.span>=bw*min&&v.span<=bw*max;
 const balancedLegs=v=>{
  if(!v||v.runs.length!==2||v.mid)return false;
  const [a,z]=v.runs,gap=z.a-a.z-1;
  return gap>=bw*.08&&a.n>=bw*.18&&z.n>=bw*.18&&Math.min(a.n,z.n)/Math.max(a.n,z.n)>=.75&&Math.abs((a.z+z.a)/2-center)<=bw*.07;
 };
 if(role==='bottom'){
  // Wide short two-leg silhouette, not absolute length, rise or fit.
  if(bw/bh>=.85&&bw/bh<=1.65&&rows([.12,.23,.34]).every(v=>contiguous(v,.7,1))&&rows([.57,.72,.85,.93]).every(balancedLegs))return {field:'subtype',value:'shorts',reason:'Short, separated leg silhouette'};
  return null;
 }
 // The main body must stay connected and centered down to the hem.
 const lower=rows([.72,.82,.91]);
 if(!lower.every(v=>v?.mid&&v.mid.n>=bw*.38&&v.mid.n<=bw*.78))return null;
 const trunk=lower.map(v=>v.mid.n),body=trunk.reduce((a,z)=>a+z,0)/trunk.length;
 if(Math.min(...trunk)/Math.max(...trunk)<.83)return null;
 const wide=v=>contiguous(v,.83,1)&&v.span>=body*1.40;
 if(bw/bh>=.85&&bw/bh<=1.65&&rows([.2,.29]).every(wide)&&rows([.48,.60,.72,.82,.91]).every(v=>contiguous(v,body/bw*.85,body/bw*1.15)))return {field:'sleeves',value:'short',reason:'Broad shoulders, sleeves ending above mid-body'};
 // Long sleeves: actual gaps between the centered body and two outer arms,
 // not simply a broad long garment silhouette.
 const long=v=>{
  if(!v||v.runs.length!==3||v.mid!==v.runs[1])return false;
  const [a,m,z]=v.runs;
  return m.n>=body*.82&&m.n<=body*1.18&&a.n>=bw*.07&&z.n>=bw*.07&&Math.min(a.n,z.n)/Math.max(a.n,z.n)>=.72&&m.a-a.z-1>=bw*.035&&z.a-m.z-1>=bw*.035;
 };
 if(bw/bh>=.75&&bw/bh<=1.65&&rows([.17,.25]).every(wide)&&rows([.53,.62,.72]).every(long)&&lower.every(v=>v.mid.n>=body*.85))return {field:'sleeves',value:'long',reason:'Two visible sleeves extend down beside the body'};
 return null;
}
const api={suggest};if(typeof module!=='undefined')module.exports=api;else root.WardrobeShapeSuggest=api;
})(globalThis);
