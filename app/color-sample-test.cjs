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
