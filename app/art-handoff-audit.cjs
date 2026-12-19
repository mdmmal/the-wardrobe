/* Read-only, pinned-source art handoff review. Does not create approval
 * ledgers, import a runtime bundle, alter the artwork, or deploy. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),A=require('./art-pack'),I=require('./import-art-pack.cjs'),C=require('./catalog'),O=require('./construction');
function compare(prior,current){
 assert.deepEqual(current.pose,prior.pose,'Immutable master pose changed');
 for(const [id,p] of Object.entries(prior.parts))assert.deepEqual(current.parts[id],p,'Previous part changed: '+id);
 for(const [id,c] of Object.entries(prior.cases))assert.deepEqual(current.cases[id],c,'Previous case changed: '+id);
 const additive=[];
 for(const [id,a] of Object.entries(prior.assets)){
  const n=current.assets[id];assert(n,'Missing prior asset: '+id);
  const {parts:oldParts,...oldBody}=a,{parts:newParts,...newBody}=n;
  assert.deepEqual(newBody,oldBody,'Previous asset identity changed: '+id);
  assert(oldParts.every(p=>newParts.includes(p)),'Previous asset part removed: '+id);
  if(newParts.length!==oldParts.length)additive.push({id,added:newParts.filter(p=>!oldParts.includes(p))});
 }
 return {retainedParts:Object.keys(prior.parts).length,retainedCases:Object.keys(prior.cases).length,retainedAssets:Object.keys(prior.assets).length,additive};
}
async function audit(root,commit,priorFile,caseIds){
 assert(/^[0-9a-f]{40}$/.test(commit),'Pin exact art source commit');
 const source=I.readSource(root),prior=A.inspect(JSON.parse(fs.readFileSync(priorFile,'utf8'))),current=source.normalized;
 const counts={assets:Object.keys(current.assets).length,parts:Object.keys(current.parts).length,cases:Object.values(current.cases).reduce((acc,c)=>(acc[c.status]=(acc[c.status]||0)+1,acc),{})};
 const report={sourceCommit:commit,exportVersion:current.exportVersion,manifestSha256:source.manifestSha256,counts,compatibility:compare(prior,current),ownerApproved:0,mechanical:null};
 if(caseIds.length){
  const {pack,master,images,total}=await I.compile(root,{sourceCommit:commit,caseIds,qa:true});
  assert.throws(()=>A.registry([pack]),/approval channel/,'QA channel must not enter production registry');
  const ref=require(path.join(root,'render.cjs'));assert.deepEqual(A.inspect(ref.m),current,'Independent renderer uses different manifest');
  const actual={master:await loadImage(path.join(root,ref.m.pose.path)),files:{}};
  for(const id of Object.keys(pack.parts))actual.files[id]=await loadImage(path.join(root,ref.m.parts[id].path));
  const index=A.registry([pack],{qa:true});
  const results=[];
  for(const id of caseIds){
   const cv=createCanvas(...A.POSE.canvas),scratch=createCanvas(...A.POSE.canvas);
   A.compose(cv,scratch,pack,id,master,images);
   const pixels=c=>Buffer.from(c.getContext('2d').getImageData(0,0,...A.POSE.canvas).data);
   const left=pixels(cv),right=pixels(ref.compose(actual,id));
   assert(left.equals(right),id+' differs from pinned independent art renderer');
   // Exercise real catalog/owned match resolution for all-reference cases.
   // Synthetic metadata only; never claims ownership or fit.
   const c=pack.cases[id];let resolver='not-run-legacy';
   if(c.assets.every(a=>pack.assets[a.id].referenceCell!==null)){
    const pieces=c.assets.map(a=>{
     const r=C.find(pack.assets[a.id].referenceCell);
     const item={id:a.id,role:r.role,name:r.name,color:r.basePalette[0],cut:r.cut||'regular',asset:null,provenance:'owned',details:{subtype:r.subtype,...(r.modelTarget?{model:r.modelTarget}:{})},reference:{id:r.id,version:C.version}};
     const links=A.candidates(index,item);assert.equal(links.length,1,id+' reference link');return {...item,artLink:links[0]};
    });
    const construction=O.make(O.infer(pieces).slots,c.presentation.tuck==='full_tuck'?'full':'untucked');
    const hit=A.resolve(index,pieces,construction);assert.equal(hit?.caseId,id,id+' exact resolver');assert.equal(A.lookupCase(index,hit.key)?.id,id,id+' loader lookup');
    assert.equal(A.resolve(index,pieces.map((g,i)=>i===0?{...g,artLink:null}:g),construction),null);
    assert.equal(A.resolve(index,pieces.map((g,i)=>i===0?{...g,color:g.color==='red'?'blue':'red'}:g),construction),null);
    resolver='exact-synthetic-owned';
   }
   results.push({id,status:'exact-native-rgba',rgbaSha256:I.sha(left),resolver});
  }
  report.mechanical={qaPackId:pack.packId,parts:Object.keys(pack.parts).length,sourceBytes:total,cases:results,productionRejected:true};
 }
 return report;
}
if(require.main===module)(async()=>{
 const [root,commit,prior,...cases]=process.argv.slice(2);assert(root&&commit&&prior,'Usage: art-handoff-audit.cjs ART_ROOT EXACT_COMMIT PRIOR_MANIFEST [REVIEWED_CASE ...]');
 console.log(JSON.stringify(await audit(path.resolve(root),commit,path.resolve(prior),cases),null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={compare,audit};
