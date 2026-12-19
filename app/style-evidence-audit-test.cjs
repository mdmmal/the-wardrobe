/* Independent evidence invariants: no owner records, rendering or fashion
 * accuracy claim. Use the public evaluators as declared recipe predicates;
 * independently enumerate exact candidate sets and hard constraints. */
'use strict';
const assert=require('node:assert/strict');
const W=require('./wardrobe-core'),C=require('./catalog'),R=require('./style-rules'),M=require('./matcher'),S=require('./shop'),O=W.construction;
const fullLanes=[...W.lanes];
const make=(id,role,subtype,color,cut='regular',details={},lanes=fullLanes)=>({id,name:id,role,color,cut,details:{subtype,...details},lanes:[...lanes],asset:null,provenance:'owned',available:true,archived:false,photo:null});
const tee=make('tee','top','tee','white','boxy',{pattern:'solid',length:'regular'});
const trousers=make('trousers','bottom','trousers','navy','wide',{pattern:'solid',waistband:'belt-loops'});
const loafer=make('loafer','shoe','loafer','black','regular',{pattern:'solid'});
const sneaker=make('sneaker','shoe','sneaker','white','regular',{pattern:'solid',shoeHeight:'low'});
const track=make('track','bottom','track-pants','gray','straight',{pattern:'solid',waistband:'drawstring'});
const bag=make('bag','accessory','bag','red','unknown');
const glasses=make('glasses','accessory','eyewear','pink','unknown');
const evalAt=(items,lane='refined',tuck='unspecified')=>R.evaluate(items,lane,O.make(O.infer(items).slots,tuck));

// Exact reproductions from valid schema-3 synthetic records.
const badHeights=[undefined,'other','open-heel'];
for(const h of badHeights){
 const {shoeHeight,...d}=sneaker.details;
 const shoe={...sneaker,details:{...d,...h===undefined?{}:{shoeHeight:h}}};
 W.validate({...W.empty(),items:[tee,trousers,shoe]});
 assert(!evalAt([tee,trousers,shoe]).ok,'refined shoe height '+h+' must not imply a checked restrained shoe');
 assert(M.find([tee,trousers,shoe],'refined',{locks:{shoe:shoe.id}}).results.length===0);
 if(h!== 'open-heel')assert.match(S.find([tee,trousers,shoe],'refined','shoe').reason,/missing sneaker height/i);
 assert(!S.checkFound([tee,trousers],'refined','shoe',{subtype:'sneaker',color:'white',cut:'regular',shoeHeight:h}).target);
}
assert(evalAt([tee,trousers,sneaker]).ok);
assert(evalAt([tee,trousers,{...sneaker,details:{...sneaker.details,shoeHeight:'mid'}}]).ok);
assert(evalAt([tee,track,{...sneaker,details:{subtype:'sneaker'}}],'everyday').ok,'ordinary athletic outfit need not establish a refined shape');
const casualShirt=make('casual-shirt','top','dress-shirt','white','regular',{collar:'point'});
const unknownEveryday=evalAt([casualShirt,trousers,{...sneaker,details:{subtype:'sneaker'}}],'everyday');
assert(unknownEveryday.ok);assert.match(unknownEveryday.notes.join(' '),/Sneaker height was not recorded/);

