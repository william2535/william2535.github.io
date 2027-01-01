// Feed the standalone controllers' own guided exercises and routable screens to
// the common finder. Searching and scoring must never press a key on a panel.
import {openQuickGuides} from './quick-guides.mjs';

const words=value=>Array.isArray(value)?value.join(' '):value||'';
const walk=/\b(?:walk[ -]?test|zone[ -]?test|test[ -]?zones?)\b/i;
const aliases=[
 [walk,'walk test walktest one person test test a zone zone testing'],
 [/\b(?:display test|lamps?|leds?|indicator[s]?)\b/i,'lamp test lights leds display indicators'],
 [/\b(?:historic|history|event log)\b/i,'history historic event log past events'],
 [/\b(?:disable|disablement|isolate|isolation)\b/i,'isolate disable isolation disablement'],
 [/\b(?:re-?enable|restore)\b/i,'enable re-enable restore reinstate'],
 [/\b(?:clock|time|date)\b/i,'date time clock'],
 [/\b(?:buzzer|mute|acknowledge)\b/i,'mute silence buzzer acknowledge'],
 [/\b(?:installer|engineer|engineering)\b/i,'installer engineer engineering'],
 [/\b(?:point|detector|sensor|device)\b/i,'device point detector sensor'],
];
function terms(item){
 const text=[item.title,item.label,item.id.replaceAll('-',' '),words(item.aliases),words(item.keywords),words(item.route)].join(' ');
 return text+' '+aliases.filter(([pattern])=>pattern.test(text)).map(([,list])=>list).join(' ');
}
const priority=item=>walk.test(item.title)&&!/^End /i.test(item.title)?(item.kind==='Menu'?-1:0):
 item.kind==='Menu'&&/^(?:display |all |view )?(?:event history|historic events?|event logs?|logs?)$/i.test(item.title)?1:
 /event history|historic event|event log|zone.*restore|restore.*zone|fault|lamp test/i.test(item.title)?2:3;

export function openFireGuides(app,opener,{title,lessons=[],start,menus=[],guide,current,resume,returnToBench=false}){
 const action=fn=>()=>{
  fn();
  // Rendering a coach replaces the button. Put the first instruction and
  // nearby controls in view on a phone, including when a lesson is resumed.
  requestAnimationFrame(()=>{
   const cue=[...app.querySelectorAll('#gent-next-cue,#nano-next-cue,.twinflex-coach,.xfp-coach,.minerva-coach,.conventional-mobile-cue,.conventional-coach')].find(el=>el.getClientRects().length);
   cue?.scrollIntoView?.({block:'center',behavior:'instant'});
  });
 };
 const items=lessons.map(l=>({
  title:l.title,kind:'Exercise',keywords:terms(l),
  detail:'Starts fresh practice on this panel · '+l.steps.length+' steps',
  run:action(()=>start(l.id))
 }));
 for(const n of menus){
  if(n.referenceOnly||n.kind==='reference'||n.simulationStatus==='reference-only')continue;
  const access=n.minLevel||n.accessLevel||n.access;
  const name=n.title||n.label;
  const heading=['zone-test-mode','test-zones'].includes(n.id)?'Walk test · '+name:name;
  items.push({title:heading,kind:'Menu',keywords:terms(n),
   detail:(returnToBench?'Returns to your practice panel':'Follow the highlighted keys')+(access?' · Access '+access:''),
   run:action(()=>guide(n.id))});
 }
 items.sort((a,b)=>priority(a)-priority(b));
 if(current)items.unshift({title:'Continue · '+current,kind:'In progress',keywords:current,
  detail:'Keep your place and show the next hint',run:action(resume)});
 openQuickGuides({opener,title,items});
}

// All fire controllers share one app container. Only the matching, visible
// panel supplies its data, and only after the learner opens the picker.
export function bindFireGuides(app,selector,options){
 app.addEventListener('click',event=>{
  const touch=event.target.closest?.('button[data-panel-menu]');
  const panel=touch?.closest?.(selector);
  if(panel&&touch.dataset.panelMenu){
   const id=touch.dataset.panelMenu;
   if(!/^[A-Z0-9_]+$/.test(id))return;
   const key=panel.querySelector(`button[data-key="${id}"],button[data-xfp-key="${id}"],button[data-twinflex-key="${id}"],button[data-minerva-key="${id}"]`);
   if(!key||key.disabled)return;
   const keyboardFocus=touch.matches(':focus-visible');
   key.click();
   if(keyboardFocus){
    const nextPanel=app.querySelector(selector);
    const next=nextPanel?.querySelector(`button[data-panel-menu="${id}"]`)||nextPanel?.querySelector('.fire-menu-controls button');
    next?.focus({preventScroll:true});
   }
   return;
  }
  const opener=event.target.closest?.('[data-quick-guides]');
  if(opener?.closest(selector))openFireGuides(app,opener,options());
 });
}

const displayText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// A touch label represents one physical key on the current face. It never
// carries a node ID, a sequence of key presses or a saved menu destination.
export function fireMenuKey(id,label,caption=''){
 return '<button type="button" data-panel-menu="'+displayText(id)+'">'+
   (caption?'<small>'+displayText(caption)+'</small>':'')+displayText(label)+'</button>';
}
export function fireMenuControls(title,keys){
 const available=keys.filter(Boolean);
 if(!available.length)return '';
 return '<div class="fire-menu-controls" role="group" aria-label="Panel menu controls">'+
   (title?'<strong aria-live="polite">'+displayText(title)+'</strong>':'')+
   '<div>'+available.map(k=>fireMenuKey(...k)).join('')+'</div></div>';
}
