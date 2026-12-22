/* Research only. No browser bundle, model download, API, or closet writes.
 * Fixed prompts/vocabulary + disjoint calibration/holdout + aggregate report.
 * Similarities are cosine scores, not calibrated probabilities. */
'use strict';
const crypto=require('node:crypto'),fs=require('node:fs');
const catalog=require('../catalog.js');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const UNKNOWN='unknown';
const ROLES=Object.keys(catalog.types);
const conditions=['guided','camera-roll','low-contrast','uneven-light','paired-shoes','non-garment','multiple-items'];
const negative=new Set(['non-garment','multiple-items']);
const appearance=['denim-like','knit-like','corduroy-like','fleece-like','smooth-woven','suede-like','leather-like','mesh-like'];
// Tone/finish appearance, not proof of dyeing, acid wash or manufacturing process.
const wash=['dark-indigo','medium-blue','light-blue','black','faded-black','gray','high-contrast-mottled'];
const roleNoun={top:'top',bottom:'bottom garment',shoe:'footwear',layer:'outer or layering garment',accessory:'accessory'};
const definitions={subtype:'garment type',sleeves:'visible sleeve length',pattern:'visible surface pattern',collar:'visible neckline or collar',appearance:'fabric surface appearance',denimAppearance:'visible denim tone and finish'};
const fieldLabels=(role,field)=>field==='subtype'?catalog.types[role].filter(x=>x!=='other'):
 field==='appearance'?appearance:field==='denimAppearance'?wash:catalog.values[field].filter(x=>x!=='other');
const name=(field,v)=>field==='sleeves'&&v!=='sleeveless'?v+' sleeves':field==='subtype'?catalog.label(v):v.replaceAll('-',' ');
const protocol=Object.fromEntries(ROLES.map(role=>{
 const fields=['subtype','pattern','appearance'];
 if(['top','layer'].includes(role))fields.push('sleeves','collar');
 if(role==='bottom')fields.push('denimAppearance');
 return [role,Object.fromEntries(fields.map(field=>[field,Object.fromEntries([...fieldLabels(role,field),UNKNOWN].map(v=>[v,
  v===UNKNOWN?['The '+definitions[field]+' is unclear, unavailable, or not applicable in this image.','No identifiable '+definitions[field]+'.']:
  ['A photograph of '+roleNoun[role]+' with '+definitions[field]+': '+name(field,v)+'.','A fashion product photo showing '+name(field,v)+' ('+definitions[field]+').']
 ]))]))];
}));
const protocolHash=hash(protocol);
const rules={minKnownGarments:30,minUnknownGarments:10,minPerLabelGarments:5,minLabelPrecision:.8,minPrecision:.9,minCoverage:.5,maxUnknownFalseAcceptance:.1,
 // Preregistered grid; chosen using calibration only. Equal scores always abstain.
 similarities:[0,.1,.15,.2,.25,.3,.35,.4,.5],margins:[.005,.01,.02,.04,.06,.1,.15]};
