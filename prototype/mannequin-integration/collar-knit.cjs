const path=require('node:path');
module.exports=async({m,save,asset,part,erase,master,images,blank,ctx,draw,clip,mask,rectMask,sha,root,W,H,loadImage,Path2D,source,add,teeOps,tuckOps,shoeOps})=>{
 const shirt=await source('s02-dress-shirt-worn-v1','S02','S07 worn derivative + sheet 05 S02; only replace tee with structured white buttoned long-sleeve poplin dress shirt, full tuck at S07 rise; collar and cuffs follow exact master.');
 const tie=await source('s15-tie-worn-v1','S15','S02 worn derivative + sheet 05 S15; add only matte black silk tie with four-in-hand knot, blade ending at waistband.');
 const knit=await source('s05-vneck-worn-v1','S05','S02 worn derivative + sheet 05 S05; add only forest V-neck fine knit retaining shirt collar and cuffs; no tie.');
 const dress=blank();
 // Continuous visible cloth; native collar opening and sleeves wrap the wrists.
 const shirtPath='M 443 240 Q 445 257 463 270 Q 480 283 496 285 Q 523 275 545 253 L 549 240 Q 556 257 563 273 C 601 289 640 309 671 332 Q 690 349 697 382 Q 706 413 718 465 L 737 550 Q 747 591 748 630 Q 758 687 753 734 Q 749 755 741 774 Q 737 800 734 823 Q 710 813 685 823 L 680 820 L 676 773 Q 666 750 663 711 L 645 656 Q 637 629 639 598 Q 634 558 629 543 L 630 580 Q 639 608 630 622 Q 621 639 605 641 Q 548 650 498 650 Q 437 650 380 641 Q 362 638 357 624 Q 352 615 361 590 L 361 543 Q 354 568 346 594 Q 342 636 336 660 Q 327 720 313 771 L 309 823 Q 284 814 251 824 L 250 776 Q 237 751 235 726 Q 228 704 237 674 L 244 635 Q 245 607 253 577 L 266 518 Q 280 460 291 403 Q 299 354 323 334 Q 367 302 428 273 Q 432 256 443 240 Z';
 clip(dress,shirt.im,[shirtPath]);save('s02-shirt-front-v1',dress,'s02-dress-shirt','native white shirt fabric, full tuck at S07 rise');
 asset('s02-dress-shirt','S02','top','base','structured white dress shirt','regular long sleeve, S07 full-tuck','poplin appearance',['white'],['s02-shirt-front-v1'],shirt.provenance,'candidate','Buttoned collar, cuffs and S07 full-tuck only; owner acceptance pending');
 const black=blank();
 clip(black,tie.im,['M 490 287 Q 497 285 505 287 L 516 299 L 506 318 Q 516 332 517 356 L 526 628 L 501 655 L 472 629 L 477 355 Q 478 331 489 318 L 478 299 Z']);
 save('s15-tie-front-v1',black,'s15-black-tie','knot and full blade, shirt-specific collar contact','source-over',{applicability:['s02-dress-shirt']});
 asset('s15-black-tie','S15','accessory','neckwear','plain black tie','S02 collar-specific','silk appearance',['black'],['s15-tie-front-v1'],tie.provenance,'candidate','Exact buttoned shirt collar only');
 // The collar and cuffs are selected from S02, not generated a second time.
 const under=blank();
 clip(under,dress,['M 416 231 L 576 231 L 566 342 L 530 428 L 496 460 L 462 429 L 428 343 Z','M 244 795 L 316 795 L 316 828 L 244 828 Z','M 677 795 L 743 795 L 743 828 L 677 828 Z']);
 save('s02-under-vneck-v1',under,'s02-dress-shirt','V-neck-specific shirt collar/placket and cuff contact','source-over',{applicability:['s05-forest-vneck']});
 m.assets['s02-dress-shirt'].parts.push('s02-under-vneck-v1');
 const sweater=blank();
 const sweaterPath='M 431 268 Q 431 293 443 325 Q 463 393 496 425 Q 530 366 554 312 Q 563 288 562 268 C 607 293 650 313 680 341 Q 700 362 707 405 Q 718 454 730 512 L 734 546 Q 747 566 742 595 Q 750 627 745 655 Q 754 675 750 705 Q 758 735 746 755 L 741 773 L 741 813 Q 712 804 682 814 L 675 770 Q 659 746 665 720 Q 647 696 652 672 Q 648 649 641 633 Q 631 608 637 587 L 633 544 Q 626 571 630 602 Q 633 640 644 662 Q 653 683 644 707 L 649 745 Q 611 754 551 759 Q 465 765 405 759 Q 364 757 338 745 L 348 713 Q 336 699 341 676 Q 351 656 348 636 Q 346 610 356 590 L 358 544 Q 346 569 345 598 Q 337 628 333 652 Q 325 672 325 705 Q 314 721 325 745 L 315 771 L 310 813 Q 281 808 253 817 L 249 772 Q 235 752 236 738 Q 228 709 239 681 Q 231 661 242 637 Q 231 616 245 589 Q 238 567 249 547 Q 261 478 272 428 Q 284 367 310 341 Q 349 311 389 295 Z';
 clip(sweater,knit.im,[sweaterPath]);
 save('s05-vneck-front-v1',sweater,'s05-forest-vneck','visible forest knit, V opening, wrist rib and waist hem');
 asset('s05-forest-vneck','S05','knitwear','intermediate','V-neck sweater','relaxed regular','fine wool knit appearance',['forest'],['s05-vneck-front-v1'],knit.provenance,'candidate','Independent layer over S02 shirt; no standalone or other collars claimed');
 m.parts['s07-waist-base-mask-v1'].applicability.push('s02-dress-shirt:full_tuck_s07');
 for(const id of ['s02-dress-shirt','s15-black-tie','s05-forest-vneck']){const cell=m.assets[id].referenceCell;m.coverage[cell]={status:'prepared-candidate',asset:id,reason:'Native prepared; exact case review pending'}}
 const shoulderPaths=['M 249 257 L 432 257 L 432 330 L 358 414 L 249 414 Z','M 559 257 L 747 257 L 747 414 L 638 414 L 559 330 Z'];
 const shirtMask=mask([...shoulderPaths,'M 330 529 L 370 529 L 370 684 L 321 684 Z','M 610 529 L 650 529 L 668 684 L 610 684 Z']);
 save('s02-upper-contact-mask-v1',shirtMask,'s02-dress-shirt','master-only covered shoulder and interior sleeve contact','destination-out',{applicability:['s02-dress-shirt:full_tuck_s07']});
 m.assets['s02-dress-shirt'].parts.push('s02-upper-contact-mask-v1');
 const knitMask=mask([...shoulderPaths,'M 330 530 L 373 530 L 373 755 L 317 755 Z','M 610 530 L 651 530 L 672 755 L 610 755 Z']);
 save('s05-upper-contact-mask-v1',knitMask,'s05-forest-vneck','master-only covered shoulder and interior sleeve contact in knit layer','destination-out',{applicability:['s02-dress-shirt','s05-forest-vneck']});
 m.assets['s05-forest-vneck'].parts.push('s05-upper-contact-mask-v1');
 const s07=[{op:'masterMasked',masks:['s07-waist-base-mask-v1','s02-upper-contact-mask-v1']}];
 const knitBase=[{op:'masterMasked',masks:['s07-waist-base-mask-v1','s05-upper-contact-mask-v1']}];
 for(const shoe of ['f09-black-penny','legacy-loafer']){
 const common=[...s07,...shoeOps(shoe)],knitCommon=[...knitBase,...shoeOps(shoe)],ids=['s02-dress-shirt','s07-cuffed-trousers',shoe];
 add('s02-shirt-'+shoe,ids,'full_tuck',[...common,part('s02-shirt-front-v1'),part('s07-trousers-v1')],'Native buttoned shirt, high-rise trousers');
 add('s02-tie-'+shoe,[...ids,'s15-black-tie'],'full_tuck',[...common,part('s02-shirt-front-v1'),part('s07-trousers-v1'),part('s15-tie-front-v1')],'Independent tie over dress shirt, S07 waist');
 add('s02-vneck-'+shoe,[...ids,'s05-forest-vneck'],'full_tuck',[...knitCommon,part('s02-under-vneck-v1'),part('s07-trousers-v1'),part('s05-vneck-front-v1')],'Independent V-neck over dress shirt; shirt remains selected');
 add('s02-tie-vneck-'+shoe,[...ids,'s15-black-tie','s05-forest-vneck'],'full_tuck',[...knitCommon,part('s02-under-vneck-v1'),part('s07-trousers-v1'),part('s15-tie-front-v1'),part('s05-vneck-front-v1')],'Independent tie knot and blade under V opening; sleeve/waist knit occlusion');
 }
};
