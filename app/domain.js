/* App schema-3 canonical data. UI projections are not persisted. */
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
 const add=g=>{if(g?.photo)live.add(g.photo);if(g?.photoView?.image)live.add(g.photoView.image);};
 for(const workspace of Object.values(state.spaces)){
  workspace.items.forEach(add);workspace.archived.forEach(add);
  for(const s of [...workspace.saved,...workspace.worn]){add(s);s.pieces.forEach(add);}
 }
 add(state.form);
 for(const [blob,url] of photoURLs){if(!live.has(blob)){URL.revokeObjectURL(url);photoURLs.delete(blob);}}
}
function projectItem(g){
 return {id:g.id,role:uiRole(g.role),name:g.name,color:titleCase(g.color),fit:g.cut==='unknown'?'':titleCase(g.cut),tags:g.lanes.map(l=>intentByLane[l]),art:g.asset,source:'own',photo:g.photo,photoView:g.photoView,available:W.usable(g),archived:g.archived,canonical:g};
}
function ownedArt(pieces,construction){
 const items=pieces.map(g=>g.canonical),mapped=W.assetState(items,construction);
 if(mapped)return mapped.shoe+'-'+Number(mapped.jacket)+'-'+Number(mapped.cap);
 if(items.some(i=>i.asset!==null&&!W.specs.some(s=>s.id===i.asset&&W.matchesSpec(i,s))))return null;
 return A.resolve(approvedArtRegistry,items,construction)?.key||null;
}
function projectSnapshot(s){
 const pieces=s.items.map(projectItem),c=s.construction||O.infer(s.items),outfit=Object.fromEntries(O.slots.map(r=>[uiRole(r),c.slots[r]]));
 return {id:s.id,key:ownedLookKey(pieces,c),pieces,outfit,tuck:c.tuck,intent:intentByLane[s.lane],art:ownedArt(pieces,c),source:'own',manual:s.method!=='rules',styleAssessment:s.styleAssessment?{...s.styleAssessment}:null,date:s.created,photo:s.photo};
}
// Historical identity includes slot and presentation, not availability/archive.
function ownedLookKey(pieces,construction=O.infer(pieces.map(p=>p.canonical))){
 return JSON.stringify([construction.tuck,...O.slots.map(r=>{
  const g=pieces.find(p=>p.id===construction.slots[r])?.canonical;
  return g?[g.id,typeof g.contentVersion==='string'?g.contentVersion:null,g.role,g.name,g.color,g.cut,g.asset,[...g.lanes].sort(),g.photo?.type||null,g.photo?.size||0,C.detailKey(g.details),C.referenceKey(g.reference),A.linkKey(g.artLink)]:null;
 })]);
}
function currentLookKey(w){return state.mode==='own'?ownedLookKey(selectedPieces(w),constructionOf(w)):keyOf(w.outfit);}
function matchingOwnedWornPhoto(w){
 // Legacy photo-bearing items without content stamps cannot establish exact
 // historical identity, even if the names and image byte lengths match.
 const exact=pieces=>pieces.every(g=>!g.photo||!!g.canonical?.contentVersion);
 if(!exact(selectedPieces(w)))return null;
 const key=ownedLookKey(selectedPieces(w),constructionOf(w));
 return w.worn.find(s=>s.key===key&&s.photo&&exact(s.pieces))?.photo||null;
}
function formRecord(f,existing=null){
 if(!canSaveForm(f))throw Error('Photo, category and color required.');
 const g={id:existing?.id||W.uid(),role:dataRole(f.role),name:formName(f),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase(),lanes:f.tags.map(v=>lanesByIntent[v]),asset:formAsset(f),provenance:'owned',available:existing?.available??true,archived:existing?.archived??false,photo:f.photo};
 if(f.photoView)g.photoView=f.photoView;
 const details=C.normalizeDetails(f.details);if(Object.keys(details).length)g.details=details;
 const reference=formReference(f);if(reference)g.reference=reference;
 const artLink=formArtLink(f);if(artLink)g.artLink=artLink;
 // Only an explicit still-valid visual declaration survives the form.
 // Original photos and source provenance remain independent.
 const changed=!existing||['role','name','color','cut','asset','photo','photoView'].some(k=>g[k]!==existing[k])||C.detailKey(g.details)!==C.detailKey(existing.details)||C.referenceKey(g.reference)!==C.referenceKey(existing.reference)||A.linkKey(g.artLink)!==A.linkKey(existing.artLink)||JSON.stringify([...g.lanes].sort())!==JSON.stringify([...existing.lanes].sort());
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
let store=null,record=null,storageStatus='loading',storageError='',storageWarning='',busy=false;
function syncOwned(data,{reset=false}={}){
 W.validate(data);
 const w=state.spaces.own;
 w.items=data.items.filter(g=>!g.archived).map(projectItem);
 w.archived=data.items.filter(g=>g.archived).map(projectItem);
 w.saved=data.looks.map(projectSnapshot);w.worn=data.worn.map(projectSnapshot);
 const removed=[];for(const r of slots){if(reset||!w.items.some(g=>g.id===w.outfit[r]&&itemSlot(g)===r&&g.available)){if(w.outfit[r]&&!reset)removed.push(slotName[r]);w.outfit[r]=null;}}
 if(removed.length)w.constructionNotice='Removed from draft because unavailable or changed type: '+removed.join(', ')+'.';
 if(!w.outfit.top&&w.tuck!=='unspecified'){w.tuck='unspecified';w.constructionNotice=(w.constructionNotice?w.constructionNotice+' ':'')+'Tuck reset because the top is no longer available.';}
 if(reset){w.tuck='unspecified';w.constructionNotice='';}
 w.locked=w.locked.filter(r=>w.outfit[r]);
 if(w.view==='Mannequin'&&!imageKey(w.outfit,'own',w)||w.view==='Worn'&&!matchingOwnedWornPhoto(w))w.view='Layout';
 if(w.match?.status==='suggested'&&(w.match.lookKey!==ownedLookKey(selectedPieces(w),constructionOf(w))||w.match.lane!==lanesByIntent[w.intent])){w.match=null;w.manual=true;w.requestMissing=false;}
 if(w.requestMissing){w.match=null;w.requestMissing=false;w.manual=true;}
 if(reset){w.view='Layout';w.manual=false;w.match=null;w.requestMissing=false;}
}
function selectedOwned(w,data){
 const list=slots.filter(r=>w.outfit[r]).map(r=>data.items.find(i=>i.id===w.outfit[r]&&O.slotFor(i)===dataRole(r)));
 if(list.some(i=>!i||!W.usable(i)))throw Error('A selected piece is no longer available.');
 if(!['top','bottom','shoe'].every(r=>list.some(i=>i.role===r)))throw Error('Choose a top, bottom and shoes first.');
 const c=constructionOf(w);O.validate(list,c);const {hard}=O.issues(list,c);if(hard.length)throw Error(hard[0]);
 return list;
}
async function boot(){
 try{
  store=await LocalStore.open({onVersionChange:()=>{storageStatus='error';storageError='Storage version changed. Reload this page.';render();}});
  record=await store.load();syncOwned(record.data);storageStatus='ready';
 }catch(e){storageStatus=e?.code==='photo-record-corrupt'?'recovery':'error';storageError=e.message;if(storageStatus!=='recovery')store?.close();}
 if(storageStatus==='ready'&&state.mode==='own'){try{suggestOwned(state.spaces.own,{quiet:true});}catch{state.spaces.own.match=null;}}
 render();
}
const unverifiedPhotoMessage='The last change reached storage, but saved photos could not be verified. Your current session copies are kept. Further writes are paused. Export a separate private backup from Settings before closing or reloading.';
function acceptCommit(committed,{reset=false}={}){
 record=committed;syncOwned(record.data,{reset});
 if(committed.photoVerificationFailed){storageWarning=unverifiedPhotoMessage;throw Object.assign(Error(storageWarning),{code:'photo-save-unverified'});}
}
async function persist(change,{reset=false}={}){
 if(storageWarning)throw Object.assign(Error(storageWarning),{code:'photo-save-unverified'});
 if(busy||storageStatus!=='ready')throw Error('Storage is not ready. No changes saved.');
 busy=true;document.body.setAttribute('aria-busy','true');
 try{
  const data=LocalStore.cloneDraft(record.data);
  change(data);W.validate(data);const capacity=await WardrobeCompactBackup.checkWrite(record.data,data);
  const committed=await store.save(record.revision,data,{requiresCompact:capacity.requiresCompact});
  acceptCommit(committed,{reset});
  return true;
 }finally{busy=false;document.body.removeAttribute('aria-busy');}
}
function saveFailure(e){
 const message=e?.code==='photo-save-unverified'?e.message:'Not saved: '+(e?.message||'Local storage error.');
 if(!el('overlay').hidden){
  let note=el('sheet-error');if(!note){note=document.createElement('p');note.id='sheet-error';note.className='error';note.setAttribute('role','alert');el('sheet').append(note);}note.textContent=message;note.scrollIntoView({block:'nearest'});
 }else toast(message);
}
// Suggestions use canonical owned records and versioned style recipes.
function draftCanonical(w){return selectedPieces(w).map(g=>g.canonical);}
function canonicalIds(o){return Object.fromEntries(slots.map(r=>[dataRole(r),o[r]||null]));}
function suggestOwned(w,{another=false,quiet=false}={}){
 const lane=lanesByIntent[w.intent],current=canonicalIds(w.outfit);
 const locks=Object.fromEntries(w.locked.map(r=>[dataRole(r),w.outfit[r]]));
 const outcome=WardrobeMatcher.find(w.items.map(g=>g.canonical),lane,{locks,current,tuck:w.tuck,feedback:record?.data?.feedback});
 if(!outcome.results.length){
  if(!quiet){w.match={status:'none',reason:outcome.reason};w.requestMissing=true;}
  return 'none';
 }
 const i=outcome.results.findIndex(x=>WardrobeMatcher.key(x.ids)===WardrobeMatcher.key(current));
 const result=outcome.results[another&&i>=0?(i+1)%outcome.results.length:0];
 const same=WardrobeMatcher.key(result.ids)===WardrobeMatcher.key(current);
 const removed=slots.filter(r=>current[dataRole(r)]&&!result.ids[dataRole(r)]).map(r=>getItem(w.outfit[r],w)?.name||slotName[r]);
 w.constructionNotice=removed.length?'Left out unlocked '+removed.join(', ')+' to find a supported option. Add back manually if desired.':'';
 w.outfit={...blank(),...Object.fromEntries(slots.map(r=>[r,result.ids[dataRole(r)]]))};
 w.manual=false;w.requestMissing=false;
 const lookKey=ownedLookKey(selectedPieces(w),constructionOf(w)),shownAt=w.match?.lookKey===lookKey&&w.match.lane===lane?w.match.shownAt:null;
 w.match={status:'suggested',lane,lookKey,shownAt,reasons:result.reasons,notes:result.notes,recipe:result.recipe,recipeName:result.recipeName,bounded:outcome.bounded};
 // New outfits use original-photo Layout unless a supported mannequin
 // was already selected; actual worn photos belong to matching snapshots.
 if(w.view==='Worn'||w.view==='Mannequin'&&!imageKey(w.outfit,'own',w))w.view='Layout';
 return same?'same':'changed';
}
function assessSwap(w,r,g){
 const proposed={...w.outfit,[r]:g.id},c=constructionOf(w,proposed);
 const problem=draftIssues(w,proposed).hard[0];if(problem)return problem;
 const selected=slots.filter(x=>x!==r&&w.outfit[x]).map(x=>getItem(w.outfit[x],w)?.canonical).filter(Boolean);
 selected.push(g.canonical);
 if(!['top','bottom','shoe'].every(role=>selected.some(x=>x.role===role)))return 'Manual choice';
 return WardrobeMatcher.evaluate(selected,lanesByIntent[w.intent],c).ok?'Rule-compatible with current pieces':'Manual choice · not supported by current rules';
}
function captureOwned(w,data,name){
 const s=W.snapshot(selectedOwned(w,data),lanesByIntent[w.intent],name);
 s.construction=constructionOf(w);
 s.method=w.match?.status==='suggested'&&w.match.lookKey===ownedLookKey(selectedPieces(w),constructionOf(w))&&w.match.lane===lanesByIntent[w.intent]?'rules':'manual';
 if(s.method==='rules')s.styleAssessment={engine:WardrobeMatcher.version,recipe:w.match.recipe};
 return s;
}

function resolveSavedLook(w,s){
 const missing=[],changed=[],outfit=blank();
 for(const r of slots){
  const id=s.outfit[r];if(!id)continue;
  const p=s.pieces.find(x=>x.id===id),g=getItem(id,w);
  if(!p||!g||!g.available||itemSlot(g)!==r){missing.push(p?.name||id);continue;}
  outfit[r]=g.id;
  if(ownedLookKey([g])!==ownedLookKey([p])||g.photo&&!g.canonical.contentVersion)changed.push(g.name);
 }
 const tuck=s.tuck||'unspecified',issues=draftIssues(w,outfit,tuck);
 return {outfit,missing,changed,tuck,issues};
}
