// A power cycle has its own loop and volatile controls. Only use the standalone
// trainers' engines and faces here, not their stored sites or saved progress.
import {buildGentModel, createGentState, gentView, pressGentKey, setGentAccess,
 setGentDeviceInput, setGentFault, tickGent} from './gent-engine.mjs';
import {withVigilonBenchAllocation} from './vigilon-bench-inventory.mjs';
import {buildNanoModel, createNanoState, nanoView, pressNanoKey, setNanoDeviceInput,
 setNanoFault, tickNano} from './gent-nano-engine.mjs';
import {buildXfpModel, createXfpState, pressXfpKey, setXfpInput, xfpView} from './xfp-engine.mjs';

function practiceLoop(rows,xfp,nano){
 const points=new Map(),used=new Set();
 const assigned=new Set(rows.map(o=>Number(o.address)).filter(Boolean));
 for(const o of rows){
  const id=o.id;
  if(o?.type!=='mcp'&&o?.type!=='smoke')continue;
  const call=o.type==='mcp',heat=o.sensor==='heat';
  const zone=Number(o.zone)||1;
  const label=o.label||(o.sensor==='multi'?'Optical heat strobe ':call?'Call point ':heat?'Heat ':'Smoke ')+id;
  let address=Number(o.address);
  // Never make a duplicate look like another commissioned address.
  if(used.has(address))continue;
  if(!address){
   address=1;
   while(used.has(address)||assigned.has(address))address++;
  }
  used.add(address);
  const point=xfp?{id:'1:'+address,address,loop:1,zone,location:label,input:true,benchDevice:true,
   type:call?'Manual call point':heat?'Heat detector':'Optical detector'}:
   {id:(nano?'D':'L1D')+address,address,loop:1,zone:'Z'+zone,label,type:call?'mcp':'sensor',
    sector:'S1',model:o.beacon||(call?'MCP':heat?'S4 Heat':'S4 Optical'),sounder:!!o.beacon,safeAddress:true};
  points.set(id,point);
  // A detector and the isolating Apollo base occupy two addresses.
  // The output participates in a native scan but is never a test input.
  if(xfp&&o.beacon==='45681-330'&&o.beaconAddress&&!used.has(+o.beaconAddress)){
   const address=+o.beaconAddress;
   used.add(address);
   points.set('base:'+id,{id:'1:'+address,address,loop:1,zone,group:1,input:false,
    benchDevice:true,type:'Sounder beacon base',location:'Base · '+label});
  }
 }
 return points;
}

