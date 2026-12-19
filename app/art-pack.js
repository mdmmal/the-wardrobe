/* Shared exact-case adapter. Art branch supplies native geometry; this module
 * never invents a contact, infers ownership, recolors, or approves artwork. */
(function(root){
'use strict';
const C=typeof module!=='undefined'?require('./catalog.js'):root.WardrobeCatalog;
const O=typeof module!=='undefined'?require('./construction.js'):root.WardrobeConstruction;
const POSE={id:'pilot-front-a-v3',canvas:[992,1585],sha256:'1d3609601e89b09620f080538a7c23d2313c6a709f577f74f49078a5033659e9'};
const roleSlot={base:'top',bottom:'bottom',footwear:'shoe',outer:'layer',intermediate:'midlayer',belt:'belt',neckwear:'tie',hosiery:'socks',eyewear:'eyewear',wristwear:'watch',bag:'bag',headwear:'headwear'};
const categorySlot={base:'top',bottom:'bottom',footwear:'shoe',outer:'outerwear',intermediate:'knitwear',belt:'accessory',neckwear:'accessory',hosiery:'accessory',eyewear:'accessory',wristwear:'accessory',bag:'accessory',headwear:'accessory'};
const legacy={tee:'legacy-tee',denim:'legacy-denim',runner:'legacy-runner',loafer:'legacy-loafer',jacket:'legacy-overshirt',cap:'legacy-cap'};
const legacySlot={tee:'top',denim:'bottom',runner:'shoe',loafer:'shoe',jacket:'layer',cap:'headwear'};
const slug=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,95}$/.test(x)&&!['constructor','prototype'].includes(x);
// Case IDs are not filenames. v0.6 authors use a literal full_tuck
// presentation suffix; preserve those exact IDs without broadening asset or
// PNG path slugs or allowing arbitrary punctuation.
const validCaseId=x=>slug(x)||typeof x==='string'&&x.length<=96&&x.endsWith('-full_tuck')&&slug(x.slice(0,-10));
const hash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const version=x=>Number.isInteger(x)&&x>0&&x<=100000;
const exportVersion=x=>typeof x==='string'&&/^art-pack-\d+\.\d+\.\d+$/.test(x);
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,list)=>record(x)&&Object.keys(x).sort().join(',')===list.slice().sort().join(',');
const assert=(ok,why)=>{if(!ok)throw Error('Invalid art pack: '+why)};
const exactPose=p=>record(p)&&p.id===POSE.id&&JSON.stringify(p.canvas)===JSON.stringify(POSE.canvas)&&p.sha256===POSE.sha256;
const linkKey=x=>x?JSON.stringify([x.packId,x.assetId,x.assetVersion,x.poseId,x.referenceId,x.color]):'';
function validLink(item,link=item?.artLink){
 if(link===undefined||link===null)return true;
 return keys(link,['packId','assetId','assetVersion','poseId','referenceId','color'])&&hash(link.packId)&&slug(link.assetId)&&version(link.assetVersion)&&link.poseId===POSE.id&&item.asset===null&&item.reference?.id===link.referenceId&&C.find(link.referenceId)?.basePalette[0]===link.color&&item.color===link.color;
}
const caseKey=(assets,tuck)=>JSON.stringify([tuck,...assets.map(a=>a.id+'@'+a.version).sort()]);
function inspect(raw,{partial=false}={}){
 assert(record(raw)&&exportVersion(raw.exportVersion)&&exactPose(raw.pose),'export/pose');
 assert(record(raw.assets)&&record(raw.parts)&&record(raw.cases),'asset tables');
 const assets={},parts={},cases={},signatures=new Set(),cells=new Set();
 assert(Object.keys(raw.assets).length<=100&&Object.keys(raw.parts).length<=500&&Object.keys(raw.cases).length<=5000,'catalog bounds');
 for(const [id,a] of Object.entries(raw.assets)){
  assert(slug(id)&&record(a)&&a.slug===id&&version(a.version)&&Object.hasOwn(roleSlot,a.role)&&a.category===categorySlot[a.role]&&['reviewed','candidate','rejected'].includes(a.status),'asset '+id);
  assert(Array.isArray(a.basePalette)&&a.basePalette.length>0&&a.basePalette.length<=12&&a.basePalette.every(x=>typeof x==='string'&&x.length<=80&&x.length>0),'palette '+id);
  assert(Array.isArray(a.parts)&&a.parts.length>0&&new Set(a.parts).size===a.parts.length&&a.parts.every(slug),'part list '+id);
  let primaryColor=null,modelTarget=null;
  if(a.referenceCell===null){const old=Object.keys(legacy).find(k=>legacy[k]===id);assert(old&&roleSlot[a.role]===legacySlot[old],'legacy '+id);}
  else {const r=C.find(a.referenceCell);assert(r&&!cells.has(r.id)&&O.slotFor({role:r.role,details:{subtype:r.subtype}})===roleSlot[a.role],'reference role '+id);cells.add(r.id);primaryColor=r.basePalette[0];modelTarget=r.modelTarget||null;}
  assets[id]={slug:id,referenceCell:a.referenceCell,version:a.version,category:a.category,role:a.role,slot:roleSlot[a.role],basePalette:[...a.basePalette],primaryColor,modelTarget,parts:[...a.parts],status:a.status};
 }
 for(const [id,p] of Object.entries(raw.parts)){
  assert(slug(id)&&record(p)&&p.path==='assets/'+id+'.png'&&hash(p.sha256)&&Object.hasOwn(assets,p.owner)&&assets[p.owner].parts.includes(id),'part path/hash/owner '+id);
  assert([p.x,p.y,p.width,p.height].every(Number.isInteger)&&p.x>=0&&p.y>=0&&p.width>0&&p.height>0&&p.x+p.width<=POSE.canvas[0]&&p.y+p.height<=POSE.canvas[1],'part bounds '+id);
  assert(['source-over','destination-out'].includes(p.operation),'part operation '+id);
  parts[id]={path:p.path,sha256:p.sha256,x:p.x,y:p.y,width:p.width,height:p.height,owner:p.owner,operation:p.operation};
 }
 for(const a of Object.values(assets))assert(a.parts.every(id=>Object.hasOwn(parts,id)&&parts[id].owner===a.slug),'missing or foreign part '+a.slug);
 for(const [id,c] of Object.entries(raw.cases)){
  assert(validCaseId(id)&&record(c)&&['reviewed','candidate','legacy-candidate','rejected'].includes(c.status)&&Array.isArray(c.assets)&&c.assets.length>=3&&c.assets.length<=O.slots.length,'case '+id);
  assert(keys(c.presentation,['tuck'])&&['untucked','full_tuck'].includes(c.presentation.tuck)&&(!id.endsWith('-full_tuck')||c.presentation.tuck==='full_tuck'),'presentation '+id);
  const chosen=new Set(),slots=new Set(),shown=new Set();
  const chosenAssets=c.assets.map(a=>{assert(keys(a,['id','version'])&&Object.hasOwn(assets,a.id)&&assets[a.id].version===a.version&&!chosen.has(a.id)&&!slots.has(assets[a.id].slot),'case asset '+id);chosen.add(a.id);slots.add(assets[a.id].slot);return {id:a.id,version:a.version};});
  assert(O.core.every(s=>slots.has(s)),'missing core '+id);
  assert(Array.isArray(c.ops)&&c.ops.length>0&&c.ops.length<=100,'operations '+id);
  let masters=0;
  const findPart=(p,operation)=>{assert(Object.hasOwn(parts,p)&&chosen.has(parts[p].owner)&&parts[p].operation===operation,'foreign or wrong operation '+id+' '+p);return parts[p];};
  const ops=c.ops.map(o=>{
   assert(record(o),'operation shape '+id);
   if(o.op==='master'){assert(keys(o,['op']),'master operation '+id);masters++;return {op:'master'};}
   if(o.op==='masterMasked'){assert(keys(o,['op','mask'])||keys(o,['op','masks']),'mask operation '+id);const masks=o.masks||[o.mask];assert(Array.isArray(masks)&&masks.length>0&&masks.length<=12&&new Set(masks).size===masks.length,'masks '+id);masks.forEach(x=>findPart(x,'destination-out'));masters++;return {op:o.op,masks:[...masks]};}
   assert(keys(o,['op','part'])&&['source-over','destination-out'].includes(o.op),'unapproved operation '+id);const p=findPart(o.part,o.op);if(o.op==='source-over')shown.add(p.owner);return {op:o.op,part:o.part};
  });
  assert(masters===1&&chosenAssets.every(a=>shown.has(a.id)),'incomplete composition '+id);
  const tuck=c.presentation.tuck==='full_tuck'?'full':'untucked',signature=caseKey(chosenAssets,tuck);
  assert(!signatures.has(signature),'ambiguous exact cases '+id);signatures.add(signature);
  cases[id]={assets:chosenAssets,presentation:{tuck:c.presentation.tuck},ops,status:c.status};
 }
 if(!partial){
  assert(raw.pose.path==='../outfit-v09/assets/pilot-front-a-v3__master.png','master source path');
  assert(record(raw.coverage)&&Object.keys(raw.coverage).length===C.refs.length,'coverage');
  for(const r of C.refs){const v=raw.coverage[r.id];assert(record(v)&&['reference-only','reviewed','candidate','rejected','prepared-candidate'].includes(v.status),'coverage '+r.id);if(v.asset)assert(Object.hasOwn(assets,v.asset)&&assets[v.asset].referenceCell===r.id,'coverage asset '+r.id);else assert(!cells.has(r.id),'missing coverage asset '+r.id);if(v.status==='prepared-candidate')assert(v.asset&&assets[v.asset].status==='candidate','diagnostic coverage must remain candidate '+r.id);if(v.status==='reviewed')assert(v.asset&&assets[v.asset].status==='reviewed','reviewed coverage must have reviewed asset '+r.id);if(v.status==='reference-only')assert(!v.asset,'reference-only cannot have registered artwork '+r.id);}
 }
 return {exportVersion:raw.exportVersion,pose:{...POSE,path:'master.png'},assets,parts,cases};
}
function needed(c){return [...new Set(c.ops.flatMap(o=>o.part?[o.part]:o.masks||[]))];}
function validatePack(pack,{qa=false}={}){
 assert(record(pack)&&pack.format==='wardrobe-runtime-art-v1'&&hash(pack.packId)&&/^[0-9a-f]{40}$/.test(pack.sourceCommit)&&hash(pack.manifestSha256),'compiled identity');
 assert(pack.channel==='owner-approved'&&hash(pack.approvalDigest)||qa&&pack.channel==='qa'&&pack.approvalDigest===null,'approval channel');
 assert(pack.pose?.path==='master.png','compiled master path');
 const normalized=inspect(pack,{partial:true});
 assert(Object.keys(normalized.cases).length>0,'empty pack');
 assert(Array.isArray(pack.approvedCases)&&pack.approvedCases.length===Object.keys(normalized.cases).length&&new Set(pack.approvedCases).size===pack.approvedCases.length&&pack.approvedCases.every(k=>Object.hasOwn(normalized.cases,k)),'approval case allowlist');
 assert(Object.values(normalized.cases).every(c=>c.status==='reviewed')&&Object.values(normalized.assets).every(a=>a.referenceCell===null||a.status==='reviewed'),'candidate cannot be promoted');
 const usedParts=new Set(Object.values(normalized.cases).flatMap(needed)),usedAssets=new Set(Object.values(normalized.cases).flatMap(c=>c.assets.map(a=>a.id)));
 assert(usedParts.size===Object.keys(normalized.parts).length&&usedAssets.size===Object.keys(normalized.assets).length,'unused content');
 return {...normalized,format:pack.format,packId:pack.packId,sourceCommit:pack.sourceCommit,manifestSha256:pack.manifestSha256,channel:pack.channel,approvalDigest:pack.approvalDigest,approvedCases:[...pack.approvedCases]};
}
function registry(packs=[],options={}){
 const index=new Map();for(const p of packs){const v=validatePack(p,options);assert(!index.has(v.packId),'duplicate pack');index.set(v.packId,v);}return index;
}
function candidates(index,item){
 if(!item?.reference||item.asset!==null||!C.validDetails(item.role,item.details)||!C.validReference(item.role,item.details,item.reference)||C.artShapeConflicts(item).length)return [];
 const matching=[];
 for(const [packId,p] of index)for(const a of Object.values(p.assets)){
  if(a.referenceCell===item.reference.id&&a.primaryColor===item.color&&(!a.modelTarget||item.details?.model?.trim().toLowerCase()===a.modelTarget.toLowerCase()))matching.push({packId,assetId:a.slug,assetVersion:a.version,poseId:POSE.id,referenceId:a.referenceCell,color:a.primaryColor});
 }
 return matching;
}
function resolve(index,items,construction){
 if(!construction||!['untucked','full'].includes(construction.tuck)||!Array.isArray(items)||!items.every(i=>i?.provenance==='owned'))return null;
 try{O.validate(items,construction);if(O.issues(items,construction).hard.length)return null;}catch{return null;}
 const links=items.filter(i=>i.artLink).map(i=>i.artLink);
 if(!links.length||new Set(links.map(x=>x.packId)).size!==1)return null;
 const p=index.get(links[0].packId);if(!p)return null;
 const picked=[];
 for(const item of items){
  let a;
  if(item.artLink){if(!validLink(item)||!candidates(index,item).some(x=>linkKey(x)===linkKey(item.artLink)))return null;a=p.assets[item.artLink.assetId];}
  else if(Object.hasOwn(legacy,item.asset)){a=p.assets[legacy[item.asset]];const spec=C.legacy.find(x=>x.id===item.asset);if(a?.version!==1||!spec||!C.matchesLegacy(item,{...spec,color:spec.basePalette[0]}))return null;}
  if(!a)return null;
  const slot=O.slotFor(item);
  if(a.slot!==slot&&!(a.slug==='legacy-cap'&&slot==='accessory'))return null;
  picked.push({id:a.slug,version:a.version});
 }
 const signature=caseKey(picked,construction.tuck);
 const hit=Object.entries(p.cases).find(([id,c])=>caseKey(c.assets,c.presentation.tuck==='full_tuck'?'full':'untucked')===signature);
 return hit?{packId:p.packId,caseId:hit[0],key:'pack:'+p.packId+':'+hit[0]}:null;
}
// Shared by resolver/browser loader; exact IDs only, never interpreted as
// paths. Registry must already be validated (production excludes QA).
function lookupCase(index,key){
 const m=typeof key==='string'&&/^pack:([a-f0-9]{64}):([^:]+)$/.exec(key);
 if(!m||!validCaseId(m[2]))return null;const pack=index.get(m[1]);
 return pack&&Object.hasOwn(pack.cases,m[2])?{pack,id:m[2]}:null;
}
function compose(canvas,scratch,pack,caseId,master,images){
 const c=pack.cases[caseId];if(!c)throw Error('Unsupported art case');
 for(const cv of [canvas,scratch])if(cv.width!==POSE.canvas[0]||cv.height!==POSE.canvas[1])throw Error('Invalid native canvas');
 const ctx=canvas.getContext('2d'),body=scratch.getContext('2d');if(!ctx||!body||master.width!==POSE.canvas[0]||master.height!==POSE.canvas[1])throw Error('Invalid master');
 const draw=(target,id,operation)=>{const p=pack.parts[id],im=images[id];if(!p||!im||im.width!==p.width||im.height!==p.height)throw Error('Missing or invalid part');target.globalCompositeOperation=operation;target.drawImage(im,p.x,p.y);target.globalCompositeOperation='source-over';};
 ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,canvas.width,canvas.height);
 for(const o of c.ops){if(o.op==='master'||o.op==='masterMasked'){body.globalCompositeOperation='source-over';body.clearRect(0,0,scratch.width,scratch.height);body.drawImage(master,0,0);for(const mask of o.masks||[])draw(body,mask,'destination-out');ctx.drawImage(scratch,0,0);}else draw(ctx,o.part,o.op);}
 return canvas;
}
const api={POSE,legacy,inspect,needed,validatePack,registry,candidates,resolve,validLink,linkKey,compose,caseKey,validCaseId,lookupCase};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeArtPack=api;
})(globalThis);
