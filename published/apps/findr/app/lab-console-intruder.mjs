// Each power cycle has its own emulator. No standalone sessions, demo site
// data or keypad state are read from, or written to, persistent storage.
import {buildEmulatorModel,createEmulatorState,emulatorView,leaveEmulator,
 pressEmulatorKey,setEmulatorRoot,setEmulatorZone} from './emulator-engine.mjs';
import {newPracticeAccess,practiceAccessChoices,practiceAccessKey} from './practice-access.mjs';
import {keypadFace,practiceKeyboardKey} from './practice.mjs';
import {loadVerifiedKeypadMap} from './keypad-map-cache.mjs';
import {prepareMenuMap} from './menu-map-engine.mjs';
import {names} from './lab-intruder-circuit.mjs';

const resetKeys={
 'ade-accenta-optima':['back','RESET'],
 'texecom-premier-elite':['reset-key','Reset']
};
function wiredProfile(profile,board,signal){
 const devices=new Map(board.objects.map(d=>[d.id,d]));
 const standard=profile.zones.find(v=>['Intruder','Guard','Alarm','Normal Alarm','Normal Alm','Instant'].includes(v.type))||profile.zones[0];
 const zones=signal.zones.map(z=>{
  const address=String(z.zone);
  const device=devices.get(z.devices[0]);
  const name=device?(names[device.type]||'Detector')+' '+device.id:'Zone '+address;
  // Practice profiles have their own zone numbering and wireless examples.
  // Keep the addresses printed on the actual board, including i-on input 0.
  return {...standard,address,name,wireless:false};
 });
 return {...profile,zones,events:[]};
}

export function intruderSession({profile,map,board,signal,emit}){
 const wired=wiredProfile(profile,board,signal);
 const model=buildEmulatorModel(prepareMenuMap(map),wired);
 const choices=practiceAccessChoices(model.roots);
 const [resetKey,resetLabel]=resetKeys[model.id]||['enter',profile.enterLabel];
 const guide=[
  'FINDR practice codes only',
  ...choices.map(c=>c.label+' · '+c.code),
  'Enter four digits and press '+profile.enterLabel+(model.id==='risco-lightsys2'?' (green padlock)':'')+'.',
  'During a test alarm, use '+profile.enterLabel+' to silence, then '+resetLabel+' to reset.'
 ].join('\n');
 let gate=newPracticeAccess(),state=createEmulatorState(model),current,disposed=false;
 // Some engines supply a second list of input records for programming.
 state.records.zone=wired.zones.map(z=>({id:z.address,label:z.name}));
 const level=()=>gate.locked?'Locked':model.rootById[state.rootId].role;
 function sync(next){
  if(disposed)return;
  const firing=next.alarmId!=null;
  const alarmZone=next.alarmZone??next.zones.find(z=>z.devices.includes(next.alarmId))?.zone;
  for(const zone of next.zones){
   const address=String(zone.zone);
   const active=firing&&zone.devices.includes(next.alarmId);
   const status=active?'active':zone.ok?'secure':'tamper';
   if(state.zoneStates[address]!==status)state=setEmulatorZone(model,state,address,status);
  }
  state.alarm=firing;
  current={firing,alarmZone,silenced:next.silenced,issue:next.faults[0]};
 }
 sync(signal);
 function press(key){
  if(disposed)return;
  const prior=level();
  if(gate.locked){
   const result=practiceAccessKey(gate,choices,key);
   gate=result.gate;
   if(result.role)state=setEmulatorRoot(model,state,result.role);
  }else if(current.firing){
   // A keypad confirmation is separate from the digits that selected the
   // practice role. Leave the actual latch and fault state with the board.
   if(!current.silenced&&key==='enter')emit('silence');
   else if(current.silenced&&key===resetKey)emit('reset');
  }else{
   state=pressEmulatorKey(model,state,key);
   if(state.loggedOut)gate=newPracticeAccess();
  }
  if(prior!==level())emit('level');
 }
 function view(){
  const {firing,alarmZone,silenced,issue}=current;
  const headline=firing?'ALARM · Z'+alarmZone:issue?'WIRING FAULT':'FINDR PRACTICE';
  if(gate.locked){
   const entry='•'.repeat(gate.digits.length).padEnd(4,'–');
   const screen={heading:headline,lines:[gate.notice?'Try again':headline,'Code '+entry+' '+profile.enterLabel]};
   return {screen,feedback:gate.notice||issue?.message||'Enter a FINDR practice code on the keypad.'};
  }
  if(firing){
   const prompt=silenced?resetLabel+' to reset':profile.enterLabel+' to silence';
   return {screen:{heading:headline,lines:[silenced?'SILENCED · Z'+alarmZone:headline,prompt]},feedback:'Practice alarm on input '+alarmZone};
  }
  return emulatorView(model,state);
 }
 return {guide,level,press,sync,view,
  disabled:zone=>state.omittedZones[zone]===true||state.diagnosticOmissions[zone]===true,
  face:()=>{
   // Prevent an empty or disconnected panel lighting its Ready indicator.
   const lamps=current.issue?{...state,alarm:true,zoneStates:null}:state;
   return keypadFace(wired,view().screen,lamps).replaceAll('data-practice-','data-lab-keypad-');
  },
  dispose(){disposed=true;state=leaveEmulator(model,state);gate=newPracticeAccess()}
 };
}

export async function createConsole({root,id,board,signal,emit,css}){
 const [map,data]=await Promise.all([
  loadVerifiedKeypadMap(id),
  fetch(new URL('./data/practice.json',import.meta.url)).then(r=>{
   if(!r.ok)throw Error('The practice keypad profiles could not be loaded.');
   return r.json();
  }),css('practice.css'),css('lab-console-intruder.css')
 ]);
 const profile=data.profiles.find(p=>p.id===id);
 if(!profile)throw Error('Missing practice keypad profile.');
 const session=intruderSession({profile,map,board,signal,emit});
 const host=document.createElement('div');
 host.className='lab-keypad practice-page';
 host.tabIndex=0;
 host.setAttribute('role','group');
 host.setAttribute('aria-label','Practice keypad');
 root.append(host);
 function render(){
  const previous=host.querySelector(':focus')?.dataset.key;
  host.innerHTML=session.face()+'<p class="lab-keypad-note" role="status"></p>';
  host.lastElementChild.textContent=session.view().feedback||'';
  if(previous)host.querySelector('[data-key="'+previous+'"]')?.focus({preventScroll:true});
 }
 host.onclick=event=>{
  const button=event.target.closest('button[data-key]');
  if(!button)return;
  event.stopPropagation();
  session.press(button.dataset.key);
  render();
 };
 host.onkeydown=event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.key==='Enter'&&event.target.matches('button'))return;
  const key=practiceKeyboardKey(profile,event.key);
  if(!key)return;
  event.stopPropagation();event.preventDefault();
  if(event.repeat)return;
  // A digit typed while a physical key has focus must not leave Enter
  // pointing at that old key. Tab and Space still operate each button.
  if(/^\d$/.test(key))host.focus({preventScroll:true});
  session.press(key);
  render();
 };
 render();
 return {guide:session.guide,level:session.level,disabled:session.disabled,
  sync(next){session.sync(next);render()},
  dispose(){session.dispose();host.remove()}
 };
}
