import {initialService,openService,serviceKey,serviceScreen,serviceSchedule,serviceBanner,serviceFault,checkServiceClock,
  advanceDetector,detectorNote,detectorReading,restoredZones,zoneKey,zoneScreen} from './mx-commissioning.mjs';
import {directory} from "../practice-labels.mjs";
import {servicePoint,setMx5PracticeFault} from './mxpro5-practice-site.mjs';
import {benchDeviceStatus,benchDifferences,disableBenchDevice,fitBenchDevice,mx5DeviceKey,readBenchInventory,reconcileBench,removeBenchHardware,renameBenchDevice} from './mx5-bench-devices.mjs';
import {openMx5Label,pressMx5Label,settleMx5Label} from './mx5-label-entry.mjs';
/*
 * FINDR offline fictional trainer. Based on Advanced 680-166 Rev 04,
 * PDF pages 7–8, 10–11, 14, 19–20, 24–25, 33–34 and Advanced 680-165 pp. 38–49. No live equipment interface.
 */
const engineerManual='https://www.srsalertfire.ie/uploads/FCpZ1eWk/680-165-05MxPro5ProductManual.pdf';
// Values describe synthetic records, never recommended settings or real readings.
const commissionSetup=[
 ['NETWORK','0','setupNetwork'],['PANEL ZONE','0003','setupZone'],
 ['SERVICE NUMBER','Not entered','setupService'],['SERVICE DUE DATE','24/04/27 12:00','setupDue'],
 ['TRACE LOGGING MODE',null],['DETECTOR BLINKING',null],['EARTH FAULT NOTIFICATION',null],['RESOUND',null],
 ['CONFIG DATA','APOLLO','setupConfig'],
];
const commissionCircuits=[
 ['001.0','VOLTAGE','5.6 V','Sounder A supervision'],
 ['001.1','VOLTAGE','5.6 V','Sounder B supervision'],
 ['002.0','CURRENT','0 mA','Sounder A load'],
 ['002.1','CURRENT','0 mA','Sounder B load'],
];
const commissioningReferences={
 disableMenu:new Set(['OUTPUTS','GROUPS','CONTROLS','USER-ID']),
 enableMenu:new Set(['OUTPUTS','GROUPS','REMOTE']),
 commission2:new Set(['PC-CONFIG','PASSWORDS','EN54-13']),
 commission3:new Set(['OUTPUT-GROUPS']),
 loopMenu:new Set(['CALIBRATE','SCOPE']),
 testMenu:new Set(['PRINTER','OUTPUTS']),
 printMenu:new Set(['FEED-PAPER','SETUP PRINTER']),
};
const clockBase=['1420','021226'];
const loopRecords=[
 [{addr:'014.0',type:'SMOKE',value:24,zone:'0003',text:'Bench area detector',last:'02/12/26 14:20:11'}],
 [{addr:'031.0',type:'MULTI.SENSOR',value:28,zone:'0012',text:'East corridor detector',last:'02/12/26 13:58:42'}],
 [{addr:'020.0',type:'HEAT',value:21,zone:'0020',text:'Training room',last:'—'}],
 [],
];
const mx5Address=n=>String(n).padStart(3,'0');
const formatBenchPoint=r=>({addr:mx5Address(r.address)+'.0',type:'SMOKE',value:24,zone:'0003',text:r.name||'Device '+r.id,last:'—',bench:r});
const userDevices=s=>readBenchInventory(s.benchInventory).devices;
const disabledBench=s=>s.site==='bench'?userDevices(s).filter(r=>r.learned&&r.disabled):[];
const modeDevices=s=>s.modeAction==='enable'?disabledBench(s):userDevices(s).filter(r=>r.learned);
const modeOptions=['ALL INPUTS','SELECTED INPUTS','ONLY AUTOMATIC DETECTORS','ONLY MANUAL DEVICES','ALL OTHER DEVICES'];
const benchFaults=s=>userDevices(s).filter(r=>r.fitted!==r.learned).map(r=>({
 zone:'0003',location:'TRAINING WORKSHOP',device:r.name||'Device '+r.id,type:'SMOKE',loop:String(r.loop),address:mx5Address(r.address),
 fault:r.learned?'DEVICE MISSING':'UNKNOWN DEVICE',
}));
const libraryPoints=[[{addr:'022.0',type:'SMOKE',value:25,zone:servicePoint.zone,text:servicePoint.device,last:'—'}],[],[],[]];
const storedPoints=s=>s.site==='library'?libraryPoints[s.loop]:
 [...loopRecords[s.loop],...userDevices(s).filter(r=>r.loop===s.loop+1&&r.learned).map(formatBenchPoint)]
 .sort((a,b)=>a.addr.localeCompare(b.addr));
const low=(x,max)=>Math.max(0,Math.min(x,max));
const showClock=(s,i)=>i?s.replace(/^(..)(..)(..)$/,'$1/$2/$3'):s.replace(/^(..)(..)$/,'$1:$2');
const validClock=(s,i)=>{
 if(!i)return /^([01][0-9]|2[0-3])[0-5][0-9]$/.test(s);
 if(!/^\d{6}$/.test(s))return false;
 const [d,m,y]=s.match(/../g).map(Number), actual=new Date(Date.UTC(2000+y,m-1,d));
 return actual.getUTCDate()===d&&actual.getUTCMonth()===m-1;
};
const fixtures = [
  {zone:'0003', location:'TRAINING WORKSHOP', device:'Bench area detector', type:'SMOKE', loop:'1', address:'014', fault:'DEVICE MISSING'},
  {zone:'0012', location:'TRAINING CORRIDOR', device:'East corridor detector', type:'MULTI.SENSOR', loop:'2', address:'031', fault:'DEVICE MISSING'},
];
const zoneNumbers=['0003','0012','0020'];
const defaultZones=['TRAINING WORKSHOP','TRAINING CORRIDOR','TRAINING LOBBY'];
const zoneName=(s,zone,fallback)=>s.site==='bench'&&!s.conditionSample?s.zoneLabels[zoneNumbers.indexOf(zone)]??fallback:fallback;
// Match the fault list instead of reporting a missing detector as normal.
const missingPoint=(s,p)=>s.site==='library'?s.libraryMissing:p.bench?!p.bench.fitted:
  fixtures.some(f=>Number(f.loop)===s.loop+1&&p.addr===f.address+'.0');

// 680-165 §§3.3.3 and 3.3.5. Stable per-enrolment keys prevent a reused
// address inheriting history. The simulated clock has minute precision.
const historyKey=(loop,p)=>p.bench?'device-'+p.bench.id:'loop-'+loop+'-'+p.addr;
const stamp=s=>showClock(s.clock[1],1)+' '+showClock(s.clock[0],0);
function recordHistory(s,id,field){
  if(s.site!=='bench')return s;
  return {...s,pointHistory:{...s.pointHistory,[id]:{...s.pointHistory[id],[field]:stamp(s)}}};
}
function restoreHistory(raw,inventory){
  const ids=loopRecords.flatMap((points,i)=>points.map(p=>historyKey(i,p)))
    .concat(inventory.devices.filter(p=>p.learned).map(p=>'device-'+p.id));
  const rows={};
  for(const id of ids){
    for(const field of ['created','test','disable','enable']){
      const date=raw?.[id]?.[field];
      if(typeof date!=='string'||!/^\d\d\/\d\d\/\d\d \d\d:\d\d$/.test(date))continue;
      if(!validClock(date.slice(0,8).replaceAll('/',''),1)||!validClock(date.slice(-5).replace(':',''),0))continue;
      (rows[id]??={})[field]=date;
    }
  }
  return rows;
}
function advanceBenchDetector(s){
  const next=advanceDetector(s);
  if(next===s||next.pointTest.phase!==2)return next;
  const point=storedPoints(next)[next.pointIndex];
  return recordHistory(next,historyKey(next.loop,point),'test');
}
const history = [
  {entry:104, time:'14:20:11', date:'02/12/26', location:fixtures[0], type:'DEVICE MISSING'},
  {entry:103, time:'13:58:42', date:'02/12/26', location:fixtures[1], type:'DEVICE MISSING'},
  {entry:102, time:'11:14:21', date:'02/12/26', location:fixtures[0], type:'FIRE ALARM'},
  {entry:101, time:'09:04:16', date:'01/12/26', location:fixtures[1], type:'FIRE ALARM'},
];

const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const root=s=>s.role==='al1'?'level1':s.role==='al3'?'commission1':'main';
const testZones=fixtures.map(f=>[f.zone,f.location,f.device]);
// 680-166 §3.13.1. This bench models one local sounder per test zone.
// The sounder indication follows the input, independently of the Test LED.
const testSounding=(s,zone)=>s.withSounders&&s.struck.some(i=>testZones[i][0]===zone);
const detectorAction=s=>s.screen==='testZones'&&s.role!=='al1'&&s.onTest.includes(s.testRow)
  ?s.struck.includes(s.testRow)?'demo-restore-detector':'sample-detector':null;
