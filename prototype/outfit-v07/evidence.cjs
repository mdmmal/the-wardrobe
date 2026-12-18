const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path');
const qa=path.join(__dirname,'qa'),get=n=>loadImage(path.join(qa,n+'.png'));
(async()=>{
 const c=createCanvas(1120,1100),ctx=c.getContext('2d');ctx.fillStyle='#f5f2e9';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#232821';ctx.font='34px Georgia';ctx.fillText('The Wardrobe — one outfit, two shoe options',36,52);
 ctx.font='17px sans-serif';ctx.fillStyle='#5b6257';ctx.fillText('Fixed mannequin • independent tee, denim and interchangeable footwear',36,81);
 const pairs=[['full-light','Retro runner','Cream / gray'],['full-loafers-light','Penny loafer','Espresso leather']];
 for(let i=0;i<2;i++){const [file,title,sub]=pairs[i],img=await get(file),x=36+i*540;ctx.drawImage(img,x+20,105,480,767);ctx.fillStyle='#232821';ctx.font='24px Georgia';ctx.fillText(title,x+20,906);ctx.font='15px sans-serif';ctx.fillStyle='#5b6257';ctx.fillText(sub,x+20,930);ctx.drawImage(img,280,1430,430,141,x+48,948,430,141)}
 ctx.strokeStyle='#d4d3c9';ctx.beginPath();ctx.moveTo(560,106);ctx.lineTo(560,1082);ctx.stroke();
 fs.writeFileSync(path.join(qa,'Wardrobe-Outfit-Swap-Comparison.png'),c.toBuffer('image/png'));
 const k=createCanvas(960,630),r=k.getContext('2d');r.fillStyle='#f5f2e9';r.fillRect(0,0,960,630);r.fillStyle='#232821';r.font='26px sans-serif';r.fillText('Foot registration — before and after',26,36);r.font='17px sans-serif';r.fillText('Uncorrected native placement',26,74);r.fillText('Calibrated per-foot offsets',490,74);
 for(let [i,name] of ['runner','loafer'].entries()){let row=i*250+100;let bad=await get(name+'-uncalibrated-light'),good=await get(name==='runner'?'full-light':'full-loafers-light');for(let [j,img] of [bad,good].entries()){r.drawImage(img,270,1360,450,225,20+j*465,row,450,225)}}
 fs.writeFileSync(path.join(qa,'registration-before-after.png'),k.toBuffer('image/png'));
 const z=createCanvas(900,230),zz=z.getContext('2d');for(let [i,n] of ['full-light','full-loafers-light'].entries()){let img=await get(n);zz.drawImage(img,270,1360,450,225,i*450,0,450,225)}fs.writeFileSync(path.join(qa,'contact-both-shoes.png'),z.toBuffer('image/png'));
})();
