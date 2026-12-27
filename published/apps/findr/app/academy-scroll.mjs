// Preserve the learner's visible panel or controls across DOM redraws.
// No asynchronous scroll retries and no automatic trip to top while a demo
// is running. Only a deliberate page/stage navigation should call top().
const defaultSelectors=['.vap-lcd','.fa-panel','.training-panel','.fa-teaching','.ag-feedback','.ag-heading','[data-voice-dock]'];
export function captureStudyScroll(root,{scroller=null,selectors=defaultSelectors}={}){
 if(!root)return null;
 const doc=root.ownerDocument,w=doc?.defaultView||globalThis.window;
 if(!w)return null;
 const bounds=scroller?scroller.getBoundingClientRect():{top:0,bottom:w.innerHeight};
 const top=scroller?scroller.scrollTop:(w.scrollY||0);
 const left=scroller?scroller.scrollLeft:(w.scrollX||0);
 // Prefer a focused key if it is actually visible, then a visible panel
 // anchor. On touch devices the focused element may simply be body.
 const active=doc?.activeElement;
 let anchor=null;
 if(active&&root.contains(active)){
  for(const attr of ['data-ak','data-fa','data-training-key','data-ag','data-tutor','data-demo']){
   if(!active.hasAttribute(attr))continue;
   const value=active.getAttribute(attr),r=active.getBoundingClientRect();
   if(r.bottom>bounds.top&&r.top<bounds.bottom)anchor={attr,value,top:r.top};
   break;
  }
 }
 if(!anchor)for(const selector of selectors){
  const el=root.querySelector(selector),r=el?.getBoundingClientRect();
  if(r&&r.height>0&&r.bottom>bounds.top&&r.top<bounds.bottom){anchor={selector,top:r.top};break;}
 }
 return {root,w,scroller,top,left,anchor};
}
export function restoreStudyScroll(saved,root=saved?.root){
 if(!saved||!root?.isConnected)return;
 const {w,scroller,top,left,anchor}=saved;
 let current;
 if(anchor?.attr)current=[...root.querySelectorAll('['+anchor.attr+']')].find(n=>n.getAttribute(anchor.attr)===anchor.value);
 else if(anchor?.selector)current=root.querySelector(anchor.selector);
 // First restore numeric position; then compensate precisely for any layout
 // change above the same visible control. Browser clamps at content bounds.
 if(scroller){if(Math.abs(scroller.scrollTop-top)>1)scroller.scrollTop=top;if(Math.abs(scroller.scrollLeft-left)>1)scroller.scrollLeft=left;}
 else if(Math.abs((w.scrollY||0)-top)>1||Math.abs((w.scrollX||0)-left)>1)w.scrollTo?.({top,left,behavior:'instant'});
 if(current){
  const delta=current.getBoundingClientRect().top-anchor.top;
  if(Math.abs(delta)>1){
   if(scroller)scroller.scrollTop+=delta;
   else w.scrollTo?.({top:w.scrollY+delta,left,behavior:'instant'});
  }
 }
}
