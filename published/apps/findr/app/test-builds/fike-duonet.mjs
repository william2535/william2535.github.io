import {directory} from "../practice-labels.mjs";
import {duonetLoops,fitDuonetBench,numbersForDuonet,readDuonetBench,stdInitDuonetBench} from './duonet-bench-inventory.mjs';
// Duonet original control panel only. No hardware control, configuration or credential simulation.
import {dispatchKey,dispatchSnapshot,changeDispatch,dispatchPoints,dispatchReport} from './duonet-practice-site.mjs';
const url='https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/DN_UserGuide_V2V3_26-0810-5.pdf';
const sceneKeys=new Set(['report-sample','normal','zone-fire','loop-fault','mains-fault','battery-fault','event-log']);
const events=[
  ['18 Nov 2026 · 14:36','Loop fault · Sample loop 1'],
  ['17 Nov 2026 · 10:15','Fire event · Zone 7 · Sample office'],
  ['16 Nov 2026 · 09:12','Power fault · Sample mains supply'],
];
const demoReports={
  warnings:[['Loop 1 · Device 9','Sample detector service warning'],['Loop 2 · Device 3','Sample maintenance warning']],
  disabled:[['Zone 4','Sample disabled detection zone'],['Loop 1 · Device 2','Sample disabled input']],
  tests:[['Zone 7','Sample silent test already in progress'],['Zone 9','Sample test already in progress']],
};
const sampleEvents={
  'user-actions':[['15 Nov 2026 · 08:20','Sample user menu activity']],
  'panel-events':[['14 Nov 2026 · 07:45','Sample normal state restored']],
};
// The manual specifies these filter branches, not the detailed picker presentation.
const datedLocal=[['18 Nov 2026',[events[0]]],['17 Nov 2026',[events[1]]],['16 Nov 2026',[events[2]]],['15 Nov 2026',sampleEvents['user-actions']],['14 Nov 2026',sampleEvents['panel-events']],['13 Nov 2026',[]]];
const network=[
  {panel:'Panel 02',day:'18 Nov 2026',type:'Fault Event',lines:['18 Nov 2026 · 15:30','Panel 02 · Sample detector fault']},
  {panel:'Panel 03',day:'17 Nov 2026',type:'Fire Event',lines:['17 Nov 2026 · 11:45','Panel 03 · Sample Zone 6 fire event']},
  {panel:'Panel 02',day:'17 Nov 2026',type:'Panel Event',lines:['17 Nov 2026 · 09:25','Panel 02 · Sample panel event']},
];
const networkFilters={
  'net-type':['User Action','Panel Event','Fire Event','Fault Event'],
  'net-panel':['Panel 02','Panel 03','Panel 04'],
  'net-date':['18 Nov 2026','17 Nov 2026','16 Nov 2026'],
};
const networkFields={'net-type':'type','net-panel':'panel','net-date':'day'};
const localPoints=[['Loop 1 · Device 9',[events[0]]],['Loop 2 · Device 3',[events[1]]],['Loop 2 · Device 4',[]]];
// Date editing and locator are FINDR-only, using local fictional values.
const clockFields=['Day','Month','Year','Hour','Minute'];
const clockInitial=[22,12,2026,9,0];
const pad=n=>String(n).padStart(2,'0');
const clockText=([d,m,y,h,min])=>pad(d)+'/'+pad(m)+'/'+y+' '+pad(h)+':'+pad(min);
const maxDay=(m,y)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function stepClock(draft,field,delta){
 const v=[...draft], bounds=[[1,maxDay(v[1],v[2])],[1,12],[2000,2099],[0,23],[0,59]];
 const [min,max]=bounds[field];v[field]=(v[field]-min+delta+max-min+1)%(max-min+1)+min;
 v[0]=Math.min(v[0],maxDay(v[1],v[2]));return v;
}
const locateFixtures=[
 ['Loop 1 · Device 2','Demo reception · detector'],
 ['Loop 1 · Device 9','Demo office · detector'],
 ['Loop 2 · Device 3','Demo corridor · call point'],
];
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const displayLamps=[
  ['FIRE','red'],['FAULT','yellow'],['DISABLED','yellow'],['TEST','yellow'],['POWER','green'],
  ...['CONTROLS ENABLED','SYSTEM FAULT','POWER FAULT','EARTH FAULT','LOOP','SOUNDER','FIRE OUTPUT','ZONE',
    'FAULT OUTPUT','DAY','ROUTINE SERVICE','TECH ALARM','CONFIRMATION','DELAY','ALARMS','BUZZER SILENCED'].map(x=>[x,'yellow']),
  ...Array.from({length:128},(_,i)=>['Zone '+(i+1),'red']),
];
const resultKey=(screen,index)=>'result:'+screen+':'+index;
const localFilters={'local-date':datedLocal,'local-point':localPoints};
const resultParts=screen=>screen.split(':');
const selectResult=(group,index)=>Object.hasOwn(localFilters,group)?localFilters[group][index][1]:
  network.filter(row=>row[networkFields[group]]===networkFilters[group][index]).map(row=>row.lines);
const resultLabel=(group,index)=>menus[group][index];
const emptyReports={warnings:'No current warnings',active:'No current faults',disabled:'No current disablements',tests:'No current tests'};
const lamps=[['FIRE','red'],['FAULT','yellow'],['DISABLED','yellow'],['TEST','yellow'],['POWER','green'],['Zone 7','red'],['LOOP','yellow'],['POWER FAULT','yellow']];
// Issue 5, pp. 9, 14–15: V3 Supervisor menu; no simulation of gaining access.
const roles=[{id:'normal',label:'Level 1 Normal'},{id:'user',label:'Level 2A User'},
  {id:'supervisor',label:'Level 2B Supervisor'},{id:'engineer',label:'Level 3 Engineer practice'}];
