// Recovered Sheet 03 checkpoint QA; no app or network dependencies.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {openPack,compose,backdrop,m}=require('./render.cjs');
const {compile,spec}=require('./bottoms-contacts.cjs');
const lock=require('./prior-v04-lock.json');
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
const [W,H]=m.pose.canvas;
function difference(a,b){
 const aa=backdrop(a).getContext('2d').getImageData(0,0,W,H).data,bb=backdrop(b).getContext('2d').getImageData(0,0,W,H).data;let n=0,l=W,t=H,r=-1,d=-1;
 for(let i=0;i<aa.length;i+=4){if(Math.max(...[0,1,2,3].map(j=>Math.abs(aa[i+j]-bb[i+j])))<=4)continue;const x=i/4%W,y=Math.floor(i/4/W);n++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);d=Math.max(d,y)}
 return {n,bounds:[l,t,r,d]};
}
function check(a,b,area){const z=difference(a,b);assert(z.n>100);const [l,t,r,d]=z.bounds;assert(l>=area[0]&&t>=area[1]&&r<=area[2]&&d<=area[3],JSON.stringify({z,area}));}
(async()=>{
 assert.deepEqual(m.pose,lock.pose);
 for(const [id,p] of Object.entries(lock.parts)){assert.equal(m.parts[id].sha256,p.sha256,id);assert.equal(hash(m.parts[id]),p.registration,id)}
 for(const [id,c] of Object.entries(lock.cases))assert.equal(hash(m.cases[id]),c,id);
 console.log('PASS v0.4 immutable pose, 126 prior part bytes and registrations, 205 prior case records');
 const pack=await openPack();let compiled=0,reject=0,shoe=0,bottom=0,tuck=0;
 for(const [key,c] of Object.entries(m.bottomContact.cases)){
  const r=compile(m,c.cell,c.foot,c.presentation);assert(r.supported,key);
  for(const k of ['assets','presentation','ops'])assert.deepEqual(r.case[k],m.cases[key][k],key);
  compiled++;
 }
 for(const [cell,s] of Object.entries(spec)){
  for(const f of Array.from({length:16},(_,i)=>'F'+String(i+1).padStart(2,'0')))if(!s.shoes.includes(f)){assert(!compile(m,cell,f).supported);reject++}
  if(!s.highRise){assert(!compile(m,cell,s.shoes[0],'tuck-tee').supported);reject++}
  for(const f of ['F01','F08','F09','F14','F16'])if(s.shoes.includes(f)&&f!=='F05'){
    const a='bottom-'+cell.toLowerCase()+'-f05-untucked',b='bottom-'+cell.toLowerCase()+'-'+f.toLowerCase()+'-untucked';
    check(compose(pack,a),compose(pack,b),[260,1330,745,1584]);shoe++;
  }
 }
 const cells=Object.keys(spec); for(let i=1;i<cells.length;i++){
  const a='bottom-'+cells[i-1].toLowerCase()+'-f05-untucked',b='bottom-'+cells[i].toLowerCase()+'-f05-untucked';
  check(compose(pack,a),compose(pack,b),[220,625,770,1540]);bottom++;
 }
 for(const cell of ['b09','b10']){
  check(compose(pack,'bottom-'+cell+'-f09-untucked'),compose(pack,'bottom-'+cell+'-f09-tuck-tee'),[200,200,790,850]);tuck++;
 }
 assert(!compile(m,'B99','F05').supported); assert(!compile(m,'B01','F99').supported); assert(!compile(m,'B09','F05','tuck-tee').supported);
 console.log('PASS '+compiled+' exact recipe compiler checks; '+reject+' unauthored requests rejected');
 console.log('PASS '+shoe+' shoe-swap locality checks; '+bottom+' bottom-swap locality checks; '+tuck+' tuck-swap locality checks');
})().catch(e=>{console.error(e);process.exit(1)});
