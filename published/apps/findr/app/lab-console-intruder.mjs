// Each panel has an independent emulator. Only committed zone settings
// are exported to the board. Standalone sessions and demo sites stay private.
import {buildEmulatorModel,createEmulatorState,emulatorView,leaveEmulator,
 pressEmulatorKey,setEmulatorRoot,setEmulatorZone,setEmulatorText,applyEmulatorEdit} from './emulator-engine.mjs';
import {newPracticeAccess,practiceAccessChoices,practiceAccessKey,practiceAccessScreen} from './practice-access.mjs';
import {keypadFace,practiceKeyboardKey} from './practice.mjs';
import {loadVerifiedKeypadMap} from './keypad-map-cache.mjs';
import {prepareMenuMap} from './menu-map-engine.mjs';
import {names} from './lab-intruder-circuit.mjs?findr_release=pair-7';
import {checkNetwork} from './lab-free-network.mjs?findr_release=pair-7';
import {cleanText as clean} from './lab-program.mjs?findr_release=pair-6';

const resetKeys={
 'ade-accenta-optima':['back','RESET'],
 'texecom-premier-elite':['reset-key','Reset']
};
function wiredProfile(profile,board,signal,panel,addressFor){
 const devices=new Map(board.objects.map(d=>[d.id,d]));
 const standard=profile.zones.find(v=>['Intruder','Guard','Alarm','Normal Alarm','Normal Alm','Instant'].includes(v.type))||profile.zones[0];
 const zones=signal.zones.map(z=>{
  const address=addressFor(z.zone);
  const device=devices.get(z.devices[0]);
  const name=clean(panel?.zoneNames?.[z.zone])||clean(z.name)||
   (device?(names[device.type]||'Detector')+' '+device.id:'Zone '+z.zone);
  const config=panel?.inputConfig?.[z.zone];
  return {...standard,...(config?{type:config.type,areas:config.areas,omitEnabled:config.omitEnabled}:{}),address,name,wireless:false};
 }).sort((a,b)=>Number(a.address)-Number(b.address));
 return {...profile,zones,events:[]};
}

// Replace the standalone rehearsal site's inventory in the CP-50's own
// menus. Keep the original routes, keypad navigation and user/engineer roles.
function orisecInventory(model,state,count){
 const rows=model.nodes;
 const totals={'Connected keypads':String(count),'Zone expanders':'0','Zones in use':String(state.records.zone.length)};
 rows.about.statusRows=rows.about.statusRows.map(row=>Object.hasOwn(totals,row.label)?{...row,value:totals[row.label]}:row);
 rows['tests-wireless-status'].statusRows=[{label:'Wireless Status',value:'No radio expander fitted'}];
 state.records.keypad=Array.from({length:count},(_,i)=>({id:String(i+1),label:'MK-700 '+(i+1)}));
 state.records.module=[];
 rows['tests-view-system-devices'].statusRows=[
  {label:'Control panel',value:'CP-50'},
  ...state.records.keypad.map(k=>({label:k.label,value:'Connected'})),
  ...state.records.zone.map(z=>({label:'Zone '+z.id,zoneId:z.id}))
 ];
 // Start activity counters at zero, including inputs matching demo records.
 state.runtimeState.activity=Object.fromEntries(state.records.zone.map(z=>[z.id,{counts:Array(7).fill(0),total:0,last:'No activity'}]));
 state.runtimeState.recentZones=state.records.zone.map(z=>z.id);
}

