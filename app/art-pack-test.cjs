const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const W=require('./wardrobe-core.js'),C=require('./catalog.js'),O=W.construction,A=W.artPack,I=require('./import-art-pack.cjs'),B=require('./backup.js');
const bytes=fs.readFileSync(__dirname+'/fixtures/art-pack-0.3.0-manifest.json'),raw=JSON.parse(bytes);
assert.equal(I.sha(bytes),'765023fc7a72771bd298948ebc119432868782a08401c813117cb44e4636ba87');
const n=A.inspect(raw),counts=Object.values(n.cases).reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{});
assert.equal(Object.keys(n.assets).length,29);assert.equal(Object.keys(n.parts).length,61);assert.deepEqual(counts,{'legacy-candidate':8,reviewed:51,candidate:18});
 // Read-only handoff audit: check compatibility after schema validation.
 const H=require('./art-handoff-audit.cjs');
 assert.deepEqual(H.compare(n,structuredClone(n)),{retainedParts:61,retainedCases:77,retainedAssets:29,additive:[]});
 const advanced=structuredClone(n);advanced.assets['legacy-tee'].parts.push('new-contact-v1');
 assert.deepEqual(H.compare(n,advanced).additive,[{id:'legacy-tee',added:['new-contact-v1']}]);
 for(const [edit,reason] of [
  [x=>x.pose.sha256='f'.repeat(64),/master pose changed/],
  [x=>delete x.parts[Object.keys(x.parts)[0]],/part changed/],
  [x=>x.cases[Object.keys(x.cases)[0]].ops.reverse(),/case changed/],
  [x=>x.assets['legacy-tee'].version++,/asset identity changed/],
  [x=>x.assets['legacy-tee'].parts.pop(),/asset part removed/]
 ]){const changed=structuredClone(n);edit(changed);assert.throws(()=>H.compare(n,changed),reason);}
 console.log('PASS: read-only art handoff monotonic compatibility audit, appended parts allowed, changed/removed pose/identity/part/case blocked.');

const ids=['s07-belt-f09-black-penny','s07-belt-f05-af1-white','s02-tie-vneck-f09-black-penny','s08-socks-black-belt-f09-black-penny'];
for(const mutate of [
 x=>x.pose.sha256='f'.repeat(64),
 x=>Object.values(x.parts)[0].path='../secret.png',
 x=>Object.values(x.parts)[0].x=992,
 x=>Object.values(x.parts)[0].owner='f09-black-penny',
 x=>x.cases[ids[0]].assets[0].version=999,
 x=>x.cases[ids[0]].ops.push({op:'execute'}),
 x=>x.cases[ids[0]].ops.push({op:'source-over',part:Object.values(x.assets['legacy-runner'].parts)[0]}),
 x=>x.cases[ids[0]].assets.pop(),
 x=>x.cases['duplicate']={...x.cases[ids[0]]},
 x=>delete x.parts[Object.keys(x.parts)[0]],
 x=>delete x.coverage.T01
]){const copy=structuredClone(raw);mutate(copy);assert.throws(()=>A.inspect(copy),/Invalid art pack/);}
assert.throws(()=>I.subset(n,[Object.keys(n.cases).find(k=>n.cases[k].status==='candidate')]),/reviewed/);
const metadata={...I.subset(n,ids),format:'wardrobe-runtime-art-v1',sourceCommit:'4adbc9239e91950a48a3b65192751ed4d702a4fd',manifestSha256:I.sha(bytes),channel:'qa',approvalDigest:null,approvedCases:ids};
metadata.packId=I.sha(I.stable(metadata));
assert.throws(()=>A.registry([metadata]),/approval channel/);
const index=A.registry([metadata],{qa:true});
// v0.6 uses literal full_tuck identifiers and prepared-candidate coverage.
const alias=ids[0]+'-full_tuck',suffixSource=structuredClone(raw);
suffixSource.cases[alias]=suffixSource.cases[ids[0]];delete suffixSource.cases[ids[0]];
const suffixNorm=A.inspect(suffixSource);
const suffixPack={...metadata,...I.subset(suffixNorm,[alias]),approvedCases:[alias]};
delete suffixPack.packId;suffixPack.packId=I.sha(I.stable(suffixPack));
const suffixIndex=A.registry([suffixPack],{qa:true}),suffixKey='pack:'+suffixPack.packId+':'+alias;
assert.equal(A.lookupCase(suffixIndex,suffixKey).id,alias);
assert.equal(A.lookupCase(suffixIndex,'pack:'+suffixPack.packId+':'+ids[0]),null);
for(const bad of ['x_other','x-full_tuck-extra','../x-full_tuck','x:full_tuck','x'.repeat(97)+'-full_tuck','constructor-full_tuck']){
 assert.equal(A.validCaseId(bad),false);assert.equal(A.lookupCase(suffixIndex,'pack:'+suffixPack.packId+':'+bad),null);
 const x=structuredClone(raw);x.cases[bad]=x.cases[ids[0]];delete x.cases[ids[0]];assert.throws(()=>A.inspect(x),/Invalid art pack/);
}
const wrongTuck=structuredClone(suffixSource);wrongTuck.cases[alias].presentation.tuck='untucked';assert.throws(()=>A.inspect(wrongTuck),/presentation/);
const diagnostic=structuredClone(raw),asset=diagnostic.coverage.T01.asset;
diagnostic.coverage.T01.status='prepared-candidate';
assert.throws(()=>A.inspect(diagnostic),/diagnostic coverage/);
diagnostic.assets[asset].status='candidate';
const diagnosticNorm=A.inspect(diagnostic),diagnosticCase=Object.keys(diagnosticNorm.cases).find(k=>diagnosticNorm.cases[k].status==='reviewed'&&diagnosticNorm.cases[k].assets.some(a=>a.id===asset));
assert(diagnosticCase);assert.throws(()=>I.subset(diagnosticNorm,[diagnosticCase]),/non-reviewed artwork/);
assert.throws(()=>A.registry([suffixPack]),/approval channel/);
console.log('PASS: exact full_tuck case IDs, safe browser lookup, diagnostic-only coverage and preflight rejection.');

