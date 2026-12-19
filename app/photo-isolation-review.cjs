/* Reproduce candidate coverage and contact sheet from the existing synthetic
 * reference boards. Output is diagnostic only, never production art. */
const fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const F=require('./photo-prep'),catalog=require('./reference-catalog.json');
(async()=>{
 const output=process.argv[2];if(!output)throw Error('Provide a diagnostic output directory outside tracked source.');
 fs.mkdirSync(output,{recursive:true});
 const stats={};
 const cellW=280,cellH=210,cols=4;
 const grouped=Object.groupBy(catalog.entries,r=>r.board);
 for(const [board,entries] of Object.entries(grouped)){
  const source=await loadImage(path.join(__dirname,'../docs/asset-sheets/art',board));
  const sheet=createCanvas(cols*cellW,Math.ceil(entries.length/cols)*cellH),s=sheet.getContext('2d'),results=[];
  s.fillStyle='#e1e1e1';s.fillRect(0,0,sheet.width,sheet.height);s.font='12px sans-serif';
  for(let i=0;i<entries.length;i++){
   const entry=entries[i],col=(entry.cell-1)%4,row=Math.floor((entry.cell-1)/4);
   const x=Math.round(col*source.width/4),y=Math.round(row*source.height/entry.rows),
    w=Math.round((col+1)*source.width/4)-x,h=Math.round((row+1)*source.height/entry.rows)-y;
   const tile=createCanvas(w,h);tile.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);
   const frame=createCanvas(F.WIDTH,F.HEIGHT);F.draw(frame,tile,F.initial());
   const result=F.isolate(frame,createCanvas(1,1));
   const xx=i%cols*cellW,yy=Math.floor(i/cols)*cellH;
   s.fillStyle='#e1e1e1';s.fillRect(xx,yy,cellW,cellH);
   s.fillStyle='#fff';s.fillRect(xx+4,yy+19,130,170);s.fillStyle='#98a6ac';s.fillRect(xx+140,yy+19,130,170);
   const scale=Math.min(130/w,170/h);s.drawImage(tile,xx+4+(130-w*scale)/2,yy+19+(170-h*scale)/2,w*scale,h*scale);
   if(result.ok)s.drawImage(frame,xx+140+1,yy+20,128,160);
   s.fillStyle='#222';s.fillText(entry.id+' '+(result.ok?'Candidate':'Declined'),xx+4,yy+14);
   if(!result.ok)s.fillText('Keep original',xx+148,yy+104);
   results.push({id:entry.id,status:result.ok?'candidate':'declined',reason:result.reason||null});
  }
  fs.writeFileSync(path.join(output,board.replace('.webp','-review.png')),sheet.toBuffer('image/png'));
  stats[board]={candidate:results.filter(r=>r.status==='candidate').length,total:results.length,cases:results};
  console.log(board,stats[board].candidate+'/'+entries.length+' candidates (not correctness)');
 }
 fs.writeFileSync(path.join(output,'candidate-results.json'),JSON.stringify(stats,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
