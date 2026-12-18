// NOTIFIER ID3000 Series Operating Manual, 997-505-000-3 Issue 3 (October 2007).
// The events, clock readings and matches below are fictional. This model has no I/O.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Service'}];
const spare={type:0,zone:2,code:'L1 S05',name:'Fictional spare heat',value:24};
const demoTestZones=['2: Archive room','4: Workshop'];
const controlAvailable=(s,k)=>k==='demo-detector'?s.screen==='walk-status'&&s.walkZone>=0:
  k==='demo-spare'?s.role==='al3'&&s.screen==='loop-config':true;
const fixtures = [
  {number:88, day:'17-Nov', time:'15:02', text:'System normal', location:'Demonstration panel'},
  {number:89, day:'18-Nov', time:'10:05', text:'Point fault', location:'Demo archive room · Zone 2'},
  {number:90, day:'18-Nov', time:'10:26', text:'Point fault cleared', location:'Demo archive room · Zone 2'},
  {number:91, day:'18-Nov', time:'16:12', text:'System normal', location:'Demonstration panel'},
  {number:92, day:'20-Nov', time:'08:12', text:'Point fault', location:'Demo workshop · Zone 4'},
];

// Menu labels and button behaviour: PDF pp. 33–35, 53–54, 59, and 62.
// No printer is fitted in this fictional configuration.
const userMenu = ['Test','Disable/enable','Log/display/print menu','Set clock',
  'View Alarm Count','Enter Level 3 Passcode','Set Language'];
const logMenu = ['Log/display device data','Print device data','Display/print event log'];
const deviceTypes = ['SENSOR','MODULE'];
const zones = ['ALL ZONES','2: Archive room','4: Workshop'];
const devices = [
  {type:0,zone:1,code:'L1 S02',name:'Archive smoke',value:22},
  {type:0,zone:2,code:'L1 S04',name:'Workshop smoke',value:31},
  {type:1,zone:2,code:'L1 M01',name:'Workshop input',value:15},
];
const modes = ['Event number', 'Date', 'Time'];
const draftClock = [18,11,26,16,12,0]; // DD MM YY HH MM SS for a fictional panel.
const clockFields = ['Day','Month','Year','Hours','Minutes','Seconds'];
const clockLimits = [[1,31],[1,12],[0,99],[0,23],[0,59],[0,59]];
const digitsFor = n=>String(n).padStart(2,'0');
function validClock([day,month,year,hour,minute,second]){
 return [day,month,year,hour,minute,second].every((x,i)=>x>=clockLimits[i][0]&&x<=clockLimits[i][1])
   && new Date(Date.UTC(2000+year,month-1,day)).getUTCDate()===day;
}
const lampGroups=[[0,1,2,3],[4,5,6,7],[8,9,10,11,12]];
const grouped = event => event.day + ' ' + event.time.slice(0,2);
const lastIndex = events => events.length - 1;

function step(events, index, direction, mode) {
  if (mode === 0) return Math.max(0, Math.min(lastIndex(events), index + direction));
  const groupBy = mode === 1 ? event => event.day : grouped;
  const current = groupBy(events[index]);
  for (let i = index + direction; i >= 0 && i <= lastIndex(events); i += direction) {
    if (groupBy(events[i]) !== current) return events.findIndex(event => groupBy(event) === groupBy(events[i]));
  }
  return index;
}

function initialState(role='al2') {
  return {role,clock:[...draftClock],clockDraft:null,clockCursor:5,clockDigits:'',lampPhase:0,walkZone:-1,walkTested:false,learned:false,sparePresent:false,learnedResult:'',testIndex:0,configIndex:0,loopIndex:0,screen:'status', fault:false, index:0, mode:0, menuIndex:0, logMenuIndex:0, source:'status', deviceType:0, zoneIndex:0, deviceIndex:0, detail:false};
}

function eventsFor(state) {
  return state.fault ? fixtures : fixtures.slice(0,-1);
}

