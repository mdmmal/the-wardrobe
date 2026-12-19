/* Contextual Shop order draft. These records never enter IndexedDB, backups,
 * Style, sample space or the mannequin; refresh/close discards the draft. */
const orderBlank=()=>({mode:'consolidated',storeId:'',budget:null,retailers:[],offers:[],locks:[],sameStore:{},excludedIds:[]});
let orderDraft=orderBlank(),orderTargetCache=null;
const orderCurrency='USD';
const orderMoney=v=>v===null||v===undefined?'Unknown':'$'+(v/100).toFixed(2);
const orderInputMoney=v=>v===null||v===undefined?'':(v/100).toFixed(2);
function orderParseMoney(value){
 const v=String(value??'').trim();if(!v)return null;
 if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(v)||Number(v)>100000)throw Error('Enter a nonnegative dollar amount with up to two decimals.');
 const [whole,decimal='']=v.split('.');return Number(whole)*100+Number(decimal.padEnd(2,'0'));
}
function orderTargets(){
 if(state.mode!=='own'||state.shopExample)return [];
 const data=record?.data,lane=lanesByIntent[state.shopIntent];
 if(orderTargetCache?.data===data&&orderTargetCache?.lane===lane)return orderTargetCache.targets;
 const targets=Object.values(shopRoles).flatMap(role=>WardrobeShop.find(data?.items||[],lane,role).targets);
 orderTargetCache={data,lane,targets};return targets;
}
const orderTarget=id=>orderTargets().find(t=>t.id===id);
const orderStore=id=>orderDraft.retailers.find(r=>r.id===id);
const orderOffer=id=>orderDraft.offers.find(o=>o.id===id);
function orderResult(){
 return WardrobeOrderPlanner.planOrders({targets:orderTargets(),currency:orderCurrency,...orderDraft});
}
const orderDate=v=>{const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString():'Unknown';};
const orderField=(id,label,value='',extra='')=>'<label class="catalog-option" for="'+id+'"><strong>'+esc(label)+'</strong><input class="search" id="'+id+'" value="'+attr(value)+'" maxlength="500" '+extra+'></label>';
const orderSelect=(id,label,options,value='')=>'<label class="catalog-option" for="'+id+'"><strong>'+esc(label)+'</strong><select id="'+id+'" class="search">'+options.map(([k,v])=>'<option value="'+attr(k)+'"'+(k===value?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const orderVal=id=>String(el(id)?.value??'').trim();
const orderErr=message=>{el('order-error').textContent=message;};
const orderErrorMarkup='<p id="order-error" class="error" role="alert"></p>';
const orderAmount=(id,label,v)=>orderField(id,label,orderInputMoney(v),'inputmode="decimal" placeholder="Unknown"');
const orderStoreOptions=()=>[['','Choose retailer'],...orderDraft.retailers.map(r=>[r.id,r.name])];
const orderBasis=[['unknown','Unknown'],['before','Before discount'],['after','After discount']];
const guardOrder=()=>state.mode==='own'&&!state.shopExample&&state.tab==='Shop'&&state.orderPlanOpen;
function openOrderPlan(){if(state.mode==='own'&&!state.shopExample){state.orderPlanOpen=true;render({reset:true});}}
function orderSettings(){
 if(!guardOrder())return;
 openSheet('Order settings','<p class="sub">Consolidated plans use at most two stores. Single store uses only the retailer you select.</p>'+
 orderSelect('order-mode','Shopping mode',[['consolidated','Consolidated · up to two stores'],['single','Single store']],orderDraft.mode)+
 orderSelect('order-single','Retailer for single-store mode',orderStoreOptions(),orderDraft.storeId)+
 orderAmount('order-budget','Total budget (USD, including shipping and tax)',orderDraft.budget)+orderErrorMarkup+btn('Apply settings','saveOrderSettings','','btn primary','check'));
}
function saveOrderSettings(){
 if(!guardOrder())return;
 try{
  const mode=orderVal('order-mode'),storeId=orderVal('order-single'),budget=orderParseMoney(orderVal('order-budget'));
  if(!['consolidated','single'].includes(mode)||budget===null)throw Error('Enter a total budget and select a mode.');
  if(mode==='single'&&!orderStore(storeId))throw Error('Add a retailer first, then select that retailer.');
  Object.assign(orderDraft,{mode,storeId:mode==='single'?storeId:'',budget});refreshAfterModal();
 }catch(e){orderErr(e.message);}
}
function orderRetailerEditor(id=''){
 if(!guardOrder())return;
 const r=id?orderStore(id):null;if(id&&!r)return;
 openSheet(r?'Edit retailer terms':'Add retailer','<p class="sub">Use one retailer record for every URL, alias and product from the same store. Values are manually observed, not retrieved by this app. Blank amounts mean unknown; enter 0 only if confirmed.</p>'+
 orderField('retailer-name','Canonical retailer name',r?.name||'','maxlength="100"')+
 orderAmount('retailer-min','Minimum merchandise order ($)',r?.minimum)+
 orderSelect('retailer-min-basis','Minimum order subtotal basis',orderBasis,r?.minimumBasis||'unknown')+
 orderAmount('retailer-discount','Confirmed eligible order discount ($; 0 = none)',r?.discount)+
 orderAmount('retailer-discount-min','Discount minimum subtotal ($; 0 = no minimum)',r?.discountMinimum)+
 orderSelect('retailer-shipping','Shipping policy',[['unknown','Unknown'],['flat','Flat fee / confirmed free'],['threshold','Free at threshold, otherwise fee']],r?.shippingMode||'unknown')+
 orderAmount('retailer-fee','Shipping fee below threshold / flat fee ($)',r?.shippingFee)+
 orderAmount('retailer-threshold','Free-shipping threshold ($)',r?.freeThreshold)+
 orderSelect('retailer-shipping-basis','Free-shipping subtotal basis',orderBasis,r?.shippingBasis||'unknown')+
 orderSelect('retailer-tax','Tax',[['unknown','Unknown'],['estimate','Estimated percentage'],['exempt','Confirmed no tax']],r?.taxMode||'unknown')+
 orderField('retailer-tax-rate','Estimated tax percent (e.g. 8.25)',orderInputMoney(r?.taxBps),'inputmode="decimal"')+
 orderSelect('retailer-tax-shipping','Shipping included in taxable base',[['','Unknown'],['yes','Yes'],['no','No']],r?.taxMode==='estimate'?(r.taxShipping?'yes':'no'):'')+
 orderField('retailer-note','Terms / eligibility / expiration notes (optional)',r?.note||'')+
 '<p class="caption">Saving records these terms as observed now. Confirm promotions are applicable and refresh changed terms before relying on a plan.</p>'+orderErrorMarkup+
 btn('Save retailer terms','saveOrderRetailer',id,'btn primary','check'));
}
function saveOrderRetailer(id=''){
 if(!guardOrder())return;
 try{
  const existing=orderStore(id),name=orderVal('retailer-name'),key=WardrobeOrderPlanner.retailerKey(name);
  if(id&&!existing)throw Error('Retailer no longer exists.');
  if(!key||name.length>100||orderDraft.retailers.some(r=>r.id!==id&&WardrobeOrderPlanner.retailerKey(r.name)===key))throw Error('Use an existing retailer for the same store, or enter a unique name.');
  if(!existing&&orderDraft.retailers.length>=15)throw Error('At most 15 retailer records in this draft.');
  const taxMode=orderVal('retailer-tax'),taxBps=orderParseMoney(orderVal('retailer-tax-rate')),taxShipping=orderVal('retailer-tax-shipping');
  if(taxMode==='estimate'&&(taxBps===null||taxBps>10000||!['yes','no'].includes(taxShipping)))throw Error('Enter a valid tax estimate and confirm its shipping basis, or choose Unknown tax.');
  const r={id:existing?.id||W.uid(),name,currency:orderCurrency,observedAt:new Date().toISOString(),source:'owner-entered',
   minimum:orderParseMoney(orderVal('retailer-min')),minimumBasis:orderVal('retailer-min-basis'),
   discount:orderParseMoney(orderVal('retailer-discount')),discountMinimum:orderParseMoney(orderVal('retailer-discount-min')),
   shippingMode:orderVal('retailer-shipping'),shippingFee:orderParseMoney(orderVal('retailer-fee')),freeThreshold:orderParseMoney(orderVal('retailer-threshold')),shippingBasis:orderVal('retailer-shipping-basis'),
   taxMode,taxBps:taxMode==='estimate'?taxBps:null,taxShipping:taxShipping==='yes',note:orderVal('retailer-note')};
  if(!WardrobeOrderPlanner.validTerms(r))throw Error('Review the retailer terms.');
  orderDraft.retailers=existing?orderDraft.retailers.map(x=>x.id===id?r:x):[...orderDraft.retailers,r];refreshAfterModal();
 }catch(e){orderErr(e.message);}
}
function orderOfferEditor(id='',targetId=''){
 if(!guardOrder())return;
 const o=id?orderOffer(id):null;if(id&&!o)return;
 const ts=orderTargets();if(!orderDraft.retailers.length)return orderRetailerEditor();
 if(!ts.length&&!o){toast('No currently justified targets to link an offer to.');return;}
 const targetOptions=[['','Choose a justified reference'],...ts.map(t=>[t.id,t.target.name+' · '+shopKind(t)])];
 if(o&&!ts.some(t=>t.id===o.targetId))targetOptions.push([o.targetId,'Former target · no longer justified']);
 openSheet(o?'Edit observed offer':'Add observed offer','<p class="sub">Enter a real offer you found. No price, stock, fit or product details are checked automatically. Use the same retailer record for all its products. Reference images are not product photos.</p>'+
 orderSelect('offer-target','Checked wardrobe target',targetOptions,o?.targetId||targetId)+'<div id="offer-target-detail">'+orderTargetDetail(o?.targetId||targetId)+'</div>'+
 orderSelect('offer-retailer','Retailer',orderStoreOptions(),o?.retailerId||'')+
 orderField('offer-name','Product title / description',o?.name||'')+
 orderField('offer-url','Product URL (optional; not fetched)',o?.url||'','inputmode="url"')+
 orderField('offer-variant','Exact color / variant',o?.variant||'')+
 orderAmount('offer-price','Observed price ($ before order discount)',o?.price)+
 orderField('offer-desired-size','Your desired size for this brand / style',o?.desiredSize||'','placeholder="e.g. waist × inseam"')+
 orderField('offer-size','Listed size (include length)',o?.size||'')+
 orderSelect('offer-stock','Availability of this exact variant',[['unknown','Unknown'],['available','Observed available'],['unavailable','Observed unavailable']],o?.stock||'unknown')+
 orderSelect('offer-fit','Size / fit evidence',[['unknown','Unknown'],['confirmed','Confirmed expected size'],['mismatch','Not suitable'],['override','Explicit size override']],o?.fit||'unknown')+
 orderField('offer-fit-note','Fit notes / override explanation',o?.fitNote||'')+
 '<label class="order-check"><input type="checkbox" id="offer-checked"> I compared the offer to the selected target’s type, cut, color and construction; it matches that description.</label>'+
 '<p class="caption">Stock and size evidence apply only to your recorded variant. An unavailable or mismatched offer for an unfilled need keeps its replacement at that retailer until you explicitly allow other stores. Saving records your observation now; it does not establish live stock or fit.</p>'+orderErrorMarkup+
 btn('Save observed offer','saveOrderOffer',id,'btn primary','check'));
}
function orderTargetDetail(id){
 const t=orderTarget(id);
 return t?'<div class="choice reference-summary">'+art({name:'Illustrated reference: '+t.target.name,art:t.target.previewArt||t.target.asset,color:titleCase(t.target.color)})+'<div class="stack"><strong>'+esc(t.target.name)+'</strong><span class="caption">Reference only · '+esc(t.cues)+'</span></div></div>':'<p class="caption">Choose a currently justified target to compare.</p>';
}
function orderTargetChanged(){
 if(!guardOrder())return;
 const detail=el('offer-target-detail'),check=el('offer-checked');
 if(detail)detail.innerHTML=orderTargetDetail(orderVal('offer-target'));if(check)check.checked=false;
}
function orderOfferTarget(id){orderOfferEditor('',id);}
function saveOrderOffer(id=''){
 if(!guardOrder())return;
 try{
  const existing=orderOffer(id),targetId=orderVal('offer-target'),retailerId=orderVal('offer-retailer'),target=orderTarget(targetId);
  if(id&&!existing)throw Error('Offer no longer exists.');
  if(!target||!orderStore(retailerId))throw Error('Choose a currently justified target and retailer.');
  const name=orderVal('offer-name'),variant=orderVal('offer-variant'),url=orderVal('offer-url'),fit=orderVal('offer-fit'),fitNote=orderVal('offer-fit-note'),stock=orderVal('offer-stock');
  if(!name||!variant)throw Error('Enter the product description and exact color / variant.');
  const desiredSize=orderVal('offer-desired-size'),size=orderVal('offer-size');
  if(fit==='override'&&!fitNote)throw Error('Explain why you explicitly accept this size override.');
  if(fit==='confirmed'&&(!desiredSize||!size||WardrobeOrderPlanner.sizeKey(size)!==WardrobeOrderPlanner.sizeKey(desiredSize)))throw Error('Confirmed size must match the desired exact size, including length; use unknown/mismatch or explain an override.');
  if(!['unknown','available','unavailable'].includes(stock)||!['unknown','confirmed','mismatch','override'].includes(fit))throw Error('Review stock and size status.');
  let productKey=name;
  if(url){let u;try{u=new URL(url);}catch{throw Error('Enter a complete HTTPS or HTTP product URL, or leave blank.');}if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('Use an ordinary product URL without credentials.');productKey=u.hostname+u.pathname.replace(/\/$/,'');}
  if(!existing&&orderDraft.offers.length>=30)throw Error('At most 30 offers per draft.');
  const o={id:existing?.id||W.uid(),targetId,retailerId,name,url,productKey,variant,price:orderParseMoney(orderVal('offer-price')),currency:orderCurrency,desiredSize,size,stock,fit,fitNote,checkedTarget:!!el('offer-checked')?.checked,observedAt:new Date().toISOString(),source:'owner-entered'};
  const current=orderResult(),selected=current.plan?.offers.some(x=>x.id===id)||current.conditional?.offers.some(x=>x.id===id);
  // Editing a selected offer into an unavailable or mismatched variant
  // constrains the replacement to its original retailer. Locks stay explicit.
  if(existing&&selected&&(o.stock!=='available'||!['confirmed','override'].includes(o.fit)||!o.checkedTarget)){
   const oldTarget=orderTarget(existing.targetId);if(oldTarget)orderDraft.sameStore[oldTarget.target.role]=existing.retailerId;
  }
  // The first unavailable/wrong-size offer for an unfilled need also
  // establishes a retailer-specific replacement request. Do not override an
  // existing request or a useful already-selected offer in that category.
  const role=target.target.role;
  const hasChosen=[...(current.plan?.offers||[]),...(current.conditional?.offers||[])].some(x=>orderTarget(x.targetId)?.target.role===role&&x.id!==id);
  if((o.stock==='unavailable'||o.fit==='mismatch')&&!hasChosen&&!Object.hasOwn(orderDraft.sameStore,role))orderDraft.sameStore[role]=retailerId;
  orderDraft.offers=existing?orderDraft.offers.map(x=>x.id===id?o:x):[...orderDraft.offers,o];refreshAfterModal();
 }catch(e){orderErr(e.message);}
}
function orderLock(id){
 if(!guardOrder()||!orderOffer(id))return;
 const r=orderResult(),chosen=r.plan?.offers.some(o=>o.id===id)||r.conditional?.offers.some(o=>o.id===id);
 if(orderDraft.locks.includes(id))orderDraft.locks=orderDraft.locks.filter(x=>x!==id);
 else if(chosen)orderDraft.locks.push(id);else return;
 render();
}
function orderReplace(id){
 if(!guardOrder()||orderDraft.locks.includes(id))return;
 const o=orderOffer(id),t=o&&orderTarget(o.targetId);if(!t)return;
 orderDraft.sameStore[t.target.role]=o.retailerId;
 if(!orderDraft.excludedIds.includes(id))orderDraft.excludedIds.push(id);
 render();
}
function orderInclude(id){if(!guardOrder())return;orderDraft.excludedIds=orderDraft.excludedIds.filter(x=>x!==id);render();}
function orderAllowOther(role){if(!guardOrder()||!Object.hasOwn(orderDraft.sameStore,role))return;delete orderDraft.sameStore[role];render();}
function orderRemove(id){
 if(!guardOrder())return;
 orderDraft.offers=orderDraft.offers.filter(x=>x.id!==id);orderDraft.locks=orderDraft.locks.filter(x=>x!==id);orderDraft.excludedIds=orderDraft.excludedIds.filter(x=>x!==id);render();
}
function orderClear(){if(guardOrder())openSheet('Discard order draft?','<p>This removes only the current session’s shopping offers and terms. Your closet and looks stay unchanged.</p>'+btn('Keep draft','close','','btn')+btn('Discard draft','orderClearConfirm','','btn danger'));}
function orderClearConfirm(){if(guardOrder()){orderDraft=orderBlank();refreshAfterModal();}}
function orderCostLine(label,amount){return '<div class="row between order-cost"><span>'+esc(label)+'</span><strong>'+esc(orderMoney(amount))+'</strong></div>';}
function orderOfferCard(o,{chosen=false}={}){
 const t=orderTarget(o.targetId),locked=orderDraft.locks.includes(o.id);
 return '<article class="order-card stack"><div class="row order-offer-head">'+(t?art({name:'Illustrated reference: '+t.target.name,art:t.target.previewArt||t.target.asset,color:titleCase(t.target.color)}):'')+
 '<div class="stack" style="gap:4px;min-width:0"><h3>'+esc(o.name)+'</h3><span class="caption">'+esc(o.variant+' · '+(o.size||'Size unknown')+' · '+orderMoney(o.price))+'</span>'+(t?'<span class="caption">Reference illustration · '+esc(t.target.name)+'</span>':'<span class="caption">Former target · needs review</span>')+'</div></div>'+
 (t?'<p class="caption">'+esc(shopExplanation(t))+'</p>':'')+
 '<p class="caption">'+esc((o.stock==='available'?'Observed available':o.stock==='unavailable'?'Observed unavailable':'Stock unknown')+' · '+(o.fit==='override'?'Explicit size override: '+o.fitNote:o.fit==='confirmed'?'Expected size recorded':o.fit==='mismatch'?'Size mismatch':'Fit unconfirmed')+' · '+orderDate(o.observedAt))+'</p>'+
 (o.url?'<p class="caption order-wrap">'+esc(o.url)+'</p>'+btn('Copy listing URL','orderCopyUrl',o.id,'textbtn','copy'):'')+
 '<div class="row wrap order-actions">'+btn('Edit','orderOfferEditor',o.id,'btn')+(chosen||locked?btn(locked?'Unlock':'Lock','orderLock',o.id,'btn',locked?'unlock':'lock','aria-pressed="'+locked+'"'):'')+
 (chosen||t&&(o.stock==='unavailable'||o.fit==='mismatch')&&!orderDraft.excludedIds.includes(o.id)?btn('Replace at same store','orderReplace',o.id,'btn','',''+(locked?'disabled':'')):'')+
 (orderDraft.excludedIds.includes(o.id)?btn('Consider again','orderInclude',o.id,'btn'):'')+
 btn('Remove','orderRemove',o.id,'textbtn')+'</div></article>';
}
function orderBasket(plan,provisional=false){
 if(!plan)return '';
 return '<div class="stack order-result"><h2 class="serif">'+(provisional?'Conditional plan · cost incomplete':'Suggested order plan')+'</h2>'+
 '<p class="caption">'+plan.offers.length+' distinct '+(plan.offers.length===1?'need':'needs')+' · '+plan.orders.length+' '+(plan.orders.length===1?'retailer':'retailers')+' · '+(plan.status==='known'?'Recorded total (recheck before ordering)':plan.status==='estimated'?'Estimated total · not guaranteed':'Cost / eligibility unconfirmed · not a payable basket')+'</p>'+
 plan.orders.map(group=>'<div class="order-card stack"><h3>'+esc(orderStore(group.retailerId)?.name||'Retailer')+'</h3>'+group.offers.map(o=>orderOfferCard(o,{chosen:true})).join('')+
 orderCostLine('Merchandise',group.subtotal)+orderCostLine('Discount applied',group.discount)+orderCostLine('Shipping',group.shipping)+orderCostLine('Tax',group.tax)+
 orderCostLine('Order total',group.total)+(group.unknown.length?'<p class="caption">Unknown: '+esc(group.unknown.join(', '))+'</p>':'')+(group.minimumStatus==='unknown'?'<p class="caption">Order minimum not confirmed.</p>':'')+'</div>').join('')+
 orderCostLine('Combined total',plan.total)+(plan.remaining!==null?orderCostLine(plan.status==='estimated'?'Estimated budget remaining':'Recorded budget remaining',plan.remaining):'<p class="caption">Budget cannot be confirmed while terms or costs are unknown.</p>')+'</div>';
}
function orderPlanPage(){
 const ts=orderTargets(),result=orderResult(),chosen=[...(result.plan?.offers||[]),...(result.conditional?.offers||[])],selected=new Set(chosen.map(o=>o.id));
 const reviewReason=o=>result.excluded.find(x=>x.id===o.id)?.reason||(chosen.some(x=>WardrobeOrderPlanner.sameProduct(x,o))?'Possible duplicate listing of a selected offer; one product cannot fill two needs.':'Not selected under current plan');
 return '<section class="page"><div class="page-head stack">'+btn('Back to shopping targets','orderBack','','textbtn','back')+'<h1 class="serif">Plan an order</h1><p class="sub">'+esc(state.shopIntent)+' · session draft, not saved or purchased</p></div>'+
 '<div class="pad stack order-page">'+btn((orderDraft.mode==='consolidated'?'Consolidated · up to two stores':'Single store · '+(orderStore(orderDraft.storeId)?.name||'choose retailer'))+' · '+orderMoney(orderDraft.budget),'orderSettings','','btn','down')+
 '<h2 class="serif">Retailers</h2>'+orderDraft.retailers.map(r=>'<div class="order-card stack"><div class="row between"><strong>'+esc(r.name)+'</strong>'+btn('Edit terms','orderRetailerEditor',r.id,'textbtn')+'</div><span class="caption">Manually observed '+esc(orderDate(r.observedAt))+'</span>'+(r.note?'<p class="caption">'+esc(r.note)+'</p>':'')+'</div>').join('')+btn('Add retailer','orderRetailerEditor','','btn','plus')+
 '<details class="stack" '+(!orderDraft.offers.length?'open':'')+'><summary class="strong" style="min-height:44px;padding:10px 0">Wardrobe targets · '+ts.length+'</summary><p class="caption">Alternatives in each category fill one need; at most three distinct categories per order plan. Each target was checked separately against owned clothing; the basket is not a promised complete outfit. Add only listings you actually find.</p>'+
 (ts.length?ts.map(t=>'<div class="choice reference-summary order-target">'+art({name:'Illustrated reference: '+t.target.name,art:t.target.previewArt||t.target.asset,color:titleCase(t.target.color)})+'<div class="stack" style="min-width:0;flex:1"><strong>'+esc(t.target.name)+'</strong><p class="caption">'+esc(shopKind(t)+' · '+shopEvidence(t)+' · '+t.cues)+'</p>'+btn('Add offer','orderOfferTarget',t.id,'btn','plus',orderDraft.retailers.length?'':'disabled')+'</div></div>').join(''):'<p class="caption">No currently justified target. Review Closet or change shopping occasion in Shop.</p>')+'</details>'+
 (Object.entries(orderDraft.sameStore).map(([role,storeId])=>'<div class="notice">Replacement for '+esc(role)+' stays at '+esc(orderStore(storeId)?.name||'selected retailer')+'. '+btn('Allow other stores','orderAllowOther',role,'textbtn')+'</div>').join(''))+
 (result.error?'<p class="caption" role="status">'+esc(result.error)+'</p>':'')+
 orderBasket(result.plan)+orderBasket(result.conditional,true)+
 (!result.error&&!result.plan&&!result.conditional?'<p class="notice">No suitable basket under these constraints. Add a checked offer or review size, availability, budget and store terms.</p>':'')+
 (result.unfilled.length?'<p class="caption">Unfilled needs: '+esc(result.unfilled.map(C.label).join(', '))+'. No store or size rule was relaxed.</p>':'')+
 '<h2 class="serif">Offers to review</h2>'+
 (orderDraft.offers.filter(o=>!selected.has(o.id)).map(o=>'<div class="stack"><span class="caption">'+esc(orderStore(o.retailerId)?.name||'Retailer')+' · '+esc(reviewReason(o))+'</span>'+orderOfferCard(o)+'</div>').join('')||'<p class="caption">No additional offers.</p>')+
 (orderDraft.offers.length?btn('Add another observed offer','orderOfferEditor','','btn','plus'):'')+btn('Discard order draft','orderClear','','textbtn')+
 '<p class="caption">No live retailer data, no checkout and no ownership changes. All terms, prices, stock and fit are manually recorded; verify at the retailer.</p></div></section>';
}
const orderActions={orderOpen:openOrderPlan,orderBack:()=>{state.orderPlanOpen=false;render({reset:true});},orderSettings,saveOrderSettings,orderRetailerEditor,saveOrderRetailer,orderOfferEditor,orderOfferTarget,saveOrderOffer,orderLock,orderReplace,orderInclude,orderAllowOther,orderRemove,orderClear,orderClearConfirm,orderCopyUrl:id=>{if(guardOrder()&&orderOffer(id)?.url)copyPhrase(orderOffer(id).url);}};
