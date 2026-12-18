const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('fs'),path=require('path');
const root=__dirname, cfg=JSON.parse(fs.readFileSync(path.join(root,'depth-manifest.json')));
const [W,H]=cfg.canvas;
function layer(){return createCanvas(W,H)}
async function main(){
 let [body,tee]=await Promise.all([loadImage(path.join(root,'assets/pilot-front-a-v3__master.png')),loadImage(path.join(root,'assets/tee-ecru__worn-cutout.png'))]);
 const rear=layer(),front=layer(),base=layer(),old=layer(),revised=layer();
 const rc=rear.getContext('2d'),fc=front.getContext('2d'),bc=base.getContext('2d');
 // Paint only rear-sleeve pixels in the rear buffer; remove the same regions from the front buffer.
 fc.drawImage(tee,0,0);
 for(const svg of cfg.rearSleevePaths){
  const p=new Path2D(svg);rc.save();rc.clip(p);rc.drawImage(tee,0,0);rc.restore();
  fc.globalCompositeOperation='destination-out';fc.fill(p);fc.globalCompositeOperation='source-over';
 }
 bc.drawImage(body,0,0);for(const r of cfg.hideBaseRects)bc.clearRect(...r);
 const a=old.getContext('2d'),b=revised.getContext('2d');
 a.drawImage(base,0,0);a.drawImage(tee,0,0);
 b.drawImage(rear,0,0);b.drawImage(base,0,0);b.drawImage(front,0,0);
 function save(c,n){fs.writeFileSync(path.join(root,'qa',n+'.png'),c.toBuffer('image/png'))}
 for(const [name,bg] of [['dark','#343730'],['light','#f5f2e9']]){
  for(const [mode,image] of [['before',old],['after',revised]]){
    const c=layer(),ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.drawImage(image,0,0);save(c,mode+'-'+name)
  }
 }
 const comparison=createCanvas(1100,620),cc=comparison.getContext('2d');
 cc.fillStyle='#343730';cc.fillRect(0,0,1100,620);cc.fillStyle='#fff';cc.font='700 20px sans-serif';
 for(const [i,img] of [old,revised].entries()){cc.fillText(i===0?'Before: sleeve over the arm':'After: arm occludes rear sleeve',22,29+i*310);cc.drawImage(img,210,485,565,130,0,40+i*310,1100,253)}
 save(comparison,'cuff-comparison');
}
main().catch(e=>{console.error(e);process.exit(1)})
