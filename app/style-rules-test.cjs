/* Synthetic acceptance cases from owner inspiration; no real inventory or art. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{performance}=require('node:perf_hooks');
const W=require('./wardrobe-core.js'),C=require('./catalog.js'),O=W.construction,R=require('./style-rules.js'),M=require('./matcher.js'),B=require('./backup.js'),Shop=require('./shop.js');
const make=(id,role,type,color,cut='regular',details={},lanes=['everyday','street','refined'])=>({id,name:id,role,color,cut,details:{subtype:type,...details},lanes,asset:null,provenance:'owned',available:true,archived:false,photo:null});
const tee=make('white-tee','top','tee','white','boxy',{pattern:'solid',length:'regular',material:'cotton'});
const navy=make('navy-trouser','bottom','trousers','navy','wide',{front:'pleated',waist:'high',waistband:'belt-loops',hem:'cuffed'});
const olive=make('olive-overshirt','layer','overshirt','olive','relaxed',{material:'canvas'});
const penny=make('brown-penny','shoe','loafer','brown','regular',{material:'leather'});
const belt=make('brown-belt','accessory','belt','brown','unknown',{material:'leather'});
const socks=make('cream-socks','accessory','socks','cream','unknown');
const sneaker=make('white-sneaker','shoe','sneaker','white','regular',{shoeHeight:'low',model:'Nike Air Force 1 Low'});
const rugby=make('navy-rugby','top','rugby','navy','boxy',{pattern:'striped'});
const black=make('black-tailored','bottom','trousers','black','wide',{waistband:'belt-loops'});
const henley=make('mustard-henley','top','henley','mustard','regular',{length:'regular'});
const green=make('green-trouser','bottom','trousers','olive','straight',{waistband:'belt-loops',waist:'high'});
const derby=make('black-derby','shoe','derby','black','regular',{material:'leather'});
const shirt=make('dress-shirt','top','dress-shirt','white','regular',{collar:'point',length:'regular'});
const cream=make('tan-trouser','bottom','trousers','tan','relaxed',{front:'pleated',waistband:'belt-loops'});
const tie=make('black-tie','accessory','tie','black','unknown');
const cardigan=make('burgundy-cardigan','layer','cardigan','burgundy','regular',{material:'knit'});
const zip=make('forest-quarter-zip','layer','quarter-zip','forest','regular',{material:'knit'});
const charcoal=make('charcoal-trouser','bottom','trousers','charcoal','straight');
const linen=make('linen-shirt','top','button-shirt','stone','regular',{material:'linen',length:'regular'});
const side=make('taupe-side-adjuster','bottom','trousers','tan','wide',{waistband:'side-adjuster'});
const oversized=make('black-oversize-tee','top','tee','black','oversized',{length:'regular'});
const track=make('gray-track','bottom','track-pants','gray','straight',{material:'tricot',waistband:'drawstring',hem:'open'});
const sweats=make('grey-straight-fleece','bottom','sweatpants','gray','straight',{material:'fleece',waistband:'elastic',hem:'open'});
const jogger=make('gray-jogger','bottom','joggers','gray','tapered',{material:'fleece',waistband:'drawstring',hem:'elastic'});
const boot=make('work-boot','shoe','boot','tan','regular',{shoeHeight:'boot'});
const cargo=make('carpenter','bottom','carpenter','charcoal','baggy',{material:'canvas'});
const cases=[
 ['tucked everyday',[tee,navy,penny,olive,belt,socks],'refined','full','tucked-tailoring'],
 ['rugby + wide trousers',[rugby,black,sneaker],'refined','untucked','rugby'],
 ['henley + tailoring',[henley,green,derby,belt],'refined','full','tucked-tailoring'],
 ['collar/tie/cardigan',[shirt,cream,derby,tie,cardigan],'refined','full','academic'],
 ['collar/tie/quarter zip',[shirt,charcoal,derby,tie,zip],'refined','full','academic'],
 ['linen + side-adjusters',[linen,side,penny],'refined','full','linen'],
 ['straight track',[oversized,track,sneaker],'everyday','untucked','athletic-everyday'],
 ['straight fleece',[oversized,sweats,sneaker],'everyday','untucked','athletic-everyday'],
 ['cuffed jogger',[oversized,jogger,sneaker],'street','untucked','athletic-everyday'],
 ['utility + work boot',[tee,cargo,boot],'street','unspecified','utility']
];
for(const [name,items,lane,tuck,recipe] of cases){
 const c=O.make(O.infer(items).slots,tuck),ev=R.evaluate(items,lane,c);
 assert(ev.ok,name+': '+ev.reasons[0]);assert.equal(ev.recipe,recipe,name);
 const found=M.find(items,lane,{tuck,current:c.slots,locks:{shoe:c.slots.shoe}});
 assert.equal(found.results.length,1,name+': '+found.reason);
 assert.equal(found.results[0].recipe,recipe);
 assert.deepEqual(found.results[0].ids,c.slots);
 assert.equal(W.assetState(items,c),null); // no art mapping invented
 W.validate({...W.empty(),items});console.log('PASS '+name+' (typed recipe, exact slots and footwear lock, no manufactured art)');
}
const no=(items,lane='refined',tuck='unspecified',expect)=>{const ev=R.evaluate(items,lane,O.make(O.infer(items).slots,tuck));assert(!ev.ok,JSON.stringify(items));if(expect)assert.match(ev.reasons[0],expect);};
no([tee,track,sneaker],'refined','untucked',/athletic/i);
no([tee,side,penny,belt],'refined','full',/belt-loop/i);
no([tee,navy,penny,tie],'refined','full',/collar/i);
no([tee,{...navy,details:{subtype:'trousers'}},penny,belt],'refined','full',/Confirm belt loops/i);
no([{...tee,details:{...tee.details,length:'cropped'}},navy,penny],'refined','full',/cropped/i);
no([{...tee,details:{...tee.details,length:'long'},cut:'oversized'},navy,penny],'refined','untucked',/proportion/i);
no([{...rugby,color:'red'},black,{...sneaker,color:'pink'}],'everyday','untucked',/accent/i);
no([{...rugby,details:{subtype:'rugby',pattern:'striped'}},{...black,details:{subtype:'trousers',pattern:'checked'}},sneaker],'everyday','untucked',/pattern/i);
no([tee,navy,boot],'refined','unspecified',/recipe/i);
no([{...tee,cut:'unknown'},navy,penny],'refined','full',/known color and cut/i);
no([{...tee,details:{}},navy,penny],'refined','full',/type/i);
no([tee,navy,{...penny,provenance:'sample'}],'refined','full',/owned/i);
assert.equal(M.find([tee,navy,penny], 'refined',{locks:{shoe:'missing'}}).results.length,0);
assert.equal(M.find([tee,navy,penny,belt],'street',{tuck:'full',current:{belt:belt.id},locks:{shoe:penny.id}}).results.length,1);
assert.equal(M.find([tee,navy,penny,{...belt,lanes:['street']}],'refined',{tuck:'full',current:{belt:belt.id}}).results.length,0);
// Style must not recommend a purchase merely because the legacy shopping
// evaluator cannot understand the newer cuts; a preview stays hypothetical.
const existing=[oversized,track,sneaker];
assert.equal(Shop.find(existing,'everyday','shoe').targets.length,0);
assert.match(Shop.find(existing,'everyday','shoe').reason,/already have a rule-compatible outfit/i);
const candidate={...penny,provenance:'hypothetical'};
assert(R.evaluatePreview([tee,navy,candidate],'refined',candidate.id).ok);
assert(!R.evaluate([tee,navy,candidate],'refined').ok);
assert(!R.evaluatePreview([tee,navy,candidate],'refined','wrong').ok);
assert(!R.evaluatePreview([{...tee,provenance:'hypothetical'},navy,candidate],'refined',candidate.id).ok);
const early={...tee,id:'aaa-basic',name:'A basic tee'},late={...linen,id:'zzz-linen',name:'Z linen shirt'},pool=[early,late,navy,penny];
const ranking=M.find(pool,'refined');assert.equal(ranking.checked,2);assert.equal(ranking.results[0].ids.top,late.id);
assert.deepEqual(ranking,M.find([...pool].reverse(),'refined'));assert(!Object.hasOwn(ranking.results[0],'rank'));
const lots=Array.from({length:21},(_,i)=>({...early,id:'top-'+i}));
const start=performance.now(),stress=M.find([...lots,...Array.from({length:21},(_,i)=>({...navy,id:'bottom-'+i})),...Array.from({length:21},(_,i)=>({...penny,id:'shoe-'+i}))],'refined');
assert.equal(stress.checked,8000);assert.equal(stress.results.length,3);assert.equal(stress.bounded,true);
assert.equal(new Set(stress.results.map(r=>M.key(r.ids))).size,3);
console.log('PASS negative coverage and ranked deterministic search; 8000 checks in '+Math.round(performance.now()-start)+' ms on this Node host (not phone timing).');
const example=[shirt,cream,derby,cardigan,tie,belt,socks,penny],data={...W.empty(),items:example};
const code=['model.js','domain.js','feedback-ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const ui=fs.readFileSync(__dirname+'/ui.js','utf8').split("document.addEventListener('click'")[0];
const ctx={Wardrobe:W,WardrobeCatalog:C,WardrobeMatcher:M,Blob,URL,assert,console,structuredClone,data,ART:{},out:{}};
vm.runInNewContext(code+'\n'+ui+`
 syncOwned(data);const w=work();w.intent='Elevated casual';
 for(const [slot,id] of Object.entries({top:'dress-shirt',bottom:'tan-trouser',shoes:'black-derby',midlayer:'burgundy-cardigan',tie:'black-tie',belt:'brown-belt',socks:'cream-socks'}))assert(changePiece(w,slot,id,{anchor:slot==='midlayer'}));
 assert(setTuck(w,'full'));const prior={...w.outfit};
 assert.notEqual(suggestOwned(w),'none');assert.equal(w.outfit.midlayer,prior.midlayer);assert.equal(w.outfit.tie,prior.tie);assert.equal(w.tuck,'full');assert.equal(w.outfit.belt,prior.belt);assert.equal(w.match.recipeName,'Layered academic');
 assert(stylePage().includes('Layered academic'));assert(stylePage().includes('Mannequin unavailable'));
 const snap=captureOwned(w,data,'Synthetic layered outfit');assert.equal(snap.method,'rules');assert.equal(snap.styleAssessment.engine,'style-rules-2');assert.equal(snap.styleAssessment.recipe,'academic');
 assert.equal(projectSnapshot(snap).manual,false);
 out.snap=snap;out.data=data;
 assert(changePiece(w,'shoes',w.outfit.shoes,{anchor:true}));
 w.intent='Streetwear';assert.notEqual(suggestOwned(w),'none');assert.equal(w.outfit.midlayer,prior.midlayer);assert.equal(w.tuck,'full');
 w.match=null;assert.equal(captureOwned(w,data,'Manual choice').styleAssessment,undefined);
 // A locked sneaker missing height is not silently replaced or marked as
 // validated for elevated casual; manual layout/history remains available.
 const sparse={...W.empty(),items:[data.items[0],data.items[1],{...data.items[2],id:'unknown-height-sneaker',asset:null,color:'white',details:{subtype:'sneaker'}}]};
 syncOwned(sparse,{reset:true});w.intent='Elevated casual';
 for(const [slot,id] of Object.entries({top:sparse.items[0].id,bottom:sparse.items[1].id,shoes:sparse.items[2].id}))assert(changePiece(w,slot,id,{anchor:slot==='shoes'}));
 const priorDraft=JSON.stringify(w.outfit);
 assert.equal(suggestOwned(w),'none');assert.equal(JSON.stringify(w.outfit),priorDraft);assert(w.locked.includes('shoes'));assert(w.match.reason.includes('sneaker height'));
 assert(stylePage().includes('No suitable outfit')||stylePage().includes('Record sneaker height'));
 const manual=captureOwned(w,sparse,'Manual despite incomplete metadata');assert.equal(manual.method,'manual');assert.equal(manual.styleAssessment,undefined);
 
 `,ctx);
(async()=>{
 const d={...ctx.out.data,looks:[ctx.out.snap],worn:[{...ctx.out.snap,id:'worn-fixture'}]};
 const copy=await B.decode(await B.encode(d),{verify:async()=>{}});
 assert.deepEqual(copy.looks[0].styleAssessment,JSON.parse(JSON.stringify(d.looks[0].styleAssessment)));
 assert.deepEqual(copy.worn[0].styleAssessment,JSON.parse(JSON.stringify(d.worn[0].styleAssessment)));
 // A legacy historical assessment is preserved by today's reader; do not
 // reinterpret rules-1 as rules-2 or recalculate the old look.
 const legacy={...d,looks:[{...d.looks[0],styleAssessment:{engine:'style-rules-1',recipe:'academic'}}]};
 const legacyCopy=await B.decode(await B.encode(legacy),{verify:async()=>{}});
 assert.equal(legacyCopy.looks[0].styleAssessment.engine,'style-rules-1');
 
 assert.throws(()=>W.validate({...d,looks:[{...d.looks[0],method:'manual'}]}),/style assessment/i);
 assert.throws(()=>W.migrate({...W.empty(),schema:2,looks:[{...d.looks[0],construction:undefined}]}),/style assessment/i);
 console.log('PASS actual draft/why label, preserved accessories/tuck, history provenance and versioned backup; no art required.');
})().catch(e=>{console.error(e);process.exitCode=1});
