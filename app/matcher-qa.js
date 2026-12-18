/* Isolated browser tests of real UI + matcher + actual IndexedDB snapshots.
 * Synthetic fixtures only; no real wardrobe data. */
(async()=>{
 const logEl=document.querySelector('pre'),frame=document.querySelector('iframe'),log=s=>logEl.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n)};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+9000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run=crypto.randomUUID?.()||String(Date.now()),name='wardrobe-v1-intake-qa-'+run;
 const doc=()=>frame.contentDocument;
 const b=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const x=b(a,v);if(!x||x.disabled)throw Error('Missing or disabled action '+a+' '+v);x.click();};
 const main=()=>doc().getElementById('main').textContent,sheet=()=>doc().getElementById('sheet').textContent;
 const selected=r=>b('piece',r).getAttribute('aria-label');
 const lock=r=>{click('piece',r);click('lock',r);click('close');};
 const choose=(r,id)=>{click('piece',r);click('choose',r+'|'+id);};
 const intent=v=>{click('intent');click('setIntent',v);};
 const ids=()=>['top','bottom','shoes','layer','accessory'].map(selected);
 const idle=()=>wait(()=>doc().body.getAttribute('aria-busy')!=='true','idle');
 async function read(){const s=await LocalStore.open({name});try{return await s.load();}finally{s.close();}}
 const waitReady=()=>wait(()=>doc()?.getElementById('main')&&b('nav','Closet')&&!main().includes('Opening your closet'),'boot');
 try{
  const photo=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNkSGn5z8DAwMDEAAUAHCQB65X6AkAAAAAASUVORK5CYII=')).blob();
  const d=Wardrobe.empty();
  d.items=Wardrobe.demo().map(g=>({...g,id:'qa-'+g.asset,name:'QA '+g.name,asset:null,provenance:'owned',photo}));
  const by=r=>d.items.find(i=>i.role===r);
  d.items.push({...by('bottom'),id:'qa-alt',name:'QA alternate trousers',color:'charcoal'});
  d.items.push({...by('shoe'),id:'qa-unavailable',name:'QA unavailable shoe',available:false});
  d.items.push({...by('top'),id:'qa-unknown',name:'QA untagged top',cut:'unknown',lanes:[]});
  const storage=await LocalStore.open({name});await storage.save(0,d);storage.close();
  frame.src='qa-app.html?run='+encodeURIComponent(run);await waitReady();
  ok(main().includes('Suggested from your closet')&&main().includes('Rule-checked suggestion')&&b('wear').textContent.includes('Wear this'),'boot produces real owned suggestion');
  ok(doc().querySelector('.flatlay img').src.startsWith('blob:'),'owned suggestion displays original photo, not fictional art');
  click('why');ok(sheet().includes('passed the current rules')&&sheet().includes('Not a fit prediction'),'actual rule rationale and limitation disclosed');click('close');
  lock('top');lock('shoes');const top=selected('top'),shoe=selected('shoes'),bottom=selected('bottom');
  click('another');ok(selected('top')===top&&selected('shoes')===shoe&&selected('bottom')!==bottom,'try another changes unlocked bottom, keeps two locks');
  click('piece','shoes');ok(!b('choose','shoes|qa-unavailable')&&b('choose','shoes|qa-loafer').disabled,'unavailable absent and alternative disabled under lock');click('close');
  choose('layer','qa-jacket');lock('layer');choose('accessory','qa-cap');lock('accessory');click('another');
  ok(['top','shoes','layer','accessory'].every(r=>selected(r).includes('locked'))&&main().includes('Rule-checked suggestion'),'four locked slots retained in valid result');
  click('save');await idle();click('wear');await idle();
  let now=(await read()).data;ok(now.looks[0].method==='rules'&&now.worn[0].method==='rules','rule-checked saved and worn snapshots persist');
  const prior=JSON.stringify(ids());intent('Elevated casual');
  ok(main().includes('No supported outfit found')&&main().includes('not tagged for this occasion')&&JSON.stringify(ids())===prior,'conflicting occasion abstains and preserves every slot and lock');
  ok(b('view','Mannequin').disabled&&!b('wear'),'no-match disables unsupported progress');
  click('why');ok(sheet().includes('does not mean an outfit is unfashionable'),'abstention explains narrow rules');click('close');
  click('manual');ok(JSON.stringify(ids())===prior&&main().includes('Manually assembled'),'manual fallback preserves draft and locks');
  lock('shoes');click('piece','shoes');ok(sheet().includes('Manual choice')||sheet().includes('Rule-compatible'),'chooser identifies rule-compatible or manual options');click('choose','shoes|qa-loafer');
  ok(selected('top')===top&&selected('layer').includes('locked')&&selected('shoes').includes('loafers'),'one-slot swap preserves other selections');
  click('view','Mannequin');ok(main().includes('Illustration unavailable')&&b('view','Layout'),'unsupported mannequin clearly offers Layout');click('view','Layout');
  click('wear');await idle();now=(await read()).data;ok(now.worn[0].method==='manual'&&now.worn[1].method==='rules','manual wear distinguished from previous suggestion');
  // A locked optional item can also block the request. Restore every remaining
  // conflicting lock explicitly, then verify the refined suggestion.
  intent('Elevated casual');ok(main().includes('No supported outfit found'),'locked accessory conflicts independently');
  click('piece','accessory');click('lock','accessory');click('choose','accessory|');
  intent('Elevated casual');ok(main().includes('Rule-checked suggestion')&&selected('shoes').includes('loafers')&&selected('top').includes('locked'),'unlock and remove conflict yields supported refined result');
  click('nav','Closet');click('item','qa-loafer');click('toggleAvailability','qa-loafer');await idle();
  click('nav','Style');click('another');ok(main().includes('No supported outfit found')&&main().includes('footwear'),'unavailable last refined footwear produces honest abstention');
  log('ALL MATCHER UI CHECKS PASSED');
 }catch(e){log('FAIL '+e.stack);}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};}
})();
