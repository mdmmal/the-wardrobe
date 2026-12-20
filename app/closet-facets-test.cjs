/* Actual production projection/filter code in a pure VM; no DOM or real closet. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const W=require('./wardrobe-core'),C=require('./catalog'),O=W.construction,A=W.artPack;
const source=['model.js','domain.js','feedback-ui.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).map((s,i)=>i===3?s.split("document.addEventListener('click'")[0]:s).join('\n');
const base=W.demo(),photo=new Blob(['synthetic photo'],{type:'image/png'});
const g=(asset,id,extra={})=>({...base.find(x=>x.asset===asset),id,name:id,provenance:'owned',photo,contentVersion:'r-'+id,...extra});
const ref=id=>({id,version:C.version});
const shoeLink={packId:'a'.repeat(64),assetId:'f05-af1-white',assetVersion:1,poseId:A.POSE.id,referenceId:'F05',color:'white'};
const items=[
 g('tee','old-tee'), // legacy actual subtype absent, never inferred from art
 g('tee','linen-tee',{asset:null,color:'white',cut:'regular',details:{subtype:'tee',material:'linen'}}),
 g('tee','cotton-polo',{asset:null,color:'navy',cut:'relaxed',details:{subtype:'polo',material:'cotton'},available:false}),
 g('denim','blue-jeans',{asset:null,color:'denim',cut:'wide',details:{subtype:'jeans',material:'denim'}}),
 g('runner','ref-shoe',{asset:null,color:'white',cut:'regular',details:{subtype:'sneaker',material:'leather'},reference:ref('F05')}),
 g('runner','recorded-shoe',{asset:null,color:'white',cut:'regular',details:{subtype:'sneaker',model:'Nike Air Force 1 Low',material:'leather'}}),
 g('runner','case-shoe',{asset:null,color:'black',cut:'regular',details:{subtype:'sneaker',model:'  NIKE  AIR FORCE 1 LOW  '},available:false}),
 g('runner','historical-link',{asset:null,color:'white',cut:'regular',details:{subtype:'sneaker',model:'Nike Air Force 1 Low'},reference:ref('F05'),artLink:shoeLink}),
 g('runner','archived-shoe',{asset:null,color:'white',cut:'regular',archived:true,details:{subtype:'sneaker',model:'Different model'}}),
 g('cap','unknown-material',{asset:null,cut:'unknown',details:{subtype:'other',material:'other'}})
];
const data={...W.empty(),items};W.validate(data);
const expected=JSON.stringify(data);const ctx={Wardrobe:W,WardrobeCatalog:C,WardrobeMatcher:require('./matcher'),Blob,URL,assert,console,structuredClone,data,ART:{}};
vm.runInNewContext(source+`
 syncOwned(data);const w=work();
 const ids=(facets={},category='All',view='Active',search='')=>JSON.stringify(closetItems(w,view,category,search,facets).map(x=>x.id));
 assert.equal(ids({subtype:'tee',material:'linen',color:'white',availability:'available'}),'["linen-tee"]');
 assert.equal(ids({subtype:'polo',cut:'relaxed',availability:'unavailable'}),'["cotton-polo"]');
 assert.equal(ids({cut:'wide',material:'denim'},'bottom'),'["blue-jeans"]');
 assert.equal(ids({material:'other',cut:'not-recorded'}),'["unknown-material"]');
 assert.equal(ids({subtype:'not-recorded'},'top'),'["old-tee"]');
 assert.equal(ids({model:'model:nike air force 1 low'},'All'),'["recorded-shoe","case-shoe","historical-link"]');
 assert.equal(ids({model:'not-recorded'},'All'),'["ref-shoe"]');
 assert.equal(ids({mapping:'reference'}),'["ref-shoe"]');
 assert.equal(ids({mapping:'review'}),'["historical-link"]');
 assert.equal(ids({mapping:'mapped'}),'["old-tee"]');
 assert.equal(ids({mapping:'legacy'}),'["old-tee"]');
 assert.equal(ids({mapping:'unmapped',model:'model:nike air force 1 low'},'shoes'),'["recorded-shoe","case-shoe"]');
 assert.equal(ids({mapping:'not-mapped'},'shoes'),'["ref-shoe","recorded-shoe","case-shoe","historical-link"]');
 assert.equal(ids({model:'model:different model'},'shoes','Archived'),'["archived-shoe"]');
 assert.equal(ids({},'shoes','Active','Air Force').includes('ref-shoe'),true); // broad text can find reference, model facet cannot
 assert.equal(ids({subtype:'tee'},'top','Active','T-shirt'),'["linen-tee"]');
 assert.equal(ids({color:'black',material:'linen'}),'[]');
 const options=closetFacetOptions(w,'Active','All');
 assert.equal(options.model.filter(([v])=>v==='model:nike air force 1 low').length,1);
 assert(!options.model.some(([v])=>v==='model:different model'));
 assert(!closetFacetOptions(w,'Archived','All').availability);
 assert(!closetFacetOptions(w,'Active','top').model);
 assert(closetFacetOptions(w,'Active','top',{material:'wool'}).material.some(([v])=>v==='wool'));
 // Isolated in-memory registry fixture only, not an approved art package.
 const linked=w.items.find(g=>g.id==='historical-link'),i=linked.canonical;
 const index=new Map([[i.artLink.packId,{assets:{[i.artLink.assetId]:{slug:i.artLink.assetId,version:1,referenceCell:'F05',primaryColor:'white',modelTarget:'Nike Air Force 1 Low'}}}]]);
 assert.equal(closetMapping(linked,index),'registered');
 assert.equal(closetMapping({...linked,canonical:{...i,artLink:{...i.artLink,assetVersion:2}}},index),'review');
 assert.equal(closetMapping({...linked,canonical:{...i,cut:'wide'}},index),'registered'); // reference has no recorded cut to contradict
 assert.equal(closetMapping({...linked,canonical:{...i,details:{...i.details,subtype:'loafer'}}},index),'review');
 assert.equal(closetMapping({...linked,canonical:{...i,details:{...i.details,model:'Different model'}}},index),'review');
 state.closetFacets={subtype:'sneaker',model:'model:nike air force 1 low',color:'white'};
 chooseClosetCategory('top');assert.equal(JSON.stringify(state.closetFacets),'{"color":"white"}');
 resetClosetFilters();assert.equal(JSON.stringify(state.closetFacets),'{}');
 const html=closetPage();assert(html.includes('data-act="closetFilters"')&&html.includes('9 pieces'));
 state.mode='sample';assert(!closetPage().includes('data-act="closetFilters"'));
 console.log('PASS combined recorded-only closet facets: category/type/cut/material/color/availability/model/mapping, unrecorded and Other distinct, archived isolation, exact linked-art review, no model inferred from reference, no state mutation.');
`,ctx);
assert.equal(JSON.stringify(data),expected);assert(items.every(i=>i.photo===photo));
