// Morley-IAS DX ConneXion User Manual 996-202-600-3, Rev. 03 (November 2015).
// Displays and inputs are fictional. No live access or configuration is modeled.
const productManual='https://www.hls-czech.com/~/media/ePresence/Extranet/HLS-Product-DOCUMENTATION/SHARED%20Documentation/Morley/Morley%20IAS/DXC%20Series/Control%20Panels-DXc%20Series--996-203-600-4%20Product%20Manual_TR';
const demoFaults = [
  {time:'10:42', zone:'1', location:'Demo east lobby', device:'OPT · L1 A008'},
  {time:'11:16', zone:'3', location:'Demo workshop', device:'MLT · L1 A021'},
];
const archivedEvents = [
  {time:'09:52',name:'Device level fault cleared',location:'Demo store · Zone 2'},
  {time:'09:20',name:'Device level fault',location:'Demo store · Zone 2'},
];
const recordedFire=[
 {time:'10:11',zone:1,zoneText:'Demo entrance',device:'OPT · L1 A008',location:'Demo east lobby'},
 {time:'10:14',zone:3,zoneText:'Demo workshop',device:'MLT · L1 A021',location:'Demo workshop'},
];
const supplyExamples=['NO MAINS SUPPLY','BATTERY LOW','BATTERY DISCHARGED','BATTERY MISSING','CHARGER FAILURE'];
const supplyActive=s=>Number.isInteger(s.supplyExample);
const faultCount=s=>s.fault?2:supplyActive(s)?1:0;
const eventLog = state => state.fireExample?[...recordedFire].reverse().map(f=>({...f,name:'Fictional fire record'})).concat(archivedEvents):supplyActive(state)?[{time:'11:24',name:supplyExamples[state.supplyExample],location:'Demo panel · Power supply'},...archivedEvents]:state.fault ? [
  ...[...demoFaults].reverse().map(fault=>({...fault,name:'Device level fault'})),
  ...archivedEvents,
] : archivedEvents;

// Revision 03, PDF pp. 6–7, 10, 13, 18 and 25–27; one-loop DXc1.
const lampLabels = ['Fire','Buzzer muted','Sounders silenced','Power','Fault','System fault',
  'Sounder fault','Supply fault','Disablement','Delayed mode','Sounders disabled','Test'];
const units = [
  {code:'S008',label:'Demo east lobby',zone:1,level:'30%',type:'OPT'},
  {code:'S012',label:'Demo store',zone:2,level:'33%',type:'OPT'},
  {code:'S021',label:'Demo workshop',zone:3,level:'27%',type:'MLT'},
  {code:'S023',label:'Demo stair lobby',zone:3,level:'32%',type:'OPT'},
];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const commission=['1: General Options','2: Loop','3: Local Inputs','4: Local Outputs','5: Zone Text','6: Logic',
  '7: Detection Modes','8: 7 Day Timers','9: Panel','0: Exit Commission'];
const learnLoop=['1: Edit Devices','2: Learn'];
const tests=['1: LEDs','2: LCD','3: Buzzer','4: Zones'];
const testStates=['NOT IN TEST','IN TEST - NO SNDRS'];
const spareUnit={code:'S024',label:'Fictional spare detector',zone:2,level:'30%',type:'OPT'};
const unitList=s=>s.learned?[...units,spareUnit]:units;
const controlAvailable=(s,key)=>key==='demo-detector'?s.screen==='zone-test'&&s.testedZones.length>0:
  key==='demo-spare'?s.role==='al3'&&s.screen==='loop-menu':true;
const actions = ['1: Run Test','2: Set Clock','3: Disable/Enable','4: View','5: Detection Mode','6: Pattern Delays','7: Commission (L3)'];
const viewMenu = ['1: Devices','2: Log','3: Faults','4: Disabled','5: Service Info','6: Alarm Count','7: Voltages','8: System Info'];
const statusMenu = s=>['1: Fires ('+(s.fireExample?recordedFire.length:0)+')','2: Faults ('+faultCount(s)+')','3: Disabled ('+(s.disabledExample?1:0)+')','4: In Test ('+s.testedZones.length+')','5: Actions'];
const arrow = new Set(['up','down','left','right']);
const num = key => key==='two'?2:key==='three'?3:/^digit-[0-9]$/.test(key)?+key.slice(-1):null;

