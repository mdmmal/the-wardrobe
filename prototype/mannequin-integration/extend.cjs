const fs=require('node:fs'),path=require('node:path');
module.exports=async({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D})=>{
 async function source(name,referenceCell,prompt){const relative='sources/'+name+'.png',p=path.join(root,relative);return {im:await loadImage(p),provenance:{type:'built-in ImageGen worn derivative; visible cloth manually traced',path:relative,sha256:sha(fs.readFileSync(p)),referenceCell,prompt}}}
 const tailored=await source('s07-tuck-worn-v1','S07','Exact baseline-loafer-0-0 + sheet 05; ecru tee full tuck, high-rise navy double-pleated wool trousers with loops and turn-up cuffs, no belt; lock anatomy and pose.');
 const track=await source('s10-track-worn-v1','S10','Exact baseline-runner-0-0 + sheet 05; only replace jeans with straight open-hem striped black tricot pants; lock body and other garments.');
 const pants=blank();
 // Trace visible fabric, including cuff roll and actual fall from hips; no fit transform.
 const tailoredPath='M 373 637 Q 493 657 616 637 L 622 666 C 642 716 655 777 667 854 L 669 879 L 663 908 L 665 922 L 670 932 L 672 957 C 679 1035 680 1110 682 1191 Q 686 1300 680 1403 L 684 1438 L 682 1460 Q 679 1473 648 1477 Q 581 1484 541 1474 Q 530 1472 529 1458 L 526 1430 L 528 1411 C 511 1304 508 1195 505 1112 Q 500 1017 496 955 Q 485 1025 480 1115 C 474 1240 471 1328 462 1408 L 462 1432 L 461 1464 Q 461 1474 432 1477 Q 358 1482 315 1472 Q 307 1469 307 1460 L 309 1412 Q 313 1408 312 1395 C 305 1275 306 1204 310 1101 L 320 960 L 323 933 L 323 922 L 325 892 L 327 851 C 333 778 349 719 367 669 Z';
 clip(pants,tailored.im,[tailoredPath]);save('s07-trousers-v1',pants,'s07-cuffed-trousers','native visible trouser fabric with loops and cuff rolls');
 asset('s07-cuffed-trousers','S07','bottom','bottom','double pleat turn-up trousers','high-rise relaxed wide','wool tailoring appearance',['navy'],['s07-trousers-v1'],tailored.provenance,'candidate','Pending visual contact review; separate no-belt source');
 // Reuse the exact original sleeve/neck pixels, replacing only torso drape beneath chest.
 const tuck=blank(),orig=await loadImage(path.join(root,m.parts['tee-front-v1'].path)),o=m.parts['tee-front-v1'];draw(tuck,orig,o.x,o.y);
 ctx(tuck).clearRect(0,558,W,H);
 const lower=blank();
 const tuckPath='M 366 464 C 369 507 366 540 361 566 Q 351 591 357 609 Q 359 625 373 632 Q 494 659 617 633 Q 635 634 635 615 Q 639 596 628 568 L 627 465 Z';
 clip(lower,tailored.im,[tuckPath]);const lk=ctx(lower);lk.globalCompositeOperation='destination-in';const blend=lk.createLinearGradient(0,471,0,552);blend.addColorStop(0,'rgba(0,0,0,0)');blend.addColorStop(1,'rgba(0,0,0,1)');lk.fillStyle=blend;lk.fillRect(0,460,W,220);lk.globalCompositeOperation='source-over';
 // The old traced tuck retained a narrow navy trouser edge. Remove it with the clean cloth path
 // and locally extend the last 45px of clean fabric below the registered waistband.
 const tuckDrape=blank();draw(tuckDrape,lower,0,0,W,600,0,0,W,600);draw(tuckDrape,lower,0,600,W,52,0,600,W,65);
 draw(tuck,tuckDrape);save('tee-full-tuck-s07-v1',tuck,'legacy-tee','natural full tuck torso, independently layered behind S07 waist','source-over',{applicability:['s07-cuffed-trousers']});
 m.assets['legacy-tee'].parts.push('tee-full-tuck-s07-v1');m.assets['legacy-tee'].presentationVariants={untucked:['tee-rear-v1','tee-front-v1'],full_tuck_s07:['tee-rear-v1','tee-full-tuck-s07-v1']};
 m.assets['legacy-tee'].presentationProvenance={full_tuck_s07:tailored.provenance};
 const athletic=blank();
 const trackPath='M 344 766 Q 492 781 646 766 C 652 786 656 816 657 851 L 660 922 L 662 955 C 665 1072 668 1192 669 1325 Q 672 1393 668 1448 L 660 1489 Q 650 1497 630 1486 Q 606 1478 585 1486 L 556 1492 Q 545 1491 539 1475 C 528 1449 530 1414 530 1372 Q 532 1247 523 1120 Q 515 988 495 922 Q 479 993 469 1092 C 458 1191 458 1306 457 1385 Q 457 1432 447 1474 L 441 1489 Q 429 1501 410 1490 Q 375 1479 346 1485 L 335 1491 Q 326 1484 326 1469 Q 320 1442 320 1402 L 322 1243 L 325 1018 L 326 945 L 327 910 L 327 858 Q 331 802 344 766 Z';
 clip(athletic,track.im,[trackPath]);save('s10-track-v1',athletic,'s10-track','straight open-hem track fabric, visible stripe/elastic');
 asset('s10-track','S10','bottom','bottom','striped straight track pants','straight; open hem','tricot appearance',['black','ivory'],['s10-track-v1'],track.provenance,'candidate','Waist only tested with untucked tee; no tuck support');
 // Keep the shorts/tank visibility independent. S10 uses original tee cover.
 const waistMask=mask(['M 352 630 L 390 630 L 390 830 L 330 830 Q 334 754 345 706 Q 354 655 352 630 Z','M 600 630 L 632 630 Q 632 680 643 716 Q 651 772 655 830 L 600 830 Z']);
 save('s07-waist-base-mask-v1',waistMask,'s07-cuffed-trousers','master-only baked tank/shorts edge at narrow high-rise waist','destination-out',{applicability:['legacy-tee:full_tuck_s07','s07-cuffed-trousers']});
 m.assets['s07-cuffed-trousers'].parts.push('s07-waist-base-mask-v1');
 const teeOps=[part('tee-rear-v1'),{op:'masterMasked',mask:'tee-shoulder-mask-v1'}],
 tuckOps=[part('tee-rear-v1'),{op:'masterMasked',masks:['tee-shoulder-mask-v1','s07-waist-base-mask-v1']}],shoeOps=id=>m.assets[id].parts.map(part);
 function add(id,ids,tuck,ops,reason){m.cases[id]={assets:ids.map(id=>({id,version:1})),presentation:{tuck},ops,status:'candidate',reason}}
 for(const shoe of ['legacy-runner','legacy-loafer']){
  add('s07-tucked-'+shoe,['legacy-tee','s07-cuffed-trousers',shoe],'full_tuck',[...tuckOps,...shoeOps(shoe),part('tee-full-tuck-s07-v1'),part('s07-trousers-v1')],'Tuck behind visible tailored waistband; independent shoe');
  add('s07-untucked-'+shoe,['legacy-tee','s07-cuffed-trousers',shoe],'untucked',[...teeOps,...shoeOps(shoe),part('s07-trousers-v1'),part('tee-front-v1')],'Same S07 trousers with original untucked tee');
  add('s10-untucked-'+shoe,['legacy-tee','s10-track',shoe],'untucked',[...teeOps,...shoeOps(shoe),part('s10-track-v1'),part('tee-front-v1')],'Separate track pants with original untucked tee; no belt');
 }
 m.coverage.S07={status:'prepared-candidate',asset:'s07-cuffed-trousers',reason:'Native extracted, requires documented visual contact review'};
 m.coverage.S10={status:'prepared-candidate',asset:'s10-track',reason:'Native extracted, requires documented visual contact review'};
 const extended=path.join(root,'shoe-belt.cjs');
 if(fs.existsSync(extended))await require(extended)({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps});
 // Tucked tee only: contact-specific joint sleeve occlusion, existing jacket unchanged.
 const tuckedUnder=blank(),tu=m.parts['tee-full-tuck-s07-v1'];draw(tuckedUnder,await loadImage(path.join(root,tu.path)),tu.x,tu.y);
 const oldConfig=require('../outfit-v09/manifest.json');for(const r of oldConfig.jacket.teeFrontOcclusionRects)ctx(tuckedUnder).clearRect(...r);
 save('tee-tucked-under-jacket-s07-v1',tuckedUnder,'legacy-tee','S07 tucked tee with legacy jacket-specific front contact','source-over',{applicability:['legacy-overshirt','s07-cuffed-trousers']});
 m.assets['legacy-tee'].parts.push('tee-tucked-under-jacket-s07-v1');
 if(m.assets['s13-brown-belt'])for(const shoe of ['legacy-loafer','f09-black-penny']){
 add('s07-belt-overshirt-'+shoe,['legacy-tee','legacy-overshirt','s07-cuffed-trousers',shoe,'s13-brown-belt'],'full_tuck',[{op:'masterMasked',masks:['tee-shoulder-mask-v1','s07-waist-base-mask-v1']},...shoeOps(shoe),part('tee-tucked-under-jacket-s07-v1'),part('s07-trousers-v1'),part('s13-leather-v1'),part('s07-loop-contact-v1'),erase('overshirt-contact-mask-v1'),part('overshirt-front-v1')],'Tucked shirt with belt occluded by open overshirt; exact legacy jacket contact only');
 }
 const collar=path.join(root,'collar-knit.cjs');if(fs.existsSync(collar))await require(collar)({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps});
 await require("./silhouettes.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps});
 await require("./attachments.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps});
 await require("./contact-bottoms.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D});
 await require("./footwear.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D});
 await require("./bottoms.cjs")({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D});
};
