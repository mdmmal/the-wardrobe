/* Known-mask synthetic cases plus regression on existing private reference art.
 * No personal photos, no trained model, no actual browser timing. */
const assert=require('node:assert/strict'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const F=require('./photo-prep'),W=require('./wardrobe-core'),B=require('./backup'),catalog=require('./reference-catalog.json');
const scene=(background,groups=[])=>{const c=createCanvas(100,100),ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,100,100);for(const [color,...coords] of groups){ctx.fillStyle=color;ctx.fillRect(...coords);}return c;};
const inspect=c=>F.isolatePixels(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height);
const alpha=(r,x,y)=>r.pixels[(y*100+x)*4+3];
(async()=>{
 const original=scene('#eeeeee',[['#202030',20,15,60,70],['#eeeeee',40,42,20,16]]);
 const accepted=inspect(original);
 assert(accepted.ok);assert.deepEqual(accepted.bounds,[20,15,60,70]);assert.equal(accepted.removed,5800);
 assert.equal(alpha(accepted,4,4),0);assert.equal(alpha(accepted,50,50),255,'enclosed matching-color logo stays opaque');
 assert.equal(alpha(accepted,25,25),255);
 assert.equal(original.getContext('2d').getImageData(4,4,1,1).data[3],255,'preview analysis never alters source pixels');
 const pair=inspect(scene('#222222',[['#eeeeee',17,20,27,60],['#eaeaea',56,20,27,60]]));
 assert(pair.ok);assert.equal(alpha(pair,30,50),255);assert.equal(alpha(pair,70,50),255);assert.equal(alpha(pair,50,50),0);
 for(const [label,c] of [
  ['uniform',scene('#eee')],
  ['edge contact',scene('#eee',[['#202020',0,15,60,70]])],
  ['multicolor border',scene('#eee',[['#222',0,0,100,30],['#834d11',30,35,40,40]])],
  ['low contrast, unstable separation',scene('#eeeeee',[['#e6e6e6',20,20,60,60],['#202020',25,40,50,35]])],
  ['fragmented clutter',scene('#eee',[['#222',12,12,20,20],['#222',42,12,20,20],['#222',72,12,20,20],['#222',30,50,20,20],['#222',65,72,20,20]])]
 ])assert(!inspect(c).ok,label+' should decline');
 const transparent=scene('#eee',[['#222',20,20,60,60]]);transparent.getContext('2d').clearRect(0,20,35,35);assert(!inspect(transparent).ok,'irregular alpha declines');
 const frame=createCanvas(F.WIDTH,F.HEIGHT);F.draw(frame,original,F.initial());
 const beforeFrame=frame.getContext('2d').getImageData(0,0,F.WIDTH,F.HEIGHT).data;const review=createCanvas(1,1);
 // A scratch allocation/context failure must not retain a large temporary
 // canvas, and fails before mutating the accepted frame.
 const faultyScratch={width:1,height:1,getContext(){throw Error('synthetic scratch failure');}};
 const beforeFault=frame.toBuffer('image/png');assert.throws(()=>F.isolate(frame,faultyScratch),/scratch failure/);
 assert.equal(faultyScratch.width,1);assert.equal(faultyScratch.height,1);assert.deepEqual(frame.toBuffer('image/png'),beforeFault);
 const result=F.isolate(frame,createCanvas(1,1),review);assert(result.ok);
 assert.equal(review.width,F.WIDTH);assert.equal(review.height,F.HEIGHT);
 const expected=F.isolatePixels(beforeFrame,F.WIDTH,F.HEIGHT),reviewPixels=review.getContext('2d').getImageData(0,0,F.WIDTH,F.HEIGHT).data;assert(expected.ok);
 let marked=0;for(let i=0;i<beforeFrame.length;i+=4){const changes=beforeFrame[i+3]>=250&&expected.pixels[i+3]===0;
  if(changes){marked++;assert.equal(reviewPixels[i],Math.round(beforeFrame[i]*.35+255*.65));assert.equal(reviewPixels[i+1],Math.round(beforeFrame[i+1]*.35+54*.65));assert.equal(reviewPixels[i+2],Math.round(beforeFrame[i+2]*.35+104*.65));assert.equal(reviewPixels[i+3],beforeFrame[i+3]);}
  else if(beforeFrame[i+3]===255)assert.deepEqual([...reviewPixels.subarray(i,i+4)],[...beforeFrame.subarray(i,i+4)]);
 }assert(marked>0);
 const plain=createCanvas(F.WIDTH,F.HEIGHT);F.draw(plain,original,F.initial());assert(F.isolate(plain,createCanvas(1,1)).ok);assert.deepEqual(plain.toBuffer('image/png'),frame.toBuffer('image/png'),'inspection never alters persisted derivative bytes');
 const cctx=frame.getContext('2d');assert.equal(cctx.getImageData(5,5,1,1).data[3],0);
 assert.equal(cctx.getImageData(256,320,1,1).data[3],255);
 const png=new Blob([frame.toBuffer('image/png')],{type:'image/png'}),source=new Blob([original.toBuffer('image/png')],{type:'image/png'});
 const view={...F.initial(),background:F.BACKGROUND,image:png};
 assert(F.validView(view,source));assert(!F.validView({...view,background:'unknown'},source));assert(!F.rotate(view).background);assert(!F.trim(view,0,6).background);
 const item={id:'photo1',role:'top',name:'test',color:'black',cut:'regular',lanes:['everyday'],asset:null,provenance:'owned',available:true,archived:false,photo:source,photoView:view};
 const restored=await B.decode(await B.encode({...W.empty(),items:[item]}),{verify:async b=>loadImage(Buffer.from(await b.arrayBuffer()))});
 assert.equal(restored.items[0].photoView.background,F.BACKGROUND);
 assert.deepEqual(Buffer.from(await restored.items[0].photo.arrayBuffer()),Buffer.from(await source.arrayBuffer()));
 assert.deepEqual(Buffer.from(await restored.items[0].photoView.image.arrayBuffer()),Buffer.from(await png.arrayBuffer()));
 const raw=JSON.parse(await(await B.encode({...W.empty(),items:[item]})).text());raw.state.items[0].photoView.background='unrecognized-method';
 await assert.rejects(B.decode(new Blob([JSON.stringify(raw)]),{verify:async()=>{throw Error('should fail before image decode')}}),/framing/);
 // Actual project reference thumbnails are controlled studio illustrations, not
 // owner photographs. T02 previously lost a large area of material: now decline.
 const boards=new Map();
 for(const [id,expected] of [['T02',false],['T03',true],['B01',false],['F05',true]]){
  const entry=catalog.entries.find(r=>r.id===id);
  if(!boards.has(entry.board))boards.set(entry.board,await loadImage(path.join(__dirname,'../docs/asset-sheets/art',entry.board)));
  const img=boards.get(entry.board),col=(entry.cell-1)%4,row=Math.floor((entry.cell-1)/4);
  const x=Math.round(col*img.width/4),y=Math.round(row*img.height/entry.rows),w=Math.round((col+1)*img.width/4)-x,h=Math.round((row+1)*img.height/entry.rows)-y;
  const tile=createCanvas(w,h);tile.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);F.draw(frame,tile,F.initial());
  assert.equal(F.isolate(frame,createCanvas(1,1)).ok,expected,id+' reference-regression.');
 }
 // Manually include the full hem and margin in B01; rejection of the fixed
 // board cell is intentional, not rejection of trouser silhouettes.
 const bottom=boards.get('03-bottoms.webp'),full=createCanvas(313,338);
 full.getContext('2d').drawImage(bottom,0,0,313,338,0,0,313,338);F.draw(frame,full,F.initial());
 assert(F.isolate(frame,createCanvas(1,1)).ok,'fully framed straight jeans offer a candidate');
 console.log('PASS plain-background isolation: known masks, interior logo, pair, six rejection modes, normalized cutout, no source mutation, backup roundtrip, reference regressions');
})().catch(e=>{console.error(e);process.exitCode=1;});
