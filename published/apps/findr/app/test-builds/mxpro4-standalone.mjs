import {initialService,openService,serviceKey,serviceScreen,serviceSchedule,serviceBanner,serviceFault,checkServiceClock,
  advanceDetector,detectorNote,detectorReading,restoredZones,zoneKey,zoneScreen} from './mx-commissioning.mjs';
import {directory} from "../practice-labels.mjs";
import {benchDeviceStatus,benchDifferences,fitBenchDevice,mx4DeviceKey,readBenchInventory,reconcileBench,removeBenchHardware,renameBenchDevice} from './mx4-bench-devices.mjs';
import {openMx5Label,pressMx5Label,settleMx5Label} from './mx5-label-entry.mjs';
/*
 * FINDR offline fictional trainer. Based on Advanced MxPro 4 user manual 680-015-10A,
 * PDF pages 7–10, 14, 18–19, 22 and 31–32; 680-014-13 pp. 28–38. No live panel or access-control interface.
 */
import {mx4SiteKey,mx4Snapshot,changeMx4Status,mx4SiteReport} from './mxpro4-practice-site.mjs';
const fixtures = [
  {zone:'0008', location:'TRAINING ANNEX', device:'Practice office detector', type:'SMOKE', loop:'1', address:'012', fault:'DEVICE MISSING'},
  {zone:'0021', location:'TRAINING LANDING', device:'Upper landing detector', type:'HEAT', loop:'2', address:'026', fault:'DEVICE MISSING'},
];
const zoneNumbers=fixtures.map(p=>p.zone);
const defaultZones=fixtures.map(p=>p.location);
const zoneName=(s,zone,fallback)=>s.statusExample?fallback:s.zoneLabels[zoneNumbers.indexOf(zone)]??fallback;
const located=(s,p)=>({...p,location:zoneName(s,p.zone,p.location)});
const history = [
  {entry:44, time:'15:20:11', date:'02/12/26', location:fixtures[0], type:'DEVICE MISSING'},
  {entry:43, time:'14:58:42', date:'02/12/26', location:fixtures[1], type:'DEVICE MISSING'},
  {entry:42, time:'12:14:21', date:'02/12/26', location:fixtures[0], type:'FIRE ALARM'},
  {entry:41, time:'10:04:16', date:'01/12/26', location:fixtures[1], type:'FIRE ALARM'},
];

const userPdf='https://vitalsystemservices.co.uk/wp-content/uploads/2023/06/MxPro4-User-Manual.pdf';
const engineerPdf='https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf';
const baseClock={time:'1528',date:'021226'};
const sep=(v,max,c)=>v.padEnd(max,'-').match(/../g).join(c);
const validTime=v=>/^\d{4}$/.test(v)&&Number(v.slice(0,2))<24&&Number(v.slice(2))<60;
const parseDate=v=>new Date(Date.UTC(2000+Number(v.slice(4)),Number(v.slice(2,4))-1,Number(v.slice(0,2))));
const validDate=v=>/^\d{6}$/.test(v)&&parseDate(v).getUTCDate()===Number(v.slice(0,2))&&parseDate(v).getUTCMonth()+1===Number(v.slice(2,4));
const clockLabel=v=>sep(v.time,4,':')+' '+sep(v.date,6,'/');
const padded=n=>String(n).padStart(3,'0');
const deviceRows=s=>s.benchInventory.devices;
const asPoint=r=>({...fixtures[r.loop-1],address:padded(r.address),device:r.name||'Device '+r.id,type:'SMOKE',row:r,
  fault:r.learned?(r.fitted?'NORMAL':'DEVICE MISSING'):'UNKNOWN DEVICE'});
const deviceRoster=s=>s.archive?s.archive.report.devices:[...(s.statusExample?fixtures.map(p=>({...p,fault:'NORMAL'})):fixtures),...deviceRows(s).filter(p=>p.learned).map(asPoint)].map(p=>located(s,p))
  .sort((a,b)=>a.loop.localeCompare(b.loop)||a.address.localeCompare(b.address));