const panelLamps = [
  ['Fire','red'], ['Fault','amber'], ['Pre-alarm','amber'], ['System fault','amber'],
  ['Sounder fault/disabled','amber'], ['Fire O/P fault/disabled','amber'], ['Fire O/P active','red'],
  ['Disablement','amber'], ['Test','amber'], ['Power','green'], ['Day mode','amber'],
  ['Delays active','amber'], ['Technical alarm','amber'],
];
const listMenu = {
  user:[userMenu,'menuIndex','User Menu'],
  'log-menu':[logMenu,'logMenuIndex','Log/display/print menu'],
  'device-types':[deviceTypes,'deviceType','Log/display device data'],
  zones:[zones,'zoneIndex','Display device in zone'],
  'test-menu':[['Zone Walk Test','Control Output/Sounder Test','Lamp Test','Daily Automatic Test NOW'],'testIndex','Test Menu'],
  'test-zones':[demoTestZones,'testIndex','Select Zone for Test'],
  'config':[['Loop Device Configuration','Zone Text Editor','Panel Text Editor','Control Matrix Configuration'],'configIndex','Configuration'],
  'loop-config':[['Configure Individual Device','Configure Group of Devices','Learn Devices on Loops'],'loopIndex','Loop Device Configuration'],
  'learn-difference':[['LEAVE UNCHANGED','DELETE','ACCEPT'],'loopIndex','Loop 1 Sensor 05 · Difference found'],
};
const devicesFor = s => (s.learned?[...devices,spare]:devices).filter(d=>d.type===s.deviceType && (!s.zoneIndex || d.zone===s.zoneIndex));
const menus = s => (s.screen==='user'&&s.role==='al3'?[userMenu.map((x,i)=>i===5?'Configuration':x),'menuIndex','User Menu']:listMenu[s.screen]) || (s.screen==='devices'
  ? [devicesFor(s).map(d=>d.code + ': ' + d.name),'deviceIndex','Log/display device data'] : null);
