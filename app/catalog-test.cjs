const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const P=require('../prototype/closet-v0101/core.js'),W=require('./wardrobe-core.js'),C=require('./catalog.js'),S=require('./store.js'),B=require('./backup.js'),M=require('./matcher.js'),Shop=require('./shop.js');
const old=P.empty();
const image=new Blob([Uint8Array.of(10,20,30,40)],{type:'image/png'});
old.items=P.demo().map(g=>({...g,id:'own-'+g.asset,provenance:'owned',photo:image,contentVersion:'previous-'+g.asset}));
old.looks=[P.snapshot(old.items.slice(0,3),'everyday','Historical')];
old.worn=[P.snapshot(old.items.slice(0,3),'everyday','Historical worn',image)];
const migrated=W.migrate(old);
assert.equal(old.schema,1);assert.equal(migrated.schema,3);
assert.deepEqual(migrated.items,old.items);assert.deepEqual(migrated.looks,old.looks);assert.deepEqual(migrated.worn,old.worn);
assert.equal(S.check({version:1,revision:9,data:old}).revision,9);
assert.deepEqual(S.check({version:1,revision:9,data:old}).data,migrated);
assert.throws(()=>W.validate(old),/schema/);
assert.throws(()=>W.migrate({...old,schema:999}),/schema/);
assert.equal(C.refs.length,84);assert.equal(C.legacy.length,6);
assert.equal(new Set(C.refs.map(r=>r.id)).size,84);
assert.deepEqual(C.refs.reduce((a,r)=>(a[r.id[0]]=(a[r.id[0]]||0)+1,a),{}),{T:16,L:16,B:16,F:16,S:20});
assert(C.refs.every(r=>r.status==='reference-only'&&fs.existsSync(path.join(__dirname,'../docs/asset-sheets/art',r.board))));
assert.equal(C.find('F05').modelTarget,'Nike Air Force 1 Low');
assert.equal(C.find('S10').subtype,'track-pants');
assert.equal(C.find('S10').cut,'straight');
assert(C.list({role:'bottom',subtype:'track-pants'}).length===2);
assert.equal(W.assetState(old.items.slice(0,3)).shoe,'runner');
const baseItem={...old.items[2],asset:null,details:{subtype:'sneaker',model:'Nike Air Force 1 Low',colorway:'Custom red / white'},reference:{id:'F05',version:C.version},color:'red'};
const valid={...migrated,items:[...migrated.items.slice(0,2),baseItem]};
assert.equal(W.validate(valid),valid);
assert.equal(W.assetState(valid.items),null);
assert.equal(W.evaluate(valid.items,'everyday').ok,false);
assert.equal(W.combinations(valid.items,'everyday').length,0);
// A recorded red sneaker can now be style-checked, independent of art/colorway support.
assert.equal(M.find(valid.items,'everyday').results.length,1);
assert.equal(M.find(valid.items,'everyday').results[0].ids.shoe,baseItem.id);
assert.equal(Shop.find(valid.items,'everyday','shoe').targets.length,0);
for(const patch of [{reference:{id:'S13',version:C.version}},{reference:{id:'F05',version:'future'}},{reference:{id:'UNKNOWN',version:C.version}},{details:{subtype:'loafers'}},{details:{subtype:'sneaker',waist:'high'}},{asset:'runner',color:'cream'},{details:{subtype:'sneaker',model:'x'.repeat(121)}}]){
 assert.throws(()=>W.validate({...valid,items:[{...baseItem,...patch}]}),/Invalid garment/);
}
const cuts={...old.items[1],asset:null,cut:'straight',details:{subtype:'track-pants',waistband:'drawstring',hem:'open'},reference:{id:'S10',version:C.version}};
assert.equal(W.validate({...migrated,items:[cuts]}).items[0].cut,'straight');
assert.equal(W.evaluate([old.items[0],cuts,old.items[2]],'everyday').ok,false);
assert.equal(W.combinations([old.items[0],cuts,old.items[2]],'everyday').length,0);
// Evidence is based on confirmed metadata, not a sampled color or photo.
const suggest=x=>C.suggestReferences(x).suggestions;
const ids=x=>suggest(x).map(r=>r.entry.id);
assert.deepEqual(ids({role:'top',color:'black'}),[]);
assert.deepEqual(ids({role:'top',details:{subtype:'tee'},color:'black'}),[]);
// Distinguish a useful type-only shortlist from a confirmed shape match.
const typeOnly=suggest({role:'top',details:{subtype:'tee'},color:'black',allowTypeOnly:true});
assert(typeOnly.length>0&&typeOnly.length<=3&&typeOnly[0].entry.basePalette.includes('black')&&typeOnly.every(x=>x.basis==='type-only'&&x.unknown.includes('Fit and construction not verified')));
assert.deepEqual(ids({role:'top',color:'black',allowTypeOnly:true}),[]);
assert.deepEqual(ids({role:'shoe',details:{subtype:'sneaker',shoeHeight:'low'},color:'white',allowTypeOnly:true}),[]);
assert.deepEqual(ids({role:'top',details:{subtype:'tee',sleeves:'sleeveless'},cut:'regular',color:'white',allowTypeOnly:true}),[]);

