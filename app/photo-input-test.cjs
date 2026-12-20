/* Synthetic image containers and actual native Canvas decode, not Safari
 * camera/EXIF evidence. No private images; all bytes generated or tiny
 * solid-color fixtures. */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const P=require('./photo-input'),F=require('./photo-prep'),W=require('./wardrobe-core'),B=require('./backup');
const sha=async b=>crypto.createHash('sha256').update(Buffer.from(await b.arrayBuffer())).digest('hex');
const blob=(b,type)=>new Blob([b],{type});
const original=createCanvas(60,40),ctx=original.getContext('2d');
for(const [x,y,color] of [[0,0,'#ef2109'],[30,0,'#0bc32e'],[0,20,'#2541e1'],[30,20,'#e9cb15']]){ctx.fillStyle=color;ctx.fillRect(x,y,30,20);}
const jpeg=original.toBuffer('image/jpeg'),png=original.toBuffer('image/png'),webp=original.toBuffer('image/webp');
const lossless=Buffer.from('UklGRhwAAABXRUJQVlA4TA8AAAAvBcAAAAcQ/Y/+ByKi/wEA','base64');
const apng=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAAGAAAABAAAAAAAAAAAAAEACgAAI8YFEAAAABJJREFUeJxj/M+ADpgwRIgUAgBMMQEHTj2zjAAAABpmY1RMAAAAAQAAAAYAAAAEAAAAAAAAAAAAAQAKAAC4te/EAAAAGGZkQVQAAAACeJxjZGD4z4AKmBgwAHFCAEozAQcMWAqNAAAAAElFTkSuQmCC','base64');
const animatedWebp=Buffer.from('UklGRoQAAABXRUJQVlA4WAoAAAACAAAABQAAAwAAQU5JTQYAAAAAAAAAAABBTk1GKAAAAAAAAAAAAAUAAAMAAGQAAAJWUDhMDwAAAC8FwAAABxD9j/4HIqL/AQBBTk1GKAAAAAAAAAAAAAUAAAMAAGQAAABWUDhMDwAAAC8FwAAABxDR//4HIqL/AQA=','base64');
const progressive=Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wgARCAAEAAYDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAVAQEBAAAAAAAAAAAAAAAAAAAFBv/aAAwDAQACEAMQAAABigy4/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAGPwJ//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPyF//9oADAMBAAIAAwAAABAH/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPxB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPxB//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxB//9k=','base64');
// insert a minimal standards-compliant little-endian TIFF orientation into
// a JPEG APP1 segment. No re-encoding of the compressed image.
function exif(orientation){
 const t=Buffer.alloc(32);
 t.write('Exif\0\0',0,'binary');t.write('II',6,'ascii');t.writeUInt16LE(42,8);t.writeUInt32LE(8,10);
 t.writeUInt16LE(1,14);t.writeUInt16LE(0x0112,16);t.writeUInt16LE(3,18);t.writeUInt32LE(1,20);t.writeUInt16LE(orientation,24);
 const head=Buffer.alloc(4);head.set([255,225],0);head.writeUInt16BE(t.length+2,2);
 return Buffer.concat([jpeg.subarray(0,2),head,t,jpeg.subarray(2)]);
}
const native=async b=>{const im=await loadImage(Buffer.from(await b.arrayBuffer()));return {width:im.width,height:im.height}};
const wpng=(w,h)=>{const b=Buffer.from(png);b.writeUInt32BE(w,16);b.writeUInt32BE(h,20);let c=0xffffffff;for(const v of b.subarray(12,29)){c^=v;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;}b.writeUInt32BE((c^0xffffffff)>>>0,29);return b};
function wjpeg(w,h){const b=Buffer.from(jpeg);let i=2;while(i<b.length){const marker=b[i+1],n=b.readUInt16BE(i+2);if([0xc0,0xc1,0xc2].includes(marker)){b.writeUInt16BE(h,i+5);b.writeUInt16BE(w,i+7);return b;}i+=2+n;}throw Error('fixture SOF not found');}
function wwebp(w,h){const b=Buffer.from(webp);assert.equal(b.subarray(12,16).toString(),'VP8X');b.writeUIntLE(w-1,24,3);b.writeUIntLE(h-1,27,3);return b;}
(async()=>{
 let verified=0,refused=0,decoded=0;
 const decode=async b=>{decoded++;return native(b);};
 for(const [bytes,mime,width,height] of [[jpeg,'image/jpeg',60,40],[png,'image/png',60,40],[webp,'image/webp',60,40],[lossless,'image/webp',6,4],[progressive,'image/jpeg',6,4]]){
  const file=blob(bytes,mime);assert.deepEqual(await P.inspect(file),{mime,width,height});
  assert.equal(await P.verifyPhoto(file,{decode}),file);verified++;
  for(const generic of ['', 'application/octet-stream',...(mime==='image/jpeg'?['image/jpg']:[])]){
   const input=blob(bytes,generic),got=await P.verifyPhoto(input,{decode});
   assert.equal(got.type,mime);assert.equal(await sha(got),await sha(input));verified++;
  }
 }
 const observations=[];
 for(let o=1;o<=8;o++){
  const file=blob(exif(o),'image/jpeg'),info=await P.inspect(file);assert.equal(info.width,60);assert.equal(info.height,40);
  const actual=await native(file);
  // Decoder-dependent orientation is allowed; neither parser nor validator
  // rewrites the EXIF or applies another transformation.
  assert.equal(actual.width*actual.height,2400);
  assert.equal(await P.verifyPhoto(file,{decode}),file);assert.equal(await sha(file),await sha(blob(exif(o),'image/jpeg')));
  observations.push(o+':'+actual.width+'x'+actual.height);verified++;
 }
 // Reproduce the old order with an instrumented browser boundary: the
 // historical verifier calls decode even for an oversized header.
 const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
 let oldDecode=0,oldRelease=0;
 const legacy={Image:class {width=8000;height=8000;async decode(){oldDecode++;}},
  URL:{createObjectURL:()=> 'blob:legacy',revokeObjectURL:()=>{oldRelease++;}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../prototype/closet-v0101/storage.js'),'utf8'),legacy);
 await assert.rejects(legacy.WardrobeStorage.verifyPhoto(blob(wpng(8000,8000),'image/png')),/36 MP/);
 assert.equal(oldDecode,1);assert.equal(oldRelease,1);
 const before=decoded;
 const cases=[
  [blob(Buffer.alloc(0),'image/png'),'photo-size'],
  [blob(Buffer.alloc(P.CAP+1),'image/png'),'photo-size'],
  [blob(jpeg,'image/png'),'photo-mismatch'],
  [blob(png,'image/jpeg'),'photo-mismatch'],
  [blob(webp,'image/jpeg'),'photo-mismatch'],
  [blob(Buffer.from('unknown'),'image/heic'),'photo-format'],
  [blob(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),'image/png'),'photo-format'],
  [blob(Buffer.from('not an image'),'application/octet-stream'),'photo-format'],
  [blob(wpng(6001,6000),'image/png'),'photo-resolution'],
  [blob(wjpeg(8000,8000),'image/jpeg'),'photo-resolution'],
  [blob(wwebp(8000,8000),'image/webp'),'photo-resolution'],
  [blob(wpng(0,40),'image/png'),'photo-damaged'],
  [blob(wpng(0xffffffff,0xffffffff),'image/png'),'photo-resolution'],
  [blob(png.subarray(0,24),'image/png'),'photo-damaged'],
  [blob(png.subarray(0,png.length-3),'image/png'),'photo-damaged'],
  [blob(jpeg.subarray(0,jpeg.length-2),'image/jpeg'),'photo-damaged'],
  [blob(webp.subarray(0,webp.length-1),'image/webp'),'photo-damaged'],
  [blob(wwebp(61,40),'image/webp'),'photo-damaged'],
  [blob(apng,'image/png'),'photo-animation'],
  [blob(animatedWebp,'image/webp'),'photo-animation']
 ];
 for(const [file,code] of cases){await assert.rejects(P.verifyPhoto(file,{decode}),e=>e.code===code,code);refused++;}
 assert.equal(decoded,before,'all header/size/type failures must precede native decoding');
 assert.equal((await P.inspect(blob(wpng(6000,6000),'image/png'))).width,6000,'36 MP boundary remains allowed by header check only');
 // PNG checksum catches damaged data before decode; a plausible valid
 // header still requires actual decode, exercised by an injected failure.
 const corrupt=Buffer.from(png),payload=corrupt.indexOf(Buffer.from('IDAT'))+4;corrupt[payload]=0;
 const checkCount=decoded;await assert.rejects(P.verifyPhoto(blob(corrupt,'image/png'),{decode}),e=>e.code==='photo-damaged');assert.equal(decoded,checkCount);
 await assert.rejects(P.verifyPhoto(blob(png,'image/png'),{decode:async()=>{throw Error('decode rejected')}}),e=>e.code==='photo-damaged');
 await assert.rejects(P.verifyPhoto(blob(png,'image/png'),{decode:async()=>({width:6001,height:6000})}),e=>e.code==='photo-resolution');
 await assert.rejects(P.verifyPhoto(blob(png,'image/png'),{decode:async()=>{throw Object.assign(Error('large native decode'),{code:'photo-resolution'});}}),e=>e.code==='photo-resolution');
 // Verify an actual full prepared PNG, not just a plausible 24-byte header.
 const canvas=createCanvas(1,1);F.draw(canvas,original,F.initial());const prepared=canvas.toBuffer('image/png');
 await F.verifyImage(blob(prepared,'image/png'));
 await assert.rejects(F.verifyImage(blob(prepared.subarray(0,24),'image/png')),/prepared photo data/);
 // Simulated browser decode timeout, release both temporary resources.
 const oldImage=global.Image,create=URL.createObjectURL,revoke=URL.revokeObjectURL;
 let released=0,removed=0;
 try{
  global.Image=class {decode(){return new Promise(()=>{})}removeAttribute(k){assert.equal(k,'src');removed++;}};
  URL.createObjectURL=()=> 'blob:fixture';URL.revokeObjectURL=url=>{assert.equal(url,'blob:fixture');released++};
  await assert.rejects(P.browserDecode(blob(png,'image/png'),{timeout:2}),e=>e.code==='photo-timeout');assert.equal(released,1);assert.equal(removed,1);
 }finally{if(oldImage===undefined)delete global.Image;else global.Image=oldImage;URL.createObjectURL=create;URL.revokeObjectURL=revoke;}
 // Deterministic mutation of real headers: bounded results or our own error;
 // never out-of-range DataView exceptions or unbounded dimensions.
 let seed=0x51a12eed;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n};
 for(let i=0;i<1500;i++){
  const src=[png,jpeg,webp,lossless][i%4],b=Buffer.from(src);for(let j=0;j<1+rnd(5);j++)b[rnd(b.length)]=rnd(256);
  try{const m=P.inspectBytes(b.subarray(0,rnd(2)?b.length:rnd(b.length)));assert(m.width>0&&m.height>0&&m.width*m.height<=P.MAX_PIXELS);}
  catch(e){assert(typeof e.code==='string'&&e.code.startsWith('photo-'),e.stack);}
 }
 // The canonical backup reader is still able to restore valid original
 // and derived photo bytes; the verifier is explicit, never a conversion.
 const g={id:'g',name:'Synthetic',role:'top',color:'white',cut:'regular',lanes:['everyday'],asset:null,available:true,archived:false,provenance:'owned',photo:blob(exif(6),'image/jpeg'),photoView:{...F.initial(),image:blob(prepared,'image/png')}};
 const state={...W.empty(),items:[g]},restored=await B.decode(await B.encode(state),{verify:b=>P.verifyPhoto(b,{decode})});
 assert.equal(await sha(restored.items[0].photo),await sha(g.photo));assert.equal(await sha(restored.items[0].photoView.image),await sha(g.photoView.image));
 console.log('PASS photo intake: '+verified+' valid still/MIME/orientation cases; '+refused+' pre-decode refusals; 1500 bounded malformed-header mutations; mandatory native decode, decoded-size and timeout cleanup, prepared/backup byte preservation.');
 console.log('Native Canvas observed EXIF dimensions: '+observations.join(', ')+' (not browser/iPhone evidence).');
})().catch(e=>{console.error(e);process.exitCode=1;});
