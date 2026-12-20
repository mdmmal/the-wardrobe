// Research-only visual silhouette retrieval. No pixel-to-model/brand inference,
// confidence score, equivalence assignment or item metadata used for ranking.
// Geometry-only; material, construction, pattern and identity are unresolved.
import {SIDE} from './pin.mjs';
const GRID=48;
export function describeShape(assessment,w,h){
 if(!assessment?.ok||!assessment.mask||assessment.mask.length!==SIDE*SIDE||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Need accepted foreground mask and full photo aspect');
 const [l,t,r,b]=assessment.bounds;
 const ww=(r-l)*w/SIDE,hh=(b-t)*h/SIDE,scale=40/Math.max(ww,hh),dw=ww*scale,dh=hh*scale;
 const dx=(GRID-dw)/2,dy=(GRID-dh)/2,shape=new Uint8Array(GRID*GRID);
 for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){
  if(x+.5<dx||x+.5>=dx+dw||y+.5<dy||y+.5>=dy+dh)continue;
  const sx=Math.min(r-1,Math.max(l,Math.floor(l+(x+.5-dx)/dw*(r-l)))),sy=Math.min(b-1,Math.max(t,Math.floor(t+(y+.5-dy)/dh*(b-t))));
  shape[y*GRID+x]=assessment.mask[sy*SIDE+sx]>=.5?1:0;
 }
 return shape;
}
export function compareShape(a,b){
 if(a.length!==GRID*GRID||b.length!==GRID*GRID)throw Error('Invalid shape descriptor');
 let intersection=0,union=0;for(let i=0;i<a.length;i++){if(a[i]&&b[i])intersection++;if(a[i]||b[i])union++;}
 return intersection/Math.max(1,union);
}
export function rankShape(query,references){
 return references.map(({id,shape})=>({id,overlap:compareShape(query,shape)})).sort((a,b)=>b.overlap-a.overlap||a.id.localeCompare(b.id));
}
