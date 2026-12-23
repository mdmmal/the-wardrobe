const el=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const attr=esc;
const icons={
 spark:'<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',shirt:'<path d="M8 3L3 6 2 11l5 2 1-3v11h8V10l1 3 5-2-1-5-5-3-4 4z"/>',bag:'<path d="M4 8h16l1 13H3zM8 8V6a4 4 0 018 0v2"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',down:'<path d="m6 9 6 6 6-6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 017.5-2"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',rotate:'<path d="M20 10a8 8 0 10-1 8M20 4v7h-7"/>',camera:'<path d="M3 6h5l1-3h6l1 3h5v15H3z"/><circle cx="12" cy="13" r="4"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H4v13h2"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.2"/>'};
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(icons[n]||icons.info)+'</svg>';
function btn(label,act,args='',cls='btn',icon='',extra=''){return '<button type="button" class="'+cls+'" data-act="'+act+'" data-val="'+attr(args)+'" '+extra+'>'+(icon?ico(icon):'')+esc(label)+'</button>'}
function art(g,extra='',presentation=''){
 if(!g)return '<div class="art '+extra+'">'+ico('plus')+'</div>';
 const photo=photoUrl(g.photoView?.image||g.photo),src=photo||ART[g.art],cutout=!!(presentation&&photo&&g.photoView?.background);
 const display=presentation?' presentation-art'+(cutout?' presentation-cutout':photo?' presentation-framed':''):'';
 return '<div class="art '+extra+display+'"'+(presentation?' data-presentation-context="'+attr(presentation)+'" data-presentation-role="'+attr(extra||g.role)+'"':'')+'>'+(src?'<img class="'+(g.photo?(g.photoView?'photo prepared-photo':'photo'):'')+'" src="'+attr(src)+'" alt="'+attr(g.name+(g.photoView?.background?' · prepared cutout':g.photoView?' · framed photo':''))+'"'+(g.photoView?' data-original-src="'+attr(photoUrl(g.photo))+'"':'')+(cutout?' data-presentation-cutout="true"':'')+' decoding="async">':'<span class="swatch-placeholder" style="background:'+ (colors[g.color]||colors.Other)+'"></span>')+'</div>';
}
function inSnapshot(s,id){return s.pieces.find(x=>x.id===id)}
function layout(o,lookup,editorial=false){
 const image=(r)=>{const g=lookup(o[r]);let html=art(g,r+(o[r]?'':' none'),editorial?'layout':'');if(g?.source==='own'&&!g.photo)html=html.replace('</div>','<span class="art-provenance">'+(g.art?'Illustrated equivalent':'Photo missing')+'</span></div>');return html;};
 if(extraSlots.some(r=>o[r]))return '<div class="expanded-layout'+(editorial?' editorial-layout':'')+'" aria-label="All selected garments">'+(editorial?['top','bottom','layer','midlayer','shoes','bag','accessory','belt','tie','socks','eyewear','watch','headwear']:slots).filter(r=>o[r]).map(r=>'<div class="layout-piece">'+image(r)+'<span class="caption">'+esc(slotName[r])+'</span></div>').join('')+'</div>';
 return '<div class="flatlay'+(!o.layer?' no-layer':'')+(editorial?' editorial-layout':'')+'">'+roles.map(image).join('')+'</div>';
}
function getWornPhoto(w){
 if(state.mode==='own')return matchingOwnedWornPhoto(w);
 return w.worn.find(x=>x.key===currentLookKey(w)&&x.photo)?.photo||null;
}
function labelMode(){return state.mode==='sample'?'Example studio':'My closet'}
function header(){if(state.form)return '<div class="brand">The Wardrobe<span>.</span></div><span class="workspace">My closet</span>';return '<div class="brand">The Wardrobe<span>.</span></div><div class="row">'+btn(labelMode(),'workspace','','workspace','down','aria-label="Change workspace"')+btn('','settings','','iconbtn','more','aria-label="Settings and backup"')+'</div>'}
function nav(){return ['Style','Closet','Shop','Looks'].map((t,i)=>btn(t,'nav',t,'', ['spark','shirt','bag','bookmark'][i],state.tab===t?'aria-current="page"':'')).join('')}
function mannequinImage(k,cls='figure',alt='Illustrated approximation of the selected outfit'){
 if(k?.startsWith('pack:'))return '<div class="pack-figure" role="status" data-art-pack-key="'+attr(k)+'" data-image-class="'+attr(cls)+'" data-image-alt="'+attr(alt)+'" data-render-mode="idle">Preparing illustration…</div>';
 return '<img class="'+cls+'" src="'+ART[k]+'" alt="'+attr(alt)+'" data-mannequin-key="'+attr(k)+'" data-render-mode="fallback">';
}
function visual(w){
 const k=imageKey(w.outfit,state.mode,w), isEmpty=slots.every(r=>!w.outfit[r]), note=state.mode==='sample'?'Illustrated example':w.match?.status==='suggested'?'Suggested from your closet':'Manual draft';
 if(w.requestMissing){
  const anchor=w.locked.length?getItem(w.outfit[w.locked[0]],w):null;
  return '<div class="empty-visual">'+(anchor?art(anchor):ico('info'))+'<h2>No supported outfit found</h2><p class="sub">'+(state.mode==='sample'?'The example combinations don’t match your request and locked pieces.':esc(w.match?.reason||'The limited rule checks did not find a supported combination. You can style manually.'))+'</p><p class="caption">'+(anchor?'Still locked: '+esc(anchor.name)+'.':'Your draft is unchanged.')+'</p></div>'
 }
 if(isEmpty)return '<div class="empty-visual">'+ico('shirt')+'<h2>'+ (work().items.some(g=>g.available!==false)?'Start with a piece':work().items.length?'No available pieces':'Your closet starts here.')+'</h2><p class="sub">'+(work().items.some(g=>g.available!==false)?'Choose something you want to wear.':work().items.length?'Make a garment available in Closet, or add another.':'Add a few real garments, then assemble your first outfit.')+'</p>'+(work().items.some(g=>g.available!==false)?btn('Choose a piece','anchor','','btn primary','plus'):work().items.length?btn('Open closet','nav','Closet','btn primary','arrow'):btn('Add a garment','add','','btn primary','plus'))+'</div>';
 let media='';
 if(w.view==='Mannequin'){
  media=k?mannequinImage(k):'<div class="empty-visual">'+ico('info')+'<h2>Illustration unavailable</h2><p class="sub">Your outfit is unchanged. This combination has no supported illustration.</p>'+btn('See layout','view','Layout','btn primary','arrow')+'</div>';
 }else if(w.view==='Worn'){
  const photo=getWornPhoto(w);
  media=photo?'<img class="worn-photo" src="'+attr(photoUrl(photo))+'" alt="Your actual worn outfit photo">':'<div class="empty-visual">'+ico('photo')+'<h2>No worn photo yet</h2><p class="sub">'+(state.mode==='sample'?'This is an example, not a photo of you.':'Mark this look worn, then attach your own photo if you have one.')+'</p>'+btn('See layout','view','Layout','btn','arrow')+'</div>';
 }else media=layout(w.outfit,id=>getItem(id,w),state.mode==='own');
 return '<div class="media-note">'+(w.view==='Mannequin'&&k?'Illustrated approximation':w.view==='Worn'&&getWornPhoto(w)?'Actual worn photo':note)+'</div>'+ (complete(w.outfit)&&!draftIssues(w).hard.length?btn('','save','','iconbtn save','bookmark','aria-label="'+(w.saved.some(x=>x.key===currentLookKey(w))?'Remove saved look':'Save look')+'" aria-pressed="'+w.saved.some(x=>x.key===currentLookKey(w))+'"'):'')+media
}
function pieceButton(w,r){
 const g=getItem(w.outfit[r],w),locked=w.locked.includes(r),name=r==='layer'&&state.mode==='own'?'Outer':roles.includes(r)?roleName[r]:slotName[r];
 return '<button class="piece '+(!g?'empty ':'')+(locked?'lock':'')+'" data-act="piece" data-val="'+r+'" aria-label="'+attr(name+': '+(g?g.name:'empty')+(locked?', locked':'')+'; choose or lock')+'">'+art(g).replace('</div>',(locked?'<span class="lockglyph">'+ico('lock')+'</span>':'')+'</div>')+'<span>'+esc(name)+'</span></button>';
}
function stylePage(){
 const w=work(),own=state.mode==='own',issues=own?draftIssues(w):{hard:[],notes:[]},canWear=complete(w.outfit)&&!w.requestMissing&&!issues.hard.length,hasItems=w.items.some(g=>g.available!==false),extras=own?extraSlots.filter(r=>w.outfit[r]):[],expanded=w.view==='Layout'&&extras.length&&!w.requestMissing;
 return '<h1 class="sr-only">Style</h1><section class="stage'+(expanded?' expanded-stage':'')+'" aria-label="Outfit preview"><div class="stage-head">'+btn(w.intent,'intent','','intent','', 'aria-label="Choose occasion: '+attr(w.intent)+'"')+'<span style="margin-left:-7px;pointer-events:none">'+ico('down')+'</span>'+btn('Start with a piece','anchor','','chip','plus')+'</div><div class="visual">'+visual(w)+'</div></section><div class="views" role="group" aria-label="Outfit presentation">'+['Layout','Mannequin','Worn'].map(v=>btn(v,'view',v,'','', 'aria-pressed="'+(w.view===v)+'"'+(w.requestMissing?' disabled':''))).join('')+'</div><div class="piece-box"><div class="row between piece-head"><h3>The pieces</h3>'+btn(w.requestMissing?'What happened?':'Why this look?','why','','textbtn','arrow')+'</div><div class="pieces">'+roles.map(r=>pieceButton(w,r)).join('')+'</div>'+
 (own?(extras.length?'<div class="pieces extra-pieces">'+extras.map(r=>pieceButton(w,r)).join('')+'</div>':'')+(w.constructionNotice?'<p class="caption" role="status">'+esc(w.constructionNotice)+'</p>':'')+issues.hard.map(x=>'<p class="error" role="alert">'+esc(x)+'</p>').join(''):'')+'</div>'+
 '<div class="actionline">'+btn(w.requestMissing?'Change request':state.mode==='sample'||w.match?.status==='suggested'?'Try another':'Find outfit',w.requestMissing?'intent':'another','','btn',w.requestMissing?'':'rotate',hasItems?'':'disabled')+btn(w.requestMissing?'Build manually':complete(w.outfit)?'Wear this':'Build manually',w.requestMissing||!complete(w.outfit)?'manual':'wear','','btn primary',canWear?'check':'plus',issues.hard.length&&!w.requestMissing?'disabled':'')+'</div>'+(w.requestMissing?'':w.match?.status==='suggested'?'<p class="statusline">Rule-checked suggestion'+(w.match.recipeName?' · '+esc(w.match.recipeName):'')+' · try it on</p>':w.manual&&complete(w.outfit)?'<p class="statusline">Manually assembled · not a validated recommendation</p>':'')+
 (own?'<div class="piece-box"><div class="construction-controls">'+'<div class="row between wrap"><div class="stack" style="gap:2px"><span class="strong">'+(w.tuck==='unspecified'?'Styling details':esc(tuckLabel[w.tuck])+' top')+'</span>'+(extras.length?'<span class="caption">'+extras.length+' additional '+(extras.length===1?'piece':'pieces')+'</span>':'')+'</div>'+btn('Style details','construction','','btn','plus')+'</div>'+issues.notes.map(x=>'<p class="caption">'+esc(x)+'</p>').join('')+(complete(w.outfit)&&!imageKey(w.outfit,'own',w)&&w.view==='Layout'?'<p class="caption">Mannequin unavailable for this exact look. Layout preserves all selected pieces.</p>':'')+'</div></div>':'')+(own?ratingControl(w):'');
}
function constructionSheet(){
 if(state.mode!=='own')return;
 const w=work(),issues=draftIssues(w);
 openSheet('Style details','<p class="sub">These choices belong to this outfit, not to the garments. Layout shows your photos (framed if prepared); unsupported styling does not generate a mannequin.</p><h3>Top presentation</h3><div class="segment tuck-segment" role="group" aria-label="Top tuck">'+O.tuckValues.map(v=>btn(tuckLabel[v],'setTuck',v,'','','aria-pressed="'+(w.tuck===v)+'"'+(!w.outfit.top&&v!=='unspecified'?' disabled':''))).join('')+'</div>'+
 (!w.outfit.top?'<p class="caption">Choose a top to set its tuck.</p>':'')+ '<h3>Layers and accessories</h3>'+
 extraSlots.map(r=>{const g=getItem(w.outfit[r],w);return '<div class="row between construction-row"><div class="stack" style="gap:3px"><strong>'+esc(slotName[r])+'</strong><span class="caption">'+esc(g?g.name+(w.locked.includes(r)?' · locked':''):'Not selected')+'</span></div>'+btn(g?'Change':'Add','piece',r,'btn',g?'arrow':'plus','aria-label="'+attr((g?'Change ':'Add ')+slotName[r].toLowerCase())+'"')+'</div>';}).join('')+
 (w.constructionNotice?'<p class="error" role="status">'+esc(w.constructionNotice)+'</p>':'')+[...issues.hard,...issues.notes].map(x=>'<p class="caption">'+esc(x)+'</p>').join('')+btn('Clear outfit','clearDraft','','btn danger','rotate')+btn('Done','close','','btn primary','check'));
}
function closetPage(){
 const w=work(),own=state.mode==='own',archived=own&&state.closetView==='Archived',list=archived?w.archived:w.items,facets=own?state.closetFacets:{},count=Object.keys(facets).length,items=closetItems(w,archived?'Archived':'Active',state.filter,state.search,facets);
 return '<section class="page"><div class="page-head"><div class="row between"><h1 class="serif">Closet</h1>'+btn('Add piece','add','','btn primary','plus')+'</div><p class="sub">'+(own?w.items.length+' active · '+w.items.filter(g=>g.available).length+' available':w.items.length+' illustrated sample pieces · not owned')+'</p></div>'+
 (own?'<div class="pad"><div class="segment" role="group" aria-label="Closet collection">'+btn('Active','closetView','Active','','','aria-pressed="'+!archived+'"')+btn('Archived ('+w.archived.length+')','closetView','Archived','','','aria-pressed="'+archived+'"')+'</div></div>':'')+
 (list.length?'<div class="pad stack"><input class="search" id="search" type="search" aria-label="Search closet" placeholder="Search closet" value="'+attr(state.search)+'"><div class="chips" role="group" aria-label="Garment categories">'+['All',...roles].map(r=>btn(r==='All'?'All':roleName[r],'filter',r,'chip','', 'aria-pressed="'+(state.filter===r)+'"')).join('')+'</div>'+(own?'<div class="row between wrap">'+btn('Filters'+(count?' ('+count+')':''),'closetFilters','','btn','down','aria-haspopup="dialog"')+'<span class="caption" role="status">'+items.length+' '+(items.length===1?'piece':'pieces')+'</span></div>'+(count?'<div class="row between wrap"><span class="caption">'+esc(Object.entries(facets).map(([k,v])=>closetFacetLabel(k,v,items.find(g=>closetFacetValue(g,k)===v))).join(' · '))+'</span>'+btn('Clear filters','clearClosetFilters','','textbtn')+'</div>':''):'')+'<div class="grid">'+items.map(g=>'<button class="tile" data-act="item" data-val="'+attr(g.id)+'">'+art(g,'',own?'closet':'')+'<span class="name">'+esc(g.name)+'</span><span class="sub">'+esc(g.color+(g.fit?' · '+g.fit:''))+'</span>'+(own&&(!g.available||g.archived)?'<span class="caption">'+(g.archived?'Archived':'Unavailable')+'</span>':'')+(own&&facets.mapping?'<span class="caption">'+esc(closetMappingLabels[closetMapping(g)])+'</span>':'')+'</button>').join('')+'</div>'+(!items.length?'<p class="sub">No pieces match. Adjust your search or filters.</p>'+(count?'':btn('Clear filters','clearClosetFilters','','btn')):'')+'</div>':'<div class="empty-page">'+ico('shirt')+'<h2>'+(archived?'Nothing archived.':'Nothing in your active closet yet.')+'</h2><p class="sub">'+(archived?'Archived garments can be restored at any time.':'Start with a few pieces you actually wear. Their original photos stay the focus.')+'</p>'+ (archived?btn('Back to active closet','closetView','Active','btn primary','arrow'):btn('Add your first piece','add','','btn primary','plus'))+'</div>')+'</section>';
}
const closetFacetNames={subtype:'Garment type',cut:'Cut / fit',material:'Material',color:'Color family',availability:'Availability',model:'Recorded shoe model',mapping:'Reference / illustration'};
function showClosetFilterSheet(draft=state.closetFacets){
 if(state.mode!=='own'||state.tab!=='Closet'||state.form)return;
 const options=closetFacetOptions(work(),state.closetView,state.filter,draft);
 const controls=Object.entries(options).map(([key,choices])=>{
  const value=draft[key]||'',id='closet-facet-'+key;
  return '<label class="catalog-option" for="'+id+'"><strong>'+esc(closetFacetNames[key])+'</strong><select id="'+id+'" class="search" data-closet-facet="'+key+'"><option value="">Any</option>'+choices.map(([v,label])=>'<option value="'+attr(v)+'"'+(v===value?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'+(key==='color'?'<span id="closet-facet-color-preview">'+(value&&colors[titleCase(value)]?colorSwatch(titleCase(value)):'')+'</span>':'')+'</label>';
 }).join('');
 openSheet('Filter closet',controls+'<p class="caption">Model and material use your recorded details only. An illustrated equivalent supports only specific outfits, not a fit prediction.</p>'+btn('Apply filters','applyClosetFacets','','btn primary','check')+btn('Reset filters','resetClosetFacetDraft','','btn')+btn('Cancel','close','','btn'));
}
function applyClosetFacets(){
 if(state.mode!=='own'||state.tab!=='Closet'||state.form||modalTitle!=='Filter closet'||el('overlay').hidden)return;
 const available=closetFacetOptions(work(),state.closetView,state.filter,state.closetFacets),next={};
 for(const select of el('sheet').querySelectorAll('[data-closet-facet]')){
  const key=select.dataset.closetFacet,v=select.value;
  if(v&&available[key]?.some(([value])=>value===v))next[key]=v;
 }
 state.closetFacets=next;closeSheet();render({reset:true});
}
const shopRoles={'Footwear':'shoe','Tops':'top','Bottoms':'bottom','Layers':'layer','Accessories':'accessory'};
let shopCache=null;
function shopResult(){
 const data=record?.data,lane=lanesByIntent[state.shopIntent],role=shopRoles[state.shopCat];
 if(shopCache&&shopCache.data===data&&shopCache.lane===lane&&shopCache.role===role)return shopCache.result;
 const result=WardrobeShop.find(data?.items||[],lane,role);shopCache={data,lane,role,result};return result;
}
function currentTarget(id){return state.mode==='own'&&!state.shopExample&&shopResult().targets.find(t=>t.id===id);}
function shopGrid(items){
 return '<div class="shop-grid">'+[...items].sort((a,b)=>W.roles.indexOf(a.role)-W.roles.indexOf(b.role)).map(g=>{
  const target=g.provenance==='hypothetical',display=target?{name:g.name,art:g.previewArt||g.asset,color:titleCase(g.color)}:projectItem(g);
  return '<div class="'+(target?'target':'')+'">'+art(display)+'<div class="label">'+esc(g.name)+'</div><div class="owned-label">'+(target?(g.previewArt||g.asset?'Target · illustration':'Found piece · described'):g.photo?(g.photoView?.background?'Owned · prepared cutout':g.photoView?'Owned · framed photo':'Owned · original photo'):display.art?'Owned · equivalent art':'Owned · photo missing')+'</div></div>';
 }).join('')+'</div>';
}
function shopEvidence(t){
 const e=t.evidence;if(!e)return '';
 const count=(n,label)=>n?n+' distinct '+label+(n===1?'':'s'):'';
 return [count(e.repair,'uncovered complement combination'),count(e.extension,'combination with a new style recipe'),count(e.finish,'base combination with an optional addition')].filter(Boolean).join(' · ');
}
function shopKind(t){return t.kind==='gap'?'Potential occasion gap':t.kind==='expansion'?'Adds new options':'Optional styling addition';}
function shopExplanation(t){
 const names=t.complements.map(x=>x.name).join(', ');
 return (t.kind==='gap'?'No supported owned option was found for these complements. Works with ':t.kind==='expansion'?'Adds checked options beyond your existing outfits. Works with ':'The base outfit already works without it. Works with ')+names+'.';
}
function tuckNote(t){return t.tuck==='full'?'<p class="caption">Example uses a full tuck.</p>':'';}
function targetCard(t){
 const g=t.target,src=ART[g.previewArt||g.asset];
 return '<article class="shop-target"><div class="target-img"><span class="source-tag">Hypothetical · not owned</span>'+(src?'<img src="'+attr(src)+'" alt="'+attr('Illustrated reference: '+(g.referenceName||g.name))+'">':art({name:g.name,color:titleCase(g.color)}))+'</div><div class="shop-copy"><div class="stack" style="gap:5px"><h2>'+esc(g.name)+'</h2><p class="strong">'+shopKind(t)+'</p><p class="sub">'+esc(shopExplanation(t))+'</p><p class="caption">'+esc(shopEvidence(t))+'</p></div>'+btn('Copy search phrase','copyTarget',t.id,'btn primary','copy')+'<div class="stack" style="gap:4px"><h3>Look for</h3><p>'+esc(t.cues)+'</p>'+(g.referenceName&&g.referenceName!==g.name?'<p class="caption">Illustrated reference: '+esc(g.referenceName)+'</p>':'')+'<p class="sub">'+esc(t.alternatives)+' (alternatives not checked)</p></div><div class="rule"></div><div class="row between"><h3>Wear it with</h3><span class="caption">Owned + target</span></div>'+shopGrid(t.example)+tuckNote(t)+(t.comparison?btn('Compare with what I own','compareTarget',t.id,'btn','arrow'):'')+btn('Why this target?','whyTarget',t.id,'textbtn','info')+'</div></article>';
}
function shopPage(){
 if(state.mode==='sample'||state.shopExample)return sampleShopPage();
 if(state.orderPlanOpen)return orderPlanPage();
 const result=shopResult();
 return '<section class="page"><div class="page-head"><div class="row between"><h1 class="serif">Shop</h1>'+btn(state.shopCat,'shopCat','','chip','down')+'</div><div class="row between"><p class="sub">From your closet</p>'+btn(state.shopIntent,'shopIntent','','chip','down','aria-label="Shopping occasion: '+attr(state.shopIntent)+'"')+'</div></div><div class="pad stack">'+btn('Check a found piece','foundShop','','btn','search')+btn('Plan an order','orderOpen','','btn','bag')+(result.targets.length>1?'<p class="caption">Alternatives to explore, not a shopping list. One may fill the same gap.</p>':'')+'</div>'+
 (result.targets.length?result.targets.map(targetCard).join(''):'<div class="empty-page">'+ico('bag')+'<h2>No justified target</h2><p class="sub">'+esc(result.reason)+'</p>'+btn('Review my closet','nav','Closet','btn','arrow')+'</div>')+
 '<div class="shop-tools"><p class="caption">Reference examples, not listings. No prices, live stock or fit predictions. Check unavailable and archived pieces before buying.</p>'+btn('Make a search phrase','manualShop','','btn','search')+btn('Explore a sample target','shopExample','','textbtn','arrow')+'</div></section>';
}
function targetDetails(id){
 const t=currentTarget(id);if(!t)return toast('This target is no longer supported. Review the updated Shop.');
 openSheet('Why this target?','<p class="sub">'+esc(t.target.name)+' is hypothetical. Only its listed template properties and your recorded garment metadata were checked.</p><p class="strong">'+esc(shopEvidence(t))+'</p><p class="caption">Distinct recorded complement groups, not a count of all possible outfits. '+t.evidence.existing+' groups already support an owned option.</p><ul>'+t.reasons.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>'+tuckNote(t)+(t.evidence.examples.slice(1).map(x=>'<h3>Another checked combination</h3>'+shopGrid(x.items)+tuckNote(x)).join(''))+'<p class="sub">A compatible option is not proof you need it. Try it on; length, fabric, fit and real-life appearance are not verified.</p><h3>Search phrase</h3><p>'+esc(t.phrase)+'</p>'+btn('Copy search phrase','copyTarget',t.id,'btn primary','copy'));
}
function compareTarget(id){
 const t=currentTarget(id);if(!t?.comparison)return toast('No supported comparison available.');
 const c=t.comparison;
 openSheet('Compare with your closet','<p class="sub">Same owned complements. '+(c.without?'Your complete outfit without the optional addition.':'Your current alternative passes the rules for '+esc(intentByLane[c.lane])+', not necessarily this shopping occasion.')+'</p><h3>What you own</h3>'+shopGrid(c.items)+tuckNote(c)+'<div class="rule"></div><h3>With the hypothetical target</h3>'+shopGrid(t.example)+tuckNote(t)+'<p class="caption">Rule checks, not a prediction of fit or appearance.</p>');
}
function foundSelect(id,label,values,placeholder='Choose'){
 return '<label class="catalog-option" for="'+id+'"><strong>'+esc(label)+'</strong><select class="search" id="'+id+'"><option value="">'+esc(placeholder)+'</option>'+values.map(v=>'<option value="'+attr(v)+'">'+esc(C.label(v))+'</option>').join('')+'</select></label>';
}
function foundShop(){
 if(state.mode!=='own'||state.shopExample)return;
 const role=shopRoles[state.shopCat];
 openSheet('Check a found piece','<p class="sub">Checking '+esc(state.shopCat.toLowerCase())+' for '+esc(state.shopIntent.toLowerCase())+'. Describe the piece in front of you; nothing is added to your closet.</p>'+foundSelect('found-type','Type',C.types[role].filter(v=>v!=='other'))+foundSelect('found-color','Main color',Object.keys(W.palette).filter(v=>v!=='other'))+(role==='accessory'?'':foundSelect('found-cut','Cut',W.cuts.filter(v=>v!=='unknown')))+(role==='shoe'?foundSelect('found-height',state.shopIntent==='Elevated casual'?'Shoe height (needed for refined sneakers)':'Shoe height (optional)',C.values.shoeHeight.filter(v=>v!=='other'),'Unknown'):'')+foundSelect('found-material','Material (optional)',C.values.material.filter(v=>v!=='other'),'Unknown')+(role==='bottom'?foundSelect('found-waistband','Waistband (optional)',C.values.waistband.filter(v=>v!=='other'),'Unknown'):'')+(role==='top'?foundSelect('found-collar','Collar (optional)',C.values.collar.filter(v=>v!=='other'),'Unknown'):'')+'<p id="found-error" class="error" role="alert"></p>'+btn('Check against my closet','checkFound','','btn primary','check'));
}
function checkFound(){
 const role=shopRoles[state.shopCat], details={subtype:el('found-type')?.value,color:el('found-color')?.value,cut:el('found-cut')?.value,shoeHeight:el('found-height')?.value,material:el('found-material')?.value,waistband:el('found-waistband')?.value,collar:el('found-collar')?.value};
 if(!details.subtype||!details.color||(role!=='accessory'&&!details.cut)){el('found-error').textContent='Choose a type, main color and cut first.';return;}
 const result=WardrobeShop.checkFound(record?.data.items||[],lanesByIntent[state.shopIntent],role,details),t=result.target;
 openSheet('Found piece check',t?'<h3>'+shopKind(t)+'</h3><p>'+esc(shopExplanation(t))+'</p><p class="caption">'+esc(shopEvidence(t))+'</p>'+shopGrid(t.example)+tuckNote(t)+'<p class="sub">Description only, not a purchase recommendation or confirmed fit. No item or photo recorded.</p>'+btn('Check another piece','foundShop','','btn','rotate'):'<h3>'+(result.duplicates?'Check your existing pieces':'No justified target')+'</h3><p class="sub">'+esc(result.reason)+'</p>'+(result.duplicates||[]).map(g=>'<p><strong>'+esc(g.name)+'</strong> · '+(g.archived?'Archived':g.available?'Available':'Unavailable')+'</p>').join('')+btn('Check another piece','foundShop','','btn','rotate'));
}
function manualShop(){
 openSheet('Make a search phrase','<p class="sub">Describe what you want to look for. This is your search, not a wardrobe recommendation.</p><input class="search" id="manualphrase" aria-label="Your search phrase" maxlength="160" placeholder="e.g. relaxed straight jeans">'+btn('Copy my phrase','copyManual','','btn primary','copy'));
 el('manualphrase').focus();
}
function sampleShopPage(){const example=state.mode==='sample'||state.shopExample;return '<section class="page"><div class="page-head"><div class="row between"><h1 class="serif">Shop</h1>'+btn(state.shopCat,'shopCat','','chip','down')+'</div><p class="sub">'+(example?'Illustrative shopping scenario · not a recommendation':'Shopping targets')+'</p></div>'+ (!example?'<div class="empty-page">'+ico('bag')+'<h2>No justified targets yet.</h2><p class="sub">A useful target needs evidence from your own closet. Personal shopping matching is not connected yet.</p>'+btn('Explore a sample target','shopExample','','btn','arrow')+'</div>':state.shopCat!=='Footwear'?'<div class="empty-page">'+ico('bag')+'<h2>No example in this category</h2><p class="sub">The small example set demonstrates footwear only. No filler targets.</p>'+btn('See footwear example','setShopCat','Footwear','btn','arrow')+(state.mode==='own'?btn('Back to my targets','shopExampleOff','','textbtn','back'):'')+'</div>':'<div class="target-img"><span class="source-tag">Hypothetical · not owned</span><img src="'+ART.loafer+'" alt="Illustrated espresso brown penny loafers"></div><div class="shop-copy"><div class="stack" style="gap:5px"><h2>Espresso loafers</h2><p class="strong">A dressier option for relaxed denim.</p><p class="sub">Scenario: ivory tee, charcoal jeans and casual runners, but no dressier shoe. Not your actual closet.</p></div>'+btn('Copy search phrase','copy','','btn primary','copy')+'<div class="rule"></div><div class="stack" style="gap:4px"><h3>Look for</h3><p>Penny loafer · substantial sole<br>Rounded toe · dark leather</p></div><div class="stack" style="gap:6px"><h3>Color alternatives</h3><div class="row wrap"><span class="color-key"><span class="dot" style="background:#503523"></span>Espresso</span><span class="color-key"><span class="dot" style="background:#262623"></span>Black</span></div></div><div class="rule"></div><div class="row between"><h3>Example outfit</h3><span class="caption">Not your closet</span></div><div class="paired">'+['tee','denim','loafer'].map((id,i)=>'<div class="'+(i===2?'target':'')+'">'+art(sample.find(x=>x.id===id))+'<div class="label '+(i===2?'blue strong':'')+'">'+['Sample top','Sample bottom','Target'][i]+'</div></div>').join('')+'</div>'+btn('Compare with runners','compare','','btn','arrow')+'<p class="caption">No price, listing, retailer availability or fit claim.</p>'+(state.mode==='own'?btn('Back to my targets','shopExampleOff','','textbtn','back'):'')+'</div>')+'</section>'}
function lookTitle(x){return x.pieces.filter(g=>['top','bottom','shoes'].includes(g.role)).map(g=>g.color).slice(0,2).join(' & ')||'My look'}
function lookDate(s){return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'}).format(new Date(s.date))}
function lookRepresentation(s){return s.photo?'Actual photo':s.art&&(s.source==='sample'||!s.pieces.some(g=>g.photo))?'Illustrated approximation':'Garment layout'}
function lookArt(s){if(s.photo)return '<div class="art"><img class="photo" src="'+attr(photoUrl(s.photo))+'" alt="Actual outfit photo"></div>';if(s.art&&lookRepresentation(s)==='Illustrated approximation')return '<div class="art">'+mannequinImage(s.art,'','Illustrated outfit approximation')+'</div>';return '<div class="art'+(extraSlots.some(r=>s.outfit[r])?' multi-look':'')+'">'+layout(s.outfit,id=>inSnapshot(s,id))+'</div>'}
function looksPage(){const w=work(),list=state.looks==='Saved'?w.saved:w.worn;return '<section class="page"><div class="page-head"><h1 class="serif">Looks</h1><p class="sub">'+ (state.mode==='sample'?'Example history · session only':'Your saved and worn outfits')+'</p></div><div class="pad">'+(state.mode==='own'?btn('Outfit feedback','feedbackLog','','btn','arrow'):'')+'<div class="segment" role="group" aria-label="Look collection">'+['Saved','Worn'].map(x=>btn(x,'lookTab',x,'','', 'aria-pressed="'+(state.looks===x)+'"')).join('')+'</div></div>'+(!list.length?'<div class="empty-page">'+ico(state.looks==='Worn'?'photo':'bookmark')+'<h2>Nothing '+state.looks.toLowerCase()+' yet.</h2><p class="sub">'+(state.looks==='Worn'?'Mark a look as worn. A real mirror photo is optional.':'Bookmark a look in Style to keep it here.')+'</p>'+btn('Build a look','nav','Style','btn primary','arrow')+'</div>':'<div class="pad grid">'+list.map(s=>'<button class="tile look-tile" data-act="look" data-val="'+attr(s.id)+'">'+lookArt(s)+'<span class="name">'+esc(lookTitle(s))+'</span><span class="meta">'+esc(s.intent)+' · '+esc(lookDate(s))+'</span><span class="meta">'+(s.source==='sample'?'Example · ':'')+lookRepresentation(s)+'</span></button>').join('')+'</div>')+'</section>'}
function equivalenceControl(f,disabled){
 const options=formSpecs(f),selected=options.find(s=>s.id===formAsset(f));
 const link=formArtLink(f),available=formArtOptions(f);
 const conflicts=C.artShapeConflicts(formArtMetadata(f));
 if(conflicts.length){
  const explanation=conflicts.map(({field,actual,expected})=>(C.fieldLabels[field]||C.label(field))+': recorded '+C.label(actual)+'; reference '+C.label(expected)).join(' · ');
  return '<div class="field"><strong>Mannequin equivalent · unavailable</strong><p class="caption">Recorded garment details conflict with the selected reference: '+esc(explanation)+'. Keep the reference for browsing, or choose a better match. Your photo Layout remains usable.</p>'+(link?'<p class="caption">Previous mapping retained, but cannot be rendered with these details.</p>'+btn('Remove illustrated equivalent','formArtLink','','textbtn','',disabled):'')+'</div>';
 }
 if(link||available.length){
  const choices=available.map(x=>{const selected=A.linkKey(x)===A.linkKey(link),p=approvedArtRegistry.get(x.packId),a=p.assets[x.assetId];return btn((selected?'Confirmed':'Confirm this equivalent')+' · '+p.exportVersion+' · v'+a.version,'formArtLink',A.linkKey(x),'btn'+(selected?' primary':''),selected?'check':'plus','aria-pressed="'+selected+'"'+disabled);}).join('');
  return '<div class="field"><strong>Mannequin equivalent · optional</strong><p class="caption">Compare the selected reference’s silhouette, construction, material and complete base color scheme with your original photo. Only confirm if they resemble each other. Exact supported looks only; not a fit prediction.</p>'+choices+(link?btn('Remove illustrated equivalent','formArtLink','','textbtn','',disabled):'')+(link&&!available.some(x=>A.linkKey(x)===A.linkKey(link))?'<p class="caption">Historical mapping retained; this art version is unavailable here.</p>':'')+'</div>';
 }

 if(!options.length)return '<div class="field"><strong>Mannequin equivalent</strong><p class="caption">'+(!f.role||!f.color||!f.fit?'Choose category, color and fit to check for a supported illustration.':'No supported illustrated equivalent for this category, color and fit yet. Original photo stays usable.')+'</p></div>';
 return '<div class="field"><strong>Mannequin equivalent · optional</strong><p class="caption">Confirm the illustration only if its shape and construction resemble your garment. This is not a fit prediction.</p>'+options.map(s=>'<button class="choice '+(selected?.id===s.id?'selected':'')+'" data-act="formAsset" data-val="'+attr(s.id)+'" aria-pressed="'+(selected?.id===s.id)+'"'+disabled+'>'+art({name:s.name,art:s.id,color:titleCase(s.color)})+'<span><strong>'+esc(s.name)+'</strong><span class="caption" style="display:block">'+(selected?.id===s.id?'Selected illustrated equivalent':'Use if visually similar')+'</span></span>'+ico(selected?.id===s.id?'check':'plus')+'</button>').join('')+(selected?btn('Remove equivalent','formAsset','','textbtn','',''+disabled):'<p class="caption">Not selected · your original photo will still appear in Layout.</p>')+'</div>';
}
function catalogDropdown(f,key,label,options,disabled){
 const value=f.details?.[key]||'';
 return '<label class="catalog-option"><span>'+esc(label)+'</span><select id="catalog-field-'+attr(key)+'" data-catalog-field="'+attr(key)+'" aria-label="'+attr(label)+'"'+disabled+'><option value="">Not specified</option>'+options.map(v=>'<option value="'+attr(v)+'"'+(v===value?' selected':'')+'>'+esc(C.label(v))+'</option>').join('')+'</select></label>';
}
function referenceControl(f,disabled){
 if(!f.role)return '';
 const ref=formReference(f),entry=ref?C.find(ref.id):null;
 const selected=entry?'<div class="choice selected reference-summary">'+art({name:entry.name,art:'reference-'+entry.id})+'<span><strong>'+esc(entry.name)+'</strong><span class="caption" style="display:block">'+(formArtLink(f)?'Reference with explicit equivalent':'Reference only · not on-body artwork')+'</span></span></div>':'';
 return '<div class="field"><strong>Visual reference · optional</strong>'+selected+btn('Suggest references','suggestReferences','','btn','',disabled)+btn(entry?'Change reference':'Browse matching reference designs','referencePicker','','btn','arrow',disabled)+(entry?btn('Remove reference','clearReference','','textbtn','',disabled):'')+'<p class="caption">Select a similar shape or known shoe model. Choosing a reference alone does not assign a mannequin asset or confirm a colorway.</p></div>';
}
// Use the same visible approximate palette on quick intake and the expanded
// sheet. The display label is not a replacement for the canonical color key.
const colorLabel=c=>c==='Lightblue'?'Light blue':c;
function colorSwatch(c){
 const hex=colors[c];
 if(!hex)return '';
 return '<span class="palette-swatch'+(c==='Other'?' palette-other':'')+'" style="background-color:'+attr(hex)+'" aria-hidden="true"></span>';
}
function colorChoice(c,f,disabled='',candidate=null,best=false){
 const selected=f.color===c,appearance=candidate?.label;
 return '<button type="button" class="colorbutton palette-choice'+(best?' photo-best':'')+'" data-act="formColor" data-val="'+attr(c)+'" aria-pressed="'+selected+'"'+(candidate?' aria-label="'+attr(colorLabel(c)+(appearance?', '+appearance:'')+(best?', closest match':''))+'"':'')+disabled+'>'+(candidate?'<span class="palette-swatch" style="background-color:'+attr(candidate.hex)+'" aria-hidden="true"></span>':colorSwatch(c))+'<span class="palette-name">'+esc(colorLabel(c))+'</span>'+(appearance?'<span class="photo-shade">'+esc(appearance)+'</span>':'')+(best?'<span class="photo-best-label">Closest match</span>':'')+(selected?'<span class="palette-check">'+ico('check')+'</span>':'')+'</button>';
}
function sampleContext(f){return {role:f.role,subtype:f.details?.subtype,material:f.details?.material};}
const contextKey=f=>JSON.stringify(sampleContext(f));
function photoColorChoices(suggestion,f,disabled=''){
 if(!suggestion?.matches.length)return '<p class="caption">No close swatch in this palette. Choose a color manually rather than using an unrelated match.</p>';
 const key=c=>c[0].toUpperCase()+c.slice(1);
 return '<div class="palette-buttons sample-suggestions" role="group" aria-label="Confirm closest wardrobe color">'+suggestion.matches.map(x=>colorChoice(key(x.key),f,disabled,x,x.key===suggestion.best)).join('')+'</div>'+
  '<p class="caption">'+(suggestion.best?'Closest match is a suggestion, not a calibration.':'Similar tones or uncertain match: compare the options.')+' Only the color family is recorded.</p>';
}
function updateReviewedEvidence(canvas,view,f){
 f.colorEvidence=null;f.shapeEvidence=null;
 if(![W.photoPrep.BACKGROUND,W.photoPrep.LEARNED].includes(view?.background))return;
 let d;try{d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);}catch{return;}
 try{const profile=W.colorSample.profile(d.data,d.width,d.height,W.palette,sampleContext(f));
  if(profile)f.colorEvidence={view,context:contextKey(f),profile};
 }catch{}
 try{const hint=globalThis.WardrobeShapeSuggest?.suggest(d.data,d.width,d.height,f.role);
  if(hint)f.shapeEvidence={view,role:f.role,hint};
 }catch{}
}
function currentShapeHint(f){
 const e=f?.shapeEvidence,h=e?.hint;
 if(!e||e.view!==f.photoView||e.role!==f.role||!h||f.details?.[h.field])return null;
 // A pre-existing specific garment choice takes precedence; do not imply
 // sleeve evidence is sufficient to alter a chosen reference or equivalent.
 if(formReference(f)||formArtLink(f)||formAsset(f)||f.details?.subtype)return null;
 return C.validDetails(dataRole(f.role),{...f.details,[h.field]:h.value})?h:null;
}
function shapeSuggestion(f,disabled){
 const h=currentShapeHint(f);if(!h)return '';
 const label=h.field==='sleeves'?C.label(h.value)+' sleeves':C.label(h.value);
 return '<div class="field photo-shape-review"><strong>Suggested garment detail</strong><p class="caption">'+esc(h.reason)+'. Confirm if it matches your piece.</p>'+btn('Use '+label,'confirmShapeHint',h.field+'|'+h.value,'btn','check',disabled)+btn('Skip','skipShapeHint','','textbtn','',disabled)+'</div>';
}
function confirmShapeHint(value){
 if(busy)return;const f=state.form,h=currentShapeHint(f);
 if(!h||value!==h.field+'|'+h.value)return;
 if(setFormDetail(f,h.field,h.value)){
  f.shapeEvidence=null;
  render();
 }
}
function currentColorEvidence(f){
 const e=f.colorEvidence;
 return e&&e.view===f.photoView&&e.context===contextKey(f)&&e.profile?.dominant?e.profile:null;
}
function inlineColorSuggestion(f,disabled){
 const profile=currentColorEvidence(f);
 return profile?'<div class="photo-color-review"><strong>Suggested from your cutout</strong><div class="sample-measured"><span class="photo-observed-swatch" aria-hidden="true" style="background-color:'+attr(profile.dominant.hex||W.colorSample.toHex(profile.dominant.rgb))+'"></span><p class="caption">Dominant visible tone · lighting can change the result.</p></div>'+photoColorChoices(profile.suggestion,f,disabled)+'</div>':'';
}
function intakeColorControl(f,disabled){
 const keys=Object.keys(colors).filter(c=>c!=='Ivory'),recommended=currentColorEvidence(f);
 return '<div class="field"><div class="row between"><strong>Color</strong>'+(f.color?'<span class="palette-current">'+colorSwatch(f.color)+'<span>'+esc(colorLabel(f.color))+'</span></span>':'')+'</div>'+
 (recommended?inlineColorSuggestion(f,disabled)+btn('Choose another color','moreColors','','btn','down',disabled):f.photo&&f.color?btn('Change color','moreColors','','btn','down',disabled):'<div class="palette-buttons palette-quick" role="group" aria-label="Common color families">'+keys.slice(0,7).map(c=>colorChoice(c,f,disabled)).join('')+btn('More colors','moreColors','','btn palette-more','down',disabled)+'</div>')+
 (f.photo?btn('Sample color from photo','openColorSampler','','btn','photo',disabled):'')+'</div>';
}
function allColorsSheet(){
 disposeColorSampler();
 const f=state.form;if(!f)return;
 openSheet('Choose color','<p class="sub">Choose the closest color family. These swatches are approximate, not exact fabric colors or shoe colorways.</p><div class="palette-buttons palette-full" role="group" aria-label="All color families">'+Object.keys(colors).filter(c=>c!=='Ivory').map(c=>colorChoice(c,f,busy?' disabled':'')).join('')+'</div>');
}
// Session-only sample suggestions. Only a confirmed existing color-family
// choice is persisted using the ordinary form color action.
let colorSampler=null;
function shrinkPhotoCanvas(id){const c=el(id);if(c?.tagName==='CANVAS')c.width=c.height=1;}
function disposeColorSampler(){
 const s=colorSampler;colorSampler=null;
 if(s){s.controller?.abort();s.pixels=null;s.tones=[];shrinkPhotoCanvas('color-sample-frame');}
}
async function openColorSampler(){
 const f=state.form;if(!f?.photo||busy)return;
 disposeColorSampler();
 const prepared=f.photoView,source=prepared?.image||f.photo,session={form:f,source,prepared,point:[.5,.5],pixels:null,tones:[],controller:new AbortController()};
 colorSampler=session;openSheet('Sample garment color','<p role="status">Reading the photo locally…</p>');
 let lease;
 try{
  lease=await WardrobePhotoInput.openDecoded(source,{signal:session.controller.signal});const img=lease.image;
  if(colorSampler!==session||state.form!==f||f.photoView!==prepared||(f.photoView?.image||f.photo)!==source)return;
  openSheet('Sample garment color','<p class="sub">Review the suggested tone, or tap fabric away from glare and shadows. Nothing is assigned automatically.</p><div class="color-sample-stage"><canvas id="color-sample-frame" role="img" aria-label="Garment photo for color sampling"></canvas><span id="color-sample-marker" aria-hidden="true"></span></div><div id="sample-color-result" class="stack" aria-live="polite"><p class="caption" role="status">Tap the garment to take a color sample.</p></div><div id="sample-visible-tones"></div><details class="sample-position"><summary>Position sample without tapping</summary><div class="sample-position-controls">'+['Horizontal','Vertical'].map((label,i)=>'<label for="sample-pos-'+i+'">'+label+'<input id="sample-pos-'+i+'" data-sample-pos="'+i+'" aria-label="'+label+' sample position (percent)" type="range" min="0" max="100" value="50" step="1"></label>').join('')+'</div></details>'+btn('Sample at marker','sampleColorPoint','','btn')+btn('Choose a color manually','moreColors','','btn','arrow')+btn('Cancel','close','','textbtn'));
  const canvas=el('color-sample-frame'),F=W.photoPrep;
  if(prepared){canvas.width=F.WIDTH;canvas.height=F.HEIGHT;canvas.getContext('2d').drawImage(img,0,0,F.WIDTH,F.HEIGHT);}
  else F.draw(canvas,img,F.initial());
  session.pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
  if([F.BACKGROUND,F.LEARNED].includes(prepared?.background)){
   const d=session.pixels,profile=W.colorSample.profile(d.data,d.width,d.height,W.palette,sampleContext(f));session.tones=profile.tones;
   session.profile=profile;
   if(session.tones.length)el('sample-visible-tones').innerHTML='<div class="field"><strong>Visible colors in cutout</strong><div class="sample-tone-grid" role="group" aria-label="Visible photo tones">'+session.tones.map((t,i)=>'<button type="button" class="sample-tone" data-act="choosePhotoTone" data-val="'+i+'" aria-label="Review photo color '+attr(t.hex.toUpperCase())+'"><span style="background-color:'+attr(t.hex)+'" aria-hidden="true"></span><span>'+esc(t.hex.toUpperCase())+'</span></button>').join('')+'</div><p class="caption">These are visible pixels, not measured fabric colors. Retained background or shadows may appear.</p></div>';
  }
  moveColorMarker(session.point,false);
  if(session.profile?.dominant){el('color-sample-marker').hidden=true;showColorSample(session.profile.dominant,'Dominant visible cutout tone');}
  // Bind on the canvas itself instead of relying on a bubbling click from
  // a noninteractive element, which is unreliable in some touch browsers.
  const sampleAtEvent=event=>{
   if(currentColorSampler()!==session||busy)return;
   const r=canvas.getBoundingClientRect();
   if(r.width&&r.height){moveColorMarker([(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height],false);sampleColorPoint();}
  };
  let touchStart=null,touchEnd=null;
  canvas.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')touchStart={id:event.pointerId,x:event.clientX,y:event.clientY};});
  canvas.addEventListener('pointercancel',()=>{touchStart=null;});
  canvas.addEventListener('pointerup',event=>{
   if(event.pointerType!=='touch'||touchStart?.id!==event.pointerId)return;
   const start=touchStart;touchStart=null;
   if(Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)return;
   touchEnd={time:performance.now(),x:event.clientX,y:event.clientY};sampleAtEvent(event);
  });
  canvas.addEventListener('click',event=>{
   if(touchEnd&&performance.now()-touchEnd.time<500&&Math.hypot(event.clientX-touchEnd.x,event.clientY-touchEnd.y)<12)return;
   sampleAtEvent(event);
  });
 }catch(e){if(colorSampler===session){disposeColorSampler();openSheet('Color sampling unavailable','<p class="error" role="alert">Could not read pixels on this device. Your photo is unchanged.</p>'+btn('Try again','openColorSampler','','btn primary')+btn('Choose color manually','moreColors','','btn'));}}
 finally{lease?.release();}
}
function currentColorSampler(){
 const s=colorSampler,f=state.form;return s?.pixels&&s.form===f&&f.photoView===s.prepared&&(f.photoView?.image||f.photo)===s.source?s:null;
}
function moveColorMarker(point,clear=true){
 const s=currentColorSampler();if(!s||!point.every(Number.isFinite))return;
 s.point=point.map(v=>Math.max(0,Math.min(1,v)));const marker=el('color-sample-marker');marker.hidden=false;marker.style.left=s.point[0]*100+'%';marker.style.top=s.point[1]*100+'%';
 s.point.forEach((v,i)=>{el('sample-pos-'+i).value=Math.round(v*100);});
 if(clear)el('sample-color-result').innerHTML='<p class="caption">Marker moved. Sample at marker to review the color.</p>';
}
function showColorSample(sample,source){
 const s=currentColorSampler();if(!s)return;
 const out=el('sample-color-result');
 if(!sample?.ok){out.innerHTML='<p class="error" role="status">'+esc(sample?.reason||'No usable sample. Try another part of the garment.')+'</p>';return;}
 const suggestion=W.colorSample.suggest(sample,W.palette,sampleContext(s.form));
 out.innerHTML='<div class="sample-measured"><span class="sample-large-swatch" style="background-color:'+attr(sample.hex)+'" aria-hidden="true"></span><div><strong>'+esc(source)+'</strong><p class="caption">Photo color '+esc(sample.hex.toUpperCase())+'</p></div></div>'+
  (sample.mixed?'<p class="caption">Mixed tones in this patch. Try a solid area for a clearer sample.</p>':'')+
  '<strong>Closest wardrobe colors</strong>'+photoColorChoices(suggestion,s.form);
}
function sampleColorPoint(){
 const s=currentColorSampler();if(!s||busy)return;const d=s.pixels;
 el('color-sample-marker').hidden=false;showColorSample(W.colorSample.point(d.data,d.width,d.height,...s.point),'Sampled patch');
}
function choosePhotoTone(value){
 const s=currentColorSampler();if(!s||busy||!/^\d+$/.test(value))return;const tone=s.tones[Number(value)];if(!tone)return;
 el('color-sample-marker').hidden=true;showColorSample({ok:true,...tone},'Visible cutout tone');
}
function catalogDetails(f,disabled){
 if(!f.role)return '';
 return '<div class="catalog-details">'+(C.fields[dataRole(f.role)]||[]).map(key=>C.values[key]?catalogDropdown(f,key,C.fieldLabels[key],C.values[key],disabled):
 '<div class="row between"><span>'+esc(C.fieldLabels[key])+': '+esc(f.details?.[key]||'Not specified')+'</span>'+btn('Edit','editCatalogText',key,'textbtn','',disabled)+'</div>').join('')+'</div>';
}
function suggestReferences(){
 const f=state.form;if(!f?.role)return;
 const result=C.suggestReferences({role:dataRole(f.role),details:f.details,cut:f.fit?.toLowerCase(),color:f.color==='Ivory'?'cream':f.color?.toLowerCase(),allowTypeOnly:true});
 const selected=formReference(f)?.id;
 openSheet('Suggested visual references','<p class="sub">Based on recorded details, not photo recognition. Compare with your actual garment; choosing a reference does not map mannequin artwork.</p>'+(result.suggestions.some(x=>x.basis==='type-only')?'<p class="caption">Type-only options: compare the shape yourself. Add fit and construction details for a narrower result.</p>':'')+
 (result.suggestions.length?result.suggestions.map(({entry,reasons,unknown})=>'<button class="choice '+(selected===entry.id?'selected':'')+'" data-act="formReference" data-val="'+attr(entry.id)+'" aria-pressed="'+(selected===entry.id)+'">'+art({name:entry.name,art:'reference-'+entry.id})+'<span><strong>'+esc(entry.name)+'</strong><span class="caption" style="display:block">'+esc(reasons.join(' · '))+'</span>'+(unknown.length?'<span class="caption" style="display:block">'+esc('Not verified: '+unknown.join(', '))+'</span>':'')+'</span>'+ico(selected===entry.id?'check':'plus')+'</button>').join(''):'<p class="caption" role="status">'+esc(result.reason)+'</p>')+
 btn('Browse all matching references','referencePicker','','btn','arrow')+btn('Skip reference','close','','btn'));
}
function referencePicker(){
 const f=state.form;if(!f?.role)return;
 const choices=C.list({role:dataRole(f.role),subtype:f.details?.subtype});
 const selected=formReference(f)?.id;
 openSheet('Choose a visual reference','<p class="sub">Reference designs are not owned clothing or mannequin-ready art. Pick a comparable shape only if useful.</p>'+(choices.length?choices.map(r=>'<button class="choice '+(selected===r.id?'selected':'')+'" data-act="formReference" data-val="'+attr(r.id)+'" aria-pressed="'+(selected===r.id)+'">'+art({name:r.name,art:'reference-'+r.id})+'<span><strong>'+esc(r.name)+'</strong><span class="caption" style="display:block">'+esc(r.modelTarget?'Model target · illustrated approximation':C.label(r.subtype)+' · reference only')+'</span></span>'+ico(selected===r.id?'check':'plus')+'</button>').join(''):'<p class="caption">No reference in this type. You can save the garment without one.</p>')+btn('Skip reference','close','','btn'));
}
function intakeCategory(f,disabled){
 if(f.photo&&f.role)return '<label class="field intake-category"><strong>Category</strong><select id="intake-category" aria-label="Garment category"'+disabled+'>'+roles.map(r=>'<option value="'+attr(r)+'"'+(f.role===r?' selected':'')+'>'+esc(roleName[r])+'</option>').join('')+'</select></label>';
 return '<div class="field"><strong>Category</strong><div class="chips" role="group" aria-label="Garment category">'+roles.map(r=>btn(roleName[r],'formRole',r,'chip','', 'aria-pressed="'+(f.role===r)+'"'+disabled)).join('')+'</div></div>';
}
function intakePhotoControl(f,disabled){
 const file='<input type="file" class="file-input" tabindex="-1" aria-hidden="true" id="photo-input" accept="image/jpeg,image/png,image/webp" aria-label="Choose an original garment photo"'+disabled+(!f.role?' disabled':'')+'>';
 const format='<p class="caption">JPEG, PNG or WebP · up to 8 MB. iPhone HEIC needs a compatible copy.</p>';
 if(!f.photo)return '<div class="capture-intake"><p class="caption">'+(f.role?esc(WardrobeCapture.guides[WardrobeCapture.preferred(captureRole(f),f.details)].tip)+' Use a plain contrasting surface and even light.':'Choose a category to start guided intake.')+'</p>'+captureGuideControl(f,disabled)+btn('Import from photos','chooseFile','photo-input','btn','photo',disabled+(!f.role?' disabled':''))+format+'</div>'+file;
 const preview='<div class="photo-box"><img src="'+attr(photoUrl(f.photoView?.image||f.photo))+'" alt="'+(f.photoView?.background?'Prepared garment cutout':f.photoView?'Framed garment photo':'Selected original garment photo')+'"'+(f.photoView?' data-original-src="'+attr(photoUrl(f.photo))+'"':'')+'></div>';
 return '<div class="intake-photo-card"><div class="intake-photo-row">'+preview+'<div class="intake-photo-buttons">'+(!f.photoView?btn('Prepare automatically','preparePhotoAuto','','btn primary','',disabled):'')+btn(f.photoView?'Adjust framing':'Crop & rotate','preparePhoto','','btn','',disabled)+(f.photoView?btn('Use original','useOriginalPhoto','','btn','',disabled):'')+btn('Photo options','toggleIntakePhoto','','btn','down','aria-expanded="'+!!f.photoOptionsOpen+'" aria-controls="intake-photo-options"'+disabled)+'</div></div>'+file+
 '<div id="intake-photo-options" class="intake-photo-options"'+(f.photoOptionsOpen?'':' hidden')+'>'+captureGuideControl(f,disabled)+btn('Change photo','chooseFile','photo-input','btn','photo',disabled)+format+'</div></div>';
}
function intakeDetailControl(f,disabled){
 if(!f.role)return '';
 const recorded=[f.fit,...f.tags,f.details?.sleeves?C.label(f.details.sleeves)+' sleeves':'',C.find(formReference(f)?.id)?.name||''].filter(Boolean);
 return shapeSuggestion(f,disabled)+catalogDropdown(f,'subtype','Garment type (optional)',C.types[dataRole(f.role)],disabled)+
 '<details id="optional-details" '+(f.optionalOpen?'open':'')+'><summary class="intake-detail-summary"><strong>Fit, occasions & more</strong><span class="caption">'+esc(recorded.join(' · ')||'Optional details and visual matching')+'</span></summary><div class="field"><strong>Cut / fit</strong><div class="chips" role="group" aria-label="Cut and fit">'+[...Wardrobe.cuts.filter(c=>c!=='unknown').map(titleCase),'Other'].map(c=>btn(c,'formFit',c,'chip','', 'aria-pressed="'+(f.fit===c)+'"'+disabled)).join('')+'</div><strong>Wear it for</strong><div class="chips" role="group" aria-label="Occasions">'+['Everyday','Streetwear','Elevated casual'].map(c=>btn(c,'formTag',c,'chip','', 'aria-pressed="'+f.tags.includes(c)+'"'+disabled)).join('')+'</div>'+(!f.fit||!f.tags.length?'<p class="caption">Fit and occasions help automated outfit matching.</p>':'')+catalogDetails(f,disabled)+'</div>'+referenceControl(f,disabled)+equivalenceControl(f,disabled)+'</details>';
}
function intakeSaveFooter(f){
 if(!f)return '';
 const enabled=canSaveIntake(f)&&!busy&&!storageWarning&&storageStatus==='ready',disabled=enabled?'':'disabled',editing=!!f.original;
 const q=currentPhotoQuality(f);
 const status=storageWarning?'Storage verification failed. Export a separate backup.':storageStatus!=='ready'?'Closet storage is unavailable.':busy?(f.pending||'Working…'):!f.role?'Choose a category.':!f.photo&&f.original?.photo!==null?'Add a garment photo.':q&&q.result.state!=='clear'&&!q.confirmed?'Review or adjust your photo before saving.':!f.color?'Choose a color.':!canSaveIntake(f)?'Review or adjust your photo before saving.':'';
 return (status?'<p class="caption" role="status">'+esc(status)+'</p>':'')+'<div class="form-actions'+(editing?' edit-actions':'')+'">'+(editing?btn('Save changes','savePiece','','btn primary','check',disabled):btn('Save piece','savePiece','','btn','',disabled)+btn('Save & add another','savePiece','again','btn primary','plus',disabled))+'</div>';
}
function addPage(){
 const f=state.form,editing=!!f.original,disabled=busy?' disabled':'';
 return '<section class="form-page intake-review"><div class="row between"><h1 class="serif">'+(editing?'Edit piece':'Add a piece')+'</h1>'+btn('','cancelAdd','','iconbtn','close','aria-label="Cancel '+(editing?'editing':'add garment')+'"'+disabled)+'</div>'+
 (editing?'<p class="caption">Saved and worn looks stay unchanged.</p>':'')+
 intakeCategory(f,disabled)+intakePhotoControl(f,disabled)+photoQualityControl(f,disabled)+
 '<div id="form-progress" role="status" class="caption"'+(f.pending?'':' hidden')+'>'+esc(f.pending)+'</div><div id="form-error" class="error" role="alert"'+(f.error?'':' hidden')+'>'+esc(f.error)+'</div>'+(!editing&&f.error.includes('Closet changed in another tab')?btn('Refresh closet & keep draft','refreshDraft','','btn','rotate',disabled):'')+(storageStatus==='error'?'<p class="error" role="alert">'+esc(storageError)+'</p>':'')+
 '<div class="field intake-name"><div class="row between"><h2 class="serif">'+esc(formName(f)||'New garment')+'</h2>'+btn(f.name?'Edit name':'Name','editName','','textbtn','',disabled)+'</div></div>'+
 intakeColorControl(f,disabled)+intakeDetailControl(f,disabled)+'<p class="caption">Photos stay in this browser. Export backups regularly.</p></section>';
}
function render({reset=false}={}){let y=el('main').scrollTop,active=document.activeElement,focusKey=WardrobeFocus.key(active),restore=WardrobeFocus.allowed(document,active);el('header').innerHTML=header();el('nav').innerHTML=nav();el('nav').hidden=!!state.form;el('nav').style.display=state.form?'none':'';el('intake-footer').hidden=!state.form;el('intake-footer').innerHTML=intakeSaveFooter(state.form);el('main').setAttribute('aria-label',state.form?(state.form.original?'Edit piece':'Add a piece'):state.tab);el('main').innerHTML=state.mode==='own'&&storageStatus!=='ready'&&!state.form?'<section class="empty-page"><h2>'+ (storageStatus==='loading'?'Opening your closet…':'Your closet could not be opened')+'</h2><p role="status" class="sub">'+esc(storageStatus==='loading'?'Checking local browser storage.':storageError)+'</p>'+(storageStatus==='recovery'?btn('Recover from private backup','settings','','btn primary','rotate')+'<p class="caption">The damaged record has not been reset. Recovery requires a separate valid backup.</p>'+btn('Reload','reload','','btn','rotate'):storageStatus==='error'?btn('Reload','reload','','btn primary','rotate'):'')+btn('Explore example studio','switch','sample','btn','arrow')+'</section>':state.form?addPage():({Style:stylePage,Closet:closetPage,Shop:shopPage,Looks:looksPage}[state.tab])();if(storageWarning&&state.mode==='own'){el('main').insertAdjacentHTML('afterbegin','<div class="notice" role="alert">'+esc(storageWarning)+btn('Settings & backup','settings','','btn','arrow')+'</div>');}releaseUnusedPhotos();globalThis.WardrobePresentation?.hydrate(el('main'));mannequinClient.hydrate(el('main'));artPackClient.hydrate(el('main'));el('main').scrollTop=reset?0:y;if(state.tab==='Style'&&!state.form)markSuggestionShown(work());if(el('overlay').hidden&&restore&&!WardrobeFocus.allowed(document,active))WardrobeFocus.restore(document,active,focusKey);}
let prevFocus=null,prevFocusKey=null,modalTitle='',pendingRestore=null;
function openSheet(title,body,sub=''){cancelPhotoAudit();cancelPhotoCleanup();if(title!=='Prepare photo')disposePhotoEditor();if(title!=='Sample garment color')disposeColorSampler();if(title!=='Guided photo'&&typeof closeCaptureGuide==='function')closeCaptureGuide();if(el('overlay').hidden){prevFocus=document.activeElement;prevFocusKey=WardrobeFocus.key(prevFocus);}modalTitle=title;el('sheet').setAttribute('aria-label',title);el('sheet').removeAttribute('data-photo-editor');el('sheet').innerHTML='<div class="sheet-head"><div><h2>'+esc(title)+'</h2>'+(sub?'<p class="sub">'+esc(sub)+'</p>':'')+'</div>'+btn('','close','','iconbtn','close','aria-label="Close dialog"')+'</div>'+body;el('overlay').hidden=false;for(let id of ['header','main','nav','toast','intake-footer'])el(id).inert=true;el('sheet').focus();mannequinClient.hydrate(el('sheet'));artPackClient.hydrate(el('sheet'))}
function closeSheet(){cancelPhotoAudit();cancelPhotoCleanup();const wasOpen=!el('overlay').hidden;if(typeof closeCaptureGuide==='function')closeCaptureGuide();disposeColorSampler();disposePhotoEditor();discardPendingRestore();el('overlay').hidden=true;for(let id of ['header','main','nav','toast','intake-footer'])el(id).inert=false;if(wasOpen)WardrobeFocus.restore(document,prevFocus,prevFocusKey);prevFocus=null;prevFocusKey=null;if(state.tab==='Style'&&!state.form)markSuggestionShown(work())}
function pieceSheet(r){const w=work(),g=getItem(w.outfit[r],w),locked=w.locked.includes(r),items=w.items.filter(x=>itemSlot(x)===r&&x.available!==false);state.modal={role:r};openSheet(slotName[r],(w.constructionNotice?'<p class="error" role="alert">'+esc(w.constructionNotice)+'</p>':'')+(g?'<div class="context">'+ico(locked?'lock':'info')+'<span>'+(locked?'Locked · other changes keep this piece':'Change only this piece. The rest stays.')+'</span></div>'+btn(locked?'Unlock this piece':'Lock this piece','lock',r,'btn',locked?'unlock':'lock'):'')+items.map(x=>'<button class="choice '+(g?.id===x.id?'selected':'')+'" data-act="choose" data-val="'+attr(r+'|'+x.id)+'" aria-pressed="'+(g?.id===x.id)+'" '+(locked&&g?.id!==x.id?'disabled':'')+'>'+art(x)+'<span><strong>'+esc(x.name)+'</strong><span class="sub" style="display:block">'+esc(x.color+(x.fit?' · '+x.fit:''))+'</span>'+(state.mode==='own'?'<span class="caption" style="display:block">'+esc(assessSwap(w,r,x))+'</span>':'')+'</span>'+(g?.id===x.id?'<span class="check">'+ico('check')+'</span>':'<span>'+ico('arrow')+'</span>')+'</button>').join('')+(!items.length?'<p class="sub">No '+slotName[r].toLowerCase()+' in this workspace yet. Record its garment type in Closet.</p>'+btn('Add a garment','add','','btn primary','plus'):'')+(g&&!locked?btn(!['top','bottom','shoes'].includes(r)?'Remove '+slotName[r].toLowerCase():'Clear this piece','choose',r+'|','btn','',''):'')+'','Choose a piece')
}
function anchorSheet(){const w=work(),favorites=new Set(state.mode==='own'?(liveFeedback()?.favorites||[]):[]),available=w.items.filter(g=>g.available!==false).sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id)));openSheet('Start with a piece',available.length?'<p class="sub">Choose something you want to wear. We’ll keep it locked until you unlock it.</p><div class="grid">'+available.map(g=>'<button class="tile" data-act="anchorChoose" data-val="'+attr(g.id)+'" '+(w.locked.includes(itemSlot(g))&&w.outfit[itemSlot(g)]!==g.id?'disabled':'')+'>'+art(g)+'<span class="name">'+esc(g.name)+'</span><span class="caption">'+slotName[itemSlot(g)]+(favorites.has(g.id)?' · Favorite':'')+(w.locked.includes(itemSlot(g))&&w.outfit[itemSlot(g)]===g.id?' · locked':'')+'</span></button>').join('')+'</div>':'<p class="sub">No available garments. Add a piece or make an existing garment available.</p>'+btn('Open closet','nav','Closet','btn primary','arrow')+btn('Add a piece','add','','btn','plus'))}
function whySheet(){
 const w=work();let body;
 if(w.requestMissing)body='<p class="strong">'+esc(w.match?.reason||'No supported result for this request.')+'</p><p>Your current pieces and locks are unchanged.</p><p class="sub">Change the occasion, update garment details, unlock a piece, or keep styling manually. A no-match here does not mean an outfit is unfashionable.</p>';
 else if(state.mode==='sample'&&!w.manual)body='<p class="strong">Example styling rationale</p><p>The ivory top contrasts with charcoal denim, while '+(w.outfit.shoes==='loafer'?'dark loafers shift the look more dressed-up.':'cream runners keep the visual palette light.')+'</p><p class="sub">This is a curated illustration, not a validated fit or personal styling verdict.</p>';
 else if(state.mode==='own'&&w.match?.status==='suggested')body='<p class="strong">Why this combination passed the current rules</p>'+(w.match.recipeName?'<p>'+esc(w.match.recipeName)+'</p>':'')+'<ul>'+w.match.reasons.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="sub">'+esc(w.match.notes.join(' '))+'</p>'+(w.match.bounded?'<p class="caption">Search limited to 20 candidates per unlocked core slot.</p>':'')+'<p class="caption">Based on your recorded types, colors, cuts, construction and occasion tags. Not a fit prediction or comprehensive judgment of fashion.</p>';
 else body='<p>This outfit is a manual draft, not a rule-checked recommendation.</p><p class="sub">You can still choose to wear it. Find outfit checks the limited styling rules and keeps locked pieces.</p>';
 openSheet('Why this look?',body);
}
// StorageManager estimates cover this whole origin (including app caches).
// They are not the backup budget and never gate or mutate wardrobe records.
let storageHealthSequence=0,storageProtectionPending=false;
const storageHealthVisible=()=>!el('overlay').hidden&&modalTitle==='Settings & backup'&&!!el('storage-durability');
const storageManager=()=>WardrobeStorageHealth.manager(typeof navigator==='undefined'?null:navigator);
function storageHealthMarkup(){return '<div class="stack"><h3>Browser storage</h3><p id="storage-durability" role="status" class="caption">Checking storage protection…</p><p id="storage-quota" class="caption">Checking browser capacity…</p><p id="storage-low" class="error" hidden></p>'+btn('Request storage protection','protectStorage','','btn','','id="storage-protect" disabled')+btn('Refresh storage information','refreshStorage','','textbtn','rotate')+'<p id="storage-request-status" role="status" aria-live="polite" class="caption"></p><p class="caption">Storage protection can reduce automatic eviction, but cannot prevent clearing browser data. Keep your original photos and private backups.</p></div>';}
async function refreshStorageHealth(message=''){
 if(!storageHealthVisible())return;
 const seq=++storageHealthSequence,view=el('storage-durability'),button=el('storage-protect');
 button.disabled=true;
 view.textContent='Checking storage protection…';el('storage-quota').textContent='Checking browser capacity…';
 el('storage-low').hidden=true;
 el('storage-request-status').textContent=storageProtectionPending?'Waiting for the browser to respond…':message;
 const health=await WardrobeStorageHealth.inspect(storageManager());
 if(!storageHealthVisible()||storageHealthSequence!==seq||el('storage-durability')!==view)return;
 const status=health.persistence.status,q=health.quota;
 view.textContent=status==='granted'?'Persistent storage is granted.':status==='not-granted'?'Persistent storage is not granted. Browser data may be evicted.':status==='unsupported'?'This browser does not report persistent storage.':'Storage protection status is unavailable. You can check again.';
 el('storage-quota').textContent=q.status==='ok'?'Estimated browser capacity for this site: '+mib(q.usage)+' used of '+mib(q.limit)+' · '+mib(q.remaining)+' estimated remaining. Includes app caches; not the backup size or guaranteed free space.':'Browser capacity estimate unavailable. Backup limits and save errors still apply.';
 if(q.status==='ok'&&q.low){const warning=el('storage-low');warning.hidden=false;warning.textContent='Browser storage may be running low. Export a current private backup if possible and keep the original photos. No data will be removed automatically.';}
 button.hidden=!health.canRequest||status==='granted';
 button.disabled=storageProtectionPending||button.hidden;
 if(storageProtectionPending)el('storage-request-status').textContent='Waiting for the browser to respond…';
}
async function requestStorageProtection(){
 if(!storageHealthVisible()||storageProtectionPending||el('storage-protect').disabled)return;
 storageProtectionPending=true;el('storage-protect').disabled=true;
 el('storage-request-status').textContent='Waiting for the browser to respond…';
 // No await before the actual browser permission request. Do not set global
 // busy or write to the closet; other actions remain available.
 const result=await WardrobeStorageHealth.request(storageManager());
 storageProtectionPending=false;
 const message=result.status==='granted'?'Browser reported that storage protection was granted.':result.status==='not-granted'?'The browser did not grant storage protection. You can continue using your closet; keep a private backup.':result.status==='timeout'?'Browser did not respond in time. Refresh storage information to check the current status.':'Storage protection could not be requested in this browser. Keep a private backup.';
 if(storageHealthVisible())await refreshStorageHealth(message);
}
// Explicit local-only recovery diagnostic; closing the sheet aborts it.
let photoAudit=null;
function cancelPhotoAudit(){if(photoAudit){photoAudit.abort();photoAudit=null;}}
function photoAuditMarkup(){return '<div class="stack"><h3>Photo availability</h3><p class="caption">Check saved originals, prepared images and outfit history directly from browser storage. This does not change your closet or recover missing files.</p>'+btn('Check saved photos','auditPhotos','','btn','','id="photo-audit-start"')+btn('Cancel check','stopPhotoAudit','','btn','','id="photo-audit-cancel" hidden')+'<p id="photo-audit-status" role="status" aria-live="polite" class="caption"></p></div>';}
function stopPhotoAudit(){
 cancelPhotoAudit();const view=el('photo-audit-status');if(!view)return;
 view.textContent='Photo check cancelled. No changes saved.';el('photo-audit-start').disabled=false;el('photo-audit-cancel').hidden=true;
}
async function auditSavedPhotos(){
 if(!storageHealthVisible()||storageStatus!=='ready'||busy||photoAudit)return;
 const view=el('photo-audit-status');if(!view)return;
 const controller=new AbortController();photoAudit=controller;
 const active=()=>photoAudit===controller&&storageHealthVisible()&&el('photo-audit-status')===view;
 el('photo-audit-start').disabled=true;el('photo-audit-cancel').hidden=false;
 view.textContent='Reading saved photos…';
 try{
  const r=await store.auditPhotos({signal:controller.signal,timeout:5000,onProgress:({checked,total})=>{if(active())view.textContent='Checked '+checked+' of '+total+' saved photo references…';}});
  if(!active())return;
  const groups=Object.values(r.groups),readable=groups.reduce((n,g)=>n+g.readable,0),unreadable=groups.reduce((n,g)=>n+g.unreadable,0),undecodable=groups.reduce((n,g)=>n+g.undecodable,0);
  const counts='Originals: '+r.groups.original.readable+' readable; prepared: '+r.groups.prepared.readable+' readable; history: '+r.groups.history.readable+' readable. ';
  view.textContent=(r.complete?'Check finished. ':'Check incomplete (browser response timed out). ')+r.checked+' of '+r.total+' photo references checked. '+counts+unreadable+' unreadable; '+undecodable+' read but could not decode. '+(r.complete&&r.total&&readable===r.total?'All saved photos checked in this snapshot decoded. If images are still missing in the closet, the display may be the problem. ':'')+'No changes saved. Keep existing private backups and original photos; this check is not a backup or durability guarantee.';
 }catch(e){if(active())view.textContent='Could not complete photo check. No changes saved. Keep your existing private backup and original photos.';}
 finally{if(active()){photoAudit=null;el('photo-audit-start').disabled=false;el('photo-audit-cancel').hidden=true;}}
}
// Maintenance is explicit and never removes any current or historical garment.
let cleanupTicket=null,cleanupReview=0;
function cancelPhotoCleanup(){cleanupReview++;cleanupTicket=null;store?.cancelCleanup?.();}
async function reviewPhotoCleanup(){
 if(busy||storageWarning||storageStatus!=='ready'||record.version!==7||state.form)return;
 openSheet('Unused photo storage','<p>Only old photo copies no longer referenced by your closet, saved outfits, worn history or retained recovery records can be removed. Keep a separate private backup first.</p><div id="cleanup-status" role="status" aria-live="polite">Checking local storage…</div>'+btn('Back to settings','settings','','btn'));
 const sequence=cleanupReview,view=el('cleanup-status'),active=()=>sequence===cleanupReview&&el('cleanup-status')===view&&!el('overlay').hidden;
 try{
  const ticket=await store.prepareCleanup(record.revision);
  if(!active())return;
  cleanupTicket=ticket;
  view.innerHTML='<p>'+ticket.count+' unused photo '+(ticket.count===1?'copy':'copies')+' · '+(ticket.bytes/1048576).toFixed(2)+' MiB of photo data. '+ticket.recoveryCount+' retained recovery '+(ticket.recoveryCount===1?'record':'records')+' protected.</p>'+(ticket.more?'<p class="caption">Additional copies may be available in a later review.</p>':'')+(ticket.count?btn('Remove unused photo copies','confirmPhotoCleanup','','btn danger'):'<p>Nothing eligible to remove.</p>');
 }catch(e){if(active())view.textContent='Storage could not be safely reviewed. No photos removed. '+e.message;}
}
async function confirmPhotoCleanup(){
 if(busy||!cleanupTicket||storageWarning||storageStatus!=='ready')return;
 const ticket=cleanupTicket,view=el('cleanup-status');cleanupTicket=null;
 busy=true;document.body.setAttribute('aria-busy','true');view.textContent='Removing reviewed unused copies and checking retained photos…';
 try{
  const result=await store.cleanup(ticket);
  if(result.photoVerificationFailed){
   storageWarning=unverifiedPhotoMessage;render();
   view.textContent='Unused copies were removed, but the retained photos could not be verified. Writes are paused. Return to settings to export your retained session backup before reloading.';
  }else view.textContent=result.count+' unused photo '+(result.count===1?'copy removed.':'copies removed.')+' Retained photo bytes verified.'+(result.more?' Return to settings for another review.':'');
 }catch(e){view.textContent='Removal did not complete. '+e.message;}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
}
function restorePicker(label){
 return btn(label,'chooseFile','backup-input','btn','rotate')+'<input type="file" accept=".json,.wardrobe-backup,application/json,application/octet-stream" class="file-input" tabindex="-1" aria-hidden="true" id="backup-input" aria-label="Choose Wardrobe backup">'+btn('Cancel backup validation','cancelRestoreValidation','','btn','','id="backup-validation-cancel" hidden');
}
function settings(){
 const budget=storageStatus==='ready'?WardrobeBackup.budget(record.data):null;
 const mib=n=>(n/1048576).toFixed(1)+' MiB';
 openSheet('Settings & backup','<p class="sub">Your closet stays in this browser. No wardrobe uploads.</p>'+(document.querySelector('meta[name="wardrobe-release"]')?'<div class="stack"><h3>Offline access</h3><p id="offline-status" role="status" class="sub">'+esc(window.WardrobePWA?.message||'Checking offline access…')+'</p><p class="caption">Private hosting may require sign-in. On iPhone, open directly in Safari and add to Home Screen. Local data remains on this browser or installed app; keep a private backup.</p></div>':'')+btn('Illustration downloads','artDownloads','','btn','down')+btn('Switch workspace','workspace','','btn','arrow')+storageHealthMarkup()+(storageStatus==='ready'?photoAuditMarkup():'')+(storageStatus==='ready'&&!storageWarning&&record.version===7?btn('Review unused photo storage','reviewPhotoCleanup','','btn',''):'')+(state.mode==='own'&&storageStatus==='ready'?btn('Outfit feedback','feedbackLog','','btn','arrow'):'')+
 (storageStatus==='ready'?'<p class="caption">Estimated backup size (JSON): '+mib(budget.size)+' of 100 MiB'+(budget.size>budget.cap?' · compact backup required':' · '+mib(budget.remaining)+' remaining')+'. Export regularly; the browser can erase local records.</p>'+(budget.remaining<16*1048576?'<p class="error">JSON backup capacity is low. Compact backups store repeated exact photos once. New unique photos still use capacity; no photos or history will be removed automatically.</p>':'')+'<p class="caption">Encoded photo data: Closet '+mib(budget.closet)+' · Saved looks '+mib(budget.saved)+' · Worn history '+mib(budget.worn)+'. History preserves its own exact photos; archiving does not reduce the backup. These figures are not browser disk usage.</p>'+btn(storageWarning?'Export retained session backup':'Export private backup','exportBackup','','btn primary','arrow')+btn(storageWarning?'Export compact session backup':'Export compact backup','exportCompact','','btn','arrow')+'<p class="caption">The standard export uses JSON when it fits, otherwise compact. Compact stores each exact photo once, with no resizing. Compact files require this updated app.</p>'+(storageWarning?'<p class="error">Export the retained session copies before reloading. Restore is paused in this session.</p>':restorePicker('Restore backup'))+'<p class="caption">Restoring replaces your whole current closet after validation and confirmation. Backup files include original photos and are not encrypted. Backups with prepared photos require the updated app; do not downgrade after saving prepared views, exceeding the JSON capacity or recording feedback. Feedback is included in private backups.</p>':'<p class="error" role="alert">'+esc(storageError||'Local storage is loading.')+'</p>'+(storageStatus==='recovery'?'<p>Choose a separate private backup. The app will validate it first. If you confirm, the damaged record is retained in browser storage and the backup becomes the active closet. Recovery may require additional browser space. Keep your file separately.</p>'+restorePicker('Choose recovery backup'):'') )+
 '<div id="backup-status" role="status" aria-live="polite" tabindex="-1" class="caption"></div><p class="caption">Examples reset on reload. No live retailer data or fit prediction.</p>'); void refreshStorageHealth();
}
// Offline illustrations are separate from app-shell readiness and local wardrobe data.
let artJob=null,artMessage='',artInspectSequence=0;
const artSheetVisible=()=>!el('overlay').hidden&&modalTitle==='Illustration downloads';
const mib=n=>(n/1048576).toFixed(1)+' MiB';
function artDownloads(){
 openSheet('Illustration downloads','<p class="sub">Save approved mannequin artwork for offline use. This does not download your photos or change your closet, mappings or saved looks.</p><div id="art-download-status" role="status" aria-live="polite" class="caption">'+esc(artMessage)+'</div><div id="art-download-list" class="stack"><p class="caption">Checking saved artwork…</p></div>'+btn('Back to settings','settings','','textbtn','back'));
 refreshArtDownloads();
}
async function refreshArtDownloads(){
 const seq=++artInspectSequence;
 try{
  const status=await artOffline.inspect();
  if(seq!==artInspectSequence||!artSheetVisible())return;
  const disabled=artJob||!status.canWrite?'disabled':'';
  const list=status.current.map(x=>{
   const p=approvedArtRegistry.get(x.id),progress=x.ready?'Verified · saved on this browser':x.retained?x.count+' of '+x.total+' files verified':'Not downloaded';
   return '<div class="stack" style="gap:6px"><h3>'+esc(p.exportVersion)+'</h3><p class="caption">Version '+esc(x.id.slice(0,12))+' · '+p.approvedCases.length+' supported compositions</p><p class="sub">'+esc(progress)+(x.retained?' · '+mib(x.bytes):'')+'</p>'+(x.ready?btn('Verify / repair artwork','artDownload',x.id,'btn','rotate',disabled):btn(x.retained?'Resume / repair download':'Download artwork','artDownload',x.id,'btn primary','down',disabled))+(x.retained?btn('Remove offline copy','artRemoveAsk',x.id,'textbtn','',disabled):'')+'</div><div class="rule"></div>';
  }).join('');
  const older=status.older.map(id=>'<div class="stack" style="gap:4px"><h3>Older artwork version</h3><p class="caption">'+esc(id.slice(0,12))+' · Not included in this app build. Removing its offline files does not change any saved look.</p>'+btn('Remove offline copy','artRemoveAsk',id,'btn','',disabled)+'</div>').join('');
  el('art-download-list').innerHTML=(artJob?'<p class="sub">Artwork operation in progress. You can close this sheet; progress may stop if you close the app.</p>':'')+(status.current.length?list:'<p class="sub">No new approved artwork packages are included in this build. Original six equivalents remain bundled.</p>')+older+(!status.canWrite?'<p class="caption">This browser cannot safely manage versioned offline artwork. Use a compatible secure browser; online illustration remains separate.</p>':'')+'<p class="caption">'+status.retained+' of '+status.maxPacks+' saved artwork versions. Up to 32 MiB per version. Browser storage can be evicted; a verified copy is not a permanent backup. The app shell must also be offline-ready.</p>';
 }catch(e){if(seq===artInspectSequence&&artSheetVisible())el('art-download-list').innerHTML='<p class="error" role="alert">Could not check artwork storage. Your closet is unchanged.</p>'+btn('Retry check','artDownloads','','btn','rotate');}
}
function artProgress(message){
 artMessage=message;if(artSheetVisible())el('art-download-status').textContent=message;
}
async function artDownload(id){
 if(artJob||!approvedArtRegistry.has(id))return;
 artJob={id,kind:'download'};artProgress('Checking artwork…');refreshArtDownloads();
 try{const result=await artOffline.download(id,p=>artProgress('Verified '+p.count+' of '+p.total+' files · '+mib(p.bytes)));
  artPackClient.clearFrames();artPackClient.retryUnavailable(el('main'));artProgress('Artwork verified and saved · '+mib(result.bytes)+'.');
 }catch(e){artProgress('Download incomplete. '+(e?.message||'Reconnect and repair.')+' Any verified files can be reused.');}
 finally{artJob=null;refreshArtDownloads();}
}
function artRemoveAsk(id){
 if(artJob)return;
 openSheet('Remove offline artwork?','<p>This removes only the saved artwork files for version '+esc(id.slice(0,12))+'. Original photos, mappings, saved and worn looks stay unchanged. If this version is no longer included in the app, it cannot be downloaded from this build.</p>'+btn('Keep artwork','artDownloads','','btn')+btn('Remove offline copy','artRemove',id,'btn danger'));
}
async function artRemove(id){
 if(artJob)return;
 artJob={id,kind:'remove'};artProgress('Removing offline copy…');artDownloads();
 try{await artOffline.remove(id);artPackClient.clearFrames();artProgress('Offline copy removed. Closet and history are unchanged.');}
 catch(e){artProgress('Could not remove saved artwork. '+(e?.message||''));}
 finally{artJob=null;refreshArtDownloads();}
}
function workspaceSheet(){openSheet('Choose workspace',btn('Example studio','switch','sample','btn'+(state.mode==='sample'?' primary':''),'shirt')+'<p class="sub">Six fictional garments and eight existing illustrated combinations. Safe to explore.</p>'+btn('My closet','switch','own','btn'+(state.mode==='own'?' primary':''),'photo')+'<p class="sub">Your actual photos, saved outfits and worn history stay in this browser. Examples never enter your wardrobe.</p>')}
function getLook(id){return (state.looks==='Worn'?work().worn:work().saved).find(x=>x.id===id);}
function lookSheet(id){
 const w=work(),s=getLook(id);if(!s)return;
 const worn=state.looks==='Worn',own=state.mode==='own',reuse=own?resolveSavedLook(w,s):null;state.viewLook=s.id;
 openSheet(lookTitle(s),lookArt(s).replace('class="art multi-look"','class="art look-detail-art multi-look"').replace('class="art"','class="art look-detail-art"')+(s.art?btn('View saved illustration','snapshotMannequin',s.id,'btn','arrow'):s.pieces.some(g=>g.canonical?.artLink)?'<p class="caption">Historical illustration unavailable for these exact pieces. Original photos and historical mappings stay unchanged.</p>':'')+'<p class="sub">'+esc(s.intent+' · '+lookDate(s))+' · '+lookRepresentation(s)+'</p><p class="caption">'+(s.source==='sample'?'Example snapshot':s.manual?'Manual outfit snapshot':'Rule-checked when saved')+' · Historical pieces stay unchanged.</p>'+(s.tuck&&s.tuck!=='unspecified'?'<p class="caption">Top: '+esc(tuckLabel[s.tuck])+'</p>':'')+slots.filter(r=>s.outfit[r]).map(r=>{const g=inSnapshot(s,s.outfit[r]);return '<div class="row between"><span>'+esc(g.name)+'</span><span class="caption">'+esc(slotName[r])+'</span></div>'}).join('')+
 (own?(reuse.missing.length||reuse.issues.hard.length?'<p class="sub">'+esc(reuse.missing.length?'Unavailable or changed category/type: '+reuse.missing.join(', '):reuse.issues.hard[0])+'. Style with available pieces instead.</p>':btn('Use these pieces again','reuseLook',id,'btn primary','arrow')):'')+
 (worn&&own?btn(s.photo?'Change worn photo':'Attach worn photo','chooseFile','worn-input','btn','camera')+'<input class="file-input" tabindex="-1" aria-hidden="true" type="file" accept="image/jpeg,image/png,image/webp" id="worn-input" aria-label="Attach an actual worn photo"><p class="caption">Optional · original image stays local.</p><div id="worn-error" class="error" role="alert" hidden></div><div id="worn-status" role="status" class="caption"></div>':'')+btn(worn?'Remove worn entry':'Remove saved look','removeLook',id,'btn danger'));
}
function reuseLook(id){
 const s=getLook(id);if(!s||state.mode!=='own')return;
 const r=resolveSavedLook(work(),s);
 if(r.missing.length||r.issues.hard.length)return toast(r.issues.hard[0]||'Some historical pieces are no longer available.');
 openSheet('Use this look again?','<p>Load the current versions of these pieces and saved styling details into Style. Your historical look stays unchanged.</p>'+(r.changed.length?'<p class="sub">Updated since this snapshot: '+esc(r.changed.join(', '))+'.</p>':'')+'<p class="sub">This replaces your current draft and clears its locks. The loaded look is a manual choice until checked again.</p>'+btn('Use current pieces','confirmReuse',id,'btn primary','arrow')+btn('Cancel','look',id,'btn'));
}
function confirmReuse(id){
 const s=getLook(id);if(state.mode!=='own'||!s)return;
 const w=work(),r=resolveSavedLook(w,s);if(r.missing.length||r.issues.hard.length)return lookSheet(id);
 w.outfit={...r.outfit};w.tuck=r.tuck;w.constructionNotice='';w.locked=[];w.intent=s.intent;w.view='Layout';w.manual=true;w.match=null;w.requestMissing=false;
 state.tab='Style';closeSheet();render({reset:true});toast('Loaded current pieces · historical look unchanged.');
}
let toastTimer;
function toast(message,undo=null){clearTimeout(toastTimer);state.notice=undo;el('toast').innerHTML='<span>'+esc(message)+'</span>'+btn(undo?'Undo':'Dismiss',undo?'undo':'hideToast','','','', 'aria-label="'+(undo?'Undo last action':'Dismiss notification')+'"');el('toast').hidden=false;if(!undo)toastTimer=setTimeout(expireToast,4500)}
function expireToast(){if(el('toast').contains?.(document.activeElement)){toastTimer=setTimeout(expireToast,4500);return;}hideToast();}
function hideToast(){clearTimeout(toastTimer);const focused=el('toast').contains?.(document.activeElement);el('toast').hidden=true;state.notice=null;if(focused&&el('overlay').hidden)WardrobeFocus.restore(document,null,null);}
function startAdd(){if(storageWarning){toast(storageWarning);return;}if(storageStatus!=='ready'){toast('Local storage is not ready. No garment added.');return;}closeSheet();if(state.mode==='sample'){state.mode='own';resetClosetFilters();state.shopExample=false;}state.tab='Closet';state.closetView='Active';resetClosetFilters();state.editId=null;state.form=blankForm();render({reset:true})}
const photoFailure=e=>typeof e?.code==='string'&&e.code.startsWith('photo-')?e.message:'This photo could not be decoded. Try a compatible JPEG, PNG or WebP copy.';
async function requestPhoto(file,commit,err){
 if(!file||busy)return;
 busy=true;document.body.setAttribute('aria-busy','true');
 let photo;
 try{photo=await WardrobeStorage.verifyPhoto(file);}
 catch(e){err('Photo not accepted. '+photoFailure(e));return;}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
 await commit(photo);
}
function errMsg(id,m){const x=el(id);if(x){x.hidden=false;x.textContent=m}}
// The assessment lives only in the draft, tied to the exact original and
// selected framing. Metadata-only edits of existing pieces do not re-decode
// or reclassify stored photos. No schema or historical snapshot changes.
const pairRole=role=>['shoes','accessory'].includes(role);
function currentPhotoQuality(f){
 const q=f?.quality;
 return q&&q.photo===f.photo&&q.view===f.photoView?q:null;
}
function canSaveIntake(f){
 if(!canSaveForm(f))return false;
 if(f.original&&f.photo===f.original.photo&&f.photoView===(f.original.photoView||null))return true;
 const q=currentPhotoQuality(f);
 return !!q&&(q.result.state==='clear'||q.result.state==='review'&&q.confirmed);
}
function photoQualityControl(f,disabled){
 const q=currentPhotoQuality(f);if(!q)return '';
 const {state:level,message}=q.result;
 return '<div class="notice photo-quality" id="photo-quality" role="status"><strong>'+esc(level==='clear'?'Photo checked':level==='review'?'Review photo':level==='adjust'?'Adjust or retake':'Photo needs replacement')+'</strong><p class="caption">'+esc(message)+'</p>'+
 (level==='review'?(q.confirmed?'<p class="caption">You confirmed the whole garment.</p>':btn('Whole item is visible and clear','confirmPhotoQuality','','btn','check',disabled)):'')+'</div>';
}
function confirmPhotoQuality(){
 const q=currentPhotoQuality(state.form);if(!q||q.result.state!=='review'||busy)return;
 q.confirmed=true;render();
}
function setQuality(f,result){
 f.quality={photo:f.photo,view:f.photoView,result,confirmed:false};
}
async function intakePhoto(file){
 const f=state.form;
 if(!f||!file||busy||!f.role)return;
 busy=true;document.body.setAttribute('aria-busy','true');f.error='';f.pending='Checking photo…';render();
 try{
  const verified=await WardrobeStorage.verifyPhoto(file);
  const assessed=await WardrobeCaptureQuality.inspectBlob(verified,{pair:pairRole(f.role)});
  if(state.form===f){
   if(assessed.state==='reject')f.error=assessed.message+' Your previous photo and details are unchanged.';
   else {f.photo=verified;f.photoView=null;f.photoOptionsOpen=false;f.colorEvidence=null;f.shapeEvidence=null;setQuality(f,assessed);clearFormMapping(f);}
  }
 }catch(e){if(state.form===f)f.error=photoFailure(e)+' Your original photo, previous framing and other details are unchanged.';}
 finally{busy=false;document.body.removeAttribute('aria-busy');f.pending='';render();}
}
function changeIntakeRole(v){
 const f=state.form;if(!f||!roles.includes(v))return;
 const prior=f.role;if(prior!==v){clearFormMapping(f);f.details={};f.colorEvidence=null;f.shapeEvidence=null;}
 f.role=v;
 const q=currentPhotoQuality(f);
 if(q&&pairRole(prior)!==pairRole(v)){
  // Do not silently approve two objects when changing to a single-item role.
  if(!pairRole(v)&&q.result.paired)setQuality(f,{state:'adjust',code:'multiple',pairCandidate:true,message:'This frame contains two objects. Crop to one garment or retake.'});
  else if(pairRole(v)&&q.result.pairCandidate)setQuality(f,{state:'review',code:'pair',paired:true,message:'Two comparable objects are visible. Confirm both belong to this one piece.'});
 }
 render();
}
// Optional editor. The only source is the already verified original. Draft
// changes do not persist until the garment itself is saved.
let photoEditor=null;
function disposePhotoEditor(){
 const e=photoEditor;photoEditor=null;
 if(!e)return;
 cancelVision(e);e.controller?.abort();e.applyController?.abort();
 for(const lease of e.leases||[])lease.release();
 e.cropObserver?.disconnect();e.drag=null;e.leases=[];e.image=null;e.savedImage=null;e.cropUndo=null;
 shrinkPhotoCanvas('photo-frame');shrinkPhotoCanvas('photo-removal-review');shrinkPhotoCanvas('photo-crop-source');
 el('photo-original-preview')?.removeAttribute('src');
}
const currentPhotoEditor=e=>photoEditor===e&&state.form===e.form&&e.form.photo===e.source;
async function preparePhoto(automatic=false){
 const f=state.form;if(!f?.photo||busy)return;
 disposePhotoEditor();
 const editor={form:f,source:f.photo,view:f.photoView?W.photoPrep.geometry(f.photoView):W.photoPrep.initial(),image:null,preserved:f.photoView||null,savedImage:null,previewMode:'prepared',reviewAvailable:false,inspecting:false,cropUndo:null,cropMessage:'',controller:new AbortController(),leases:[]};
 photoEditor=editor;openSheet('Prepare photo','<p role="status">Opening original photo…</p>');
 try{
  const open=async source=>{
   const lease=await WardrobePhotoInput.openDecoded(source,{signal:editor.controller.signal});
   if(!currentPhotoEditor(editor)){lease.release();return null;}
   editor.leases.push(lease);return lease.image;
  };
  editor.image=await open(editor.source);
  if(!currentPhotoEditor(editor)||!editor.image)return;
  if(editor.preserved){editor.savedImage=await open(editor.preserved.image);if(!currentPhotoEditor(editor)||!editor.savedImage)return;}

  openSheet('Prepare photo','<div class="photo-editor-preview"><div class="photo-preview-tabs" role="group" aria-label="Photo preview">'+btn('Crop','photoPreview','crop','btn','','id="photo-mode-crop" aria-pressed="false"')+btn('Prepared','photoPreview','prepared','btn','','id="photo-mode-prepared" aria-pressed="true"')+btn('Original','photoPreview','original','btn','','id="photo-mode-original" aria-pressed="false"')+'</div><div class="photo-editor-stage" id="photo-editor-stage"><img id="photo-original-preview" src="'+attr(photoUrl(editor.source))+'" alt="Unchanged original garment photo" hidden><canvas id="photo-frame" role="img" aria-label="Cropped and rotated photo preview"></canvas><canvas id="photo-removal-review" role="img" aria-label="Prepared frame with removed pixels highlighted in pink" hidden></canvas><div id="photo-crop-stage" hidden><div id="photo-crop-image"><canvas id="photo-crop-source" role="img" aria-label="Rotated original with crop selection"></canvas><div id="photo-crop-selection"><span class="crop-handle" data-crop-handle="nw"></span><span class="crop-handle" data-crop-handle="n"></span><span class="crop-handle" data-crop-handle="ne"></span><span class="crop-handle" data-crop-handle="w"></span><span class="crop-handle" data-crop-handle="e"></span><span class="crop-handle" data-crop-handle="sw"></span><span class="crop-handle" data-crop-handle="s"></span><span class="crop-handle" data-crop-handle="se"></span></div></div></div></div><p id="photo-frame-caption" class="caption" role="status">Prepared</p></div><div class="photo-editor-tools" id="photo-editor-tools">'+btn('Prepare automatically','autoPhotoPrepare','','btn primary','','id="photo-auto-prepare"')+btn('Suggest crop','suggestPhotoCrop','','btn','','id="photo-suggest-crop"')+visionControls()+'<p id="photo-crop-status" class="caption" role="status" aria-live="polite" hidden></p>'+btn('Try contrast-based crop','suggestContrastCrop','','btn','','id="photo-contrast-crop" hidden')+'<div class="row photo-prep-actions">'+btn('Rotate left','rotatePhoto','left','btn','','id="photo-rotate-left"')+btn('Rotate right','rotatePhoto','right','btn','','id="photo-rotate-right"')+'</div><details id="photo-edge-controls"><summary>Fine crop adjustment</summary><div class="photo-trims">'+['Left','Top','Right','Bottom'].map((label,i)=>'<label class="photo-trim" for="photo-trim-'+i+'"><span>'+label+' <output id="photo-trim-value-'+i+'"></output></span><input id="photo-trim-'+i+'" data-photo-trim="'+i+'" type="range" min="0" max="90" step="1" aria-label="Trim '+label.toLowerCase()+' edge"></label>').join('')+'</div></details>'+btn('Try plain background removal','togglePhotoBackground','','btn','photo','id="photo-background" aria-pressed="false"')+'<p id="photo-background-status" class="caption" role="status" aria-live="polite">Best on a plain, contrasting background.</p>'+btn('Try contrast-based removal','tryContrastBackground','','btn','','id="photo-contrast-background" hidden')+btn('Reset frame','resetPhotoFrame','','btn')+'</div><div class="photo-editor-footer"><p id="photo-auto-status" class="caption" role="status" aria-live="polite" hidden></p>'+btn('Inspect removed area','inspectPhotoRemoval','','btn','','id="photo-removal-toggle" aria-pressed="false" hidden')+'<p id="photo-frame-error" class="error" role="alert" hidden></p><p id="photo-apply-status" class="caption" role="status" hidden></p><div class="row photo-prep-actions">'+btn('Cancel','close','','btn','','id="cancel-photo-frame"')+btn('Use framing','applyPhotoFrame','','btn primary','check','id="apply-photo-frame"')+'</div></div>');
  el('sheet').setAttribute('data-photo-editor','true');bindCropStage(editor);
  refreshPhotoFrame();if(automatic===true&&editor.ready&&!editor.view.background)await autoPhotoPrepare();else visionCheck(editor);
 }catch(e){if(currentPhotoEditor(editor)){disposePhotoEditor();openSheet('Photo preparation unavailable','<p class="error" role="alert">'+esc(e?.code==='photo-timeout'?e.message:'Could not open the photo for framing.')+' Your original and previously accepted framing are unchanged.</p>'+btn('Try again','preparePhoto','','btn primary')+btn('Return to garment','close','','btn'));}}
}
function refreshPhotoFrame(){
 const e=photoEditor;if(!e?.image)return;
 setAutoPhotoStatus('');
 const edges=e.view.edges;
 for(let i=0;i<4;i++){const x=el('photo-trim-'+i);x.max=90-edges[(i+2)%4];x.value=edges[i];x.setAttribute('aria-valuetext',edges[i]+' percent trimmed');el('photo-trim-value-'+i).textContent=edges[i]+'%';}
 try{drawEditorFrame(e);e.ready=true;e.reviewAvailable=false;e.inspecting=false;const review=el('photo-removal-review');if(review){review.width=1;review.height=1;}updateBackgroundStatus(e.preserved?'Previously accepted framing · kept exactly unless you change it.':undefined);el('photo-frame-error').hidden=true;}
 catch{e.ready=false;e.reviewAvailable=false;e.inspecting=false;shrinkPhotoCanvas('photo-removal-review');updateBackgroundStatus();el('apply-photo-frame')?.setAttribute('disabled','');errMsg('photo-frame-error','Preview could not be drawn. Reset frame to retry, or cancel to keep the previous photo.');}
}
function drawEditorFrame(e){
 const canvas=el('photo-frame');
 if(e.preserved&&e.savedImage){canvas.width=W.photoPrep.WIDTH;canvas.height=W.photoPrep.HEIGHT;canvas.getContext('2d').drawImage(e.savedImage,0,0);}
 else W.photoPrep.draw(canvas,e.image,e.view);
}
function forgetPreserved(e){e.preserved=null;e.savedImage=null;e.visionUndo=null;}
function clearCropSuggestion(e){e.cropUndo=null;e.cropMessage='';e.contrastAvailable=false;}
function updateCropStatus(){
 const e=photoEditor,button=el('photo-suggest-crop'),status=el('photo-crop-status');if(!e||!button||!status)return;
 button.textContent=e.cropUndo?'Undo suggested crop':'Suggest crop';button.disabled=!e.ready||!!e.view.background;
 const message=e.view.background?'Keep background to suggest a crop.':(e.cropMessage||'');status.textContent=message;status.hidden=!message;
 const contrast=el('photo-contrast-crop');if(contrast){contrast.hidden=!e.contrastAvailable||!!e.view.background||!!e.cropUndo;contrast.disabled=!e.ready;}
}
function suggestPhotoCrop(contrast=false){
 const e=photoEditor;if(!e?.ready||e.view.background||e.drag||busy||state.form!==e.form||e.form.photo!==e.source)return;
 if(e.cropUndo){const previous=e.cropUndo;clearCropSuggestion(e);Object.assign(e,previous);e.cropMessage='Previous framing restored.';refreshPhotoFrame();return;}
 let result;try{result=(contrast?W.photoPrep.suggestContrastCrop:W.photoPrep.suggestCrop)(e.image,e.view.turn,document.createElement('canvas'));}catch{result={ok:false,reason:'Could not suggest a crop on this device.'};}
 if(!result.ok){e.contrastAvailable=!contrast&&['top','bottom','layer'].includes(e.form.role);e.cropMessage='No crop suggested. '+result.reason+' Current framing kept.'+(e.contrastAvailable?' If the garment is centered and much darker or lighter than the surface, try contrast-based crop.':'');updateCropStatus();return;}
 if(e.view.edges.every((n,i)=>n===result.view.edges[i])){e.cropMessage='Current crop already matches the suggestion.';updateCropStatus();return;}
 const previous={view:W.photoPrep.geometry(e.view),preserved:e.preserved,savedImage:e.savedImage};
 e.cropUndo=previous;forgetPreserved(e);if(e.previewMode==='original')e.previewMode='prepared';e.view=result.view;e.cropMessage=(contrast?'Contrast-based crop':'Suggested crop')+' · check every garment edge. Adjust edges, undo, or use framing.';e.contrastAvailable=false;refreshPhotoFrame();
 if(!e.ready){clearCropSuggestion(e);Object.assign(e,previous);e.cropMessage='Could not draw the suggested crop. Previous framing kept.';refreshPhotoFrame();}
}

function drawCropSelection(e,view=e.view){
 const selection=el('photo-crop-selection');if(!selection?.style)return;
 const [l,t,r,b]=view.edges;
 Object.assign(selection.style,{left:l+'%',top:t+'%',width:(100-l-r)+'%',height:(100-t-b)+'%'});
}
function sizeCropStage(e){
 const stage=el('photo-crop-stage'),image=el('photo-crop-image');
 if(!currentPhotoEditor(e)||!e.cropSize||!stage?.getBoundingClientRect)return;
 const bounds=stage.getBoundingClientRect(),{width,height}=e.cropSize;
 const scale=Math.min((bounds.width-24)/width,(bounds.height-24)/height);
 if(scale>0)Object.assign(image.style,{width:width*scale+'px',height:height*scale+'px'});
}
function bindCropStage(e){
 const image=el('photo-crop-image'),stage=el('photo-crop-stage');
 if(!image?.addEventListener)return;
 if(typeof ResizeObserver!=='undefined'){e.cropObserver=new ResizeObserver(()=>sizeCropStage(e));e.cropObserver.observe(stage);}
 const cancel=event=>{if(!e.drag||(event&&event.pointerId!==e.drag.id))return;const id=e.drag.id;e.drag=null;try{image.releasePointerCapture(id);}catch{}drawCropSelection(e);updateRemovalReview();};
 image.addEventListener('pointerdown',event=>{
  if(!currentPhotoEditor(e)||busy||e.view.background||e.previewMode!=='crop'||e.drag||event.button!==0)return;
  const box=image.getBoundingClientRect();if(!box.width||!box.height)return;
  const handle=event.target.dataset.cropHandle||(event.target.id==='photo-crop-selection'?'move':null);
  if(!handle)return;
  try{image.setPointerCapture(event.pointerId);}catch{return;}
  e.drag={id:event.pointerId,x:event.clientX,y:event.clientY,width:box.width,height:box.height,handle,start:W.photoPrep.geometry(e.view),view:W.photoPrep.geometry(e.view)};event.preventDefault();updateRemovalReview();
 });
 image.addEventListener('pointermove',event=>{
  const d=e.drag;if(!d||d.id!==event.pointerId)return;
  d.view=W.photoPrep.dragCrop(d.start,d.handle,100*(event.clientX-d.x)/d.width,100*(event.clientY-d.y)/d.height);drawCropSelection(e,d.view);
 });
 image.addEventListener('pointerup',event=>{
  const d=e.drag;if(!d||d.id!==event.pointerId)return;
  const view=W.photoPrep.dragCrop(d.start,d.handle,100*(event.clientX-d.x)/d.width,100*(event.clientY-d.y)/d.height);cancel();
  if(!currentPhotoEditor(e)||busy||view.edges.every((n,i)=>n===e.view.edges[i]))return;
  clearCropSuggestion(e);forgetPreserved(e);e.view=view;refreshPhotoFrame();
 });
 image.addEventListener('pointercancel',cancel);image.addEventListener('lostpointercapture',cancel);
}
function setPhotoPreview(mode){
 const e=photoEditor;if(!e?.ready||busy||e.drag||e.inspecting||!['crop','prepared','original'].includes(mode)||(mode==='crop'&&e.view.background))return;
 e.previewMode=mode;updateRemovalReview();
}
function updateRemovalReview(){
 const e=photoEditor,toggle=el('photo-removal-toggle'),frame=el('photo-frame'),review=el('photo-removal-review');if(!e||!toggle||!frame||!review)return;
 toggle.hidden=!e.reviewAvailable;toggle.textContent=e.inspecting?'Show cutout':'Inspect removed area';toggle.setAttribute('aria-pressed',String(e.inspecting));
 if(e.view.background&&e.previewMode==='crop'||e.inspecting)e.previewMode='prepared';
 const mode=e.previewMode||'prepared',blocked=!!(busy||e.drag||e.inspecting||!e.ready);
 const crop=el('photo-crop-stage'),original=el('photo-original-preview');
 frame.hidden=!!e.inspecting||mode!=='prepared';review.hidden=!e.inspecting;
 if(original)original.hidden=e.inspecting||mode!=='original';
 if(crop){
  crop.hidden=e.inspecting||mode!=='crop';
  if(!crop.hidden&&!e.drag&&crop.getBoundingClientRect){
   try{e.cropSize=W.photoPrep.drawCropSource(el('photo-crop-source'),e.image,e.view);sizeCropStage(e);drawCropSelection(e);}
   catch{e.previewMode='prepared';crop.hidden=true;frame.hidden=false;errMsg('photo-frame-error','Crop handles unavailable. Use fine crop adjustment.');}
  }
 }
 for(const name of ['crop','prepared','original']){
  const b=el('photo-mode-'+name);if(b){b.disabled=blocked||(name==='crop'&&!!e.view.background);b.setAttribute('aria-pressed',String(!e.inspecting&&e.previewMode===name));}
 }
 for(const id of ['photo-rotate-left','photo-rotate-right',...Array.from({length:4},(_,i)=>'photo-trim-'+i)]){const c=el(id);if(c)c.disabled=blocked||!!e.view.background;}
 el('photo-frame-caption').textContent=e.inspecting?'Removed pixels in pink':e.previewMode==='crop'?'Drag edges or corners; drag inside to move':e.previewMode==='original'?'Original · unchanged':'Prepared · review all edges';
 const apply=el('apply-photo-frame');if(apply)apply.disabled=blocked||mode==='original';
 const auto=el('photo-auto-prepare');if(auto)auto.disabled=blocked||!!e.view.background;
}
function inspectPhotoRemoval(){const e=photoEditor;if(!e?.ready||!e.reviewAvailable||busy)return;e.inspecting=!e.inspecting;updateRemovalReview();}
function updateBackgroundStatus(message='Optional · best on a plain, contrasting background with the garment in frame.'){
 const active=!!photoEditor?.view.background,b=el('photo-background');
 if(!b)return;const alternate=el('photo-contrast-background');if(alternate)alternate.hidden=true;b.textContent=active?'Keep background instead':'Try plain background removal';b.setAttribute('aria-pressed',String(active));el('photo-frame').dataset.cutout=String(active);el('photo-background-status').textContent=message;updateRemovalReview();updateCropStatus();if(photoEditor)visionState(photoEditor);
}
function tryPhotoBackground(contrast=false){
 const e=photoEditor;if(!e?.ready||e.drag||busy)return;
 const canvas=el('photo-frame');let result;
 try{result=W.photoPrep.isolate(canvas,document.createElement('canvas'),el('photo-removal-review'),contrast);}
 catch{shrinkPhotoCanvas('photo-removal-review');e.reviewAvailable=false;e.inspecting=false;try{drawEditorFrame(e);}catch{e.ready=false;}result={ok:false,reason:'Could not produce a cutout on this device.'};}
 if(!result.ok){
  const alternate=!contrast&&e.ready&&['top','bottom','layer'].includes(e.form.role)&&result.reason.includes('uneven lighting');
  updateBackgroundStatus(result.reason+(e.ready?' Current framing kept.':' Cancel to keep the previous photo.')+(alternate?' A centered dark item on a light surface, or the reverse, may work with contrast-based removal.':''));
  const b=el('photo-contrast-background');if(b)b.hidden=!alternate;
  if(!e.ready)el('apply-photo-frame')?.setAttribute('disabled','');return;
 }
 setAutoPhotoStatus('');clearCropSuggestion(e);forgetPreserved(e);e.previewMode='prepared';e.reviewAvailable=true;e.inspecting=false;e.view={...e.view,background:W.photoPrep.BACKGROUND};
 updateBackgroundStatus((contrast?'Contrast-based cutout preview':'Cutout preview')+' · inspect removed area for missing fabric, then show cutout to check shadows or objects. Keep the background if unsure.');
}
function togglePhotoBackground(){
 const e=photoEditor;if(!e?.ready||e.drag||busy)return;
 if(e.view.background){const previous=e.visionUndo;clearCropSuggestion(e);forgetPreserved(e);if(previous)Object.assign(e,previous);else e.view=W.photoPrep.plainGeometry(e.view);refreshPhotoFrame();return;}
 tryPhotoBackground();
}
function rotatePhoto(direction){if(photoEditor?.image&&!busy&&!photoEditor.drag&&!photoEditor.view.background){clearCropSuggestion(photoEditor);forgetPreserved(photoEditor);if(photoEditor.previewMode==='original')photoEditor.previewMode='prepared';photoEditor.view=W.photoPrep.rotate(photoEditor.view,direction==='right');refreshPhotoFrame();}}
function resetPhotoFrame(){if(photoEditor?.image&&!busy&&!photoEditor.drag){photoEditor.previewMode='prepared';clearCropSuggestion(photoEditor);forgetPreserved(photoEditor);photoEditor.view=W.photoPrep.initial();refreshPhotoFrame();}}
async function applyPhotoFrame(){
 const e=photoEditor;if(!e?.ready||e.inspecting||e.drag||e.previewMode==='original'||busy||!currentPhotoEditor(e))return;
 if(e.preserved){closeSheet();return;} // exact accepted derivative remains untouched
 const job=new AbortController(),canvas=el('photo-frame'),geometry=W.photoPrep.geometry(e.view);
 e.applyController=job;e.applying=true;busy=true;document.body.setAttribute('aria-busy','true');
 const status=el('photo-apply-status'),apply=el('apply-photo-frame');
 if(status){status.hidden=false;status.textContent='Preparing framing… Cancel to keep your previous photo.';}
 if(apply)apply.disabled=true;
 el('photo-frame-error').hidden=true;el('cancel-photo-frame')?.focus();
 try{
  const image=await WardrobePhotoInput.runPhotoTask(async()=>{
   const blob=await new Promise((resolve,reject)=>{canvas.toBlob(b=>b?resolve(b):reject(Error('Could not prepare image.')),'image/png');});
   if(job.signal.aborted)throw Error('Photo preparation cancelled.');
   await W.photoPrep.verifyImage(blob);return blob;
  },{signal:job.signal});
  const view={...geometry,image};
  if(currentPhotoEditor(e)){
   if(!W.photoPrep.validView(view,e.source))throw Error('Invalid prepared photo.');
   const result=WardrobeCaptureQuality.fromImage(e.image,()=>document.createElement('canvas'),geometry,{pair:pairRole(e.form.role)});
   if(result.state==='reject'||result.state==='adjust'){
    errMsg('photo-frame-error',result.message+' The previous framing is unchanged.');return;
   }
   e.form.photoView=view;setQuality(e.form,result);updateReviewedEvidence(canvas,view,e.form);closeSheet();
  }
 }catch(error){if(currentPhotoEditor(e)){errMsg('photo-frame-error',(error?.code==='photo-timeout'?'Preparing the photo took too long. Try again.':'Could not prepare photo. Try again.')+' Your original and previous framing are unchanged.');}}
 finally{
  job.abort();e.applying=false;e.applyController=null;busy=false;document.body.removeAttribute('aria-busy');
  if(currentPhotoEditor(e)){if(status)status.hidden=true;updateRemovalReview();}
  else render();
 }
}
async function useOriginalPhoto(){
 const f=state.form;if(!f?.photoView||busy)return;
 busy=true;document.body.setAttribute('aria-busy','true');f.pending='Checking original…';render();
 try{const result=await WardrobeCaptureQuality.inspectBlob(f.photo,{pair:pairRole(f.role)});if(state.form===f){if(result.state==='reject'||result.state==='adjust')f.error=result.message+' Previous framing kept.';else{f.photoView=null;f.colorEvidence=null;f.shapeEvidence=null;f.error='';setQuality(f,result);}}}
 finally{busy=false;f.pending='';document.body.removeAttribute('aria-busy');render();}
}
function viewOriginal(id){const g=closetItem(id);if(g?.photo)openSheet('Original photo','<div class="art" style="height:320px"><img class="photo full-photo" src="'+attr(photoUrl(g.photo))+'" alt="Original photo of '+attr(g.name)+'"></div>'+btn('Back to piece','item',id,'btn','back'));}
function closetItem(id){return [...work().items,...work().archived].find(g=>g.id===id)||null;}
function itemSheet(id){
 const g=closetItem(id);if(!g)return;
 const isOwned=state.mode==='own',live=isOwned&&g.available&&!g.archived;
 const status=g.archived?'Archived':g.available?'Available':'Unavailable';
 const ref=C.find(g.canonical?.reference?.id),details=g.canonical?.details||{},mapping=isOwned?closetMapping(g):null;
 openSheet(g.name,art(g).replace('class="art"','class="art" style="height:230px"')+
 (g.photoView?'<p class="caption">'+(g.photoView.background?'Prepared cutout':'Framed original photo')+' · original retained.</p>'+btn('View original','viewOriginal',g.id,'btn','photo'):'')+'<p>'+esc(g.color+(g.fit?' · '+g.fit:''))+'</p><p class="caption">'+(isOwned?'Owned garment · '+status:'Illustrated sample, not owned')+'</p>'+
 (isOwned?favoriteControl(g)+'<p class="sub">'+(g.tags.length?esc(g.tags.join(' · ')):'No occasion tags yet.')+'</p>'+('<p class="caption">'+(g.photo?(g.photoView?'Prepared original photo':'Original photo'):'No original photo')+' · '+esc(closetMappingLabels[mapping])+(mapping==='legacy'||mapping==='registered'?' · supported looks only, not a fit prediction.':'.')+'</p>')+
 (Object.keys(details).length?'<p class="caption">'+esc(Object.entries(details).map(([key,value])=>(key==='subtype'?'Type':C.fieldLabels[key]||key)+': '+(key==='model'||key==='colorway'?value:C.label(value))).join(' · '))+'</p>':'')+(ref?'<div class="choice reference-summary">'+art({name:ref.name,art:'reference-'+ref.id})+'<span><strong>'+esc(ref.name)+'</strong><span class="caption" style="display:block">'+(mapping==='registered'?(ref.modelTarget?'Named-model approximation · exact supported looks only':'Explicit equivalent · exact supported looks only'):mapping==='review'?'Historical equivalent · requires review or art version unavailable':'Selected shape reference · not mannequin-ready')+'</span></span></div>':'')+
 (live?btn('Style with this piece','styleItem',g.id,'btn primary','lock'):'')+
 btn('Edit piece','editPiece',g.id,'btn','')+
 (g.archived?btn('Restore to active closet','restorePiece',g.id,'btn primary','rotate'):btn(g.available?'Mark unavailable':'Mark available','toggleAvailability',g.id,'btn','')+btn('Archive piece','archivePiece',g.id,'btn','')):btn('Style with this piece','styleItem',g.id,'btn primary','lock')));
}
function startEdit(id){
 if(state.mode!=='own'||storageStatus!=='ready')return;
 const g=closetItem(id);if(!g)return;
 closeSheet();state.tab='Closet';state.editId=id;state.form=formFromItem(g.canonical);render({reset:true});
}
async function changeStatus(id,action){
 if(state.mode!=='own')return;
 const g=closetItem(id);if(!g)return;
 const before=work().outfit[itemSlot(g)]===id;
 try{
  await persist(d=>setGarmentStatus(d,id,action));
  closeSheet();render();
  const msg=action==='archive'?'Piece archived. Restore it from Archived.':action==='restore'?'Piece restored to your active closet.':g.available?'Piece marked unavailable.':'Piece marked available.';
  toast(msg+(before&&(action==='archive'||action==='toggleAvailability'&&g.available)?' Removed from your current outfit.':''));
 }catch(e){saveFailure(e);}
}

function refreshAfterModal(){closeSheet();render()}
function askManual(){hideToast();const w=work();w.requestMissing=false;w.match=null;w.manual=true;w.view='Layout';render();const r=roles.slice(0,3).find(r=>!w.outfit[r]);if(r){if(!w.items.length)startAdd();else pieceSheet(r)}}
function chooseIntent(v){hideToast();const w=work();w.intent=v;w.requestMissing=false;if(state.mode==='sample'){const a=alternatives(w,state.mode);if(!a.some(o=>keyOf(o)===keyOf(w.outfit))){if(a.length){w.outfit={...a[0]};w.manual=false;}else w.requestMissing=true}}else suggestOwned(w);refreshAfterModal()}
function copyPhrase(phrase){
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(phrase).then(()=>toast('Search phrase copied.')).catch(()=>copyFallback(phrase));else copyFallback(phrase)}
function copyFallback(phrase){openSheet('Copy search phrase','<p class="sub">Select and copy this phrase into your preferred retailer or search app.</p><input class="search" readonly id="copytext" value="'+attr(phrase)+'" aria-label="Search phrase">');el('copytext').focus();el('copytext').select()}
const actions={...feedbackActions,
 ...(typeof orderActions!=='undefined'?orderActions:{}),
 ...(typeof captureActions!=='undefined'?captureActions:{}),
 nav:v=>{if(state.form)return;if(v!=='Style')stopSuggestionClock();closeSheet();state.tab=v;hideToast();render({reset:true})},settings,protectStorage:requestStorageProtection,refreshStorage:()=>refreshStorageHealth(),auditPhotos:auditSavedPhotos,stopPhotoAudit,artDownloads,artDownload,artRemoveAsk,artRemove,workspace:workspaceSheet,
 switch:v=>{stopSuggestionClock();closeSheet();state.mode=v;state.orderPlanOpen=false;state.tab='Style';state.form=null;state.editId=null;state.closetView='Active';resetClosetFilters();state.shopExample=false;hideToast();render({reset:true})},
 view:v=>{work().view=v;render()},piece:pieceSheet,anchor:anchorSheet,construction:constructionSheet,
 setTuck:v=>{const w=work(),before=draftCheckpoint(w);if(setTuck(w,v)){closeSheet();render();toast('Top presentation updated.',()=>{if(restoreDraft(w,before))render();else toast('Could not undo because the outfit or request changed.');});}else constructionSheet()},
 clearDraft:()=>openSheet('Clear current outfit?','<p class="sub">Remove all selections, locks and styling details from this draft. Your garments and saved history will stay unchanged.</p>'+btn('Cancel','construction','','btn')+btn('Clear draft','confirmClearDraft','','btn danger')),
 confirmClearDraft:()=>{const w=work(),before=draftCheckpoint(w);clearDraft(w);refreshAfterModal();toast('Draft cleared.',()=>{if(restoreDraft(w,before))render();else toast('Could not undo because the outfit or request changed.');});},
 lock:r=>{hideToast();const w=work();toggleLock(w,r);if(w.requestMissing&&state.mode==='own'){w.requestMissing=false;w.match=null;w.manual=true;}pieceSheet(r);render()},
 choose:v=>{const sep=v.indexOf('|'),r=v.slice(0,sep),id=v.slice(sep+1),w=work(),before=draftCheckpoint(w);if(changePiece(w,r,id||null)){refreshAfterModal();toast(slotName[r]+' updated. Other pieces unchanged.',()=>{if(restoreDraft(w,before))render();else toast('Could not undo because the outfit or request changed.');});}else if(w.constructionNotice)pieceSheet(r);},
 anchorChoose:id=>{const w=work(),g=getItem(id);if(g&&changePiece(w,itemSlot(g),id,{anchor:true})){if(state.mode==='own')suggestOwned(w,{quiet:true});refreshAfterModal();toast(g.name+' locked.');}else if(w.constructionNotice&&g)pieceSheet(itemSlot(g));},
 why:whySheet,intent:()=>openSheet('Dress for', ['Everyday','Streetwear','Elevated casual'].map(v=>btn(v,'setIntent',v,'btn'+(work().intent===v?' primary':''),'', 'aria-pressed="'+(work().intent===v)+'"')).join('')+'<p class="sub">Everyday includes comfortable, presentable casual.</p>'),
 setIntent:chooseIntent,another:()=>{let w=work(),result=tryAnother(w,state.mode);if(result==='none'){w.requestMissing=true;render()}else if(result==='same')toast('No other example for these locked pieces.');else{render();toast('Another example · locked pieces kept.')}} ,
 manual:askManual,save:()=>{let w=work(),s=saveLook(w,state.mode);if(!s)return;render();if(s.added)toast(state.mode==='sample'?'Example look saved.':'Look saved for this session.',()=>{w.saved=w.saved.filter(x=>x.id!==s.added.id);render()});else toast('Saved look removed.',()=>{w.saved.unshift(s.removed);render()})},
 wear:()=>{let w=work(),s=wearLook(w,state.mode);if(s){render();toast(state.mode==='sample'?'Example marked worn.':'Marked worn · photo optional.',()=>{w.worn=w.worn.filter(x=>x.id!==s.id);render()});}},
 hideToast,undo:()=>{const fn=state.notice;hideToast();if(fn)fn()},
 filter:v=>{chooseClosetCategory(v);render()},closetView:v=>{state.closetView=v;resetClosetFilters();render({reset:true})},closetFilters:()=>showClosetFilterSheet(),resetClosetFacetDraft:()=>showClosetFilterSheet({}),applyClosetFacets,clearClosetFilters:()=>{resetClosetFilters();render()},item:itemSheet,editPiece:startEdit,
 archivePiece:id=>{const g=closetItem(id);if(!g||state.mode!=='own')return;openSheet('Archive this piece?','<p class="sub">'+esc(g.name)+' will be hidden from the active closet and excluded from styling. Saved and worn outfits remain unchanged.</p>'+btn('Keep piece','item',id,'btn primary')+btn('Archive piece','confirmArchive',id,'btn danger'));},
 confirmArchive:id=>changeStatus(id,'archive'),restorePiece:id=>changeStatus(id,'restore'),toggleAvailability:id=>changeStatus(id,'toggleAvailability'),
 styleItem:id=>{const w=work(),g=getItem(id);if(!g)return;if(g.available===false){toast('This piece is unavailable.');return;}if(w.locked.includes(itemSlot(g))&&w.outfit[itemSlot(g)]!==id){closeSheet();state.tab='Style';render({reset:true});pieceSheet(itemSlot(g));toast('Unlock the current piece first.');return}if(!changePiece(w,itemSlot(g),id,{anchor:true})){toast(w.constructionNotice||'This piece cannot be selected in the current outfit.');return;}state.tab='Style';w.view=state.mode==='own'?'Layout':w.view;if(state.mode==='own')suggestOwned(w,{quiet:true});refreshAfterModal();toast(g.name+' locked.')},
 visionDownload:()=>visionDownload(),visionRemove:()=>visionDownload(true),visionCrop:()=>visionPrepare(false),visionCutout:()=>visionPrepare(true),preparePhoto,preparePhotoAuto:()=>preparePhoto(true),autoPhotoPrepare:()=>autoPhotoPrepare(),photoPreview:setPhotoPreview,rotatePhoto,resetPhotoFrame,applyPhotoFrame,useOriginalPhoto,viewOriginal,togglePhotoBackground,tryContrastBackground:()=>tryPhotoBackground(true),inspectPhotoRemoval,suggestPhotoCrop:()=>suggestPhotoCrop(),suggestContrastCrop:()=>suggestPhotoCrop(true),
 add:startAdd,cancelAdd:()=>{if(formDirty(state.form)){openSheet('Discard this draft?', '<p class="sub">Your unsaved photo or details will be discarded. Previously saved records stay unchanged.</p>'+btn('Keep editing','close','','btn primary')+btn('Discard draft','discardAdd','','btn danger'));}else actions.discardAdd()},
 discardAdd:()=>{state.form=null;state.editId=null;closeSheet();render({reset:true})},
 formRole:changeIntakeRole,toggleIntakePhoto:()=>{if(!busy&&state.form?.photo){state.form.photoOptionsOpen=!state.form.photoOptionsOpen;render();}},confirmPhotoQuality,confirmShapeHint,skipShapeHint:()=>{if(!busy&&state.form){state.form.shapeEvidence=null;render()}},formColor:v=>{if(state.form.color!==v)clearFormMapping(state.form);state.form.color=v;state.form.colorEvidence=null;closeSheet();render()},formFit:v=>{state.form.optionalOpen=true;clearFormMapping(state.form);state.form.fit=state.form.fit===v?'':v;render()},formAsset:v=>{if(chooseFormAsset(state.form,v))render()},
 formArtLink:v=>{if(chooseArtLink(state.form,v))render()},referencePicker,suggestReferences,formReference:v=>{if(chooseFormReference(state.form,v)){closeSheet();render()}},clearReference:()=>{clearFormReference(state.form);render()},
 editCatalogText:key=>{if(!['model','colorway'].includes(key)||!C.fields[dataRole(state.form?.role)]?.includes(key))return;openSheet(C.fieldLabels[key],'<input class="search" id="catalog-text" maxlength="120" aria-label="'+attr(C.fieldLabels[key])+'" value="'+attr(state.form.details?.[key]||'')+'">'+btn('Done','applyCatalogText',key,'btn primary','check'));el('catalog-text').focus()},applyCatalogText:key=>{if(setFormDetail(state.form,key,(el('catalog-text')?.value||'').trim())){closeSheet();render()}},formTag:v=>{let f=state.form;f.optionalOpen=true;f.tags=f.tags.includes(v)?f.tags.filter(x=>x!==v):[...f.tags,v];render()},
 moreColors:allColorsSheet,openColorSampler,sampleColorPoint,choosePhotoTone,
 editName:()=>{openSheet('Name your garment','<input class="search" id="editname" maxlength="120" aria-label="Garment name" value="'+attr(state.form.name||formName(state.form))+'">'+btn('Done','applyName','','btn primary','check'));el('editname').focus();},
 applyName:()=>{state.form.name=el('editname').value.trim();refreshAfterModal()},
 shopCat:()=>openSheet('Shop category',['Footwear','Tops','Bottoms','Layers','Accessories'].map(v=>btn(v,'setShopCat',v,'btn'+(state.shopCat===v?' primary':''),'','aria-pressed="'+(state.shopCat===v)+'"')).join('')),
 setShopCat:v=>{state.shopCat=v;refreshAfterModal()},shopExample:()=>{state.shopExample=true;render({reset:true})},shopExampleOff:()=>{state.shopExample=false;render({reset:true})},
 compare:()=>openSheet('Compare the example','<p class="sub">Same top and bottom. Change only the footwear. Illustrations, not your closet or a fit prediction.</p><div class="two">'+['runner','loafer'].map((id,i)=>'<div class="stack"><div class="art" style="height:240px;background:var(--stage)"><img src="'+ART[id+'-0-0']+'" alt="'+(i?'Hypothetical loafers':'Example runners')+' outfit"></div><strong>'+ (i?'Target loafers':'Example runners')+'</strong><span class="caption">'+(i?'Dressier visual finish':'Casual example')+'</span></div>').join('')+'</div>'),
 copy:()=>copyPhrase('espresso brown chunky penny loafers rounded toe'),
 shopIntent:()=>openSheet('Shopping occasion',Object.keys(lanesByIntent).map(v=>btn(v,'setShopIntent',v,'btn'+(state.shopIntent===v?' primary':''))).join('')),
 setShopIntent:v=>{if(Object.hasOwn(lanesByIntent,v)){state.shopIntent=v;refreshAfterModal()}},
 copyTarget:id=>{const t=currentTarget(id);if(t)copyPhrase(t.phrase);else toast('Target no longer supported.');},
 whyTarget:targetDetails,compareTarget,manualShop,foundShop,checkFound,
 copyManual:()=>{const v=el('manualphrase')?.value.trim();if(v)copyPhrase(v);else toast('Enter a search phrase first.');},
 lookTab:v=>{state.looks=v;render({reset:true})},look:lookSheet,
 removeLook:id=>{let w=work(),kind=w.saved.some(x=>x.id===id)?'saved':'worn',s=w[kind].find(x=>x.id===id);if(!s)return;w[kind]=w[kind].filter(x=>x.id!==id);refreshAfterModal();toast('Entry removed.',()=>{w[kind].unshift(s);render()})},close:closeSheet
};
// The sample handlers only mutate session fixtures. Owned actions must commit before feedback.
const sampleActions={...actions};
actions.refreshDraft=async()=>{
 const f=state.form;if(!f||f.original||busy||storageWarning||storageStatus!=='ready')return;
 busy=true;f.pending='Refreshing closet…';document.body.setAttribute('aria-busy','true');render();
 try{const latest=await store.load();syncOwned(latest.data);record=latest;f.error='';toast('Closet refreshed. Your unsaved draft is still here.');}
 catch(e){f.error='Refresh failed: '+e.message;}
 finally{f.pending='';busy=false;document.body.removeAttribute('aria-busy');render();}
};

actions.reload=()=>location.reload();
actions.another=()=>{
 hideToast();
 if(state.mode==='sample')return sampleActions.another();
 const w=work(),wasSuggested=w.match?.status==='suggested';
 const result=suggestOwned(w,{another:wasSuggested});render();
 if(result==='same')toast(wasSuggested?'No other supported option in this search.':'Current pieces pass the rule check.');
 else if(result==='changed')toast('Suggested outfit · locked pieces kept.');
};
actions.savePiece=async v=>{
 if(state.mode!=='own'||!canSaveIntake(state.form)||busy)return;
 const f=state.form,editing=!!f.original;
 try{
  const existing=editing?record.data.items.find(g=>g.id===f.original.id):null;
  if(editing&&!existing)throw Error('This garment no longer exists.');
  const g=formRecord(f,existing);
  f.pending='Saving piece…';f.error='';
  const save=persist(d=>editing?updateGarment(d,existing.id,()=>g):d.items.unshift(g));
  render();await save;
  state.editId=null;state.form=!editing&&v==='again'?blankForm():null;
  if(!editing){state.closetView='Active';resetClosetFilters();}
  render({reset:true});toast(g.name+(editing?' updated.':' saved to your closet.'));
 }catch(e){f.pending='';f.error=(e?.code==='photo-save-unverified'?'':'Not saved: ')+e.message+(editing&&e.message.includes('Closet changed in another tab')?' To avoid overwriting a newer edit, reopen the piece after reloading.':'');render();saveFailure(e);}
};
async function removeOwned(kind,id){
 let removed;
 try{
  await persist(d=>{removed=d[kind].find(s=>s.id===id);if(!removed)throw Error('Entry not found.');d[kind]=d[kind].filter(s=>s.id!==id);});
  refreshAfterModal();
  toast('Entry removed.',async()=>{try{await persist(d=>d[kind].unshift(removed));render();toast('Entry restored.');}catch(e){saveFailure(e);}});
 }catch(e){saveFailure(e);}
}
actions.save=async()=>{
 if(state.mode==='sample')return sampleActions.save();
 const w=work(),old=w.saved.find(s=>s.key===currentLookKey(w));
 if(w.requestMissing||!complete(w.outfit))return;
 if(old)return removeOwned('looks',old.id);
 try{
  const s=captureOwned(w,record.data,'Saved outfit');
  await persist(d=>d.looks.unshift(s));render();
  toast('Look saved.',()=>removeOwned('looks',s.id));
 }catch(e){saveFailure(e);}
};
actions.wear=async()=>{
 if(state.mode==='sample')return sampleActions.wear();
 const w=work();if(w.requestMissing||!complete(w.outfit))return;
 try{
  const s=captureOwned(w,record.data,'Worn outfit');
  await persist(d=>d.worn.unshift(s));render();
  toast('Marked worn · photo optional.',()=>removeOwned('worn',s.id));
 }catch(e){saveFailure(e);}
};
actions.removeLook=id=>state.mode==='sample'?sampleActions.removeLook(id):removeOwned(state.looks==='Worn'?'worn':'looks',id);
let restoreValidation=null;
function backupStatus(message,error=false){const x=el('backup-status');if(x){x.textContent=message;x.className=error?'error':'caption';}else toast(message);}
async function exportPrivateBackup(forceCompact=false){
 if(busy||storageStatus!=='ready')return;
 busy=true;document.body.setAttribute('aria-busy','true');backupStatus('Preparing backup…');
 try{
  // Read the latest committed revision, not a potentially stale tab projection.
  const session=!!storageWarning,latest=session?record:await store.load(),compact=forceCompact||WardrobeBackup.estimate(latest.data)>WardrobeBackup.CAP;
  const blob=await (compact?WardrobeCompactBackup:WardrobeBackup).encode(latest.data);
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=(session?'wardrobe-session-':'wardrobe-')+new Date().toISOString().slice(0,10)+(compact?'.wardrobe-backup':'.wardrobe-backup.json');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  backupStatus((session?'Retained session backup prepared, not a verified copy of browser storage.':'Private backup prepared.')+' Check your downloads and keep the file safe.'+(compact?' Compact backup size: '+mib(blob.size)+'. Restore only in the updated app.':W.requiresVisionReader(latest.data)?' Restore only in the updated app; older versions cannot preserve smart cutouts.':W.requiresFeedbackReader(latest.data)?' Restore only in the updated app; older versions cannot preserve outfit feedback.':W.requiresPreparedReader(latest.data)?' Restore this backup only in the updated app; older versions cannot preserve prepared photos.':''));
 }catch(e){backupStatus('Backup failed: '+e.message,true);}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
}
actions.exportBackup=()=>exportPrivateBackup();
actions.exportCompact=()=>exportPrivateBackup(true);
actions.reviewPhotoCleanup=reviewPhotoCleanup;
actions.confirmPhotoCleanup=confirmPhotoCleanup;
function discardPendingRestore(){if(pendingRestore?.recovery)store?.cancelRecovery?.(pendingRestore.recovery);pendingRestore=null;}
async function prepareRestore(file){
 if(!file||busy||storageWarning||!['ready','recovery'].includes(storageStatus))return;
 const recovery=storageStatus==='recovery';
 busy=true;document.body.setAttribute('aria-busy','true');discardPendingRestore();
 const controller=new AbortController();restoreValidation=controller;
 const cancel=el('backup-validation-cancel');if(cancel){cancel.hidden=false;cancel.disabled=false;cancel.focus();}
 backupStatus('Validating backup and photos…');
 try{
  const options={verify:WardrobeStorage.verifyPhoto,signal:controller.signal,onProgress:({completed,total})=>{
   if(!controller.signal.aborted&&(completed===0||completed===total||completed%10===0))backupStatus(total?'Validating photos: '+completed+' of '+total+'…':'Validating backup records…');
  }};
  if(recovery){
   const ticket=await store.prepareRecovery(file,options);
   if(controller.signal.aborted){store.cancelRecovery(ticket);throw Error('Backup validation cancelled.');}
   pendingRestore={recovery:ticket};
   openSheet('Recover your local closet?','<p>This validated backup contains '+ticket.items+' garments, '+ticket.looks+' saved looks, '+ticket.worn+' worn entries, '+ticket.ratings+' ratings and '+ticket.favorites+' favorites.</p><p class="sub">The damaged record will be kept separately in this browser. This backup will become the active closet; changes made after the backup may not be present. If storage is full, recovery stops without replacing the damaged record. Keep your backup file.</p>'+btn('Cancel','close','','btn primary')+btn('Recover from backup','confirmRestore','','btn danger')+'<div id="backup-status" role="status" class="caption"></div>');
  }else{
   const d=await WardrobeCompactBackup.decode(file,options);
   if(controller.signal.aborted)throw Error('Backup validation cancelled.');
   pendingRestore=d;
   openSheet('Replace your local closet?','<p>This valid backup contains '+d.items.length+' garments, '+d.looks.length+' saved looks and '+d.worn.length+' worn entries.'+(d.feedback?' Includes '+d.feedback.ratings.length+' rating'+(d.feedback.ratings.length===1?'':'s')+' and '+d.feedback.favorites.length+' favorite'+(d.feedback.favorites.length===1?'':'s')+'.':' Does not include outfit feedback.')+'</p><p class="sub">Your current local data, including feedback, will be replaced. Export your existing closet first if needed.</p>'+btn('Cancel','close','','btn primary')+btn('Replace closet','confirmRestore','','btn danger')+'<div id="backup-status" role="status" class="caption"></div>');
  }
 }catch(e){
  discardPendingRestore();
  if(controller.signal.aborted){backupStatus('Backup validation cancelled. No changes made.');el('backup-status')?.focus();}
  else backupStatus('Backup rejected. No changes made: '+e.message,true);
 }
 finally{
  restoreValidation=null;if(cancel){cancel.hidden=true;cancel.disabled=false;}
  busy=false;document.body.removeAttribute('aria-busy');
 }
}
actions.cancelRestoreValidation=()=>{
 if(!restoreValidation)return;
 restoreValidation.abort();const cancel=el('backup-validation-cancel');if(cancel)cancel.disabled=true;
 backupStatus('Cancelling backup validation…');
};
actions.confirmRestore=async()=>{
 if(!pendingRestore||state.form||busy)return;
 const d=pendingRestore;backupStatus(d.recovery?'Recovering closet…':'Restoring closet…');
 try{
  if(d.recovery){
   if(storageStatus!=='recovery')throw Error('Recovery is no longer available. Reload before retrying.');
   busy=true;document.body.setAttribute('aria-busy','true');
   try{
    const committed=await store.recover(d.recovery);
    pendingRestore=null;storageStatus='ready';storageError='';acceptCommit(committed,{reset:true});
   }finally{busy=false;document.body.removeAttribute('aria-busy');}
  }else{
   await persist(next=>{Object.assign(next,{schema:d.schema,items:W.clone(d.items),looks:W.clone(d.looks),worn:W.clone(d.worn)});if(d.feedback!==undefined)next.feedback=W.clone(d.feedback);else delete next.feedback;},{reset:true});
   pendingRestore=null;
  }
  state.mode='own';state.tab='Closet';state.closetView='Active';resetClosetFilters();state.shopExample=false;
  closeSheet();render({reset:true});toast(d.recovery?'Backup recovered. Damaged record retained separately.':'Backup restored.');
 }catch(e){
  if(e?.code==='photo-save-unverified'){
   discardPendingRestore();closeSheet();state.mode='own';state.tab='Closet';render({reset:true});toast(e.message);
  }else backupStatus((d.recovery?'Recovery failed. Damaged record not replaced: ':'Restore failed. No changes made: ')+e.message,true);
 }
};
actions.snapshotMannequin=id=>{
 const s=getLook(id);if(!s?.art)return;
 openSheet('Saved illustration','<div class="art look-detail-art">'+mannequinImage(s.art,'','Illustrated approximation of saved outfit')+'</div><p class="caption">Illustrated equivalents of historical pieces · not an actual worn photo or fit prediction.</p>'+btn('Back to look','look',id,'btn','back'));
};
actions.reuseLook=reuseLook;actions.confirmReuse=confirmReuse;
actions.chooseFile=id=>{if(id==='photo-input'&&!state.form?.role)return;if(['photo-input','worn-input','backup-input'].includes(id))el(id)?.click();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||busy&&b.dataset.act!=='cancelRestoreValidation'&&!((photoEditor?.applying||photoEditor?.visionJob)&&b.dataset.act==='close'))return;const a=actions[b.dataset.act];if(a){const optional=b.closest('#optional-details');if(optional&&state.form)state.form.optionalOpen=optional.open;const allowed=['reload','switch','workspace','settings','artDownloads','artDownload','artRemoveAsk','artRemove','close','hideToast','cancelAdd','discardAdd','cancelRestoreValidation'];if(state.mode==='own'&&storageStatus!=='ready'&&!allowed.includes(b.dataset.act)&&!(storageStatus==='recovery'&&(b.dataset.act==='chooseFile'&&b.dataset.val==='backup-input'||b.dataset.act==='confirmRestore')))return;a(b.dataset.val||'')}});
document.addEventListener('toggle',e=>{if(e.target.id==='optional-details'&&state.form&&e.target.isConnected)state.form.optionalOpen=e.target.open;},true);
document.addEventListener('input',e=>{if(e.target.dataset?.samplePos!==undefined&&currentColorSampler()&&!busy){const i=Number(e.target.dataset.samplePos),p=[...colorSampler.point];if(i===0||i===1){p[i]=Number(e.target.value)/100;moveColorMarker(p);}return;}if(e.target.dataset?.photoTrim!==undefined&&photoEditor?.image&&!busy&&!photoEditor.drag&&!photoEditor.view.background){clearCropSuggestion(photoEditor);forgetPreserved(photoEditor);if(photoEditor.previewMode==='original')photoEditor.previewMode='prepared';photoEditor.view=W.photoPrep.trim(photoEditor.view,Number(e.target.dataset.photoTrim),Number(e.target.value));refreshPhotoFrame();return;}if(e.target.id==='search'&&!busy){const pos=e.target.selectionStart;state.search=e.target.value;render();const s=el('search');s.focus();try{s.setSelectionRange(pos,pos)}catch{}}});
document.addEventListener('change',e=>{
 if(e.target.id==='closet-facet-color'){const v=e.target.value,preview=el('closet-facet-color-preview');if(preview)preview.innerHTML=v&&colors[titleCase(v)]?colorSwatch(titleCase(v)):'';}
 const file=e.target.files?.[0];
 if(['backup-input','photo-input','worn-input'].includes(e.target.id))e.target.value='';
 if(e.target.id==='backup-input')prepareRestore(file);
 if(e.target.id==='photo-input'){
  intakePhoto(file);
 }
 if(e.target.id==='worn-input'&&state.mode==='own'){
  const id=state.viewLook;
  if(!file)return;el('worn-error').hidden=true;el('worn-status').textContent='Checking photo…';
  requestPhoto(file,async photo=>{
   try{
    await persist(d=>{const s=d.worn.find(x=>x.id===id);if(!s)throw Error('Worn entry not found.');s.photo=photo;});
    render();lookSheet(id);el('worn-status').textContent='Actual worn photo saved.';
   }catch(e){el('worn-status').textContent='';errMsg('worn-error','Not saved: '+e.message);}
  },m=>{el('worn-status').textContent='';errMsg('worn-error',m);});
 }
});
document.addEventListener('error',e=>{
 const im=e.target;if(im?.tagName!=='IMG')return;
 if(im.id==='capture-review'){const s=currentCapture();if(s?.camera.status().phase==='review')s.camera.pause('Captured preview could not be displayed. Retake or choose a photo instead.');return;}
 if(im.dataset.originalSrc){if(im.dataset.presentationCutout){globalThis.WardrobePresentation?.reset(im);delete im.dataset.presentationCutout;im.parentElement.classList.remove('presentation-cutout');im.parentElement.classList.add('presentation-framed');}const original=im.dataset.originalSrc;delete im.dataset.originalSrc;im.src=original;im.alt='Original photo (prepared preview unavailable)';return;}
 if(im.classList.contains('figure')){const stage=im.parentElement;im.remove();stage.insertAdjacentHTML('beforeend','<div class="empty-visual"><h2>Illustration could not load</h2><p class="sub">Your outfit is unchanged.</p>'+btn('See layout','view','Layout','btn primary','arrow')+'</div>');}
 else{const note=document.createElement('span');note.className='caption image-error';note.textContent='Image unavailable';im.replaceWith(note);}
},true);
document.addEventListener('keydown',e=>{
 if(el('overlay').hidden)return;
 if(busy){
  if(restoreValidation&&e.key==='Escape'){e.preventDefault();actions.cancelRestoreValidation();}
  else if((photoEditor?.applying||photoEditor?.visionJob)&&e.key==='Escape'){e.preventDefault();closeSheet();}
  else if(e.key==='Tab'){e.preventDefault();const cancel=restoreValidation?el('backup-validation-cancel'):(photoEditor?.applying||photoEditor?.visionJob)?el('cancel-photo-frame'):null;if(cancel&&!cancel.disabled)cancel.focus();else el('sheet').focus();}
  return;
 }
 if(e.key==='Escape'){e.preventDefault();closeSheet();return;}
 if(e.key==='Tab'){const target=WardrobeFocus.trap(el('sheet'),document.activeElement,e.shiftKey);if(target){e.preventDefault();target.focus();}}
});
el('overlay').addEventListener('click',e=>{if(e.target===el('overlay')&&(!busy||photoEditor?.applying||photoEditor?.visionJob))closeSheet()});
document.addEventListener('visibilitychange',()=>{if(typeof captureVisibility==='function')captureVisibility();if(document.hidden)stopSuggestionClock();else if(state.tab==='Style'&&!state.form)markSuggestionShown(work());});
globalThis.addEventListener?.('pagehide',()=>{if(photoAudit)stopPhotoAudit();if(typeof closeCaptureGuide==='function')closeCaptureGuide();if(photoEditor||colorSampler)closeSheet();});
render({reset:true});boot();

document.addEventListener('change',e=>{if(e.target.id==='intake-category'&&state.form&&!busy){changeIntakeRole(e.target.value);return;}if(e.target.id==='capture-guide-choice'&&typeof setCaptureGuide==='function')setCaptureGuide(e.target.value);if(e.target.id==='offer-target'&&typeof orderTargetChanged==='function')orderTargetChanged();const key=e.target.dataset?.catalogField;if(key&&state.form&&!busy&&setFormDetail(state.form,key,e.target.value)){
  // The native details toggle event is queued; preserve the DOM's current
  // open state before replacing the focused optional field during render.
  const details=e.target.closest('#optional-details');
  if(details)state.form.optionalOpen=details.open;
  render();
 }});
