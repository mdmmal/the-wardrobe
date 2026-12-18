/* App schema 2. Historical pilot code is frozen and still owns the narrow
 * matching rules. Extended attributes do not imply expanded styling support. */
(function(root){
'use strict';
const P=typeof module!=='undefined'?require('../prototype/closet-v0101/core.js'):root.Wardrobe;
const C=typeof module!=='undefined'?require('./catalog.js'):root.WardrobeCatalog;
const palette={...P.palette,gray:'#89898c',mustard:'#be9741',tan:'#bb9571',lightblue:'#abc6df',red:'#b64d45',pink:'#cf8ca3',purple:'#75618a',green:'#506b48'};
const cuts=[...P.cuts.filter(x=>x!=='unknown'),'straight','tapered','baggy','oversized','unknown'];
const empty=()=>({...P.empty(),schema:2});
const assertItem=i=>{
 if(!i||!cuts.includes(i.cut)||!Object.hasOwn(palette,i.color)||!C.validDetails(i.role,i.details)||!C.validReference(i.role,i.details,i.reference))throw Error('Invalid garment record.');
 if(i.asset!==null&&!P.specs.some(s=>s.id===i.asset&&C.matchesLegacy(i,s)))throw Error('Invalid garment record: incompatible illustrated equivalent.');
 if(i.contentVersion!==undefined&&(typeof i.contentVersion!=='string'||!i.contentVersion||i.contentVersion.length>120))throw Error('Invalid garment revision.');
 // The old validator is reused with an intentionally conservative projection
 // for metadata it did not understand. Extended cuts/colors never inherit art.
 return {...i,cut:P.cuts.includes(i.cut)?i.cut:'unknown',color:Object.hasOwn(P.palette,i.color)?i.color:'other'};
};
function validate(d){
 if(!d||d.schema!==2||!Array.isArray(d.items)||!Array.isArray(d.looks)||!Array.isArray(d.worn))throw Error('Unsupported backup schema.');
 const look=r=>{
  if(!r||!Array.isArray(r.items))throw Error('Invalid outfit record.');
  return {...r,items:r.items.map(assertItem)};
 };
 P.validate({...d,schema:1,items:d.items.map(assertItem),looks:d.looks.map(look),worn:d.worn.map(look)});
 return d;
}
function migrate(d){
 if(d?.schema===1){
  P.validate(d);
  // Existing owned IDs, legacy equivalences, bytes, stamps and snapshots remain
  // unchanged. No new classification is inferred at migration.
  return validate({...d,schema:2});
 }
 return validate(d);
}
function evaluate(items,lane){
 if(items.some(i=>!P.cuts.includes(i.cut)))return {ok:false,reasons:['This cut is recorded in your closet but the current outfit rules do not assess it yet. You can style manually.']};
 return P.evaluate(items,lane);
}
function assetState(items){
 if(items.some(i=>!P.specs.some(s=>i.asset===s.id&&C.matchesLegacy(i,s))))return null;
 return P.assetState(items);
}
const assessable=i=>P.cuts.includes(i.cut)&&i.cut!=='unknown'&&['cream','white','black','charcoal','navy','denim','olive','brown','stone','burgundy','forest'].includes(i.color);
function combinations(items,lane,anchorId=null,options={}){return P.combinations(items.filter(assessable),lane,anchorId,options);}
const api={...P,palette,cuts,empty,validate,migrate,evaluate,assetState,assessable,combinations,matchesSpec:C.matchesLegacy,schema:2};
if(typeof module!=='undefined')module.exports=api;else root.Wardrobe=api;
})(globalThis);