function initialState(role='al2') {
  return {role,learned:false,spareOnLoop:false,testedZones:[],struck:false,testFirst:1,testLast:1,testField:0,testPick:0,screen:'status',fault:false,cursor:0,choice:0,fromView:'actions',viewIndex:0,
    statusIndex:0,actionsIndex:0,reference:false};
}

function gridFor(state) {
  if (state.screen==='panel-menu') return [statusMenu(state),'statusIndex','Status menu'];
  if (state.screen==='actions') return [actions,'actionsIndex','Actions'];
  if(state.screen==='run-test')return [tests,'choice','Run Test'];
  if(state.screen==='commission')return [commission,'choice','Commission'];
  if(state.screen==='loop-menu')return [learnLoop,'choice','Loop'];
  if (state.screen==='view') return [viewMenu,'choice','View Menu'];
  return null;
}
// Fictional readings in the manual's screen order, not its table order.
const voltageRows=Object.freeze(['DC VOLT: 24.1 V','CHARGER: 27.1 V','BATTERY VOLTS: 25.6 V',
  'Earth (analogue): 267 counts','Sounder 1 (analogue): 183 counts','Sounder 2 (analogue): 192 counts',
  'Monitored input 1: 253 counts','Monitored input 2: 245 counts','Battery wiring: 364 mΩ']);
