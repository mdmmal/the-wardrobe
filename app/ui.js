const el=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const attr=esc;
const icons={
 spark:'<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',shirt:'<path d="M8 3L3 6 2 11l5 2 1-3v11h8V10l1 3 5-2-1-5-5-3-4 4z"/>',bag:'<path d="M4 8h16l1 13H3zM8 8V6a4 4 0 018 0v2"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',down:'<path d="m6 9 6 6 6-6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 017.5-2"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',rotate:'<path d="M20 10a8 8 0 10-1 8M20 4v7h-7"/>',camera:'<path d="M3 6h5l1-3h6l1 3h5v15H3z"/><circle cx="12" cy="13" r="4"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H4v13h2"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.2"/>'};
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(icons[n]||icons.info)+'</svg>';
function btn(label,act,args='',cls='btn',icon='',extra=''){return '<button type="button" class="'+cls+'" data-act="'+act+'" data-val="'+attr(args)+'" '+extra+'>'+(icon?ico(icon):'')+esc(label)+'</button>'}
function art(g,extra=''){if(!g)return '<div class="art '+extra+'">'+ico('plus')+'</div>';let src=photoUrl(g.photo)||ART[g.art];return '<div class="art '+extra+'">'+(src?'<img class="'+(g.photo?'photo':'')+'" src="'+attr(src)+'" alt="'+attr(g.name)+'" decoding="async">':'<span class="swatch-placeholder" style="background:'+ (colors[g.color]||colors.Other)+'"></span>')+'</div>'}
function inSnapshot(s,id){return s.pieces.find(x=>x.id===id)}
function layout(o, lookup){return '<div class="flatlay'+(!o.layer?' no-layer':'')+'">'+roles.map(r=>art(lookup(o[r]),r+(o[r]?'':' none'))).join('')+'</div>'}
function getWornPhoto(w){return w.worn.find(x=>x.key===keyOf(w.outfit)&&x.photo)?.photo||null}
function labelMode(){return state.mode==='sample'?'Example studio':'My closet'}
function header(){if(state.form)return '<div class="brand">The Wardrobe<span>.</span></div><span class="workspace">My closet</span>';return '<div class="brand">The Wardrobe<span>.</span></div><div class="row">'+btn(labelMode(),'workspace','','workspace','down','aria-label="Change workspace"')+btn('','settings','','iconbtn','more','aria-label="Settings and backup"')+'</div>'}
function nav(){return ['Style','Closet','Shop','Looks'].map((t,i)=>btn(t,'nav',t,'', ['spark','shirt','bag','bookmark'][i],state.tab===t?'aria-current="page"':'')).join('')}
function visual(w){
 const k=imageKey(w.outfit,state.mode,w), isEmpty=roles.every(r=>!w.outfit[r]), note=state.mode==='sample'?'Illustrated example':'Manual draft';
 if(w.requestMissing){
  const anchor=w.locked.length?getItem(w.outfit[w.locked[0]],w):null;
  return '<div class="empty-visual">'+(anchor?art(anchor):ico('info'))+'<h2>No supported outfit for this request</h2><p class="sub">'+(state.mode==='sample'?'The example combinations don’t match your request and locked pieces.':'Real outfit matching is not connected yet. Choose your pieces manually.')+'</p><p class="caption">'+(anchor?'Still locked: '+esc(anchor.name)+'.':'Your draft is unchanged.')+'</p></div>'
 }
 if(isEmpty)return '<div class="empty-visual">'+ico('shirt')+'<h2>'+ (work().items.length?'Start with a piece':'Your closet starts here.')+'</h2><p class="sub">'+(work().items.length?'Choose something you want to wear.':'Add a few real garments, then assemble your first outfit.')+'</p>'+btn(work().items.length?'Choose a piece':'Add a garment',work().items.length?'anchor':'add','','btn primary','plus')+'</div>';
 let media='';
 if(w.view==='Mannequin'){
  media=k?'<img class="figure" src="'+ART[k]+'" alt="Illustrated approximation of the selected outfit">':'<div class="empty-visual">'+ico('info')+'<h2>Illustration unavailable</h2><p class="sub">Your outfit is unchanged. This combination has no supported illustration.</p>'+btn('See layout','view','Layout','btn primary','arrow')+'</div>';
 }else if(w.view==='Worn'){
  const photo=getWornPhoto(w);
  media=photo?'<img class="worn-photo" src="'+attr(photoUrl(photo))+'" alt="Your actual worn outfit photo">':'<div class="empty-visual">'+ico('photo')+'<h2>No worn photo yet</h2><p class="sub">'+(state.mode==='sample'?'This is an example, not a photo of you.':'Mark this look worn, then attach your own photo if you have one.')+'</p>'+btn('See layout','view','Layout','btn','arrow')+'</div>';
 }else media=layout(w.outfit,id=>getItem(id,w));
 return '<div class="media-note">'+(w.view==='Mannequin'&&k?'Illustrated approximation':w.view==='Worn'&&getWornPhoto(w)?'Actual worn photo':note)+'</div>'+ (complete(w.outfit)?btn('','save','','iconbtn save','bookmark','aria-label="'+(w.saved.some(x=>x.key===keyOf(w.outfit))?'Remove saved look':'Save look')+'" aria-pressed="'+w.saved.some(x=>x.key===keyOf(w.outfit))+'"'):'')+media
}
function stylePage(){const w=work(),canWear=complete(w.outfit)&&!w.requestMissing,hasItems=w.items.length>0;return '<section class="stage" aria-label="Outfit preview"><div class="stage-head">'+btn(w.intent,'intent','','intent','', 'aria-label="Choose occasion: '+attr(w.intent)+'"')+'<span style="margin-left:-7px;pointer-events:none">'+ico('down')+'</span>'+btn('Start with a piece','anchor','','chip','plus')+'</div><div class="visual">'+visual(w)+'</div></section><div class="views" role="group" aria-label="Outfit presentation">'+['Layout','Mannequin','Worn'].map(v=>btn(v,'view',v,'','', 'aria-pressed="'+(w.view===v)+'"'+(w.requestMissing?' disabled':''))).join('')+'</div><div class="piece-box"><div class="row between piece-head"><h3>The pieces</h3>'+btn(w.requestMissing?'What happened?':'Why this look?','why','','textbtn','arrow')+'</div><div class="pieces">'+roles.map(r=>{let g=getItem(w.outfit[r],w),locked=w.locked.includes(r);return '<button class="piece '+(!g?'empty ':'')+(locked?'lock':'')+'" data-act="piece" data-val="'+r+'" aria-label="'+attr(roleName[r]+': '+(g?g.name:'empty')+(locked?', locked':'')+'; choose or lock')+'">'+art(g).replace('</div>',(locked?'<span class="lockglyph">'+ico('lock')+'</span>':'')+'</div>')+'<span>'+roleName[r]+'</span></button>'}).join('')+'</div></div>'+ (w.manual&&complete(w.outfit)?'<p class="statusline">Manually assembled · not a validated recommendation</p>':'')+'<div class="actionline">'+btn(w.requestMissing?'Change request':state.mode==='sample'?'Try another':'Find outfit',w.requestMissing?'intent':'another','','btn',w.requestMissing?'':'rotate',hasItems?'':'disabled')+btn(w.requestMissing?'Build manually':complete(w.outfit)?'Wear this':'Build manually',w.requestMissing||!complete(w.outfit)?'manual':'wear','','btn primary',canWear?'check':'plus')+'</div>'}
function closetPage(){const w=work(),qs=state.search.toLowerCase(),items=w.items.filter(x=>(state.filter==='All'||x.role===state.filter)&&[x.name,x.color,x.fit].join(' ').toLowerCase().includes(qs));return '<section class="page"><div class="page-head"><div class="row between"><h1 class="serif">Closet</h1>'+btn('Add piece','add','','btn primary','plus')+'</div><p class="sub">'+w.items.length+' '+(state.mode==='sample'?'illustrated sample pieces · not owned':'garments in your closet')+'</p></div>'+ (w.items.length?'<div class="pad stack"><input class="search" id="search" type="search" aria-label="Search closet" placeholder="Search closet" value="'+attr(state.search)+'"><div class="chips" role="group" aria-label="Garment categories">'+['All',...roles].map(r=>btn(r==='All'?'All':roleName[r],'filter',r,'chip','', 'aria-pressed="'+(state.filter===r)+'"')).join('')+'</div><div class="grid">'+items.map(g=>'<button class="tile" data-act="item" data-val="'+attr(g.id)+'">'+art(g)+'<span class="name">'+esc(g.name)+'</span><span class="sub">'+esc(g.color+(g.fit?' · '+g.fit:''))+'</span></button>').join('')+'</div>'+(!items.length?'<p class="sub">No pieces match. Try another category or search.</p>':'')+'</div>':'<div class="empty-page">'+ico('shirt')+'<h2>Nothing in your closet yet.</h2><p class="sub">Start with a few pieces you actually wear. Their original photos stay the focus.</p>'+btn('Add your first piece','add','','btn primary','plus')+'</div>')+'</section>'}
function shopPage(){const example=state.mode==='sample'||state.shopExample;return '<section class="page"><div class="page-head"><div class="row between"><h1 class="serif">Shop</h1>'+btn(state.shopCat,'shopCat','','chip','down')+'</div><p class="sub">'+(example?'Illustrative shopping scenario · not a recommendation':'Shopping targets')+'</p></div>'+ (!example?'<div class="empty-page">'+ico('bag')+'<h2>No justified targets yet.</h2><p class="sub">A useful target needs evidence from your own closet. Personal shopping matching is not connected yet.</p>'+btn('Explore a sample target','shopExample','','btn','arrow')+'</div>':state.shopCat!=='Footwear'?'<div class="empty-page">'+ico('bag')+'<h2>No example in this category</h2><p class="sub">The small example set demonstrates footwear only. No filler targets.</p>'+btn('See footwear example','setShopCat','Footwear','btn','arrow')+'</div>':'<div class="target-img"><span class="source-tag">Hypothetical · not owned</span><img src="'+ART.loafer+'" alt="Illustrated espresso brown penny loafers"></div><div class="shop-copy"><div class="stack" style="gap:5px"><h2>Espresso loafers</h2><p class="strong">A dressier option for relaxed denim.</p><p class="sub">Scenario: ivory tee, charcoal jeans and casual runners, but no dressier shoe. Not your actual closet.</p></div>'+btn('Copy search phrase','copy','','btn primary','copy')+'<div class="rule"></div><div class="stack" style="gap:4px"><h3>Look for</h3><p>Penny loafer · substantial sole<br>Rounded toe · dark leather</p></div><div class="stack" style="gap:6px"><h3>Color alternatives</h3><div class="row wrap"><span class="color-key"><span class="dot" style="background:#503523"></span>Espresso</span><span class="color-key"><span class="dot" style="background:#262623"></span>Black</span></div></div><div class="rule"></div><div class="row between"><h3>Example outfit</h3><span class="caption">Not your closet</span></div><div class="paired">'+['tee','denim','loafer'].map((id,i)=>'<div class="'+(i===2?'target':'')+'">'+art(sample.find(x=>x.id===id))+'<div class="label '+(i===2?'blue strong':'')+'">'+['Sample top','Sample bottom','Target'][i]+'</div></div>').join('')+'</div>'+btn('Compare with runners','compare','','btn','arrow')+'<p class="caption">No price, listing, retailer availability or fit claim.</p>'+(state.mode==='own'?btn('Back to my targets','shopExampleOff','','textbtn','back'):'')+'</div>')+'</section>'}
function lookTitle(x){return x.pieces.filter(g=>['top','bottom','shoes'].includes(g.role)).map(g=>g.color).slice(0,2).join(' & ')||'My look'}
function lookArt(s){if(s.photo)return '<div class="art"><img class="photo" src="'+attr(photoUrl(s.photo))+'" alt="Actual worn outfit photo"></div>';if(s.art)return '<div class="art"><img src="'+ART[s.art]+'" alt="Illustrated outfit approximation"></div>';return '<div class="art">'+layout(s.outfit,id=>inSnapshot(s,id))+'</div>'}
function looksPage(){const w=work(),list=state.looks==='Saved'?w.saved:w.worn;return '<section class="page"><div class="page-head"><h1 class="serif">Looks</h1><p class="sub">'+ (state.mode==='sample'?'Example history · session only':'Your saved and worn outfits')+'</p></div><div class="pad"><div class="segment" role="group" aria-label="Look collection">'+['Saved','Worn'].map(x=>btn(x,'lookTab',x,'','', 'aria-pressed="'+(state.looks===x)+'"')).join('')+'</div></div>'+(!list.length?'<div class="empty-page">'+ico(state.looks==='Worn'?'photo':'bookmark')+'<h2>Nothing '+state.looks.toLowerCase()+' yet.</h2><p class="sub">'+(state.looks==='Worn'?'Mark a look as worn. A real mirror photo is optional.':'Bookmark a look in Style to keep it here.')+'</p>'+btn('Build a look','nav','Style','btn primary','arrow')+'</div>':'<div class="pad grid">'+list.map(s=>'<button class="tile look-tile" data-act="look" data-val="'+attr(s.id)+'">'+lookArt(s)+'<span class="name">'+esc(lookTitle(s))+'</span><span class="meta">'+esc(s.intent)+' · '+(s.photo?'actual photo':s.source==='sample'?'example':'manual')+'</span></button>').join('')+'</div>')+'</section>'}
function blankForm(){return {photo:null,role:'',color:'',fit:'',tags:[],name:''}}
function addPage(){const f=state.form;return '<section class="form-page"><div class="row between"><h1 class="serif">Add a piece</h1>'+btn('','cancelAdd','','iconbtn','close','aria-label="Cancel add garment"')+'</div><p class="caption">Photo, category and color required. Everything else is optional.</p><div class="photo-box">'+(f.photo?'<img src="'+attr(photoUrl(f.photo))+'" alt="Selected original garment photo">':ico('photo'))+'<label for="photo-input">'+ico('camera')+(f.photo?'Change photo':'Choose photo')+'</label><input type="file" class="file-input" id="photo-input" accept="image/jpeg,image/png,image/webp" aria-label="Choose an original garment photo"></div><div id="form-error" class="error" role="alert" hidden></div><div class="field"><div class="row between"><h2 class="serif">'+esc(formName(f)||'New garment')+'</h2>'+btn(f.name?'Edit name':'Name','editName','','textbtn')+'</div><strong>Category</strong><div class="chips">'+roles.map(r=>btn(roleName[r],'formRole',r,'chip','', 'aria-pressed="'+(f.role===r)+'"')).join('')+'</div></div><div class="field"><strong>Color'+(f.color?' · '+esc(f.color):'')+'</strong><div class="colors">'+Object.keys(colors).filter(c=>c!=='Ivory').slice(0,7).map(c=>'<button class="colorbutton" data-act="formColor" data-val="'+c+'" aria-pressed="'+(f.color===c)+'"><span class="dot" style="background:'+colors[c]+'">'+(f.color===c?ico('check'):'')+'</span>'+c+'</button>').join('')+btn('More','moreColors','','chip','down')+'</div></div><details '+(f.fit||f.tags.length?'open':'')+'><summary class="strong" style="min-height:44px;display:list-item;padding:11px 0">Optional fit and occasions</summary><div class="field"><strong>Cut / fit</strong><div class="chips">'+['Regular','Boxy','Relaxed','Slim','Wide','Other'].map(c=>btn(c,'formFit',c,'chip','', 'aria-pressed="'+(f.fit===c)+'"')).join('')+'</div><strong>Wear it for</strong><div class="chips">'+['Everyday','Streetwear','Elevated casual'].map(c=>btn(c,'formTag',c,'chip','', 'aria-pressed="'+f.tags.includes(c)+'"')).join('')+'</div></div></details><div class="notice">Original photos stay in this browser. Export backups regularly.</div><div class="form-actions">'+btn('Save piece','savePiece','','btn','',canSaveForm(f)&&!busy?'':'disabled')+btn('Save & add another','savePiece','again','btn primary','plus',canSaveForm(f)&&!busy?'':'disabled')+'</div></section>'}
function render({reset=false}={}){let y=el('main').scrollTop,active=document.activeElement,focusAct=active?.dataset?.act,focusVal=active?.dataset?.val;el('header').innerHTML=header();el('nav').innerHTML=nav();el('nav').hidden=!!state.form;el('nav').style.display=state.form?'none':'';el('main').innerHTML=state.mode==='own'&&storageStatus!=='ready'?'<section class="empty-page"><h2>'+ (storageStatus==='loading'?'Opening your closet…':'Your closet could not be opened')+'</h2><p role="status" class="sub">'+esc(storageStatus==='loading'?'Checking local browser storage.':storageError)+'</p>'+(storageStatus==='error'?btn('Reload','reload','','btn primary','rotate'):'')+btn('Explore example studio','switch','sample','btn','arrow')+'</section>':state.form?addPage():({Style:stylePage,Closet:closetPage,Shop:shopPage,Looks:looksPage}[state.tab])();releaseUnusedPhotos();el('main').scrollTop=reset?0:y;if(!reset&&el('overlay').hidden&&focusAct){let target=[...document.querySelectorAll('[data-act]')].find(b=>b.dataset.act===focusAct&&b.dataset.val===focusVal&&!b.disabled);if(target)target.focus({preventScroll:true})}}
let prevFocus=null,modalTitle='';
function openSheet(title,body,sub=''){if(el('overlay').hidden)prevFocus=document.activeElement;modalTitle=title;el('sheet').setAttribute('aria-label',title);el('sheet').innerHTML='<div class="sheet-head"><div><h2>'+esc(title)+'</h2>'+(sub?'<p class="sub">'+esc(sub)+'</p>':'')+'</div>'+btn('','close','','iconbtn','close','aria-label="Close dialog"')+'</div>'+body;el('overlay').hidden=false;for(let id of ['header','main','nav'])el(id).inert=true;el('sheet').focus()}
function closeSheet(){el('overlay').hidden=true;for(let id of ['header','main','nav'])el(id).inert=false;if(prevFocus&&prevFocus.isConnected)prevFocus.focus();else el('main').focus();prevFocus=null}
function pieceSheet(r){const w=work(),g=getItem(w.outfit[r],w),locked=w.locked.includes(r),items=w.items.filter(x=>x.role===r&&x.available!==false);state.modal={role:r};openSheet(roleName[r],(g?'<div class="context">'+ico(locked?'lock':'info')+'<span>'+(locked?'Locked · other changes keep this piece':'Change only this piece. The rest stays.')+'</span></div>'+btn(locked?'Unlock this piece':'Lock this piece','lock',r,'btn',locked?'unlock':'lock'):'')+items.map(x=>'<button class="choice '+(g?.id===x.id?'selected':'')+'" data-act="choose" data-val="'+attr(r+'|'+x.id)+'" '+(locked&&g?.id!==x.id?'disabled':'')+'>'+art(x)+'<span><strong>'+esc(x.name)+'</strong><span class="sub" style="display:block">'+esc(x.color+(x.fit?' · '+x.fit:''))+'</span></span>'+(g?.id===x.id?'<span class="check">'+ico('check')+'</span>':'<span>'+ico('arrow')+'</span>')+'</button>').join('')+(!items.length?'<p class="sub">No '+roleName[r].toLowerCase()+' in this workspace yet.</p>'+btn('Add a garment','add','','btn primary','plus'):'')+(g&&!locked?btn(r==='layer'||r==='accessory'?'Remove '+roleName[r].toLowerCase():'Clear this piece','choose',r+'|','btn','',''):'')+'','Choose a piece')
}
function anchorSheet(){const w=work();openSheet('Start with a piece',w.items.length?'<p class="sub">Choose something you want to wear. We’ll keep it locked until you unlock it.</p><div class="grid">'+w.items.filter(g=>g.available!==false).map(g=>'<button class="tile" data-act="anchorChoose" data-val="'+attr(g.id)+'" '+(w.locked.includes(g.role)&&w.outfit[g.role]!==g.id?'disabled':'')+'>'+art(g)+'<span class="name">'+esc(g.name)+'</span><span class="caption">'+roleName[g.role]+(w.locked.includes(g.role)&&w.outfit[g.role]===g.id?' · locked':'')+'</span></button>').join('')+'</div>':'<p class="sub">Add a real garment to start.</p>'+btn('Add a piece','add','','btn primary','plus'))}
function whySheet(){const w=work();openSheet('Why this look?',w.requestMissing?'<p>No supported result for this request. Your current pieces and locks are unchanged.</p><p class="sub">Change the occasion, unlock a piece, or keep styling manually.</p>':state.mode==='sample'&&!w.manual?'<p class="strong">Example styling rationale</p><p>The ivory top contrasts with charcoal denim, while '+(w.outfit.shoes==='loafer'?'dark loafers shift the look more dressed-up.':'cream runners keep the visual palette light.')+'</p><p class="sub">This is a curated illustration, not a validated fit or personal styling verdict.</p>':'<p>This outfit was assembled manually. The real recommendation engine is not connected in this foundation build.</p><p class="sub">You can still choose to wear it.</p>')}
function settings(){
 openSheet('Settings & backup','<p class="sub">Wardrobe V1 foundation · local browser storage. No accounts or uploads.</p>'+btn('Switch workspace','workspace','','btn','arrow')+
 (storageStatus==='ready'?btn('Export private backup','exportBackup','','btn','arrow')+'<label class="btn" for="backup-input">Restore backup</label><input type="file" accept=".json,application/json" class="file-input" id="backup-input" aria-label="Choose Wardrobe backup"><p class="caption">Restoring replaces your entire local closet after validation and confirmation. Backups include original photos; keep them private.</p>':'<p class="error" role="alert">'+esc(storageError||'Local storage is loading.')+'</p>')+
 '<p class="caption">Examples reset on reload. Saved owner records are browser-specific and can be cleared by the browser. No live retailer data or fit prediction.</p>');
}
function workspaceSheet(){openSheet('Choose workspace',btn('Example studio','switch','sample','btn'+(state.mode==='sample'?' primary':''),'shirt')+'<p class="sub">Six fictional garments and eight existing illustrated combinations. Safe to explore.</p>'+btn('My closet','switch','own','btn'+(state.mode==='own'?' primary':''),'photo')+'<p class="sub">Your actual photos, saved outfits and worn history stay in this browser. Examples never enter your wardrobe.</p>')}
function lookSheet(id){const w=work(),s=[...w.saved,...w.worn].find(x=>x.id===id);if(!s)return;state.viewLook=s.id;openSheet(lookTitle(s),lookArt(s).replace('class="art"','class="art" style="height:280px;min-height:0"')+'<p class="sub">'+esc(s.intent)+' · '+(s.photo?'Actual worn photo':s.source==='sample'?'Example snapshot':'Manual outfit snapshot')+'</p>'+s.pieces.map(g=>'<div class="row between"><span>'+esc(g.name)+'</span><span class="caption">'+roleName[g.role]+'</span></div>').join('')+(w.worn.some(x=>x.id===id)&&state.mode==='own'?'<label class="btn primary" for="worn-input">'+ico('camera')+(s.photo?'Change worn photo':'Attach worn photo')+'</label><input class="file-input" type="file" accept="image/jpeg,image/png,image/webp" id="worn-input" aria-label="Attach an actual worn photo"><div id="worn-error" class="error" role="alert"></div>':'')+btn(w.worn.some(x=>x.id===id)?'Remove worn entry':'Remove saved look','removeLook',id,'btn danger'))}
let toastTimer;
function toast(message,undo=null){clearTimeout(toastTimer);state.notice=undo;el('toast').innerHTML='<span>'+esc(message)+'</span>'+btn(undo?'Undo':'Dismiss',undo?'undo':'hideToast','','','', 'aria-label="'+(undo?'Undo last action':'Dismiss notification')+'"');el('toast').hidden=false;if(!undo)toastTimer=setTimeout(hideToast,4500)}
function hideToast(){clearTimeout(toastTimer);el('toast').hidden=true;state.notice=null}
function startAdd(){if(storageStatus!=='ready'){toast('Local storage is not ready. No garment added.');return;}closeSheet();if(state.mode==='sample'){state.mode='own';state.search='';state.filter='All';state.shopExample=false;}state.tab='Closet';state.form=blankForm();render({reset:true})}
async function requestPhoto(file,commit,err){
 if(!file||busy)return;
 busy=true;document.body.setAttribute('aria-busy','true');
 let photo;
 try{photo=await WardrobeStorage.verifyPhoto(file);}
 catch(e){err('Photo not accepted. Choose JPEG, PNG or WebP, up to 8 MB and 36 MP.');return;}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
 await commit(photo);
}
function errMsg(id,m){const x=el(id);if(x){x.hidden=false;x.textContent=m}}
function refreshAfterModal(){closeSheet();render()}
function askManual(){const w=work();w.requestMissing=false;w.manual=true;w.view='Layout';render();const r=roles.slice(0,3).find(r=>!w.outfit[r]);if(r){if(!w.items.length)startAdd();else pieceSheet(r)}}
function chooseIntent(v){const w=work();w.intent=v;w.requestMissing=false;if(state.mode==='sample'){const a=alternatives(w,state.mode);if(!a.some(o=>keyOf(o)===keyOf(w.outfit))){if(a.length){w.outfit={...a[0]};w.manual=false;}else w.requestMissing=true}}else w.manual=true;refreshAfterModal()}
function copyPhrase(){const phrase='espresso brown chunky penny loafers rounded toe';
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(phrase).then(()=>toast('Search phrase copied.')).catch(()=>copyFallback(phrase));else copyFallback(phrase)}
function copyFallback(phrase){openSheet('Copy search phrase','<p class="sub">Select and copy this phrase into your preferred retailer or search app.</p><input class="search" readonly id="copytext" value="'+attr(phrase)+'" aria-label="Search phrase">');el('copytext').focus();el('copytext').select()}
const actions={
 nav:v=>{if(state.form)return;closeSheet();state.tab=v;hideToast();render({reset:true})},settings,workspace:workspaceSheet,
 switch:v=>{closeSheet();state.mode=v;state.tab='Style';state.form=null;state.search='';state.filter='All';state.shopExample=false;hideToast();render({reset:true})},
 view:v=>{work().view=v;render()},piece:pieceSheet,anchor:anchorSheet,
 lock:r=>{toggleLock(work(),r);pieceSheet(r);render()},
 choose:v=>{const [r,id]=v.split('|');if(changePiece(work(),r,id||null)){refreshAfterModal();toast(roleName[r]+' updated. Other pieces unchanged.');}},
 anchorChoose:id=>{const w=work(),g=getItem(id);if(g&&changePiece(w,g.role,id,{anchor:true})){refreshAfterModal();toast(g.name+' locked.');}},
 why:whySheet,intent:()=>openSheet('Dress for', ['Everyday','Streetwear','Elevated casual'].map(v=>btn(v,'setIntent',v,'btn'+(work().intent===v?' primary':''),'', 'aria-pressed="'+(work().intent===v)+'"')).join('')+'<p class="sub">Everyday includes comfortable, presentable casual.</p>'),
 setIntent:chooseIntent,another:()=>{let w=work(),result=tryAnother(w,state.mode);if(result==='none'){w.requestMissing=true;render()}else if(result==='same')toast('No other example for these locked pieces.');else{render();toast('Another example · locked pieces kept.')}} ,
 manual:askManual,save:()=>{let w=work(),s=saveLook(w,state.mode);if(!s)return;render();if(s.added)toast(state.mode==='sample'?'Example look saved.':'Look saved for this session.',()=>{w.saved=w.saved.filter(x=>x.id!==s.added.id);render()});else toast('Saved look removed.',()=>{w.saved.unshift(s.removed);render()})},
 wear:()=>{let w=work(),s=wearLook(w,state.mode);if(s){render();toast(state.mode==='sample'?'Example marked worn.':'Marked worn · photo optional.',()=>{w.worn=w.worn.filter(x=>x.id!==s.id);render()});}},
 hideToast,undo:()=>{const fn=state.notice;hideToast();if(fn)fn()},
 filter:v=>{state.filter=v;render()},item:id=>{const g=getItem(id);if(!g)return;openSheet(g.name,art(g).replace('class="art"','class="art" style="height:230px"')+'<p>'+esc(g.color+(g.fit?' · '+g.fit:''))+'</p><p class="caption">'+(g.source==='sample'?'Illustrated sample, not owned':'Owned garment · local closet')+'</p>'+btn('Style with this piece','styleItem',g.id,'btn primary','lock'))},
 styleItem:id=>{const w=work(),g=getItem(id);if(!g)return;if(g.available===false){toast('This piece is unavailable.');return;}if(w.locked.includes(g.role)&&w.outfit[g.role]!==id){closeSheet();state.tab='Style';render({reset:true});pieceSheet(g.role);toast('Unlock the current piece first.');return}changePiece(w,g.role,id,{anchor:true});state.tab='Style';w.view=state.mode==='own'?'Layout':w.view;refreshAfterModal();toast(g.name+' locked.')},
 add:startAdd,cancelAdd:()=>{if(state.form&&(state.form.photo||state.form.role||state.form.color||state.form.name||state.form.fit||state.form.tags.length)){openSheet('Discard this draft?', '<p class="sub">This photo and its details have not been saved.</p>'+btn('Keep editing','close','','btn primary')+btn('Discard draft','discardAdd','','btn danger'));}else actions.discardAdd()},
 discardAdd:()=>{state.form=null;closeSheet();render({reset:true})},
 formRole:v=>{state.form.role=v;render()},formColor:v=>{state.form.color=v;closeSheet();render()},formFit:v=>{state.form.fit=state.form.fit===v?'':v;render()},formTag:v=>{let f=state.form;f.tags=f.tags.includes(v)?f.tags.filter(x=>x!==v):[...f.tags,v];render()},
 moreColors:()=>openSheet('Color',Object.keys(colors).filter(c=>c!=='Ivory').map(c=>btn(c,'formColor',c,'btn'+(state.form.color===c?' primary':''))).join('')),
 editName:()=>openSheet('Name your garment','<input class="search" id="editname" maxlength="70" aria-label="Garment name" value="'+attr(state.form.name||formName(state.form))+'">'+btn('Done','applyName','','btn primary','check')),
 applyName:()=>{state.form.name=el('editname').value.trim();refreshAfterModal()},savePiece:v=>{if(state.mode!=='own')return;let g=addForm(work(),state.form);if(!g)return;state.form=v==='again'?blankForm():null;render({reset:true});toast(g.name+' added to this session.')},
 shopCat:()=>openSheet('Shop category',['Footwear','Tops','Bottoms','Layers','Accessories'].map(v=>btn(v,'setShopCat',v,'btn'+(state.shopCat===v?' primary':''))).join('')),
 setShopCat:v=>{state.shopCat=v;refreshAfterModal()},shopExample:()=>{state.shopExample=true;render({reset:true})},shopExampleOff:()=>{state.shopExample=false;render({reset:true})},
 compare:()=>openSheet('Compare the example','<p class="sub">Same top and bottom. Change only the footwear. Illustrations, not your closet or a fit prediction.</p><div class="two">'+['runner','loafer'].map((id,i)=>'<div class="stack"><div class="art" style="height:240px;background:var(--stage)"><img src="'+ART[id+'-0-0']+'" alt="'+(i?'Hypothetical loafers':'Example runners')+' outfit"></div><strong>'+ (i?'Target loafers':'Example runners')+'</strong><span class="caption">'+(i?'Dressier visual finish':'Casual example')+'</span></div>').join('')+'</div>'),
 copy:copyPhrase,lookTab:v=>{state.looks=v;render({reset:true})},look:lookSheet,
 removeLook:id=>{let w=work(),kind=w.saved.some(x=>x.id===id)?'saved':'worn',s=w[kind].find(x=>x.id===id);if(!s)return;w[kind]=w[kind].filter(x=>x.id!==id);refreshAfterModal();toast('Entry removed.',()=>{w[kind].unshift(s);render()})},close:closeSheet
};
// The sample handlers only mutate session fixtures. Owned actions must commit before feedback.
const sampleActions={...actions};
actions.reload=()=>location.reload();
actions.another=()=>{
 if(state.mode==='sample')return sampleActions.another();
 work().requestMissing=true;render();
};
actions.savePiece=async v=>{
 if(state.mode!=='own'||!canSaveForm(state.form))return;
 const f=state.form;
 try{
  const g=formRecord(f);
  await persist(d=>d.items.unshift(g));
  state.form=v==='again'?blankForm():null;render({reset:true});toast(g.name+' saved to your closet.');
 }catch(e){errMsg('form-error',e.message);saveFailure(e);}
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
 const w=work(),old=w.saved.find(s=>s.key===keyOf(w.outfit));
 if(w.requestMissing||!complete(w.outfit))return;
 if(old)return removeOwned('looks',old.id);
 try{
  const s=W.snapshot(selectedOwned(w,record.data),lanesByIntent[w.intent],'Saved outfit');
  await persist(d=>d.looks.unshift(s));render();
  toast('Look saved.',()=>removeOwned('looks',s.id));
 }catch(e){saveFailure(e);}
};
actions.wear=async()=>{
 if(state.mode==='sample')return sampleActions.wear();
 const w=work();if(w.requestMissing||!complete(w.outfit))return;
 try{
  const s=W.snapshot(selectedOwned(w,record.data),lanesByIntent[w.intent],'Worn outfit');
  await persist(d=>d.worn.unshift(s));render();
  toast('Marked worn · photo optional.',()=>removeOwned('worn',s.id));
 }catch(e){saveFailure(e);}
};
actions.removeLook=id=>state.mode==='sample'?sampleActions.removeLook(id):removeOwned(work().saved.some(s=>s.id===id)?'looks':'worn',id);
const CAP=100*1024*1024;
actions.exportBackup=async()=>{
 if(busy||storageStatus!=='ready')return;
 busy=true;document.body.setAttribute('aria-busy','true');
 try{
  const json=await WardrobeStorage.encode(record.data),blob=new Blob([json],{type:'application/json'});
  if(blob.size>CAP)throw Error('Backup exceeds this build’s 100 MB limit.');
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='wardrobe-'+new Date().toISOString().slice(0,10)+'.wardrobe-backup.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Private backup prepared. Keep the file safe.');
 }catch(e){toast('Backup failed: '+e.message);}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
};
let pendingRestore=null;
async function prepareRestore(file){
 if(!file||busy||storageStatus!=='ready')return;
 busy=true;document.body.setAttribute('aria-busy','true');pendingRestore=null;
 try{
  if(file.size>CAP)throw Error('Backup exceeds 100 MB.');
  pendingRestore=await WardrobeStorage.decode(await file.text());
  const d=pendingRestore;
  openSheet('Replace your local closet?','<p>This valid backup contains '+d.items.length+' garments, '+d.looks.length+' saved looks and '+d.worn.length+' worn entries.</p><p class="sub">Your current local data will be replaced. Export your existing closet first if needed.</p>'+btn('Cancel','close','','btn primary')+btn('Replace closet','confirmRestore','','btn danger'));
 }catch(e){toast('Backup rejected. No changes made: '+e.message);}
 finally{busy=false;document.body.removeAttribute('aria-busy');}
}
actions.confirmRestore=async()=>{
 if(!pendingRestore||state.form)return;
 const d=pendingRestore;
 try{
  await persist(next=>Object.assign(next,{schema:d.schema,items:W.clone(d.items),looks:W.clone(d.looks),worn:W.clone(d.worn)}),{reset:true});pendingRestore=null;
  state.mode='own';state.tab='Closet';state.filter='All';state.search='';state.shopExample=false;
  closeSheet();render({reset:true});toast('Backup restored.');
 }catch(e){saveFailure(e);}
};
const regularClose=actions.close;
actions.close=()=>{pendingRestore=null;regularClose();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||busy)return;const a=actions[b.dataset.act];if(a){const allowed=['reload','switch','workspace','settings','close','hideToast'];if(state.mode==='own'&&storageStatus!=='ready'&&!allowed.includes(b.dataset.act))return;a(b.dataset.val||'')}});
document.addEventListener('input',e=>{if(e.target.id==='search'){const pos=e.target.selectionStart;state.search=e.target.value;render();const s=el('search');s.focus();try{s.setSelectionRange(pos,pos)}catch{}}});
document.addEventListener('change',e=>{
 const file=e.target.files?.[0];
 if(e.target.id==='backup-input')prepareRestore(file);
 if(e.target.id==='photo-input'){
  const f=state.form;
  requestPhoto(file,photo=>{if(state.form===f){f.photo=photo;render();}},m=>errMsg('form-error',m));
 }
 if(e.target.id==='worn-input'&&state.mode==='own'){
  const id=state.viewLook;
  requestPhoto(file,async photo=>{
   try{
    await persist(d=>{const s=d.worn.find(x=>x.id===id);if(!s)throw Error('Worn entry not found.');s.photo=photo;});
    render();lookSheet(id);toast('Actual worn photo saved.');
   }catch(e){errMsg('worn-error',e.message);saveFailure(e);}
  },m=>errMsg('worn-error',m));
 }
});
document.addEventListener('keydown',e=>{if(el('overlay').hidden||busy)return;if(e.key==='Escape'){e.preventDefault();closeSheet()}if(e.key==='Tab'){const a=[...el('sheet').querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter(x=>x.offsetWidth||x.offsetHeight);if(!a.length)return;const i=a.indexOf(document.activeElement);if(e.shiftKey&&(i<=0)){e.preventDefault();a[a.length-1].focus()}else if(!e.shiftKey&&(i<0||i===a.length-1)){e.preventDefault();a[0].focus()}}});
el('overlay').addEventListener('click',e=>{if(e.target===el('overlay')&&!busy)closeSheet()});
render({reset:true});boot();
