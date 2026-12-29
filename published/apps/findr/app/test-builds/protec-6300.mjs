// Protec Algo-Tec 6300, not the 6100. Fictional, offline practice only.
const url = 'https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-6300-User-Manual.pdf';
// 93-518-18 Issue 3 Rev 6, software 4.54, p6. Invented pre-existing event display records.
// Source does not establish physical next/previous keys for fire-event browse; dedicated FINDR controls only.
const fireExamples=[
 {zone:'02',loop:'01',address:'009',location:'Demo goods entrance'},
 {zone:'06',loop:'02',address:'033',location:'Demo stair lobby'},
 {zone:'09',loop:'02',address:'048',location:''}
];
const faults = [
  { type: 'Device fault', zone: '03', loop: '01', address: '017', location: 'Training room' },
  { type: 'Device fault', zone: '08', loop: '02', address: '044', location: 'Demo stairwell' },
];
const disabledRecords=[{type:'Address disablement',zone:'03',loop:'01',address:'017',location:'Training room'},{type:'Zone disablement',zone:'08',loop:'02',address:'044',location:'Demo stairwell'}];
const isolationRecords=[...disabledRecords,
 {type:'Address disablement',zone:'05',loop:'01',address:'025',location:'Sample corridor'},
 {type:'Zone disablement',zone:'09',loop:'02',address:'048',location:'Demo stockroom'}];
const currentDisabled=s=>!s.disabled?[]:s.isolationFixture?isolationRecords:disabledRecords;
const isolatedAddressRows=s=>currentDisabled(s).filter(r=>r.type==='Address disablement');
const isolatedZoneRows=s=>currentDisabled(s).filter(r=>r.type==='Zone disablement');
const isolationOptions=s=>['Isolate Address',...(isolatedAddressRows(s).length?['View Addresses Isolated']:[]),'Isolate Zone',...(isolatedZoneRows(s).length?['View Zones Isolated']:[]),'Normalise Disablements'];
const history = [
  { ...faults[0], active: true, timestamp: '09:38:27 04/12/26' },
  { ...faults[1], active: true, timestamp: '09:30:11 04/12/26' },
  { type: 'Previous fire event', zone: '05', loop: '01', address: '022', location: 'Sample corridor', active: false, timestamp: '14:18:05 02/12/26' },
];
const main=['View Faults','View Disablements','Set Up Time','Clear System Fault / Change','Advanced Options','Isolation Menus'];
const advanced=['Display Event Log','Read Analogue Data','View Text','Exchange Devices','RVAV','Disable Outputs','Lamp Test','Enter High Security'];
const roles=[{id:'normal',label:'Normal · Display only'},{id:'user',label:'User'},{id:'high',label:'High security · Engineer'}];
const mainFor=s=>s.printerFitted&&s.printerPending?[main[0],'Print Pending Events',...main.slice(1)]:main;
const optionsFor=s=>[...(s.printerFitted?['Printer Menus']:[]),...advanced,...(s.walkSetup?['Walk Test']:[])];
const printerItems=['Analogue Values','Analogue Values Outside Limits','Event Log','Active Events','Device Data','Program Matrix','Delay Data','Abort Printout'];
const printerRowsDemo=[
 {loop:1,address:1,type:'OPTICAL',v:42,a:43,zone:'01'},
 {loop:1,address:2,type:'MCP',v:null,a:null,zone:'01'},
 {loop:1,address:3,type:'OPTHEAT',v:57,a:55,zone:'02'},
 {loop:1,address:17,type:'OPTICAL',v:63,a:62,zone:'03'},
 {loop:2,address:1,type:'OPTHEAT',v:46,a:44,zone:'06'},
 {loop:2,address:22,type:'OPTICAL',v:51,a:50,zone:'05'},
 {loop:2,address:44,type:'OPTICAL',v:72,a:70,zone:'08'}
];
const reportTypes=['ALL EVENTS','ALL FIRES','ALL FAULTS'];
const detectorTypes=['ALL','OPTICAL','OPTHEAT'];
const printerDateDefault={year:2026,month:12,day:1,hour:0,minute:0,second:0};
const eventDate=e=>e.timestamp.split(' ')[1].split('/').reverse().map((v,i)=>i===0?'20'+v:v).join('-');
const reportDate=c=>[String(c.year),String(c.month).padStart(2,'0'),String(c.day).padStart(2,'0')].join('-');
function paperRows(s){
 const metric=r=>'ADDR '+String(r.address).padStart(3,'0')+' · '+r.type+' · CH1: '+(r.v===null?'not supplied':r.v+' / avg '+r.a)+' · CH2: not supplied';
 if(s.printKind==='Analogue Values')return printerRowsDemo.filter(r=>r.loop===s.printLoop&&r.address>=s.printStart&&r.address<=s.printEnd).map(metric);
 if(s.printKind==='Analogue Values Outside Limits')return printerRowsDemo.filter(r=>r.v!==null&&(s.printDetector===0||r.type===detectorTypes[s.printDetector])&&(s.printAbove?r.v>s.printValue:r.v<s.printValue)).map(r=>'LOOP '+r.loop+' · '+metric(r));
 if(s.printKind==='Event Log')return history.filter(e=>(s.printEventType===0||(s.printEventType===1?e.type==='Previous fire event':e.type==='Device fault'))&&eventDate(e)>=reportDate(s.printDate)).map(e=>e.timestamp+' · '+e.type+' · '+address(e));
 if(s.printKind==='Active Events')return [...(s.fault?faults.map(e=>e.type+' · '+address(e)):[]),...(s.fire?fireExamples.map(e=>'Recorded fire · '+address(e)):[])];
 if(s.printKind==='Device Data')return printerRowsDemo.map(r=>'LOOP '+r.loop+' · ADDR '+String(r.address).padStart(3,'0')+' · SERNUM DEMO-'+r.loop+'-'+r.address+' · ZN '+r.zone+' · TYPE '+r.type+' · groups/settings not inferred');
 if(s.printKind==='Print Pending Events')return history.slice(0,2).map(e=>e.timestamp+' · '+e.type+' · '+address(e));
 return [];
}
 // Rev 6 pp8,14: optional Walk Test follows Enter High Security.