const detectorKeys=new Set(['sample-detector','demo-restore-detector']);
const menus = {
  level1:[['ENABLE CONTROLS','VIEW'],['LED-TEST','STATUS']],
  tools:[['COMMISSION','PRINT','CHANGE TIME']],
  printMenu:[['INPUTS','OUTPUTS','FAULTS','DISABLED'],['LOG','FEED-PAPER','SETUP PRINTER',null]],
  printLog:[['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
  displayOptions:[['ADJUST CONTRAST']],
  commission1:[['LOOPS','ZONES','EXIT'],['VIEW','DISABLE','ENABLE'],[null,'Next Menu',null]],
  commission2:[['TIME/DATE','PC-CONFIG','PASSWORDS'],['EN54-13','SETUP','DISPLAY'],[null,'Next Menu',null]],
  commission3:[['OUTPUT-GROUPS','TEST','PANEL'],[null,'Next Menu',null]],
  loopSelect:[['1st-Loop','2nd-Loop','3rd-Loop','4th-Loop']],
  loopMenu:[['VIEW/EDIT','AUTO LEARN','CALIBRATE'],['HISTORY','METER','SCOPE']],
  disableMenu:[['ZONE/INPUTS','OUTPUTS','GROUPS'],['CONTROLS','USER-ID',null]],
  enableMenu:[['ZONE/INPUTS','OUTPUTS','GROUPS'],['REMOTE',null,null]],
  learnNew:[['ACCEPT NEW DEVICE'],['REJECT NEW DEVICE'],['ACCEPT ALL NEW DEVICES'],['REJECT ALL NEW DEVICES']],
  learnMissing:[['KEEP THIS DEVICE'],['DELETE THIS DEVICE'],['KEEP ALL MISSING'],['DELETE ALL MISSING']],
  testMenu:[['ZONES','DISPLAY','BUZZER','PRINTER'],['OUTPUTS']],
  testSounders:[['WITHOUT SOUNDERS'],['WITH SOUNDERS']],
  testExit:[['FINISHED TEST'],['KEEP ZONES IN TEST']],
  main: [['VIEW','DISABLE','ENABLE'],['TEST','DELAY','TOOLS'],[null,'STATUS',null]],
  view1: [['FIRES','FAULTS','ALARMS'],['DISABLED','INPUTS','OUTPUTS'],[null,'Next Menu',null]],
  view2: [['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG',null],[null,'Next Menu',null]],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
  panelInfo: [['LOCAL-HARDWARE','SOFTWARE'],['NETWORK-HARDWARE',null]],
  software: [['PANEL','DISPLAY','LOOP CARDS'],['NETWORK','PSU','PERIPHERAL'],[null,'PRINTER',null]],
};
const submenuParents = {
  main:'home',level1:'home',commission1:'home',commission2:'commission1',commission3:'commission2',loopSelect:'commission1',loopMenu:'loopSelect',loopList:'loopMenu',learnNew:'loopMenu',learnMissing:'loopMenu',learnSummary:'loopMenu', view1:'main', view2:'main',
  logOptions:'view2', events:'view2', counter:'view2',
  panelInfo:'view2', software:'panelInfo', softwareDetails:'software',
  localHardware:'view2', networkHardware:'panelInfo', networkCircuits:'networkHardware',
  network:'view2', networkMore:'network',
};
const selectMenu = (state, screen, row = 0, column = 0) => ({...state, screen, row, column});
const activeFaults=s=>s.site==='library'?(s.libraryMissing?[servicePoint]:[]):[...benchFaults(s),...fixtures].map(p=>({...p,location:zoneName(s,p.zone,p.location)}));
const faultZoneRows=faults=>faults.filter((f,i)=>faults.findIndex(item=>item.zone===f.zone)===i);
const faultPoints=(faults,index)=>{
 const zone=faultZoneRows(faults)[index]?.zone;
 return faults.filter(f=>f.zone===zone);
};
const listEntries=state=>{
 const all=state.site==='library'?state.libraryLog:history;
 return state.fireOnly?all.filter(item=>item.type==='FIRE ALARM'):all;
};
const scrollKeys = ['up','down'];
const viewNames = {printMenu:'Print Menu',printLog:'Print Log',disableMenu:'Disable',enableMenu:'Enable',tools:'Tools',displayOptions:'Display Options',level1:'Controls Disabled · Level 1',commission1:'Commission Menu 1',commission2:'Commission Menu 2',commission3:'Commission Menu 3',loopSelect:'Select Loop',loopMenu:'Loop 1',learnNew:'New device',learnMissing:'Device missing',
  testMenu:'Test Menu',testSounders:'Test Zones',testExit:'End zone test',main:'Level 2 Menu',view1:'View Menu 1',view2:'View Menu 2',logOptions:'View Log',panelInfo:'Panel Information',software:'Software'};
const listViews = {
  INPUTS: {title:'Inputs',page:21,rows:[
    ['0003','Enabled','TRAINING WORKSHOP','Bench area detector','SMOKE'],
    ['0012','Enabled','TRAINING CORRIDOR','East corridor detector','MULTI.SENSOR'],
    ['0020','Enabled','TRAINING LOBBY','Lobby detector','SMOKE'],
  ]},
  OUTPUTS:{title:'Outputs',page:21,rows:[
    ['0003','Enabled','TRAINING WORKSHOP','Workshop sounder','SOUNDER'],
    ['0012','Enabled','TRAINING CORRIDOR','Corridor sounder','SOUNDER'],
  ]},
  WARNINGS:{title:'Warnings',page:25,rows:[
    ['0020','Warning','TRAINING LOBBY','Lobby detector','DRIFT WARNING'],
  ]},
};
const viewList=(s,key)=>s.site==='library'&&key==='INPUTS'
 ? {...listViews.INPUTS,rows:[[servicePoint.zone,s.libraryMissing?'Fault':'Enabled',servicePoint.location,servicePoint.device,servicePoint.type]]}
 : {...listViews[key],rows:listViews[key].rows.map(([zone,status,location,...rest])=>[zone,status,zoneName(s,zone,location),...rest])};
const localCircuits = [
  ['Sounder A','5.6 V'],['Sounder B','5.6 V'],['Sounder C','5.6 V'],['Sounder D','5.6 V'],
  ['Sounder A Load','0 mA'],['Sounder B Load','0 mA'],
  ['Battery','27.5 V'],['Charger','27.9 V'],['Charger Current','180 mA'],['Charger Temp','22 °C'],
  ['Earth Volts','2.8 V'],['System Volts','28.0 V'],['Aux Load','32 mA'],
  ...Array.from({length:4},(_,i)=>[[`Loop ${i+1} Load`,[`41 mA`,`37 mA`,`42 mA`,`39 mA`][i]],
    [`Loop ${i+1} V.Out`,`28.2 V`],[`Loop ${i+1} V.In`,`28.0 V`]]).flat(),
];
const networkNodes=[['1700','WORKSHOP PANEL'],['1701','RECEPTION PANEL']];
// 680-166 Rev 04 pp.12–13, 16–17, 20: separate, fictional status snapshots.
const fireSample=[
 {zone:'0003',location:'TRAINING WORKSHOP',device:'Workshop call point',type:'CALL POINT',loop:'1',address:'041.0',sector:'1',value:'ALARM'},
 {zone:'0012',location:'TRAINING CORRIDOR',device:'East corridor detector',type:'MULTI.SENSOR',loop:'2',address:'031.0',sector:'2',value:'SAMPLE'},
 {zone:'0012',location:'TRAINING CORRIDOR',device:'Corridor call point',type:'CALL POINT',loop:'2',address:'042.0',sector:'2',value:'ALARM'},
];
const otherSamples={
 alarm:[{zone:'0020',location:'TRAINING LOBBY',device:'Lobby detector',type:'SMOKE',loop:'3',address:'020.0',sector:'3',value:'SAMPLE',condition:'PRE-ALARM'}],
 supervisory:[{zone:'0012',location:'TRAINING CORRIDOR',device:'Demo pressure monitor',type:'INPUT MON',loop:'2',address:'043.0',sector:'2',value:'SAMPLE',condition:'SUPERVISORY'}],
};
const snapshotKeys={'demo-fire-one':'single','demo-fire-multi':'multiple','demo-mixed-status':'mixed','demo-condition-return':null};
const fireRecords=s=>s.conditionSample==='single'?fireSample.slice(0,1):s.conditionSample==='multiple'?fireSample:[];
const groupZones=points=>points.filter((p,i,a)=>a.findIndex(q=>q.zone===p.zone)===i);
const reportRecords=s=>s.conditionKind==='fire'?fireRecords(s):otherSamples[s.conditionKind]||[];
const reportZoneRows=s=>groupZones(reportRecords(s));
const reportPointRows=s=>reportRecords(s).filter(p=>p.zone===reportZoneRows(s)[s.conditionZone]?.zone);
const conditionScreens=new Set(['conditionZones','conditionPoints','conditionDetail']);
const sampleControl=s=>s.site==='bench'&&!s.onTest.length&&!s.pointTest&&(['home','main','level1','commission1','view1','view2','faultZones','faultInputs','faultDetail','disabledBenchView'].includes(s.screen)||conditionScreens.has(s.screen));
const startCondition=(s,kind,from)=>({...s,screen:'conditionZones',conditionKind:kind,conditionFrom:from,conditionZone:0,conditionPoint:0,entry:''});
const conditionNames={fire:'Fires',alarm:'Alarms',supervisory:'Supervisory'};
const moreAvailable=s=>fireRecords(s).length>0&&(s.screen==='home'||s.screen==='conditionZones'&&s.conditionKind==='fire');
const mixedRows=s=>[
 ['alarm','1 Zone in Alarm'],['supervisory','1 Zone in Supervisory'],
 ['fault',groupZones(activeFaults(s)).length+' Zones in Fault'],
 ...(disabledBench(s).length?[['disabled','1 Zone with Inputs Disabled']]:[]),
];
const statusSignals = {
  FIRES:'No active fire events in this scenario.',
  ALARMS:'No active alarm or pre-alarm in this scenario.',
  DISABLED:'No disabled inputs or outputs in this scenario.',
  SUPERVISORY:'No active supervisory events in this scenario.',
};
const bound = (value, max) => Math.max(0, Math.min(value, max));
const numbered = value => String(value).padStart(4,'0');

// 680-166 Rev04 pp36–38. Read-only, local paper output based on this
// existing fictional inventory. Not connected to any printer or network.
const printerAllowed=s=>s.role==='al2'&&s.site==='bench'&&!s.conditionSample&&!s.onTest.length&&!s.pointTest&&['home','main','tools','printMenu'].includes(s.screen);
const printedPoints=s=>loopRecords.flatMap((_,loop)=>storedPoints({...s,loop}).map(p=>{
 const fault=activeFaults(s).find(f=>+f.loop===loop+1&&+f.address===+p.addr);
 return {zone:p.zone,text:p.text,loop:String(loop+1),address:p.addr,state:p.bench?.disabled?'Disabled':fault?'Fault':'Normal',value:String(p.value)+' · sample'};
}));
const printRows=(s,kind)=>{
 if(kind==='INPUTS')return printedPoints(s);
 if(kind==='OUTPUTS')return listViews.OUTPUTS.rows.map(([zone,state,location,text],i)=>({zone,text,loop:String(i+1),address:'050.0',state,value:'Sample unavailable'}));
 if(kind==='FAULTS')return activeFaults(s).map(f=>({zone:f.zone,text:f.device,loop:f.loop,address:f.address,state:f.fault,value:'Sample unavailable'}));
 if(kind==='DISABLED')return printedPoints(s).filter(p=>p.state==='Disabled');
 return [];
};
const printRangeStart=(s,kind)=>{
 const rows=printRows(s,kind);
 if(!rows.length)return {...s,feedback:'No matching fictional records in this condition.'};
 const zones=rows.map(r=>Number(r.zone));
 return {...s,screen:'printRange',printKind:kind,printRange:[Math.min(...zones),Math.max(...zones)],printField:0,printDigits:''};
};
const printTitle=s=>s.printKind==='FAULTS'?groupZones(printRows(s,'FAULTS')).length+' Zones in Fault':s.printKind==='DISABLED'?groupZones(printRows(s,'DISABLED')).length+' Zone(s) with Inputs Disabled':s.printKind;
const localPaper=(s,rows,caption)=>({...s,screen:'printPreview',paperRows:rows,paperTitle:caption,printDigits:''});
const printBack=s=>selectMenu({...s,printDigits:'',paperRows:[],paperTitle:''},'printMenu',s.row,s.column);
const demoControls=new Set(['demo-add-spare','demo-remove-spare']);
const demoScreens=new Set(['home','main','level1','commission1','loopMenu','loopList']);
const canChangeSpare=s=>!s.conditionSample&&s.site!=='library'&&demoScreens.has(s.screen)&&!s.onTest.length&&!s.pointTest;
function initialState(role='al2') {
  return {role,service:initialService(5),site:'bench',printerFitted:false,conditionSample:null,mixedRow:0,libraryMissing:false,libraryLog:[],benchInventory:readBenchInventory(),loop:0,pointPage:0,pointIndex:0,pointHistory:{},zoneLabels:[...defaultZones],contrast:5,clock:[...clockBase],onTest:[],struck:[],withSounders:false,testParent:'main',screen:'home',row:0,column:0,faultIndex:0,faultPoint:0,faultReturn:'home',eventIndex:0,fireOnly:false, entry:'', feedback:''};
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

// 680-165 §3.3.17.3 shows the contact after acceptance. A display example
// demonstrates that condition without inventing a physical acknowledge key.
const canPreviewContact=s=>s.screen==='home'&&s.site==='bench'&&!s.conditionSample&&!s.onTest.length&&
  !!s.service.contact&&!s.acceptedPreview&&activeFaults(s).length>0;
function press(previous, key) {
  if(key==='demo-accepted-fault')return canPreviewContact(previous)?{...previous,acceptedPreview:true,
    feedback:'Fictional accepted fault example. The fault remains present. Use → for the fault list.'}:previous;
  const state = previous.acceptedPreview?{...previous,feedback:'',acceptedPreview:false}:
    previous.feedback ? {...previous,feedback:''} : previous;
  const {screen} = state;
  if(key==='demo-printer-option'){
    if(!printerAllowed(state))return previous;
    return {...state,printerFitted:!state.printerFitted,feedback:state.printerFitted?'Optional printer sample removed.':'Optional fictional printer sample loaded.',screen:screen==='printMenu'?'tools':screen,row:screen==='printMenu'?0:state.row,column:screen==='printMenu'?1:state.column};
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
      return localPaper(state,rows,state.printKind+' · Zones '+first+'–'+last);
    }
    return previous;
  }
  if(screen==='printPreview'||screen==='printCounter'){
    if(key==='esc'||key==='enter')return printBack(state);
    return previous;
  }
  if(screen==='printLog'){
    if(key==='esc')return selectMenu(state,'printMenu',1,0);
    if(key!=='enter')return movePointer(menus.printLog,state,key);
    if(state.row===2)return {...state,screen:'printCounter',row:1,column:0};
    const rows=listEntries({...state,fireOnly:state.row===1}).map(r=>[r.date+' '+r.time,r.type,r.location.device+' · Zone '+r.location.zone]);
    return localPaper({...state,row:1,column:0},rows,state.row===1?'FIRE EVENTS ONLY':'ALL EVENTS');
  }
  if(screen==='commissionPrompt'){
    if(key==='esc')return selectMenu({...state,commissionReturn:null},state.commissionReturn.screen,state.commissionReturn.row,state.commissionReturn.column);
    if(key==='enter'&&state.role==='al2'&&!state.onTest.length&&!state.pointTest){
      const clean=selectMenu({...state,commissionReturn:null},state.commissionReturn.screen,state.commissionReturn.row,state.commissionReturn.column);
      return press(clean,'practice-role:al3');
    }
    return previous;
  }
  const faults=activeFaults(state);
  if(Object.hasOwn(snapshotKeys,key)){
    if(!sampleControl(state))return previous;
    return {...state,conditionSample:snapshotKeys[key],mixedRow:0,screen:'home',row:0,column:0,entry:'',feedback:''};
  }
  if(key==='more-alarms'){
    if(!moreAvailable(state))return previous;
    if(screen==='home')return startCondition(state,'fire','home');
    return {...state,conditionZone:(state.conditionZone+1)%reportZoneRows(state).length,conditionPoint:0};
  }
  if(conditionScreens.has(screen)&&!key.startsWith('practice-role:')){
    const zones=reportZoneRows(state),points=reportPointRows(state);
    if(key==='esc'||key==='left'){
      if(screen==='conditionDetail')return {...state,screen:'conditionPoints'};
      if(screen==='conditionPoints')return {...state,screen:'conditionZones'};
      const from=state.conditionFrom;
      return selectMenu(state,from,from==='view2'?1:0,from==='view1'&&state.conditionKind==='alarm'?2:0);
    }
    if(scrollKeys.includes(key)){
      const d=key==='up'?-1:1;
      if(screen==='conditionZones')return {...state,conditionZone:bound(state.conditionZone+d,zones.length-1),conditionPoint:0};
      if(screen==='conditionPoints')return {...state,conditionPoint:bound(state.conditionPoint+d,points.length-1)};
    }
    if(key==='right'){
      if(screen==='conditionZones'&&points.length)return {...state,screen:'conditionPoints',conditionPoint:0};
      if(screen==='conditionPoints'&&points.length)return {...state,screen:'conditionDetail'};
    }
    return previous;
  }
  if(['disableMenu','enableMenu','modeZones','modeChoice','modePoints','disabledBenchView'].includes(screen)&&key==='esc'){
    if(screen==='modePoints'||screen==='modeChoice')return {...state,screen:'modeZones',modeField:1,modeIndex:0};
    if(screen==='modeZones')return selectMenu(state,state.modeAction==='enable'?'enableMenu':'disableMenu');
    if(screen==='disabledBenchView')return state.disabledReturn==='home'?selectMenu({...state,disabledReturn:null},'home'):selectMenu(state,'view1',1,0);
    return selectMenu(state,state.modeRoot,state.modeRoot==='commission1'?1:0,state.modeAction==='enable'?2:1);
  }
  if(screen==='modeZones'){
    if(!modeDevices(state).length)return state;
    if(key==='right'||key==='left')return {...state,modeField:key==='right'?1:0};
    if(key==='enter')return state.modeField?{...state,screen:'modeChoice',modeIndex:0}:{...state,modeField:1};
    return state;
  }
  if(screen==='modeChoice'){
    if(scrollKeys.includes(key))return {...state,modeIndex:bound(state.modeIndex+(key==='up'?-1:1),modeOptions.length-1)};
    if(key==='enter')return state.modeIndex===1?{...state,screen:'modePoints',modeIndex:0}:
      {...state,feedback:'Only SELECTED INPUTS is available in this fictional bench exercise.'};
    return state;
  }
  if(screen==='modePoints'){
    const devices=modeDevices(state);
    if(scrollKeys.includes(key))return {...state,modeIndex:bound(state.modeIndex+(key==='up'?-1:1),devices.length-1)};
    if(key==='enter'&&devices[state.modeIndex]){
      const p=devices[state.modeIndex], disabled=state.modeAction==='disable';
      const benchInventory=disableBenchDevice(state.benchInventory,p.id,disabled);
      const updated={...state,benchInventory};
      const next=p.disabled===disabled?updated:recordHistory(updated,'device-'+p.id,disabled?'disable':'enable');
      return {...next,modeIndex:bound(state.modeIndex,modeDevices(next).length-1),
        feedback:(p.name||'Device '+p.id)+(disabled?' disabled':' enabled')+' in the simulator.'};
    }
    return state;
  }
  if(screen==='disabledBenchView'){
    if(scrollKeys.includes(key))return {...state,modeIndex:bound(state.modeIndex+(key==='up'?-1:1),disabledBench(state).length-1)};
    return state;
  }
  if(screen==='benchLabel'){
    if(key==='esc')return {...state,screen:'loopList',labelDraft:null};
    if(key==='enter'){
      const benchInventory=renameBenchDevice(state.benchInventory,state.labelDevice,state.labelDraft.text);
      return {...state,screen:'loopList',benchInventory,labelDraft:null,feedback:'Fictional device text saved.'};
    }
    return {...state,labelDraft:pressMx5Label(state.labelDraft,key)};
  }
  if(screen==='loopList'&&!state.pointTest&&key==='enter'&&state.pointPage===1&&!state.pointEntry&&state.site==='bench'&&state.role==='al3'){
    const point=storedPoints(state)[state.pointIndex];
    return point?.bench?{...state,screen:'benchLabel',labelDevice:point.bench.id,labelDraft:openMx5Label(point.bench.name,point.bench.suggested)}:
      {...state,feedback:'Select an enrolled demo device to edit its text.'};
  }
  if(key==='demo-library'||key==='demo-bench'){
    const site=key==='demo-library'?'library':'bench';
    if(site===state.site||state.conditionSample||state.onTest.length||state.pointTest)return state;
    return {...initialState(state.role),site,benchService:site==='library'?{service:state.service,clock:state.clock}:undefined,
      ...(site==='bench'?state.benchService:{}),benchInventory:state.benchInventory,zoneLabels:state.zoneLabels,pointHistory:state.pointHistory,
      libraryMissing:state.libraryMissing,libraryLog:state.libraryLog};
  }
  if(key==='demo-library-fault'||key==='demo-library-restore')return setMx5PracticeFault(state,key==='demo-library-fault');
  // These controls belong to the fictional training bench, not the actual panel fascia.
  if(demoControls.has(key)||/^demo-unfit-[1-9][0-9]*$/.test(key)||key==='demo-loop-spare'){
    if(!canChangeSpare(state))return state;
    const before=userDevices(state);
    const adding=key==='demo-add-spare'||key==='demo-loop-spare';
    const match=/^demo-unfit-([1-9][0-9]*)$/.exec(key);
    const removing=match?before.find(r=>r.id===Number(match[1])&&r.fitted):before.findLast(r=>r.fitted);
    const loop=['loopList','loopMenu'].includes(screen)?state.loop+1:1;
    const benchInventory=adding?fitBenchDevice(state.benchInventory,loop):
      removing?removeBenchHardware(state.benchInventory,removing.id):state.benchInventory;
    const fitted=adding?benchInventory.devices.find(r=>!before.some(q=>q.id===r.id)):null;
    const next={...state,benchInventory};
    return {...next,pointIndex:low(state.pointIndex,Math.max(0,storedPoints(next).length-1)),feedback:adding
      ?fitted?'Fitted Device '+fitted.id+' · '+mx5DeviceKey(fitted.loop,fitted.address)+' · Unknown Device. Accept it in AUTO LEARN.':'No free Apollo address on this demo loop.'
      :removing?'Removed Device '+removing.id+' from the fictional loop.'+(removing.learned?' AUTO LEARN can keep or delete the missing record.':''):'No fitted demo devices to remove.'};
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role){
    if(role.id===state.role)return state;
    const {buzzerChecks,...rest}=state;
    return selectMenu({...rest,role:role.id,entry:'',draftDigits:'',appointment:null,labelDraft:null,pointEntry:'',pointTest:null},root({role:role.id}));
  }
  if(screen==='setupService'||screen==='setupDue')return serviceKey(state,key,'setup');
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
  if(screen==='clock'){
    if(key==='esc')return state.draftDigits?{...state,draftDigits:''}:selectMenu(state,state.clockFrom,0,state.clockFrom==='tools'?2:0);
    if(scrollKeys.includes(key))return {...state,clockField:key==='down'?1:0,draftDigits:''};
    if(/^digit-[0-9]$/.test(key))return {...state,draftDigits:(state.draftDigits+key.slice(-1)).slice(0,state.clockField?6:4)};
    if(key==='enter'&&state.draftDigits){
      if(!validClock(state.draftDigits,state.clockField))return {...state,feedback:'Invalid time or date. ESC clears the draft.'};
      return checkServiceClock({...state,clock:state.clock.map((x,i)=>i===state.clockField?state.draftDigits:x),draftDigits:'',feedback:'Fictional clock field saved.'});
    }
    return state;
  }
  if(screen==='contrast'){
    if(key==='esc')return selectMenu(state,'displayOptions');
    if(key==='enter')return selectMenu({...state,contrast:state.contrastDraft},'displayOptions');
    if(scrollKeys.includes(key))return {...state,contrastDraft:low(state.contrastDraft+(key==='up'?1:-1),10)};
    return state;
  }
  if(screen==='zonesConfig'||screen==='zoneEdit')return zoneKey(state,key,zoneNumbers,'zonesConfig','index');
  if(screen==='setup'){
    if(key==='esc')return selectMenu(state,'commission2',1,1);
    if(scrollKeys.includes(key))return {...state,index:low(state.index+(key==='up'?-1:1),commissionSetup.length-1)};
    if(key==='enter'){
      const target=commissionSetup[state.index][2];
      if(target==='setupService'||target==='setupDue')return openService(state,target);
      return target?{...state,screen:target,checksumVisible:false}:{...state,feedback:'Reference only: no setting is changed.'};
    }
    return state;
  }
  if(['setupNetwork','setupZone','setupConfig'].includes(screen)){
    if(key==='esc')return {...state,screen:'setup'};
    if(screen==='setupConfig'&&(key==='right'||key==='left'))return {...state,checksumVisible:key==='right'};
    return state;
  }
  if(screen==='commissionPanel'){
    if(key==='esc')return selectMenu(state,'commission3',0,2);
    if(scrollKeys.includes(key))return {...state,index:low(state.index+(key==='up'?-1:1),commissionCircuits.length-1)};
    if(key==='right'||key==='left')return {...state,circuitDetail:key==='right'};
    return state;
  }
  if(screen==='loopPointConfirm'){
    if(key==='esc')return {...state,screen:'loopList'};
    if(key==='enter'){
      const p=storedPoints(state)[state.pointIndex];
      if(!p||state.role!=='al3'||state.onTest.length||missingPoint(state,p)||p.bench?.disabled)return {...state,screen:'loopList'};
      return {...state,screen:'loopList',pointPage:0,pointTest:{address:p.addr,phase:0}};
    }
    return state;
  }
  if(screen==='loopList'||screen==='loopHistory'){
    if(key==='esc'){
      if(screen==='loopList'&&state.pointEntry)return {...state,pointEntry:''};
      return selectMenu({...state,pointTest:null},'loopMenu',screen==='loopList'?0:1,0);
    }
    if(scrollKeys.includes(key))return {...state,pointEntry:'',pointTest:null,pointIndex:low(state.pointIndex+(key==='up'?-1:1),Math.max(0,storedPoints(state).length-1))};
    if(state.pointTest)return state;
    if(screen==='loopList'&&/^digit-[0-9]$/.test(key))return {...state,pointEntry:((state.pointEntry||'')+key.slice(-1)).slice(0,4)};
    if(screen==='loopList'&&key==='enter'&&(state.pointPage===0||state.pointEntry)){
      const points=storedPoints(state);
      const address=state.pointEntry;
      const index=address?points.findIndex(p=>Number(address)===Number(address.length===4?p.addr.replace('.',''):p.addr.split('.')[0])):state.pointIndex;
      if(index<0||!points[index])return {...state,pointEntry:'',feedback:'No matching point on this fictional loop.'};
      const p=points[index];
      if(state.onTest.length||missingPoint(state,p)||p.bench?.disabled)return {...state,pointIndex:index,pointPage:0,pointEntry:'',
        feedback:state.site==='library'?'The missing Library detector cannot respond.':'Use an enabled, fitted demo detector. Try Loop 3 or an enrolled bench device.'};
      return {...state,screen:'loopPointConfirm',pointIndex:index,pointPage:0,pointEntry:'',pointTest:null};
    }
    if(screen==='loopList'&&(key==='left'||key==='right'))return {...state,pointPage:low(state.pointPage+(key==='right'?1:-1),2)};
    return state;
  }
  if(screen==='loopMeter'&&key==='esc')return selectMenu(state,'loopMenu',1,1);
  if(screen==='testZones'&&state.role!=='al1'){
    if(key==='esc')return state.onTest.length?selectMenu(state,'testExit'):selectMenu({...state,withSounders:false},'testMenu');
    if(scrollKeys.includes(key))return {...state,testRow:bound(state.testRow+(key==='up'?-1:1),testZones.length-1)};
    if(key==='enter'){
      const active=state.onTest.includes(state.testRow);
      return {...state,onTest:active?state.onTest.filter(i=>i!==state.testRow):[...state.onTest,state.testRow],
        struck:state.struck.filter(i=>i!==state.testRow)};
    }
    // The walk-test fixture is independent of commissioned detector history.
    if(detectorKeys.has(key)&&key===detectorAction(state))
      return {...state,struck:key==='sample-detector'?[...state.struck,state.testRow]:state.struck.filter(i=>i!==state.testRow)};
    return state;
  }
  if (key === 'esc') {
    if(screen==='tools')return selectMenu(state,'main',1,2);
    if(screen==='printMenu')return selectMenu(state,'tools',0,1);
    if(screen==='displayOptions')return selectMenu(state,'commission2',1,2);
    if(screen==='loopMenu')return selectMenu(state,'loopSelect',0,state.loop);
    if (screen==='testExit')return {...state,screen:'testZones'};
    if (screen==='testSounders')return selectMenu(state,'testMenu');
    if (screen==='testMenu')return state.testParent==='main'?selectMenu(state,'main',1,0):selectMenu(state,state.testParent);
    if (screen==='view1'||screen==='view2')return selectMenu(state,root(state));
    if (state.entry) return {...state,entry:''};
    if (screen === 'browseDetail') return {...state,screen:state.browse==='OUTPUTS'?'browsePoint':'browseZones'};
    if (screen === 'browsePoint') return {...state,screen:'browseZones'};
    if (screen === 'browseZones') return selectMenu(state,state.browse==='WARNINGS'?'view2':'view1',state.browse==='WARNINGS'?0:1,state.browse==='WARNINGS'?2:state.browse==='OUTPUTS'?2:1);
    if (screen === 'faultDetail') return {...state,screen:'faultInputs'};
    if (screen === 'faultInputs') return {...state,screen:'faultZones'};
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'view1' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'view2',1,1);
    if (screen === 'softwareDetails') {
      const row = menus.software.findIndex(choices=>choices.includes(state.softwareCard));
      return row<0 ? selectMenu(state,'software') : selectMenu(state,'software',row,menus.software[row].indexOf(state.softwareCard));
    }
    if (screen === 'software') return selectMenu(state,'panelInfo',0,1);
    if (screen === 'networkHardware') return selectMenu(state,'panelInfo',1,0);
    if (screen === 'network') return selectMenu(state,'view2',0,1);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,root(state));
    if(state.conditionSample==='mixed'){
      const rows=mixedRows(state),kind=rows[Math.min(state.mixedRow,rows.length-1)][0];
      if(scrollKeys.includes(key))return {...state,mixedRow:bound(state.mixedRow+(key==='up'?-1:1),rows.length-1)};
      if(key==='right')return kind==='fault'?{...state,screen:'faultZones',faultReturn:'home',faultIndex:0}:
        kind==='disabled'?{...state,screen:'disabledBenchView',disabledReturn:'home',modeIndex:0}:startCondition(state,kind,'home');
      return previous;
    }
    if(fireRecords(state).length&&key==='right')return startCondition(state,'fire','home');
    if (key === 'right' && faults.length) return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  const digit = /^digit-([0-9])$/.exec(key)?.[1];
  if (digit !== undefined && ['faultZones','browseZones','events'].includes(screen))
    return {...state,entry:(state.entry+digit).slice(0,4)};
  if (state.entry && key==='enter') {
    const entries = screen === 'events' ? listEntries(state).map(event=>event.entry)
      : screen === 'faultZones' ? faultZoneRows(faults).map(f=>Number(f.zone)) : viewList(state,state.browse).rows.map(r=>Number(r[0]));
    const index=entries.indexOf(Number(state.entry));
    const key = screen==='events'?'eventIndex':screen==='faultZones'?'faultIndex':'index';
    return index<0 ? {...state,entry:'',feedback:'That number is not in this fictional list.'} : {...state,entry:'',[key]:index};
  }
  if (state.entry) return state;
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
    if(screen==='tools'&&selected==='COMMISSION'&&state.role==='al2'){
      if(state.onTest.length||state.pointTest)return {...state,feedback:'Finish the existing fictional test before changing practice access.'};
      return {...state,screen:'commissionPrompt',commissionReturn:{screen,row:state.row,column:state.column}};
    }
    if(state.conditionSample&&['main','level1','commission1','commission2','commission3'].includes(screen)&&!['VIEW','STATUS','EXIT'].includes(selected))
      return {...state,feedback:'This is a read-only condition snapshot. Return to the training bench to make changes.'};
    if(selected==='STATUS')return selectMenu(state,'home');
    if(selected==='EXIT'&&screen==='commission1')return selectMenu({...state,role:'al2',entry:'',pointTest:null},'main');
    if(state.site==='library'&&(
      (screen==='commission1'&&selected==='ZONES')||(screen==='commission2'&&selected==='SETUP')||
      (screen==='loopMenu'&&['AUTO LEARN','METER'].includes(selected))||
      (screen==='testMenu'&&selected==='ZONES')||['OUTPUTS','WARNINGS','PANEL','NETWORK'].includes(selected)
    ))return {...state,feedback:'This screen uses the training bench fixture. Return to the bench to practise it.'};
    if(selected==='ENABLE CONTROLS'&&screen==='level1')return {...state,feedback:'Choose an authorised practice role above to change access. No code entry.'};
    if((screen==='main'||screen==='commission3')&&selected==='TEST')return selectMenu({...state,testParent:screen},'testMenu');
    if(screen==='testMenu'&&selected==='BUZZER'&&['al2','al3'].includes(state.role)&&!state.conditionSample)
      return {...selectMenu(state,'buzzerTest'),buzzerChecks:1};
    if(screen==='testMenu'&&selected==='DISPLAY')return {...selectMenu(state,'displayTest'),displayKey:null};
    if(screen==='testMenu'&&selected==='ZONES')return selectMenu(state,'testSounders',state.withSounders?1:0);
    if(screen==='testSounders')return {...state,screen:'testZones',withSounders:selected==='WITH SOUNDERS',testRow:state.onTest.length?state.testRow:0};
    if(screen==='testExit'&&selected==='FINISHED TEST')return selectMenu({...state,onTest:[],struck:[],withSounders:false},'testMenu');
    if(screen==='testExit'&&selected==='KEEP ZONES IN TEST')return selectMenu(state,'home');
    if(screen==='commission1'&&selected==='Next Menu')return selectMenu(state,'commission2');
    if(screen==='commission2'&&selected==='Next Menu')return selectMenu(state,'commission3');
    if(screen==='commission3'&&selected==='Next Menu')return selectMenu(state,'commission1');
    if(screen==='main'&&selected==='TOOLS')return selectMenu(state,'tools');
    if(screen==='tools'&&selected==='PRINT')return state.printerFitted&&printerAllowed(state)?selectMenu(state,'printMenu'):{...state,feedback:'Load the optional fictional printer sample first. No printer is connected.'};
    if(screen==='printMenu'){
      if(['INPUTS','OUTPUTS','FAULTS','DISABLED'].includes(selected))return printRangeStart(state,selected);
      if(selected==='LOG')return selectMenu(state,'printLog');
      return {...state,feedback:'Reference only. No paper feed, printer settings or real printing are simulated.'};
    }
    if((screen==='tools'&&selected==='CHANGE TIME')||(screen==='commission2'&&selected==='TIME/DATE'))
      return {...state,screen:'clock',clockFrom:screen,clockField:0,draftDigits:''};
    if(screen==='commission2'&&selected==='SETUP')return {...state,screen:'setup',index:0};
    if(screen==='commission3'&&selected==='PANEL')return {...state,screen:'commissionPanel',index:0,circuitDetail:false};
    if(screen==='commission2'&&selected==='DISPLAY')return selectMenu(state,'displayOptions');
    if(screen==='displayOptions')return {...state,screen:'contrast',contrastDraft:state.contrast};
    if(state.site==='bench'&&['main','commission1'].includes(screen)&&['DISABLE','ENABLE'].includes(selected)){
      const modeAction=selected==='DISABLE'?'disable':'enable';
      return selectMenu({...state,modeAction,modeRoot:screen},modeAction+'Menu');
    }
    if(['disableMenu','enableMenu'].includes(screen)&&selected==='ZONE/INPUTS')
      return {...state,screen:'modeZones',modeField:0,modeIndex:0};
    if(state.site==='bench'&&screen==='view1'&&selected==='DISABLED')return {...state,screen:'disabledBenchView',disabledReturn:'view1',modeIndex:0};
    if(screen==='commission1'&&selected==='ZONES')return {...selectMenu(state,'zonesConfig'),index:0};
    if(screen==='commission1'&&selected==='LOOPS')return selectMenu(state,'loopSelect');
    if(screen==='loopSelect')return selectMenu({...state,loop:state.column},'loopMenu');
    if(screen==='loopMenu'&&selected==='VIEW/EDIT')return {...state,screen:'loopList',pointPage:0,pointIndex:0,pointEntry:'',pointTest:null};
    if(screen==='loopMenu'&&selected==='HISTORY')return {...state,screen:'loopHistory',pointIndex:0};
    if(screen==='loopMenu'&&selected==='METER')return {...state,screen:'loopMeter'};
    if(screen==='loopMenu'&&selected==='AUTO LEARN'){
      const scan=benchDifferences(state.benchInventory,state.loop+1);
      return selectMenu({...state,scan,learnResult:scan.length?'Comparison started.':'No difference in this demo comparison.'},
        !scan.length?'learnSummary':scan[0].fitted?'learnNew':'learnMissing');
    }
    if(screen==='learnNew'||screen==='learnMissing'){
      const first=state.scan?.[0];
      if(!first)return selectMenu(state,'learnSummary');
      const bulk=selected.includes('ALL');
      const chosen=state.scan.filter(r=>r.id===first.id||bulk&&r.fitted===first.fitted);
      const scan=state.scan.filter(r=>!chosen.some(q=>q.id===r.id));
      const accept=first.fitted?selected.startsWith('ACCEPT'):selected.startsWith('DELETE');
      const benchInventory=accept?reconcileBench(state.benchInventory,chosen.map(r=>r.id),first.fitted):state.benchInventory;
      const summary=first.fitted?(accept?'Accepted · recorded':'Rejected · not recorded'):(accept?'Deleted · removed from demo inventory':'Kept · still recorded as missing');
      const pointHistory={...state.pointHistory};
      if(accept)for(const device of chosen){
        const id='device-'+device.id;
        if(first.fitted)pointHistory[id]={created:stamp(state)};
        else delete pointHistory[id];
      }
      return selectMenu({...state,benchInventory,pointHistory,scan,learnResult:summary},!scan.length?'learnSummary':scan[0].fitted?'learnNew':'learnMissing');
    }
    if (['main','level1','commission1'].includes(screen) && selected==='VIEW') return selectMenu(state,'view1');
    if (screen==='view2' && selected==='PANEL') return selectMenu(state,'panelInfo');
    if (screen==='view2' && selected==='NETWORK') return {...state,screen:'network',index:0};
    if (screen==='panelInfo' && selected==='SOFTWARE') return selectMenu(state,'software');
    if (screen==='panelInfo' && selected==='LOCAL-HARDWARE') return {...state,screen:'localHardware',index:0};
    if (screen==='panelInfo' && selected==='NETWORK-HARDWARE') return {...state,screen:'networkHardware',index:0};
    if (screen==='software') return {...state,screen:'softwareDetails',softwareCard:selected,index:0};
    if (Object.hasOwn(listViews,selected)) return {...state,screen:'browseZones',browse:selected,index:0};
    if(screen==='view1'&&selected==='FIRES'&&fireRecords(state).length)return startCondition(state,'fire','view1');
    if(screen==='view1'&&selected==='ALARMS'&&state.conditionSample==='mixed')return startCondition(state,'alarm','view1');
    if(screen==='view2'&&selected==='SUPERVISORY'&&state.conditionSample==='mixed')return startCondition(state,'supervisory','view2');
    if (Object.hasOwn(statusSignals,selected)) return {...state,feedback:statusSignals[selected]};
    if (selected === 'Next Menu') return selectMenu(state,screen === 'view1' ? 'view2' : 'view1');
    if (selected === 'FAULTS') return {...state,screen:'faultZones',faultReturn:'view1',faultIndex:0};
    if (selected === 'LOG') return selectMenu(state,'logOptions');
    if (selected === 'ALARM COUNTER') return {...state,screen:'counter'};
    if (selected === 'ALL EVENTS' || selected === 'FIRE EVENTS ONLY') {
      return {...state,screen:'events',eventIndex:0,fireOnly:selected === 'FIRE EVENTS ONLY'};
    }
    return {...state,feedback:'Reference only: this trainer does not change the state of a fire panel.'};
  }
  if (screen === 'browseZones') {
    if (key==='right' && state.browse!=='WARNINGS') return {...state,screen:'browsePoint'};
    if (scrollKeys.includes(key)) return {...state,index:bound(state.index+(key==='up'?-1:1),viewList(state,state.browse).rows.length-1)};
  }
  if (screen === 'browsePoint') {
    if (key==='right' && state.browse!=='INPUTS') return {...state,screen:'browseDetail'};
    if (key==='left') return {...state,screen:'browseZones'};
  }
  if (screen === 'browseDetail' && key==='left') return {...state,screen:'browsePoint'};
  if (['localHardware','networkHardware','networkCircuits','network'].includes(screen)) {
    if (scrollKeys.includes(key)) {
      const length = ['localHardware','networkCircuits'].includes(screen) ? localCircuits.length : networkNodes.length;
      return {...state,index:bound(state.index+(key==='up'?-1:1),length-1)};
    }
    if (key==='right' && screen==='networkHardware') return {...state,screen:'networkCircuits',nodeIndex:state.index,index:0};
    if (key==='right' && screen==='network') return {...state,feedback:'Further diagnostics require the Ad-Net manual and are not implemented.'};
    if (key==='left' && screen==='networkCircuits') return {...state,screen:'networkHardware',index:state.nodeIndex};
  }
  if (screen === 'faultZones') {
    if (key === 'right'&&faults.length) return {...state,screen:'faultInputs',faultPoint:0};
    if (scrollKeys.includes(key)) return {...state,faultIndex:bound(state.faultIndex + (key === 'up' ? -1 : 1),faultZoneRows(faults).length-1)};
  }
  if(screen==='faultInputs'){
    if(key==='right')return {...state,screen:'faultDetail'};
    if(scrollKeys.includes(key))return {...state,faultPoint:bound(state.faultPoint+(key==='up'?-1:1),faultPoints(faults,state.faultIndex).length-1)};
  }
  if (screen === 'events' && scrollKeys.includes(key)) {
    return {...state,eventIndex:bound(state.eventIndex + (key === 'up' ? -1 : 1),listEntries(state).length-1)};
  }
  return state;
}

