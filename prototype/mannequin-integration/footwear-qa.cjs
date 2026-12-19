const assert=require('node:assert/strict'),fs=require('node:fs');
const {openPack,compose,composeCase,m}=require('./render.cjs');
const {compile,templates,byFamily}=require('./footwear-contacts.cjs');
const lock=require('./prior-v03-lock.json'),spec=require('./footwear-spec.json');
const [W,H]=m.pose.canvas;
const data=c=>c.getContext('2d').getImageData(0,0,W,H).data;
const masks=op=>op.masks||(op.mask?[op.mask]:[]);
function difference(a,b){
 const aa=data(a),bb=data(b);let count=0,l=W,t=H,r=-1,bot=-1;
 for(let i=0;i<aa.length;i+=4){
  if(aa[i]===bb[i]&&aa[i+1]===bb[i+1]&&aa[i+2]===bb[i+2]&&aa[i+3]===bb[i+3])continue;
  const x=i/4%W,y=Math.floor(i/4/W);count++;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bot=Math.max(bot,y)
 }return {count,bounds:[l,t,r,bot]}
}
function inside(d,area){assert(d.count>100,JSON.stringify(d));const [l,t,r,b]=d.bounds;assert(l>=area[0]&&t>=area[1]&&r<=area[2]&&b<=area[3],JSON.stringify({d,area}))}
(async()=>{
 assert.deepEqual(m.pose,lock.pose);
 for(const [id,hash] of Object.entries(lock.parts))assert.equal(m.parts[id].sha256,hash,id);
 for(const [id,old] of Object.entries(lock.cases))assert.deepEqual(m.cases[id],old,id);
 console.log('PASS immutable v0.3 pose, '+Object.keys(lock.parts).length+' asset-part hashes and '+Object.keys(lock.cases).length+' exact prior recipes');
 const p=await openPack(),newCases=m.footwearContact.candidates;
 let exact=0,swaps=0,reviewed=0,rejected=0;
 for(const [id,c] of Object.entries(newCases)){
  const r=compile(m,c.shoe,c.template);assert(r.supported,id);
  const current=m.cases[id];assert.deepEqual(r.case.assets,current.assets,id);assert.deepEqual(r.case.ops,current.ops,id);assert.deepEqual(r.case.presentation,current.presentation,id);
  const owners=current.assets.map(a=>a.id),shoe=m.assets[c.shoe];
  for(const part of shoe.parts){const q=m.parts[part];assert(q.y>=1330&&q.y+q.height<=H&&q.x>=270&&q.x+q.width<=735,part)}
  assert.equal(shoe.parts.filter(k=>m.parts[k].operation==='source-over').length,2);
  assert.equal(shoe.parts.filter(k=>m.parts[k].operation==='destination-out').length,2);
  const base=compose(p,templates[c.template].case),currentCanvas=compose(p,id),d=difference(base,currentCanvas);
  inside(d,[270,1330,735,H-1]);swaps++;exact++;
  if(current.status==='reviewed')reviewed++;
  // For gathered/track neutral alternate, actual part substitution remains below
  // hem by pixel-diff, proven above; no other visual state changes.
 }
 for(const [id,s] of Object.entries(spec)){
  const [l,r]=m.assets[s.id].parts.filter(x=>m.parts[x].operation==='source-over').map(x=>m.parts[x]);
  const soleL=l.y+l.height,soleR=r.y+r.height;
  assert(soleL>=1563&&soleL<=1568&&soleR>=1563&&soleR<=1568&&Math.abs(soleL-soleR)<=2,id+' registered sole alignment');
  for(const key of Object.keys(templates))if(!byFamily[s.family].includes(key)){assert.equal(compile(m,s.id,key).supported,false);rejected++;}
 }
 assert(!compile(m,'f16-taupe-boston-clog','gathered').supported);
 assert(!compile(m,'not-a-shoe','shorts').supported);
 assert(!compile(m,'f01-jordan1-high','unknown').supported);
 // Same upper garment + same independently registered shoe; only bottom and
 // its covered-body contact may change. Shoe artwork and original head/torso fixed.
 let bottoms=0;
 for(const id of ['f01','f06','f07','f08','f14','f15']){
  for(const [a,b] of [['denim','slim'],['slim','elastic'],['elastic','shorts']]){
   const ka='contact-'+id+'-'+a,kb='contact-'+id+'-'+b;
   if(!m.cases[ka]||!m.cases[kb])continue;
   const d=difference(compose(p,ka),compose(p,kb));inside(d,[280,690,710,1535]);bottoms++;
  }
 }
 console.log('PASS 14 native sole alignments; all pair bottoms 1563–1568 px, left/right difference ≤2 px');
 console.log('PASS '+exact+' compiler-to-exact recipe checks; '+swaps+' footwear swap locality checks; '+bottoms+' independent bottom swaps; '+rejected+' unsupported family/template pairs rejected');
 console.log('Reviewed exact new footwear cases: '+reviewed+' / '+exact+'; remaining diagnostics not owner approved');
})().catch(e=>{console.error(e);process.exit(1)});