const goLog = (s,source) => ({...s,screen:'log',source,index:lastIndex(eventsFor(s)),mode:0});
const prev = (s,screen) => ({...s,screen,detail:false,reference:false,deviceEntry:'',lookupNote:''});

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...prev(state,role.id==='al1'?'status':'user'),role:role.id,menuIndex:0,clockDraft:null,clockDigits:''};
  if(!controlAvailable(state,key))return state;
  if (key === 'demo-fault'||key==='demo-normal') return {...initialState(state.role),fault:key==='demo-fault',
    learned:state.learned,sparePresent:state.sparePresent,walkZone:state.walkZone,walkTested:state.walkTested,clock:state.clock};
  if (key === 'open-log') return goLog(state,'status');
  const screen = state.screen;
  if(key==='demo-spare')return {...state,sparePresent:!state.sparePresent};
  if(key==='demo-detector')return {...state,walkTested:true};
  if(screen==='start-test'&&key==='select'&&state.role!=='al1')return {...prev(state,'walk-status'),walkZone:state.testIndex,walkTested:false};
  if(screen==='cancel-test'&&key==='select'&&state.role!=='al1')return {...prev(state,'test-menu'),walkZone:-1,walkTested:false,testIndex:0};
  if(screen==='learn-range'&&key==='select'&&state.role==='al3')return {...prev(state,state.sparePresent===state.learned?'learn-result':'learn-difference'),loopIndex:0,learnedResult:'NO DIFFERENCES'};

  if (key === 'change-tabs') {
    if(screen==='walk-status')return state.role==='al1'?prev(state,'status'):{...prev(state,'user'),menuIndex:0};
    if(screen==='status')return state.role==='al1'?(state.walkZone>=0?prev(state,'walk-status'):state):prev(state,'user');
    if (screen==='user') return prev(state,'status');
    return state;
  }
  if(screen==='clock'){
    if(state.role==='al1')return state;
    if(key==='back')return {...prev(state,'user'),clockDraft:null,clockDigits:''};
    if(key==='select')return validClock(state.clockDraft)
      ? {...prev(state,'user'),clock:state.clockDraft,clockDraft:null,clockDigits:''}
      : {...state,reference:true};
    if(key==='left'||key==='right')return {...state,clockCursor:Math.max(0,Math.min(5,state.clockCursor+(key==='left'?-1:1))),clockDigits:'',reference:false};
    const digit=/^digit-(\d)$/.exec(key)?.[1];
    const vals=[...state.clockDraft],i=state.clockCursor,[min,max]=clockLimits[i];
    if(digit!==undefined){
      const entry=state.clockDigits+digit;
      if(entry.length===1)return {...state,clockDigits:entry,reference:false};
      vals[i]=Number(entry);
      return {...state,clockDraft:vals,clockCursor:Math.min(5,i+1),clockDigits:'',reference:false};
    }
    if(key==='older'||key==='newer'){
      const n=vals[i]+(key==='older'?1:-1);vals[i]=n>max?min:n<min?max:n;
      return {...state,clockDraft:vals,clockDigits:'',reference:false};
    }
    return state;
  }
  if(screen==='lamp-test'){
    if(state.role==='al1')return state;
    if(key==='back')return {...prev(state,'test-menu'),testIndex:2};
    if(key==='select'&&state.lampPhase===3)return {...prev(state,'test-menu'),testIndex:2};
    if(key==='select'||key==='newer')return {...state,lampPhase:Math.min(3,state.lampPhase+1)};
    if(key==='older')return {...state,lampPhase:Math.max(0,state.lampPhase-1)};
    return state;
  }

  if (key === 'back') {
    const parent={user:'status','log-menu':'user',log:state.source,'alarm-count':'user',
      'device-types':'log-menu',zones:'device-types',devices:'zones','test-menu':'user','test-zones':'test-menu',
      'start-test':'test-zones','cancel-test':'test-zones','walk-status':'test-menu',config:'user','loop-config':'config',
      'learn-range':'loop-config','learn-difference':'loop-config','learn-result':'loop-config'}[screen];
    return parent ? prev(state,parent) : state;
  }
  if (screen==='log') {
    if (key==='search-mode') return {...state,mode:(state.mode+1)%modes.length};
    if (key==='older'||key==='newer') return {...state,index:step(eventsFor(state),state.index,key==='older'?-1:1,state.mode)};
    return state;
  }
  const menu=menus(state);
  if (!menu) return state;
  const [rows,field]=menu;
  if (key==='older'||key==='newer') {
    const i=Math.max(0,Math.min(rows.length-1,state[field]+(key==='older'?-1:1)));
    return {...state,[field]:i,detail:false,reference:false,deviceEntry:'',lookupNote:''};
  }
  if (screen==='devices') {
    const digit=/^digit-(\d)$/.exec(key)?.[1];
    if(digit!==undefined){
      const entry=(state.deviceEntry||'')+digit;
      if(entry.length<3)return {...state,deviceEntry:entry,lookupNote:'',detail:false};
      const loop=entry[0], target=Number(entry.slice(1));
      const sameLoop=devicesFor(state).map((d,index)=>({index,match:/^L(\d+) [SM](\d+)$/.exec(d.code)}))
        .filter(d=>d.match?.[1]===loop)
        .sort((a,b)=>Math.abs(Number(a.match[2])-target)-Math.abs(Number(b.match[2])-target)||a.index-b.index);
      return {...state,deviceEntry:'',detail:false,...(sameLoop.length
        ? {deviceIndex:sameLoop[0].index,lookupNote:'Nearest assigned demo address highlighted.'}
        : {lookupNote:'No sample address on that loop in this list.'})};
    }
    if (key==='right'&&rows.length) return {...state,detail:true,deviceEntry:'',lookupNote:''};
    if (key==='left') return {...state,detail:false,deviceEntry:'',lookupNote:''};
    return state;
  }
  const n=/^digit-[1-9]$/.test(key)?Number(key.slice(-1)):0;
  const zoneNumber=screen==='zones'?({2:1,4:2}[n]):screen==='test-zones'?({2:0,4:1}[n]):undefined;
  const i=n?(['zones','test-zones'].includes(screen)?zoneNumber:n-1):state[field];
  if ((!n&&key!=='select'&&key!=='search-mode')||i===undefined||i>=rows.length) return state;
  const s={...state,[field]:i,reference:false};
  if(screen==='user'&&i===0&&state.role!=='al1')return {...s,screen:'test-menu',testIndex:0};
  if(screen==='test-menu'&&i===2&&state.role!=='al1')return {...s,screen:'lamp-test',lampPhase:0};
  if(screen==='test-menu'&&i===0&&state.role!=='al1')return {...s,screen:'test-zones',testIndex:state.walkZone<0?0:state.walkZone};
  if(screen==='test-zones'&&state.role!=='al1')return {...s,screen:state.walkZone>=0?'cancel-test':'start-test'};
  if(screen==='user'&&i===5&&state.role==='al3')return {...s,screen:'config',configIndex:0};
  if(screen==='config'&&i===0&&state.role==='al3')return {...s,screen:'loop-config',loopIndex:0};
  if(screen==='loop-config'&&i===2&&state.role==='al3')return {...s,screen:'learn-range'};
  if(screen==='learn-difference'&&state.role==='al3'){
    if((i===2&&!state.sparePresent)||(i===1&&(state.sparePresent||!state.learned)))return {...s,reference:true};
    const learned=i===2?true:i===1?false:s.learned;
    return {...s,screen:'learn-result',learned,learnedResult:i===0?'LEFT UNCHANGED':learned?'CONFIGURED':'DELETED'};
  }
  if (screen==='user'&&i===2) return {...s,screen:'log-menu',logMenuIndex:0};
  if(screen==='user'&&i===3&&state.role!=='al1')return {...s,screen:'clock',clockDraft:[...s.clock],clockCursor:5,clockDigits:''};
  if (screen==='user'&&i===4) return {...s,screen:'alarm-count'};
  if (screen==='log-menu'&&i===2) return goLog(s,'log-menu');
  if (screen==='log-menu'&&i===0) return {...s,screen:'device-types',deviceType:0};
  if (screen==='device-types') return {...s,screen:'zones',zoneIndex:0};
  if (screen==='zones') return {...s,screen:'devices',deviceIndex:0,detail:false,deviceEntry:'',lookupNote:''};
  return {...s,reference:true}; // no passwords, settings, tests or printing
}