const defaultClock=Object.freeze({day:4,month:12,year:2026,hour:9,minute:0,second:0});
const clockFields=['hour','minute','second','day','month','year'];
const clockPad=v=>String(v).padStart(2,'0');
const dateParts=c=>[clockPad(c.day),clockPad(c.month),clockPad(c.year%100)];
const timeParts=c=>[clockPad(c.hour),clockPad(c.minute),clockPad(c.second)];
const bumpClock=(c,field,delta)=>{
 const limit=(year,month)=>new Date(Date.UTC(year,month,0)).getUTCDate();
 const [lo,hi]=({day:[1,limit(c.year,c.month)],month:[1,12],year:[2000,2099],hour:[0,23],minute:[0,59],second:[0,59]})[field];
 const n={...c,[field]:((c[field]-lo+delta+hi-lo+1)%(hi-lo+1))+lo};
 n.day=Math.min(n.day,limit(n.year,n.month));return n;
};
const initialState = (role='user') => ({role,walkSetup:true,walkZone:0,walkPick:0,walkTested:false,screen:'normal', index:0, location:false, fault:false,disabled:false,clock:defaultClock,printerFitted:false,printerPending:false });
const pathToLabel=(items,label)=>{
 const index=items.indexOf(label);if(index<0)return null;
 const back=items.length-index;
 return [...Array(index<=back?index:back).fill(index<=back?'next':'previous'),'select'];
};
function guideRoutes(s){
 if(s.role!=='user')return [];
 const target=pathToLabel(mainFor(s),'Advanced Options'),options=optionsFor(s);
 if(!target)return [];
 const open=['menu',...target];
 const route=(label,tail=[])=>{const to=pathToLabel(options,label);return to?[...open,...to,...tail].join(' '):null;};
 const walk=s.walkSetup&&!s.fire?route('Walk Test'):null,history=route('Display Event Log',['select','select']),analogue=route('Read Analogue Data');
 // Keep these slots stable for in-progress hint IDs when optional menus are unavailable.
 const mainPath=(label,tail=[])=>{const path=pathToLabel(mainFor(s),label);return path?['menu',...path,...tail].join(' '):null;};
 const isoPath=label=>{const path=pathToLabel(isolationOptions(s),label);return path?mainPath('Isolation Menus',path):null;};
 const printPath=(label,tail=[])=>{const path=pathToLabel(printerItems,label);return s.printerFitted&&path?route('Printer Menus',[...path,...tail]):null;};
 const task=(title,path,keywords,end)=>path?[title,path,keywords,end]:null;
 return [walk?['Find the walk test',walk,'advanced options test zones']:null,
  history?['Read the event log',history,'events history faults']:null,
  analogue?['Read analogue values',analogue,'data loop device address']:null,
  task('View current faults',mainPath('View Faults'),'active fault status','faults'),
  task('View current disablements',mainPath('View Disablements'),'existing disablement status','disablements'),
  task('Read already-isolated addresses',isoPath('View Addresses Isolated'),'existing isolated address device records','isolated-addresses'),
  task('Read already-isolated zones',isoPath('View Zones Isolated'),'existing isolated zone records','isolated-zones'),
  task('Preview existing pending event printout',mainPath('Print Pending Events'),'local pending printer paper preview','paper-preview'),
  task('Preview sample device information',printPath('Device Data',['select']),'local printer device serial report preview','paper-preview'),
  task('Preview sample analogue range',printPath('Analogue Values',['select','select','select']),'local printer analogue range loop report preview','paper-preview'),
  task('Find the fictional clock editor',!s.fire&&!s.walkZone?mainPath('Set Up Time'):null,'time date display','clock-edit'),
  task('Read device location text',route('View Text'),'location name device text read-only','text')
 ];
}

