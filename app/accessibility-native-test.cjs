/* Isolated native browser regression, never an owner closet. Text stress is
 * synthetic CSS enlargement of computed font sizes, not OS/browser zoom. */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
async function runAccessibility(browser,server){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const page=await context.newPage(),steps=[],errors=[],measurements=[];
 page.on('pageerror',e=>errors.push(e.message));
 const pass=s=>steps.push('PASS '+s);
 const action=(a,v)=>page.locator('[data-act="'+a+'"]'+(v===undefined?'':'[data-val="'+v+'"]')+':visible').first();
 const focused=loc=>loc.evaluate(n=>document.activeElement===n);
 const activate=async loc=>{await loc.focus();await page.keyboard.press('Enter');};
 const ready=()=>page.waitForFunction(()=>!document.querySelector('#main').textContent.includes('Opening your closet')&&!document.querySelector('#main').textContent.includes('could not be opened'));
 const snapshot=()=>page.evaluate(async()=>{
  const s=await LocalStore.open();try{
   const r=await s.load();const hashes=[];
   for(const g of r.data.items){const bytes=await g.photo.arrayBuffer();hashes.push([g.id,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')]);}
   return {record:JSON.stringify(r),hashes};
  }finally{s.close();}
 });
 const scale=async factor=>page.evaluate(f=>{
  document.querySelector('#qa-text-scale')?.remove();
  for(const n of document.querySelectorAll('[data-qa-font]'))n.removeAttribute('data-qa-font');
  const nodes=[...document.querySelectorAll('body *')].filter(n=>n instanceof HTMLElement&&!['SCRIPT','STYLE','NOSCRIPT'].includes(n.tagName));
  const sizes=nodes.map(n=>parseFloat(getComputedStyle(n).fontSize));
  const original=parseFloat(getComputedStyle(document.querySelector('.brand')).fontSize);
  nodes.forEach((n,i)=>n.dataset.qaFont=String(sizes[i]));
  const style=document.createElement('style');style.id='qa-text-scale';
  style.textContent=[...new Set(sizes)].map(x=>'[data-qa-font="'+x+'"]{font-size:'+x*f+'px!important}').join('\n');document.head.append(style);
  return [original,parseFloat(getComputedStyle(document.querySelector('.brand')).fontSize)];
 },factor);
 const clearScale=()=>page.evaluate(()=>{document.querySelector('#qa-text-scale')?.remove();for(const n of document.querySelectorAll('[data-qa-font]'))n.removeAttribute('data-qa-font');});
 const inspect=async(label,width)=>{
  const [before,after]=await scale(2);assert.equal(after,before*2,'Computed brand text did not double');
  const m=await page.evaluate(()=>{
   const out={};
   for(const id of ['app','header','main','nav','sheet']){
    const n=document.getElementById(id),r=n.getBoundingClientRect();
    if(r.width)out[id]={client:n.clientWidth,scroll:n.scrollWidth,top:r.top,bottom:r.bottom,height:r.height};
   }
   return out;
  });
  for(const [id,n] of Object.entries(m))assert(n.scroll<=n.client+1,label+' '+id+' horizontal overflow '+JSON.stringify(n));
  if(m.nav)assert(m.main.bottom<=m.nav.top+1&&m.nav.bottom<=844+1,label+' obscured primary navigation');
  assert(m.main.height>0,label+' no vertical reading area');
  measurements.push({label,width,computedBrandFont:[before,after],regions:m});
  pass(label+' '+width+'px, actual computed text doubled, no horizontal region overflow');
  await clearScale();
 };
 const modal=async invoker=>{
  await activate(invoker);const sheet=page.locator('#sheet');await sheet.waitFor({state:'visible'});
  assert(await focused(sheet),'Sheet did not receive focus');
  assert(await page.evaluate(()=>['header','main','nav','toast'].every(id=>document.getElementById(id).inert)));
  const stops=()=>page.evaluate(()=>WardrobeFocus.tabStops(document.querySelector('#sheet')).map(n=>[n.id,n.dataset.act,n.dataset.val]));
  const active=()=>page.evaluate(()=>[document.activeElement.id,document.activeElement.dataset.act,document.activeElement.dataset.val]);
  // JSON serialization normalizes undefined slots from both page evaluations.
  const all=await stops();assert(all.length>1);
  await page.keyboard.press('Tab');assert.deepEqual(await active(),all[0]);
  await page.keyboard.press('Shift+Tab');assert.deepEqual(await active(),all.at(-1));
  await page.keyboard.press('Tab');assert.deepEqual(await active(),all[0]);
  await page.keyboard.press('Escape');assert(await focused(invoker),'Escape did not restore invoker focus');
  assert(await page.locator('#overlay').isHidden());assert(await page.evaluate(()=>['header','main','nav','toast'].every(id=>!document.getElementById(id).inert)));
 };
 let stage='seed';
 try{
  await page.goto(server.base+'/qa-app.html?run=a11y-'+crypto.randomUUID());await ready();
  stage='empty and example states';
  const empty=await snapshot();
  assert.equal(empty.hashes.length,0);
  for(const [tab,label] of [['Style','Your closet starts here.'],['Closet','Nothing in your active closet yet.'],['Shop','No justified target'],['Looks','Nothing saved yet.']]){
   await action('nav',tab).click();assert((await page.locator('#main').innerText()).includes(label),tab+' empty state');
   assert.equal(await page.locator('#main img').count(),0,tab+' used imagery as if owned');
   assert.equal(await action('nav',tab).getAttribute('aria-current'),'page');
  }
  pass('all four empty owned destinations retain honest action states and selected navigation');
  await action('workspace').click();await action('switch','sample').click();
  await action('nav','Style').click();await page.locator('.visual img.figure').evaluate(i=>i.decode());
  assert((await page.locator('.visual').innerText()).includes('Illustrated approximation'));
  await action('nav','Closet').click();assert.equal(await page.locator('.tile').count(),6);
  await action('workspace').click();await action('switch','own').click();
  assert((await page.locator('#main').innerText()).includes('Your closet starts here.'));
  assert.deepEqual(await snapshot(),empty);
  pass('sample artwork renders, six example pieces stay isolated, return to empty owned closet without record changes');
  stage='seed';

  await page.evaluate(async()=>{
   const s=await LocalStore.open();try{
    const r=await s.load(),c=document.createElement('canvas');c.width=64;c.height=96;
    const x=c.getContext('2d');x.fillStyle='#e9e2d5';x.fillRect(0,0,64,96);x.fillStyle='#545f49';x.fillRect(10,10,44,76);
    const photo=await new Promise(resolve=>c.toBlob(resolve,'image/png')),d=Wardrobe.empty();
    d.items=Wardrobe.demo().filter(g=>['tee','denim','runner'].includes(g.asset)).map(g=>({...g,id:'a11y-'+g.asset,name:'Synthetic '+g.name,asset:null,provenance:'owned',photo,contentVersion:'a11y-'+g.asset}));
    await s.save(r.revision,d);
   }finally{s.close();}
  });
  await page.reload();await ready();const initial=await snapshot();
  assert.equal(initial.hashes.length,3);
  stage='morning action hierarchy';
  await page.evaluate(()=>document.fonts.ready);
  await action('nav','Style').click();
  const morning=await page.evaluate(()=>{
   const main=document.getElementById('main'),wear=document.querySelector('[data-act="wear"]'),details=document.querySelector('[data-act="construction"]');
   const r=wear.getBoundingClientRect(),m=main.getBoundingClientRect();
   return {scrollTop:main.scrollTop,enabled:!wear.disabled,wearTop:r.top,wearBottom:r.bottom,mainTop:m.top,mainBottom:m.bottom,detailsTop:details.getBoundingClientRect().top};
  });
  assert(morning.scrollTop===0&&morning.enabled&&morning.wearTop>=morning.mainTop&&morning.wearBottom<=morning.mainBottom+1&&morning.wearBottom<=morning.detailsTop,'Morning action is clipped or obscured by optional details: '+JSON.stringify(morning));
  pass('default populated 390x844 Style exposes Wear this before optional details, without scrolling');
  stage='layout image failure';
  const firstPhoto=page.locator('.visual .flatlay img').first();
  await firstPhoto.evaluate(i=>i.src='data:image/png;base64,AA==');
  await page.locator('.visual .image-error').waitFor({state:'visible'});
  assert((await page.locator('.visual .image-error').innerText()).includes('Image unavailable'));
  await action('view','Mannequin').click();assert((await page.locator('.visual').innerText()).includes('Illustration unavailable'));
  await action('view','Layout').click();await page.locator('.visual .flatlay img').first().evaluate(i=>i.decode());
  assert.deepEqual(await snapshot(),initial);
  pass('fault-injected photo load failure and unsupported mannequin display honest fallback; returning to Layout restores decoded photos and unchanged record');

  stage='navigation and search';
  for(const tab of ['Style','Closet','Shop','Looks','Closet']){
   const nav=action('nav',tab);await activate(nav);assert(await focused(nav));assert.equal(await nav.getAttribute('aria-current'),'page');
  }
  pass('real Enter navigation across all four tabs retains current-page focus');
  const search=page.locator('#search:visible');await search.focus();await page.keyboard.type('Synthetic');assert.equal(await search.inputValue(),'Synthetic');assert(await focused(search));assert.equal(await page.locator('.tile').count(),3);await page.keyboard.press('ControlOrMeta+A');await page.keyboard.press('Backspace');
  assert.equal(await search.inputValue(),'');pass('search remains focused through per-keystroke rerender and clearing');
  stage='dialog keyboard';
  await modal(action('closetFilters'));pass('filter sheet initial focus, inert background, forward/reverse tab wrap, Escape return');
  await modal(action('settings'));pass('settings sheet initial focus, inert background, forward/reverse tab wrap, Escape return');
  stage='garment type focus';
  await activate(action('add'));await activate(action('formRole','top'));
  const subtype=page.locator('[data-catalog-field="subtype"]');await subtype.focus();
  // Chromium headless dispatches the real keyboard native select change.
  // For a different engine, use its native select action while focused;
  // don't assume operating-system dropdown keyboard conventions.
  if(browser.browserType().name()==='chromium'){
   await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
  }else await subtype.selectOption({index:1});
  assert.notEqual(await subtype.inputValue(),'');assert(await focused(subtype),'Subtype change lost focus');
  assert.equal(await subtype.getAttribute('id'),'catalog-field-subtype');
  pass('native garment type change retains semantic focus after rerender');
  await activate(page.locator('#optional-details summary'));
  const optional=page.locator('#optional-details [data-catalog-field]:visible').first();await optional.focus();
  await optional.selectOption({index:1});assert.notEqual(await optional.inputValue(),'');assert(await focused(optional),'Optional garment field lost focus');
  pass('optional catalog select retains focus after rerender');
  // Native details queues the toggle event asynchronously. Reproduce a change
  // within the same task as expansion, before that queued event can update
  // form state. This tests the timing boundary deterministically.
  const changed=await page.evaluate(async()=>{
   const details=document.getElementById('optional-details');
   await new Promise(resolve=>{details.addEventListener('toggle',resolve,{once:true});details.open=false;});
   details.open=true;
   const field=details.querySelector('[data-catalog-field]');
   field.focus();field.selectedIndex=field.selectedIndex===1?0:1;
   const value=field.value;field.dispatchEvent(new Event('change',{bubbles:true}));
   return {value,id:field.id};
  });
  const reopened=page.locator('#'+changed.id);
  assert(await page.locator('#optional-details').evaluate(n=>n.open),'Immediate change closed newly expanded details');
  assert.equal(await reopened.inputValue(),changed.value);assert(await focused(reopened));
  pass('queued native details toggle cannot close or steal focus after immediate catalog change');
  stage='intake enlarged text';
  await inspect('garment intake',390);await page.setViewportSize({width:320,height:844});await inspect('garment intake',320);
  await activate(action('cancelAdd'));await activate(action('discardAdd'));assert(await page.locator('#search:visible').isVisible());
  stage='enlarged primary screens and dialogs';
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   for(const tab of ['Style','Closet','Shop','Looks']){
    await activate(action('nav',tab));await inspect(tab,width);
   }
   await activate(action('nav','Closet'));
   for(const [act,label] of [['closetFilters','Filter closet'],['settings','Settings']]){
    await activate(action(act));await inspect(label,width);await page.keyboard.press('Escape');assert(await focused(action(act)));
   }
  }
  stage='storage error';
  const failPage=await context.newPage();
  try{
   await failPage.addInitScript(()=>{IDBFactory.prototype.open=function(){throw new DOMException('Synthetic storage refusal','SecurityError');};});
   failPage.on('pageerror',e=>errors.push(e.message));
   await failPage.goto(server.base+'/qa-app.html?run=a11y-failure-'+crypto.randomUUID());
   await failPage.getByText('Your closet could not be opened').waitFor();
   assert.equal(await failPage.locator('#main [data-act="reload"]').count(),1);
   assert.equal(await failPage.locator('#main [data-act="add"],#main [data-act="wear"],#main .tile').count(),0);
   await failPage.locator('#main [data-act="switch"][data-val="sample"]').click();
   assert((await failPage.locator('#header').innerText()).includes('Example studio'));
   pass('fault-injected storage refusal gives explicit reload and isolated sample instead of misleading empty owned closet');
  }finally{await failPage.close();}
  stage='record preservation';assert.deepEqual(await snapshot(),initial);assert.deepEqual(errors,[]);pass('no record revision, metadata or original photo-byte changes; no page errors');
  return {id:'accessibility',status:'pass',checks:steps.length,log:steps.join('\n'),measurements,limitations:'Synthetic desktop browser; CSS text enlargement, not native browser zoom, VoiceOver, or iPhone.'};
 }catch(e){return {id:'accessibility',status:'fail',checks:steps.length,log:steps.join('\n'),measurements,error:stage+': '+e.message,pageErrors:errors};}
 finally{await context.close();}
}
module.exports={runAccessibility};
