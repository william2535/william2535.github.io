// Quick Wire has a fixed exercise circuit. Use the same keypad session for
// the projected face, programming menus, and the larger accessible dialog.
import {panelConsole} from './lab-console.mjs?findr_release=pair-11';
import {addr,names,sensorEvent} from './lab-intruder-circuit.mjs?findr_release=pair-11';
import {inputBank} from './lab-free-network.mjs?findr_release=pair-11';
import {newPracticeAccess,practiceAccessScreen} from './practice-access.mjs';

const idle=practiceAccessScreen(newPracticeAccess()).lines[1];
const retry=practiceAccessScreen({...newPracticeAccess(),notice:'error'}).lines[2];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));

export function quickIntruder(wrap,kit,z,key,{begin,walkChanged,update}){
 const stage=wrap.querySelector('.lstage'),glass=wrap.querySelector('[data-sec=keypad]');
 const panel={id:1,type:'panel',zoneNames:{},inputConfig:{}};
 const devices=z.devices.map((type,i)=>({id:i+2,type,wireless:!kit.pins[i].length}));
 const zones=devices.slice(0,2).map(({id,type},i)=>({
  id:panel.id,zone:String(addr(kit,i)),devices:[id],name:names[type]+' '+addr(kit,i),ok:true
 }));
 const tests=zones.map(({zone,devices})=>({id:devices[0],panel:panel.id,zone}));
 const power={zones,tests,faults:[]};
 const board={objects:[panel,...devices],runs:[]};
 // The CP-50 uses the network checker for its keypad inventory. Translate
 // only completed runs and do not invent a cable for a paired RF keypad.
 const {keypad}=inputBank(kit,panel);
 if(keypad.length&&z.wired(2)){
  const ends={};
  for(const i of z.links[2]){ends['0:'+i]=keypad[i];ends['1:'+i]='d'+i}
  board.runs.push({id:1,a:panel.id+':0',b:devices[2].id+':0',count:keypad.length,stripped:true,ends});
 }
 wrap.dataset.quickConsole='intruder';
 const controls=panelConsole(wrap,{
  board,kit,power,id:kit.id,title:kit.name,alarm:true,inline:true,
  onTimeout(_,zone){
   const i=zones.findIndex(x=>x.zone===String(zone));
   if(z.armed&&z.alarmCommand('activate',i))update();
  },
  onTimer(_,text){
   if(!text)return update();
   const label=wrap.querySelector('.lside .lpanel');
   if(label?.lastChild?.nodeType===3)label.lastChild.textContent=text;
  },
  command(action){if(z.alarmCommand(action))update()},
  onArmChange(armed,_panel,omitted=[]){
   if(disposed||!z.setArmed(armed,omitted.map(zone=>zones.findIndex(x=>x.zone===zone))))return false;
   if(armed)host.closest('dialog[open]')?.close();
   update();
   return true;
  },
  onWalkChange(running){
   if(disposed||!z.keypadWalk(running))return;
   if(running)host.closest('dialog[open]')?.close();
   walkChanged(running);
  },
  program(p,{zoneNames,inputConfig}){
   Object.assign(p.zoneNames,zoneNames);
   Object.assign(p.inputConfig,inputConfig);
  }
 });
 const deck=stage.querySelector('.pcdeck'),host=deck.querySelector('.pcinline'),shadow=host.shadowRoot;
 const style=document.createElement('style');
 // The console's physical mount is 720 CSS pixels wide. Lay the keypad
 // out at phone size first, so its key spacing and labels stay legible.
 style.textContent=`
  :host(.pcinline) .lab-keypad{width:360px;margin:auto;padding:0;gap:0;transform:matrix(2,var(--slope,0),0,1,0,0)}
  :host(.pcinline) .practice-keypad{max-width:none!important;box-shadow:none}
  :host(.pcinline) .practice-keypad.practice-device-galaxy{width:288px;transform:scaleX(1.25)}
  :host(.pcinline) :is(.lab-keypad-guide,.lab-keypad-note,.lab-keypad-edit){display:none!important}
  .practice-keypad .practice-key[data-walk-start]{outline:3px solid #ffda25;outline-offset:1px;box-shadow:0 0 10px #634400}
  .practice-lcd:has(.qi-display) .practice-lcd-lines:not(.qi-display){display:none}
 `;
 shadow.append(style);
 function decorate(){
  // Respect code entry, access levels and native menu screens. The Quick
  // Wire shortcut is active only at the untouched practice login prompt.
  const lcd=shadow.querySelector('.practice-lcd');
  if(z.armed||z.alarm!==null||z.openContacts().length||!lcd||!shadow.querySelector('.lab-keypad-guide')||lcd.querySelector('.qi-display')||
     lcd.querySelector('.practice-lcd-lines span:nth-child(2)')?.textContent!==idle||
     lcd.querySelector('.practice-lcd-lines span:nth-child(3)')?.textContent===retry)return;
  const ready=z.stage==='ready',walk=z.stage==='walk',pass=z.stage==='pass';
  const lines=z.open!==null?[kit.nc?'TAMPER LOOP':'ZONE '+zones[z.open].zone,'Cover open']:
   ready?z.alarmMode?['ALARM TEST','Trigger a detector']:['SYSTEM READY',key+' · Walk test']:pass?['TEST PASSED','Both zones']:
   z.last!==null?['ZONE '+zones[z.last].zone,sensorEvent(z.devices[z.last],z.contactOpen(z.last)?'open':'closed')]:
   walk?['WALK TEST','Check zones']:['TAMPER TEST','Check covers'];
  const text=document.createElement('div');text.className='practice-lcd-lines qi-display';
  for(const line of lines){
   const span=document.createElement('span');span.textContent=line;text.append(span);
  }
  lcd.append(text);
  if(ready&&!z.alarmMode)shadow.querySelector('[data-key=enter]')?.setAttribute('data-walk-start','');
 }
 function shortcut(event){
  if(z.stage!=='ready'||z.armed||z.alarmMode||event.altKey||event.ctrlKey||event.metaKey)return;
  const target=event.composedPath()[0];
  if(event.type==='click'?!target.closest('[data-walk-start]'):
     event.key!=='Enter'||event.repeat||target.closest('button, input, summary, a')||!shadow.querySelector('[data-walk-start]'))return;
  event.preventDefault();event.stopPropagation();
  // The magnifier moves this very keypad into the dialog. Return to the
  // detectors for the walk without replacing the live keypad session.
  host.closest('dialog[open]')?.close();
  begin();
 }
 host.addEventListener('click',shortcut,true);
 host.addEventListener('keydown',shortcut,true);
 const observer=new MutationObserver(decorate);
 let disposed=false;
 controls.ready.then(()=>{
  if(disposed)return;
  const keypad=shadow.querySelector('.lab-keypad');
  if(keypad){observer.observe(keypad,{childList:true});decorate()}
 });
 let last='';
 function sync(){
  const state=[z.stage,z.last,z.open,z.armed,z.alarmMode,z.alarm,z.silenced,z.openContacts().join(',')].join('/');
  power.alarmId=devices[z.alarm]?.id??null;
  power.silenced=z.silenced;
  if(state===last)return;
  last=state;
  zones.forEach((zone,i)=>{zone.ok=z.open!==i;devices[i].contactOpen=z.contactOpen(i)});
  power.faults=z.open===null?[]:[{code:'tamper',id:devices[z.open].id,zone:zones[z.open].zone,message:'Detector cover open'}];
  controls.sync();
 }
 function position(pad){
  // On the wooden overview the physical keypad opens the full controls.
  // Miniature individual keys must not intercept that single tap.
  const overview=wrap.dataset.board==='wood';
  controls.position({objects:pad?[{...pad,id:panel.id}]:[],scale:1},overview?null:panel.id,!!pad);
  glass.hidden=!pad;
  if(!pad)return;
  const {u,v,w,h,shear}=pad;
  if(host.classList.contains('pcinline'))deck.style.setProperty('--slope',shear*host.offsetHeight/(360*h));
  const x=clamp(u+Math.abs(w)/2+4,6,stage.clientWidth-38);
  const y=clamp(v-Math.abs(h)/2+Math.sign(w)*shear/2,6,stage.clientHeight-82);
  glass.style.left=x+'px';glass.style.top=y+'px';
 }
 return {sync,position,countdown:()=>controls.countdown(panel.id),delayed:i=>controls.delayed(panel.id,zones[i].zone),open:()=>controls.open(panel),
  shortcutReady:()=>!!shadow.querySelector('[data-walk-start]'),
  finishWalk:()=>controls.finishWalk(panel.id),
  canWalk:i=>controls.canWalk(panel.id,zones[i].zone),
  nativeWalk:()=>controls.walkRunning(panel.id),
  disabled:i=>controls.disabled(panel.id,zones[i].zone),
  movement:(i,status)=>controls.pulse(panel.id,zones[i].zone,status),
  dispose(){
   disposed=true;observer.disconnect();controls.dispose();
   glass.hidden=true;delete wrap.dataset.quickConsole;
  }};
}
