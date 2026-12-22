const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas'),S=require('./shape-suggest');
const w=512,h=640;
function raster(draw){
 const c=createCanvas(w,h),ctx=c.getContext('2d');ctx.fillStyle='#526777';draw(ctx);
 return ctx.getImageData(0,0,w,h).data;
}
const tee=ctx=>{ctx.fillRect(145,104,222,406);ctx.fillRect(54,158,404,106);};
const knit=ctx=>{ctx.fillRect(145,104,222,406);ctx.fillRect(54,158,404,106);ctx.fillRect(54,264,60,210);ctx.fillRect(398,264,60,210);};
const shorts=ctx=>{ctx.fillRect(112,155,288,124);ctx.fillRect(112,279,122,188);ctx.fillRect(278,279,122,188);};
const test=(draw,role,field,value)=>{const rgba=raster(draw),before=Buffer.from(rgba),hint=S.suggest(rgba,w,h,role);
 assert.equal(hint?.field,field);assert.equal(hint?.value,value);assert.deepEqual(Buffer.from(rgba),before);};
test(tee,'top','sleeves','short');
test(knit,'layer','sleeves','long');
test(shorts,'bottom','subtype','shorts');
console.log('PASS clear symmetric short sleeve, separated long sleeve and short two-leg masks; exact raster retained');
const none=(draw,role='top')=>assert.equal(S.suggest(raster(draw),w,h,role),null);
none(tee,'bottom');none(tee,'shoes');none(shorts,'top');none(knit,'accessory');
none(ctx=>ctx.fillRect(145,104,222,406)); // generic rectangle
none(ctx=>{ctx.fillRect(112,50,288,124);ctx.fillRect(112,174,122,410);ctx.fillRect(278,174,122,410);},'bottom');
none(ctx=>{ctx.save();ctx.translate(512,0);ctx.rotate(Math.PI/2);tee(ctx);ctx.restore();});
none(ctx=>{ctx.save();ctx.translate(0,640);ctx.scale(1,-1);shorts(ctx);ctx.restore();},'bottom');
none(ctx=>{tee(ctx);ctx.fillRect(16,20,30,30);});
none(ctx=>{ctx.fillRect(145,104,222,406);ctx.fillRect(54,158,313,106);});
none(ctx=>{ctx.fillRect(0,0,512,640);});
none(ctx=>{ctx.globalAlpha=.3;tee(ctx);});
none(ctx=>{ctx.fillRect(0,100,450,100);ctx.fillRect(150,200,200,300);});
assert.equal(S.suggest(new Uint8Array(4),1,1,'top'),null);
console.log('PASS abstain on unsupported role, rectangle, full-length legs, rotated/inverted mask, multiple objects, asymmetry, opaque, weak alpha and clipped pieces');
