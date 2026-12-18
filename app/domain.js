/* Canonical data stays in the existing pilot schema. UI projections are not persisted. */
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
  workspace.items.forEach(add);
  for(const s of [...workspace.saved,...workspace.worn]){add(s);s.pieces.forEach(add);}
 }
 add(state.form);
 for(const [blob,url] of photoURLs){if(!live.has(blob)){URL.revokeObjectURL(url);photoURLs.delete(blob);}}
}
function projectItem(g){
 return {id:g.id,role:uiRole(g.role),name:g.name,color:titleCase(g.color),fit:g.cut==='unknown'?'':titleCase(g.cut),tags:g.lanes.map(l=>intentByLane[l]),art:g.asset,source:'own',photo:g.photo,available:W.usable(g),canonical:g};
}
function ownedArt(pieces){
 const mapped=W.assetState(pieces.map(g=>g.canonical));
 return mapped?mapped.shoe+'-'+Number(mapped.jacket)+'-'+Number(mapped.cap):null;
}
function projectSnapshot(s){
 const pieces=s.items.map(projectItem),outfit=blank();
 for(const g of pieces)outfit[g.role]=g.id;
 return {id:s.id,key:keyOf(outfit),pieces,outfit,intent:intentByLane[s.lane],art:ownedArt(pieces),source:'own',manual:true,date:s.created,photo:s.photo};
}
function formRecord(f){
 if(!canSaveForm(f))throw Error('Photo, category and color required.');
 const g={id:W.uid(),role:dataRole(f.role),name:formName(f),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase(),lanes:f.tags.map(v=>lanesByIntent[v]),asset:null,provenance:'owned',available:true,archived:false,photo:f.photo};
 W.validate({...W.empty(),items:[g]});return g;
}
let store=null,record=null,storageStatus='loading',storageError='',busy=false;
function syncOwned(data,{reset=false}={}){
 W.validate(data);
 const w=state.spaces.own;
 w.items=data.items.filter(g=>!g.archived).map(projectItem);
 w.saved=data.looks.map(projectSnapshot);w.worn=data.worn.map(projectSnapshot);
 for(const r of roles){if(reset||!w.items.some(g=>g.id===w.outfit[r]&&g.available))w.outfit[r]=null;}
 w.locked=w.locked.filter(r=>w.outfit[r]);
 if(reset){w.view='Layout';w.manual=false;w.requestMissing=false;}
}
function selectedOwned(w,data){
 const list=roles.map(r=>w.outfit[r]).filter(Boolean).map(id=>data.items.find(i=>i.id===id));
 if(list.some(i=>!i||!W.usable(i)))throw Error('A selected piece is no longer available.');
 if(!['top','bottom','shoe'].every(r=>list.some(i=>i.role===r)))throw Error('Choose a top, bottom and shoes first.');
 return list;
}
async function boot(){
 try{
  store=await LocalStore.open({onVersionChange:()=>{storageStatus='error';storageError='Storage version changed. Reload this page.';render();}});
  record=await store.load();syncOwned(record.data);storageStatus='ready';
 }catch(e){storageStatus='error';storageError=e.message;store?.close();}
 render();
}
async function persist(change,{reset=false}={}){
 if(busy||storageStatus!=='ready')throw Error('Storage is not ready. No changes saved.');
 busy=true;document.body.setAttribute('aria-busy','true');
 try{
  const data=W.clone(record.data);
  change(data);W.validate(data);
  const committed=await store.save(record.revision,data);
  record=committed;syncOwned(record.data,{reset});
  return true;
 }finally{busy=false;document.body.removeAttribute('aria-busy');}
}
function saveFailure(e){toast('Not saved: '+(e?.message||'Local storage error.'));}
// Owned matching and shop integration deliberately follow this foundation increment.
