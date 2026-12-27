// Both controls use the same pointer, keyboard and callout protection.
const control=compact=>`<button type="button" class="av-hold${compact?' vap-picture-hold':''}" data-tutor-hold draggable="false" aria-label="Hold to speed up ${compact?'this lesson':'narration'}" aria-pressed="false">
 <svg aria-hidden="true" width="19" height="16" viewBox="0 0 19 16" fill="currentColor"><path d="M1 2a1 1 0 0 1 1.6-.8l7 6a1 1 0 0 1 0 1.6l-7 6A1 1 0 0 1 1 14zm8.5 0a1 1 0 0 1 1.6-.8l7 6a1 1 0 0 1 0 1.6l-7 6a1 1 0 0 1-1.6-.8z"/></svg>
 <span aria-hidden="true">${compact?'Hold':'Hold to speed up'}</span></button>`;
export const holdButton=control(false);

// A picture and its playback bar can be siblings. For example an EPA review
// may have several open answers, and pressing Hold must read the right one.
const bars=new WeakMap();
export function holdBar(button){
 return bars.get(button)||button.closest('[data-voice-text]');
}
export function lessonHold(root,host,speech){
 const bar=[...root.querySelectorAll('[data-voice-text]')].find(el=>el.dataset.voiceText===speech);
 if(!bar)return null;
 const template=host.ownerDocument.createElement('template');
 template.innerHTML=control(true);
 const button=template.content.firstElementChild;
 bars.set(button,bar);
 return button;
}

// Use one physical input as the owner. A second touch, key repeat, synthetic
// click or late release must never latch the narrator at the faster speed.
export function bindHold(doc,changed){
 const view=doc.defaultView||globalThis.window;
 const off=[];
 let held=null,observer;
 const on=(target,name,fn,options=true)=>{
  if(!target?.addEventListener)return;
  target.addEventListener(name,fn,options);
  off.push(()=>target.removeEventListener?.(name,fn,options));
 };
 const buttonFor=e=>(e.target?.nodeType===3?e.target.parentElement:e.target)?.closest?.('button[data-tutor-hold]:enabled');
 function release(){
  if(!held)return;
  const {button,type,id}=held;
  held=null;
  observer?.disconnect();
  button.setAttribute('aria-pressed','false');
  if(type==='pointer'&&button.hasPointerCapture?.(id))button.releasePointerCapture(id);
  changed(false,button);
 }
 function begin(button,type,id){
  if(held||!button||doc.hidden)return;
  held={button,type,id};
  button.setAttribute('aria-pressed','true');
  // A lesson may redraw without a matching keyup or pointerup. Watch just
  // the control's ancestors for removal, dialog closure and collapsed notes.
  if(view?.MutationObserver){
   observer??=new view.MutationObserver(()=>{
    const el=held?.button;
    if(el&&(!el.isConnected||el.disabled||el.closest('[hidden],[inert],details:not([open]),dialog:not([open])')))release();
   });
   for(let node=button;node&&node!==doc;node=node.parentNode){
    observer.observe(node,{childList:true,attributes:true,attributeFilter:['hidden','disabled','inert','open']});
   }
  }
  changed(true,button);
 }
 const end=(type,id)=>{if(held?.type===type&&held.id===id)release();};
 // Cancel only gestures starting on this button. Touch targets stay with
 // the original control even if a finger drifts over selectable lesson text.
 const guard=e=>{if(e.cancelable!==false&&buttonFor(e))e.preventDefault();};
 for(const name of ['contextmenu','selectstart','dragstart'])on(doc,name,guard);
 const touchOptions={capture:true,passive:false};
 if(view?.PointerEvent){
  // Block WebKit's long-press callout and any synthetic click on a
  // neighbouring control that the tutor has scrolled under the finger.
  on(doc,'touchstart',guard,touchOptions);
  on(doc,'touchend',guard,touchOptions);
  on(doc,'pointerdown',e=>{
   const button=buttonFor(e);
   if(!button||held||e.button!==0||e.isPrimary===false)return;
   e.preventDefault();
   if(e.pointerType==='mouse')button.focus?.({preventScroll:true});
   // The document listeners also handle browsers that decline capture.
   try{button.setPointerCapture(e.pointerId);}catch{}
   begin(button,'pointer',e.pointerId);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
   on(doc,name,e=>end('pointer',e.pointerId));
  }
  on(doc,'pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons===0)end('pointer',e.pointerId);});
 }else{
  on(doc,'touchstart',e=>{
   const button=buttonFor(e);
   if(!button||e.touches.length!==1)return;
   e.preventDefault();
   begin(button,'touch',e.changedTouches[0].identifier);
  },touchOptions);
  for(const name of ['touchend','touchcancel']){
   on(doc,name,e=>{for(const t of Array.from(e.changedTouches))end('touch',t.identifier);});
  }
  on(doc,'mousedown',e=>{
   const button=buttonFor(e);
   if(!button||e.button!==0)return;
   e.preventDefault();button.focus?.({preventScroll:true});
   begin(button,'mouse',0);
  });
  on(doc,'mouseup',()=>end('mouse',0));
 }
 on(doc,'keydown',e=>{
  if(e.key==='Escape'&&held){
   e.preventDefault();e.stopPropagation();release();return;
  }
  const button=buttonFor(e);
  if(!button||![' ','Enter','Spacebar'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)begin(button,'key',e.key);
 });
 on(doc,'keyup',e=>end('key',e.key));
 on(doc,'focusout',e=>{if(held?.button===e.target)release();});
 on(doc,'visibilitychange',()=>{if(doc.hidden)release();});
 on(view,'pagehide',release);
 on(view,'blur',release,false);
 release.destroy=()=>{release();for(const remove of off)remove();};
 return release;
}
