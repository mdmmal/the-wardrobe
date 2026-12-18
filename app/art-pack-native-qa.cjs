/* Run against a checkout of the pinned art source; not shipped in app shell. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const A=require('./art-pack.js'),I=require('./import-art-pack.cjs');
const ids=['s07-belt-f09-black-penny','s07-belt-f05-af1-white','s02-tie-vneck-f09-black-penny','s08-socks-black-belt-f09-black-penny'];
(async()=>{
 const root=path.resolve(process.argv[2]);
 const ref=require(path.join(root,'render.cjs'));
 const {pack,master,images,total}=await I.compile(root,{sourceCommit:'4adbc9239e91950a48a3b65192751ed4d702a4fd',caseIds:ids,qa:true});
 assert.equal(pack.manifestSha256,'765023fc7a72771bd298948ebc119432868782a08401c813117cb44e4636ba87');
 assert.throws(()=>A.registry([pack]),/approval channel/);
 const actual={master:await loadImage(path.join(root,ref.m.pose.path)),files:{}};
 for(const id of Object.keys(pack.parts))actual.files[id]=await loadImage(path.join(root,ref.m.parts[id].path));
 for(const id of ids){
  const cv=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas);
  A.compose(cv,scratch,pack,id,master,images);
  const pixels=c=>Buffer.from(c.getContext('2d').getImageData(0,0,...A.POSE.canvas).data);
  assert(pixels(cv).equals(pixels(ref.compose(actual,id))),id+' differs from independent art renderer');
  console.log('PASS exact native RGBA '+id);
 }
 console.log('PASS '+Object.keys(pack.parts).length+' verified parts, '+total+' source bytes; QA pack not eligible for release');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
