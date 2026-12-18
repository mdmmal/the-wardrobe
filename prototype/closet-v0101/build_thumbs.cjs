const fs=require('fs'),{createCanvas,loadImage,Path2D}=require('@napi-rs/canvas'),m=require('../outfit-v09/manifest.json');
const src='../outfit-v09/assets/',out='./thumbs';fs.mkdirSync(out,{recursive:true});
async function run(){const entries={tee:[m.tee.asset.file,m.tee.asset.alphaBounds8],denim:[m.denim.asset.file,m.denim.crop],runner:[m.shoes.runner.asset.file,m.shoes.runner.crop],loafer:[m.shoes.loafer.asset.file,m.shoes.loafer.crop]};
 const ref=await loadImage(src+m.contactSource.file);
 for(const k of ['jacket','cap']){const c=createCanvas(...m.canvas),cx=c.getContext('2d');for(const p of m[k].frontPaths){cx.save();cx.clip(new Path2D(p));cx.drawImage(ref,0,0);cx.restore();}const a=cx.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;for(let i=3;i<a.length;i+=4)if(a[i]>16){const p=(i-3)/4,x=p%c.width,y=Math.floor(p/c.width);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}entries[k]=[c,[x0,y0,x1+1,y1+1]];}
 for(const [k,[f,[x0,y0,x1,y1]]] of Object.entries(entries)){const im=typeof f==='string'?await loadImage(src+f):f;const c=createCanvas(320,320),cx=c.getContext('2d'),scale=Math.min(288/(x1-x0),288/(y1-y0)),w=(x1-x0)*scale,h=(y1-y0)*scale;cx.drawImage(im,x0,y0,x1-x0,y1-y0,(320-w)/2,(320-h)/2,w,h);fs.writeFileSync(out+'/'+k+'.png',c.toBuffer('image/png'));}
}run().catch(e=>{console.error(e);process.exit(1)})
