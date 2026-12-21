/* Actual fallback canvas path with synthetic camera-roll-style scenes.
 * No learned model, native browser, owner data or physical accuracy claim. */
'use strict';
const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas'),F=require('./photo-prep');
const weak='No sufficiently distinct foreground',unstable='Foreground boundary unstable';
const scene=(groups=[],bg='#eeeeee')=>{const c=createCanvas(160,120),ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);for(const [color,...xy] of groups){ctx.fillStyle=color;ctx.fillRect(...xy);}return c;};
const calls=[];const make=()=>{const c=createCanvas(1,1);calls.push(c);return c;};
const go=(im,view=F.initial(),role='top',reason=weak)=>F.automaticPlainFallback(im,view,role,reason,make);
const clear=(r)=>{if(r.ok){r.frame.width=r.frame.height=r.review.width=r.review.height=1;}};
const image=scene([['#f00',0,0,20,120],['#203040',47,18,66,84],['#eee',70,50,20,13]]);
const source=image.toBuffer('image/png'),selected={...F.initial(),edges:[15,0,0,0]},view=JSON.stringify(selected);
const candidate=go(image,selected);
assert(candidate.ok);assert.equal(candidate.attempted,true);assert.equal(calls.length,3);assert.equal(calls[2].width,1);
assert.deepEqual(image.toBuffer('image/png'),source);assert.equal(JSON.stringify(selected),view);
let frame=candidate.frame.getContext('2d').getImageData(0,0,512,640).data,review=candidate.review.getContext('2d').getImageData(0,0,512,640).data,pink=0,red=0,material=0;
for(let i=0;i<frame.length;i+=4){if(frame[i+3]&&frame[i]>240&&frame[i+1]<20)red++;if(frame[i+3]>240&&frame[i]===32&&frame[i+1]===48)material++;if(review[i+3]>240&&review[i]>240&&review[i+1]<150&&review[i+2]>140)pink++;}
assert.equal(red,0,'outside selected region must remain excluded');assert(material>10000&&pink>10000,'review contains both preserved material and marked removed background');
clear(candidate);
const pair=scene([['#223344',24,18,40,84],['#223344',96,18,40,84]]);
assert(!go(pair,F.initial(),'top').ok);const shoe=go(pair,F.initial(),'shoes',unstable);assert(shoe.ok);clear(shoe);
for(const [name,im] of [
 ['uniform',scene()],['edge-contact',scene([['#223344',0,10,100,100]])],
 ['near-background',scene([['#e9e9e9',30,18,100,84]])],
 ['competing clutter',scene([['#123',15,35,45,60],['#321',100,35,45,60]])],
 ['two-tone background',scene([['#777',0,0,160,20],['#222',30,30,100,70]])]
]){
 const start=calls.length,res=go(im);assert.deepEqual(res,{ok:false,attempted:true},name);
 assert(calls.slice(start).every(c=>c.width===1&&c.height===1),'rejected fallback releases local canvases');
}
for(const reason of ['Separate competing foreground objects','Foreground touches photo edge','Foreground reaches photo edge','Foreground too small','Invalid mask values','Too many detached uncertain mask regions','Model unavailable']){
 const start=calls.length;assert.deepEqual(go(image,selected,'top',reason),{ok:false,attempted:false});assert.equal(calls.length,start);
}
assert(!go(image,{...selected,background:F.BACKGROUND}).attempted);
const invalid=F.automaticPlainFallback(image,selected,'top',weak,()=>{throw Error('allocation failed');});assert.deepEqual(invalid,{ok:false,attempted:true});
console.log('PASS one conservative automatic plain-background alternative: selected crop, pink review, byte-exact original, explicit pair rule, refusal reasons, failed allocation and canvas cleanup');