const indicators = [
  {label:'Fire',active:false,color:'red'}, {label:'Fault',active:true,color:'yellow'}, {label:'Disable',active:false,color:'yellow'},
  {label:'Test',active:false,color:'yellow'}, {label:'Power',active:true,color:'green'},
];
const listWindow=(rows,index,render)=>{
 const offset=Math.max(0,Math.min(index-1,rows.length-4));
 return [...rows.slice(offset,offset+4).map((row,i)=>render(row,i+offset)),...(rows.length>4?['↓ '+(index+1)+' / '+rows.length]:[])];
};
const cursor = (flag,label) => flag ? `[${label}]` : label;

function view(state) {
  const {screen} = state;
  const faults=activeFaults(state);
  const output = (title,lines,note,extra={}) => ({title,lines,indicators:indicators.map(i=>i.label==='Test'?{...i,active:screen==='buzzerTest'||state.onTest.length>0||Boolean(state.pointTest)}:
    i.label==='Disable'?{...i,active:disabledBench(state).length>0}:i.label==='Fire'?{...i,active:fireRecords(state).length>0}:i.label==='Fault'?{...i,active:faults.length>0||serviceFault(state)}:i),note:state.feedback || note,lcdContrast:state.contrast,...extra});
  if(screen==='printRange'){
    const fields=state.printRange.map((n,i)=>cursor(i===state.printField,(i?'Last Zone : ':'First Zone : ')+n));
    return output(printTitle(state),[...fields,'→ Local paper preview'],'FINDR optional fictional printer. Use ↑ / ↓ and digits to set the range, then → to preview.',{numericEntry:true});
  }
  if(screen==='printPreview')return output('Local paper preview',['FINDR · Preview ready','✓ / ESC · Print Menu'],'The sample report is displayed beside the panel, not printed. No alarm or equipment control.',{mxPaper:{title:state.paperTitle,rows:state.paperRows}});
  if(screen==='setupService'||screen==='setupDue')return serviceScreen(state,output);
  if(screen==='printCounter')return output('View Alarm Counter',['0000000002'],'The counter is displayed only and is not part of the fictional paper output. ✓ / ESC returns to Print Menu.');
  if(screen==='commissionPrompt')return output('FINDR · Level 3 practice',['Start fictional engineer mode?','✓ Confirm   ESC Cancel','No real access code requested.'],'Training-only confirmation. Your fictional panel inventory and saved clock are retained.');
  if(screen==='buzzerTest'){
    const pulse=['● ○ ○','○ ● ○','○ ○ ●'][(state.buzzerChecks-1)%3];
    return output('BUZZER TEST · DEMO',['Silent pulse '+state.buzzerChecks+'   '+pulse,'✓ Repeat   ESC Return'],
      'Visual practice only. Each ✓ moves the pulse. No buzzer or sounder is operated.');
  }
  if(screen==='displayTest')return output('LCD & KEY TEST',[
    state.displayKey===null?'Press an arrow, ✓ or a digit.':'KEY: '+state.displayKey,
    'Indicator and display check',
  ],'Fictional indicators only. No sounders or outputs. ESC returns to Test; the demo idle button reproduces the manual’s normal-screen timeout without waiting.',{
    lcdInverted:true,indicators:indicators.map(i=>({...i,active:true,pattern:undefined})),
  });
  const pointsInFault=faultPoints(faults,state.faultIndex);
  const fault=['faultInputs','faultDetail'].includes(screen)?pointsInFault[state.faultPoint??0]:faults[0];
  if(screen==='home'&&state.site==='library')return output('FINDR LIBRARY · DEMO',fault?
    ['ZONE '+fault.zone+'   '+fault.fault,fault.location,fault.device.toUpperCase(),'1 Zone in Fault   More >']:
    ['FINDR LIBRARY','NORMAL','No active faults'], 'Use the fictional site controls to apply a fault or restore the detector.');
  if(screen==='home'&&fireRecords(state).length){
    const records=fireRecords(state),first=records[0],last=records.at(-1),total=groupZones(records).length;
    return output('Level '+state.role.slice(2)+' · Fire alarm',['FIRE STARTED IN ZONE '+first.zone,first.location,
      first.device+' <'+first.type+'>',total+(total===1?' Zone in Fire · Zone ':' Zones in Fire · Last Zone ')+last.zone,last.location],
      'Preloaded fictional fire display. MORE ALARMS shows the active zone list; no real alarm or output is operated.');
  }
  if(screen==='home'&&state.conditionSample==='mixed'){
    const rows=mixedRows(state),p=otherSamples.supervisory[0];
    return output('Level '+state.role.slice(2)+' · Multiple conditions',['ZONE '+p.zone+' SUPERVISORY',p.location,p.device+' ('+p.type+')',
      ...rows.map((r,i)=>cursor(i===state.mixedRow,r[1]+'  More >'))],
      'Fictional non-fire conditions. Use ↑/↓ and → to inspect the highlighted condition independently. Active fire has its own priority display.');
  }
  if(conditionScreens.has(screen)){
    const kind=state.conditionKind,zones=reportZoneRows(state),points=reportPointRows(state),z=zones[state.conditionZone],p=points[state.conditionPoint];
    const note='Preloaded read-only fictional condition. ← or ESC returns to the same selection.';
    if(screen==='conditionZones')return output(zones.length+(zones.length===1?' Zone ':' Zones ')+(kind==='fire'?'in Fire':kind==='alarm'?'in Alarm':'in Supervisory'),
      ['ZONE   LOCATION',...listWindow(zones,state.conditionZone,(q,i)=>cursor(i===state.conditionZone,q.zone+'  '+q.location)),'More >'],
      note+(kind==='fire'?' MORE ALARMS or ↑/↓ browses zones. → opens devices.':' ↑/↓ browses zones; → opens devices.'));
    if(screen==='conditionPoints')return output(conditionNames[kind]+' in Zone '+z.zone,['DEVICE TEXT',...listWindow(points,state.conditionPoint,(q,i)=>cursor(i===state.conditionPoint,q.device)),'More >'],note+' → shows the point detail.');
    return output('Point detail · Zone '+z.zone,[p.device,'STATE: '+(kind==='fire'?'FIRE ALARM':p.condition),'TYPE: '+p.type+' · VALUE: '+p.value,
      'LOOP '+p.loop+'  ADDRESS '+p.address,'SECTOR '+p.sector+'  NODE 1'],note);
  }
  if (screen === 'home') return output('Level '+state.role.slice(2)+' · Training display', [
    ...serviceBanner(state),
    ...(state.acceptedPreview?['SERVICE '+state.service.contact]:[]),
    `ZONE ${faults[0].zone}   ${faults[0].fault}`,
    faults[0].location, faults[0].device.toUpperCase(),
    `${new Set(faults.map(p=>p.zone)).size} Zones in Fault   More >`,
  ], state.onTest.length?'Test remains active. Open TEST → ZONES again to review or finish it.':'Fictional panel. Press Menu for the current role or → for the faults summary.');
  if(screen==='testZones')return output(state.onTest.length+(state.onTest.length===1?' Zone in Test':' Zones in Test'),[
    'ZONE    TEST STATE    LOCATION',...testZones.map(([zone,name],i)=>cursor(i===state.testRow,
      zone+'  '+(state.onTest.includes(i)?'IN TEST':'—')+(state.struck.includes(i)?' !':'')+'   '+zoneName(state,zone,name))),
    ...(state.struck.includes(state.testRow)?['Fixture detected: '+testZones[state.testRow][2]]:[]),
    state.withSounders?(state.struck.length?'Demo sounders ON · '+state.struck.map(i=>testZones[i][0]).join(', '):'Demo sounders ready'):'WITHOUT SOUNDERS',
  ],'↑/↓ selects a zone. ✓ toggles its test. Trigger or restore the demo detector below. ESC offers Finish or Keep. Sounders are visual only.');
  if(screen==='clock'){
    const lines=state.clock.map((value,i)=>{
      const preview=state.clockField===i&&state.draftDigits?state.draftDigits.padEnd(i?6:4,'-'):value;
      return cursor(i===state.clockField,(i?'DATE = ':'TIME = ')+showClock(preview,i));
    });
    const d=state.clock[1].match(/../g);
    const day=new Date(Date.UTC(2000+Number(d[2]),Number(d[1])-1,Number(d[0]))).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'});
    return output('Set Time/Date',[...lines,day.toUpperCase()],
      'Use ↑ / ↓ to choose a field, enter digits and ✓ to save it. ESC clears a draft or returns. Earlier event records do not change.',{numericEntry:true});
  }
  if(screen==='contrast')return output('Adjust Contrast',['█'.repeat(state.contrastDraft)+'░'.repeat(10-state.contrastDraft),'DEMO SETTING '+state.contrastDraft],
    'Adjust with ↑ / ↓. ✓ saves this session’s sample value; ESC cancels without saving.',{lcdContrast:state.contrastDraft});
  if(screen==='zonesConfig'||screen==='zoneEdit')return zoneScreen(state,output,zoneNumbers,state.index);
  if(screen==='setup'){
    const labels=commissionSetup.map(([label,value,target],i)=>{
      if(target==='setupService')value=state.service.contact||'Not entered';
      if(target==='setupDue')value=serviceSchedule(state)+(serviceFault(state)?' · DUE':'');
      return cursor(i===state.index,label+' : '+(value??'REFERENCE'));
    });
    const top=Math.max(0,Math.min(state.index-1,labels.length-4));
    return output('Setup',labels.slice(top,top+4),'Browse the setup list. ✓ opens a readout or edits a fictional service contact or date. Reference rows stay inactive.',
      {referenceOnly:!commissionSetup[state.index][2]});
  }
  if(screen==='setupNetwork')return output('Setup · Network',['NETWORK : 0'],'Fictional standalone node identity. No network configuration is possible.');
  if(screen==='setupZone')return output('Setup · Panel Zone',['PANEL ZONE : 0003'],'Read-only sample panel assignment. Changing a zone assignment is not simulated.');
  if(screen==='setupConfig')return output('Setup · Config Data',state.checksumVisible?['CONFIG DATA : CGF= 482731','← Protocol']:['CONFIG DATA : APOLLO','→ Checksum'],
    'Compare the two read-only screens. The checksum is fictional. Changing protocol and erasing configuration are not simulated.');
  if(screen==='commissionPanel'){
    const r=commissionCircuits[state.index];
    if(state.circuitDetail)return output('Panel · '+r[0],[r[3],'State: Normal','Type: '+r[1]+' · Value: '+r[2]],'Read-only practice record. ← returns to the circuit table.');
    return output('Panel · Internal Circuits',['ADDRESS  STATE  TYPE   VALUE',
      ...commissionCircuits.map(([addr,type,value],i)=>cursor(i===state.index,addr+'  Normal  '+type+'  '+value))],
      'Use ↑ / ↓ to browse, → for the selected record. This screen cannot edit internal circuits.');
  }
  if(screen==='loopPointConfirm')return output('Test This Device',[
    storedPoints(state)[state.pointIndex].addr+' · '+storedPoints(state)[state.pointIndex].type,
    '✓ Confirm · ESC Cancel'
  ],'The test affects this fictional detector only.');
  if(screen==='modeZones'){
    const count=disabledBench(state).length;
    return output((state.modeAction==='enable'?'Enable':'Disable')+' Zones / Inputs',modeDevices(state).length?
      ['ZONE    MODE       LOCATION',cursor(state.modeField===0,'0003')+'    '+cursor(state.modeField===1,count?'Selected':'Enabled')+'    '+state.zoneLabels[0]]:
      [state.modeAction==='enable'?'No disabled demo inputs':'No enrolled demo inputs'],
      'Use → to select Mode, then ✓. Only the new simulated inputs can be changed.');
  }
  if(screen==='modeChoice')return output('Zone 0003 · Select scope',modeOptions.map((x,i)=>cursor(state.modeIndex===i,x)),
    'Select SELECTED INPUTS for a single fictional detector.');
  if(screen==='modePoints'||screen==='disabledBenchView'){
    const rows=screen==='disabledBenchView'?disabledBench(state):modeDevices(state);
    return output(screen==='disabledBenchView'?'Disabled Inputs':'Inputs in Zone 0003',
      rows.length?['INPUT    MODE    DEVICE TEXT',...listWindow(rows,state.modeIndex,(p,i)=>cursor(state.modeIndex===i,
       mx5DeviceKey(p.loop,p.address)+'    '+(p.disabled?'Disabled':'Enabled')+'    '+(p.name||'Device '+p.id)))]:['No disabled demo inputs'],
      screen==='disabledBenchView'?'Read-only disablement report. ESC returns to View.':'Use ↑ / ↓ to choose a simulated input and ✓ to apply the selected action.');
  }
  if(screen==='benchLabel'){
    const draft=settleMx5Label(state.labelDraft),text=draft.text.padEnd(draft.index+1,' ');
    return output('Device Text',['>'+text.slice(0,draft.index)+'['+text[draft.index]+']'+text.slice(draft.index+1)+'<','KEY IN THE REQUIRED TEXT'],
      draft.suggested?'Type to replace the suggested name or use arrows to edit it. ✓ saves. ESC cancels.':'Use number keys or ↑ / ↓ to choose characters. ← / → moves the cursor. ✓ saves. ESC cancels.');
  }
  if(screen==='loopList'){
    const points=storedPoints(state);
    const lines=listWindow(points,state.pointIndex,(point,i)=>{
      const reading=point.addr===state.pointTest?.address?detectorReading(state.pointTest,point.value):
        missingPoint(state,point)?'Missing · —':(point.bench?.disabled?'Disabled':'Normal')+' · '+point.value;
      const fields=state.pointPage===2?(point.type==='MULTI.SENSOR'?'Disco · demo':'XP95 · demo')
        :state.pointPage===1?point.zone+' · '+point.text:point.type+' · '+reading;
      return cursor(i===state.pointIndex,point.addr+' '+fields);
    });
    if(!lines.length)lines.push('No stored sample points');
    if(state.pointEntry)lines.push('Address: '+state.pointEntry);
    return output('Loop '+(state.loop+1)+' Devices',lines,
      state.pointTest?detectorNote:
      state.pointPage===1&&state.site==='bench'?'Device Text column. Highlight an enrolled demo point and press ✓ to rename it.':
      'Use ↑ / ↓ or enter an address and press ✓. ← / → changes the displayed fields.');
  }
  if(screen==='loopHistory'){
    const p=storedPoints(state)[state.pointIndex];
    const row=p&&state.site==='bench'?state.pointHistory[historyKey(state.loop,p)]??{}:{};
    return p?output('History Lp '+(state.loop+1)+' Adrs '+p.addr,[
      'Last Activation: '+p.last,'Last Test: '+(row.test??'—'),'Last Disable: '+(row.disable??'—'),
      'Last Enable: '+(row.enable??'—'),'Created: '+(row.created??(p.bench?'—':'01/12/26 08:00'))
    ],'↑ / ↓ changes point. Demo bench times use the practice clock. A dash means no record.')
      :output('History Lp '+(state.loop+1),['No stored sample points'],'No point history exists for this demo loop.');
  }
  if(screen==='loopMeter')return output('Meter · Loop '+(state.loop+1),[
    'OUTPUT VOLTAGE: '+[28.2,28.1,28.0,27.9][state.loop].toFixed(1)+' V',
    'INPUT VOLTAGE: '+[28.0,27.8,27.6,27.5][state.loop].toFixed(1)+' V',
    'LOOP LOAD: '+[41,37,42,39][state.loop]+' mA'
  ],'Sample readings only; not pass/fail limits. No diagnostic scan runs.');

  if(screen==='learnSummary')return output('Auto Learn Loop '+(state.loop+1),[
    state.learnResult,
    'Devices recorded = '+storedPoints(state).length,
  ],'Fictional training loop only. ESC returns to the loop menu.');
  if (menus[screen]) {
    const matrix=menus[screen];
    const lines = matrix.map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    const title=screen==='loopMenu'?'Loop '+(state.loop+1):state.scan?.[0]&&['learnNew','learnMissing'].includes(screen)?
      'Address '+mx5Address(state.scan[0].address)+' · '+viewNames[screen]:viewNames[screen];
    return output(title,lines,screen==='loopMenu'&&state.site==='bench'?'Fit a simulated detector below, then use AUTO LEARN. VIEW/EDIT lets you name an enrolled point.':screen==='main'&&state.site==='bench'?'Use Fit demo device below, then enrol it from Engineer practice. Unknown Device is a simulated fault.'
      :'Use the arrow pad to move the highlight and ✓ to select. ESC returns.',{matrix,selected:[state.row,state.column],referenceOnly:Boolean(commissioningReferences[screen]?.has(matrix[state.row][state.column]))});
  }
  if (screen==='browseZones' || screen==='browsePoint' || screen==='browseDetail') {
    const mode=viewList(state,state.browse), [zone,status,location,point,type]=mode.rows[state.index];
    if(screen==='browseZones')return output(mode.title,[
      'ZONE    MODE       LOCATION', ...mode.rows.map((row,i)=>cursor(i===state.index,row.slice(0,3).join('  '))),
      ...(state.entry?['# '+state.entry]:[]),
    ],state.browse==='WARNINGS'?'Fictional warning summary; deeper field screens are not inferred.':'Use ↑ or ↓, or type a zone number then ✓. → shows points.');
    if(screen==='browsePoint')return output(`${mode.title} in Zone ${zone}`,[
      'MLD   MODE      DEVICE TEXT', `/${state.site==='library'&&state.browse==='INPUTS'?servicePoint.address:'1'}   ${status}   ${point}`,
    ],state.browse==='INPUTS'?'Use ← or ESC to return to zones.':'Use → for point information.');
    return output(`${mode.title} in Zone ${zone}`,[point,type,state.browse==='OUTPUTS'?(testSounding(state,zone)?'STATE: ON · DEMO TEST':'STATE: OFF'):'Sample device warning'], 'This is a read-only display. ← or ESC returns.');
  }
  if(screen==='localHardware'||screen==='networkCircuits') {
    const first=Math.min(state.index,localCircuits.length-4);
    return output(screen==='localHardware'?'Panel Circuits':'Network Panel Circuits',[
      'DESCRIPTION       VALUE    STATE',...localCircuits.slice(first,first+4).map(([name,value],i)=>
        cursor(first+i===state.index,`${name.padEnd(16)} ${value.padEnd(7)} Normal`)),
    ],'Numbers are simulated. Scroll with ↑ and ↓.');
  }
  if(screen==='networkHardware')return output('Hardware',networkNodes.map(([zone,name],i)=>cursor(i===state.index,`${zone}  ${name}`)),
    'Select a fictional node with ↑ or ↓. → shows its circuits.');
  if(screen==='network')return output('Network',['NODE    STATUS',cursor(state.index===0,'1       LOCAL'),cursor(state.index===1,'2       LEVEL 2'),'More >'],
    'This is a fictional status list. → opens its reference. Clear is not available in this trainer.');
  if(screen==='softwareDetails')return output('Software',state.softwareCard==='PANEL'?['PROGRAM ID     MX5000-050-04','CHECKSUM       TRAINING EXAMPLE']:
    state.softwareCard==='DISPLAY'?['ADRS  CARD TYPE     VERSION  BUILD','1     Display card  SAMPLE   00']:
    state.softwareCard==='LOOP CARDS'?['ADRS  CARD TYPE     VERSION','1–4   Loop card     SAMPLE']:['ADRS  CARD TYPE     VERSION','NO DEVICES'], 'Software identification format only; values and fitted options are illustrative.');
  if (screen === 'faultZones') {
    const n=faultZoneRows(faults).length;
    return output(n+(n===1?' Zone in Fault':' Zones in Fault'), [
    ...serviceBanner(state),'ZONE   LOCATION', ...(!faults.length?['No active faults']:[]), ...faultZoneRows(faults).map((item,index)=>cursor(index===state.faultIndex,`${item.zone}   ${item.location}`)), ...(state.entry?['# '+state.entry]:[]),
  ], n?'Use ↑ or ↓ to highlight a zone, then → to see its point.':'No current faults. ESC returns.');
  }
  if (screen === 'faultInputs') return output(`Faults in Zone ${fault.zone}`, [
    'ADDRESS   DEVICE TEXT', ...listWindow(pointsInFault,state.faultPoint??0,(p,i)=>cursor((state.faultPoint??0)===i,`L${p.loop} A${p.address} · ${p.device} · ${p.fault}`)), 'More >',
  ], 'Use ↑ / ↓ to choose a point, → for details, or ESC to return.');
  if (screen === 'faultDetail') return output(`Point detail · Zone ${fault.zone}`, [
    fault.fault, fault.device, fault.type, `LOOP ${fault.loop}   ADDRESS ${fault.address}   NODE 1`,
  ], 'All point labels and readings are simulated. ESC returns to the previous screen.');
  if (screen === 'counter') return output('View Alarm Counter', [state.site==='library'?'0000000000':'0000000002'],
    'Fictional historical counter. It is not an active fire indication. ESC returns to View Menu 2.');
  const event = listEntries(state)[state.eventIndex];
  if(!event)return output(state.fireOnly?'View Fire Events':'View All Events',['No events in this list'],'Fictional site event history. ESC returns.');
  return output(state.fireOnly ? 'View Fire Events' : 'View All Events', [
    `ENTRY ${numbered(event.entry)}   ${event.time}`,
    `${event.date}   ${event.type}`,
    `NODE 1  LP:${event.location.loop} ADDR:${event.location.address}  ZONE ${event.location.zone}`,
    event.location.location, event.location.device, ...(state.entry?['# '+state.entry]:[]),
  ], '↑ shows newer events and ↓ older ones. Type an entry number then ✓ to jump; timeouts are not simulated. ESC returns to View Menu 2.');
}

