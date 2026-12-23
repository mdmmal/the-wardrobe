/* Isolated synthetic schema-1 database and actual bundled intake UI. */
(async()=>{
 const pre=document.querySelector('pre'),frame=document.querySelector('iframe');
 const log=s=>pre.textContent+=s+'\n',ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+12000;while(performance.now()<end){if(fn())return;await pause(25)}throw Error('Timed out: '+n);};
 const run=crypto.randomUUID(),name='wardrobe-v1-intake-qa-'+run,doc=()=>frame.contentDocument;
 const button=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const b=button(a,v);if(!b||b.disabled)throw Error('Missing or disabled action '+a+' '+v);b.click()};
 const main=()=>doc().getElementById('main').textContent,sheet=()=>doc().getElementById('sheet').textContent;
 const formReferenceSummary=()=>doc().getElementById('main').querySelector('.reference-summary');
 const ready=()=>wait(()=>doc()?.getElementById('main')&&button('nav','Closet')&&!main().includes('Opening your closet')&&!main().includes('could not be opened'),'boot');
 const idle=()=>wait(()=>doc().body.getAttribute('aria-busy')!=='true','idle');
 const bytes=async b=>String(new Uint8Array(await b.arrayBuffer()));
 const read=async()=>{const s=await LocalStore.open({name});try{return await s.load()}finally{s.close()}};
 const select=(key,v)=>{const el=doc().querySelector('[data-catalog-field="'+key+'"]');if(!el)throw Error('Missing '+key);el.value=v;el.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}))};
 const details=()=>{doc().getElementById('optional-details').open=true;};
 try{
  const c=document.createElement('canvas');c.width=192;c.height=288;const ctx=c.getContext('2d');ctx.scale(3,3);ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,64,96);ctx.fillStyle='#253a55';ctx.fillRect(16,12,32,72);
  const png=await new Promise(r=>c.toBlob(r,'image/png'));
  const old={...Wardrobe.empty(),schema:1};old.items=Wardrobe.demo().map(g=>({...g,id:'old-'+g.asset,provenance:'owned',photo:png,contentVersion:'old-'+g.asset}));
  old.looks=[Wardrobe.snapshot(old.items.slice(0,3),'everyday','Old saved look')];
  old.worn=[Wardrobe.snapshot(old.items.slice(0,3),'everyday','Old worn look',png)];
  const s=await LocalStore.open({name});s.close();
  await new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('state','readwrite');tx.objectStore('state').put({version:1,revision:7,data:old},'wardrobe');tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}}});
  const migrated=await read();ok(migrated.revision===7&&migrated.data.schema===3&&migrated.data.items.length===6&&migrated.data.looks.length===1&&migrated.data.worn.length===1,'existing on-disk schema-1 record loads without rewriting IDs or revision');
  frame.src='qa-app.html?run='+encodeURIComponent(run);await ready();click('nav','Closet');
  ok(doc().querySelectorAll('.tile').length===6,'old real-mode closet appears');
  click('add');click('formRole','shoes');click('formColor','White');
  const dt=new frame.contentWindow.DataTransfer();dt.items.add(new frame.contentWindow.File([png],'synthetic-shoe.png',{type:'image/png'}));
  const input=doc().getElementById('photo-input');input.files=dt.files;input.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));await idle();
  select('subtype','sneaker');details();click('formFit','Regular');click('editCatalogText','model');
  doc().getElementById('catalog-text').value='Nike Air Force 1 Low';click('applyCatalogText','model');
  click('suggestReferences');ok(sheet().includes('Recorded model: Nike Air Force 1 Low')&&!!button('formReference','F05')&&!button('formReference','F01')&&!formReferenceSummary(),'typed model suggestion is explicit and nonmutating');
  click('close');click('referencePicker');ok(sheet().includes('not owned clothing')&&!!button('formReference','F05'),'role/type filtered image-first reference choices explicitly not owned');
  click('formReference','F05');ok(main().includes('Reference only · not on-body artwork')&&formReferenceSummary()?.querySelector('img'),'selected visual reference clearly separated from original photo');
  click('savePiece');await idle();
  let d=(await read()).data;const item=d.items.find(g=>g.reference?.id==='F05');
  ok(d.schema===3&&d.items.length===7&&item?.asset===null&&item.details.model==='Nike Air Force 1 Low'&&await bytes(item.photo)===await bytes(png),'explicit reference saves original photo and model; no art mapping inferred');
  ok(d.looks[0].items.every(g=>g.id.startsWith('old-')&&g.asset)&&await bytes(d.worn[0].photo)===await bytes(png),'legacy historical equivalence and worn photo survive first write');
  frame.contentWindow.location.reload();await pause(350);await ready();click('nav','Closet');
  const search=doc().getElementById('search');search.value='Air Force';search.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
  ok(doc().querySelectorAll('.tile').length===1,'catalog model/reference text searchable after reload');
  click('item',item.id);click('editPiece',item.id);details();
  ok(!!formReferenceSummary(),'editing the saved garment restores its explicit reference in the active form');
  click('formFit','Wide');
  // The closed item sheet retains its markup. Only the currently visible
  // intake form may establish whether its reference was removed.
  ok(button('formFit','Wide').getAttribute('aria-pressed')==='true'&&!formReferenceSummary(),'changing cut invalidates current reference rather than silently remapping');
  click('savePiece');await idle();d=(await read()).data;
  ok(d.items.length===7&&d.items.find(g=>g.id===item.id).cut==='wide'&&d.items.find(g=>g.id===item.id).reference==null&&d.items.find(g=>g.id===item.id).asset===null&&await bytes(d.items.find(g=>g.id===item.id).photo)===await bytes(png),'edit retains same owned ID and clears stale mapping');
  click('add');click('formRole','top');click('formColor','Black');select('subtype','tee');details();
  click('suggestReferences');ok(sheet().includes('Type-only options')&&!!button('formReference','T01')&&!formReferenceSummary(),'minimal tee intake returns labelled type-only suggestions without claiming a match');
  click('close');click('formColor','White');details();click('formFit','Oversized');select('subtype','tee');
  click('referencePicker');click('formReference','T02');
  ok(formReferenceSummary()&&main().includes('Recorded garment details conflict with the selected reference')&&main().includes('Oversized')&&main().includes('Regular')&&!button('formArtLink'),'manually browsed conflicting cut remains reference-only; on-body confirmation unavailable');
  click('clearReference');
  ok(!main().includes('Recorded garment details conflict'),'removing reference clears conflict explanation');
  click('cancelAdd');if(button('discardAdd'))click('discardAdd');
  ok((await read()).data.items.length===7,'conflicting-reference draft did not write closet data');
  ok(doc().documentElement.scrollWidth<=390,'390px viewport no document overflow');
  // Seed a deliberately varied synthetic collection only after the original
  // intake/migration checks, then exercise actual facet controls and storage.
  const seedStore=await LocalStore.open({name});
  try{
   const r=await seedStore.load(),fixture=Wardrobe.clone(r.data),demo=Wardrobe.demo();
   const piece=(asset,id,patch)=>({...demo.find(g=>g.asset===asset),id,name:id,asset:null,provenance:'owned',photo:png,contentVersion:'facet-'+id,...patch});
   fixture.items.push(
    piece('tee','qa-linen-tee',{color:'white',cut:'regular',details:{subtype:'tee',material:'linen'}}),
    piece('tee','qa-cotton-polo',{color:'navy',cut:'relaxed',details:{subtype:'polo',material:'cotton'},available:false}),
    piece('runner','qa-reference-shoe',{color:'white',cut:'regular',details:{subtype:'sneaker',material:'leather'},reference:{id:'F05',version:'reference-1'}}),
    piece('runner','qa-historical-link',{color:'white',cut:'regular',details:{subtype:'sneaker',model:'  NIKE  AIR FORCE 1 LOW  '},reference:{id:'F05',version:'reference-1'},artLink:{packId:'a'.repeat(64),assetId:'f05-af1-white',assetVersion:1,poseId:Wardrobe.artPack.POSE.id,referenceId:'F05',color:'white'}}),
    piece('runner','qa-archived-shoe',{color:'white',cut:'regular',archived:true,details:{subtype:'sneaker',model:'Archived synthetic model'}})
   );await seedStore.save(r.revision,fixture);
  }finally{seedStore.close()}
  frame.contentWindow.location.reload();await pause(350);await ready();click('nav','Closet');
  const before=await read(),tileIds=()=>[...doc().querySelectorAll('#main [data-act="item"]')].map(g=>g.dataset.val);
  const facet=(key,val)=>{const e=doc().getElementById('closet-facet-'+key);if(!e||![...e.options].some(o=>o.value===val))throw Error('Missing facet option '+key+' '+val);e.value=val;e.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));};
  const exact=ids=>JSON.stringify(tileIds())===JSON.stringify(ids);
  ok(tileIds().length===11&&button('closetFilters'),'facets available in owned active closet without changing original category grid');
  button('closetFilters').focus();click('closetFilters');facet('subtype','tee');facet('material','linen');facet('cut','regular');facet('color','white');facet('availability','available');
  ok(doc().querySelector('#closet-facet-color-preview .palette-swatch')&&tileIds().length===11,'draft color swatch and combined controls do not apply before confirmation');
  click('applyClosetFacets');
  ok(exact(['qa-linen-tee'])&&button('closetFilters').textContent.includes('(5)'),'five intersecting recorded facets filter exact garment');
  ok(doc().activeElement?.dataset.act==='closetFilters','focus returns to the filter control after apply');
  click('closetFilters');facet('availability','unavailable');click('close');
  ok(exact(['qa-linen-tee']),'cancelling facet draft preserves applied results');
  click('closetFilters');facet('availability','unavailable');click('applyClosetFacets');
  ok(tileIds().length===0&&main().includes('No pieces match')&&button('clearClosetFilters'),'contradictory filters show honest empty result with clear action');
  click('clearClosetFilters');ok(tileIds().length===11&&!button('closetFilters').textContent.includes('('),'clear resets search, category and advanced facets');
  click('filter','shoes');click('closetFilters');
  const models=doc().getElementById('closet-facet-model');
  ok([...models.options].filter(o=>o.value==='model:nike air force 1 low').length===1&&![...models.options].some(o=>o.value==='model:archived synthetic model'),'recorded model choices normalize casing and space and exclude archived collection');
  facet('model','model:nike air force 1 low');click('applyClosetFacets');
  ok(tileIds().length===2&&tileIds().includes(item.id)&&tileIds().includes('qa-historical-link')&&!tileIds().includes('qa-reference-shoe'),'model facet never infers actual model from reference-only shoe');
  click('closetFilters');click('resetClosetFacetDraft');facet('mapping','reference');click('applyClosetFacets');
  ok(exact(['qa-reference-shoe'])&&main().includes('Reference only'),'reference-only filter distinct from registered or legacy equivalent');
  click('item','qa-reference-shoe');ok(sheet().includes('Original photo')&&sheet().includes('Reference only')&&sheet().includes('not mannequin-ready'),'details distinguish original photo and non-renderable reference');click('close');
  click('closetFilters');facet('mapping','review');click('applyClosetFacets');ok(exact(['qa-historical-link'])&&main().includes('Equivalent needs review'),'historical unavailable artwork link never marked confirmed');
  click('closetFilters');facet('mapping','mapped');click('applyClosetFacets');ok(tileIds().length===2&&tileIds().every(id=>id.startsWith('old-')),'confirmed mapping filter includes only explicit legacy equivalents in default build');
  click('filter','top');ok(tileIds().length===1&&tileIds()[0]==='old-tee','category change recomputes result while retaining mapping filter');
  click('clearClosetFilters');click('closetFilters');facet('availability','unavailable');click('applyClosetFacets');ok(exact(['qa-cotton-polo']),'availability facet excludes archived and available records');
  click('closetView','Archived');ok(exact(['qa-archived-shoe'])&&button('closetFilters').textContent==='Filters','archived collection clears active filters');
  click('closetFilters');ok(!doc().getElementById('closet-facet-availability'),'archived collection has no misleading availability choice');
  facet('model','model:archived synthetic model');frame.style.width='320px';await pause(100);
  const dialog=doc().getElementById('sheet');ok(dialog.scrollWidth<=dialog.clientWidth+2&&doc().documentElement.scrollWidth<=320,'filter dialog reflows at 320 CSS pixels');
  frame.style.width='390px';click('applyClosetFacets');ok(exact(['qa-archived-shoe']),'archive model filter uses archived records only');
  click('closetView','Active');const q=doc().getElementById('search');q.value='linen';q.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));click('closetFilters');facet('subtype','tee');click('applyClosetFacets');ok(exact(['qa-linen-tee']),'text search intersects recorded type facet');
  click('workspace');click('switch','sample');click('nav','Closet');ok(!button('closetFilters')&&tileIds().length===6,'sample closet remains isolated and retains original browse controls');
  click('workspace');click('switch','own');click('nav','Closet');ok(tileIds().length===11&&!button('closetFilters').textContent.includes('('),'workspace switch clears private session facets');
  const after=await read();
  const fp=async data=>{const out=[];const walk=async x=>{if(x instanceof Blob){out.push(await bytes(x));return;}if(x&&typeof x==='object')for(const k of Object.keys(x).sort())await walk(x[k]);};await walk(data);return JSON.stringify([data,out]);};
  ok(before.revision===after.revision&&await fp(before.data)===await fp(after.data),'all browse actions leave native record revision, metadata, original and historical bytes unchanged');
  log('ALL CATALOG UI CHECKS PASSED');
 }catch(e){log('FAIL '+String(e)+'\n'+(e?.stack||''))}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>indexedDB.deleteDatabase(name),300)}}
})();
