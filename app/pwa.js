/* Release-only offline readiness. Never requests notifications, storage
 * persistence permission, accounts or uploads; never forces a reload. */
(()=>{
'use strict';
const build=document.querySelector('meta[name="wardrobe-release"]')?.content;
if(!build)return;
const sw=navigator.serviceWorker;
const scope=new URL('./',location.href);
let registration,checking=false,updateReady=false,sequence=0,repairAttempted=false;
const state=window.WardrobePWA={message:'Preparing offline access…',build,ready:false};
function report(message,ready=false){
 state.message=message;state.ready=ready;
 const status=document.getElementById('offline-status');
 if(status)status.textContent=message;
}
function refresh(repair=false){
 const current=++sequence;
 if(!registration)return;
 updateReady=!!registration.waiting;
 const controller=sw.controller;
 if(!controller){
  report(registration.installing?'Preparing offline access…':'Offline access not ready. Reopen while connected.');
  return;
 }
 const channel=new MessageChannel();
 const timer=setTimeout(()=>{if(current===sequence)report('Offline readiness could not be checked. Reopen while connected.');channel.port1.close();},4000);
 channel.port1.onmessage=event=>{
  clearTimeout(timer);channel.port1.close();
  if(current!==sequence)return;
  const data=event.data;
  if(data?.type!=='WARDROBE_SHELL_STATUS'||!data.complete){
   if(navigator.onLine&&!repairAttempted){repairAttempted=true;report('Repairing offline cache…');refresh(true);return;}
   report('Offline cache incomplete. Reopen while connected.');return;
  }
  if(data.build!==build){report('A different app version is active. Close and reopen The Wardrobe while connected.');return;}
  report(updateReady?'Offline-ready · update available. Close all Wardrobe windows and reopen when ready.':'App shell ready for offline use. Check illustration downloads separately.',true);
 };
 controller.postMessage({type:repair?'WARDROBE_SHELL_REPAIR':'WARDROBE_SHELL_STATUS'},[channel.port2]);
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
sw.addEventListener('controllerchange',()=>refresh());
window.addEventListener('online',()=>{repairAttempted=false;checkUpdate();});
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