export function intruderSession({profile,map,board,signal,emit,panel,keypadCount=0,onWalkChange}){
 panel??=board.objects.find(o=>o.type==='panel'&&o.id===signal.zones[0]?.id)||board.objects.find(o=>o.type==='panel');
 // The PCB can read "1" where the actual menu selector expects "01" or
 // "001". Retain the physical number for tests, omission checks and storage.
 const width=profile.zones[0]?.address.length||1;
 const addressFor=zone=>String(zone).padStart(width,'0');
 const physical=new Map(signal.zones.map(z=>[addressFor(z.zone),String(z.zone)]));
 const wired=wiredProfile(profile,board,signal,panel,addressFor);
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
 state.records.zone=wired.zones.map(z=>({id:z.address,label:z.name}));
 if(model.id==='orisec-cp')orisecInventory(model,state,keypadCount);
 const committed={...state.zoneNames};
 const configFor=address=>({
  type:state.zoneTypes[address],
  areas:Object.keys(state.zoneAreas[address]||{}).filter(key=>state.zoneAreas[address][key]),
  omitEnabled:!!state.zoneOmitEnabled[address]
 });
 const configs=new Map([...physical.keys()].map(k=>[k,JSON.stringify(configFor(k))]));
 const walkRunning=()=>!disposed&&!gate.locked&&state.walk.running;
 const level=()=>gate.locked?'Locked':model.rootById[state.rootId].role;
 function publish(){
  // Installer modes that retain a draft until logoff must not overwrite a
  // saved board when a user simply cuts the simulated supply.
  if((model.rootById[state.rootId].commitOnExit??profile.commitOnExit)&&state.changed&&!state.loggedOut)return;
  const zoneNames={},inputConfig={};
  for(const [address,number] of physical){
   const config=configFor(address);
   const value=JSON.stringify(config);
   if(configs.get(address)!==value){configs.set(address,value);inputConfig[number]=config}
   const name=clean(state.zoneNames[address]);
   if(committed[address]===name)continue;
   committed[address]=name;
   zoneNames[number]=name;
  }
  if(Object.keys(zoneNames).length||Object.keys(inputConfig).length)emit('program',{zoneNames,inputConfig});
 }
 // Pulse only the tested detector. Let the engine decide whether this
 // zone is in scope, needs a second activation or was already recorded.
 const canWalk=zone=>!walkRunning()||state.walk.allowed.includes(addressFor(zone));
 function walk(zone){
  if(!walkRunning())return;
  const address=addressFor(zone);
  if(!state.walk.allowed.includes(address))return 'Zone '+zone+' is outside this walk test';
  state=setEmulatorZone(model,state,address,'active');
  const message=state.feedback;
  state=setEmulatorZone(model,state,address,'secure');
  return message||'Zone '+zone+' activated';
 }
 function sync(next){
  if(disposed)return;
  const fired=next.zones.find(z=>z.devices.includes(next.alarmId));
  const firing=!!fired,alarmZone=fired?.zone;
  state.alarm=firing;
  for(const zone of next.zones){
   const address=addressFor(zone.zone);
   const status=zone===fired?'active':zone.ok?'secure':'tamper';
   if(state.zoneStates[address]!==status)state=setEmulatorZone(model,state,address,status);
  }
  current={firing,alarmZone,silenced:next.silenced,issue:next.faults[0]};
 }
 sync(signal);
 function press(key){
  if(disposed)return;
  const prior=level(),walking=walkRunning();
  if(gate.locked){
   const result=practiceAccessKey(gate,choices,key);
   gate=result.gate;
   if(result.role)state=setEmulatorRoot(model,state,result.role);
  }else if(current.firing){
   if(!current.silenced&&key==='enter')emit('silence');
   else if(current.silenced&&key===resetKey)emit('reset');
  }else{
   state=pressEmulatorKey(model,state,key);
   publish();
   if(state.loggedOut)gate=newPracticeAccess();
  }
  if(prior!==level())emit('level');
  // Notify Quick Wire when a real keypad command starts or stops a walk.
  // Detector pulses use walk() and can complete a selected test on their
  // own. Do not treat that final pulse as an instruction to leave the board.
  if(walking!==walkRunning())onWalkChange?.(walkRunning());
 }
 function textField(){
  if(disposed||gate.locked||current.firing||state.editor?.kind!=='text')return null;
  const node=model.nodes[state.editor.nodeId];
  if(node.bind!=='zoneName')return null;
  return {max:Math.min(32,node.maxLength||32),value:String(state.editor.draft??''),mode:node.textMode};
 }
 function input(value){
  const field=textField();
  if(field)state=setEmulatorText(model,state,String(value).slice(0,field.max));
 }
 function apply(){
  const field=textField();
  if(!field)return;
  if(field.mode!=='orisec-picker')return press(field.mode==='galaxy-picker'?'back':'enter');
  state=applyEmulatorEdit(model,state);
  publish();
 }
 function view(){
  const {firing,alarmZone,silenced,issue}=current;
  const name=firing?state.zoneNames[addressFor(alarmZone)]:issue&&state.zoneNames[addressFor(issue.zone)];
  const headline=firing?(silenced?'SILENCED':'ALARM')+' · Z'+alarmZone:issue?'WIRING FAULT':'';
  if(gate.locked){
   const screen=practiceAccessScreen(gate,profile.enterLabel);
   if(headline){
    screen.heading=headline;
    screen.lines[0]=headline+(name?' · '+name:'');
   }
   return {screen,feedback:gate.notice||issue?.message||'Enter a FINDR practice code on the keypad.'};
  }
  if(firing){
   const prompt=silenced?resetLabel+' to reset':profile.enterLabel+' to silence';
   return {screen:{heading:headline,lines:[headline+(name?' · '+name:''),prompt]},feedback:'Input '+alarmZone+(name?' · '+name:'')};
  }
  const v=emulatorView(model,state);
  if(v.zone)v.zone.address=physical.get(v.zone.address)??v.zone.address;
  return v;
 }
 return {guide,level,press,sync,view,textField,input,apply,walk,walkRunning,canWalk,
  disabled:zone=>state.omittedZones[addressFor(zone)]===true||state.diagnosticOmissions[addressFor(zone)]===true,
  face:()=>{
   const lamps=current.issue?{...state,alarm:true,zoneStates:null}:state;
   return keypadFace(wired,view().screen,lamps).replaceAll('data-practice-','data-lab-keypad-');
  },
  dispose(){disposed=true;state=leaveEmulator(model,state);gate=newPracticeAccess()}
 };
}

