/* Reference designs and legacy illustrated equivalents are different entities.
 * No reference entry grants renderer support or ownership. */
(function(root){
'use strict';
const pilot=typeof module!=='undefined'?require('../prototype/closet-v0101/core.js'):root.Wardrobe;
const data=typeof module!=='undefined'?require('./reference-catalog.json'):root.WardrobeReferenceData;
const types={
 top:['tee','tank','henley','polo','rugby','button-shirt','dress-shirt','other'],
 bottom:['jeans','trousers','chinos','cargo','carpenter','sweatpants','joggers','track-pants','shorts','other'],
 shoe:['sneaker','loafer','derby','oxford','moccasin','boot','clog','sandal','other'],
 layer:['sweatshirt','hoodie','sweater','vest','cardigan','quarter-zip','overshirt','jacket','coat','other'],
 accessory:['belt','tie','socks','eyewear','watch','bag','cap','jewelry','other']
};
const labels={'tee':'T-shirt','tank':'Tank','henley':'Henley','polo':'Polo','rugby':'Rugby shirt','button-shirt':'Button-up shirt','dress-shirt':'Dress shirt','track-pants':'Track pants','quarter-zip':'Quarter-zip','carpenter':'Carpenter pants','cargo':'Cargo pants','sweatpants':'Sweatpants','eyewear':'Eyewear','oxford':'Oxford shoe','moccasin':'Moccasin / Wallabee','belt-loops':'Belt loops','side-adjuster':'Side adjusters','other':'Other'};
const label=v=>labels[v]||String(v).replace(/[-_]/g,' ').replace(/^./,c=>c.toUpperCase());
const values={
 material:['cotton','denim','linen','wool','knit','fleece','nylon','tricot','polyester','corduroy','canvas','suede','leather','mesh','blend','other'],
 pattern:['solid','striped','graphic','checked','textured','other'],
 sleeves:['sleeveless','short','long','other'],
 collar:['crewneck','v-neck','henley','polo','button-down','point','camp','mock-neck','hood','other'],
 length:['cropped','regular','long','knee','ankle','other'],
 waist:['low','mid','high'],
 waistband:['belt-loops','side-adjuster','elastic','drawstring','other'],
 front:['flat','pleated','double-pleated','other'],
 hem:['open','cuffed','elastic','cinched','other'],
 closure:['pullover','button','zip','quarter-zip','open','other'],
 shoeHeight:['low','mid','high','boot','open-heel','other']
};
const fields={
 top:['material','pattern','sleeves','collar','length','closure'],
 bottom:['material','pattern','waist','waistband','front','hem','length'],
 shoe:['material','pattern','shoeHeight','model','colorway'],
 layer:['material','pattern','sleeves','collar','length','closure'],
 accessory:['material','pattern']
};
const fieldLabels={material:'Material',pattern:'Pattern',sleeves:'Sleeves',collar:'Neckline / collar',length:'Length',waist:'Rise',waistband:'Waistband',front:'Front',hem:'Hem',closure:'Fastening',shoeHeight:'Shoe height',model:'Actual shoe model (optional)',colorway:'Actual colorway (optional)'};
const legacyTypes={tee:'tee',denim:'jeans',runner:'sneaker',loafer:'loafer',jacket:'overshirt',cap:'cap'};
const refs=data.entries;
if(data.version!=='reference-1'||refs.length!==84||new Set(refs.map(x=>x.id)).size!==84||refs.some(r=>r.status!=='reference-only'||!types[r.role]?.includes(r.subtype)))throw Error('Invalid reference catalog.');
const legacy=pilot.specs.map(s=>({id:s.id,name:s.name,role:s.role,subtype:legacyTypes[s.id],cut:s.cut,material:null,basePalette:[s.color],status:'legacy-supported-cases',assetVersion:'v09-prepared-1'}));
const byId=new Map(refs.map(r=>[r.id,r]));
const find=id=>byId.get(id)||null;
const list=({role,subtype}={})=>refs.filter(e=>(!role||e.role===role)&&(!subtype||e.subtype===subtype));
const isRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function validDetails(role,details){
 if(details===undefined)return true;
 if(!isRecord(details)||!types[role])return false;
 return Object.entries(details).every(([key,value])=>key==='subtype'?types[role].includes(value):
  fields[role].includes(key)&&(key==='model'||key==='colorway'?typeof value==='string'&&value.trim().length>0&&value.length<=120:values[key]?.includes(value)));
}
function validReference(role,details,ref){
 if(ref===undefined||ref===null)return true;
 if(!isRecord(ref)||Object.keys(ref).length!==2||ref.version!==data.version)return false;
 const entry=find(ref.id);
 return !!entry&&entry.role===role&&details?.subtype===entry.subtype;
}
// Visual-reference browsing is deliberately permissive. A confirmed art
// equivalent, however, must not contradict recorded shape/construction.
// Only compare fields represented on BOTH sides; a missing field is not
// evidence of incompatibility. Material/fabric/fibre and exact colorway are
// not reliably comparable by this catalog and still need visual review.
function artShapeConflicts(item){
 const r=find(item?.reference?.id);
 if(!r||!validReference(item.role,item.details,item.reference)||!validDetails(item.role,item.details))return [];
 const conflicts=[];
 const compare=(key,actual,expected)=>{
  if(actual&&actual!=='unknown'&&actual!=='other'&&expected&&expected!==actual)conflicts.push({field:key,actual,expected});
 };
 compare('cut',item.cut,r.cut);
 for(const key of fields[item.role]){
  if(['material','model','colorway'].includes(key))continue;
  compare(key,item.details?.[key],r.construction?.[key==='waist'?'rise':key]);
 }
 return conflicts;
}
function matchesLegacy(item,spec){
 return pilot.matchesSpec(item,spec)&&!item.reference&&(!item.details?.subtype||item.details.subtype===legacyTypes[spec.id]);
}
const normalizeDetails=d=>Object.fromEntries(Object.entries(d||{}).filter(([,v])=>typeof v==='string'&&v.trim()).sort(([a],[b])=>a.localeCompare(b)));
const detailKey=d=>JSON.stringify(normalizeDetails(d));
const referenceKey=r=>r?JSON.stringify([r.id,r.version]):'';
// Suggestions are shape references only. The owner supplies metadata; no
// pixel analysis, inferred shoe identity, or renderer eligibility is involved.
const normalizeModel=v=>String(v||'').trim().toLowerCase().replace(/[–—-]/g,' ').replace(/\s+/g,' ');
const materialFamily=v=>({'rib knit':'knit','thermal knit':'knit','cable knit':'knit','waffle knit':'knit'})[v]||v;
function suggestReferences({role,details={},cut,color,allowTypeOnly=false}={}){
 const none=reason=>({suggestions:[],reason});
 if(!validDetails(role,details)||!details.subtype||details.subtype==='other')return none('Choose a specific garment type first.');
 const pool=list({role,subtype:details.subtype});
 if(!pool.length)return none('No illustrated reference exists for this type.');
 const results=[];
 for(const entry of pool){
  // Boxy is width/fit, not body length. An explicitly cropped reference
  // must not be suggested on fit alone. Manual browsing remains available.
  if(entry.construction?.length==='cropped'&&details.length!=='cropped')continue;
  const reasons=[],unknown=[];
  let conflict=false,shape=0,model=0;
  const compare=(key,actual,expected,normalize=v=>v)=>{
   if(!actual||actual==='unknown'||actual==='other')return;
   if(!expected){unknown.push(label(key));return;}
   if(normalize(actual)!==normalize(expected)){conflict=true;return;}
   reasons.push(label(key)+': '+label(actual));shape++;
  };
  if(entry.modelTarget){
   // Exact normalized name only; a color or similar model is not identity.
   if(!details.model||normalizeModel(details.model)!==normalizeModel(entry.modelTarget))continue;
   model=1;reasons.push('Recorded model: '+entry.modelTarget);
  }
  compare('cut',cut,entry.cut);
  compare('material',details.material,entry.material,materialFamily);
  for(const key of fields[role]){
   if(['material','model','colorway'].includes(key))continue;
   compare(key,details[key],entry.construction?.[key==='waist'?'rise':key]);
  }
  if(conflict)continue;
  const typeOnly=!model&&!shape;
  // Explicit subtype is enough for an optional browsing shortlist. No named
  // model inference or claim of an equivalent; known conflicts still refuse.
  const known=v=>!!v&&v!=='unknown'&&v!=='other';
  const recordedShape=known(cut)||fields[role].some(k=>!['model','colorway'].includes(k)&&known(details[k]));
  if(typeOnly&&(!allowTypeOnly||recordedShape))continue;
  if(typeOnly){reasons.push('Type: '+label(details.subtype));unknown.push('Fit and construction not verified');}
  const palette=!!color&&color!=='other'&&entry.basePalette.includes(color);
  if(palette)reasons.push('Similar primary color (not an exact colorway)');
  else if(color&&color!=='other')unknown.push('Reference color differs');
  if(details.model&&!entry.modelTarget)unknown.push('Exact model not represented');
  if(details.colorway)unknown.push('Colorway not verified');
  results.push({entry,reasons,unknown,shape,model,palette,basis:typeOnly?'type-only':'details'});
 }
 results.sort((a,b)=>b.model-a.model||b.shape-a.shape||Number(b.palette)-Number(a.palette)||a.unknown.length-b.unknown.length||a.entry.id.localeCompare(b.entry.id));
 return results.length?{suggestions:results.slice(0,3),reason:''}:none(role==='shoe'&&details.subtype==='sneaker'?'Record the exact model to suggest a named sneaker. Color alone cannot identify one.':'No sufficiently supported reference. Add known fit, material or construction details, or browse manually.');
}
const api={version:data.version,refs,legacy,types,labels,values,fields,fieldLabels,label,find,list,validDetails,validReference,artShapeConflicts,matchesLegacy,normalizeDetails,detailKey,referenceKey,suggestReferences};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeCatalog=api;
})(globalThis);