const photo=new Blob(['fixture'],{type:'image/png'});
const owned=id=>{const asset=n.assets[id],r=C.find(asset.referenceCell);const g={id,role:r.role,name:r.name,color:r.basePalette[0],cut:r.cut||'unknown',lanes:[],asset:null,provenance:'owned',available:true,archived:false,photo,details:{subtype:r.subtype,...(r.modelTarget?{model:r.modelTarget}:{})},reference:{id:r.id,version:C.version}};return g;};
const confirm=g=>{const links=A.candidates(index,g);assert.equal(links.length,1);return {...g,artLink:links[0]};};
const tee={...W.demo().find(x=>x.asset==='tee'),id:'tee',provenance:'owned'};
const bottom=owned('s07-cuffed-trousers'),penny=owned('f09-black-penny'),af1=owned('f05-af1-white'),belt=owned('s13-brown-belt');
bottom.details.waistband='belt-loops';
// Regression: a manually browsed visual reference is not permission to
// contradict explicitly recorded silhouette or garment construction.
assert.equal(A.candidates(index,{...bottom,cut:'slim'}).length,0,'Slim trousers cannot confirm a wide reference');
assert.equal(A.candidates(index,{...bottom,details:{...bottom.details,hem:'open'}}).length,0,'Open hem cannot confirm a cuffed reference');
assert.equal(A.candidates(index,{...bottom,details:{...bottom.details,waist:'low'}}).length,0,'Low rise cannot confirm high rise');
assert.equal(A.candidates(index,{...bottom,details:{...bottom.details,waistband:'drawstring'}}).length,0,'Drawstring cannot confirm belt-loop reference');
assert.equal(A.candidates(index,{...bottom,cut:'unknown'}).length,1,'Unspecified metadata still permits explicit visual review');

assert.equal(A.candidates(index,{...af1,color:'red'}).length,0);
assert.equal(A.candidates(index,{...af1,details:{subtype:'sneaker',model:'Air Jordan 1'}}).length,0);
assert.equal(A.candidates(index,{...af1,reference:{...af1.reference,version:'future'}}).length,0);
const pieces=[tee,confirm(bottom),confirm(penny),confirm(belt)];
const make=(p,tuck='full')=>O.make(O.infer(p).slots,tuck);
assert.equal(A.resolve(index,pieces,make(pieces)).caseId,ids[0]);
const conflictingPieces=pieces.map(g=>g.id===bottom.id?{...g,cut:'slim'}:g);
assert.equal(A.resolve(index,conflictingPieces,make(conflictingPieces)),null);
const conflictingHistory={...W.empty(),items:conflictingPieces,looks:[{...W.snapshot(conflictingPieces,'everyday','Older conflicting mapping'),construction:make(conflictingPieces)}]};
W.validate(conflictingHistory); // historical metadata remains readable; renderer fails closed

