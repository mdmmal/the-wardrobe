/* Synthetic QA against the real app, isolated from the real closet database. */
(async()=>{
 const logEl=document.querySelector('pre'),frame=document.querySelector('iframe'),log=s=>logEl.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+9000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run=crypto.randomUUID?.()||String(Date.now()),name='wardrobe-v1-intake-qa-'+run;
 const doc=()=>frame.contentDocument;
 const b=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const x=b(a,v);if(!x||x.disabled)throw Error('Missing or disabled action '+a+' '+v);x.click();};
 const main=()=>doc().getElementById('main').textContent,sheet=()=>doc().getElementById('sheet').textContent;
 const ready=()=>wait(()=>doc()?.getElementById('main')&&b('nav','Shop')&&!main().includes('Opening your closet'),'boot');
 const open=async()=>{frame.src='qa-app.html?run='+encodeURIComponent(run)+'&refresh='+Date.now();await ready();};
 const select=(a,v)=>{click(a);click(a==='shopCat'?'setShopCat':'setShopIntent',v);};
 const read=async()=>{const s=await LocalStore.open({name});try{return await s.load();}finally{s.close();}};
 const replace=async(change)=>{frame.src='about:blank';await pause(200);const s=await LocalStore.open({name});try{const r=await s.load();change(r.data);await s.save(r.revision,r.data);}finally{s.close();}await open();click('nav','Shop');};
 try{
  await open();click('nav','Shop');
  ok(main().includes('No justified target')&&main().includes('Add your own clothes first')&&!b('copyTarget','loafer'),'empty real closet abstains');
  click('manualShop');ok(sheet().includes('not a wardrobe recommendation')&&doc().getElementById('manualphrase'),'manual search available during abstention');click('close');
  click('shopExample');ok(main().includes('Not your actual closet')&&!b('copyTarget','loafer'),'sample explicitly isolated');
  select('shopCat','Tops');ok(main().includes('No example in this category')&&b('shopExampleOff'),'sample empty category can return to real targets');click('shopExampleOff');
  ok(main().includes('No justified target'),'return to own workspace');
  const photo=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=')).blob();
  const fixtures=Wardrobe.demo().filter(g=>['tee','denim','runner','loafer'].includes(g.asset)).map(g=>({...g,id:'qa-'+g.asset,name:'QA '+g.name,asset:null,provenance:'owned',photo}));
  await replace(d=>{d.items=fixtures.filter(g=>g.id!=='qa-loafer');});
  ok(main().includes('already have a rule-compatible outfit')&&!b('copyTarget','runner'),'everyday has no purchase justification');
  select('shopIntent','Elevated casual');
  ok(main().includes('Potential occasion gap')&&main().includes('QA Ecru heavyweight tee')&&main().includes('QA Washed charcoal jeans')&&b('copyTarget','loafer'),'real occasion gap with named owned complement evidence');
  ok(doc().querySelector('.target-img .source-tag').textContent.includes('not owned')&&doc().querySelector('.target-img img').src.startsWith('data:image/'),'target image explicitly hypothetical');
  ok(doc().querySelectorAll('.shop-grid img[src^="blob:"]').length===2&&doc().querySelector('.shop-grid .target').textContent.includes('illustration'),'outfit contains two original owned photos and one target illustration');
  click('whyTarget','loafer');ok(sheet().includes('men dark brown chunky penny loafers')&&sheet().includes('not proof you need it'),'actual checked search phrase and reasons');click('close');
  click('compareTarget','loafer');ok(frame.contentWindow.getComputedStyle(doc().querySelector('#sheet .shop-grid')).display==='grid'&&doc().querySelector('#sheet .shop-grid .art').getBoundingClientRect().width<150,'comparison uses compact garment grid at 390px');ok(sheet().includes('QA Cream retro runners')&&sheet().includes('Everyday')&&sheet().includes('not necessarily this shopping occasion'),'comparison preserves complements and honestly labels different occasion');click('close');
  // Shop-specific occasion must not modify Style's current outfit or intent.
  click('nav','Style');ok(b('intent').textContent.includes('Everyday'),'Shop occasion independent of Style');click('nav','Shop');
  const before=await read();ok(before.data.items.length===3&&before.data.looks.length===0&&before.data.worn.length===0,'no target persisted or worn by recommendation and comparison');
  select('shopIntent','Everyday');select('shopCat','Layers');
  ok(main().includes('Optional styling addition')&&main().includes('already works without it')&&b('compareTarget','jacket'),'optional layer not described as necessary');
  click('compareTarget','jacket');ok(sheet().includes('without the optional addition')&&doc().querySelectorAll('#sheet .shop-grid').length===2,'optional comparison with complete owned base');click('close');
  await replace(d=>d.items.push({...fixtures.find(g=>g.id==='qa-loafer'),available:false}));
  select('shopIntent','Elevated casual');ok(main().includes('No justified target')&&!b('copyTarget','loafer'),'unavailable duplicate still suppresses purchase');
  await replace(d=>{d.items=d.items.filter(g=>g.id!=='qa-loafer');d.items.find(g=>g.role==='shoe').lanes=[];});
  select('shopIntent','Elevated casual');ok(main().includes('Review the missing')&&!b('copyTarget','loafer'),'incomplete category metadata abstains');
  await replace(d=>{d.items=d.items.filter(g=>g.role!=='top');});
  select('shopIntent','Elevated casual');ok(main().includes('details for available tops')&&!b('copyTarget','loafer'),'missing required complement explains abstention');
  // End on supported state, so the actual phone-size target can be inspected.
  await replace(d=>{d.items=fixtures.filter(g=>g.id!=='qa-loafer');});select('shopIntent','Elevated casual');
  // Typed catalog targets and an in-store described piece (no image invented).
  await replace(d=>{d.items=fixtures.filter(g=>g.id!=='qa-loafer').map(g=>({...g,details:{subtype:{top:'tee',bottom:'jeans',shoe:'sneaker'}[g.role]}}));});
  select('shopIntent','Elevated casual');
  ok(b('copyTarget','F09')&&main().includes('Alternatives to explore, not a shopping list'),'typed references expand the original six templates');
  click('foundShop');click('checkFound');ok(doc().getElementById('found-error').textContent.includes('Choose a type'),'found-piece validation stays in sheet');
  for(const [id,v] of [['found-type','loafer'],['found-color','black'],['found-cut','regular']])doc().getElementById(id).value=v;
  click('checkFound');ok(sheet().includes('Found piece · described')&&sheet().includes('No item or photo recorded'),'found piece is explicitly hypothetical and not an illustration');
  click('foundShop');
  for(const [id,v] of [['found-type','sneaker'],['found-color','navy'],['found-cut','regular']])doc().getElementById(id).value=v;
  click('checkFound');ok(sheet().includes('Record sneaker height')&&!sheet().includes('Found piece · described'),'refined found sneaker height is not assumed');
  click('foundShop'); // result sheet has Check another piece
  for(const [id,v] of [['found-type','sneaker'],['found-color','cream'],['found-cut','regular']])doc().getElementById(id).value=v;
  click('checkFound');ok(sheet().includes('Check your existing pieces')&&sheet().includes('QA Cream retro runners'),'near-duplicate found piece flags actual owned item');click('close');
  // Actual contextual order controls using synthetic manual evidence only.
  click('orderOpen');ok(main().includes('Plan an order')&&main().includes('session draft'),'order planner stays within Shop and is session-local');
  click('orderRetailerEditor');
  const fill=values=>{for(const [id,v] of Object.entries(values)){const e=doc().getElementById(id);if(!e)throw Error('Missing order field '+id);e.value=v;}};
  fill({'retailer-name':'Synthetic Store','retailer-min':'0','retailer-min-basis':'before','retailer-discount':'0','retailer-discount-min':'0','retailer-shipping':'threshold','retailer-fee':'8','retailer-threshold':'75','retailer-shipping-basis':'after','retailer-tax':'exempt','retailer-tax-rate':'','retailer-tax-shipping':''});
  click('saveOrderRetailer');const rid=doc().querySelector('[data-act="orderRetailerEditor"][data-val]:not([data-val=""])').dataset.val;
  click('orderSettings');fill({'order-mode':'single','order-single':rid,'order-budget':'100'});click('saveOrderSettings');
  ok(main().includes('Single store · Synthetic Store'),'single-store constraint explicitly recorded');
  click('orderOfferTarget','F09');fill({'offer-target':'F09','offer-retailer':rid,'offer-name':'Synthetic loafers','offer-url':'','offer-variant':'Black','offer-price':'45','offer-desired-size':'10','offer-size':'10','offer-stock':'available','offer-fit':'confirmed','offer-fit-note':''});
  doc().getElementById('offer-checked').checked=true;click('saveOrderOffer');
  ok(main().includes('Suggested order plan')&&main().includes('$53.00')&&main().includes('Recorded budget remaining'),'observed offer produces grouped merchandise, shipping and total');
  const lock=doc().querySelector('[data-act="orderLock"]');lock.click();ok(main().includes('Unlock'),'lock is explicit and reversible');
  click('orderLock',lock.dataset.val);click('orderReplace',lock.dataset.val);
  ok(main().includes('stays at Synthetic Store')&&main().includes('No suitable basket'),'same-store replacement abstains without another suitable variant');
  click('orderInclude',lock.dataset.val);ok(main().includes('Suggested order plan'),'explicit reconsider restores original offer');
  click('orderRetailerEditor',rid);fill({'retailer-min':'50','retailer-min-basis':'unknown'});click('saveOrderRetailer',rid);
  ok(main().includes('No suitable basket')&&!main().includes('Conditional plan · cost incomplete'),'provably unmet minimum rejects basket despite unknown before/after basis');
  click('orderRetailerEditor',rid);fill({'retailer-min':'0','retailer-shipping-basis':'unknown'});click('saveOrderRetailer',rid);
  ok(main().includes('Recorded budget remaining')&&main().includes('$53.00'),'shipping fee proven when both possible bases are below free-shipping threshold');

  ok(doc().documentElement.scrollWidth<=390,'order page at 390px has no document overflow');
  click('orderBack');ok(main().includes('Check a found piece'),'original category-first Shop remains accessible');
  click('orderOpen');
  // Session-only drafts disappear on actual reload.
  frame.contentWindow.location.reload();await pause(350);await ready();click('nav','Shop');click('orderOpen');
  ok(!main().includes('Synthetic loafers')&&!main().includes('Synthetic Store'),'reload clears all order data without local closet mutation');
  click('orderBack');
  const after=await read();ok(after.data.items.length===3&&after.data.looks.length===0&&after.data.worn.length===0,'typed targets and found checks never persist');
  log('ALL SHOP UI CHECKS PASSED');
 }catch(e){log('FAIL '+e.stack);}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};}
})();
