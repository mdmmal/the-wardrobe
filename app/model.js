// Session-only example fixtures and presentation state. Canonical owned records live in domain.js.
const roles=['top','bottom','shoes','layer','accessory'];
const roleName={top:'Top',bottom:'Bottom',shoes:'Shoes',layer:'Layer',accessory:'Accessory'};
const colors=Object.fromEntries(Object.entries(Wardrobe.palette).map(([key,value])=>[key[0].toUpperCase()+key.slice(1),value])); colors.Ivory=colors.Cream;
const sample=[
 {id:'tee',role:'top',name:'Ivory boxy tee',color:'Ivory',fit:'Boxy',art:'tee',source:'sample'},
 {id:'denim',role:'bottom',name:'Charcoal jeans',color:'Charcoal',fit:'Relaxed',art:'denim',source:'sample'},
 {id:'runner',role:'shoes',name:'Cream retro runners',color:'Cream',fit:'Regular',art:'runner',source:'sample'},
 {id:'loafer',role:'shoes',name:'Espresso loafers',color:'Brown',fit:'Regular',art:'loafer',source:'sample'},
 {id:'jacket',role:'layer',name:'Olive overshirt',color:'Olive',fit:'Relaxed',art:'jacket',source:'sample'},
 {id:'cap',role:'accessory',name:'Washed black cap',color:'Black',fit:'Regular',art:'cap',source:'sample'}
];
const blank=()=>Object.fromEntries(roles.map(r=>[r,null]));
const initialSample={top:'tee',bottom:'denim',shoes:'runner',layer:'jacket',accessory:null};
const createWork=(demo=false)=>({items:demo?sample.map(x=>({...x})):[],outfit:demo?{...initialSample}:blank(),locked:[],intent:'Everyday',view:demo?'Mannequin':'Layout',saved:[],worn:[],archived:[],manual:false,match:null,requestMissing:false});
const state={mode:'own',spaces:{sample:createWork(true),own:createWork()},tab:'Style',looks:'Saved',search:'',filter:'All',closetView:'Active',shopCat:'Footwear',shopIntent:'Everyday',shopExample:false,form:null,editId:null,viewLook:null,notice:null,modal:null};
const work=()=>state.spaces[state.mode];
const getItem=(id,w=work())=>w.items.find(x=>x.id===id)||null;
const complete=(o)=>!!(o.top&&o.bottom&&o.shoes);
const keyOf=(o)=>roles.map(r=>o[r]||'-').join('|');
function imageKey(o,mode,w){if(mode==='own')return ownedArt(roles.map(r=>getItem(o[r],w)).filter(Boolean));if(o.top!=='tee'||o.bottom!=='denim'||!['runner','loafer'].includes(o.shoes)||![null,'jacket'].includes(o.layer)||![null,'cap'].includes(o.accessory))return null;return o.shoes+'-'+(o.layer?1:0)+'-'+(o.accessory?1:0)}
function changePiece(w,r,id,{anchor=false}={}){if(!roles.includes(r)||id!==null&&!w.items.some(x=>x.id===id&&x.role===r&&x.available!==false))return false;if(w.locked.includes(r)&&w.outfit[r]!==id)return false;w.outfit={...w.outfit,[r]:id};if(anchor&&id&&!w.locked.includes(r))w.locked.push(r);if(id===null)w.locked=w.locked.filter(x=>x!==r);w.requestMissing=false;if(w.items.some(x=>x.source==='own')){w.manual=true;w.match=null;}return true}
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
function formName(f){return (f.name||'').trim()||[f.color,f.fit,roleName[f.role]].filter(Boolean).join(' ')}

// Form metadata is user-entered; absence is not inferred from a photograph.
function blankForm(){return {photo:null,role:'',color:'',fit:'',tags:[],name:'',asset:null,assetPhoto:null,original:null,error:'',pending:'',optionalOpen:false}}
function formFromItem(g){const f=blankForm();Object.assign(f,{photo:g.photo,role:uiRole(g.role),color:titleCase(g.color),fit:g.cut==='unknown'?'':titleCase(g.cut),tags:g.lanes.map(l=>intentByLane[l]),name:g.name,optionalOpen:g.cut!=='unknown'||g.lanes.length>0});f.original=g;f.asset=g.asset;f.assetPhoto=g.photo;return f;}
function formDirty(f){
 if(!f)return false;
 const old=f.original;
 if(!old)return !!(f.photo||f.role||f.color||f.name||f.fit||f.tags.length||f.asset);
 const initial=formFromItem(old);
 return ['photo','role','color','fit','name'].some(k=>f[k]!==initial[k])||formAsset(f)!==old.asset||JSON.stringify([...f.tags].sort())!==JSON.stringify([...initial.tags].sort());
}
function closetItems(w,view,category,search){const q=search.trim().toLowerCase();return (view==='Archived'?w.archived:w.items).filter(g=>(category==='All'||g.role===category)&&[g.name,g.color,g.fit,roleName[g.role],...g.tags||[]].join(' ').toLowerCase().includes(q));}

function formSpecs(f){
 if(!f)return [];
 const metadata={role:dataRole(f.role),color:f.color==='Ivory'?'cream':f.color.toLowerCase(),cut:!f.fit||f.fit==='Other'?'unknown':f.fit.toLowerCase()};
 return Wardrobe.specs.filter(s=>Wardrobe.matchesSpec(metadata,s));
}
function formAsset(f){return f&&f.assetPhoto===f.photo&&formSpecs(f).some(s=>s.id===f.asset)?f.asset:null;}
function clearFormAsset(f){f.asset=null;f.assetPhoto=null;}
function chooseFormAsset(f,id){if(!id){clearFormAsset(f);return true;}if(!formSpecs(f).some(s=>s.id===id))return false;f.asset=id;f.assetPhoto=f.photo;return true;}
