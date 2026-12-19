/* Generated version and digest map are supplied by build.py.
 * Cache only the immutable, bundled app shell. Never cache wardrobe records,
 * blobs, backups, auth routes, query-string navigations or external URLs. */
'use strict';
const BUILD='@@BUILD@@';
const DIGESTS=@@DIGESTS@@;
const SCOPE=self.registration.scope;
const PREFIX='wardrobe-shell:'+SCOPE+':';
const CACHE=PREFIX+BUILD;
const FILES=Object.fromEntries(Object.keys(DIGESTS).map(p=>[new URL(p,SCOPE).href,p]));
const INDEX=new URL('index.html',SCOPE).href;
const SHELL=new URL('app-shell.txt',SCOPE).href;
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
async function verified(response,name){
 if(!response||response.status!==200||response.redirected)return false;
 try{return hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))===DIGESTS[name];}
 catch{return false;}
}
async function fetchVerified(url,name){
 let response;
 try{response=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'});}
 catch(e){throw Error('Shell fetch failed: '+name+' ('+(e?.name||'Error')+')');}
 if(!await verified(response,name))throw Error('Shell integrity mismatch: '+name);
 return response;
}
async function populate(repair=false){
 const cache=await caches.open(CACHE);
 try{
  // All assets must match this exact build; a login page or mixed rollout
  // must not become an offline shell. Install atomically before activation.
  for(const [url,name] of Object.entries(FILES)){
   if(repair&&await verified(await cache.match(url),name))continue;
   const response=await fetchVerified(url,name);
   await cache.put(url,response);
  }
 }catch(e){if(!repair)await caches.delete(CACHE);throw e;}
 // Deliberately do NOT call skipWaiting: an in-progress closet session
 // continues with its active build until all clients have closed.
}
self.addEventListener('install',event=>event.waitUntil(populate()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
async function shell(event,url){
 // Reject damaged cache entries and mixed-version network bytes alike.
 // A verified response can still be used if writing to the cache fails.
 try{
  let cache,hit;
  try{cache=await caches.open(CACHE);hit=await cache.match(url);}catch{/* Cache unavailable */}
  if(!await verified(hit,FILES[url])){
   hit=await fetchVerified(url,FILES[url]);
   try{await cache?.put(url,hit.clone());}catch{/* Quota or eviction; response itself is valid */}
  }
  // The text artifact is the exact original HTML, not a host-decorated page.
  if(event.request.mode==='navigate')return new Response(hit.body,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  return hit;
 }
 catch(e){
  if(event.request.mode!=='navigate')throw e;
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Wardrobe — reconnect</title><main style="font:16px system-ui;max-width:32rem;margin:3rem auto;padding:1rem"><h1>Offline app is not ready</h1><p>Reconnect to open The Wardrobe. No closet records have been changed by this page.</p><p><a href="./">Try again</a></p></main></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
 }
}
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET')return;
 const url=new URL(r.url);
 if(url.search||url.origin!==new URL(SCOPE).origin)return;
 // The scope root and explicit index are the only app navigation aliases.
 if(r.mode==='navigate'&&(url.href===SCOPE||url.href===INDEX)){event.respondWith(shell(event,SHELL));return;}
 if(r.mode!=='navigate'&&Object.hasOwn(FILES,url.href))event.respondWith(shell(event,url.href));
});
self.addEventListener('message',event=>{
 if(!['WARDROBE_SHELL_STATUS','WARDROBE_SHELL_REPAIR'].includes(event.data?.type)||!event.ports?.[0])return;
 const port=event.ports[0];
 event.waitUntil((async()=>{
  let error=null;
  if(event.data.type==='WARDROBE_SHELL_REPAIR'){
   // A stale client must never direct repair of a different active build.
   if(event.data.build!==BUILD)error='Repair requested for a different build';
   else try{await populate(true);}catch(e){error=String(e?.message||e?.name||'Repair failed').slice(0,180);}
  }
  const cache=await caches.open(CACHE),missing=[];
  for(const [url,name] of Object.entries(FILES))if(!await verified(await cache.match(url),name))missing.push(name);
  port.postMessage({type:'WARDROBE_SHELL_STATUS',build:BUILD,complete:missing.length===0,missing,error});
 })().catch(()=>port.postMessage({type:'WARDROBE_SHELL_STATUS',build:BUILD,complete:false,missing:null,error:'Cache inspection failed'})));
});
