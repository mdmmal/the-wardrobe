// Design-only state; no network, local storage, recommendations or renderer changes.
const roles=['top','bottom','shoes','layer','accessory'];
const roleName={top:'Top',bottom:'Bottom',shoes:'Shoes',layer:'Layer',accessory:'Accessory'};
const colors={Ivory:'#e8dfcb',Black:'#262623',Charcoal:'#65676a',Navy:'#253958',Olive:'#767d5d',Brown:'#76513c',Cream:'#d8cabb',White:'#fff',Grey:'#a0a0a0',Blue:'#526fa7',Other:'#c8b6ba'};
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
const createWork=(demo=false)=>({items:demo?sample.map(x=>({...x})):[],outfit:demo?{...initialSample}:blank(),locked:[],intent:'Everyday',view:demo?'Mannequin':'Layout',saved:[],worn:[],manual:false,requestMissing:false});
const state={mode:'sample',spaces:{sample:createWork(true),own:createWork()},tab:'Style',looks:'Saved',search:'',filter:'All',shopCat:'Footwear',shopExample:false,form:null,editId:null,viewLook:null,notice:null,modal:null};
const work=()=>state.spaces[state.mode];
const getItem=(id,w=work())=>w.items.find(x=>x.id===id)||null;
const complete=(o)=>!!(o.top&&o.bottom&&o.shoes);
const keyOf=(o)=>roles.map(r=>o[r]||'-').join('|');
function imageKey(o,mode,w){if(mode!=='sample'||o.top!=='tee'||o.bottom!=='denim'||!['runner','loafer'].includes(o.shoes)||![null,'jacket'].includes(o.layer)||![null,'cap'].includes(o.accessory))return null;return o.shoes+'-'+(o.layer?1:0)+'-'+(o.accessory?1:0)}
function changePiece(w,r,id,{anchor=false}={}){if(!roles.includes(r)||id!==null&&!w.items.some(x=>x.id===id&&x.role===r))return false;if(w.locked.includes(r)&&w.outfit[r]!==id&&!anchor)return false;w.outfit={...w.outfit,[r]:id};if(anchor&&id&&!w.locked.includes(r))w.locked.push(r);if(id===null)w.locked=w.locked.filter(x=>x!==r);w.requestMissing=false;if(w.items.some(x=>x.source==='own'))w.manual=true;return true}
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
function canSaveForm(f){return !!(f&&f.photo&&f.role&&f.color)}
function formName(f){return (f.name||'').trim()||[f.color,f.fit,roleName[f.role]].filter(Boolean).join(' ')}
function addForm(w,f){if(!canSaveForm(f)||w.items===undefined)return null;let g={id:'g-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),role:f.role,name:formName(f),color:f.color,fit:f.fit||'',tags:[...f.tags],photo:f.photo,source:'own'};w.items.unshift(g);return g}
