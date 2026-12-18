/* Shared native-pixel rendering core; no DOM or external dependencies. */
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
 function render(target,state,{rawShoes=false,background=null}={}){
  const ctx=target.getContext('2d');ctx.clearRect(0,0,W,H);
  if(background){ctx.fillStyle=background;ctx.fillRect(0,0,W,H)}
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
  return target;
 }
 return render;
}
if(typeof module!=='undefined')module.exports={makeRenderer};else root.WardrobeRenderer={makeRenderer};
})(typeof globalThis!=='undefined'?globalThis:this);
