// Ziton ZP3 main panel (not ZP3-RDUB1). Manufacturer user guide
// 503-1160ZE-U-12, operating software 3.12. Fictional reports and a session-only training clock.
const faults = [
  {zone:'004',place:'Demo west hall',address:'1013',device:'optical',point:'Demo west hall entry',time:'10:02'},
  {zone:'007',place:'Demo meeting rooms',address:'1026',device:'optical',point:'Demo room 3 ceiling',time:'10:08'},
  {zone:'009',place:'Demo east lobby',address:'1041',device:'optical',point:'Demo east lobby entry',time:'10:12'},
];
// All addresses, conditions and dates below are FINDR practice data.
const points=[
  {address:'1013',type:'Optical smoke',zone:'004',sensitivity:'Normal',location:'Demo west hall entry',condition:'Normal'},
  {address:'1026',type:'Optical smoke',zone:'007',sensitivity:'Normal',location:'Demo meeting room 3',condition:'Normal'},
  {address:'1041',type:'Optical smoke',zone:'009',sensitivity:'Normal',location:'Demo east lobby',condition:'Normal'},
  {address:'1052',type:'Manual call point',zone:'010',sensitivity:'Not applicable',location:'Demo loading bay',condition:'Disabled'},
];
const archives=[
  ['10:12','Device fault','Z009 · Point 1041'],
  ['10:08','Device fault','Z007 · Point 1026'],
  ['10:04','Status restored','Z002 · Demo store'],
  ['10:01','Fire event','Z002 · Demo store'],
];
const demoArchiveDates=[
  {date:'02/12/2026',events:archives},
  {date:'01/12/2026',events:[['16:23','Device fault','Z004 · Point 1013'],['15:58','Status restored','Z007 · Point 1026']]},
  {date:'30/11/2026',events:[]},
];
const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const initialClock=Object.freeze({date:'02122026',weekday:3,time:'1000'});
const dateLabel=v=>v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);
const timeLabel=v=>v.slice(0,2)+':'+v.slice(2);
function checkDate(value){
  if(!/^\d{8}$/.test(value))return null;
  const day=Number(value.slice(0,2)), month=Number(value.slice(2,4)),year=Number(value.slice(4));
  if(year<2000||year>2099||month<1||month>12||day<1)return null;
  const date=new Date(Date.UTC(year,month-1,day));
  return date.getUTCMonth()===month-1?date.getUTCDay():null;
}
const guidance=[
  ['Zone display','First and latest zones appear by default.','More signals additional records.'],
  ['Point display','View points shows a device address,','location, category and zone.'],
  ['Report menus','Number keys select menu entries.','Escape returns to the previous view.'],
];
const statusChoices={
  outputs:{title:'OUTPUTS',examples:[['Demo output 01','Normal'],['Demo output 02','Normal']]},
  points:{title:'POINTS',examples:points.map(p=>[p.address+' · '+p.location,p.condition])},
  disabled:{title:'POINTS DISABLED',examples:points.filter(p=>p.condition==='Disabled').map(p=>[p.address+' · '+p.location,p.condition])},
  ecu:{title:"ECU'S",examples:[['Demo ECU 01','Normal']]},
};
const keypadLabel={menu:'Menu',home:'Home',back:'Escape',up:'Display up',down:'Display down',
  'keypad-up':'Keypad up','keypad-down':'Keypad down',fault:'Fault','view-points':'View points',f1:'F1',enter:'Enter',help:'Help'};
