const url = 'https://www.manualslib.com/manual/1853879/Protec-6100.html';
const engineerUrl='https://www.manualslib.com/manual/1947399/Protec-6100.html';
const logs = {
  'fire-log':[
    ['Device in alarm','12/11/26 15:42:00','Address 018'],
    ['Device in alarm','10/11/26 10:14:03','Address 004'],
  ],
  'general-log':[
    ['Device fault','12/11/26 09:14:08','Address 022'],
    ['Device fault','09/11/26 13:32:00','Address 011'],
  ],
};
const menuItems=[
  ['View Faults','faults'],['View Disablements','disablements'],['Clear System Faults'],['Test Indications','lamp-preview'],
  ['Zone Options','zone-options'],['Disable Options'],['Set Date and Time','clock-edit'],['View Alarm Count','count'],
  ['View Fire Event Log','fire-log'],['View General Event Log','general-log'],['Exit Menu','exit'],
];
const engineerItems=[
  ...menuItems.slice(0,-1).map(([name,target])=>[target==='zone-options'?'Program Zone Options':name,target]),
  ['Log Loop Devices'],['Program Address Data','program-address'],['Exchange Devices'],['Disable a device'],['Device RVAV'],
  ['Edit Device Text'],['Edit Zone Text'],['Clear Fire Event Log'],['Clear General Event Log'],['Display Loop Device Data','device-data'],
  ['Display Diagnostic Data','diagnostic-data'],['Display Panel Details','panel-details'],['Connect to PC Using USB'],['Restart System'],menuItems.at(-1),
];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const menuFor=s=>s.role==='al3'?engineerItems:menuItems;