assert(!evalAt([tee,trousers,loafer,bag,glasses]).ok,'two strong accents must include bag/eyewear in review');
assert(evalAt([tee,trousers,loafer,bag]).ok);
const watch=make('watch','accessory','watch','pink','unknown');
assert(!evalAt([tee,trousers,loafer,bag,watch]).ok);
assert.match(evalAt([{...tee,details:{...tee.details,pattern:'other'}},trousers,loafer]).notes.join(' '),/patterns were not checked/i);
assert.match(evalAt([{...tee,cut:'oversized',details:{...tee.details,length:'other'}},trousers,loafer]).notes.join(' '),/actual top length/i);
assert(S.possibleDuplicate(sneaker,{...sneaker,details:{subtype:'sneaker',shoeHeight:'other'}}));
assert(!S.possibleDuplicate(sneaker,{...sneaker,details:{subtype:'sneaker',shoeHeight:'high'}}));
const incomplete={...tee,details:{subtype:'tee',length:'regular'}};
const closet=[incomplete,trousers,track,loafer],unknownCopy={...incomplete,id:'unknown-copy',name:'unknown-copy',details:{...incomplete.details,pattern:'other',material:'other',collar:'other'}};
const evidence=targets=>targets.map(t=>({id:t.id,repair:t.evidence.repair,extension:t.evidence.extension,existing:t.evidence.existing}));
assert.deepEqual(evidence(S.find([...closet,unknownCopy],'everyday','shoe').targets),evidence(S.find(closet,'everyday','shoe').targets),'missing and Other must not multiply evidence');
console.log('PASS focused schema-valid abstention, optional accents, missing metadata, and duplicate evidence regressions');

