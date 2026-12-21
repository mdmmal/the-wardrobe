/* One bounded local preparation operation. Never edits the source, draft,
 * persisted garment or model download. The caller owns the review canvases.
 * Independent checks are guardrails, not garment recognition/confidence. */
(function(root){
'use strict';
const blocked=q=>!q||!['clear','review'].includes(q.state);
function release(candidate){
 for(const key of ['frame','review'])if(candidate?.[key])candidate[key].width=candidate[key].height=1;
}
function validatePreview(candidate,sourceQuality,quality,makeCanvas,role,prep){
 const {frame,review}=candidate||{};
 if(!frame||!review||frame===review||frame.width!==prep.WIDTH||frame.height!==prep.HEIGHT||review.width!==frame.width||review.height!==frame.height)return 'Prepared image or review dimensions are invalid.';
 // Verify alpha actually represents a bounded transparent foreground. Check
 // output raster independently from the learned mask and source crop.
 const w=frame.width,h=frame.height,rgba=frame.getContext('2d').getImageData(0,0,w,h).data;
 let visible=0,edge=0,opaque=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=rgba[(y*w+x)*4+3];if(a<32)continue;
  visible++;if(a>=224)opaque++;
  if(x<4||x>=w-4||y<4||y>=h-4)edge++;
 }
 if(visible/(w*h)<.035||visible/(w*h)>.85||opaque/Math.max(1,visible)<.80||edge)return 'The prepared foreground is empty, incomplete or too close to an edge.';
 const assessed=quality.fromImage(frame,makeCanvas,undefined,{pair:role==='shoes'});
 if(blocked(assessed))return assessed?.message||'Could not verify the prepared foreground.';
 if(role==='shoes'&&sourceQuality.paired&&!assessed.paired)return 'Both shoes could not be verified in the prepared foreground.';
 return null;
}
// Compare clear independent contrasting/alpha evidence against the
// normalized learned foreground envelope BEFORE recentering and scaling.
// Limits detect large disagreements, not subtle edge/fabric correctness.
function disagrees(source,assessment){
 if(source.state!=='clear'||!source.evidence)return false;
 const {bounds:b,fraction}=source.evidence,box=assessment.bounds,area=assessment.area;
 if(!Array.isArray(box)||box.length!==4||!box.every(n=>Number.isInteger(n)&&n>=0&&n<=320)||box[0]>=box[2]||box[1]>=box[3]||!Number.isFinite(area)||area<=0||area>1)return true;
 const m=box.map(n=>n/320),width=b[2]-b[0],height=b[3]-b[1],dx=Math.max(.055,width*.12),dy=Math.max(.055,height*.12);
 const missing=m[0]-b[0]>dx||m[1]-b[1]>dy||b[2]-m[2]>dx||b[3]-m[3]>dy||area<fraction*.68;
 const excess=area>fraction*1.55&&(b[0]-m[0]>dx||b[1]-m[1]>dy||m[2]-b[2]>dx||m[3]-b[3]>dy);
 return missing||excess;
}
async function run({image,view,role,prep,quality,makeCanvas,probe,active=()=>true}){
 const no=(reason,extra={})=>({ok:false,reason,...extra});
 if(!active())return no('Preparation cancelled.',{cancelled:true});
 if(!prep.validGeometry(view)||view.background)return no('Keep the background before preparing again.');
 const geometry=prep.geometry(view),source=quality.fromImage(image,makeCanvas,geometry,{pair:role==='shoes'||role==='accessory'});
 if(blocked(source))return no(source?.message||'Could not check the source photo.',{sourceBlocked:true});
 let learned;
 try{learned=await probe(image,geometry,role==='shoes');}
 catch{learned={available:false};}
 if(!active())return no('Preparation cancelled.',{cancelled:true});
 let candidate,method,refinedPixels=0;
 try{
  if(learned?.available){
   const assessment=learned.assessment;
   if(!assessment||typeof assessment.ok!=='boolean')return no('The model did not return a valid assessment.');
   if(assessment.ok){
    if(disagrees(source,assessment)){
     candidate=prep.automaticPlainCandidate(image,geometry,role,makeCanvas);
     if(!candidate.ok)return no('The detected boundary disagrees with clear source evidence, and the local alternative declined.');
     method=prep.BACKGROUND;
    }else{
     candidate=learned.preview();method=prep.LEARNED;refinedPixels=assessment.refinedPixels||0;
    }
   }else{
    candidate=prep.automaticPlainFallback(image,geometry,role,assessment.reason,makeCanvas);
    if(!candidate.ok)return no(assessment.reason+(candidate.attempted?' · local alternate also declined.':'.'));
    method=prep.BACKGROUND;
   }
  }else{
   // Never download a model or upload a photo automatically. Without the
   // model, only attempt isolation when source checks found clear foreground.
   if(source.state!=='clear')return no('No local model is ready, and the photo boundary needs review. Use the crop controls or retake.');
   candidate=prep.automaticPlainCandidate(image,geometry,role,makeCanvas);
   if(!candidate.ok)return no('The local plain-background method could not safely isolate this item. Adjust framing or retake.');
   method=prep.BACKGROUND;
  }
  if(!active()){release(candidate);return no('Preparation cancelled.',{cancelled:true});}
  const problem=validatePreview(candidate,source,quality,makeCanvas,role,prep);
  if(problem){release(candidate);return no(problem,{outputBlocked:true});}
  return {ok:true,method,geometry,frame:candidate.frame,review:candidate.review,refinedPixels,sourceQuality:source.state};
 }catch{release(candidate);return no('Could not verify or render the prepared photo.');}
}
const api={run,release,validatePreview};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeAutoPrep=api;
})(globalThis);
