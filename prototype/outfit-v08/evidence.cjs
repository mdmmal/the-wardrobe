const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path');
const qa=path.join(__dirname,'qa'),get=n=>loadImage(path.join(qa,n+'.png'));
(async()=>{
 const c=createCanvas(1440,1240),ctx=c.getContext('2d');ctx.fillStyle='#f5f2e9';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#232821';ctx.font='37px Georgia';ctx.fillText('The Wardrobe — same mannequin, independent layers',38,55);
 ctx.font='18px sans-serif';ctx.fillStyle='#5b6257';ctx.fillText('Rendered proof · olive canvas jacket + washed black cap · two footwear options',38,88);
 const panels=[['runner-0-0-light','Base outfit'],['runner-1-0-light','Jacket added'],['runner-1-1-light','Cap added'],['loafer-1-1-light','Shoes swapped']];
 for(let i=0;i<panels.length;i++){const [file,title]=panels[i],im=await get(file),left=28+i*354;ctx.drawImage(im,left,118,350,559);ctx.fillStyle='#232821';ctx.font='23px Georgia';ctx.textAlign='center';ctx.fillText(title,left+175,718)}
 ctx.textAlign='start';ctx.strokeStyle='#d5d1c8';ctx.beginPath();ctx.moveTo(35,747);ctx.lineTo(1405,747);ctx.stroke();
 const before=await get('jacket-before-mask'),after=await get('runner-1-1-light');
 const close=[['Headwear',after,[375,20,240,230]],['Open collar & inner tee',after,[350,226,292,255]],['Cuff & hand',after,[214,685,147,295]],['Right inner arm · corrected',after,[622,610,96,200]]];
 for(let i=0;i<close.length;i++){const [title,im,[x,y,w,h]]=close[i],left=28+i*354;ctx.fillStyle='#232821';ctx.font='18px sans-serif';ctx.fillText(title,left+12,785);ctx.fillStyle='#e7e4db';ctx.fillRect(left,802,330,392);const scale=Math.min(330/w,392/h);ctx.drawImage(im,x,y,w,h,left+(330-w*scale)/2,802+(392-h*scale)/2,w*scale,h*scale)}
 fs.writeFileSync(path.join(qa,'Wardrobe-Layering-Comparison.png'),c.toBuffer('image/png'));
 const t=createCanvas(1340,1160),r=t.getContext('2d');r.fillStyle='#f5f2e9';r.fillRect(0,0,t.width,t.height);r.fillStyle='#232821';r.font='30px Georgia';r.fillText('All eight complete candidates · inspected combinations',20,43);
 for(let [i,shoe] of ['runner','loafer'].entries())for(let [j,[outer,cap]] of [[0,0],[0,1],[1,0],[1,1]].entries()){const im=await get([shoe,outer,cap,'light'].join('-'));const x=10+j*330,y=75+i*530;r.drawImage(im,x+15,y,300,479);r.font='15px sans-serif';r.fillText(shoe+' · '+(outer?'jacket':'tee')+' · '+(cap?'cap':'no cap'),x+26,y+503)}
 fs.writeFileSync(path.join(qa,'all-eight-light.png'),t.toBuffer('image/png'));
 const q=createCanvas(1340,1160),qx=q.getContext('2d');qx.fillStyle='#343730';qx.fillRect(0,0,q.width,q.height);qx.fillStyle='#f5f2e9';qx.font='30px Georgia';qx.fillText('Same eight combinations · dark backdrop',20,43);for(let [i,shoe] of ['runner','loafer'].entries())for(let [j,[outer,cap]] of [[0,0],[0,1],[1,0],[1,1]].entries()){const im=await get([shoe,outer,cap,'dark'].join('-'));const x=10+j*330,y=75+i*530;qx.drawImage(im,x+15,y,300,479);qx.font='15px sans-serif';qx.fillText(shoe+' · '+(outer?'jacket':'tee')+' · '+(cap?'cap':'no cap'),x+26,y+503)}fs.writeFileSync(path.join(qa,'all-eight-dark.png'),q.toBuffer('image/png'));
 const e=createCanvas(850,500),ex=e.getContext('2d');ex.fillStyle='#f5f2e9';ex.fillRect(0,0,850,500);ex.font='22px sans-serif';ex.fillStyle='#232821';ex.fillText('Uncorrected',20,32);ex.fillText('Corrected: local contact mask',440,32);for(const [k,im] of [before,after].entries()){ex.drawImage(im,612,602,110,161,k*420+20,55,400,400)}fs.writeFileSync(path.join(qa,'jacket-mask-before-after.png'),e.toBuffer('image/png'));
})();
