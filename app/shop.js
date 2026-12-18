/* V1 shopping is a read-only projection of owned wardrobe evidence.
 * Nothing here creates, saves, or wears a garment. Pilot templates are
 * hypothetical examples only; no retailer data or inferred fit. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const M=root.WardrobeMatcher||(typeof require==='function'?require('./matcher.js'):null);
const R=root.WardrobeStyleRules||(typeof require==='function'?require('./style-rules.js'):null);
const required=['top','bottom','shoe'];
const roleNames={top:'tops',bottom:'bottoms',shoe:'footwear',layer:'layers',accessory:'accessories'};
const order=(a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
const cues={
 tee:'Heavyweight cotton · boxy shape · clean neckline',
 denim:'Relaxed straight leg · washed dark denim',
 runner:'Retro mesh and suede · light neutral upper',
 loafer:'Penny loafer · substantial sole · rounded toe',
 jacket:'Canvas overshirt · relaxed shape · open front',
 cap:'Unstructured cotton · washed finish · check crown fit'
};
const known=g=>W.assessable(g)&&g.lanes.length>0;
function find(items,lane,role){
 const fail=reason=>({targets:[],reason});
 if(!W.lanes.includes(lane)||!W.roles.includes(role))return fail('Choose a supported occasion and category.');
 const specs=W.specs.filter(s=>s.role===role&&s.lanes.includes(lane));
 if(!specs.length)return fail('The current template set does not cover this category for this occasion.');
 const active=items.filter(g=>g.provenance==='owned'&&!g.archived);
 const available=active.filter(W.usable);
 if(!available.length)return fail('Add your own clothes first. No wardrobe evidence is available yet.');
 const existing=M.find(available,lane,{limit:1});
 if(required.includes(role)&&existing.results.length)return fail('You already have a rule-compatible outfit for this occasion. No additional purchase is justified by these rules.');
 if(existing.bounded)return fail('The current search cannot check every candidate in your closet. Review your existing pieces before buying.');
 const complementRoles=required.filter(r=>r!==role);
 for(const r of complementRoles)if(!available.some(g=>g.role===r&&known(g)&&g.lanes.includes(lane)))return fail('Add or complete the occasion, color and cut details for available '+roleNames[r]+' first.');
 const category=active.filter(g=>g.role===role);
 // Missing metadata in the category can conceal an equivalent. Avoid
 // suggesting a purchase until that ambiguity is resolved.
 if(category.some(g=>!known(g)))return fail('Review the missing or currently unsupported color, cut or occasion details of your '+roleNames[role]+' before buying.');
 const pool=available.filter(known).sort(order);
 const bounded=required.some(r=>pool.filter(g=>g.role===r&&g.lanes.includes(lane)).length>20);
 const base=W.combinations(pool,lane,null,{limit:1});
 const optional=!required.includes(role);
 if(!optional&&base.length)return fail('The legacy shopping checks found a potential existing combination. Review the closet before buying.');
 if(bounded)return fail('The current search cannot check every candidate in your closet. Review your existing pieces before buying.');
 if(optional){
  if(!base.length||!existing.results.length)return fail('No supported complete base outfit found for this occasion. Resolve that first.');
  if(category.length)return fail('You already own pieces in this optional category. Compare them with your outfits before buying another.');
 }
 const targets=[];
 for(const spec of specs){
  // Treat same-category/color records as potentially redundant even with
  // different cuts or unavailable status. Archive is excluded from active
  // inventory; UI reminds the owner to review archived pieces.
  if(category.some(g=>g.color===spec.color))continue;
  let id='target-'+spec.id;
  while(items.some(g=>g.id===id))id+='-hyp';
  const hypothetical={...spec,id,asset:spec.id,provenance:'hypothetical',available:true,archived:false,photo:null};
  const matches=W.combinations([...pool,hypothetical],lane,id,{limit:20,targetId:id});
  const example=matches.find(x=>{
   const other=x.items.filter(g=>g!==hypothetical);
   return x.items.filter(g=>g===hypothetical).length===1&&other.length===complementRoles.length&&other.every(g=>W.usable(g)&&pool.includes(g))&&R.evaluatePreview(x.items,lane,id).ok;
  });
  if(!example)continue;
  const complements=example.items.filter(g=>g!==hypothetical);
  // A valid comparison keeps every complement fixed. For optional pieces,
  // compare with the existing core look; for core items try another lane
  // only if every piece was checked together for that lane.
  let comparison=null;
  if(optional&&R.evaluate(complements,lane).ok)comparison={items:complements,lane,without:true};
  if(!optional)for(const g of pool.filter(g=>g.role===role)){
   const same=[...complements,g];
   const compatible=W.lanes.find(l=>R.evaluate(same,l).ok);
   if(compatible){comparison={items:same,lane:compatible,without:false};break;}
  }
  targets.push({id:spec.id,target:hypothetical,kind:optional?'optional':'gap',complements,example:example.items,reasons:R.evaluatePreview(example.items,lane,id).reasons,comparison,cues:cues[spec.id],alternatives:spec.alt,phrase:spec.terms});
 }
 return {targets:targets.slice(0,3),reason:targets.length?null:'None of the available templates adds a checked option without a possible duplicate. Review your closet or search manually.'};
}
const api={find};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeShop=api;
})(globalThis);
