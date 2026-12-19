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
const stores=new Map(),requests=[];let connected=true,failURL='',streamFailURL='',tamperURL='',quotaURL='',activeLocks=0,maxLocks=0,lockQueue=Promise.resolve();
const cacheStorage={
 keys:async()=>[...stores.keys()],
 match:async(u,{cacheName})=>stores.get(cacheName)?.get(u)?.clone(),
 open:async n=>{if(!stores.has(n))stores.set(n,new Map());const map=stores.get(n);return{match:async u=>map.get(u)?.clone(),put:async(u,response)=>{if(u===quotaURL)throw Error('quota');map.set(u,response.clone());}}},
 delete:async n=>stores.delete(n)
};
const locks={request(n,opts,fn){assert.equal(n,prefix+'mutation');assert.equal(opts.mode,'exclusive');const result=lockQueue.then(async()=>{activeLocks++;maxLocks=Math.max(maxLocks,activeLocks);try{return await fn();}finally{activeLocks--;}});lockQueue=result.catch(()=>{});return result;}};
async function fetcher(u,opts){requests.push(u);assert.equal(opts.credentials,'same-origin');assert.equal(opts.redirect,'error');assert.equal(opts.cache,'no-store');if(!connected||u===failURL||!net.has(u))throw Error('offline');
 if(u===streamFailURL){const bytes=net.get(u);return new Response(new ReadableStream({start(c){c.enqueue(bytes.subarray(0,Math.floor(bytes.length/2)));},pull(c){c.error(Error('interrupted art response stream'));}}));}
 return new Response(u===tamperURL?new Uint8Array(png.length):net.get(u));}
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
 // Regression: refuse an invalid header without leaving its unread body
 // streaming, and do not wait forever for an over-limit stream to cancel.
 let cancelled=0;
 const oversizedHeader=new Response(new ReadableStream({cancel(){cancelled++;}}),{headers:{'Content-Length':String(Offline.MAX_FILE+1)}});
 const tooLarge=Offline.manager(new Map([[over.packId,over]]),{...options,fetcher:async()=>oversizedHeader});
 await assert.rejects(tooLarge.read(over.packId,'master.png'),/unavailable/);
 assert.equal(cancelled,1,'Rejected oversized header must release the response body');
 const neverSettles=new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(Offline.MAX_FILE+1));},cancel(){cancelled++;return new Promise(()=>{});}}));
 const timed=Offline.manager(new Map([[over.packId,over]]),{...options,fetcher:async()=>neverSettles});
 let timeout;try{await assert.rejects(Promise.race([timed.read(over.packId,'master.png'),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Cancellation hung')),250);})]),/too large/);}
 finally{clearTimeout(timeout);}
 assert.equal(cancelled,2,'Body cancellation requested without waiting on the producer');
 let failedSignal;
 const wrongURL=new Response(new ReadableStream({cancel(){cancelled++;}}));Object.defineProperty(wrongURL,'url',{value:'https://unexpected.invalid/file.png'});
 const redirected=Offline.manager(new Map([[over.packId,over]]),{...options,fetcher:async(_url,opts)=>{failedSignal=opts.signal;return wrongURL;}});
 await assert.rejects(redirected.read(over.packId,'master.png'),/Unexpected art response URL/);
 assert.equal(cancelled,3);assert(failedSignal.aborted,'Failed request is aborted as well as its body');
 const badStatus=new Response(new ReadableStream({cancel(){cancelled++;}}),{status:503});
 await assert.rejects(Offline.manager(new Map([[over.packId,over]]),{...options,fetcher:async()=>badStatus}).read(over.packId,'master.png'),/unavailable/);
 assert.equal(cancelled,4);
 console.log('PASS: rejected download headers/status/URL cancel unread bodies, streaming cap rejection cannot hang on producer cancellation, failed request aborted.');

 assert(!requests.some(x=>!x.startsWith(scope+'art-packs/')));assert.equal((await updated.inspect()).retained,3);
 const release=fs.readFileSync(__dirname+'/dist/release/index.html','utf8');
 const worker=fs.readFileSync(__dirname+'/dist/release/sw.js','utf8');
 assert(release.includes('WardrobeArtOffline.manager(approvedArtRegistry)'));
 assert(release.includes('Illustration downloads')&&release.includes('Check illustration downloads separately'));
 assert(!worker.includes('wardrobe-art:v1:')&&!release.includes('TEST_ART_PACK'));
 assert(fs.existsSync(__dirname+'/dist/art-offline-qa/index.html'));
 console.log('PASS: opt-in download, verified resume, cold offline bytes, corruption/eviction repair, quota/size/dimension/digest failures, serialized version retention, explicit removal, scope isolation and unsupported browser fallback.');
 // Optional independently pinned, verified real PNG packages. QA only,
 // never writes approval ledgers or modifies a release. A second argument
 // tests retaining an earlier immutable pack alongside the current version.
 if(process.argv[2]){
  const path=require('node:path'),A=require('./art-pack'),I=require('./import-art-pack.cjs'),W=require('./wardrobe-core'),C=require('./catalog'),O=W.construction,B=require('./backup'),{createCanvas}=require('@napi-rs/canvas');
  const dirs=process.argv.slice(2).map(x=>path.resolve(x));assert(dirs.length<=2,'Supply current and optional earlier QA pack only');
  const packs=await Promise.all(dirs.map(dir=>I.verifyCompiled(dir,{qa:true})));
  assert(packs.every(x=>x.channel==='qa')&&new Set(packs.map(x=>x.packId)).size===packs.length);
  for(const x of packs)assert.throws(()=>A.registry([x]),/approval channel/);
  const [current,prior]=packs,index=A.registry(packs,{qa:true}),all=Offline.files(current);
  stores.clear();net.clear();requests.length=0;connected=true;failURL=streamFailURL=tamperURL=quotaURL='';
  const otherScope='wardrobe-art:v1:https://wardrobe.invalid/qa/:'+current.packId,shell='wardrobe-shell:'+scope+':build';
  stores.set(shell,new Map());stores.set(otherScope,new Map());
  for(let i=0;i<packs.length;i++)for(const f of Offline.files(packs[i]))net.set(url(packs[i],f),fs.readFileSync(path.join(dirs[i],f.path)));
  const loader=Offline.manager(index,options);
  if(prior){assert((await loader.download(prior.packId)).ready);assert((await loader.inspectPack(prior.packId)).ready);}
  const interruptedAt=Math.min(11,all.length-1);assert(interruptedAt>=1);
  streamFailURL=url(current,all[interruptedAt]);requests.length=0;const progress=[];
  await assert.rejects(loader.download(current.packId,p=>progress.push(p)),/interrupted art response stream/);
  let status=await loader.inspectPack(current.packId);
  assert.equal(status.count,interruptedAt);assert(!status.ready);assert.equal(progress.at(-1).count,interruptedAt);
  assert(!stores.get(key(current.packId)).has(streamFailURL),'Partial file must not be retained');
  if(prior)assert((await loader.inspectPack(prior.packId)).ready);
  console.log('PASS real interrupted response: '+status.count+'/'+all.length+' fully verified files; partial file never saved.');
  streamFailURL='';requests.length=0;
  let saved=await Offline.manager(index,options).download(current.packId);
  assert(saved.ready);assert.deepEqual(requests,all.slice(interruptedAt).map(f=>url(current,f)));
  console.log('PASS real resume: fetched only '+requests.length+' missing files; '+saved.bytes+' verified bytes.');

  // Corrupt a full-size PNG while preserving its header/dimensions; choose a
  // shared path from the earlier pack if available to prove isolation.
  const shared=prior&&all.find(f=>f.path!=='master.png'&&Offline.files(prior).some(g=>g.path===f.path&&g.sha256===f.sha256));
  const corrupted=shared||all[1],evicted=all.find(f=>f.path!==corrupted.path&&f.path!=='master.png')||all[0];
  const unordered=[corrupted,evicted],damaged=all.filter(f=>unordered.includes(f)),cache=stores.get(key(current.packId));
  const wrong=Buffer.from(net.get(url(current,corrupted)));wrong[wrong.length-1]^=1;
  cache.set(url(current,corrupted),new Response(wrong));cache.delete(url(current,evicted));
  connected=false;requests.length=0;const coldBroken=Offline.manager(index,options);
  status=await coldBroken.inspectPack(current.packId);assert.equal(status.count,all.length-2);assert(!status.ready);
  for(const f of damaged)await assert.rejects(coldBroken.read(current.packId,f.path),/offline/);
  assert.deepEqual(requests,damaged.map(f=>url(current,f)));
  if(prior){assert((await coldBroken.inspectPack(prior.packId)).ready);if(shared)assert.equal(digest(await coldBroken.read(prior.packId,shared.path)),shared.sha256);}
  // Quota failure on second repair must leave first validated file saved.
  connected=true;requests.length=0;quotaURL=url(current,damaged[1]);
  await assert.rejects(loader.download(current.packId),/storage failed/);
  assert.deepEqual(requests,damaged.map(f=>url(current,f)));
  status=await loader.inspectPack(current.packId);assert.equal(status.count,all.length-1);assert(!status.ready);
  quotaURL='';requests.length=0;saved=await loader.download(current.packId);
  assert(saved.ready);assert.deepEqual(requests,[url(current,damaged[1])]);
  console.log('PASS real corruption/eviction: offline refusal; quota-interrupted repair kept first file; next retry fetched only one file.');

  connected=false;requests.length=0;
  const cold=Offline.manager(index,options);
  const baselines=[];
  for(let j=0;j<packs.length;j++){
   const real=packs[j],dir=dirs[j],decoded={},source={};let masterImage,original;
   assert((await cold.inspectPack(real.packId)).ready);
   for(const f of Offline.files(real)){
    const bytes=Buffer.from(await cold.read(real.packId,f.path));
    const referenceBytes=fs.readFileSync(path.join(dir,f.path));assert(bytes.equals(referenceBytes));
    const image=await I.verifyPNG(bytes,f),ref=await I.verifyPNG(referenceBytes,f);
    if(f.path==='master.png'){masterImage=image;original=ref;}
    else {const id=Object.keys(real.parts).find(id=>real.parts[id].path===f.path);decoded[id]=image;source[id]=ref;}
   }
   for(const caseId of real.approvedCases){
    const cv=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas),reference=createCanvas(...A.POSE.canvas),rs=createCanvas(...A.POSE.canvas);
    A.compose(cv,scratch,real,caseId,masterImage,decoded);A.compose(reference,rs,real,caseId,original,source);
    const out=Buffer.from(cv.getContext('2d').getImageData(0,0,...A.POSE.canvas).data);
    assert(out.equals(Buffer.from(reference.getContext('2d').getImageData(0,0,...A.POSE.canvas).data)));
    baselines.push({packId:real.packId,id:caseId,rgbaSha256:digest(out)});
    console.log('PASS exact native cold-offline RGBA '+real.exportVersion+' '+caseId+' '+digest(out));
   }
  }
  assert.equal(requests.length,0,'Complete offline reads must make zero network requests');
  console.log('PASS '+baselines.length+' actual native compositions from verified cold offline bytes; zero network requests.');

  if(prior){
   const cid=prior.approvedCases[0],c=prior.cases[cid],items=c.assets.map(a=>{
    const r=C.find(prior.assets[a.id].referenceCell);assert(r,'Use an all-reference prior QA case for historical-link test');
    const item={id:a.id,role:r.role,name:r.name,color:r.basePalette[0],cut:r.cut||'unknown',lanes:[],asset:null,provenance:'owned',available:true,archived:false,photo:new Blob([png],{type:'image/png'}),details:{subtype:r.subtype,...(r.modelTarget?{model:r.modelTarget}:{})},reference:{id:r.id,version:C.version}};
    const link=A.candidates(index,item).find(x=>x.packId===prior.packId);assert(link);return {...item,artLink:link};
   });
   const construction=O.make(O.infer(items).slots,c.presentation.tuck==='full_tuck'?'full':'untucked'),snapshot={...W.snapshot(items,'everyday','Synthetic previous version'),construction};
   const restored=await B.decode(await B.encode({...W.empty(),items,looks:[snapshot]}),{verify:async b=>assert.equal(digest(Buffer.from(await b.arrayBuffer())),digest(png))});
   assert.equal(A.resolve(index,restored.looks[0].items,construction)?.caseId,cid);
   assert.equal(A.resolve(index,restored.looks[0].items,construction)?.packId,prior.packId);
   const overlap=restored.looks[0].items.find(g=>A.candidates(index,g).some(x=>x.packId===current.packId));
   if(overlap){const mixed=restored.looks[0].items.map(g=>g.id===overlap.id?{...g,artLink:A.candidates(index,g).find(x=>x.packId===current.packId)}:g);assert.equal(A.resolve(index,mixed,construction),null);}
   const latestOnly=A.registry([current],{qa:true}),updated=Offline.manager(latestOnly,options);
   assert.equal(A.resolve(latestOnly,restored.looks[0].items,construction),null);
   assert.deepEqual((await updated.inspect()).older,[prior.packId]);assert((await updated.inspectPack(current.packId)).ready);
   await assert.rejects(updated.read(prior.packId,'master.png'),/not in this app/);
   assert.equal(requests.length,0);
   assert(await updated.remove(prior.packId));assert(!(await updated.inspect()).older.length);assert((await updated.inspectPack(current.packId)).ready);
   assert(stores.has(shell)&&stores.has(otherScope)&&!stores.has(key(prior.packId)));
   assert.deepEqual(restored.looks[0].items.map(g=>g.artLink),snapshot.items.map(g=>g.artLink));
   console.log('PASS historical exact pack links survive backup/reopen; mixed or absent pack refuses, explicit old-cache removal preserves current and other scopes.');
  }
  console.log('PASS actual PNG QA package(s); no owner-approved package, Cache Storage/Web Locks/transport simulated.');
 }

})().catch(e=>{console.error(e);process.exitCode=1;});
