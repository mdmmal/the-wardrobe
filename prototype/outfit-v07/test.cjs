const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {makeRenderer}=require('./render.js'),config=require('./manifest.json'),dir=__dirname,assetDir=path.join(dir,'assets'),[W,H]=config.canvas;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const file=a=>path.join(assetDir,a.file), state=(tee,denim,shoe)=>({tee,denim,shoe});
const records=[config.master,config.tee.asset,config.denim.asset,config.denim.source,...Object.values(config.shoes).flatMap(s=>[s.asset,s.source])];
(async()=>{
 const lines=[];const report=s=>{lines.push(s);console.log(s)};
 for(const a of records){assert.equal(sha(fs.readFileSync(file(a))),a.sha256);let i=await loadImage(file(a));assert.deepEqual([i.width,i.height],a.canvas)}
 report('PASS: SHA-256 and actual canvas dimensions match all eight recorded source/cutout files.');
 const images={};for(const [k,a] of Object.entries({master:config.master,tee:config.tee.asset,denim:config.denim.asset,runner:config.shoes.runner.asset,loafer:config.shoes.loafer.asset}))images[k]=await loadImage(file(a));
 const make=()=>createCanvas(W,H),render=makeRenderer({canvas:createCanvas,Path2D,images,config}),out=make(),bg='#f5f2e9';
 const px=c=>Buffer.from(c.getContext('2d').getImageData(0,0,W,H).data), png=c=>c.toBuffer('image/png');
 const base=make();base.getContext('2d').drawImage(images.master,0,0);const basePixels=px(base);
 render(out,state(false,false,'none'));assert.ok(px(out).equals(basePixels));report('PASS: all-off matches immutable source rendered RGBA exactly.');
 const catalog={};
 for(const tee of [false,true])for(const denim of [false,true])for(const shoe of ['none','runner','loafer']){
  let key=[+tee,+denim,shoe].join('-');render(out,state(tee,denim,shoe));catalog[key]=sha(px(out));
  render(out,state(true,true,'loafer'));render(out,state(tee,denim,shoe));assert.equal(sha(px(out)),catalog[key]);
 }
 assert.equal(new Set(Object.values(catalog)).size,12);report('PASS: all 12 toggle states distinct and deterministic after intervening loafer outfit.');
 render(out,state(true,true,'runner'));let runner=px(out);render(out,state(true,true,'loafer'));let loafer=px(out);
 let changed=0,minY=H,maxY=-1;
 for(let p=0;p<runner.length;p+=4){if(runner[p]!==loafer[p]||runner[p+1]!==loafer[p+1]||runner[p+2]!==loafer[p+2]||runner[p+3]!==loafer[p+3]){changed++;let y=Math.floor(p/4/W);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}
 assert.ok(changed>0&&minY>=1412);report('PASS: shoe swap changes '+changed+' pixels only within vertical shoe region y='+minY+'..'+maxY+'; entire upper body and denim outside contact unchanged.');
 render(out,state(true,true,'runner'));assert.ok(px(out).equals(runner));render(out,state(false,false,'none'));assert.ok(px(out).equals(basePixels));report('PASS: returning to original outfit restores identical pixels; clearing removes garment masks.');
 const qa=path.join(dir,'qa');fs.mkdirSync(qa,{recursive:true});
 for(const [name,s] of Object.entries({'full':state(true,true,'runner'),'full-loafers':state(true,true,'loafer'),'tee-denim':state(true,true,'none'),'sneakers-only':state(false,false,'runner'),'loafers-only':state(false,false,'loafer'),'denim-only':state(false,true,'none'),'base':state(false,false,'none')})){
  for(const [theme,background] of Object.entries({light:bg,dark:'#343730'})){
    render(out,s,{background});fs.writeFileSync(path.join(qa,name+'-'+theme+'.png'),png(out));
  }
 }
 for(const shoe of ['runner','loafer']){render(out,state(true,true,shoe),{background:bg,rawShoes:true});fs.writeFileSync(path.join(qa,shoe+'-uncalibrated-light.png'),png(out))}
 fs.writeFileSync(path.join(qa,'test-results.txt'),lines.join('\n')+'\nBrowser/device not exercised; local Chromium launcher missing binary. Tests use native Canvas bindings, not browser. Pixel checks are not automated fashion or visual acceptance.\n');
})().catch(e=>{console.error(e);process.exit(1)});
