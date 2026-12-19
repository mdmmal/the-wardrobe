/* Release-only offline readiness. Never requests notifications, storage
 * persistence permission, accounts or uploads; never forces a reload. */
(()=>{
'use strict';
const build=document.querySelector('meta[name="wardrobe-release"]')?.content;
if(!build)return;
const sw=navigator.serviceWorker;
const scope=new URL('./',location.href);
let registration,checking=false,refreshing=false,queued=false,repairAttempted=false;
const state=window.WardrobePWA={message:'Preparing offline access…',build,ready:false,lastCheck:null,lastRepair:null};
function report(message,ready=false){
 state.message=message;state.ready=ready;
 const status=document.getElementById('offline-status');
 if(status)status.textContent=message;
}
// Only one status/repair exchange at a time. A lifecycle/update event must
// not overwrite a successful repair with an earlier incomplete snapshot.
function ask(controller,repair){
 return new Promise(resolve=>{
  const channel=new MessageChannel();
  const finish=data=>{clearTimeout(timer);channel.port1.close();resolve(data);};
  const timer=setTimeout(()=>finish({transportError:'timeout'}),repair?30000:15000);
  channel.port1.onmessage=event=>finish(event.data);
  try{controller.postMessage({type:repair?'WARDROBE_SHELL_REPAIR':'WARDROBE_SHELL_STATUS',build},[channel.port2]);}
  catch{finish({transportError:'message-failed'});}
 });
}
async function inspect(){
 const controller=sw.controller;
 if(!controller){
  state.lastCheck=null;
  report(registration.installing?'Preparing offline access…':'Offline access not ready. Reopen while connected.');
  return;
 }
 let repair=false;
 const receive=async()=>{
  const data=await ask(controller,repair);
  if(controller!==sw.controller){queued=true;return null;}
  state.lastCheck={phase:repair?'repair':'status',build:data?.build??null,complete:data?.complete===true,missing:data?.missing??null,error:data?.error??data?.transportError??null};
  if(repair)state.lastRepair=state.lastCheck;
  if(data?.type!=='WARDROBE_SHELL_STATUS'){
   report('Offline readiness could not be checked. Reopen while connected.');return null;
  }
  if(data.build!==build){
   report('A different app version is active. Close and reopen The Wardrobe while connected.');return null;
  }
  return data;
 };
 let data=await receive();
 if(!data)return;
 if(!data.complete&&navigator.onLine&&!repairAttempted){
  repairAttempted=true;repair=true;
  report('Repairing offline cache…');
  data=await receive();
  if(!data)return;
 }
 if(!data.complete){report('Offline cache incomplete. Reopen while connected.');return;}
 report(registration.waiting?'Offline-ready · update available. Close all Wardrobe windows and reopen when ready.':'App shell ready for offline use. Check illustration downloads separately.',true);
}
async function refresh(){
 if(!registration)return;
 if(refreshing){queued=true;return;}
 refreshing=true;
 try{
  do{queued=false;await inspect();}while(queued);
 }catch{report('Offline readiness could not be checked. Reopen while connected.');}
 finally{refreshing=false;}
}
function watch(worker){
 if(!worker)return;
 worker.addEventListener('statechange',()=>{
  if(worker.state==='redundant'&&!sw.controller)report('Offline setup could not finish. Reopen while connected.');
  else refresh();
 });
}
async function checkUpdate(){
 if(!registration||checking)return;
 checking=true;
 try{await registration.update();}catch{/* Cached, verified shell still works offline. */}
 finally{checking=false;refresh();}
}
if(!window.isSecureContext||!sw){report('Offline installation requires HTTPS and a compatible browser.');return;}
if(window.top!==window){report('Open the private app directly in Safari before adding your real closet.');return;}
sw.addEventListener('controllerchange',()=>{repairAttempted=false;report('Checking offline access…');refresh();});
window.addEventListener('online',()=>{repairAttempted=false;refresh();checkUpdate();});
window.addEventListener('pageshow',()=>{if(registration)refresh();});
(async()=>{
 try{
  registration=await sw.getRegistration(scope.href);
  if(!registration||registration.scope!==scope.href)registration=await sw.register(new URL('sw.js',scope),{scope:scope.href,updateViaCache:'none'});
  registration.addEventListener('updatefound',()=>{watch(registration.installing);refresh();});
  watch(registration.installing);refresh();
  checkUpdate();
 }catch(e){report('Offline setup not available. The app can still run online; reconnect and retry from Safari.');}
})();
})();
