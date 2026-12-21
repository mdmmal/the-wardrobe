const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const P=require('./presentation');
const w=512,h=640;
function fixture(draw){const c=createCanvas(w,h);const ctx=c.getContext('2d');draw(ctx);return ctx.getImageData(0,0,w,h).data;}
function verify(rgba,expected){
 const bounds=P.alphaBounds(rgba,w,h);assert.deepEqual(bounds,expected);
 for(const [width,height] of [[150,120],[138,230],[310,82],[80,80],[241,380]]){
  for(const role of ['top','bottom','shoes','layer','watch','belt','bag','headwear']){
   const pad=P.inset(role,'layout'),f=P.fit(bounds,width,height,pad);
   const left=f.left+bounds.x*f.scale,top=f.top+bounds.y*f.scale,right=left+bounds.width*f.scale,bottom=top+bounds.height*f.scale;
   assert(left>=pad*width-1e-8&&right<=width*(1-pad)+1e-8);
   assert(top>=pad*height-1e-8&&bottom<=height*(1-pad)+1e-8);
   assert(Math.abs(left+right-width)<1e-8&&Math.abs(top+bottom-height)<1e-8);
   assert(Math.abs(f.width/f.height-w/h)<1e-8);
  }
 }
}
const top=fixture(c=>{c.fillStyle='#534b4a';c.fillRect(45,190,422,260);c.fillStyle='rgba(255,20,20,.05)';c.fillRect(40,184,1,1);});
const before=Buffer.from(top);
verify(top,{x:40,y:184,width:427,height:266});assert.deepEqual(Buffer.from(top),before);
verify(fixture(c=>{c.fillStyle='#345677';c.fillRect(147,50,210,540);}),{x:147,y:50,width:210,height:540});
verify(fixture(c=>{c.fillStyle='#222';c.fillRect(52,160,175,320);c.fillRect(300,155,150,325);}),{x:52,y:155,width:398,height:325});
verify(fixture(c=>{c.fillStyle='#eee';c.fillRect(90,100,332,440);}),{x:90,y:100,width:332,height:440});
console.log('PASS: wide top, tall denim, paired shoes, pale garment, every nonzero alpha pixel, 160 responsive role fits: centered, padded, aspect preserved, source pixels unchanged.');
for(const data of [fixture(()=>{}),fixture(c=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);}),fixture(c=>{c.fillRect(0,50,300,480);}),fixture(c=>{c.fillRect(128,128,15,15);})])assert.equal(P.alphaBounds(data,w,h),null);
assert.equal(P.alphaBounds(top,640,512),null);assert.equal(P.fit({x:0,y:0,width:513,height:42},100,100),null);assert.equal(P.fit({x:20,y:20,width:50,height:100},0,100),null);
assert(P.inset('watch','layout')>P.inset('top','layout'));assert.equal(P.inset('watch','closet'),P.inset('top','closet'));
console.log('PASS: opaque, empty, edge-touching, tiny, unexpected frame and invalid geometry decline; closet margins consistent.');
// The real renderer is exercised in construction-test; assert separation of
// live/history and the original fallback state in its actual HTML below.
const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync(require.resolve('./ui.js'),'utf8').split('function getWornPhoto')[0];
vm.runInNewContext(source+`
 const g={name:'Test',id:'x',role:'top',photo:'original',photoView:{image:'prepared',background:'plain-border-v1'}},raw={name:'Raw',id:'y',role:'bottom',photo:'raw'},reference={name:'Ref',id:'r',role:'accessory',source:'own',art:'tee'};
 const items={x:g,y:raw,r:reference},o={top:'x',bottom:'y',watch:'r'};
 const read=id=>items[id];
 const live=layout(o,read,true),history=layout(o,read),closet=art(g,'','closet');
 assert(live.includes('editorial-layout')&&live.includes('data-presentation-cutout="true"')&&live.includes('presentation-framed')&&live.includes('Illustrated equivalent'));
 assert.equal((live.match(/class="layout-piece"/g)||[]).length,3);
 assert(live.includes('data-original-src="original"')&&live.includes('src="prepared"')&&live.includes('src="raw"'));
 assert(!history.includes('editorial-layout')&&!history.includes('data-presentation-cutout')&&history.includes('src="prepared"'));
 assert(closet.includes('data-presentation-context="closet"'));
 assert(!art(raw).includes('presentation-art'));
`,{assert,ART:{tee:'image'},photoUrl:x=>x||'',colors:{Other:'#888'},roles:['top','bottom','shoes','layer','accessory'],extraSlots:['watch'],slots:['top','bottom','shoes','layer','accessory','watch'],slotName:{top:'Top',bottom:'Bottom',watch:'Watch'}});
console.log('PASS: actual live renderer uses accepted derivative and original fallback, raw photo contained, accessory retained, historical renderer untouched.');
// Simulate the DOM adapter using real canvas pixels and explicit resize events.
const instances=[];
class ResizeObserver {
 constructor(fn){this.fn=fn;this.targets=new Set();instances.push(this);}
 observe(x){this.targets.add(x);}
 unobserve(x){this.targets.delete(x);}
 disconnect(){this.targets.clear();}
}
const backing=createCanvas(w,h);backing.getContext('2d').fillRect(42,220,428,200);
const domContext={ResizeObserver,document:{createElement(){
 const c=createCanvas(1,1);
 return {set width(v){c.width=v},set height(v){c.height=v},getContext(){const ctx=c.getContext('2d');return {drawImage(im){ctx.drawImage(im.source,0,0)},getImageData:(...a)=>ctx.getImageData(...a)}}};
}}};
vm.createContext(domContext);vm.runInContext(fs.readFileSync(require.resolve('./presentation.js'),'utf8'),domContext);
const host={clientWidth:140,clientHeight:150,dataset:{presentationContext:'closet',presentationRole:'top'}};
const im={dataset:{presentationCutout:'true'},style:{removeProperty(k){delete this[k]}},src:'blob:fixture',source:backing,complete:true,naturalWidth:w,naturalHeight:h,isConnected:true,parentElement:host,addEventListener(type,fn){this.load=fn}};
const hydrate=()=>domContext.WardrobePresentation.hydrate({querySelectorAll:()=>[im]});
hydrate();assert.equal(im.dataset.presentationFit,'true');const initial=im.style.width;
host.clientWidth=200;instances[0].fn([{target:host}]);assert.notEqual(im.style.width,initial);
domContext.WardrobePresentation.reset(im);delete im.dataset.presentationCutout;
assert.equal(im.style.width,undefined);instances[0].fn([{target:host}]);assert.equal(im.style.width,undefined);
domContext.WardrobePresentation.hydrate({querySelectorAll:()=>[]});assert.equal(instances[0].targets.size,0);
im.load();assert.equal(im.dataset.presentationFit,undefined);
console.log('PASS: read-only DOM adapter mock with native canvas pixels, responsive resize, original fallback reset and stale-render observer cleanup.');
