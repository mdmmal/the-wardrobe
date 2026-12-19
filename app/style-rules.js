/* Owner-inspired, deliberately limited style recipes. No renderer, catalog
 * thumbnails, photo recognition, inventory creation or measured style scores. */
(function(root){
'use strict';
const W=root.Wardrobe||(typeof require==='function'?require('./wardrobe-core.js'):null);
const C=root.WardrobeCatalog||(typeof require==='function'?require('./catalog.js'):null),O=W.construction;
const version='style-rules-2';
const has=(arr,x)=>arr.includes(x);
const subtype=g=>{
 const t=g?.details?.subtype;
 if(t)return t==='other'?null:t;
 const s=C.legacy.find(x=>x.id===g?.asset);
 return s&&C.matchesLegacy(g,{...s,color:s.basePalette[0]})?s.subtype:null;
};
const relaxed=['regular','boxy','relaxed','straight','wide','tapered','baggy','oversized'];
const broad=['wide','baggy','oversized'];
const tailored=['trousers','chinos'],utility=['jeans','cargo','carpenter','chinos'];
const sport=['track-pants','sweatpants','joggers'];
const casualTop=['tee','tank','henley','polo','rugby','button-shirt'];
const leatherShoes=['loafer','derby','oxford']; // a generic boot is not necessarily a dress boot
const neutral=['black','white','cream','charcoal','gray','navy','stone','tan','brown','denim','lightblue'];
const earth=['olive','forest','green','mustard','burgundy'];
const bright=['cobalt','orange','red','pink','purple'];
const palettePairs=[
 ['navy','cream','brown'],['olive','black','white'],['brown','stone','tan'],['charcoal','black','tan'],
 ['cobalt','white','orange'],['denim','navy','cream'],['lightblue','navy','cream'],['brown','cream','white'],
 ['stone','navy','white'],['forest','cream','brown'],['burgundy','charcoal','cream'],
 ['gray','white','navy'],['olive','navy','white'],['mustard','olive','brown'],
 ['burgundy','tan','black'],['forest','tan','black'],['brown','charcoal','white'],['navy','white','black']
];
// Reasons describe actual recorded pieces; none calls visual guesses verified.
function palette(items){
 // All selected slots participate in accent restraint, including bag,
 // watch and eyewear; recipe palette ranking still describes major pieces.
 const clothes=items;
 const majors=clothes.filter(g=>['top','bottom','shoe','layer','midlayer'].includes(O.slotFor(g)));
 const colors=[...new Set(majors.map(g=>g.color))],all=[...new Set(clothes.map(g=>g.color))];
 if(items.some(g=>!has([...neutral,...earth,...bright],g.color)))return {ok:false,why:'Record a known main color for every selected piece before asking for a suggestion.'};
 const explicit=palettePairs.find(p=>colors.every(c=>p.includes(c))&&(colors.length>=2||colors.length===1&&p.includes(colors[0])));
 // Two bright colors are a deliberate exception only in a curated pairing.
 if(colors.filter(c=>bright.includes(c)).length>1&&!explicit)return {ok:false,why:'More than one strong accent needs intentional color review. Try a neutral anchor or style manually.'};
 if(all.filter(c=>bright.includes(c)).length>1&&!palettePairs.some(p=>all.every(c=>p.includes(c))))return {ok:false,why:'The selected accents need a closer color check. Keep your pieces and style manually.'};
 if(explicit&&colors.length>=2)return {ok:true,rank:3,reason:'The recorded '+colors.join(', ')+' main colors fit a curated palette.'};
 if(colors.length===1||colors.length<=2&&colors.every(c=>neutral.includes(c)))return {ok:true,rank:2,reason:'A restrained '+colors.join(' / ')+' main-color palette anchors the outfit.'};
 if(colors.every(c=>neutral.includes(c))&&colors.length<=4)return {ok:true,rank:2,reason:'The main colors stay within a restrained foundation palette.'};
 const accents=colors.filter(c=>!neutral.includes(c));
 if(accents.length===1&&colors.length<=4&&colors.some(c=>neutral.includes(c)))return {ok:true,rank:2,reason:accents[0][0].toUpperCase()+accents[0].slice(1)+' is a single accent against the recorded foundation colors.'};
 if(colors.every(c=>earth.includes(c)||['brown','tan','stone','cream','black','charcoal'].includes(c))&&colors.length<=3&&colors.filter(c=>['mustard','burgundy'].includes(c)).length<=1)return {ok:true,rank:1,reason:'The recorded earthy main colors form a muted palette.'};
 return {ok:false,why:'The current palette rules cannot establish a cohesive main-color combination. You can still style it manually.'};
}
function recipe(g,lane,presentation){
 const t=subtype(g.top),b=subtype(g.bottom),s=subtype(g.shoe),m=subtype(g.midlayer),j=subtype(g.layer);
 const top=g.top,bottom=g.bottom,shoe=g.shoe;
 const sneaker=s==='sneaker',dress=has(leatherShoes,s),shoeHeight=shoe.details?.shoeHeight;
 // Refined recipes require explicit low/mid evidence. Casual recipes may
 // still use an unspecified sneaker profile with a review note.
 const polishedSneaker=sneaker&&neutral.includes(shoe.color)&&(has(['low','mid'],shoeHeight)||lane!=='refined'&&(!shoeHeight||shoeHeight==='other'))&&shoe.details?.pattern!=='graphic';
 const tailoring=has(tailored,b),denim=b==='jeans',athletic=has(sport,b);
 const knit=m&&has(['sweater','vest','cardigan','quarter-zip'],m);
 const fleece=m&&has(['hoodie','sweatshirt'],m);
 const linen=top.details?.material==='linen'&&has(['button-shirt','polo'],t);
 const mk=(id,name,rank,reason)=>({id,name,rank,reason});
 if(lane!=='refined'&&athletic&&sneaker&&has(['tee','tank','henley','polo','rugby'],t)&&!knit&&!g.tie&&presentation.tuck!=='full')
  return mk('athletic-everyday','Relaxed athletic',lane==='everyday'?3:2,'The '+C.label(b).toLowerCase()+' and sneakers support an easy athletic-casual outfit.');
 if(tailoring&&dress&&has(['button-shirt','dress-shirt','henley','polo','tee','rugby'],t)&&!fleece){
  if(linen)return mk('linen','Relaxed linen tailoring',lane==='refined'?5:3,'A recorded linen shirt and tailored bottoms pair with '+C.label(s).toLowerCase()+' for relaxed refinement.');
  if(knit&&has(['button-shirt','dress-shirt'],t))return mk('academic','Layered academic',lane==='refined'?5:3,'A collared shirt under '+C.label(m).toLowerCase()+' with tailored bottoms and dressier shoes supports layered refinement.');
  if(presentation.tuck==='full'&&has(['button-shirt','dress-shirt','henley','polo','tee'],t))return mk('tucked-tailoring','Tucked tailoring',lane==='refined'?5:3,'The fully tucked '+C.label(t).toLowerCase()+' and tailored bottoms keep the waistline intentional with '+C.label(s).toLowerCase()+'.');
  return mk('polished-tailoring','Relaxed tailoring',lane==='refined'?4:3,'The '+C.label(t).toLowerCase()+', tailored bottoms and '+C.label(s).toLowerCase()+' balance casual and dressier pieces.');
 }
 if(lane!=='refined'&&has(utility,b)&&has(['boot','sneaker'],s)&&has(['tee','tank','henley','polo','rugby','button-shirt'],t)&&!g.tie&&(has(['cargo','carpenter'],b)||m==='hoodie'||j==='overshirt'||j==='jacket'&&has(['denim','canvas'],g.layer?.details?.material)))
  return mk('utility','Rugged utility',lane==='street'?5:3,'The recorded utility or workwear pieces pair with '+C.label(s).toLowerCase()+' in a grounded casual combination.');
 if((tailoring||denim)&&sneaker&&(lane!=='refined'||polishedSneaker)&&t==='rugby'&&!g.tie&&!fleece)
  return mk('rugby','Vintage sportswear',lane==='refined'?3:4,'The rugby top and sneakers balance the relaxed '+C.label(b).toLowerCase()+' with a sportswear influence.');
 if((tailoring||denim)&&(dress||polishedSneaker)&&has(['polo','henley','button-shirt','tee','rugby','dress-shirt'],t)&&!fleece&&!athletic){
  if(lane==='refined'&&!tailoring&&!knit&&(!dress||top.details?.pattern==='graphic'))return null;
  if(linen)return mk('linen','Relaxed linen',lane==='refined'?4:3,'The recorded linen top pairs with '+C.label(b).toLowerCase()+' and a restrained shoe choice.');
  if(knit)return mk('soft-knit','Soft knit casual',lane==='refined'?4:3,'A '+C.label(m).toLowerCase()+' layer adds a knit shape to the '+C.label(b).toLowerCase()+' and '+C.label(s).toLowerCase()+'.');
  return mk('clean-casual','Clean relaxed casual',lane==='refined'?3:4,'The '+C.label(t).toLowerCase()+' and '+C.label(b).toLowerCase()+' create a relaxed base with '+C.label(s).toLowerCase()+'.');
 }
 if(lane!=='refined'&&has([...utility,'shorts','corduroy','trousers'],b)&&has(['sneaker','boot','moccasin','clog','sandal','loafer'],s)&&has(casualTop,t)&&!g.tie)
  return mk('easy-casual','Easy everyday',lane==='everyday'?3:2,'The recorded '+C.label(t).toLowerCase()+', '+C.label(b).toLowerCase()+' and '+C.label(s).toLowerCase()+' form a low-effort casual base.');
 return null;
}
function check(items,lane,construction,previewId){
 const fail=(reason,kind='review')=>({ok:false,reasons:[reason],kind});
 if(!W.lanes.includes(lane))return fail('Choose a supported occasion.','constraint');
 if(!Array.isArray(items))return fail('Use available owned garments only.','constraint');
 const preview=typeof previewId==='string'&&previewId.length>0;
 if(preview&&items.filter(i=>i.provenance==='hypothetical'&&i.id===previewId&&i.available&&!i.archived).length!==1)return fail('A shopping preview requires one explicit hypothetical piece.','constraint');
 if(items.some(i=>!W.usable(i)&&!(preview&&i.provenance==='hypothetical'&&i.id===previewId&&i.available&&!i.archived)))return fail('Use available owned garments only.','constraint');
 let c;
 try{c=construction||O.infer(items);O.validate(items,c);}catch{return fail('A complete top, bottom and footwear with distinct slots is required.','constraint');}
 if(items.some(g=>!Array.isArray(g.lanes)||!g.lanes.includes(lane)))return fail('Every selected piece must be tagged for this occasion.','constraint');
 const {hard,notes}=O.issues(items,c);if(hard.length)return fail(hard[0],'constraint');
 if(items.some(g=>!W.cuts.includes(g.cut)||(g.cut==='unknown'&&g.role!=='accessory')||!Object.hasOwn(W.palette,g.color)||g.color==='other'))return fail('Record known color and cut for the selected pieces before asking for a suggestion.','metadata');
 const g=Object.fromEntries(items.map(i=>[O.slotFor(i),i]));
 const typed=O.core.every(r=>subtype(g[r]));
 // Historical quick-intake records with no explicit type retain the original
 // narrow guidance. Typed advanced pieces are never hidden in this fallback.
 if(!typed){
  if(!O.advanced(c)&&items.every(i=>!i.details?.subtype&&Object.keys(i.details||{}).length===0)){
   const ev=W.evaluate(items,lane);
   if(ev.ok)return {...ev,recipe:'legacy',recipeName:'Basic color and cut',rank:[1,0,0,0],notes:[...ev.notes,'Add garment types for more specific style guidance.']};
   return fail(ev.reasons[0],'metadata');
  }
  return fail('Choose the actual garment type for each core piece to check this style.','metadata');
 }
 if(items.some(i=>!O.core.includes(O.slotFor(i))&&!subtype(i)))return fail('Choose the actual type of the selected layer or accessory first.','metadata');
 if(g.belt&&g.bottom.details?.waistband!=='belt-loops')return fail('Confirm belt loops on these bottoms before recommending a belt outfit.','metadata');
 if(g.tie&&(!has(['point','button-down'],g.top.details?.collar)||!has(['dress-shirt','button-shirt'],subtype(g.top))))return fail('Confirm a compatible shirt collar before recommending this tie.','metadata');
 if(g.tie&&has(['hoodie','sweatshirt'],subtype(g.midlayer)))return fail('This tie and mid-layer need intentional styling review.');
 if(lane==='refined'&&subtype(g.shoe)==='sneaker'&&(!g.shoe.details?.shoeHeight||g.shoe.details.shoeHeight==='other'))return fail('Record sneaker height before checking a refined sneaker outfit.','metadata');
 if(lane==='refined'&&(has(sport,subtype(g.bottom))||has(['hoodie','sweatshirt'],subtype(g.midlayer))))return fail('This athletic combination is outside the current elevated-casual recipes.');
 const patterns=items.filter(i=>['top','bottom','layer','midlayer','shoe','tie'].includes(O.slotFor(i))&&has(['striped','graphic','checked'],i.details?.pattern));
 if(patterns.length>1)return fail('More than one visible graphic, stripe or check needs intentional pattern review.');
 if(has(broad,g.top.cut)&&has(broad,g.bottom.cut)&&g.top.details?.length==='long'&&c.tuck!=='full')return fail('A long oversized top with very wide bottoms needs a deliberate proportion check.');
 if(g.top.cut==='slim'&&has(broad,g.bottom.cut)&&c.tuck!=='full'&&subtype(g.top)==='tee')return fail('A slim untucked tee with very wide bottoms needs intentional proportion review.');
 const p=palette(items);if(!p.ok)return fail(p.why);
 const r=recipe(g,lane,c);if(!r)return fail('No current style recipe covers these garment types for this occasion. You can still build manually.');
 const reasons=[r.reason,p.reason];
 const recorded=new Set(items.map(i=>i.details?.material).filter(Boolean));
 const materialPair=[['knit','leather'],['wool','leather'],['knit','denim'],['canvas','denim'],['canvas','suede'],['linen','cotton'],['fleece','mesh'],['tricot','mesh'],['nylon','mesh']].find(pair=>pair.every(x=>recorded.has(x)));
 if(materialPair)notes.push('Recorded '+materialPair.join(' and ')+' offer a complementary material pairing; check actual texture in person.');
 let proportion=0;
 if(has(relaxed,g.top.cut)&&has(relaxed,g.bottom.cut)){
  reasons.push('The recorded '+g.top.cut+' top and '+g.bottom.cut+' bottoms support a relaxed silhouette.');proportion=1;
 }else if(c.tuck==='full'&&has(tailored,subtype(g.bottom))){
  reasons.push('Your chosen full tuck defines the trouser waist.');proportion=1;
 }
 if(g.belt&&c.tuck!=='full')notes.push('The belt may be concealed by the top; no visible belt placement is assumed.');
 if(has(broad,g.top.cut)&&has(broad,g.bottom.cut)&&(!g.top.details?.length||g.top.details.length==='other'))notes.push('Check actual top length and balance of both wide cuts.');
 if(g.tie&&g.midlayer)notes.push('Check the actual collar, tie and neckline opening; layer contact is not verified by these rules.');
 if(g.midlayer&&g.layer)notes.push('Check that the actual layers fit comfortably together.');
 if(has(broad,g.bottom.cut)&&has(['loafer','oxford','derby','sneaker','boot'],subtype(g.shoe)))notes.push('Check the trouser break and actual shoe bulk in person.');
 if(subtype(g.shoe)==='sneaker'&&(!g.shoe.details?.shoeHeight||g.shoe.details.shoeHeight==='other'))notes.push('Sneaker height was not recorded; check the actual shoe profile.');
 if(items.some(i=>!i.details?.pattern||i.details.pattern==='other'))notes.push('Unrecorded or unspecified patterns were not checked.');
 notes.push('Secondary colors and actual fabric appearance were not checked.');
 notes.push('Try it on: actual fit, length, drape and comfort are not verified.');
 return {ok:true,recipe:r.id,recipeName:r.name,rank:[r.rank,p.rank,proportion,Number(!!materialPair)],reasons,notes:[...new Set(notes)]};
}
const evaluate=(items,lane,construction)=>check(items,lane,construction);
const evaluatePreview=(items,lane,previewId,construction)=>typeof previewId==='string'&&previewId?check(items,lane,construction,previewId):{ok:false,reasons:['Explicit hypothetical target required.'],kind:'constraint'};
const api={version,subtype,evaluate,evaluatePreview};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeStyleRules=api;
})(globalThis);
