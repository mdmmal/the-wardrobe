// Per-side native shoe source registration. No rescaling, no source mannequin
// composited. Collar curves are authored in source pixel coordinates.
const fs=require('node:fs'),path=require('node:path'),spec=require('./footwear-spec.json');
const {compile,templates,byFamily}=require('./footwear-contacts.cjs');
module.exports=async({m,save,asset,part,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D})=>{
 const candidates={};
 const tr=m.parts['s10-track-v1'],trackNeutral=blank();draw(trackNeutral,await loadImage(path.join(root,tr.path)),tr.x,tr.y);
 const tk=ctx(trackNeutral);tk.globalCompositeOperation='destination-out';
 for(const p of [
  'M 330 1487 Q 374 1471 407 1485 Q 432 1493 445 1487 L 452 1510 L 325 1510 Z',
  'M 538 1489 Q 558 1486 585 1478 Q 614 1472 645 1486 Q 654 1491 663 1487 L 670 1510 L 535 1510 Z'
 ])tk.fill(new Path2D(p));
 tk.globalCompositeOperation='source-over';
 const trackId=save('s10-track-neutral-contact-v1',trackNeutral,'s10-track','shoe-neutral open hem, reference shoe pixels removed','source-over',{applicability:Object.values(spec).map(s=>s.id)});
 m.assets['s10-track'].parts.push(trackId);
 
 // S11 original v1 extraction contained a sliver of its reference sneaker.
 // Preserve v1 and its historic exact cases; clean only the alternate new-shoe
 // front, without changing the elastic outline or the actual drawcord art.
 const nylon=m.parts['s11-nylon-front-v1'],neutral=blank();
 draw(neutral,await loadImage(path.join(root,nylon.path)),nylon.x,nylon.y);
 const nk=ctx(neutral);nk.globalCompositeOperation='destination-out';
 for(const p of [
  'M 346 1472 Q 370 1465 394 1468 Q 418 1471 431 1478 L 440 1490 L 340 1490 Z',
  'M 556 1482 Q 570 1474 588 1472 Q 616 1467 644 1471 L 654 1490 L 550 1490 Z'
 ])nk.fill(new Path2D(p));
 nk.globalCompositeOperation='source-over';
 const neutralId=save('s11-nylon-neutral-contact-v1',neutral,'s11-nylon-track','shoe-neutral gathered elastic edge; removes reference sneaker strip','source-over',{applicability:Object.values(spec).map(s=>s.id)});
 const oldCord=m.parts['s11-drawcord-contact-v1'],neutralCord=blank();draw(neutralCord,await loadImage(path.join(root,oldCord.path)),oldCord.x,oldCord.y);
 const neutralCordId=save('s11-neutral-drawcord-v1',neutralCord,'s11-nylon-track','actual drawcord loops for shoe-neutral elastic contact','source-over',{applicability:Object.values(spec).map(s=>s.id)});
 m.assets['s11-nylon-track'].parts.push(neutralId,neutralCordId);
 
 for(const [cell,s] of Object.entries(spec)){
  const rel='sources/'+cell.toLowerCase()+'-worn-v1.png',raw=fs.readFileSync(path.join(root,rel)),im=await loadImage(path.join(root,rel));const ids=[],masks=[];
  for(const [side,q,lo,hi] of [['screen-left',s.left,270,480],['screen-right',s.right,510,735]]){
   const source=blank(),out=blank(),k=ctx(source);let p=q.top+' L '+hi+' 1583 L '+lo+' 1583 Z';
   clip(source,im,[p]);
   // Exclude stray low-alpha background artifacts, retain actual edge alpha.
   const px=k.getImageData(lo,Math.max(0,q.maskY-130),hi-lo,H-Math.max(0,q.maskY-130)),a=px.data;for(let i=3;i<a.length;i+=4)if(a[i]<=8)a[i]=0;k.putImageData(px,lo,Math.max(0,q.maskY-130));
   draw(out,source,q.dx,q.dy);
   ids.push(save(s.id+'-'+side+'-v1',out,s.id,'independent visible '+side+' footwear with traced collar','source-over',{nativeOffset:[q.dx,q.dy],sourceCanvas:[im.width,im.height]}));
   // Hide only master anatomy under covered footwear. No erasure of pants,
   // socks, or other art. Upper edge below physical opening, lower bound at foot.
   const f=mask(['M '+lo+' '+q.maskY+' L '+hi+' '+q.maskY+' L '+hi+' 1572 L '+lo+' 1572 Z']);
   const body=blank();draw(body,images.master);const b=ctx(body);b.globalCompositeOperation='destination-in';draw(body,f);b.globalCompositeOperation='source-over';
   masks.push(save(s.id+'-'+side+'-master-contact-v1',body,s.id,'mask: covered master foot only, below collar','destination-out',{applicability:[s.id],contactStartY:q.maskY}));
  }
  const provenance={type:'built-in ImageGen worn derivative; native visible shoe extraction',path:rel,sha256:sha(raw),referenceCell:cell,prompt:'Exact archived pose as input; footwear board frontal cell; no socks; entire body excluded from output layers. '+s.desc,approximation:true,modelReferences:s.references||[]};
  asset(s.id,cell,'shoe','footwear',s.desc,s.family,s.material,s.palette,[...ids,...masks],provenance,'candidate','Separate source-extracted left/right artwork; exact case validation required.');
  m.assets[s.id].contactFamily=s.family;
  m.coverage[cell]={status:'prepared-candidate',asset:s.id,reason:'Two independent shoe layers plus local master-only contact masks; case review pending'};
  // Generate diagnostics only for deliberately chosen representative templates.
  for(const key of byFamily[s.family]){
   const r=compile(m,s.id,key);if(!r.supported)throw Error(s.id+' '+key);
   const caseId='contact-'+cell.toLowerCase()+'-'+key;
   if(key==='socks')r.case.reason='Diagnostic: inspect exposed skin/sock silhouette at shoe collar; no blanket sock compatibility.';
   else if(['slim','crop'].includes(key)&&['high-top','mid-top','tall-boot'].includes(s.family))r.case.reason='Diagnostic: narrow straight hem may intersect shaft; needs boot-front/hem-back contact variant.';
   else if(s.family==='open-heel')r.case.reason='Diagnostic: front view only, rear heel/footbed visibility cannot be inferred.';
   else r.case.reason='Diagnostic exact layer composition; pending visual promotion.';
   m.cases[caseId]=r.case;candidates[caseId]={shoe:s.id,template:key,family:s.family,hem:r.template.silhouette,socks:r.template.sock};
  }
 }
 m.footwearContact={version:1,policy:'Only exact reviewed cases can be imported. Family rules generate diagnostics, not blanket compatibility. Shorts and tapered templates are native garment assets; open-heel rear foot geometry and any unreviewed combinations remain unsupported.',templates,candidates};
};
