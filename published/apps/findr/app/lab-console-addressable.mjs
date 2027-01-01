// A power cycle has its own loop and volatile controls. Only use the standalone
// trainers' engines and faces here, not their stored sites or saved progress.
import {buildGentModel, createGentState, gentView, pressGentKey, setGentAccess,
 setGentDeviceInput, setGentFault, tickGent} from './gent-engine.mjs';
import {buildNanoModel, createNanoState, nanoView, pressNanoKey, setNanoDeviceInput,
 setNanoFault, tickNano} from './gent-nano-engine.mjs';
import {buildXfpModel, createXfpState, pressXfpKey, setXfpInput, xfpView} from './xfp-engine.mjs';

function practiceLoop(board,signal,xfp,nano){
 const objects=new Map(board.objects.map(o=>[o.id,o]));
 const ids=new Set([...signal.zones.flatMap(z=>z.devices),...signal.tests.map(t=>t.id),...signal.faults.map(f=>f.id)]);
 const points=new Map(),used=new Set();
 const assigned=new Set([...ids].map(id=>Number(objects.get(id)?.address)).filter(Boolean));
 for(const id of ids){
  const o=objects.get(id);
  if(o?.type!=='mcp'&&o?.type!=='smoke')continue;
  const call=o.type==='mcp',heat=o.sensor==='heat';
  const label=(call?'Call point ':heat?'Heat ':'Smoke ')+id;
  let address=Number(o.address);
  if(!address||used.has(address)){
   address=1;
   while(used.has(address)||assigned.has(address))address++;
  }
  used.add(address);
  const point=xfp?{id:'1:'+address,address,loop:1,zone:1,location:label,input:true,benchDevice:true,
   type:call?'Manual call point':heat?'Heat detector':'Optical detector'}:
   {id:(nano?'D':'L1D')+address,address,loop:1,zone:'Z1',label,type:call?'mcp':'sensor',
    sector:'S1',model:call?'MCP':heat?'S4 Heat':'S4 Optical',sounder:false,safeAddress:true};
  points.set(id,point);
 }
 return points;
}

