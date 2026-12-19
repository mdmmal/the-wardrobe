/* Deterministic garment-shaped scene diagnostics. Exact synthetic masks,
 * deliberately not owner captures or a claim of real-image accuracy.
 * Optional output directory creates local evidence; no production assets. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas');
const F=require('./photo-prep'),W=320,H=400,N=W*H;
const shirt=[[125,65],[195,65],[208,73],[270,110],[245,175],[218,159],[218,320],[102,320],[102,159],[75,175],[50,110],[112,73]];
const trousers=[[106,65],[214,65],[223,150],[233,340],[178,340],[160,192],[142,340],[87,340],[97,150]];
const jacket=[[115,65],[205,65],[220,80],[260,95],[284,290],[244,305],[224,173],[224,330],[96,330],[96,173],[76,305],[36,290],[60,95],[100,80]];
const inPoly=(x,y,poly)=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;};
const shape=poly=>(x,y)=>inPoly(x,y,poly);
const rect=(a,b,c,d)=>(x,y)=>x>=a&&x<c&&y>=b&&y<d;
const shoes=(x,y)=>((x-103)/42)**2+((y-200)/108)**2<=1||((x-217)/42)**2+((y-200)/108)**2<=1;
const tee=shape(shirt),pants=shape(trousers),coat=shape(jacket);
const cream=[232,229,219],navy=[43,57,79],white=[238,236,233],dark=[31,33,37],rust=[150,71,43];
const mod=(rgb,n)=>rgb.map(v=>Math.max(0,Math.min(255,v+n)));
const smooth=(x,y)=>(x-160)*.035+(y-200)*.02;
const noise=(x,y)=>((x*17+y*13+x*y*3)%7)-3;
const spec=[
 {id:'plain-tee',mask:tee,bg:()=>cream,fg:()=>navy,expect:'clean'},
 {id:'light-tee-dark-background',mask:tee,bg:()=>dark,fg:()=>white,expect:'clean'},
 {id:'patterned-knit',mask:coat,bg:()=>cream,fg:(x,y)=>[navy,rust,white][Math.floor((x+y)/18)%3],expect:'clean'},
 {id:'wide-trouser',mask:pants,bg:()=>cream,fg:()=>dark,expect:'clean'},
 {id:'paired-shoes',mask:shoes,bg:()=>cream,fg:(x,y)=>y>265?dark:navy,expect:'clean'},
 {id:'mild-light-gradient',mask:tee,bg:(x,y)=>mod(cream,smooth(x,y)+noise(x,y)),fg:(x,y)=>mod(navy,noise(x,y)),expect:'clean'},
 {id:'contrast-logo',mask:tee,bg:()=>cream,fg:(x,y)=>rect(138,150,182,187)(x,y)?cream:navy,expect:'clean'},
 {id:'strong-light-gradient',mask:tee,bg:(x)=>mod(cream,(x-160)*.45),fg:()=>navy,expect:'decline'},
 {id:'clipped-sleeve',mask:(x,y)=>tee(x+60,y),bg:()=>cream,fg:()=>navy,expect:'decline'},
 {id:'low-contrast-uniform',mask:tee,bg:()=>cream,fg:()=>mod(cream,-3),expect:'decline'},
 {id:'near-background-sleeves',mask:tee,bg:()=>cream,fg:(x,y)=>x<103||x>=218?mod(cream,-2):navy,expect:'decline'},
 {id:'sleeve-side-shadow',mask:tee,bg:(x,y)=>tee(x-13,y-11)?mod(cream,-37):cream,fg:()=>navy,expect:'decline'},
 {id:'detached-clutter',mask:tee,bg:(x,y)=>rect(240,264,275,292)(x,y)?rust:cream,fg:()=>navy,expect:'decline'},
 {id:'touching-clutter',mask:tee,bg:(x,y)=>rect(205,260,250,290)(x,y)?rust:cream,fg:()=>navy,expect:'challenge'},
 {id:'enclosed-background',mask:(x,y)=>coat(x,y)&&!rect(140,140,180,224)(x,y),bg:()=>cream,fg:()=>navy,expect:'challenge'},
 {id:'textured-surface',mask:pants,bg:(x,y)=>mod(cream,((Math.floor(x/12)+Math.floor(y/12))%2)*-32),fg:()=>dark,expect:'decline'},
];
// Extra counterexamples exercise different directions and contrast without
// counting them in the original 16-scene checkpoint. True fabric can be
// background-like; document deliberate false refusals, never remove blindly.
const extra=[
 {id:'dark-background-pale-edge',mask:tee,bg:()=>dark,fg:(x,y)=>x<103||x>=218?mod(dark,3):white,expect:'decline'},
 {id:'shadow-opposite-side',mask:pants,bg:(x,y)=>pants(x+15,y-9)?mod(cream,-34):cream,fg:()=>navy,expect:'decline'},
 {id:'solid-medium-gray',mask:tee,bg:()=>cream,fg:()=>mod(cream,-39),expect:'clean'},
 {id:'two-tone-real-fabric',mask:tee,bg:()=>cream,fg:(x,y)=>x<103||x>=218?mod(cream,-38):navy,expect:'decline'},
 {id:'near-background-but-enclosed-logo',mask:tee,bg:()=>cream,fg:(x,y)=>rect(138,150,182,187)(x,y)?mod(cream,-2):navy,expect:'clean'},
 {id:'contrast-pair-with-soles',mask:shoes,bg:()=>dark,fg:(x,y)=>y>265?white:rust,expect:'clean'}
];
function build(s){
 const pixels=new Uint8ClampedArray(N*4),truth=new Uint8Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,on=s.mask(x+.5,y+.5);truth[i]=+on;pixels.set([...(on?s.fg(x,y):s.bg(x,y)),255],4*i);
 }
 return {pixels,truth};
}
function assess(s){
 const {pixels,truth}=build(s),untouched=new Uint8ClampedArray(pixels),r=F.isolatePixels(pixels,W,H);
 assert.deepEqual(pixels,untouched,s.id+' mutated original');
 const result={id:s.id,expect:s.expect,disposition:r.ok?'candidate':'declined',reason:r.reason||null};
 if(r.ok){
  let tp=0,fp=0,fn=0,tn=0;
  for(let i=0;i<N;i++){const keep=r.pixels[i*4+3]>0;if(truth[i]){if(keep)tp++;else fn++;}else if(keep)fp++;else tn++;}
  Object.assign(result,{tp,fp,fn,tn,retention:tp/(tp+fn),precision:tp/(tp+fp),iou:tp/(tp+fp+fn),candidateQuality:fn===0&&fp===0?'exact':fn/(tp+fn)<=.02&&fp/(tp+fp)<=.02?'near':'review-needed'});
 }
 return {result,pixels,truth,cut:r.pixels};
}
function pixelCanvas(p){const c=createCanvas(W,H),ctx=c.getContext('2d'),im=ctx.createImageData(W,H);im.data.set(p);ctx.putImageData(im,0,0);return c;}
function run(output){
 const cases=[...spec,...extra].map(assess);
 for(const {result:r} of cases){
  if(r.expect==='clean'){assert.equal(r.disposition,'candidate',r.id);assert(r.retention>=.98&&r.precision>=.98,r.id+' clean mask');}
  if(r.expect==='decline')assert.equal(r.disposition,'declined',r.id);
  console.log(r.id,r.disposition,r.disposition==='candidate'?`retention=${(100*r.retention).toFixed(1)}% precision=${(100*r.precision).toFixed(1)}% ${r.candidateQuality}`:r.reason);
 }
 if(output){
  fs.mkdirSync(output,{recursive:true});
  const report=cases.map(c=>c.result);fs.writeFileSync(path.join(output,'known-mask-results.json'),JSON.stringify(report,null,2)+'\n');
  const tw=120,th=150,cw=3*tw+12,ch=th+35,cols=2,sheet=createCanvas(cols*cw,Math.ceil(cases.length/cols)*ch),ctx=sheet.getContext('2d');
  ctx.fillStyle='#f5f4ef';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.font='12px sans-serif';
  for(let i=0;i<cases.length;i++){
   const {result,pixels,truth,cut}=cases[i],x=i%cols*cw,y=Math.floor(i/cols)*ch;
   const mask=new Uint8ClampedArray(N*4);for(let k=0;k<N;k++)mask.set(truth[k]?[25,35,46,255]:[240,240,240,255],k*4);
   ctx.fillStyle='#222';ctx.fillText(result.id+' · '+result.disposition,x+4,y+15);
   [pixels,mask,cut].forEach((p,j)=>{ctx.fillStyle='#a9b8bd';ctx.fillRect(x+4+j*tw,y+20,tw-4,th);if(p)ctx.drawImage(pixelCanvas(p),x+4+j*tw,y+20,tw-4,th);});
   if(!cut){ctx.fillStyle='#222';ctx.fillText('Declined',x+2*tw+12,y+90);}
  }
  fs.writeFileSync(path.join(output,'known-mask-contact-sheet.png'),sheet.toBuffer('image/png'));
 }
 console.log('PASS known-mask quality baselines; challenge cases explicitly measured, not claimed solved.');
 return cases.map(c=>c.result);
}
if(require.main===module)run(process.argv[2]);module.exports={run};
