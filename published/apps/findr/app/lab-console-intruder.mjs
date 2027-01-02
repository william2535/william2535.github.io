// Each panel has an independent emulator. Only committed zone settings
// are exported to the board. Standalone sessions and demo sites stay private.
import {buildEmulatorModel,createEmulatorState,emulatorView,leaveEmulator,
 pressEmulatorKey,setEmulatorRoot,setEmulatorZone,setEmulatorText,applyEmulatorEdit} from './emulator-engine.mjs';
import {newPracticeAccess,practiceAccessChoices,practiceAccessKey,practiceAccessScreen} from './practice-access.mjs';
import {keypadFace,practiceKeyboardKey} from './practice.mjs';
import {loadVerifiedKeypadMap} from './keypad-map-cache.mjs';
import {prepareMenuMap} from './menu-map-engine.mjs';
import {names} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {checkNetwork} from './lab-free-network.mjs?findr_release=pair-12';
import {cleanText as clean} from './lab-program.mjs?findr_release=pair-6';

const resetKeys={
 'ade-accenta-optima':['back','RESET'],
 'texecom-premier-elite':['reset-key','Reset']
};
// These keypads start a full set from code entry, outside their menus.
// The wired training board represents one protected area (or one ward).
const fullSet={
 'scantronic-ion':{key:'set-a',label:'A',unset:'open padlock'},
 'risco-lightsys2':{key:'arm',label:'closed padlock'},
 'pyronix-enforcer':{key:'logout',label:'A',selection:'Area A',cancel:'NO'},
 'menvier-mseries':{key:'1',label:'1',selection:'Ward 1',cancel:'ESC'}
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
  return {...standard,...(config?{type:config.type,areas:config.areas,omitEnabled:config.omitEnabled}:{}),address,name,wireless:!!device?.wireless};
 }).sort((a,b)=>Number(a.address)-Number(b.address));
 const keys=profile.id==='scantronic-ion'?[...profile.keys,
  {id:'set-a',label:'A',ariaLabel:'A · full set'},{id:'unset',label:'Unset',ariaLabel:'Unset'}]:profile.keys;
 return {...profile,keys,zones,events:[]};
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