export function addressableSession({id,board,signal,data,emit=()=>{},panel=board.objects.find(
 o=>o.type==='panel'&&(!signal.zones[0]?.id||o.id===signal.zones[0].id))}){
 const nano=id==='gent-nano',xfp=id.startsWith('xfp');
 const ids=new Set([...signal.zones.flatMap(z=>z.devices),...signal.tests.map(t=>t.id)]);
 const physical=new Map(board.objects.filter(o=>ids.has(o.id)).map(o=>[o.id,o]));
 const rows=[...ids].map(i=>physical.get(i)).filter(Boolean);
 const saved=Array.isArray(panel?.learned)?panel.learned.map(o=>{
  const live=physical.get(o.id);
  return live&&live.address===o.address?{...o,zone:live.zone??o.zone,label:live.label??o.label}:o;
 }):rows;
 const points=practiceLoop(rows,xfp,nano);
 const directory=practiceLoop(saved,xfp,nano);
 const zoneNames=panel?.zoneNames||{};
 const zoneNumbers=new Set([1,...Object.keys(zoneNames).map(Number),...rows.map(o=>Number(o.zone)||1),...saved.map(o=>Number(o.zone)||1)]);
 const zones=[...zoneNumbers].filter(n=>Number.isInteger(n)&&n>0).sort((a,b)=>a-b).map(number=>({
  id:'Z'+number,number,label:zoneNames[number]||'Zone '+number,enabled:true,populated:rows.some(o=>(Number(o.zone)||1)===number)
 }));
 let loop=signal.zones[0];
 let faults=[];
 const fixture={...data.fixture,id:'wiring-board',title:'Practice board',localLabel:'PRACTICE BOARD',
  customLabel:'Loop 1',site:'Practice board',practiceSiteId:null,history:[],faults,loops:[{id:1,label:'Loop 1'}],
  zones,
  sectors:nano?[{...data.fixture.sectors[0],label:'Practice board'}]:[],devices:[...(xfp?directory:points).values()]};
 const source={...data,fixture,scenarios:[{id:'normal',title:'Practice board'}]};
 const model=xfp?buildXfpModel(source,{variant:id.slice(-2)}):nano?buildNanoModel(source):buildGentModel(withVigilonBenchAllocation(source));
 let state=xfp?createXfpState(model):nano?createNanoState(model):createGentState(model,{access:1});
 let alarm=null,faultIndex=0,walkTime=0,manual=false;
 function updateManual(){
  const active=!xfp&&alarm==null&&!!state.sounders&&!!signal.outputs?.some(c=>c.ok&&c.beacon);
  if(manual!==active){manual=active;emit('output',active)}
 }
 function record(text){
  state.history.unshift({text,sequence:++state.eventSequence});
  if(state.history.length>150)state.history.length=150;
 }
 if(xfp){
  state.history=[];state.eventSequence=0;state.message='';
  state.connected=[...points.values()].map(d=>({...d}));
 }
 // A lifted head changes the physical input, never the stored directory.
 // Stable identities keep other acknowledged faults quiet on a refit.
 function syncFaults(next){
  loop=next.zones[0];
  const current=next.faults.map(f=>{
   const p=f.code==='lost'?directory.get(f.deviceId):points.get(f.id);
   const device=p&&(xfp||model.devices[p.id])?p.id:undefined;
   return {id:'board-'+f.id+'-'+f.code+'-'+f.message,message:f.message,device,code:f.code,
    kind:['head','missing','lost'].includes(f.code)?'device':'loop'};
  });
  const oldIds=new Set(faults.map(f=>f.id)),newIds=new Set(current.map(f=>f.id));
  const cleared=faults.filter(f=>!newIds.has(f.id)),added=current.filter(f=>!oldIds.has(f.id));
  if(!cleared.length&&!added.length)return;
  faults=current;faultIndex=0;
  model.fixture.faults=faults;
  if(xfp){
   const absent=new Set(faults.filter(f=>f.code==='head'||f.code==='missing').map(f=>f.device));
   state.connected=[...points.values()].filter(d=>!absent.has(d.id)).map(d=>({...d}));
   state.inputs.missing=faults.some(f=>f.kind==='loop');
   if(added.length)state.buzzer=true;
   else if(!faults.length&&!state.fireLatched&&!state.inputs.earth)state.buzzer=false;
   for(const f of cleared)record('Restored · '+f.message);
   for(const f of added)record(f.message);
  }else{
   const setFault=nano?setNanoFault:setGentFault;
   for(const f of cleared)state=setFault(model,state,f.id,false);
   for(const f of added){
    model.knownFaults[f.id]=f;
    state=setFault(model,state,f.id,true);
   }
  }
 }
 const guide=xfp?'Turn the access key for level 2 or press Menu, select an access level and press Accept. FINDR practice codes for level 2 and level 3 are '+state.settings.code2+' and '+state.settings.code3+' respectively. Use Up 1, Accept 2, Down 3, Escape 4. Hold Escape to leave.':
  nano?'Press an alarm control. Set the FINDR practice PIN '+fixture.trainingPin+' with + and −. Press Next between digits, then the left key to accept. Press the alarm control again.':
  'Open the door for level 2. Press Menu On/Off, F4, F4. Enter a FINDR practice code and press Enter. Customer '+fixture.trainingPin+' · Engineering '+fixture.trainingEngineeringPin+'.';
 const level=()=>'Level '+Math.max(state.accessLevel,state.authenticatedLevel||0);
 function disabled(zone,id){
  const point=points.get(id);
  if(!xfp)return state.disabledZones.includes(point?.zone||'Z'+(Number(zone)||1))||state.disabledDevices.includes(point?.id);
  const device=state.devices.find(d=>d.id===point?.id);
  return state.disabled.zones.includes(device?.zone||Number(zone)||1)||!!point&&(!device||state.disabled.devices.includes(point.id));
 }
 function view(){
  if(!xfp){
   const v=(nano?nanoView:gentView)(model,state);
   if(nano&&state.nodeId==='status'&&state.fireEvents.length){
    const label=zoneNames[model.zones[state.fireEvents[0].zone]?.number];
    if(label)v.screen.lines.splice(1,0,label);
   }
   if(nano&&state.nodeId==='loop-status'&&!points.size)v.screen.lines[3]='No devices found';
   return v;
  }
  const v=xfpView(model,state);
  // The standalone home display refers to a fixed reception detector.
  const d=state.devices.find(d=>d.id===points.get(alarm)?.id),home=state.mode==='home';
  if(d&&state.fireLatched&&d.zone!==1&&state.mode!=='lamps'){
   v.zoneStates[d.zone]=v.zoneStates[1];v.zoneStates[1]='off';
  }
  if(d&&state.fireLatched&&(home||state.nodeId==='fire-events')){
   v.lcdLines=['FIRE ZONE '+d.zone+(zoneNames[d.zone]?' · '+zoneNames[d.zone]:''),
    state.more?'Loop 1 · Address '+d.address:d.location||d.type];
  }else if(faults.length&&(home||state.nodeId==='fault-events')){
   const i=home?0:faultIndex;
   const f=faults[i],point=state.devices.find(d=>d.id===f.device)||state.connected.find(d=>d.id===f.device);
   v.lcdLines=['LOOP FAULT '+(i+1)+'/'+faults.length+(point?' · Z'+point.zone:''),
    state.more&&point?'Loop 1 · Address '+point.address+' · '+point.location:f.message];
   v.leds.generalFault='flash';
  }else if(home&&!state.fireLatched&&!state.walkZones.length&&v.leds.generalFault==='off'){
   v.lcdLines=['XFP '+model.zoneCount+' ZONE','FINDR PRACTICE BOARD'];
  }
  return v;
 }
 function sync(next){
  signal=next;syncFaults(next);
  const before=alarm;
  alarm=next.alarmId??null;
  if(alarm!=null&&manual){manual=false;emit('output',false)}
  const point=points.get(alarm);
  if(!point){
   if(before!=null){
    if(xfp){walkTime=0;state.fireLatched=false;state.sounders=false;state.buzzer=!!faults.length}
    else if(state.fireEvents.length){
     // A different panel now owns the single simulated board alarm.
     // Clear the previous stimulus without entering a privileged key.
     state.fireEvents=[];state.fireIndex=0;state.testCycles={};
     state.alarmSounders=false;state.manualSounders=false;state.sounders=false;
     state.buzzer=!!faults.length;state.message='';
    }
   }
   return;
  }
  if(before!==alarm){
   if(xfp){
    if(disabled(next.alarmZone,alarm))return;
    state.more=false;state.message='';
    const d=state.devices.find(d=>d.id===point.id);
    if(state.walkZones.includes(d.zone)&&physical.get(alarm).type!=='mcp'){
     state=setXfpInput(model,state,{type:'test-trigger',point:d.id});
     walkTime=5000;
     return;
    }
    state.fireLatched=true;state.buzzer=true;state.alarmCounter++;
    record('Fire · Zone '+d.zone+' · '+(d.location||d.type)+' · L1 D'+d.address);
   }else{
    // A board test is momentary. The engine retains its own latch until Reset.
    const input=nano?setNanoDeviceInput:setGentDeviceInput;
    state=input(model,state,point.id,'fire');
    state=input(model,state,point.id,'normal');
   }
  }
  if(xfp)state.sounders=state.fireLatched&&!next.silenced&&!state.disabled.sounders.includes(1);
  else if(state.fireEvents.length){
   if(next.silenced){
    state.alarmSounders=false;state.manualSounders=false;state.sounders=false;
   }else if(before===alarm&&!state.sounders&&!state.delayRemainingMs&&!state.verifyRemainingMs){
    state.alarmSounders=true;
    state=(nano?tickNano:tickGent)(model,state,1);
   }
  }
 }
 function saveLabels(before){
  const after=state.savedConfiguration.labels;
  const devices=[],zoneNames={};
  for(const [id,p] of points)if(before.devices[p.id]!==after.devices[p.id])
   devices.push({id,label:after.devices[p.id]});
  for(const z of zones)if(before.zones[z.id]!==after.zones[z.id])zoneNames[z.number]=after.zones[z.id];
  if(devices.length||Object.keys(zoneNames).length)emit('program',{devices,zoneNames});
 }
 function saveXfp(before,learn,erase){
  const devices=[];
  for(const [id,point] of points){
   if(!point.input)continue;
   const d=state.devices.find(d=>d.id===point.id);
   if(!d)continue;
   const prev=before.devices.find(d=>d.id===point.id);
   if(learn||prev?.zone!==d.zone)devices.push({id,zone:d.zone,...(erase?{label:''}:{})});
  }
  if(devices.length)emit('program',{devices,learn});
 }
 function press(key,hold=false){
  const previous=level(),before=state;
  if(xfp){
   const {nodeId,editor:e}=state;
   const learn=nodeId==='loop-learn'&&!hold&&(key==='ESCAPE'&&e.stage===2||key==='ACCEPT'&&e.stage===3);
   const find=nodeId==='find-new'&&key==='ACCEPT'&&e.stage===3;
   const assign=nodeId==='assign'&&key==='ACCEPT'&&e.stage===2;
   if((find||learn||assign)&&alarm!=null){
    state.message='Reset the active fire before programming.';return;
   }
   if((find||learn)&&(!(loop?.connected??loop?.ok)||!points.size||e.loop===2||points.size!==rows.length+rows.filter(o=>o.beaconAddress).length||
    state.connected.length!==points.size)){
    state.message='Check the Loop 1 return, heads and addresses before learning.';
    // Leave the confirmation stage so Escape can still cancel the operation.
    state.editor.stage=1;return;
   }
   if(key==='COVER')state=setXfpInput(model,state,{type:'cover',open:!state.coverOpen});
   else if(key==='NVM')state=setXfpInput(model,state,{type:'nvm',enabled:!state.nvmUnlocked});
   else if(key==='SILENCE_RESOUND'&&!signal.outputs?.length){
    // Only the board's simulated alarm output is available. It belongs to
    // sounder group 1, but must not be counted as a learned loop device.
    const output={id:'board-output',group:1,input:false};
    const {devices,connected}=state;
    state=pressXfpKey(model,{...state,devices:[...devices,output],connected:[...connected,output]},key);
    state.devices=devices;state.connected=connected;
   }else state=pressXfpKey(model,state,key,{hold});
   if(state.lastAction?.ok){
    // Find New can accept or reject points individually. Only write a full
    // board scan if the operator accepted every change on a complete loop.
    const allFound=find&&state.devices.length===points.size&&
     state.connected.every(d=>state.devices.some(p=>p.id===d.id))&&
     !faults.some(f=>['lost','changed'].includes(f.code));
    if(learn||assign||allFound)saveXfp(before,learn||allFound,learn&&key==='ACCEPT');
    else if(find)state.message='Point accepted in this session. Finish accepting all new points or use Loop Learn to save the board.';
   }
   if(state.nodeId!=='fault-events')faultIndex=0;
   else if(faults.length&&['UP','DOWN'].includes(key)){
    faultIndex=(faultIndex+(key==='UP'?-1:1)+faults.length)%faults.length;
   }
  }
  else if(!nano&&state.nodeId==='save'&&key==='F2'&&alarm!=null){
   state.message='Reset the active fire before saving.';return;
  }
  else if(!nano&&key==='ENTER'&&state.nodeId==='vigilon-bench-allocate'&&(!(loop?.connected??loop?.ok)||alarm!=null)){
   state.message='Reset the fire and check Loop 1 before allocating.';return;
  }
  else if(!nano&&key==='DOOR')state=setGentAccess(model,state,state.accessLevel===1?2:1);
  else state=(nano?pressNanoKey:pressGentKey)(model,state,key);
  if(!xfp&&!nano&&state.lastEvent?.sequence!==before.lastEvent?.sequence){
   if(state.lastEvent?.type==='nvm-saved')saveLabels(before.savedConfiguration.labels);
   if(state.lastEvent?.type==='bench-loop-allocated')emit('program',{devices:[],learn:true});
  }
  updateManual();
  if(level()!==previous)emit('level');
  if(alarm==null||!state.lastAction?.ok||state.accessLevel<2)return;
  if(key==='RESET'&&!state.fireLatched&&!state.fireEvents?.length)emit('reset');
  else if(key==='SILENCE_RESOUND')emit(state.sounders?'resound':'silence');
  else if(key==='SILENCE_ALARMS')emit('silence');
  else if(key==='SOUND_ALARMS')emit('resound');
 }
 function tick(ms){
  if(xfp){
   if(walkTime>0){
    walkTime=Math.max(0,walkTime-ms);
    if(!walkTime)emit('reset');
   }
   return;
  }
  const old=level(),testing=alarm!=null&&state.fireEvents.some(e=>e.test),sounding=state.sounders;
  state=(nano?tickNano:tickGent)(model,state,ms);
  if(testing&&!state.fireEvents.length)emit('reset');
  else if(alarm!=null&&state.sounders!==sounding)emit(state.sounders?'resound':'silence');
  updateManual();
  if(level()!==old)emit('level');
 }
 sync(signal);
 return {model,guide,level,disabled,sync,press,view,tick,sounders:()=>state.sounders,get state(){return state}};
}