const ruleHash=hash(rules);
const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const exact=(o,keys)=>isObject(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const token=x=>typeof x==='string'&&/^[A-Za-z0-9._-]{1,100}$/.test(x);
function ensure(b,msg){if(!b)throw Error(msg);}
function validate(data,split){
 ensure(exact(data,['version','split','provenance','observations'])&&data.version===1&&data.split===split,'Invalid dataset envelope');
 const p=data.provenance;
 ensure(exact(p,['candidate','revision','modelSha256','promptBankSha256','preprocessing','runtime','protocolSha256','source'])&&
  token(p.candidate)&&typeof p.revision==='string'&&/^[0-9a-f]{40}$/.test(p.revision)&&hex(p.modelSha256)&&hex(p.promptBankSha256)&&
  token(p.preprocessing)&&token(p.runtime)&&p.protocolSha256===protocolHash&&['synthetic','actual-local-inference'].includes(p.source),'Invalid provenance');
 ensure(Array.isArray(data.observations)&&data.observations.length>0,'Empty dataset');
 const ids=new Set(),images=new Map();
 for(const r of data.observations){
  ensure(exact(r,['id','garment','imageSha256','role','condition','view','truth','scores','timing'])&&token(r.id)&&token(r.garment)&&hex(r.imageSha256)&&!ids.has(r.id),'Invalid or duplicate observation');
  ids.add(r.id);
  ensure(!images.has(r.imageSha256)||images.get(r.imageSha256)===r.garment,'Duplicate image assigned to different garments');
  images.set(r.imageSha256,r.garment);
  ensure(ROLES.includes(r.role)&&conditions.includes(r.condition)&&['original','prepared'].includes(r.view),'Invalid role, condition or view');
  const fields=protocol[r.role];
  ensure(exact(r.truth,Object.keys(fields))&&exact(r.scores,Object.keys(fields)),'Missing or extra field');
  for(const [field,labels] of Object.entries(fields)){
   ensure(Object.hasOwn(labels,r.truth[field])&&(!negative.has(r.condition)||r.truth[field]===UNKNOWN),'Invalid truth or negative case');
   const values=r.scores[field];
   ensure(exact(values,Object.keys(labels))&&Object.values(values).every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=-1&&v<=1),'Invalid or incomplete cosine scores');
  }
  ensure(r.timing===null||(exact(r.timing,['phase','ms'])&&['cold','warm'].includes(r.timing.phase)&&Number.isFinite(r.timing.ms)&&r.timing.ms>=0),'Invalid timing');
 }
 return data;
}
function rank(scores){return Object.entries(scores).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));}
function decide(scores,t){
 const ranked=rank(scores),[winner,similarity]=ranked[0],margin=similarity-ranked[1][1];
 return t!==null&&winner!==UNKNOWN&&similarity>=t.similarity&&margin>=t.margin?winner:null;
}
const ratio=(a,b)=>b?a/b:null;
function metrics(rows,field,t){
 let known=0,unknown=0,accepted=0,correct=0,knownAccepted=0,falseUnknown=0,top1=0,top3=0;
 const knownGroups=new Set(),unknownGroups=new Set(),acceptedGroups=new Set(),badGroups=new Set(),unknownAcceptedGroups=new Set(),knownRejectedGroups=new Set();
 const byTruth={};
 for(const r of rows){
  const truth=r.truth[field],scores=r.scores[field],isKnown=truth!==UNKNOWN,result=decide(scores,t),ranked=rank(scores);
  if(isKnown){known++;knownGroups.add(r.garment);
   byTruth[truth]??={groups:new Set(),accepted:0,correct:0};byTruth[truth].groups.add(r.garment);
   if(result!==null){byTruth[truth].accepted++;byTruth[truth].correct+=result===truth?1:0;}else knownRejectedGroups.add(r.garment);top1+=ranked[0][0]===truth&&ranked[0][1]>ranked[1][1]?1:0;
   // A tie across the third-place boundary is not evidence of a correct top 3.
   const j=ranked.findIndex(x=>x[0]===truth);top3+=j<3&&(ranked.length<=3||ranked[j][1]>ranked[3][1])?1:0;}
  else {unknown++;unknownGroups.add(r.garment);}
  if(result!==null){accepted++;acceptedGroups.add(r.garment);
   if(isKnown)knownAccepted++;else {falseUnknown++;unknownAcceptedGroups.add(r.garment);}
   if(result===truth)correct++;else badGroups.add(r.garment);
  }
 }
 const groupPrecision=ratio(acceptedGroups.size-badGroups.size,acceptedGroups.size),
  groupCoverage=ratio(knownGroups.size-knownRejectedGroups.size,knownGroups.size),
  groupUnknownFalseAcceptance=ratio(unknownAcceptedGroups.size,unknownGroups.size);
 const labelMetrics=Object.fromEntries(Object.entries(byTruth).map(([label,v])=>[label,{garments:v.groups.size,accepted:v.accepted,precision:ratio(v.correct,v.accepted)}]));
 return {groupPrecision,groupCoverage,groupUnknownFalseAcceptance,labelMetrics,observations:rows.length,known,unknown,knownGarments:knownGroups.size,unknownGarments:unknownGroups.size,accepted,correct,abstained:rows.length-accepted,knownAccepted,falseUnknown,
  precision:ratio(correct,accepted),coverage:ratio(knownAccepted,known),unknownFalseAcceptance:ratio(falseUnknown,unknown),top1:ratio(top1,known),top3:ratio(top3,known)};
}
function qualifies(m,labels){return m.knownGarments>=rules.minKnownGarments&&m.unknownGarments>=rules.minUnknownGarments&&
 m.precision!==null&&m.precision>=rules.minPrecision&&m.coverage>=rules.minCoverage&&m.unknownFalseAcceptance<=rules.maxUnknownFalseAcceptance&&
 m.groupPrecision>=rules.minPrecision&&m.groupCoverage>=rules.minCoverage&&m.groupUnknownFalseAcceptance<=rules.maxUnknownFalseAcceptance&&
 labels.filter(l=>l!==UNKNOWN).every(l=>m.labelMetrics[l]?.garments>=rules.minPerLabelGarments&&m.labelMetrics[l]?.precision>=rules.minLabelPrecision); }
