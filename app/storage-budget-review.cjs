/* Opt-in large synthetic backup benchmark. No personal files or database,
 * no output file. Run on a capable desktop, not as part of the phone trial.
 * The portable JSON format is intentionally unchanged. */
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),W=require('./wardrobe-core'),B=require('./backup');
const MiB=1048576,hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function texture(){
 const c=createCanvas(1024,1024),ctx=c.getContext('2d'),im=ctx.createImageData(1024,1024);let x=773;
 for(let i=0;i<im.data.length;i+=4){x=(Math.imul(x,1664525)+1013904223)>>>0;im.data[i]=x>>>24;im.data[i+1]=x>>>16&255;im.data[i+2]=x>>>8&255;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);return c.toBuffer('image/jpeg',90);
}
function make(photo){
 const d=W.empty();d.items=Array.from({length:30},(_,i)=>({...W.demo()[i%3],id:'g'+i,name:'Synthetic '+i,asset:null,provenance:'owned',photo}));
 const selected=d.items.slice(0,3),snap=(i,wear)=>({...W.snapshot(selected,'everyday','Synthetic '+i,wear?photo:null),id:(wear?'w':'s')+i});
 for(let i=0;i<100;i++){const p=i%2?d.looks:d.worn;p.push(snap(i,i%2===0));if(B.estimate(d)>98*MiB){p.pop();break;}}
 return d;
}
async function main(){
 const jpeg=texture(),photo=new Blob([jpeg],{type:'image/jpeg'}),d=make(photo),expected=hash(jpeg);
 const estimated=B.estimate(d);let t=performance.now();
 const blob=await B.encode(d);assert.equal(blob.size,estimated);assert(blob.size< B.CAP&&blob.size>90*MiB);
 const report={photoBytes:photo.size,garments:d.items.length,saved:d.looks.length,worn:d.worn.length,estimated,bytes:blob.size,encodeMs:Math.round(performance.now()-t),rssMiB:Math.round(process.memoryUsage().rss/MiB),encodeMaxRSSMiB:Math.round(process.resourceUsage().maxRSS/1024)};
 if(typeof B.budget==='function')report.budget=B.budget(d);
 console.log(JSON.stringify(report,null,2));
 if(process.argv.includes('--restore')){
  const native=await loadImage(jpeg);assert.deepEqual([native.width,native.height],[1024,1024]);
  let count=0;t=performance.now();
  const restored=await B.decode(blob,{verify:async p=>{assert.equal(p.type,'image/jpeg');assert.equal(hash(Buffer.from(await p.arrayBuffer())),expected);count++;}});
  const references=[];restored.items.forEach(g=>references.push(g.photo));for(const h of [...restored.looks,...restored.worn]){h.items.forEach(g=>references.push(g.photo));if(h.photo)references.push(h.photo);}
  assert.equal(references.length,d.items.length+d.looks.length*3+d.worn.length*4);
  for(const p of references)assert.equal(hash(Buffer.from(await p.arrayBuffer())),expected);
  assert.equal(count,1);
  assert.equal(B.estimate(restored),blob.size);
  assert.equal(restored.worn.at(-1).id,d.worn.at(-1).id);
  console.log(JSON.stringify({uniqueVerifications:count,verifiedReferences:references.length,decodeMs:Math.round(performance.now()-t),processMaxRSSMiB:Math.round(process.resourceUsage().maxRSS/1024)},null,2));
 }
 // Only estimate an illustrative tail, never encode an over-limit file.
 const full=W.empty();full.items=Array.from({length:150},(_,i)=>({...d.items[i%30],id:'l'+i}));const selected=full.items.slice(0,3);
 for(let i=0;i<100;i++){full.looks.push({...W.snapshot(selected,'everyday','Saved '+i),id:'s'+i});full.worn.push({...W.snapshot(selected,'everyday','Worn '+i,photo),id:'w'+i});}
 assert(B.estimate(full)>B.CAP);
 console.log(JSON.stringify({fullRecordLimits:{garments:150,saved:100,worn:100,estimatedMiB:Math.round(B.estimate(full)/MiB*10)/10},note:'Illustrative repeated synthetic photo payload, not actual closet disk usage.'}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
