// Indicator renderer from FINDR public/app/test-builds/test-builds.mjs
export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const indicatorColors = new Set(['red','amber','yellow','green','blue','white']);
function indicatorMarker(item) {
  const active = Boolean(item.active);
  const color = indicatorColors.has(item.color) ? item.color : '';
  const flashing = active && item.pattern === 'flashing';
  return `<li data-active="${active}"${color ? ` data-color="${color}"` : ''}${flashing ? ' data-flashing="true"' : ''}><b aria-hidden="true"></b>${esc(item.label)}: ${flashing ? 'flashing' : active ? 'on' : 'off'}</li>`;
}
// Keep the drill DOM and the exact FINDR model independent for the lifetime of this frame.
function shell(fascia,channel){
 const live=document.getElementById('face'),bar=document.createElement('div'),toggle=document.createElement('button');
 const panel=document.createElement('section'),choices=document.createElement('select'),note=document.createElement('p');
 bar.style.cssText='position:fixed;inset:0 0 auto;display:flex;justify-content:center;gap:4px;z-index:5;background:#102635;padding:3px';
 toggle.id='practiceMode';toggle.style.cssText='font:600 13px system-ui;min-height:32px;color:white;background:#235273;border:1px solid #809eac;border-radius:6px';
 choices.style.cssText='max-width:52%;font:13px system-ui';
 choices.setAttribute('aria-label','FINDR fictional practice');
 panel.style.cssText='position:absolute;inset:38px 0 0;overflow:auto;padding:4px;background:#102635';
 panel.id='practice';panel.innerHTML=fascia();panel.append(note);note.style.cssText='color:white;font:13px system-ui';
 bar.append(toggle,choices);document.body.append(bar,panel);
 let alert='';
 const label=()=>toggle.textContent=panel.hidden?'FINDR practice':alert||'Drill display';
 function show(practice){
  live.style.visibility=practice?'hidden':'';
  live.inert=practice;panel.hidden=choices.hidden=!practice;label();
 }
 document.addEventListener(channel,e=>{
  const d=e.detail;
  if(channel==='zone-simulation-alert'){
   if(d?.session!==new URLSearchParams(location.search).get('session'))return;
   alert=d.level==='confirmed'?'Drill · Confirmed':d.level==='first'?'Drill · First':'';
  }else alert=d?.active?'Drill · FIRE':'';
  label();
 });
 toggle.onclick=()=>show(panel.hidden);
 show(false);
 return {panel,choices,note};
}
export function bench({trainer,fascia,screen,update}){
 const {panel,choices,note}=shell(fascia,'zone-mx-drill-status');
 let state=trainer.initialState(),building=null;
 // Only a linked wall unit receives these snapshots. Keep the current menu,
 // access level and edits intact when sounders change or the user steps back.
 document[Symbol.for('zoneSketch.findrStatus')]=snapshot=>{
  building=snapshot.alarm?snapshot:null;
  paint();
 };
 const controls=new Map(trainer.controls.map(k=>[k.id,k]));
 function press(key){const before=state;state=trainer.press(state,key)||state;paint();document[Symbol.for('zoneSketch.findrStep')]?.(before,state,key)}
 function paint(){
  const v={...trainer.view(state)};
  panel.dataset.access=state.role;
  panel.toggleAttribute('data-lamp-test',!!v.displayTest||state.screen==='displayTest'||v.title==='LED Test');
  if(building&&!panel.hasAttribute('data-lamp-test')){
   const quiet=building.silenced;
   const on=new Set(['Fire','FIRE','Common Fire',quiet?'Alarms Silenced':'ALARMS']);
   if(quiet)on.add('Sounder silenced');
   if(building.zone)on.add('Zone '+building.zone);
   v.indicators=(v.indicators||[]).map(i=>on.has(i.label)?{...i,active:true,
    pattern:!quiet&&i.label.startsWith('Zone ')?'flashing':''}:i);
   // Keep menus navigable while giving idle displays the real input name.
   if(state.screen==='status'||!state.screen){
    v.title='FIRE ALARM';
    v.lines=[building.cause,quiet?'Sounders silenced':'Sounders active'];
   }
  }
  panel.querySelector('.lcd').innerHTML=screen(v);
  note.textContent=v.note||'Fictional practice';
  choices.replaceChildren(new Option('FINDR practice options',''));
  for(const role of trainer.roles||[])choices.add(new Option(role.label,'practice-role:'+role.id));
  for(const k of controls.values())if(k.demo&&!k.hiddenShortcut&&(!trainer.controlAvailable||trainer.controlAvailable(state,k.id)))choices.add(new Option(k.label,k.id));
  const leds=panel.querySelector('.leds');
  if(leds)leds.innerHTML=(v.indicators||[]).map(indicatorMarker).join('');
  update?.(panel,v,press,state);
 }
 panel.addEventListener('click',e=>{
  const key=e.target.closest('[data-key]')?.dataset.key;
  if(key&&!e.target.closest('[aria-disabled=true]'))press(key);
 });
 choices.onchange=()=>{if(choices.value)press(choices.value)};
 paint();
}

// Render a FINDR face directly from its own view, with independent in-memory state.
export function practice({initial,render,press,fixtures=[],key='data-key',channel='zone-mx-drill-status',className='',bind}){
 const {panel,note,choices}=shell(()=>'<div></div>',channel),face=panel.firstElementChild;
 let state=initial,down;
 face.className=className;
 choices.append(new Option('Fictional practice',''));choices.disabled=!fixtures.length;
 for(const [label] of fixtures)choices.append(new Option(label));
 function paint(){
  const [markup,status]=render(state);
  face.innerHTML=markup.replaceAll('src="./','src="/apps/findr/app/');
  note.textContent=status||state.lastAction?.message||'Fictional practice';
 }
 function change(action,control){
  const before=state;
  state=action(state);paint();
  if(control!=='sync-3d')document[Symbol.for('zoneSketch.findrStep')]?.(before,state,channel==='zone-simulation-alert'?undefined:control);
 }
 choices.onchange=()=>{const row=fixtures[choices.selectedIndex-1];choices.selectedIndex=0;if(row)change(row[1])};
 const button=e=>e.target.closest('['+key+']')?.getAttribute(key);
 face.onpointerdown=e=>{down={id:button(e),time:performance.now()}};
 face.onpointercancel=()=>down=null;
 face.onclick=e=>{
  const id=button(e),held=id&&down?.id===id?performance.now()-down.time:0;down=null;
  if(id)change(s=>press(s,id,held,change),id);
 };
 bind?.(face,change);paint();
}