const voltageWindow=5;
const detailSources = ['devices','log','faults','alarm-count','disabled','voltages','system-info'];
const toView = state => ({...state,screen:'view',choice:state.viewIndex,reference:false});

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&state.fireExample&&state.role!==role.id)return {...state,role:role.id,screen:'panel-menu',statusIndex:0,reference:false,overlay:false};
  if(role&&state.role!==role.id)return {...state,role:role.id,screen:role.id==='al3'?'commission':role.id==='al2'?'actions':'panel-menu',choice:0,actionsIndex:0,statusIndex:0,reference:false};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-spare')return {...state,spareOnLoop:!state.spareOnLoop,learnNotice:''};
  if (key==='demo-normal') return {...initialState(state.role),learned:state.learned,spareOnLoop:state.spareOnLoop,testedZones:state.testedZones};
  if (key==='demo-fault') return {...initialState(state.role),learned:state.learned,spareOnLoop:state.spareOnLoop,testedZones:state.testedZones,fault:true,cursor:demoFaults.length-1};
  // Outside-fascia, prerecorded recognition examples; no panel action.
  if(key==='demo-supply-fault'||key==='demo-disabled'||key==='demo-recorded-fire'){
    if(state.testedZones.length||['learn-confirm','zone-test','test-leds','test-lcd'].includes(state.screen))return state;
    return {...initialState(state.role),learned:state.learned,spareOnLoop:state.spareOnLoop,testedZones:state.testedZones,
      ...(key==='demo-disabled'?{disabledExample:true}:key==='demo-recorded-fire'?{fireExample:true,cursor:recordedFire.length-1}:{supplyExample:supplyActive(state)?(state.supplyExample+1)%supplyExamples.length:0})};
  }
  if (key==='open-view') return {...state,screen:'view',fromView:'status',choice:0,reference:false};
  const screen=state.screen,n=num(key);
  if(state.overlay)return key==='back'?{...state,overlay:false}:state;
  if(state.fireExample&&['status','fires'].includes(screen)){
    if(key==='up'||key==='down')return {...state,cursor:Math.max(0,Math.min(recordedFire.length-1,state.cursor+(key==='up'?-1:1)))};
    if(key==='back'||screen==='status'&&key==='select')return {...state,screen:'panel-menu',statusIndex:0};
    return state;
  }
  if(screen==='test-leds'||screen==='test-lcd'){
    const end=screen==='test-leds'?lampLabels.length:3;
    if(key==='back'||(key==='select'&&state.cursor+1>=end))
      return {...state,screen:'run-test',choice:screen==='test-leds'?0:1,cursor:0};
    if(key==='select')return {...state,cursor:state.cursor+1};
    return state;
  }
  if(screen==='voltages'&&(key==='up'||key==='down'||key==='select')){
    const cursor=Math.max(0,Math.min(voltageRows.length-1,state.cursor+(key==='up'?-1:1)));
    const start=state.voltageStart??0;
    const voltageStart=Math.min(cursor,Math.max(start,cursor-voltageWindow+1));
    return {...state,cursor,voltageStart};
  }
  if(screen==='zone-test'){
    if(key==='left'||key==='right')return {...state,testField:Math.max(0,Math.min(2,state.testField+(key==='right'?1:-1)))};
    if(key==='up'||key==='down'){
      if(state.testField===2)return {...state,testPick:state.testPick===0?1:0};
      if(state.testField===0)return {...state,testFirst:state.testFirst===1?2:1};
      if(state.testField===1)return {...state,testLast:state.testLast===1?2:1};
    }
    if(key==='select'){
      const a=Math.min(state.testFirst,state.testLast),b=Math.max(state.testFirst,state.testLast);
      return {...state,testedZones:state.testPick===1?Array.from({length:b-a+1},(_,i)=>a+i):[],testField:0,struck:false};
    }
    if(key==='demo-detector')return {...state,struck:true};
  }
  if(screen==='learn-confirm'&&state.role==='al3'&&key==='select')return {...state,screen:'learn-summary',
    added:Number(state.spareOnLoop&&!state.learned),removed:Number(state.learned&&!state.spareOnLoop),learned:state.spareOnLoop};
  if(screen==='edit-devices'&&state.role==='al3'&&key==='select'&&state.cursor<unitList(state).length)
    return {...state,screen:'edit-device-review'};
  if (key==='back') {
    if(screen==='edit-device-review')return {...state,screen:'edit-devices'};
    if(screen==='learn-confirm')return {...state,screen:'loop-menu',choice:1,learnNotice:'Learn cancelled; stored inventory unchanged. The demo spare stays staged.'};
    if(screen==='zone-test')return {...state,screen:'run-test',choice:3};
    if(screen==='run-test')return {...state,screen:'actions',actionsIndex:0};
    if(['learn-confirm','learn-summary','edit-devices'].includes(screen))return {...state,screen:'loop-menu',choice:screen==='edit-devices'?0:1};
    if(screen==='loop-menu')return {...state,screen:'commission',choice:1};
    if(screen==='commission')return {...state,role:'al1',screen:'panel-menu',statusIndex:0};
    if(screen==='disabled-points'||screen==='disabled'&&state.disabledFrom==='panel-menu')return {...state,screen:'panel-menu',statusIndex:2,cursor:0};
    if(screen==='zone-view')return {...state,screen:'panel-menu',statusIndex:3};
    if (screen==='device') return {...state,screen:'devices'};
    if (detailSources.includes(screen)) return screen==='faults'&&state.faultFrom==='panel-menu'
      ? {...state,screen:'panel-menu'} : toView(state);
    if (screen==='view') return {...state,screen:state.fromView,cursor:state.fireExample?recordedFire.length-1:state.fault?demoFaults.length-1:0,reference:false};
    if (screen==='actions') return {...state,screen:'panel-menu',reference:false};
    if (screen==='panel-menu') return {...state,screen:'status',cursor:state.fireExample?recordedFire.length-1:state.fault?demoFaults.length-1:0,reference:false};
    if (screen==='status'&&faultCount(state)) return {...state,screen:'panel-menu'};
    return state;
  }
  if (screen==='status' && (!state.fault || !['up','down'].includes(key))) {
    return n!==null||arrow.has(key)||key==='select'?{...state,screen:'panel-menu'}:state;
  }
  if(screen==='disabled'&&state.disabledExample&&state.disabledFrom==='panel-menu'&&key==='select')return {...state,screen:'disabled-points',cursor:0};
  if (screen==='devices'&&key==='select') return {...state,screen:'device'};
  if (screen==='devices'&&(key==='right'||key==='left')) {
    // Only one fictional page is populated in this DXc1 snapshot.
    return state;
  }
  const grid=gridFor(state);
  if (grid) {
    const [labels,field]=grid, i=state[field];
    if(arrow.has(key)){
      const next=key==='up'?i-2:key==='down'?i+2:key==='left'&&i%2?i-1:key==='right'&&!(i%2)?i+1:i;
      return next<0||next>=labels.length?state:{...state,[field]:next,reference:false};
    }
    const choice=n!==null?(n===0&&screen==='commission'?9:n-1):i;
    if ((n===null&&key!=='select')||choice<0||choice>=labels.length) return state;
    const s={...state,[field]:choice,reference:false};
    if(screen==='panel-menu'&&choice===0)return state.fireExample?{...s,screen:'fires',cursor:0}:{...s,overlay:true};
    if(screen==='actions'&&state.fireExample&&choice!==3)return {...s,reference:true};
    if(screen==='panel-menu'&&choice===3)return {...s,screen:'zone-view'};
    if(screen==='panel-menu'&&choice===4&&state.role==='al1')return {...s,reference:true};
    if(screen==='actions'&&choice===0&&state.role!=='al1')return {...s,screen:'run-test',choice:0};
    if(screen==='actions'&&choice===6&&state.role==='al3')return {...s,screen:'commission',choice:0};
    if(screen==='commission'&&choice===9)return {...s,screen:'actions',role:'al2'};
    if(screen==='commission'&&choice===1&&state.role==='al3')return {...s,screen:'loop-menu',choice:0};
    if(screen==='loop-menu'&&state.role==='al3')return {...s,screen:choice===0?'edit-devices':'learn-confirm',cursor:0,learnNotice:''};
    if(screen==='run-test'&&[0,1].includes(choice)&&state.role!=='al1')return {...s,screen:choice===0?'test-leds':'test-lcd',cursor:0};
    if(screen==='run-test'&&choice===3&&state.role!=='al1')return {...s,screen:'zone-test',testFirst:1,testLast:1,testField:0,testPick:state.testedZones.length?1:0,struck:false};
    if (screen==='panel-menu'&&choice===4) return {...s,screen:'actions',actionsIndex:0};
    if (screen==='panel-menu'&&choice===2) return {...s,screen:'disabled',cursor:0,disabledFrom:'panel-menu'};
    if (screen==='panel-menu'&&choice===1) return {...s,screen:'faults',cursor:0,faultFrom:'panel-menu'};
    if (screen==='actions'&&choice===3) return {...s,screen:'view',fromView:'actions',choice:0};
    if (screen==='view'){
      const destination={0:'devices',1:'log',2:'faults',3:'disabled',5:'alarm-count',6:'voltages',7:'system-info'}[choice];
      if(destination) return {...s,screen:destination,cursor:0,voltageStart:0,viewIndex:choice,faultFrom:'view',disabledFrom:'view'};
    }
    return {...s,reference:true};
  }
  if (key!=='up'&&key!=='down') return state;
  const length=screen==='disabled-points'?unitList(state).filter(d=>d.zone===3).length:screen==='edit-devices'?units.length+1:screen==='devices'?unitList(state).length:screen==='log'?eventLog(state).length:
    ['status','faults'].includes(screen)&&state.fault?demoFaults.length:0;
  if(!length) return state;
  return {...state,cursor:Math.max(0,Math.min(length-1,state.cursor+(key==='up'?-1:1)))};
}

