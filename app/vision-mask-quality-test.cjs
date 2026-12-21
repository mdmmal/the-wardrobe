/* Isolated synthetic probability maps: never a learned-model accuracy claim. */
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {assessMask,renderCutout,maskMetrics,cropProposal}=await import('./vision-lab/foreground.mjs');
 const S=320,N=S*S,make=()=>new Float32Array(N),rect=(m,l,t,r,b,v=1)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)m[y*S+x]=v;return m;};
 const garment=()=>rect(make(),80,70,240,260);
 const truth=Uint8Array.from(garment(),n=>n*255),clean=assessMask(garment());assert(clean.ok);
 const speck=garment();rect(speck,0,8,3,12,.55);rect(speck,285,300,288,303,.52);
 const before=speck.slice(),recovered=assessMask(speck);
 assert(recovered.ok,recovered.reason);
 assert.deepEqual(recovered.bounds,clean.bounds);
 assert.deepEqual(recovered.mask,clean.mask);
 assert.equal(recovered.refinedPixels,21);
 assert.deepEqual(speck,before,'raw model output immutable');
 assert.deepEqual(maskMetrics(recovered.mask,truth),{iou:1,recall:1,precision:1});
 assert.deepEqual(cropProposal(recovered),cropProposal(clean));
 // Detached high-score details and uncertain components near the garment
 // must not be erased. A strong tiny edge artifact still triggers refusal.
 const preserve=garment();rect(preserve,260,290,262,292,.90);rect(preserve,241,100,244,103,.56);
 const pr=assessMask(preserve);assert(pr.ok);assert.equal(pr.refinedPixels,0);assert.deepEqual(pr.mask,preserve);
 const strongEdge=garment();rect(strongEdge,0,8,3,12,.94);assert.match(assessMask(strongEdge).reason,/edge/);
 const unstableEdge=strongEdge.slice();rect(unstableEdge,40,70,80,260,.45);assert.match(assessMask(unstableEdge).reason,/edge/,'edge veto precedes the weak-boundary fallback');
 // Interior fabric detail and intentional holes remain exactly unchanged.
 const detail=garment();rect(detail,140,100,147,109,0);rect(detail,148,100,151,103,.53);
 const dt=assessMask(detail);assert(dt.ok);assert.deepEqual(dt.mask,detail);
 // Connected weak support reaching the large component is not separable.
 const bridge=garment();rect(bridge,75,120,80,121,.45);rect(bridge,73,119,75,122,.55);
 const br=assessMask(bridge);assert(br.ok);assert.deepEqual(br.mask,bridge);
 // Two genuine shoes retain both lobes plus between-pair detail.
 const pair=rect(rect(make(),52,90,125,245),195,88,268,243);rect(pair,157,160,159,162,.55);
 const pairTruth=pair.slice();rect(pair,314,10,317,13,.56);
 assert.match(assessMask(pair).reason,/competing/);
 const pp=assessMask(pair,{allowPair:true});assert(pp.ok);assert.equal(pp.componentCount,2);assert.deepEqual(pp.mask,pairTruth);
 // Do not discard a dispersed or larger ambiguous region to fabricate certainty.
 const large=garment();rect(large,0,8,6,15,.55);assert.match(assessMask(large).reason,/edge/);
 const dispersed=garment();for(let j=0;j<12;j++)rect(dispersed,4+j*5,5,7+j*5,8,.55);
 assert.match(assessMask(dispersed).reason,/detached/);
 const clipped=rect(make(),0,60,160,220);assert.match(assessMask(clipped).reason,/edge/);
 const low=rect(make(),80,70,240,260,.61);assert.match(assessMask(low).reason,/distinct/);
 assert.match(assessMask(make()).reason,/distinct/);
 const invalid=garment();invalid[0]=NaN;assert.match(assessMask(invalid).reason,/values/);
 // Known color source pixels remain byte-identical wherever mask is retained.
 const source=new Uint8ClampedArray(N*4);for(let i=0;i<N;i++)source.set([i%251,77,93,255],i*4);
 const src=source.slice(),out=renderCutout(source,S,S,recovered.mask);
 assert.deepEqual(source,src);for(let i=0;i<N;i++)assert.deepEqual(out.pixels.subarray(i*4,i*4+4),truth[i]?src.subarray(i*4,i*4+4):new Uint8ClampedArray(4));
 console.log('PASS mask quality: bounded detached artifact cleanup, exact foreground recovery, input immutability and unchanged crop/retained pixels');
 console.log('PASS mask quality: protect nearby, connected, strong, interior and paired detail; refuse clipped, competing, excessive noise, weak and invalid masks');
})().catch(e=>{console.error(e);process.exitCode=1;});
