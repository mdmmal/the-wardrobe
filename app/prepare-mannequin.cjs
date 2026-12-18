/* Build-time preparation from the immutable v0.9 native art and its reviewed
 * candidate contact geometry. The original source and renderer stay intact. */
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../prototype/outfit-v09');
const config=require(path.join(root,'manifest.json'));
const {makeRenderer}=require(path.join(root,'render.js'));
const {compose,partsFor}=require('./mannequin.js');
const [W,H]=config.canvas;
const blank=()=>createCanvas(W,H);
const ctx=c=>c.getContext('2d');
const draw=(c,im,...args)=>ctx(c).drawImage(im,...(args.length?args:[0,0]));
async function prepare(){
 const images={}; for(const [id,a] of Object.entries({master:config.master,tee:config.tee.asset,denim:config.denim.asset,runner:config.shoes.runner.asset,loafer:config.shoes.loafer.asset,contactSource:config.contactSource})) images[id]=await loadImage(path.join(root,'assets',a.file));
 const layers={};
 const rear=blank(),front=blank(),masked=blank();draw(front,images.tee);
 for(const p of config.tee.visibility.rearSleevePaths){const shape=new Path2D(p),r=ctx(rear),f=ctx(front);r.save();r.clip(shape);r.drawImage(images.tee,0,0);r.restore();f.globalCompositeOperation='destination-out';f.fill(shape);f.globalCompositeOperation='source-over';}
 draw(masked,images.master);for(const r of config.tee.visibility.hideBaseRects)ctx(masked).clearRect(...r);
 layers.body=blank();draw(layers.body,rear);draw(layers.body,masked);layers.bodyLayer=masked;layers.tee=front;
 layers.teeLayer=blank();draw(layers.teeLayer,front);for(const r of config.jacket.teeFrontOcclusionRects)ctx(layers.teeLayer).clearRect(...r);
 for(const id of ['runner','loafer']){const c=layers[id]=blank(),s=config.shoes[id],x=s.splitX,[x0,y0,x1,y1]=s.crop,h=y1-y0,[lx,ly]=s.leftOffset,[rx,ry]=s.rightOffset;draw(c,images[id],x0,y0,x-x0,h,x0+lx,y0+ly,x-x0,h);draw(c,images[id],x,y0,x1-x,h,x+rx,y0+ry,x1-x,h);}
 const denim=layers.denim=blank(),[x0,y0,x1,y1]=config.denim.crop,[dx,dy]=config.denim.placement;draw(denim,images.denim,x0,y0,x1-x0,y1-y0,x0+dx,y0+dy,x1-x0,y1-y0);
 const clip=(c,paths)=>{for(const p of paths){const k=ctx(c);k.save();k.clip(new Path2D(p));k.drawImage(images.contactSource,0,0);k.restore();}};
 layers.jacket=blank();clip(layers.jacket,config.jacket.frontPaths);
 layers.jacketCut=blank();for(const p of config.jacket.underlayerOcclusionPaths)ctx(layers.jacketCut).fill(new Path2D(p));
 const capFront=blank();clip(capFront,config.cap.frontPaths);const cap=layers.cap=blank(),k=ctx(cap);
 k.save();k.translate(...config.cap.placement);k.save();k.clip(new Path2D(config.cap.shadowPath));let g=k.createLinearGradient(0,config.cap.shadowGradient.fromY,0,config.cap.shadowGradient.toY);for(const [at,color] of config.cap.shadowGradient.stops)g.addColorStop(at,color);k.fillStyle=g;k.fillRect(410,100,160,82);k.restore();k.drawImage(capFront,0,0);k.restore();
 // Trim only zero-alpha outer bounds. Keep native position and exact masks.
 const pack={version:'v09-prepared-1',canvas:[W,H],layers:{}},decoded={};
 for(const [id,c] of Object.entries(layers)){
  const a=ctx(c).getImageData(0,0,W,H).data;let l=W,t=H,r=0,b=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);}
  assert(r>l&&b>t,id);const crop=createCanvas(r-l,b-t);draw(crop,c,l,t,r-l,b-t,0,0,r-l,b-t);
  const src='data:image/png;base64,'+crop.toBuffer('image/png').toString('base64');
  pack.layers[id]={x:l,y:t,width:r-l,height:b-t,src};decoded[id]=await loadImage(crop.toBuffer('image/png'));
 }
 // Test the exact encoded-and-decoded assets used in the client, not just
 // the preparation source. Rounding at alpha compositing boundaries can
 // differ a tiny amount; use opaque pixels and bounded max/mean errors.
 const original=makeRenderer({canvas:createCanvas,Path2D,images,config});
 const actual=blank(),expected=blank(),result=blank();
 for(const shoe of ['runner','loafer'])for(const layer of [0,1])for(const cap of [0,1]){
  const key=[shoe,layer,cap].join('-');assert(partsFor(key));
  compose(actual,key,pack,decoded);
  ctx(result).fillStyle='#e8e3d8';ctx(result).fillRect(0,0,W,H);draw(result,actual);
  original(expected,{tee:true,denim:true,shoe,jacket:!!layer,cap:!!cap},{background:'#e8e3d8'});
  const a=ctx(result).getImageData(0,0,W,H).data,b=ctx(expected).getImageData(0,0,W,H).data;let sum=0,large=0,max=0;
  for(let i=0;i<a.length;i+=4){let error=0;for(let j=0;j<3;j++)error=Math.max(error,Math.abs(a[i+j]-b[i+j]));sum+=error;max=Math.max(max,error);if(error>12)large++;}
  assert(sum/(W*H)<0.15&&large/(W*H)<0.001,'Prepared layer mismatch: '+key+' mean='+sum/(W*H)+' large='+large+' max='+max);
  console.log('PASS prepared composition',key,'mean pixel error', (sum/(W*H)).toFixed(4),'pixels >12',large,'max',max);
 }
 fs.writeFileSync(process.argv[2],JSON.stringify(pack));
}
prepare().catch(e=>{console.error(e);process.exit(1);});