assert.deepEqual(ids({role:'top',details:{subtype:'tee',sleeves:'short'},cut:'oversized',color:'black'}),['T01']);
assert.equal(ids({role:'bottom',details:{subtype:'jeans',material:'denim'},cut:'wide',color:'black'})[0],'B02');
assert.deepEqual(ids({role:'top',details:{subtype:'tee',sleeves:'sleeveless'},cut:'regular',color:'white'}),[]);
assert.equal(ids({role:'bottom',details:{subtype:'trousers',waist:'high',waistband:'side-adjuster',front:'pleated'},color:'stone'})[0],'S09');
assert.equal(ids({role:'top',details:{subtype:'button-shirt',material:'linen',sleeves:'long'},color:'stone'})[0],'S01');
assert.deepEqual(ids({role:'shoe',details:{subtype:'sneaker',shoeHeight:'low'},color:'white'}),[]);
assert.deepEqual(ids({role:'shoe',details:{subtype:'sneaker',model:'Nike Air Force 1'},color:'white'}),[]);
assert.deepEqual(ids({role:'shoe',details:{subtype:'sneaker',model:'  NIKE   Air Force 1 Low ',colorway:'Custom red'},color:'red'}),['F05']);
assert(suggest({role:'shoe',details:{subtype:'sneaker',model:'Nike Air Force 1 Low',colorway:'Custom red'},color:'red'})[0].unknown.includes('Colorway not verified'));
assert.deepEqual(ids({role:'shoe',details:{subtype:'boot',material:'suede'},color:'tan'}),['F14']);
const ambiguous={role:'layer',details:{subtype:'sweater',material:'knit'},color:'cream'};
assert.equal(ids(ambiguous).length,3);assert.equal(ids(ambiguous)[0],'L02');assert.deepEqual(ids(ambiguous),ids(ambiguous));
assert(suggest(ambiguous).every(r=>r.reasons.length>0&&r.entry.status==='reference-only'));
assert.deepEqual(ids({role:'top',details:{subtype:'tee',waist:'high'}}),[]);
// Explicit conflict diagnostics only compare recorded shape/fields on both
// sides. Do not invent construction or treat unknown as a contradiction.
const boxyTee={role:'top',cut:'boxy',details:{subtype:'tee',length:'regular'},color:'black'};
assert(!ids(boxyTee).includes('T03'));
assert(!ids({...boxyTee,details:{subtype:'tee'}}).includes('T03'));
assert(ids({...boxyTee,details:{subtype:'tee',length:'cropped'}}).includes('T03'));
assert.deepEqual(C.artShapeConflicts({...boxyTee,reference:{id:'T03',version:C.version}}).map(x=>x.field),['length']);
assert(C.validReference('top',boxyTee.details,{id:'T03',version:C.version})); // existing reference remains reference-only
console.log('PASS boxy fit is independent of body length; cropped references require explicit cropped length for suggestions, known regular length conflicts with art, existing reference-only selection not rewritten.');
const s07={role:'bottom',cut:'slim',details:{subtype:'trousers',hem:'open',waist:'low',waistband:'drawstring'},reference:{id:'S07',version:C.version}};
assert.deepEqual(C.artShapeConflicts(s07).map(x=>x.field),['cut','waist','waistband','hem']);
assert.deepEqual(C.artShapeConflicts({...s07,cut:'unknown',details:{subtype:'trousers'}}),[]);
assert.deepEqual(C.artShapeConflicts({...s07,cut:'wide',details:{subtype:'trousers',waist:'high',hem:'cuffed',waistband:'belt-loops'}}),[]);
const oxford={role:'top',cut:'unknown',details:{subtype:'button-shirt',material:'cotton',collar:'button-down'},reference:{id:'T12',version:C.version}};
assert.deepEqual(C.artShapeConflicts(oxford),[]); // fabric and fibre not mutually exclusive
assert.deepEqual(C.artShapeConflicts({...oxford,details:{...oxford.details,collar:'point'}}).map(x=>x.field),['collar']);
console.log('PASS: assisted reference evidence, conflict/refusal, exact model gate, color-context-only, deterministic three-choice cap.');
console.log('PASS: exact 84 reference cells, six legacy IDs, typed detail validation, schema-1 migration preserves IDs, snapshots and original photo references; new typed style recommendation is independent of legacy art and shopping coverage.');
const files=['model.js','domain.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
vm.runInNewContext(files.join('\n')+`
 const f=blankForm();Object.assign(f,{photo:image,role:'shoes',color:'White',fit:'Regular',tags:['Everyday']});
 assert(chooseFormReference(f,'F05'));assert.equal(f.details.subtype,'sneaker');assert.equal(formReference(f).id,'F05');assert.equal(formAsset(f),null);
 assert.equal(chooseFormReference(f,'S13'),false);
 const g=formRecord(f);assert.equal(g.reference.id,'F05');assert.equal(g.photo,image);assert.equal(g.asset,null);
 const edit=formFromItem(g);assert.equal(formDirty(edit),false);
 assert.equal(setFormDetail(edit,'model','Nike Air Force 1 Low'),true);assert.equal(formReference(edit),null);
 assert(chooseFormReference(edit,'F05'));assert(formDirty(edit));
 const updated=formRecord(edit,g);assert.equal(updated.id,g.id);assert.equal(updated.details.model,'Nike Air Force 1 Low');assert.notEqual(updated.contentVersion,g.contentVersion);
 assert.equal(chooseFormAsset(edit,'runner'),false);
 edit.photo=new Blob(['changed'],{type:'image/png'});assert.equal(formReference(edit),null);
 const changedRecord=formRecord(edit,g);assert.equal(changedRecord.reference,undefined);
 const d=W.empty();d.items=[g];syncOwned(d);
 assert.equal(closetItems(work(),'Active','All','Air Force').length,1);
 assert.equal(work().items[0].art,null);assert.equal(work().items[0].photo,image);
 console.log('PASS: explicit reference selection, type discrimination, details invalidation, preserved identity/photos, search and no reference artwork in Layout.');
`,{Wardrobe:W,WardrobeCatalog:C,Blob,URL,assert,console,image,structuredClone});
(async()=>{
 const actual={...valid,items:[...valid.items,cuts]};
 actual.items[3]={...cuts,id:'extra-track'};
 const b=await B.encode(actual);assert.equal(B.estimate(actual),b.size);
 const restored=await B.decode(b,{verify:async blob=>assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())],[10,20,30,40])});
 assert.deepEqual(restored.items[2].reference,baseItem.reference);
 assert.deepEqual(restored.items[2].details,baseItem.details);
 assert.equal(restored.items[3].details.hem,'open');assert.equal(restored.looks[0].items[2].asset,'runner');
 assert.equal(restored.worn[0].items[2].contentVersion,old.worn[0].items[2].contentVersion);
 const legacy=JSON.parse(await (await B.encode(migrated)).text());legacy.state.schema=1;
 const restoredOld=await B.decode(new Blob([JSON.stringify(legacy)]),{verify:async()=>{}});
 assert.equal(restoredOld.schema,3);assert.equal(restoredOld.items[0].asset,'tee');
 const bad=JSON.parse(await b.text());bad.state.items[2].reference.id='S13';
 await assert.rejects(()=>B.decode(new Blob([JSON.stringify(bad)]),{verify:async()=>{throw Error('photo must not decode before metadata validation');}}),/Invalid garment catalog/);
 console.log('PASS: versioned catalog details and explicit reference backup roundtrip, migration, original bytes, historic mappings and invalid input rejection.');
})().catch(e=>{console.error(e);process.exitCode=1;});