const address = entry => 'Zone ' + entry.zone + ' · Loop ' + entry.loop + ' · Address ' + entry.address;
const cycle = (n, delta, length) => (n+delta+length)%length;
const pad = n => String(n).padStart(2,'0');
const addresses = [['Training reception','Sample plant lobby','Training room'], ['Demo stairwell','Demo office','West sample corridor']];
const records = state => state.filter ? history.filter(e=>e.type==='Device fault') : history;
const withScreen=(state,screen,index=0)=>({...state,screen,index,location:false});
const navigationKeys = ['next','previous'];

const controlsAllowed=(s,key)=>key==='demo-printer-pending'?s.printerFitted&&s.role==='user':key==='demo-printer-option'?s.role==='user':key==='demo-current-fire'?s.role!=='high'&&!s.walkZone:key==='demo-fire-next'||key==='demo-fire-previous'?Boolean(s.fire&&s.screen==='normal'):key==='demo-protec63-detector'?Boolean(s.walkZone&&!s.walkTested):key==='demo-protec63-setup'?s.role==='user'&&!s.walkZone:key==='demo-log'?s.role==='user':true;
function press(state, key) {
  if(state.screen==='lamp-preview'){
    if(key==='tick-lamp')return state.index===0?withScreen(state,'lamp-preview',1):withScreen(state,'advanced',optionsFor(state).indexOf('Lamp Test'));
    if(!key.startsWith('practice-role:')&&!key.startsWith('demo-'))return state;
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...withScreen(state,role.id==='user'?'main':role.id==='high'?'high':'normal'),role:role.id};
  if(key==='demo-protec63-detector')return controlsAllowed(state,key)?{...state,walkTested:true}:state;
  if(key==='demo-protec63-setup'&&controlsAllowed(state,key))return {...withScreen(state,'normal'),walkSetup:!state.walkSetup};
  const resetScenario=()=>({...initialState(state.role),walkSetup:state.walkSetup,walkZone:state.walkZone,walkTested:state.walkTested,clock:state.clock,printerFitted:state.printerFitted,printerPending:state.printerPending});
  if(key==='demo-printer-option'&&controlsAllowed(state,key))return {...withScreen(state,'normal'),printerFitted:!state.printerFitted,printerPending:!state.printerFitted};
  if(key==='demo-printer-pending'&&controlsAllowed(state,key))return {...withScreen(state,'normal'),printerPending:!state.printerPending};
  if(key==='demo-current-fire')return controlsAllowed(state,key)?{...resetScenario(),fire:true,fireIndex:0}:state;
  if(key==='demo-fire-next'||key==='demo-fire-previous')return controlsAllowed(state,key)?{...state,fireIndex:cycle(state.fireIndex,key==='demo-fire-next'?1:-1,fireExamples.length)}:state;
  if (key==='demo-normal') return resetScenario();
  if (key==='demo-faults') return {...resetScenario(),screen:'faults',fault:true,direct:true};
  if (key==='demo-disabled')return {...resetScenario(),disabled:true};
  if (key==='demo-isolations')return {...resetScenario(),disabled:true,isolationFixture:true};
  if (state.role!=='user') return state;
  if (key==='demo-log') return {...resetScenario(),screen:'log',fault:true,direct:true};
  if (!['menu','select',...navigationKeys].includes(key)) return state;
  const {screen,index} = state;
  if(screen==='clock-edit'){
    if(key==='menu'){
      const {clockDraft,clockField,...rest}=state;
      return {...withScreen(rest,'main',mainFor(state).indexOf('Set Up Time')),clock:clockDraft};
    }
    if(key==='select')return {...state,clockField:cycle(state.clockField,1,clockFields.length)};
    return {...state,clockDraft:bumpClock(state.clockDraft,clockFields[state.clockField],key==='next'?1:-1)};
  }
  if(key==='menu'){
    if(screen==='normal') return withScreen(state,'main');
    if(screen==='faults'&&state.direct) return resetScenario();
    if(screen==='main') return withScreen(state,'normal');
    if(screen==='advanced') return withScreen(state,'main',mainFor(state).indexOf('Advanced Options'));
    if(screen==='isolation')return withScreen(state,'main',mainFor(state).indexOf('Isolation Menus'));
    if(screen==='isolated-addresses'||screen==='isolated-zones')return withScreen(state,'isolation',isolationOptions(state).indexOf(screen==='isolated-addresses'?'View Addresses Isolated':'View Zones Isolated'));
    if(screen==='walk')return withScreen(state,'advanced',optionsFor(state).indexOf('Walk Test'));
    if(screen==='faults'||screen==='disablements') return withScreen(state,'main',mainFor(state).indexOf(screen==='faults'?'View Faults':'View Disablements'));
    if(screen==='printer')return withScreen(state,'advanced',optionsFor(state).indexOf('Printer Menus'));
    if(screen==='printer-setup'||screen==='paper-preview')return state.printKind==='Print Pending Events'?withScreen(state,'main',mainFor(state).indexOf('Print Pending Events')):withScreen(state,'printer',printerItems.indexOf(state.printKind));
    return withScreen(state,'advanced',optionsFor(state).indexOf(({log:'Display Event Log',count:'Display Event Log',filter:'Display Event Log',analogue:'Read Analogue Data',text:'View Text'})[screen]||'Display Event Log'));
  }
  const step=key==='next'?1:-1;
  if(screen==='printer'){
    if(key!=='select')return withScreen(state,'printer',cycle(index,step,printerItems.length));
    const kind=printerItems[index];
    if(['Program Matrix','Delay Data','Abort Printout'].includes(kind))return state;
    return {...withScreen(state,'printer-setup'),printKind:kind,printField:0,printLoop:1,printStart:1,printEnd:17,printDetector:0,printAbove:true,printValue:50,printEventType:0,printDate:{...printerDateDefault},printMessage:''};
  }
  if(screen==='printer-setup'){
    const kind=state.printKind;
    if(kind==='Analogue Values'){
      if(key==='select'){
        if(state.printField<2)return {...state,printField:state.printField+1,printMessage:''};
        if(state.printEnd<=state.printStart)return {...state,printMessage:'End must exceed start · demo only'};
        return {...withScreen(state,'paper-preview'),printMessage:''};
      }
      const field=['printLoop','printStart','printEnd'][state.printField];
      return {...state,[field]:cycle(state[field]-1,step,field==='printLoop'?2:191)+1,printMessage:''};
    }
    if(kind==='Analogue Values Outside Limits'){
      if(key==='select')return state.printField<2?{...state,printField:state.printField+1}:withScreen(state,'paper-preview');
      if(state.printField===0)return {...state,printDetector:cycle(state.printDetector,step,detectorTypes.length)};
      if(state.printField===1)return {...state,printAbove:!state.printAbove};
      return {...state,printValue:cycle(state.printValue,step,100)};
    }
    if(kind==='Event Log'){
      if(key==='select')return state.printField<3?{...state,printField:state.printField+1}:withScreen(state,'paper-preview');
      if(state.printField===0)return {...state,printEventType:cycle(state.printEventType,step,reportTypes.length)};
      return {...state,printDate:bumpClock(state.printDate,['','day','month','year'][state.printField],step)};
    }
    return key==='select'?withScreen(state,'paper-preview'):state;
  }
  if(screen==='paper-preview')return state;
  if(screen==='walk'){
    if(key!=='select')return {...state,walkPick:cycle(state.walkPick,step,3)};
    if(state.walkPick===0)return {...withScreen(state,'advanced',optionsFor(state).indexOf('Walk Test')),walkZone:0,walkTested:false};
    return state.walkZone?state:{...state,walkZone:state.walkPick,walkTested:false};
  }
  if(screen==='isolation'){
    const items=isolationOptions(state);
    if(key!=='select')return withScreen(state,screen,cycle(index,step,items.length));
    if(items[index]==='View Addresses Isolated')return withScreen(state,'isolated-addresses');
    if(items[index]==='View Zones Isolated')return withScreen(state,'isolated-zones');
    return state;
  }
  if(screen==='isolated-addresses'||screen==='isolated-zones'){
    const rows=screen==='isolated-addresses'?isolatedAddressRows(state):isolatedZoneRows(state);
    return key==='select'||!rows.length?state:withScreen(state,screen,cycle(index,step,rows.length));
  }
  if(screen==='main'||screen==='advanced'){
    const options=screen==='main'?mainFor(state):optionsFor(state);
    if(screen==='advanced'&&options[index]==='Lamp Test'&&key==='select')return state.fire?state:withScreen(state,'lamp-preview');
    if(screen==='advanced'&&options[index]==='Walk Test'&&key==='select')return state.fire?state:{...withScreen(state,'walk'),walkPick:state.walkZone};
    if(key!=='select') return withScreen(state,screen,cycle(index,step,options.length));
    if(screen==='main'&&options[index]==='Set Up Time')return state.fire||state.walkZone?state:{...withScreen(state,'clock-edit'),clockDraft:{...state.clock},clockField:0};
    if(screen==='main'&&options[index]==='Print Pending Events')return {...withScreen(state,'paper-preview'),printKind:'Print Pending Events'};
    const next=(screen==='main'?{'View Faults':'faults','View Disablements':'disablements','Advanced Options':'advanced','Isolation Menus':'isolation'}:{'Display Event Log':'count','Read Analogue Data':'analogue','View Text':'text','Printer Menus':'printer'})[options[index]];
    return next?{...withScreen(state,next),direct:false,filter:false,field:0,loop:0,block:0,channel:0,average:0,point:0}:state;
  }
  if(screen==='count') return key==='select'?withScreen(state,'filter'):state;
  if(screen==='filter'){
    if(key==='select') return withScreen(state,'log');
    return state.fault?{...state,filter:!state.filter}:state;
  }
  if(screen==='log'){
    if(key==='select') return {...state,location:!state.location};
    return withScreen(state,'log',cycle(index,step,records(state).length));
  }
  if(screen==='faults'&&state.fault&&key!=='select') return withScreen(state,screen,cycle(index,step,faults.length));
  if(screen==='disablements'&&state.disabled&&key!=='select')return withScreen(state,screen,cycle(index,step,currentDisabled(state).length));
  if(screen==='analogue'||screen==='text'){
    const fields=screen==='analogue'?['loop','block','channel','average']:['loop','point'];
    if(key==='select') return {...state,field:cycle(state.field,1,fields.length)};
    const name=fields[state.field];
    return {...state,[name]:cycle(state[name],step,({loop:2,block:2,channel:2,average:5,point:3})[name])};
  }
  return state;
}

