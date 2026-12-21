'use strict';
const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas'),Q=require('./capture-quality');
const make=()=>createCanvas(1,1);
function scene(paint,w=320,h=400){const c=createCanvas(w,h),x=c.getContext('2d');paint(x,w,h);return c;}
const bg=x=>{x.fillStyle='#eee6dc';x.fillRect(0,0,320,400);x.fillStyle='#303c50';};
const view={turn:0,edges:[0,0,0,0]},q=(c,v=view,opts={})=>Q.fromImage(c,make,v,opts);
let c=scene(x=>{bg(x);x.fillRect(80,75,160,250);});
assert.equal(q(c).state,'clear');
let d=scene(x=>{x.fillStyle='#101010';x.fillRect(0,0,320,400);});
assert.equal(q(d).code,'dark');
d=scene(x=>{x.fillStyle='#fafafa';x.fillRect(0,0,320,400);});assert.equal(q(d).code,'bright');
d=scene(x=>{x.fillStyle='#808080';x.fillRect(0,0,320,400);});assert.equal(q(d).code,'detail');
assert.equal(q(scene(()=>{})).code,'empty');
assert.equal(q(scene(x=>{x.fillStyle='#333';x.fillRect(0,0,12,12);},16,16)).code,'resolution');
d=scene(x=>{bg(x);x.fillRect(100,0,120,250);});assert.equal(q(d).code,'edge');
d=scene(x=>{bg(x);x.fillRect(55,70,85,240);x.fillRect(180,70,85,240);});
assert.equal(q(d).code,'multiple');assert.equal(q(d,view,{pair:true}).state,'clear');
assert.equal(q(d,{turn:0,edges:[0,5,50,5]}).state,'clear'); // isolate left, no padding tricks
assert.equal(q(d,{turn:1,edges:[5,0,5,50]}).state,'clear');
assert.equal(q(d,{turn:2,edges:[50,5,0,5]}).state,'clear');
assert.equal(q(d,{turn:3,edges:[5,50,5,0]}).state,'clear');
assert.equal(Q.assess([],0,0).state,'review');
d=scene(x=>{bg(x);x.fillRect(150,170,10,15);});assert.equal(q(d).code,'contrast');
d=scene(x=>{for(let i=0;i<320;i+=20){x.fillStyle=i%40?'#bfa898':'#e8dfd1';x.fillRect(i,0,20,400);}x.fillStyle='#333';x.fillRect(80,75,160,250);});assert.equal(q(d).state,'review');
d=scene(x=>{x.fillStyle='#111';x.fillRect(80,75,160,250);});assert.equal(q(d).state,'clear');
const before=c.toBuffer('image/png');let scratch;Q.fromImage(c,()=>scratch=make());assert.equal(scratch.width,1);assert(c.toBuffer('image/png').equals(before));
console.log('PASS: bounded source-region quality checks, exposure/no-detail/empty/resolution rejection, edge and competing objects, shoe-pair exception, rotated crop, uncertain background, transparent cutout and original preservation.');
