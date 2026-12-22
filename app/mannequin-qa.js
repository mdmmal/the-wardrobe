/* Synthetic UI test for the real mapping workflow and prepared compositor. */
(async()=>{
 const pre=document.querySelector('pre'),frame=document.querySelector('iframe'),log=s=>pre.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+20000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run='mannequin-'+crypto.randomUUID(),name='wardrobe-v1-intake-qa-'+run,doc=()=>frame.contentDocument;
 const b=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const x=b(a,v);if(!x||x.disabled)throw Error('Missing or disabled '+a+' '+v);x.click();};
 const main=()=>doc().getElementById('main').textContent;
 const idle=()=>wait(()=>doc().body.getAttribute('aria-busy')!=='true','idle');
 const ready=()=>wait(()=>doc()?.getElementById('main')&&b('nav','Closet')&&!main().includes('Opening your closet')&&!main().includes('could not be opened'),'boot');
 async function read(){const s=await LocalStore.open({name});try{return (await s.load()).data;}finally{s.close();}}
 const title=s=>s[0].toUpperCase()+s.slice(1),uiRole=s=>s==='shoe'?'shoes':s;
 const c=document.createElement('canvas');c.width=192;c.height=288;const ctx=c.getContext('2d');ctx.fillStyle='#eee8db';ctx.fillRect(0,0,192,288);ctx.fillStyle='#686f54';ctx.fillRect(30,30,132,228);
 const photo=await new Promise(r=>c.toBlob(r,'image/png'));
 const input=async()=>{const dt=new frame.contentWindow.DataTransfer();dt.items.add(new frame.contentWindow.File([photo],'synthetic.png',{type:'image/png'}));const el=doc().getElementById('photo-input');el.files=dt.files;el.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));await idle();};
 const choose=(r,id)=>{click('piece',r);click('choose',r+'|'+id);};
 const figure=()=>doc().querySelector('img.figure[data-mannequin-key]');
 const composed=key=>wait(()=>figure()?.dataset.mannequinKey===key&&figure().dataset.renderMode==='composed'&&figure().complete&&figure().naturalWidth===660,'composed '+key);
 try{
  frame.src='qa-app.html?run='+encodeURIComponent(run);await ready();click('nav','Closet');
  for(const s of Wardrobe.specs){
   click('add');click('formRole',uiRole(s.role));await input();
   if(!b('formColor',title(s.color)))click('moreColors');click('formColor',title(s.color));
   doc().getElementById('optional-details').open=true;await pause(80);click('formFit',title(s.cut));click('formTag',s.id==='loafer'?'Elevated casual':'Everyday');
   ok(b('formAsset',s.id)&&b('formAsset',s.id).getAttribute('aria-pressed')==='false','compatible '+s.id+' offered but not auto-assigned');
   click('formAsset',s.id);ok(b('formAsset',s.id).getAttribute('aria-pressed')==='true','explicit '+s.id+' confirmation');
   click('savePiece');await idle();
  }
  let d=await read();ok(d.items.length===6&&d.items.every(i=>i.provenance==='owned'&&i.asset&&i.photo.size===photo.size),'six mapped original-photo records persisted');
  const id=k=>d.items.find(i=>i.asset===k).id;
  click('nav','Style');click('another');ok(doc().querySelector('.flatlay img')?.src.startsWith('blob:'),'layout still uses original photo');
  click('view','Mannequin');await composed('runner-0-0');ok(true,'owned outfit composed from reusable layers');
  const old=figure().src;
  choose('shoes',id('loafer'));await composed('loafer-0-0');ok(figure().src!==old,'individual footwear swap recomposes');
  choose('layer',id('jacket'));await composed('loafer-1-0');choose('accessory',id('cap'));await composed('loafer-1-1');ok(true,'layer and cap independently recomposed');
  click('save');await idle();click('wear');await idle();let now=await read();ok(now.looks[0].items.every(i=>i.asset)&&now.worn[0].items.every(i=>i.asset),'saved and worn snapshots keep explicit equivalents');
  click('nav','Looks');click('look',now.looks[0].id);click('snapshotMannequin',now.looks[0].id);await wait(()=>doc().querySelector('#sheet img[data-render-mode="composed"]')?.dataset.mannequinKey==='loafer-1-1','historical composition');ok(true,'history can open saved illustration independently of layout and real worn photo');click('close');
  click('nav','Closet');click('item',id('tee'));click('editPiece',id('tee'));doc().getElementById('optional-details').open=true;await pause(60);click('formAsset','');click('savePiece');await idle();
  now=await read();ok(now.items.find(i=>i.id===id('tee')).asset===null&&now.looks[0].items.find(i=>i.id===id('tee')).asset==='tee','removing mapping preserves historical illustration');
  frame.contentWindow.location.reload();await pause(500);await ready();click('view','Mannequin');ok(main().includes('Illustration unavailable'),'unmapped current outfit abstains after reload');
  click('nav','Closet');click('item',id('tee'));click('editPiece',id('tee'));doc().getElementById('optional-details').open=true;await pause(60);click('formAsset','tee');click('savePiece');await idle();
  click('nav','Style');click('view','Mannequin');await composed('runner-0-0');ok(true,'reassigning existing photo restores composition after restart');
  log('ALL MANNEQUIN UI CHECKS PASSED');
 }catch(e){log('FAIL '+e.stack);}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};}
})();
