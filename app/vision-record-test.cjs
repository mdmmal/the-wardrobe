'use strict';
const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const W=require('./wardrobe-core'),S=require('./store'),B=require('./backup'),C=require('./compact-backup');
async function main(){
 const original=new Blob([createCanvas(20,30).toBuffer('image/png')],{type:'image/png'}),image=new Blob([createCanvas(512,640).toBuffer('image/png')],{type:'image/png'});
 const base={...W.empty(),items:W.demo().slice(0,3).map(({terms,alt,...g},i)=>({...g,id:'vision-'+i,asset:null,provenance:'owned',photo:original}))};
 const d=W.clone(base),view={...W.photoPrep.initial(),turn:3,edges:[9,14,6,12],background:W.photoPrep.LEARNED,image};
 d.items[0].photoView=view;W.validate(d);assert.deepEqual(W.photoPrep.geometry(view),{version:1,turn:3,edges:[9,14,6,12],background:W.photoPrep.LEARNED});
 assert(!W.photoPrep.rotate(view).background);assert(!W.photoPrep.trim(view,0,5).background);
 assert.equal(S.envelope(d).version,5);assert.equal(S.envelope(base,1,5).version,5);
 const verify=async b=>b,j=await B.encode(d),c=await C.encode(d),raw=JSON.parse(await j.text());
 assert.equal(raw.format,'wardrobe-local-backup-vision-v1');
 const check=async data=>{assert.deepEqual(W.photoPrep.geometry(data.items[0].photoView),W.photoPrep.geometry(view));assert.deepEqual(Buffer.from(await data.items[0].photo.arrayBuffer()),Buffer.from(await original.arrayBuffer()));assert.deepEqual(Buffer.from(await data.items[0].photoView.image.arrayBuffer()),Buffer.from(await image.arrayBuffer()));};
 await check(await B.decode(j,{verify}));await check(await C.decode(c,{verify}));
 raw.format='wardrobe-local-backup-prepared-v1';await assert.rejects(B.decode(new Blob([JSON.stringify(raw)]),{verify}),/vision backup format/);
 const historic=W.clone(base),look={...W.snapshot(d.items,'everyday','look',null),id:'history',construction:W.construction.infer(d.items)};
 historic.looks=[look];assert.equal(S.envelope(historic).version,5);
 if(process.argv[2]){
  const path=require('node:path'),old=process.argv[2];
  const OS=require(path.join(old,'app/store.js')),OB=require(path.join(old,'app/backup.js')),OC=require(path.join(old,'app/compact-backup.js'));
  assert.throws(()=>OS.check(S.envelope(d)),/unsupported/);
  await assert.rejects(OB.decode(j,{verify}));await assert.rejects(OC.decode(c,{verify}));
  console.log('PASS previous exact reader refuses new record and both backup wrappers');
 }
 console.log('PASS learned cutout provenance and exact nonzero rotated crop metadata, rotation/trim clear mask, sticky v5 record, historical-only protection, exact JSON/compact roundtrip, mislabeled export rejection');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
