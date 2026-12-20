/* Explicit preference and private compatibility boundary. Synthetic data only. */
'use strict';
const assert=require('node:assert/strict'),W=require('./wardrobe-core'),M=require('./matcher'),B=require('./backup'),K=require('./compact-backup'),S=require('./store'),F=require('./feedback');
const owned=(g,id)=>({...g,id,name:id,asset:null,provenance:'owned',contentVersion:'r1'});
const demo=W.demo(),top=owned(demo.find(g=>g.role==='top'),'a-top'),other={...top,id:'b-top',name:'b-top'},bottom=owned(demo.find(g=>g.role==='bottom'),'bottom'),shoe=owned(demo.find(g=>g.role==='shoe'),'shoe');
for(const g of [top,other,bottom,shoe])g.lanes=['everyday','street','refined'];
const items=[top,other,bottom,shoe],lane='everyday',ratings=F.empty(),match=M.find(items,lane);
assert.equal(match.results.length,2);const first=match.results[0].ids.top,second=match.results[1].ids.top;
function rate(id,topId,verdict,day='2026-12-19',created='2026-12-19T12:00:00.000Z'){
 const selected=[items.find(g=>g.id===topId),bottom,shoe];
 return F.makeRating({id,created,day,lane,items:selected,tuck:'unspecified',engine:M.version,recipe:match.results[0].recipe,verdict,reason:verdict==='not-for-me'?'Not my proportions':'',seconds:23});
}
(async()=>{
 const onlyFavorite=F.empty();onlyFavorite.enabled=true;F.favorite(onlyFavorite,second,true);
 assert.equal(M.find(items,lane,{feedback:onlyFavorite}).results[0].ids.top,second);
 F.upsert(ratings,rate('one',first,'not-for-me'));F.favorite(ratings,second,true);
 assert.deepEqual(M.find(items,lane,{feedback:ratings}),match,'ratings are opt-in; disabled must preserve baseline');
 ratings.enabled=true;
 let result=M.find(items,lane,{feedback:ratings});assert.equal(result.results.length,1);assert.equal(result.results[0].ids.top,second);
 assert(result.results[0].notes.some(n=>n.includes('favorite')));
 assert.equal(M.find(items,'street',{feedback:ratings}).results.length,M.find(items,'street').results.length,'ratings are occasion-specific');
 assert.equal(M.find(items,lane,{feedback:ratings,locks:{top:first}}).reason.includes('marked Not for me'),true);
 const changed=items.map(g=>g.id===first?{...g,contentVersion:'r2'}:g);
 assert(M.find(changed,lane,{feedback:ratings}).results.some(r=>r.ids.top===first),'negative rating must not carry over a revised garment');
 F.upsert(ratings,rate('two',second,'not-for-me'));assert(M.find(items,lane,{feedback:ratings}).reason.includes('marked Not for me'));
 F.upsert(ratings,rate('newid',first,'wearable'));assert.equal(ratings.ratings.length,2);assert.equal(ratings.ratings.find(r=>r.verdict==='wearable').id,'one');
 result=M.find(items,lane,{feedback:ratings});assert.equal(result.results[0].ids.top,first);
 assert(result.results[0].notes.some(n=>n.includes('Wearable')));
 F.upsert(ratings,rate('nextday',first,'not-for-me','2026-12-20','2026-12-20T12:00:00.000Z'));
 assert.equal(ratings.ratings.length,3);assert.equal(M.find(items,lane,{feedback:ratings}).results.length,0);
 // Locks, availability and rules remain mandatory even with favorite/positive evidence.
 assert.equal(M.find(items.map(g=>g.id===second?{...g,available:false}:g),lane,{feedback:ratings,locks:{top:second}}).results.length,0);
 const d={...W.empty(),items,feedback:ratings};W.validate(d);
 const json=await B.encode(d),compact=await K.encode(d);
 const header=new DataView(await compact.slice(0,K.HEADER).arrayBuffer()),length=header.getUint32(8),manifest=JSON.parse(await compact.slice(K.HEADER,K.HEADER+length).text());assert.equal(manifest.version,2);
 const regular=await K.encode(W.empty()),regularLength=new DataView(await regular.slice(0,K.HEADER).arrayBuffer()).getUint32(8);
 assert.equal(JSON.parse(await regular.slice(K.HEADER,K.HEADER+regularLength).text()).version,1);
 assert.equal(JSON.parse(await json.text()).format,'wardrobe-local-backup-feedback-v1');
 assert.deepEqual((await B.decode(json)).feedback,ratings);assert.deepEqual((await K.decode(compact)).feedback,ratings);
 assert.equal(S.envelope(d,1).version,4);assert.equal(S.envelope(W.empty(),2,4).version,4);
 assert.equal(JSON.parse(await (await B.encode(W.empty())).text()).format,'wardrobe-local-backup');
 for(const mutate of [f=>f.enabled=1,f=>f.favorites.push(f.favorites[0]),f=>f.favorites=Array(1),f=>f.ratings[0].verdict='maybe',f=>f.ratings[0].reason='x'.repeat(181),f=>f.ratings[0].pieces[1].slot='top',f=>f.ratings[0].seconds=-1,f=>f.ratings.push({...f.ratings[0]}),f=>f.ratings[0].extra=true]){
  const invalid=W.clone(d);mutate(invalid.feedback);assert.throws(()=>W.validate(invalid),/feedback/i);
 }
 const raw=JSON.parse(await json.text());raw.format='wardrobe-local-backup';await assert.rejects(B.decode(new Blob([JSON.stringify(raw)])),/feedback/i);
 console.log('PASS explicit opt-in, favorite/positive preference, exact occasion/revision avoidance, no-match and hard-lock guards, daily correction, legacy wrappers, JSON/compact feedback roundtrip and marker 4.');
})().catch(e=>{console.error(e);process.exitCode=1;});