function view(state) {
  const indicators=lampLabels.map(label=>({label,active:label==='Power'||label==='Fire'&&state.fireExample===true||label==='Fault'&&faultCount(state)>0||label==='Supply fault'&&supplyActive(state)||label==='Disablement'&&state.disabledExample===true||label==='Test'&&state.testedZones.length>0,
    color:label==='Power'?'green':label==='Fire'?'red':'yellow'}));
  if(state.screen==='test-leds'){
    const label=lampLabels[state.cursor];
    return {title:'LED Test',indicators:indicators.map(lamp=>({...lamp,active:lamp.label===label})),
      lines:[label,'Indicator '+(state.cursor+1)+' / '+lampLabels.length],
      note:'Press OK to step the sample lamps or Back to finish. The real test cycles automatically and stops after 60 seconds. Optional zone LEDs are not present on this training fascia.'};
  }
  if(state.screen==='test-lcd'){
    const glyphs=['0123456789012345678901234567890123456789','ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMN','!?#*+%/=:-.!?#*+%/=:-.!?#*+%/=:-.!?#*+%/=:-.'];
    return {title:'LCD Test',indicators,lines:[glyphs[state.cursor],glyphs[state.cursor],glyphs[state.cursor]],
      note:'Static character samples instead of flashing. OK advances the sample; Back finishes. The real test cycles automatically and stops after 60 seconds.'};
  }
  if(state.screen==='voltages'){
    const start=state.voltageStart??0;
    const sample=voltageRows.slice(start,start+voltageWindow);
    return {title:'Voltages',indicators,lines:sample,rows:sample,selectedRow:state.cursor-start,
      note:'Use ▲ / ▼ to browse fictional readings; Back returns to View. Counts are not volts. Battery wiring is resistance (mΩ), not a diagnosis or service limit.'};
  }
  if(state.screen==='system-info')return {title:'System Info',indicators,lines:['PANEL: DXc1 · DEMO','SERIAL: FINDR-DEMO','PART: DXc1 fictional profile'],
    note:'Sample identifiers only. No hardware data is read.'};
  if(state.screen==='zone-test'){
    const rows=['First zone: '+state.testFirst,'Last zone: '+state.testLast,'Enter New Status: '+testStates[state.testPick]];
    const lines=[...rows,state.testedZones.length?'In test: '+state.testedZones.join(', '):'No zones in test',...(state.struck?['Demo detector tested.']:[])];
    return {title:'Zone Test',indicators,lines,rows:lines,selectedRow:state.testField,note:'Left/Right selects a field, Up/Down changes it. OK confirms. NOT IN TEST and OK clears the exercise. Back only leaves the view.'};
  }
  if(state.screen==='zone-view')return {title:'In Test',indicators,lines:[state.testedZones.length?'Zones: '+state.testedZones.join(', '):'No zones in test']};
  if(state.screen==='learn-confirm')return {title:'Learn',indicators,lines:['Loop: 1   Learn devices?','Demo S024: '+(state.spareOnLoop===state.learned?'No inventory change':state.spareOnLoop?'Add staged spare':'Remove staged spare'),'OK:Confirm    ↵:Cancel'],note:'Only the fictional spare can be added or removed in this demo.'};
  if(state.screen==='learn-summary'){
    const list=unitList(state);
    return {title:'Loop',indicators,lines:['Loop: 1  Total: '+list.length,'Added:'+state.added+' Removed:'+state.removed+' Changed:0',
      'OPT:'+list.filter(d=>d.type==='OPT').length+' MLT:'+list.filter(d=>d.type==='MLT').length],
      note:'S024 '+(state.learned?'is stored.':'is not stored.')+' The four baseline devices remain unchanged. Back → Edit Devices verifies the stored list.'};
  }
  if(state.screen==='edit-devices')return {title:'Edit Devices',indicators,lines:[...unitList(state).map(f=>f.code+' '+f.label),
    ...(state.learned?[]:['S024 · Not stored (demo spare)'])],selectedRow:state.cursor,
    note:'Verify the stored inventory only. Use ↑/↓ to highlight a device and OK to read it. No live parameters can be edited.'};
  if(state.screen==='edit-device-review'){
    const f=unitList(state)[state.cursor];
    return {title:'Device record · Read only',indicators,lines:[f.code+' · '+f.label,'Loop 1 · Zone '+f.zone,'Type '+f.type],
      note:'Example of the selected stored device. Back returns to the same row.'};
  }
  const grid=gridFor(state);
  if(grid){
    const [labels,field,title]=grid, matrix=[];
    for(let i=0;i<labels.length;i+=2)matrix.push(labels.slice(i,i+2));
    return {title,indicators,lines:labels,matrix,...(state.overlay?{overlay:'No fires present'}:{}),selected:[Math.floor(state[field]/2),state[field]%2],
      note:state.screen==='loop-menu'?[state.learnNotice,
        'Demo S024: '+(state.spareOnLoop?'staged present':'staged absent')+' · '+(state.learned?'stored':'not stored')+'.',
        'Toggle the demo spare outside the keypad, then use Learn to apply or Edit Devices to verify.'].filter(Boolean).join(' '):
        state.reference?'Recognise this option; it is not interactive in this trainer.':
        'Use the arrow keys and OK, or the matching numbered key. The demo assumes authorised access; no code is entered.'};
  }
  if(state.screen==='devices'){
    const rows=unitList(state).map(unit=>unit.code+' '+unit.type+' · '+unit.level);
    return {title:'Devices · Loop 1',indicators,lines:rows,rows,selectedRow:state.cursor,
      note:'On the single-loop DXc1, Devices opens Loop 1 directly. ▲/▼ moves between demo addresses; OK opens the selected device.'};
  }
  if(state.screen==='device'){
    const unit=unitList(state)[state.cursor];
    return {title:'Device details',indicators,lines:['Loop 1 · Zone '+unit.zone,unit.code+' · '+unit.label,
      'Type '+unit.type+' · Level '+unit.level],note:'All readings are fictional. Exit returns to the same device in the list.'};
  }
  if(state.screen==='log'){
    const list=eventLog(state),entry=list[state.cursor],position=String(state.cursor+1).padStart(3,'0')+'/'+list.length;
    return {title:'Event Log',indicators,lines:[position+'   20-Nov '+entry.time,entry.name,entry.location],
      current:'Entry '+position,note:'Entry 001 is the newest. ▲/▼ review the sample entries. Exit returns to View.'};
  }
  if(state.screen==='alarm-count') return {title:'Alarm Count',indicators,lines:['Current Alarm Count: '+(state.fireExample?1:0)],
    note:'A fictional count of entries into alarm. It cannot be reset in this trainer.'};
  if(state.screen==='disabled-points'){
    const list=unitList(state).filter(d=>d.zone===3),rows=list.map(d=>'L1 A'+d.code.slice(1)+' '+d.type+' '+d.label);
    return {title:'Disabled in Zone 3 · '+(state.cursor+1)+'/'+list.length,indicators,lines:rows,selectedRow:state.cursor,
      note:'Pre-recorded disabled point list only. Exit returns to the Status menu.'};
  }
  if(state.screen==='disabled'&&state.disabledExample){
    const fromStatus=state.disabledFrom==='panel-menu';
    return {title:'Disabled · 1/1',indicators,lines:fromStatus?['FULL Zone 3 Demo workshop']:['Zone 03 · Demo workshop','DISABLE FULL ZONE'],
      selectedRow:fromStatus?0:undefined,note:fromStatus?'Existing fictional full-zone record; OK displays its points. No condition changes.':'Existing fictional zone record only. Exit returns to View.'};
  }
  if(state.screen==='disabled') return {title:'Disabled',indicators,lines:['No disablements in this scenario'],
    note:'This is a read-only status display; nothing is disabled or enabled.'};
  if(state.fireExample&&['status','fires'].includes(state.screen)){
    const first=recordedFire[0],latest=recordedFire[recordedFire.length-1],r=recordedFire[state.cursor]||first;
    return {title:'Fire alarm · #Zones 2',indicators,lines:[
      'First Fire Zone '+first.zone+' '+first.time,'Latest Fire Zone '+latest.zone+' '+latest.time,
      'Fire '+(state.cursor+1)+'/'+recordedFire.length+' at '+r.time,'Zone '+r.zone+' · '+r.zoneText,r.device+' · '+r.location],
      selectedRow:2,note:'Prerecorded fictional alarm view. Up/Down browses points; Back returns to Status. No real alarm or output action.'};
  }
  if(supplyActive(state)&&['status','faults'].includes(state.screen))return {title:state.screen==='faults'?'View Faults':'Fault summary',indicators,
    lines:['Fault 1/1 · 11:24',supplyExamples[state.supplyExample],'Demo panel · Power supply'],
    current:'Fault 1/1',note:'Recorded example with LCD backlight off and both fault indicators lit. Not a real diagnosis; no equipment is read.'};
  if(!state.fault){
    if(state.screen==='faults') return {title:'View Faults',indicators,lines:['No faults present'],
      note:'Exit returns to the previous menu.'};
    return {title:'Status Normal',indicators,lines:['Morley-IAS · DX ConneXion','Training panel   20-Nov 11:30',...(state.disabledExample?['The system has disablements present.']:[])],
      note:'Open the status menu with a direction key, OK or a digit. The display and date are fictional.'};
  }
  const fault=demoFaults[state.cursor],position=(state.cursor+1)+'/'+demoFaults.length;
  return {title:state.screen==='faults'?'View Faults':'Fault summary',indicators,
    lines:['Fault '+position+'  at '+fault.time,'Zone '+fault.zone+' · '+fault.location,fault.device+' · Device level fault'],
    current:'Fault '+position,
    note:state.screen==='faults'?'The fault list starts at the first active fault. ▲/▼ moves between the fictional faults.':
      'The latest active fault appears first. ▲/▼ scrolls; Exit opens the status menu.'};
}

