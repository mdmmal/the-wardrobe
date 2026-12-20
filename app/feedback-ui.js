/* Local, explicit morning-choice feedback and favorite anchors. Uses the same
 * revision-checked persist path as garment edits; never writes a look/photo. */
const FB=W.feedback;
const liveFeedback=()=>record?.data?.feedback;
const feedbackReady=()=>state.mode==='own'&&storageStatus==='ready'&&!state.form&&!busy;
function currentRatedSuggestion(w=work()){
 return state.mode==='own'&&w.match?.status==='suggested'&&!w.requestMissing&&complete(w.outfit)&&w.match.lane===lanesByIntent[w.intent]&&w.match.lookKey===ownedLookKey(selectedPieces(w),constructionOf(w));
}
function markSuggestionShown(w){
 if(currentRatedSuggestion(w)&&!document.hidden&&el('overlay').hidden&&!w.match.shownAt)w.match.shownAt=Date.now();
}
function stopSuggestionClock(){const m=state.spaces.own.match;if(m?.status==='suggested')m.shownAt=null;}
function ratingControl(w){
 if(!currentRatedSuggestion(w))return w.requestMissing&&liveFeedback()?.enabled?'<div class="row between wrap pad">'+btn('Outfit feedback','feedbackLog','','textbtn','arrow')+'</div>':'';
 return '<div class="row between wrap pad">'+btn('Rate suggestion','rateSuggestion','','textbtn','check')+btn('Outfit feedback','feedbackLog','','textbtn','arrow')+'</div>';
}
function favoriteControl(g){
 const active=!!liveFeedback()?.favorites.includes(g.id);
 return btn(active?'Remove favorite':'Mark favorite','toggleFavorite',g.id,'btn','bookmark','aria-pressed="'+active+'"');
}
let ratingDraft=null;
function rateSuggestion(){
 if(!feedbackReady()||!currentRatedSuggestion())return;
 const w=work(),now=new Date(),items=selectedOwned(w,record.data),tuck=w.tuck,lane=lanesByIntent[w.intent],key=FB.lookKey(lane,tuck,FB.pieces(items)),day=FB.dayOf(now);
 const previous=liveFeedback()?.ratings.find(r=>r.day===day&&FB.ratingKey(r)===key);
 const elapsed=w.match.shownAt?Math.round((now.getTime()-w.match.shownAt)/1000):null;
 ratingDraft={key,day,created:now.toISOString(),lane,tuck,engine:WardrobeMatcher.version,recipe:w.match.recipe,id:previous?.id||W.uid(),seconds:previous?previous.seconds:elapsed!==null&&elapsed>=0&&elapsed<=900?elapsed:null};
 openSheet('Rate suggestion','<p class="sub">Would you actually wear this outfit for '+esc(w.intent.toLowerCase())+'? Your rating does not mark it worn or change any garment.</p><p class="caption">'+esc(items.map(g=>g.name).join(' · '))+'</p>'+
 (previous?'<p class="caption">You already rated this exact outfit today. Confirm to correct that rating.</p>':'')+
 '<label for="feedback-reason" class="strong">Why? (optional)</label><textarea id="feedback-reason" class="search" rows="3" maxlength="'+FB.REASON_CAP+'" placeholder="What works or does not work?">'+esc(previous?.reason||'')+'</textarea>'+
 btn('Wearable','saveFeedbackRating','wearable','btn primary','check','aria-pressed="'+(previous?.verdict==='wearable')+'"')+
 btn('Not for me','saveFeedbackRating','not-for-me','btn','','aria-pressed="'+(previous?.verdict==='not-for-me')+'"')+
 '<p class="caption">'+(liveFeedback()?.enabled?'Feedback-based suggestions are on. A Not for me rating avoids this exact outfit for this occasion.':'Feedback-based suggestions are off. Ratings are recorded privately until you choose to use them.')+'</p>'+btn('Cancel','close','','btn'));
}
async function saveFeedbackRating(verdict){
 const draft=ratingDraft;if(!feedbackReady()||modalTitle!=='Rate suggestion'||el('overlay').hidden||!draft||!currentRatedSuggestion())return;
 try{
  const w=work(),items=selectedOwned(w,record.data);
  if(FB.lookKey(lanesByIntent[w.intent],w.tuck,FB.pieces(items))!==draft.key||w.match.recipe!==draft.recipe)throw Error('The suggestion changed. Reopen feedback for the current outfit.');
  const reason=(el('feedback-reason')?.value||'').trim(),r=FB.makeRating({...draft,items,verdict,reason});
  await persist(d=>{d.feedback??=FB.empty();FB.upsert(d.feedback,r);});
  ratingDraft=null;closeSheet();render();toast('Rating recorded privately.');
 }catch(e){saveFailure(e);}
}
function feedbackSheet(){
 if(!feedbackReady())return;
 const f=liveFeedback()||FB.empty(),wearable=f.ratings.filter(r=>r.verdict==='wearable').length;
 const entries=[...f.ratings].sort((a,b)=>b.created.localeCompare(a.created)||a.id.localeCompare(b.id));
 openSheet('Outfit feedback','<p class="sub">Your ratings stay in this browser and private backups. Use them only if you want the stylist to consider your preferences.</p>'+
 btn(f.enabled?'Use feedback: On':'Use feedback: Off','toggleFeedback','','btn','','aria-pressed="'+f.enabled+'"')+
 '<p class="caption">When on, avoid exact outfits you rated Not for me for the same occasion and exact garment revisions; favor rated Wearable outfits and favorites only among rule-compatible options. Turning it off leaves ratings intact. Manual styling and shopping are unchanged.</p>'+
 '<h3>Morning choice ratings</h3><p class="caption">'+wearable+' of '+f.ratings.length+' rated '+(f.ratings.length===1?'suggestion':'suggestions')+' marked Wearable. Ratings are not worn records or measured fit.</p>'+
 (entries.length?entries.map(r=>'<div class="notice stack"><div class="row between wrap"><strong>'+esc(r.verdict==='wearable'?'Wearable':'Not for me')+'</strong><span class="caption">'+esc(r.day)+' · '+esc(intentByLane[r.lane])+'</span></div><p class="caption">'+esc(r.pieces.map(p=>p.name).join(' · '))+'</p>'+(r.reason?'<p>'+esc(r.reason)+'</p>':'')+(r.seconds!==null?'<p class="caption">Approx. '+r.seconds+' s from displayed suggestion to rating prompt.</p>':'')+btn('Remove rating','removeFeedbackRating',r.id,'textbtn')+'</div>').join(''):'<p class="caption">No ratings yet. Open Style and rate a rule-checked suggestion.</p>')+
 '<p class="caption">'+f.ratings.length+' of '+FB.CAP+' rating records. Rating the same exact outfit on the same day corrects its earlier rating.</p>'+
 '<h3>Favorite garments</h3>'+(f.favorites.length?f.favorites.map(id=>'<div class="row between wrap"><span>'+esc(record.data.items.find(g=>g.id===id)?.name||'Garment no longer in closet')+'</span>'+btn('Remove','removeFavorite',id,'textbtn')+'</div>').join(''):'<p class="caption">Mark a favorite in a garment’s details.</p>')+
 (liveFeedback()?btn('Clear all feedback','clearFeedbackAsk','','btn danger'):'')+btn('Done','close','','btn primary'));
}
async function toggleFeedback(){
 if(!feedbackReady())return;
 try{await persist(d=>{d.feedback??=FB.empty();d.feedback.enabled=!d.feedback.enabled;});render();feedbackSheet();toast(liveFeedback().enabled?'Feedback will guide your next suggestion.':'Feedback-based suggestions turned off.');}catch(e){saveFailure(e);}
}
async function toggleFavorite(id,remove=false){
 if(!feedbackReady()||(!remove&&!record.data.items.some(g=>g.id===id))||(remove&&!liveFeedback()?.favorites.includes(id)))return;
 try{
  let on=false;await persist(d=>{d.feedback??=FB.empty();on=!remove&&!d.feedback.favorites.includes(id);FB.favorite(d.feedback,id,on);});
  render();if(modalTitle==='Outfit feedback')feedbackSheet();else itemSheet(id);toast(on?'Favorite added.':'Favorite removed.');
 }catch(e){saveFailure(e);}
}
async function removeFeedbackRating(id){
 if(!feedbackReady()||!liveFeedback()?.ratings.some(r=>r.id===id))return;
 try{await persist(d=>{d.feedback.ratings=d.feedback.ratings.filter(r=>r.id!==id);});render();feedbackSheet();toast('Rating removed.');}catch(e){saveFailure(e);}
}
function clearFeedbackAsk(){
 if(!feedbackReady()||!liveFeedback())return;
 openSheet('Clear outfit feedback?','<p>Remove all local outfit ratings and favorites, and turn feedback-based suggestions off. Garments, photos, saved and worn outfits stay unchanged.</p>'+btn('Cancel','feedbackLog','','btn primary')+btn('Clear feedback','clearFeedback','','btn danger'));
}
async function clearFeedback(){
 if(!feedbackReady()||modalTitle!=='Clear outfit feedback?'||!liveFeedback())return;
 try{await persist(d=>{delete d.feedback;});render();feedbackSheet();toast('Feedback cleared. History is unchanged.');}catch(e){saveFailure(e);}
}
const feedbackActions={feedbackLog:feedbackSheet,rateSuggestion,saveFeedbackRating,toggleFeedback,toggleFavorite,removeFavorite:id=>toggleFavorite(id,true),removeFeedbackRating,clearFeedbackAsk,clearFeedback};
