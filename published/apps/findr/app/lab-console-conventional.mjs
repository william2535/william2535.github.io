// Keep each powered cabinet independent of the saved standalone practice site.
import {buildConventionalModel,createConventionalState,conventionalView,pressConventionalKey,
 releaseConventionalKey,setConventionalInput,setConventionalCover,setConventionalDelay,
 selectConventionalMode,advanceConventionalTime,advanceConventionalTest} from './conventional-fire-engine.mjs';
import {sounderFault} from './lab-sounder.mjs';
import {cfpStandardFace} from './cfp-standard-face.mjs';
import {sigmaCPFace} from './sigma-cp-face.mjs';

const practiceCode='3142';
const digits={KEY_1:'1',EXIT:'2',NEXT_OPTION:'3',TOGGLE:'4'};
const zoneId=n=>'Z'+String(n).replace(/^Z/,'');
const modes={d:'Disable zone',t:'Zone test',db:'Disable sounders',Ad:'Delay'};
const message=(key,ok,text)=>({key,ok,message:text,kind:'practice',sourceRefs:[]});

// Model only the inputs reported by this board. A detector test is momentary,
// so clearing the panel latch must reveal the original wiring fault again.
export function conventionalSession(model,board,emit){
 const cfp=model.id==='c-tec-cfp-standard';
 let state=createConventionalState(model),alarm=null,reported=false,inputs=new Map(),heldZone=null;
 let hasOutputs=false,manual=false,outputFaults=[];
 const view=()=>conventionalView(model,state);
 const disabled=zone=>state.disabledZones.includes(zoneId(zone));
 const level=()=>'Level '+view().accessLevel;
 const sounders=()=>view().soundersActive;
 const apply=input=>{state=setConventionalInput(model,state,input)};
 function sync(signal){
  const tripped=signal.alarmId;
  const alarmZone=signal.alarmZone??signal.tests?.find(t=>t.id===tripped)?.zone;
  // A board reset can clear the simulated stimulus outside
  // the fascia. Keep the current access, settings and wiring faults. A
  // reset issued by the panel itself already cleared alarm in notify().
  if(tripped==null&&alarm!=null){
   if(heldZone&&inputs.has(heldZone))apply(inputs.get(heldZone));
   heldZone=null;
   Object.assign(state,{fireZones:[],silencedZones:[],evacuation:false,
    pendingDelays:{},soundersRequested:false,buzzerSilenced:false});
   if(cfp)Object.assign(state,{testStartedAt:{},manualOverride:false,overrideDelays:false});
   else Object.assign(state,{pendingNonLatch:{},sigmaManualSound:false,sigmaLocalRelayRequested:false});
   state.lastAction=message('',true,'Simulation reset');
  }
  const fresh=tripped!=null&&alarm!==tripped;
  alarm=tripped??null;
  reported=!!signal.silenced;
  hasOutputs=!!signal.outputs?.some(c=>c.ok&&c.devices.length);
  outputFaults=[...new Set((signal.faults||[]).filter(sounderFault).map(f=>f.zone||'Sounder'))];
  if(Boolean(state.faults.sounder)!==Boolean(outputFaults.length))
   apply({type:'fault',fault:'sounder',active:outputFaults.length>0});
  const faults=new Map();
  for(const f of signal.faults||[]){
   const z=zoneId(f.zone);
   if(!faults.has(z)||f.code==='short')faults.set(z,f.code);
  }
  const next=new Map();
  for(const {id} of model.zones){
   const code=faults.get(id);
   const faultType=code==='short'?'short':['open','eol','head'].includes(code)?'open':null;
   const input={zoneId:id,state:code?'fault':'normal',faultType};
   next.set(id,input);
   const prev=inputs.get(id);
   if(prev?prev.state!==input.state||prev.faultType!==faultType:code)apply(input);
  }
  inputs=next;
  if(fresh&&inputs.has(zoneId(alarmZone))&&!disabled(alarmZone)){
   const call=board.objects.find(o=>o.id===alarm)?.type==='mcp';
   const id=zoneId(alarmZone);
   apply({zoneId:id,state:'alarm',alarmKind:call?'call-point':'detector'});
   // Leave an automatic-reset input active until the learner releases the
   // device. A momentary pulse would disappear before they saw any LEDs.
   const automatic=state.testZones.includes(id)||(cfp?state.settings.nonLatchingZones.includes(id):
    state.sigmaConfig.codes.includes('8'+id.slice(1)));
   heldZone=automatic?id:null;
   if(!heldZone)apply(inputs.get(id));
   if(reported&&sounders()){
    state.soundersRequested=false;
    state.silencedZones=[...state.fireZones];
    state.buzzerSilenced=true;
   }
  }
  // A fire takes over a manually operated circuit. Subsequent silence
  // and reset then follow the same latch as any detector test.
  if(fresh&&manual){manual=false;emit('output',false)}
 }
 function notify(reset=false){
  if(alarm===null){
   const active=hasOutputs&&sounders();
   if(active!==manual){manual=active;emit('output',active)}
   return;
  }
  if(reset&&!state.fireZones.length){
   alarm=heldZone=null;reported=false;emit('reset');return;
  }
  const quiet=!sounders();
  if(quiet!==reported){reported=quiet;emit(quiet?'silence':'resound')}
 }
 function releaseDevice(){
  if(!heldZone)return;
  const id=heldZone;
  heldZone=null;
  apply(inputs.get(id));
  if(!cfp&&state.testZones.includes(id))state=advanceConventionalTest(model,state);
  else if(!cfp&&state.pendingNonLatch[id])state=advanceConventionalTime(model,state,20);
  if(state.lastAction.ok)notify(true);
 }
 function press(key,heldMs=0){
  const before=view();
  if(cfp&&before.accessLevel===1&&Object.hasOwn(digits,key)){
   // Interpret the four numbered fascia keys here. No hardware or saved
   // credentials are consulted by the Wiring Lab.
   const entered=state.codeBuffer+digits[key],complete=entered.length===practiceCode.length;
   const valid=entered===practiceCode;
   state={...state,codeBuffer:complete?'':entered,codeAccess:valid,
    lastAction:message(key,!complete||valid,valid?'Practice code accepted. Controls enabled.':
     complete?'Practice code incorrect. Try again.':'FINDR code  '+'●'.repeat(entered.length)+'○'.repeat(4-entered.length))};
  }else{
   state=pressConventionalKey(model,state,key,{heldMs});
   if(!cfp&&key==='MODE'&&state.modeChooser&&state.lastAction.ok&&!state.writeEnabled){
    // No claim is made about the physical cycle order. Follow only the
    // explicit practice targets provided by the standalone engine.
    const list=before.modeTargets;
    const mode=list[(list.indexOf(before.mode)+1)%list.length];
    state=selectConventionalMode(model,state,mode);
    state.lastAction=message(key,true,'Practice mode '+mode+' · '+modes[mode]);
   }
  }
  if(before.accessLevel!==view().accessLevel)emit('level');
  if(!state.lastAction.ok)return;
  notify(key==='RESET');
 }
 return {view,sync,press,disabled,level,sounders,releaseDevice,heldZone:()=>heldZone,
  outputFaults:()=>outputFaults,
  release(key){state=releaseConventionalKey(model,state,key)},
  cover(open){state=setConventionalCover(model,state,open)},
  delay(minutes){state=setConventionalDelay(model,state,minutes)},
  advance(seconds){state=advanceConventionalTime(model,state,seconds);notify()}
 };
}

