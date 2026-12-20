/* Opt-in desktop capacity review. Synthetic distinct JPEGs only; no device,
 * private photos, IndexedDB, output backup files or production changes.
 * Run: node app/storage-capacity-review.cjs [--restore|--compact] */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const W=require('./wardrobe-core'),B=require('./backup'),P=require('./photo-input');
const MiB=1048576,WIDTH=2048,HEIGHT=1536,COUNT=20;
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const digest=async blob=>hash(Buffer.from(await blob.arrayBuffer()));
async function main(){
 const canvas=createCanvas(WIDTH,HEIGHT),ctx=canvas.getContext('2d'),pixels=ctx.createImageData(WIDTH,HEIGHT);
 const state=W.empty(),hashes=new Set(),byId=new Map(),sizes=[];
 let seed=0x521eac14;
 for(let n=0;n<COUNT;n++){
  // Different deterministic high-detail synthetic textures. Deliberately
  // substantial compressed payloads, not representative clothes/camera images.
  for(let i=0;i<pixels.data.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   pixels.data[i]=seed>>>24;pixels.data[i+1]=seed>>>16&255;pixels.data[i+2]=seed>>>8&255;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const jpeg=canvas.toBuffer('image/jpeg',90),photo=new Blob([jpeg],{type:'image/jpeg'});
  const info=await P.inspect(photo);assert.equal(info.width,WIDTH);assert.equal(info.height,HEIGHT);
  const sha=hash(jpeg);assert(!hashes.has(sha));hashes.add(sha);sizes.push(photo.size);
  const id='capacity-'+n,g={...W.demo()[n%3],id,name:'Synthetic capacity '+n,asset:null,provenance:'owned',photo};
  const next={...state,items:[...state.items,g]};B.checkWrite(state,next);state.items.push(g);byId.set(id,sha);
 }
 W.validate(state);
 if(process.argv.includes('--compact')){
  const C=require('./compact-backup'),closet=await C.encode(state),closetJSON=B.estimate(state);
  // 20 saved and 20 worn snapshots exercise the exact same original 20
  // JPEGs. Every worn photo is an existing distinct byte payload.
  for(let i=0;i<40;i++){
   const wear=i%2===1,selected=state.items.slice((i*3)%18,(i*3)%18+3);
   const s={...W.snapshot(selected,'everyday','Synthetic compact capacity '+i,wear?state.items[(i+5)%COUNT].photo:null),id:(wear?'w':'s')+i};
   state[wear?'worn':'looks'].push(s);
  }
  const start=performance.now(),guard=await C.checkWrite(W.empty(),state);
  const guardMs=Math.round(performance.now()-start);assert(guard.requiresCompact);
  const encodedStart=performance.now(),file=await C.encode(state),encodeMs=Math.round(performance.now()-encodedStart);
  assert.equal(file.size,guard.compactBytes);assert(file.size<=B.CAP);
  assert(B.estimate(state)>B.CAP);
  let decodes=0;const decodeStart=performance.now();
  const restored=await C.decode(file,{verify:async blob=>{
   const result=await P.verifyPhoto(blob,{decode:async b=>{const im=await loadImage(Buffer.from(await b.arrayBuffer()));return {width:im.width,height:im.height}}});
   assert(hashes.has(await digest(result)));decodes++;return result;
  }});
  const decodeMs=Math.round(performance.now()-decodeStart);
  let references=0;for(const g of [...restored.items,...restored.looks.flatMap(s=>s.items),...restored.worn.flatMap(s=>s.items)]){
   assert.equal(await digest(g.photo),byId.get(g.id));references++;
  }
  for(const slot of ['looks','worn'])for(let i=0;i<state[slot].length;i++){
   const entry=state[slot][i],back=restored[slot][i];assert.equal(entry.id,back.id);
   if(entry.photo){assert.equal(await digest(entry.photo),await digest(back.photo));references++;}
  }
  assert.equal(decodes,COUNT);assert.equal(references,160);
  console.log(JSON.stringify({source:'synthetic distinct JPEGs (noise textures, not phone photos)',dimensions:[WIDTH,HEIGHT],garments:COUNT,uniqueHashes:hashes.size,minBytes:Math.min(...sizes),maxBytes:Math.max(...sizes),saved:state.looks.length,worn:state.worn.length,closetOnlyJSONBytes:closetJSON,closetOnlyCompactBytes:closet.size,logicalJSONBytes:guard.legacyBytes,compactBytes:file.size,guardMs,encodeMs,decodeMs,uniqueNativeDecodes:decodes,exactPhotoReferences:references,peakRSSMiB:Math.round(process.resourceUsage().maxRSS/1024)},null,2));
  console.log('PASS: compact guard and full native-decoded hash-checked restore beyond legacy JSON capacity.');
  return;
 }
 const closetBudget=B.budget(state),raw=sizes.reduce((a,b)=>a+b,0);
 const archived={...state,items:state.items.map(g=>({...g,archived:true}))};
 assert.equal(B.budget(archived).closet,closetBudget.closet);
 let rejected=null;
 for(let i=0;i<100;i++){
  const wear=i%2===1,slot=wear?'worn':'looks',start=(i*3)%18,selected=state.items.slice(start,start+3);
  const s={...W.snapshot(selected,'everyday','Synthetic capacity look '+i,wear?state.items[(i+5)%COUNT].photo:null),id:(wear?'w':'s')+i};
  const next={...state,[slot]:[...state[slot],s]},previous=B.estimate(state),candidate=B.estimate(next);
  try{B.checkWrite(state,next);state[slot].push(s);}
  catch(e){assert.match(e.message,/100 MiB backup limit/);assert(candidate>B.CAP);assert.equal(B.estimate(state),previous);rejected={slot,candidateBytes:candidate,priorBytes:previous};break;}
 }
 assert(rejected);
 const budget=B.budget(state),t=performance.now(),backup=await B.encode(state);
 assert.equal(backup.size,budget.size);assert(backup.size<=B.CAP);assert.equal(hashes.size,COUNT);
 const report={source:'synthetic distinct JPEGs (noise textures, not phone photos)',dimensions:[WIDTH,HEIGHT],garments:COUNT,uniqueHashes:hashes.size,minBytes:Math.min(...sizes),maxBytes:Math.max(...sizes),originalBytes:raw,closetOnlyBackupBytes:closetBudget.size,saved:state.looks.length,worn:state.worn.length,nearLimitBackupBytes:backup.size,remainingBytes:budget.remaining,rejected,encodeMs:Math.round(performance.now()-t),encodePeakRSSMiB:Math.round(process.resourceUsage().maxRSS/1024),archivePhotoBytesUnchanged:true};
 if(process.argv.includes('--restore')){
  let unique=0;const started=performance.now();
  const restored=await B.decode(backup,{verify:async blob=>{
   const result=await P.verifyPhoto(blob,{decode:async b=>{const im=await loadImage(Buffer.from(await b.arrayBuffer()));return {width:im.width,height:im.height}}});
   assert(hashes.has(await digest(result)));unique++;return result;
  }});
  let references=0;
  for(const g of restored.items){assert.equal(await digest(g.photo),byId.get(g.id));references++;}
  for(const [slot,entries] of [['looks',restored.looks],['worn',restored.worn]])for(let i=0;i<entries.length;i++){
   const entry=entries[i],original=state[slot][i];assert.equal(entry.id,original.id);
   for(const g of entry.items){assert.equal(await digest(g.photo),byId.get(g.id));references++;}
   if(entry.photo){assert.equal(await digest(entry.photo),await digest(original.photo));references++;}
  }
  assert.equal(unique,COUNT);assert.equal(B.estimate(restored),backup.size);
  report.restore={uniqueNativeDecodes:unique,exactPhotoReferences:references,decodeVerifyMs:Math.round(performance.now()-started),peakRSSMiB:Math.round(process.resourceUsage().maxRSS/1024)};
 }
 console.log(JSON.stringify(report,null,2));
 console.log('PASS: distinct multi-megabyte synthetic photos, exact backup budget/bytes, non-destructive capacity refusal'+(report.restore?', and complete native-decoded hash-checked restore.':'.'));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
