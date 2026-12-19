// Isolated Sheet 01 artwork: garment-only traces from individual worn sources.
// No generated face, neck, arms, hands, lower garment or background at runtime.
const fs=require('node:fs'),path=require('node:path');
const spec=require('./tops-spec.json');
const lower=require('./bottoms-spec.json');
const allow={
 T02:['B01/F05/untucked','B02/F01/untucked','B09/F05/untucked','B09/F09/full_tuck','B16/F05/untucked'],
 T07:['B01/F05/untucked','B03/F05/untucked','B08/F01/untucked','B16/F05/untucked'],
 T09:['B01/F05/untucked','B09/F05/untucked','B09/F09/full_tuck','B10/F09/full_tuck'],
 T12:['B01/F05/untucked','B09/F05/untucked','B09/F09/full_tuck','B10/F09/full_tuck'],
 T13:['B01/F05/untucked','B09/F05/untucked','B09/F09/full_tuck','B10/F09/full_tuck'],
 T14:['B01/F05/untucked','B09/F05/untucked','B16/F05/untucked']
};
function compile(m,cell,b,foot,pres){
 const t=spec[cell],l=lower[b],key=[b,foot,pres].join('/');
 if(!t||!l||!allow[cell].includes(key))return {supported:false,reason:'Top/waist/lower contact not authored; use exact reviewed recipe or Layout.'};
 const bottom=m.assets[l.id],shoe=Object.values(m.assets).find(x=>x.referenceCell===foot&&x.category==='shoe');
 if(!bottom||!shoe)return {supported:false,reason:'Asset missing'};
 const part=part=>({part,op:'source-over'});
 const body={op:'masterMasked',masks:[t.id+'-body-contact-v1',...bottom.parts.filter(p=>m.parts[p].operation==='destination-out'),...shoe.parts.filter(p=>m.parts[p].operation==='destination-out')]};
 const shoeArt=shoe.parts.filter(p=>m.parts[p].operation==='source-over').map(part);
 const front=part(t.id+(pres==='full_tuck'?'-tuck-v1':'-front-v1')),cloth=part(l.id+'-front-v1');
 const ops=[body,...shoeArt,...(pres==='full_tuck'?[front,cloth]:[cloth,front])];
 return {supported:true,case:{assets:[t.id,l.id,shoe.slug].map(id=>({id,version:m.assets[id].version})),presentation:{tuck:pres},ops,status:'candidate',reason:'Native independent top and explicit lower contact; visual review required.'}};
}
async function append({m,save,asset,images,blank,ctx,draw,clip,mask,sha,root,W,H,loadImage}){
 for(const [cell,s] of Object.entries(spec)){
  const rel='sources/'+cell.toLowerCase()+'-worn-v1.png',bytes=fs.readFileSync(path.join(root,rel)),im=await loadImage(path.join(root,rel));
  const raw=blank(),out=blank();clip(raw,im,[s.path]);draw(out,raw,...s.offset);
  // The blue Oxford and brown camp collar differ strongly from the pale
  // source backdrop. Flood only connected backdrop-coloured edge pixels;
  // never threshold internal buttons, stitching, cloth texture or highlights.
  if(['T12','T14'].includes(cell)){
   const k=ctx(out),img=k.getImageData(0,0,W,H),d=img.data,seen=new Uint8Array(W*H),q=[];
   const pale=n=>{const i=n*4;return d[i+3]>0&&d[i]>165&&d[i+1]>160&&d[i+2]>130&&d[i]>=d[i+2]-2&&Math.abs(d[i]-d[i+1])<28;};
   for(let y=230;y<825;y++)for(let x=220;x<760;x++){let n=y*W+x;if(pale(n)&&[n-1,n+1,n-W,n+W].some(z=>!d[z*4+3])){seen[n]=1;q.push(n);}}
   for(let j=0;j<q.length;j++){let n=q[j];for(let v of [n-1,n+1,n-W,n+W])if(v>=0&&v<W*H&&!seen[v]&&pale(v)){seen[v]=1;q.push(v);}}
   for(let n of q)d.fill(0,n*4,n*4+4);k.putImageData(img,0,0);
  }
  const front=save(s.id+'-front-v1',out,s.id,'Native independently swappable garment front; source body excluded.');
  // Master-only contact. Intersect the actual isolated fabric alpha with native body,
  // only inside shoulders/torso. No exposed face, neck, skin or hands may be erased.
  const covered=blank();draw(covered,images.master);const k=ctx(covered);
  k.globalCompositeOperation='destination-in';draw(covered,out);
  k.globalCompositeOperation='destination-in';draw(covered,mask(['M 250 288 L 742 288 L 742 680 L 250 680 Z']));k.globalCompositeOperation='source-over';
  // Native master shoulder contours extend beyond the narrower worn-source cloth.
  // Remove only the concealed shoulder strip. Stop well above the short sleeve cuffs;
  // preserve all of the original neck, exposed upper arms, forearms and wrists.
  draw(covered,mask(['M 240 249 L 441 249 L 441 272 Q 407 306 385 354 L 350 423 L 240 423 Z','M 548 249 L 752 249 L 752 423 L 644 423 L 605 354 Q 580 310 548 272 Z']));
  // The native right wrist silhouette is wider than these exact cuffs.
  // Only erase the slim concealed master strip above the visible cuff edge.
  if(cell==='T12')draw(covered,mask(['M 726 745 L 744 745 L 744 808 L 727 808 L 726 780 Z']));
  if(cell==='T13')draw(covered,mask(['M 724 736 L 744 736 L 744 790 L 726 792 L 724 778 Z']));
  const mid=save(s.id+'-body-contact-v1',covered,s.id,'Scoped master-only covered body contact; preserves exposed anatomy.','destination-out',{applicability:[s.id]});
  const parts=[front,mid];
  if(allow[cell].some(x=>x.endsWith('/full_tuck'))){
   // Local tucked torso contour: narrow into the known high-rise waistband,
   // keep the full independently visible long sleeves at their original position.
   const tuck=blank();draw(tuck,out);const tk=ctx(tuck);
   const paths=['M 0 0 L 992 0 L 992 610 L 0 610 Z','M 340 605 L 642 605 Q 630 621 619 644 L 616 675 L 376 675 L 377 644 Q 365 621 340 605 Z'];
   if(['T12','T13'].includes(cell))paths.push('M 0 605 L 351 605 L 343 635 L 336 660 L 330 680 L 323 710 L 319 735 L 315 760 L 312 840 L 0 840 Z','M 640 605 L 992 605 L 992 840 L 665 840 L 665 760 L 655 710 L 648 680 L 642 650 Z');
   tk.globalCompositeOperation='destination-in';draw(tuck,mask(paths));tk.globalCompositeOperation='source-over';
   parts.push(save(s.id+'-tuck-v1',tuck,s.id,'High-rise tucked torso contour; independently visible cuffs preserved','source-over',{applicability:['b09-charcoal-pleated-wide','b10-cream-relaxed-tailoring']}));
  }
  asset(s.id,cell,'top','base',s.subtype,s.cut,s.material+' appearance',s.palette,parts,{type:'ImageGen worn derivative; manually traced garment-only source',path:rel,sha256:sha(bytes),referenceCell:cell,dimensions:[im.width,im.height],offset:s.offset,prompt:'Original archived master and exact Sheet 01 reference; preserve pose, neck and cuffs; garment pixels only.'});
  m.coverage[cell]={status:'prepared-candidate',asset:s.id,reason:'Native registered garment; exact cases require desktop and owner review.'};
 }
 m.topContact={version:1,rule:'Only explicit top/bottom/shoe/tuck recipes; layer waist above shirt only for authored full-tuck cases, not generic cut substitution.',cases:{}};
 for(const [cell,list] of Object.entries(allow))for(const x of list){const [b,f,p]=x.split('/'),key='top-'+[cell,b,f,p].join('-').toLowerCase();const c=compile(m,cell,b,f,p);if(!c.supported)throw Error(key);m.cases[key]=c.case;m.topContact.cases[key]={cell,bottom:b,foot:f,presentation:p};}
}
module.exports=append;module.exports.compile=compile;module.exports.allow=allow;module.exports.spec=spec;
