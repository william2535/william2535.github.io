// Original TWINFLEXpro from V2.00, eight-zone training snapshot. Fictional read-only logs.
const manual = 'https://docs.facpmanuals.com/manuals/Fike/twinflexpro-user-guide-rev3.pdf';
const zone = 'Zone 3 — alarm';
const lamps=['FIRE','FAULT','POWER',zone,'POWER FAULT','ZONE — fault','DISABLED','TEST','SYSTEM FAULT','EARTH FAULT',
  'SOUNDER','FIRE OUTPUT','DAY','ROUTINE SERVICE','DELAY','ALARMS','BUZZER SILENCED'];
const zoneBank=Array.from({length:8},(_,i)=>i===2?zone:'Zone '+(i+1));
const fullLampBank=[...new Set([...lamps,...zoneBank])];
const initialClock={date:'031226',time:'102900'};
const dateLabel=d=>d.match(/../g).join('/');
const timeLabel=t=>t.match(/../g).join(':');
const padded=(s,separator)=>s.padEnd(6,'_').match(/../g).join(separator);
const validDate=d=>{
  if(!/^\d{6}$/.test(d))return false;
  const [day,month,year]=d.match(/../g).map(Number);
  const check=new Date(Date.UTC(2000+year,month-1,day));
  return check.getUTCMonth()===month-1&&check.getUTCDate()===day;
};
const validTime=t=>/^\d{6}$/.test(t)&&t.match(/../g).every((v,i)=>Number(v)<(i===0?24:60));
const keyboardLabel=k=>({'up':'UP','down':'DOWN','enter':'ENTER','esc':'ESC'}[k]||/^digit-([0-9])$/.exec(k)?.[1]);
const roles=[{id:'normal',label:'Level 1 · Normal'},{id:'user',label:'Level 2A · User'},{id:'supervisor',label:'Level 2B · Supervisor'},{id:'engineer',label:'Level 3 · Engineer'}];
const roleState={normal:['general','NORM'],user:['user','USER'],supervisor:['supervisor','SUPR'],engineer:['engineer','ENGR']};
const controlAvailable=(s,key)=>key!=='demo-detector'||(s.role==='supervisor'&&s.screen==='testAction'&&s.onTest.includes(Number(s.zoneEntry)));
const menus={
  user:['View Current Events','Test Modes'],
  testModes:['Test Cntrls & Disp','Test Zone'],
  userTests:['Test Cntrls & Disp'],
  controlsTest:['Test LCD Display','Test LEDs','Test Buzzer','Test Keyboard'],
  testTypes:['Silent Test','Audible Test','System Test'],
  general:['View Events'],
  supervisor:['View Current Events','Test Modes','Enable/ Disable','Set Time and Date','View Logs'],
  active:['Current Fires','Current Faults','Current Disables','Current Warnings'],
  logs:['All Event Logs','Fire Logs','Fault Logs','Panel Event Logs'],
};
const parent={fires:['active',0],faults:['active',1],disables:['active',2],warnings:['active',3],
  all:['logs',0],firelog:['logs',1],faultlog:['logs',2],panel:['logs',3],logs:['supervisor',4]};
