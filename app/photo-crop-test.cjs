/* Synthetic exact garment envelopes and actual native Canvas rendering.
 * No owner photos, camera, browser or accuracy claim. */
'use strict';
const assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const F=require('./photo-prep'),W=require('./wardrobe-core'),B=require('./backup');
const light=[234,229,220],dark=[36,53,74],blue=[37,82,130];
const rect=(x,y,l,t,r,b)=>x>=l&&x<r&&y>=t&&y<b;
const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function scene(w,h,mask,{bg=()=>light,fg=()=>dark}={}){
 const c=createCanvas(w,h),ctx=c.getContext('2d'),im=ctx.createImageData(w,h);let l=w,t=h,r=0,b=0,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=(x+.5)/w,z=(y+.5)/h,inside=mask(a,z);if(inside){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);count++;}
  im.data.set([...(inside?fg(a,z):bg(a,z)),255],(y*w+x)*4);
 }
 ctx.putImageData(im,0,0);return {c,bounds:[l,t,r,b],count};
}
const shirt=(x,y)=>rect(x,y,.34,.25,.66,.72)||rect(x,y,.18,.28,.82,.46);
const trousers=(x,y)=>rect(x,y,.32,.16,.68,.40)||rect(x,y,.32,.40,.48,.83)||rect(x,y,.52,.40,.68,.83);
const pair=(x,y)=>ellipse(x,y,.31,.5,.13,.28)||ellipse(x,y,.69,.5,.13,.28);
const offCenter=(x,y)=>rect(x,y,.10,.24,.46,.61)||rect(x,y,.07,.26,.59,.40);
const heldOut=[
 ['portrait tee',360,520,shirt,{}],
 ['landscape trousers',640,320,trousers,{}],
 ['wide shoe pair',640,360,pair,{fg:(x,y)=>y>.65?blue:dark}],
 ['off-center sleeve',480,420,offCenter,{}],
 ['large portrait knit',840,1200,shirt,{fg:(x,y)=>Math.floor((x+y)*17)%2?dark:blue}],
];
function rotated(w,h,[l,t,r,b],turn){return [
 [w,h,l,t,r,b],[h,w,h-b,l,h-t,r],[w,h,w-r,h-b,w-l,h-t],[h,w,t,w-r,b,w-l]
 ][turn];}
