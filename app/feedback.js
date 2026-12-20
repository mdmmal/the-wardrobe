/* Explicit, local outfit preference evidence. No photographs, inferred votes,
 * network calls or automatic learning. History and feedback are independent. */
(function(root){
'use strict';
const O=root.WardrobeConstruction||(typeof require==='function'?require('./construction'):null);
const CAP=100,REASON_CAP=180,lanes=['everyday','street','refined'],verdicts=['wearable','not-for-me'];
const empty=()=>({version:1,enabled:false,favorites:[],ratings:[]});
const keys=(v,s)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===s;
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const slug=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const iso=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const dayValid=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&iso(v+'T00:00:00.000Z');
const dayOf=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const pieces=items=>O.slots.map(slot=>{
 const g=items.find(i=>O.slotFor(i)===slot);return g?{slot,id:g.id,revision:g.contentVersion??null,name:g.name}:null;
}).filter(Boolean);
const lookKey=(lane,tuck,parts)=>JSON.stringify([lane,tuck,...O.slots.map(s=>{const p=parts.find(x=>x.slot===s);return p?[p.id,p.revision]:null;})]);
const ratingKey=r=>lookKey(r.lane,r.tuck,r.pieces);
const invalid=()=>{throw Error('Invalid outfit feedback. Existing data was not changed.');};
function validateRating(r){
 if(!keys(r,'created,day,engine,id,lane,pieces,reason,recipe,seconds,tuck,verdict')||!text(r.id,120)||!iso(r.created)||!dayValid(r.day)||Math.abs(Date.parse(r.day)-Date.parse(r.created))>2*86400000||!lanes.includes(r.lane)||!O.tuckValues.includes(r.tuck)||!slug(r.engine)||!slug(r.recipe)||!verdicts.includes(r.verdict)||typeof r.reason!=='string'||r.reason.length>REASON_CAP||!(r.seconds===null||Number.isInteger(r.seconds)&&r.seconds>=0&&r.seconds<=900)||!Array.isArray(r.pieces)||r.pieces.length<3||r.pieces.length>O.slots.length)invalid();
 const seenId=new Set(),seenSlot=new Set();
 for(const p of r.pieces){
  if(!keys(p,'id,name,revision,slot')||!text(p.id,120)||!text(p.name,120)||!(p.revision===null||typeof p.revision==='string'&&p.revision.length>0&&p.revision.length<=120)||!O.slots.includes(p.slot)||seenId.has(p.id)||seenSlot.has(p.slot))invalid();
  seenId.add(p.id);seenSlot.add(p.slot);
 }
 if(!O.core.every(s=>seenSlot.has(s)))invalid();
 return r;
}
function validate(f){
 if(!keys(f,'enabled,favorites,ratings,version')||f.version!==1||typeof f.enabled!=='boolean'||!Array.isArray(f.favorites)||f.favorites.length>150||[...f.favorites].some(id=>!text(id,120))||new Set(f.favorites).size!==f.favorites.length||!Array.isArray(f.ratings)||f.ratings.length>CAP)invalid();
 const ids=new Set(),days=new Set();
 for(const r of f.ratings){validateRating(r);const k=JSON.stringify([r.day,ratingKey(r)]);if(ids.has(r.id)||days.has(k))invalid();ids.add(r.id);days.add(k);}
 return f;
}
function makeRating({id,created,day,lane,items,tuck,engine,recipe,verdict,reason='',seconds=null}){
 const parts=pieces(items);if(parts.length!==items.length)invalid();
 const r={id,created,day,lane,pieces:parts,tuck,engine,recipe,verdict,reason,seconds};
 return validateRating(r);
}
function canonical(f){validate(f);return {version:1,enabled:f.enabled,favorites:[...f.favorites],ratings:f.ratings.map(r=>({...r,pieces:r.pieces.map(p=>({...p}))}))};}
function upsert(f,r){
 validate(f);validateRating(r);const k=ratingKey(r),i=f.ratings.findIndex(x=>x.day===r.day&&ratingKey(x)===k);
 if(i<0&&f.ratings.length>=CAP)throw Error('Feedback log is full. Export a private backup and remove an unneeded rating before adding another.');
 const next={...r,id:i<0?r.id:f.ratings[i].id};
 if(f.ratings.some((x,j)=>j!==i&&x.id===next.id))invalid();
 if(i>=0)f.ratings.splice(i,1);f.ratings.unshift(next);return next;
}
function favorite(f,id,on){
 validate(f);if(!text(id,120)||typeof on!=='boolean')invalid();
 if(on&&!f.favorites.includes(id)){if(f.favorites.length>=150)throw Error('Favorite list is full. Remove a favorite before adding another.');f.favorites.push(id);}
 else if(!on)f.favorites=f.favorites.filter(x=>x!==id);
}
function index(f){
 if(f===undefined)return null;
 validate(f);if(!f.enabled)return null;
 const latest=new Map();
 for(const r of f.ratings){const k=ratingKey(r),p=latest.get(k);if(!p||r.created>p.created||r.created===p.created&&r.id>p.id)latest.set(k,r);}
 return {favorites:new Set(f.favorites),latest};
}
function assess(prefs,items,lane,tuck){
 if(!prefs)return null;
 const r=prefs.latest.get(lookKey(lane,tuck,pieces(items)));
 const liked=r?.verdict==='wearable',avoid=r?.verdict==='not-for-me',favorite=items.some(g=>prefs.favorites.has(g.id));
 return {liked,avoid,favorite,notes:[...(liked?['You rated this exact outfit Wearable for this occasion.']:[]),...(favorite?['Includes a garment you marked as a favorite.']:[])]};
}
const api={CAP,REASON_CAP,empty,dayOf,pieces,lookKey,ratingKey,validate,canonical,makeRating,upsert,favorite,index,assess};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeFeedback=api;
})(globalThis);