export async function createConsole({root,id,board,signal,emit,css,panel,onRender}){
 const xfp=id.startsWith('xfp'),nano=id==='gent-nano';
 const base=xfp?'xfp':nano?'gent-nano':'gent';
 const [data,face]=await Promise.all([
  fetch(new URL('./data/'+(xfp?'xfp':id)+'.json',import.meta.url)).then(r=>r.json()),
  xfp?import('./xfp-face.mjs'):nano?import('./gent-nano.mjs'):import('./gent.mjs'),
  css(base+'.css'),css('lab-console-addressable.css')
 ]);
 const session=addressableSession({id,board,signal,data,emit,panel});
 root.className='lab-addressable';
 root.innerHTML='<div class="la-face"></div><div class="la-actions"></div><div class="la-status" role="status"></div>';
 const display=root.firstElementChild,actions=display.nextElementSibling;
 // Mirror the small XFP image hotspots with readable, touch-sized keys on phones.
 const pad=document.createElement('div');
 if(xfp){
  pad.className='la-pad';
  pad.innerHTML='<output aria-live="polite"></output>';
  const keys={MENU:'Menu',UP:'↑ 1',ACCEPT:'Accept 2',MORE:'More',ESCAPE:'Esc 4',DOWN:'↓ 3',
   KEY_SWITCH:'Access key',SILENCE_INTERNAL:'Silence buzzer',RESET:'Reset',SILENCE_RESOUND:'Silence / resound',INVESTIGATE:'Investigate'};
  for(const [id,label] of Object.entries(keys)){
   const b=document.createElement('button');
   b.type='button';b.dataset.key=id;b.textContent=label;pad.append(b);
  }
  display.after(pad);
 }
 const button=document.createElement('button');
 button.type='button';
 if(!xfp&&!nano){
  button.dataset.key='DOOR';
  actions.append(button);
  display.before(actions);
 }
 if(xfp){
  button.textContent='Enlarge controls';
  button.onclick=()=>{
   const zoom=display.classList.toggle('la-zoom');
   button.textContent=zoom?'Fit panel':'Enlarge controls';
   display.scrollLeft=zoom?display.querySelector('[data-xfp-key=ACCEPT]').getBoundingClientRect().left-display.getBoundingClientRect().left-display.clientWidth/2:0;
  };
  actions.append(button);
  for(const key of ['COVER','NVM']){
   const control=document.createElement('button');
   control.type='button';control.dataset.key=key;actions.append(control);
  }
 }
 let last='';
 function render(){
  const v=session.view();
  const html=xfp?face.xfpPanelFace(session.model,v):nano?face.nanoPanelFace(v):face.gentPanelFace(v);
  if(xfp){
   pad.firstElementChild.textContent=v.lcdLines.join('\n');
   pad.querySelector('[data-key=KEY_SWITCH]').setAttribute('aria-pressed',String(session.state.keySwitch));
   actions.querySelector('[data-key=COVER]').textContent=v.coverOpen?'Refit cover':'Open cover';
   const memory=actions.querySelector('[data-key=NVM]');
   memory.hidden=!v.coverOpen;memory.textContent=v.nvmUnlocked?'Lock NVM':'Unlock NVM';
  }
  if(last!==html){
   const focus=root.getRootNode().activeElement;
   const left=display.scrollLeft;
   display.innerHTML=last=html;
   display.scrollLeft=left;
   if(focus?.matches('[data-key],[data-xfp-key]')&&!actions.contains(focus)&&!pad.contains(focus))
    display.querySelector('[data-key="'+focus.dataset.key+'"],[data-xfp-key="'+focus.dataset.xfpKey+'"]')?.focus({preventScroll:true});
  }
  if(!xfp&&!nano)button.textContent=session.state.accessLevel===1?'Open door':'Close door';
  onRender?.(session,root);
  const message=session.state.message||'';
  if(root.lastElementChild.textContent!==message)root.lastElementChild.textContent=message;
 }
 let hold,held=false;
 function cancel(){clearTimeout(hold)}
 root.onpointerdown=e=>{
  held=false;
  if(e.target.closest('[data-xfp-key=ESCAPE],[data-key=ESCAPE]'))hold=setTimeout(()=>{held=true;session.press('ESCAPE',true);render()},700);
 };
 root.onpointerup=root.onpointercancel=root.onpointerleave=cancel;
 root.onclick=e=>{
  const key=e.target.closest('button')?.dataset;
  if(!held&&(key?.key||key?.xfpKey)){session.press(key.key||key.xfpKey);render()}
  held=false;
 };
 render();
 const timer=setInterval(()=>{session.tick(1000);if(!xfp)render()},1000);
 return {guide:session.guide,level:session.level,disabled:session.disabled,sounders:session.sounders,sync(next){session.sync(next);render()},
  dispose(){cancel();clearInterval(timer);root.onpointerdown=root.onpointerup=root.onpointercancel=root.onpointerleave=root.onclick=button.onclick=null;root.replaceChildren()}};
}
