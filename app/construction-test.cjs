/* Synthetic real-domain regressions; no generated art or owner data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const W=require('./wardrobe-core.js'),C=require('./catalog.js'),M=require('./matcher.js'),B=require('./backup.js'),S=require('./store.js'),O=W.construction;
const image=new Blob([Uint8Array.of(7,9,41,88)],{type:'image/png'});
const base=W.demo().map(g=>({...g,id:'own-'+g.asset,provenance:'owned',contentVersion:'fixture-'+g.asset,photo:image}));
const make=(id,role,details)=>({id,name:id,role,details,color:'white',cut:'regular',lanes:['everyday','refined'],asset:null,provenance:'owned',available:true,archived:false,photo:image,contentVersion:'fixture-'+id});
const shirt=make('shirt','top',{subtype:'dress-shirt',collar:'point',length:'regular'}),cropped=make('cropped','top',{subtype:'tee',length:'cropped'});
const trousers=make('trouser','bottom',{subtype:'trousers',waistband:'belt-loops'}),track=make('track','bottom',{subtype:'track-pants',waistband:'drawstring'}),unknown=make('unknown-bottom','bottom',{subtype:'trousers'});
const extras=[make('sweater','layer',{subtype:'sweater'}),make('belt','accessory',{subtype:'belt'}),make('tie','accessory',{subtype:'tie'}),make('socks','accessory',{subtype:'socks'}),make('glasses','accessory',{subtype:'eyewear'}),make('watch','accessory',{subtype:'watch'}),make('bag','accessory',{subtype:'bag'}),make('hat','accessory',{subtype:'cap'}),make('ring','accessory',{subtype:'jewelry'})];
const all=[...base,shirt,cropped,trousers,track,unknown,...extras],data={...W.empty(),items:all};
const old={schema:2,items:base,looks:[W.snapshot(base.slice(0,3),'everyday','Old saved')],worn:[W.snapshot(base.slice(0,3),'everyday','Old worn',image)]};
const migrated=W.migrate(old);assert.equal(migrated.schema,3);assert.equal(old.schema,2);assert.deepEqual(migrated.looks,old.looks);assert.deepEqual(migrated.worn,old.worn);assert.equal(S.check({version:1,revision:11,data:old}).revision,11);
for(const shoe of ['runner','loafer'])for(const layer of [false,true])for(const cap of [false,true]){
 const items=base.filter(g=>['tee','denim',shoe,...(layer?['jacket']:[]),...(cap?['cap']:[])].includes(g.asset));
 const c=O.infer(items),a=W.assetState(items,c);
 assert.equal(a.shoe,shoe);assert.equal(a.jacket,layer);assert.equal(a.cap,cap);
 assert.equal(W.assetState(items,O.make(c.slots,'full')),null);
 assert.deepEqual(W.assetState(items,O.make(c.slots,'untucked')),a);
}
const filled=[shirt,trousers,base[2],base[4],...extras],construction=O.make(O.infer(filled).slots,'full');
assert.equal(filled.length,O.slots.length);assert.equal(O.validate(filled,construction),construction);assert.equal(O.issues(filled,construction).hard.length,0);
const snap={...W.snapshot(filled,'refined','Layered outfit',image),construction,method:'manual'};
const d={...data,worn:[snap],looks:[{...snap,id:'saved',photo:null}]};
assert.equal(W.validate(d),d);assert.equal(W.assetState(filled,construction),null);
for(const invalid of [
 {...construction,version:99},{...construction,tuck:'half'},
 {...construction,slots:{...construction.slots,belt:construction.slots.tie}},
 {...construction,slots:{...construction.slots,belt:null}},
 {...construction,slots:{...construction.slots,unknown:'belt'}},
 {...construction,slots:{...construction.slots,top:'socks'}}
])assert.throws(()=>W.validate({...d,looks:[{...snap,construction:invalid}]}),/Invalid outfit/);
assert.throws(()=>W.validate({...d,looks:[{...snap,items:[...filled,extras[1]]}]}),/Invalid outfit/);
assert.throws(()=>W.migrate({...d,schema:2}),/Unsupported outfit construction/);
assert.throws(()=>W.validate({...d,looks:[{...snap,items:filled.map(g=>g.id==='trouser'?{...g,details:{...g.details,waistband:'drawstring'}}:g)}]}),/incompatible presentation/);
console.log('PASS: separate 13 slots, all historical eight art cases, schema-2 migration, invalid slot/type/duplicate/presentation rejection.');
const files=['model.js','domain.js','feedback-ui.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
vm.runInNewContext(files.join('\n')+`
 syncOwned(data);const w=work();
 assert.equal(suggestOwned(w),'changed');assert(changePiece(w,'top','own-tee'));assert(changePiece(w,'bottom','own-denim'));assert(changePiece(w,'shoes','own-runner'));assert(imageKey(w.outfit,'own',w));
 assert(changePiece(w,'top','shirt'));assert(changePiece(w,'bottom','trouser'));
 assert(changePiece(w,'midlayer','sweater',{anchor:true}));assert(changePiece(w,'layer','own-jacket'));
 assert(changePiece(w,'belt','belt'));assert(changePiece(w,'tie','tie'));assert(changePiece(w,'socks','socks'));
 assert(changePiece(w,'eyewear','glasses'));assert(changePiece(w,'watch','watch'));assert(changePiece(w,'bag','bag'));assert(changePiece(w,'headwear','hat'));
 assert(changePiece(w,'accessory','ring'));assert(!changePiece(w,'accessory','tie'));assert(!changePiece(w,'layer','sweater'));
 assert(!changePiece(w,'midlayer',null));assert.equal(w.outfit.midlayer,'sweater');
 assert(setTuck(w,'full'));const first=currentLookKey(w),s=captureOwned(w,data,'Layered');
 assert.equal(s.items.length,13);assert.equal(s.construction.tuck,'full');assert.equal(s.method,'manual');
 assert.equal(imageKey(w.outfit,'own',w),null);
 const before=JSON.stringify(w.outfit);assert(!changePiece(w,'bottom','track'));assert.equal(JSON.stringify(w.outfit),before);assert(w.constructionNotice.includes('belt-loop'));
 assert(!changePiece(w,'top','cropped'));assert.equal(w.tuck,'full');assert.equal(w.outfit.top,'shirt');
 assert(changePiece(w,'bottom','unknown-bottom'));assert(draftIssues(w).notes.some(x=>x.includes('Belt loops')));
 assert(changePiece(w,'bottom','trouser'));assert.equal(currentLookKey(w),first);
 assert(changePiece(w,'shoes','own-loafer'));assert.equal(w.outfit.belt,'belt');assert.equal(w.outfit.midlayer,'sweater');assert.equal(w.tuck,'full');
 const second=currentLookKey(w);assert.notEqual(second,first);
 assert(changePiece(w,'shoes','own-loafer',{anchor:true})); // locked loafer is refined-only
 assert.equal(suggestOwned(w),'none');assert.equal(currentLookKey(w),second);assert.equal(w.requestMissing,true);
 const previous=draftCheckpoint(w);clearDraft(w);assert.equal(w.tuck,'unspecified');assert.equal(w.locked.length,0);assert(restoreDraft(w,previous));assert.equal(currentLookKey(w),second);
 const save=projectSnapshot(s);assert.equal(save.tuck,'full');assert.equal(save.art,null);assert.equal(save.outfit.tie,'tie');
 const reuse=resolveSavedLook(w,save);assert.equal(reuse.missing.length,0);assert.equal(reuse.tuck,'full');assert.equal(reuse.outfit.midlayer,'sweater');
 const untucked=draftCheckpoint(w);setTuck(w,'untucked');assert.notEqual(currentLookKey(w),second);assert.equal(save.tuck,'full');
 assert(restoreDraft(w,untucked));assert.equal(currentLookKey(w),second);
 assert(changePiece(w,'top',null));assert.equal(w.tuck,'unspecified');assert(w.constructionNotice.includes('reset'));
 syncOwned({...data,items:data.items.map(g=>g.id==='sweater'?{...g,available:false}:g)});assert.equal(w.outfit.midlayer,null);assert(!w.locked.includes('midlayer'));
 assert(resolveSavedLook(w,save).missing.includes('sweater'));
 console.log('PASS: core swaps, locks, independent layers/accessories, tuck identity, no-match preservation, clear/undo and safe historical reuse.');
`,{Wardrobe:W,WardrobeCatalog:C,WardrobeMatcher:M,Blob,URL,assert,console,data,structuredClone});
(async()=>{
 const blob=await B.encode(d);const got=await B.decode(blob,{verify:async f=>assert.deepEqual([...new Uint8Array(await f.arrayBuffer())],[7,9,41,88])});
 assert.equal(B.estimate(d),blob.size);assert.deepEqual(got.worn[0].construction,construction);assert.equal(got.worn[0].items.length,13);assert.deepEqual(got.looks[0].construction,construction);
 assert.deepEqual([...new Uint8Array(await got.worn[0].photo.arrayBuffer())],[7,9,41,88]);
 const json=JSON.parse(await blob.text());json.state.worn[0].construction.slots.tie='watch';
 await assert.rejects(()=>B.decode(new Blob([JSON.stringify(json)]),{verify:async()=>{throw Error('should not decode malformed look')}}),/Invalid outfit/);
 const legacy=JSON.parse(await (await B.encode(migrated)).text());legacy.state.schema=2;
 const restored=await B.decode(new Blob([JSON.stringify(legacy)]),{verify:async()=>{}});assert.equal(restored.schema,3);assert.equal(restored.worn[0].construction,undefined);
 console.log('PASS: 13-piece saved/worn snapshot backup roundtrip, photo bytes, legacy schema-2 restore and early malformed construction rejection.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Render the actual pure HTML functions without claiming DOM/device execution.
const ui=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8').split("document.addEventListener('click'")[0];
vm.runInNewContext(files.join('\n')+'\n'+ui+`
 const data=W.empty(),blob=new Blob(['test'],{type:'image/png'});
 data.items=W.demo().slice(0,3).map(g=>({...g,id:g.asset,photo:blob,provenance:'owned',contentVersion:'test'}));
 data.items.push({...data.items[0],id:'belt',role:'accessory',asset:null,details:{subtype:'belt'},name:'Synthetic belt'});
 syncOwned(data);const w=work();for(const i of w.items)changePiece(w,itemSlot(i),i.id);setTuck(w,'full');
 const html=stylePage();assert(html.includes('Fully tucked top'));assert(html.includes('Mannequin unavailable'));
 assert.equal((html.match(/class="layout-piece"/g)||[]).length,4);assert(!html.includes('data-mannequin-key'));assert(html.includes('Belt loops are not confirmed'));
 const s=captureOwned(w,data,'fixture');data.looks=[s];syncOwned(data);assert(lookArt(w.saved[0]).includes('expanded-layout'));
 console.log('PASS: expanded layout HTML contains every photo tile, tuck and candid fallback, not unsupported mannequin output.');
`,{Wardrobe:W,WardrobeCatalog:C,WardrobeMatcher:M,Blob,URL,assert,console,structuredClone,ART:{}});
