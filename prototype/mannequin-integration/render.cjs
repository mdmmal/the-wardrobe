// Standalone composition harness; no app imports.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=__dirname,m=require('./manifest.json'), [W,H]=m.pose.canvas;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function openPack(){
 const files={},decode=async(p,hash)=>{const bytes=fs.readFileSync(path.join(root,p));assert.equal(sha(bytes),hash,p);return loadImage(path.join(root,p))};
 const master=await decode(m.pose.path,m.pose.sha256);assert.deepEqual([master.width,master.height],[W,H]);
 for(const [id,p] of Object.entries(m.parts)){assert(p.x>=0&&p.y>=0&&p.x+p.width<=W&&p.y+p.height<=H,id);const im=await decode(p.path,p.sha256);assert.deepEqual([im.width,im.height],[p.width,p.height],id);files[id]=im}
 return {master,files};
}
function composeCase(pack,selected){
 const c=createCanvas(W,H),k=c.getContext('2d'),body=createCanvas(W,H),b=body.getContext('2d');
 function draw(target,id,op){const p=m.parts[id];if(!p||!pack.files[id])throw Error('Unknown part '+id);target.globalCompositeOperation=op;target.drawImage(pack.files[id],p.x,p.y);target.globalCompositeOperation='source-over'}
 for(const x of selected.ops){
 if(x.op==='master'||x.op==='masterMasked'){b.clearRect(0,0,W,H);b.drawImage(pack.master,0,0);for(const id of x.masks|| (x.mask?[x.mask]:[]))draw(b,id,'destination-out');k.drawImage(body,0,0)}
 else draw(k,x.part,x.op)
 }return c
}
function compose(pack,key){const selected=m.cases[key];if(!selected)throw Error('Unsupported case: '+key);return composeCase(pack,selected)}
function backdrop(c,color='#e8e3d8'){const out=createCanvas(W,H),k=out.getContext('2d');k.fillStyle=color;k.fillRect(0,0,W,H);k.drawImage(c,0,0);return out}
module.exports={openPack,compose,composeCase,backdrop,m};
if(require.main===module)(async()=>{const pack=await openPack();const key=process.argv[2];for(const id of key?[key]:Object.keys(m.cases)){const c=backdrop(compose(pack,id));fs.writeFileSync(path.join(root,'evidence',id+'.png'),c.toBuffer('image/png'))}})().catch(e=>{console.error(e);process.exit(1)});
