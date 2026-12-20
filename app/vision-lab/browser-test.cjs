/* Research-only, localhost-only browser worker proof.
 * Uses published project illustration cutouts as synthetic ground truth.
 * No private owner photos, screenshots, actual records, or persistent profile.
 * Run: node app/vision-lab/browser-test.cjs --chromium-executable=/absolute/path
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright'),{scene}=require('./fixtures.cjs');
const SIDE=320,N=SIDE*SIDE;
const dir=__dirname;
const {performance}=require('node:perf_hooks');
async function main(){
 const arg=process.argv[2];assert(!arg||arg.startsWith('--chromium-executable='));
 const override=arg?.slice('--chromium-executable='.length);if(override)assert(path.isAbsolute(override));
 const {MODEL,verifyWeights}=await import('./pin.mjs'),{assessMask,maskMetrics,renderCutout,cropProposal}=await import('./foreground.mjs');
 const weights=fs.readFileSync(path.join(dir,'models/u2netp.onnx'));await verifyWeights(weights);
 const runtime=path.join(dir,'node_modules/onnxruntime-web/dist');
 const rt=['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'];
 assert.equal(require(path.join(dir,'node_modules/onnxruntime-web/package.json')).version,MODEL.runtime);
 const files=new Map([['/models/u2netp.onnx',weights],...rt.map(n=>['/runtime/'+n,fs.readFileSync(path.join(runtime,n))]),...['pin.mjs','foreground.mjs','worker.mjs','client.mjs'].map(n=>['/'+n,fs.readFileSync(path.join(dir,n))])]);
 const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 const report={scope:'Research-only synthetic illustration composites, exact known alpha masks. No garment photo recognition, owner data, production app, iPhone or published release.',date:new Date().toISOString(),runtime:MODEL.runtime,model:MODEL.sha256,resources:Object.fromEntries([...files].map(([k,v])=>[k,{bytes:v.length,sha256:sha(v)}])),checks:[],results:[],errors:[],requests:[]};
 const pass=s=>{report.checks.push(s);console.log('PASS '+s)};
 const reject=(reason,mask,opts)=>{const r=assessMask(mask,opts);assert(!r.ok,reason);return r.reason;};
 assert.match(reject('blank',new Float32Array(N)),/distinct/);
 assert.match(reject('invalid',Float32Array.from({length:N},()=>NaN)),/values/);
 const solid=(a,b,c,d)=>Float32Array.from({length:N},(_,i)=>(i%SIDE>=a&&i%SIDE<b&&Math.floor(i/SIDE)>=c&&Math.floor(i/SIDE)<d)?1:0);
 assert.match(reject('edge',solid(0,140,80,200)),/edge/);
 const double=solid(50,120,90,240),other=solid(210,270,90,240);for(let i=0;i<N;i++)double[i]=Math.max(double[i],other[i]);
 assert.match(reject('competing',double),/competing/);assert(assessMask(double,{allowPair:true}).ok);
 const f=solid(80,240,80,240),res=assessMask(f);assert(res.ok);
 const source=new Uint8ClampedArray(360*520*4).fill(255),backup=Buffer.from(source);
 const cut=renderCutout(source,360,520,res.mask);assert.deepEqual(Buffer.from(source),backup);assert(cut.pixels.some((v,i)=>i%4===3&&v===0));assert(cut.pixels.some((v,i)=>i%4===3&&v===255));
 pass('pure mask guards refuse blank, nonfinite, clipped or competing shapes; explicit pair allowance; original-aspect projection preserves source');
 let blocked=false;
 const server=http.createServer((req,resp)=>{
  if(blocked){req.socket.destroy();return;}
  if(req.method!=='GET'){resp.writeHead(405);return resp.end();}
  if(req.url==='/'){resp.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return resp.end('<!doctype html><meta charset=utf-8><title>Wardrobe vision worker QA</title><script type=module>import {ForegroundClient} from "./client.mjs";globalThis.lab=new ForegroundClient();</script>');}
  const b=files.get(req.url);if(!b){resp.writeHead(404);return resp.end();}
  const mime=req.url.endsWith('.mjs')?'text/javascript':req.url.endsWith('.wasm')?'application/wasm':'application/octet-stream';
  resp.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store','Content-Length':b.length});resp.end(b);
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 const base='http://127.0.0.1:'+server.address().port;
 let browser,context;
 try{
  browser=await chromium.launch({headless:true,...(override?{executablePath:override}:{})});report.browser=browser.version();report.binary=override?'explicit alternate Chromium':'Playwright-managed';
  context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('request',r=>{const u=new URL(r.url());report.requests.push({path:u.pathname,method:r.method(),local:u.origin===base});});
  await page.goto(base);await page.waitForFunction(()=>!!globalThis.lab);
  const cases=[
   ['plain tee','tee-ecru__worn-cutout.png',{bg:'plain'},true],
   ['dark tee on textured floor with edge clutter','tee-ecru__worn-cutout.png',{clutter:true,darkGarment:true},true],
   ['light tee on dark textured floor','tee-ecru__worn-cutout.png',{bg:'dark'},true],
   ['denim on texture with edge clutter','denim-worn-cutout.png',{clutter:true},true],
   ['footwear pair on texture','sneaker-worn-cutout.png',{allowPair:true},true],
   ['clipped tee','tee-ecru__worn-cutout.png',{clipped:true,darkGarment:true},false],
   ['empty textured scene','tee-ecru__worn-cutout.png',{empty:true,clutter:true},false]
  ];
  let offlineFixture;
  for(const [name,asset,options,expect] of cases){
   const s=await scene(asset,options),before=sha(s.rgba),t=performance.now();
   const r=await page.evaluate(async ({a,allowPair})=>{
    const input=new Uint8ClampedArray(a),before=input.slice(),res=await lab.run(input,{allowPair});
    if(before.some((v,i)=>input[i]!==v))throw Error('Input changed');
    return {...res,mask:res.mask?Array.from(res.mask):null};
   },{a:Array.from(s.rgba),allowPair:!!options.allowPair});
   assert.equal(sha(s.rgba),before);const result={name,ok:r.ok,elapsedMilliseconds:Math.round(r.elapsed||0),roundTripMilliseconds:Math.round(performance.now()-t)};
   if(r.ok){
    const metrics=maskMetrics(Float32Array.from(r.mask),s.truth);Object.assign(result,metrics);
    if(expect){assert(metrics.iou>=.90,name+' overlap below .90');assert(metrics.recall>=.97,name+' fabric recall below .97');}
    const crop=cropProposal(r);assert(crop.ok,name+' trim not useful');
    const [l,t,rr,b]=crop.edges;for(let i=0;i<N;i++)if(s.truth[i]>127){const x=i%SIDE,y=Math.floor(i/SIDE);assert(x>=Math.floor(l*SIDE/100)&&x<Math.ceil((100-rr)*SIDE/100)&&y>=Math.floor(t*SIDE/100)&&y<Math.ceil((100-b)*SIDE/100),name+' proposal clips known fabric');}
    result.cropEdges=crop.edges;offlineFixture=s;
   }
   else result.reason=r.reason;
   report.results.push(result);console.log(JSON.stringify(result));assert.equal(r.ok,expect,name+' guard decision');
  }
  pass('five known-mask illustration composites meet 90% overlap and 97% foreground recall; all proposed crops retain exact known foreground; clipped and blank reject');
  // Same worker session must continue without a network connection. No claim
  // of cold offline startup/cache or phone resource compatibility.
  await context.setOffline(true);blocked=true;
  const offline=await page.evaluate(async a=>{const r=await lab.run(new Uint8ClampedArray(a),{allowPair:true});return {ok:r.ok,mask:r.mask?Array.from(r.mask):null};},Array.from(offlineFixture.rgba));
  assert(offline.ok);assert(maskMetrics(Float32Array.from(offline.mask),offlineFixture.truth).iou>=.90);
  pass('warm local worker processes a second photo while origin transport is unavailable');
  // Cancel a real in-flight operation: no stale message may update result.
  const cancelled=await page.evaluate(async a=>{const p=lab.run(new Uint8ClampedArray(a));lab.cancel();try{await p;return false;}catch(e){return e.message==='Cancelled'&&!lab.worker&&!lab.pending;}},Array.from(offlineFixture.rgba));assert(cancelled);
  pass('cancel terminates active worker with no retained job');
  assert.equal(report.errors.length,0,report.errors.join('; '));assert(report.requests.every(x=>x.local&&x.method==='GET'));
  pass('no external request or image upload; no uncaught browser errors');
  report.status='pass';
 }catch(e){report.status='fail';report.failure=String(e.stack||e);process.exitCode=1;console.error(e);}
 finally{blocked=false;await context?.close();await browser?.close();await new Promise(r=>server.close(r));fs.mkdirSync(path.join(dir,'local'),{recursive:true});fs.writeFileSync(path.join(dir,'local/browser-report.json'),JSON.stringify(report,null,2)+'\n');}
}
main().catch(e=>{console.error(e);process.exitCode=1});
