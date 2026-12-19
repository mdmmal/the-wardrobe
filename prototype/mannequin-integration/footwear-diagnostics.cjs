const {openPack,compose,composeCase,backdrop,m}=require('./render.cjs'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const pack=await openPack();
 for(const [caseId,clean,old,label] of [
  ['contact-f14-gathered','s11-nylon-neutral-contact-v1','s11-nylon-front-v1','nylon'],
  ['contact-f14-track','s10-track-neutral-contact-v1','s10-track-v1','track']
 ]){
  const before=JSON.parse(JSON.stringify(m.cases[caseId]));for(const op of before.ops)if(op.part===clean)op.part=old;
  for(const [name,canvas] of [['before',composeCase(pack,before)],['after',compose(pack,caseId)]])fs.writeFileSync(path.join(__dirname,'evidence','footwear-'+label+'-'+name+'.png'),backdrop(canvas).toBuffer('image/png'));
 }
})().catch(e=>{console.error(e);process.exit(1)});
