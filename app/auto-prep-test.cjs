/* Integrated single-pass orchestration with real synthetic Canvas pixels,
 * actual quality/foreground algorithms, and an injected learned mask. */
'use strict';
const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-auto-'));
const A=require('./auto-prep'),P=require('./photo-prep'),Q=require('./capture-quality');
const make=()=>createCanvas(1,1);
const scene=(parts,bg='#eeeeee')=>{const c=createCanvas(400,300),x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,400,300);for(const [color,...rect] of parts){x.fillStyle=color;x.fillRect(...rect);}return c;};
const image=scene([['#e00',0,0,40,300],['#203040',130,65,140,170]]),view={...P.initial(),edges:[12,0,0,0]},bytes=image.toBuffer('image/png');
const pair=scene([['#223344',62,55,90,190],['#223344',248,55,90,190]]);
const opts={image,view,role:'top',prep:P,quality:Q,makeCanvas:make},miss=async()=>({available:false});
(async()=>{
 for(const n of ['pin.mjs','foreground.mjs','client.mjs'])fs.copyFileSync(path.join(__dirname,'vision-lab',n),path.join(temp,n));
 fs.copyFileSync(path.join(__dirname,'vision-preview.mjs'),path.join(temp,'preview.mjs'));
 const {previews}=await import(pathToFileURL(path.join(temp,'preview.mjs'))),{assessMask}=await import(pathToFileURL(path.join(temp,'foreground.mjs')));
 global.document={createElement:make};
 let probes=0,previewCalls=0;
 const mask=new Float32Array(320*320);
 for(let y=0;y<320;y++)for(let x=0;x<320;x++){
  const sx=48+(x+.5)*352/320,sy=(y+.5)*300/320;
  if(sx>=130&&sx<270&&sy>=65&&sy<235)mask[y*320+x]=1;
 }
 const model=async(im,geometry,pairFlag)=>{probes++;assert.equal(im,image);assert.deepEqual(geometry,view);assert.equal(pairFlag,false);
  return {available:true,assessment:assessMask(mask),preview:()=>{previewCalls++;return previews(im,geometry,mask);}};
 };
 let r=await A.run({...opts,probe:model});
 assert(r.ok,JSON.stringify(r));assert.equal(r.method,P.LEARNED);assert.equal(probes,1);assert.equal(previewCalls,1);assert.deepEqual(r.geometry,view);
 const pixels=r.frame.getContext('2d').getImageData(0,0,512,640).data;
 let fabric=0,red=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]&&pixels[i]>200&&pixels[i+1]<50)red++;if(pixels[i+3]&&pixels[i]===32&&pixels[i+1]===48)fabric++;}
 assert.equal(red,0);assert(fabric>10000);assert.deepEqual(image.toBuffer('image/png'),bytes);A.release(r);assert.equal(r.frame.width,1);assert.equal(r.review.width,1);
 console.log('PASS one model pass, crop-local mask projection and tight aspect-preserving frame, byte-exact original and temporary preview cleanup.');
 r=await A.run({...opts,probe:miss});assert(r.ok,JSON.stringify(r));assert.equal(r.method,P.BACKGROUND);A.release(r);
 r=await A.run({...opts,probe:async()=>({available:true,assessment:{ok:false,reason:'Foreground boundary unstable'}})});assert(r.ok,JSON.stringify(r));assert.equal(r.method,P.BACKGROUND);A.release(r);
 // Unsafe model refusals never trigger fallback, even on an excellent plain scene.
 for(const reason of ['Separate competing foreground objects','Foreground touches photo edge','Invalid mask values']){
  r=await A.run({...opts,probe:async()=>({available:true,assessment:{ok:false,reason}})});assert(!r.ok);assert(r.reason.includes(reason));
 }
 r=await A.run({...opts,image:scene([['#222',0,40,220,220]]),view:P.initial(),probe:async()=>{assert.fail('Clipped source must not start inference');}});assert(!r.ok&&r.sourceBlocked);
 r=await A.run({...opts,image:scene([['#222',130,65,140,170],['#888',0,0,400,15]]),view:P.initial(),probe:miss});assert(!r.ok);
 r=await A.run({...opts,image:pair,view:P.initial(),role:'shoes',probe:miss});assert(r.ok,JSON.stringify(r));A.release(r);
 console.log('PASS strict no-model and weak-mask fallback; known edge/competing/invalid masks abstain, strong source refusals skip inference, shoe pair retained.');
 const small=new Float32Array(320*320);for(let y=100;y<180;y++)for(let x=115;x<185;x++)small[y*320+x]=1;
 r=await A.run({...opts,probe:async()=>({available:true,assessment:assessMask(small),preview:()=>assert.fail('Grossly truncated model silhouette must not be presented')})});
 assert(r.ok&&r.method===P.BACKGROUND);A.release(r);
 console.log('PASS independent clear-source envelope rejects grossly truncated model result and tries one strict local alternate.');
 const pairMask=new Float32Array(320*320);
 for(let y=0;y<320;y++)for(let x=0;x<320;x++){const sx=(x+.5)*400/320,sy=(y+.5)*300/320;if(sy>=55&&sy<245&&((sx>=62&&sx<152)||(sx>=248&&sx<338)))pairMask[y*320+x]=1;}
 const one=make();one.width=512;one.height=640;one.getContext('2d').fillRect(140,40,230,560);
 const review=make();review.width=512;review.height=640;
 r=await A.run({...opts,image:pair,view:P.initial(),role:'shoes',probe:async()=>({available:true,assessment:assessMask(pairMask,{allowPair:true}),preview:()=>({frame:one,review})})});
 assert(!r.ok&&r.outputBlocked&&r.reason.includes('Both shoes'));assert.equal(one.width,1);
 const blank=make();blank.width=512;blank.height=640;const blankReview=make();blankReview.width=512;blankReview.height=640;
 r=await A.run({...opts,probe:async()=>({available:true,assessment:assessMask(mask),preview:()=>({frame:blank,review:blankReview})})});assert(!r.ok&&r.outputBlocked);assert.equal(blank.width,1);assert.equal(blankReview.width,1);
 let active=true;let resume;
 const pending=A.run({...opts,probe:()=>new Promise(resolve=>resume=resolve),active:()=>active});
 active=false;resume({available:true,assessment:{ok:true},preview:()=>assert.fail('Stale job must not paint')});
 r=await pending;assert(r.cancelled);assert.deepEqual(image.toBuffer('image/png'),bytes);
 console.log('PASS independent alpha/quality gate refuses empty or incomplete paired output, releases canvases and discards late cancelled results.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{delete global.document;fs.rmSync(temp,{recursive:true,force:true});});
