/* Browser-only synthetic storage regression. Uses a fresh disposable DB. */
(async()=>{
 const el=document.querySelector('pre'), log=s=>el.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n)};
 const rejects=async(fn,n)=>{try{await fn();}catch{log('PASS '+n);return;}throw Error(n)};
 const W=Wardrobe,S=LocalStore,name='wardrobe-v1-qa-'+W.uid();
 let a,b;
 try{
  a=await S.open({name});let base=await a.load();
  ok(base.revision===0&&base.data.items.length===0,'new database initializes exactly once');
  const photo=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=')).blob();
  await WardrobeStorage.verifyPhoto(photo);
  const d=W.empty();d.items=W.demo().slice(0,3).map(g=>({...g,id:'qa-'+g.id,asset:null,provenance:'owned',photo}));
  d.looks.push(W.snapshot(d.items,'everyday','Synthetic QA'));
  d.worn.push(W.snapshot(d.items,'everyday','Synthetic worn',photo));
  const committed=await a.save(0,d);ok(committed.revision===1,'atomic first save');
  a.close();a=await S.open({name});const loaded=await a.load();
  ok(loaded.revision===1&&loaded.data.items.length===3&&loaded.data.worn.length===1,'close/reopen retains records');
  ok(String(new Uint8Array(await loaded.data.items[0].photo.arrayBuffer()))===String(new Uint8Array(await photo.arrayBuffer())),'original photo bytes retained');
  b=await S.open({name});
  const newer=W.clone(loaded.data);newer.items[0].name='Revised';
  await b.save(1,newer);
  await rejects(()=>a.save(1,d),'stale revision cannot overwrite new data');
  await rejects(async()=>a.save(2,{...d,items:W.demo()}),'sample data rejected before write');
  const after=await a.load();
  ok(after.revision===2&&after.data.items[0].name==='Revised'&&after.data.looks[0].items[0].name!=='Revised','failed writes preserve state and history');
  const encoded=await WardrobeBackup.encode(after.data);
  const decoded=await WardrobeBackup.decode(encoded);
  ok(decoded.worn[0].photo instanceof Blob&&decoded.items.length===3,'backup decodes including actual blob records');
  const malformed=JSON.parse(await encoded.text());malformed.state.schema=999;
  await rejects(()=>WardrobeBackup.decode(new Blob([JSON.stringify(malformed)],{type:'application/json'})),'unknown backup schema rejected');
  await a.save(2,decoded);
  ok((await a.load()).revision===3,'validated restore commits');
  // Force an actual native transaction abort after a successful put request.
  // Only this disposable QA realm is patched, never the application database.
  const originalPut=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(...args){const tx=this.transaction,req=originalPut.apply(this,args);req.addEventListener('success',()=>tx.abort(),{once:true});return req;};
  const interrupted=W.clone(decoded);interrupted.items[0].name='Must not commit';
  try{await rejects(()=>a.save(3,interrupted),'native transaction abort after successful put rejects');}
  finally{IDBObjectStore.prototype.put=originalPut;}
  const afterAbort=await a.load();
  ok(afterAbort.revision===3&&afterAbort.data.items[0].name===decoded.items[0].name,'native aborted transaction retains prior revision and bytes');
  // Concurrent same-revision writes have exactly one winner.
  const left=W.clone(decoded),right=W.clone(decoded);left.items[0].name='Writer A';right.items[0].name='Writer B';
  const racing=await Promise.allSettled([a.save(3,left),b.save(3,right)]);
  ok(racing.filter(r=>r.status==='fulfilled').length===1&&racing.filter(r=>r.status==='rejected').length===1&&(await a.load()).revision===4,'native same-revision concurrent writers cannot both commit');
  // Simulate missing record in an established store, not a fresh database.
  a.close();b.close();a=b=null;
  const raw=await new Promise((resolve,reject)=>{let r=indexedDB.open(name,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  await new Promise((resolve,reject)=>{const t=raw.transaction('state','readwrite');t.objectStore('state').delete('wardrobe');t.oncomplete=resolve;t.onerror=()=>reject(t.error)});
  raw.close();a=await S.open({name});await rejects(()=>a.load(),'existing missing record cannot silently become empty');
  log('ALL BROWSER CHECKS PASSED');
 }catch(e){log('FAIL '+e.message);}
 finally{a?.close();b?.close();indexedDB.deleteDatabase(name);log(navigator.userAgent);}
})();