export function addressableSession({id,board,signal,data,emit=()=>{}}){
 const nano=id==='gent-nano',xfp=id.startsWith('xfp');
 const points=practiceLoop(board,signal,xfp,nano);
 let faults=[];
 const fixture={...data.fixture,id:'wiring-board',title:'Practice board',localLabel:'PRACTICE BOARD',
  customLabel:'Loop 1',site:'Practice board',practiceSiteId:null,history:[],faults,loops:[{id:1,label:'Loop 1'}],
  zones:[{id:'Z1',number:1,label:'Practice board',enabled:true,populated:!!points.size}],
  sectors:nano?[{...data.fixture.sectors[0],label:'Practice board'}]:[],devices:[...points.values()]};
 const source={...data,fixture,scenarios:[{id:'normal',title:'Practice board'}]};
 const model=xfp?buildXfpModel(source,{variant:id.slice(-2)}):nano?buildNanoModel(source):buildGentModel(source);
 let state=xfp?createXfpState(model):nano?createNanoState(model):createGentState(model,{access:1});
 let alarm=null,faultIndex=0;
 function record(text){
  state.history.unshift({text,sequence:++state.eventSequence});
  if(state.history.length>150)state.history.length=150;
 }
 if(xfp){
  state.history=[];state.eventSequence=0;state.message='';
 }
 // The fitted bases and learned addresses stay on the same loop throughout
 // a power cycle. A removed head changes the physical input only. Use stable
 // identities so refitting one head never reintroduces an acknowledged fault.
 function syncFaults(next){
  const current=next.faults.map(f=>({id:'board-'+f.id+'-'+f.code+'-'+f.message,message:f.message,
   device:points.get(f.id)?.id,kind:['head','missing'].includes(f.code)?'device':'loop'}));
  const oldIds=new Set(faults.map(f=>f.id)),newIds=new Set(current.map(f=>f.id));
  const cleared=faults.filter(f=>!newIds.has(f.id)),added=current.filter(f=>!oldIds.has(f.id));
  if(!cleared.length&&!added.length)return;
  faults=current;faultIndex=0;
  model.fixture.faults=faults;
  if(xfp){
   const absent=new Set(faults.filter(f=>f.kind==='device').map(f=>f.device));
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
  if(!xfp)return state.disabledZones.includes('Z1')||state.disabledDevices.includes(point?.id);
  const device=state.devices.find(d=>d.id===point?.id);
  return state.disabled.zones.includes(device?.zone??1)||!!point&&(!device||state.disabled.devices.includes(point.id));
 }
 function view(){
  if(!xfp)return (nano?nanoView:gentView)(model,state);
  const v=xfpView(model,state);
  // The standalone home display refers to a fixed reception detector.
  const d=state.devices.find(d=>d.id===points.get(alarm)?.id),home=state.mode==='home';
  if(d&&state.fireLatched&&(home||state.nodeId==='fire-events')){
   v.lcdLines=['FIRE ZONE '+d.zone,state.more?'Loop 1 · Address '+d.address:d.location];
   if(d.zone!==1){v.zoneStates[d.zone]=v.zoneStates[1];v.zoneStates[1]='off'}
  }else if(faults.length&&(home||state.nodeId==='fault-events')){
   const i=home?0:faultIndex;
   const point=state.devices.find(d=>d.id===faults[i].device);
   v.lcdLines=['LOOP FAULT '+(i+1)+'/'+faults.length,state.more&&point?'Loop 1 · Address '+point.address:faults[i].message];
   v.leds.generalFault='flash';
  }else if(home&&!state.fireLatched&&!state.walkZones.length)v.lcdLines=['XFP '+model.zoneCount+' ZONE','FINDR PRACTICE BOARD'];
  return v;
 }
 function sync(next){
  syncFaults(next);
  const before=alarm;
  alarm=next.alarmId??null;
  const point=points.get(alarm);
  if(!point){
   if(before!=null){
    if(xfp){state.fireLatched=false;state.sounders=false;state.buzzer=!!faults.length}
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
    state.fireLatched=true;state.buzzer=true;state.alarmCounter++;
    record('Fire · '+point.location+' · L1 D'+point.address);
   }else{
    // A board test is momentary. The engine retains its own latch until Reset.
    const input=nano?setNanoDeviceInput:setGentDeviceInput;
    state=input(model,state,point.id,'fire');
    state=input(model,state,point.id,'normal');
   }
  }
  if(xfp)state.sounders=state.fireLatched&&!next.silenced;
  else if(state.fireEvents.length){
   if(next.silenced){
    state.alarmSounders=false;state.manualSounders=false;state.sounders=false;
   }else if(before===alarm&&!state.sounders&&!state.delayRemainingMs&&!state.verifyRemainingMs){
    state.alarmSounders=true;
    state=(nano?tickNano:tickGent)(model,state,1);
   }
  }
 }
 function press(key,hold=false){
  const previous=level();
  if(xfp){
   if(key==='COVER')state=setXfpInput(model,state,{type:'cover',open:!state.coverOpen});
   else if(key==='NVM')state=setXfpInput(model,state,{type:'nvm',enabled:!state.nvmUnlocked});
   else if(key==='SILENCE_RESOUND'){
    // Only the board's simulated alarm output is available. It belongs to
    // sounder group 1, but must not be counted as a learned loop device.
    const output={id:'board-output',group:1,input:false};
    const {devices,connected}=state;
    state=pressXfpKey(model,{...state,devices:[...devices,output],connected:[...connected,output]},key);
    state.devices=devices;state.connected=connected;
   }else state=pressXfpKey(model,state,key,{hold});
   if(state.nodeId!=='fault-events')faultIndex=0;
   else if(faults.length&&['UP','DOWN'].includes(key)){
    faultIndex=(faultIndex+(key==='UP'?-1:1)+faults.length)%faults.length;
   }
  }
  else if(!nano&&key==='DOOR')state=setGentAccess(model,state,state.accessLevel===1?2:1);
  else state=(nano?pressNanoKey:pressGentKey)(model,state,key);
  if(level()!==previous)emit('level');
  if(alarm==null||!state.lastAction?.ok||state.accessLevel<2)return;
  if(key==='RESET'&&!state.fireLatched&&!state.fireEvents?.length)emit('reset');
  else if(key==='SILENCE_RESOUND')emit(state.sounders?'resound':'silence');
  else if(key==='SILENCE_ALARMS')emit('silence');
  else if(key==='SOUND_ALARMS')emit('resound');
 }
 function tick(ms){
  if(xfp)return;
  const old=level();
  state=(nano?tickNano:tickGent)(model,state,ms);
  if(level()!==old)emit('level');
 }
 sync(signal);
 return {model,guide,level,disabled,sync,press,view,tick,get state(){return state}};
}

export async function createConsole({root,id,board,signal,emit,css}){
 const xfp=id.startsWith('xfp'),nano=id==='gent-nano';
 const base=xfp?'xfp':nano?'gent-nano':'gent';
 const [data,face]=await Promise.all([
  fetch(new URL('./data/'+(xfp?'xfp':id)+'.json',import.meta.url)).then(r=>r.json()),
  xfp?import('./xfp-face.mjs'):nano?import('./gent-nano.mjs'):import('./gent.mjs'),
  css(base+'.css'),css('lab-console-addressable.css')
 ]);
 const session=addressableSession({id,board,signal,data,emit});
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
 const timer=xfp?null:setInterval(()=>{session.tick(1000);render()},1000);
 return {guide:session.guide,level:session.level,disabled:session.disabled,sync(next){session.sync(next);render()},
  dispose(){cancel();clearInterval(timer);root.onpointerdown=root.onpointerup=root.onpointercancel=root.onpointerleave=root.onclick=button.onclick=null;root.replaceChildren()}};
}
