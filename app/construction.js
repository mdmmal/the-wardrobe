/* Look-level state, independent of catalog and renderer. No garment duplication. */
(function(root){
'use strict';
const core=['top','bottom','shoe'],legacy=[...core,'layer','accessory'];
const slots=[...legacy,'midlayer','belt','tie','socks','eyewear','watch','bag','headwear'];
const extras=slots.filter(s=>!legacy.includes(s));
const mid=['sweatshirt','hoodie','sweater','vest','cardigan','quarter-zip'];
const accessories={belt:'belt',tie:'tie',socks:'socks',eyewear:'eyewear',watch:'watch',bag:'bag',cap:'headwear'};
const tuckValues=['unspecified','untucked','full'];
function slotFor(g){
 const type=g?.details?.subtype;
 if(g?.role==='layer'&&mid.includes(type))return 'midlayer';
 if(g?.role==='accessory'&&Object.hasOwn(accessories,type))return accessories[type];
 return g?.role;
}
const blank=()=>Object.fromEntries(slots.map(s=>[s,null]));
function infer(items){
 const out=blank();
 for(const g of items){const s=slotFor(g);if(!slots.includes(s)||out[s])throw Error('Invalid outfit slot assignment.');out[s]=g.id;}
 return {version:1,slots:out,tuck:'unspecified'};
}
function make(ids,tuck='unspecified'){
 return {version:1,slots:Object.fromEntries(slots.map(s=>[s,ids[s]||null])),tuck};
}
function validate(items,c){
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).sort().join(',')!=='slots,tuck,version'||c.version!==1||!tuckValues.includes(c.tuck)||!c.slots||typeof c.slots!=='object'||Array.isArray(c.slots)||Object.keys(c.slots).length!==slots.length||Object.keys(c.slots).some(s=>!slots.includes(s)))throw Error('Invalid outfit construction.');
 const used=new Set();
 for(const s of slots){
  const id=c.slots[s];if(id===null)continue;
  const g=items.find(x=>x.id===id);
  if(typeof id!=='string'||!g||slotFor(g)!==s||used.has(id))throw Error('Invalid outfit slot assignment.');
  used.add(id);
 }
 if(used.size!==items.length||!core.every(s=>c.slots[s]))throw Error('Invalid outfit construction: missing or extra pieces.');
 return c;
}
function issues(items,c){
 const get=s=>items.find(x=>x.id===c.slots[s]),bottom=get('bottom'),top=get('top');
 const hard=[],notes=[];
 if(c.tuck!=='unspecified'&&!top)hard.push('Choose a top before setting its tuck.');
 if(c.tuck==='full'&&top?.details?.length==='cropped')hard.push('This top is recorded as cropped. Choose untucked or a different top.');
 if(c.slots.belt){
  const waist=bottom?.details?.waistband;
  if(['drawstring','elastic','side-adjuster'].includes(waist))hard.push('These bottoms are recorded without a belt-loop waistband. Remove the belt or choose different bottoms.');
  else if(waist!=='belt-loops')notes.push('Belt loops are not confirmed. Check the waistband before wearing a belt.');
 }
 if(c.slots.headwear&&get('accessory')?.asset==='cap')hard.push('Only one headwear piece can be selected. Remove the legacy cap first.');
 if(c.slots.tie&&!['point','button-down'].includes(top?.details?.collar))notes.push('A shirt collar is not confirmed for this tie. Check how it sits in person.');
 if(c.slots.midlayer&&c.slots.layer)notes.push('Check sleeve and shoulder room for the two layers.');
 return {hard,notes};
}
const advanced=c=>c.tuck!=='unspecified'||extras.some(s=>c.slots[s]);
const api={core,legacy,slots,extras,tuckValues,slotFor,blank,infer,make,validate,issues,advanced};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeConstruction=api;
})(globalThis);