// Persist only the demo site selection and compact synthetic log fields.
const savedPractice={
 key:'findr-mxpro5-virtual-site-v1',
 snapshot:s=>({site:s.site,missing:s.libraryMissing,log:s.libraryLog.map(({entry,time,date,type})=>({entry,time,date,type})),
   benchInventory:s.benchInventory,pointHistory:s.pointHistory,zoneLabels:s.zoneLabels}),
 restore:raw=>{
   const s=initialState(), site=raw?.site==='library'?'library':'bench';
   const libraryLog=Array.isArray(raw?.log)?raw.log.slice(0,50)
     .filter(e=>Number.isSafeInteger(e?.entry)&&e.entry>0&&
       typeof e.time==='string'&&/^\d\d:\d\d:00$/.test(e.time)&&
       typeof e.date==='string'&&/^\d\d\/\d\d\/\d\d$/.test(e.date)&&['DEVICE MISSING','DEVICE RESTORED'].includes(e.type))
     .map(({entry,time,date,type})=>({entry,time,date,type,location:servicePoint})):[];
   const benchInventory=readBenchInventory(raw?.benchInventory,[raw?.wire===true,raw?.stored===true]);
   return {...s,site,libraryMissing:libraryLog[0]?.type==='DEVICE MISSING',libraryLog,benchInventory,pointHistory:restoreHistory(raw?.pointHistory,benchInventory),zoneLabels:restoredZones(defaultZones,raw?.zoneLabels)};
 },
};

