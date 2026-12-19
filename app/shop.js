/* Shop: counterfactual owned wardrobe evidence, not inventory or retailers.
 * An explicit hypothetical target is never injected into owned Style/storage.
 * Count distinct complement combinations, not hypothetical IDs or colorways. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const C=root.WardrobeCatalog||(typeof require==='function'?require('./catalog.js'):null);
const R=root.WardrobeStyleRules||(typeof require==='function'?require('./style-rules.js'):null);
const O=W.construction,core=O.core,cap=20,optionalBaseCap=100;
const names={top:'tops',bottom:'bottoms',shoe:'footwear',layer:'layers',accessory:'accessories'};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const legacyCues={tee:'Heavyweight cotton · boxy shape · clean neckline',denim:'Relaxed straight leg · washed dark denim',runner:'Retro mesh and suede · light neutral upper',loafer:'Penny loafer · substantial sole · rounded toe',jacket:'Canvas overshirt · relaxed shape · open front',cap:'Unstructured cotton · washed finish · check crown fit'};
const namedShoes={
 F01:['Black and white high-top sneaker','high'],F05:['White low-top sneaker','low'],F06:['Mustard low-top sneaker','low'],F07:['Cream chunky retro runner','low'],F08:['White slim retro sneaker','low']
};
// Search targets are intentional specifications, not observations about exact
// product measurements. Null reference cuts use an explicit search cut below;
// the reference image remains illustrative, not a fit or material guarantee.
const desiredCut={T04:'regular',T05:'regular',T06:'boxy',T07:'regular',T08:'regular',T09:'regular',T10:'regular',T11:'boxy',T12:'regular',T14:'relaxed',T15:'relaxed',T16:'relaxed',B06:'straight',B16:'regular',S01:'regular',S02:'regular',S03:'regular',S04:'regular',S09:'wide',L02:'relaxed',L04:'relaxed',L05:'relaxed',L06:'regular',L07:'relaxed',L08:'regular',L10:'relaxed',L11:'regular',L12:'regular',L13:'regular',L14:'relaxed',L15:'regular',L16:'relaxed',S05:'regular',S06:'regular'};
const targetsFromCatalog=C.refs.flatMap(r=>{
 if(r.role==='shoe'&&r.modelTarget&&!Object.hasOwn(namedShoes,r.id)&&r.id!=='F15')return [];
 if(r.role==='accessory'&&!['belt','tie'].includes(r.subtype))return [];
 const cut=r.cut||desiredCut[r.id]||(r.role==='shoe'?'regular':r.role==='accessory'?'unknown':null);
 if(!cut)return [];
 const details={subtype:r.subtype};
 if(C.values.material.includes(r.material))details.material=r.material;
 for(const [field,value] of Object.entries(r.construction||{})){
  const key=field==='rise'?'waist':field;
  if(C.fields[r.role].includes(key)&&C.values[key]?.includes(value))details[key]=value;
 }
 if(namedShoes[r.id])details.shoeHeight=namedShoes[r.id][1];
 if(['F14','F15'].includes(r.id))details.shoeHeight='boot';
 if(r.id==='F16')details.shoeHeight='open-heel';
 const name=namedShoes[r.id]?.[0]||(r.id==='F15'?'Wheat lace-up work boot':r.name);
 const color=r.basePalette[0];
 const phrase='men '+[name,!['shoe','accessory'].includes(r.role)&&!name.toLowerCase().includes(cut)?cut+' fit':null,details.material&&!name.toLowerCase().includes(details.material)?details.material:null].filter(Boolean).join(' ');
 const cues=[C.label(r.subtype),!['shoe','accessory'].includes(r.role)?C.label(cut)+' cut':null,details.material&&C.label(details.material),details.front&&C.label(details.front)+' front',details.waistband&&C.label(details.waistband),details.hem&&C.label(details.hem)+' hem',details.collar&&C.label(details.collar)+' collar',details.shoeHeight&&C.label(details.shoeHeight)].filter(Boolean).join(' · ');
 return [{id:r.id,name,role:r.role,cut,color,details,asset:null,previewArt:'reference-'+r.id,referenceName:r.name,phrase,cues,alternatives:'Compare a similar silhouette and material in person; different colors or details need a fresh check.'}];
});
const legacySpecs=W.specs.map(s=>({...s,asset:s.id,previewArt:s.id,phrase:s.terms,cues:legacyCues[s.id],alternatives:s.alt}));
const known=g=>g.color!=='other'&&Object.hasOwn(W.palette,g.color)&&W.cuts.includes(g.cut)&&(g.cut!=='unknown'||g.role==='accessory');
const laneOk=(g,lane)=>known(g)&&Array.isArray(g.lanes)&&g.lanes.includes(lane);
const colorGroup=x=>({black:'dark-gray',charcoal:'dark-gray',white:'light-neutral',cream:'light-neutral',stone:'light-neutral',gray:'gray',navy:'navy',denim:'blue',lightblue:'blue'}[x]||x);
const cutGroup=x=>({baggy:'wide',wide:'wide',oversized:'oversized',boxy:'boxy',relaxed:'relaxed',straight:'straight',slim:'narrow',tapered:'narrow'}[x]||x);
function family(g){
 const t=R.subtype(g);
 if(['derby','oxford'].includes(t))return 'dress-lace';
 return t||null;
}
const described=v=>v&&v!=='other'?v:null;
const height=g=>described(g.details?.shoeHeight);
const silhouette=g=>[family(g)||'untyped',g.role==='shoe'?(height(g)||'unspecified'):g.role==='accessory'?'accessory':cutGroup(g.cut)].join('/');
function possibleDuplicate(a,b){
 if(a.role!==b.role)return false;
 const f=family(a),g=family(b);
 if(f&&g&&f!==g)return false;
 if(a.role==='shoe'&&height(a)&&height(b)&&height(a)!==height(b))return false;
 if(!['shoe','accessory'].includes(a.role)&&a.cut!=='unknown'&&b.cut!=='unknown'&&cutGroup(a.cut)!==cutGroup(b.cut))return false;
 return a.color==='other'||b.color==='other'||colorGroup(a.color)===colorGroup(b.color);
}
const signature=g=>JSON.stringify([O.slotFor(g),family(g)||'untyped',cutGroup(g.cut),colorGroup(g.color),described(g.details?.pattern)||'',described(g.details?.material)||'',described(g.details?.waistband)||'',described(g.details?.collar)||'',height(g)||'']);
const groupKey=items=>JSON.stringify(items.map(signature).sort(cmp));
const priority=(a,b)=>{
 const x=a.ev.rank||[],y=b.ev.rank||[];
 for(let i=0;i<Math.max(x.length,y.length);i++)if((x[i]||0)!==(y[i]||0))return (y[i]||0)-(x[i]||0);
 return cmp(JSON.stringify(a.items.map(g=>g.id)),JSON.stringify(b.items.map(g=>g.id)));
};
function evidenceContext(items,lane,role){
 const fail=reason=>({reason});
 if(!W.lanes.includes(lane)||!W.roles.includes(role))return fail('Choose a supported occasion and category.');
 const owned=items.filter(g=>g.provenance==='owned'),active=owned.filter(g=>!g.archived),available=active.filter(W.usable);
 if(!available.length)return fail('Add your own clothes first. No wardrobe evidence is available yet.');
 const optional=!core.includes(role),category=active.filter(g=>g.role===role),allCategory=owned.filter(g=>g.role===role);
 const complements=optional?core:core.filter(r=>r!==role);
 const buckets=Object.fromEntries(core.map(r=>[r,available.filter(g=>g.role===r&&laneOk(g,lane)).sort((a,b)=>cmp(a.id,b.id))]));
 for(const r of complements)if(!buckets[r].length)return fail('Add or complete the occasion, color and cut details for available '+names[r]+' first.');
 if(core.some(r=>buckets[r].length>cap))return fail('The search cannot check your full candidate pool (20 per core category). Review existing pieces before buying.');
 // Do not declare a purchase gap if incomplete records in the requested
 // category could conceal a usable existing piece. Unknown optional cut is fine.
 if(category.some(g=>!known(g)||!g.lanes?.length))return fail('Review the missing color, cut or occasion details of your '+names[role]+' before buying.');
 // An unrecorded height could conceal an already suitable refined sneaker.
 // Review even unavailable/archived candidates before declaring a gap.
 if(role==='shoe'&&lane==='refined'&&allCategory.some(g=>R.subtype(g)==='sneaker'&&laneOk(g,lane)&&!height(g)))return fail('Review the missing sneaker height on your existing footwear before buying for this occasion.');
 const pairs=[],groups=new Map(),families=new Set(),reviewGroups=new Set();let truncated=false;
 const build=(i,selected)=>{
  if(truncated)return;
  if(i<complements.length){for(const g of buckets[complements[i]])build(i+1,[...selected,g]);return;}
  const k=groupKey(selected);
  if(optional){
   const ev=R.evaluate(selected,lane);if(!ev.ok)return;
   // Limit optional comparison to a bounded complete set, never pretend a
   // sampled subset proves the absence of an owned enhancement.
   if(pairs.length>=optionalBaseCap){truncated=true;return;}
   pairs.push({items:selected,key:k,base:ev});
   families.add(ev.recipe);groups.set(k,true);return;
  }
  pairs.push({items:selected,key:k});
  for(const g of buckets[role]){
   const ev=R.evaluate([...selected,g],lane);
   if(ev.ok){groups.set(k,true);families.add(ev.recipe);}
  }
  // An unavailable or archived piece might already complete this outfit.
  // Evaluate it strictly as a restoration counterfactual, not a real look.
  for(const old of allCategory.filter(x=>!W.usable(x)&&laneOk(x,lane))){
   let id='review-'+old.id;while(selected.some(x=>x.id===id))id+='-alt';
   const hypothetical={...old,id,provenance:'hypothetical',available:true,archived:false};
   if(R.evaluatePreview([...selected,hypothetical],lane,id).ok){reviewGroups.add(k);break;}
  }
 };
 build(0,[]);
 if(truncated)return fail('Many base outfits already work. Review existing layers and accessories rather than buying from a partial comparison.');
 if(optional&&!pairs.length)return fail('No supported complete base outfit found for this occasion. Resolve that first.');
 const typed=pairs.some(p=>p.items.every(g=>R.subtype(g))),legacy=pairs.some(p=>p.items.every(g=>!g.details?.subtype));
 if(typed&&allCategory.some(g=>!R.subtype(g)))return fail('Review the missing garment type of your '+names[role]+' before buying.');
 if(!typed&&!legacy)return fail('Confirm the actual garment types of your owned complements before assessing a purchase.');
 return {owned,active,category,allCategory,buckets,pairs,groups,families,reviewGroups,optional,typed,legacy,lane,role};
}
function candidate(spec,items,lane){
 let id='target-'+spec.id;while(items.some(g=>g.id===id))id+='-hyp';
 return {...spec,id,lanes:[lane],provenance:'hypothetical',available:true,archived:false,photo:null};
}
function validateTarget(spec,ctx,items){
 const {lane,role,optional,pairs,groups,families,reviewGroups,allCategory,category,buckets}=ctx;
 const g=candidate(spec,items,lane);
 // Active, unavailable and archived similar pieces all block a purchase
 // target. A new named model or colorway is not itself incremental utility.
 const duplicates=allCategory.filter(x=>possibleDuplicate(g,x));
 if(duplicates.length)return {duplicate:duplicates};
 const slot=O.slotFor(g),legacy=!g.details?.subtype;
 if(optional&&legacy&&(spec.id!=='jacket'||allCategory.some(x=>!R.subtype(x)||O.slotFor(x)===slot)))return null;
 if(optional&&!legacy&&!['layer','midlayer','belt','tie'].includes(slot))return null;
 // Unclassified existing optional items in this broad category may already
 // fill the same function; do not manufacture a gap around them.
 if(optional&&category.some(x=>!R.subtype(x)))return null;
 const eligible=[],added=new Map(),newRecipes=new Map(),enhanced=new Map();
 const novelSilhouette=!allCategory.some(x=>silhouette(x)===silhouette(g));
 for(const p of pairs){
  if(!legacy&&!p.items.every(x=>R.subtype(x)))continue;
  const itemsWith=[...p.items,g];
  const tuck=slot==='belt'?'full':'unspecified';
  let c;try{c=O.make(O.infer(itemsWith).slots,tuck);}catch{continue;}
  if(slot==='belt'&&p.items.find(x=>x.role==='bottom')?.details?.waistband!=='belt-loops')continue;
  if(slot==='tie'&&lane!=='refined')continue;
  const ev=R.evaluatePreview(itemsWith,lane,g.id,c);
  if(!ev.ok)continue;
  const hit={items:itemsWith,ev,tuck,key:p.key,complements:p.items};
  if(optional){
   // Require an actual supported base at the same presentation. A belt is
   // a finishing choice only with confirmed loops and an explicit full tuck.
   const base=R.evaluate(p.items,lane,O.make(O.infer(p.items).slots,tuck));
   if(!base.ok)continue;
   const finishing=['belt','tie'].includes(slot);
   if(!legacy&&!finishing&&ev.recipe===base.recipe)continue;
   // Do not count a layer/tie/belt upgrade already possible with an owned
   // item in the same slot, even if the proposed color is different.
   const comparable=allCategory.filter(x=>O.slotFor(x)===slot);
   // If such a piece is unavailable/archived or insufficiently described,
   // the owner should first review it rather than buying another.
   if(comparable.some(x=>!W.usable(x)||!laneOk(x,lane)))continue;
   if(comparable.some(x=>{
    const a=[...p.items,x];
    const e=R.evaluate(a,lane,O.make(O.infer(a).slots,tuck));
    return e.ok&&(finishing||legacy||e.recipe===ev.recipe);
   }))continue;
   hit.impact='finish';enhanced.set(p.key,hit);eligible.push(hit);
  }else{
   if(reviewGroups.has(p.key))continue;
   if(!groups.has(p.key)){hit.impact='repair';added.set(p.key,hit);eligible.push(hit);}
   else if(novelSilhouette&&!families.has(ev.recipe)&&ev.recipe!=='legacy'&&ev.rank[0]>=3){hit.impact='extension';newRecipes.set(p.key,hit);eligible.push(hit);}
  }
 }
 if(!eligible.length)return null;
 const repair=added.size,extension=newRecipes.size,finish=enhanced.size,existing=groups.size;
 // If a core outfit already works, a new target should unlock more than
 // one distinct owned complement combination, not an arbitrary new ID.
 if(!optional&&existing&&repair+extension<2)return null;
 eligible.sort((a,b)=>Number(b.impact==='repair')-Number(a.impact==='repair')||priority(a,b));
 const hit=eligible[0],complements=hit.complements;
 let comparison=null;
 if(optional)comparison={items:complements,lane,without:true,tuck:hit.tuck};
 else for(const x of buckets[role]){
  const same=[...complements,x],compatible=W.lanes.find(l=>R.evaluate(same,l).ok);
  if(compatible){comparison={items:same,lane:compatible,without:false,tuck:'unspecified'};break;}
 }
 // For a missing occasion, there may be an owned alternative tagged only
 // for a different lane. Compare it with identical complements honestly.
 if(!optional&&!comparison)for(const x of category.filter(W.usable).sort((a,b)=>cmp(a.id,b.id))){
  const same=[...complements,x],compatible=W.lanes.find(l=>R.evaluate(same,l).ok);
  if(compatible){comparison={items:same,lane:compatible,without:false,tuck:'unspecified'};break;}
 }
 const kind=optional?'optional':existing?'expansion':'gap';
 const evidence={repair,extension,finish,existing,checkedPairs:pairs.length,examples:[...new Map(eligible.map(x=>[x.key,x])).values()].slice(0,3).map(x=>({items:x.items,tuck:x.tuck,recipe:x.ev.recipeName}))};
 const rank=[optional?1:existing?2:3,repair,extension,finish,...hit.ev.rank];
 return {target:g,id:spec.id,kind,complements,example:hit.items,tuck:hit.tuck,reasons:hit.ev.reasons,notes:hit.ev.notes,recipe:hit.ev.recipeName,comparison,cues:spec.cues,alternatives:spec.alternatives,phrase:spec.phrase,evidence,rank};
}
const rankOrder=(a,b)=>{
 for(let i=0;i<Math.max(a.rank.length,b.rank.length);i++)if((a.rank[i]||0)!==(b.rank[i]||0))return(b.rank[i]||0)-(a.rank[i]||0);
 return cmp(a.id,b.id);
};
function find(items,lane,role){
 const fail=reason=>({targets:[],reason}),ctx=evidenceContext(items,lane,role);
 if(ctx.reason)return fail(ctx.reason);
 const specs=[...(ctx.typed?targetsFromCatalog.filter(s=>s.role===role):[]),...(ctx.legacy?legacySpecs.filter(s=>s.role===role&&s.lanes.includes(lane)):[])];
 const hits=[];let duplicateCount=0;
 for(const spec of specs){
  const hit=validateTarget(spec,ctx,items);
  if(hit?.duplicate)duplicateCount++;else if(hit)hits.push(hit);
 }
 hits.sort(rankOrder);
 const selected=[],seen=new Set();
 for(const h of hits){const k=silhouette(h.target);if(seen.has(k))continue;seen.add(k);selected.push(h);if(selected.length===3)break;}
 if(!selected.length)return fail(ctx.groups.size&&!ctx.optional?'You already have a rule-compatible outfit for this occasion. No checked target adds enough distinct options to justify another purchase.':
  ctx.reviewGroups.size?'An unavailable or archived piece may already complete these looks. Review its status before buying.':
  duplicateCount?'Similar pieces in your closet may already cover these targets. Review available, unavailable and archived pieces before buying.':
  'No checked reference adds a sufficiently useful option with your recorded clothing. Review your closet or search manually.');
 return {targets:selected.map(({rank,...h})=>h),reason:null};
}
// Store check uses user-described metadata only. It never confirms ownership,
 // creates art, or treats a found listing as an existing garment.
function checkFound(items,lane,role,details){
 const type=details?.subtype,cut=role==='accessory'?'unknown':details?.cut,color=details?.color;
 const garmentDetails={subtype:type};
 if(details?.shoeHeight&&role==='shoe')garmentDetails.shoeHeight=details.shoeHeight;
 if(details?.material)garmentDetails.material=details.material;
 if(details?.waistband&&role==='bottom')garmentDetails.waistband=details.waistband;
 if(details?.collar&&role==='top')garmentDetails.collar=details.collar;
 if(!C.validDetails(role,garmentDetails)||!C.types[role]?.includes(type)||type==='other'||!Object.hasOwn(W.palette,color)||color==='other'||!W.cuts.includes(cut)||cut==='unknown'&&role!=='accessory')return {target:null,reason:'Choose a known type, main color and appropriate cut.'};
 const spec={id:'found',name:[C.label(color),C.label(type)].join(' '),role,color,cut,details:garmentDetails,asset:null,previewArt:null,phrase:'',cues:'Your description · not a product or fit verification',alternatives:''};
 const duplicates=items.filter(g=>g.provenance==='owned'&&possibleDuplicate(spec,g));
 if(duplicates.length)return {target:null,duplicates:duplicates.map(g=>({id:g.id,name:g.name,available:W.usable(g),archived:g.archived})),reason:'A similar piece may already cover this. Check your closet before buying.'};
 if(role==='shoe'&&lane==='refined'&&type==='sneaker'&&!height(spec))return {target:null,reason:'Record sneaker height before checking it for this occasion.'};
 const ctx=evidenceContext(items,lane,role);
 if(ctx.reason)return {target:null,reason:ctx.reason};
 const hit=validateTarget(spec,ctx,items);
 if(hit?.duplicate)return {target:null,duplicates:hit.duplicate.map(g=>({id:g.id,name:g.name,available:W.usable(g),archived:g.archived})),reason:'A similar piece may already cover this. Check your closet before buying.'};
 if(!hit)return {target:null,reason:'This description did not add a sufficiently useful checked option. It may still suit your taste; no purchase is justified by these rules.'};
 const {rank,...target}=hit;return {target,reason:null};
}
const api={find,checkFound,possibleDuplicate,specCount:targetsFromCatalog.length};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeShop=api;
})(globalThis);
