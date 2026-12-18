const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {makeRenderer}=require('./render.js'),config=require('./manifest.json'),dir=__dirname,assetDir=path.join(dir,'assets'),[W,H]=config.canvas;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const file=a=>path.join(assetDir,a.file), state=(tee,denim,shoe,jacket=false,cap=false)=>({tee,denim,shoe,jacket,cap});
const records=[config.master,config.tee.asset,config.denim.asset,config.denim.source,...Object.values(config.shoes).flatMap(s=>[s.asset,s.source]),config.contactSource];
(async()=>{
 const lines=[];const report=s=>{lines.push(s);console.log(s)};
 for(const a of records){assert.equal(sha(fs.readFileSync(file(a))),a.sha256);let i=await loadImage(file(a));assert.deepEqual([i.width,i.height],a.canvas)}
 report('PASS: SHA-256 and actual dimensions match all '+records.length+' recorded files.');
 const images={};for(const [k,a] of Object.entries({master:config.master,tee:config.tee.asset,denim:config.denim.asset,runner:config.shoes.runner.asset,loafer:config.shoes.loafer.asset,contactSource:config.contactSource}))images[k]=await loadImage(file(a));
 const make=()=>createCanvas(W,H),render=makeRenderer({canvas:createCanvas,Path2D,images,config}),out=make(),bg='#f5f2e9';
 const px=c=>Buffer.from(c.getContext('2d').getImageData(0,0,W,H).data),png=c=>c.toBuffer('image/png');
 const base=make();base.getContext('2d').drawImage(images.master,0,0);const basePixels=px(base);
 const prev=fs.existsSync(path.join(dir,'../outfit-v07/render.js'))?'../outfit-v07/':'../wardrobe-outfit-v07/';const old=require(prev+'render.js'),oldConfig=require(prev+'manifest.json');
 const oldRender=old.makeRenderer({canvas:createCanvas,Path2D,images,config:oldConfig}),prior=make();
 for(const t of [false,true])for(const d of [false,true])for(const s of ['none','runner','loafer']){
   oldRender(prior,state(t,d,s));render(out,state(t,d,s));assert.ok(px(out).equals(px(prior)));
 }
 report('PASS: all 12 v0.7 states exactly match archived renderer with no jacket or cap.');
 render(out,state(false,false,'none'));assert.ok(px(out).equals(basePixels));report('PASS: all-off matches immutable source rendered RGBA exactly.');
 const catalog={};
 for(const tee of [false,true])for(const denim of [false,true])for(const shoe of ['none','runner','loafer'])for(const jacket of [false,true])for(const cap of [false,true]){
  let key=[+tee,+denim,shoe,+jacket,+cap].join('-');let s=state(tee,denim,shoe,jacket,cap);render(out,s);catalog[key]=sha(px(out));
  render(out,state(true,true,'loafer',true,true));render(out,s);assert.equal(sha(px(out)),catalog[key]);
 }
 assert.equal(new Set(Object.values(catalog)).size,48);report('PASS: all 48 toggle states distinct and deterministic after intervening full outfit.');
 function diff(a,b){let n=0,x0=W,x1=-1,y0=H,y1=-1;for(let p=0;p<a.length;p+=4){if(a[p]!==b[p]||a[p+1]!==b[p+1]||a[p+2]!==b[p+2]||a[p+3]!==b[p+3]){n++;const x=p/4%W,y=Math.floor(p/4/W);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return{n,x0,x1,y0,y1}}
 function draw(s,opts){render(out,s,opts);return px(out)}
 for(const s of ['runner','loafer']){
  const core=draw(state(true,true,s)),jacket=draw(state(true,true,s,true)),cap=draw(state(true,true,s,false,true)),both=draw(state(true,true,s,true,true));
  let j=diff(core,jacket),c=diff(jacket,both),c0=diff(core,cap),j0=diff(cap,both); 
  assert.ok(j.n>0&&j.x0>=208&&j.x1<=780&&j.y0>=229&&j.y1<=849);
  assert.deepEqual(j,j0);assert.deepEqual(c,c0);assert.ok(c.n>0&&c.x0>=410&&c.x1<575&&c.y0>=38&&c.y1<182);
  report('PASS: '+s+' jacket toggle changes '+j.n+' pixels in x='+j.x0+'..'+j.x1+', y='+j.y0+'..'+j.y1+'; cap changes '+c.n+' in x='+c.x0+'..'+c.x1+', y='+c.y0+'..'+c.y1+'. Layer order does not affect non-contact region.');
  const back=draw(state(true,true,s,true),{rawJacket:true}),m=diff(back,jacket);assert.ok(m.n>0);for(let i=0;i<back.length;i+=4){if(back[i]!==jacket[i]||back[i+1]!==jacket[i+1]||back[i+2]!==jacket[i+2]||back[i+3]!==jacket[i+3]){const x=i/4%W,y=Math.floor(i/4/W);assert.ok((x>=330&&x<=347&&y>=586&&y<=675)||(x>=641&&x<=656&&y>=602&&y<=662));}}report('PASS: jacket contact masks change '+m.n+' pixels only within two inner-arm wedges.');
  assert.ok(draw(state(true,true,s)).equals(core));
 }
 for(const j of [false,true])for(const c of [false,true]){
 let q=diff(draw(state(true,true,'runner',j,c)),draw(state(true,true,'loafer',j,c)));assert.ok(q.n>0&&q.y0>=1412);report('PASS: shoe swap with jacket='+j+', cap='+c+' modifies only y='+q.y0+'..'+q.y1+' ('+q.n+' pixels).');
 }
 assert.ok(draw(state(false,false,'none')).equals(basePixels));report('PASS: clear removes all active masks and returns the immutable base.');
 const qa=path.join(dir,'qa');fs.mkdirSync(qa,{recursive:true});
 for(const shoe of ['runner','loafer'])for(const j of [false,true])for(const c of [false,true])for(const [theme,background] of Object.entries({light:bg,dark:'#343730'})){
    render(out,state(true,true,shoe,j,c),{background});fs.writeFileSync(path.join(qa,[shoe,+j,+c,theme].join('-')+'.png'),png(out));
 }
 for(const [name,s] of Object.entries({'jacket-only':state(false,false,'none',true),'cap-only':state(false,false,'none',false,true),'base':state(false,false,'none')})){render(out,s,{background:bg});fs.writeFileSync(path.join(qa,name+'.png'),png(out))}
 render(out,state(true,true,'runner',true),{background:bg,rawJacket:true});fs.writeFileSync(path.join(qa,'jacket-before-mask.png'),png(out));
 fs.writeFileSync(path.join(qa,'test-results.txt'),lines.join('\n')+'\nBrowser/device not exercised; local Chromium launcher missing binary. Tests use native Canvas bindings, not browser. Pixel checks are not automated fashion or visual acceptance.\n');
})().catch(e=>{console.error(e);process.exit(1)});