function view(state) {
  const {screen,index}=state;
  const indicators=[{label:'Power On',color:'green',active:true},{label:'Fault',color:'amber',active:state.fault},
    {label:'Fire',color:'red',active:Boolean(state.fire),...(state.fire?{pattern:'flashing'}:{})},{label:'Test',color:'amber',active:Boolean(state.walkZone)},{label:'Disablement',color:'amber',active:state.disabled}];
  if(state.fire)for(const zone of [...new Set(fireExamples.map(e=>Number(e.zone)))])indicators.push({label:'Zone '+zone,color:'red',active:true,pattern:'flashing'});
  const activeFault=faults[screen==='faults'?index:0];
  const base={indicators};
  if(screen==='lamp-preview')return {...base,title:'Lamp Test',lines:index===0?['████████████████████','LCD TEST LINE 1']:['LCD TEST LINE 2','████████████████████'],lampPreview:true,note:'Silent visual preview; automatically returns to Advanced Options.'};
  if(state.fire&&screen==='normal'){
    const e=fireExamples[state.fireIndex];
    return {...base,title:'Active fire display',lines:['FIRE '+pad(state.fireIndex+1)+' of '+pad(fireExamples.length)+' ZONE '+e.zone+' LOOP '+e.loop+' ADDR '+e.address,e.location],
      note:'Pre-existing fictional events only. FINDR example controls compare the documented numbered records; physical browse keys are not claimed. Blank location in the third example represents unconfigured text. No live alarm controls.'};
  }
  if(state.role==='high')return {...base,title:'High security',lines:['EXCHANGE DEVICES · reference only','Not an add/remove menu.'],note:'The 6300 documents same-type exchange. This practice build does not reproduce commissioning, access codes, or live devices.'};
  if(screen==='walk'){
    const row='WALK TEST: '+(state.walkPick?'ZONE '+pad(state.walkPick):'OFF');
    const status=state.walkZone&&state.walkPick===state.walkZone?'NOW IN WALK TEST':!state.walkPick&&state.walkZone?'OFF clears the active demo':state.walkZone?'A different zone is in test':'USE ACCEPT TO START';
    return {...base,title:'Walk Test',lines:[row,status],current:row,selectedRow:0,note:state.walkTested?'Fictional detector tested. Choose OFF to end the exercise.':'Next/Previous sets the choice. The centre key selects it. Menu returns without ending the practice test.'};
  }
  if(screen==='isolation'){
    const item=isolationOptions(state)[index]+'?';
    return {...base,title:'Isolation Menus',lines:[item,'Fictional current status views only'],current:item,selectedRow:0,
      note:'Read-only address and zone viewers appear only when matching example records exist. Isolation, normalisation, link and output controls are unavailable; this fixture has no optional delay menu.'};
  }
  if(screen==='isolated-addresses'||screen==='isolated-zones'){
    const isAddress=screen==='isolated-addresses',r=(isAddress?isolatedAddressRows(state):isolatedZoneRows(state))[index];
    return {...base,title:isAddress?'View addresses isolated':'View zones isolated',
      lines:[isAddress?'ADDRESS ISOLATED :-':'ZONE ISOLATED :-',isAddress?'LOOP '+r.loop+' ADDRESS '+r.address:'ZONE '+r.zone],selectedRow:1,
      note:'Pre-existing fictional record. Next/Previous browses the read-only list; Menu returns to the same selected menu option. No changes.'};
  }
  if(screen==='printer'){
    const label=printerItems[index]+'?';
    return {...base,title:'Printer Menus',lines:[label,'Local preview only'],current:label,selectedRow:0,
      note:'Optional fitted fictional printer, archived p14. Program Matrix, Delay Data and Abort Printout remain reference-only. No real printing or configuration.'};
  }
  if(screen==='printer-setup'){
    const kind=state.printKind,field=state.printField;
    let lines=[],current='';
    if(kind==='Analogue Values'){
     lines=['PRINT ANALOGUE VALUES ON LOOP '+pad(state.printLoop),'BETWEEN ADDRESSES '+String(state.printStart).padStart(3,'0')+' AND '+String(state.printEnd).padStart(3,'0')];
     current=['Loop','Start address','End address'][field];
    }else if(kind==='Analogue Values Outside Limits'){
     lines=['PRINT '+detectorTypes[state.printDetector]+' DEVICES '+(state.printAbove?'ABOVE ':'BELOW ')+state.printValue,'DEMO NUMBER FILTER ONLY'];
     current=['Example detector type','Above / below','Fictional number'][field];
    }else if(kind==='Event Log'){
     lines=['PRINT :-',reportTypes[state.printEventType]+' ONWARD FROM '+dateParts(state.printDate).join('/')];
     current=['Event category','Day','Month','Year'][field];
    }else lines=[kind==='Active Events'?'PRINT ALL ACTIVE EVENTS':'PRINT DEVICE DATA','Select for local preview'];
    return {...base,title:kind,lines:state.printMessage?[...lines,state.printMessage]:[...lines,current],current,
      note:'Archived menu labels with a fictional local preview. Next/Previous selects the sample field and Select advances. Numbers are invented, not diagnostic thresholds. Menu returns; no hardware or printer.'};
  }
  if(screen==='paper-preview'){
    const rows=paperRows(state);
    return {...base,title:state.printKind,lines:rows.length?rows:['No matching fictional records'],paperPreview:true,
      note:'Local paper preview only (not a printout), using synthetic fixture records. Menu backs out; no real printing, pending events or settings are changed.'};
  }
  if(screen==='clock-edit'){
    const c=state.clockDraft,parts=[...timeParts(c),...dateParts(c)];
    const rows=parts.map((v,i)=>({text:v+(i<2?':':i===2?' ':i<5?'/':''),selected:i===state.clockField}));
    return {...base,title:'Set Up Time',lines:[timeParts(c).join(':')+' '+dateParts(c).join('/')],clockParts:rows,current:clockFields[state.clockField],
      note:'Only the fictional session clock is edited. Select moves the highlighted field, Next/Previous changes the value, and Menu saves locally. No host clock or networked panel time is changed. Switching example discards an unfinished draft.'};
  }
  if(screen==='main'||screen==='advanced'){
    const label=(screen==='main'?mainFor(state):optionsFor(state))[index]+'?';
    return {...base,title:screen==='main'?'User menu':'Advanced options',lines:[label,'Next / Previous · select with centre key'],
      selectedRow:0,current:label,note:'The centre Silence Alarms key selects only the supported demo screens. Other items are recognition only.'};
  }
  if(screen==='faults'){
    const entry=state.fault?activeFault:null;
    return {...base,title:'View faults',lines:entry?['FAULT '+pad(index+1)+' of '+pad(faults.length),entry.type+' · '+address(entry)]:['VIEW FAULTS','No faults in this scenario'],
      selectedRow:1,current:entry?address(entry):'No faults',note:'Next and Previous browse the fictional fault list.'};
  }
  if(screen==='disablements'){
    const entry=currentDisabled(state)[index]||null;
    return {...base,title:'View disablements',lines:entry?['DIS '+pad(index+1)+' of '+pad(currentDisabled(state).length),entry.type+' · '+address(entry)]:['VIEW DISABLEMENTS','No disablements in this scenario'],selectedRow:1,current:entry?address(entry):'No disablements',note:'Read-only fictional records. Next/Previous browse; nothing can be isolated here.'};
  }
  if(screen==='count'||screen==='filter'){
    const label=screen==='count'?'RESET EVENT COUNTS? NO':state.filter?'FAULTS ONLY':'ALL EVENTS';
    return {...base,title:'Event log counters',lines:['01 FIRE EVENTS      02 FAULT EVENTS',label],selectedRow:1,current:label,
      note:screen==='count'?'The counter reset stays at No. Select to continue safely.':'Select to open the log. Faults Only is available when the demo fault is active.'};
  }
  if(screen==='log'){
    const list=records(state), entry=list[index];
    return {...base,title:'Display event log',lines:['EVENT '+pad(index+1)+(entry.active&&state.fault?'*':'')+' of '+pad(list.length)+' · '+entry.timestamp,
        state.location?entry.location:entry.type+' · '+address(entry)],selectedRow:1,current:state.location?entry.location:'Event '+pad(index+1)+' · '+entry.type,
      note:'Event 01 is newest. An asterisk marks an active record. Select toggles address and location; Menu returns to Advanced Options.'};
  }
  if(screen==='analogue'){
    const start=state.block*8;
    const fields=['LP'+(state.loop+1),'ADD','Ch'+(state.channel+1),'T'+pad(state.average)];
    const numbers=Array.from({length:8},(_,i)=>pad(start+i+1));
    const values=numbers.map((_,i)=>String(48+((i*7+start+state.loop*11+state.channel*13+state.average*3)%15)));
    const displayRows=[[{text:fields[0],id:0},{text:fields[1],id:1},...numbers.map(text=>({text}))],
      [{text:fields[2],id:2},{text:fields[3],id:3},...values.map(text=>({text}))]];
    return {...base,title:'Read analogue data',lines:displayRows.map(row=>row.map(c=>c.text).join(' ')),displayRows,field:state.field,
      current:['Loop '+(state.loop+1),'Addresses '+numbers[0]+' to '+numbers.at(-1),'Channel '+(state.channel+1),'Time average '+fields[3]][state.field],
      note:'Select moves Loop → address block → channel → time average. Readings are fictional, not diagnostic values.'};
  }
  if(screen==='text'){
    const entry=addresses[state.loop][state.point];
    const displayRows=[[{text:'LOOP '+pad(state.loop+1),id:0},{text:'ADDRESS '+pad(state.point+1),id:1},{text:'SMOKE'}],[{text:entry}]];
    return {...base,title:'View text',lines:displayRows.map(row=>row.map(c=>c.text).join(' ')),displayRows,field:state.field,
      current:state.field?'Address '+pad(state.point+1):'Loop '+pad(state.loop+1),note:'Select alternates between loop and address. Next and Previous change the highlighted field.'};
  }
  return {...base,title:'Normal display',lines:[state.fault?'FAULT · 09:00:00 04/12/26':state.disabled?'DISABLEMENT · DEMO':'SYSTEM NORMAL · '+timeParts(state.clock).join(':')+' '+dateParts(state.clock).join('/'),
    state.fault?'DEMO DEVICE FAULT'+(state.printerFitted&&state.printerPending?' · PRINT':''):state.disabled?pad(isolatedAddressRows(state).length)+' ADDR ISOLATED · '+pad(isolatedZoneRows(state).length)+' ZONES ISOLATED':'FINDR TRAINING SITE'+(state.printerFitted&&state.printerPending?' · PRINT':'')],note:state.role==='normal'?'Status only. Choose User mode for practice menus.':state.walkSetup?'Press Menu to enter the fictional user menu. Walk Test is configured in this demo.':'This fictional site does not show Walk Test; use the FINDR scenario control to switch fixture.'};
}

