/* Pixel-level synthetic canvas contract for the actual shipped preview module.
 * Injected mask, NOT a learned-inference benchmark or browser/device test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{createCanvas}=require('@napi-rs/canvas');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-vision-region-'));
(async()=>{
 for(const n of ['pin.mjs','foreground.mjs','client.mjs'])fs.copyFileSync(path.join(__dirname,'vision-lab',n),path.join(temp,n));
 fs.copyFileSync(path.join(__dirname,'vision-preview.mjs'),path.join(temp,'preview.mjs'));
 const M=await import(pathToFileURL(path.join(temp,'preview.mjs'))),{assessMask}=await import(pathToFileURL(path.join(temp,'foreground.mjs')));
 global.document={createElement:t=>{assert.equal(t,'canvas');return createCanvas(1,1);}};
 // Distinct outside-region red pixels flank an asymmetric target.
 const source=createCanvas(200,120),ctx=source.getContext('2d');
 ctx.fillStyle='#ff0000';ctx.fillRect(0,0,200,120);
 ctx.fillStyle='#eeeeee';ctx.fillRect(40,12,130,90);
 ctx.fillStyle='#0040cc';ctx.fillRect(76,32,48,56);
 const original=source.toBuffer('image/png');
 const edges=[[20,10,15,15],[15,20,10,15],[15,15,20,10],[10,15,15,20]];
 const truth=[[36,20,84,76,130,90],[14,36,70,84,90,130],[46,14,94,70,130,90],[20,46,76,94,90,130]];
 const red=(d,i)=>d[i]>220&&d[i+1]<40&&d[i+2]<40;
 const blue=(d,i)=>d[i]<30&&d[i+1]>40&&d[i+1]<90&&d[i+2]>180;
 for(let turn=0;turn<4;turn++){
  const view={version:1,turn,edges:edges[turn]},client={run:async(rgba,options)=>{
   assert.equal(options.allowPair,true);
   let outside=0,inside=0;const raw=new Float32Array(320*320);
   for(let i=0;i<raw.length;i++){if(red(rgba,i*4))outside++;if(blue(rgba,i*4)){inside++;raw[i]=1;}}
   assert.equal(outside,0,'model input must exclude outside user crop');
   assert(inside>19000&&inside<27000,'target stays present at all rotations');
   return assessMask(raw,{allowPair:true});
  }};
  const result=await M.analyze(client,source,view,true);assert(result.ok,result.reason);
  const [l,t,r,b,w,h]=truth[turn],expected=[l/w,t/h,r/w,b/h].map(x=>Math.round(320*x));
  assert(result.bounds.every((n,i)=>Math.abs(n-expected[i])<=3),'mask axes and rotation must match asymmetric source region');
  const proposed=M.cropProposal(result,view);assert(proposed.ok,proposed.reason);
  assert(proposed.edges.every((e,i)=>e>=view.edges[i]),'smart crop cannot expand user region');
  assert(proposed.edges[0]+proposed.edges[2]<=90&&proposed.edges[1]+proposed.edges[3]<=90);
  const p=M.previews(source,view,result.mask),frame=p.frame.getContext('2d').getImageData(0,0,512,640).data,review=p.review.getContext('2d').getImageData(0,0,512,640).data;
  let retained=0,pink=0,wrong=0;
  for(let i=0;i<frame.length;i+=4){if(frame[i+3]>240){if(blue(frame,i))retained++;else wrong++;}if(review[i+3]>240&&review[i]>230&&review[i+1]>85&&review[i+1]<160&&review[i+2]>100&&review[i+2]<185)pink++;}
  assert(retained>120000&&wrong<1500,'cutout retains target pixels, not out-of-region object');
  assert(pink>40000,'review shows removed selected-region background');
  assert.deepEqual(source.toBuffer('image/png'),original,'original remains byte-exact');
 }
 const full={version:1,turn:0,edges:[0,0,0,0]};
 const raw=new Float32Array(320*320);for(let y=80;y<240;y++)for(let x=70;x<250;x++)raw[y*320+x]=1;
 const mask=assessMask(raw);assert(mask.ok);
 const {cropProposal}=await import(pathToFileURL(path.join(temp,'foreground.mjs')));
 assert.deepEqual(M.cropProposal(mask,full),cropProposal(mask),'untrimmed smart crop unchanged');
 assert.equal(M.cropProposal(mask,{...full,edges:[45,45,45,45]}).ok,false,'no invalid over-trim'); 
 await assert.rejects(M.analyze({run:()=>assert.fail('invalid crop reached worker')},source,{...full,edges:[50,0,50,0]},false),/Invalid selected/);
 console.log('PASS actual preview module: crop-local model pixels, absolute bounded crop proposal, mask/review alignment and unchanged original across four rotations.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{delete global.document;fs.rmSync(temp,{recursive:true,force:true});});
