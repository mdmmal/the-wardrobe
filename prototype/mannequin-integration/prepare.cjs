// Pose-native art preparation. Never writes outside this directory.
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=__dirname, old=path.resolve(root,'../outfit-v09'), cfg=require(old+'/manifest.json');
const [W,H]=cfg.canvas, blank=()=>createCanvas(W,H),ctx=c=>c.getContext('2d');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const draw=(c,im,...args)=>ctx(c).drawImage(im,...(args.length?args:[0,0]));
const clip=(c,im,paths)=>{for(const p of paths){const k=ctx(c);k.save();k.clip(new Path2D(p));draw(c,im);k.restore()}};
const mask=(paths)=>{const c=blank();for(const p of paths)ctx(c).fill(new Path2D(p));return c};
const rectMask=rects=>{const c=blank();for(const r of rects)ctx(c).fillRect(...r);return c};
const part=(id)=>({part:id,op:'source-over'}),erase=(id)=>({part:id,op:'destination-out'}),master={op:'master'};
(async()=>{
 const assets=path.join(root,'assets');fs.mkdirSync(assets,{recursive:true});
 const images={};for(const [k,v] of Object.entries({master:cfg.master,tee:cfg.tee.asset,denim:cfg.denim.asset,runner:cfg.shoes.runner.asset,loafer:cfg.shoes.loafer.asset,contactSource:cfg.contactSource})){
 const p=old+'/assets/'+v.file;assert.equal(sha(fs.readFileSync(p)),v.sha256);images[k]=await loadImage(p)}
 const m={exportVersion:'art-pack-0.6.0',pose:{id:cfg.poseId,canvas:cfg.canvas,path:'../outfit-v09/assets/'+cfg.master.file,sha256:cfg.master.sha256},assets:{},parts:{},cases:{},coverage:{}};
 function save(id,c,owner,purpose,operation='source-over',extra={}){
 let a=ctx(c).getImageData(0,0,W,H).data,l=W,t=H,r=0,b=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1)}
 assert(r>l&&b>t,id);const p=createCanvas(r-l,b-t);draw(p,c,l,t,r-l,b-t,0,0,r-l,b-t);
 const bytes=p.toBuffer('image/png'),rel='assets/'+id+'.png';fs.writeFileSync(path.join(root,rel),bytes);
 m.parts[id]={path:rel,sha256:sha(bytes),x:l,y:t,width:r-l,height:b-t,owner,purpose,operation,...extra};return id}
 function asset(slug,referenceCell,category,role,subtype,cut,material,palette,parts,source,status='candidate',reason='Legacy visual candidate; owner acceptance pending'){
 m.assets[slug]={slug,referenceCell,version:1,category,role,subtype,cut,material,basePalette:palette,parts,source,status,reason}}
 const prior=(x)=>({type:'archived-v09',path:'../outfit-v09/assets/'+x.file,sha256:x.sha256});
 const rear=blank(),front=blank(),teeUnder=blank();draw(front,images.tee);
 for(const p of cfg.tee.visibility.rearSleevePaths){const shape=new Path2D(p),f=ctx(front);clip(rear,images.tee,[p]);f.globalCompositeOperation='destination-out';f.fill(shape);f.globalCompositeOperation='source-over'}
 draw(teeUnder,front);for(const r of cfg.jacket.teeFrontOcclusionRects)ctx(teeUnder).clearRect(...r);
 save('tee-rear-v1',rear,'legacy-tee','rear sleeve rim');
 save('tee-front-v1',front,'legacy-tee','front fabric');
 save('tee-under-jacket-v1',teeUnder,'legacy-tee','contact-specific reduced front','source-over',{applicability:['legacy-overshirt']});
 save('tee-shoulder-mask-v1',rectMask(cfg.tee.visibility.hideBaseRects),'legacy-tee','mask: master-only shoulder region','destination-out',{applicability:['legacy-tee']});
 asset('legacy-tee',null,'top','base','crewneck tee','relaxed','cotton appearance',['ecru'],['tee-rear-v1','tee-front-v1','tee-under-jacket-v1','tee-shoulder-mask-v1'],prior(cfg.tee.asset));
 const d=blank(),[x0,y0,x1,y1]=cfg.denim.crop,[dx,dy]=cfg.denim.placement;
 draw(d,images.denim,x0,y0,x1-x0,y1-y0,x0+dx,y0+dy,x1-x0,y1-y0);
 save('denim-v1',d,'legacy-denim','front trouser cloth');
 asset('legacy-denim',null,'bottom','bottom','straight denim','relaxed straight','denim',['washed charcoal'],['denim-v1'],prior(cfg.denim.asset));
 for(const id of ['runner','loafer']){
 const s=cfg.shoes[id],x=s.splitX,[x0,y0,x1,y1]=s.crop,h=y1-y0;
 const ids=[];
 for(const [side,a,b,offset] of [['screen-left',x0,x,s.leftOffset],['screen-right',x,x1,s.rightOffset]]){
 const c=blank();draw(c,images[id],a,y0,b-a,h,a+offset[0],y0+offset[1],b-a,h);ids.push(save(id+'-'+side+'-v1',c,'legacy-'+id,'independent '+side+' shoe'))}
 asset('legacy-'+id,null,'shoe','footwear',id,'unknown',id==='runner'?'mixed mesh/suede appearance':'leather appearance',id==='runner'?['cream','grey']:['espresso'],ids,prior(s.asset));
 }
 const jacket=blank();clip(jacket,images.contactSource,cfg.jacket.frontPaths);
 save('overshirt-front-v1',jacket,'legacy-overshirt','front jacket fabric');
 save('overshirt-contact-mask-v1',mask(cfg.jacket.underlayerOcclusionPaths),'legacy-overshirt','two local underarm wedges','destination-out',{applicability:['legacy-tee']});
 asset('legacy-overshirt',null,'outerwear','outer','open overshirt','regular','woven olive fabric appearance',['olive'],['overshirt-front-v1','overshirt-contact-mask-v1'],prior(cfg.contactSource));
 const cap=blank(),k=ctx(cap),cf=blank();clip(cf,images.contactSource,cfg.cap.frontPaths);
 k.save();k.translate(...cfg.cap.placement);k.save();k.clip(new Path2D(cfg.cap.shadowPath));let g=k.createLinearGradient(0,cfg.cap.shadowGradient.fromY,0,cfg.cap.shadowGradient.toY);for(const [at,color] of cfg.cap.shadowGradient.stops)g.addColorStop(at,color);k.fillStyle=g;k.fillRect(410,100,160,82);k.restore();k.drawImage(cf,0,0);k.restore();
 save('cap-front-shadow-v1',cap,'legacy-cap','front cap and bounded contact shadow');
 asset('legacy-cap',null,'accessory','headwear','baseball cap','unknown','washed textile appearance',['black'],['cap-front-shadow-v1'],prior(cfg.contactSource));
 for(const shoe of ['runner','loafer'])for(const j of [0,1])for(const cp of [0,1]){
 let ops=[...(j?[]:[part('tee-rear-v1')]),{op:'masterMasked',mask:'tee-shoulder-mask-v1' },...m.assets['legacy-'+shoe].parts.map(part),part('denim-v1'),part(j?'tee-under-jacket-v1':'tee-front-v1'),...(j?[erase('overshirt-contact-mask-v1'),part('overshirt-front-v1')]:[]),...(cp?[part('cap-front-shadow-v1')]:[])];
 m.cases['legacy-'+shoe+'-'+j+'-'+cp]={assets:['legacy-tee','legacy-denim','legacy-'+shoe,...(j?['legacy-overshirt']:[]),...(cp?['legacy-cap']:[])].map(id=>({id,version:1})),presentation:{tuck:'untucked'},ops,status:'legacy-candidate',reason:'Historical visual candidate; owner/device approval outstanding'};
 }
 // Each board cell gets a separate coverage record; unsupported is explicit.
 for(const [prefix,n] of [['T',16],['L',16],['B',16],['F',16],['S',20]])for(let i=1;i<=n;i++)m.coverage[prefix+String(i).padStart(2,'0')]={status:'reference-only',reason:'Native worn derivative and contact validation not yet prepared'};
 // Optional independently produced art assets added in the next preparation stage.
 const extension=path.join(root,'extend.cjs');
 if(fs.existsSync(extension))await require(extension)({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D});
 await require("./tops.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D});
 // Only named, manually inspected cases/art are reviewed; not an owner/device release.
 const reviewed=JSON.parse(fs.readFileSync(path.join(root,'reviews.json'),'utf8'));
 for(const [id,reason] of Object.entries(reviewed.assets)){assert(m.assets[id]);m.assets[id].status='reviewed';m.assets[id].reason=reason;if(m.assets[id].referenceCell)m.coverage[m.assets[id].referenceCell]={status:'reviewed',asset:id,reason}}
 for(const [id,reason] of Object.entries(reviewed.cases)){assert(m.cases[id]);m.cases[id].status='reviewed';m.cases[id].reason=reason}
 for(const [id,meta] of Object.entries(require("./reference-catalog.json")))m.coverage[id]={...meta,...m.coverage[id]};
 m.reviewScope=reviewed.scope;
 fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(m,null,2)+'\n');
})().catch(e=>{console.error(e);process.exit(1)});