const defaultClock=Object.freeze({day:12,month:11,year:2026,hour:16,minute:0,second:0});
const clockFields=['day','month','year','hour','minute'];
const clockPad=v=>String(v).padStart(2,'0');
const dateParts=c=>[clockPad(c.day),clockPad(c.month),clockPad(c.year%100)];
const timeParts=c=>[clockPad(c.hour),clockPad(c.minute),clockPad(c.second)];
const bumpClock=(c,field,delta)=>{
 const limit=(year,month)=>new Date(Date.UTC(year,month,0)).getUTCDate();
 const [lo,hi]=({day:[1,limit(c.year,c.month)],month:[1,12],year:[2000,2099],hour:[0,23],minute:[0,59],second:[0,59]})[field];
 const n={...c,[field]:((c[field]-lo+delta+hi-lo+1)%(hi-lo+1))+lo};
 n.day=Math.min(n.day,limit(n.year,n.month));return n;
};
const initialState=(role='al2')=>({role,screen:'normal',cursor:0,condition:'normal',zone:1,field:0,testZone:0,tested:false,allocated:false,detail:0,clock:defaultClock});
const preserve=(s,n)=>({...n,testZone:s.testZone,tested:s.tested,allocated:s.allocated,clock:s.clock});
const controlsAllowed=(s,k)=>k==='demo-clock-cancel'?s.screen==='clock-edit':['preview-loop-success','preview-loop-failed'].includes(k)?s.role==='al3'&&!s.testZone&&s.screen!=='loop-preview':k==='preview-next'||k==='preview-exit'?s.screen==='loop-preview':k==='demo-protec61-detector'?Boolean(s.testZone&&!s.tested):k==='up'||k==='down'?['clock-edit','zone-options','program-address','address-save','faults','disablements','device-data','diagnostic-data','fire-details'].includes(s.screen):['demo-menu','demo-empty','fire-log','general-log'].includes(k)?s.role!=='al1':true;
const scenarios=new Set(['normal','fire','zone-fault','startup-faults','disabled',...Object.keys(logs)]);
const go=(state,screen,cursor=0)=>({...state,screen,cursor});
const wrap=(n,length)=>(n+length)%length;
const liveFault=[['Device fault','12/11/26 09:14:08','Address 022'],['Loop device no reply','12/11/26 10:31:02','Address 017']];
const startupFault=[['Panel reset','12/11/26 09:00:02','Panel status'],['Battery fault','12/11/26 09:00:04','PSU status']];
const faultRecordsFor=s=>s.condition==='startup-faults'?startupFault:s.condition==='zone-fault'?liveFault:[];
const loopPreviewStages=(failed)=>[
 ['RESETTING LOOP',0,0,0,0],
 ['LOGGING LOOP',1,0,0,0],
 ['LOGGING COMPLETE',12,0,0,0],
 ['MAPPING LOOP',12,5,2,1],
 [failed?'MAPPING FAILED':'MAPPING SUCCESS',12,failed?8:12,4,failed?2:4],
];
const liveDisabled=[['Zone disablement','12/11/26 11:20:00','Zone 3'],['Device disablement','12/11/26 11:25:00','Address 009']];
const faultMeta=[['Demo store smoke','Sample store'],['Demo corridor point','Sample corridor']];
const disableMeta=[['Zone 3','Sample store'],['Training reception','Demo reception']];
const loopDeviceRecords=[{addr:'001',type:'OPT HT',serial:'DEMO01',zone:'01',status:'NORMAL',readings:['012 014 013 014 012','045 044 045 046 045','000 000 000 000 000'],missed:'01',group:'01',mode:'office'}, {addr:'022',type:'OPT',serial:'DEMO22',zone:'04',status:'FAULT',readings:['020 020 021 020 021','000 000 000 000 000','000 000 000 000 000'],missed:'04',group:'02',mode:'medium'}];
const spareRecord={addr:'005',type:'MCP',serial:'A005F0',zone:'02',status:'NORMAL',readings:['DEMO · not interpreted'],missed:'DEMO',group:'DEMO',mode:'Not applicable'};
const deviceRecords=s=>s.allocated?[loopDeviceRecords[0],spareRecord,loopDeviceRecords[1]]:loopDeviceRecords;
const reviewAddresses=['001','005','022'];
const reviewPoint=s=>reviewAddresses[s.reviewAddress??1];
const diagScreens=[['PSU DATA','Chg volts  DEMO','Batt volts DEMO','Sample fields only'],['AUXILIARY DATA','Aux 24v  DEMO','Firelink DEMO','Alarm    DEMO'],['LOOP DATA','Lp ol val   DEMO','Missed scans 00004','Seen scans   00100']];
const liveFire=[['Address 018 optical','Zone 2','12/11/26 15:42:00','Demo office zone','Sample office optical'],['Address 024 optical','Zone 7','12/11/26 15:44:01','Demo stair zone','Sample stair optical']];
const reportEntries=(s,screen)=>s.empty?[]:screen==='faults'?faultRecordsFor(s):screen==='disablements'&&s.condition==='disabled'?liveDisabled:screen==='general-log'&&s.condition==='startup-faults'?[...startupFault].reverse():logs[screen]||[];
const titles={'fire-log':'View fire event log','general-log':'View general event log',faults:'View Faults',disablements:'View Disablements',count:'View Alarm Count','fire-details':'Fire detail'};
function press(state,key) {
  // Issue 5 p16: the native detail view returns to the alarm overview after inactivity.
  if(key==='fire-idle-timeout')return state.screen==='fire-details'?{...go(state,'fire'),detail:0}:state;
  if(state.screen==='loop-preview'){
    if(key==='preview-next')return {...state,previewStage:Math.min(state.previewStage+1,4)};
    if(key==='preview-exit'||key==='back'){const {previewReturn,previewStage,previewFailed,...rest}=state;return {...rest,screen:previewReturn};}
    if(!scenarios.has(key)&&!key.startsWith('practice-role:'))return state;
  }
  if(['preview-loop-success','preview-loop-failed'].includes(key))return controlsAllowed(state,key)?
    {...state,screen:'loop-preview',previewReturn:state.screen,previewStage:0,previewFailed:key==='preview-loop-failed'}:state;

  if(state.screen==='lamp-preview'){
   if(key==='tick-lamp')return go(state,'menu');
   if(key.startsWith('practice-role:')||scenarios.has(key)){}else return state;
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al1'?state.condition:'menu',selection:0,direct:false};
  if(key==='demo-protec61-detector')return state.testZone&&!state.tested?{...state,tested:true}:state;
  if(!controlsAllowed(state,key))return state;
  if(key==='demo-clock-cancel')key='back';
  if(scenarios.has(key))return preserve(state,{...initialState(state.role),screen:key,condition:logs[key]?'normal':key});
  if(key==='demo-menu')return {...go(state,'menu'),direct:false,selection:0};
  if(key==='demo-empty')return preserve(state,{...go(initialState(state.role),'menu'),direct:false,selection:0,empty:true});
  if(!['left','right','enter','back','up','down'].includes(key))return state;
  const {screen,cursor}=state;
  const dir=key==='left'?-1:1;
  const move=key==='left'||key==='right';
  if(['normal','disabled','startup-faults','zone-fault'].includes(screen)&&key==='enter'&&state.role!=='al1')return {...go(state,'menu'),selection:0,direct:false};
  if(screen==='menu'){
    const options=menuFor(state);
    if(move) return {...state,selection:wrap(state.selection+dir,options.length)};
    if(key==='back') return go(state,state.condition);
    const dest=options[state.selection][1];
    if(dest==='clock-edit'&&(state.condition==='fire'||state.testZone))return state;
    return dest==='exit'?go(state,state.condition):
      dest?{...go(state,dest),field:0,detail:0,choice:state.allocated,...(dest==='clock-edit'?{clockDraft:{...state.clock},clockField:0}:{}),...(dest==='program-address'?{reviewAddress:1}:{})}:state;
  }
  if(screen==='clock-edit'){
    if(key==='enter'||key==='back'){
     const {clockDraft,clockField,...rest}=state;
     return {...go(rest,'menu'),clock:key==='enter'?clockDraft:state.clock};
    }
    if(move)return {...state,clockField:wrap(state.clockField+dir,clockFields.length)};
    if(key==='up'||key==='down')return {...state,clockDraft:bumpClock(state.clockDraft,clockFields[state.clockField],key==='up'?1:-1)};
    return state;
  }
  if(screen==='device-data'&&state.role==='al3'){
    if(key==='enter'||key==='back')return go(state,'menu');
    if(move)return {...state,cursor:wrap(cursor+dir,deviceRecords(state).length),field:0};
    if(key==='up')return {...state,field:wrap(state.field+1,5)};
    return state; // Down would reset a real counter on source screen 3; intentionally blocked.
  }
  if(screen==='diagnostic-data'&&state.role==='al3'){
    if(key==='enter'||key==='back')return go(state,'menu');
    if(key==='up'||key==='down')return {...state,field:wrap(state.field+(key==='up'?1:-1),3)};
    return state; // Source counter-clearing arrows intentionally blocked.
  }
  if(screen==='panel-details'&&state.role==='al3')return key==='enter'||key==='back'?go(state,'menu'):state;
  if(screen==='faults'&&state.condition==='startup-faults'&&['up','down'].includes(key))return state;
  if(['faults','disablements'].includes(screen)&&['up','down'].includes(key))return {...state,detail:wrap(state.detail+(key==='up'?1:-1),3)};
  if(screen==='zone-options'){
    if(key==='enter'||key==='back')return go(state,'menu');
    if(key==='up'||key==='down')return {...state,field:wrap(state.field+(key==='down'?1:-1),3)};
    if(!move)return state;
    if(state.field===0)return {...state,zone:3-state.zone};
    if(state.field===1||(![0,state.zone].includes(state.testZone)))return state;
    return {...state,testZone:state.testZone?0:state.zone,tested:false};
  }
  if(screen==='program-address'&&state.role==='al3'){
    if(key==='back')return go(state,'menu');
    if(key==='up'||key==='down')return {...state,field:wrap(state.field+(key==='down'?1:-1),10)};
    if(move&&state.field===0)return {...state,reviewAddress:wrap((state.reviewAddress??1)+dir,reviewAddresses.length)};
    if(move&&state.field===1&&reviewPoint(state)==='005')return {...state,choice:!state.choice};
    if(key==='enter'&&reviewPoint(state)==='005'&&state.choice!==state.allocated)return go(state,'address-save');
    if(key==='enter'&&state.choice===state.allocated)return go(state,'menu');
    return state;
  }
  if(screen==='address-save'&&state.role==='al3'){
    if(key==='enter')return {...go(state,state.condition),allocated:state.choice};
    if(move||key==='back'||key==='up'||key==='down')return go(state,'program-address');
    return state;
  }
  if(screen==='fire'&&key==='enter')return {...go(state,'fire-details'),detail:0};
  if(screen==='fire-details'){
    if(key==='enter'||key==='back')return {...go(state,'fire'),detail:0};
    if(key==='up'||key==='down')return {...state,detail:wrap(state.detail+(key==='up'?1:-1),3)};
    if(move)return go(state,screen,wrap(cursor+dir,liveFire.length));
    return state;
  }
  if(!Object.hasOwn(titles,screen))return state;
  if(!move)return state.direct===false?go(state,'menu'):preserve(state,initialState(state.role));
  const entries=reportEntries(state,screen);
  const index=Math.max(0,Math.min(entries.length-1,cursor+(key==='left'?1:-1)));
  return cursor===index?state:go(state,screen,index);
}

function view(state) {
  const {screen,cursor,condition}=state;
  const activeFire=condition==='fire',startupFaultActive=condition==='startup-faults',activeFault=condition==='zone-fault'||startupFaultActive,activeDisabled=condition==='disabled';
  const indicators=[
    {label:'Power',active:true,color:'green'},
    {label:'General Fire',active:activeFire,color:'red'},
    {label:'General Fault',active:activeFault,color:'yellow'},
    ...(startupFaultActive?[{label:'System Fault',active:true,color:'yellow'},{label:'PSU Fault',active:true,color:'yellow'}]:[]),
    {label:'General Test',active:!!state.testZone,color:'yellow'},
    {label:'General Disablement',active:activeDisabled,color:'yellow'},
    ...Array.from({length:16},(_,i)=>{
      const n=i+1;
      const inFire=activeFire&&(n===2||n===7), inFault=condition==='zone-fault'&&n===4;
      return {label:'Zone '+n,active:inFire||inFault||n===state.testZone||(activeDisabled&&n===3),
        ...(inFire?{color:'red',pattern:'flashing'}:inFault?{color:'yellow',pattern:'flashing'}:n===state.testZone||activeDisabled&&n===3?{color:'yellow'}:{})};
    }),
  ];
  const display=(title,lines,note,selectedRow=null,current='')=>({title,lines,note,selectedRow,current,indicators});
  if(screen==='loop-preview'){
    const [label,logged,mapped,isol,closed]=loopPreviewStages(state.previewFailed)[state.previewStage];
    const p=n=>String(n).padStart(3,'0');
    return display('Fictional loop discovery preview',[label,'Logging = '+p(logged)+' (DEMO)','MAPPING = '+p(mapped),'ISOL '+p(isol)+' CLOSED '+p(closed)],
      'Only a manual-step fictional display preview. Actual loop logging can interrupt fire detection and is not available here. No allocation, circuit, site data, outputs or system reset is changed.',0,label);
  }
  if(screen==='lamp-preview')return {...display('Test Indications',['LCD TEST LINE 1','LCD TEST LINE 2','LCD TEST LINE 3','LCD TEST LINE 4'],'Silent visual preview; returns automatically.'),lampPreview:true,indicators:indicators.map(i=>({...i,active:true,pattern:'steady'}))};
  if(screen==='device-data'&&state.role==='al3'){
    const d=deviceRecords(state)[cursor], pages=[['ADDRESS '+d.addr+' '+d.type,'Snum '+d.serial,'Zone '+d.zone,'State '+d.status],['T0 T1 T2 T3 Th',...d.readings.map((v,i)=>'CH'+(i+1)+' '+v)],['Missed scans '+d.missed,'CO cell DEMO','EEPROM DEMO','Counter read only'],['Input group '+d.group,'Output group '+d.group,'Volume DEMO','Sw ver DEMO'],['Day sense '+d.mode,'Night sense '+d.mode,'Class DEMO','Sample setting only']];
    return display('Display Loop Device Data',pages[state.field],'Synthetic values only. Left/Right selects an address; Up cycles the five reports. Counter resets and programming are blocked.',0,'Address '+d.addr+' · screen '+(state.field+1)+'/5');
  }
  if(screen==='diagnostic-data'&&state.role==='al3')return display('Display Diagnostic Data',diagScreens[state.field],'Fictional values only. Up/Down browses three reports. Counter reset arrows are disabled.',0,'Report '+(state.field+1)+'/3');
  if(screen==='panel-details'&&state.role==='al3')return display('Display Panel Details',['Sw ver DEMO','Sp ver DEMO','Snum DEMO6100','Sf rev DEMO'],'Fictional manufacturer/detail fields. No current version is asserted.',0,'Fictional panel details');
  if(screen==='zone-options'){
    const lines=['Zone     '+state.zone,'Disabled off','Testing   '+(state.testZone===state.zone?'on':'off')];
    return display('Zone Options',lines,state.testZone&&state.testZone!==state.zone?'Only one zone can be in this fictional test at a time.':state.tested?'Fictional detector tested. Switch Testing off to end.':'Up/Down selects a row. Left/Right changes Zone or Testing, never Disabled.',state.field,lines[state.field]);
  }
  if(screen==='program-address'){
    const addr=reviewPoint(state),spare=addr==='005',d=spare?spareRecord:deviceRecords(state).find(x=>x.addr===addr);
    const serial=spare?(state.choice?d.serial+(state.allocated?'':' +'):'000000'):d.serial;
    const fields=['Address '+addr+' '+d.type,'Snum '+serial,'Zone '+d.zone+' · DEMO','State · DEMO',
      'Input group · DEMO','Output group · DEMO','Volume · DEMO',
      'Day sense · DEMO','Night sense · DEMO','Class · '+(spare?'Manual example':'Automatic example')];
    const offset=state.field<4?0:state.field<7?4:7;
    const lines=offset===0?fields.slice(0,4):['Address '+addr+' '+d.type,...fields.slice(offset,offset+3)];
    return display('Program Address Data',lines,spare?'Only the fictional pre-logged spare serial field is editable. Other labels are read-only training placeholders. Save affects the local fixture only.':'Committed fictional configured point, all fields read-only. Use the Address row to return to the training spare.',
      offset===0?state.field:state.field-offset+1,fields[state.field]);
  }
  if(screen==='clock-edit'){
    const c=state.clockDraft,parts=[...dateParts(c),...timeParts(c).slice(0,2)];
    const rows=parts.map((v,i)=>({text:v+(i===0||i===1?' / ':i===2?' ':i===3?':':''),selected:i===state.clockField}));
    return {...display('Set date and time',[dateParts(c).join('/')+' '+timeParts(c).slice(0,2).join(':')],'Session-only fictional clock. Left/Right selects date/time field, Up/Down changes it, Enter saves locally. FINDR Cancel draft (or Escape) cancels without changing the demo clock, host or any panel.',0,clockFields[state.clockField]),clockParts:rows};
  }
  if(screen==='address-save')return display('Warning',['Update demo site data','Continue?'],'Enter saves only the fictional Address 005 change. Left/Right or Back returns to the editor.',1,'Continue?');
  if(screen==='menu'){
    const [label,target]=menuFor(state)[state.selection];
    return display(state.role==='al3'?'Engineer menu':'User menu',[state.role==='al3'?'ENGINEER MENU':'USER MENU',label,'◂   ► Browse'],target?'Enter opens the highlighted sample view.':'Recognition only. This option cannot be selected in FINDR.',1,label);
  }
  if(screen==='count')return display(titles[screen],['View alarm count',state.empty?'0 alarms':'5 alarms'],
    'This is a fictional counter. Enter returns to the selected menu item; it never resets the count.',1,state.empty?'0 alarms':'5 alarms');
  if(screen==='fire-details'){
    const [address,zone,time,zoneText,deviceText]=liveFire[cursor];
    const detail=[time,zoneText,deviceText][state.detail];
    return {...display(titles[screen],['Fire '+(cursor+1)+' of '+liveFire.length,address,zone,detail],
      'Left/Right browses the two fictional devices. Up/Down rotates zone text, address text and date/time. Enter or Escape returns; the overview also returns after 30 seconds without panel interaction.',3,address+' · '+detail),fireIdle:true};
  }
  if(Object.hasOwn(titles,screen)){
    const entries=reportEntries(state,screen);
    const title=titles[screen];
    if(!entries.length)return display(title,[title,'No events to view'],'No matching events in this fictional scenario. Enter returns.',1,'No events to view');
    const event=entries[cursor];
    const record=(screen==='faults'?'Fault ':'Event ')+String(cursor+1).padStart(3,'0');
    if(screen==='faults'&&startupFaultActive)return display(title,[record,event[0],event.at(-1),event[1]],'Fictional pre-existing panel-level record; no address or zone text. Browse records and Exit. No clear or reset.',0,record+' · '+event[0]);
    if(['faults','disablements'].includes(screen)){
      const details=screen==='faults'?faultMeta[cursor]:disableMeta[cursor];
      const value=[event[1],...details][state.detail||0];
      return display(title,[record,event[0],value,event.at(-1)],'Fictional status only. Left/Right browses records, Up/Down rotates time, location and zone text. Enter returns.',0,record+' · '+event.at(-1));
    }
    return display(title,[record,...event],'Newest is first. Left shows older records and right moves back towards the newest. Enter returns.',0,record+' · '+event.at(-1));
  }
  if(activeDisabled)return display('Disablement status',['2 demo disablements','Zone 3 · sample only','Enter: open user menu'],'Existing simulated status only; changing a device is not supported.');
  if(activeFire) return display('Fire condition',['First fire zone 2','Latest fire zone 7','Fire in 2 zones','Enter: view devices'],
    'Two red zone lamps are marked with rings to indicate flashing; no actual flashing or buzzer is simulated.',0,'First fire zone 2');
  if(startupFaultActive)return display('Startup fault example',['2 existing demo faults','Panel reset','Battery fault','Enter: view user menu'],'Two distinct panel-level fictional records. No startup, wiring, restart or fault clearing is performed.');
  if(activeFault) return display('Zone fault',['Example point fault · Address 022','Zone 4 · Sample Store','Zone 4 flashes yellow.',...(state.role!=='al1'?['Enter: open user menu']:[])],
    'The yellow ring represents flashing on the real panel.',0,'Address 022 · zone 4');
  return display('SYSTEM NORMAL',[dateParts(state.clock).join('/')+' '+timeParts(state.clock).slice(0,2).join(':'),'FINDR demonstration site'],'Use the scenario buttons to learn the display and the read-only menu.');
}


// Exact Issue 5 user and Issue 12 engineer menu paths, generated from the model's labels.
// Current fictional role is respected, and guide selection never changes access or outputs.
function guideRoutes(s){
 const items=menuFor(s),user=s.role!=='al1'&&s.condition!=='fire',engineer=user&&s.role==='al3';
 const path=(screen,tail=[])=>{
  const i=items.findIndex(r=>r[1]===screen);if(i<0)return null;
  const back=items.length-i,keys=Array(i<=back?i:back).fill(i<=back?'right':'left');
  return ['enter',...keys,'enter',...tail].join(' ');
 };
 const item=(title,screen,keywords,tail=[])=>[title,path(screen,tail),keywords,screen];
 return [
  user?item('Find the zone walk test settings','zone-options','zone options testing disabled status',['down','down']):null,
  user?item('Read the general event log','general-log','events history'):null,
  user?item('View active faults','faults','fault warnings'):null,
  user?item('Read current disablements','disablements','existing disablement status records'):null,
  user?item('Read the fire event log','fire-log','historic alarms fire events'):null,
  user?item('Read the alarm count','count','counter alarms historic'):null,
  user&&!s.testZone?item('Open the fictional clock editor','clock-edit','date time display clock'):null,
  engineer?item('Read a loop device’s analogue data','device-data','address detector loop analogue current average readout',['up']):null,
  engineer?item('Read diagnostic supply and loop data','diagnostic-data','PSU diagnostic panel supply loop report',['down']):null,
  engineer?item('Read fictional panel details','panel-details','firmware software version serial'):null,
  engineer?item('Review a configured loop address','program-address','existing assigned point address identity read-only',['left']):null,
  s.condition==='fire'?['Read current fire detail','enter','active fire address first latest','fire-details']:null,
  s.condition==='fire'?['Read current fire zone text','enter up','active fire zone location detail','fire-details']:null,
  s.condition==='fire'?['Read current fire device text','enter up up','active fire address device text detail','fire-details']:null,
  user?item('Find the local visual indication test','lamp-preview','lamp test LEDs display visual check'):null,
 ];
}
function guideInitialState(s){
 return {...initialState(s.role),screen:s.condition,condition:s.condition,zone:s.zone,testZone:s.testZone,tested:s.tested,allocated:s.allocated,clock:s.clock,...(s.empty?{empty:true}:{})};
}
const guidePosition=s=>[s.condition,s.zone,s.testZone,s.tested,s.allocated,s.empty,s.direct,s.detail,s.reviewAddress,s.clockField];

export const trainer={
  id:'protec-6100',menuMapId:'protec-6100',title:'Protec Algo-Tec 6100',category:'Fire',
  scope:'UK single-loop 6100, N93-571-87 Issue 5. Blue LCD, fictional zone tests, Engineer allocation of one logged training spare, and read-only configured-point review.',
  fascia:'protec-6100-uk',
  image:'protec-6100.webp',packId:'protec-fire',
  source:{title:'Protec 6100 User Manual · N93-571-87 Issue 5 (2019)',url},
  roles,controlAvailable:controlsAllowed,
  controls:[
    {id:'up',label:'Up'}, {id:'down',label:'Down'},
    {id:'demo-clock-cancel',label:'Cancel fictional clock draft',demo:true},
    {id:'demo-protec61-detector',label:'Trigger a fictional detector in the test zone',demo:true},
    {id:'left',label:'← Previous event'}, {id:'right',label:'→ Next event'}, {id:'enter',label:'Enter · Exit log'},
    {id:'normal',label:'Show normal display',demo:true},
    {id:'fire',label:'Show two-zone fire',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'startup-faults',label:'Show existing startup fault records',demo:true},
    {id:'preview-loop-success',label:'Preview fictional loop discovery success',demo:true},
    {id:'preview-loop-failed',label:'Preview fictional loop discovery failure',demo:true},
    {id:'preview-next',label:'Next preview stage',demo:true},
    {id:'preview-exit',label:'Exit preview',demo:true},
    {id:'disabled',label:'Show two existing fictional disablements',demo:true},
    {id:'fire-log',label:'Open sample fire log',demo:true},
    {id:'general-log',label:'Open sample general log',demo:true},
    {id:'demo-menu',label:'Open user menu',demo:true},
    {id:'demo-empty',label:'Open empty-log demo',demo:true},
  ],
  workflows:[
    {label:'Set the fictional date and time',description:'In the local User menu, browse to Set Date and Time. The selected field is highlighted; arrow keys edit the demo date/time and Enter saves the session only. The FINDR Cancel draft control discards the draft. Historic records and real system/device clocks are unchanged.',pdfPage:21,sourceUrl:url+'?page=21'},

    {label:'Review configured fictional addresses and committed spare',description:'In the existing Engineer training editor, browse the configured-point label pages as read-only placeholders. The one fictional logged spare can be committed under the original local demo workflow; then its record appears in the device-data report. Cancelled edits remain uncommitted.',pdfPage:33,sourceUrl:engineerUrl+'?page=33'},
    {label:'Recognise separate startup panel reset and battery records',description:'Load the existing fictional startup snapshot. Open its fault list and compare the panel-level records and distinct logical indicators. No restart, power connection or fault clearing.',pdfPage:44,sourceUrl:engineerUrl+'?page=44'},
    {label:'Read fictional discovery-stage displays',description:'Select the fictional Engineer role and open the independent preview. Step through the documented logging/mapping status labels to compare synthetic success and failure. No real loop process occurs; exit restores the prior training state.',pdfPage:31,sourceUrl:engineerUrl+'?page=31'},
    {label:'Start and clear a fictional walk test',description:'In User mode open Zone Options, select a fictional zone and use the Testing row. Return to that zone and turn Testing off to leave it normal.',pdfPage:20,sourceUrl:url+'?page=20'},
    {label:'Allocate or deallocate the logged training spare',description:'In Engineer mode open Program Address Data, then change Snum for the one fictional spare and confirm the demo save. No other addresses or live configuration are editable.',pdfPage:32,sourceUrl:'https://www.manualslib.com/manual/1947399/Protec-6100.html?page=32'},

    {label:'Identify the 6100 fascia',description:'Locate the LCD, general indicators and the first sixteen numbered zone indicators on the 6100 illustration.',pdfPage:10,sourceUrl:url+'?page=10'},
    {label:'Read the normal and fire displays',description:'Contrast the normal display with first and latest fire zones and the total zone count. Browse two sample fire devices, rotate the zone text, address text and time fields using native arrows; the overview returns after 30 seconds without panel interaction.',pdfPage:16,sourceUrl:url+'?page=16'},
    {label:'Distinguish a zone fault from a fire',description:'Compare the separate general indicator and numbered zone colours in the two fictional conditions.',pdfPage:11,sourceUrl:url+'?page=11'},
    {label:'Navigate the horizontal user menu',description:'Open the read-only user menu and move the highlighted choice with the left or right key. Enter opens supported views.',pdfPage:17,sourceUrl:url+'?page=17'},
    {label:'Browse the fictional fire log',description:'Open from the FINDR shortcut. The latest fire is shown first; compare the address and timestamp when scrolling.',pdfPage:22,sourceUrl:url+'?page=22'},
    {label:'Browse the fictional general log',description:'Open from the FINDR shortcut and compare the non-fire records, without changing or clearing anything.',pdfPage:23,sourceUrl:url+'?page=23'},
    {label:'Inspect fault and disablement details',description:'Read existing synthetic records and cycle location, zone and time text.',pdfPage:18,sourceUrl:url+'?page=18'},
    {label:'Visual indication test',description:'Preview local panel lamps and LCD for five seconds, then return to the same menu.',pdfPage:19,sourceUrl:url+'?page=19'},
    {label:'Engineer loop device report',description:'Choose a fictional address and browse five report pages; all counter resets and writes are blocked.',pdfPage:39,sourceUrl:engineerUrl+'?page=39'},
    {label:'Engineer diagnostic data',description:'Browse three synthetic power, auxiliary and loop reports without altering counters.',pdfPage:41,sourceUrl:engineerUrl+'?page=41'},
    {label:'Engineer panel details',description:'Inspect placeholder software, serial and site-file fields.',pdfPage:42,sourceUrl:engineerUrl+'?page=42'},
  ],
  initialState,press,view,guideRoutes,guideInitialState,guidePosition,
};
