/* QA page only. The release never includes this code or its disposable DB. */
(()=>{
const name='wardrobe-v1-pwa-qa',scope=new URL('pwa-qa/',location.href).href,prefix='wardrobe-shell:'+scope+':';
const log=s=>document.querySelector('pre').textContent+=s+'\n';
document.getElementById('seed').onclick=async()=>{
 let s;
 try{
  s=await LocalStore.open({name});const r=await s.load();
  if(r.data.items.length){log('QA closet already seeded.');return;}
  const c=document.createElement('canvas');c.width=64;c.height=96;
  const ctx=c.getContext('2d');ctx.fillStyle='#e9e2d5';ctx.fillRect(0,0,64,96);ctx.fillStyle='#545f49';ctx.fillRect(10,10,44,76);
  const photo=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
  const d=Wardrobe.empty();d.items=Wardrobe.demo().filter(g=>['tee','denim','runner'].includes(g.asset)).map(g=>({...g,id:'offline-qa-'+g.asset,name:'Offline QA '+g.name,asset:null,provenance:'owned',photo,contentVersion:'offline-qa-'+g.asset}));
  await s.save(r.revision,d);log('Seeded 3 synthetic owned garments. Open QA app and verify offline readiness.');
 }catch(e){log('FAIL '+e.message);}finally{s?.close();}
};
document.getElementById('diagnose').onclick=async()=>{
 try{
  const r=await navigator.serviceWorker.getRegistration(scope);
  log('QA worker: '+(r?['installing','waiting','active'].map(k=>k+'='+String(r[k]?.state||'none')).join(', '):'no registration'));
  log('QA caches: '+(await caches.keys()).filter(k=>k.startsWith(prefix)).join(', '));
  const worker=await fetch(new URL('sw.js',scope),{cache:'no-store',redirect:'error'});
  const body=await worker.text(),match=body.match(/^const DIGESTS=(.*);$/m);
  log('Worker HTTP '+worker.status+' · '+worker.headers.get('Content-Type'));
  if(!match)throw Error('No digest map in worker response');
  for(const [p,expected] of Object.entries(JSON.parse(match[1]))){
   const f=await fetch(new URL(p,scope),{cache:'no-store',redirect:'error'});
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
   log(p+' HTTP '+f.status+' · '+(digest===expected?'digest matches':'DIGEST MISMATCH'));
  }
 }catch(e){log('Transport check: '+e.message);}
};
document.getElementById('cleanup').onclick=async()=>{
 try{
  for(const r of await navigator.serviceWorker.getRegistrations())if(r.scope===scope)await r.unregister();
  for(const key of await caches.keys())if(key.startsWith(prefix))await caches.delete(key);
  const req=indexedDB.deleteDatabase(name);
  req.onsuccess=()=>log('Disposed synthetic QA database and scoped cache.');
  req.onblocked=()=>log('Close the QA app tab to complete cleanup.');
  req.onerror=()=>log('Cleanup error: '+req.error?.message);
 }catch(e){log('Cleanup error: '+e.message);}
};
})();