// Real native key paths, anchored to the existing fictional role and fixture.
function guideRoutes(s){
 const op=s.role!=='al1',f=s.fireExample;
 const viewPath='select digit-5 digit-4';
 return [
  op&&!f?['Find the zone walk test','select digit-5 digit-1 digit-4','run test zones detector','zone-test']:null,
  op&&!f?['Run the LED test','select digit-5 digit-1 digit-1','lights lamps indicators','test-leds']:null,
  ['Check for active faults','select two','status faults trouble','faults'],
  f?['Read first recorded fire point','select digit-1','fire zone first latest','fires']:['Check for no active fires','select digit-1','status no fires overlay','panel-menu'],
  f?['Browse the latest recorded fire point','select digit-1 down','fire device alarm latest','fires']:null,
  s.disabledExample?['Inspect existing disabled zone points','select three select','disabled zone points device','disabled-points']:['Check existing disablement status','select three','disabled status','disabled'],
  op?['Read the fictional event log',viewPath+' two','history event log','log']:null,
  op?['Read a fictional device record',viewPath+' digit-1 select','device address loop status','device']:null,
  op?['Read existing disablement report',viewPath+' digit-4','disabled view report','disabled']:null,
  op?['Read fictional alarm count',viewPath+' digit-6','alarm count total','alarm-count']:null,
  op?['Read fictional voltages',viewPath+' digit-7','voltage analogue supply counts','voltages']:null,
  op?['Read fictional system information',viewPath+' digit-8','system info panel serial version','system-info']:null,
 ];
}
const guideInitialState=s=>({...initialState(s.role),learned:s.learned,spareOnLoop:s.spareOnLoop,testedZones:s.testedZones,
 ...(s.fireExample?{fireExample:true,cursor:recordedFire.length-1}:supplyActive(s)?{supplyExample:s.supplyExample}:s.fault?{fault:true,cursor:demoFaults.length-1}:s.disabledExample?{disabledExample:true}:{})});
