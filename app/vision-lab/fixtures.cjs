/* Public project art composited into synthetic test scenes with exact alpha truth. */
'use strict';
const path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const SIDE=320,N=SIDE*SIDE,assets=path.resolve(__dirname,'../../prototype/outfit-v07/assets');
async function scene(name,opts={}){
 const c=createCanvas(360,520),ctx=c.getContext('2d'),gt=createCanvas(360,520),g=gt.getContext('2d'),im=ctx.createImageData(360,520);
 for(let y=0;y<520;y++)for(let x=0;x<360;x++){const v=opts.bg==='dark'?42+Math.sin(x/18)*8:opts.bg==='plain'?210:135+Math.floor(x/23)%2*35+Math.sin(y/22)*11+Math.sin(x/3)*4+Math.round((x/360)*26);im.data.set([v+8,v,v-10,255],(y*360+x)*4);}
 ctx.putImageData(im,0,0);
 if(opts.clutter){ctx.fillStyle='#9b202a';ctx.fillRect(0,0,100,42);ctx.fillStyle='#251b1a';ctx.fillRect(15,460,45,65);ctx.fillRect(295,475,45,45);}
 if(!opts.empty){
  const art=await loadImage(path.join(assets,name)),tmp=createCanvas(art.width,art.height),z=tmp.getContext('2d');z.drawImage(art,0,0);
  const data=z.getImageData(0,0,art.width,art.height).data;let l=art.width,t=art.height,r=0,b=0;
  for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++)if(data[(y*art.width+x)*4+3]>32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
  const w=opts.width||270,h=w*(b-t)/(r-l),scale=Math.min(1,390/h),dw=w*scale,dh=h*scale,x=opts.clipped?-30:(360-dw)/2,y=opts.off?65:(520-dh)/2;
  g.drawImage(art,l,t,r-l,b-t,x,y,dw,dh);
  if(opts.darkGarment){const gd=g.getImageData(0,0,360,520);for(let i=0;i<gd.data.length;i+=4)if(gd.data[i+3]){const v=gd.data[i]*.15;gd.data[i]=v+7;gd.data[i+1]=v+5;gd.data[i+2]=v+4;}g.putImageData(gd,0,0);}
  ctx.drawImage(gt,0,0);
 }
 const resize=c=>{const q=createCanvas(SIDE,SIDE),ctx=q.getContext('2d');ctx.drawImage(c,0,0,SIDE,SIDE);return ctx.getImageData(0,0,SIDE,SIDE).data;};
 const rgba=resize(c),resizeTruth=resize(gt),truth=Uint8Array.from({length:N},(_,i)=>resizeTruth[i*4+3]);
 return {rgba,truth,c};
}
module.exports={scene};
