/* App schema 3. Historical pilot remains frozen; the newer style matcher
 * lives separately. Legacy shopping/evaluation is intentionally unchanged. */
(function(root){
'use strict';
const P=typeof module!=='undefined'?require('../prototype/closet-v0101/core.js'):root.Wardrobe;
const C=typeof module!=='undefined'?require('./catalog.js'):root.WardrobeCatalog;
const O=typeof module!=='undefined'?require('./construction.js'):root.WardrobeConstruction;
const A=typeof module!=='undefined'?require('./art-pack.js'):root.WardrobeArtPack;
const F=typeof module!=='undefined'?require('./photo-prep.js'):root.WardrobePhotoPrep;
const S=typeof module!=='undefined'?require('./color-sample.js'):root.WardrobeColorSample;
const FB=typeof module!=='undefined'?require('./feedback.js'):root.WardrobeFeedback;
const palette={...P.palette,gray:'#89898c',mustard:'#be9741',tan:'#bb9571',lightblue:'#abc6df',red:'#b64d45',pink:'#cf8ca3',purple:'#75618a',green:'#506b48'};
const cuts=[...P.cuts.filter(x=>x!=='unknown'),'straight','tapered','baggy','oversized','unknown'];
const empty=()=>({...P.empty(),schema:3});
const assertItem=i=>{
 if(!i||!cuts.includes(i.cut)||!Object.hasOwn(palette,i.color)||!C.validDetails(i.role,i.details)||!C.validReference(i.role,i.details,i.reference))throw Error('Invalid garment record.');
 if(i.asset!==null&&!P.specs.some(s=>s.id===i.asset&&C.matchesLegacy(i,s)))throw Error('Invalid garment record: incompatible illustrated equivalent.');
 if(!F.validView(i.photoView,i.photo))throw Error('Invalid garment photo framing.');
 if(!A.validLink(i))throw Error('Invalid garment record: art link.');
 if(i.contentVersion!==undefined&&(typeof i.contentVersion!=='string'||!i.contentVersion||i.contentVersion.length>120))throw Error('Invalid garment revision.');
 // The old validator is reused with an intentionally conservative projection
 // for metadata it did not understand. Extended cuts/colors never inherit art.
 return {...i,cut:P.cuts.includes(i.cut)?i.cut:'unknown',color:Object.hasOwn(P.palette,i.color)?i.color:'other'};
};
const validAssessment=(s,version)=>s.styleAssessment===undefined||version===3&&s.method==='rules'&&s.styleAssessment&&typeof s.styleAssessment==='object'&&!Array.isArray(s.styleAssessment)&&Object.keys(s.styleAssessment).sort().join(',')==='engine,recipe'&&[s.styleAssessment.engine,s.styleAssessment.recipe].every(v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(v));
function validateVersion(d,version){
 if(!d||d.schema!==version||!Array.isArray(d.items)||!Array.isArray(d.looks)||!Array.isArray(d.worn))throw Error('Unsupported backup schema.');
 if(d.feedback!==undefined){if(version!==3)throw Error('Unsupported outfit feedback in older schema.');FB.validate(d.feedback);}
 const check=i=>{if(version!==3&&(i?.artLink!==undefined||i?.photoView!==undefined))throw Error('Unsupported garment extension in older schema.');return assertItem(i);};
 const look=r=>{
  if(!r||!Array.isArray(r.items)||r.items.length>O.slots.length)throw Error('Invalid outfit record.');
  if(!validAssessment(r,version))throw Error('Invalid historical style assessment.');
  const checked=r.items.map(check);
  if(new Set(r.items.map(i=>i.id)).size!==r.items.length)throw Error('Invalid outfit record: duplicate garment ID.');
  if(r.construction===undefined)return {...r,items:checked};
  if(version!==3)throw Error('Unsupported outfit construction in older schema.');
  O.validate(r.items,r.construction);
  if(O.issues(r.items,r.construction).hard.length)throw Error('Invalid outfit construction: incompatible presentation.');
  // Check every item and duplicate ID using the frozen validator. It only
  // understands five roles, so validate look metadata against its core subset.
  P.validate({...P.empty(),items:checked});
  return {...r,items:checked.filter(i=>O.core.includes(i.role))};
 };
 P.validate({...d,schema:1,items:d.items.map(check),looks:d.looks.map(look),worn:d.worn.map(look)});
 return d;
}
const validate=d=>validateVersion(d,3);
function migrate(d){
 if(d?.schema===1){P.validate(d);validateVersion({...d,schema:2},2);return validate({...d,schema:3});}
 if(d?.schema===2){validateVersion(d,2);return validate({...d,schema:3});}
 return validate(d);
}
function evaluate(items,lane){
 if(items.some(i=>!P.cuts.includes(i.cut)))return {ok:false,reasons:['This cut is recorded in your closet but the current outfit rules do not assess it yet. You can style manually.']};
 return P.evaluate(items,lane);
}
function assetState(items,construction){
 if(construction&&(construction.tuck==='full'||O.extras.some(s=>s!=='headwear'&&construction.slots[s])))return null;
 if(items.some(i=>!P.specs.some(s=>i.asset===s.id&&C.matchesLegacy(i,s))))return null;
 return P.assetState(items);
}
const assessable=i=>P.cuts.includes(i.cut)&&i.cut!=='unknown'&&['cream','white','black','charcoal','navy','denim','olive','brown','stone','burgundy','forest'].includes(i.color);
function combinations(items,lane,anchorId=null,options={}){return P.combinations(items.filter(assessable),lane,anchorId,options);}
// A prepared view is an independent saved derivative, including in
// historical snapshots. Older release readers silently omit this field.
const requiresPreparedReader=d=>d.items.some(g=>g.photoView!==undefined)||[...d.looks,...d.worn].some(s=>s.items.some(g=>g.photoView!==undefined));
const requiresVisionReader=d=>[...d.items,...[...d.looks,...d.worn].flatMap(s=>s.items)].some(g=>g.photoView?.background===F.LEARNED);
const api={...P,palette,cuts,empty,validate,migrate,evaluate,assetState,assessable,combinations,matchesSpec:C.matchesLegacy,construction:O,artPack:A,photoPrep:F,colorSample:S,validAssessment,requiresPreparedReader,requiresVisionReader,requiresFeedbackReader:d=>d.feedback!==undefined,feedback:FB,schema:3};
if(typeof module!=='undefined')module.exports=api;else root.Wardrobe=api;
})(globalThis);