export function intruderSession({profile,map,board,signal,emit,panel,keypadCount=0,onWalkChange,onArmChange,clock=Date,onTick=()=>{}}){
 panel??=board.objects.find(o=>o.type==='panel'&&o.id===signal.zones[0]?.id)||board.objects.find(o=>o.type==='panel');
 // The PCB can read "1" where the actual menu selector expects "01" or
 // "001". Retain the physical number for tests, omission checks and storage.
 const width=profile.zones[0]?.address.length||1;
 const addressFor=zone=>String(zone).padStart(width,'0');
 const physical=new Map(signal.zones.map(z=>[addressFor(z.zone),String(z.zone)]));
 const wired=wiredProfile(profile,board,signal,panel,addressFor);
 const model=buildEmulatorModel(prepareMenuMap(map),wired);
 // Accenta's user programs normally include eight demonstration inputs.
 // Restrict the default masks to real contacts on this particular board.
 if(model.id==='ade-accenta-optima'){
  for(const number of [1,2,3]){
   const node=model.nodes['a-eP-'+number+'-used'];
   for(const choice of node.choices)if(!physical.has(choice.code))node.defaultValue[choice.id]=false;
  }
 }
 const choices=practiceAccessChoices(model.roots);
 const users=choices.filter(c=>!/engineer|installer/i.test(model.rootById[c.id].role));
 const [resetKey,resetLabel]=resetKeys[model.id]||['enter',profile.enterLabel];
 const direct=fullSet[model.id];
 const unsetLabel=direct?.unset||profile.enterLabel;
 const guide=[
  'FINDR practice codes only',
  ...choices.map(c=>c.label+' · '+c.code),
  'Enter four digits and press '+profile.enterLabel+(model.id==='risco-lightsys2'?' (green padlock)':'')+'.',
  ...(direct?['Full set · User code + '+direct.label+(direct.selection?' + '+profile.enterLabel:'')]:[]),
  'Use Entry & exit to choose a timed exercise. Immediate setting is the default. To unset, enter a user practice code and press '+unsetLabel+'. This also silences a set alarm.',
  'During a test alarm, use '+profile.enterLabel+' to silence, then '+resetLabel+' to reset.'
 ].join('\n');
 let gate=newPracticeAccess(),state=createEmulatorState(model),current,selecting=false,disposed=false;
 let awaitingReset=false,settingEvent=0;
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
 // Momentary sensors pulse, while a reed contact stays in its real
 // physical state until the trainee brings the magnet back.
 const disabled=zone=>state.omittedZones[addressFor(zone)]===true||state.diagnosticOmissions[addressFor(zone)]===true;
 const canWalk=zone=>!disposed&&physical.has(addressFor(zone))&&
  (!walkRunning()||state.walk.allowed.includes(addressFor(zone)));
 function pulse(zone,status){
  const address=addressFor(zone);
  const reject=message=>({accepted:false,message});
  if(!canWalk(zone))return reject('Zone '+zone+' is outside this walk test');
  if(disabled(zone))return reject('Zone '+zone+' is omitted on the keypad.');
  const persistent=status==='active'||status==='secure';
  if(state.armed||current.firing||state.zoneStates[address]==='tamper'||
      (!persistent&&state.zoneStates[address]!=='secure'))
   return reject('Restore the panel and zone '+zone+' before testing.');
  if(persistent&&state.zoneStates[address]===status)return reject('No change at zone '+zone+'.');
  const native=walkRunning();
  state=setEmulatorZone(model,state,address,persistent?status:'active');
  const message=state.feedback;
  if(!persistent)state=setEmulatorZone(model,state,address,'secure');
  // A double knock or a selected walk can require additional activations.
  // Never advance the guided score before the keypad accepts this zone.
  const accepted=persistent&&!native?status==='active':!native||state.walk.hits.includes(address);
  return {accepted,message:accepted?message||'Zone '+zone+' activated':state.feedback||message};
 }
 function walk(zone){
  if(walkRunning())return pulse(zone).message;
 }
 function sync(next){
  if(disposed)return;
  const fired=next.zones.find(z=>z.devices.includes(next.alarmId));
  const firing=!!fired,alarmZone=fired?.zone;
  // An open detector drops out of the test picker, but the alarm
  // remains latched as a tamper even if the cover is refitted first.
  const openTrip=firing&&next.faults.some(f=>f.code==='tamper'&&f.id===next.alarmId);
  const tamper=next.faults.find(f=>f.code==='tamper'&&(!openTrip||f.id===next.alarmId));
  const coverTrip=openTrip||firing&&current?.coverTrip&&current.alarmId===next.alarmId;
  const opened=new Set(next.openContacts||[]);
  const openAlarm=firing&&opened.has(next.alarmId);
  const openZones=next.zones.filter(z=>z.devices.some(id=>opened.has(id))).map(z=>z.zone);
  if(firing)stopTimer();
  if(firing||next.faults.length)selecting=false;
  // Only a successful reset on the live board ends this user's alarm
  // acknowledgement. Keep reset accessible across refit and rejected resets.
  if(awaitingReset&&!firing){
   awaitingReset=false;
   gate=newPracticeAccess();
  }
  state.alarm=firing;
  for(const zone of next.zones){
   const address=addressFor(zone.zone);
   const open=next.faults.some(f=>f.code==='tamper'&&zone.devices.includes(f.id));
   const contact=zone.devices.some(id=>board.objects.find(o=>o.id===id)?.type==='contact');
   const status=!zone.ok||open?'tamper':zone.devices.some(id=>opened.has(id))||
    zone===fired&&!coverTrip&&!contact?'active':'secure';
   if(state.zoneStates[address]!==status){
    // Omission suppresses scoring/alarm, never the physical input state.
    const walking=state.walk.running;
    if(walking&&disabled(zone.zone))state.walk.running=false;
    state=setEmulatorZone(model,state,address,status);
    if(walking&&disabled(zone.zone))state.walk.running=true;
   }
  }
  current={firing,alarmZone,silenced:next.silenced,alarmId:next.alarmId,issue:tamper||next.faults[0],tamper,openTrip,coverTrip,openAlarm,openZones};
 }
 function logSetting(label){
  state.events.unshift({id:'setting-'+(++settingEvent),label,
   details:'Training keypad',time:new Date().toLocaleString('en-GB',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'short'}),simulated:true});
  state.events.length=Math.min(state.events.length,state.eventCapacity);
 }
 // A single protected area per practice panel. Measure elapsed time even
 // when the browser throttles callbacks while the page is hidden.
 let timing={zone:'',zone2:'',exit:0,entry:30,entry2:45},phase='',deadline=0,source=null,timer;
 const countdown=()=>phase?phase+' · '+Math.max(0,Math.ceil((deadline-clock.now())/1000))+' s':'';
 function stopTimer(){
  clearTimeout(timer);phase='';deadline=0;source=null;
 }
 function tick(){
  if(!phase||disposed)return;
  clearTimeout(timer);
  const remaining=deadline-clock.now();
  if(remaining<=0){
   const entry=phase==='Entry',trip=source;
   stopTimer();
   if(entry)emit('timeout',trip);
   else if(current.issue||current.openZones.some(zone=>!disabled(zone))){
    unset();gate.notice='Setting cancelled · restore open inputs.';
    logSetting('Exit failed');
   }else logSetting('Exit complete');
  }else timer=setTimeout(tick,Math.min(1000,remaining));
  onTick();
 }
 function startTimer(kind,seconds,zone){
  stopTimer();phase=kind;source=zone;deadline=clock.now()+seconds*1000;
  timer=setTimeout(tick,1000);
 }
 function configure(value){
  if(disposed||state.armed||current.firing||walkRunning()||
   ![0,10,20,30,45,60].includes(value.exit)||![10,20,30,45,60].includes(value.entry)||
   value.zone!==''&&!physical.has(addressFor(value.zone)))return false;
  const zone2=value.zone2??'',entry2=value.entry2??45;
  if(![10,20,30,45,60].includes(entry2)||zone2!==''&&
    (model.id!=='orisec-cp'||!physical.has(addressFor(zone2))||addressFor(zone2)===addressFor(value.zone)))return false;
  timing={...value,zone2,entry2};return true;
 }
 function delayed(zone){
  if(disposed||!state.armed||current.firing||disabled(zone))return false;
  if(phase&&clock.now()>=deadline)tick();
  if(!state.armed||current.firing)return true;
  const type=state.zoneTypes[addressFor(zone)];
  const selected=timing.zone!==''||timing.zone2!=='';
  const second=model.id==='orisec-cp'&&(selected?String(zone)===timing.zone2:type==='Final Exit 2');
  const route=second||(selected?String(zone)===timing.zone:
   model.id==='orisec-cp'&&type==='Final Exit 1');
  if(phase&&(route||model.id==='orisec-cp'&&type==='Entry Route'))return true;
  if(!route)return false;
  startTimer('Entry',second?timing.entry2:timing.entry,zone);
  logSetting('Entry started · Z'+zone);
  return true;
 }
 function settingBlock(candidate=state){
  if(current.issue||current.firing||!physical.size||[...physical.keys()].some(id=>candidate.zoneStates[id]==='tamper'))
   return 'Resolve the board faults before setting.';
  const blocked=[...physical.keys()].filter(id=>candidate.zoneStates[id]!=='secure'&&!candidate.omittedZones[id]);
  if(blocked.length)return 'Restore open zone '+blocked.map(id=>physical.get(id)).join(', ')+' before setting.';
  const omitted=[...physical.keys()].filter(id=>candidate.omittedZones[id]).map(id=>physical.get(id));
  if(timing.exit)startTimer('Exit',timing.exit);
  if(onArmChange?.(true,omitted)===false){stopTimer();return 'Finish the guided test before setting.'}
  return '';
 }
 function fullSetRequest(){
  selecting=false;
  gate=newPracticeAccess();
  gate.notice=settingBlock();
  if(gate.notice)return;
  state.armed=true;state.armingMode='Full set';
  logSetting(state.armingMode);
 }
 function unset(){
  stopTimer();
  // A training user code ends the setting period without replacing the
  // keypad session, zone settings, test results or activity counters.
  state.armed=false;state.armingMode='Unset';
  if(model.id!=='orisec-cp')for(const id in state.omittedZones)state.omittedZones[id]=false;
  state.alarm=current.firing;
  logSetting(model.id==='ade-accenta-optima'?'SYSTEM UNSET':'Unset');
  state.feedback='System unset.';
  awaitingReset=current.firing;
  if(!awaitingReset)gate=newPracticeAccess();
  onArmChange?.(false);
  if(current.firing&&!current.silenced)emit('silence');
 }
 sync(signal);
 function press(key){
  if(disposed)return;
  if(phase&&clock.now()>=deadline)tick();
  const prior=level(),armed=state.armed,walking=walkRunning(),hits=state.walk.hits.length;
  if(selecting){
   if(key==='enter')fullSetRequest();
   else if(key==='back'||key===direct.key)selecting=false;
  }else if(gate.locked){
   // A numeric ward key only becomes a selector after all four digits.
   const setting=direct?.key===key&&!state.armed&&!current.firing&&gate.digits.length===4;
   const unlocking=state.armed&&direct?.unset&&key==='unset';
   const result=practiceAccessKey(gate,state.armed||setting?users:choices,setting||unlocking?'enter':key);
   gate=result.gate;
   if(result.role&&setting){
    gate=newPracticeAccess();
    if(direct.selection&&!current.issue)selecting=true;
    else fullSetRequest();
   }else if(result.role){
    state=setEmulatorRoot(model,state,result.role);
    if(state.armed)unset();
   }
  }else if(current.firing){
   if(!current.silenced&&key==='enter')emit('silence');
   else if(current.silenced&&!current.openTrip&&!current.openAlarm&&!state.armed&&key===resetKey)emit('reset');
  }else if(!current.tamper){
   const next=pressEmulatorKey(model,state,key);
   if(next.armed&&!state.armed){
    // The native menu owns the confirmation, programmed omissions and
    // eligibility checks. A blocked or cancelled set never arms the rig.
    const block=settingBlock(next);
    if(block){
     state.confirm=null;
     state.feedback=block;
     return;
    }
    gate=newPracticeAccess();
   }
   state=next;
   publish();
   if(state.loggedOut)gate=newPracticeAccess();
  }
  if(prior!==level()||armed!==state.armed)emit('level');
  // Notify Quick Wire when a real keypad command starts or stops a walk.
  // Detector pulses use walk() and can complete a selected test on their
  // own. Do not treat that final pulse as an instruction to leave the board.
  if(walking!==walkRunning()||walking&&hits>0&&!state.walk.hits.length)onWalkChange?.(walkRunning());
 }
 function textField(){
  if(disposed||gate.locked||current.firing||current.tamper||state.editor?.kind!=='text')return null;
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
  const {firing,alarmZone,silenced,issue,tamper,openTrip,coverTrip,openAlarm,openZones}=current;
  const name=firing?state.zoneNames[addressFor(alarmZone)]:issue&&state.zoneNames[addressFor(issue.zone)];
  const common=model.id==='ade-accenta-optima';
  const cover=common?'TAMPER LOOP':'TAMPER · Z'+(coverTrip?alarmZone:tamper?.zone);
  const headline=firing?(coverTrip?(silenced?'SILENCED · ':'')+cover:
   (silenced?'SILENCED':'ALARM')+' · Z'+alarmZone):tamper?cover:issue?'WIRING FAULT':
   !state.armed&&openZones.length?'OPEN · Z'+openZones.join(', Z'):'';
  const description=name&&!(common&&(coverTrip||!firing&&tamper))?' · '+name:'';
  if(gate.locked){
   if(selecting)return {screen:{heading:'Full set',lines:['Full set?',direct.selection,profile.enterLabel+' to set']},
    feedback:direct.cancel+' to cancel.'};
   const screen=practiceAccessScreen(gate,profile.enterLabel);
   if(headline){
    screen.heading=headline;
    screen.lines[0]=headline+description;
   }else if(state.armed){
    screen.heading=countdown()||'SYSTEM SET';
    screen.lines[0]=countdown()||'SYSTEM SET · '+state.armingMode;
   }
   if(state.armed&&!gate.notice)screen.lines[2]='User code + '+unsetLabel+' to unset';
   return {screen,feedback:gate.notice||issue?.message||'Enter a FINDR practice code on the keypad.'};
  }
  if(firing){
   const prompt=!silenced?profile.enterLabel+' to silence':openTrip?'Refit cover first':openAlarm?'Restore contact first':resetLabel+' to reset';
   return {screen:{heading:headline,lines:[headline+description,prompt]},
    feedback:openTrip?'Return to the board and refit the cover before reset.':openAlarm?'Bring the magnet back to the contact before resetting.':common&&coverTrip?'Tamper loop restored':'Input '+alarmZone+description};
  }
  // Suspend the display while a tamper is open. The actual menu and
  // walk-test record remain underneath and resume when the cover closes.
  if(tamper)return {screen:{heading:cover,lines:[cover,'Cover open','Refit to resume']},feedback:issue.message};
  const v=emulatorView(model,state);
  if(v.zone)v.zone.address=physical.get(v.zone.address)??v.zone.address;
  return v;
 }
 return {guide,level,press,sync,configure,countdown,delayed,timing:()=>({...timing}),view,textField,input,apply,walk,walkRunning,canWalk,pulse,disabled,
  armed:()=>state.armed,
  face:()=>{
   const lamps=current.issue?{...state,alarm:true,zoneStates:null}:state;
   return keypadFace(wired,view().screen,lamps).replaceAll('data-practice-','data-lab-keypad-');
  },
  dispose(){stopTimer();disposed=true;state=leaveEmulator(model,state);gate=newPracticeAccess()}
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
export async function createConsole({root,id,board,kit,panel,signal,emit,css,extras=[],onWalkChange,onArmChange}){
 const [map,data]=await Promise.all([
  loadVerifiedKeypadMap(id),preload(),
  ...[{css},...extras].flatMap(f=>[f.css('practice.css'),f.css('lab-console-intruder.css')])
 ]);
 const profile=data.profiles.find(p=>p.id===id);
 if(!profile)throw Error('Missing practice keypad profile.');
 const keypadCount=id==='orisec-cp'?Object.values(checkNetwork(board,kit,{alarm:true}).keypads||{}).filter(n=>n===panel.id).length:0;
 const session=intruderSession({profile,map,board,panel,signal,emit,keypadCount,onWalkChange,onArmChange,onTick(){
  // Preserve the live keypad buttons under a finger during the countdown.
  const text=session.countdown();
  if(text){
   for(const host of hosts){
    const line=host.querySelector('.practice-lcd-lines span');
    if(line)line.textContent=text;
   }
  }else render();
  emit('timer',text);
 }});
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
 return {configure:session.configure,timing:session.timing,countdown:session.countdown,delayed:session.delayed,guide:session.guide,level:session.level,armed:session.armed,disabled:session.disabled,walkRunning:session.walkRunning,canWalk:session.canWalk,
  finishWalk(){if(session.walkRunning()){session.press('back');render()}},
  pulse(zone,status){const result=session.pulse(zone,status);render();return result},
  walk(zone){const message=session.walk(zone);if(message)render();return message},
  sync(next){session.sync(next);render()},
  dispose(){session.dispose();for(const host of hosts)host.remove()}
 };
}
