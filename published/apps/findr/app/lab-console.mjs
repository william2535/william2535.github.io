import {guardLabTouches} from './lab-surface.mjs?findr_release=pair-5';

// An independent emulator per fitted panel, for this power cycle only.
// No navigation to the standalone app, saved practice log or demo site.
export function panelSignal(board,power,panel){
 const panels=board.objects.filter(o=>o.type==='panel');
 const zones=power.zones.filter(z=>z.id===panel.id);
 const tests=power.tests.filter(t=>t.panel===panel.id);
 // Opening a detector cover makes it unavailable as a fresh test.
 // Retain the source of a latched tamper on this keypad until reset.
 const tripped=power.faults.some(f=>f.code==='tamper'&&f.id===power.alarmId)&&
  zones.find(z=>z.devices.includes(power.alarmId));
 const alarm=tests.find(t=>t.id===power.alarmId)||(tripped&&{id:power.alarmId,zone:tripped.zone});
 // Follow unfinished runs too. The zone checker may not have found the
 // circuit yet, e.g. with one end of the first cable still loose.
 const reachable=new Set([panel.id]);
 const net=new Map();
 function link(a,b){
  if(!net.has(a))net.set(a,[]);
  net.get(a).push(b);
 }
 for(const run of board.runs){
  const a=Number(run.a.split(':')[0]),b=Number(run.b.split(':')[0]);
  link(a,b);link(b,a);
 }
 for(const id of reachable)for(const to of net.get(id)||[])if(!panels.some(o=>o.id===to))reachable.add(to);
 const faults=power.faults.filter(f=>panels.length===1||reachable.has(f.id)||zones.some(z=>z.devices.includes(f.id)));
 const openContacts=board.objects.filter(o=>o.type==='contact'&&o.contactOpen&&zones.some(z=>z.devices.includes(o.id))).map(o=>o.id);
 const signal={zones,tests,faults,openContacts,alarmId:alarm?.id??null,alarmZone:alarm?.zone??null,silenced:!!alarm&&power.silenced};
 if(power.outputs)signal.outputs=power.outputs.filter(c=>c.id===panel.id);
 return signal;
}

async function engine(id,alarm){
 if(alarm)return import('./lab-console-intruder.mjs?findr_release=pair-12');
 if(id==='c-tec-cfp-standard'||id==='kentec-sigma-cp')return import('./lab-console-conventional.mjs?findr_release=pair-5');
 if(['gent-vigilon','gent-nano','xfp16','xfp32'].includes(id))return import('./lab-console-addressable.mjs?findr_release=pair-6');
 return import('./lab-console-bench.mjs?findr_release=pair-12');
}
// Fetch the engine during assembly. Its volatile session starts at power-up.
export function preparePanel(id,alarm){engine(id,alarm).then(m=>m.preload?.()).catch(()=>{})}

