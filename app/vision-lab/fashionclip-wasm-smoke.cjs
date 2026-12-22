/* Optional actual vision encoder portability smoke. Node WASM is not iPhone Safari.
 * Inputs are the exact illustration tensor and normalized CPU embedding produced by fashionclip-smoke.py.
 * All model weights and outputs are ignored local files. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),{performance}=require('node:perf_hooks');
const ort=require('onnxruntime-web/wasm'),p=__dirname;
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const file=fs.readFileSync(path.join(p,'models/fashionclip/onnx/vision_model_quantized.onnx'));
 assert.equal(digest(file),'ffd9b2a43e4221a1252f08bd1ecb327a873f793aa118549c2bc4a8401ba41b48');
 const b=fs.readFileSync(path.join(p,'local/fashionclip-smoke-tensor.f32'));
 assert.equal(b.byteLength,3*224*224*4);
 const data=new Float32Array(3*224*224);for(let i=0;i<data.length;i++)data[i]=b.readFloatLE(4*i);
 const cpu=JSON.parse(fs.readFileSync(path.join(p,'local/fashionclip-smoke-embedding.json'),'utf8'));
 assert.equal(cpu.length,512);
 ort.env.wasm.numThreads=1;
 const start=performance.now(),s=await ort.InferenceSession.create(file,{executionProviders:['wasm']});
 const loadMs=performance.now()-start;
 try{
  const t=performance.now(),y=await s.run({pixel_values:new ort.Tensor('float32',data,[1,3,224,224])}),coldMs=performance.now()-t;
  assert.deepEqual(y.image_embeds.dims,[1,512]);
  const z=y.image_embeds.data,norm=Math.hypot(...z);assert(norm>0&&Number.isFinite(norm));
  const cosine=Array.from(z).reduce((sum,x,i)=>sum+x/norm*cpu[i],0);
  assert(cosine>.99,'WASM versus CPU embedding mismatch');
  const warmStart=performance.now();await s.run({pixel_values:new ort.Tensor('float32',data,[1,3,224,224])});
  console.log(JSON.stringify({scope:'Node single-thread WASM synthetic illustration smoke, not mobile latency',loadMs:Math.round(loadMs),coldInferenceMs:Math.round(coldMs),warmInferenceMs:Math.round(performance.now()-warmStart),cosine}));
 }finally{await s.release();}
})().catch(e=>{console.error('WASM smoke failed:',e.message);process.exitCode=1});