function checkEnvelope(s,view){
 const [rw,rh,l,t,r,b]=rotated(s.c.width,s.c.height,s.bounds,view.turn),e=view.edges,
  kept=[rw*e[0]/100,rh*e[1]/100,rw*(100-e[2])/100,rh*(100-e[3])/100];
 assert(kept[0]<=l&&kept[1]<=t&&kept[2]>=r&&kept[3]>=b,'whole known envelope must survive');
 // Floor trim percentages, retain at least 8% original dimension where
 // such margin exists, otherwise retain all available margin.
 const margins=[Math.min(l,rw*.08),Math.min(t,rh*.08),Math.min(rw-r,rw*.08),Math.min(rh-b,rh*.08)];
 assert(l-kept[0]+1e-6>=margins[0]&&t-kept[1]+1e-6>=margins[1]&&kept[2]-r+1e-6>=margins[2]&&kept[3]-b+1e-6>=margins[3],'generous margin must survive');
 assert(e.every(n=>Number.isInteger(n)&&n>=0&&n<=28));
 assert(F.validGeometry(view));
}
(async()=>{
 const scratch=createCanvas(1,1),prepared=createCanvas(1,1);let candidates=0;let sample;
 for(const [name,w,h,mask,colors] of heldOut){
  const s=scene(w,h,mask,colors),png=s.c.toBuffer('image/png');
  for(let turn=0;turn<4;turn++){
   const suggestion=F.suggestCrop(s.c,turn,scratch);assert(suggestion.ok,name+' turn '+turn+': '+suggestion.reason);assert.equal(suggestion.view.turn,turn);checkEnvelope(s,suggestion.view);
   assert(suggestion.view.edges.some(n=>n>=3));assert.equal(scratch.width,1);assert.equal(scratch.height,1);
   // Computation always rereads the full original, independent of current
   // editor trim and repeated use; equal results never accumulate crop.
   assert.deepEqual(F.suggestCrop(s.c,turn,scratch),suggestion);
   F.draw(prepared,s.c,suggestion.view);const pixels=prepared.getContext('2d').getImageData(0,0,F.WIDTH,F.HEIGHT).data;
   assert(pixels.some((v,i)=>i%4===3&&v===255),'opaque photo preserved');assert(pixels.some((v,i)=>i%4===3&&v===0),'normalized frame still contains padding');
   if(!sample)sample={original:new Blob([png],{type:'image/png'}),view:suggestion.view,image:new Blob([prepared.toBuffer('image/png')],{type:'image/png'})};
   const cutout=F.isolate(prepared,scratch);assert(cutout.ok,name+' suggested frame retains enough margin for optional cutout: '+cutout.reason);
   candidates++;
  }
  assert.deepEqual(s.c.toBuffer('image/png'),png,'source bytes immutable');
  console.log('PASS crop envelope + margins in all four rotations: '+name);
 }
 const refusalCases=[
  ['clipped sleeve',360,520,(x,y)=>shirt(x+.21,y),{}],
  ['low contrast',480,420,shirt,{fg:()=>light.map(v=>v-3)}],
  ['subtle sleeves',360,520,shirt,{fg:(x,y)=>x<.34||x>=.66?light.map(v=>v-2):dark}],
  ['shadow',360,520,shirt,{bg:(x,y)=>shirt(x-.04,y-.03)?light.map(v=>v-36):light}],
  ['patterned surface',360,520,trousers,{bg:(x,y)=>Math.floor(x*20+y*20)%2?light:light.map(v=>v-40)}],
  ['already close',360,520,(x,y)=>rect(x,y,.04,.04,.96,.96),{}],
  ['tiny subject',480,420,(x,y)=>rect(x,y,.45,.45,.55,.55),{}],
  ['detached clutter',360,520,shirt,{bg:(x,y)=>rect(x,y,.81,.69,.9,.76)?blue:light}],
 ];
 for(const [name,w,h,mask,colors] of refusalCases){const s=scene(w,h,mask,colors),before=s.c.toBuffer('image/png'),r=F.suggestCrop(s.c,0,scratch);assert(!r.ok,name+' must decline');assert.deepEqual(s.c.toBuffer('image/png'),before);assert.equal(scratch.width,1);console.log('PASS crop refuses '+name+': '+r.reason);}
 // Fundamentally unidentifiable pixels: same RGB as the surface. A narrow
 // visible torso and a wider invisible sleeve silhouette are pixel-identical.
 // Measure this negative counterexample; do not claim safe automatic crops.
 const invisibleMask=(x,y)=>rect(x,y,.36,.20,.64,.78)||rect(x,y,.02,.22,.98,.43),invisibleColors={fg:(x,y)=>x<.36||x>=.64?light:dark};
 const invisible=scene(400,500,invisibleMask,invisibleColors),visible=scene(400,500,(x,y)=>rect(x,y,.36,.20,.64,.78));
 assert.deepEqual(invisible.c.toBuffer('image/png'),visible.c.toBuffer('image/png'),'indistinguishable images have different known subject bounds');
 const indistinguishable=F.suggestCrop(invisible.c,0,scratch),other=F.suggestCrop(visible.c,0,scratch);assert.deepEqual(indistinguishable,other);
 assert(indistinguishable.ok);const [left,,right]=indistinguishable.view.edges;
 assert(left*4>invisible.bounds[0]||400-right*4<invisible.bounds[2]);
 console.log('LIMITATION exact-background invisible sleeves cannot be recognized: identical pixels, proposed edges '+indistinguishable.view.edges.join('/ ')+'; review/manual or contrasting recapture required.');
 // Suggestion is deliberately not a cutout, and survives existing schema + exact
 // original/prepared snapshot backup. No separate persisted auto-crop system.
 const d=W.empty();d.items=W.demo().slice(0,3).map((g,i)=>({...g,id:'g'+i,asset:null,provenance:'owned',photo:sample.original}));
 d.items[0].photoView={...sample.view,image:sample.image};d.looks=[W.snapshot(d.items,'everyday','Synthetic suggested crop')];
 const out=await B.decode(await B.encode(d),{verify:async p=>loadImage(Buffer.from(await p.arrayBuffer()))});
 assert(!out.items[0].photoView.background);assert.deepEqual(out.items[0].photoView.edges,sample.view.edges);assert.deepEqual(Buffer.from(await out.items[0].photo.arrayBuffer()),Buffer.from(await sample.original.arrayBuffer()));assert.deepEqual(Buffer.from(await out.looks[0].items[0].photoView.image.arrayBuffer()),Buffer.from(await sample.image.arrayBuffer()));
 console.log('PASS '+candidates+' synthetic crop suggestions, 8 refusals, exact original and historical derivative compatibility.');
})().catch(e=>{console.error(e);process.exitCode=1;});
