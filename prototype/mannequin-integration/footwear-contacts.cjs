// Art-side contact compiler. This is deliberately not an application resolver.
// Each template is an existing pose-registered composition. Swap only the footwear
// owner and shoe-owned master mask; keep all other artwork and order immutable.
const templates={
 denim:{case:'legacy-runner-0-0',silhouette:'straight denim',sock:false},
 cuff:{case:'f05-af1-white-s07-cuffed-trousers-untucked',silhouette:'wide tailored turn-up cuff',sock:false},
 track:{case:'f05-af1-white-s10-track-untucked',silhouette:'straight/open athletic hem',sock:false},
 wide:{case:'t01-s12-wide-fleece-f05-af1-white',silhouette:'wide long fleece hem',sock:false},
 tailored:{case:'s01-s09-f09-black-penny',silhouette:'tailored side-adjuster',sock:false},
 crop:{case:'s08-bare-f09-black-penny',silhouette:'cropped straight tailoring',sock:false},
 socks:{case:'s08-socks-f09-black-penny',silhouette:'cropped straight tailoring',sock:true},
 slim:{case:'contact-template-slim',silhouette:'slim straight/tapered denim',sock:false},
 elastic:{case:'contact-template-elastic',silhouette:'tapered elastic cuff joggers',sock:false},
 shorts:{case:'contact-template-shorts',silhouette:'loose knee-length denim shorts',sock:false},
 gathered:{case:'s03-knit-polo-s11-nylon-track-f05-af1-white',silhouette:'gathered nylon hem',sock:false},
};
// Proposed contacts are diagnostics until expressly reviewed; this policy never
// declares every member of a family visually compatible.
const byFamily={
 'low-sneaker':['denim','cuff','track','wide','tailored','crop','socks','gathered','slim','elastic','shorts'],
 'mid-top':['denim','cuff','track','wide','crop','gathered','slim','elastic','shorts'],
 'high-top':['denim','cuff','track','wide','crop','gathered','slim','elastic','shorts'],
 'low-dress':['denim','cuff','tailored','crop','socks','wide','slim','shorts'],
 'lug-dress':['denim','cuff','tailored','crop','socks','wide','slim','shorts'],
 'low-moc':['denim','cuff','tailored','crop','socks','wide','slim','shorts'],
 'ankle-boot':['denim','cuff','track','wide','crop','gathered','slim','elastic','shorts'],
 'tall-boot':['denim','cuff','track','wide','crop','gathered','slim','elastic','shorts'],
 'open-heel':['denim','cuff','wide','crop','socks','shorts'],
};
function compile(m,shoeId,templateId){
 const t=templates[templateId],shoe=m.assets[shoeId];if(!t||!shoe||!byFamily[shoe.contactFamily]?.includes(templateId))return {supported:false,reason:'Not authored for this contact family; use existing exact case or Layout.'};
 const src=m.cases[t.case];const old=src.assets.find(a=>m.assets[a.id].category==='shoe').id;
 const artwork=shoe.parts.filter(p=>m.parts[p].operation==='source-over').map(part=>({part,op:'source-over'}));const masks=shoe.parts.filter(p=>m.parts[p].operation==='destination-out');let inserted=false;
 const ops=[];
 for(const o of src.ops){
  if(o.op==='masterMasked'||o.op==='master'){
   const prior=(o.masks||(o.mask?[o.mask]:[])).filter(p=>m.parts[p].owner!==old);ops.push({op:'masterMasked',masks:[...prior,...masks]});continue;
  }
  if(o.part&&m.parts[o.part].owner===old){if(!inserted){ops.push(...artwork);inserted=true}continue}
  if(templateId==='track'&&o.part==='s10-track-v1')ops.push({...o,part:'s10-track-neutral-contact-v1'});else if(templateId==='gathered'&&o.part==='s11-nylon-front-v1')ops.push({...o,part:'s11-nylon-neutral-contact-v1'});else if(templateId==='gathered'&&o.part==='s11-drawcord-contact-v1')ops.push({...o,part:'s11-neutral-drawcord-v1'});else ops.push({...o});
 }
 if(!inserted)throw Error('Template has no drawable shoe: '+templateId);
 return {supported:true,case:{assets:src.assets.map(a=>a.id===old?{id:shoeId,version:shoe.version}:{...a}),presentation:{...src.presentation},ops,status:'candidate',reason:'Diagnostic exact contact; approval requires visual inspection.'},template:t};
}
module.exports={templates,byFamily,compile};