const deviceTypes=['Multipoint with sounder','Multipoint','Manual Call Point with sounder','Manual Call Point','Sounders & Strobes','Input / Output Modules','Conventional Zone Module'];
// Assign fictional device classes to records already in All Events.
const deviceRecords=[[],[events[0]],[],[events[1]],[],[],[]];
const deviceId=index=>'device-type-'+index;
const menus={
 'device-types':deviceTypes,
  'local-date':datedLocal.map(([label])=>label),
  'local-point':localPoints.map(([label])=>label),
  network:['All Events','By Event Type','By Panel','By Date'],
  ...networkFilters,
  'day-night':['Override into Day Mode','Override into Night Mode','End all Overrides','View Day / Night settings'],
  user:['Delay Override','Test Display'],
  engineer:['View Logs','Test Display','Disable / Enable','Set Time & Date','Test Modes','Day / Night Mode','Engineer Controls'],
  'supervisor-tests':['Silent Test','Local Audible Test','System Test'],
  'engineer-tests':['Silent Test','Local Audible Test','System Test'],
  'engineer-controls':['Loop Controls','View / Edit Attributes','Direct Commands','Loops','Printer','Clear All OSP Labels'],
  'engineer-loop':['Stop Loop','Fast Init','Std Init: Autolearn Loop','Get Configuration','Reconfigure Devices'],
  'engineer-attrs':['Device','Control Panel','Zone','Network','Aux I/O','View No. of Devices Programmed','View No. of Devices in Last Init'],
  supervisor:['Delay On / Off','Test Display','View Logs','Disable / Enable','Set Time & Date','Test Modes','Day / Night Mode','Find Device'],
  logs:['Current Warnings','Current Faults','Current Disablements','Current Tests','Event Logs'],
  filters:['All Events','By Event Type','By Device Type','By Loop No – Device No','By Date','Network Events'],
  types:['User Action','Panel Event','Fire Event','Fault Event'],
};
const parents={
  'engineer-controls':['engineer',6],'engineer-loop':['engineer-controls',0],'engineer-attrs':['engineer-controls',1],
  'std-result':['engineer-loop',2],'programmed-report':['engineer-attrs',5],'initialised-report':['engineer-attrs',6],
  'display-user':['user',1],'display-supervisor':['supervisor',1],'display-engineer':['engineer',1],clock:['supervisor',4],locate:['supervisor',7],
  'local-point':['filters',3],'local-date':['filters',4],network:['filters',5],
  'net-all':['network',0],'net-type':['network',1],'net-panel':['network',2],'net-date':['network',3],
  'day-night':['supervisor',6],schedule:['day-night',3],'supervisor-tests':['supervisor',5],'engineer-tests':['engineer',4],
  'silent-supervisor':['supervisor-tests',0],'silent-engineer':['engineer-tests',0],
  'local-supervisor':['supervisor-tests',1],'local-engineer':['engineer-tests',1],
  'system-supervisor':['supervisor-tests',2],'system-engineer':['engineer-tests',2],
  logs:['supervisor',2],filters:['logs',4],types:['filters',1],'device-types':['filters',2],warnings:['logs',0],active:['logs',1],disabled:['logs',2],tests:['logs',3],
  all:['filters',0],'user-actions':['types',0],'panel-events':['types',1],fires:['types',2],faults:['types',3]};
