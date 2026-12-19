// New bottoms produced after the 14 footwear sources, to exercise missing
// silhouette classes. Only traced cloth; no source skin or whole outfit.
const fs=require('node:fs'),path=require('node:path');
const definitions={
 B04:{id:'b04-indigo-slim',subtype:'dark indigo slim straight denim',cut:'slim straight / tapered ankle',material:'denim',palette:['dark indigo'],end:1459,
 path:'M 352 714 Q 494 735 635 714 L 639 748 Q 650 790 653 851 L 651 912 Q 649 1004 641 1078 L 640 1119 Q 633 1134 642 1168 Q 651 1240 645 1303 L 635 1449 Q 632 1458 619 1459 L 563 1459 Q 551 1458 550 1450 L 543 1378 L 535 1264 Q 532 1198 532 1150 L 523 1119 Q 516 1050 505 988 L 493 910 Q 486 942 480 981 L 466 1067 Q 458 1119 450 1147 L 446 1204 Q 449 1280 443 1342 L 429 1448 Q 427 1458 416 1459 L 361 1459 Q 350 1458 349 1448 L 345 1362 Q 337 1287 339 1217 Q 337 1171 349 1140 L 348 1119 Q 342 1044 338 967 L 333 886 Q 330 813 343 764 L 351 737 Z'},
 B14:{id:'b14-grey-jogger',subtype:'heather grey cuffed joggers',cut:'relaxed tapered gathered elastic ankle',material:'fleece',palette:['heather grey'],end:1435,
 path:'M 355 711 Q 493 726 636 711 L 638 747 Q 651 787 660 842 L 663 955 Q 670 1050 677 1152 Q 687 1231 676 1319 Q 675 1370 651 1405 L 639 1415 L 638 1427 Q 636 1434 625 1435 L 566 1435 Q 555 1434 554 1427 L 551 1413 Q 528 1390 529 1340 Q 530 1246 518 1167 Q 509 1097 497 987 L 493 931 Q 480 998 466 1085 Q 458 1151 460 1202 Q 466 1277 447 1328 Q 454 1368 428 1405 L 417 1415 L 417 1429 Q 416 1435 403 1435 L 345 1435 Q 335 1434 334 1426 L 332 1414 Q 308 1386 300 1340 Q 292 1282 299 1205 Q 307 1112 313 1032 L 321 951 Q 320 870 327 822 Q 335 770 351 741 Z'},
 B15:{id:'b15-washed-denim-shorts',subtype:'washed black loose knee-length denim shorts',cut:'loose shorts',material:'denim',palette:['washed black'],end:1104,
 path:'M 353 712 Q 494 730 639 712 L 642 748 Q 656 798 663 853 L 667 915 Q 678 1008 690 1089 Q 692 1098 680 1101 Q 600 1113 513 1101 L 507 1095 L 494 906 Q 490 899 486 906 L 481 1014 L 480 1098 Q 479 1105 467 1106 Q 381 1116 302 1095 L 300 1089 L 314 1015 L 322 945 L 325 884 Q 330 808 342 758 L 352 735 Z'}
};
module.exports=async({m,save,asset,part,images,blank,ctx,draw,clip,mask,sha,root,loadImage})=>{
 for(const [cell,s] of Object.entries(definitions)){
  const rel='sources/'+cell.toLowerCase()+'-worn-v1.png',bytes=fs.readFileSync(path.join(root,rel)),im=await loadImage(path.join(root,rel)),out=blank();
  clip(out,im,[s.path]);const p=save(s.id+'-front-v1',out,s.id,'traced native visible cloth only');
  // Covered-leg contact mask restricted to master legs/pelvis, avoiding the
  // separate hands. The master is not modified; exposed ankles/legs retained.
  const footY=s.end,covered=mask(['M 336 763 L 649 763 L 662 940 L 679 '+footY+' L 516 '+footY+' L 493 950 L 469 '+footY+' L 305 '+footY+' L 322 940 Z']);
  const b=blank();draw(b,images.master);const k=ctx(b);k.globalCompositeOperation='destination-in';draw(b,covered);k.globalCompositeOperation='source-over';
  const mid=save(s.id+'-base-contact-v1',b,s.id,'covered lower-body master-only mask; exposed legs retained','destination-out',{applicability:[s.id]});
  asset(s.id,cell,'bottom','bottom',s.subtype,s.cut,s.material+' appearance',s.palette,[p,mid],{type:'built-in ImageGen worn derivative; manually traced native cloth',path:rel,sha256:sha(bytes),referenceCell:cell,prompt:'Exact archived master and matching Sheet 03 cell, bare feet, source mannequin excluded.'});
  m.coverage[cell]={status:'prepared-candidate',asset:s.id,reason:'Independent native cloth with local covered-body mask'};
  const key=cell==='B04'?'slim':cell==='B14'?'elastic':'shorts';
  m.cases['contact-template-'+key]={assets:[{id:'legacy-tee',version:1},{id:s.id,version:1},{id:'f05-af1-white',version:1}],presentation:{tuck:'untucked'},ops:[part('tee-rear-v1'),{op:'masterMasked',masks:['tee-shoulder-mask-v1',mid]},...m.assets['f05-af1-white'].parts.map(part),part(p),part('tee-front-v1')],status:'candidate',reason:'New bottom reference contact diagnostic.'};
 }
};
