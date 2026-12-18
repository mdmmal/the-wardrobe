module.exports=async({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps})=>{
 const loafer=await source('f09-loafer-worn-v1','F09','Exact master plus footwear board; classic black polished penny loafer with slim sole and natural independent foot contact, bare ankles.');
 const af=await source('f05-af1-worn-v1','F05',"Exact master plus footwear board; Air Force 1 '07 white/white target CW2288-111; toe perforations, leather panels, lace tag and padded collar. Approximate, not official product art.");
 af.provenance.modelReferences=['https://www.nike.com/t/air-force-1-07-mens-shoes-DZejrQoC/CW2288-111','https://eobuwie.com.pl/p/buty-nike-air-force-107-cw2288-111-white-white-0000303988241','https://www.ego-sport.pl/pl/products/obuwie-meskie/nike/nike-buty-meskie-air-force-1-07-cw2288-111-biale-14786'];
 const variants=[
 ['f09-black-penny','F09','polished penny loafer','leather appearance',['black'],loafer,
 'M 349 1455 Q 356 1440 375 1441 Q 398 1440 407 1465 L 415 1446 Q 424 1462 428 1482 L 427 1509 Q 423 1525 410 1534 Q 408 1555 384 1562 Q 347 1570 320 1560 Q 306 1555 306 1542 Q 306 1512 324 1492 Z',
 'M 564 1447 L 577 1470 Q 583 1440 607 1441 Q 628 1440 638 1458 L 664 1504 Q 678 1526 677 1545 Q 676 1561 648 1564 Q 621 1567 594 1558 Q 576 1553 574 1538 Q 552 1525 552 1500 Q 552 1468 564 1447 Z',[[0,0],[0,0]]],
 ['f05-af1-white','F05',"Air Force 1 ’07 Low white/white (illustrated approximation)",'leather/cupsole appearance',['white'],af,
 'M 340 1423 Q 348 1418 354 1417 Q 358 1408 378 1408 Q 398 1407 406 1418 L 416 1427 Q 430 1445 430 1476 Q 431 1503 418 1524 L 414 1539 Q 412 1552 391 1556 Q 355 1558 324 1554 Q 307 1552 308 1539 Q 307 1519 317 1500 Q 326 1474 335 1445 Z',
 'M 557 1426 L 574 1416 Q 581 1408 599 1408 Q 619 1408 630 1418 L 638 1428 Q 646 1448 650 1466 L 667 1509 Q 676 1531 673 1546 Q 672 1556 650 1557 L 607 1557 Q 583 1555 575 1545 L 559 1531 Q 549 1523 549 1503 L 550 1466 Q 551 1439 557 1426 Z',[[0,6],[0,6]]]
 ];
 for(const [id,cell,subtype,material,palette,src,l,r,offsets] of variants){
 const pids=[];
 for(const [i,side,p] of [[0,'screen-left',l],[1,'screen-right',r]]){
 const raw=blank(),c=blank();clip(raw,src.im,[p]);draw(c,raw,...offsets[i]);
 pids.push(save(id+'-'+side+'-v1',c,id,'independent '+side+' shoe','source-over',{nativeOffset:offsets[i]}))
 }
 asset(id,cell,'shoe','footwear',subtype,'unknown',material,palette,pids,src.provenance,'candidate','Independent footwear art; exact listed outfit contacts only. No exact edition claim');
 m.coverage[cell]={status:'prepared-candidate',asset:id,reason:'Separate worn left/right extraction; actual visual review required'};
 for(const b of ['legacy-denim','s07-cuffed-trousers','s10-track']){
 const bottomPart={ 'legacy-denim':'denim-v1','s07-cuffed-trousers':'s07-trousers-v1','s10-track':'s10-track-v1'}[b];
 add(id+'-'+b+'-untucked',['legacy-tee',b,id],'untucked',[...teeOps,...shoeOps(id),part(bottomPart),part('tee-front-v1')],'Independent shoe with unchanged bottom and tee');
 if(b==='s07-cuffed-trousers')add(id+'-s07-tucked',['legacy-tee',b,id],'full_tuck',[...tuckOps,...shoeOps(id),part('tee-full-tuck-s07-v1'),part(bottomPart)],'Independent shoes with S07 high-rise waist');
 }
 }
 const belt=await source('s13-belt-worn-v1','S13','S07 worn derivative + S13 reference, brown leather belt and brass buckle threaded through real existing loops, all other art unchanged.');
 const leather=blank();
 // Preserve belt and buckle only. Split leather at true front loops. The loop pixels
 // themselves are separately copied from the unbelted trouser source.
 clip(leather,belt.im,[
 'M 373 650 Q 397 655 428 657 L 427 680 Q 399 679 371 675 Z',
 'M 441 657 L 484 657 L 485 652 Q 485 649 492 649 L 525 648 Q 531 649 533 655 L 556 655 L 558 681 L 532 686 L 530 690 L 488 691 Q 483 689 482 683 L 439 683 Z',
 'M 571 655 Q 597 655 623 651 L 626 675 Q 599 681 572 681 Z'
 ]);
 save('s13-leather-v1',leather,'s13-brown-belt','visible leather and buckle; blank at cloth loop contacts','source-over',{applicability:['s07-cuffed-trousers']});
 const loops=blank(),s07=await loadImage(require('path').join(root,'sources/s07-tuck-worn-v1.png'));
 clip(loops,s07,['M 429 648 L 441 648 L 438 695 L 426 696 Z','M 555 647 L 566 647 L 572 695 L 560 696 Z']);
 save('s07-loop-contact-v1',loops,'s07-cuffed-trousers','actual unbelted cloth loop foreground; belt-active only','source-over',{applicability:['s13-brown-belt']});
 m.assets['s07-cuffed-trousers'].parts.push('s07-loop-contact-v1');
 asset('s13-brown-belt','S13','accessory','belt','regular-width leather belt','S07 waist-specific','leather/brass appearance',['brown','brass'],['s13-leather-v1'],belt.provenance,'candidate','Belt-compatible waist only; real cloth loops remain independent');
 m.coverage.S13={status:'prepared-candidate',asset:'s13-brown-belt',reason:'Independent belt and loop occlusion with S07'};
 for(const id of ['legacy-loafer','f09-black-penny','f05-af1-white']){
 add('s07-belt-'+id,['legacy-tee','s07-cuffed-trousers',id,'s13-brown-belt'],'full_tuck',[...tuckOps,...shoeOps(id),part('tee-full-tuck-s07-v1'),part('s07-trousers-v1'),part('s13-leather-v1'),part('s07-loop-contact-v1')],'Optional belt behind actual S07 front loops');
 }
};