const aliasPieces=pieces.map(g=>g.artLink?{...g,artLink:{...g.artLink,packId:suffixPack.packId}}:g);
assert.equal(A.resolve(suffixIndex,aliasPieces,make(aliasPieces)).key,suffixKey);
const swap=[tee,confirm(bottom),confirm(af1),confirm(belt)];
assert.equal(A.resolve(index,swap,make(swap)).caseId,ids[1]);
for(const p of [[tee,bottom,confirm(penny),confirm(belt)],[tee,confirm(bottom),confirm(penny)],[{...tee,provenance:'sample'},...pieces.slice(1)],[{...tee,color:'red'},...pieces.slice(1)],[...pieces.slice(0,3),{...pieces[3],artLink:{...pieces[3].artLink,assetVersion:88}}]])assert.equal(A.resolve(index,p,make(p)),null);
assert.equal(A.resolve(index,pieces,make(pieces,'unspecified')),null);
assert.equal(A.resolve(index,pieces,make(pieces,'untucked')),null);
assert.equal(A.resolve(new Map(),pieces,make(pieces)),null);
assert.equal(W.assetState(W.demo().slice(0,3)).shoe,'runner');
W.validate({...W.empty(),items:pieces});
const snapshot={...W.snapshot(pieces,'everyday','Synthetic'),construction:make(pieces)};
const data={...W.empty(),items:pieces,looks:[snapshot]};
assert.throws(()=>W.validate({...data,items:[{...pieces[1],artLink:{...pieces[1].artLink,color:'red'}}]}),/art link/);
assert.throws(()=>W.migrate({...data,schema:2,looks:[]}),/older schema/);
(async()=>{
 // Exercise the real browser client's pre-decode branch with a failing
 // offline mock: exact tuck reaches the integrity-controlled reader; unsafe
 // and unknown keys fail without attempting to read any path.
 const nodes=[suffixKey,'pack:'+suffixPack.packId+':x_other','pack:'+suffixPack.packId+':missing'].map(key=>({dataset:{artPackKey:key,renderMode:'idle'},isConnected:true}));
 const reads=[];
 const browser={WardrobeArtPack:A};
 vm.runInNewContext(fs.readFileSync(__dirname+'/art-pack-client.js','utf8'),browser);
 browser.WardrobeArtPackClient.browserClient(suffixIndex,{read:async(...args)=>{reads.push(args);throw Error('Intentional unavailable fixture');}}).hydrate({querySelectorAll:()=>nodes});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(reads,[[suffixPack.packId,'master.png']]);
 assert(nodes.every(n=>n.dataset.renderMode==='unavailable'));
 const backup=await B.encode(data),restored=await B.decode(backup,{verify:async()=>{}});
 assert.deepEqual(restored.items.map(g=>g.artLink),pieces.map(g=>g.artLink));assert.deepEqual(restored.looks[0].items[1].artLink,pieces[1].artLink);
 assert.equal(await restored.items[1].photo.text(),'fixture');
 const restoredConflict=await B.decode(await B.encode(conflictingHistory),{verify:async()=>{}});
 assert.deepEqual(restoredConflict.items[1].artLink,pieces[1].artLink);
 assert.deepEqual(restoredConflict.looks[0].items[1].artLink,pieces[1].artLink);
 assert.equal(A.resolve(index,restoredConflict.items,restoredConflict.looks[0].construction),null);
 assert.equal(await restoredConflict.items[1].photo.text(),'fixture');

 // No registry is present in the default application: retain old IDs, but use Layout.
 const code=['model.js','domain.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
 vm.runInNewContext(code+`
 const g=fixture.items[1],f=formFromItem(g);
 assert.equal(formDirty(f),false);assert.equal(A.linkKey(formArtLink(f)),A.linkKey(g.artLink));
 assert.equal(A.linkKey(formRecord(f,g).artLink),A.linkKey(g.artLink));
 assert.equal(projectSnapshot(fixture.looks[0]).art,null);
 assert.equal(chooseArtLink(f,A.linkKey(g.artLink)),false);
 f.color='Black';assert.equal(formArtLink(f),null);
 assert.equal(formRecord(f,g).artLink,undefined);
 `,{Wardrobe:W,WardrobeCatalog:C,assert,fixture:restored,Blob,URL,structuredClone});
 // Inject a QA registry only into this disposable VM; no owner-approved
 // package is created and the real application's build still rejects it.
 vm.runInNewContext(code+`
 const f=formFromItem(fixture.items[1]);f.artLink=null;
 assert.equal(formArtOptions(f).length,1);
 assert(chooseArtLink(f,A.linkKey(formArtOptions(f)[0])));
 const saved=formRecord(f,fixture.items[1]);assert.equal(saved.photo,fixture.items[1].photo);
 assert.equal(ownedArt(fixture.items.map(projectItem),fixture.looks[0].construction).split(':')[2],'s07-belt-f09-black-penny');
 assert.equal(projectSnapshot(fixture.looks[0]).art.split(':')[2],'s07-belt-f09-black-penny');
 assert(chooseArtLink(f,''));assert.equal(formArtLink(f),null);assert(formDirty(f));
 // Re-select the comparable reference manually after changing cut. The
 // reference can remain, but cannot confer a mapped illustration.
 f.fit='Slim';assert(chooseFormReference(f,fixture.items[1].reference.id));
 assert(formReference(f));assert.equal(formArtOptions(f).length,0);
 assert.equal(chooseArtLink(f,A.linkKey(fixture.items[1].artLink)),false);
 const changed=formRecord(f,fixture.items[1]);assert.equal(changed.artLink,undefined);
 assert.equal(changed.photo,fixture.items[1].photo);

 `,{Wardrobe:{...W,artPack:{...A,registry:()=>index}},WardrobeCatalog:C,assert,fixture:restored,Blob,URL,structuredClone});
 console.log('PASS: conflicting shape/hem/waist/waistband refusal at selection and runtime, manual reference remains usable, historical art links and original bytes preserved.');
 console.log('PASS art metadata, malformed/foreign cases, QA approval quarantine, explicit model/color matching, exact owned swap/tuck resolution, unsupported fallback, historical backup and absent-pack preservation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