const records=[
  ['panel','Z00: NA','Day mode ended','03/12/26 08:15:05'],
  ['faultlog','Z03: Demo store','Device missing','03/12/26 09:10:42'],
  ['firelog','Z02: Demo office','Heat/Smoke','03/12/26 10:11:24'],
  ['panel','Z00: NA','Panel power-up','03/12/26 10:28:11'],
];
const initial=()=>({role:'normal',onTest:[],tested:[],zoneEntry:'',clock:initialClock,scenario:'normal',screen:'home',mode:'NORM',cursor:0,note:''});
const show=(s,screen,cursor=0)=>({...s,screen,cursor,note:''});
const alarm=s=>['callpoint','detector'].includes(s.scenario);
const faultRows={
  'zone-fault':[['Z03: Demo store','Device missing']],
  'supply-fault':[['Z00: NA','Mains supply fault']],
  'battery-fault':[['Z00: NA','Batt – Low Vtg']],
  'earth-fault':[['Z00: NA','Earth fault (sample record)']],
  'recorded-faults':[['Z00: NA','Batt – Low Vtg'],['Z00: NA','Earth fault (sample record)']],
};
const isFault=s=>Object.hasOwn(faultRows,s.scenario);
function recent(s){
  if(s.screen==='fires')return alarm(s)?[['Z03: Demo store',s.scenario==='detector'?'Heat/Smoke':'Manual call point']]:[];
  if(s.screen==='faults')return faultRows[s.scenario]||[];
  return [];
}
const history=s=>records.filter(r=>s.screen==='all'||r[0]===s.screen);
function press(s,k){
  const role=roles.find(r=>k==='practice-role:'+r.id);
  if(role&&role.id!==s.role){const [screen,mode]=roleState[role.id];return {...show(s,screen),role:role.id,mode,zoneEntry:''};}
  if(!controlAvailable(s,k))return s;
  if(Object.hasOwn(scenarios,k))return {...initial(),scenario:k,onTest:s.onTest||[],tested:s.tested||[],clock:s.clock||initialClock};
  if(k==='open-supervisor')return {...show(s,'supervisor'),mode:'SUPR',role:'supervisor'};
  if(k==='open-current')return alarm(s)||isFault(s)?{...show(s,'general'),mode:'NORM',role:'normal'}:s;
  if(s.screen==='keyboardTest'){
    const label=keyboardLabel(k);
    if(!label)return s;
    if(k==='esc'&&s.keyboardEsc)return show(s,'controlsTest',3);
    return {...s,lastKey:label,keyboardEsc:k==='esc'};
  }
  if(s.screen==='clock'){
    if(k==='esc')return show(s,'supervisor',3);
    if(k==='up'||k==='down')return {...s,cursor:1-s.cursor,replacing:true,note:''};
    const digit=/^digit-([0-9])$/.exec(k)?.[1];
    if(digit!==undefined){
      const field=s.cursor===0?'date':'time';
      const current=s.replacing?'':s.draftClock[field];
      const next=(current.length===6?'':current)+digit;
      return {...s,draftClock:{...s.draftClock,[field]:next},replacing:false,note:''};
    }
    if(k==='enter'){
      const {date,time}=s.draftClock;
      if(!validDate(date))return {...s,cursor:0,replacing:true,note:'Enter a valid example date as DDMMYY.'};
      if(!validTime(time))return {...s,cursor:1,replacing:true,note:'Enter a valid example time as HHMMSS.'};
      return {...show(s,'supervisor',3),clock:{date,time},note:'Demo clock saved · '+dateLabel(date)+' '+timeLabel(time)+'. History is unchanged.'};
    }
    return s;
  }
  if(s.screen==='lcdTest'||s.screen==='ledTest'){
    if(k==='enter'||k==='esc')return show(s,'controlsTest',s.screen==='lcdTest'?0:1);
    return s;
  }
  if(s.role==='supervisor'&&s.screen==='testInput'){
    const digit=/^digit-([0-9])$/.exec(k)?.[1];
    if(digit!==undefined)return {...s,zoneEntry:(s.zoneEntry+digit).slice(-2),note:''};
    if(k==='enter'){
      const z=Number(s.zoneEntry);
      if(z>=1&&z<=8)return show(s,'testAction');
      return {...s,note:'Select one fictional zone from 01 to 08.'};
    }
  }
  if(s.role==='supervisor'&&s.screen==='testAction'){
    const z=Number(s.zoneEntry);
    if(k==='digit-1')return {...s,onTest:[...new Set([...s.onTest,z])],note:'Silent test started for the demo zone.'};
    if(k==='digit-2')return {...s,onTest:s.onTest.filter(x=>x!==z),tested:s.tested.filter(x=>x!==z),note:'Silent test ended for the demo zone.'};
    if(k==='demo-detector'&&!s.tested.includes(z))return {...s,tested:[...s.tested,z],note:'Fictional detector activated and reset.'};
  }
  if(k==='esc'){
    if(s.screen==='testAction')return {...show(s,'testInput'),zoneEntry:''};
    if(s.screen==='testInput')return show(s,'testTypes');
    if(s.screen==='testTypes')return show(s,'testModes',1);
    if(s.screen==='controlsTest')return show(s,s.role==='user'?'userTests':'testModes');
    if(s.screen==='testModes'||s.screen==='userTests')return show(s,s.role,1);
    if(s.screen==='active')return show(s,s.role==='normal'?'general':s.role);
    const previous=parent[s.screen];
    return previous?show(s,...previous):{...show(s,'home'),mode:'NORM',role:'normal'};
  }
  const choices=s.screen==='active'&&s.mode==='NORM'?menus.active.slice(0,3):menus[s.screen];
  if(choices){
    const number=/^digit-([1-9])$/.exec(k)?.[1];
    if(number&&+number<=choices.length)return show(s,s.screen,+number-1);
    if(k==='enter'){
      const paths={general:['active'],user:['active','userTests'],supervisor:['active','testModes',null,'clock','logs'],
        testModes:['controlsTest','testTypes'],userTests:['controlsTest'],controlsTest:['lcdTest','ledTest',null,'keyboardTest'],testTypes:['testInput',null,null],active:['fires','faults','disables','warnings'],logs:['all','firelog','faultlog','panel']};
      const next=paths[s.screen][s.cursor];
      if(!next)return {...s,note:'This documented option is reference only. No access, control or configuration is changed.'};
      if(next==='keyboardTest')return {...show(s,next),lastKey:'',keyboardEsc:false};
      if(next==='clock')return {...show(s,next),draftClock:{...(s.clock||initialClock)},replacing:true};
      const nextState=next==='testInput'?{...show(s,next),zoneEntry:''}:show(s,next);
      return s.screen==='logs'?show(s,next,history(nextState).length-1):nextState;
    }
  }
  if(k==='up'||k==='down'){
    const count=choices?.length||(s.screen==='home'?0:Math.max(recent(s).length,history(s).length));
    const cursor=Math.max(0,Math.min(count-1,s.cursor+(k==='down'?1:-1)));
    return cursor===s.cursor?s:show(s,s.screen,cursor);
  }
  return s;
}

