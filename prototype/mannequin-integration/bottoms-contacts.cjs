// Exact case compiler for Sheet 03. Candidate recipes are allowlisted,
// not implicit claims about every member of a garment/footwear family.
const spec=require('./bottoms-spec.json');
const tops={
 untucked:{id:'legacy-tee',rear:['tee-rear-v1'],mask:'tee-shoulder-mask-v1',front:'tee-front-v1',tuck:'untucked'},
 'tuck-tee':{id:'legacy-tee',rear:['tee-rear-v1'],mask:'tee-shoulder-mask-v1',front:'tee-full-tuck-s07-v1',tuck:'full_tuck'},
 'tuck-shirt':{id:'s02-dress-shirt',rear:[],mask:'s02-upper-contact-mask-v1',front:'s02-shirt-front-v1',tuck:'full_tuck'},
 'tuck-linen':{id:'s01-linen-shirt',rear:[],mask:'s01-upper-contact-v1',front:'s01-linen-front-v1',tuck:'full_tuck'}
};
function compile(m,cell,foot,presentation='untucked'){
 const b=spec[cell],t=tops[presentation],shoe=Object.values(m.assets).find(a=>a.referenceCell===foot&&a.category==='shoe');
 if(!b||!t||!shoe||!b.shoes.includes(foot)|| (presentation!=='untucked'&&(!b.highRise||!['F08','F09','F12'].includes(foot))))return {supported:false,reason:'Exact waist/hem/shoe recipe has not been authored. Use validated exact case or Layout.'};
 const part=part=>({part,op:'source-over'}),bottom=m.assets[b.id];
 const shoeMasks=shoe.parts.filter(p=>m.parts[p].operation==='destination-out'),shoeArt=shoe.parts.filter(p=>m.parts[p].operation==='source-over');
 const shirt=presentation==='tuck-tee'? 'tee-full-tuck-sheet03-v1':t.front;
 const body={op:'masterMasked',masks:[t.mask,...bottom.parts.filter(p=>m.parts[p].operation==='destination-out'),...shoeMasks]};
 const cloth=part(b.id+'-front-v1');
 const ops=[...t.rear.map(part),body,...shoeArt.map(part),...(t.tuck==='untucked'?[cloth,part(shirt)]:[part(shirt),cloth])];
 return {supported:true,case:{assets:[t.id,b.id,shoe.slug].map(id=>({id,version:m.assets[id].version})),presentation:{tuck:t.tuck},ops,status:'candidate',reason:'Independent cloth/waist and footwear contact; exact visual review required.'}};
}
module.exports={compile,tops,spec};