// Seeded synthetic inventories with distinct type families in each core
// bucket. Outcomes are engine-policy checks, not objective fashion labels.
let seed=0x62a51b83;
const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n};
const pick=a=>a[rnd(a.length)],cmp=(a,b)=>a<b?-1:a>b?1:0;
const catalog={
 top:[tee,make('linen','top','button-shirt','cream','relaxed',{material:'linen',collar:'camp'}),make('shirt','top','dress-shirt','white','regular',{collar:'point',length:'regular'}),make('rugby','top','rugby','navy','boxy',{pattern:'striped'}),make('henley','top','henley','mustard','regular')],
 bottom:[trousers,track,make('jeans','bottom','jeans','denim','straight'),make('cargo','bottom','cargo','olive','baggy',{waistband:'belt-loops'}),make('shorts','bottom','shorts','stone','relaxed')],
 shoe:[sneaker,loafer,make('boot','shoe','boot','brown','regular',{shoeHeight:'boot'}),make('derby','shoe','derby','black','regular',{material:'leather'}),make('clog','shoe','clog','tan','regular',{shoeHeight:'open-heel'})]
};
const layer=make('layer','layer','overshirt','olive','relaxed',{material:'canvas'});
const jewelry=make('jewelry','accessory','jewelry','brown','unknown');
const belt=make('belt','accessory','belt','brown','unknown');
const mid=make('mid','layer','cardigan','burgundy','regular',{material:'knit'});
const accessories=[layer,jewelry,belt,mid,bag,glasses,watch];
const colorOptions=['white','black','cream','navy','gray','olive','red','pink','other'];
function vary(g,occasion){
 const out=structuredClone(g);
 if(rnd(5)===0)out.color=pick(colorOptions);
 if(rnd(8)===0)out.cut='unknown';
 if(rnd(8)===0)out.details.pattern=pick(['other','graphic','checked','striped']);
 if(rnd(8)===0&&out.role==='shoe'&&out.details.subtype==='sneaker')out.details.shoeHeight=pick(['other','low','mid','high']);
 if(rnd(7)===0)out.lanes=fullLanes.filter(x=>x!==occasion);
 if(rnd(9)===0)out.available=false;
 if(rnd(15)===0)out.archived=true;
 if(rnd(12)===0)out.provenance=pick(['sample','hypothetical']);
 return out;
}
const usable=g=>g.provenance==='owned'&&g.available===true&&g.archived===false;
const tagged=(g,lane)=>usable(g)&&g.lanes.includes(lane);
const slotsKey=ids=>JSON.stringify(O.slots.map(s=>ids[s]||null));
const ranked=(a,b)=>{
 for(let i=0;i<a.rank.length;i++)if(a.rank[i]!==b.rank[i])return b.rank[i]-a.rank[i];
 return cmp(slotsKey(a.ids),slotsKey(b.ids));
};
function enumerate(closet,lane,request){
 const pool=closet.filter(usable),lookup=id=>pool.find(x=>x.id===id);
 const locks=request.locks,current=request.current,tuck=request.tuck;
 for(const [slot,id] of Object.entries(locks)){
  const g=lookup(id);if(!g||O.slotFor(g)!==slot||!g.lanes.includes(lane))return {hits:[],checked:0};
 }
 const fixed=Object.entries(locks).filter(([slot])=>!O.core.includes(slot)).map(([,id])=>lookup(id));
 const extras=O.slots.filter(s=>!O.core.includes(s));
 const advanced=tuck!=='unspecified'||O.extras.some(s=>current[s]||locks[s]);
 const chosen=[];
 for(const s of extras)if(current[s]&&!locks[s]){
  const g=lookup(current[s]);
  if(!g||!g.lanes.includes(lane)||O.slotFor(g)!==s){if(advanced)return {hits:[],checked:0};}
  else chosen.push(g);
 }
 const variants=[];
 if(advanced)variants.push(chosen);
 else for(let mask=0;mask<(1<<chosen.length);mask++)variants.push(chosen.filter((_,i)=>mask&(1<<i)));
 const core=O.core.map(s=>pool.filter(g=>O.slotFor(g)===s&&tagged(g,lane)&&(!locks[s]||locks[s]===g.id)));
 let checked=0,valid=0;const hits=[];
 for(const t of core[0])for(const b of core[1])for(const s of core[2]){
  const alternatives=[];
  for(const extra of variants){
   const items=[t,b,s,...fixed,...extra],ids=O.infer(items).slots;
   const ev=R.evaluate(items,lane,O.make(ids,tuck));checked++;
   if(ev.ok){valid++;alternatives.push({ids,rank:[extra.length,...ev.rank],recipe:ev.recipe});}
  }
  alternatives.sort(ranked);if(alternatives.length)hits.push(alternatives[0]);
 }
 hits.sort(ranked);
 return {hits:hits.slice(0,3),checked,valid};
}
let drafts=0,combinations=0,validCombinations=0,shopQueries=0,targets=0,repairGroups=0,emptyDrafts=0,negativeChecks=0;
const expectRefusal=(items,lane,construction)=>{assert(!R.evaluate(items,lane,construction).ok);negativeChecks++;};
for(let i=0;i<240;i++){
 const lane=fullLanes[i%3],closet=Object.values(catalog).flatMap(list=>list.filter(()=>rnd(5)!==0).map(g=>vary(g,lane)));
 const opts=accessories.filter(()=>rnd(3)===0).map(g=>vary(g,lane));
 const current={},locks={};
 if(i%4===0){for(const g of opts.filter(x=>['layer','accessory'].includes(O.slotFor(x))))current[O.slotFor(g)]=g.id;}
 else if(i%4===1&&opts.length){const g=pick(opts);current[O.slotFor(g)]=g.id;}
 else if(i%4===2&&opts.length){const g=pick(opts);locks[O.slotFor(g)]=g.id;}
 const shoe=closet.filter(x=>x.role==='shoe');
 if(i%3===0&&shoe.length)locks.shoe=pick(shoe).id;
 if(i%17===0)locks.top='missing-garment';
 const tuck=i%5===0?'full':i%5===1?'untucked':'unspecified';
 const items=[...closet,...opts],snapshot=JSON.stringify(items),request={locks,current,tuck};
 W.validate({...W.empty(),items:items.filter(g=>g.provenance==='owned')});
 const direct=enumerate(items,lane,request),actual=M.find(items,lane,request);
 drafts++;combinations+=direct.checked;validCombinations+=direct.valid||0;
 assert(!actual.bounded);assert.deepEqual(actual.results.map(({ids,recipe})=>({ids,recipe})),direct.hits.map(({ids,recipe})=>({ids,recipe})));
 assert.deepEqual(M.find([...items].reverse(),lane,request),actual);
 if(!actual.results.length){emptyDrafts++;assert(actual.reason);}else{
  const hit=actual.results[0],selected=Object.values(hit.ids).filter(Boolean).map(id=>items.find(x=>x.id===id)),c=O.make(hit.ids,tuck);
  assert(selected.every(g=>tagged(g,lane)));assert(R.evaluate(selected,lane,c).ok);
  for(const [slot,id] of Object.entries(locks))assert.equal(hit.ids[slot],id);
  for(const patch of [{available:false},{archived:true},{provenance:'sample'},{provenance:'hypothetical'},{lanes:fullLanes.filter(x=>x!==lane)},{color:'other'}]){
   expectRefusal(selected.map(g=>g.id===hit.ids.shoe?{...g,...patch}:g),lane,c);
  }
 }
 assert.equal(JSON.stringify(items),snapshot);
 // Independent core evidence: IDs here are distinct type families, so two
 // complementary records cannot inflate the same metadata group.
 if(i>=150)continue;
 for(const role of ['top','bottom','shoe','layer','accessory']){
  const result=S.find(items,lane,role),view=JSON.stringify(items);
  shopQueries++;assert(result.targets.length<=3);assert.deepEqual(S.find([...items].reverse(),lane,role),result);
  const known=g=>g.color!=='other'&&(g.cut!=='unknown'||g.role==='accessory');
  const compRoles=O.core.filter(r=>r!==role),compBuckets=compRoles.map(r=>items.filter(g=>g.role===r&&tagged(g,lane)&&known(g)));
  for(const t of result.targets){
   targets++;assert(t.target.role===role&&t.target.provenance==='hypothetical'&&!usable(t.target));
   assert(t.complements.every(g=>tagged(g,lane)));
   assert(!items.some(g=>g.id===t.target.id));
   assert.equal(t.example.filter(g=>g.provenance==='hypothetical').length,1);
   assert(!R.evaluate(t.example,lane).ok);
   for(const e of [{items:t.example,tuck:t.tuck},...t.evidence.examples]){
    assert(R.evaluatePreview(e.items,lane,t.target.id,O.make(O.infer(e.items).slots,e.tuck)).ok);
    assert(e.items.filter(g=>g.id!==t.target.id).every(g=>tagged(g,lane)));
   }
   if(t.comparison)assert(R.evaluate(t.comparison.items,t.comparison.lane,O.make(O.infer(t.comparison.items).slots,t.comparison.tuck)).ok);
   if(!O.core.includes(role)){
    assert(t.kind==='optional'&&t.evidence.repair===0&&t.evidence.extension===0&&t.evidence.finish>0);
    assert(R.evaluate(t.complements,lane,O.make(O.infer(t.complements).slots,t.tuck)).ok);
    continue;
   }
   let existing=0,repair=0;
   const category=items.filter(g=>g.role===role&&g.provenance==='owned'&&g.lanes.includes(lane)&&known(g));
   for(const a of compBuckets[0])for(const b of compBuckets[1]){
    const already=category.some(g=>usable(g)&&R.evaluate([a,b,g],lane).ok);
    const couldRestore=category.some(g=>!usable(g)&&R.evaluate([a,b,{...g,available:true,archived:false}],lane).ok);
    if(already)existing++;
    if(!already&&!couldRestore&&R.evaluatePreview([a,b,t.target],lane,t.target.id).ok)repair++;
   }
   assert.equal(t.evidence.existing,existing);assert.equal(t.evidence.repair,repair);
   if(existing)assert(t.kind==='expansion'&&t.evidence.repair+t.evidence.extension>=2);else assert(t.kind==='gap');
   repairGroups+=repair;
  }
  assert.equal(JSON.stringify(items),view);
 }
}
assert(drafts===240&&targets>50&&validCombinations>100&&emptyDrafts>0&&negativeChecks>100);
console.log('PASS independent finite search: '+drafts+' drafts, '+combinations+' independently evaluated combinations ('+validCombinations+' policy-compatible; '+emptyDrafts+' no-match drafts), '+negativeChecks+' hard-constraint mutations; '+shopQueries+' Shop queries, '+targets+' returned targets and '+repairGroups+' independently counted repair groups. Synthetic policy evidence only.');