export const trainer = {
  id: 'protec-6300',menuMapId:'protec-6300',
  title: 'Protec Algo-Tec 6300',
  category: 'Fire',
  scope: '6300 1–4 loop panel, 93-518-18 Issue 3 Rev 6, software 4.54. Open-door fascia and a configurable fictional user walk-test scenario; no panel commands.',
  fascia: 'protec-6300-rev6',
  image: 'protec-6300.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6300 Operating Manual · 93-518-18 Issue 3 Rev 6', url },
  roles,controlAvailable:controlsAllowed,guideRoutes,guideInitialState:s=>({...initialState(s.role),walkSetup:s.walkSetup,printerFitted:s.printerFitted,printerPending:s.printerPending,walkZone:s.walkZone,walkTested:s.walkTested,clock:s.clock,fault:s.fault,disabled:s.disabled,...(s.isolationFixture?{isolationFixture:s.isolationFixture}:{}),...(s.fire?{fire:s.fire,fireIndex:s.fireIndex}:{})}),
  guidePosition:s=>[s.fault,s.disabled,s.isolationFixture,s.fire,s.fireIndex,s.walkSetup,s.walkZone,s.walkTested,s.walkPick,s.printerFitted,s.printerPending,s.printKind,s.printField,s.clockField,s.location,s.filter,s.direct],
  controls: [
    {id:'demo-printer-option',label:'Switch fictional printer fitted / unavailable',demo:true},
    {id:'demo-printer-pending',label:'Switch fictional pending / no pending events',demo:true},
    {id:'demo-protec63-detector',label:'Trigger a fictional detector in the test zone',demo:true},
    {id:'demo-protec63-setup',label:'Switch demo site: Walk Test available / hidden',demo:true},
    { id: 'previous', label: 'Previous' },
    { id: 'select', label: 'Select · menu only' },
    { id: 'next', label: 'Next' },
    { id: 'menu', label: 'Menu · back' },
    { id:'demo-current-fire',label:'Show pre-existing fictional fire display',demo:true },
    { id:'demo-fire-previous',label:'Previous fire example',demo:true },
    { id:'demo-fire-next',label:'Next fire example',demo:true },
    { id: 'demo-normal', label: 'Show normal display', demo: true },
    { id: 'demo-faults', label: 'Open sample fault list', demo: true },
    { id: 'demo-disabled', label: 'Show two existing fictional disablements', demo: true },
    {id:'demo-isolations',label:'Show fictional isolated-address and zone records',demo:true},
    { id: 'demo-log', label: 'Open sample event log', demo: true },
  ],
  workflows: [
    {label:'Explore optional fictional printer reports',description:'Enable the fictional printer fixture. Printer Menus now appears in Advanced Options; pending events appear only in the separate pending fixture. Select documented report categories and local previews; no actual print, file, threshold or matrix changes. Hidden printer fixture preserves the original main menu.',pdfPage:14},

    {label:'Set the fictional session clock',description:'In User mode, open Set Up Time. Select cycles through hours, minutes, seconds, day, month and year. Next/Previous changes the highlighted demo field, and Menu saves it only in this session. No networked panel or host clock is changed.',pdfPage:13},

    {label:'Recognise active fire records',description:'Compare the fictional event number, zone, loop, address and location text on the source-backed two-line display. A third record has no programmed location text. The separate FINDR example controls compare records without claiming a physical browse sequence. Returning from existing read-only menus preserves the recorded fire display.',pdfPage:6},
    {label:'Compare existing isolated-address and isolated-zone reports',description:'Load the fictional records example. The local read-only report options are conditional on existing records, as described in the archived guide. Inspect the listed addresses/zones and return. No isolation or normalisation is available.',pdfPage:10},
    {label:'Practise a walk test on a configured fictional site',description:'In User mode, find Walk Test in Advanced Options. Use Next and Previous to choose a demo zone and use the centre Silence Alarms key as menu select. Select OFF to leave the test. Some site configurations hide this menu.',pdfPage:23},

    { label: 'Recognise the normal screen', description: 'Identify the panel state, time and date and a fictional site banner.', pdfPage: 6 },
    { label: 'Browse fictional faults', description: 'Open the sample list then compare the two addresses using Next and Previous.', pdfPage: 9 },
    { label: 'Read the event sequence', description: 'Find the most recent event and compare it with older entries. An asterisk identifies a still-active example.', pdfPage: 21 },
    { label: 'Read analogue values and address text', description: 'Browse sample loops and values in Advanced Options. Select moves the highlighted field.', pdfPage: 22 },
    {label:'Preview the local indicators and LCD',description:'Open Lamp Test in Advanced Options; watch the silent two-line preview and automatic return.',pdfPage:23},
    {label:'View existing sample disablements',description:'Read fictional records through the User menu. Next/Previous browses without changing the records.',pdfPage:9},
    { label: 'Reveal an event’s location', description: 'In the sample log, Select uses the physical key’s menu-only role to switch between an event’s address and location text. Menu closes the viewer.', pdfPage: 21 },
  ],
  initialState, press, view,
};
