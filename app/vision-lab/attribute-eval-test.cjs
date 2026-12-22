'use strict';
const assert=require('node:assert/strict'),{protocol,protocolHash,fit,evaluate,validate,decide,metrics}=require('./attribute-eval.cjs');
const catalog=require('../catalog.js');
for(const role of Object.keys(catalog.types)){
 assert.deepEqual(Object.keys(protocol[role].subtype).filter(x=>x!=='unknown'),catalog.types[role].filter(x=>x!=='other'));
 assert(!protocol[role].material&&!protocol[role].model&&!protocol[role].colorway&&!protocol[role].waist);
}
const clone=structuredClone,hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const provenance={candidate:'test-only',revision:'a'.repeat(40),modelSha256:'b'.repeat(64),promptBankSha256:'c'.repeat(64),preprocessing:'test-only',runtime:'test-only',protocolSha256:protocolHash,source:'synthetic'};
function fixture(split){
 const observations=[];
 for(let i=0;i<42;i++){
  const role='top',truth={},scores={},unknown=i>=30;
  for(const [field,labels] of Object.entries(protocol[role])){
   const keys=Object.keys(labels).filter(k=>k!=='unknown'),v=unknown?'unknown':keys[i%keys.length];
   truth[field]=v;scores[field]=Object.fromEntries(Object.keys(labels).map(k=>[k,k===v?.4:.16]));
  }
  observations.push({id:split+'-img-'+i,garment:split+'-private-garment-'+i,imageSha256:hash(split+'-image-'+i),role,condition:unknown?'non-garment':'guided',view:'prepared',truth,scores,timing:{phase:i===0?'cold':'warm',ms:100+i}});
 }
 // Need >=5 garments for EACH label, including seven subtype labels and eight appearance labels.
 for(let i=0;i<30;i++){
  const r=clone(observations[i]);r.id+='-extra';r.garment+='-extra';r.imageSha256=hash(r.id);observations.push(r);
 }
 return {version:1,split,provenance:clone(provenance),observations};
}
const cal=fixture('calibration'),held=fixture('holdout'),frozen=fit(cal),report=evaluate(cal,held,frozen);
assert(frozen.thresholds['top:prepared'].subtype);
assert.equal(frozen.thresholds['top:original'].subtype,null);
const s=report.strata['top:prepared'].subtype;
assert.equal(s.gate,'synthetic-only');assert.equal(s.holdout.precision,1);assert.equal(s.holdout.coverage,1);
assert.equal(s.holdout.unknownFalseAcceptance,0);assert.equal(s.holdout.top3,1);
assert.equal(s.byCondition['non-garment'].unknown,12);
assert.equal(report.timing.cold.p50ms,100);assert.equal(report.timing.warm.count,70);
assert.doesNotMatch(JSON.stringify(report),/private-garment|img-|scores|truth"/);
assert.equal(decide({tee:.4,polo:.4,unknown:.1},{similarity:.1,margin:.005}),null);
assert.equal(decide({tee:.12,polo:.1,unknown:.3},{similarity:.1,margin:.005}),null);
assert.equal(decide({tee:.09,polo:0,unknown:.02},{similarity:.1,margin:.005}),null);
const overlap=clone(held);overlap.observations[0].garment=cal.observations[0].garment;
assert.throws(()=>evaluate(cal,overlap,frozen),/overlap/);
const sameImage=clone(held);sameImage.observations[0].imageSha256=cal.observations[0].imageSha256;assert.throws(()=>evaluate(cal,sameImage,frozen),/overlap/);
const wrongModel=clone(held);wrongModel.provenance.modelSha256='e'.repeat(64);
assert.throws(()=>evaluate(cal,wrongModel,frozen),/Different model/);
const duplicate=clone(held);duplicate.observations[1].id=duplicate.observations[0].id;assert.throws(()=>validate(duplicate,'holdout'),/duplicate/);
const mislabeled=clone(held);mislabeled.observations[1].imageSha256=mislabeled.observations[0].imageSha256;assert.throws(()=>validate(mislabeled,'holdout'),/different garments/);
const malformed=clone(held);delete malformed.observations[0].scores.subtype.tee;assert.throws(()=>validate(malformed,'holdout'),/incomplete/);
const badScore=clone(held);badScore.observations[0].scores.subtype.tee=Infinity;assert.throws(()=>validate(badScore,'holdout'),/cosine/);
const badTruth=clone(held);badTruth.observations.find(r=>r.condition==='non-garment').truth.subtype='tee';assert.throws(()=>validate(badTruth,'holdout'),/negative/);
const tamper=clone(frozen);tamper.thresholds['top:prepared'].subtype.similarity=.99;assert.throws(()=>evaluate(cal,held,tamper),/thresholds/);
const inadequate=clone(cal);inadequate.observations=inadequate.observations.slice(0,3);assert.equal(fit(inadequate).thresholds['top:prepared'].subtype,null);
const ambiguous=clone(held);for(const r of ambiguous.observations)r.scores.subtype=Object.fromEntries(Object.keys(protocol.top.subtype).map(k=>[k,.4]));
const failure=evaluate(cal,ambiguous,frozen);assert.equal(failure.strata['top:prepared'].subtype.gate,'not-qualified');assert.equal(failure.strata['top:prepared'].subtype.holdout.accepted,0);
assert.deepEqual(failure.strata['top:prepared'].subtype.threshold,s.threshold);
const negativeError=clone(held);for(const r of negativeError.observations.filter(r=>r.condition==='non-garment')){r.scores.subtype.unknown=.16;r.scores.subtype.tee=.5;}
assert.equal(evaluate(cal,negativeError,frozen).strata['top:prepared'].subtype.gate,'not-qualified');
const repetitions=clone(cal);for(const r of repetitions.observations.filter(r=>r.condition==='guided'))r.garment='same-garment';
assert.equal(fit(repetitions).thresholds['top:prepared'].subtype,null);
const badDuplicate=clone(held.observations[0]);badDuplicate.scores.subtype.tee=.8;badDuplicate.truth.subtype='polo';
const grouped=metrics([held.observations[0],badDuplicate],'subtype',s.threshold);assert.equal(grouped.groupPrecision,0);
console.log('PASS fashion attribute evaluation: role vocabulary, frozen holdout, tie/unknown abstention, insufficient samples, group overlap, provenance, label coverage and private aggregate contract');