const scenarios = {
  normal: {
    title: 'Normal indications',
    active: ['POWER'],
    lines: ['Green POWER steady.', 'This lamp indicates that the panel is powered. It does not distinguish mains from standby supply.'],
  },
  detector: {
    title: 'Example: detector alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red steady: detector alarm in this example.'],
  },
  callpoint: {
    title: 'Example: manual call point alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red flashing: manual call point alarm in this example.'],
  },
  'zone-fault': {
    title: 'Example: zone fault',
    active: ['POWER', 'FAULT', 'ZONE — fault'],
    lines: ['General FAULT yellow steady.', 'The separate yellow ZONE fault indicator flashes. The red numbered zone alarm lamp does not indicate this fault.'],
  },
  'battery-fault': {title:'Recorded battery fault',active:['POWER','FAULT','POWER FAULT'],lines:['General FAULT yellow steady.', 'POWER FAULT yellow steady: a recorded battery fault.', 'Fictional status only.']},
  'earth-fault': {title:'Recorded earth fault',active:['POWER','FAULT','EARTH FAULT'],lines:['General FAULT yellow steady.', 'EARTH FAULT yellow flashing: recorded fault indication.', 'Fictional status only.']},
  'recorded-faults': {title:'Two recorded faults',active:['POWER','FAULT','POWER FAULT','EARTH FAULT'],lines:['POWER FAULT yellow steady; EARTH FAULT yellow flashing.', 'Two fictional records are available in Current Faults.']},
  'supply-fault': {
    title: 'Example: mains supply fault',
    active: ['POWER', 'FAULT', 'POWER FAULT'],
    lines: ['General FAULT yellow steady.', 'POWER FAULT yellow flashing. Green POWER remains lit in this example because standby power is supplying the panel.'],
  },
};