const activeFaults={
  'loop-fault':[['Loop 1','Training device fault']],
  'mains-fault':[['Panel 01','Mains supply failed']],
  'battery-fault':[['Panel 01','Standby supply fault']],
};
// FINDR-only practice controls; not a reconstruction of the physical zone picker.
const walkZoneNames={7:'Demo office',9:'Demo workshop'};
const walkRole=s=>s.role==='supervisor'||s.role==='engineer';
// 26-0810 Issue 5 p16, 26-0809 Issue 14 p41. These labelled FINDR
// controls represent the outcomes without claiming a physical zone picker.
const walkModes=['silent','local','system'];
const walkNames={silent:'Silent Test',local:'Local Audible Test',system:'System Test'};
const walkScreen=s=>walkRole(s)&&s.screen===s.walkMode+'-'+s.role;
const availableZones=s=>s.spare?[7,9]:[7];
const selectedZones=s=>s.walkMode==='system'?availableZones(s):s.chosenZones;
const delayExample=s=>s.walkMode==='system'&&s.delayExample;
const walkPulse=(s,zone)=>({
  zone,seconds:s.walkMode==='system'?10:5,
  panelAlarm:s.walkMode==='system',
  sounders:s.walkMode==='silent'?'Silent':s.walkMode==='local'?'Local sounder only':
    delayExample(s)?'Assigned sounders delayed 120 s':'Assigned sounders active'
});
const demoPoint=zone=>zone===7?'Loop 1 · Device 9':'Loop 2 · Device 4';
const hasWalk=s=>s.activeZones.length>0;
const testStatus=(s,zone)=>s.testedZones.includes(zone)?'Tested':'Not yet tested';
const addRecord=(s,lines)=>[lines,...s.walkEvents].slice(0,30);
const demoControls={
  'demo-add-spare':s=>!s.spare&&!hasWalk(s),
  'demo-remove-spare':s=>s.spare&&!hasWalk(s),
  'duo-zone-7':s=>walkScreen(s)&&!hasWalk(s)&&s.walkMode!=='system',
  'duo-zone-9':s=>walkScreen(s)&&!hasWalk(s)&&s.walkMode!=='system'&&s.spare,
  'duo-delay-example':s=>walkScreen(s)&&!hasWalk(s)&&s.walkMode==='system',
  'duo-start-walk':s=>walkScreen(s)&&!hasWalk(s)&&selectedZones(s).length>0&&!s.stopped.length,
  'duo-test-7':s=>walkScreen(s)&&s.activeZones.includes(7)&&!s.walkPulses[7],
  'duo-test-9':s=>walkScreen(s)&&s.activeZones.includes(9)&&!s.walkPulses[9],
  'duo-finish-walk':s=>hasWalk(s)&&walkRole(s)&&(walkScreen(s)||s.screen==='tests'),
};
// Issue 5 pp19–20: recorded comparison samples, not underlying
// state control. The technical-alarm sample intentionally has no LCD event.
const readoutSamples=[
 ['Processor / checksum condition',['Pre-recorded panel system fault.'],['FAULT','SYSTEM FAULT'],['SYSTEM FAULT']],
 ['Earth fault',['Pre-recorded earth-related fault.'],['FAULT','EARTH FAULT'],['EARTH FAULT']],
 ['Loop-associated fault',['Pre-recorded loop/device fault.'],['FAULT','LOOP'],['LOOP']],
 ['Loop-associated disablement',['Existing recorded disablement concerning a loop.'],['DISABLED','LOOP'],[]],
 ['Sounder-related fault',['Pre-recorded monitored sounder fault.'],['FAULT','SOUNDER'],['SOUNDER']],
 ['Sounder-associated disablement',['Existing recorded sounder-related disablement.'],['DISABLED','SOUNDER'],[]],
 ['Fire output fault',['Pre-recorded monitored output fault.'],['FAULT','FIRE OUTPUT'],['FIRE OUTPUT']],
 ['Fire output disablement',['Existing recorded output disablement.'],['DISABLED','FIRE OUTPUT'],[]],
 ['Zone-associated disablement',['Existing recorded zone-related disablement.'],['DISABLED','ZONE'],[]],
 ['Fault output fault',['Pre-recorded monitored fault-output condition.'],['FAULT','FAULT OUTPUT'],['FAULT OUTPUT']],
 ['Fault output disablement',['Existing recorded fault-output disablement.'],['DISABLED','FAULT OUTPUT'],[]],
 ['Day mode indication',['Pre-existing Day indication; no configuration is changed.'],['DAY'],[]],
 ['Routine service indication',['Recorded service interval reached.'],['ROUTINE SERVICE'],[]],
 ['Technical alarm indication',[],['TECH ALARM'],[]],
 ['Confirmation indication',['Recorded confirmation condition.'],['CONFIRMATION'],[]],
 ['Delay indication',['Recorded delay condition.'],['DELAY'],[]],
 ['Alarm indication: flashing',['Recorded alarm indicator state.'],['ALARMS'],['ALARMS']],
 ['Alarm indication: steady',['Recorded alarm indicator state.'],['ALARMS'],[]],
 ['Buzzer silenced indication',['Recorded buzzer indicator state.'],['BUZZER SILENCED'],[]],
];
const initialState=()=>({role:'normal',scene:'normal',cursor:0,screen:null,feedback:'',spare:false,chosenZones:[],activeZones:[],testedZones:[],walkEvents:[],walkMode:'silent',walkPulses:{},delayExample:false,walkComplete:false,benchLoop:1,benchRows:[],stopped:[],initialised:{},clock:[...clockInitial],clockDraft:null,clockField:0});
const duoBenchAction=k=>/^demo-duo-(loop-[12]|fit|unfit-[12]-[0-9]{1,3})$/.test(k);
const benchAllowed=(s,k)=>{
  if(s.dispatch||hasWalk(s))return false;
  if(k.startsWith('demo-duo-loop-'))return true;
  if(k==='demo-duo-fit')return s.stopped.includes(s.benchLoop)&&JSON.stringify(fitDuonetBench(s.benchRows,s.benchLoop))!==JSON.stringify(s.benchRows);
  const m=/^demo-duo-unfit-([12])-([0-9]{1,3})$/.exec(k);
  return Boolean(m&&s.stopped.includes(+m[1])&&s.benchRows.some(r=>r.loop===+m[1]&&r.slot===+m[2]&&r.fitted));
};
function applyDuoBench(s,k){
  if(!benchAllowed(s,k))return s;
  if(k.startsWith('demo-duo-loop-'))return {...s,benchLoop:+k.at(-1),feedback:'FINDR bench target: Loop '+k.at(-1)+'.'};
  if(k==='demo-duo-fit')return {...s,benchRows:fitDuonetBench(s.benchRows,s.benchLoop),feedback:'Demo detector fitted to Loop '+s.benchLoop+'.'};
  const [,loop,slot]=/^demo-duo-unfit-([12])-([0-9]{1,3})$/.exec(k);
  return {...s,benchRows:readDuonetBench(s.benchRows.map(r=>r.loop===+loop&&r.slot===+slot?{...r,fitted:false}:r)),feedback:'Demo detector removed from Loop '+loop+'.'};
}
function duoLoopAction(s,option){
  if(s.dispatch||s.role!=='engineer'||hasWalk(s))return s;
  const loop=s.benchLoop,changed=s.benchRows.some(r=>r.loop===loop&&(r.address===null||!r.fitted));
  if(option===0)return {...s,stopped:[...new Set([...s.stopped,loop])],feedback:'Loop '+loop+' stopped on the FINDR bench.'};
  if(option>2)return {...s,feedback:'Reference only. The FINDR bench does not configure equipment.'};
  if(!s.stopped.includes(loop))return {...s,feedback:'Stop Loop '+loop+' on the FINDR bench first.'};
  if(option===1)return changed?{...s,feedback:'Fast Init is for an unchanged loop. Staged device changes are still present.'}:{...s,stopped:s.stopped.filter(n=>n!==loop),feedback:'Loop '+loop+' restarted; the practice map was not changed.'};
  const rows=stdInitDuonetBench(s.benchRows,loop),numbers=numbersForDuonet(rows,loop,s.spare);
  return {...s,benchRows:rows,stopped:s.stopped.filter(n=>n!==loop),initialised:{...s.initialised,[loop]:numbers.mapped},screen:'std-result',cursor:0,feedback:''};
}
const benchRoster=s=>s.dispatch?null:s.benchRows.map(r=>({
  id:r.loop+'-'+r.slot,address:r.address?('L'+r.loop+'A'+r.address):'Loop '+r.loop+' · not addressed',
  name:'Demo ASD detector',status:r.fitted?(r.address?'Found in loop map':'Staged · not in loop map'):'Missing from fitted loop',
  canRemove:r.fitted&&s.stopped.includes(r.loop)&&!hasWalk(s),removeKey:'demo-duo-unfit-'+r.loop+'-'+r.slot,
}));
const dispatchRows=(report,screen)=>{
 if(screen==='active')return report.active;
 if(screen==='all'||screen==='result:local-point:0')return report.entries;
 if(screen==='faults')return report.entries.filter(e=>e.status==='fault');
 if(screen==='panel-events')return report.entries.filter(e=>e.status==='normal');
 return [];
};
const menuFor=state=>state.dispatch&&state.screen==='local-point'?dispatchPoints:menus[state.screen];
const records=state=>state.dispatch?dispatchRows(state.dispatch.report,state.screen).map(e=>e.lines):state.screen==='net-all'?network.map(row=>row.lines):
  state.screen?.startsWith('result:')?selectResult(...resultParts(state.screen).slice(1)):
  state.screen==='schedule'?days:
  state.screen?.startsWith('device-type-')?(deviceRecords[Number(state.screen.slice(12))]||[]):state.screen==='tests'&&hasWalk(state)?state.activeZones.map(zone=>['Zone '+zone+' · '+walkZoneNames[zone],'FINDR '+walkNames[state.walkMode].toLowerCase()+' · '+testStatus(state,zone)]):
  Object.hasOwn(demoReports,state.screen)?(state.scene==='report-sample'?demoReports[state.screen]:[]):
  Object.hasOwn(sampleEvents,state.screen)?sampleEvents[state.screen]:state.screen==='active'?(activeFaults[state.scene]||[]):state.screen==='fires'?[events[1]]:
  state.screen==='faults'?[events[0],events[2]]:state.screen==='all'?[...state.walkEvents,...events,...sampleEvents['user-actions'],...sampleEvents['panel-events']]:events;