function view(state) {
  const indicators = panelLamps.map(([label,color],i)=>({label,color,
    active:state.screen==='lamp-test'?(state.lampPhase===3||lampGroups[state.lampPhase].includes(i)):
      label==='Power'||(label==='Fault'&&state.fault)||(label==='Test'&&state.walkZone>=0),
    ...(label==='Fault'&&state.fault&&state.screen!=='lamp-test'?{pattern:'flashing'}:{})}));
  const [clockDay,clockMonth,clockYear,clockHour,clockMinute]=state.clock.map(digitsFor);
  const base={indicators,clockText:`${clockDay}/${clockMonth}/${clockYear} · ${clockHour}:${clockMinute}`,footer:state.screen==='status'?(state.fault?'Fault':'Status: NORMAL'):state.role==='al3'?'Service':'User'};
  const screen=state.screen;
  if(screen==='clock'){
    const fields=state.clockDraft.map(digitsFor);if(state.clockDigits)fields[state.clockCursor]=state.clockDigits+'_';
    return {...base,title:'Setting Clock',fields,selectedField:state.clockCursor,fieldLabel:clockFields[state.clockCursor],
      lines:['',state.reference?'Invalid date/time. Check the fields.':'◀▶ Field · ▲▼ Adjust · ✓ Save · × Cancel'],
      note:'Practice clock only. Saving keeps earlier fictional events unchanged. Summer Time is not simulated.'};
  }
  if(screen==='lamp-test')return {...base,title:'Lamp Test',
    lines:[state.lampPhase===3?'All lamps lit':'Lamps in sequence · Bank '+(state.lampPhase+1)+' of 3',
      state.lampPhase===3?'✓ Return · × Back':'✓ Next · × Back'],
    note:'Learner-paced visual test of demo lamps. No buzzer or connected outputs. The previous demo status is restored when you leave.'};
  if(screen==='start-test'||screen==='cancel-test')return {...base,title:screen==='start-test'?'START Walk Test':'CANCEL TEST MODE',
    lines:[demoTestZones[state.testIndex], '✓ Confirm   × Cancel'],note:'This only changes the fictional test zone.'};
  if(screen==='walk-status')return {...base,title:'ZONE IN TEST',lines:[demoTestZones[state.walkZone]||'No zones in test',state.walkTested?'Inputs: Tested 1; Not Tested 0':'Inputs: Tested 0; Not Tested 1'],
    note:'Demo detector only. Reselect the test zone to end the practice test.'};
  if(screen==='learn-range')return {...base,title:'Manual learn devices on loops',lines:['Loop 1   SENSOR 05 → SENSOR 05','✓:Start learn   ×:Cancel'],note:'Only the fictional spare address is in scope.'};
  if(screen==='learn-result')return {...base,title:'Learn complete',lines:['Loop 1 Sensor 05',state.learnedResult,
    state.learned?(state.sparePresent?'DEMO RECORD: CONFIGURED AND PRESENT':'DEMO RECORD: RETAINED AS MISSING'):'DEMO RECORD: NOT CONFIGURED'],
    note:'Only Sensor 05 can change. In User practice, Log/display device data → Sensors → All Zones verifies whether it is recorded.'};
  const menu=menus(state);
  if (menu) {
    const [rows,field,title]=menu, i=state[field], start=Math.max(0,i-3);
    const labels=rows.map((row,k)=>state.screen==='devices'||state.screen==='zones'?row:(k+1)+': '+row);
    const visible=labels.slice(start,start+4);
    const device=state.screen==='devices'&&devicesFor(state)[i];
    return {...base,title,lines:visible,rows:visible,selectedRow:rows.length?i-start:-1,
      moreAbove:start>0,moreBelow:start+4<rows.length,
      extra:state.screen==='devices'&&state.deviceEntry?'Demo lookup: '+state.deviceEntry.padEnd(3,'_'):
        device&&state.detail?deviceTypes[device.type]+' · '+device.value+'% · Demo reading':'',
      note:screen==='loop-config'?'Spare '+(state.sparePresent?'fitted':'not fitted')+'. Fit or remove only the fictional spare using the demo button. Learn Devices on Loops compares the one sample address.':
        screen==='learn-difference'?(state.reference?'This action is not applicable to the current fictional difference.':state.sparePresent?'Demo spare found; no configured record. ACCEPT records it or LEAVE UNCHANGED leaves the slot empty.':'Configured demo spare is missing. DELETE removes its record; LEAVE UNCHANGED retains it.'):
      state.reference?'Recognise this menu label; the operation is not simulated.':
        state.screen==='devices'?(state.lookupNote||'Use arrows or a sample loop digit and two point digits. ▶ reads the example value, ◀ returns. Nothing is written or logged.'):
        '▲/▼ highlight a row. ✓ or * selects it; numbered choices can be opened directly. × goes back.'};
  }
  if (state.screen==='alarm-count') return {...base,title:'Alarm count',lines:['ALARM COUNT = 0000'],
    note:'Fictional count of entries into alarm. This training display stays open until × so you can read it.'};
  if (state.screen !== 'log') {
    return {...base,
      title:state.fault ? 'Fault tab' : 'Panel status',
      lines:state.fault
        ? ['FAULT','Point fault',fixtures[fixtures.length-1].location]
        : ['NOTIFIER', 'by Honeywell'],
      note:state.fault
        ? 'The fictional point fault lights the amber Fault indicator. CHANGE TABS opens the pre-authorised training menu.'
        : 'Press CHANGE TABS to open the pre-authorised User menu. No real access code is used in this trainer.',
    };
  }
  const {number,day,time,text,location} = eventsFor(state)[state.index];
  const fields = [String(number).padStart(5,'0'),day,time];
  const parts = fields.map((value,i)=>i===state.mode?'['+value+']':value);
  return {...base,title:'Event log',fields,selectedField:state.mode,fieldLabel:modes[state.mode],
    lines:[parts.join('   '),text,location],
    note:'▲ shows earlier entries; ▼ shows later entries. * changes search field. × goes back. Printing is not simulated.'};
}

