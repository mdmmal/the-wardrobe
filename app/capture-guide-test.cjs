/* Camera lifecycle tests never request hardware or permission; native Canvas
 * checks the full-frame JPEG pixel path independently of the overlay. */
'use strict';
const assert=require('node:assert/strict'),G=require('./capture-guide');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};};
const mockStream=()=>{
 let ended;
 const track={readyState:'live',stops:0,stop(){this.stops++;this.readyState='ended';},addEventListener(name,fn){if(name==='ended')ended=fn;},disconnect(){this.readyState='ended';ended?.();}};
 return {track,getTracks:()=>[track],getVideoTracks:()=>[track]};
};
const jpg=new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'});
(async()=>{
 const expected=[['top',{sleeves:'short'},'short-top'],['top',{length:'cropped',sleeves:'short'},'boxy-top'],['top',{sleeves:'long'},'long-top'],['top',{subtype:'tank'},'sleeveless'],['bottom',{subtype:'shorts'},'shorts'],['bottom',{subtype:'jeans'},'long-bottom'],['shoe',{},'shoe-pair'],['layer',{closure:'open'},'open-layer'],['layer',{closure:'zip'},'closed-layer'],['layer',{subtype:'vest'},'sleeveless'],...['belt','tie','socks','cap','watch','eyewear','bag'].map(subtype=>['accessory',{subtype},subtype]),['accessory',{subtype:'jewelry'},'free']];
 for(const [role,details,key] of expected){assert.equal(G.preferred(role,details),key);assert(G.forRole(role).includes(key));assert(G.guides[key].tip);}
 assert.equal(G.preferred('accessory',{}),'free');assert.equal(G.preferred('unknown',{}),'free');
 const ids=new Set(Object.values(G.guides).map(g=>g.label));assert.equal(ids.size,17);
 for(const [key,g] of Object.entries(G.guides)){assert(g.label&&g.tip);assert(g.paths.every(p=>typeof p==='string'&&p.startsWith('M')));if(key!=='free')assert(g.paths.length);}
 assert.deepEqual(G.frameSize(3840,2160),{width:2048,height:1152});assert.deepEqual(G.frameSize(2160,3840),{width:1152,height:2048});assert.deepEqual(G.frameSize(640,480),{width:640,height:480});assert.throws(()=>G.frameSize(0,480));
 assert.equal(G.constraints().audio,false);assert.equal(G.constraints().video.facingMode.ideal,'environment');
 let requests=0,attached=null,detach=0,encode=0,stream=mockStream();
 const changes=[];
 const camera=G.controller({request:async c=>{requests++;assert.equal(c.audio,false);return stream;},attach:async s=>{attached=s;},detach:()=>{detach++;attached=null;},encode:()=>{encode++;assert.equal(attached,stream);return Promise.resolve(jpg);},notify:s=>changes.push(s.phase)});
 assert.equal(requests,0);assert.equal(camera.status().phase,'idle');assert.equal(await camera.take(),false);
 assert(await camera.start());assert.equal(camera.status().phase,'live');assert.equal(requests,1);assert.equal(await camera.start(),false);
 assert(await camera.take());assert.equal(encode,1);assert.equal(stream.track.stops,1);assert.equal(attached,null);assert.equal(camera.status().phase,'review');assert.equal(camera.status().photo,jpg);
 stream=mockStream();assert(await camera.start());assert.equal(camera.status().photo,null);camera.close();assert.equal(stream.track.stops,1);assert.equal(camera.status().phase,'closed');assert.equal(await camera.start(),false);
 assert.deepEqual(changes,['requesting','live','encoding','review','requesting','live']);
 // Denied/unavailable requests stay recoverable; never fake a captured photo.
 const denied=G.controller({request:()=>Promise.reject(Object.assign(Error('no'),{name:'NotAllowedError'})),attach:()=>assert.fail('must not attach'),detach:()=>{},encode:()=>assert.fail('must not encode')});
 assert.equal(await denied.start(),false);assert.match(denied.status().message,/permission/);assert.equal(denied.status().photo,null);denied.close();
 // Close and background cancellation while permission is pending. Late
 // permission resolution must stop the newly granted stream immediately.
 for(const action of ['close','pause']){
  const d=deferred(),late=mockStream();let attachedCount=0;
  const c=G.controller({request:()=>d.promise,attach:()=>attachedCount++,detach:()=>{},encode:()=>jpg});
  const start=c.start();c[action]();d.resolve(late);assert.equal(await start,false);assert.equal(late.track.stops,1);assert.equal(attachedCount,0);
 }
 // Older canceled request must not detach or stop a newer active stream.
 {
  const a=deferred(),first=mockStream(),second=mockStream();let n=0,active;
  const c=G.controller({request:()=>++n===1?a.promise:Promise.resolve(second),attach:s=>{active=s;},detach:()=>{active=null;},encode:()=>jpg});
  const pending=c.start();c.pause();assert(await c.start());a.resolve(first);assert.equal(await pending,false);assert.equal(first.track.stops,1);assert.equal(second.track.stops,0);assert.equal(active,second);c.close();
 }
 // Failed attachment releases tracks; hardware disconnection returns idle.
 {
  const s=mockStream(),c=G.controller({request:async()=>s,attach:()=>{throw Error('play failed');},detach:()=>{},encode:()=>jpg});
  assert.equal(await c.start(),false);assert.equal(s.track.stops,1);assert.equal(c.status().phase,'error');
 }
 {
  const s=mockStream(),c=G.controller({request:async()=>s,attach:()=>{},detach:()=>{},encode:()=>jpg});
  assert(await c.start());s.track.disconnect();assert.equal(c.status().phase,'idle');assert.match(c.status().message,/disconnected/);
 }
 // Encoder rejection and cancel while encoding leave no accepted photo.
 for(const mode of ['reject','cancel']){
  const s=mockStream(),d=deferred(),c=G.controller({request:async()=>s,attach:()=>{},detach:()=>{},encode:()=>d.promise});
  assert(await c.start());const taking=c.take();assert.equal(s.track.stops,1);
  if(mode==='cancel'){c.pause();d.resolve(jpg);}else d.reject(Error('encode failed'));
  assert.equal(await taking,false);assert.equal(c.status().photo,null);assert.equal(c.status().phase,mode==='cancel'?'idle':'error');
 }
 // Actual JPEG encoding of synthetic full frame. A large marker in every
 // corner makes accidental cover-crop, flip, or overlay burn-in observable.
 const original=createCanvas(640,480),ctx=original.getContext('2d');
 ctx.fillStyle='#202020';ctx.fillRect(0,0,640,480);
 const corners=[[0,0,'#ed3030'],[560,0,'#30ed30'],[0,400,'#3030ed'],[560,400,'#edd030']];
 for(const [x,y,color] of corners){ctx.fillStyle=color;ctx.fillRect(x,y,80,80);}
 Object.assign(original,{videoWidth:640,videoHeight:480,readyState:2});
 const blob=await G.captureFrame(original,()=>{
  const c=createCanvas(1,1);c.toBlob=(callback,mime,quality)=>callback(new Blob([c.toBuffer(mime,Math.round(quality*100))],{type:mime}));return c;
 });
 assert.equal(blob.type,'image/jpeg');
 const decoded=await loadImage(Buffer.from(await blob.arrayBuffer()));assert.equal(decoded.width,640);assert.equal(decoded.height,480);
 const result=createCanvas(640,480).getContext('2d');result.drawImage(decoded,0,0);
 for(const [x,y] of [...corners,[280,200]]){
  const before=ctx.getImageData(x+40,y+40,1,1).data,after=result.getImageData(x+40,y+40,1,1).data;
  for(let i=0;i<3;i++)assert(Math.abs(before[i]-after[i])<10,'capture changed marker pixel');
 }
 assert.throws(()=>G.captureFrame({videoWidth:0,videoHeight:0,readyState:0},()=>assert.fail('not ready')));
 console.log('PASS: 17 framing choices, metadata defaults, full-frame JPEG and corner retention, permission/no-audio, denied/attach/encode errors, retake, stop/disconnect, cancellation and stale stream/encode guards.');
})().catch(e=>{console.error(e);process.exitCode=1;});