function face(mount){
 const host=document.createElement('div');
 mount.append(host);
 const shadow=host.attachShadow({mode:'open'});
 // Selection events can stay entirely inside the shadow tree. This listener
 // lives with the face, including when it moves into the full controls dialog.
 guardLabTouches(shadow);
 const style=document.createElement('style');
 style.textContent=`
  :host{display:block;isolation:isolate;color-scheme:dark;font:500 15px/1.4 system-ui,sans-serif;
   --ink:#f5f6fa;--text:#f6f7fa;--muted:#b8c3d1;--dark:#080b0f;--line:#36424d;--yellow:#ffdc36;
   --surface:#111820;--accent:#ffdc36;--border:#384454;--bg:#080b0f;--card:#111820;--sub:#c4ccda}
  *,*:before,*:after{box-sizing:border-box}
  button{cursor:pointer;touch-action:manipulation;font:inherit;color:inherit}
  button:disabled{cursor:default}
  :not(:read-write){-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}
  :read-write{-webkit-touch-callout:default;-webkit-user-select:text;user-select:text}
  [hidden]{display:none!important}
  :host([data-mounted]) .lc-conventional :is(.cfp-face-controls,.cfp-zoom-note,.sigma-internal-panel,.lc-reading,.lc-time,.lc-delay){display:none!important}
  :host([data-mounted]) .lc-conventional :is(.cfp-viewport,.sigma-viewport){border-radius:0;overflow:hidden;scrollbar-width:none}
  :host([data-mounted]) .lc-conventional :is(.cfp-cabinet,.sigma-cabinet){min-width:0!important;width:100%!important}
  :host([data-mounted]) .lc-conventional button:enabled{pointer-events:auto;cursor:pointer}
  :host(.pcinline) :is(.wbench-note,.la-pad,.la-status,.la-actions:not(:has([data-key=DOOR]))){display:none!important}
  :host(.pcinline) .vp-cabinet{margin-block:0}
  :host(.pcinline) .la-face.la-zoom .xfp-face-workspace{width:100%}
  :host(.pcinline[data-keypad]) .lab-keypad{width:360px;margin:auto;padding:0;gap:0;transform:scaleX(2)}
  :host(.pcinline[data-keypad]) .practice-keypad{max-width:none!important;box-shadow:none}
  :host(.pcinline[data-keypad]) .practice-keypad.practice-device-galaxy{width:288px;transform:scaleX(1.25)}
  :host(.pcinline[data-keypad]) :is(.lab-keypad-guide,.lab-keypad-note,.lab-keypad-edit){display:none!important}
  :host(.pcinline) button:enabled{pointer-events:auto}
  :host(.pcunit) .la-face{overscroll-behavior-x:auto}
  :host(.pcunit) .la-face:not(.la-zoom){overflow:visible}
  :host([data-mounted]) button:active{filter:brightness(1.45)}
  :host([data-mounted]) .lc-conventional button:active{outline:3px solid #ffdc36}
  :host button[data-reset-target]{
   outline:5px solid #ffe030!important;outline-offset:3px!important;
   box-shadow:0 0 0 3px #131513,0 0 0 10px #171704,0 0 24px 9px #ffda2880!important;
   opacity:1!important;z-index:12!important
  }
  :host([data-mounted]) .lc-conventional button[data-conventional-action=release]{
   display:block!important;position:absolute;top:7%;left:30%;width:40%;min-height:44px;
   border-radius:9px;background:#19212b;color:white;font-weight:700
  }
 `;
 const root=document.createElement('div');
 shadow.append(style,root);
 const loaders=new Map();
 function css(file){
  if(!loaders.has(file))loaders.set(file,new Promise((resolve,reject)=>{
   const link=document.createElement('link');
   link.rel='stylesheet';link.href=new URL(file,import.meta.url).href;
   link.onload=resolve;link.onerror=()=>reject(Error('Missing panel style '+file));
   shadow.insertBefore(link,root);
  }));
  return loaders.get(file);
 }
 return {host,root,css};
}

