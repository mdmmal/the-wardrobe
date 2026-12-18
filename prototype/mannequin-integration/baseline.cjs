const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../outfit-v09'), c=require(root+'/manifest.json'),{makeRenderer}=require(root+'/render.js');
(async()=>{const images={};for(const [k,v] of Object.entries({master:c.master,tee:c.tee.asset,denim:c.denim.asset,runner:c.shoes.runner.asset,loafer:c.shoes.loafer.asset,contactSource:c.contactSource}))images[k]=await loadImage(root+'/assets/'+v.file);
const r=makeRenderer({canvas:createCanvas,Path2D,images,config:c});
const target=createCanvas(...c.canvas),p=path.join(__dirname,'evidence');fs.mkdirSync(p,{recursive:true});
for(const shoe of ['runner','loafer'])for(const jacket of [false,true])for(const cap of [false,true]){
const id=[shoe,+jacket,+cap].join('-');r(target,{tee:true,denim:true,shoe,jacket,cap},{background:'#e8e3d8'});fs.writeFileSync(p+'/baseline-'+id+'.png',target.toBuffer('image/png'));}
})().catch(e=>{console.error(e);process.exit(1)});
