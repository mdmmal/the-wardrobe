// A bounded experimental worker client. Never persists a wardrobe record.
export class ForegroundClient{
 constructor({timeout=30000}={}){this.timeout=timeout;this.seq=0;this.worker=null;this.pending=null;}
 cancel(reason='Cancelled'){
  const p=this.pending;this.pending=null;
  if(p){clearTimeout(p.timer);p.reject(Error(reason));}
  this.worker?.terminate();this.worker=null;
 }
 run(rgba,{allowPair=false}={}){
  if(!(rgba instanceof Uint8ClampedArray)||rgba.length!==320*320*4)return Promise.reject(Error('Invalid image'));
  if(this.pending)return Promise.reject(Error('Inference already running'));
  if(!this.worker){this.worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});}
  const id=++this.seq,worker=this.worker,copy=new Uint8ClampedArray(rgba);
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>this.cancel('Inference timed out'),this.timeout);
   this.pending={timer,reject};
   worker.onmessage=({data})=>{
    if(!this.pending||this.worker!==worker||data?.id!==id)return;
    clearTimeout(timer);this.pending=null;resolve(data);
   };
   worker.onerror=()=>this.cancel('Model unavailable on this browser');
   try{worker.postMessage({id,rgba:copy.buffer,allowPair},[copy.buffer]);}catch(e){this.cancel(e.message);}
  });
 }
}