// The in-board keypad and addressable consoles have a scrollable face.
// Keep its own scale independent of the board camera and its focused lock.
function unitZoom(host,root){
 let scale=1,pinch=null;
 root.style.transformOrigin='0 0';
 const visible=()=>!host.hidden&&host.classList.contains('pcunit');
 function anchor(x,y){
  const r=root.getBoundingClientRect();
  return {x:(x-r.left)/scale,y:(y-r.top)/scale,scale};
 }
 function apply(start,zoom,x,y){
  scale=Math.max(1,Math.min(5,zoom));
  root.style.transform=scale===1?'':'scale('+scale+')';
  const r=root.getBoundingClientRect();
  host.scrollLeft+=r.left+start.x*scale-x;
  host.scrollTop+=r.top+start.y*scale-y;
 }
 function zoomBy(factor){
  if(!visible())return false;
  const r=host.getBoundingClientRect();
  const x=r.left+r.width/2,y=r.top+r.height/2;
  apply(anchor(x,y),scale*factor,x,y);
  return true;
 }
 function touch(e){
  if(!visible()||e.touches.length!==2){pinch=null;return}
  const [a,b]=e.touches;
  const x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2;
  const distance=Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  if(e.cancelable)e.preventDefault();
  if(!pinch){
   // Cancel a pending long-press if a pinch started over Escape.
   root.dispatchEvent(new PointerEvent('pointercancel'));
   pinch={...anchor(x,y),distance};
  }else apply(pinch,pinch.scale*distance/pinch.distance,x,y);
 }
 for(const type of ['touchstart','touchmove','touchend','touchcancel'])
  host.addEventListener(type,touch,{passive:false});
 host.addEventListener('wheel',e=>{
  if(!visible())return;
  // Normal scrolling stays within the panel, including with a trackpad.
  e.stopPropagation();
  if(e.ctrlKey||e.metaKey){
   e.preventDefault();
   apply(anchor(e.clientX,e.clientY),scale*(e.deltaY<0?1.13:1/1.13),e.clientX,e.clientY);
  }
 },{passive:false});
 function show(){
  // A short landscape screen can otherwise start on the blank cabinet lid.
  const fascia=root.querySelector('.xfp-fascia')?.getBoundingClientRect();
  if(!fascia)return;
  const box=host.getBoundingClientRect();
  if(fascia.bottom>box.bottom)
   host.scrollTop+=fascia.top-box.top-Math.max(6,(box.height-fascia.height)/2);
 }
 return {zoomBy,show,reset(){
  scale=1;pinch=null;root.style.transform='';
  host.scrollLeft=host.scrollTop=0;
 }};
}

