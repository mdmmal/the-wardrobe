/* Offline, deterministic pilot. No inferred ownership, body measurements or fit scores. */
(function(root){
'use strict';
const roles=['top','bottom','shoe','layer','accessory'];
const palette={cream:'#e9dfcc',white:'#f8f8f5',black:'#272727',charcoal:'#55565b',navy:'#293a54',denim:'#7893af',olive:'#65694d',brown:'#684b38',stone:'#bcb29f',burgundy:'#813d48',forest:'#345851',cobalt:'#2355aa',orange:'#d77b43',other:'#bbb'};
const cuts=['regular','boxy','relaxed','wide','slim','unknown'];
const lanes=['everyday','street','refined'];
const categoryNames={top:'Top',bottom:'Bottom',shoe:'Footwear',layer:'Layer',accessory:'Accessory'};
const specs=[
 {id:'tee',name:'Ecru heavyweight tee',role:'top',color:'cream',cut:'boxy',lanes:['everyday','street','refined'],terms:'men ecru heavyweight boxy cotton tee',alt:'Cream or off-white; clean neckline'},
 {id:'denim',name:'Washed charcoal jeans',role:'bottom',color:'charcoal',cut:'relaxed',lanes:['everyday','street','refined'],terms:'men washed charcoal relaxed straight jeans',alt:'Washed black or dark neutral straight denim'},
 {id:'runner',name:'Cream retro runners',role:'shoe',color:'cream',cut:'regular',lanes:['everyday','street'],terms:'men cream beige retro mesh suede sneakers',alt:'Off-white or stone with dark details'},
 {id:'loafer',name:'Espresso penny loafers',role:'shoe',color:'brown',cut:'regular',lanes:['refined'],terms:'men dark brown chunky penny loafers',alt:'Espresso or black; substantial sole'},
 {id:'jacket',name:'Olive canvas overshirt',role:'layer',color:'olive',cut:'relaxed',lanes:['everyday','street','refined'],terms:'men olive canvas chore overshirt jacket',alt:'Muted olive or stone; open front'},
 {id:'cap',name:'Washed black cap',role:'accessory',color:'black',cut:'regular',lanes:['everyday','street'],terms:'washed black unstructured cotton baseball cap',alt:'Charcoal or dark olive; check crown fit'}
];
const clone=x=>structuredClone(x), uid=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const demo=()=>specs.map(s=>({...s,id:'demo-'+s.id,asset:s.id,provenance:'sample',available:true,archived:false,photo:null}));
const empty=()=>({schema:1,items:[],looks:[],worn:[]});
const usable=i=>i.provenance==='owned'&&i.available&&!i.archived;
const allowedColors=new Set(['cream','white','black','charcoal','navy','denim','olive','brown','stone','burgundy','forest']);
const neutral=new Set(['cream','white','black','charcoal','navy','denim','brown','stone']);
const isDark=c=>['black','charcoal','navy','brown','forest','burgundy'].includes(c);
const isLight=c=>['cream','white','stone','denim'].includes(c);
const matchesSpec=(item,s)=>item.role===s.role&&item.color===s.color&&item.cut===s.cut;
function evaluate(items,lane='everyday'){
 let reasons=[],notes=[];
 if(!lanes.includes(lane))return {ok:false,reasons:['Unknown style lane.']};
 if(items.some(i=>!roles.includes(i.role)))return {ok:false,reasons:['Unknown garment role.']};
 if(new Set(items.map(i=>i.role)).size!==items.length)return {ok:false,reasons:['Only one item per role in this pilot.']};
 if(['top','bottom','shoe'].some(r=>!items.some(i=>i.role===r)))return {ok:false,reasons:['A top, bottom and footwear are required.']};
 if(items.some(i=>!i.available||i.archived))return {ok:false,reasons:['A selected item is unavailable or archived.']};
 if(items.some(i=>!i.lanes.includes(lane)))return {ok:false,reasons:['A selected item is not tagged for this style lane.']};
 if(items.some(i=>!allowedColors.has(i.color)||i.cut==='unknown'))return {ok:false,reasons:['Color or cut needs more information; this pilot cannot assess it.']};
 const colors=[...new Set(items.map(i=>i.color))],accents=colors.filter(c=>!neutral.has(c));
 if(accents.length>1)return {ok:false,reasons:['Multiple accent colors are outside the conservative pilot palette.']};
 const top=items.find(i=>i.role==='top'),bottom=items.find(i=>i.role==='bottom');
 if(top.cut==='slim'&&bottom.cut==='wide')return {ok:false,reasons:['Slim-top / wide-bottom proportions need intentional styling review.']};
 if(top.cut==='wide'&&bottom.cut==='wide')return {ok:false,reasons:['Very broad volume on both halves needs manual proportion review.']};
 if(colors.some(isDark)&&colors.some(isLight))reasons.push('Light/dark contrast is clear.');
 else if(colors.length<=2)reasons.push('A restrained tonal palette keeps the combination cohesive.');
 else return {ok:false,reasons:['This color combination lacks a simple contrast or tonal basis in the pilot.']};
 if(accents.length)reasons.push('One muted accent sits against foundation colors.');
 if(['relaxed','wide'].includes(bottom.cut)&&['boxy','regular','relaxed'].includes(top.cut))reasons.push('The recorded cuts support relaxed proportions.');
 reasons.push(`All selected pieces are tagged for ${lane==='everyday'?'comfortable everyday':lane} styling.`);
 notes.push('Try it on: actual length, drape, pattern, texture and footwear bulk are not verified.');
 return {ok:true,reasons,notes};
}
function combinations(items,lane,anchorId=null,options={}){
 const {samples=false,limit=3,targetId=null}=options;
 const pool=items.filter(i=>i.available&&!i.archived&&(samples?i.provenance==='sample':(i.provenance==='owned'||i.provenance==='hypothetical'&&i.id===targetId))&&i.lanes.includes(lane));
 const anchor=anchorId?pool.find(i=>i.id===anchorId):null;
 if(anchorId&&!anchor)return [];
 const choices=r=>pool.filter(i=>i.role===r&&(!anchor||anchor.role!==r||i.id===anchor.id));
 const found=[];
 // Bounded subset: at most 20 per role, sorted by stable name/id; count is not exhaustive.
 const pick=r=>choices(r).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id)).slice(0,20);
 for(const t of pick('top'))for(const b of pick('bottom'))for(const s of pick('shoe')){
  let x=[t,b,s];if(anchor&&!x.some(i=>i.id===anchor.id))x.push(anchor);
  const ev=evaluate(x,lane);if(ev.ok)found.push({items:x,...ev});if(found.length>=limit)return found;
 }
 return found;
}
function targets(items,lane,role){
 const owned=items.filter(usable);if(!roles.includes(role))return [];
 const base=combinations(owned,lane,null,{limit:1});
 return specs.filter(s=>s.role===role&&s.lanes.includes(lane)&&!items.some(i=>i.provenance==='owned'&&!i.archived&&matchesSpec(i,s))).map(s=>{
  const hypothetical={...s,id:'target-'+s.id,asset:s.id,provenance:'hypothetical',available:true,archived:false};
  const found=combinations([...owned,hypothetical],lane,hypothetical.id,{limit:20,targetId:hypothetical.id});
  return {...s,baseExists:!!base.length,provenance:'hypothetical',examples:found.map(f=>({...f,items:f.items.map(i=>i.id===hypothetical.id?{...i,provenance:'hypothetical'}:i)})),count:found.length};
 }).filter(s=>s.count).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)).slice(0,3);
}
function assetState(items){
 const map={top:'tee',bottom:'denim',shoe:null,layer:'jacket',accessory:'cap'};
 if(items.length<3||!['top','bottom','shoe'].every(r=>items.some(i=>i.role===r)))return null;
 if(new Set(items.map(i=>i.role)).size!==items.length)return null;
 for(const i of items){const s=specs.find(s=>s.id===i.asset);if(!s||!matchesSpec(i,s)||s.role!==i.role||i.role!=='shoe'&&map[i.role]!==i.asset)return null;}
 return {tee:true,denim:true,shoe:items.find(i=>i.role==='shoe').asset,jacket:items.some(i=>i.role==='layer'),cap:items.some(i=>i.role==='accessory')};
}
function snapshot(items,lane,name,photo=null){return {id:uid(),name:String(name||'Untitled look').slice(0,100),lane,created:new Date().toISOString(),items:clone(items),photo};}
function safeName(s){return typeof s==='string'&&s.trim().length>0&&s.length<=120;}
function validPhoto(p){return p===null||p instanceof Blob&&['image/jpeg','image/png','image/webp'].includes(p.type)&&p.size<=8*1024*1024;}
function validate(d){
 const err=(m)=>{throw new Error(m)};
 if(!d||d.schema!==1||!Array.isArray(d.items)||!Array.isArray(d.looks)||!Array.isArray(d.worn))err('Unsupported backup schema.');
 if(d.items.length>150||d.looks.length>100||d.worn.length>100)err('Pilot record limit exceeded.');
 const checkItem=i=>{if(!i||!safeName(i.id)||!safeName(i.name)||i.provenance!=='owned'||!roles.includes(i.role)||!Object.hasOwn(palette,i.color)||!cuts.includes(i.cut)||!Array.isArray(i.lanes)||i.lanes.some(l=>!lanes.includes(l))||typeof i.available!=='boolean'||typeof i.archived!=='boolean'||!validPhoto(i.photo)||i.asset!==null&&!specs.some(s=>s.id===i.asset&&matchesSpec(i,s)))err('Invalid garment record.');};
 d.items.forEach(checkItem);
 const unique=arr=>{if(new Set(arr.map(i=>i.id)).size!==arr.length)err('Duplicate record ID.');};unique(d.items);
 for(const arr of [d.looks,d.worn]){unique(arr);for(const r of arr){if(!safeName(r.id)||!safeName(r.name)||!lanes.includes(r.lane)||!Number.isFinite(Date.parse(r.created))||!Array.isArray(r.items)||r.items.length<3||r.items.length>5||!validPhoto(r.photo)||new Set(r.items.map(i=>i.role)).size!==r.items.length||!['top','bottom','shoe'].every(role=>r.items.some(i=>i.role===role)))err('Invalid outfit record.');r.items.forEach(checkItem);}}
 return d;
}
const api={roles,categoryNames,palette,cuts,lanes,specs,demo,empty,uid,usable,clone,evaluate,combinations,targets,assetState,matchesSpec,snapshot,validate};
if(typeof module!=='undefined')module.exports=api;else root.Wardrobe=api;
})(globalThis);
