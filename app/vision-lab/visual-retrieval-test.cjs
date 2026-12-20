/* Bounded research: pixel-derived shape retrieval against a predeclared
 * cross-category subset, no stored metadata used in query rank.
 * Do not use the lab ranks as an automatic user's model/artwork identity.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ort=require('onnxruntime-web/wasm'),{scene}=require('./fixtures.cjs');
const dir=__dirname,root=path.resolve(dir,'../..'),catalog=require('../reference-catalog.json').entries;
const choose=['T01','T02','T03','T04','T05','T09','T12','L01','L03','L10','B01','B02','B09','B15','F01','F05','F09','F14','S13','S19','S20'];
const queries=[
 ['tee separate illustration','tee-ecru__worn-cutout.png',{bg:'plain'},'top'],
 ['tee recolored/cluttered','tee-ecru__worn-cutout.png',{clutter:true,darkGarment:true},'top'],
 ['denim separate illustration','denim-worn-cutout.png',{clutter:true},'bottom'],
 ['shoe pair separate illustration','sneaker-worn-cutout.png',{allowPair:true},'shoe'],
 ['loafer pair separate illustration','loafer-worn-cutout.png',{allowPair:true},'shoe']
];
async function cropCell(r){
 const im=await loadImage(path.join(root,'docs/asset-sheets/art',r.board)),col=(r.cell-1)%4,row=Math.floor((r.cell-1)/4);
 const x=Math.round(col*im.width/4),y=Math.round(row*im.height/r.rows),w=Math.round((col+1)*im.width/4)-x,h=Math.round((row+1)*im.height/r.rows)-y;
 // Trusted reference-board cells are intentionally close-framed. Add equal
 // proportional margins from their own corner color, ONLY in the index.
 // The actual user-photo clipping guard remains unchanged.
 const src=createCanvas(320,320),sample=src.getContext('2d');sample.drawImage(im,x,y,w,h,0,0,320,320);
 const corners=[[0,0],[319,0],[0,319],[319,319]].map(([a,b])=>sample.getImageData(a,b,1,1).data);
 const bg=[0,1,2].map(k=>{const v=corners.map(a=>a[k]).sort((a,b)=>a-b);return Math.round((v[1]+v[2])/2);});
 const c=createCanvas(320,320),ctx=c.getContext('2d');ctx.fillStyle='rgb('+bg.join(',')+')';ctx.fillRect(0,0,320,320);ctx.drawImage(src,32,32,256,256);return {rgba:ctx.getImageData(0,0,320,320).data,w,h};
}
async function main(){
 const {MODEL,verifyWeights,SIDE}=await import('./pin.mjs'),{inputTensor,assessMask}=await import('./foreground.mjs'),{describeShape,rankShape}=await import('./visual-shape.mjs');
 const weights=fs.readFileSync(path.join(dir,'models/u2netp.onnx'));await verifyWeights(weights);ort.env.wasm.numThreads=1;
 const s=await ort.InferenceSession.create(weights,{executionProviders:['wasm']});
 async function getShape(rgba,w,h,allowPair=false){
  const y=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',inputTensor(rgba),[1,3,SIDE,SIDE])});
  const a=assessMask(y[s.outputNames[0]].data,{allowPair});
  return a.ok?{ok:true,shape:describeShape(a,w,h),a}:a;
 }
 const references=[],refused=[];
 try{
  for(const id of choose){const entry=catalog.find(r=>r.id===id);assert(entry);const c=await cropCell(entry),shape=await getShape(c.rgba,c.w,c.h,entry.role==='shoe');if(shape.ok)references.push({id,shape:shape.shape});else refused.push({id,reason:shape.reason});}
  console.log('Indexed',references.length,'of',choose.length,'refused',JSON.stringify(refused));
  const results=[];
  for(const [name,asset,opts,expected] of queries){const fixture=await scene(asset,opts),q=await getShape(fixture.rgba,360,520,opts.allowPair===true);
   if(!q.ok){results.push({name,expected,reason:q.reason});continue;}
   // No category, tag or color from the query at ranking time.
   const ranked=rankShape(q.shape,references).slice(0,3).map(x=>({...x,overlap:Math.round(x.overlap*1000)/1000,role:catalog.find(r=>r.id===x.id).role}));
   const result={name,expected,ranked,topRoleCorrect:ranked[0]?.role===expected,top3RolePresent:ranked.some(x=>x.role===expected)};results.push(result);console.log(JSON.stringify(result));
  }
  const evidence={scope:'Research-only known illustration inputs and 21 predeclared reference board cells, restricted candidate subset, not garment-photo classification or exact identity evidence.',date:new Date().toISOString(),runtime:MODEL.runtime,model:MODEL.sha256,referenceCellPaddingPercent:10,chosen:choose,indexed:references.map(x=>x.id),refused,results};
  fs.mkdirSync(path.join(dir,'local'),{recursive:true});fs.writeFileSync(path.join(dir,'local/visual-retrieval-report.json'),JSON.stringify(evidence,null,2)+'\n');
  // Verify actual photo pixels, not tags, can change ranks; shape retrieval
  // validity remains open if broad role accuracy is weak.
  assert(results.length===queries.length);
  console.log('Role top-1',results.filter(x=>x.topRoleCorrect).length,'of',results.length,'top-3',results.filter(x=>x.top3RolePresent).length);
 }finally{await s.release();}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