export function panelConsole(wrap,{board,kit,id,alarm,power,title,command,notice,program,inline=false,onRender,onWalkChange,onArmChange,onTimer,onTimeout,panelItems=p=>[p]}){
 const dialog=document.createElement('dialog');
 dialog.className='pfconsole';dialog.setAttribute('aria-label','Panel controls');
 dialog.innerHTML=`<div class="pcbar">
  <b></b><span class="pclevel"></span>
  <button type="button" class="lsub" data-console-back aria-label="Back to practice board">Done</button></div>
  <div class="pcbody">
   <div class="pcline" role="status"><i></i><strong></strong><small></small></div>
   <details class="pcguide"><summary>Practice access</summary><p></p></details>
   ${alarm?'<details class="pcguide pctiming"><summary>Entry &amp; exit</summary><div class="pctiming-fields"><label>Entry zone<select data-delay="zone"></select></label><label>Exit delay<select data-delay="exit"></select></label><label>Entry delay<select data-delay="entry"></select></label></div><p>Practice settings for this power session. Other instant zones still trigger immediately.</p></details>':''}
   <div class="pcwait" role="status">Opening controls…</div>
   <div class="pcfaces"></div>
  </div>`;
 wrap.append(dialog);
 const $=q=>dialog.querySelector(q);
 const sessions=new Map();
 const stage=wrap.querySelector('.lstage'),deck=document.createElement('div');
 const direct=!alarm&&!kit.loop;
 deck.className='pcdeck';
 stage.insertBefore(deck,stage.querySelector('.ltargets'));
 const panels=board.objects.filter(o=>o.type==='panel');
 let last;
 const skin=direct?'pcskin lcamera':'pcskin pcinline lcamera';
 function project(host,item,scale){
  const width=item.w*scale,height=item.h*scale;
  const natural=direct?720*(kit.activeEol?.805:.64):Math.max(1,host.offsetHeight);
  // Fit the actual case, including narrower cabinets centred in a
  // 720px workspace. The case can change size when its door opens.
  const cabinet=!direct&&!alarm&&host.shadowRoot.querySelector('.vp-cabinet:not([hidden]),.sentri-case,.nano-case,.mx-enclosure,.mx4-cabinet');
  const sx=width/(cabinet?.offsetWidth||720),sy=height/natural;
  const [a,b,c,d]=item.axes||[1,0,0,1];
  Object.assign(host.style,{left:item.u+'px',top:item.v+'px',
   transform:'matrix('+[a*sx,b*sx,c*sy,d*sy,0,0].join(',')+') translate(-50%,-50%)'});
 }
 function position(geo,hand,facing,enlarge=false){
  if(last&&last.hand!==hand)sessions.get(last.hand)?.zoom?.reset();
  last={geo,hand,facing,enlarge};
  for(const {panel,api,faces,zoom} of sessions.values()){
   const armed=hand===panel.id;
   for(const face of faces){
    const {host,itemId}=face;
    if(host.parentNode!==deck)continue;
    const target=geo.objects.find(p=>p.id===itemId);
    const item=inline?target:target?.face;
    const unit=zoom&&armed&&enlarge&&face===faces[0];
    const mode=unit?'pcunit lcamera':skin;
    const changed=host.className!==mode;
    if(changed){
     host.className=mode;host.removeAttribute('style');
     if(face===faces[0])zoom?.reset();
    }
    const hidden=!api||power.booting||!unit&&(!facing||!item);
    const wasHidden=host.hidden;
    if(wasHidden!==hidden)host.hidden=hidden;
    if(hidden)continue;
    const inert=!armed||!!geo.animating;
    if(host.inert!==inert)host.inert=inert;
    if(unit){
     if(changed||wasHidden)zoom.show();
    }else project(host,item,geo.scale);
   }
  }
  const text=wrap.querySelector('.pflevel');
  if(text){
   const session=sessions.get(hand);
   const level=session?.api?.level()||'';
   if(text.textContent!==level)text.textContent=level;
   text.hidden=!level;
  }
 }
 function reposition(){
  if(last&&!disposed)position(last.geo,last.hand,last.facing,last.enlarge);
 }
 function dock(entry){
  entry.host.hidden=true;
  entry.host.className=skin;
  entry.host.dataset.mounted=entry.panel.id;
  deck.append(entry.host);
  reposition();
 }
 function returnToBoard(){
  if(!current)return;
  const entry=current;
  current=null;
  if(entry.cabinetOpen!=null)entry.api?.setCabinetOpen?.(entry.cabinetOpen);
  entry.api?.mount?.();dock(entry);
 }
 let current=null,disposed=false;
 function timingFields(api,panel){
  const box=$('.pctiming');
  if(!box)return;
  box.hidden=!api?.timing;
  if(box.hidden)return;
  const dual=id==='orisec-cp';
  if(dual&&!box.querySelector('[data-delay=zone2]')){
   box.querySelector('[data-delay=zone]').parentNode.firstChild.textContent='Entry 1';
   box.querySelector('[data-delay=entry]').parentNode.firstChild.textContent='Delay 1';
   box.querySelector('.pctiming-fields').insertAdjacentHTML('beforeend',
    '<label>Entry 2<select data-delay="zone2"></select></label><label>Delay 2<select data-delay="entry2"></select></label>');
   box.querySelector('p').textContent='Leave both entries on Auto to use programmed Final Exit types. Selecting a zone overrides both routes for this power session.';
  }
  const values=api.timing();
  const zones=power.zones.filter(z=>z.id===panel.id);
  for(const field of box.querySelectorAll('select')){
   const key=field.dataset.delay;
   const isZone=key==='zone'||key==='zone2';
   const options=isZone?[[dual?'Auto':'All instant',''],...zones.map(z=>['Z'+z.zone+' · '+(panel.zoneNames?.[z.zone]||z.name||'Input'),String(z.zone)])]:
    [...(key==='exit'?[['Immediate',0]]:[]),...[10,20,30,45,60].map(n=>[n+' seconds',n])];
   field.replaceChildren(...options.map(([label,value])=>new Option(label,value)));
   field.value=values[key];
   field.onchange=()=>{
    const v=api.timing();v[key]=isZone?field.value:Number(field.value);
    if(!api.configure(v))field.value=api.timing()[key];
    if(dual&&isZone)syncChoices();
   };
  }
  function syncChoices(){
   const {zone,zone2}=api.timing();
   for(const key of ['zone','zone2']){
    const other=key==='zone'?zone2:zone;
    const options=box.querySelector('[data-delay="'+key+'"]').options;
    options[0].textContent=other?'Unused':'Auto';
    for(const opt of options)opt.disabled=!!other&&opt.value===other;
   }
  }
  if(dual)syncChoices();
 }
 const status=()=>{
  if(!current||disposed)return;
  const {api,panel}=current,s=panelSignal(board,power,panel);
  $('.pcbar b').textContent=title+(board.objects.filter(o=>o.type==='panel').length>1?' · '+panel.id:'');
  if(alarm)for(const field of dialog.querySelectorAll('[data-delay]'))field.disabled=!!(api?.armed?.()||api?.walkRunning?.()||s.alarmId);
  $('.pclevel').textContent=api?.level()||'';
  $('.pcguide').hidden=!api?.guide;
  $('.pcguide p').textContent=api?.guide||'';
  dialog.dataset.state=s.alarmId?'alarm':s.faults.length?'fault':'normal';
  const zone=/^\d+$/.test(s.alarmZone)?'Zone '+s.alarmZone:s.alarmZone;
  const text=panel.zoneNames?.[s.alarmZone];
  $('.pcline strong').textContent=s.alarmId?(alarm?'Alarm':'Fire')+' · '+zone+(text?' · '+text:''):
   s.faults.length?s.faults.length+(s.faults.length===1?' fault':' faults'):api?.armed?.()?(api.countdown?.()||'System set'):
   s.openContacts.length?s.openContacts.length+' open contact'+(s.openContacts.length===1?'':'s'):s.tests.length?'System normal':'Supply present';
  $('.pcline small').textContent=s.alarmId?(s.silenced?'Silenced':'Active'):'Practice board';
 };
 function sync(){
  for(const {api,panel} of sessions.values())api?.sync(panelSignal(board,power,panel));
  status();
 }
 function prepare(panel){
  const found=sessions.get(panel.id);
  if(found)return found;
  // Keypads on the same bus share one login, display and alarm state.
  // A cabinet without a connected keypad still has the hand/dialog view.
  const items=panelItems(panel);
  const faces=(items.length?items:[null]).map(item=>{
   const f=face(deck);
   f.itemId=item?.id;
   f.host.hidden=true;
   f.host.className=skin;
   f.host.dataset.mounted=panel.id;
   if(alarm&&!inline&&item)f.host.dataset.keypad=item.id;
   return f;
  });
  const [{host,root,css},...extras]=faces;
  const entry={host,panel,faces,zoom:direct||inline?null:unitZoom(host,root)};
  if(!direct){
   entry.resize=new ResizeObserver(reposition);
   for(const f of faces)entry.resize.observe(f.host);
  }
  sessions.set(panel.id,entry);
  for(const {host,root} of faces)host.addEventListener('click',e=>{
   if(!host.hasAttribute('data-mounted'))return;
   const key=e.composedPath().find(n=>n.tagName==='BUTTON');
   if(!key)return;
   const msg=root.querySelector('.lc-reading span')?.textContent;
   if(msg)notice(msg);
   const r=key.getBoundingClientRect(),box=deck.getBoundingClientRect();
   const x=(r.width?r.left+r.width/2:e.clientX)-box.left;
   const y=(r.height?r.top+r.height/2:e.clientY)-box.top;
   const touch=document.createElement('span');
   touch.className='pchand';
   touch.innerHTML='<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M12 21 8 7a2.7 2.7 0 0 1 5-1l3.2 10c.2-3 3.7-3 4.6-.9.7-2.3 4-2 4.5.1 1.9-1.1 3.4.2 4.1 2.6l1.1 4.4c1.3 5.3-1.9 8.8-3 10.9l-10.7 1.1-5.1-4.5-7-5.6c-2.5-2.9.9-5.1 3.1-3.8L13 23z"/></svg>';
   touch.style.left=x+'px';touch.style.top=y+'px';deck.append(touch);
   setTimeout(()=>touch.remove(),390);
  });
  const emit=(action,payload)=>{
   if(disposed)return;
   if(action==='timeout')return onTimeout?.(panel.id,payload);
   if(action==='timer'){status();return onTimer?.(panel.id,payload)}
   if(action==='program')return program?.(panel,payload);
   if(action==='level'){
    reposition();
    return status();
   }
   if(action==='output'&&entry.api)return command('output',panel.id,payload);
   if(!entry.api||!panelSignal(board,power,panel).alarmId)return;
   if(['silence','resound','reset'].includes(action))command(action);
  };
  entry.ready=(async()=>{
   try{
    const {createConsole}=await engine(id,alarm);
    if(disposed)return;
    const initial=panelSignal(board,power,panel);
    const api=await createConsole({root,id,kit,board,panel,signal:initial,emit,css,onRender,extras,
     onArmChange:(armed,omitted)=>onArmChange?.(armed,panel.id,omitted),
     onWalkChange:running=>onWalkChange?.(running,panel.id)});
    if(disposed){api.dispose();return}
    entry.api=api;
    if(entry===current)timingFields(api,panel);
    if(entry.cabinetOpen!=null)api.setCabinetOpen?.(entry.cabinetOpen);
    api.sync(panelSignal(board,power,panel));
    reposition();
    if(entry===current){host.hidden=false;$('.pcwait').hidden=true;status()}
   }catch(error){
    if(disposed)return;
    console.error('Panel controls could not load',error);
    entry.resize?.disconnect();entry.api?.dispose();sessions.delete(panel.id);
    for(const f of faces)f.host.remove();
    if(entry===current){
     current=null;$('.pcwait').hidden=false;
     $('.pcwait').textContent='Controls unavailable. Reopen the panel to retry or update FINDR online.';
    }
   }
  })();
  return entry;
 }
 function open(panel){
  if(!panel||disposed)return;
  returnToBoard();
  const entry=prepare(panel);
  current=entry;
  timingFields(entry.api,panel);if(alarm)$('.pctiming').open=false;
  const {host}=entry;
  entry.zoom?.reset();
  host.className='';delete host.dataset.mounted;
  host.removeAttribute('style');host.inert=false;host.hidden=!entry.api;
  $('.pcfaces').append(host);
  $('.pcwait').hidden=!!entry.api;$('.pcwait').textContent='Opening controls…';
  $('.pcbody').scrollTop=0;$('.pcguide').open=false;
  status();
  if(!dialog.open)dialog.showModal();
 }
 const ready=Promise.all(panels.map(panel=>prepare(panel).ready));
 dialog.addEventListener('close',()=>{if(!dialog.open&&!disposed)returnToBoard()});
 $('[data-console-back]').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>e.stopPropagation());
 return {ready,open,sync,position,zoomBy:factor=>sessions.get(last?.hand)?.zoom?.zoomBy(factor)??false,
  cabinet(panel,open){
   const entry=sessions.get(panel);
   if(!entry||entry.cabinetOpen===open)return;
   entry.cabinetOpen=open;
   if(entry!==current)entry.api?.setCabinetOpen?.(open);
  },
  countdown:panel=>sessions.get(panel)?.api?.countdown?.()||'',
  delayed:(panel,zone)=>sessions.get(panel)?.api?.delayed?.(zone),
  internalAccess:panel=>sessions.get(panel)?.api?.pressInternalAccess?.(),
  canWalk:(panel,zone)=>sessions.get(panel)?.api?.canWalk?.(zone),
  finishWalk:panel=>sessions.get(panel)?.api?.finishWalk?.(),
  walkRunning:panel=>sessions.get(panel)?.api?.walkRunning?.()??false,
  pulse:(panel,zone,status)=>sessions.get(panel)?.api?.pulse?.(zone,status),
  walk:(panel,zone)=>sessions.get(panel)?.api?.walk?.(zone),
  disabled:(panel,zone,id)=>sessions.get(panel)?.api?.disabled?.(zone,id),
  sounders:panel=>sessions.get(panel)?.api?.sounders?.(),
  dispose(){
   disposed=true;
   for(const {api,resize} of sessions.values()){resize?.disconnect();api?.dispose()}
   if(dialog.open)dialog.close();
   dialog.remove();deck.remove();sessions.clear();current=null;
  }};
}