function press(state,key){
  if(key==='tick-duo-7'||key==='tick-duo-9'){
    const zone=+key.at(-1);
    if(!state.walkPulses[zone])return state;
    const walkPulses={...state.walkPulses};
    delete walkPulses[zone];
    return {...state,walkPulses,feedback:walkScreen(state)?'Zone '+zone+' reset. Ready for another activation.':state.feedback};
  }
  if(state.screen==='printer-preview'){
    if(key==='esc'){const {printerReturn,printerSample,...base}=state;return {...base,screen:printerReturn};}
    if(key==='demo-duo-paperout'||key==='demo-duo-paperready'){
      const sample=key==='demo-duo-paperout'?'out':'ready';
      return sample===state.printerSample?state:{...state,printerSample:sample};
    }
    return state;
  }
  if(key==='demo-duo-printer')return state.dispatch||hasWalk(state)||['clock','recognition'].includes(state.screen)?state:{...state,screen:'printer-preview',printerReturn:state.screen,printerSample:'ready'};
  if(state.screen==='recognition'){
    if(key==='esc'){const {recognitionReturn,recognitionIndex,...base}=state;return {...base,screen:recognitionReturn};}
    if(key==='up'||key==='down'){
      const i=Math.max(0,Math.min(readoutSamples.length-1,state.recognitionIndex+(key==='down'?1:-1)));
      return i===state.recognitionIndex?state:{...state,recognitionIndex:i};
    }
    return state;
  }
  if(key==='demo-readout-recognition')return state.dispatch||hasWalk(state)||state.screen==='clock'?state:{...state,screen:'recognition',recognitionReturn:state.screen,recognitionIndex:0};
  if(duoBenchAction(key))return applyDuoBench(state,key);
  if(state.dispatch){
    if(Object.hasOwn(demoControls,key)||sceneKeys.has(key))return state;
    if(key.startsWith('practice-role:')&&!['practice-role:supervisor','practice-role:normal'].includes(key))return state;
    if(key==='enter'&&((state.screen==='supervisor'&&state.cursor!==2)||
       (state.screen==='filters'&&![0,1,3].includes(state.cursor))))return {...state,feedback:'Use Current Faults or the All Events, Event Type and Loop/Device logs for this practice site.'};
  }
  if(Object.hasOwn(demoControls,key)){
    if(!demoControls[key](state))return state;
    if(key==='demo-add-spare'||key==='demo-remove-spare'){
      const spare=key==='demo-add-spare';
      return {...state,spare,chosenZones:state.chosenZones.filter(z=>z!==9),walkComplete:false,
        feedback:spare?'Demo detector added to Zone 9 · Loop 2 · Device 4.':'Demo detector removed from Zone 9.'};
    }
    if(key==='duo-zone-7'||key==='duo-zone-9'){
      const zone=+key.at(-1);
      return {...state,chosenZones:state.chosenZones.includes(zone)?state.chosenZones.filter(z=>z!==zone):[...state.chosenZones,zone].sort((a,b)=>a-b),walkComplete:false,feedback:''};
    }
    if(key==='duo-delay-example')return {...state,delayExample:!state.delayExample,walkComplete:false,feedback:''};
    if(key==='duo-start-walk'){
      const activeZones=[...selectedZones(state)];
      return {...state,activeZones,testedZones:[],walkComplete:false,feedback:'',
        walkEvents:addRecord(state,['FINDR test selected',walkNames[state.walkMode]+' · Zones '+activeZones.join(', ')])};
    }
    if(key==='duo-finish-walk'){
      const missed=state.activeZones.filter(z=>!state.testedZones.includes(z));
      const summary=state.testedZones.length+' of '+state.activeZones.length+' tested'+(missed.length?' · Untested: '+missed.join(', '):'');
      return {...state,activeZones:[],chosenZones:[],walkPulses:{},cursor:0,walkComplete:true,feedback:'FINDR '+walkNames[state.walkMode]+' finished. '+summary,
        walkEvents:addRecord(state,['FINDR test finished',summary])};
    }
    const zone=+key.at(-1),pulse=walkPulse(state,zone);
    return {...state,feedback:'',testedZones:state.testedZones.includes(zone)?state.testedZones:[...state.testedZones,zone],
      walkPulses:{...state.walkPulses,[zone]:pulse},
      walkEvents:addRecord(state,['FINDR test activation','Zone '+zone+' · '+demoPoint(zone),walkNames[state.walkMode]+' · '+pulse.sounders,clockText(state.clock)])};
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return {...state,role:role.id,cursor:0,screen:role.id==='normal'?null:role.id,clockDraft:null,feedback:''};
  if(sceneKeys.has(key)&&hasWalk(state))return state;
  if(sceneKeys.has(key))return {...initialState(),scene:key,spare:state.spare,walkEvents:state.walkEvents,benchRows:state.benchRows,benchLoop:state.benchLoop,stopped:state.stopped,initialised:state.initialised,clock:state.clock};
  if(key==='supervisor-demo')return {...state,scene:state.scene==='event-log'?'normal':state.scene,role:'supervisor',screen:'supervisor',cursor:0,feedback:''};
  const screen=state.screen, menu=menuFor(state);
  if(screen==='clock'){
    const home=state.role==='engineer'?{screen:'engineer',cursor:3}:{screen:'supervisor',cursor:4};
    if(key==='esc')return {...state,...home,clockDraft:null,feedback:'Clock edit discarded.'};
    if(key==='left'||key==='right')return {...state,clockField:(state.clockField+(key==='right'?1:4))%5};
    if(key==='up'||key==='down')return {...state,clockDraft:stepClock(state.clockDraft,state.clockField,key==='up'?1:-1)};
    if(key==='enter')return {...state,...home,clock:[...state.clockDraft],clockDraft:null,feedback:'FINDR clock saved: '+clockText(state.clockDraft)};
    return state;
  }
  if(screen==='locate'){
    if(key==='esc')return {...state,screen:'supervisor',cursor:7,feedback:'FINDR locator ended.'};
    if(key==='up'||key==='down')return {...state,cursor:Math.max(0,Math.min(state.cursor+(key==='down'?1:-1),locateFixtures.length-1))};
    return state;
  }
  // Native access cannot be reopened during a test. Keep the supervising
  // menu available when Esc would otherwise strand an active exercise.
  if(key==='esc'&&hasWalk(state)&&walkRole(state)&&screen===state.role){
    return {...state,cursor:state.role==='engineer'?4:5,feedback:walkNames[state.walkMode]+' active. Return to Test Modes to continue or finish before leaving.'};
  }
  if(key==='esc'&&(screen||state.scene==='event-log')){
    const [parent,cursor]=screen?.startsWith('device-type-')?['device-types',Number(screen.slice(12))]:screen?.startsWith('result:')?[resultParts(screen)[1],Number(resultParts(screen)[2])]:(state.role==='engineer'&&screen==='logs'?['engineer',0]:state.role==='engineer'&&screen==='day-night'?['engineer',5]:parents[screen])||[null,0];
    return {...state,role:parent?state.role:'normal',screen:parent,cursor,scene:state.scene==='event-log'?'normal':state.scene,feedback:''};
  }
  if(walkScreen(state)||screen?.startsWith('display-'))return state;
  if(menu){
    const digit=/^digit-([1-9])$/.exec(key);
    if(digit && +digit[1]<=menu.length)return {...state,cursor:+digit[1]-1,feedback:''};
    if(key==='enter'){
      if(screen==='engineer-loop')return duoLoopAction(state,state.cursor);
      if(screen===state.role+'-tests'&&walkRole(state)){
        const walkMode=walkModes[state.cursor];
        if(hasWalk(state)&&state.walkMode!==walkMode)
          return {...state,feedback:'Finish '+walkNames[state.walkMode]+' before changing test mode.'};
        return {...state,walkMode,screen:walkMode+'-'+state.role,cursor:0,feedback:'',
          ...(walkMode!==state.walkMode?{chosenZones:[],walkComplete:false,delayExample:false}:{})};
      }
      const destinations={
        user:{1:'display-user'}, supervisor:{1:'display-supervisor',2:'logs',4:'clock',5:'supervisor-tests',6:'day-night',7:'locate'}, 'day-night':{3:'schedule'}, engineer:{0:'logs',1:'display-engineer',3:'clock',4:'engineer-tests',5:'day-night',6:'engineer-controls'},'engineer-controls':{0:'engineer-loop',1:'engineer-attrs'},'engineer-attrs':{5:'programmed-report',6:'initialised-report'}, logs:{0:'warnings',1:'active',2:'disabled',3:'tests',4:'filters'},
        filters:{0:'all',1:'types',2:'device-types',3:'local-point',4:'local-date',5:'network'}, network:{0:'net-all',1:'net-type',2:'net-panel',3:'net-date'}, 'device-types':Object.fromEntries(deviceTypes.map((_,i)=>[i,deviceId(i)])), types:{0:'user-actions',1:'panel-events',2:'fires',3:'faults'},
      };
      const next=(Object.hasOwn(localFilters,screen)||Object.hasOwn(networkFilters,screen))?resultKey(screen,state.cursor):destinations[screen]?.[state.cursor];
      return next?{...state,screen:next,cursor:0,feedback:'',...(next==='clock'?{clockDraft:[...state.clock],clockField:0}:{})}:{...state,feedback:'This option is shown for recognition only.'};
    }
    if(key!=='up'&&key!=='down')return state;
  }else if(!(screen||state.scene==='event-log')||!['up','down'].includes(key))return state;
  const count=menu?.length??records(state).length;
  const cursor=Math.max(0,Math.min(count-1,state.cursor+(key==='down'?1:-1)));
  return cursor===state.cursor?state:{...state,cursor,feedback:''};
}
function status(title,lines,active,flashing=[]){
  return {
    title,lines,
    indicators:lamps.map(([label,color])=>({label,color,active:active.includes(label),...(flashing.includes(label)?{pattern:'flashing'}:{})})),
    note:'Illustrative screen and fictional sample data. A flashing label describes the documented lamp state; the training display is not the physical panel.',
  };
}
function scenario(state){
  switch(state?.scene){
    case 'report-sample':
      return status('Sample reports available',['Warnings, disablements and tests are preloaded example records.','Use Supervisor → View Logs to inspect them.'],['POWER','DISABLED','TEST']);
    case 'zone-fire':
      return status('Sample fire indication',['Zone 7 · Sample office','FIRE is steady red. Zone 7 flashes red in this example.'],['POWER','FIRE','Zone 7'],['Zone 7']);
    case 'loop-fault':
      return status('Sample loop fault',['Loop 1 · Training device fault','FAULT is steady yellow. LOOP flashes yellow.'],['POWER','FAULT','LOOP'],['LOOP']);
    case 'mains-fault':
      return status('Sample mains failure',['Mains supply failed. Standby supply present.','POWER FAULT flashes yellow. POWER stays green while the panel is still supplied.'],['POWER','FAULT','POWER FAULT'],['POWER FAULT']);
    case 'battery-fault':
      return status('Sample standby supply fault',['Battery supply or charger fault. Mains supply present.','POWER FAULT is steady yellow in this example.'],['POWER','FAULT','POWER FAULT']);
    case 'event-log': {
      const cursor=Number.isInteger(state.cursor)&&events[state.cursor]?state.cursor:0;
      return {title:'Sample event log',lines:['Entry '+(cursor+1)+' of '+events.length,...events[cursor]],
        note:'FINDR opens the sample list directly. Use the documented Up and Down controls to scroll the fictional records. It does not simulate the full panel menu or connect to equipment.'};
    }
    default:
      return status('Normal indications',['POWER steady green.','This shows panel power is present from mains or standby batteries.'],['POWER']);
  }
}
function renderView(state){
  if(state.screen==='printer-preview'){
    const v=renderView({...state,screen:state.printerReturn});
    return {...v,printerPreview:{paperOut:state.printerSample==='out',rows:state.printerSample==='out'?[]:[events[2],events[1],events[0]]},
      note:'FINDR optional factory-fitted printer sample. Local events only, with a fictional configured event selection. The separate printer lamp indicates simulated paper-out. Neither a panel setting nor a real printer is accessed. Esc returns.'};
  }
  if(state.screen==='recognition'){
    const [sample,lines,active,flashing]=readoutSamples[state.recognitionIndex];
    return {title:lines.length?sample:'Normal indications',lines:lines.length?lines:['DUONET · fictional normal display'],
      indicators:displayLamps.filter(([label])=>!label.startsWith('Zone ')).map(([label,color])=>({label,color,active:label==='POWER'||active.includes(label)||label==='CONTROLS ENABLED'&&state.role!=='normal',...(flashing.includes(label)||label==='CONTROLS ENABLED'&&state.role==='supervisor'?{pattern:'flashing'}:{})})),
      recognition:{index:state.recognitionIndex+1,total:readoutSamples.length,label:sample},accessLabel:{normal:'NORM',user:'USER',supervisor:'SUPR',engineer:'ENG'}[state.role],
      note:'FINDR recorded status sample '+(state.recognitionIndex+1)+'/'+readoutSamples.length+' · '+sample+'. Not an operation or actual diagnosis. '+(lines.length?'Compare the steady or marked flashing lamps.':'The technical alarm lamp is represented without an LCD event.')+' Up/Down browse samples; Esc returns exactly to your previous screen.'};
  }

  const site=state.dispatch?.report;
  const base=site?(site.fault?status('Dispatch · current fault',[dispatchPoints[0]+' · Loading door detector','Simulated detector fault'],['POWER','FAULT','LOOP'],['LOOP']):
    status('Dispatch · normal',['No current faults','Fictional Duonet panel'],['POWER'])):scenario(state), menu=menuFor(state);
  if(hasWalk(state)){
    const active=new Map((base.indicators||[]).map(lamp=>[lamp.label,lamp]));
    const illuminate=(label,color='yellow',flash=false)=>active.set(label,{label,color,active:true,...(flash?{pattern:'flashing'}:{})});
    illuminate('TEST');
    for(const pulse of Object.values(state.walkPulses))if(pulse.panelAlarm){
      illuminate('FIRE','red');illuminate('Zone '+pulse.zone,'red',true);
      if(delayExample(state))illuminate('DELAY');
      else illuminate('ALARMS','yellow',true);
    }
    base.indicators=[...active.values()];
  }
  if(!state.screen){
    if(state.stopped.length)base.indicators=base.indicators.map(l=>['LOOP','DISABLED'].includes(l.label)?{...l,active:true}:l);
    return {...base,lines:[...base.lines,'Demo clock: '+clockText(state.clock)],note:state.feedback||base.note};
  }
  const indicators=[...(base.indicators||[]).map(lamp=>({...lamp})),{label:'CONTROLS ENABLED',active:true,color:'yellow',...(state.role==='user'?{}:{pattern:'flashing'})}];
  if(state.stopped.length)for(const lamp of indicators)if(['LOOP','DISABLED'].includes(lamp.label))lamp.active=true;
  const accessLabel={user:'USER',supervisor:'SUPR',engineer:'ENG'}[state.role]||'NORM';
  if(state.screen==='clock')return {title:'Set Time & Date',lines:[
    'FINDR clock editor · '+clockText(state.clockDraft),
    ...clockFields.map((name,i)=>name+': '+pad(state.clockDraft[i])),
  ],selectedRow:state.clockField+1,indicators,accessLabel,
    note:'FINDR layout: Left/Right selects a field, Up/Down changes it, Enter saves the demo clock, Esc cancels. Historical records remain unchanged.'};
  if(state.screen==='locate')return {title:'Find Device',lines:[
    ...locateFixtures[state.cursor],
    'Demo LED: ON · '+(state.cursor+1)+' of '+locateFixtures.length,
  ],indicators,accessLabel,note:'FINDR-only locator preview. Up/Down browses nearby fictional points; Esc ends the preview. No sounder, I/O output or actual device is operated.'};
  if(state.screen==='std-result'){
    const n=numbersForDuonet(state.benchRows,state.benchLoop,state.spare);
    return {title:'Standard Initialisation',lines:[
      'Loop '+state.benchLoop+' · '+n.mapped+' found',
      n.mapped===n.programmed?'Quantity matches this fixture':'DEVICE QUANTITY MISMATCH',
      'Programmed: '+n.programmed+' · Found: '+n.mapped,
    ],indicators,accessLabel,note:'Fictional practice only. This replaces the selected demo loop map; it does not change OSP programmed data.'};
  }
  if(['programmed-report','initialised-report'].includes(state.screen)){
    const init=state.screen==='initialised-report';
    return {title:init?'Devices in Last Init':'Devices Programmed',
      lines:duonetLoops.map(n=>{
        const counts=numbersForDuonet(state.benchRows,n,state.spare);
        if(init)return 'Loop '+n+' · Last init: '+(state.initialised[n]??'not yet run');
        return 'Loop '+n+' · Programmed: '+counts.programmed+' · Present: '+counts.fitted+' · '+(counts.fitted===counts.programmed?'MATCH':'MISMATCH');
      }),
      indicators,accessLabel,note:init?'Last recorded fictional initialisation counts, not live present totals.':'Compare programmed inventory with currently present fictional detectors. No configuration is sent or downloaded.'};
  }
  if(state.screen.startsWith('display-'))return {title:'Test Display',displayTest:true,
    lines:['LCD black-fill sample · all fascia lamps on','Esc returns · no sound or equipment'],
    indicators:displayLamps.map(([label,color])=>({label,color,active:true})),accessLabel,
    note:'The manual describes a panel buzzer as part of Test Display. FINDR makes no sound and connects to no equipment.'};
  if(state.screen==='schedule')return {title:'View Day / Night settings',
    lines:[days[state.cursor],state.cursor<5?'Sample start 08:00 · Finish 18:00':'Sample start 10:00 · Finish 16:00'],
    indicators,accessLabel,note:'Use ↑ / ↓ to read another fictional day. Esc returns to the menu. This screen cannot edit or override anything.'};
  const titles={'local-point':'By Loop No – Device No','local-date':'By Date',
    network:'Network Events','net-all':'Network Events · All Events','net-panel':'Network Events · By Panel',
    'net-date':'Network Events · By Date','net-type':'Network Events · By Event Type',
    'day-night':'Day / Night Mode',user:'User menu',engineer:'Engineer menu','engineer-controls':'Engineer Controls','engineer-loop':'Loop Controls','engineer-attrs':'View / Edit Attributes','supervisor-tests':'Test Modes','engineer-tests':'Test Modes',supervisor:'Supervisor menu',logs:'View Logs',filters:'Event Logs',types:'By Event Type','device-types':'By Device Type',
    warnings:'Current Warnings',active:'Current Faults',disabled:'Current Disablements',tests:'Current Tests',all:'All Events',
    'user-actions':'User Action','panel-events':'Panel Event',fires:'Fire Event',faults:'Fault Event'};
  if(walkScreen(state)){
    const active=hasWalk(state),system=state.walkMode==='system';
    const lines=active?state.activeZones.map(zone=>'Zone '+zone+' · '+testStatus(state,zone)):
      state.walkComplete?[state.scene==='report-sample'?'Practice finished · sample tests remain':'Practice finished · TEST cleared',state.walkEvents[0][1]]:
      system?['All sample zones · '+availableZones(state).join(', '),state.delayExample?'Assigned sounders delayed 120 s':'Assigned sounders immediate']:
      availableZones(state).map(zone=>'Zone '+zone+' · '+(state.chosenZones.includes(zone)?'Selected':'Not selected'));
    const pulses=Object.values(state.walkPulses);
    const effect=pulses.map(p=>'Zone '+p.zone+' LED on · '+p.sounders+' · '+(p.panelAlarm?'Panel fire':'No panel alarm')+' · Reset ~'+p.seconds+' s').join(' / ');
    return {title:'FINDR · '+walkNames[state.walkMode]+' practice',indicators,accessLabel,lines,
      note:effect||state.feedback||(active?'Trigger a sample detector. You can test it again after automatic reset. Sounder indications are visual only.':
        state.stopped.length?'A sample loop is stopped. Complete loop initialisation before testing.':
        system?'Start the full exercise. Compare immediate response with a 120-second delay that outlasts the test. No audio or hardware.':
        'Select zones below and start. The FINDR controls represent this exercise. No sound or equipment is operated.')};
  }
  if(menu){
    return {title:titles[state.screen],lines:menu.map((label,i)=>(i+1)+'. '+label),selectedRow:state.cursor,
      current:menu[state.cursor],indicators,accessLabel,note:state.feedback||
        'Use ↑ / ↓ or the option number to highlight a choice, then Enter. Esc returns.'};
  }
  const entries=records(state);
  return {title:state.screen.startsWith('device-type-')?deviceTypes[Number(state.screen.slice(12))]:state.screen.startsWith('result:')?(state.dispatch&&state.screen.startsWith('result:local-point:')?dispatchPoints[Number(resultParts(state.screen)[2])]:resultLabel(...resultParts(state.screen).slice(1))):titles[state.screen],lines:entries.length?['Entry '+(state.cursor+1)+' of '+entries.length,...entries[state.cursor]]:
    [(emptyReports[state.screen]||'No matching records')+' in this sample.'],indicators,accessLabel,
    note:state.screen==='tests'&&state.feedback?state.feedback:'Use ↑ / ↓ to browse fictional records. Esc returns to the selected menu option.'};
}
function view(state){
 const v=renderView(state),normal=state.role==='normal',recognition=state.screen==='recognition',visible=state.screen==='printer-preview'?state.printerReturn:state.screen;
 if(hasWalk(state)&&!walkScreen(state)&&!state.feedback){
   if(state.screen==='tests')v.note='Use ↑ / ↓ to review zones. Finish here or in '+walkNames[state.walkMode]+'.';
   else if(!state.screen||state.screen===state.role)v.note=(state.walkMode==='silent'?'Silent test':walkNames[state.walkMode])+' active. Return to Supervisor or Engineer → Test Modes → '+walkNames[state.walkMode]+' to continue or finish.';
 }
 return {...v,windowInfo:{clock:clockText(state.clock),prompt:recognition?'↑ / ↓ recorded status sample · Esc return':normal?'FINDR fictional panel · local practice only':Number.isInteger(v.selectedRow)?'↑ / ↓ highlight · Enter select · Esc back':'↑ / ↓ review · Esc return',
   network:visible?.startsWith('net-')||visible?.startsWith('result:net-')?'FINDR · network history example':''}};
}
function syncDispatch(state,value){
  if(!state.dispatch)return state;
  const journal=dispatchSnapshot(value),report=dispatchReport(journal);
  const prior=dispatchRows(state.dispatch.report,state.screen)[state.cursor]?.id;
  const next={...state,dispatch:{...state.dispatch,journal,report}};
  if(!menuFor(state))next.cursor=state.cursor>0?Math.max(0,dispatchRows(report,state.screen).findIndex(e=>e.id===prior)):0;
  return next;
}
const practiceSite={
  key:dispatchKey,title:'Dispatch · fictional Duonet V3',
  description:'Trace a loading door detector fault through Current Faults and the local Loop/Device history.',
  openLabel:'Open Dispatch practice site',faultLabel:'Simulate Loading Door detector fault',restoreLabel:'Restore Loading Door detector',
  snapshot:dispatchSnapshot,active:s=>Boolean(s.dispatch),faulted:s=>s.dispatch?.journal.status==='fault',
  open:(bench,journal)=>syncDispatch({...initialState(),dispatch:{bench,report:dispatchReport(journal)}},journal),
  close:s=>s.dispatch?.bench??s,sync:syncDispatch,
  change:(_,latest)=>changeDispatch(latest,latest.status==='fault'?'normal':'fault'),
};
export const trainer={
  id:'fike-duonet',menuMapId:'fike-duonet',title:'Fike Duonet',category:'Fire',
  scope:'Fike Duonet V3 main-panel trainer (26-0810 Issue 5). Manual-based front, reversible screen/lamp exercise, visual silent, local audible and system test practice, loop fitting and standard initialisation, and reports using fictional data. Not a Quadnet or repeater.',
  fascia:'fike-duonet',
  image:'fike-duonet.webp',packId:'fike-fire',
  source:{title:'Fike Duonet Control Panel User Guide · 26-0810 Issue 5',url},
  practiceSite,
  controlAvailable:(s,key)=>sceneKeys.has(key)?!s.dispatch&&!hasWalk(s):key==='demo-duo-printer'?!s.dispatch&&!hasWalk(s)&&!['clock','recognition','printer-preview'].includes(s.screen):key==='demo-duo-paperout'?s.screen==='printer-preview'&&s.printerSample==='ready':key==='demo-duo-paperready'?s.screen==='printer-preview'&&s.printerSample==='out':key==='demo-readout-recognition'?!s.dispatch&&!hasWalk(s)&&!['clock','recognition','printer-preview'].includes(s.screen):s.dispatch?key==='supervisor-demo':duoBenchAction(key)?benchAllowed(s,key):!Object.hasOwn(demoControls,key)||Boolean(demoControls[key](s)),
  controls:[
    {id:'up',label:'↑ Up'}, {id:'down',label:'↓ Down'}, {id:'left',label:'← Left'}, {id:'right',label:'→ Right'}, {id:'enter',label:'Enter'}, {id:'esc',label:'Esc'},
    ...Array.from({length:9},(_,i)=>({id:'digit-'+(i+1),label:String(i+1)})),
    {id:'demo-add-spare',label:'Add demo detector · Zone 9',demo:true},
    {id:'demo-duo-loop-1',label:'Target Loop 1',demo:true},
    {id:'demo-duo-loop-2',label:'Target Loop 2',demo:true},
    {id:'demo-duo-fit',label:'Fit demo detector to target loop',demo:true},
    {id:'demo-remove-spare',label:'Remove demo detector · Zone 9',demo:true},
    {id:'duo-zone-7',label:'Toggle demo Zone 7',demo:true},
    {id:'duo-zone-9',label:'Toggle demo Zone 9',demo:true},
    {id:'duo-delay-example',label:'Switch sample sounder delay · immediate / 120 s',demo:true},
    {id:'duo-start-walk',label:'Start FINDR test',demo:true},
    {id:'duo-test-7',label:'Trigger demo detector · Zone 7',demo:true},
    {id:'duo-test-9',label:'Trigger demo detector · Zone 9',demo:true},
    {id:'duo-finish-walk',label:'Finish FINDR test',demo:true},
    {id:'supervisor-demo',label:'Open Supervisor demo',demo:true},
    {id:'report-sample',label:'Load sample status reports',demo:true},
    {id:'demo-readout-recognition',label:'Compare recorded system indications',demo:true},
    {id:'demo-duo-printer',label:'Open optional factory printer sample',demo:true},
    {id:'demo-duo-paperout',label:'Compare recorded paper-out indicator',demo:true},
    {id:'demo-duo-paperready',label:'Return to printed local record sample',demo:true},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'zone-fire',label:'Show zone fire indication',demo:true},
    {id:'loop-fault',label:'Show loop fault',demo:true},
    {id:'mains-fault',label:'Show mains failure',demo:true},
    {id:'battery-fault',label:'Show battery or charger fault',demo:true},
    {id:'event-log',label:'Open sample event log',demo:true},
  ],
  workflows:[
    {mapNode:'engineer-view-logs',label:'Browse fictional Engineer status logs',description:'The separate Engineer practice menu opens read-only warnings, faults, tests and history. Escape returns to the originating role.',pdfPage:40,sourceUrl:'https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/26-0809_Duonet_Control_Panel_Engineering_and_Comissioning_Manual.pdf#page=40'},
    {mapNode:'engineer-programmed-count',label:'Compare fictional programmed and present point totals',description:'Read the comparison for both fictional loops, alongside the separate last-initialisation count. No hardware settings are changed.',pdfPage:44,sourceUrl:'https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/26-0809_Duonet_Control_Panel_Engineering_and_Comissioning_Manual.pdf#page=44'},
    {label:'Learn a changed fictional loop',description:'Use the FINDR bench to compare a stopped loop, Fit or Unfit, Fast Init on a changed loop, and Std Init. Compare the found total with the unchanged programmed total. Nothing is sent to equipment.',pdfPage:42,sourceUrl:'https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/26-0809_Duonet_Control_Panel_Engineering_and_Comissioning_Manual.pdf#page=42'},
    {mapNode:'test-display',label:'Check the simulated screen and lamps',description:'Open User or Supervisor and enter Test Display. Inspect the black-fill sample and lit fascia, then press Esc to restore the same menu without affecting the sample scenario. No sound is played.',pdfPage:13},
    {mapNode:'network-events',label:'Review fictional network history',description:'From Supervisor → View Logs → Event Logs → Network Events, compare All Events with By Event Type, By Panel or By Date. Results are fictional and local to FINDR.',pdfPage:14},
    {mapNode:'view-day-night-settings',label:'Read fictional Day / Night hours',description:'Open Supervisor → Day / Night Mode → View Day / Night settings. Browse days with ↑ / ↓. No times or mode settings can be changed.',pdfPage:17},
    {mapNode:'view-logs',label:'Browse all four current logs',description:'Load the sample reports and open Supervisor → View Logs. Warnings, Faults, Disablements and Tests each have their own read-only list. The Tests list also shows active FINDR silent test zones without starting a test.',pdfPage:15},
    {mapNode:'find-device',label:'Locate a fictional detector',description:'Browse the three fictional points and see the simulated locator indication. Escape ends the preview; no outputs or sound are operated.',pdfPage:17},
    {mapNode:'set-clock',label:'Adjust a fictional panel clock',description:'Select and adjust fields, save or cancel. The manual documents the clock function, not the editor layout; this editor is labelled FINDR.',pdfPage:16},
    {mapNode:'local-test',label:'Compare local sound and panel response',description:'Open Local Audible Test. Select one or more fictional zones and start. Trigger the sample detector. The display shows a device LED and local sounder indication for about five seconds, with no panel fire. Repeat and check the log.',pdfPage:16},
    {mapNode:'system-test',label:'Test the sample system and compare delays',description:'System Test covers all sample zones. Trigger a detector to see fire and assigned sounder indications until the ten-second reset. Finish, switch to the 120-second delay example and retest. The device resets before those sounders respond.',pdfPage:16},
    {mapNode:'silent-test',label:'Run a fictional Silent Test',description:'Open Test Modes → Silent Test and use the FINDR-labelled controls below the panel to select, start, trigger and finish. Add the optional Zone 9 demo detector to practise with two zones. Review active zones in Current Tests. Finish there or in Silent Test. All Events records activations and any untested zones. The sample detector resets after about five seconds.',pdfPage:16},
    {mapNode:'by-device-type',label:'Filter sample history by device type',description:'Under Supervisor → View Logs → Event Logs, choose By Device Type. Select a category and read the fictional sample or the empty result. Escape returns to the selected category.',pdfPage:14},
    {mapNode:'printer-readout',label:'Review an optional factory-fitted printer sample',description:'Open the separate FINDR factory-printer sample. The illustrative paper lists pre-existing local events only; compare the recorded paper-out lamp and return with Esc. No physical printer, printing, feed or installation is performed.',pdfPage:18},
    {mapNode:'screen-windows',label:'Identify the four LCD display areas',description:'The control-panel header, active display, prompt and network areas are separated on the FINDR fascia. Demo prompt and network history labels are original training text.',pdfPage:8},
    {mapNode:'processor-message',label:'Recognise the recorded system-fault indication',description:'Open Compare recorded system indications. Use Up/Down to compare pre-existing fictional status samples and Esc to restore your exact screen; no equipment condition is changed.',pdfPage:19},
    {mapNode:'system-leds',label:'Compare steady and flashing status indicators',description:'Browse the independent prerecorded status samples with Up/Down. Inspect the lamp states without operating any controls. The technical-alarm sample has no LCD event.',pdfPage:20},
    {label:'Identify the Duonet front panel',description:'Find the display, general and numbered zone indications, and direction controls on the Duonet fascia.',pdfPage:8},
    {label:'Read a sample zone fire indication',description:'Compare the steady general fire lamp and the flashing numbered red zone lamp.',pdfPage:19},
    {label:'Recognise a sample loop or device fault',description:'Find the blinking loop indicator alongside general fault.',pdfPage:19},
    {label:'Compare mains and standby supply faults',description:'Notice the flashing or steady yellow Power Fault state in the two fictional examples.',pdfPage:19},
        {label:'View Current Faults',description:'Load a sample fault, open Supervisor demo, then choose View Logs → Current Faults.',pdfPage:15},
    {label:'Browse and filter Event Logs',description:'Open Supervisor demo → View Logs → Event Logs. Choose All Events or filter by User Action, Panel Event, Fire Event or Fault Event; browse with ↑ / ↓.',pdfPage:14},
  ],
  roles,initialState,press,view,
  benchRoster,
  labelDirectory:s=>directory('fike-duonet',[
    {id:'point-1-2',loop:1,address:2,type:'Detector',room:'Reception'},
    {id:'point-1-9',loop:1,address:9,type:'Detector',room:'Office'},{id:'point-2-3',loop:2,address:3,type:'Manual call point',room:'Corridor'},
    ...(s.spare?[{id:'point-2-4',loop:2,address:4,zone:9,type:'Detector'}]:[]),
    ...s.benchRows.map(p=>({id:'bench-'+p.loop+'-'+p.slot,loop:p.loop,address:p.address,type:'Detector',status:p.address?p.fitted?'Found':'Missing':'Staged'}))
  ],{title:'Fike Duonet',note:'FINDR labels for the exercise. Staged detectors have no panel address.'}),
  benchHint:'The original Zone 9 walk-test spare is separate. Choose a FINDR target loop, stop it in the Engineer practice menu, fit or remove detectors here, then use Std Init to replace the fictional loop map. Programmed counts stay separate.',
  benchInfo:s=>s.dispatch?'':'Target: Loop '+s.benchLoop+' · '+(s.stopped.includes(s.benchLoop)?'Stopped':'Running')+' · '+numbersForDuonet(s.benchRows,s.benchLoop,s.spare).fitted+' fitted',
  savedPractice:{
    key:'findr-duonet-v3-device-bench-v1',atomic:true,benchMutation:(key,state)=>duoBenchAction(key)||['demo-add-spare','demo-remove-spare'].includes(key)||key==='enter'&&state.screen==='engineer-loop',
    snapshot:s=>{const b=s.dispatch?.bench??s;return {v:1,rows:readDuonetBench(b.benchRows),spare:b.spare===true,initialised:b.initialised};},
    restore:r=>({...initialState(),spare:r?.v===1&&r.spare===true,benchRows:readDuonetBench(r?.v===1?r.rows:[]),initialised:Object.fromEntries(duonetLoops.filter(n=>Number.isInteger(r?.initialised?.[n])&&r.initialised[n]>=0&&r.initialised[n]<=200).map(n=>[n,r.initialised[n]]))}),
  },
  reset:s=>s.dispatch?s:{...initialState(),spare:s.spare,benchRows:s.benchRows,initialised:s.initialised},
};
