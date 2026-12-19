// Native offline QA. All cases are independently composited, not cached images.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const {openPack,compose,composeCase,backdrop,m}=require('./render.cjs');
const root=__dirname,[W,H]=m.pose.canvas,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bg='#e8e3d8',dark='#25282a';
const rgba=c=>c.getContext('2d').getImageData(0,0,W,H).data;
function compare(a,b,threshold=0){
 const aa=rgba(a),bb=rgba(b);let minX=W,minY=H,maxX=-1,maxY=-1,changed=0,max=0,sum=0,large=0;
 for(let i=0;i<aa.length;i+=4){let error=0;for(let j=0;j<4;j++)error=Math.max(error,Math.abs(aa[i+j]-bb[i+j]));sum+=error;max=Math.max(error,max);if(error>12)large++;if(error<=threshold)continue;const x=i/4%W,y=Math.floor(i/4/W);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);changed++}
 return {mean:sum/(W*H),max,large,changed,bounds:[minX,minY,maxX,maxY]};
}
async function main(){
 assert.equal(m.pose.sha256,'1d3609601e89b09620f080538a7c23d2313c6a709f577f74f49078a5033659e9');
 const pack=await openPack(),ev=path.join(root,'evidence');fs.mkdirSync(ev,{recursive:true});
 assert.equal(Object.keys(m.coverage).length,84);
 const catalog=require('./reference-catalog.json');assert.deepEqual(Object.keys(m.coverage).sort(),Object.keys(catalog).sort());for(const [id,v] of Object.entries(catalog)){assert.equal(m.coverage[id].label,v.label);assert(fs.existsSync(path.resolve(root,v.sourceManifest)),id+' source manifest');assert(fs.existsSync(path.resolve(root,v.sourceBoard)),id+' source board')}
 const checkSource=src=>{assert.equal(sha(fs.readFileSync(path.join(root,src.path))),src.sha256,src.path)};
 for(const [id,a] of Object.entries(m.assets)){
 assert.equal(a.slug,id);assert.equal(a.version,1);checkSource(a.source);
 for(const s of Object.values(a.presentationProvenance||{}))checkSource(s);
 for(const p of a.parts){assert.equal(m.parts[p].owner,id);assert(m.parts[p]);}
 if(a.category==='shoe'){const pair=a.parts.filter(p=>m.parts[p].operation==='source-over');assert.equal(pair.length,2);assert(m.parts[pair[0]].x+m.parts[pair[0]].width<=496);assert(m.parts[pair[1]].x>=496)}
 }
 for(const [id,p] of Object.entries(m.parts)){
 const bytes=fs.readFileSync(path.join(root,p.path));assert.equal(bytes[25],6,'PNG RGBA '+id);
 const c=createCanvas(p.width,p.height),k=c.getContext('2d');k.drawImage(pack.files[id],0,0);const a=k.getImageData(0,0,p.width,p.height).data;let n=0;
 for(let i=3;i<a.length;i+=4)if(a[i]>8)n++;
 assert(n>0,id);assert(p.width<W||p.height<H,id+' cannot be full mannequin');assert(m.assets[p.owner],id);
 if(p.operation==='destination-out')assert(p.applicability?.length,id);
 }
 for(const [cell,s] of Object.entries(m.coverage))if(s.asset)assert.equal(m.assets[s.asset].referenceCell,cell);
 const rendered=id=>backdrop(compose(pack,id),bg);
 const batch=process.argv[2]==='--render-batch',checksOnly=process.argv[2]==='--checks-only';
 const caseEntries=checksOnly?[]:batch?Object.entries(m.cases).slice(Number(process.argv[3]),Number(process.argv[3])+Number(process.argv[4])):Object.entries(m.cases);
 for(const [id,c] of caseEntries){
 const ids=new Set(c.assets.map(a=>{assert.equal(m.assets[a.id].version,a.version,id);return a.id}));
 for(const op of c.ops){if(op.part)assert(ids.has(m.parts[op.part].owner),id+' part owner');for(const mask of op.masks||(op.mask?[op.mask]:[]))assert(ids.has(m.parts[mask].owner),id+' mask owner');}
 const result=compose(pack,id),same=compose(pack,id);
 assert.equal(compare(result,same).changed,0,'determinism '+id);
 const light=backdrop(result,bg);
 fs.writeFileSync(path.join(ev,id+'.png'),light.toBuffer('image/png'));
 if(!id.startsWith('legacy-'))fs.writeFileSync(path.join(ev,id+'-dark.png'),backdrop(result,dark).toBuffer('image/png'));
 if(global.gc)global.gc();
 }
 if(batch){console.log('PASS render/ownership/determinism batch',process.argv[3],caseEntries.length);return;}
 // Explicit diagnostic: reproduce the original tuck leak without the S07 mask.
 const leak=JSON.parse(JSON.stringify(m.cases['s07-tucked-legacy-loafer']));for(const op of leak.ops)if(op.masks)op.masks=op.masks.filter(x=>x!=='s07-waist-base-mask-v1');
 fs.writeFileSync(path.join(ev,'diagnostic-s07-waist-leak.png'),backdrop(composeCase(pack,leak),bg).toBuffer('image/png'));
 for(const [caseId,maskId,out] of [['s02-shirt-f09-black-penny','s02-upper-contact-mask-v1','diagnostic-s02-shoulder-leak'],['t01-s12-wide-fleece-f05-af1-white','t01-shoulder-contact-v1','diagnostic-t01-shoulder-leak']]){
 const before=JSON.parse(JSON.stringify(m.cases[caseId]));for(const op of before.ops)if(op.masks)op.masks=op.masks.filter(x=>x!==maskId);
 fs.writeFileSync(path.join(ev,out+'.png'),backdrop(composeCase(pack,before),bg).toBuffer('image/png'));}
 const old=path.resolve(root,'../outfit-v09'),cfg=require(old+'/manifest.json'),{makeRenderer}=require(old+'/render.js'),im={};
 for(const [k,v] of Object.entries({master:cfg.master,tee:cfg.tee.asset,denim:cfg.denim.asset,runner:cfg.shoes.runner.asset,loafer:cfg.shoes.loafer.asset,contactSource:cfg.contactSource})){const p=old+'/assets/'+v.file;assert.equal(sha(fs.readFileSync(p)),v.sha256);im[k]=await loadImage(p)}
 const reference=makeRenderer({canvas:createCanvas,Path2D,images:im,config:cfg});
 for(const shoe of ['runner','loafer'])for(const j of [0,1])for(const cp of [0,1]){
 const key=[shoe,j,cp].join('-'),expected=createCanvas(W,H);reference(expected,{tee:true,denim:true,shoe,jacket:!!j,cap:!!cp},{background:bg});
 const d=compare(expected,rendered('legacy-'+key));assert(d.mean<0.15&&d.large/(W*H)<0.001);console.log('PASS legacy',key,'mean',d.mean.toFixed(5),'max',d.max,'pixels >12',d.large);
 }
 const swap=(a,b,region,description,threshold=4)=>{const d=compare(rendered(a),rendered(b),threshold);assert(d.changed>100,description);const [x,y,r,t]=d.bounds;assert(x>=region[0]&&y>=region[1]&&r<=region[2]&&t<=region[3],description+JSON.stringify(d));console.log('PASS independent '+description, d.changed,'px',d.bounds.join(','));};
 swap('s07-belt-f09-black-penny','s07-belt-f05-af1-white',[280,1400,710,1584],'footwear');
 swap('f05-af1-white-legacy-denim-untucked','f05-af1-white-s10-track-untucked',[300,690,690,1510],'bottom');
 swap('s07-tucked-legacy-loafer','s07-untucked-legacy-loafer',[320,460,670,830],'tuck');
 swap('f09-black-penny-s07-tucked','s07-belt-f09-black-penny',[360,630,640,700],'belt');
 swap('s07-belt-f09-black-penny','s07-belt-overshirt-f09-black-penny',[208,230,780,832],'outer');
 swap('s02-shirt-f09-black-penny','s02-tie-f09-black-penny',[465,278,535,660],'tie');
 swap('s02-vneck-f09-black-penny','s02-tie-vneck-f09-black-penny',[465,278,535,460],'tie under knit');
 swap('s02-shirt-f09-black-penny','s02-vneck-f09-black-penny',[215,235,775,830],'V-neck');
 swap('s02-vneck-f09-black-penny','s02-cardigan-f09-black-penny',[215,230,775,835],'knit silhouette');
 swap('s01-s09-f09-black-penny','s02-s09-f09-black-penny',[215,235,775,835],'linen/poplin');
 swap('s01-s07-f09-black-penny','s01-s09-f09-black-penny',[285,630,705,1515],'cuffed/side-adjuster trousers');
 swap('t01-legacy-denim-f05-af1-white','t01-s12-wide-fleece-f05-af1-white',[270,855,710,1525],'denim/fleece');
 swap('t01-s12-wide-fleece-f05-af1-white','s12-legacy-tee-f05-af1-white',[200,240,785,890],'oversized/relaxed tee');
 swap('s12-tucked-tee-f05-af1-white','s12-legacy-tee-f05-af1-white',[300,460,690,840],'elastic waist reveal');
 swap('s08-bare-f09-black-penny','s08-socks-f09-black-penny',[285,1415,710,1584],'socks and exposed ankle');
 swap('s07-belt-f09-black-penny','s07-black-belt-f09-black-penny',[350,630,640,705],'brown/black belt');
 swap('s08-socks-f09-black-penny','s08-socks-black-belt-f09-black-penny',[350,635,640,705],'S08 black belt');
 swap('legacy-runner-0-0','accessory-optical',[410,115,570,185],'optical frame');
 swap('accessory-optical-watch-tote','accessory-sunglass-watch-tote',[410,115,570,185],'eyewear swap');
 swap('legacy-runner-0-0','accessory-watch',[660,745,750,810],'watch');
 swap('legacy-runner-0-0','accessory-tote',[180,280,390,900],'tote');
 swap('s03-knit-polo-legacy-denim-f05-af1-white','s03-knit-polo-s11-nylon-track-f05-af1-white',[285,700,710,1510],'nylon/denim');
 swap('s03-knit-polo-s11-nylon-track-f05-af1-white','s04-knit-henley-s11-nylon-track-f05-af1-white',[210,230,775,830],'polo/Henley');
 // Optical lens centres must be actually transparent, not replacement source face pixels.
 const gl=m.parts['s17-optical-frame-v1'],c=createCanvas(gl.width,gl.height),k=c.getContext('2d');k.drawImage(pack.files['s17-optical-frame-v1'],0,0);for(const [x,y] of [[457,151],[515,151]])assert.equal(k.getImageData(x-gl.x,y-gl.y,1,1).data[3],0,'clear lens centre');
 console.log('PASS source hashes, immutable pose, RGBA/dimensions/origins, asset/mask ownership, 84-cell coverage, case determinism');
 console.log('Totals',Object.keys(m.assets).length,'assets;',Object.keys(m.parts).length,'parts;',Object.keys(m.cases).length,'cases; reviewed/candidate only, no release claim');
}
// Native canvas resources can accumulate when rendering a large catalog in one
// process. Bound memory by independent deterministic batches, then run the
// original golden/locality suite once. Every case is still rendered twice.
if(!process.argv[2]){
 const {spawnSync}=require('node:child_process'),size=16,total=Object.keys(m.cases).length;
 for(let start=0;start<total;start+=size){const r=spawnSync(process.execPath,[__filename,'--render-batch',String(start),String(size)],{stdio:'inherit'});if(r.status!==0)process.exit(r.status||1);}
 const r=spawnSync(process.execPath,[__filename,'--checks-only'],{stdio:'inherit'});process.exit(r.status===0?0:r.status||1);
}else main().catch(e=>{console.error(e);process.exit(1)});
