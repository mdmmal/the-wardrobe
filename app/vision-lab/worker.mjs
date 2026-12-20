// Research-only worker: local static same-origin allowlisted resources.
// No cloud inference / image upload. Terminate worker to cancel or time out.
import * as ort from './runtime/ort.wasm.min.mjs';
import {SIDE,MODEL,verifyWeights} from './pin.mjs';
import {inputTensor,assessMask} from './foreground.mjs';
ort.env.wasm.numThreads=1;
ort.env.wasm.proxy=false;
ort.env.wasm.wasmPaths=new URL('./runtime/',import.meta.url).href;
let session;
async function setup(){
 if(session)return;
 const url=new URL('./models/u2netp.onnx',import.meta.url);
 const res=await fetch(url,{credentials:'same-origin'});if(!res.ok)throw Error('Model unavailable');
 const bytes=await res.arrayBuffer();await verifyWeights(bytes);
 session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']});
 if(session.inputNames.length!==1||session.outputNames.length!==7||session.inputNames[0]!=='input.1'||session.outputNames[0]!=='1959')throw Error('Unexpected model IO');
}
let busy=false;
self.onmessage=async({data})=>{
 const {id,rgba,allowPair}=data||{};
 if(busy)return self.postMessage({id,ok:false,reason:'Worker busy'});
 busy=true;
 try{
  await setup();
  const t=performance.now(),result=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',inputTensor(new Uint8ClampedArray(rgba)),[1,3,SIDE,SIDE])});
  const first=result[session.outputNames[0]];
  if(first.dims.join(',')!== '1,1,320,320'||first.type!=='float32')throw Error('Unexpected model output');
  const elapsed=performance.now()-t,assessment=assessMask(first.data,{allowPair:allowPair===true});
  if(assessment.ok){self.postMessage({id,...assessment,elapsed},[assessment.mask.buffer]);}
  else self.postMessage({id,...assessment,elapsed});
 }catch(e){self.postMessage({id,ok:false,reason:e?.message||'Inference unavailable'});}
 finally{busy=false;}
};