const controls={
 'ade-accenta-optima':'▲ next · SET select · RESET back',
 'texecom-premier-elite':'▲ / ▼ scroll · Yes select · Menu back',
 'galaxy-dimension':'A / B scroll · ent select · esc back',
 'scantronic-ion':'▲ / ▼ scroll · ✓ select · ✕ back',
 'menvier-mseries':'▲ / ▼ scroll · ENT select · ESC back',
 'hkc-quantum70':'* / # scroll · YES select · QUIT back',
 'pyronix-enforcer':'NO / B browse · YES select · ◀ / ▶ change',
 'risco-lightsys2':'▲ / ▼ scroll · OK select · Menu back',
 'orisec-cp':'▲ / ▼ scroll · Enter select · Back return'
};
function instruction(id,v){
 if(v.editor?.textMode==='orisec-picker')return '◀ / ▶ choose a character · Enter adds · Back discards';
 if(v.editor?.textMode==='galaxy-picker')return 'A / B choose · ent adds · * erase · esc save';
 if(v.node?.keypadNote&&v.mode!=='selector'||v.editor||v.mode==='fields')return v.screen.note||'';
 return v.node?controls[id]:'';
}
// Fetch static profiles during assembly. Never share the live session or
// cache a failed load, so re-opening the panel can recover after reconnect.
let profiles;
export function preload(){
 return profiles??=fetch(new URL('./data/practice.json',import.meta.url)).then(r=>{
  if(!r.ok)throw Error('The practice keypad profiles could not be loaded.');
  return r.json();
 }).catch(e=>{profiles=null;throw e});
}
export async function createConsole({root,id,board,kit,panel,signal,emit,css,extras=[],onWalkChange}){
 const [map,data]=await Promise.all([
  loadVerifiedKeypadMap(id),preload(),
  ...[{css},...extras].flatMap(f=>[f.css('practice.css'),f.css('lab-console-intruder.css')])
 ]);
 const profile=data.profiles.find(p=>p.id===id);
 if(!profile)throw Error('Missing practice keypad profile.');
 const keypadCount=id==='orisec-cp'?Object.values(checkNetwork(board,kit,{alarm:true}).keypads||{}).filter(n=>n===panel.id).length:0;
 const session=intruderSession({profile,map,board,panel,signal,emit,keypadCount,onWalkChange});
 const hosts=[{root},...extras].map(({root})=>{
  const host=document.createElement('div');
  host.className='lab-keypad practice-page';
  host.tabIndex=0;
  host.setAttribute('role','group');
  host.setAttribute('aria-label','Practice keypad');
  root.append(host);
  return host;
 });
 function render(){
  const markup=session.face(),v=session.view(),field=session.textField();
  for(const host of hosts)paint(host,markup,v,field);
 }
 function paint(host,markup,v,field){
  const previous=host.querySelector(':focus')?.dataset.key,editing=!!host.querySelector('.lab-keypad-edit');
  host.innerHTML=markup;
  if(session.level()==='Locked'){
   // Keep the same practice access reference in reach in the hand view.
   // The larger console already presents its own guide outside this face.
   const guide=document.createElement('details');
   guide.className='lab-keypad-guide';
   guide.innerHTML='<summary>Practice codes</summary><p></p>';
   guide.lastElementChild.textContent=session.guide;
   host.prepend(guide);
  }
  if(field){
   const entry=document.createElement('form');
   entry.className='lab-keypad-edit';
   entry.innerHTML='<label><span>Zone text</span><input type="text" autocomplete="off" spellcheck="false" enterkeyhint="done"></label><button type="submit">Apply text</button>';
   const text=entry.querySelector('input');
   text.maxLength=field.max;text.value=field.value;
   text.oninput=()=>{
    session.input(text.value);
    const lines=session.view().screen.lines;
    for(const pad of hosts)pad.querySelectorAll('.practice-lcd-lines span').forEach((span,i)=>span.textContent=lines[i]||'');
   };
   entry.onsubmit=e=>{e.preventDefault();session.apply();render()};
   host.prepend(entry);
   if(!editing)entry.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  const note=document.createElement('p');
  note.className='lab-keypad-note';
  note.setAttribute('role','status');
  note.textContent=instruction(id,v);
  if(v.feedback){
   const message=document.createElement('span');
   message.textContent=v.feedback;note.append(message);
  }
  host.append(note);
  if(previous)host.querySelector('[data-key="'+previous+'"]')?.focus({preventScroll:true});
 }
 for(const host of hosts){
  host.onclick=event=>{
   const button=event.target.closest('button[data-key]');
   if(!button)return;
   session.press(button.dataset.key);
   render();
  };
  host.onkeydown=event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||event.target.closest('form'))return;
   if(event.key==='Enter'&&event.target.matches('button'))return;
   const key=practiceKeyboardKey(profile,event.key);
   if(!key)return;
   event.stopPropagation();event.preventDefault();
   if(event.repeat)return;
   if(/^\d$/.test(key))host.focus({preventScroll:true});
   session.press(key);
   render();
  };
 }
 render();
 return {guide:session.guide,level:session.level,disabled:session.disabled,walkRunning:session.walkRunning,canWalk:session.canWalk,
  finishWalk(){if(session.walkRunning()){session.press('back');render()}},
  walk(zone){const message=session.walk(zone);if(message)render();return message},
  sync(next){session.sync(next);render()},
  dispose(){session.dispose();for(const host of hosts)host.remove()}
 };
}
