/* Deterministic owned-only search of explicitly supported style recipes.
 * All viable candidates inside the bounded search are ranked, not first hit.
 * No renderer dependency, no storage writes, no unrequested accessories. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const S=root.WardrobeStyleRules||(typeof require==='function'?require('./style-rules.js'):null);
const O=W.construction,required=O.core,optional=O.slots.filter(r=>!required.includes(r)),roles=O.slots;
const names={top:'top',bottom:'bottom',shoe:'footwear',layer:'outer layer',accessory:'accessory',midlayer:'mid-layer',belt:'belt',tie:'tie',socks:'socks',eyewear:'eyewear',watch:'watch',bag:'bag',headwear:'headwear'};
const key=ids=>JSON.stringify(roles.map(r=>ids[r]||null));
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const quality=g=>Number(g.cut!=='unknown'&&g.color!=='other')*2+Number(!!S.subtype(g));
const order=(a,b)=>quality(b)-quality(a)||cmp(a.id,b.id);
const compare=(a,b)=>{
 for(let i=0;i<a.rank.length;i++)if(a.rank[i]!==b.rank[i])return b.rank[i]-a.rank[i];
 return cmp(key(a.ids),key(b.ids));
};
function find(items,lane,{locks={},current={},tuck='unspecified',limit=3,feedback}={}){
 const results=[],rejected=new Map();let bounded=false,checked=0,avoided=0;const prefs=W.feedback.index(feedback);
 const fail=reason=>({results:[],reason,checked,bounded});
 if(!W.lanes.includes(lane)||!O.tuckValues.includes(tuck))return fail('Choose a supported occasion and tuck setting.');
 const pool=items.filter(W.usable),byId=new Map(pool.map(g=>[g.id,g]));
 const locked={};
 for(const [role,id] of Object.entries(locks)){
  if(!roles.includes(role)||!id)return fail('A locked slot needs a valid garment.');
  const g=byId.get(id);
  if(!g||O.slotFor(g)!==role)return fail('A locked piece is no longer available in your closet.');
  if(!g.lanes.includes(lane))return fail(g.name+' is not tagged for this occasion. Change the request, edit its tags or unlock it.');
  locked[role]=g;
 }
 // An intentionally constructed extra-slot/tucked look keeps every selected
 // optional piece. The ordinary five-slot flow may drop unlocked options,
 // but never silently adds something or changes a lock/presentation.
 const advanced=tuck!=='unspecified'||O.extras.some(r=>current[r]||locked[r]);
 const selected=[];
 for(const r of optional){
  if(locked[r]||!current[r])continue;
  const g=byId.get(current[r]);
  if(!g||O.slotFor(g)!==r||!g.lanes.includes(lane)){
   if(advanced)return fail((g?.name||names[r])+' is unavailable or not tagged for this occasion. Keep your draft and change that piece or the request.');
   continue;
  }
  selected.push(g);
 }
 const fixed=optional.map(r=>locked[r]).filter(Boolean);
 const variants=advanced?[selected]:selected.length===2?[selected,[selected[0]],[selected[1]],[]]:selected.length===1?[selected,[]]:[[]];
 const buckets=required.map(r=>{
  if(locked[r])return [locked[r]];
  const choices=pool.filter(g=>O.slotFor(g)===r&&g.lanes.includes(lane)).sort(order);
  if(choices.length>20)bounded=true;
  return choices.slice(0,20);
 });
 for(let i=0;i<required.length;i++){
  const r=required[i];
  if(!pool.some(g=>O.slotFor(g)===r))return fail('No available '+names[r]+' in your closet.');
  if(!buckets[i].length)return fail('No available '+names[r]+' tagged for this occasion. Add occasion tags or change request.');
 }
 const max=Math.min(6,Math.max(1,Number.isInteger(limit)?limit:3));
 for(const t of buckets[0])for(const b of buckets[1])for(const s of buckets[2]){
  let best=null;
  for(const extra of variants){
   const matched=[t,b,s,...fixed,...extra],ids=Object.fromEntries(roles.map(r=>[r,matched.find(g=>O.slotFor(g)===r)?.id||null]));
   const ev=S.evaluate(matched,lane,O.make(ids,tuck));checked++;
   if(!ev.ok){const reason=ev.reasons[0];rejected.set(reason,(rejected.get(reason)||0)+1);continue;}
   const pref=W.feedback.assess(prefs,matched,lane,tuck);if(pref?.avoid){avoided++;continue;}
   const dropped=optional.filter(r=>current[r]&&!ids[r]&&!locked[r]).map(r=>byId.get(current[r])?.name||names[r]);
   const notes=[...ev.notes,...(pref?.notes||[]),...(dropped.length?['Left out unlocked '+dropped.join(', ')+' to find a supported option. Add them back manually if desired.']:[])];
   const hit={ids,reasons:ev.reasons,notes,recipe:ev.recipe,recipeName:ev.recipeName,rank:[extra.length,...(pref?[Number(pref.liked),Number(pref.favorite)]:[]),...ev.rank]};
   if(!best||compare(hit,best)<0)best=hit;
   // Variants are sorted by number kept. Once a strictly smaller subset
   // begins it cannot outrank the current valid variant.
   if(best&&extra.length===selected.length)break;
  }
  if(best){results.push(best);results.sort(compare);if(results.length>max)results.pop();}
 }
 const reason=avoided?'Rule-compatible options were found, but all were marked Not for me for this occasion. Turn off feedback-based suggestions, change the request, or style manually.':[...rejected].sort((a,b)=>b[1]-a[1]||cmp(a[0],b[0]))[0]?.[0]||'No combination met the current rule checks.';
 // Rank is an internal ordinal, never a displayable score or confidence.
 return {results:results.map(({rank,...r})=>r),reason:results.length?null:reason+(bounded?' Search was limited to 20 candidates per unlocked core slot.':''),checked,bounded};
}
const api={find,key,evaluate:S.evaluate,version:S.version};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeMatcher=api;
})(globalThis);
