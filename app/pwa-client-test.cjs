/* Exercise async readiness ordering without claiming browser execution. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'pwa.js'),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 const build='test-build',messages=[],events={},workerEvents={},timers=new Map();
 let timerId=0,finishUpdate;
 const update=new Promise(resolve=>finishUpdate=resolve);
 const controller={postMessage(data,[port]){
  messages.push({data,reply:payload=>port.deliver(payload)});
 }};
 const registration={scope:'https://qa.invalid/wardrobe/',waiting:null,installing:null,update:()=>update,addEventListener:(name,fn)=>workerEvents[name]=fn};
 const sw={controller,getRegistration:async()=>registration,addEventListener:(name,fn)=>workerEvents[name]=fn};
 const window={isSecureContext:true,addEventListener:(name,fn)=>events[name]=fn};window.top=window;
 class MessageChannel{
  constructor(){
   const port1=this.port1={closed:false,onmessage:null,close(){this.closed=true;}};
   this.port2={deliver:data=>{if(!port1.closed)port1.onmessage?.({data});}};
  }
 }
 const navigator={serviceWorker:sw,onLine:true};
 const status={textContent:''};
 vm.runInNewContext(source,{window,navigator,location:{href:registration.scope},URL,MessageChannel,
  document:{querySelector:()=>({content:build}),getElementById:()=>status},
  setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id)});
 const reply=(index,complete,extra={})=>messages[index].reply({type:'WARDROBE_SHELL_STATUS',build,complete,...extra});
 return {build,messages,events,sw,workerEvents,window,navigator,registration,status,timers,finishUpdate,reply};
}
(async()=>{
 const f=fixture();await tick();
 assert.deepEqual(f.messages.map(m=>m.data.type),['WARDROBE_SHELL_STATUS']);
 // Reproduce overlapping lifecycle checks while bad cache is being repaired.
 f.reply(0,false,{missing:['icon-192.png']});await tick();
 assert.equal(f.messages[1].data.type,'WARDROBE_SHELL_REPAIR');
 f.finishUpdate();f.events.pageshow();await tick();
 assert.equal(f.messages.length,2,'Background refresh must not supersede an outstanding repair');
 f.reply(1,true);await tick();
 assert.equal(f.window.WardrobePWA.ready,true,'Successful repair must become ready');
 assert.equal(f.messages[2].data.type,'WARDROBE_SHELL_STATUS','Coalesced checks should run after repair');
 f.reply(2,true);await tick();
 assert.equal(f.window.WardrobePWA.ready,true);
 assert.equal(f.timers.size,0);
 // Offline incomplete status is truthful, reconnect retries and a failed
 // repair must not read as ready. A subsequent online event can try again.
 const g=fixture();await tick();g.navigator.onLine=false;g.reply(0,false);await tick();assert.equal(g.messages.length,1);assert.equal(g.window.WardrobePWA.ready,false);
 g.navigator.onLine=true;g.events.online();await tick();
 assert.equal(g.messages[1].data.type,'WARDROBE_SHELL_STATUS');g.reply(1,false);await tick();
 assert.equal(g.messages[2].data.type,'WARDROBE_SHELL_REPAIR');g.reply(2,false,{error:'network'});await tick();assert.equal(g.window.WardrobePWA.ready,false);
 g.finishUpdate();await tick();g.reply(3,false);await tick();assert.equal(g.messages.length,4,'No repeated repair loop');assert.equal(g.window.WardrobePWA.lastRepair.error,'network','Later status must not erase repair failure diagnostics');
 g.events.online();await tick();g.reply(4,false);await tick();assert.equal(g.messages[5].data.type,'WARDROBE_SHELL_REPAIR');g.reply(5,true);await tick();
 assert(g.window.WardrobePWA.ready);
 // Never repair, advertise, or replace another build based on stale replies.
 const h=fixture();await tick();h.reply(0,false,{build:'different'});await tick();assert.equal(h.messages.length,1);assert(!h.window.WardrobePWA.ready);assert.match(h.status.textContent,/different app version/);
 const j=fixture();await tick();j.reply(0,true);await tick();assert(j.window.WardrobePWA.ready);
 j.events.pageshow();await tick();j.sw.controller=null;j.workerEvents.controllerchange();j.reply(1,true);await tick();assert(!j.window.WardrobePWA.ready,'Lost controller cannot leave stale ready flag');
 const k=fixture();await tick();for(const fn of [...k.timers.values()])fn();await tick();assert(!k.window.WardrobePWA.ready);assert.match(k.status.textContent,/could not be checked/);
 console.log('PASS: PWA client serialized repair/readiness, coalesced lifecycle checks, reconnect retry, wrong-build and lost-controller guards, timeout feedback.');
})().catch(e=>{console.error(e);process.exitCode=1;});
