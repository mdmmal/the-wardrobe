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
async function populate(repair=false){
 const cache=await caches.open(CACHE);
 try{
  // All assets must match this exact build; a login page or mixed rollout
  // must not become an offline shell. Install atomically before activation.
  for(const [url,name] of Object.entries(FILES)){
   if(repair&&await cache.match(url))continue;
   const response=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'});
   if(response.status!==200||response.redirected)throw Error('Shell fetch failed: '+name);
   const digest=hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()));
   if(digest!==DIGESTS[name])throw Error('Shell integrity mismatch: '+name);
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
 const cache=await caches.open(CACHE);
 const hit=await cache.match(url);
 if(hit){
  // Some static hosts decorate HTML responses. The byte-verified text
  // artifact is the exact original HTML and is served as a document here.
  if(event.request.mode==='navigate')return new Response(hit.body,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  return hit;
 }
 // An evicted cache is not a reset of the wardrobe. Online navigation can
 // still reach the host; offline explain the problem rather than fake data.
 try{return await fetch(event.request);}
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
  if(event.data.type==='WARDROBE_SHELL_REPAIR')await populate(true);
  const cache=await caches.open(CACHE);
  const hits=await Promise.all(Object.keys(FILES).map(url=>cache.match(url)));
  port.postMessage({type:'WARDROBE_SHELL_STATUS',build:BUILD,complete:hits.every(Boolean)});
 })().catch(()=>port.postMessage({type:'WARDROBE_SHELL_STATUS',build:BUILD,complete:false})));
});
