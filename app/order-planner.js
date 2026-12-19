/* Session-only, manually observed offers. No inventory writes, data provider,
 * fit prediction, network, or checkout. All money is integer cents. */
(function(root){
'use strict';
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=500;
const money=v=>Number.isSafeInteger(v)&&v>=0&&v<=10000000;
const optionalMoney=v=>v===null||money(v);
const sizeKey=v=>String(v||'').trim().toLowerCase().replace(/×/g,'x').replace(/\s+/g,'');
const retailerKey=v=>String(v||'').normalize('NFKC').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const observed=v=>text(v)&&Number.isFinite(Date.parse(v));
const currencies=v=>typeof v==='string'&&/^[A-Z]{3}$/.test(v);
const shippingModes=['unknown','flat','threshold'];
const basisModes=['unknown','before','after'];
const stockModes=['available','unavailable','unknown'];
const fitModes=['confirmed','unknown','mismatch','override'];
function validTerms(r){
 return r&&text(r.id)&&text(r.name)&&currencies(r.currency)&&observed(r.observedAt)&&
 optionalMoney(r.minimum)&&basisModes.includes(r.minimumBasis)&&
 optionalMoney(r.discount)&&optionalMoney(r.discountMinimum)&&
 shippingModes.includes(r.shippingMode)&&optionalMoney(r.shippingFee)&&optionalMoney(r.freeThreshold)&&basisModes.includes(r.shippingBasis)&&
 (r.taxMode==='unknown'||r.taxMode==='exempt'||r.taxMode==='estimate'&&Number.isSafeInteger(r.taxBps)&&r.taxBps>=0&&r.taxBps<=10000&&typeof r.taxShipping==='boolean');
}
function orderCost(offers,terms){
 if(!validTerms(terms)||!Array.isArray(offers)||!offers.length||offers.some(o=>!o||o.retailerId!==terms.id||o.currency!==terms.currency||!optionalMoney(o.price)))throw Error('Invalid order cost inputs.');
 const knownPrices=offers.reduce((sum,o)=>sum+(o.price??0),0);
 const subtotal=offers.every(o=>money(o.price))?knownPrices:null;
 let discount=null,after=null,shipping=null,tax=null,minimumStatus='unknown';
 if(terms.discount===0)discount=0;
 else if(terms.discount!==null&&terms.discountMinimum!==null){
  if(subtotal!==null)discount=subtotal>=terms.discountMinimum?Math.min(terms.discount,subtotal):0;
  // Missing item prices cannot undo confirmed eligibility when the
  // known subtotal already covers the threshold and full discount.
  else if(knownPrices>=Math.max(terms.discountMinimum,terms.discount))discount=terms.discount;
 }
 if(subtotal!==null&&discount!==null)after=subtotal-discount;
 // The qualifying amount may be unknown while the threshold outcome is
 // certain. Bound before/after subtotals using nonnegative missing prices
 // and a capped discount; null upper means unknown, never zero.
 const afterFloor=after??Math.max(0,knownPrices-(discount??terms.discount??knownPrices));
 const threshold=(value,basis)=>{
  if(value===null)return 'unknown';
  const lo=basis==='before'?knownPrices:afterFloor;
  const hi=basis==='after'&&after!==null?after:subtotal;
  if(lo>=value)return 'met';
  if(hi!==null&&hi<value)return 'unmet';
  return 'unknown';
 };
 minimumStatus=threshold(terms.minimum,terms.minimumBasis);
 if(terms.shippingMode==='flat')shipping=terms.shippingFee;
 if(terms.shippingMode==='threshold'){
  const status=threshold(terms.freeThreshold,terms.shippingBasis);
  if(status==='met'||terms.shippingFee===0)shipping=0;
  else if(status==='unmet')shipping=terms.shippingFee;
 }
 if(terms.taxMode==='exempt')tax=0;
 if(terms.taxMode==='estimate'&&after!==null&&(!terms.taxShipping||shipping!==null)){
  tax=Math.round((after+(terms.taxShipping?shipping:0))*terms.taxBps/10000);
 }
 const knownTotal=after!==null&&shipping!==null&&tax!==null?after+shipping+tax:null;
 const knownMinimum=afterFloor+(shipping??0)+(tax??0);
 const unknown=[];
 if(subtotal===null)unknown.push('item price');
 if(discount===null)unknown.push('discount or eligibility');
 if(minimumStatus==='unknown')unknown.push('order minimum');
 if(shipping===null)unknown.push('shipping');
 if(tax===null)unknown.push('tax');
 return {retailerId:terms.id,subtotal,discount,shipping,tax,minimumStatus,knownMinimum,total:knownTotal,status:unknown.length?'unknown':terms.taxMode==='estimate'?'estimated':'known',unknown};
}
const need=t=>t.target.role; // alternatives in one category are not independent needs
function eligibleTarget(t){
 return t&&text(t.id)&&t.target?.provenance==='hypothetical'&&['top','bottom','shoe','layer','accessory'].includes(t.target.role)&&
 ['gap','expansion','optional'].includes(t.kind)&&Array.isArray(t.complements)&&t.complements.length>0&&t.complements.every(g=>g&&g.provenance==='owned'&&g.available&&!g.archived)&&
 t.evidence&&[t.evidence.repair,t.evidence.extension,t.evidence.finish].some(n=>Number.isInteger(n)&&n>0);
}
function offerIssue(o,targets,retailers,currency){
 if(!o||!text(o.id)||!text(o.name)||!text(o.retailerId)||!text(o.targetId)||!optionalMoney(o.price)||!currencies(o.currency)||!stockModes.includes(o.stock)||!fitModes.includes(o.fit)||!observed(o.observedAt)||typeof o.checkedTarget!=='boolean'||typeof o.variant!=='string'||typeof o.desiredSize!=='string'||typeof o.size!=='string')return 'Invalid offer evidence.';
 if(!targets.has(o.targetId))return 'Target is no longer justified by the current closet and occasion.';
 if(!retailers.has(o.retailerId)||o.currency!==currency||retailers.get(o.retailerId).currency!==currency)return 'Unknown retailer or different currency.';
 if(!o.checkedTarget)return 'Confirm the listing matches the checked target description.';
 if(!o.variant.trim())return 'Record the exact color / variant.';
 if(o.stock==='unavailable')return 'Recorded variant unavailable.';
 if(o.stock!=='available')return 'Variant availability not confirmed.';
 if(o.fit==='mismatch')return 'Recorded fit mismatch.';
 if(!o.size.trim()||!o.desiredSize.trim()||o.fit==='unknown')return 'Exact size / fit not confirmed.';
 if(o.fit==='override'){
  if(!text(o.fitNote))return 'Explain the explicit size override.';
 }else if(sizeKey(o.size)!==sizeKey(o.desiredSize))return 'Size differs from the desired variant; no automatic substitution.';
 return null;
}
const productKey=o=>o.retailerId+'|'+String(o.productKey||o.name).trim().toLowerCase().replace(/\s+/g,' ');
// A missing optional URL must not turn the same retailer/title into a
// second independently useful product. Two different explicit listing
// keys may still be distinct; this is conservative, not retailer lookup.
const titleKey=o=>String(o.name||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const sameProduct=(a,b)=>a.retailerId===b.retailerId&&(productKey(a)===productKey(b)||(!a.url||!b.url)&&titleKey(a)===titleKey(b));

function planOrders({targets=[],offers=[],retailers=[],mode='consolidated',storeId='',currency='USD',budget=null,locks=[],sameStore={},excludedIds=[]}={}){
 const fail=error=>({plan:null,conditional:null,error,excluded:[],unfilled:[]});
 if(!['consolidated','single'].includes(mode)||!money(budget)||!currencies(currency))return fail('Enter a valid total budget and shopping mode.');
 if(!Array.isArray(targets)||!Array.isArray(offers)||!Array.isArray(retailers)||!Array.isArray(locks)||!Array.isArray(excludedIds)||!sameStore||typeof sameStore!=='object'||targets.length>15||offers.length>30||retailers.length>15)return fail('Order draft exceeds its safe limit (15 targets/retailers, 30 offers).');
 if(retailers.some(r=>!validTerms(r)))return fail('Retailer terms are invalid.');
 const ts=new Map(targets.filter(eligibleTarget).map(t=>[t.id,t])),rs=new Map(retailers.map(r=>[r.id,r]));
 if(rs.size!==retailers.length||new Set(retailers.map(r=>retailerKey(r.name))).size!==retailers.length||retailers.some(r=>!retailerKey(r.name)))return fail('Retailer terms or canonical store names are invalid or duplicated.');
 if(mode==='single'&&(!storeId||!rs.has(storeId)))return fail('Choose the single retailer. No other store will be used.');
 if(new Set(offers.map(o=>o?.id)).size!==offers.length)return fail('Duplicate offer identifiers.');
 const excluded=[],usable=[];
 for(const o of offers){
  const issue=offerIssue(o,ts,rs,currency);
  const target=ts.get(o?.targetId),group=target&&need(target);
  const reason=issue||(excludedIds.includes(o.id)?'Excluded from this plan.':mode==='single'&&o.retailerId!==storeId?'Outside the selected retailer.':sameStore[group]&&o.retailerId!==sameStore[group]?'Replacement must stay at the chosen store.':null);
  if(reason)excluded.push({id:o?.id,reason});else usable.push(o);
 }
 usable.sort((a,b)=>cmp(a.id,b.id));
 const locked=new Set(locks);
 if(locked.size!==locks.length||locks.some(id=>!usable.some(o=>o.id===id)))return {...fail('A locked offer is no longer eligible. Review or unlock it; constraints were not relaxed.'),excluded};
 let known=null,conditional=null,feasibleLock=false;
 function compare(a,b){
  if(!b)return -1;
  for(let i=0;i<a.utility.length;i++)if(a.utility[i]!==b.utility[i])return b.utility[i]-a.utility[i];
  return a.orders.length-b.orders.length||(a.total??a.knownMinimum)-(b.total??b.knownMinimum)||a.overrides-b.overrides||cmp(a.key,b.key);
 }
 function evaluate(selected){
  if(!locks.every(id=>selected.some(o=>o.id===id)))return;
  const groups=new Map();
  for(const o of selected){if(!groups.has(o.retailerId))groups.set(o.retailerId,[]);groups.get(o.retailerId).push(o);}
  if(groups.size>(mode==='single'?1:2))return;
  const orders=[...groups].sort(([a],[b])=>cmp(a,b)).map(([id,items])=>({...orderCost(items,rs.get(id)),offers:items}));
  if(orders.some(o=>o.minimumStatus==='unmet'))return;
  const knownMinimum=orders.reduce((sum,o)=>sum+o.knownMinimum,0);
  const total=orders.every(o=>o.total!==null)?orders.reduce((sum,o)=>sum+o.total,0):null;
  if(knownMinimum>budget||total!==null&&total>budget)return;
  feasibleLock=true;
  if(!selected.length)return;
  const utility=['gap','expansion','optional'].map(k=>selected.filter(o=>ts.get(o.targetId).kind===k).length);
  const status=orders.some(o=>o.status==='unknown')?'unknown':orders.some(o=>o.status==='estimated')?'estimated':'known';
  const candidate={offers:[...selected],orders,utility,total,knownMinimum,status,remaining:status==='unknown'?null:budget-total,overrides:selected.filter(o=>o.fit==='override').length,key:selected.map(o=>o.id).join('|')};
  const previous=status==='unknown'?conditional:known;
  if(compare(candidate,previous)<0){if(status==='unknown')conditional=candidate;else known=candidate;}
 }
 function visit(start,selected,needs,stores){
  evaluate(selected);
  if(selected.length===3)return;
  for(let i=start;i<usable.length;i++){
   const o=usable[i],n=need(ts.get(o.targetId)),nextStores=new Set([...stores,o.retailerId]);
   if(needs.has(n)||selected.some(x=>sameProduct(x,o))||nextStores.size>(mode==='single'?1:2))continue;
   visit(i+1,[...selected,o],new Set([...needs,n]),nextStores);
  }
 }
 visit(0,[],new Set(),new Set());
 if(locked.size&&!feasibleLock)return {...fail('Locked picks conflict with each other, retailer limit, order minimum or budget. Unlock or revise the draft.'),excluded};
 const chosen=known||conditional,filled=new Set((chosen?.offers||[]).map(o=>need(ts.get(o.targetId))));
 const requested=new Set(offers.filter(o=>ts.has(o?.targetId)).map(o=>need(ts.get(o.targetId))));
 const unfilled=[...requested].filter(n=>!filled.has(n)).sort(cmp);
 return {plan:known,conditional,error:null,excluded,unfilled};
}
const api={planOrders,orderCost,retailerKey,sizeKey,validTerms,eligibleTarget,sameProduct};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeOrderPlanner=api;
})(globalThis);
