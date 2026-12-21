/* Synthetic pixel coordinates and direct manipulation; no browser/device claim. */
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const P=require('./photo-prep');
const v={...P.initial(),edges:[10,20,25,15]};
assert.deepEqual(P.dragCrop(v,'move',100,-100).edges,[35,0,0,35]);
assert.deepEqual(P.dragCrop(v,'nw',999,999).edges,[65,75,25,15]);
assert.deepEqual(P.dragCrop(v,'se',999,999).edges,[10,20,0,0]);
assert.deepEqual(P.dragCrop(v,'e',-100,40).edges,[10,20,80,15]);
assert.deepEqual(P.dragCrop(v,'move',1.49,-1.6).edges,[11,18,24,17]);
assert.deepEqual(v.edges,[10,20,25,15]);
for(const handle of ['move','n','s','w','e','nw','ne','sw','se'])
 for(const dx of [-100,-7.3,0,4.5,100]) for(const dy of [-100,-7.3,0,4.5,100]){
  const next=P.dragCrop(v,handle,dx,dy);assert(P.validGeometry(next));
  if(handle==='move'){assert.equal(next.edges[0]+next.edges[2],35);assert.equal(next.edges[1]+next.edges[3],35);}
 }
assert.throws(()=>P.dragCrop({...v,background:P.LEARNED},'move',0,0));
assert.throws(()=>P.dragCrop(v,'x',0,0));assert.throws(()=>P.dragCrop(v,'w',Infinity,0));
console.log('PASS crop gestures: all eight handles and bounded move, repeatable rounding, 225 extreme cases, immutable proposal and cutout guard.');
const source=createCanvas(120,80),ctx=source.getContext('2d');
for(const [x,y,c] of [[0,0,'#ff0000'],[60,0,'#00ff00'],[0,40,'#0000ff'],[60,40,'#ffff00']]){ctx.fillStyle=c;ctx.fillRect(x,y,60,40);}
const pixel=(c,x,y)=>[...c.getContext('2d').getImageData(x,y,1,1).data];
const colors=[[255,0,0,255],[0,255,0,255],[0,0,255,255],[255,255,0,255]];
for(const [turn,expected] of [[0,[0,1,2,3]],[1,[2,0,3,1]],[2,[3,2,1,0]],[3,[1,3,0,2]]]){
 const full=createCanvas(1,1),result=P.drawCropSource(full,source,{...v,turn});
 assert.equal(full.width,result.width);assert.equal(full.height,result.height);
 for(const [i,[x,y]] of [[5,5],[full.width-5,5],[5,full.height-5],[full.width-5,full.height-5]].entries())assert.deepEqual(pixel(full,x,y),colors[expected[i]]);
}
const huge=createCanvas(1800,900),output=createCanvas(1,1);
P.drawCropSource(output,huge,{...v,turn:1});assert.equal(output.width,384);assert.equal(output.height,768);
console.log('PASS crop source preview: full uncropped rotated original matches four pixel orientations; display raster bounded to 768px without changing derivative format.');
