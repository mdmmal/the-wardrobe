/* Small DOM focus policy shared by production actions and deterministic
 * source tests. Never searches a closed/inert sheet for an action. */
(function(root){
'use strict';
const scopes=['header','main','nav','toast','intake-footer'];
function visible(node){
 if(!node||node.isConnected===false||node.disabled||node.hidden||node.inert||node.closest?.('[hidden],[inert],[aria-hidden="true"]'))return false;
 if(node.getClientRects&&node.getClientRects().length===0)return false;
 const style=node.ownerDocument?.defaultView?.getComputedStyle?.(node);
 return !style||style.visibility!=='hidden'&&style.visibility!=='collapse';
}
function key(node){
 if(!node)return null;
 const id=node.id||null,act=node.dataset?.act||null,val=node.dataset?.val??'';
 const scope=scopes.find(name=>{const el=node.ownerDocument?.getElementById(name);return el&&(el===node||el.contains?.(node));})||null;
 return id||act?{id,act,val,scope}:null;
}
function allowed(doc,node){
 return visible(node)&&scopes.some(id=>{const scope=doc.getElementById(id);return scope&&(scope===node||scope.contains?.(node));});
}
function resolve(doc,token){
 if(token?.id){const n=doc.getElementById(token.id);if(allowed(doc,n))return n;}
 if(token?.act){
  for(const id of token.scope?[token.scope,...scopes.filter(x=>x!==token.scope)]:scopes){
   const parent=doc.getElementById(id);
   if(!visible(parent))continue;
   for(const n of parent.querySelectorAll?.('[data-act]')||[]){
    if(n.dataset.act===token.act&&n.dataset.val===token.val&&allowed(doc,n))return n;
   }
  }
 }
 return null;
}
function restore(doc,prior,token){
 const target=allowed(doc,prior)?prior:resolve(doc,token)||doc.getElementById('main');
 if(visible(target)){target.focus({preventScroll:true});return target;}
 return null;
}
function tabStops(sheet){
 return [...sheet.querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex]')]
  .filter(n=>visible(n)&&n.tabIndex>=0);
}
function trap(sheet,active,reverse){
 const stops=tabStops(sheet);
 if(!stops.length)return sheet;
 const i=stops.indexOf(active);
 if(i<0)return reverse?stops.at(-1):stops[0];
 if(reverse&&i===0)return stops.at(-1);
 if(!reverse&&i===stops.length-1)return stops[0];
 return null;
}
const api={visible,key,allowed,resolve,restore,tabStops,trap};
if(typeof module!=='undefined')module.exports=api;else root.WardrobeFocus=api;
})(globalThis);
