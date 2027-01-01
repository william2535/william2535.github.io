import {quickGuideButton,openQuickGuides} from '../quick-guides.mjs';
import {publishedGuides} from './published-guides.mjs?findr_release=0.47.93';
import {benchGuides} from './bench-guides.mjs?findr_release=0.47.101';

export const guideDock='<section class="fqr-dock" aria-label="Panel guidance">'+quickGuideButton+
 '<div class="fqr-coach" hidden><div aria-live="polite" aria-atomic="true"><small></small><strong></strong></div>'+
 '<button type="button" data-fqr-stop aria-label="End guide">×</button></div></section>';

const labelFor=button=>{
 const label=button.getAttribute('aria-label')||button.innerText;
 return label.replace(/\s+/g,' ').trim().replace(/^Physical /i,'').replace(/^↑$/,'↑ Up').replace(/^↓$/,'↓ Down').replace(/^←$/,'← Left').replace(/^→$/,'→ Right');
};
function showControl(key,dock,first){
 const r=key.getBoundingClientRect(),h=dock.offsetHeight;
 if(!first&&r.top>h+12&&r.bottom<innerHeight-16&&r.left>=0&&r.right<=innerWidth)return;
 key.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 // Include the screen above the keys when the panel fits in this viewport.
 const board=key.closest('.board,.vp-cabinet'),box=board?.getBoundingClientRect();
 if(box&&box.top<h&&r.bottom-r.top+key.getBoundingClientRect().top-box.top<innerHeight-h-15)
  window.scrollBy({top:box.top-h-8,behavior:'instant'});
}
export function mountPanelGuides(root,trainer,read){
 const dock=root.querySelector('.fqr-dock');
 if(!dock)return;
 const opener=dock.querySelector('[data-quick-guides]'),coach=dock.querySelector('.fqr-coach');
 const plus=trainer.id==='gent-vigilon-plus',published=plus||!!trainer.beginNativeAccess;
 const plans=()=>published?publishedGuides(trainer,read()):benchGuides(trainer,read());
 const control=id=>Array.from(root.querySelectorAll(plus?'.vp-cabinet:not([hidden]) button[data-plus-key]':'.board button[data-key]'))
  .find(el=>(plus?el.dataset.plusKey:el.dataset.key)===id&&!el.disabled&&el.getAttribute('aria-disabled')!=='true'&&el.getClientRects().length);
 let task=null,index=0,highlight=null,description=null,pending='',previous=null;
 function clear(){
  highlight?.removeAttribute('data-fqr-next');
  if(description===null)highlight?.removeAttribute('aria-describedby');
  else highlight?.setAttribute('aria-describedby',description);
  description=null;
  highlight=null;
 }
 function stop(){
  clear();task=null;pending='';previous=null;
  coach.hidden=true;dock.removeAttribute('data-state');
 }
 function note(status,title,message){
  dock.dataset.state=status;
  coach.hidden=false;
  coach.querySelector('small').textContent=title;
  coach.querySelector('strong').textContent=message;
 }
 function finish(success){
  clear();
  note(success?'done':'paused',task.title,success?'Guide complete · '+(task.goal||'Check the panel display'):'Panel changed. Finish the current entry or return to its menu, then choose a guide.');
  task=null;pending='';
 }
 function paint(first=false){
  if(!task)return;
  const state=read(),key=pending;
  pending='';
  if(key&&key===task.keys[index]){
   index++;
   if(index===task.keys.length){
    finish(!task.end||state.screen===task.end&&!state.findrNativeAccess&&!state.entry?.locked);
    return;
   }
  }else if(!first&&(key||previous!==state&& !plus)){
   // Recalculate from the new LCD position. Never rewind or issue a key.
   const route=plans().find(p=>p.id===task.id);
   if(!route?.keys?.length){finish(false);return;}
   task=route;index=0;
  }
  previous=state;
  const id=task.keys[index],button=control(id);
  if(!button){finish(false);return;}
  clear();
  highlight=button;
  button.setAttribute('data-fqr-next','true');
  description=button.getAttribute('aria-describedby');
  button.setAttribute('aria-describedby',description?description+' fqr-next':'fqr-next');
  const label=labelFor(button)||id;
  const gate=state.findrNativeAccess||state.entry?.locked;
  const dir=id==='demo-door'?label:'Press '+label;
  note('active',(index+1)+' / '+task.keys.length+' · '+task.title,dir+(gate?' · Practice code':''));
  if(first)opener.focus({preventScroll:true});
  showControl(button,dock,first);
 }
 function pressed(k){if(task)pending=k;}
 function begin(route){
  stop();
  task=route;index=0;
  paint(true);
 }
 function readGuide(w){
  stop();note('reference',w.label,w.description);
  dock.scrollIntoView({block:'start',behavior:'instant'});
 }
 function choose(){
  const live=plans().filter(g=>g.keys.length&&control(g.keys[0]));
  const items=live.map(g=>({
   title:g.title,keywords:g.keywords,detail:g.detail,
   kind:'Key by key · '+g.keys.length+(g.keys.length===1?' press':' presses'),
   run:()=>begin(g)
  }));
  // Keep the manual-backed task notes available even on static indicator
  // trainers. Notes are not advertised or counted as working key routes.
  for(const w of trainer.workflows){
   if(w.description)items.push({reference:true,kind:'Written guide',title:w.label,detail:w.description,run:()=>readGuide(w)});
  }
  if(task)items.unshift({title:'Continue · '+task.title,kind:'In progress',run:()=>paint(true)});
  openQuickGuides({opener,title:trainer.title,items,
   placeholder:live.some(g=>g.id==='walk')?'Try “walk test” or “event log”':'Search this model’s tasks',
   notice:live.length?'Choose a task and press each highlighted control.':published?'Return to the normal screen for key-by-key guides.':'Written guides for this screen. Use the controls on the emulator.'});
 }
 coach.querySelector('[aria-live]').id='fqr-next';
 opener.addEventListener('click',choose);
 coach.querySelector('[data-fqr-stop]').addEventListener('click',()=>{stop();opener.focus({preventScroll:true});});
 // Only highlight a complete route currently available on this bench.
 // No key is issued and the role is never changed by this link.
 function followPath(path){
  const route=[...plans(),...(trainer.menuGuides?.(read())||[])].find(g=>g.keys.join(' ')===path);
  if(!route||!control(route.keys[0])){
   note('paused','Guide unavailable','Return to the initial display or choose Quick guides for this screen.');
   return;
  }
  begin(route);
 }
 return {pressed,paint,stop,followPath};
}