const guidePosition=s=>[s.fireExample,s.supplyExample,s.disabledExample,s.fault,s.testedZones,s.statusIndex,s.actionsIndex,s.fromView,s.viewIndex,s.faultFrom,s.disabledFrom,s.overlay||false];
export const trainer = {
  id:'morley-dx-connexion',menuMapId:'morley-dx-connexion',title:'Morley-IAS DX ConneXion',category:'Fire',
  scope:'DXc1 single loop · manual Rev. 03, software v1.18 or later · interactive roles, read-only reports, fictional spare and zone test',
  fascia:'morley-dxc1',
  video:{title:'DXc1 front panel overview (J1 Fire Systems)',url:'https://www.youtube.com/watch?v=Tf7P040AG_A&t=2s'},
  image:'morley-ias-dx-connexion.webp',packId:'morley-ias-fire',
  source:{
    title:'Morley-IAS DX ConneXion User Manual · 996-202-600-3 Rev. 03',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-ConneXion-Fire-Control-Panel-User-Guide.pdf',
  },
  roles,controlAvailable,guideRoutes,guideInitialState,guidePosition,
  controls:[
    {id:'demo-detector',label:'Trigger the demo detector',demo:true},
    {id:'demo-spare',label:'Toggle demo spare S024 (stage fit or removal)',demo:true},
    {id:'up',label:'▲ Up'}, {id:'down',label:'▼ Down'}, {id:'select',label:'OK'},
    {id:'left',label:'◀ Left'}, {id:'right',label:'▶ Right'},
    {id:'two',label:'2'}, {id:'three',label:'3'}, {id:'back',label:'↵ Back'},
    ...[0,1,4,5,6,7,8,9].map(n=>({id:'digit-'+n,label:String(n)})),
    {id:'open-view',label:'Open sample View menu',demo:true},
    {id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-supply-fault',label:'Compare recorded supply faults (next example)',demo:true},
    {id:'demo-recorded-fire',label:'Load recorded two-zone fire example',demo:true},
    {id:'demo-disabled',label:'Load existing disabled-zone example',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {mapNode:'commission-loop-learn',label:'Fit or remove the fictional spare',description:'Choose Engineer practice, then Loop. The separate FINDR button stages S024 as present or absent. Open Learn and confirm or cancel. The summary compares added, removed, changed and total counts; the four baseline devices cannot change.',pdfPage:51,sourceUrl:productManual+'#page=51'},
    {mapNode:'commission-loop-edit',label:'Verify the stored loop list',description:'After Learn, go Back to Loop and open Edit Devices. Find the stored S024 or its not-stored marker. OK opens a read-only record for fitted sample devices.',pdfPage:45,sourceUrl:productManual+'#page=45'},
    {mapNode:'led-test',label:'Inspect the fascia lamp sequence',description:'In the fictional authorised role choose Run Test → LEDs. Step each lamp with OK; Back stops the visual demo and restores the scenario lights.',pdfPage:19},
    {mapNode:'lcd-test',label:'Check the LCD character patterns',description:'Choose Run Test → LCD. Use OK to compare static character samples; Back returns to the test menu. The demo never flashes.',pdfPage:19},
    {mapNode:'voltages',label:'Distinguish voltage, analogue counts and wiring resistance',description:'Open View → Voltages. Start at DC Volts, then scroll down to the earth, sounder and monitored input counts. Compare Battery Volts with Battery Wiring (mΩ). These samples are not service limits.',pdfPage:28},
    {mapNode:'system-info',label:'Locate the panel identity readout',description:'View → System Info shows synthetic identifiers; it does not query a real panel.',pdfPage:28},
    {mapNode:'fire-zones',label:'Read first and latest fire zones',description:'Use the separate prerecorded alarm sample. Browse the existing points, then return to Status to inspect the fire count. Nothing is triggered or changed.',pdfPage:12},
    {mapNode:'supply-detail',label:'Recognise a recorded supply fault',description:'Use the separate FINDR recorded-status button to compare the five named fictional power faults. Both lamps and unlit backlight distinguish this sample; review the existing record, without any real diagnostic or repair.',pdfPage:15},
    {mapNode:'disabled-overview',label:'Inspect a recorded unavailable zone',description:'Use the separate FINDR prerecorded example, then read the Status disabled overview and its point list. Exit returns to the menu; no ability to change the condition.',pdfPage:14},
    {label:'Recognise Power and Fault indicators',description:'Compare the green Power lamp and yellow Fault lamp in fictional states.',pdfPage:7},
    {label:'Read the latest fault',description:'Load two sample faults. The latest appears first on the status display; use the arrows to review the other fault.',pdfPage:13},
    {label:'Navigate the physical menu',description:'Open Status, then 5: Actions → 4: View. This fictional trainer starts with operator permission and skips any access prompt.',pdfPage:18},
    {mapNode:'device-detail',label:'Inspect device readings',description:'Open 1: Devices. The DXc1 goes straight to Loop 1; select a demo address to read its type and level.',pdfPage:26},
    {mapNode:'alarm-count',label:'Read alarm count',description:'Open 6: Alarm Count from View. The count is fictional and read-only.',pdfPage:27},
    {mapNode:'zone-test',label:'Start or stop a fictional zone walk test',description:'In Level 2, open 1 Run Test → 4 Zones; set a fictional range, choose IN TEST - NO SNDRS and confirm OK. Choose NOT IN TEST and confirm OK to finish.',pdfPage:20},
    {mapNode:'log',label:'Browse the Event Log',description:'Open the sample View menu and select 2: Log. Entry 001 is the most recent event.',pdfPage:26},
    {mapNode:'faults',label:'Review active faults',description:'Select 3: Faults in the sample View menu. Review current faults or see that no faults are present in the normal scenario.',pdfPage:26},
  ],
  initialState,press,view:s=>({...view(s),lcdBacklight:!supplyActive(s)}),
};
