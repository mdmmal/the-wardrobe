/* Explicit build-time importer. Never treats internal review as owner approval.
 * Source images/prompts and unselected PNGs are never copied to runtime. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),A=require('./art-pack.js');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const stable=x=>JSON.stringify(sort(x));
function sort(x){if(Array.isArray(x))return x.map(sort);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])]));return x;}
const MAX_BYTES=32*1024*1024,MAX_PART=6*1024*1024;
function readSource(root){
 const bytes=fs.readFileSync(path.join(root,'manifest.json'));assert(bytes.length<=2*1024*1024,'Manifest too large');
 const raw=JSON.parse(bytes);return {raw,normalized:A.inspect(raw),manifestSha256:sha(bytes)};
}
function safeRead(base,relative){
 const root=fs.realpathSync(base),file=fs.realpathSync(path.join(root,relative));
 assert(file.startsWith(root+path.sep),'PNG escaped approved directory');
 const size=fs.statSync(file).size;assert(size>0&&size<=MAX_PART,'PNG size limit');return fs.readFileSync(file);
}
async function verifyPNG(bytes,p,{master=false}={}){
 assert.equal(sha(bytes),p.sha256,'PNG checksum mismatch '+p.path);
 assert(bytes.length>=33&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.subarray(12,16).toString()==='IHDR','Not a PNG '+p.path);
 assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[p.width,p.height],'PNG dimensions '+p.path);
 assert.equal(bytes[24],8,'PNG bit depth');assert.equal(bytes[25],6,'PNG must be RGBA');
 const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'wardrobe-png-'));let image;
 try{const file=path.join(temp,'verified.png');fs.writeFileSync(file,bytes);image=await loadImage(file);}finally{fs.rmSync(temp,{recursive:true,force:true});}
 assert.deepEqual([image.width,image.height],[p.width,p.height]);
 const cv=createCanvas(p.width,p.height),ctx=cv.getContext('2d');ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,p.width,p.height).data;let visible=false,transparent=false;
 for(let i=3;i<pixels.length;i+=4){if(pixels[i]>0)visible=true;if(pixels[i]<255)transparent=true;if(visible&&transparent)break;}
 assert(visible&&(transparent||p.operation==='destination-out'),'Expected visible and transparent fabric or a scoped visible mask '+p.path);
 return image;
}
function subset(normalized,caseIds){
 assert(Array.isArray(caseIds)&&caseIds.length>0&&new Set(caseIds).size===caseIds.length,'Select exact cases');
 const cases={},parts={},assets={};for(const k of caseIds){
  assert(Object.hasOwn(normalized.cases,k)&&normalized.cases[k].status==='reviewed','Only internally reviewed exact cases may be selected: '+k);
  assert(normalized.cases[k].assets.every(a=>normalized.assets[a.id].referenceCell===null||normalized.assets[a.id].status==='reviewed'),'Case includes non-reviewed artwork: '+k);
  cases[k]=normalized.cases[k];for(const p of A.needed(cases[k]))parts[p]=normalized.parts[p];
  for(const a of cases[k].assets)assets[a.id]=normalized.assets[a.id];
 }
 for(const [id,a] of Object.entries(assets))assets[id]={...a,parts:a.parts.filter(p=>Object.hasOwn(parts,p))};
 return {...normalized,assets,parts,cases};
}
async function verifiedSource(root,normalized){
 const files={},images={};
 // Source path must be the exact archived master in the sibling outfit-v09.
 const master=safeRead(path.join(root,'../outfit-v09'),'assets/pilot-front-a-v3__master.png');
 files['master.png']=master;
 const masterImage=await verifyPNG(master,{...normalized.pose,width:992,height:1585},{master:true});
 let total=master.length;
 for(const [id,p] of Object.entries(normalized.parts)){const bytes=safeRead(root,p.path);total+=bytes.length;assert(total<=MAX_BYTES,'Selected assets exceed 32 MiB');files[p.path]=bytes;images[id]=await verifyPNG(bytes,p);}
 return {files,images,master:masterImage,total};
}
function approve(source,commit,ledgerBytes){
 const l=JSON.parse(ledgerBytes);assert(l.format==='wardrobe-owner-art-approval-v1'&&l.sourceCommit===commit&&l.manifestSha256===source.manifestSha256&&l.exportVersion===source.normalized.exportVersion&&typeof l.ownerAcceptance==='string'&&l.ownerAcceptance.trim().length>0,'Missing exact owner approval ledger');
 assert(Array.isArray(l.approvedCases)&&l.approvedCases.every(k=>typeof k==='string'),'Invalid approval cases');return l.approvedCases;
}
async function compile(root,{sourceCommit,caseIds,approvalBytes=null,qa=false}){
 assert(/^[0-9a-f]{40}$/.test(sourceCommit),'Pin exact source commit');
 const source=readSource(root);
 if(qa){assert(!approvalBytes,'QA cannot masquerade as approved');}else{assert(approvalBytes,'Owner approval required');caseIds=approve(source,sourceCommit,approvalBytes);}
 const chosen=subset(source.normalized,[...caseIds].sort());
 const verified=await verifiedSource(root,chosen);
 const pack={...chosen,format:'wardrobe-runtime-art-v1',sourceCommit,manifestSha256:source.manifestSha256,channel:qa?'qa':'owner-approved',approvalDigest:qa?null:sha(approvalBytes),approvedCases:Object.keys(chosen.cases)};
 pack.packId=sha(stable(pack));
 const v=A.validatePack(pack,{qa});assert.equal(stable(v),stable(pack),'Compiled manifest normalization mismatch');
 return {pack,...verified,approvalBytes};
}
function writePack(result,output){
 assert(!fs.existsSync(output),'Output already exists; use a new immutable pack directory');
 fs.mkdirSync(output,{recursive:true});
 try{
  fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(result.pack,null,2)+'\n');
  if(result.approvalBytes)fs.writeFileSync(path.join(output,'approval.json'),result.approvalBytes);
  for(const [p,bytes] of Object.entries(result.files)){const dst=path.join(output,p);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,bytes);}
 }catch(e){fs.rmSync(output,{recursive:true,force:true});throw e;}
}
async function verifyCompiled(root,{qa=false}={}){
 const raw=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8')),v=A.validatePack(raw,{qa});
 assert.equal(stable(v),stable(raw),'Compiled manifest has changed');
 const {packId,...body}=raw;assert.equal(sha(stable(body)),packId,'Immutable pack ID mismatch');
 if(v.channel==='owner-approved'){
  const ledger=safeRead(root,'approval.json');assert.equal(sha(ledger),v.approvalDigest,'Owner approval ledger changed');
  const cases=approve({manifestSha256:v.manifestSha256,normalized:v},v.sourceCommit,ledger);
  assert.deepEqual([...cases].sort(),[...v.approvedCases].sort(),'Owner approval allowlist changed');
 }
 let total=0;for(const p of [{...v.pose,width:992,height:1585},...Object.values(v.parts)]){const b=safeRead(root,p.path);total+=b.length;assert(total<=MAX_BYTES,'Pack exceeds 32 MiB');await verifyPNG(b,p);}
 return v;
}
const api={readSource,subset,verifiedSource,compile,verifyCompiled,writePack,verifyPNG,sha,stable};
module.exports=api;
if(require.main===module)(async()=>{
 const [mode,root,...rest]=process.argv.slice(2);assert(root,'Usage: audit ROOT | verify ROOT COMMIT CASE... | compile ROOT COMMIT APPROVAL_JSON OUTPUT | verify-compiled PACK_DIR');
 if(mode==='audit'){const s=readSource(root);console.log(JSON.stringify({manifestSha256:s.manifestSha256,exportVersion:s.normalized.exportVersion,assets:Object.keys(s.normalized.assets).length,parts:Object.keys(s.normalized.parts).length,cases:Object.values(s.normalized.cases).reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{}),ownerApproved:0},null,2));}
 else if(mode==='verify'){const r=await compile(root,{sourceCommit:rest[0],caseIds:rest.slice(1),qa:true});console.log(JSON.stringify({packId:r.pack.packId,cases:r.pack.approvedCases,verifiedParts:Object.keys(r.pack.parts).length,bytes:r.total,channel:r.pack.channel},null,2));}
 else if(mode==='compile'){const [sourceCommit,approval,output]=rest;assert(output,'Output required');const r=await compile(root,{sourceCommit,approvalBytes:fs.readFileSync(approval)});writePack(r,output);console.log(r.pack.packId);}
 else if(mode==='verify-compiled'){const pack=await verifyCompiled(root);console.log(JSON.stringify(pack));}
 else throw Error('Unknown command');
})().catch(e=>{console.error(e);process.exitCode=1});
