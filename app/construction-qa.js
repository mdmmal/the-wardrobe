/* Actual browser UI/IndexedDB acceptance harness on disposable synthetic data.
 * Run locally; never target the owner's actual database. */
(async()=>{
 const pre=document.querySelector('pre'),frame=document.querySelector('iframe'),log=s=>pre.textContent+=s+'\n';
 const ok=(x,n)=>{if(!x)throw Error(n);log('PASS '+n);};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const wait=async(fn,n)=>{const end=performance.now()+14000;while(performance.now()<end){if(fn())return;await pause(25);}throw Error('Timed out: '+n);};
 const run='construction-'+crypto.randomUUID(),name='wardrobe-v1-intake-qa-'+run,doc=()=>frame.contentDocument;
 const b=(a,v='')=>[...doc().querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.val===v&&!x.closest('[hidden]'));
 const click=(a,v='')=>{const x=b(a,v);if(!x||x.disabled)throw Error('Missing or disabled '+a+' '+v);x.click();};
 const main=()=>doc().getElementById('main').textContent,sheet=()=>doc().getElementById('sheet').textContent;
 const idle=()=>wait(()=>doc().body.getAttribute('aria-busy')!=='true','idle');
 const ready=()=>wait(()=>doc()?.getElementById('main')&&b('nav','Closet')&&!main().includes('Opening your closet')&&!main().includes('could not be opened'),'boot');
 const read=async()=>{const s=await LocalStore.open({name});try{return await s.load()}finally{s.close()}};
 const pick=(r,id,extra=false)=>{if(extra)click('construction');click('piece',r);click('choose',r+'|'+id)};
 const c=document.createElement('canvas');c.width=64;c.height=96;const context=c.getContext('2d');context.fillStyle='#7c522a';context.fillRect(0,0,64,96);
 const photo=await new Promise(r=>c.toBlob(r,'image/png'));
 const base=Wardrobe.demo().map(g=>({...g,id:'old-'+g.asset,photo,provenance:'owned',contentVersion:'old-'+g.asset}));
 const make=(id,role,details)=>({id,name:id,role,details,color:'white',cut:'regular',lanes:['everyday','refined'],asset:null,provenance:'owned',available:true,archived:false,photo,contentVersion:'fixture-'+id});
 const shirt=make('Dress shirt','top',{subtype:'dress-shirt',collar:'point',length:'regular'}),pants=make('Pleated trousers','bottom',{subtype:'trousers',waistband:'belt-loops'}),track=make('Track pants','bottom',{subtype:'track-pants',waistband:'drawstring'});
 const additional=[make('Sweater','layer',{subtype:'sweater'}),make('Belt','accessory',{subtype:'belt'}),make('Tie','accessory',{subtype:'tie'}),make('Socks','accessory',{subtype:'socks'}),make('Watch','accessory',{subtype:'watch'})];
 const old={schema:2,items:[...base,shirt,pants,track,...additional],looks:[Wardrobe.snapshot(base.slice(0,3),'everyday','Old reference look')],worn:[Wardrobe.snapshot(base.slice(0,3),'everyday','Old worn look',photo)]};
 try{
  const init=await LocalStore.open({name});init.close();
  await new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('state','readwrite');tx.objectStore('state').put({version:1,revision:12,data:old},'wardrobe');tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}}});
  const migrated=await read();ok(migrated.revision===12&&migrated.data.schema===3&&migrated.data.looks[0].id===old.looks[0].id,'actual schema-2 IndexedDB fixture loads into schema 3 without loss');
  frame.src='qa-app.html?run='+encodeURIComponent(run);await ready();
  pick('top','old-tee');pick('bottom','old-denim');pick('shoes','old-runner');click('view','Mannequin');
  await wait(()=>doc().querySelector('img.figure')?.dataset.mannequinKey==='runner-0-0','original mannequin');
  pick('top',shirt.id);pick('bottom',pants.id);pick('layer','old-jacket');pick('midlayer','Sweater',true);pick('belt','Belt',true);pick('tie','Tie',true);pick('socks','Socks',true);pick('watch','Watch',true);
  click('construction');click('setTuck','full');
  ok(main().includes('Fully tucked top')&&doc().querySelectorAll('.expanded-layout .layout-piece').length===9&&[...doc().querySelectorAll('.expanded-layout img')].every(i=>i.src.startsWith('blob:')),'all nine selected original photos coexist in Layout');
  ok(!doc().querySelector('img.figure')&&main().includes('Mannequin unavailable'),'unsupported state falls back honestly');
  click('view','Mannequin');ok(main().includes('Illustration unavailable'),'explicit unsupported mannequin view explains fallback');click('view','Layout');
  click('piece','midlayer');click('lock','midlayer');click('close');
  pick('shoes','old-loafer');ok(b('piece','midlayer').getAttribute('aria-label').includes('locked')&&main().includes('Fully tucked top')&&b('piece','belt').getAttribute('aria-label').includes('Belt'),'shoe swap preserves tuck, locks and accessories');
  click('piece','bottom');click('choose','bottom|Track pants');ok(sheet().includes('belt-loop waistband'),'incompatible belt/track swap blocked with reason');click('close');
  ok(b('piece','bottom').getAttribute('aria-label').includes('Pleated trousers'),'blocked swap leaves bottom unchanged');
  click('save');await idle();click('wear');await idle();
  let d=(await read()).data,s=d.looks[0];ok(d.schema===3&&s.items.length===9&&s.construction.tuck==='full'&&s.construction.slots.tie==='Tie'&&d.looks[1].id===old.looks[0].id,'new structured history and old snapshots both persisted');
  click('construction');click('setTuck','untucked');click('save');await idle();d=(await read()).data;ok(d.looks.length===3&&d.looks[0].construction.tuck==='untucked'&&d.looks[1].construction.tuck==='full','different tuck saves distinct look without changing history');
  click('construction');click('clearDraft');click('confirmClearDraft');ok(main().includes('Start with a piece'),'clear draft leaves closet intact');click('undo');ok(main().includes('Untucked top'),'undo restores exact styling');
  frame.contentWindow.location.reload();await pause(400);await ready();click('nav','Looks');click('look',s.id);
  ok(sheet().includes('Fully tucked')&&sheet().includes('Tie'),'historical look restores details after browser reload');click('reuseLook',s.id);click('confirmReuse',s.id);
  ok(main().includes('Fully tucked top')&&doc().querySelectorAll('.expanded-layout .layout-piece').length===9,'reuse loads all pieces and tuck');
  click('intent');click('setIntent','Elevated casual');
  ok(main().includes('Layered academic')&&main().includes('Fully tucked top')&&b('piece','belt').getAttribute('aria-label').includes('Belt')&&b('piece','tie').getAttribute('aria-label').includes('Tie'),'typed recipe keeps deliberate tuck, belt and tie');
  click('why');ok(sheet().includes('Layered academic')&&sheet().includes('Not a fit prediction'),'recipe rationale and limitation visible');click('close');
  click('wear');await idle();d=(await read()).data;ok(d.worn[0].styleAssessment?.recipe==='academic'&&d.worn[0].styleAssessment?.engine==='style-rules-2','actual versioned style provenance saved with worn outfit');
  ok(doc().documentElement.scrollWidth<=390,'390px viewport no document-level horizontal overflow');
  log('ALL CONSTRUCTION UI CHECKS PASSED');
 }catch(e){log('FAIL '+String(e)+'\n'+(e?.stack||''))}
 finally{log(navigator.userAgent);document.querySelector('#cleanup').onclick=()=>{frame.src='about:blank';setTimeout(()=>indexedDB.deleteDatabase(name),300)}}
})();
