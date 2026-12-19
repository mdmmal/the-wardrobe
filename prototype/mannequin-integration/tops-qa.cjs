// Sheet 01 regression and boundary checks: versioned known states, not arbitrary outfit claims.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {openPack,compose,composeCase,backdrop,m}=require('./render.cjs');
const {compile,allow,spec}=require('./tops.cjs');
const lock=require('./prior-v05-lock.json');
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
const [W,H]=m.pose.canvas;
function diff(a,b){const A=backdrop(a).getContext('2d').getImageData(0,0,W,H).data,B=backdrop(b).getContext('2d').getImageData(0,0,W,H).data;let n=0,l=W,t=H,r=-1,d=-1;for(let i=0;i<A.length;i+=4){if(Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]))<=4)continue;const x=i/4%W,y=Math.floor(i/4/W);n++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);d=Math.max(d,y)}return {n,bounds:[l,t,r,d]};}
function check(a,b,area,label){const z=diff(a,b);assert(z.n>100,label);const [l,t,r,d]=z.bounds;assert(l>=area[0]&&t>=area[1]&&r<=area[2]&&d<=area[3],JSON.stringify({label,z,area}));console.log('PASS '+label+' '+z.n+' px, '+z.bounds.join(','));}
(async()=>{
 assert.deepEqual(m.pose,lock.pose);for(const [id,p] of Object.entries(lock.parts)){assert.equal(m.parts[id].sha256,p.sha256,id);assert.equal(hash(m.parts[id]),p.registration,id)}for(const [id,c] of Object.entries(lock.cases))assert.equal(hash(m.cases[id]),c,id);
 console.log('PASS v0.5 immutable pose, '+Object.keys(lock.parts).length+' previous part registrations/hashes, '+Object.keys(lock.cases).length+' previous case records');
 let compiled=0,reject=0;const pack=await openPack();
 for(const [key,c] of Object.entries(m.topContact.cases)){const r=compile(m,c.cell,c.bottom,c.foot,c.presentation);assert(r.supported,key);for(const k of ['assets','presentation','ops'])assert.deepEqual(r.case[k],m.cases[key][k],key);compiled++;}
 // An explicit tuple is the only supported state; unknown options stay unsupported.
 for(const cell of Object.keys(spec))for(const b of Object.keys(require('./bottoms-spec.json')))for(let j=1;j<=16;j++)for(const p of ['untucked','full_tuck']){const f='F'+String(j).padStart(2,'0'),r=compile(m,cell,b,f,p);assert.equal(r.supported,allow[cell].includes([b,f,p].join('/')));if(!r.supported)reject++;}
 assert(!compile(m,'T99','B01','F05','untucked').supported);assert(!compile(m,'T02','B01','F05','half_tuck').supported);
 console.log('PASS '+compiled+' authored exact recipes; '+reject+' unauthored tuples rejected (plus unknown top and presentation)');
 const C=id=>compose(pack,id),keys=Object.keys(spec);
 for(let i=1;i<keys.length;i++)check(C('top-'+keys[i-1].toLowerCase()+'-b01-f05-untucked'),C('top-'+keys[i].toLowerCase()+'-b01-f05-untucked'),[230,230,755,835],'top swap '+keys[i-1]+'/'+keys[i]);
 for(const cell of ['t02','t09','t12','t13','t14'])check(C('top-'+cell+'-b01-f05-untucked'),C('top-'+cell+'-b09-f05-untucked'),[220,625,770,1540],'bottom swap '+cell);
 for(const cell of ['t02','t09','t12','t13']){
  const untucked=compile(m,cell.toUpperCase(),'B09','F05','untucked').case;
  const tucked=compile(m,cell.toUpperCase(),'B09','F09','full_tuck').case;
  // Hold footwear fixed for the mechanical presentation stress check (not a published outfit):
  // retain exact old shoe art and mask; swap only the new top presentation and cloth order.
  const a=JSON.parse(JSON.stringify(untucked));const [bottom,front]=a.ops.slice(-2);
  a.ops.splice(-2,2,{...front,part:front.part.replace('-front-v1','-tuck-v1')},bottom);
  assert(tucked.ops.some(x=>x.part===front.part.replace('-front-v1','-tuck-v1')));
  check(composeCase(pack,untucked),composeCase(pack,a),[230,605,755,835],'tuck-only stress '+cell);
 }
 console.log('PASS 5 independent top, 5 independent bottom, 4 tuck-only locality checks');
})().catch(e=>{console.error(e);process.exit(1)});