export const trainer = {
  id: 'fike-twinflexpro',menuMapId:'fike-twinflexpro',
  title: 'Fike TWINFLEXpro',
  category: 'Fire',
  fascia:'twinflexpro-8',
  scope: 'Original TWINFLEXpro from V2.00, using the 4/8-zone fascia drawing and an eight-zone fictional example. Original eight-zone front and documented role-specific logs, reversible screen and keyboard checks, and a fictional local clock. Not pro² or a repeater.',
  image: 'fike-twinflexpro.webp',
  packId: 'fike-fire',
  source: {title:'Fike TWINFLEXpro Control Panel User Guide · 26-1028 Issue 3',url:manual},
  sources:[{title:'Original TWINFLEXpro Issue 3 V2.00+ manual, visual and current fault examples',url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Fike-TwinflexPro-Fire-Control-Panel-User-Guide.pdf'}],
  roles,controlAvailable,
  controls: [
    {id:'digit-0',label:'0'},
    {id:'demo-detector',label:'Trigger selected demo detector',demo:true},
    ...['up','down','enter','esc'].map(id=>({id,label:id})),
    ...Array.from({length:9},(_,i)=>({id:'digit-'+(i+1),label:String(i+1)})),
    {id:'open-current',label:'Open Normal events demo',demo:true},
    {id:'open-supervisor',label:'Open Supervisor logs demo',demo:true},
    {id:'normal',label:'Show normal indications',demo:true},
    {id:'detector',label:'Show detector alarm',demo:true},
    {id:'callpoint',label:'Show call point alarm',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'supply-fault',label:'Show mains supply fault',demo:true},
    {id:'battery-fault',label:'Show recorded battery fault',demo:true},
    {id:'earth-fault',label:'Show recorded earth fault',demo:true},
    {id:'recorded-faults',label:'Compare two recorded faults',demo:true},
  ],
  workflows: [
    {mapNode:'user-lcd-check',label:'Check the display and fascia lamps',description:'In User or Supervisor practice open Test Modes → Test Cntrls & Disp. Select Test LCD Display or Test LEDs. Enter or Esc returns without affecting the sample scenario.',pdfPage:18},
    {mapNode:'supervisor-keyboard-check',label:'Check a simulated key',description:'Select Test Keyboard and press a demo navigation or number key. The display echoes that key rather than running a menu action. Press Esc twice to leave.',pdfPage:21},
    {mapNode:'demo-clock',label:'Set the offline sample clock',description:'In Supervisor practice, choose Set Time and Date. Use ↑ / ↓ to choose a field, enter sample digits and confirm. This changes only the current FINDR example, never the device clock or previous history entries.',pdfPage:23},
    {label:'Identify the original fascia',description:'Locate the general, numbered zone and separate system-indicator areas on the drawing.',pdfPage:9},
    {label:'Recognise normal power',description:'Find the green POWER lamp and distinguish power availability from mains availability.',pdfPage:13},
    {label:'Compare detector and call point indications',description:'Use the two fictional alarms and compare the steady and flashing numbered red indication described on the display.',pdfPage:13},
    {label:'Distinguish a zone fault from a zone alarm',description:'Find the yellow system ZONE indication and compare it with the numbered red alarm lamp.',pdfPage:13},
    {label:'Read current events without changing the panel',description:'Load a fault, open Normal events demo and choose View Events → Current Faults. Esc restores the chosen item.',pdfPage:16},
    {label:'Compare history filters in Supervisor view',description:'Open the read-only Supervisor demo and choose 5 View Logs. The four documented filters show fictional records; the other system settings are recognition-only.',pdfPage:23},
    {label:'Start and end the Supervisor silent test',description:'Choose Supervisor, then 2 Test Modes → 2 Test Zone → 1 Silent Test. Enter a demo zone from 01 to 08, then use 1 START or 2 END. Other zone tests are recognition only.',pdfPage:21},
    {label:'Recognise a mains supply fault indication',description:'Observe the example of a powered panel with the separate POWER FAULT indication active.',pdfPage:13},
  ],
  initialState:initial,press,
  view(state){
    const scene=scenarios[state.scenario]||scenarios.normal;
    const ledTest=state.screen==='ledTest',lcdTest=state.screen==='lcdTest';
    const indicators=(ledTest?fullLampBank:lamps).map(label=>({label,active:ledTest||scene.active.includes(label)||(label==='TEST'&&(lcdTest||state.onTest.length>0)),
      color:label==='FIRE'||zoneBank.includes(label)?'red':label==='POWER'?'green':'yellow',
      ...(!ledTest&&((label===zone&&state.scenario==='callpoint')||(label==='ZONE — fault'&&state.scenario==='zone-fault')||
      (label==='POWER FAULT'&&state.scenario==='supply-fault')||(label==='EARTH FAULT'&&['earth-fault','recorded-faults'].includes(state.scenario)))?{pattern:'flashing'}:{})}));
    if(state.mode!=='NORM')indicators.push({label:'Controls Enabled',active:true,color:'yellow',...(!ledTest&&state.mode!=='USER'?{pattern:'flashing'}:{})});
    const view=(title,lines,more)=>({title,lines,indicators,mode:state.mode,
      note:state.note||'Fictional training only. No live equipment or access codes.',...more});
    const options=state.screen==='active'&&state.mode==='NORM'?menus.active.slice(0,3):menus[state.screen];
    if(state.screen==='testInput')return view('Silent Test (Zones)',['ENTER ZONE:'+(state.zoneEntry||'00').padStart(2,'0'),'Press Enter Key'],{selectedRow:0,current:'Demo zone '+(state.zoneEntry||'00').padStart(2,'0')});
    if(state.screen==='testAction'){
      const z=Number(state.zoneEntry),active=state.onTest.includes(z);
      return view('Test Zone '+String(z).padStart(2,'0'),['1.START  2.END',active?'Zone in silent test':'Zone not in test',...(state.tested.includes(z)?['Demo detector tested.']:[])],{selectedRow:0,current:active?'Silent test active':'Silent test inactive'});
    }
    if(ledTest)return view('LEDs TESTING',['LEDs ON','Press Enter Key'],{note:'Only simulated lamps are lit. Enter or Esc restores the underlying scenario.'});
    if(lcdTest)return view('LCD DISPLAY TEST',['████████████████','████████████████','TEST indicator on · Enter or Esc'],{displayTest:true,note:'Static sample of the documented LCD fill; no sound or live equipment.'});
    if(state.screen==='keyboardTest')return view('KEYBOARD TESTING',[state.lastKey?state.lastKey+' key PRESSED.':'Press a simulated navigation or number key.',state.keyboardEsc?'Press Esc again to exit.':'Press Esc twice to exit.']);
    if(state.screen==='clock'){
      const {date,time}=state.draftClock;
      return view('Set Time and Date',['DATE: '+padded(date,'/'),'TIME: '+padded(time,':'),'↑/↓ choose field · Enter saves demo'],{selectedRow:state.cursor,note:state.note||'Demo clock only. Enter six digits: DDMMYY or HHMMSS. Esc cancels without saving.'});
    }
    if(state.screen==='engineer')return view('Engineer access',['Configuration is recognition only.','Choose Supervisor to practise silent walk test.']);
    const titles={general:'Normal Menu',user:'User Menu',testModes:'Test Modes',userTests:'Test Modes',controlsTest:'Test Cntrls & Disp',testTypes:'Test Zone',supervisor:'Supervisor Menu',active:'View Current Events',logs:'View Logs',
      fires:'Current Fires',faults:'Current Faults',disables:'Current Disables',warnings:'Current Warnings',
      all:'All Event Logs',firelog:'Fire Logs',faultlog:'Fault Logs',panel:'Panel Event Logs'};
    if(options)return view(titles[state.screen],options.map((x,i)=>(i+1)+'. '+x),{selectedRow:state.cursor,current:options[state.cursor]});
    if(state.screen==='home')return view(scene.title,!state.clock||state.clock===initialClock?scene.lines:[...scene.lines,'Demo clock: '+dateLabel(state.clock.date)+' '+timeLabel(state.clock.time)]);
    if(parent[state.screen]?.[0]==='active'){
      const items=recent(state),r=items[state.cursor];
      return view(titles[state.screen],r?[(state.screen==='faults'?'FAULT':'FIRE')+' '+String(state.cursor+1).padStart(3,'0')+' OF '+String(items.length).padStart(3,'0'),...r]:['No current entries in this sample.']);
    }
    const list=history(state),r=list[state.cursor];
    const pad=n=>String(n).padStart(3,'0');
    return view(titles[state.screen],['EVT '+pad(state.cursor+1)+' OF '+pad(list.length),...r.slice(1)],{current:r[2]});
  },
};
