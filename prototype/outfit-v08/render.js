/* Shared native-pixel rendering core; v0.8. No DOM or external dependencies. */
(function(root){
function makeRenderer({canvas,Path2D,images,config}){
 const [W,H]=config.canvas, blank=()=>canvas(W,H);
 function build(){
  const rear=blank(), front=blank(), masked=blank(), r=rear.getContext('2d'), f=front.getContext('2d'), b=masked.getContext('2d');
  f.drawImage(images.tee,0,0);
  for(const data of config.tee.visibility.rearSleevePaths){
   const p=new Path2D(data);r.save();r.clip(p);r.drawImage(images.tee,0,0);r.restore();
   f.globalCompositeOperation='destination-out';f.fill(p);f.globalCompositeOperation='source-over';
  }
  b.drawImage(images.master,0,0);for(const rect of config.tee.visibility.hideBaseRects)b.clearRect(...rect);
  return {rear,front,masked};
 }
 const kit=build();
 const scratch=blank();
 function drawCrop(ctx,im,item){
  const [x0,y0,x1,y1]=item.crop,[tx,ty]=item.placement,s=item.scale,w=x1-x0,h=y1-y0;
  ctx.drawImage(im,x0,y0,w,h,tx+x0*s,ty+y0*s,w*s,h*s);
 }
 function under(ctx,state,{rawShoes}){
  if(state.tee)ctx.drawImage(kit.rear,0,0);
  ctx.drawImage(state.tee?kit.masked:images.master,0,0);
  if(state.shoe!=='none'){
   const shoe=config.shoes[state.shoe],im=images[state.shoe],x=shoe.splitX,[x0,y0,x1,y1]=shoe.crop,h=y1-y0;
   if(rawShoes)ctx.drawImage(im,x0,y0,x1-x0,h,x0,y0,x1-x0,h);
   else{
    const [lx,ly]=shoe.leftOffset,[rx,ry]=shoe.rightOffset;
    ctx.drawImage(im,x0,y0,x-x0,h,x0+lx,y0+ly,x-x0,h);
    ctx.drawImage(im,x,y0,x1-x,h,x+rx,y0+ry,x1-x,h);
   }
  }
  if(state.denim){const [x0,y0,x1,y1]=config.denim.crop,[dx,dy]=config.denim.placement;ctx.drawImage(images.denim,x0,y0,x1-x0,y1-y0,x0+dx,y0+dy,x1-x0,y1-y0);}
  if(state.tee)ctx.drawImage(kit.front,0,0);
 }
 function render(target,state,{rawShoes=false,background=null,rawJacket=false}={}){
  const ctx=target.getContext('2d');ctx.clearRect(0,0,W,H);
  if(background){ctx.fillStyle=background;ctx.fillRect(0,0,W,H)}
  if(state.jacket){
   const s=scratch.getContext('2d');s.clearRect(0,0,W,H);under(s,state,{rawShoes});
   if(!rawJacket){s.save();s.globalCompositeOperation='destination-out';for(const p of config.jacket.underlayerOcclusionPaths)s.fill(new Path2D(p));s.restore()}
   drawCrop(s,images.jacket,config.jacket);ctx.drawImage(scratch,0,0);
  }else under(ctx,state,{rawShoes});
  if(state.cap)drawCrop(ctx,images.cap,config.cap);
  return target;
 }
 return render;
}
if(typeof module!=='undefined')module.exports={makeRenderer};else root.WardrobeRenderer={makeRenderer};
})(typeof globalThis!=='undefined'?globalThis:this);
