/* Local reversible framing. Only the display derivative changes; the caller
 * keeps the verified original blob, including its original encoding. */
(function(root){
'use strict';
const WIDTH=512,HEIGHT=640,PAD=26,CAP=2*1024*1024;
const initial=()=>({version:1,turn:0,edges:[0,0,0,0]}); // left, top, right, bottom, %
function validGeometry(v){
 return !!v&&v.version===1&&Number.isInteger(v.turn)&&v.turn>=0&&v.turn<4&&Array.isArray(v.edges)&&v.edges.length===4&&v.edges.every(n=>Number.isInteger(n)&&n>=0&&n<=90)&&v.edges[0]+v.edges[2]<=90&&v.edges[1]+v.edges[3]<=90;
}
const geometry=v=>({version:1,turn:v.turn,edges:[...v.edges]});
function validView(v,original){
 return v===undefined||validGeometry(v)&&Object.keys(v).sort().join(',')==='edges,image,turn,version'&&original instanceof Blob&&original.size>0&&v.image instanceof Blob&&v.image.type==='image/png'&&v.image.size>0&&v.image.size<=CAP;
}
function rotate(v,clockwise=true){
 if(!validGeometry(v))throw Error('Invalid framing.');
 const [l,t,r,b]=v.edges;
 return {...geometry(v),turn:(v.turn+(clockwise?1:3))%4,edges:clockwise?[b,l,t,r]:[t,r,b,l]};
}
function trim(v,i,value){
 if(!validGeometry(v)||!Number.isInteger(i)||i<0||i>3||!Number.isFinite(value))throw Error('Invalid framing.');
 const next=geometry(v);next.edges[i]=Math.max(0,Math.min(90-next.edges[(i+2)%4],Math.round(value)));return next;
}
function draw(canvas,image,v){
 if(!validGeometry(v))throw Error('Invalid framing.');
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(!w||!h)throw Error('Photo not decoded.');
 const rw=v.turn%2?h:w,rh=v.turn%2?w:h,[l,t,r,b]=v.edges;
 const x=rw*l/100,y=rh*t/100,cw=rw*(100-l-r)/100,ch=rh*(100-t-b)/100;
 const scale=Math.min((WIDTH-2*PAD)/cw,(HEIGHT-2*PAD)/ch),dx=(WIDTH-cw*scale)/2,dy=(HEIGHT-ch*scale)/2;
 canvas.width=WIDTH;canvas.height=HEIGHT;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo framing unavailable.');
 ctx.save();ctx.beginPath();ctx.rect(dx,dy,cw*scale,ch*scale);ctx.clip();
 ctx.translate(dx-x*scale,dy-y*scale);ctx.scale(scale,scale);
 if(v.turn===1){ctx.translate(h,0);ctx.rotate(Math.PI/2);}
 if(v.turn===2){ctx.translate(w,h);ctx.rotate(Math.PI);}
 if(v.turn===3){ctx.translate(0,w);ctx.rotate(-Math.PI/2);}
 ctx.drawImage(image,0,0,w,h);ctx.restore();
}
async function verifyImage(blob){
 if(!(blob instanceof Blob)||blob.type!=='image/png'||blob.size<24||blob.size>CAP)throw Error('Invalid prepared photo.');
 const b=new Uint8Array(await blob.slice(0,24).arrayBuffer()),d=new DataView(b.buffer);
 if(![137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82].every((n,i)=>b[i]===n)||d.getUint32(16)!==WIDTH||d.getUint32(20)!==HEIGHT)throw Error('Invalid prepared photo dimensions.');
 return blob;
}
const api={WIDTH,HEIGHT,CAP,initial,validGeometry,geometry,validView,rotate,trim,draw,verifyImage};
if(typeof module!=='undefined')module.exports=api;else root.WardrobePhotoPrep=api;
})(globalThis);
