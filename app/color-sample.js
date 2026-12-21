/* Photo color assistance — bounded local pixels and appearance swatches.
 * Context comes from recorded details, never inferred fiber, dye, wash or SKU. */
(function(root){
'use strict';
const CAP=512*640;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const valid=(data,w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w*h<=CAP&&data?.length===w*h*4;
const toHex=rgb=>'#'+rgb.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
function parseHex(hex){return typeof hex==='string'&&/^#[0-9a-f]{6}$/i.test(hex)?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):null;}
function lab(rgb){
 const [r,g,b]=rgb.map(x=>{const s=clamp(x,0,255)/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});
 const f=t=>t>216/24389?Math.cbrt(t):(24389/27*t+16)/116;
 const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047),
  y=f(.2126729*r+.7151522*g+.072175*b),
  z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);
 return [116*y-16,500*(x-y),200*(y-z)];
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function paletteEntries(palette){return Object.entries(palette||{}).filter(([key])=>!['other','ivory'].includes(key.toLowerCase())).flatMap(([key,hex])=>{const rgb=parseHex(hex);return rgb?[{key,hex,lab:lab(rgb)}]:[];});}
function rank(rgb,entries){const color=lab(rgb);return entries.map(({key,hex,lab:p})=>({key,hex,distance:dist(color,p)})).sort((a,b)=>a.distance-b.distance||a.key.localeCompare(b.key));}
function nearest(rgb,palette,limit=3){
 if(!Array.isArray(rgb)||rgb.length!==3||!rgb.every(v=>Number.isFinite(v)&&v>=0&&v<=255))return [];
 return rank(rgb,paletteEntries(palette)).slice(0,clamp(Math.floor(limit)||0,0,10));
}
// Appearance reference shades broaden a family without adding canonical
// colors, changing the styling engine, or claiming a dye/material identity.
// The generic muted blue reference is deliberately not called a fabric.
const general=[['denim','#506d84','Muted blue']];
const denim=[
 ['denim','#32465f','Deep indigo-blue tone'],['denim','#496780','Medium blue tone'],
 ['denim','#688da9','Mid-light blue tone'],['denim','#92afc4','Light blue tone'],
 ['black','#202329','Near-black tone'],['charcoal','#42454a','Dark gray tone'],
 ['charcoal','#606367','Faded-looking gray tone'],['gray','#81848a','Medium gray tone'],
 ['cream','#e4ddc8','Ecru-like tone']
];
const leather=[
 ['brown','#392b24','Espresso tone'],['brown','#76543d','Warm brown tone'],
 ['tan','#a37d56','Tan tone'],['black','#1b1d20','Near-black tone'],
 ['burgundy','#542b31','Deep burgundy tone']
];
function appearanceContext(context={}){
 const material=context?.material,subtype=context?.subtype;
 if(material==='denim'||subtype==='jeans'&&!material)return 'denim';
 if(material==='leather'||material==='suede')return 'leather';
 return 'general';
}
function appearanceEntries(palette,context){
 const base=paletteEntries(palette).map(p=>({...p,label:null})),keys=new Set(base.map(p=>p.key));
 const mode=appearanceContext(context);
 const extra=mode==='denim'?denim:mode==='leather'?[...general,...leather]:general;
 return base.concat(extra.filter(([key])=>keys.has(key)).map(([key,hex,label])=>({key,hex,label,lab:lab(parseHex(hex))})));
}
function appearanceRank(rgb,entries){
 const color=lab(rgb),families=new Map(),chroma=Math.hypot(color[1],color[2]);
 for(const p of entries){
  const other=Math.hypot(p.lab[1],p.lab[2]);
  // Distinct chromatic directions should not compete merely because they
  // share lightness. Neutrals remain eligible in ambiguous dim lighting.
  if(chroma>=12&&other>=12&&(color[1]*p.lab[1]+color[2]*p.lab[2])/(chroma*other)<.35)continue;
  const distance=dist(color,p.lab),prev=families.get(p.key);
  if(!prev||distance<prev.distance)families.set(p.key,{key:p.key,hex:p.hex,label:p.label,distance});
 }
 return [...families.values()].sort((a,b)=>a.distance-b.distance||a.key.localeCompare(b.key));
}
function suggest(sample,palette,context={}){
 const mode=appearanceContext(context),rgb=sample?.rgb;
 if(!sample?.ok||!Array.isArray(rgb)||rgb.length!==3||!rgb.every(v=>Number.isFinite(v)&&v>=0&&v<=255))return {mode,matches:[],best:null};
 const ranked=appearanceRank(rgb,appearanceEntries(palette,context)),matches=ranked.filter(x=>x.distance<=28).slice(0,3);
 // A separated match is a display cue, not statistical confidence. Do not
 // emphasize a tie, a mixed patch or a distant color. User always confirms.
 const first=matches[0],gap=ranked[1]?ranked[1].distance-first?.distance:Infinity;
 const best=first&&!sample.mixed&&first.distance<=16&&gap>=5?first.key:null;
 return {mode,matches,best};
}
// Take a small patch rather than one potentially noisy or antialiased pixel.
// Pick an actual observed pixel near the per-channel median, never an invented
// sample between two colors. A mixed patch is flagged, not called precise.
function point(data,w,h,x,y){
 if(!valid(data,w,h)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1||y<0||y>1)return {ok:false,reason:'Choose a point inside the garment photo.'};
 const cx=clamp(Math.round(x*(w-1)),0,w-1),cy=clamp(Math.round(y*(h-1)),0,h-1),radius=clamp(Math.round(Math.min(w,h)/75),1,7);
 if(data[(cy*w+cx)*4+3]<245)return {ok:false,reason:'That point is transparent. Sample inside the garment.'};
 const pixels=[];let total=0;
 for(let yy=Math.max(0,cy-radius);yy<=Math.min(h-1,cy+radius);yy++)for(let xx=Math.max(0,cx-radius);xx<=Math.min(w-1,cx+radius);xx++){
  total++;const p=(yy*w+xx)*4;if(data[p+3]>=245)pixels.push([data[p],data[p+1],data[p+2]]);
 }
 if(!pixels.length||pixels.length<total*.8)return {ok:false,reason:'That patch is too close to an edge. Move the marker onto the fabric.'};
 const median=[0,1,2].map(k=>{const a=pixels.map(p=>p[k]).sort((a,b)=>a-b);return a[Math.floor(a.length/2)];});
 let best=pixels[0],min=Infinity;
 for(const p of pixels){const d=(p[0]-median[0])**2+(p[1]-median[1])**2+(p[2]-median[2])**2;if(d<min){best=p;min=d;}}
 const mixed=pixels.filter(p=>Math.max(Math.abs(p[0]-best[0]),Math.abs(p[1]-best[1]),Math.abs(p[2]-best[2]))>35).length>pixels.length*.22;
 return {ok:true,rgb:best,hex:toHex(best),mixed};
}
// Optional visible-tone candidates: ONLY call on a user-reviewed cutout.
// Exclude transparency and one-pixel boundaries, bucket colors, then merge
// by nearest existing palette family to avoid many near-duplicate chips.
// Counts are approximate pixel coverage, not confidence or fabric proportions.
function tones(data,w,h,palette,context){
 if(!valid(data,w,h)||w<5||h<5)return [];
 const entries=context===undefined?paletteEntries(palette):appearanceEntries(palette,context);if(!entries.length)return [];
 const stride=Math.max(1,Math.ceil(Math.sqrt(w*h/20000))),bins=new Map();let total=0,transparent=0;
 for(let y=1;y<h-1;y+=stride)for(let x=1;x<w-1;x+=stride){
  const i=(y*w+x)*4;if(data[i+3]<245){transparent++;continue;}
  if([i-4,i+4,i-w*4,i+w*4].some(j=>data[j+3]<245))continue;
  const rgb=[data[i],data[i+1],data[i+2]],key=(rgb[0]>>4)*256+(rgb[1]>>4)*16+(rgb[2]>>4),b=bins.get(key);
  if(b)b.n++;else bins.set(key,{n:1,rgb});
  total++;
 }
 // A fully opaque frame is not a reviewed foreground; do not offer global
 // color guesses from an ordinary room photo.
 if(total<40||transparent<20)return [];
 const groups=new Map();
 for(const b of bins.values()){
  const candidate=(context===undefined?rank(b.rgb,entries):appearanceRank(b.rgb,entries))[0];
  if(!candidate&&context===undefined)continue;
  // Distant bins must not inflate an otherwise plausible family's coverage.
  const key=context!==undefined&&(!candidate||candidate.distance>28)?'unmatched':candidate.key;
  let g=groups.get(key);if(!g){g={key,n:0,representative:b};groups.set(key,g);}
  g.n+=b.n;if(b.n>g.representative.n)g.representative=b;
 }
 return [...groups.values()].filter(g=>g.n/total>=.065).sort((a,b)=>b.n-a.n||a.key.localeCompare(b.key)).slice(0,4).map(g=>({
  rgb:g.representative.rgb,hex:toHex(g.representative.rgb),share:g.n/total,near:g.key
 }));
}
// On a reviewed transparent cutout only: auto-review one clearly dominant
// visible tone (not a proof of main fabric color). Competing colors remain
// selectable and we do not automatically assign a family.
function profile(data,w,h,palette,context={}){
 const visible=tones(data,w,h,palette,context),first=visible[0],next=visible[1];
 const dominant=first&&first.near!=='unmatched'&&first.share>=.70&&first.share-(next?.share||0)>=.35?{ok:true,...first}:null;
 const suggestion=dominant?suggest(dominant,palette,context):null;
 return {tones:visible,dominant:suggestion?.matches.length?dominant:null,suggestion:suggestion?.matches.length?suggestion:null};
}
const api={toHex,parseHex,lab,nearest,point,tones,suggest,profile,appearanceContext};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeColorSample=api;
})(globalThis);
