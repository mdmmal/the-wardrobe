/* Deterministic photo-pixel assistance; known RGB fixtures, not real-world
 * garment identification or color-calibration accuracy evidence. */
const assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas'),W=require('./wardrobe-core'),S=W.colorSample;
const p=W.palette;
for(const [k,hex] of Object.entries(p).filter(([k])=>k!=='other')){
 const rgb=S.parseHex(hex),rank=S.nearest(rgb,p);assert.equal(rank[0].key,k);assert.equal(rank[0].distance,0);assert(!rank.some(r=>r.key==='other'));
}
assert.equal(S.nearest([0,0,0],p)[0].key,'black');
assert.equal(S.nearest([255,255,255],p)[0].key,'white');
assert.equal(S.nearest([62,82,109],p)[0].key,'navy');
assert(S.nearest([0,255,0],p)[0].distance>28,'out-of-palette neon should not force unrelated family');
assert.deepEqual(S.nearest([NaN,0,0],p),[]);
const canvas=createCanvas(100,80),ctx=canvas.getContext('2d');
ctx.fillStyle='#293a54';ctx.fillRect(10,10,40,60);
ctx.fillStyle='#b64d45';ctx.fillRect(50,10,40,60);
const fixture=ctx.getImageData(0,0,100,80),data=fixture.data,original=Buffer.from(data);
assert.deepEqual(S.point(data,100,80,.25,.5),{ok:true,rgb:[41,58,84],hex:'#293a54',mixed:false});
assert.equal(S.point(data,100,80,.75,.5).hex,'#b64d45');
assert.equal(S.point(data,100,80,0,0).ok,false);
assert.equal(S.point(data,100,80,.1,.5).ok,false,'edge patch declines');
assert.equal(S.point(data,100,80,.5,.5).mixed,true,'two-color boundary flagged');
assert.equal(S.point(data,100,80,1.01,.5).ok,false);
const tones=S.tones(data,100,80,p);
assert.equal(tones.length,2);assert.deepEqual(new Set(tones.map(t=>t.hex)),new Set(['#293a54','#b64d45']));
assert(tones.every(t=>t.share>.45&&t.share<.55));
assert(Buffer.from(data).equals(original),'sampling never changes source pixels');
ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#e9dfcc';ctx.fillRect(0,0,100,80);
assert.deepEqual(S.tones(ctx.getImageData(0,0,100,80).data,100,80,p),[],'fully opaque input does not offer global tones');
assert.equal(S.point(ctx.getImageData(0,0,100,80).data,100,80,.5,.5).ok,true,'ordinary photo can be sampled manually');
(async()=>{
 const original=createCanvas(64,96),o=original.getContext('2d');o.fillStyle='#f6f3ec';o.fillRect(0,0,64,96);o.fillStyle='#3e526d';o.fillRect(10,10,44,76);
 const frame=createCanvas(W.photoPrep.WIDTH,W.photoPrep.HEIGHT);W.photoPrep.draw(frame,original,W.photoPrep.initial());
 const d=frame.getContext('2d').getImageData(0,0,frame.width,frame.height);
 const sample=S.point(d.data,d.width,d.height,.5,.5);
 assert(sample.ok);assert.equal(sample.hex,'#3e526d');
 assert.equal(S.nearest(sample.rgb,p)[0].key,'navy');
 assert(W.photoPrep.isolate(frame,createCanvas(1,1)).ok);
 const cutout=frame.getContext('2d').getImageData(0,0,frame.width,frame.height),cutTones=S.tones(cutout.data,cutout.width,cutout.height,p);
 assert.equal(cutTones[0].near,'navy');assert.equal(cutTones[0].hex,'#3e526d');
 console.log('PASS photo color assistance: exact palette swatches, black/white/navy, out-of-palette warning, opaque/transparent and mixed samples, two visible cutout colors, original pixel preservation, actual preparation pipeline');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Contextual appearance swatches: reproduce the two real reported *hex
// values* as synthetic pixels, not the owner's images. Keep family keys
// unchanged and abstain from asserting a wash/material based on pixels.
const suggestion=(hex,context={},mixed=false)=>S.suggest({ok:true,rgb:S.parseHex(hex),mixed},p,context);
for(const hex of ['#496274','#466176']){
 for(const context of [{},{subtype:'jeans'},{material:'denim'}]){
  const r=suggestion(hex,context);
  assert.equal(r.matches[0].key,'denim');assert.equal(r.best,'denim');assert.equal(r.matches.length,3);
  assert(!r.matches.some(x=>x.key==='forest'));assert.equal(new Set(r.matches.map(x=>x.key)).size,3);
  assert(r.matches.every(x=>Object.hasOwn(p,x.key)));
 }
}
assert.equal(suggestion('#3e526d').matches[0].key,'navy','do not convert an ordinary navy top to denim');
assert.equal(suggestion('#252529',{subtype:'jeans'}).matches[0].key,'black');
assert.equal(suggestion('#606367',{material:'denim'}).matches[0].key,'charcoal');
assert.equal(suggestion('#9cb3c5',{subtype:'jeans'}).matches[0].label,'Light blue tone');
assert.equal(suggestion('#392b24',{material:'leather'}).matches[0].label,'Espresso tone');
assert.equal(suggestion('#392b24',{}).mode,'general');
assert.equal(S.appearanceContext({subtype:'jeans',material:'polyester'}),'general','explicit conflicting material prevents denim-specific suggestions');
assert.equal(suggestion('#6d6f70').best,null,'near tie must not claim a preferred match');
assert.equal(suggestion('#496274',{},true).best,null,'mixed patch must not claim a preferred match');
assert.deepEqual(suggestion('#00ff00').matches,[]);
assert.equal(S.suggest({ok:false},p).best,null);
console.log('PASS contextual color ranking: muted-blue incident hexes, distinct blue/black/gray denim appearance, leather context, unrelated hue rejection, tie/mixed/distant abstention and canonical keys only.');

function profileFixture(colors,width=100,height=80){
 const c=createCanvas(width,height),ctx=c.getContext('2d');
 let x=10;for(const [color,size] of colors){ctx.fillStyle=color;ctx.fillRect(x,10,size,60);x+=size;}
 const d=ctx.getImageData(0,0,width,height),before=Buffer.from(d.data),result=S.profile(d.data,width,height,p,{subtype:'jeans'});
 assert.deepEqual(Buffer.from(d.data),before);return result;
}
const monochrome=profileFixture([['#496274',80]]);
assert.equal(monochrome.dominant.hex,'#496274');assert.equal(monochrome.suggestion.best,'denim');
const multiple=profileFixture([['#496274',40],['#b64d45',40]]);
assert.equal(multiple.dominant,null);assert.equal(multiple.tones.length,2);
const accented=profileFixture([['#496274',64],['#b64d45',16]]);
assert.equal(accented.suggestion.best,'denim');assert.equal(accented.tones.length,2);
const bright=profileFixture([['#00ff00',80]]);assert.equal(bright.dominant,null);
const mostlyUnmatched=profileFixture([['#00ff00',60],['#496274',20]]);assert.equal(mostlyUnmatched.dominant,null);assert.equal(mostlyUnmatched.tones[0].near,'unmatched');
for(const [key,hex] of Object.entries(p).filter(([k])=>k!=='other'))assert.equal(suggestion(hex).matches[0].key,key);
assert.equal(S.profile(new Uint8ClampedArray(100*80*4).fill(255),100,80,p).dominant,null,'opaque room photo does not suggest an automatic global color');
console.log('PASS reviewed cutout profile: dominant tone automatically offered, balanced multi-color or distant/opaque inputs abstain, accent tones available, original pixels unmodified.');
