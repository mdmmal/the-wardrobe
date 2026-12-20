// Session-only example fixtures and presentation state. Canonical owned records live in domain.js.
const C=WardrobeCatalog,O=Wardrobe.construction,A=Wardrobe.artPack;
const approvedArtRegistry=A.registry(globalThis.WardrobeApprovedArtPacks||[]);
const roles=['top','bottom','shoes','layer','accessory'];
const roleName={top:'Top',bottom:'Bottom',shoes:'Shoes',layer:'Layer',accessory:'Accessory'};
const slots=O.slots.map(r=>r==='shoe'?'shoes':r),extraSlots=slots.filter(r=>!roles.includes(r));
const slotName={...roleName,layer:'Outer layer',midlayer:'Mid-layer',belt:'Belt',tie:'Tie',socks:'Socks',eyewear:'Eyewear',watch:'Watch',bag:'Bag',headwear:'Headwear'};
const itemSlot=g=>g?.canonical?(O.slotFor(g.canonical)==='shoe'?'shoes':O.slotFor(g.canonical)):g?.role;
const tuckLabel={unspecified:'Not specified',untucked:'Untucked',full:'Fully tucked'};
const colors=Object.fromEntries(Object.entries(Wardrobe.palette).map(([key,value])=>[key[0].toUpperCase()+key.slice(1),value])); colors.Ivory=colors.Cream;
const sample=[
 {id:'tee',role:'top',name:'Ivory boxy tee',color:'Ivory',fit:'Boxy',art:'tee',source:'sample'},
 {id:'denim',role:'bottom',name:'Charcoal jeans',color:'Charcoal',fit:'Relaxed',art:'denim',source:'sample'},
 {id:'runner',role:'shoes',name:'Cream retro runners',color:'Cream',fit:'Regular',art:'runner',source:'sample'},
 {id:'loafer',role:'shoes',name:'Espresso loafers',color:'Brown',fit:'Regular',art:'loafer',source:'sample'},
 {id:'jacket',role:'layer',name:'Olive overshirt',color:'Olive',fit:'Relaxed',art:'jacket',source:'sample'},
 {id:'cap',role:'accessory',name:'Washed black cap',color:'Black',fit:'Regular',art:'cap',source:'sample'}
];
const blank=()=>Object.fromEntries(slots.map(r=>[r,null]));
const initialSample={top:'tee',bottom:'denim',shoes:'runner',layer:'jacket',accessory:null};
const createWork=(demo=false)=>({items:demo?sample.map(x=>({...x})):[],outfit:demo?{...initialSample}:blank(),locked:[],tuck:'unspecified',constructionNotice:'',intent:'Everyday',view:demo?'Mannequin':'Layout',saved:[],worn:[],archived:[],manual:false,match:null,requestMissing:false});
const state={mode:'own',spaces:{sample:createWork(true),own:createWork()},tab:'Style',looks:'Saved',search:'',filter:'All',closetFacets:{},closetView:'Active',shopCat:'Footwear',shopIntent:'Everyday',shopExample:false,form:null,editId:null,viewLook:null,notice:null,modal:null};
const work=()=>state.spaces[state.mode];
const getItem=(id,w=work())=>w.items.find(x=>x.id===id)||null;
const complete=(o)=>!!(o.top&&o.bottom&&o.shoes);
const keyOf=(o)=>roles.map(r=>o[r]||'-').join('|');
const selectedPieces=(w,o=w.outfit)=>slots.map(r=>getItem(o[r],w)).filter(Boolean);
const constructionOf=(w,o=w.outfit,tuck=w.tuck||'unspecified')=>O.make(Object.fromEntries(slots.map(r=>[r==='shoes'?'shoe':r,o[r]||null])),tuck);
const draftIssues=(w,o=w.outfit,tuck=w.tuck||'unspecified')=>O.issues(selectedPieces(w,o).map(g=>g.canonical).filter(Boolean),constructionOf(w,o,tuck));
function imageKey(o,mode,w){if(mode==='own')return ownedArt(selectedPieces(w,o),constructionOf(w,o));if(o.top!=='tee'||o.bottom!=='denim'||!['runner','loafer'].includes(o.shoes)||![null,'jacket'].includes(o.layer)||![null,'cap'].includes(o.accessory))return null;return o.shoes+'-'+(o.layer?1:0)+'-'+(o.accessory?1:0)}
function markManual(w){
 w.requestMissing=false;w.manual=true;w.match=null;
 if(w.view==='Worn'||w.view==='Mannequin'&&!imageKey(w.outfit,'own',w))w.view='Layout';
}
function changePiece(w,r,id,{anchor=false}={}){
 const own=w===state.spaces.own;
 if(!(own?slots:roles).includes(r)||id!==null&&!w.items.some(x=>x.id===id&&itemSlot(x)===r&&x.available!==false))return false;
 if(w.locked.includes(r)&&w.outfit[r]!==id)return false;
 const next={...w.outfit,[r]:id},tuck=r==='top'&&!id?'unspecified':w.tuck;
 if(own){
  const old=draftIssues(w).hard,problem=draftIssues(w,next,tuck).hard.find(x=>!old.includes(x));
  if(problem){w.constructionNotice=problem;return false;}
  w.constructionNotice=tuck!==w.tuck?'Tuck reset because the top was removed.':'';
 }
 w.outfit=next;w.tuck=tuck;
 if(anchor&&id&&!w.locked.includes(r))w.locked.push(r);
 if(id===null)w.locked=w.locked.filter(x=>x!==r);
 w.requestMissing=false;if(own)markManual(w);return true;
}
function setTuck(w,value){
 if(!O.tuckValues.includes(value)||w!==state.spaces.own)return false;
 const problem=draftIssues(w,w.outfit,value).hard.find(x=>!draftIssues(w).hard.includes(x));
 if(problem){w.constructionNotice=problem;return false;}
 w.tuck=value;w.constructionNotice='';markManual(w);return true;
}
function draftCheckpoint(w){return {intent:w.intent,outfit:{...w.outfit},locked:[...w.locked],tuck:w.tuck,view:w.view,manual:w.manual,match:w.match,requestMissing:w.requestMissing,constructionNotice:w.constructionNotice};}
function restoreDraft(w,previous){
 if(slots.some(r=>previous.outfit[r]&&!w.items.some(g=>g.id===previous.outfit[r]&&itemSlot(g)===r&&g.available!==false)))return false;
 const own=w===state.spaces.own;
 if(previous.intent!==undefined&&previous.intent!==w.intent)return false;
 if(own&&draftIssues(w,previous.outfit,previous.tuck).hard.length)return false;
 const {intent,...snapshot}=previous;
 Object.assign(w,snapshot,{outfit:{...previous.outfit},locked:[...previous.locked]});
 if(own){
  if(w.match?.status==='suggested'&&(w.match.lane!==lanesByIntent[w.intent]||w.match.lookKey!==ownedLookKey(selectedPieces(w),constructionOf(w))))markManual(w);
  if(w.view==='Mannequin'&&!imageKey(w.outfit,'own',w)||w.view==='Worn'&&!matchingOwnedWornPhoto(w))w.view='Layout';
 }
 return true;
}
function clearDraft(w){w.outfit=blank();w.locked=[];w.tuck='unspecified';w.constructionNotice='';w.view='Layout';w.manual=true;w.match=null;w.requestMissing=false;}
function toggleLock(w,r){if(!w.outfit[r])return false;w.locked=w.locked.includes(r)?w.locked.filter(x=>x!==r):[...w.locked,r];return true}
const fixtures=[
 {top:'tee',bottom:'denim',shoes:'runner',layer:'jacket',accessory:null},
 {top:'tee',bottom:'denim',shoes:'runner',layer:null,accessory:null},
 {top:'tee',bottom:'denim',shoes:'runner',layer:'jacket',accessory:'cap'},
 {top:'tee',bottom:'denim',shoes:'loafer',layer:null,accessory:null},
 {top:'tee',bottom:'denim',shoes:'loafer',layer:'jacket',accessory:null},
 {top:'tee',bottom:'denim',shoes:'loafer',layer:'jacket',accessory:'cap'}
];
function alternatives(w,mode){if(mode!=='sample')return [];return fixtures.filter(o=>w.locked.every(r=>o[r]===w.outfit[r])&& (w.intent==='Elevated casual'?o.shoes==='loafer'&&!o.accessory:w.intent==='Streetwear'?o.shoes==='runner':true))}
function tryAnother(w,mode){const a=alternatives(w,mode);if(!a.length)return 'none';const i=a.findIndex(o=>keyOf(o)===keyOf(w.outfit)),next=a[(i+1)%a.length];if(keyOf(next)===keyOf(w.outfit))return 'same';w.outfit={...next};w.manual=false;w.requestMissing=false;return 'changed'}
function snapshot(w,mode){return {id:'look-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),key:keyOf(w.outfit),pieces:roles.map(r=>getItem(w.outfit[r],w)).filter(Boolean).map(x=>({...x})),outfit:{...w.outfit},intent:w.intent,art:imageKey(w.outfit,mode,w),source:mode,manual:w.manual,date:new Date().toISOString(),photo:null}}
function saveLook(w,mode){if(!complete(w.outfit))return null;let existing=w.saved.find(x=>x.key===keyOf(w.outfit));if(existing){w.saved=w.saved.filter(x=>x.id!==existing.id);return {removed:existing}}let s=snapshot(w,mode);w.saved.unshift(s);return {added:s}}
function wearLook(w,mode){if(!complete(w.outfit))return null;let s=snapshot(w,mode);w.worn.unshift(s);return s}
function canSaveForm(f){return !!(f&&(f.photo||f.original?.photo===null)&&f.role&&f.color)}
function formName(f){return (f.name||'').trim()||[f.color,f.fit,f.details?.subtype?C.label(f.details.subtype):roleName[f.role]].filter(Boolean).join(' ')}

// Form metadata is user-entered; absence is not inferred from a photograph.
function blankForm(){return {photo:null,photoView:null,role:'',color:'',fit:'',tags:[],name:'',details:{},reference:null,referencePhoto:null,referenceBasis:null,artLink:null,asset:null,assetPhoto:null,original:null,error:'',pending:'',optionalOpen:false}}
function formFromItem(g){const f=blankForm();Object.assign(f,{photo:g.photo,photoView:g.photoView||null,role:uiRole(g.role),color:titleCase(g.color),fit:g.cut==='unknown'?'':titleCase(g.cut),tags:g.lanes.map(l=>intentByLane[l]),name:g.name,optionalOpen:g.cut!=='unknown'||g.lanes.length>0});f.original=g;f.asset=g.asset;f.assetPhoto=g.photo;f.details={...g.details};f.reference=g.reference?{...g.reference}:null;f.artLink=g.artLink?{...g.artLink}:null;f.referencePhoto=g.photo;f.referenceBasis=referenceBasis(f);f.optionalOpen=f.optionalOpen||Object.keys(f.details).length>0;return f;}
function formDirty(f){
 if(!f)return false;
 const old=f.original;
 if(!old)return !!(f.photo||f.role||f.color||f.name||f.fit||f.tags.length||f.asset||f.reference||Object.keys(f.details||{}).length);
 const initial=formFromItem(old);
 return ['photo','photoView','role','color','fit','name'].some(k=>f[k]!==initial[k])||formAsset(f)!==old.asset||C.detailKey(f.details)!==C.detailKey(old.details)||C.referenceKey(formReference(f))!==C.referenceKey(old.reference)||A.linkKey(formArtLink(f))!==A.linkKey(old.artLink)||JSON.stringify([...f.tags].sort())!==JSON.stringify([...initial.tags].sort());
}
// Facets are projections of actually recorded metadata, never guesses from a
// reference/model name or from the original photo. Session-only, no writes.
const closetFacetFields=['subtype','cut','material','color','availability','model','mapping'];
const missingFacet='not-recorded';
const normalizeClosetText=v=>String(v??'').trim().replace(/\s+/g,' ').toLowerCase();
const closetMappingLabels={mapped:'Any confirmed equivalent','not-mapped':'No confirmed equivalent',legacy:'Legacy equivalent',registered:'Registered equivalent',review:'Equivalent needs review',reference:'Reference only',unmapped:'No reference or equivalent'};
function closetMapping(g,index=approvedArtRegistry){
 const i=g.canonical;if(!i)return 'unmapped';
 if(i.asset!==null&&i.asset!==undefined)return Wardrobe.specs.some(s=>s.id===i.asset&&Wardrobe.matchesSpec(i,s))?'legacy':'review';
 if(i.artLink)return A.validLink(i)&&A.candidates(index,i).some(link=>A.linkKey(link)===A.linkKey(i.artLink))?'registered':'review';
 return i.reference?'reference':'unmapped';
}
function closetFacetValue(g,key){
 const i=g.canonical,d=i?.details||{};
 switch(key){
  case 'subtype':return d.subtype||missingFacet;
  case 'cut':return i?.cut&&i.cut!=='unknown'?i.cut:missingFacet;
  case 'material':return d.material||missingFacet;
  case 'color':return i?.color||missingFacet;
  case 'availability':return g.archived?'archived':g.available===false?'unavailable':'available';
  case 'model':return g.role!=='shoes'?null:d.model?'model:'+normalizeClosetText(d.model):missingFacet;
  case 'mapping':return closetMapping(g);
  default:return null;
 }
}
function closetFacetLabel(key,value,g){
 if(value===missingFacet)return 'Not recorded';
 if(key==='mapping')return closetMappingLabels[value]||'Needs review';
 if(key==='model')return g?.canonical?.details?.model||value.slice(6);
 if(key==='availability')return value==='available'?'Available':value==='unavailable'?'Unavailable':'Archived';
 return C.label(value);
}
function closetCollection(w,view,category){return (view==='Archived'?w.archived:w.items).filter(g=>category==='All'||g.role===category);}
function closetFacetOptions(w,view,category,facets={}){
 const list=closetCollection(w,view,category),out={};
 for(const key of closetFacetFields){
  if(key==='availability'&&view==='Archived'||key==='model'&&category!=='All'&&category!=='shoes')continue;
  const choices=new Map();
  for(const g of list){const v=closetFacetValue(g,key);if(v!==null&&!choices.has(v))choices.set(v,closetFacetLabel(key,v,g));}
  if(key==='mapping'){
   if(choices.has('legacy')||choices.has('registered')||facets[key]==='mapped')choices.set('mapped',closetMappingLabels.mapped);
   if(['reference','unmapped','review'].some(v=>choices.has(v))||facets[key]==='not-mapped')choices.set('not-mapped',closetMappingLabels['not-mapped']);
  }
  // Preserve an applied choice after edit/archive/category changes even if
  // its current matching set is now empty. The explicit reset stays available.
  if(facets[key]&&!choices.has(facets[key]))choices.set(facets[key],closetFacetLabel(key,facets[key]));
  if(key==='model'&&!choices.size)continue;
  out[key]=[...choices].sort((a,b)=>a[0]===missingFacet?1:b[0]===missingFacet?-1:a[1].localeCompare(b[1]));
 }
 return out;
}
function closetItems(w,view,category,search,facets={}){
 const q=normalizeClosetText(search);
 return closetCollection(w,view,category).filter(g=>{
  const d=g.canonical?.details||{},ref=C.find(g.canonical?.reference?.id),words=[g.name,g.color,g.fit,roleName[g.role],...g.tags||[],...Object.entries(d).flatMap(([k,v])=>[v,k==='model'||k==='colorway'?v:C.label(v)]),ref?.name,ref?.id];
  if(!normalizeClosetText(words.join(' ')).includes(q))return false;
  return closetFacetFields.every(key=>{
   const want=facets[key];if(!want)return true;
   if(key==='availability'&&view==='Archived'||key==='model'&&category!=='All'&&category!=='shoes')return true;
   const got=closetFacetValue(g,key);
   if(key==='mapping'&&want==='mapped')return ['legacy','registered'].includes(got);
   if(key==='mapping'&&want==='not-mapped')return ['reference','unmapped','review'].includes(got);
   return got===want;
  });
 });
}
function resetClosetFilters(){state.filter='All';state.search='';state.closetFacets={};}
function chooseClosetCategory(v){
 if(v!==state.filter){state.closetFacets={...state.closetFacets};delete state.closetFacets.subtype;delete state.closetFacets.model;}
 state.filter=v;
}

function formSpecs(f){
 if(!f)return [];
 const metadata={role:dataRole(f.role),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase(),details:f.details,reference:formReference(f)};
 return Wardrobe.specs.filter(s=>Wardrobe.matchesSpec(metadata,s));
}
function formAsset(f){return f&&f.assetPhoto===f.photo&&formSpecs(f).some(s=>s.id===f.asset)?f.asset:null;}
function clearFormAsset(f){f.asset=null;f.assetPhoto=null;}
function referenceBasis(f){return JSON.stringify([f.role,f.color,f.fit,C.detailKey(f.details)]);}
function clearFormReference(f){f.reference=null;f.referencePhoto=null;f.referenceBasis=null;f.artLink=null;}
function clearFormMapping(f){clearFormAsset(f);clearFormReference(f);}
function formReference(f){return f&&f.reference&&f.referencePhoto===f.photo&&f.referenceBasis===referenceBasis(f)&&C.validReference(dataRole(f.role),f.details,f.reference)?{...f.reference}:null;}
function chooseFormReference(f,id){
 if(!id){clearFormReference(f);return true;}
 const entry=C.find(id);
 if(!entry||entry.role!==dataRole(f.role)||f.details?.subtype&&f.details.subtype!==entry.subtype)return false;
 f.details={...f.details,subtype:entry.subtype};
 clearFormAsset(f);f.artLink=null;f.reference={id:entry.id,version:C.version};f.referencePhoto=f.photo;f.referenceBasis=referenceBasis(f);
 return true;
}
function setFormDetail(f,key,value){
 const details={...f.details};
 if(value)details[key]=value;else delete details[key];
 if(!C.validDetails(dataRole(f.role),details))return false;
 if(C.detailKey(details)!==C.detailKey(f.details))clearFormMapping(f);
 f.details=details;return true;
}
function chooseFormAsset(f,id){if(!id){clearFormAsset(f);return true;}if(!formSpecs(f).some(s=>s.id===id))return false;f.asset=id;f.assetPhoto=f.photo;return true;}

// An explicit, immutable equivalent is optional and independent of the photo.
const formArtMetadata=f=>({role:dataRole(f.role),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase(),details:f.details,reference:formReference(f),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),asset:null});
function formArtLink(f){return f?.artLink&&formReference(f)&&A.validLink(formArtMetadata(f),f.artLink)?{...f.artLink}:null;}
function formArtOptions(f){return f?.color&&f.role?A.candidates(approvedArtRegistry,formArtMetadata(f)):[];}
function chooseArtLink(f,key){if(!key){f.artLink=null;return true;}const link=formArtOptions(f).find(x=>A.linkKey(x)===key);if(!link)return false;clearFormAsset(f);f.artLink={...link};return true;}
