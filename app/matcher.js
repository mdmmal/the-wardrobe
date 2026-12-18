/* V1 adapter around the unchanged pilot's conservative rule evaluation.
 * Search owns no persistence, rendering, sample fixtures or retail data. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('../prototype/closet-v0101/core.js'):null);
const required=['top','bottom','shoe'],optional=['layer','accessory'],roles=[...required,...optional];
const names={top:'top',bottom:'bottom',shoe:'footwear',layer:'layer',accessory:'accessory'};
const key=ids=>JSON.stringify(roles.map(r=>ids[r]||null));
const order=(a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
function find(items,lane,{locks={},current={},limit=3}={}){
 const results=[],rejected=new Set();let bounded=false,checked=0;
 const fail=reason=>({results:[],reason,checked,bounded});
 if(!W.lanes.includes(lane))return fail('Choose a supported occasion.');
 // The pool is explicitly owned and available. No examples or hypothetical
 // records can become a real outfit, even when supplied as a locked ID.
 const pool=items.filter(W.usable);
 const locked={};
 for(const [role,id] of Object.entries(locks)){
  if(!roles.includes(role)||!id)return fail('A locked slot needs a valid garment.');
  const g=pool.find(x=>x.id===id&&x.role===role);
  if(!g)return fail('A locked piece is no longer available in your closet.');
  if(!g.lanes.includes(lane))return fail(g.name+' is not tagged for this occasion. Change the request, edit its tags or unlock it.');
  locked[role]=g;
 }
 const pick=r=>{
  if(locked[r])return [locked[r]];
  const choices=pool.filter(g=>g.role===r&&g.lanes.includes(lane)).sort(order);
  // Try known-cut records first, without inventing metadata or duplicating
  // color/proportion rules. The underlying evaluation still decides validity.
  choices.sort((a,b)=>Number(a.cut==='unknown')-Number(b.cut==='unknown'));
  if(choices.length>20)bounded=true;
  return choices.slice(0,20);
 };
 for(const r of required){
  if(!pool.some(g=>g.role===r))return fail('No available '+names[r]+' in your closet.');
  if(!locked[r]&&!pool.some(g=>g.role===r&&g.lanes.includes(lane)))return fail('No available '+names[r]+' tagged for this occasion. Add occasion tags or change request.');
 }
 const buckets=required.map(pick);
 const fixed=optional.map(r=>locked[r]).filter(Boolean);
 const selected=optional.filter(r=>!locked[r]).map(r=>pool.find(g=>g.id===current[r]&&g.role===r&&g.lanes.includes(lane))).filter(Boolean);
 // Prefer keeping unlocked, selected optional pieces when valid. Drop only
 // unlocked optional pieces if necessary; never auto-add an unrequested one.
 const variants=selected.length===2?[selected,[selected[0]],[selected[1]],[]]:selected.length===1?[selected,[]]:[[]];
 const max=Math.min(6,Math.max(1,Number.isInteger(limit)?limit:3));
 const seen=new Set();
 // Check each base combination once per preferred optional subset.
 for(const t of buckets[0])for(const b of buckets[1])for(const s of buckets[2]){
  for(const extra of variants){
   const matched=[t,b,s,...fixed,...extra],ev=W.evaluate(matched,lane);checked++;
   if(!ev.ok){ev.reasons.forEach(x=>rejected.add(x));continue;}
   const ids=Object.fromEntries(roles.map(r=>[r,matched.find(g=>g.role===r)?.id||null]));
   const k=key(ids);
   if(!seen.has(k)){seen.add(k);results.push({ids,reasons:ev.reasons,notes:ev.notes});}
   break; // one preferred optional arrangement per core combination
  }
  if(results.length>=max)return {results,reason:null,checked,bounded};
 }
 const reason=[...rejected][0]||'No combination met the current rule checks.';
 return {results,reason:results.length?null:reason+(bounded?' Search was limited to 20 candidates per unlocked core category.':''),checked,bounded};
}
const api={find,key};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeMatcher=api;
})(globalThis);
