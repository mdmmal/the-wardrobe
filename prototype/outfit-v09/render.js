/* Shared native-pixel renderer v0.9; worn-reference path extraction at runtime. */
(function(root){
function makeRenderer({canvas,Path2D,images,config}){
 const [W,H]=config.canvas, blank=()=>canvas(W,H);
 const clipSource=(paths)=>{
  const output=blank(),ctx=output.getContext('2d');
  for(const p of paths){ctx.save();ctx.clip(new Path2D(p));ctx.drawImage(images.contactSource,0,0);ctx.restore()}
  return output;
 };
 function build(){
  const rear=blank(),front=blank(),masked=blank(),r=rear.getContext('2d'),f=front.getContext('2d'),b=masked.getContext('2d');
  f.drawImage(images.tee,0,0);
  for(const data of config.tee.visibility.rearSleevePaths){const p=new Path2D(data);r.save();r.clip(p);r.drawImage(images.tee,0,0);r.restore();f.globalCompositeOperation='destination-out';f.fill(p);f.globalCompositeOperation='source-over'}
  b.drawImage(images.master,0,0);for(const rect of config.tee.visibility.hideBaseRects)b.clearRect(...rect);
  const teeUnder=blank(),t=teeUnder.getContext('2d');t.drawImage(front,0,0);for(const r of config.jacket.teeFrontOcclusionRects)t.clearRect(...r);
  return {rear,front,masked,teeUnder,jacket:clipSource(config.jacket.frontPaths),cap:clipSource(config.cap.frontPaths)};
 }
 const kit=build(),scratch=blank();
 function under(ctx,state,rawShoes){
  if(state.tee&&!state.jacket)ctx.drawImage(kit.rear,0,0);
  ctx.drawImage(state.tee?kit.masked:images.master,0,0);
  if(state.shoe!=='none'){
   const shoe=config.shoes[state.shoe],im=images[state.shoe],x=shoe.splitX,[x0,y0,x1,y1]=shoe.crop,h=y1-y0;
   if(rawShoes)ctx.drawImage(im,x0,y0,x1-x0,h,x0,y0,x1-x0,h);
   else{const [lx,ly]=shoe.leftOffset,[rx,ry]=shoe.rightOffset;ctx.drawImage(im,x0,y0,x-x0,h,x0+lx,y0+ly,x-x0,h);ctx.drawImage(im,x,y0,x1-x,h,x+rx,y0+ry,x1-x,h)}
  }
  if(state.denim){const [x0,y0,x1,y1]=config.denim.crop,[dx,dy]=config.denim.placement;ctx.drawImage(images.denim,x0,y0,x1-x0,y1-y0,x0+dx,y0+dy,x1-x0,y1-y0)}
  if(state.tee)ctx.drawImage(state.jacket?kit.teeUnder:kit.front,0,0)
 }
 function cap(ctx){
  ctx.save();ctx.translate(...config.cap.placement);
  ctx.save();ctx.clip(new Path2D(config.cap.shadowPath));let g=ctx.createLinearGradient(0,config.cap.shadowGradient.fromY,0,config.cap.shadowGradient.toY);for(const [at,color] of config.cap.shadowGradient.stops)g.addColorStop(at,color);ctx.fillStyle=g;ctx.fillRect(410,100,160,82);ctx.restore();
  ctx.drawImage(kit.cap,0,0);ctx.restore()
 }
 function render(target,state,{rawShoes=false,background=null,rawJacket=false}={}){
  const ctx=target.getContext('2d');ctx.clearRect(0,0,W,H);
  if(background){ctx.fillStyle=background;ctx.fillRect(0,0,W,H)}
  if(state.jacket){const s=scratch.getContext('2d');s.clearRect(0,0,W,H);under(s,state,rawShoes);
   if(!rawJacket){s.save();s.globalCompositeOperation='destination-out';for(const p of config.jacket.underlayerOcclusionPaths)s.fill(new Path2D(p));s.restore()}
   s.drawImage(kit.jacket,0,0);ctx.drawImage(scratch,0,0)
  }else under(ctx,state,rawShoes);
  if(state.cap)cap(ctx);
  return target;
 }
 return render;
}
if(typeof module!=='undefined')module.exports={makeRenderer};else root.WardrobeRenderer={makeRenderer};
})(typeof globalThis!=='undefined'?globalThis:this);
