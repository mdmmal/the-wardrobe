const assert=require('node:assert/strict'),{createHash}=require('node:crypto'),fs=require('node:fs');
const Offline=require('./art-offline');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=','base64');
const digest=b=>createHash('sha256').update(b).digest('hex');
const descriptor=(path,bytes=png)=>({path,width:2,height:2,sha256:digest(bytes)});
const make=(id,str='a')=>({packId:id.repeat(64),pose:{...descriptor('master.png'),canvas:[2,2]},parts:{top:descriptor('assets/'+str+'.png'),bottom:descriptor('assets/b.png')}});
const p=make('a'),q=make('b'),r=make('c'),s=make('d');
const scope='https://wardrobe.invalid/app/',prefix='wardrobe-art:v1:'+scope+':',key=id=>prefix+id;
const url=(p,f)=>scope+'art-packs/'+p.packId+'/'+f.path;
const net=new Map();for(const x of [p,q,r,s])for(const f of Offline.files(x))net.set(url(x,f),png);
const stores=new Map(),requests=[];let connected=true,failURL='',tamperURL='',quotaURL='',activeLocks=0,maxLocks=0,lockQueue=Promise.resolve();
const cacheStorage={
 keys:async()=>[...stores.keys()],
 match:async(u,{cacheName})=>stores.get(cacheName)?.get(u)?.clone(),
 open:async n=>{if(!stores.has(n))stores.set(n,new Map());const map=stores.get(n);return{match:async u=>map.get(u)?.clone(),put:async(u,response)=>{if(u===quotaURL)throw Error('quota');map.set(u,response.clone());}}},
 delete:async n=>stores.delete(n)
};
const locks={request(n,opts,fn){assert.equal(n,prefix+'mutation');assert.equal(opts.mode,'exclusive');const result=lockQueue.then(async()=>{activeLocks++;maxLocks=Math.max(maxLocks,activeLocks);try{return await fn();}finally{activeLocks--;}});lockQueue=result.catch(()=>{});return result;}};
async function fetcher(u,opts){requests.push(u);assert.equal(opts.credentials,'same-origin');assert.equal(opts.redirect,'error');assert.equal(opts.cache,'no-store');if(!connected||u===failURL||!net.has(u))throw Error('offline');return new Response(u===tamperURL?new Uint8Array(png.length):net.get(u));}
const options={base:scope+'index.html?login=1',cacheStorage,locks,fetcher,crypto:globalThis.crypto,secure:true,ResponseClass:Response};
const create=(packs=[p,q,r])=>Offline.manager(new Map(packs.map(x=>[x.packId,x])),options);
(async()=>{
 const m=create();assert.equal((await m.inspect()).retained,0);
 // Opening/rendering an online illustration must not silently download it.
 assert.equal(digest(await m.read(p.packId,'master.png')),digest(png));assert.equal(stores.size,0);
 await assert.rejects(m.read(p.packId,'../backup.json'),/not in the approved manifest/);await assert.rejects(m.download('z'.repeat(64)),/not in this app/);
 const progress=[];failURL=url(p,Offline.files(p)[1]);await assert.rejects(m.download(p.packId,x=>progress.push(x)),/offline/);
 let status=await m.inspectPack(p.packId);assert.equal(status.count,1);assert(!status.ready);assert(progress.some(x=>x.count===1));
 failURL='';requests.length=0;const ready=await m.download(p.packId);assert(ready.ready);assert.equal(ready.count,3);assert.equal(requests.length,2);
 connected=false;requests.length=0;const cold=create();for(const f of Offline.files(p))assert.equal(digest(await cold.read(p.packId,f.path)),digest(png));assert.equal(requests.length,0);assert((await cold.inspectPack(p.packId)).ready);
 // Simulate browser eviction and corrupted cached bytes, then repair.
 const file=url(p,Offline.files(p)[1]);stores.get(key(p.packId)).delete(file);assert(!(await cold.inspectPack(p.packId)).ready);await assert.rejects(cold.read(p.packId,Offline.files(p)[1].path),/offline/);
 connected=true;await cold.download(p.packId);stores.get(key(p.packId)).set(file,new Response(new Uint8Array([1,2,3])));
 assert.equal((await cold.inspectPack(p.packId)).count,2);assert.equal(digest(await cold.read(p.packId,Offline.files(p)[1].path)),digest(png));assert.equal((await cold.inspectPack(p.packId)).count,2); // no silent writes
 await cold.download(p.packId);assert((await cold.inspectPack(p.packId)).ready);
 tamperURL=url(q,Offline.files(q)[0]);await assert.rejects(m.download(q.packId),/not an RGBA PNG/);assert.equal((await m.inspectPack(q.packId)).count,0);tamperURL='';
 quotaURL=url(q,Offline.files(q)[1]);await assert.rejects(m.download(q.packId),/storage failed/);assert.equal((await m.inspectPack(q.packId)).count,1);quotaURL='';
 await Promise.all([m.download(q.packId),m.download(r.packId)]);assert.equal(maxLocks,1);
 const updated=create([s]);const old=await updated.inspect();assert.equal(old.retained,3);assert.equal(old.older.length,3);
 await assert.rejects(updated.download(s.packId),/Three artwork versions/);
 stores.set('wardrobe-shell:'+scope+':build',new Map());stores.set('wardrobe-art:v1:https://wardrobe.invalid/qa/:'+p.packId,new Map());
 await updated.remove(q.packId);await updated.download(s.packId);assert((await updated.inspectPack(s.packId)).ready);
 assert(stores.has('wardrobe-shell:'+scope+':build'));assert(stores.has('wardrobe-art:v1:https://wardrobe.invalid/qa/:'+p.packId));
 assert(stores.has(key(p.packId)));assert(stores.has(key(r.packId)));assert(!stores.has(key(q.packId)));
 await assert.rejects(updated.remove('../private'),/unavailable/);
 const locked=Offline.manager(new Map([[p.packId,p]]),{...options,locks:null});assert((await locked.inspectPack(p.packId)).ready);assert(!locked.canWrite);await assert.rejects(locked.download(p.packId),/unavailable/);
 const insecure=Offline.manager(new Map([[p.packId,p]]),{...options,secure:false});assert(!insecure.canRead);await assert.rejects(insecure.read(p.packId,'master.png'),/Secure connection/);
 for(const base of ['about:blank','data:text/html,preview','file:///tmp/index.html']){
  const opaque=Offline.manager(new Map([[p.packId,p]]),{...options,base});
  assert(!opaque.canRead&&!opaque.canWrite);
  const before=requests.length;await assert.rejects(opaque.read(p.packId,'master.png'),/Secure connection/);
  assert.equal(requests.length,before);
 }
 // Check byte and dimension failures independently of the decoder.
 const bad=make('e');bad.parts.top={...bad.parts.top,width:3};const invalid=Offline.manager(new Map([[bad.packId,bad]]),options);
 net.set(url(bad,bad.parts.top),png);await assert.rejects(invalid.read(bad.packId,bad.parts.top.path),/dimensions mismatch/);
 const wrong=make('f');wrong.pose.sha256='0'.repeat(64);net.set(url(wrong,wrong.pose),png);await assert.rejects(Offline.manager(new Map([[wrong.packId,wrong]]),options).read(wrong.packId,'master.png'),/checksum mismatch/);
 const over=make('1');await assert.rejects(Offline.manager(new Map([[over.packId,over]]),{...options,fetcher:async()=>new Response(new Uint8Array(Offline.MAX_FILE+1))}).read(over.packId,'master.png'),/too large/);
 assert(!requests.some(x=>!x.startsWith(scope+'art-packs/')));assert.equal((await updated.inspect()).retained,3);
 const release=fs.readFileSync(__dirname+'/dist/release/index.html','utf8');
 const worker=fs.readFileSync(__dirname+'/dist/release/sw.js','utf8');
 assert(release.includes('WardrobeArtOffline.manager(approvedArtRegistry)'));
 assert(release.includes('Illustration downloads')&&release.includes('Check illustration downloads separately'));
 assert(!worker.includes('wardrobe-art:v1:')&&!release.includes('TEST_ART_PACK'));
 assert(fs.existsSync(__dirname+'/dist/art-offline-qa/index.html'));
 console.log('PASS: opt-in download, verified resume, cold offline bytes, corruption/eviction repair, quota/size/dimension/digest failures, serialized version retention, explicit removal, scope isolation and unsupported browser fallback.');
 // Optional isolated real PNG package supplied by the technical art session.
 // QA channel only; never write an approval ledger or modify production files.
 if(process.argv[2]){
  const path=require('node:path'),A=require('./art-pack'),I=require('./import-art-pack.cjs'),{createCanvas}=require('@napi-rs/canvas');
  const dir=path.resolve(process.argv[2]),real=await I.verifyCompiled(dir,{qa:true});
  assert.equal(real.channel,'qa');assert.throws(()=>A.registry([real]),/approval channel/);
  stores.clear();net.clear();connected=true;const index=A.registry([real],{qa:true});
  for(const f of Offline.files(real))net.set(url(real,f),fs.readFileSync(path.join(dir,f.path)));
  const loader=Offline.manager(index,options),saved=await loader.download(real.packId);assert(saved.ready);
  connected=false;requests.length=0;
  const cold=Offline.manager(index,options),decoded={};let masterImage;
  for(const f of Offline.files(real)){
   const bytes=Buffer.from(await cold.read(real.packId,f.path));
   const image=await I.verifyPNG(bytes,f);if(f.path==='master.png')masterImage=image;else decoded[Object.keys(real.parts).find(id=>real.parts[id].path===f.path)]=image;
  }
  assert.equal(requests.length,0);
  for(const caseId of real.approvedCases){
   const cv=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas);
   A.compose(cv,scratch,real,caseId,masterImage,decoded);
   const out=cv.getContext('2d').getImageData(0,0,...A.POSE.canvas).data;
   const reference=createCanvas(...A.POSE.canvas),rs=createCanvas(...A.POSE.canvas),parts={};
   for(const id of A.needed(real.cases[caseId]))parts[id]=await I.verifyPNG(fs.readFileSync(path.join(dir,real.parts[id].path)),real.parts[id]);
   const original=await I.verifyPNG(fs.readFileSync(path.join(dir,real.pose.path)),{...real.pose,width:A.POSE.canvas[0],height:A.POSE.canvas[1]});
   A.compose(reference,rs,real,caseId,original,parts);
   assert(Buffer.from(out).equals(Buffer.from(reference.getContext('2d').getImageData(0,0,...A.POSE.canvas).data)));
   console.log('PASS exact native composition from simulated cold offline bytes '+caseId);
  }
  console.log('PASS '+saved.count+' actual verified PNGs, '+saved.bytes+' bytes, '+real.approvedCases.length+' cases; QA-only package, simulated cache API and connectivity.');
 }

})().catch(e=>{console.error(e);process.exitCode=1;});
