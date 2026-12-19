// Sheet 03 production: trace garment-only pixels against the original pose.
// Never composite a worn source mannequin or draw a replacement body.
const fs=require('node:fs'),path=require('node:path');
const {spec,compile}=require('./bottoms-contacts.cjs');
module.exports=async({m,save,asset,images,blank,ctx,draw,clip,mask,sha,root,W,H,loadImage})=>{
 const p=m.parts['tee-full-tuck-s07-v1'], tuck=blank();
 draw(tuck,await loadImage(path.join(root,p.path)),p.x,p.y);
 // Reuse the identical native tuck pixels in a separate scoped part; the
 // old S07 part, applicability and existing cases must not be changed.
 const tuckId=save('tee-full-tuck-sheet03-v1',tuck,'legacy-tee','reusable same-rise tucked torso for B09 / B10','source-over',{applicability:['b09-charcoal-pleated-wide','b10-cream-relaxed-tailoring']});
 m.assets['legacy-tee'].parts.push(tuckId);
 for(const [cell,s] of Object.entries(spec)){
  const rel='sources/'+cell.toLowerCase()+'-worn-v1.png',bytes=fs.readFileSync(path.join(root,rel)),im=await loadImage(path.join(root,rel));
  const raw=blank(),out=blank();clip(raw,im,[s.path]);draw(out,raw,...s.offset);
  // Remove near-transparent generated speckle, not visible fabric. Retain the
  // antialiased garment contour, native lighting and individual folds.
  const k=ctx(out),d=k.getImageData(0,0,W,H);
  for(let i=3;i<d.data.length;i+=4)if(d.data[i]<=8){d.data[i-3]=d.data[i-2]=d.data[i-1]=d.data[i]=0;}
  k.putImageData(d,0,0);
  // Source ankle pixels are not garment art. Cut only the hand-inspected
  // warm slivers underneath each specific native hem; preserve the seam.
  if(s.hemExclusions){k.globalCompositeOperation='destination-out';draw(out,mask(s.hemExclusions));k.globalCompositeOperation='source-over';}
  // Original hands remain in front where silhouettes approach fingers.
  const hand=blank();draw(hand,images.master);const hk=ctx(hand);
  hk.globalCompositeOperation='destination-in';draw(hand,mask(['M 200 790 L 322 790 L 322 960 L 200 960 Z','M 670 790 L 790 790 L 790 960 L 670 960 Z']));hk.globalCompositeOperation='source-over';
  k.globalCompositeOperation='destination-out';draw(out,hand);k.globalCompositeOperation='source-over';
  const id=save(s.id+'-front-v1',out,s.id,'registered visible cloth only; original source skin excluded');
  // Clear the covered master pelvis/legs, keeping separate original hands and
  // all exposed anatomy beneath the shortest hem. This is master-only.
  const start=s.highRise?s.waistY+4:763,e=s.coverEndY;
  const covered=mask(['M 336 '+start+' L 649 '+start+' L 661 940 L 685 '+e+' L 516 '+e+' L 493 950 L 469 '+e+' L 300 '+e+' L 322 940 Z']);
  const body=blank();draw(body,images.master);const bk=ctx(body);bk.globalCompositeOperation='destination-in';draw(body,covered);bk.globalCompositeOperation='source-over';
  const mid=save(s.id+'-base-contact-v1',body,s.id,'master-only covered pelvis/legs mask, exposed ankle and hands preserved','destination-out',{applicability:[s.id]});
  asset(s.id,cell,'bottom','bottom',s.subtype,s.cut,s.material+' appearance',s.palette,[id,mid],{type:'built-in ImageGen worn derivative; garment-only native trace',path:rel,sha256:sha(bytes),referenceCell:cell,prompt:'Original archived master and corresponding Sheet 03 board cell; lock pose/anatomy; bare feet; preserve distinct cut; source body excluded.'});
  m.assets[s.id].contactFamily=s.family;
  m.coverage[cell]={status:'prepared-candidate',asset:s.id,reason:'Independent garment and master-only covered-body mask; exact contacts require review.'};
 }
 m.bottomContact={version:1,rule:'Authored exact bottom/shoe/waist recipes only. Shoes behind the visible cloth hem; scoped original-body masks; high-rise shirt behind waistband. Candidate is not supported for display.',cases:{}};
 for(const [cell,s] of Object.entries(spec))for(const foot of s.shoes)for(const pres of ['untucked',...(s.highRise?['tuck-tee','tuck-shirt','tuck-linen']:[])]){
  const c=compile(m,cell,foot,pres);if(!c.supported)continue;
  const key='bottom-'+cell.toLowerCase()+'-'+foot.toLowerCase()+'-'+pres;
  m.cases[key]=c.case;m.bottomContact.cases[key]={cell,foot,presentation:pres,family:s.family};
 }
};