const roles=[{id:'operator',label:'Operator'},{id:'maintenance',label:'Level 2 Maintenance reference'}];
const ordinal = value => String(value+1).padStart(2,'0');
function initialState() {
  return {role:'operator',hasFaults:false,screen:'normal',offset:null,clock:initialClock,clockDraft:null,archivePick:0,helpPage:null};
}
// The guide shows number-key selection, not an arrow-driven menu cursor.
const screens = {
  main:{title:'MAIN MENU',rows:['1. Operator','2. Maintenance','3. Setup menu'],suggest:1},
  operator:{title:'OPERATOR',rows:['1. Time and date','2. Reports to display','3. Reports to printer',
    '4. Lamp test','5. Keypad test'],suggest:2,twoColumns:true},
  reports:{title:'REPORTS TO DISPLAY',rows:['1. Point status','2. Software version','3. Archives','4. System status'],suggest:2},
  system:{title:'SYSTEM STATUS',rows:['1. Outputs','2. Points','3. Points disabled',"4. ECU's"],suggest:1},
};
const resume = state => ({...state,menu:null,reference:false,picked:null,record:0,lastKey:null,clockDraft:null,helpPage:null});
function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return resume({...state,role:role.id});
  if (key==='demo-normal') return {...initialState(),role:state.role,clock:state.clock,archivePick:state.archivePick};
  if (key==='demo-faults') return {...initialState(),role:state.role,clock:state.clock,archivePick:state.archivePick,hasFaults:true,screen:'zones'};
  if(state.menu==='lamp-test')return key==='demo-lamp-finished'
    ? {...state,menu:'operator',picked:4} : state;
  if(state.menu==='keypad-test'){
    const name=keypadLabel[key]||(/^digit-[0-9]$/.test(key)?key.slice(-1):null);
    if(!name)return state;
    return state.lastKey===key?{...state,menu:'operator',picked:5,lastKey:null}:{...state,lastKey:key};
  }
  if(state.helpPage!==null){
    if(key==='back'||key==='help'||key==='home')return {...state,helpPage:null};
    if(['up','down','keypad-up','keypad-down'].includes(key)){
      const delta=(key==='up'||key==='keypad-up')?-1:1;
      const next=Math.max(0,Math.min(guidance.length-1,state.helpPage+delta));
      return next===state.helpPage?state:{...state,helpPage:next};
    }
    return state;
  }
  if (key==='help') return {...state,helpPage:0};
  if (key==='menu') return {...state,menu:'main',clockDraft:null,picked:null,reference:false};
  if (key==='home') return state.menu ? resume(state) : state;
  if (state.menu) {
    const menu=state.menu,n=/^digit-[1-9]$/.test(key)?+key.slice(-1):0;
    if(menu==='clock-date'||menu==='clock-time'){
      const draft=state.clockDraft;
      if(key==='back')return {...state,menu:'operator',clockDraft:null,picked:1};
      const digit=/^digit-([0-9])$/.exec(key)?.[1];
      if(digit!==undefined){
        const isDate=menu==='clock-date',field=isDate?'dateEntry':'timeEntry',limit=isDate?8:4;
        const current=draft[field];
        if(current.length>=limit&&draft.error===null)return state;
        const entry=(current.length>=limit?'':current)+digit;
        const next={...draft,[field]:entry,error:null};
        if(isDate){
          const day=checkDate(entry);
          if(day!==null)next.weekday=day;
        }
        return {...state,clockDraft:next};
      }
      if(menu==='clock-date'&&['up','down','keypad-up','keypad-down'].includes(key)){
        const delta=(key==='up'||key==='keypad-up')?-1:1;
        return {...state,clockDraft:{...draft,weekday:(draft.weekday+delta+7)%7,error:null}};
      }
      if(key!=='enter')return state;
      const date=draft.dateEntry||state.clock.date,time=draft.timeEntry||state.clock.time;
      if(menu==='clock-date'){
        const weekday=checkDate(date);
        if(weekday===null)return {...state,clockDraft:{...draft,error:'Enter a valid DDMMYYYY date.'}};
        if(weekday!==draft.weekday)return {...state,clockDraft:{...draft,error:'Choose the matching weekday.'}};
        return {...state,menu:'clock-time',clockDraft:{...draft,error:null}};
      }
      if(!/^(?:[01][0-9]|2[0-3])[0-5][0-9]$/.test(time))return {...state,clockDraft:{...draft,error:'Enter a valid 24-hour HHMM time.'}};
      return {...state,menu:'operator',picked:1,clockDraft:null,clock:{date,weekday:draft.weekday,time}};
    }
    if (key==='back') {
      const parent={'archive-select':'archives',peripherals:'version',version:'reports','point-status':'reports',archives:'reports',system:'reports','status-list':'system',reports:'operator',operator:'main',maintenance:'main'}[menu];
      const picked=({version:2,'point-status':1,archives:3,system:4,'status-list':state.statusPick,reports:2,operator:1,maintenance:2})[menu]||null;
      return parent?{...state,menu:parent,picked,reference:false}:resume(state);
    }
    if (menu==='version'&&key==='f1') return {...state,menu:'peripherals'};
    if (menu==='main'&&n===1) return {...state,menu:'operator',picked:null,reference:false};
    if (menu==='main'&&n===2&&state.role==='maintenance') return {...state,menu:'maintenance',picked:null,reference:true};
    if (menu==='operator'&&n===1) return {...state,menu:'clock-date',clockDraft:{dateEntry:'',timeEntry:'',weekday:state.clock.weekday,error:null},reference:false};
    if (menu==='archives'&&key==='f1') return {...state,menu:'archive-select'};
    if (menu==='archive-select'&&n&&n<=demoArchiveDates.length) return {...state,menu:'archives',archivePick:n-1,record:0};
    if (menu==='operator'&&n===2) return {...state,menu:'reports',picked:null,reference:false};
    if (menu==='operator'&&n===4) return {...state,menu:'lamp-test',reference:false};
    if (menu==='operator'&&n===5) return {...state,menu:'keypad-test',lastKey:null,reference:false};
    if (menu==='reports'&&n&&n<=4) return {...state,menu:['point-status','version','archives','system'][n-1],record:0,picked:null,reference:false};
    if (menu==='system'&&n&&n<=4) return {...state,menu:'status-list',statusPick:n,record:0,reference:false};
    const canBrowse=menu==='point-status'||menu==='archives'||menu==='status-list';
    if (canBrowse){
      const next=key==='down'||key==='keypad-down',prev=key==='up'||key==='keypad-up';
      if(!next&&!prev)return state;
      const count=menu==='point-status'?points.length:menu==='archives'?demoArchiveDates[state.archivePick].events.length:
        Object.values(statusChoices)[state.statusPick-1].examples.length;
      if(count===0)return state;
      const record=Math.max(0,Math.min(count-1,state.record+(next?1:-1)));
      return record===state.record?state:{...state,record};
    }
    if (screens[menu]&&n&&n<=screens[menu].rows.length) return {...state,reference:true,
      picked:n};
    return state;
  }
  if (!state.hasFaults) return state;
  if (key==='fault') return {...state,screen:'zones',offset:null};
  if (key==='view-points') return {...state,screen:'points',offset:0};
  if (key!=='up' && key!=='down') return state;
  const end = state.screen==='zones' ? faults.length-2 : faults.length-1;
  const delta = key==='up' ? -1 : 1;
  const offset = state.offset === null ? (key==='up' ? end : 0)
    : Math.min(end,Math.max(0,state.offset+delta));
  return state.offset===offset ? state : {...state,offset};
}
function view(state) {
  const end = state.screen==='zones' ? faults.length-2 : faults.length-1;
  const moreAbove = state.hasFaults && state.offset !== null && state.offset>0;
  const moreBelow = state.hasFaults && (state.offset===null || state.offset<end);
  const indicators = [
    {label:'Fire',active:false,color:'red'},{label:'Fault',active:state.hasFaults,color:'yellow'},
    {label:'More ↑',active:moreAbove},{label:'More ↓',active:moreBelow},
  ];
  const screen = (title,lines,note) => ({title,lines,note,indicators});
  if(state.helpPage!==null)return {...screen('HELP · '+(state.helpPage+1)+'/'+guidance.length,guidance[state.helpPage],
    'FINDR display-reading guidance, not a copy of the original help text. Arrows browse; Escape returns to the same underlying fixture.'),selectedRow:0,current:guidance[state.helpPage][0]};
  if(state.menu==='clock-date'||state.menu==='clock-time'){
    const isDate=state.menu==='clock-date',draft=state.clockDraft;
    const entered=isDate?draft.dateEntry:draft.timeEntry;
    return {...screen(isDate?'SET DATE · DEMO':'SET TIME · DEMO',[
      isDate?'Date: '+(entered||dateLabel(state.clock.date)):'Time: '+(entered||timeLabel(state.clock.time)),
      isDate?'Weekday: '+dayNames[draft.weekday]:'24-hour clock',
      draft.error||(isDate?'DDMMYYYY · ↑/↓ weekday':'HHMM · Enter to save'),
      isDate?'Enter to continue · Escape cancels':'Escape cancels',
    ],'Fictional clock only. A valid date and matching weekday are required. The trainer commits the date and time together after the final Enter; it never changes the device clock.'),selectedRow:0,current:isDate?'Date entry':'Time entry'};
  }
  if (screens[state.menu]) {
    const {title,rows,suggest,twoColumns=false}=screens[state.menu];
    const option=state.picked||suggest, index=option-1;
    return {...screen(title,rows,state.reference?'This function is for recognition only in the trainer.':
      'Press a number on the keypad. The highlighted read-only practice choice is a FINDR guide, not a physical arrow cursor.'),
      selectedRow:index,twoColumns,current:(state.picked?'Last choice: ':'Try ') + rows[index]};
  }
  if (state.menu==='maintenance') return {...screen('MAINTENANCE · REFERENCE',[
    'Test → Walk Test','Menu path confirmed','Start / finish keys not verified',
  ],'This is a FINDR reference card, not a reconstructed LCD sequence. Escape returns to Main Menu.'),selectedRow:0,current:'Walk Test reference'};
  if (state.menu==='version') return {...screen('SOFTWARE VERSION',['Main panel: 3.12','F1: Peripheral software'],
    'The guide models software 3.12. F1 opens the peripheral version display; no live hardware is queried.'),
    selectedRow:0,current:'Main panel software 3.12'};
  if (state.menu==='peripherals') return screen('PERIPHERAL SOFTWARE',['Demo peripheral only','No version asserted'],
    'F1 opens this view on the documented panel. No hardware is configured here; Escape returns.');
  if (state.menu==='point-status'){
    const p=points[state.record];
    const condition=state.hasFaults&&state.record<faults.length?'Fault':p.condition;
    return {...screen('POINT STATUS',[p.address+' · '+p.location,p.type+' · Zone '+p.zone,
      'Sensitivity: '+p.sensitivity,'Condition: '+condition],
      'Use the arrows to review fictional device reports. Escape returns to Reports to display.'),
      selectedRow:0,current:'Point '+p.address};
  }
  if(state.menu==='archive-select')return {...screen('ARCHIVES · DEMO DATES',demoArchiveDates.map((d,i)=>(i+1)+'. '+d.date),
    'Pick a fictional date by number. F1 and this date picker are FINDR adaptations; the guide does not show the exact original date-entry screen.'),selectedRow:state.archivePick,current:'Selected: '+demoArchiveDates[state.archivePick].date};
  if (state.menu==='archives'){
    const {date,events}=demoArchiveDates[state.archivePick];
    if(!events.length)return {...screen('ARCHIVES',[date,'No records on this demo date','F1: Choose demo date'],
      'A read-only empty result. F1 reopens the adapted training date picker.'),selectedRow:0,current:'No records'};
    const [time,event,location]=events[state.record];
    return {...screen('ARCHIVES',[date+' · '+time,event,location,'Record '+(state.record+1)+'/'+events.length+' · F1: Dates'],
      'Browse entries with the arrows. F1 opens the FINDR date picker; its layout is not shown in the source.'),selectedRow:1,current:event+' · '+time};
  }
  if (state.menu==='status-list'){
    const list=Object.values(statusChoices)[state.statusPick-1],entry=list.examples[state.record];
    const isPointReport=state.statusPick===2||state.statusPick===3;
    const condition=isPointReport&&state.hasFaults&&faults.some(p=>entry[0].startsWith(p.address+' '))?'Fault':entry[1];
    return {...screen(list.title,[entry[0],'Condition: '+condition,'Record '+(state.record+1)+' of '+list.examples.length],
      'Fictional status only. No equipment is controlled. Escape returns to System status.'),
      selectedRow:0,current:entry[0]};
  }
  if (state.menu==='lamp-test') return {...screen('LAMP TEST',['Practice illumination only'],
    'The fascia lights briefly in this demo. The exact physical duration is not reproduced.'),lampTest:true,
    indicators:indicators.map(item=>({...item,active:true,color:item.color||'yellow'}))};
  if (state.menu==='keypad-test') return {...screen('KEYPAD TEST',[
    state.lastKey?'Last key: '+(keypadLabel[state.lastKey]||state.lastKey.slice(-1)):'Press a key',
    'Repeat the same key to exit',
  ],'Practise with the active faceplate keys. The live output controls are not simulated.'),
    selectedRow:0,current:state.lastKey?'Key detected':'Awaiting key'};
  if (!state.hasFaults) return screen('ZITON FIRE SYSTEM',[dayNames[state.clock.weekday]+' '+dateLabel(state.clock.date)+'    '+timeLabel(state.clock.time)],
    'Choose the fictional three-zone sample to practise reading the fault display.');
  if (state.screen==='points') {
    const entry=faults[state.offset];
    return {...screen('Faults by point',[
      `FAULT (Point) ${entry.address}   ${entry.device}`,entry.point,
      `Z${entry.zone}  ${entry.place}   ${entry.time}`,`FAULT (${ordinal(faults.length-1)})`,
    ],'Arrows scroll point records. FAULT opens the zone display; no panel settings change.'),selectedRow:0,current:'Point '+entry.address};
  }
  const positions = state.offset===null ? [0,faults.length-1] : [state.offset,state.offset+1];
  return {...screen('Fault alarms by zone',[
    `FAULT ALARM (Zones)   Total: ${ordinal(faults.length-1)}`,
    ...positions.map(i=>`${ordinal(i)} Z${faults[i].zone}  ${faults[i].place}   ${faults[i].time}`),
    'FAULT',
  ],state.offset===null
    ? 'The default zone display shows the first and latest sample. The More indicator signals another record.'
    : 'Use the arrows to browse; VIEW POINTS gives device addresses. The training display has no timeout.'),selectedRow:state.offset===null?1:2,current:'Zone '+faults[positions[state.offset===null?0:1]].zone};
}
export const trainer = {
  id:'ziton-zp3',menuMapId:'ziton-zp3',title:'Ziton ZP3 · main panel',category:'Fire',packId:'ziton-fire',
  image:'ziton-zp3.webp',
  fascia:'ziton-zp3',
  video:{title:'ZP3 panel demonstration (Vimeo)',url:'https://vimeo.com/510472508'},
  scope:'ZP3 main panel, source software 3.12. Fictional operator reports, clock adjustment, lamp/keypad checks and fault displays. No repeater, buzzer, timeout or system controls are simulated.',
  source:{
    title:'Ziton ZP3 Fire Panel User Guide 503-1160ZE-U-12, Rev 12.0',
    url:'https://rfsystems.co.za/wp-content/uploads/2024/07/ZP3-V3.12-User-Guide.pdf',
  },
  roles,
  controls:[
    {id:'fault',label:'FAULT'},{id:'view-points',label:'VIEW POINTS'},{id:'up',label:'↑'},{id:'down',label:'↓'},
    {id:'menu',label:'Menu'},{id:'back',label:'Escape'},{id:'home',label:'Home'},{id:'f1',label:'F1'},{id:'enter',label:'Enter'},{id:'help',label:'Help'},
    {id:'keypad-up',label:'Keypad up'},{id:'keypad-down',label:'Keypad down'},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
    {id:'demo-normal',label:'Normal sample',demo:true},{id:'demo-faults',label:'Three-zone fault sample',demo:true},
  ],
  workflows:[
    {mapNode:'time-date',label:'Set the fictional date and time',description:'Menu → Operator → Time and date. Enter DDMMYYYY, check the weekday (use keypad Up/Down if needed), then Enter. Type a 24-hour HHMM and Enter again. The training clock saves the two fields together and never touches the real device clock. Escape or Home discards unfinished changes.',pdfPage:37},
    {mapNode:'archive-date',label:'Select a demo date in Archives',description:'Open Archives; F1 opens the adapted practice date selector. Pick a date by number, then read or scroll the sample events. A date without records shows an empty result. The physical date keypad form is not reproduced.',pdfPage:38},
    {mapNode:'on-screen-help',label:'Read the demo Help display',description:'Help opens a short display-reading reminder. Browse it with the Up/Down keys. Escape returns to the unchanged device report. This is FINDR-authored help, not copied screen text.',pdfPage:21},
    {mapNode:'point-status',label:'Read a point status report',description:'From Reports to display, select Point status. Browse the demo points and read the device type, sensitivity, zone and condition.',pdfPage:38},
    {mapNode:'archives',label:'Browse archives and system status',description:'Read archived events on the selected demo date, or open System status to browse its four read-only report types.',pdfPage:38},
    {mapNode:'lamp-test',label:'See a fictional lamp test',description:'Select Lamp test under Operator. The example display and modeled indicators illuminate briefly, then return to the menu.',pdfPage:38},
    {mapNode:'keypad-test',label:'Check the keypad',description:'From Operator, open Keypad test. Each active faceplate key reports its name. Repeat the same key to finish the check.',pdfPage:38},
    {label:'Find the Maintenance walk-test reference',description:'In Level 2 Maintenance practice mode, open Menu and select Maintenance. The reference shows the documented Test menu path without guessing the row number or start and finish buttons.',pdfPage:36},
    {label:'Open the numbered operator menus',description:'Press Menu, then the numbers shown beside Operator and Reports to display. Escape goes back; Home leaves the menu.',pdfPage:36},
    {label:'Read the software version',description:'Select Software version to see main-panel software, or use F1 to open the peripheral version view. No hardware is queried.',pdfPage:38},
    {label:'Read first and latest faults by zone',description:'Start the three-zone sample. Identify the two default rows and follow the More indicator to the additional fault.',pdfPage:26},
    {label:'Read device addresses with View Points',description:'Use VIEW POINTS to read a fictional point address, device type and zone. Scroll the point records and use FAULT to return to the zone display.',pdfPage:28},
  ],
  initialState,press,view,
};
