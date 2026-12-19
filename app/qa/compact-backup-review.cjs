/* Opt-in synthetic workload; no wardrobe records or files on disk. Each CLI
 * invocation runs exactly one format/workload in a fresh process. Linux RSS
 * includes fixture generation and all stages so far, not phone memory. */
'use strict';
const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const W=require('../wardrobe-core'),B=require('../backup'),Q=require('./compact-backup.cjs'),{fingerprint,verify,image}=require('./compact-backup-test.cjs');
const {mkdtempSync,rmSync,createWriteStream,writeFileSync,readFileSync,openAsBlob}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path'),{spawnSync}=require('node:child_process'),{pipeline}=require('node:stream/promises'),{Readable}=require('node:stream');
function textured(seed,size=1024){
 const c=createCanvas(size,size),ctx=c.getContext('2d'),im=ctx.createImageData(size,size);let x=seed;
 for(let i=0;i<im.data.length;i+=4){x=(Math.imul(x,1664525)+1013904223)>>>0;im.data[i]=x>>>24;im.data[i+1]=x>>>16&255;im.data[i+2]=x>>>8&255;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);return new Blob([c.toBuffer('image/jpeg',90)],{type:'image/jpeg'});
}
function make(profile){
 const d=W.empty(),history={closet:0,mixed:8,growth:30}[profile];if(history===undefined)throw Error('Unknown profile');
 d.items=Array.from({length:30},(_,i)=>({...W.demo()[i%3],id:'g'+i,name:'Synthetic garment '+i,asset:null,provenance:'owned',photo:textured(773+i*1237),contentVersion:'v0-'+i}));
 for(const i of [0,9])d.items[i].photoView={...W.photoPrep.initial(),image:image(i+4,512,640)};
 function snap(i,wear){const n=i%10*3,selected=d.items.slice(n,n+3);return {...W.snapshot(selected,'everyday','Synthetic '+i,wear?textured(91023+i*2017,768):null),id:(wear?'w':'s')+i,created:'2026-12-19T12:00:00Z',construction:W.construction.infer(selected),method:'manual'};}
 for(let i=0;i<history;i++){d.looks.push(snap(i,false));d.worn.push(snap(i,true));}
 if(history){d.items[0].photo=textured(291167);d.items[0].contentVersion='v1-0';d.items[0].name='Edited garment zero';d.items[0].photoView={...W.photoPrep.initial(),image:image(20,512,640)};}
 return d;
}
const rss=()=>Math.round(process.resourceUsage().maxRSS/1024);
async function prepare(dir){
 const data=make('mixed'); // both files always derive from this one fixture
 const expected=await fingerprint(data);writeFileSync(join(dir,'expected.json'),JSON.stringify(expected));
 for(const [format,codec] of [['json',B],['compact',Q]]){
  const file=await codec.encode(data);await pipeline(Readable.fromWeb(file.stream()),createWriteStream(join(dir,format),{flags:'wx'}));
 }
}
async function fileRestore(dir,format){
 const codec=format==='json'?B:Q,baseline=rss(),file=await openAsBlob(join(dir,format),{type:format==='json'?'application/json':'application/octet-stream'});let verifies=0,t=performance.now();
 const restored=await codec.decode(file,{verify:async p=>{await verify(p);verifies++;}}),restoreMs=Math.round(performance.now()-t),restorePeakRSSMiB=rss();
 assert.deepEqual(await fingerprint(restored),JSON.parse(readFileSync(join(dir,'expected.json'),'utf8')));
 console.log(JSON.stringify({fileBacked:true,format,bytes:file.size,baselineRSSMiB:baseline,restorePeakRSSMiB,restoreMs,uniqueNativeDecodes:verifies,finalPeakRSSMiB:rss(),result:'exact round trip'}));
}
function isolated(){
 const dir=mkdtempSync(join(tmpdir(),'wardrobe-synthetic-compact-'));
 try{for(const args of [['--prepare',dir],['--restore-file',dir,'json'],['--restore-file',dir,'compact']]){
  const result=spawnSync(process.execPath,[__filename,...args],{stdio:'inherit'});if(result.status!==0)throw Error('Isolated synthetic benchmark failed.');
 }}finally{rmSync(dir,{recursive:true,force:true});}
}
async function main(){
 const [format,profile,option]=process.argv.slice(2);
 if(format==='--isolated')return isolated();
 if(format==='--prepare')return prepare(profile);
 if(format==='--restore-file')return fileRestore(profile,option);if(!['json','compact'].includes(format)||!['closet','mixed','growth'].includes(profile))throw Error('Usage: node app/qa/compact-backup-review.cjs json|compact closet|mixed|growth');
 const data=make(profile),estimate=B.estimate(data),logical=Q.positions(B.canonical(data)).filter(({g,k})=>g[k]!==null).length,codec=format==='compact'?Q:B;
 const report={format,profile,garments:data.items.length,saved:data.looks.length,worn:data.worn.length,logical,legacyEstimateBytes:estimate,fixturePeakRSSMiB:rss()};
 if(format==='json'&&estimate>B.CAP){await assert.rejects(B.encode(data),/limit/);console.log(JSON.stringify({...report,result:'rejected by production cap'}));return;}
 let t=performance.now();const file=await codec.encode(data);report.bytes=file.size;report.encodeMs=Math.round(performance.now()-t);report.encodePeakRSSMiB=rss();
 if(format==='json')assert.equal(file.size,estimate);let verifies=0;t=performance.now();const restored=await codec.decode(file,{verify:async blob=>{await verify(blob);verifies++;}});
 report.restoreMs=Math.round(performance.now()-t);report.encodeRestorePeakRSSMiB=rss();report.uniqueNativeDecodes=verifies;
 assert.deepEqual(await fingerprint(restored),await fingerprint(data));assert.equal(Q.positions(B.canonical(restored)).filter(({g,k})=>g[k]!==null).length,logical);
 report.verifiedLogicalReferences=logical;report.finalPeakRSSMiB=rss();report.result='exact round trip';console.log(JSON.stringify(report));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