let profile;
export function preload(){
 if(!profile)profile=fetch(new URL('data/conventional-fire.json',import.meta.url))
  .then(response=>{
   if(!response.ok)throw Error('Conventional training profiles unavailable');
   return response.json();
  }).catch(error=>{profile=null;throw error});
 return profile;
}
export async function createConsole({root,id,kit,board,signal,emit,css,panel:cabinet,onRender}){
 const sigma=id?id==='kentec-sigma-cp':!!kit.activeEol;
 const [data]=await Promise.all([
  preload(),css('conventional-fire.css'),css('lab-console-conventional.css')
 ]);
 const model=buildConventionalModel(data,sigma?'kentec-sigma-cp':'c-tec-cfp-standard');
 const zoneText=z=>[z.label,cabinet?.zoneNames?.[z.number]].filter(Boolean).join(' · ');
 const panel=conventionalSession(model,board,emit);
 const draw=sigma?sigmaCPFace:cfpStandardFace;
 const guide=sigma?
  'Level 2 · Turn the Enable Control key. Mode steps through practice targets. Select chooses a zone and Enter confirms. Level 3 · Open the cover and switch Write Enable on. Mode adds ten and Select adds one. Turn Write Enable off to exit.':
  'Level 2 · Use the numbered keys for FINDR practice code '+practiceCode+' or turn the access key. Silence sounders before reset. Exit access mode or turn the key back to lock. Level 3 · Remove the cover and press SW8. Use Exit to leave.';
 root.classList.add('lc-conventional');
 const viewport=()=>root.querySelector('.cfp-viewport,.sigma-viewport');
 let zoom='fit',hold=null,adjust=false;
 function render(centre=false){
  const v=panel.view(),engineering=v.engineering;
  const previous=viewport(),position=previous?.scrollLeft||0;
  const focus=root.getRootNode().activeElement?.dataset?.key;
  const info=engineering.active?(sigma?'Code '+engineering.code+' · '+(engineering.option?.label||'Write Enable'):
   engineering.label+(engineering.selection?' · '+engineering.selection.option:'')):
   v.selection?'Selected · '+v.selection.option:
   v.mode?modes[v.mode]+' · '+v.display:
   v.status.fire?'Alarm · '+v.zones.filter(z=>z.fire).map(zoneText).join(', '):
   v.status.fault?'Fault · '+[...v.zones.filter(z=>z.fault).map(zoneText),...panel.outputFaults()].join(', '):
   v.soundersActive?'Sounders active':
   v.status.disablement?'Disablement active':v.status.test?'Zone test active':'Supply present';
  const text=!v.lastAction.key&&['input','initial'].includes(v.lastAction.kind)?
   (panel.heldZone()?'Release the device to finish this test.':
    v.status.fire?'Test input released. The alarm is latched.':v.status.fault?'Wiring faults stay active until the board is repaired.':
    sigma?'Use the Enable Control key for level 2.':'Use keys 1–4 for the FINDR code or turn the access key.'):v.message;
  root.innerHTML=draw(model,v,{zoom})+
   '<div class="lc-reading" role="status"><strong></strong><span></span></div>'+
   (panel.heldZone()?'<button class="lc-time" data-conventional-action="release" type="button">Release test device</button>':'')+
   (adjust&&v.coverOpen?'<label class="lc-delay">VR1 · Delay in minutes<input type="range" min="1" max="10" step="1" value="'+v.settings.delayMinutes+'"><output>'+v.settings.delayMinutes+'</output></label>':'')+
   (v.delayPending?'<button class="lc-time" data-conventional-action="time" type="button">Advance 30 seconds</button>':'');
  root.querySelector('.lc-reading strong').textContent=info;
  root.querySelector('.lc-reading span').textContent=text;
  onRender?.(panel,root);
  const port=viewport();
  if(port&&zoom==='large'){
   const key=port.querySelector('[data-key="'+(v.coverOpen&&!sigma?'ENGINEER':sigma?'MODE':'SOUNDERS')+'"]');
   port.scrollLeft=centre&&key?key.getBoundingClientRect().left-port.getBoundingClientRect().left-port.clientWidth/2:position;
  }
  if(focus&&/^[A-Z_0-9]+$/.test(focus))root.querySelector('[data-key="'+focus+'"]')?.focus({preventScroll:true});
 }
 const controller=new AbortController();
 // The offline cache may still be downloading the trainer artwork.
 // Keep the same control positions and accessible names until it is ready.
 root.addEventListener('error',e=>{
  if(!e.target.matches?.('.cfp-control-pcb>img,.sigma-write-source'))return;
  e.target.hidden=true;
  e.target.style.display='none';
  const pcb=e.target.closest('.cfp-control-pcb');
  if(!pcb)return;
  pcb.classList.add('fallback');
  for(const key of pcb.querySelectorAll('[data-key]')){
   const k=key.dataset.key;
   key.dataset.short=digits[k]||({ENGINEER:'SW8',KEYSWITCH:'KEY',BUZZER:'BZ',SOUNDERS:'SND',RESET:'RST'})[k];
  }
 },{capture:true,signal:controller.signal});
 const keyFrom=e=>e.target.closest('button[data-key]:enabled')?.dataset.key;
 const bind=(type,handler)=>root.addEventListener(type,handler,{signal:controller.signal});
 const isLamp=(k,v)=>k==='LAMP_TEST'||(k==='TOGGLE'&&v.accessLevel===2&&!v.selection);
 function start(event){
  const key=keyFrom(event),v=panel.view();
  const lamp=isLamp(key,v);
  if(hold||(!lamp&&!(key==='NEXT_OPTION'&&v.accessLevel===2&&!v.selection)))return;
  event.preventDefault();
  hold={key,start:performance.now(),lamp,pointer:event.pointerId};
  if(event.pointerId!=null)root.setPointerCapture(event.pointerId);
  if(lamp){panel.press(key);render()}
  else{
   const reading=root.querySelector('.lc-reading');
   reading.classList.add('lc-holding');
   reading.querySelector('span').textContent='Hold Next option for 3 seconds, then release.';
  }
 }
 function finish(event,cancel=false){
  if(!hold||event.pointerId!==hold.pointer)return;
  const {key,lamp,start}=hold;
  hold=null;
  if(lamp)panel.release(key);
  else if(!cancel)panel.press(key,performance.now()-start);
  render();
 }
 bind('pointerdown',e=>{if(e.isPrimary&&e.button===0)start(e)});
 bind('pointerup',e=>finish(e));
 for(const type of ['pointercancel','lostpointercapture'])bind(type,e=>finish(e,true));
 bind('contextmenu',e=>{if(hold||keyFrom(e))e.preventDefault()});
 bind('keydown',e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))start(e)});
 bind('keyup',e=>{if([' ','Enter'].includes(e.key)&&hold){e.preventDefault();finish(e)}});
 bind('focusout',e=>{if(hold&&hold.pointer==null&&e.relatedTarget&&!root.contains(e.relatedTarget))finish(e,true)});
 bind('input',e=>{if(e.target.matches('.lc-delay input'))root.querySelector('output').textContent=e.target.value});
 bind('change',e=>{if(e.target.matches('.lc-delay input')){panel.delay(+e.target.value);render()}});
 bind('click',e=>{
  const button=e.target.closest('button[data-conventional-action]:enabled');
  if(!button||hold)return;
  const {conventionalAction:action,key,value,open}=button.dataset;
  switch(action){
   case 'cover':adjust=false;panel.cover(open==='true');break;
   case 'face-zoom':zoom=value;break;
   case 'focus-delay':adjust=!adjust;break;
   case 'release':panel.releaseDevice();break;
   case 'time':panel.advance(30);break;
   case 'key':{
    const lamp=isLamp(key,panel.view());
    panel.press(key);
    if(lamp)panel.release(key);
    break;
   }
   default:return;
  }
  render(action==='face-zoom'||action==='cover');
  if(adjust&&action==='focus-delay')root.querySelector('input')?.focus();
 });
 panel.sync(signal);render();
 return {guide,level:panel.level,mount(){zoom='fit';render()},disabled:panel.disabled,sounders:panel.sounders,
  sync(nextSignal){panel.sync(nextSignal);render()},
  dispose(){controller.abort();hold=null;root.replaceChildren();root.classList.remove('lc-conventional')}
 };
}