const zoneIds=s=>deviceRoster(s).filter((p,i,rows)=>rows.findIndex(q=>q.zone===p.zone)===i).map(f=>f.zone);
const activeFaults=s=>s.archive?s.archive.report.faults:[...deviceRows(s).filter(p=>p.fitted!==p.learned).map(asPoint),...(s.statusExample?[]:fixtures)].map(p=>located(s,p));
const zonesInFault=s=>activeFaults(s).filter((r,i,rows)=>rows.findIndex(p=>p.zone===r.zone)===i);
const zoneFaults=s=>activeFaults(s).filter(p=>p.zone===zonesInFault(s)[s.faultIndex]?.zone);
const byZone=s=>deviceRoster(s).filter(p=>p.zone===zoneIds(s)[s.reportIndex]);
const loopRoster=s=>deviceRoster(s).filter(p=>p.loop===String(s.loop));
const panelSamples=[
  ['01.0','Sounder A','5.5 V','Normal'],['01.1','Sounder B','5.6 V','Normal'],
  ['02.0','Sounder A Load','0 mA','Normal'],['02.1','Sounder B Load','0 mA','Normal'],
  ['03.0','Battery','26.9 V','Normal'],['04.0','Charger','27.5 V','Normal'],['05.0','Earth Monitor','1.3 V','Normal'],
  ['06.0','Aux Supply','44 mA','Normal'],['07.0','1st Loop Load','41 mA','Normal'],
  ['08.0','1st Loop V.Out','27.5 V','Normal'],['09.0','1st Loop V.In','26.3 V','Normal'],
  ['07.1','2nd Loop Load','33 mA','Normal'],['08.1','2nd Loop V.Out','27.1 V','Normal'],['09.1','2nd Loop V.In','26.2 V','Normal'],
  ...Array.from({length:8},(_,i)=>['10.'+i,'Panel Switch Input','L','Normal']),
  ['11.0','Relay 1','—','Normal'],['11.1','Relay 2','—','Normal'],['11.2','Output 1','—','Normal'],['11.3','Output 2','—','Normal'],
];
// Isolated, fictional display snapshots for the operator manual pp.11–16.
const fireRecords=[
 {zone:'0008',location:'TRAINING ANNEX',device:'Annex call point',type:'CALL POINT',loop:'1',address:'044'},
 {zone:'0008',location:'TRAINING ANNEX',device:'Practice office detector',type:'SMOKE',loop:'1',address:'012'},
 {zone:'0021',location:'TRAINING LANDING',device:'Upper landing detector',type:'HEAT',loop:'2',address:'026'},
];
const alarmRecords=[{zone:'0021',location:'TRAINING LANDING',device:'Upper landing detector',type:'HEAT',loop:'2',address:'026'}];
const disabledInputRecords=[
 {...fixtures[0],fault:'NORMAL',disabled:true},
 {...fireRecords[0],fault:'NORMAL',disabled:false},
 {...fixtures[1],fault:'NORMAL',disabled:true},
];
const disabledOutputRecords=[
 {zone:'0008',location:'TRAINING ANNEX',device:'Demo annex sounder',type:'SOUNDER',loop:'1',address:'051.0',disabled:true,state:'OFF'},
 {zone:'0008',location:'TRAINING ANNEX',device:'Demo status relay',type:'RELAY',loop:'2',address:'061.1',disabled:false,state:'*ON'},
];
const exampleKeys={'demo-fire-example':'fire','demo-disable-example':'disabled','demo-alarm-example':'alarm','demo-fault-example':null};
const exampleControl=s=>!s.archive&&!s.onTest.length&&['home','main','level1','viewMenu','conditionZones','conditionZoneText','conditionPoints','conditionDetail'].includes(s.screen);
const conditionRows=s=>s.conditionKind==='fire'?fireRecords:s.conditionKind==='alarm'?alarmRecords:s.conditionKind==='input'?disabledInputRecords:disabledOutputRecords;
const conditionZones=s=>conditionRows(s).filter((p,i,a)=>a.findIndex(q=>q.zone===p.zone)===i);
const conditionPoints=s=>conditionRows(s).filter(p=>p.zone===conditionZones(s)[s.conditionZone]?.zone);
const startCondition=(s,kind,from)=>({...s,screen:'conditionZones',conditionKind:kind,conditionFrom:from,conditionZone:0,conditionPoint:0});
const conditionName={fire:'Fires',alarm:'Alarms',input:'Inputs',output:'Outputs'};
const fireFooter=()=>['2 Zones in Fire · Last Fire in Z0021','TRAINING LANDING'];
const networkNodes=['1  LOCAL','2  Level-2','3  Level-1','4  —'];
// Exact Rev 13 Commission labels; samples are not operating parameters.
const setupRows=[
  ['THIS NETWORK NODE','Reference only'],['NEXT NETWORK NODE','Reference only'],['PANEL ZONE','Reference only'],
  ['SERVICE NUMBER','Demo contact not entered'],['SERVICE DUE DATE','15 JAN 2027 · 10:00 (demo)'],
  ['TRACE LOGGING MODE','STANDARD (demo, read only)'],['DETECTOR BLINKING','Reference only'],['COMPANY LCD LOGO','Reference only'],
  ['EARTH FAULT NOTIFICATION','Reference only'],['ROUTING INTERFACE','Reference only'],['RESOUND ALARMS','Reference only'],
  ['PROGRAM ID','Demo MxPro 4 software'],['CONFIG DATA','APOLLO (demo, read only)'],
];
const commissionPanelRows=[
  ['001.0','Normal','VOLTAGE','5.5 V','Demo panel reference A'],
  ['001.1','Normal','VOLTAGE','5.6 V','Demo panel reference B'],
  ['002.0','Normal','CURRENT','0 mA','Demo load reference A'],
  ['002.1','Normal','CURRENT','0 mA','Demo load reference B'],
  ['014.0','Reference only','AC Fail Delay','—','Protection delay · not editable'],
];
const commissionReference={
  PASSWORDS:['PASSWORDS','Level 2 and Level 3 access settings','Reference only. No credentials, prompts or changes.'],
  'PC-LINK':['PC-LINK','PC configuration link','Reference only. No transfer or hardware connection.'],
  CALIBRATE:['CALIBRATE','Loop calibration','Reference only. No calibration or device commands.'],
};
const outputSamples=[
  ['0008','051.0','OFF','SOUNDER','Demo annex indicator circuit','1','TRAINING ANNEX'],
  ['0008','052.0','OFF','SOUNDER','Demo entrance indicator circuit','1','TRAINING ANNEX'],
  ['0008','061.1','*ON','RELAY','Demo status indicator','2','TRAINING ANNEX'],
  ['0021','062.0','OFF','RELAY','Demo landing indicator circuit','2','TRAINING LANDING'],
  ['0030','063.0','OFF','SOUNDER','Demo reception indicator circuit','2','TRAINING RECEPTION'],
];
const reportZones=s=>s.report==='OUTPUTS'?[...new Set(outputSamples.map(v=>v[0]))]:zoneIds(s);
const selections=(s,rows,handler)=>({ ...s, reportIndex:bound(s.reportIndex+handler,rows.length-1) });
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const root=s=>s.role==='al1'?'level1':s.role==='al3'?'commission1':'main';
const menus = {
  level1:[['ENABLE CONTROLS','VIEW'],['LED TEST','STATUS']],
  commission1:[['LOOPS','ZONES','EXIT'],['OUTPUTS','TIME/DATE','VIEW'],[null,'Next Menu',null]],
  commission2:[['PASSWORDS','PANEL','PC-LINK'],['SETUP',null,null],[null,'Next Menu',null]],
  loopSelect:[['1st-Loop','2nd-Loop']],
  loopMenu:[['VIEW/EDIT','AUTO LEARN','CALIBRATE'],[null,'DRIVER',null]],
  learnNew:[['ACCEPT NEW DEVICE'],['REJECT NEW DEVICE'],['ACCEPT ALL NEW DEVICES'],['REJECT ALL NEW DEVICES']],
  learnMissing:[['KEEP THIS DEVICE'],['DELETE THIS DEVICE'],['KEEP ALL MISSING'],['DELETE ALL MISSING']],
  testMenu:[['ZONES','DISPLAY','BUZZER','PRINTER'],['OUTPUTS']],
  testSounders:[['WITHOUT SOUNDERS'],['WITH SOUNDERS']],
  testExit:[['FINISHED TEST'],['KEEP ZONES IN TEST']],
  // Level 2 panel screen, manual pp. 17–18. Non-training branches are recognition only.
  main: [['VIEW','DISABLE','ENABLE'],['TEST','PRINT','COMMISSION'],[null,'STATUS',null]],
  printMenu:[['INPUTS','OUTPUTS','FAULTS','DISABLED'],['LOG','FEED-PAPER','SETUP PRINTER',null]],
  printLog:[['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
  // The MxPro 4's entire VIEW menu fits on one two-row screen (PDF p. 19).
  viewMenu: [['FIRES','FAULTS','ALARMS','DISABLED','LOG'],['INPUTS','OUTPUTS','PANEL','NETWORK','LOGIC']],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
};
const submenuParents = {
  main:'home',level1:'home',commission1:'home',commission2:'commission1',loopSelect:'commission1',loopMenu:'loopSelect',loopList:'loopMenu',learnNew:'loopMenu',learnMissing:'loopMenu',learnSummary:'loopMenu',
};
const selectMenu = (state, screen, row = 0, column = 0) => ({...state, screen, row, column});
const listEntries = state => {
  const entries=state.archive?state.archive.report.history:history;
  return state.fireOnly?entries.filter(item=>item.type==='FIRE ALARM'):entries;
};
const scrollKeys = ['up','down'];
const bound = (value, max) => Math.max(0, Math.min(value, max));
const numbered = value => String(value).padStart(4,'0');

// Independent Mx-4200 680-015-10A pp18,34–36: actual direct Print
// menu. Paper records use this model's separate fictional fixtures.
const printerAllowed=s=>s.role==='al2'&&!s.archive&&!s.onTest.length&&['home','main','printMenu'].includes(s.screen);
const printedPoints=s=>deviceRoster(s).map(p=>({zone:p.zone,text:p.device,loop:p.loop,address:p.address+'.0',state:s.statusExample==='disabled'&&disabledInputRecords.some(q=>q.disabled&&q.loop===p.loop&&q.address===p.address)?'Disabled':p.fault,value:'Fictional sample'}));
const printRows=(s,kind)=>{
 if(kind==='INPUTS')return printedPoints(s);
 if(kind==='OUTPUTS')return outputSamples.map(([zone,address,state,type,text,loop])=>({zone,text,loop,address,state:s.statusExample==='disabled'&&disabledOutputRecords.some(q=>q.disabled&&q.loop===loop&&q.address===address)?'Disabled':state,value:'Fictional sample'}));
 if(kind==='FAULTS')return activeFaults(s).map(p=>({zone:p.zone,text:p.device,loop:p.loop,address:p.address+'.0',state:p.fault,value:'Fictional sample'}));
 if(s.statusExample!=='disabled')return [];
 return (kind==='DISABLED-INPUTS'?disabledInputRecords:disabledOutputRecords).filter(p=>p.disabled)
   .map(p=>({zone:p.zone,text:p.device,loop:p.loop,address:p.address+(kind==='DISABLED-INPUTS'?'.0':''),state:'Disabled',value:'Fictional sample'}));
};
const printRangeStart=(s,kind)=>{
 const rows=printRows(s,kind);
 if(!rows.length)return {...s,feedback:'No matching fictional records in this condition.'};
 const zones=rows.map(r=>Number(r.zone));
 return {...s,screen:'printRange',printKind:kind,printRange:[Math.min(...zones),Math.max(...zones)],printField:0,printDigits:''};
};
const printTitle=s=>s.printKind==='FAULTS'?zonesInFault(s).length+' Zones in Fault':s.printKind.startsWith('DISABLED-')?new Set(printRows(s,s.printKind).map(r=>r.zone)).size+' Zone(s) with '+(s.printKind.endsWith('INPUTS')?'Inputs':'Outputs')+' Disabled':s.printKind;
const paperPreview=(s,rows,caption)=>({...s,screen:'printPreview',paperRows:rows,paperTitle:caption,printDigits:''});
const printBack=s=>selectMenu({...s,printDigits:'',paperRows:[],paperTitle:''},'printMenu',s.row,s.column);

function initialState(role='al2') {
  return {role,service:initialService(4),zoneLabels:[...defaultZones],entry:'',pointTest:null,printerFitted:false,onTest:[],tested:[],testParent:'main',benchInventory:readBenchInventory(),screen:'home',row:0,column:0,faultIndex:0,faultPoint:0,faultReturn:'home',eventIndex:0,fireOnly:false,feedback:'',clock:baseClock,loop:1,reportIndex:0,pointIndex:0,pointPage:0};
}

function movePointer(grid, state, key) {
  const {row,column} = state;
  const delta = key === 'up' || key === 'left' ? -1 : 1;
  if (key === 'up' || key === 'down') {
    const next = row + delta;
    if (!grid[next]) return state;
    const validColumns = grid[next].map((label,index) => label !== null ? index : -1).filter(index => index >= 0);
    const closest = validColumns.reduce((best,index) => Math.abs(index-column) < Math.abs(best-column) ? index : best, validColumns[0]);
    return {...state,row:next,column:closest};
  }
  if (!['left','right'].includes(key) || !grid[row]?.[column+delta]) return state;
  return {...state,column:column+delta};
}

const benchKeys=['demo-add-spare','demo-remove-spare'];
const canChangeSpare=s=>!s.pointTest&&!s.statusExample&&s.onTest.length===0&&['home','main','level1','commission1','loopMenu','loopList'].includes(s.screen);
function press(previous, key) {
  const state = previous.feedback ? {...previous,feedback:''} : previous;
  const {screen} = state;
  if(key==='demo-printer-option'){
    if(!printerAllowed(state))return previous;
    return {...state,printerFitted:!state.printerFitted,feedback:state.printerFitted?'Optional printer sample removed.':'Optional fictional printer sample loaded.',screen:screen==='printMenu'?'main':screen,row:screen==='printMenu'?1:state.row,column:screen==='printMenu'?1:state.column};
  }
  if(screen==='printRange'){
    if(key==='esc')return printBack(state);
    if(key==='up'||key==='down')return {...state,printField:key==='down'?1:0,printDigits:''};
    const digit=/^digit-([0-9])$/.exec(key)?.[1];
    if(digit!==undefined){const text=(state.printDigits+digit).slice(0,4),range=[...state.printRange];range[state.printField]=Number(text);return {...state,printRange:range,printDigits:text};}
    if(key==='right'){
      const [first,last]=state.printRange;
      if(first<1||last<first||last>9999)return {...state,feedback:'Choose a valid fictional zone range. First must not exceed Last.'};
      const rows=printRows(state,state.printKind).filter(r=>Number(r.zone)>=first&&Number(r.zone)<=last).map(r=>[r.zone+' · Loop '+r.loop+' A'+r.address,r.text,r.state+' · '+r.value]);
      return paperPreview(state,rows,printTitle(state)+' · Zones '+first+'–'+last);
    }
    return previous;
  }
  if(screen==='printPreview'){
    if(key==='esc')return printBack(state);
    if(key==='enter'&&state.printKind==='DISABLED-INPUTS'&&printRows(state,'DISABLED-OUTPUTS').length)return printRangeStart({...state,paperRows:[],paperTitle:''},'DISABLED-OUTPUTS');
    if(key==='enter')return printBack(state);
    return previous;
  }
  if(screen==='printCounter')return key==='esc'||key==='enter'?printBack(state):previous;
  if(screen==='printLog'){
    if(key==='esc')return selectMenu(state,'printMenu',1,0);
    if(key!=='enter')return movePointer(menus.printLog,state,key);
    if(state.row===2)return {...state,screen:'printCounter',row:1,column:0};
    const rows=listEntries({...state,fireOnly:state.row===1}).map(r=>[r.date+' '+r.time,r.type,r.location.device+' · Zone '+r.location.zone]);
    return paperPreview({...state,row:1,column:0,printKind:'LOG'},rows,state.row===1?'FIRE EVENTS ONLY':'ALL EVENTS');
  }
  if(screen==='commissionPrompt'){
    if(key==='esc')return selectMenu({...state,commissionReturn:null},state.commissionReturn.screen,state.commissionReturn.row,state.commissionReturn.column);
    if(key==='enter'&&state.role==='al2'&&!state.onTest.length){
      const clean=selectMenu({...state,commissionReturn:null},state.commissionReturn.screen,state.commissionReturn.row,state.commissionReturn.column);
      return press(clean,'practice-role:al3');
    }
    return previous;
  }
  if(state.archive){
    if(key.startsWith('practice-role:')||key.startsWith('demo-')||key==='sample-detector')return previous;
    if(key==='enter'){
      const selected=menus[screen]?.[state.row]?.[state.column];
      if(screen==='main'&&!['VIEW','STATUS'].includes(selected))return {...state,feedback:'Archive practice uses VIEW. Switch back to the bench for the other exercises.'};
      if(screen==='viewMenu'&&!['FAULTS','INPUTS','LOG'].includes(selected))return {...state,feedback:'Archive practice uses FAULTS, INPUTS and LOG.'};
    }
  }
  if(Object.hasOwn(exampleKeys,key)){
    if(!exampleControl(state))return previous;
    return {...state,statusExample:exampleKeys[key],screen:'home',row:0,column:0,feedback:''};
  }
  if(screen.startsWith('condition')&&!key.startsWith('practice-role:')){
    const rows=conditionZones(state),points=conditionPoints(state);
    if(key==='esc'||key==='left'){
      if(screen==='conditionDetail')return {...state,screen:'conditionPoints'};
      if(screen==='conditionPoints')return {...state,screen:state.conditionKind==='input'?'conditionZoneText':'conditionZones'};
      if(screen==='conditionZoneText')return {...state,screen:'conditionZones'};
      if(screen==='conditionZones'){
        if(state.conditionKind==='input'&&state.statusExample==='disabled')return startCondition(state,'output',state.conditionFrom);
        return selectMenu(state,state.conditionFrom,state.conditionFrom==='viewMenu'?0:0,state.conditionFrom==='viewMenu'?(state.conditionKind==='fire'?0:state.conditionKind==='alarm'?2:3):0);
      }
    }
    if(key==='up'||key==='down'){
      const delta=key==='up'?-1:1;
      if(screen==='conditionZones')return {...state,conditionZone:bound(state.conditionZone+delta,rows.length-1),conditionPoint:0};
      if(screen==='conditionPoints')return {...state,conditionPoint:bound(state.conditionPoint+delta,points.length-1)};
    }
    if(key==='right'){
      if(screen==='conditionZones')return {...state,screen:state.conditionKind==='input'?'conditionZoneText':'conditionPoints',conditionPoint:0};
      if(screen==='conditionZoneText')return {...state,screen:'conditionPoints',conditionPoint:0};
      if(screen==='conditionPoints'&&state.conditionKind==='input')return {...state,screen:'conditionDetail'};
    }
    return previous;
  }
  if(screen==='namePoint'){
    if(key==='esc')return {...state,screen:'loopList',labelDraft:null};
    if(key==='enter')return {...state,screen:'loopList',labelDraft:null,benchInventory:renameBenchDevice(state.benchInventory,state.labelDevice,state.labelDraft.text),feedback:'Fictional device text saved.'};
    return {...state,labelDraft:pressMx5Label(state.labelDraft,key)};
  }
  if(benchKeys.includes(key)||/^demo-unfit-[1-9][0-9]*$/.test(key)){
    if(!canChangeSpare(state))return previous;
    const removing=key!=='demo-add-spare',target=Number(key.slice(11));
    const benchInventory=removing?removeBenchHardware(state.benchInventory,target):fitBenchDevice(state.benchInventory,
      ['loopList','loopMenu'].includes(screen)?state.loop:1);
    const row=benchInventory.devices.find(p=>p.id===state.benchInventory.nextId);
    const next={...state,benchInventory,addressDraft:'',feedback:removing?'Simulated detector removed from the loop.':
      row?'Fitted Device '+row.id+' · '+mx4DeviceKey(row.loop,row.address)+' · Unknown Device. Use AUTO LEARN.':'No free Apollo address on this demo loop.'};
    if(screen==='loopList')next.reportIndex=bound(state.reportIndex,loopRoster(next).length-1);
    return next;
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return role.id===state.role?state:selectMenu({...initialState(role.id),benchInventory:state.benchInventory,clock:state.clock,service:state.service,zoneLabels:state.zoneLabels,statusExample:state.statusExample},root({role:role.id}));
  if(screen==='setupService'||screen==='setupDue')return serviceKey(state,key,'commissionSetup');
  if(screen==='buzzerTest'){
    if(key==='esc'){
      const {buzzerChecks,...rest}=state;
      return selectMenu(rest,'testMenu',0,2);
    }
    return key==='enter'?{...state,buzzerChecks:state.buzzerChecks+1}:state;
  }
  if(screen==='displayTest'){
    if(key==='esc')return selectMenu(state,'testMenu',0,1);
    if(key==='demo-display-idle')return selectMenu(state,'home');
    const glyph={up:'↑',down:'↓',left:'←',right:'→',enter:'✓'}[key] ?? /^digit-([0-9])$/.exec(key)?.[1];
    return glyph===undefined?state:{...state,displayKey:glyph};
  }
  if(screen==='testZones'&&state.role!=='al1'){
    if(key==='esc')return selectMenu(state,state.onTest.length?'testExit':'testMenu');
    if(scrollKeys.includes(key))return {...state,testRow:bound(state.testRow+(key==='up'?-1:1),fixtures.length-1)};
    if(key==='enter')return {...state,onTest:state.onTest.includes(state.testRow)?state.onTest.filter(x=>x!==state.testRow):[...state.onTest,state.testRow],tested:state.tested.filter(x=>x!==state.testRow)};
    if(key==='sample-detector'&&state.onTest.includes(state.testRow)&&!state.tested.includes(state.testRow))return {...state,tested:[...state.tested,state.testRow]};
    return state;
  }
  if(screen==='clock'){
    if(key==='esc')return selectMenu({...state,clockDraft:null},'commission1',1,1);
    if(scrollKeys.includes(key))return {...state,clockField:key==='up'?0:1,replaceClock:true};
    const field=state.clockField===0?'time':'date',max=field==='time'?4:6;
    const d=/^digit-([0-9])$/.exec(key)?.[1];
    if(d!==undefined){
      const prior=state.replaceClock?'':state.clockDraft[field];
      return {...state,replaceClock:false,clockDraft:{...state.clockDraft,[field]:(prior.length>=max?'':prior)+d}};
    }
    if(key==='enter'){
      const valid=field==='time'?validTime(state.clockDraft.time):validDate(state.clockDraft.date);
      if(!valid)return {...state,replaceClock:true,feedback:'Enter a valid '+field+' for the fictional clock.'};
      const other=field==='time'?'date':'time';
      const otherValid=other==='time'?validTime(state.clockDraft.time):validDate(state.clockDraft.date);
      if(!otherValid)return {...state,feedback:'Complete or cancel the other field before saving.'};
      return checkServiceClock({...state,clock:{...state.clockDraft},replaceClock:true,feedback:'Demo clock saved. Event history is unchanged.'});
    }
    return state;
  }
  if(screen==='loopPointConfirm'){
    if(key==='esc')return {...state,screen:'loopList'};
    const p=loopRoster(state)[state.reportIndex];
    if(key==='enter'&&p?.row?.fitted&&p.row.learned&&state.role==='al3'&&!state.statusExample&&!state.onTest.length)
      return {...state,screen:'loopList',pointTest:{address:p.address,phase:0}};
    return state;
  }
  if(screen==='loopList'){
    const list=loopRoster(state);
    if(scrollKeys.includes(key))return selections({...state,pointTest:null,addressDraft:''},list,key==='up'?-1:1);
    if(key==='esc'){
      if(state.addressDraft)return {...state,addressDraft:''};
      return selectMenu({...state,pointTest:null},'loopMenu');
    }
    if(state.pointTest)return state;
    const digit=/^digit-([0-9])$/.exec(key)?.[1];
    if(digit!==undefined)return {...state,addressDraft:((state.addressDraft||'')+digit).slice(0,4)};
    if(key==='enter'&&(state.addressDraft||state.pointPage===0)){
      const draft=state.addressDraft;
      const index=draft?list.findIndex(p=>draft.length===4?p.address+'0'===draft:p.address===draft.padStart(3,'0')):state.reportIndex;
      if(index<0)return {...state,addressDraft:'',feedback:'Address not in this demo loop.'};
      const selected={...state,reportIndex:index,addressDraft:'',pointPage:0};
      if(state.role!=='al3'||state.statusExample||state.onTest.length||!list[index]?.row?.fitted)
        return {...selected,feedback:'Select an enrolled, fitted detector on the demo bench. Missing points cannot respond.'};
      return {...selected,screen:'loopPointConfirm'};
    }
    if(key==='enter'&&state.pointPage===1&&list[state.reportIndex]?.row){
      const row=list[state.reportIndex].row;
      return {...state,screen:'namePoint',labelDevice:row.id,labelDraft:openMx5Label(row.name,row.suggested)};
    }
    if(key==='left'||key==='right')return {...state,addressDraft:'',pointPage:bound(state.pointPage+(key==='right'?1:-1),3)};
  }
  if(screen==='commissionSetup'){
    if(scrollKeys.includes(key))return selections(state,setupRows,key==='up'?-1:1);
    const chosen=setupRows[state.reportIndex][0];
    if(key==='right'&&['PROGRAM ID','CONFIG DATA'].includes(chosen))return {...state,screen:'setupChecksum'};
    if(key==='enter'&&chosen==='SERVICE NUMBER')return openService(state,'setupService');
    if(key==='enter'&&chosen==='SERVICE DUE DATE')return openService(state,'setupDue');
    if(key==='enter')return {...state,feedback:'This row is read-only.'};
  }
  if(screen==='setupChecksum'&&(key==='left'||key==='esc'))return {...state,screen:'commissionSetup'};
  if(screen==='commissionPanel'){
    if(scrollKeys.includes(key))return selections(state,commissionPanelRows,key==='up'?-1:1);
    if(key==='left'||key==='right')return {...state,pointPage:key==='right'?1:0};
    if(key==='enter')return {...state,feedback:'The fictional circuits and assignments cannot be edited.'};
  }
  if(screen==='commissionOutputs'){
    if(scrollKeys.includes(key))return selections(state,fixtures,key==='up'?-1:1);
    if(key==='enter')return {...state,feedback:'Output grouping, cause, delay, mode and wait are reference-only; no changes are simulated.'};
  }
  if(screen==='commissionZones'||screen==='zoneEdit')return zoneKey(state,key,zoneNumbers,'commissionZones','reportIndex');
  if(screen==='viewZones'){
    const z=reportZones(state);
    if(scrollKeys.includes(key))return selections(state,z,key==='up'?-1:1);
    if(key==='right')return {...state,screen:state.report==='INPUTS'?'viewZoneText':'viewPoints',pointIndex:0};
  }
  if(screen==='viewZoneText'){
    if(key==='right')return {...state,screen:'viewPoints',pointIndex:0};
    if(key==='left')return {...state,screen:'viewZones'};
  }
  if(screen==='viewPoints'){
    const points=state.report==='INPUTS'?byZone(state):outputSamples.filter(p=>p[0]===reportZones(state)[state.reportIndex]);
    if(scrollKeys.includes(key))return {...state,pointIndex:bound(state.pointIndex+(key==='down'?1:-1),Math.max(0,points.length-1))};
    if(key==='right'&&state.report==='INPUTS')return {...state,screen:'viewPointDetail'};
    if(key==='left')return {...state,screen:state.report==='INPUTS'?'viewZoneText':'viewZones'};
  }
  if(screen==='viewPointDetail'&&key==='left')return {...state,screen:'viewPoints'};
  if(screen==='panelReport'&&scrollKeys.includes(key))return selections(state,panelSamples,key==='up'?-1:1);
  if(screen==='viewReport'&&state.report==='NETWORK'&&scrollKeys.includes(key))return selections(state,networkNodes,key==='up'?-1:1);
  if(screen==='events'){
    const digit=/^digit-([0-9])$/.exec(key)?.[1];
    if(digit!==undefined)return {...state,eventDraft:((state.eventDraft||'')+digit).slice(-4)};
    if(key==='enter'&&state.eventDraft){
      const at=listEntries(state).findIndex(e=>e.entry===Number(state.eventDraft));
      return at<0?{...state,eventDraft:'',feedback:'No matching entry in the selected fictional log.'}:{...state,eventDraft:'',eventIndex:at};
    }
  }
  if (key === 'esc') {
    if(screen==='printMenu')return selectMenu(state,'main',1,1);
    if(screen==='testExit')return {...state,screen:'testZones'};
    if(screen==='testSounders')return selectMenu(state,'testMenu');
    if(screen==='testMenu')return selectMenu(state,state.testParent,1,state.testParent==='main'?0:1);
    if(screen==='viewMenu')return selectMenu(state,root(state),state.role==='al3'?1:0,state.role==='al3'?2:state.role==='al1'?1:0);
    if(screen==='viewReport'||screen==='viewZones'||screen==='panelReport')return selectMenu(state,'viewMenu',state.viewRow,state.viewColumn);
    if(screen==='viewPointDetail')return {...state,screen:'viewPoints'};
    if(screen==='viewZoneText')return {...state,screen:'viewZones'};
    if(screen==='viewPoints')return {...state,screen:state.report==='INPUTS'?'viewZoneText':'viewZones'};
    if(screen==='commissionSetup'||screen==='commissionPanel')return selectMenu(state,'commission2',screen==='commissionSetup'?1:0,screen==='commissionSetup'?0:1);
    if(screen==='commissionOutputs')return selectMenu(state,'commission1',1,0);
    if(screen==='commissionReference')return state.referenceItem==='CALIBRATE'?selectMenu(state,'loopMenu',0,2):
      selectMenu(state,'commission2',0,state.referenceItem==='PASSWORDS'?0:2);
    if(screen==='driverReport')return selectMenu(state,'loopMenu',1,1);
    if(screen==='loopMenu')return selectMenu(state,'loopSelect',0,state.loop-1);
    if(screen==='learnSummary'||screen==='learnMissing'||screen==='learnNew')return selectMenu(state,'loopMenu');
    if (screen === 'faultDetail') return {...state,screen:'faultInputs'};
    if (screen === 'faultInputs') return {...state,screen:'faultZones'};
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'viewMenu' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'viewMenu',0,4);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,root(state));
    if(state.statusExample&&['right','up','down'].includes(key))return startCondition(state,state.statusExample==='disabled'?'input':state.statusExample,'home');
    if (key === 'right' && activeFaults(state).length) return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
    if(selected==='ENABLE CONTROLS'&&screen==='level1')return {...state,feedback:'Use the practice-role selector. No access code requested.'};
    if(screen==='main'&&selected==='COMMISSION'&&state.role==='al2'){
      if(state.onTest.length)return {...state,feedback:'Finish the existing fictional test before changing practice access.'};
      return {...state,screen:'commissionPrompt',commissionReturn:{screen,row:state.row,column:state.column}};
    }
    if(selected==='STATUS')return selectMenu(state,'home');
    if(selected==='EXIT'&&screen==='commission1')return selectMenu({...initialState(),benchInventory:state.benchInventory,clock:state.clock,service:state.service,zoneLabels:state.zoneLabels,statusExample:state.statusExample},'main');
    if(screen==='commission1'&&selected==='Next Menu')return selectMenu(state,'commission2');
    if(screen==='commission2'&&selected==='Next Menu')return selectMenu(state,'commission1');
    if(screen==='commission1'&&selected==='LOOPS')return selectMenu(state,'loopSelect');
    if(screen==='loopSelect'&&['1st-Loop','2nd-Loop'].includes(selected))return selectMenu({...state,loop:selected==='1st-Loop'?1:2},'loopMenu');
    if(screen==='commission1'&&selected==='OUTPUTS')return {...state,screen:'commissionOutputs',reportIndex:0};
    if(screen==='commission2'&&selected==='SETUP')return {...state,screen:'commissionSetup',reportIndex:0};
    if(screen==='commission2'&&selected==='PANEL')return {...state,screen:'commissionPanel',reportIndex:0,pointPage:0};
    if((screen==='commission2'||screen==='loopMenu')&&Object.hasOwn(commissionReference,selected))return {...state,screen:'commissionReference',referenceItem:selected};
    if(screen==='commission1'&&selected==='ZONES')return state.statusExample
      ?{...state,feedback:'Return to the fault bench to edit zone locations.'}
      :{...state,screen:'commissionZones',reportIndex:0,entry:''};
    if(screen==='commission1'&&selected==='TIME/DATE')return {...state,screen:'clock',clockField:0,clockDraft:{...state.clock},replaceClock:true};
    if(screen==='loopMenu'&&selected==='DRIVER')return {...state,screen:'driverReport'};
    if(screen==='loopMenu'&&selected==='VIEW/EDIT')return {...state,screen:'loopList',reportIndex:0,pointPage:0,addressDraft:''};
    if(screen==='loopMenu'&&selected==='AUTO LEARN'){
      const scan=benchDifferences(state.benchInventory,state.loop);
      return selectMenu({...state,scan,learnResult:'No difference in this demo comparison.'},
        !scan.length?'learnSummary':scan[0].fitted?'learnNew':'learnMissing');
    }
    if(screen==='learnNew'||screen==='learnMissing'){
      const first=state.scan?.[0];if(!first)return selectMenu(state,'learnSummary');
      const picked=state.scan.filter(p=>p.id===first.id||(selected.includes('ALL')&&p.fitted===first.fitted));
      const scan=state.scan.filter(p=>!picked.some(x=>x.id===p.id));
      const chosen=selected.startsWith(first.fitted?'ACCEPT':'DELETE');
      const benchInventory=chosen?reconcileBench(state.benchInventory,picked.map(p=>p.id),first.fitted):state.benchInventory;
      const result=first.fitted?chosen?'Accepted · recorded':'Rejected · not recorded':chosen?'Deleted · removed from inventory':'Kept · still recorded as missing';
      return selectMenu({...state,scan,benchInventory,learnResult:result},!scan.length?'learnSummary':scan[0].fitted?'learnNew':'learnMissing');
    }
    if(screen==='main'&&selected==='PRINT')return state.printerFitted&&printerAllowed(state)?selectMenu(state,'printMenu'):{...state,feedback:'Load the optional fictional printer sample first. No printer is connected.'};
    if(screen==='printMenu'){
      if(['INPUTS','OUTPUTS','FAULTS'].includes(selected))return printRangeStart(state,selected);
      if(selected==='DISABLED')return printRangeStart(state,printRows(state,'DISABLED-INPUTS').length?'DISABLED-INPUTS':'DISABLED-OUTPUTS');
      if(selected==='LOG')return selectMenu(state,'printLog');
      return {...state,feedback:'Reference only. No paper feed, printer setting or actual printing is simulated.'};
    }
    if(screen==='main'&&selected==='TEST'&&state.statusExample)return {...state,feedback:'Return to the normal demo bench before starting a fictional test.'};
    if(screen==='main'&&selected==='TEST')return selectMenu({...state,testParent:screen},'testMenu');
    if(screen==='testMenu'&&selected==='BUZZER'&&state.role==='al2'&&!state.archive&&!state.statusExample)
      return {...selectMenu(state,'buzzerTest'),buzzerChecks:1};
    if(screen==='testMenu'&&selected==='DISPLAY')return {...selectMenu(state,'displayTest'),displayKey:null};
    if(screen==='testMenu'&&selected==='ZONES')return selectMenu(state,'testSounders');
    if(screen==='testSounders'&&selected==='WITHOUT SOUNDERS')return {...state,screen:'testZones',testRow:0};
    if(screen==='testExit'&&selected==='FINISHED TEST')return selectMenu({...state,onTest:[],tested:[]},'testMenu');
    if (selected === 'VIEW') return selectMenu(state,'viewMenu');
    if(screen==='viewMenu'&&['FIRES','ALARMS','DISABLED','NETWORK','INPUTS','OUTPUTS','PANEL'].includes(selected)){
      if(selected==='FIRES'&&state.statusExample==='fire')return startCondition(state,'fire','viewMenu');
      if(selected==='DISABLED'&&state.statusExample==='disabled')return startCondition(state,'input','viewMenu');
      if(selected==='ALARMS'&&state.statusExample==='alarm')return startCondition(state,'alarm','viewMenu');
      if(selected==='FIRES'||selected==='DISABLED')return {...state,feedback:selected==='FIRES'?'No active fires; View Menu stays open.':'No disabled inputs or outputs; View Menu stays open.'};
      const target=['INPUTS','OUTPUTS'].includes(selected)?'viewZones':selected==='PANEL'?'panelReport':'viewReport';
      return {...state,screen:target,report:selected,reportIndex:0,pointPage:0,viewRow:state.row,viewColumn:state.column};
    }
    if (selected === 'FAULTS') return activeFaults(state).length
      ? {...state,screen:'faultZones',faultReturn:'viewMenu',faultIndex:0}
      : {...state,feedback:'No active faults; View Menu stays open.'};
    if (selected === 'LOG') return selectMenu(state,'logOptions');
    if (selected === 'ALARM COUNTER') return {...state,screen:'counter'};
    if (selected === 'ALL EVENTS' || selected === 'FIRE EVENTS ONLY') {
      return {...state,screen:'events',eventIndex:0,eventDraft:'',fireOnly:selected === 'FIRE EVENTS ONLY'};
    }
    return {...state,feedback:'This menu is reference only in the test build.'};
  }
  if (screen === 'faultZones') {
    if (key === 'right') return {...state,screen:'faultInputs',faultPoint:0};
    if (scrollKeys.includes(key)) return {...state,faultIndex:bound(state.faultIndex + (key === 'up' ? -1 : 1),zonesInFault(state).length-1)};
  }
  if(screen==='faultInputs'){
    if(key==='right')return {...state,screen:'faultDetail'};
    if(scrollKeys.includes(key))return {...state,faultPoint:bound(state.faultPoint+(key==='up'?-1:1),zoneFaults(state).length-1)};
  }
  if (screen === 'events' && scrollKeys.includes(key)) {
    return {...state,eventIndex:bound(state.eventIndex + (key === 'up' ? -1 : 1),listEntries(state).length-1)};
  }
  return state;
}

const indicators = [
  {label:'Fire',active:false,color:'red'}, {label:'Fault',active:true,color:'amber',pattern:'flashing'}, {label:'Disable',active:false,color:'amber'},
  {label:'Test',active:false,color:'amber'}, {label:'Power',active:true,color:'green'},
  ...['Sounder silenced','Sounder fault','Sounder disabled','System fault','Delayed'].map(label=>({label,active:false,color:'amber'})),
];
const cursor = (flag,label) => flag ? `[${label}]` : label;

function view(state) {
  const {screen} = state;
  const output = (title,lines,note) => ({title,lines,indicators:indicators.map(i=>i.label==='Test'?{...i,active:screen==='buzzerTest'||state.onTest.length>0||!!state.pointTest}:i.label==='Fault'?{...i,active:activeFaults(state).length>0||serviceFault(state)}:i.label==='Fire'?{...i,active:state.statusExample==='fire'}:['Disable','Sounder disabled'].includes(i.label)?{...i,active:state.statusExample==='disabled'}:i),note:state.feedback || note});
  if(screen==='printRange')return {...output(printTitle(state),state.printRange.map((n,i)=>'First Last'.split(' ')[i]+' Zone : '+n).map((line,i)=>cursor(i===state.printField,line)).concat(['→ Local paper preview']),'FINDR optional printer sample. Use ↑ / ↓ and digits to set the range, then → to preview.'),numericEntry:true};
  if(screen==='printPreview')return {...output('Local paper preview',['FINDR · Preview ready',state.printKind==='DISABLED-INPUTS'?'✓ Next group · ESC Cancel':'✓ / ESC · Print Menu'],'Read the separate local paper sample. No printer or device is operated.'),mxPaper:{title:state.paperTitle,rows:state.paperRows}};
  if(screen==='setupService'||screen==='setupDue')return serviceScreen(state,output);
  if(screen==='printCounter')return output('View Alarm Counter',['0000000002'],'Counter is displayed only; no fictional paper output. ✓ / ESC returns.');

  if(screen==='commissionPrompt')return output('FINDR · Level 3 practice',['Start fictional engineer mode?','✓ Confirm   ESC Cancel','No real access code requested.'],'Training-only confirmation. Your fictional panel inventory and saved clock are retained.');
  if(screen==='buzzerTest'){
    const pulse=['● ○ ○','○ ● ○','○ ○ ●'][(state.buzzerChecks-1)%3];
    return output('BUZZER TEST · DEMO',['Silent pulse '+state.buzzerChecks+'   '+pulse,'✓ Repeat   ESC Return'],
      'Visual practice only. Each ✓ moves the pulse. No buzzer or sounder is operated.');
  }
  if(screen==='displayTest')return {
    ...output('LCD & KEY TEST',[state.displayKey===null?'Press an arrow, ✓ or a digit.':'KEY: '+state.displayKey,'Indicator and display check'],
      'Fictional indicators only. No sounders or outputs. ESC returns to Test; the demo idle button reproduces the manual’s normal-screen timeout without waiting.'),
    lcdInverted:true,indicators:indicators.map(i=>({...i,active:true,pattern:undefined})),
  };
  const faults=activeFaults(state), fault=zoneFaults(state)[state.faultPoint??0];
  if(screen==='home'&&state.statusExample){
    const level='Level '+state.role.slice(2)+' · ';
    const note='Preloaded fictional display, not a live event. Use → to browse; MENU opens the selected practice role.';
    if(state.statusExample==='fire')return output(level+'Fire alarm',['FIRE IN Z0008','TRAINING ANNEX','Annex call point · CALL POINT',...fireFooter()],note);
    if(state.statusExample==='disabled')return output(level+'Disablement',[clockLabel(state.clock),'2 Zones with Inputs Disabled','1 Zone with Outputs Disabled','More >'],note);
    return output(level+'Pre-alarm',['ZONE 0021 PRE-ALARM','TRAINING LANDING','Upper landing detector · HEAT','1 Zone in Alarm · More >'],note);
  }
  if(screen==='home'&&state.archive&&!faults.length)return output('Archive · Level 2',['SYSTEM NORMAL','Fictional Archive'], 'Only simulated devices and events are shown.');
  if (screen === 'home') return {...output('Level '+state.role.slice(2)+' · Training display', [
    ...serviceBanner(state),
    `ZONE ${faults[0].zone}   ${faults[0].fault}`,
    faults[0].location, faults[0].device.toUpperCase(),
    ...(!state.archive&&state.service.contact?['SERVICE '+state.service.contact]:[]),...(state.clock!==baseClock?['DEMO '+clockLabel(state.clock)]:[]),
    `[${zonesInFault(state).length} Zones in Fault   More >]`,
  ], 'This is a fictional panel. Press Menu for the selected role or use → for the faults summary.'),current:zonesInFault(state).length+' zones in fault · More'};
  if(screen==='testZones')return {...output(state.onTest.length+' Zones in Test',[
    'ZONE  TEST STATE  LOCATION',...fixtures.map((f,i)=>cursor(i===state.testRow,f.zone+'  '+(state.onTest.includes(i)?'IN TEST':'—')+(state.tested.includes(i)?' !':'')+'  '+zoneName(state,f.zone,f.location))),
  ],'Highlight a fictional zone and use ✓ to toggle. Trigger the demo detector, then ESC → FINISHED TEST.'),current:'Zone '+fixtures[state.testRow].zone};
  const rowReport=(title,header,rows,selected,note)=>({...output(title,[header,...rows.map((line,i)=>cursor(i===selected,line))],note),current:rows[selected]});
  if(screen.startsWith('condition')){
    const kind=state.conditionKind,rows=conditionZones(state),points=conditionPoints(state),zone=rows[state.conditionZone],p=points[state.conditionPoint];
    const footer=kind==='fire'?fireFooter():[];
    const note='Read-only fictional status; no protection or equipment changes. ESC returns.';
    if(screen==='conditionZones'){
      const title=kind==='input'?'2 Zones with Inputs Disabled':kind==='output'?'1 Zone with Outputs Disabled':kind==='fire'?'2 Zones in Fire':'1 Zone in Alarm';
      const list=rows.map(q=>q.zone+'  '+(kind==='input'?(conditionRows(state).filter(x=>x.zone===q.zone).every(x=>x.disabled)?'ALL DISABLED ':'PART DISABLED '):kind==='output'?'DISABLED ':'')+q.location);
      const result=rowReport(title,'ZONE  '+(kind==='input'||kind==='output'?'MODE  ':'')+'LOCATION',list,state.conditionZone,note+(kind==='input'?' ESC at the zone list advances to the disabled outputs.':''));
      return {...result,lines:[...result.lines,...footer]};
    }
    if(screen==='conditionZoneText')return output('Zone '+zone.zone+' Location',[zone.location,'Full location · More >'],note);
    const title=conditionName[kind]+' in Zone '+zone.zone;
    if(screen==='conditionDetail')return output('Input detail',[p.device,'MODE '+(p.disabled?'Disabled':'Enabled'),'LOOP '+p.loop+' · ADDRESS '+p.address+'.0','TYPE '+p.type+' · '+p.fault],note);
    const report=rowReport(title,kind==='input'||kind==='output'?'MODE  LP  ADRS  STATE':'LP  ADRS  DEVICE LOCATION',points.map(q=>
      kind==='input'||kind==='output'?(q.disabled?'Disabled':'Enabled')+'  '+q.loop+'  '+q.address+(kind==='input'?'.0':'')+'  '+(q.state||q.fault)+'  '+q.type:q.loop+'  '+q.address+'.0  '+q.device),state.conditionPoint,note);
    return {...report,lines:[...report.lines,...footer]};
  }
  if(screen==='namePoint'){
    const a=settleMx5Label(state.labelDraft),b=a.text.padEnd(a.index+1,' ');
    return {...output('Device Text',['>'+b.slice(0,a.index)+'['+b[a.index]+']'+b.slice(a.index+1)+'<','KEY IN THE REQUIRED TEXT'],
      a.suggested?'Type to replace the suggested name or use arrows to edit it. Tick saves. Esc cancels.':'Number keys or ↑/↓ choose characters. ←/→ moves. Tick saves. Esc cancels.'),numericEntry:true};
  }
  if(screen==='loopPointConfirm'){
    const p=loopRoster(state)[state.reportIndex];
    return output('Test This Device',[p.address+'.0 · '+p.type,p.device,'✓ Confirm · ESC Cancel'],
      'Simulate this detector only. No outputs or equipment are connected.');
  }
  if(screen==='loopList'){
    const list=loopRoster(state);
    const rawFields=[
      p=>state.pointTest?.address===p.address?p.type+'  '+detectorReading(state.pointTest,31):
        p.fault+'  '+p.type+'  '+(p.fault==='DEVICE MISSING'?'—':p.type==='HEAT'?'23':'31'),
      p=>p.zone+'  '+p.device,
      ()=> 'ACTION / SENSITIVITY / O/P · reference only',
      p=>p.address==='012'?'XP95 (demo)':p.address==='026'?'Disco (demo)':'— (demo)',
    ];
    const rows=list.map(p=>p.address+'.0  '+rawFields[state.pointPage](p));
    const offset=Math.max(0,Math.min(state.reportIndex-1,rows.length-4));
    const report=rowReport('Loop '+state.loop+' Devices',['ADDRESS  STATE  TYPE  VALUE','ADDRESS  ZONE  DEVICE TEXT',
      'ADDRESS  ACTION  SENSITIVITY  O/P','ADDRESS  ADDITIONAL INFO'][state.pointPage],rows.slice(offset,offset+4),state.reportIndex-offset,
      state.pointTest?detectorNote:state.pointPage===1?'On Device Text, highlight an enrolled example and press ✓ to name it.':
      'Type an address or scroll. Press ✓ on a fitted demo detector for its test. ← / → changes columns.');
    if(rows.length>4)report.lines.push('↓ '+(state.reportIndex+1)+' / '+rows.length);
    if(state.addressDraft)report.lines.push('ADDRESS: '+state.addressDraft);
    return {...report,numericEntry:!state.pointTest};
  }
  if(screen==='commissionSetup'){
    const offset=Math.max(0,Math.min(state.reportIndex-1,setupRows.length-4));
    return rowReport('Setup','FICTIONAL BENCH',setupRows.slice(offset,offset+4).map(([label,value])=>{
      if(label==='SERVICE NUMBER')value=state.service.contact||'Not entered';
      if(label==='SERVICE DUE DATE')value=serviceSchedule(state)+' (demo)'+(serviceFault(state)?' · DUE':'');
      return label+' : '+value;
    }),
      state.reportIndex-offset,
      '↑ / ↓ scrolls. ✓ edits the fictional service contact or appointment. → shows the Program ID or Config Data checksum.');
  }
  if(screen==='setupChecksum'){
    const program=setupRows[state.reportIndex][0]==='PROGRAM ID';
    return output(program?'Program ID · Checksum':'Config Data · Checksum',
      [program?'Demo MxPro 4 software':'Loop protocol: APOLLO (demo)',program?'Checksum: 4A0D9C21 (fictional)':'Checksum: B3E70214 (fictional)'],
      'Example identifier only. No genuine checksum, file read, transfer, protocol selection or erase control.');
  }
  if(screen==='commissionPanel'){
    const offset=Math.max(0,Math.min(state.reportIndex-1,commissionPanelRows.length-4));
    return rowReport('Commission Panel',state.pointPage?'ADDRESS  CIRCUIT DESCRIPTION':'ADDRESS  STATE  TYPE  VALUE',
      commissionPanelRows.slice(offset,offset+4).map(p=>p[0]+'  '+(state.pointPage?p[4]:p.slice(1,4).join('  '))),
      state.reportIndex-offset,'Scroll the fictional internal circuit list; ←/→ changes the columns. Assignments and AC-fail reporting delay are reference-only.');
  }
  if(screen==='commissionOutputs')return {...rowReport('Output Group · Reference','ZONE  CAUSE  STYLE / DELAY  MODE  WAIT',
    fixtures.map(f=>f.zone+'  —  —  —  —'),state.reportIndex,'Exact table headings, not operating values. No group editing, protection changes or outputs.'),referenceOnly:true};
  if(screen==='commissionReference'){
    const [title,label,note]=commissionReference[state.referenceItem];
    return {...output(title,[label,'Manual reference only'],note),referenceOnly:true};
  }
  if(screen==='commissionZones'||screen==='zoneEdit')return zoneScreen(state,output,zoneNumbers,state.reportIndex);
  if(screen==='driverReport')return output('Loop '+state.loop+' Driver',['OUTPUT VOLTAGE · '+(state.loop===1?'27.5 V':'27.1 V'),
    'INPUT VOLTAGE · '+(state.loop===1?'26.3 V':'26.2 V'),'LOOP LOAD · '+(state.loop===1?'41 mA':'33 mA')],
    'Fictional readings only. No active scan, calibration or hardware testing is offered.');
  if(screen==='clock'){
    const c=state.clockDraft;
    const rows=['TIME = '+sep(c.time,4,':'),'DATE = '+sep(c.date,6,'/')];
    return {...rowReport('SET TIME/DATE','Demo clock · 24-hour',rows,state.clockField,
      'Use ↑/↓ and the number keys. ✓ saves valid fictional values. ESC discards edits not yet saved.'),numericEntry:true};
  }
  if(screen==='panelReport'){
    const offset=Math.max(0,Math.min(state.reportIndex-1,panelSamples.length-4));
    const rows=panelSamples.slice(offset,offset+4).map(p=>p.join('  '));
    return rowReport('Panel Circuits','ITEM  DESCRIPTION  VALUE  STATE',rows,state.reportIndex-offset,
      'Use ↑/↓ to browse fictional circuits. These sample readouts are not measurements or acceptance limits.');
  }
  if(screen==='viewZoneText'){
    const zone=deviceRoster(state).find(p=>p.zone===zoneIds(state)[state.reportIndex]);
    return output('Zone '+zone.zone+' Location',[zone.location,'Fictional zone label','More >'],
      'This intermediate screen shows the full location. → lists inputs and ESC or ← returns.');
  }
  if(screen==='viewZones')return rowReport(state.report==='INPUTS'?'Zones with Inputs':'Zones with Outputs','ZONE  MODE  LOCATION',
    reportZones(state).map(id=>id+'  ENABLED  '+(state.report==='INPUTS'?deviceRoster(state).find(p=>p.zone===id).location:zoneName(state,id,outputSamples.find(p=>p[0]===id)[6]))),state.reportIndex,'Use ↑/↓ and → to open the selected fictional zone. ESC returns.');
  if(screen==='viewPoints'||screen==='viewPointDetail'){
    const input=state.report==='INPUTS',zoneId=reportZones(state)[state.reportIndex];
    const items=input?byZone(state):outputSamples.filter(v=>v[0]===zoneId),p=items[state.pointIndex];
    const title=(input?'Inputs':'Outputs')+' in Zone '+zoneId;
    if(screen==='viewPointDetail'){
      const lines=input?[p.device,'STATE '+p.fault,'TYPE '+p.type+' · VALUE '+(p.fault==='DEVICE MISSING'?'—':p.type==='HEAT'?'23':'31'),'NODE 1 · LOOP '+p.loop+' · ADDRESS '+p.address]:
        [p[4],'STATE '+p[2],'TYPE '+p[3],'ADDRESS '+p[1]];
      return output('View '+(input?'Input':'Output')+' detail',lines,'Read-only fictional point. No control actions are available. ESC or ← returns.');
    }
    return rowReport(title,input?'MODE LP ADRS STATE':'MODE LP ADRS STATE TYPE',
      items.map(item=>input?'Enabled  '+item.loop+'  '+item.address+'.0  '+item.fault:'Enabled  '+item[5]+'  '+item[1]+'  '+item[2]+'  '+item[3]),state.pointIndex,
      input?'Use ↑/↓ to highlight the example, then → for detail. ESC or ← returns.':'Browse fictional output states. * marks a configured inverted display state, not a live reading. ESC or ← returns; no output can be changed.');
  }
  if(screen==='viewReport'){
    if(state.report==='NETWORK')return rowReport('Network','NODE  STATUS',networkNodes,state.reportIndex,
      'Fictional status snapshot. No discovery, diagnostic scan or clearing is available.');
    const tested=fixtures.filter((_,i)=>state.tested.includes(i)).map(p=>located(state,p));
    return output('View Alarms',tested.length?tested.map(p=>p.zone+'  '+p.location):['No active alarm conditions in this snapshot'],
      'Only preloaded sample conditions or existing fictional detector-test results are shown. ESC retains the View selection.');
  }
  if(screen==='learnSummary')return output('Auto Learn Loop '+state.loop,[
    state.learnResult,
    'Devices recorded = '+loopRoster(state).length,
  ],'Only the simulated bench inventory changes. ESC returns.');
  if (menus[screen]) {
    const names = {printMenu:'Print Menu',printLog:'Print Log',main:'Level 2 Menu',viewMenu:'View Menu',logOptions:'View Log',level1:'Controls Disabled · Level 1',
      commission1:'Commission Menu 1',commission2:'Commission Menu 2',loopSelect:'Select Loop',loopMenu:'Loop '+state.loop,
      learnNew:'Address '+padded(state.scan?.[0]?.address??0)+' · New device',learnMissing:'Address '+padded(state.scan?.[0]?.address??0)+' · Device missing',testMenu:'Test Menu',testSounders:'Test Zones',testExit:'End zone test'};
    const lines = menus[screen].map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    const note = screen==='loopMenu'?'Fit simulated devices below, then use AUTO LEARN. Name enrolled devices from the VIEW/EDIT Device Text column.' : screen === 'logOptions' ? 'Choose a log or the counter with ↑ or ↓, then ✓.'
      : screen === 'main' ? 'Use the arrows and ✓. VIEW, TEST and optional Print practice are playable; other branches remain reference only.'
      : 'Use the arrow pad to choose and ✓ to confirm a playable practice path. Other choices are reference only.';
    return {...output(names[screen],lines,note),matrix:menus[screen],selected:[state.row,state.column],
      current:menus[screen][state.row][state.column],referenceOnly:screen==='printMenu'&&['FEED-PAPER','SETUP PRINTER'].includes(menus[screen][state.row][state.column]),meta:screen==='logOptions'?'':'User 1 Node 1'};
  }
  if (screen === 'faultZones') return {...output('Zones in Fault', [
    ...serviceBanner(state),'ZONE   LOCATION', ...zonesInFault(state).map((item,index)=>cursor(index===state.faultIndex,`${item.zone}   ${item.location}`)),
  ], 'Use ↑ or ↓ to highlight a zone, then → to see its point.'), current:'Zone '+zonesInFault(state)[state.faultIndex]?.zone};
  if (screen === 'faultInputs') return {...output(`Faults in Zone ${fault.zone}`, [
    'LP   ADRS   STATE', ...zoneFaults(state).map((p,i)=>cursor(i===state.faultPoint,`${p.loop}   ${p.address}.0   ${p.fault}`)), 'More >',
  ], 'Press → for point details or ESC to return to the zones list.'),current:'Loop '+fault.loop+' · address '+fault.address};
  if (screen === 'faultDetail') return output(`Point detail · Zone ${fault.zone}`, [
    fault.fault, fault.device, fault.type, `LOOP ${fault.loop}   ADDRESS ${fault.address}   NODE 1`,
  ], 'All point labels and readings are simulated. ESC returns to the previous screen.');
  if (screen === 'counter') return output('View Alarm Counter', [state.archive?'0000000000':'0000000002'],
    'Fictional historical counter. It is not an active fire indication. ESC returns to View Menu.');
  const event = listEntries(state)[state.eventIndex];
  if(!event)return output(state.fireOnly?'View Fire Events':'View All Events',[state.fireOnly?'No fire events':'No events recorded'],'ESC returns to the View Menu.');
  return {...output(state.fireOnly ? 'View Fire Events' : 'View All Events', [
    `ENTRY ${numbered(event.entry)}   ${event.time}`,
    `${event.date}   ${event.type}`,
    `NODE 1  LP:${event.location.loop} ADDR:${event.location.address}  ZONE ${event.location.zone}`,
    event.location.location, event.location.device,...(state.eventDraft?['ENTRY NUMBER: '+state.eventDraft]:[]),
  ], '↑ shows newer events and ↓ older ones. Type a fictional entry number and press ✓ to jump within the selected log. ESC returns to View Menu.'),numericEntry:true};
}

function syncArchive(state,journal){
  if(!state.archive)return state;
  const prior=listEntries(state)[state.eventIndex]?.entry;
  let next={...state,archive:{...state.archive,journal:mx4Snapshot(journal),report:mx4SiteReport(journal)}};
  if(next.screen==='events'&&next.eventIndex>0)next.eventIndex=Math.max(0,listEntries(next).findIndex(e=>e.entry===prior));
  if(['faultDetail','faultInputs','faultZones'].includes(next.screen)&&!activeFaults(next).length){
    next=selectMenu(next,next.faultReturn,0,next.faultReturn==='viewMenu'?1:0);
    next.feedback='Archive aisle detector restored; no active faults.';
  }
  return next;
}

const practiceSite={
  key:mx4SiteKey,title:'Archive · fictional Mx-4200',description:'Trace a missing detector through Faults, Inputs and the Event Log. Only this fictional site changes.',
  openLabel:'Open Archive practice site',faultLabel:'Simulate missing Archive detector',restoreLabel:'Restore Archive detector',
  snapshot:mx4Snapshot,
  active:s=>Boolean(s.archive),faulted:s=>s.archive?.journal.status==='missing',
  open:(bench,journal)=>({...initialState(),archive:{bench,journal:mx4Snapshot(journal),report:mx4SiteReport(journal)}}),
  close:state=>state.archive?.bench??state,sync:syncArchive,
  change:(state,latest)=>changeMx4Status(latest,latest.status==='missing'?'normal':'missing'),
  current:s=>s.archive?.journal??mx4Snapshot(),
};
export const trainer = {
  id:'mxpro4',menuMapId:'advanced-mxpro4', title:'Advanced MxPro 4 · Mx-4200', category:'Fire', packId:'advanced-fire',
  scope:'Interactive Mx-4200 front, matched to manual 680-015-10A (Mx4200-023 onward). Offline reports, zone text, demo clock, fictional spare records, individual detector and silent walk tests. No system controls, codes or live equipment.',
  fascia:'mxpro4',
  video:{title:'MX4200 panel overview by FireSafetyTech17',url:'https://www.youtube.com/watch?v=HQ_GsZN_ByQ&t=16s'},
  image:'advanced-mxpro-4.webp',
  source:{
    title:'Advanced Electronics MxPro 4 user manual 680-015-10A',
    url:'https://vitalsystemservices.co.uk/wp-content/uploads/2023/06/MxPro4-User-Manual.pdf',
  },
  roles,practiceSite,controlAvailable:(s,key)=>key==='demo-printer-option'?printerAllowed(s):s.archive?false:Object.hasOwn(exampleKeys,key)?exampleControl(s):key==='demo-add-spare'?canChangeSpare(s):
    key==='demo-display-idle'?s.screen==='displayTest':key==='sample-detector'?s.screen==='testZones'&&s.onTest.includes(s.testRow):true,
  sources:[{title:'Advanced MxPro 4 commissioning manual · 680-014-13',url:'https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf'}],
  controls:[
    {id:'demo-add-spare',label:'Fit demo device',demo:true},
    {id:'demo-printer-option',label:'Toggle optional fictional printer sample',demo:true},
    {id:'demo-fire-example',label:'Load sample fire events',demo:true},
    {id:'demo-disable-example',label:'Load sample disablements',demo:true},
    {id:'demo-alarm-example',label:'Load sample pre-alarm',demo:true},
    {id:'demo-fault-example',label:'Return to fault bench',demo:true},
    {id:'demo-display-idle',label:'Simulate one minute idle',demo:true},
    {id:'sample-detector',label:'Trigger selected demo detector',demo:true},
    {id:'menu',label:'MENU'}, {id:'up',label:'↑'}, {id:'down',label:'↓'},
    {id:'left',label:'←'}, {id:'right',label:'→'}, {id:'enter',label:'✓'}, {id:'esc',label:'ESC'},
  ],
  workflows:[
    {mapNode:'commission-loop-test',label:'Test an enrolled demo detector',description:'In Engineer practice, fit a detector and accept it in Auto Learn. Open View/Edit, select its address and confirm Test This Device. Watch the simulated value rise. Scroll or exit to end the check.',pdfPage:35,sourceUrl:engineerPdf+'#page=35'},
    {mapNode:'commission-zones',label:'Change a demo zone location',description:'Open Zones and select a number in use. Edit and save the location, then compare View → Inputs with the unchanged historical log.',pdfPage:38,sourceUrl:engineerPdf+'#page=38'},
    {mapNode:'operator-print',label:'Open the Mx-4200 optional local Print Menu',description:'With the optional fictional printer sample loaded, use Level 2 PRINT directly. Feed and setup are not supported. No actual printer is accessed.',pdfPage:34},
    {mapNode:'operator-print-inputs',label:'Review local input records by zone range',description:'Use the documented range fields to choose fictional points and inspect the separate paper preview.',pdfPage:34},
    {mapNode:'operator-print-outputs',label:'Review local output records by zone range',description:'Read existing fictional output labels and their recorded example state. Nothing is operated.',pdfPage:35},
    {mapNode:'operator-print-faults',label:'Review fictional active fault records',description:'The current scenario determines whether fault rows exist. Filter existing records only.',pdfPage:35},
    {mapNode:'operator-print-disabled',label:'Review recorded input then output disablement groups',description:'Load the independent fictional disablement example, then browse the existing input and output paper groups. No action is taken on outputs or devices.',pdfPage:36},
    {mapNode:'operator-print-log',label:'Read local event history or fires only',description:'Compare fictional log paper previews and the display-only historical counter.',pdfPage:36},
    {mapNode:'general-fire-detail',label:'Compare first and latest fictional fire events',description:'Load the fire example; browse the zones and select a device list. The first and most recent fire remain identified.',pdfPage:12},
    {mapNode:'general-disabled-input',label:'Inspect partial and full input disablement examples',description:'Load the disablement example, browse the zones, full location and point list. Status values are preloaded and cannot be altered.',pdfPage:15},
    {mapNode:'general-disabled-output',label:'Distinguish disabled inputs and outputs',description:'From the fictional input zone list, escape to its separate output report. Compare enabled and disabled examples without operating controls.',pdfPage:16},
    {mapNode:'general-alarm',label:'Recognise a fictional pre-alarm',description:'Load the separate pre-alarm example, then browse its zone information. It is not an active fire.',pdfPage:16},
    {mapNode:'commission-loop-address',label:'Find a fictional loop device by address',description:'Open the loop inventory and key in a known demo address, then confirm to select that record. Fit and enrol an example detector first to make its address available.',pdfPage:35,sourceUrl:engineerPdf+'#page=35'},
    {mapNode:'commission-setup-program',label:'Read the offline program identifier and checksum',description:'In Commission choose Next Menu → SETUP. Scroll to Program ID and use right for its fictional checksum. No upload or firmware changes are offered.',pdfPage:46,sourceUrl:engineerPdf+'#page=46'},
    {mapNode:'commission-setup-data',label:'Compare the fictional configuration checksum',description:'In Commission choose Next Menu → SETUP, highlight Config Data and use right for the stored example checksum. No protocol selection or erasure.',pdfPage:47,sourceUrl:engineerPdf+'#page=47'},
    {mapNode:'commission-panel',label:'Inspect Commission Panel readout columns',description:'On Commission Menu 2 choose PANEL. Browse synthetic circuit items and switch to description columns. No settings can change.',pdfPage:43,sourceUrl:engineerPdf+'#page=43'},
    {mapNode:'commission-loop-extra',label:'Locate the sample family information for a loop device',description:'In LOOPS → VIEW/EDIT use right to browse to Additional Info. The sample family labels are read-only.',pdfPage:35,sourceUrl:engineerPdf+'#page=35'},
    {mapNode:'operator-view-input-detail',label:'Read a view-only input record',description:'Open VIEW → INPUTS. Use right to read the zone location, right again for points, then right for the selection’s readout. No point controls are available.',pdfPage:20},
    {mapNode:'operator-view-outputs',label:'Compare fictional output states',description:'Open VIEW → OUTPUTS, then right from the highlighted zone. Read sample states without changing outputs.',pdfPage:20},
    {mapNode:'operator-view-panel-circuits',label:'Browse panel circuit readings',description:'Open VIEW → PANEL. Scroll up/down to compare fictional supply, battery and loop values.',pdfPage:21},
    {mapNode:'operator-view-network',label:'Read fictional network status',description:'Open VIEW → NETWORK. Browse the preloaded node list; Clear and additional diagnostics are unavailable.',pdfPage:22},
    {mapNode:'commission-loop-view',label:'Compare the two loop inventories',description:'In Engineer practice use LOOPS → 1st-Loop or 2nd-Loop → VIEW/EDIT. Read state/type/value and use right for zone/device text. No settings can be changed.',pdfPage:31,sourceUrl:engineerPdf+'#page=31'},
    {mapNode:'commission-driver',label:'Read each fictional loop driver',description:'In Engineer practice select a loop and DRIVER. Compare its sample input/output voltage and load without scanning it.',pdfPage:37,sourceUrl:engineerPdf+'#page=37'},
    {mapNode:'commission-setup-service',label:'Edit the fictional service contact',description:'Use the keypad text editor to enter a practice label. Return to Setup to check the change. Use fictional data only.',pdfPage:44,sourceUrl:engineerPdf},
    {mapNode:'commission-setup-due',label:'Exercise a service reminder',description:'Set a practice appointment and advance the demo clock. Compare Service Due with the unchanged detector faults, then try booking a future date.',pdfPage:45,sourceUrl:engineerPdf},
    {mapNode:'commission-time',label:'Set the offline demo clock',description:'In Engineer practice select TIME/DATE. Use up/down and number keys, then tick to save or ESC to discard. Only the current example changes.',pdfPage:42,sourceUrl:engineerPdf+'#page=42'},
    {mapNode:'commission-demo-accept',label:'Add a fictional spare',description:'In the Engineer practice role open Loops → 1st-Loop. Fit multiple fictional devices below the panel, compare in AUTO LEARN, and accept or reject. Check the records under VIEW/EDIT.',pdfPage:37,sourceUrl:'https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf#page=37'},
    {mapNode:'commission-demo-delete',label:'Remove a fictional spare',description:'After accepting the spare, unfit its row below the panel and compare under AUTO LEARN. Keep leaves the missing record; Delete removes only that fictional record. Verify with VIEW/EDIT.',pdfPage:36,sourceUrl:'https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf#page=36'},

    {mapNode:'operator-test-display',label:'Check the LCD, indicators and keys',description:'In Authorised User mode, open TEST → DISPLAY. Try an arrow, ✓, or a digit and check the echo. ESC restores the Test Menu; the idle demo returns to the normal display.',pdfPage:32},
    {label:'Find your way round the panel',description:'Open Menu and use the navigation arrows. The highlighted choice is shown on the display and named below it.',pdfPage:18},
    {label:'View current faults',description:'Open VIEW, choose FAULTS and advance from the zone list to a fictional point.',pdfPage:19},
    {label:'View all events',description:'Open LOG on the single View Menu and scroll from the newest record to earlier records.',pdfPage:22},
    {label:'View fire events only',description:'Use the fire-only filter on the same fictional event history.',pdfPage:22},
    {label:'Read the alarm counter',description:'View a fictional historical count without changing anything on the panel.',pdfPage:22},
  ],
  labelDirectory:s=>directory('mxpro4',deviceRoster(s).map(d=>({id:d.row?'bench-'+d.row.id:'base-'+d.loop+'-'+d.address,loop:d.loop,address:d.address,zone:d.zone,type:d.type,room:d.location,label:d.device})),{title:'Advanced MxPro 4',limit:26,note:'Learned devices. Use the panel text controls to edit bench points.'}),
  benchRoster:s=>s.archive?null:deviceRows(s).map(p=>({id:p.id,name:p.name,address:mx4DeviceKey(p.loop,p.address),status:benchDeviceStatus(p),canRemove:p.fitted&&canChangeSpare(s)})),
  savedPractice:{key:'findr-mxpro4-bench-devices-v1',snapshot:s=>{
      const bench=s.archive?.bench??s;
      return {...bench.benchInventory,zoneLabels:bench.zoneLabels};
    },
    restore:raw=>({...initialState(),benchInventory:readBenchInventory(raw),zoneLabels:restoredZones(defaultZones,raw?.zoneLabels)})},
  reset:s=>s.archive?practiceSite.close(s):initialState(),
  initialState, press, view,advanceDetector,
};
