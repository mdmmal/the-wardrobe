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
  // New owner-feedback journey, no physical wardrobe or inferred ratings.
  const reload=async()=>{frame.src='about:blank';await pause(100);frame.src='qa-app.html?run='+encodeURIComponent(run)+'&refresh='+Date.now();await waitReady();};
  const history=async data=>{
   const canonical=frame.contentWindow.WardrobeBackup.canonical(data);
   return JSON.stringify({looks:canonical.looks,worn:canonical.worn,photos:await Promise.all([...canonical.looks,...canonical.worn].flatMap(l=>[l.photo,...l.items.map(g=>g.photo)].filter(Boolean)).map(async p=>Array.from(new Uint8Array(await p.arrayBuffer()))))});
  };
  await reload();const beforeFeedback=await read(),historyBefore=await history(beforeFeedback.data),rejectedKey=JSON.stringify(ids());
  ok(main().includes('Rule-checked suggestion')&&b('rateSuggestion')&&!beforeFeedback.data.feedback,'rating available only for actual owned checked suggestion; no implicit tracking');
  click('rateSuggestion');click('close');ok((await read()).revision===beforeFeedback.revision,'cancel rating performs no write');
  click('rateSuggestion');doc().getElementById('feedback-reason').value='Synthetic: not my proportions';click('saveFeedbackRating','not-for-me');await idle();
  let rated=await read();ok(rated.version===7&&rated.data.feedback.ratings.length===1&&!rated.data.feedback.enabled&&rated.data.feedback.ratings[0].reason==='Synthetic: not my proportions'&&await history(rated.data)===historyBefore,'explicit rating commits sticky v4, opt-in remains off, exact outfit history unchanged');
  click('feedbackLog');ok(sheet().includes('0 of 1 rated suggestion')&&sheet().includes('Synthetic: not my proportions'),'feedback log reports actual rating and reason without implying wear');
  click('toggleFeedback');await idle();ok((await read()).data.feedback.enabled&&b('toggleFeedback').getAttribute('aria-pressed')==='true','user explicitly enables feedback-based suggestions');
  click('close');click('another');ok(main().includes('Rule-checked suggestion')&&JSON.stringify(ids())!==rejectedKey,'enabled matcher avoids exact previously rejected outfit and offers checked alternative');
  click('rateSuggestion');doc().getElementById('feedback-reason').value='Synthetic: good alternative';click('saveFeedbackRating','wearable');await idle();const accepted=await read();
  ok(accepted.data.feedback.ratings.length===2&&accepted.data.feedback.ratings.some(r=>r.verdict==='wearable')&&await history(accepted.data)===historyBefore,'Wearable rating is separate from actual saved and worn history');
  click('rateSuggestion');doc().getElementById('feedback-reason').value='Synthetic: corrected reason';click('saveFeedbackRating','wearable');await idle();
  ok((await read()).data.feedback.ratings.length===2&&(await read()).data.feedback.ratings.some(r=>r.reason==='Synthetic: corrected reason'),'same exact outfit and day corrects rating instead of multiplying votes');
  click('nav','Closet');click('item','qa-alt');click('toggleFavorite','qa-alt');await idle();
  ok((await read()).data.feedback.favorites.includes('qa-alt')&&b('toggleFavorite','qa-alt').getAttribute('aria-pressed')==='true','favorite garment is explicit and reflected in local details');
  click('close');await reload();const reloaded=await read();
  ok(reloaded.version===7&&reloaded.data.feedback.enabled&&reloaded.data.feedback.ratings.length===2&&JSON.stringify(ids())!==rejectedKey,'preferences and exact-avoid behavior survive native reload');
  click('feedbackLog');frame.style.width='320px';await pause(80);
  const dialog=doc().getElementById('sheet');ok(dialog.scrollWidth<=dialog.clientWidth+2&&sheet().includes('1 of 2 rated suggestions')&&sheet().includes('QA alternate trousers'),'feedback log fits narrow viewport and shows real counts/favorites');
  frame.style.width='390px';click('close');
  const expectedFeedback=JSON.stringify(reloaded.data.feedback);
  let downloaded=null;
  const capture=e=>{const a=e.target.closest?.('a[download]');if(!a)return;e.preventDefault();downloaded=frame.contentWindow.fetch(a.href).then(r=>r.blob());};
  const exportFile=async act=>{downloaded=null;doc().addEventListener('click',capture,true);try{click(act);await idle();await wait(()=>downloaded,'feedback export');return await downloaded;}finally{doc().removeEventListener('click',capture,true);}};
  const inputBackup=async(blob,name)=>{const x=doc().getElementById('backup-input'),dt=new frame.contentWindow.DataTransfer();dt.items.add(new frame.contentWindow.File([blob],name,{type:blob.type}));x.files=dt.files;x.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));await idle();};
  click('settings');const jsonBackup=await exportFile('exportBackup'),compactBackup=await exportFile('exportCompact');
  const jsonRaw=JSON.parse(await jsonBackup.text()),C=frame.contentWindow.WardrobeCompactBackup;
  const compactHead=new DataView(await compactBackup.slice(0,C.HEADER).arrayBuffer()),compactManifest=JSON.parse(await compactBackup.slice(C.HEADER,C.HEADER+compactHead.getUint32(8)).text());
  ok(jsonRaw.format==='wardrobe-local-backup-feedback-v1'&&JSON.stringify(jsonRaw.state.feedback)===expectedFeedback&&compactManifest.version===2&&JSON.stringify(compactManifest.state.feedback)===expectedFeedback,'actual private JSON and compact exports protect feedback with distinct compatibility markers');
  click('feedbackLog');click('clearFeedbackAsk');click('clearFeedback');await idle();const cleared=await read();
  ok(!cleared.data.feedback&&cleared.version===7&&await history(cleared.data)===historyBefore,'explicit clear removes preferences only and retains sticky fence plus history');
  click('close');click('settings');const oldJSON=await exportFile('exportBackup');
  ok(JSON.parse(await oldJSON.text()).format==='wardrobe-local-backup','feedback-free export remains ordinary legacy JSON');
  await inputBackup(jsonBackup,'feedback.json');ok(sheet().includes('2 ratings and 1 favorite')&&(await read()).revision===cleared.revision,'feedback JSON previews counts without writing');
  click('confirmRestore');await idle();const jsonRestored=await read();ok(jsonRestored.revision===cleared.revision+1&&JSON.stringify(jsonRestored.data.feedback)===expectedFeedback,'confirmed JSON restores exact ratings and favorites');ok(await history(jsonRestored.data)===historyBefore,'confirmed JSON preserves canonical historical metadata and all photo bytes');
  click('settings');await inputBackup(oldJSON,'legacy.json');click('confirmRestore');await idle();ok(!(await read()).data.feedback&&(await read()).version===7,'legacy replacement removes prior feedback rather than silently retaining it');
  click('settings');await inputBackup(compactBackup,'feedback.wardrobe-backup');click('confirmRestore');await idle();
  const compactRestored=await read();ok(JSON.stringify(compactRestored.data.feedback)===expectedFeedback&&await history(compactRestored.data)===historyBefore&&compactRestored.version===7,'actual compact restore retains feedback and exact recorded history');
  click('workspace');click('switch','sample');click('nav','Looks');ok(!b('feedbackLog')&&!b('rateSuggestion')&&(await read()).revision===compactRestored.revision,'example workspace cannot record owned feedback');
  click('workspace');click('switch','own');await reload();
  ok((await read()).data.feedback.ratings.length===2&&JSON.stringify(ids())!==rejectedKey,'owned feedback persists independently of sample workspace');
  log('ALL MATCHER UI CHECKS PASSED');
 }catch(e){log('FAIL '+e.stack);}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>{indexedDB.deleteDatabase(name);log('Disposed synthetic QA workspace.');},300);};}
})();
