/* Deterministic focus-selection fixtures, not native keyboard or layout QA. */
const assert=require('node:assert/strict'),F=require('./focus-policy');
const doc={activeElement:null,defaultView:{getComputedStyle:n=>({visibility:n.visibility||'visible'})},getElementById:id=>nodes.get(id)||null};
const nodes=new Map();
function make(id,parent=null,opts={}){
 const n={id,parent,children:[],dataset:opts.dataset||{},tabIndex:opts.tabIndex??0,isConnected:true,ownerDocument:doc,
  hidden:false,inert:false,disabled:false,...opts,
  focus(){doc.activeElement=this;this.focusCount=(this.focusCount||0)+1;},
  contains(el){for(let p=el;p;p=p.parent){if(p===this)return true;}return false;},
  closest(){for(let p=this;p;p=p.parent){if(p.hidden||p.inert||p.ariaHidden)return p;}return null;},
  getClientRects(){return this.noBox?[]:[{}];},
  querySelectorAll(selector){const descendants=[];function walk(x){for(const c of x.children){descendants.push(c);walk(c);}}walk(this);return selector==='[data-act]'?descendants.filter(x=>x.dataset.act):descendants.filter(x=>x.focusable!==false);}
 };
 if(id)nodes.set(id,n);if(parent)parent.children.push(n);return n;
}
const header=make('header'),main=make('main',null,{tabIndex:-1}),nav=make('nav'),toast=make('toast',null,{hidden:true}),overlay=make('overlay',null,{hidden:true}),sheet=make('sheet',overlay,{tabIndex:-1});
const first=make(null,nav,{dataset:{act:'nav',val:'Closet'}}),key=F.key(first);first.focus();
// The original is replaced by the render. A misleading hidden-sheet action
// with the same key must not be resolved.
first.isConnected=false;
const stale=make(null,sheet,{dataset:{act:'nav',val:'Closet'}}),replacement=make(null,nav,{dataset:{act:'nav',val:'Closet'}}),duplicateInMain=make(null,main,{dataset:{act:'nav',val:'Closet'}});
assert.equal(F.restore(doc,first,key),replacement);assert.equal(doc.activeElement,replacement);
duplicateInMain.disabled=true;nav.hidden=true;assert.equal(F.restore(doc,replacement,key),main);assert.equal(doc.activeElement,main);
nav.hidden=false;replacement.disabled=true;assert.equal(F.resolve(doc,key),null);replacement.disabled=false;
const edit=make('search',main),oldKey=F.key(edit);edit.isConnected=false;
const newEdit=make('search',main);assert.equal(F.restore(doc,edit,oldKey),newEdit);
assert.equal(F.visible(stale),false);assert.equal(F.visible(toast),false);
const footer=make('intake-footer'),save=make(null,footer,{dataset:{act:'savePiece',val:''}}),saveKey=F.key(save);
assert.equal(saveKey.scope,'intake-footer');save.isConnected=false;
const newSave=make(null,footer,{dataset:{act:'savePiece',val:''}});
assert.equal(F.resolve(doc,saveKey),newSave);footer.inert=true;
assert.equal(F.resolve(doc,saveKey),null);footer.inert=false;footer.hidden=true;
assert.equal(F.resolve(doc,saveKey),null);footer.hidden=false;
overlay.hidden=false;header.inert=main.inert=nav.inert=toast.inert=true;
const close=make(null,sheet,{dataset:{act:'close',val:''}}),hidden=make(null,sheet,{hidden:true}),file=make('photo-input',sheet,{ariaHidden:true,tabIndex:-1}),disabled=make(null,sheet,{disabled:true}),link=make('external',sheet),gone=make(null,sheet,{noBox:true}),concealed=make(null,sheet,{visibility:'hidden'}),last=make(null,sheet);
stale.hidden=true;
assert.deepEqual(F.tabStops(sheet),[close,link,last]);
assert.equal(F.trap(sheet,sheet,false),close);assert.equal(F.trap(sheet,sheet,true),last);
assert.equal(F.trap(sheet,last,false),close);assert.equal(F.trap(sheet,close,true),last);
assert.equal(F.trap(sheet,link,false),null);assert.equal(F.trap(sheet,link,true),null);
assert(!F.allowed(doc,newEdit));assert.equal(F.resolve(doc,oldKey),null);
for(const n of [close,link,last])n.disabled=true;assert.equal(F.trap(sheet,sheet,false),sheet);
overlay.hidden=true;header.inert=main.inert=nav.inert=toast.inert=false;
assert.equal(F.restore(doc,newEdit,oldKey),newEdit);
console.log('PASS focus policy: re-render semantic replacement, hidden/inert/disabled exclusion, removed-action main fallback, modal initial/wrap tab order, no-focusable fallback and return-to-invoker.');
// Sample the emitted theme tokens rather than assume a browser audit. These
// numeric color pairs do not verify themes, gradients, actual rendering,
// focus-ring clipping, zoom, screen readers or disabled-state contrast.
const fs=require('node:fs'),html=fs.readFileSync(__dirname+'/dist/index.html','utf8');
const tokens=name=>[...html.matchAll(new RegExp('--'+name+':(#[a-fA-F0-9]{6})(?=[;}]|\\s)','g'))].at(-1)?.[1];
function luminance(hex){
 assert(/^#[0-9a-f]{6}$/i.test(hex));
 return [0,1,2].map(i=>parseInt(hex.slice(1+2*i,3+2*i),16)/255)
  .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);
}
const ratio=(a,b)=>{a=luminance(a);b=luminance(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
const selected=[['ink','paper'],['muted','paper'],['muted','tile'],['blue','white']];
for(const [fg,bg] of selected)assert(ratio(tokens(fg),tokens(bg))>=4.5,fg+' / '+bg+' source contrast');
assert(ratio('#ffffff',tokens('blue'))>=4.5);
assert(html.includes('id="app-accessibility-layout"')&&html.includes('@media(max-width:340px)'));
console.log('PASS emitted source theme contrast for five selected text/background pairs; accessibility/reflow CSS included (not rendered).');
