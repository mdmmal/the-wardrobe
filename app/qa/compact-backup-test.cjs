'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{createHash}=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const W=require('../wardrobe-core'),B=require('../backup'),Q=process.argv.includes('--runtime')?require('../compact-backup'):require('./compact-backup.cjs');
const hash=b=>createHash('sha256').update(b).digest('hex');
const sha=async b=>hash(Buffer.from(await b.arrayBuffer()));
function image(seed,w=32,h=32,format='image/png'){
 const c=createCanvas(w,h),ctx=c.getContext('2d');ctx.fillStyle='#'+(seed*712367%0xffffff).toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);ctx.fillStyle='#EEE';ctx.fillRect(seed%w,3,5,h-6);
 return new Blob([c.toBuffer(format)],{type:format});
}
function fixture(){
 const d=W.empty();d.items=W.demo().slice(0,3).map((g,i)=>({...g,id:'g'+i,name:'Écru 🧥 '+i,provenance:'owned',asset:null,contentVersion:'original'+i,photo:image(i+1)}));
 d.items[0].photoView={...W.photoPrep.initial(),image:image(4,512,640)};
 const snap=(id,wear)=>({...W.snapshot(d.items,'everyday',id,wear?image(6):null),id,created:'2026-12-19T12:00:00Z',construction:W.construction.infer(d.items),method:'manual'});
 d.looks.push(snap('s1',false),snap('s2',false));d.worn.push(snap('w1',true));
 d.items[0].photo=image(5,36,36,'image/jpeg');d.items[0].contentVersion='new';d.items[0].name='Changed top';delete d.items[0].photoView;
 return d;
}
async function fingerprint(d){
 const v=B.canonical(W.validate(d));for(const {g,k} of Q.positions(v)){if(g[k])g[k]={sha256:await sha(g[k]),mime:g[k].type,size:g[k].size};}return JSON.parse(JSON.stringify(v));
}
async function verify(blob){const im=await loadImage(Buffer.from(await blob.arrayBuffer()));if(!im.width||!im.height||im.width*im.height>36e6)throw Error('Bad image dimensions.');}
async function unpack(file){const h=Buffer.from(await file.slice(0,Q.HEADER).arrayBuffer()),n=h.readUInt32BE(8);return {raw:JSON.parse(await file.slice(Q.HEADER,Q.HEADER+n).text()),payload:file.slice(Q.HEADER+n)};}
async function repack(file,mutate){const {raw,payload}=await unpack(file);mutate(raw);const manifest=Buffer.from(JSON.stringify(raw)),header=Buffer.alloc(Q.HEADER);header.write(Q.MAGIC);header.writeUInt32BE(manifest.length,8);Buffer.from(hash(manifest),'hex').copy(header,12);return new Blob([header,manifest,payload]);}
async function test(){
 const d=fixture(),finger=await fingerprint(d),file=await Q.encode(d),legacy=await B.encode(d),{raw}=await unpack(file);
 assert.equal(raw.table.length,6);assert(file.size<legacy.size);const progress=[];let decoded=0;
 const back=await Q.decode(file,{verify:async b=>{decoded++;await verify(b);},onProgress:p=>progress.push(p)});
 assert.equal(decoded,6);assert.equal(progress.at(-1).completed,16);assert.deepEqual(progress.map(p=>p.completed),Array.from({length:17},(_,i)=>i));
 assert.deepEqual(await fingerprint(back),finger);assert.equal(back.looks[0].items[0].photo,back.worn[0].items[0].photo);assert.notEqual(back.items[0].photo,back.looks[0].items[0].photo);assert.equal(back.looks[0].items[0].contentVersion,'original0');
 assert.deepEqual(await fingerprint(await Q.decode(legacy,{verify})),finger);
 assert.deepEqual(await fingerprint(await B.decode(await B.encode(back),{verify})),finger);
 await assert.rejects(B.decode(file,{verify}),/valid JSON/); // intentional, older app cannot open new format
 const pilotContext={Blob,btoa,Uint8Array};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../prototype/closet-v0101/storage.js'),'utf8'),pilotContext);
 for(const schema of [1,2]){
  const older=W.empty();older.items=d.items.map(g=>{const x={...g};delete x.contentVersion;return x;});
  let encoded;if(schema===1)encoded=await pilotContext.WardrobeStorage.encode({...older,schema:1});else{const json=JSON.parse(await (await B.encode(older)).text());json.state.schema=2;encoded=JSON.stringify(json);}
  assert.deepEqual(await fingerprint(await Q.decode(new Blob([encoded]),{verify})),await fingerprint(older));
 }
 assert.deepEqual(await Q.decode(await Q.encode(W.empty())),W.empty());
 const max=fixture();max.items=Array.from({length:150},(_,i)=>({...max.items[i%3],id:'item'+i}));
 max.looks=Array.from({length:100},(_,i)=>({...max.looks[0],id:'s'+i}));max.worn=Array.from({length:100},(_,i)=>({...max.worn[0],id:'w'+i}));
 const maxFile=await Q.encode(max);let maxRefs=0;const maxBack=await Q.decode(maxFile,{verify,onProgress:p=>{maxRefs=p.completed;}});assert.equal(maxRefs,1050);assert.deepEqual(await fingerprint(maxBack),await fingerprint(max));
 console.log('PASS exact current/historical metadata + original/derivative/worn bytes, six distinct native image decodes, 16 logical occurrences, 1050 at max record counts; legacy schema 1/2/3 import and JSON re-export; older reader rejects compact.');
 let calls=0;const preflight=async (f,re)=>{await assert.rejects(Q.decode(f,{verify:async()=>{calls++;}}),re);assert.equal(calls,0);};
 await preflight(file.slice(0,file.size-1),/table/);await preflight(new Blob([file,new Uint8Array([0])]),/trailing/);
 const flip=async pos=>{const bytes=new Uint8Array(await file.slice(pos,pos+1).arrayBuffer());bytes[0]^=1;return new Blob([file.slice(0,pos),bytes,file.slice(pos+1)]);};
 await preflight(await flip(Q.HEADER+3),/manifest checksum/);await preflight(await flip(file.size-1),/photo checksum/);
 for(const [mutate,re] of [
  [r=>r.version=2,/unsupported/i],[r=>r.state.schema=1,/unsupported/i],
  [r=>r.state.items[0].photo.photoRef=999,/reference/], [r=>r.state.items[0].photo.photoRef=-1,/reference/],
  [r=>r.state.items[0].photo.photoRef=0.5,/reference/], [r=>r.state.items[0].photo.extra=true,/reference/],
  [r=>r.table[0].size=0,/table/], [r=>r.table[0].size=8*1048576+1,/table/], [r=>r.table[0].mime='text/html',/table/],
  [r=>r.table[0].sha256='oops',/table/], [r=>r.table[1]={...r.table[0]},/duplicate/i], [r=>r.state.items[0].name='',/garment record/],
  [r=>r.state.looks[0].items[0].photoView.image=r.state.items[0].photo,/type or size/],
  [r=>{for(const l of [...r.state.looks,...r.state.worn])l.items[0].photo=r.state.items[0].photo;},/unused/i],
 ])await preflight(await repack(file,mutate),re);
 const header=Buffer.from(await file.slice(0,Q.HEADER).arrayBuffer());header.writeUInt32BE(Q.MANIFEST_CAP+1,8);await preflight(new Blob([header,file.slice(Q.HEADER)]),/manifest length/);
 await assert.rejects(Q.decode(file),/validation is unavailable/);
 await assert.rejects(Q.decode(file,{cap:file.size-1,verify}),/size/);await assert.rejects(Q.encode(d,{cap:file.size-1}),/limit/);assert.equal((await Q.encode(d,{cap:file.size})).size,file.size);
 const malformed=fixture();malformed.items[0].photo=new Blob(['not an image'],{type:'image/jpeg'});await assert.rejects(Q.decode(await Q.encode(malformed),{verify}));
 const wrongView=fixture();wrongView.looks[0].items[0].photoView.image=image(8);await assert.rejects(Q.decode(await Q.encode(wrongView),{verify}),/dimensions/);
 const abort=new AbortController();await assert.rejects(Q.decode(file,{signal:abort.signal,verify:async()=>{abort.abort();}}),/cancelled/);
 const later=new AbortController();await assert.rejects(Q.decode(file,{signal:later.signal,verify,onProgress:p=>{if(p.completed===2)later.abort();}}),/cancelled/);
 await assert.rejects(Q.decode(file,{signal:abort.signal,verify}),/cancelled/);await assert.rejects(Q.encode(d,{signal:abort.signal}),/cancelled/);
 console.log('PASS bounded file/manifest/record/photo preflight, bad refs/type/size/schema/unused payload, accidental metadata/payload corruption, truncation/trailing bytes, native decode + derivative dimensions and cancel; no candidate after failure.');
}
module.exports={fixture,fingerprint,verify,image};
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1;});