function fit(calibration){
 validate(calibration,'calibration');
 const strata={};
 for(const role of ROLES)for(const view of ['original','prepared']){
  const rows=calibration.observations.filter(r=>r.role===role&&r.view===view);
  strata[role+':'+view]={};
  for(const field of Object.keys(protocol[role])){
   let best=null,bestM=null;
   for(const similarity of rules.similarities)for(const margin of rules.margins){
    const t={similarity,margin},m=metrics(rows,field,t);
    if(qualifies(m,Object.keys(protocol[role][field]))&&(!bestM||m.coverage>bestM.coverage||(m.coverage===bestM.coverage&&m.precision>bestM.precision)||
      (m.coverage===bestM.coverage&&m.precision===bestM.precision&&m.unknownFalseAcceptance<bestM.unknownFalseAcceptance))){
     best=t;bestM=m;
    }
   }
   strata[role+':'+view][field]=best;
  }
 }
 return {version:1,protocolSha256:protocolHash,ruleSha256:ruleHash,calibrationSha256:hash(calibration),provenance:calibration.provenance,thresholds:strata};
}
function evaluate(calibration,holdout,frozen){
 validate(calibration,'calibration');validate(holdout,'holdout');
 ensure(hash(calibration.provenance)===hash(holdout.provenance),'Different model, prompt bank, runtime or preprocessing');
 const groups=new Set(calibration.observations.map(r=>r.garment)),ids=new Set(calibration.observations.map(r=>r.id)),images=new Set(calibration.observations.map(r=>r.imageSha256));
 ensure(!holdout.observations.some(r=>groups.has(r.garment)||ids.has(r.id)||images.has(r.imageSha256)),'Calibration/holdout identity overlap');
 ensure(hash(frozen)===hash(fit(calibration)),'Frozen thresholds do not match calibration');
 const strata={};
 for(const role of ROLES)for(const view of ['original','prepared']){
  const key=role+':'+view,rows=holdout.observations.filter(r=>r.role===role&&r.view===view);
  strata[key]={};
  for(const field of Object.keys(protocol[role])){
   const t=frozen.thresholds[key][field],m=metrics(rows,field,t);
   const byCondition=Object.fromEntries(conditions.map(c=>[c,metrics(rows.filter(r=>r.condition===c),field,t)]));
   strata[key][field]={threshold:t,holdout:m,byCondition,gate:t&&qualifies(m,Object.keys(protocol[role][field]))?(holdout.provenance.source==='synthetic'?'synthetic-only':'statistical-candidate'):'not-qualified'};
  }
 }
 const timing=Object.fromEntries(['cold','warm'].map(phase=>{
  const a=holdout.observations.filter(r=>r.timing?.phase===phase).map(r=>r.timing.ms).sort((a,b)=>a-b);
  const q=p=>a.length?a[Math.ceil(p*a.length)-1]:null;
  return [phase,{count:a.length,p50ms:q(.5),p90ms:q(.9)}];
 }));
 // No IDs, photo paths, embeddings, truth records or individual observations in reports.
 return {version:1,scope:holdout.provenance.source==='synthetic'?'synthetic contract exercise; not recognition evidence':'local observed scores; not browser or owner acceptance',
  candidate:holdout.provenance.candidate,protocolSha256:protocolHash,ruleSha256:ruleHash,holdoutObservations:holdout.observations.length,
  holdoutGarments:new Set(holdout.observations.map(r=>r.garment)).size,strata,timing};
}
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function cli(args){
 const [action,...files]=args;
 if(action==='protocol'&&!files.length)return {version:1,protocolSha256:protocolHash,ruleSha256:ruleHash,protocol,rules};
 if(action==='freeze'&&files.length===1)return fit(read(files[0]));
 if(action==='evaluate'&&files.length===3)return evaluate(read(files[0]),read(files[1]),read(files[2]));
 throw Error('Use protocol | freeze <calibration.json> | evaluate <calibration.json> <holdout.json> <frozen.json>');
}
if(require.main===module){try{console.log(JSON.stringify(cli(process.argv.slice(2)),null,2));}catch(e){console.error('Evaluation refused:',e instanceof SyntaxError?'Invalid JSON':e.code?'Unable to read local input':e.message);process.exitCode=1;}}
module.exports={protocol,protocolHash,rules,ruleHash,validate,rank,decide,metrics,fit,evaluate,cli};