export const trainer = {
  id:'mxpro5',menuMapId:'advanced-mxpro5', title:'Advanced MxPro 5 · MX-5404', category:'Fire', packId:'advanced-fire',
  scope:'UK MX-5404 fascia, Levels 1–3, and fictional zone tests and loop records. Fit simulated devices below the panel and enrol them from the keypad. No real equipment is connected.',
  fascia:'mxpro5',
  roles,controlAvailable:(s,key)=>key==='demo-accepted-fault'?canPreviewContact(s):key==='demo-printer-option'?printerAllowed(s):Object.hasOwn(snapshotKeys,key)?sampleControl(s)&&(key!=='demo-condition-return'||Boolean(s.conditionSample)):key==='more-alarms'?moreAvailable(s):key==='demo-library'?!s.conditionSample&&s.site!=='library'&&!s.onTest.length&&!s.pointTest:
    key==='demo-bench'?s.site==='library'&&!s.onTest.length&&!s.pointTest:
    key==='demo-library-fault'||key==='demo-library-restore'?s.site==='library'&&!s.onTest.length&&!s.pointTest&&(s.libraryMissing===(key==='demo-library-restore')):
    key==='demo-remove-spare'?false:demoControls.has(key)?canChangeSpare(s):key==='demo-display-idle'?s.screen==='displayTest':detectorKeys.has(key)?key===detectorAction(s):key==='demo-loop-spare'?false:true,
  image:'advanced-mxpro5.webp',
  source:{
    title:'Advanced Electronics MxPro 5 user manual 680-166, Rev 04',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2020/06/Advanced-MxPro5-User-Manual.pdf',
  },
  sources:[
    {title:'Advanced MxPro 5 Product Manual · 680-165 Rev 05',url:engineerManual},
    {title:'Advanced MxPro 5 product manual · 680-165 Rev 05',url:'https://www.srsalertfire.ie/uploads/FCpZ1eWk/680-165-05MxPro5ProductManual.pdf'},
    {title:'Advanced Electronics MxPro 5 product manual · 680-165, §§3.1–3.3.3',url:'https://www.safelincs.co.uk/templates_safelincs/files/datasheets/3444_MxPro5_MX-5000_Technical-Manual.pdf'},
    {title:'Advanced manufacturer showcase · Smart Walk Test',url:'https://www.advancedco.com/exploreadvancedlive/smart-walk-test/'},
  ],
  controls:[
    {id:'menu',label:'MENU'}, {id:'up',label:'↑'}, {id:'down',label:'↓'},
    {id:'left',label:'←'}, {id:'right',label:'→'}, {id:'enter',label:'✓'}, {id:'esc',label:'ESC'},
    {id:'more-alarms',label:'MORE ALARMS'},
    {id:'demo-fire-one',label:'Load one fictional fire event',demo:true},
    {id:'demo-fire-multi',label:'Load multiple fictional fire events',demo:true},
    {id:'demo-mixed-status',label:'Load mixed non-fire conditions',demo:true},
    {id:'demo-condition-return',label:'Return to fault bench',demo:true},
    {id:'demo-accepted-fault',label:'Show an accepted fault example',demo:true},
    {id:'demo-printer-option',label:'Toggle optional fictional printer sample',demo:true},
    {id:'demo-library',label:'Open Library practice site',demo:true},
    {id:'demo-bench',label:'Return to training bench',demo:true},
    {id:'demo-library-fault',label:'Simulate missing Library detector',demo:true},
    {id:'demo-library-restore',label:'Restore Library detector',demo:true},
    {id:'demo-add-spare',label:'Fit demo device',demo:true},
    {id:'demo-remove-spare',label:'Remove last demo device',demo:true},
    {id:'demo-display-idle',label:'Simulate one minute idle',demo:true},
    {id:'demo-loop-spare',label:'Fit demo device on this loop',demo:true},
    {id:'sample-detector',label:'Trigger selected demo detector',demo:true},
    {id:'demo-restore-detector',label:'Restore selected demo detector',demo:true},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
  ],
  workflows:[
    {mapNode:'status-fire-detail',label:'Inspect current fictional fire events',description:'Load the multiple-fire example and select MORE ALARMS. Browse zones and devices, then inspect the selected point. The historic fire log is separate.',pdfPage:13},
    {mapNode:'status-multiple',label:'Compare simultaneous non-fire conditions',description:'Load the mixed condition example and browse the highlighted status row. Pre-alarm, supervisory and faults remain distinct.',pdfPage:17},
    {mapNode:'status-supervisory',label:'Read a supervisory sample',description:'From the mixed example open the supervisory row. Compare the zone and read-only point information.',pdfPage:17},
    {mapNode:'status-fault',label:'Read a fictional current fault',description:'Use the mixed condition snapshot to find the fault row. Compare the listed zone, sample point and read-only detail; the sample does not change any saved practice record.',pdfPage:14},
    {mapNode:'commission-setup',label:'Inspect the commissioning Setup list',description:'Open SETUP on Commission Menu 2. Review Network and Panel Zone, then practise entering a fictional service contact and date. Reference rows have no action.',pdfPage:51,sourceUrl:engineerManual+'#page=51'},
    {mapNode:'commission-setup-config',label:'Compare protocol and checksum',description:'Open Setup → Config Data and press → to compare the sample configuration checksum. There is no protocol switch or erase operation.',pdfPage:53,sourceUrl:engineerManual+'#page=53'},
    {mapNode:'commission-panel',label:'Browse the internal circuit register',description:'Open PANEL on Commission Menu 3. Browse the fictional circuit table and inspect a selected record without making any circuit changes.',pdfPage:54,sourceUrl:engineerManual+'#page=54'},
    {mapNode:'commission-loop-address',label:'Find a fictional point by address',description:'In View/Edit choose a stored address with the number keys and ✓. The confirmation can be cancelled without running a test.',pdfPage:45,sourceUrl:engineerManual+'#page=45'},
    {mapNode:'commission-loop-test',label:'Check a fictional detector',description:'Try Loop 3 or an enrolled demo detector. Confirm Test This Device, watch the reading rise to Fire Test, then scroll or exit. Open History to check the time.',pdfPage:45,sourceUrl:engineerManual+'#page=45'},
    {mapNode:'commission-demo-accept-all',label:'Compare all-new and all-missing choices',description:'Compare one-device and bulk outcomes with multiple fictional fitted devices. No real devices or full-site configuration are changed.',pdfPage:47,sourceUrl:engineerManual+'#page=47'},
    {mapNode:'commission-loop-more',label:'Read loop Additional Info',description:'Open View/Edit on a demo loop and press → twice to compare the Additional Info column. Protocol-family labels are examples.',pdfPage:45,sourceUrl:engineerManual+'#page=45'},

    {mapNode:'commission-history',label:'Browse per-point history',description:'Engineer practice → Loops → select a demo loop → History. Compare a new detector’s creation time with its test, disable and enable records. Use ↑ / ↓ to change the point.',pdfPage:47,sourceUrl:engineerManual+'#page=47'},
    {mapNode:'commission-meter',label:'Compare sample loop meter readings',description:'Open Meter on a fitted demo loop. Compare input/output voltages and current load, not against any thresholds.',pdfPage:48,sourceUrl:engineerManual+'#page=48'},
    {mapNode:'commission-zones',label:'Rename a fictional zone',description:'Engineer practice → Zones. Select one of the three demo zones, edit its label, then check View → Inputs. Compare a saved change with a cancelled draft.',pdfPage:49,sourceUrl:engineerManual+'#page=49'},
    {mapNode:'commission-setup-service',label:'Edit the fictional service contact',description:'Enter fictional text on the keypad. Return to the status display and use the accepted fault example to see the contact.',pdfPage:52,sourceUrl:engineerManual},
    {mapNode:'commission-setup-due',label:'Exercise a service reminder',description:'Set a practice appointment and advance the demo clock. Compare Service Due with the unchanged detector faults, then try booking a future date.',pdfPage:52,sourceUrl:engineerManual},
    {mapNode:'commission-time',label:'Try the session-only clock',description:'In the second Commission menu open Time/Date. Enter a 24-hour time or a valid date and confirm only the practice setting. Log entries remain unchanged.',pdfPage:50,sourceUrl:engineerManual+'#page=50'},
    {mapNode:'commission-display',label:'Adjust the simulated LCD contrast',description:'In the second Commission menu open Display → Adjust Contrast. Use the bar to try a change, then save or cancel.',pdfPage:54,sourceUrl:engineerManual+'#page=54'},

    {mapNode:'commission-demo-accept',label:'Add a fictional spare',description:'In the Engineer practice role open Loops → 1st-Loop. Fit the fictional spare with the demo control, compare in AUTO LEARN, and Accept or Reject. Check the records under VIEW/EDIT.',pdfPage:46,sourceUrl:'https://www.srsalertfire.ie/uploads/FCpZ1eWk/680-165-05MxPro5ProductManual.pdf#page=46'},
    {mapNode:'commission-demo-delete',label:'Remove a fictional spare',description:'After accepting the spare, remove it with the Loop 1 demo control and compare under AUTO LEARN. Keep leaves the missing record; Delete removes only that fictional record. Verify with VIEW/EDIT.',pdfPage:46,sourceUrl:'https://www.srsalertfire.ie/uploads/FCpZ1eWk/680-165-05MxPro5ProductManual.pdf#page=46'},

    {mapNode:'operator-print',label:'Open the optional fictional Print Menu',description:'With the optional FINDR printer sample selected, visit Tools → Print and browse the documented menu. No printer is connected; feed and setup remain reference only.',pdfPage:36},
    {mapNode:'operator-print-inputs',label:'Review local input and output paper previews',description:'Select an existing fictional zone range and inspect the local generated record list. Nothing is sent to a printer or connected device.',pdfPage:37},
    {mapNode:'operator-print-outputs',label:'Review local output record preview',description:'Inspect existing fictional output labels and the sample range in a local preview. No output or device is operated.',pdfPage:37},
    {mapNode:'operator-print-faults',label:'Review local fault record preview',description:'The current recorded condition determines the sample available; choose a range and compare the fictional records. No fault is cleared or altered.',pdfPage:37},
    {mapNode:'operator-print-disabled',label:'Review existing disabled input record preview',description:'The existing fictional disabled input inventory determines whether rows are available. Disabled-output actuation is not simulated.',pdfPage:38},
    {mapNode:'operator-print-log',label:'Review local historic event or fire-only paper previews',description:'Choose existing fictional historic records or the display-only alarm counter. Local visual output only.',pdfPage:38},
    {mapNode:'operator-test-display',label:'Check the LCD, indicators and keys',description:'In Authorised User mode, open TEST → DISPLAY. Try an arrow, ✓, or a digit and check the echo. ESC restores the Test Menu; the idle demo returns to the normal display.',pdfPage:34},
    {mapNode:'faults',label:'View current faults',description:'Open VIEW, choose FAULTS and advance from the zone list to a fictional point.',pdfPage:20},
    {mapNode:'all-events',label:'View all events',description:'Open LOG on View Menu 2 and scroll from the newest record to earlier records.',pdfPage:24},
    {label:'View fire events only',description:'Use the fire-only filter on the same fictional event history.',pdfPage:24},
    {label:'Find a zone by number',description:'In VIEW → INPUTS, type a fictional zone such as 0020 and press ✓. Press → to read its point.',pdfPage:19},
    {label:'Browse input and output status',description:'Scroll the zones and use → to view points. OUTPUTS has a further type and state view. Nothing is operated.',pdfPage:21},
    {mapNode:'panel',label:'View panel and software information',description:'Open PANEL on View Menu 2 to read LOCAL-HARDWARE, NETWORK-HARDWARE or SOFTWARE.',pdfPage:22},
    {mapNode:'local-hardware',label:'Read local panel circuits',description:'Open VIEW → Next Menu → PANEL → LOCAL-HARDWARE. Scroll through fictional circuit readings. Current is in mA, voltage in V and temperature in °C. These are not target values.',pdfPage:23},
    {label:'Browse warning and network status',description:'Use View Menu 2 to inspect a fictional drift warning or the synthetic node list.',pdfPage:25},
    {mapNode:'zone-test',label:'Test a fictional zone',description:'Choose TEST → ZONES with or without simulated sounders. Use ✓ to put a zone in test. Trigger and restore its demo detector. Sounder activity is shown visually.',pdfPage:33},
    {mapNode:'finish-zone-test',label:'Leave or finish a zone test',description:'ESC → KEEP ZONES IN TEST leaves the Test light on while you browse. Return to TEST → ZONES, confirm the sounder option and choose ESC → FINISHED TEST to clear all test indications.',pdfPage:34},
    {label:'Read the alarm counter',description:'View a fictional historical count without changing anything on the panel.',pdfPage:25},
  ],
  labelDirectory:s=>directory('mxpro5',loopRecords.flatMap((_,loop)=>storedPoints({...s,loop}).map(d=>({id:d.bench?'bench-'+d.bench.id:'base-'+loop+'-'+d.addr,loop:loop+1,address:d.addr.split('.')[0],zone:d.zone,room:zoneName(s,d.zone,''),type:d.type,label:d.text}))),{title:'Advanced MxPro 5',limit:26,note:'Learned devices. Use the panel text controls to edit bench points.'}),
  benchRoster:s=>s.site==='bench'?userDevices(s).map(r=>({id:r.id,name:r.name,address:mx5DeviceKey(r.loop,r.address),status:benchDeviceStatus(r),canRemove:r.fitted&&canChangeSpare(s)})):null,
  reset:s=>s.conditionSample?{...s,conditionSample:null,mixedRow:0,screen:'home',entry:'',feedback:''}:s.site==='library'?{...initialState(),site:'library',benchInventory:s.benchInventory,pointHistory:s.pointHistory,zoneLabels:s.zoneLabels}:
    {...initialState(),libraryMissing:s.libraryMissing,libraryLog:s.libraryLog},
  initialState, press, view, savedPractice, advanceDetector:advanceBenchDetector,
};
