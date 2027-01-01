// Mobile Safari uses touch-callout. Other engines can also dispatch a
// selection or context menu event after the key's hold timer has started.
// Leave pointer/touch and click events alone so held keys and panning work.
export function preventPanelSelection(event){
 const el=event.target?.nodeType===3?event.target.parentElement:event.target;
 if(!event.cancelable||!el?.closest||el.isContentEditable||
    el.closest('input,textarea,select,option,[role="textbox"]'))return;
 const style=getComputedStyle(el);
 if(style.userSelect==='none'||style.webkitUserSelect==='none')event.preventDefault();
}
if(typeof document!=='undefined'){
 for(const name of ['selectstart','contextmenu']){
  document.addEventListener(name,preventPanelSelection,{capture:true,passive:false});
 }
}