export const trainer = {
  id:'notifier-id3000',menuMapId:'notifier-id3000',
  title:'NOTIFIER ID3000',
  category:'Fire',
  scope:'ID3000 Series · Issue 3 · interactive front panel, device readings, distinct practice roles, fictional tests and one spare',
  fascia:'id3000',
  video:{title:'Real ID3000 fascia in use (Everything Fire Alarms)',url:'https://www.youtube.com/watch?v=nkl9KBMvXbc&t=14s'},
  image:'notifier-id3000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-505-000-3 Issue 3 (October 2007)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID3000-Fire-Control-Panel-User-Manual.pdf',
  },
  sources:[{title:'NOTIFIER ID3000 Series Panel Configuration Manual · 997-506-000-3 Issue 3',url:'https://www.notifier.nl/docs/notifierfiresystems/nl/m/997-506-000-3%20ID3000%20Configuration.pdf'}],
  roles,controlAvailable,
  controls:[
    {id:'demo-detector',label:'Trigger fictional detector',demo:true},
    {id:'demo-spare',label:'Fit / remove the fictional spare',demo:true},
    {id:'change-tabs',label:'Change tabs'},
    {id:'select',label:'✓ Select'},
    {id:'left',label:'◀ Left'},
    {id:'right',label:'▶ Right'},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
    {id:'older',label:'▲ Older'},
    {id:'newer',label:'▼ Newer'},
    {id:'search-mode',label:'* Search field'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {mapNode:'demo-spare-accept',label:'Add a fictional spare',description:'In Engineer practice, open Configuration → Loop Device Configuration. Fit the fictional spare with the demo button. Learn Devices on Loops compares only Loop 1 Sensor 05. Choose ACCEPT to record it or LEAVE UNCHANGED to leave the slot empty.',pdfPage:56,sourceUrl:'https://www.notifier.nl/docs/notifierfiresystems/nl/m/997-506-000-3%20ID3000%20Configuration.pdf#page=56'},
    {mapNode:'demo-spare-delete',label:'Remove a fictional spare',description:'After recording the spare, remove it with the same demo button, then compare again. DELETE removes the demo record or LEAVE UNCHANGED retains it. User practice → Log/display device data verifies inventory.',pdfPage:56,sourceUrl:'https://www.notifier.nl/docs/notifierfiresystems/nl/m/997-506-000-3%20ID3000%20Configuration.pdf#page=56'},

    {mapNode:'set-clock',label:'Adjust the fictional panel clock',description:'Open Set Clock in the practice User menu. Adjust the date/time fields, save or cancel, and compare the display. Existing history stays unchanged.',pdfPage:61},
    {mapNode:'lamp',label:'Run a visual lamp test',description:'Open Test → Lamp Test. Step through each lamp bank and the all-lamps view, then return to the previous status. This is a silent simulation.',pdfPage:39},
    {label:'Recognise status indicators',description:'Compare power and the fault indicator on the selected ID3000 front panel.',pdfPage:9},
    {label:'Read the fault tab',description:'Load the fictional point fault to see its status indication and location.',pdfPage:14},
    {label:'Open the original User menu',description:'Use CHANGE TABS and pick option 3 to open Log/display/print. Unsupported choices are visible but have no action.',pdfPage:34},
    {mapNode:'device-data',label:'Browse demo device readings',description:'Pick Log/display device data, Sensor or Module, a zone, then browse. The right arrow previews a fictional value.',pdfPage:54},
    {mapNode:'event-log',label:'Scroll historical events',description:'Choose Display/print event log under Log/display/print, or use the sample-log shortcut. ▲ and ▼ browse the entries.',pdfPage:59},
    {mapNode:'nearest-address',label:'Find the closest demo point by address',description:'After choosing a device type and zone, enter a loop digit and two point digits. For example, 104 selects the fictional Loop 1 sensor 04 in All Zones. Only devices in the current practice list can be selected.',pdfPage:54},
    {mapNode:'alarm-count',label:'View the alarm count',description:'Open View Alarm Count on the User menu. The trainer keeps the fictional count visible until you go back.',pdfPage:62},
    {label:'Search the log by date or time',description:'Press * to change the highlighted search field, then use ▲ or ▼ to skip to the next populated date or hour.',pdfPage:59},
  ],
  initialState, press, view,
};
