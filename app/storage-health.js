/* Advisory origin-level browser storage health. No IndexedDB access, writes,
 * permission requests on load, network activity or guarantee of durability. */
(function(root){
'use strict';
const MiB=1048576;
function manager(nav){try{return nav?.storage||null;}catch{return null;}}
function supports(storage,name){try{return typeof storage?.[name]==='function';}catch{return false;}}
async function call(storage,name,timeout){
 if(!supports(storage,name))return {status:'unsupported'};
 let timer;
 try{
  // Invoke synchronously before awaiting: persist() must be initiated by the
  // user's explicit click, not by a timer or a preceding estimate request.
  const method=storage[name];
  const promise=Promise.resolve(method.call(storage));
  return await Promise.race([
   promise.then(value=>({status:'ok',value}),()=>({status:'unavailable'})),
   new Promise(resolve=>{timer=setTimeout(()=>resolve({status:'timeout'}),timeout);})
  ]);
 }catch{return {status:'unavailable'};}finally{clearTimeout(timer);}
}
function quota(result){
 if(result.status!=='ok')return {status:result.status};
 const usage=result.value?.usage,limit=result.value?.quota;
 if(!Number.isFinite(usage)||usage<0||!Number.isFinite(limit)||limit<=0||usage>Number.MAX_SAFE_INTEGER||limit>Number.MAX_SAFE_INTEGER)return {status:'unavailable'};
 const remaining=Math.max(0,limit-usage);
 // Advisory only: estimates are origin-wide, padded/rounded by browsers,
 // change over time, and don't predict transaction success.
 return {status:'ok',usage,limit,remaining,low:remaining<16*MiB||usage/limit>=0.9};
}
function booleanResult(result){return result.status==='ok'?(typeof result.value==='boolean'?{status:result.value?'granted':'not-granted'}:{status:'unavailable'}):{status:result.status};}
async function inspect(storage,{timeout=2500}={}){
 const [p,e]=await Promise.all([call(storage,'persisted',timeout),call(storage,'estimate',timeout)]);
 return {persistence:booleanResult(p),quota:quota(e),canRequest:supports(storage,'persist')};
}
async function request(storage,{timeout=30000}={}){
 return booleanResult(await call(storage,'persist',timeout));
}
const api={manager,inspect,request};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeStorageHealth=api;
})(globalThis);
