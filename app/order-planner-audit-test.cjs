/* Deterministic independent QA oracle. No provider, own wardrobe, file writes
 * or production optimizer helpers. Exhaustive bitmask baskets for small
 * fixtures and BigInt arithmetic for full-price order totals. */
'use strict';
const assert=require('node:assert/strict'),P=require('./order-planner');
const now='2026-12-19T12:00:00Z',currency='USD';
const roles=['top','bottom','shoe','layer','accessory'],kinds=['gap','expansion','optional'];
const target=(id,role,kind)=>({id,target:{role,provenance:'hypothetical'},kind,complements:[{id:'owned-fixture',provenance:'owned',available:true,archived:false}],evidence:{repair:1,extension:0,finish:0}});
const store=(id,extra={})=>({id,name:id,currency,observedAt:now,minimum:0,minimumBasis:'before',discount:0,discountMinimum:0,shippingMode:'flat',shippingFee:800,freeThreshold:null,shippingBasis:'after',taxMode:'exempt',taxBps:null,taxShipping:false,...extra});
const offer=(id,targetId,retailerId,price,extra={})=>({id,targetId,retailerId,price,currency,name:id,productKey:id,checkedTarget:true,stock:'available',fit:'confirmed',variant:'Black',size:'34x34',desiredSize:'34x34',fitNote:'',observedAt:now,...extra});
let seed=0x5e7f1283;
const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
const one=xs=>xs[rnd(xs.length)],num=v=>v===null?null:Number(v),cmp=(a,b)=>a<b?-1:a>b?1:0;
const normalized=s=>s.trim().toLowerCase().replaceAll('×','x').replace(/\s/g,'');
// This oracle only evaluates fully priced items and recorded discount rules;
// unknown before/after basis is explicitly two possible worlds, not copied
// from the production threshold interval algorithm.
function exactCost(items,r){
 const before=items.reduce((s,x)=>s+BigInt(x.price),0n);
 const rebate=BigInt(r.discount),minimumForRebate=BigInt(r.discountMinimum);
 const applied=before>=minimumForRebate?(before<rebate?before:rebate):0n;
 const net=before-applied,qual=b=>b==='before'?[before]:b==='after'?[net]:[before,net];
 const unanimous=xs=>xs.every(x=>x===xs[0])?xs[0]:null;
 const minimumStatus=r.minimum===null?'unknown':unanimous(qual(r.minimumBasis).map(v=>v>=BigInt(r.minimum)?'met':'unmet'))||'unknown';
 const fee=r.shippingFee===null?null:BigInt(r.shippingFee);
 const shipping=r.shippingMode==='unknown'?null:r.shippingMode==='flat'?fee:r.freeThreshold===null?(fee===0n?0n:null):unanimous(qual(r.shippingBasis).map(v=>v>=BigInt(r.freeThreshold)?0n:fee));
 let tax=null;
 if(r.taxMode==='exempt')tax=0n;
 else if(r.taxMode==='estimate'&&(!r.taxShipping||shipping!==null)){
  // round nonnegative integer numerator to nearest cent, half-up.
  const base=net+(r.taxShipping?shipping:0n);tax=(base*BigInt(r.taxBps)+5000n)/10000n;
 }
 const total=shipping!==null&&tax!==null?net+shipping+tax:null;
 const status=minimumStatus==='unknown'||total===null?'unknown':r.taxMode==='estimate'?'estimated':'known';
 return {subtotal:num(before),discount:num(applied),shipping:num(shipping),tax:num(tax),minimumStatus,total:num(total),knownMinimum:num(net+(shipping??0n)+(tax??0n)),status};
}
const costFields=x=>Object.fromEntries(['subtotal','discount','shipping','tax','minimumStatus','total','knownMinimum','status'].map(k=>[k,x[k]]));
function randomTerms(id){
 return store(id,{minimum:one([null,0,1000,4000,7500,12000]),minimumBasis:one(['before','after','unknown']),
  discount:one([0,200,1000,3000,9000]),discountMinimum:one([0,1000,5000,9000]),
  shippingMode:one(['flat','threshold','unknown']),shippingFee:one([null,0,299,800,1200]),freeThreshold:one([null,0,1000,5000,7500,10000]),shippingBasis:one(['before','after','unknown']),
  taxMode:one(['exempt','estimate','unknown']),taxBps:one([0,600,825,1000,8750]),taxShipping:!!rnd(2)});
}
let costCases=0;
function checkCost(items,r){
 const expected=exactCost(items,r),actual=P.orderCost(items,r);
 assert.deepEqual(costFields(actual),expected,JSON.stringify({items,r}));costCases++;
}
for(let i=0;i<3000;i++){
 const r=randomTerms('A'),items=Array.from({length:1+rnd(3)},(_,j)=>offer('o'+j,'t'+j,'A',one([0,1,99,1000,2500,5000,7499,7500,7501,9900,10000000])));
 checkCost(items,r);
}
// All bounded discrete completions of partial-price examples must support
// every definitive output of the planner; any partial lower bound must be
// no larger than the completed total. Never use the planner to create truth.
let completionChecks=0;
for(let i=0;i<240;i++){
 const r=randomTerms('A'),known=offer('known','top','A',one([0,1,2500,4999,5000,7500,12000])),unknown=offer('missing','bottom','A',null);
 const partial=P.orderCost([known,unknown],r);
 for(const price of [0,1,999,1000,2500,4999,5000,7500,10000,10000000]){
  for(const mb of r.minimumBasis==='unknown'?['before','after']:[r.minimumBasis]){
   for(const sb of r.shippingBasis==='unknown'?['before','after']:[r.shippingBasis]){
    const completed=exactCost([known,{...unknown,price}],{...r,minimumBasis:mb,shippingBasis:sb});
    for(const f of ['discount','shipping','tax','total'])if(partial[f]!==null)assert.equal(partial[f],completed[f],f+' asserted without sufficient evidence');
    if(partial.minimumStatus!=='unknown')assert.equal(partial.minimumStatus,completed.minimumStatus);
    assert(partial.knownMinimum<=completed.knownMinimum,'lower bound overstates a valid completion');
    completionChecks++;
   }
  }
 }
}
function oracle(input,combinations){
 const ts=Object.fromEntries(input.targets.map(t=>[t.id,t])),rs=Object.fromEntries(input.retailers.map(r=>[r.id,r]));
 const eligible=o=>o.checkedTarget&&o.variant.trim()&&o.stock==='available'&&o.size.trim()&&o.desiredSize.trim()&&
 (o.fit==='confirmed'&&normalized(o.size)===normalized(o.desiredSize)||o.fit==='override'&&o.fitNote.trim())&&o.currency===input.currency&&rs[o.retailerId]?.currency===input.currency&&
 (input.mode!=='single'||input.storeId===o.retailerId)&&!input.excludedIds.includes(o.id)&&(!input.sameStore[ts[o.targetId].target.role]||input.sameStore[ts[o.targetId].target.role]===o.retailerId);
 const requested=new Set(input.offers.map(o=>ts[o.targetId].target.role));
 let known=null,conditional=null,feasible=false,subsets=0;
 const better=(x,y)=>{if(!y)return true;
  const a=[...x.utility.map(v=>-v),x.stores,x.total??x.knownMinimum,x.overrides],b=[...y.utility.map(v=>-v),y.stores,y.total??y.knownMinimum,y.overrides];
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return x.ids.join('|')<y.ids.join('|');
 };
 for(const selected of combinations(input.offers)){
  subsets++;
  if(selected.length>3||selected.some(o=>!eligible(o))||input.locks.some(id=>!selected.some(o=>o.id===id)))continue;
  const needs=selected.map(o=>ts[o.targetId].target.role),retailers=[...new Set(selected.map(o=>o.retailerId))];
  if(new Set(needs).size!==selected.length||retailers.length>(input.mode==='single'?1:2))continue;
  const products=selected.map(o=>[o.retailerId,o.productKey.trim().toLowerCase().replace(/\s+/g,' ')].join('|'));
  if(new Set(products).size!==selected.length)continue;
  let possibleDuplicate=false;
  for(let j=0;j<selected.length;j++)for(let k=j+1;k<selected.length;k++){
   const a=selected[j],b=selected[k];
   if(a.retailerId===b.retailerId&&(!a.url||!b.url)&&a.name.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')===b.name.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' '))possibleDuplicate=true;
  }
  if(possibleDuplicate)continue;
  const orders=retailers.map(id=>exactCost(selected.filter(o=>o.retailerId===id),rs[id]));
  if(orders.some(o=>o.minimumStatus==='unmet'))continue;
  const total=orders.every(o=>o.total!==null)?orders.reduce((n,o)=>n+o.total,0):null;
  const knownMinimum=orders.reduce((n,o)=>n+o.knownMinimum,0);
  if(knownMinimum>input.budget||total!==null&&total>input.budget)continue;
  feasible=true;if(!selected.length)continue;
  const status=orders.some(o=>o.status==='unknown')?'unknown':orders.some(o=>o.status==='estimated')?'estimated':'known';
  const x={ids:selected.map(o=>o.id).sort(cmp),utility:kinds.map(k=>selected.filter(o=>ts[o.targetId].kind===k).length),stores:retailers.length,total,knownMinimum,status,remaining:status==='unknown'?null:input.budget-total,overrides:selected.filter(o=>o.fit==='override').length};
  if(status==='unknown'){if(better(x,conditional))conditional=x;}else if(better(x,known))known=x;
 }
 const error=input.locks.length>0&&!feasible;
 const chosen=known||conditional,filled=new Set((chosen?.ids||[]).map(id=>ts[input.offers.find(o=>o.id===id).targetId].target.role));
 return {plan:known,conditional,error,unfilled:error?[]:[...requested].filter(n=>!filled.has(n)).sort(cmp),subsets};
}
function* bitMasks(offers){for(let mask=0;mask<2**offers.length;mask++)yield offers.filter((_,i)=>((mask>>i)&1)!==0);}
function* boundedTriples(offers){yield [];for(let i=0;i<offers.length;i++){yield [offers[i]];for(let j=i+1;j<offers.length;j++){yield [offers[i],offers[j]];for(let k=j+1;k<offers.length;k++)yield [offers[i],offers[j],offers[k]];}}}
const summary=x=>x?{ids:x.offers.map(o=>o.id),utility:x.utility,stores:x.orders.length,total:x.total,knownMinimum:x.knownMinimum,status:x.status,remaining:x.remaining,overrides:x.overrides}:null;
let drafts=0,enumerated=0;
function compareDraft(input,enumerator=bitMasks){
 const before=JSON.stringify(input),expected=oracle(input,enumerator),actual=P.planOrders(input);
 assert.deepEqual({plan:summary(actual.plan),conditional:summary(actual.conditional),error:!!actual.error,unfilled:actual.unfilled},{plan:expected.plan,conditional:expected.conditional,error:expected.error,unfilled:expected.unfilled},JSON.stringify(input));
 const reversed=P.planOrders({...input,offers:[...input.offers].reverse(),retailers:[...input.retailers].reverse()});
 assert.deepEqual(summary(actual.plan),summary(reversed.plan));assert.deepEqual(summary(actual.conditional),summary(reversed.conditional));
 assert.equal(JSON.stringify(input),before);drafts++;enumerated+=expected.subsets;
}
for(let i=0;i<600;i++){
 const targets=[...roles.map((role,j)=>target('t'+j,role,one(kinds))),target('ta','top',one(kinds))],retailers=['A','B','C'].map(randomTerms);
 const offers=Array.from({length:5+rnd(6)},(_,j)=>{
  const fit=one(['confirmed','confirmed','confirmed','mismatch','override','unknown']);
  return offer('o'+String(j).padStart(2,'0'),one(targets).id,one(retailers).id,one([0,1,999,2500,5000,7500,10000]),{name:one(['Product '+j,'Shared title']),url:one(['','https://example.invalid/product/'+j]),productKey:one(['p'+j,'shared']),checkedTarget:rnd(8)!==0,stock:one(['available','available','available','unavailable','unknown']),fit,fitNote:fit==='override'&&rnd(3)!==0?'Explicit alternate size':'',size:one(['34x34','34×34','34x32'])});
 });
 const mode=one(['consolidated','consolidated','single']),locks=rnd(4)===0?[one(offers).id]:[],sameStore=rnd(3)===0?{[one(roles)]:one(retailers).id}:{},excludedIds=rnd(3)===0?[one(offers).id]:[];
 compareDraft({targets,retailers,offers,mode,storeId:mode==='single'?one(retailers).id:'',currency,budget:one([0,4000,5000,7500,10000,20000,40000]),locks,sameStore,excludedIds});
}
// Explicit 30-offer cap, nontrivial all-eligible optimizer enumeration.
const maxTargets=roles.map((role,i)=>target('t'+i,role,kinds[i%3])),maxStores=['A','B','C'].map(id=>store(id,{shippingMode:'threshold',freeThreshold:7500,discount:1000,discountMinimum:8000}));
const maxOffers=Array.from({length:30},(_,j)=>offer('m'+String(j).padStart(2,'0'),maxTargets[j%5].id,maxStores[j%3].id,1500+j*173));
compareDraft({targets:maxTargets,retailers:maxStores,offers:maxOffers,mode:'consolidated',storeId:'',currency,budget:17000,locks:[],sameStore:{},excludedIds:[]},boundedTriples);
console.log('PASS independent BigInt/basis oracle: '+costCases+' fully priced order costs; '+completionChecks+' sampled partial-price/basis completions; '+drafts+' draft comparisons across '+enumerated+' enumerated subsets (including max 30 offers). No mutation or network.');
