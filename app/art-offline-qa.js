/* Actual Cache Storage / Web Locks QA, synthetic PNGs only, isolated path.
 * Simulated connectivity refusal verifies the manager uses cache first; it
 * does not certify actual cold offline launch of an approved pack. */
(()=>{
 const logEl=document.querySelector('pre'),log=s=>logEl.textContent+=s+'\n';
 const scope=new URL('./',location.href).href,pack=globalThis.TEST_ART_PACK,index=new Map([[pack.packId,pack]]);
 let offline=false,requests=0,interruptURL='';
 const fetcher=(url,options)=>{
  requests++;if(offline)return Promise.reject(Error('QA connection disabled'));
  if(url===interruptURL)return Promise.resolve(new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array([137,80,78,71]));},pull(c){c.error(Error('QA stream interrupted'));}})));
  return fetch(url,options);
 };
 const manager=()=>WardrobeArtOffline.manager(index,{base:scope,fetcher});
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const cleanup=async()=>{const m=manager();if(!m.canWrite)throw Error('Secure Cache Storage and Web Locks required');await m.remove(pack.packId);};
 document.querySelector('#run').onclick=async()=>{
  const run=document.querySelector('#run');run.disabled=true;logEl.textContent='';
  try{
   offline=false;await cleanup();const m=manager();
   ok(!(await m.inspectPack(pack.packId)).retained,'no saved package initially');
   await m.read(pack.packId,'master.png');ok(!(await m.inspectPack(pack.packId)).retained,'online read does not save package');
   let cancelled=false,signal;
   const invalid=WardrobeArtOffline.manager(index,{base:scope,fetcher:async(_url,options)=>{signal=options.signal;return new Response(new ReadableStream({cancel(){cancelled=true;}}),{headers:{'Content-Length':String(WardrobeArtOffline.MAX_FILE+1)}});}});
   let rejected=false;try{await invalid.read(pack.packId,'master.png');}catch{rejected=true;}
   ok(rejected&&cancelled&&signal.aborted,'oversized response refused and unread stream cancelled');
   const parts=WardrobeArtOffline.files(pack);interruptURL=new URL('art-packs/'+pack.packId+'/'+parts[1].path,scope).href;
   rejected=false;try{await m.download(pack.packId);}catch{rejected=true;}
   const partial=await m.inspectPack(pack.packId);ok(rejected&&!partial.ready&&partial.count===1,'interrupted stream leaves only fully verified file in actual cache');
   interruptURL='';requests=0;
   await m.download(pack.packId,p=>log('Progress '+p.count+'/'+p.total));ok(requests===parts.length-1&&(await m.inspectPack(pack.packId)).ready,'resume downloads only missing files; all actual cache entries read and verified');
   offline=true;requests=0;const reopened=manager();for(const f of WardrobeArtOffline.files(pack))await reopened.read(pack.packId,f.path);
   ok(requests===0,'new manager uses verified cache without network');
   const cache=await caches.open('wardrobe-art:v1:'+scope+':'+pack.packId);
   const target=new URL('art-packs/'+pack.packId+'/'+Object.values(pack.parts)[0].path,scope).href;
   await cache.put(target,new Response(new Uint8Array([1,2,3])));
   ok(!(await reopened.inspectPack(pack.packId)).ready,'corruption invalidates readiness');
   offline=false;requests=0;await reopened.download(pack.packId);ok(requests===1&&(await reopened.inspectPack(pack.packId)).ready,'only corrupt entry fetched and repaired');
   await reopened.remove(pack.packId);ok(!(await reopened.inspectPack(pack.packId)).retained,'explicit removal deletes only test pack');
   log('ALL ART OFFLINE BROWSER CHECKS PASSED');
  }catch(e){log('FAIL '+e.message);}
  finally{offline=false;interruptURL='';run.disabled=false;log(navigator.userAgent);}
 };
 document.querySelector('#cleanup').onclick=()=>cleanup().then(()=>log('Disposed only synthetic artwork.')).catch(e=>log('FAIL '+e.message));
})();
