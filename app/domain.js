/* App schema-2 canonical data. UI projections are not persisted. */
const W=Wardrobe;
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
const uiRole=r=>r==='shoe'?'shoes':r;
const dataRole=r=>r==='shoes'?'shoe':r;
const lanesByIntent={'Everyday':'everyday','Streetwear':'street','Elevated casual':'refined'};
const intentByLane=Object.fromEntries(Object.entries(lanesByIntent).map(([k,v])=>[v,k]));
const photoURLs=new Map();
function photoUrl(blob){
 if(!blob)return '';
 if(!photoURLs.has(blob))photoURLs.set(blob,URL.createObjectURL(blob));
 return photoURLs.get(blob);
}
function releaseUnusedPhotos(){
 const live=new Set();
 const add=g=>{if(g?.photo)live.add(g.photo);};
 for(const workspace of Object.values(state.spaces)){
  workspace.items.forEach(add);workspace.archived.forEach(add);
  for(const s of [...workspace.saved,...workspace.worn]){add(s);s.pieces.forEach(add);}
 }
 add(state.form);
 for(const [blob,url] of photoURLs){if(!live.has(blob)){URL.revokeObjectURL(url);photoURLs.delete(blob);}}
}
function projectItem(g){
 return {id:g.id,role:uiRole(g.role),name:g.name,color:titleCase(g.color),fit:g.cut==='unknown'?'':titleCase(g.cut),tags:g.lanes.map(l=>intentByLane[l]),art:g.asset,source:'own',photo:g.photo,available:W.usable(g),archived:g.archived,canonical:g};
}
function ownedArt(pieces){
 const mapped=W.assetState(pieces.map(g=>g.canonical));
 return mapped?mapped.shoe+'-'+Number(mapped.jacket)+'-'+Number(mapped.cap):null;
}
function projectSnapshot(s){
 const pieces=s.items.map(projectItem),outfit=blank();
 for(const g of pieces)outfit[g.role]=g.id;
 return {id:s.id,key:ownedLookKey(pieces),pieces,outfit,intent:intentByLane[s.lane],art:ownedArt(pieces),source:'own',manual:s.method!=='rules'||!W.evaluate(s.items,s.lane).ok,date:s.created,photo:s.photo};
}
// Version is an optional backward-compatible content stamp, not a measurement.
// Availability/archive do not change garment content or historic representations.
function ownedLookKey(pieces){
 return JSON.stringify(roles.map(r=>{
  const g=pieces.find(p=>p.role===r)?.canonical;
  return g?[g.id,typeof g.contentVersion==='string'?g.contentVersion:null,g.role,g.name,g.color,g.cut,g.asset,[...g.lanes].sort(),g.photo?.type||null,g.photo?.size||0,C.detailKey(g.details),C.referenceKey(g.reference)]:null;
 }));
}
function currentLookKey(w){return state.mode==='own'?ownedLookKey(roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean)):keyOf(w.outfit);}
function formRecord(f,existing=null){
 if(!canSaveForm(f))throw Error('Photo, category and color required.');
 const g={id:existing?.id||W.uid(),role:dataRole(f.role),name:formName(f),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase(),lanes:f.tags.map(v=>lanesByIntent[v]),asset:formAsset(f),provenance:'owned',available:existing?.available??true,archived:existing?.archived??false,photo:f.photo};
 const details=C.normalizeDetails(f.details);if(Object.keys(details).length)g.details=details;
 const reference=formReference(f);if(reference)g.reference=reference;
 // Only an explicit still-valid visual declaration survives the form.
 // Original photos and source provenance remain independent.
 const changed=!existing||['role','name','color','cut','asset','photo'].some(k=>g[k]!==existing[k])||C.detailKey(g.details)!==C.detailKey(existing.details)||C.referenceKey(g.reference)!==C.referenceKey(existing.reference)||JSON.stringify([...g.lanes].sort())!==JSON.stringify([...existing.lanes].sort());
 if(changed)g.contentVersion=W.uid();
 else if(existing.contentVersion)g.contentVersion=existing.contentVersion;
 W.validate({...W.empty(),items:[g]});return g;
}
function updateGarment(d,id,change){
 const i=d.items.findIndex(g=>g.id===id);
 if(i<0)throw Error('Garment not found. No changes saved.');
 d.items[i]=change(d.items[i]);
 return d.items[i];
}
function setGarmentStatus(d,id,action){
 return updateGarment(d,id,g=>{
  if(action==='archive')return {...g,archived:true};
  if(action==='restore')return {...g,archived:false};
  if(action==='toggleAvailability'&&!g.archived)return {...g,available:!g.available};
  throw Error('Garment action unavailable.');
 });
}
let store=null,record=null,storageStatus='loading',storageError='',busy=false;
function syncOwned(data,{reset=false}={}){
 W.validate(data);
 const w=state.spaces.own;
 w.items=data.items.filter(g=>!g.archived).map(projectItem);
 w.archived=data.items.filter(g=>g.archived).map(projectItem);
 w.saved=data.looks.map(projectSnapshot);w.worn=data.worn.map(projectSnapshot);
 for(const r of roles){if(reset||!w.items.some(g=>g.id===w.outfit[r]&&g.role===r&&g.available))w.outfit[r]=null;}
 w.locked=w.locked.filter(r=>w.outfit[r]);
 if(w.view==='Mannequin'&&!imageKey(w.outfit,'own',w))w.view='Layout';
 if(w.match?.status==='suggested'&&(w.match.lookKey!==ownedLookKey(roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean))||w.match.lane!==lanesByIntent[w.intent])){w.match=null;w.manual=true;w.requestMissing=false;}
 if(w.requestMissing){w.match=null;w.requestMissing=false;w.manual=true;}
 if(reset){w.view='Layout';w.manual=false;w.match=null;w.requestMissing=false;}
}
function selectedOwned(w,data){
 const list=roles.filter(r=>w.outfit[r]).map(r=>data.items.find(i=>i.id===w.outfit[r]&&i.role===dataRole(r)));
 if(list.some(i=>!i||!W.usable(i)))throw Error('A selected piece is no longer available.');
 if(!['top','bottom','shoe'].every(r=>list.some(i=>i.role===r)))throw Error('Choose a top, bottom and shoes first.');
 return list;
}
async function boot(){
 try{
  store=await LocalStore.open({onVersionChange:()=>{storageStatus='error';storageError='Storage version changed. Reload this page.';render();}});
  record=await store.load();syncOwned(record.data);storageStatus='ready';
 }catch(e){storageStatus='error';storageError=e.message;store?.close();}
 if(storageStatus==='ready'&&state.mode==='own'){try{suggestOwned(state.spaces.own,{quiet:true});}catch{state.spaces.own.match=null;}}
 render();
}
async function persist(change,{reset=false}={}){
 if(busy||storageStatus!=='ready')throw Error('Storage is not ready. No changes saved.');
 busy=true;document.body.setAttribute('aria-busy','true');
 try{
  const data=W.clone(record.data);
  change(data);W.validate(data);WardrobeBackup.checkWrite(record.data,data);
  const committed=await store.save(record.revision,data);
  record=committed;syncOwned(record.data,{reset});
  return true;
 }finally{busy=false;document.body.removeAttribute('aria-busy');}
}
function saveFailure(e){
 const message='Not saved: '+(e?.message||'Local storage error.');
 if(!el('overlay').hidden){
  let note=el('sheet-error');if(!note){note=document.createElement('p');note.id='sheet-error';note.className='error';note.setAttribute('role','alert');el('sheet').append(note);}note.textContent=message;note.scrollIntoView({block:'nearest'});
 }else toast(message);
}
// Suggestions use canonical owned records and the existing evaluation rules.
function draftCanonical(w){return roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean).map(g=>g.canonical);}
function canonicalIds(o){return Object.fromEntries(roles.map(r=>[dataRole(r),o[r]||null]));}
function suggestOwned(w,{another=false,quiet=false}={}){
 const lane=lanesByIntent[w.intent],current=canonicalIds(w.outfit);
 const locks=Object.fromEntries(w.locked.map(r=>[dataRole(r),w.outfit[r]]));
 const outcome=WardrobeMatcher.find(w.items.map(g=>g.canonical),lane,{locks,current});
 if(!outcome.results.length){
  if(!quiet){w.match={status:'none',reason:outcome.reason};w.requestMissing=true;}
  return 'none';
 }
 const i=outcome.results.findIndex(x=>WardrobeMatcher.key(x.ids)===WardrobeMatcher.key(current));
 const result=outcome.results[another&&i>=0?(i+1)%outcome.results.length:0];
 const same=WardrobeMatcher.key(result.ids)===WardrobeMatcher.key(current);
 w.outfit=Object.fromEntries(roles.map(r=>[r,result.ids[dataRole(r)]]));
 w.manual=false;w.requestMissing=false;
 w.match={status:'suggested',lane,lookKey:ownedLookKey(roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean)),reasons:result.reasons,notes:result.notes,bounded:outcome.bounded};
 // New outfits use original-photo Layout unless a supported mannequin
 // was already selected; actual worn photos belong to matching snapshots.
 if(w.view==='Worn'||w.view==='Mannequin'&&!imageKey(w.outfit,'own',w))w.view='Layout';
 return same?'same':'changed';
}
function assessSwap(w,r,g){
 const selected=roles.filter(x=>x!==r&&w.outfit[x]).map(x=>getItem(w.outfit[x],w)?.canonical).filter(Boolean);
 selected.push(g.canonical);
 if(!['top','bottom','shoe'].every(role=>selected.some(x=>x.role===role)))return 'Manual choice';
 return W.evaluate(selected,lanesByIntent[w.intent]).ok?'Rule-compatible with current pieces':'Manual choice · not supported by current rules';
}
function captureOwned(w,data,name){
 const s=W.snapshot(selectedOwned(w,data),lanesByIntent[w.intent],name);
 s.method=w.match?.status==='suggested'&&w.match.lookKey===ownedLookKey(roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean))&&w.match.lane===lanesByIntent[w.intent]?'rules':'manual';
 return s;
}

function resolveSavedLook(w,s){
 const missing=[],changed=[],outfit=blank();
 for(const p of s.pieces){
  const g=getItem(p.id,w);
  if(!g||!g.available||g.role!==p.role){missing.push(p.name);continue;}
  outfit[p.role]=g.id;
  if(ownedLookKey([g])!==ownedLookKey([p])||g.photo&&!g.canonical.contentVersion)changed.push(g.name);
 }
 return {outfit,missing,changed};
}
