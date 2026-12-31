import {directory} from "../practice-labels.mjs";
import {fitPearlBench,learnPearlBench,pearlLoops,readPearlBench} from './pearl-bench-inventory.mjs';
// NOTIFIER Pearl 2-loop fire control panel, Operating Manual 997-670-000-2.
// The simulated facility, events and clock have no link to any real equipment.
const sampleEvents = [
  {stamp:'16-Nov 09:15', name:'Normal status', zone:'—', location:'Training panel'},
  {stamp:'17-Nov 14:21', name:'Point fault', zone:'2', location:'Demo office'},
  {stamp:'17-Nov 14:37', name:'Point fault cleared', zone:'2', location:'Demo office'},
  {stamp:'18-Nov 11:20', name:'Normal status', zone:'—', location:'Training panel'},
  {stamp:'20-Nov 10:16', name:'Point fault', zone:'4', location:'Demo workshop'},
];
const multiFaults=[
  {stamp:'20-Nov 10:16',name:'Point fault',zone:'4',location:'Demo workshop',device:'Sample detector A'},
  {stamp:'20-Nov 10:18',name:'Point fault',zone:'4',location:'Demo workshop',device:'Sample detector B'},
  {stamp:'20-Nov 10:21',name:'Loop wiring fault',zone:'2',location:'Demo office',device:'Sample loop 1',wiringLoop:1},
];
const activeFireRecords=[
 {stamp:'20-Nov 11:02',time:'11:02',zone:'2',location:'Demo office',device:'Fictional optical detector',address:'Loop 2 · S20'},
 {stamp:'20-Nov 11:03',time:'11:03',zone:'2',location:'Demo office east',device:'Fictional optical detector',address:'Loop 2 · S22'},
 {stamp:'20-Nov 11:05',time:'11:05',zone:'4',location:'Demo workshop',device:'Fictional manual call point',address:'Loop 1 · M52'},
];
const fireZones=[...new Set(activeFireRecords.map(f=>f.zone))];
const visibleFires=s=>s.role!=='al2'?[activeFireRecords[0],activeFireRecords.at(-1)]:activeFireRecords;
const fireReadout=s=>Boolean(s.fire&&(s.screen==='status'||s.screen.startsWith('fire-')));
const activeFaults=s=>!s.fault?[]:s.multiFault?multiFaults:multiFaults.slice(0,1);
const zonesInFault=s=>[...new Set(activeFaults(s).map(f=>f.zone))];
// 997-670-000-2 pp6,7,12: general-user readout exposes only first/latest.
const visibleFaults=s=>{const rows=activeFaults(s);return s.role==='al1'&&rows.length>1?[rows[0],rows.at(-1)]:rows;};
const visibleFaultZones=s=>[...new Set(visibleFaults(s).map(f=>f.zone))];
const eventsFor = state => state.fault ? [...sampleEvents,...(state.multiFault?multiFaults.slice(1):[])] : sampleEvents.slice(0,-1);
const faultReadout=s=>s.screen==='status'&&s.fault||s.screen.startsWith('fault-');

const viewMenu=['1: Historic Log','2: Device Status','3: Alarm Count'];
// Operating Manual 997-670-000-2, sections 3.2, 5.2.1 and 5.2.1.2.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const mainMenu=['1: Disable/Enable','2: Start/End Tests','3: Set Clock','4: View Status','5: Commission Tab'];
const testMenu=['1: Zones','2: Auto High Test','3: Alarm Devices','4: LEDs','5: LCD','6: Buzzer'];
const zones=['Demo office','Demo workshop'];
// 997-670-000-2 §§5.2.1–5.2.1.2. The sample field inputs are separate from the Auto Learn bench.
const walkPoints=[
  {id:'demo-pearl-detector',name:'Detector A'},
  {id:'demo-pearl-detector-b',name:'Detector B'},
  {id:'demo-pearl-call-point',name:'Call point'},
];
function canTrigger(s,key){
  return s.role==='al2'&&s.screen==='test-tab'&&!s.fire&&Object.hasOwn(s.tests,s.testZone)
    &&!s.pointHits?.[s.testZone]?.includes(key);
}
// Selected system indicators from 997-670-000-2 §5.2.4. This reduced-motion trainer
// steps through a subset; it does not reproduce backlight, rapid flashes or outputs.
// 997-670-000-2 PDF pp9,26. Steady, manually advanced visual sample,
// distinct from the real automatically flashing test. No output controls.
const ledSamples=['Fire','Fault','Disable','Test','Pre-alarm','System Fault','Delay Active','Alarm Fault/Disabled','Fire Protection Active','Fire Protection Fault/Disabled','Fire Output Active','Fire Output Fault/Disabled','Technical Alarm','Day Mode','Zone fire LEDs 1–32','Zone fire LEDs 33–64'];
const redLamps=new Set(['Fire','Fire Protection Active','Fire Output Active']);
const helpText={
 status:['The LCD is the main status display.','Compare event summary and indicator lights.'],
 main:['Use the arrows to highlight an available menu.','The numeric keys select the matching listed option.'],
 view:['Choose an available fictional system readout.','Back returns to the preceding screen.'],
 log:['Read the selected time-stamped event.','The tick key opens its record; Back returns.'],
 device:['Read this fictional loop address.','Refresh samples; arrows browse the displayed data.'],
 'test-menu':['Choose an available visual training check.','The exercise does not operate physical equipment.'],
 'test-zones':['This is a fictional zone-check exercise.','Review the displayed zone and its recorded state.'],
 'test-tab':['Review tested and untested sample records.','Use Change Tabs to return to the menu.'],
 'fire-list':['Review displayed fictional fire records.','Available rows follow your selected practice role.'],
 'fire-zones':['The list groups recorded fires by zone.','The optional zone lamps support the LCD.'],
 'fault-list':['Review displayed fictional fault records.','Select for details; Back preserves the list position.'],
 'fault-zones':['The list groups displayed faults by zone.','Fault indication is on the general lamp and LCD.'],
};
const initialState=(role='al2')=>({role,benchRows:[],benchLoop:1,engCursor:0,tests:{},pointHits:{},zone:1,testZone:1,choiceMain:0,choiceTest:0,tabReturn:'test-zones',screen:'status',fire:false,fireIndex:0,fireZoneIndex:0,fireReturn:'fire-list',fault:false,multiFault:false,faultChoice:0,faultIndex:0,faultZoneIndex:0,faultReturn:'fault-list',viewReturn:'status',cursor:0,choice:0,loop:1,device:'Sensor',digits:'',sample:0,more:false,spare:false,time:'1100',date:'201126',clockInput:'',clockError:false});
const spareAddress=21;
const demoDeviceKey=key=>key==='demo-add-spare'||key==='demo-remove-spare';
const canChangeSpare=(s,key)=>!s.fire&&!Object.keys(s.tests).length&&s.spare!==(key==='demo-add-spare');
const configManual='https://www.notifier.es/documentacion/notifier/manuales/997-671-007-3_Configuration_PT.pdf';
const getBench=s=>readPearlBench(s.benchRows,s.spare);
const benchAction=k=>/^demo-pearl-(?:loop-[12]|fit-(?:sensor|module)|unfit-[12]-[SM][0-9]{1,3})$/.test(k);
const benchAvailable=(s,k)=>{
 if(s.fire||Object.keys(s.tests).length)return false;
 const rows=getBench(s);
 if(k.startsWith('demo-pearl-loop-'))return true;
 if(k.startsWith('demo-pearl-fit-'))return JSON.stringify(rows)!==JSON.stringify(fitPearlBench(rows,s.benchLoop,k.endsWith('sensor')?'Sensor':'Module'));
 return rows.some(r=>r.id===k.slice(17)&&r.fitted);
};
const benchRoster=s=>getBench(s).map(p=>({
 id:p.id,address:'L'+p.loop+' '+(p.type==='Sensor'?'S':'M')+p.address,
 name:p.type==='Sensor'?'Demo OPAL optical detector':'Demo OPAL input module',
 status:p.fitted?(p.learned?'Learned':'Unknown Device · waiting for Auto Learn'):'No reply · still learned',
 canRemove:p.fitted&&!Object.keys(s.tests).length,removeKey:'demo-pearl-unfit-'+p.id,
}));
const engineerMenus={
 engineer:['Edit Configuration'],
 'engineer-config':['Loop Devices'],
 'engineer-devices':['Auto Learn'],
 'engineer-loop':['All loops','Loop 1','Loop 2'],
 'engineer-protocol':['OPAL/CLIP · full','OPAL/CLIP · skip duplicate check','CLIP only · reference'],
 'engineer-changes':['Add / Remove / Change','Add new devices only'],
};
const engineerTitles={engineer:'Level 3 · Engineer','engineer-config':'Edit Configuration','engineer-devices':'Loop Devices','engineer-loop':'Auto Learn · select loops','engineer-protocol':'Auto Learn · select protocol','engineer-changes':'Auto Learn · select changes'};
const engineerParent={'engineer-config':'engineer','engineer-devices':'engineer-config','engineer-loop':'engineer-devices','engineer-protocol':'engineer-loop','engineer-changes':'engineer-protocol','engineer-results':'engineer-devices'};
function pressEngineer(s,k){
 const menu=engineerMenus[s.screen];
 if(k==='back'&&engineerParent[s.screen])return {...s,screen:engineerParent[s.screen],engCursor:0,engNotice:''};
 if(s.screen==='engineer-results'&&s.resultLoops?.length&&['left','right','up','down'].includes(k)){
  const delta=['left','up'].includes(k)?-1:1;
  return {...s,engCursor:Math.max(0,Math.min(s.resultLoops.length-1,s.engCursor+delta))};
 }
 if(!menu)return s;
 if(k==='up'||k==='down')return {...s,engCursor:move(s.engCursor,k,menu.length-1),engNotice:''};
 const digit=/^(?:digit-)?([1-9])$/.exec(({one:'1',two:'2',three:'3'})[k]||k);
 if(k!=='select'&&!digit)return s;
 const i=digit?Number(digit[1])-1:s.engCursor;
 if(i<0||i>=menu.length)return s;
 const to=(screen,extra={})=>({...s,screen,engCursor:0,engNotice:'',...extra});
 if(s.screen==='engineer')return to('engineer-config');
 if(s.screen==='engineer-config')return to('engineer-devices');
 if(s.screen==='engineer-devices')return to('engineer-loop');
 if(s.screen==='engineer-loop')return to('engineer-protocol',{resultLoops:i===0?pearlLoops:[i]});
 if(s.screen==='engineer-protocol')return i===2?{...s,engNotice:'CLIP-only is reference. This bench adds OPAL points.'}:to('engineer-changes');
 if(s.screen==='engineer-changes'){
  if(Object.keys(s.tests).length)return {...s,engNotice:'Finish the fictional zone test before Auto Learn.'};
  const r=learnPearlBench(getBench(s),s.resultLoops||pearlLoops,i===1);
  return to('engineer-results',{benchRows:r.rows,spare:r.rows.some(p=>p.id==='2-S21'&&p.learned),learnReport:r.report});
 }
 return s;
}
const clockParts=(value,separator)=>value.match(/.{2}/g).join(separator);
const validDate=value=>{
  if(!/^\d{6}$/.test(value))return false;
  const [day,month,year]=value.match(/../g).map(Number);
  const date=new Date(Date.UTC(2000+year,month-1,day));
  return date.getUTCDate()===day&&date.getUTCMonth()===month-1;
};
const move=(n,k,max)=>Math.max(0,Math.min(max,n+(k==='down'?1:-1)));
function pressFault(state,key){
    const readOnlySelect=key==='select'||state.role==='al2'&&key==='refresh';
    const rows=visibleFaults(state), zoneIds=visibleFaultZones(state);
    if(state.screen==='status'){
      if(key==='up'||key==='down')return {...state,faultChoice:move(state.faultChoice,key,1)};
      if(readOnlySelect)return {...state,screen:state.faultChoice?'fault-zones':'fault-list',faultIndex:0,faultZoneIndex:0};
      return state;
    }
    if(state.screen==='fault-list'){
      if(key==='back')return {...state,screen:'status',faultChoice:0};
      if(key==='up'||key==='down')return {...state,faultIndex:move(state.faultIndex,key,rows.length-1)};
      if(readOnlySelect)return {...state,screen:'fault-detail',faultReturn:'fault-list'};
    }
    if(state.screen==='fault-zones'){
      if(key==='back')return {...state,screen:'status',faultChoice:1};
      if(key==='up'||key==='down')return {...state,faultZoneIndex:move(state.faultZoneIndex,key,zoneIds.length-1)};
      if(readOnlySelect)return {...state,screen:'fault-zone-detail',faultIndex:rows.findIndex(f=>f.zone===zoneIds[state.faultZoneIndex])};
    }
    if(state.screen==='fault-zone-detail'){
      if(key==='back')return {...state,screen:'fault-zones'};
      const indices=rows.map((f,i)=>f.zone===zoneIds[state.faultZoneIndex]?i:-1).filter(i=>i>=0);
      if(key==='up'||key==='down')return {...state,faultIndex:indices[move(indices.indexOf(state.faultIndex),key,indices.length-1)]};
      if(readOnlySelect)return {...state,screen:'fault-detail',faultReturn:'fault-zone-detail'};
    }
    if(state.screen==='fault-detail'&&key==='back')return {...state,screen:state.faultReturn};
    return state;
}
function press(state,key) {
  if(state.screen==='help'){
    if(key==='help'||key==='back'){const {helpReturn,...prior}=state;return {...prior,screen:helpReturn};}
    return state;
  }
  if(key==='help'&&state.role!=='al3'&&helpText[state.screen])
    return {...state,screen:'help',helpReturn:state.screen};
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role) return {...state,role:role.id,screen:role.id==='al3'?'engineer':state.fire?'status':role.id==='al2'?'main':'status',choiceMain:0,engCursor:0,engNotice:''};
  if(benchAction(key)){
    if(!benchAvailable(state,key))return state;
    if(key.startsWith('demo-pearl-loop-'))return {...state,benchLoop:Number(key.at(-1))};
    const old=getBench(state);
    const rows=key.startsWith('demo-pearl-fit-')?fitPearlBench(old,state.benchLoop,key.endsWith('sensor')?'Sensor':'Module'):
      readPearlBench(old.map(p=>p.id===key.slice(17)?{...p,fitted:false}:p));
    return {...state,benchRows:rows};
  }
  if(demoDeviceKey(key)){
    if(!canChangeSpare(state,key))return state;
    const added=key==='demo-add-spare';
    return {...state,spare:added,benchRows:readPearlBench([...getBench(state).filter(p=>p.id!=='2-S21'),...(added?[{loop:2,type:'Sensor',address:21,fitted:true,learned:true}]:[])]),sample:0,more:false};
  }
  if(['demo-normal','demo-fault','demo-multi-fault','demo-fire'].includes(key))return {...initialState(state.role),tests:state.tests,pointHits:state.pointHits,spare:state.spare,benchRows:state.benchRows,benchLoop:state.benchLoop,time:state.time,date:state.date,fire:key==='demo-fire',fault:key==='demo-fault'||key==='demo-multi-fault',multiFault:key==='demo-multi-fault'};
  // The visual LED exercise owns the display until completion or Back.
  // A background fault or fire must not redirect the exercise into another tab.
  if(state.screen==='led-test'&&['change-tab','open-main','open-view'].includes(key))return state;
  if(state.fire){
    if(key==='change-tab'&&state.role==='al2'){
      if(fireReadout(state))return {...state,screen:'main',choiceMain:0};
      return {...state,screen:'status'};
    }
    if(fireReadout(state)){
      const screen=state.screen,rows=visibleFires(state),entered=key==='select';
      if(key==='show-more-zones')return {...state,screen:screen==='fire-zones'?'status':'fire-zones',fireZoneIndex:0};
      if(key==='back')return {...state,screen:screen==='fire-detail'?state.fireReturn:screen==='fire-zone-detail'?'fire-zones':'status'};
      if(screen==='status'&&entered)return {...state,screen:'fire-list',fireIndex:0};
      if(screen==='fire-list'){
        if(state.role==='al2'&&(key==='up'||key==='down'))return {...state,fireIndex:move(state.fireIndex,key,rows.length-1)};
        if(entered)return {...state,screen:'fire-detail',fireReturn:'fire-list'};
      }
      if(screen==='fire-zones'){
        if(state.role==='al2'&&(key==='up'||key==='down'))return {...state,fireZoneIndex:move(state.fireZoneIndex,key,fireZones.length-1)};
        if(entered)return {...state,screen:'fire-zone-detail',fireIndex:rows.findIndex(r=>r.zone===fireZones[state.fireZoneIndex])};
      }
      if(screen==='fire-zone-detail'){
        const filtered=rows.map((r,i)=>({r,i})).filter(a=>a.r.zone===fireZones[state.fireZoneIndex]);
        if(state.role==='al2'&&(key==='up'||key==='down')){
          const i=move(Math.max(0,filtered.findIndex(a=>a.i===state.fireIndex)),key,filtered.length-1);
          return {...state,fireIndex:filtered[i].i};
        }
        if(entered)return {...state,screen:'fire-detail',fireReturn:'fire-zone-detail'};
      }
      return state;
    }
  }
  if(state.role==='al3')return pressEngineer(state,key);
  if(state.role==='al1'&&faultReadout(state))return pressFault(state,key);
  if(state.role!=='al2')return state;
  if(key==='open-main')return {...state,screen:'main',choiceMain:0};
  if(key==='open-view')return {...state,screen:'view',choice:0,viewReturn:'status'};
  const screen=state.screen, digit=/^(?:digit-)?([0-9])$/.exec(({one:'1',two:'2',three:'3'})[key]||key)?.[1];
  const entered=key==='select'||key==='refresh';
  const active=Object.keys(state.tests).map(Number);
  // Full lists use the already-authorised fictional User role. No real access procedure.
  if(key==='change-tab'&&state.fault){
    if(faultReadout(state))return {...state,screen:'main',choiceMain:0};
    if(screen==='test-tab'||!active.length)return {...state,screen:'status'};
    return {...state,screen:'test-tab',tabReturn:screen,testZone:active.includes(state.zone)?state.zone:active[0]};
  }
  if(faultReadout(state))return pressFault(state,key);
  if(screen==='clock-time'||screen==='clock-date'){
    const time=screen==='clock-time', width=time?4:6;
    if(digit!==undefined&&state.clockInput.length<width)return {...state,clockInput:state.clockInput+digit,clockError:false};
    if(key==='clear')return {...state,clockInput:'',clockError:false};
    const next={...state,screen:time?'clock-date':'main',clockInput:'',clockError:false};
    if(key==='back')return next;
    if(key==='select'){
      const value=state.clockInput;
      if(value&&!(time?/^(?:[01]\d|2[0-3])[0-5]\d$/.test(value):validDate(value)))return {...state,clockError:true};
      return {...next,[time?'time':'date']:value||(time?state.time:state.date)};
    }
    return state;
  }
  if(screen==='buzzer-test')return key==='back'?{...state,screen:'test-menu',choiceTest:5}:state;
  if(screen==='led-test'){
    if(key==='back'||(key==='select'&&state.ledStep===ledSamples.length-1))
      return {...state,screen:'test-menu',choiceTest:3};
    if(key==='select')return {...state,ledStep:state.ledStep+1};
    return state;
  }
  if(key==='change-tab'&&active.length){
    return screen==='test-tab'?{...state,screen:state.tabReturn}:{...state,screen:'test-tab',tabReturn:screen,testZone:active.includes(state.zone)?state.zone:active[0]};
  }
  if(screen==='test-tab'){
    if(key==='left'||key==='right')return {...state,testZone:active[(active.indexOf(state.testZone)+active.length+(key==='right'?1:-1))%active.length]};
    if(walkPoints.some(p=>p.id===key)&&canTrigger(state,key)){
      const zone=state.testZone,hits=[...(state.pointHits?.[zone]||[]),key];
      return {...state,tests:{...state.tests,[zone]:true},pointHits:{...state.pointHits,[zone]:hits}};
    }
    return state;
  }
  if(screen==='status'&&entered)return {...state,screen:'main',choiceMain:0};
  if(screen==='main'||screen==='test-menu'){
    const main=screen==='main', slot=main?'choiceMain':'choiceTest', size=main?mainMenu.length:testMenu.length;
    if(key==='up'||key==='down')return {...state,[slot]:(state[slot]+size+(key==='down'?1:-1))%size};
    if(key==='back')return {...state,screen:main?'status':'main'};
    const pick=digit?+digit-1:entered?state[slot]:-1;
    const next=main?({1:'test-menu',2:'clock-time',3:'view'})[pick]:({0:'test-zones',3:'led-test',4:'lcd-start',5:'buzzer-test'})[pick];
    return pick>=0&&pick<size?{...state,[slot]:pick,...(next?{screen:next,choice:0,choiceTest:0,ledStep:0,clockInput:'',clockError:false,...(next==='view'?{viewReturn:'main'}:{})}:{})}:state;
  }
  if(screen==='lcd-start'||screen==='lcd-pattern'){
    if(key==='back')return {...state,screen:'test-menu',choiceTest:4};
    if(screen==='lcd-start'&&key==='select')return {...state,screen:'lcd-pattern',lcdPattern:1};
    if(screen==='lcd-pattern'&&key==='down')return {...state,lcdPattern:3-state.lcdPattern};
    return state;
  }
  if(screen==='test-zones'){
    if(key==='back')return {...state,screen:'test-menu'};
    if(key==='up'||key==='down')return {...state,zone:3-state.zone};
    if(digit==='1'||digit==='2')return {...state,zone:+digit};
    if(entered){
      const tests={...state.tests};
      if(state.zone in tests)delete tests[state.zone];
      else tests[state.zone]=false;
      const pointHits={...state.pointHits};
      delete pointHits[state.zone];
      return {...state,tests,pointHits};
    }
    return state;
  }
  if(key==='back'){
    const targets={view:state.viewReturn||'status',log:'view',detail:'log',loop:'view',type:'loop',address:'type',device:'address',count:'view'};
    return targets[screen]?{...state,screen:targets[screen]}:state;
  }
  if(screen==='view'){
    if(key==='up'||key==='down')return {...state,choice:move(state.choice,key,2)};
    if(key==='select'||(digit&&'123'.includes(digit))){
      const choice=digit?+digit-1:state.choice;
      return {...state,choice,screen:['log','loop','count'][choice],cursor:eventsFor(state).length-1};
    }
  }
  if(screen==='log'){
    if(key==='select')return {...state,screen:'detail'};
    if(key==='up'||key==='down')return {...state,cursor:move(state.cursor,key,eventsFor(state).length-1)};
  }
  if(screen==='loop'&&(digit==='1'||digit==='2'))return {...state,screen:'type',loop:+digit};
  if(screen==='type'&&(digit==='1'||digit==='2'))return {...state,screen:'address',device:digit==='1'?'Sensor':'Module',digits:''};
  if(screen==='address'){
    if(digit&&state.digits.length<3)return {...state,digits:state.digits+digit};
    if(key==='clear')return {...state,digits:''};
    if(key==='select'&&+state.digits>0&&+state.digits<=159)return {...state,screen:'device',sample:0,more:false};
  }
  if(screen==='device'){
    if(key==='refresh')return {...state,sample:(state.sample+1)%3};
    if(key==='down'||key==='up')return {...state,more:key==='down'};
    if(key==='left'||key==='right'){
      const n=Math.max(1,Math.min(159,+state.digits+(key==='left'?-1:1)));
      return {...state,digits:String(n),sample:0,more:false};
    }
  }
  return state;
}

function renderView(state) {
  const active=Object.keys(state.tests).map(Number);
  const tab=state.screen==='test-tab'?'TEST':'MENU';
  const indicators = [
    {label:'Test',active:active.length>0,color:'yellow'},
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'yellow',pattern:'flashing'},
    {label:'Fire',active:state.fire,color:'red'},
    {label:'Pre-alarm',active:false},
  ];
  const screen=state.screen;
  if(screen==='help'){
    const prior=renderView({...state,screen:state.helpReturn});
    return {...prior,title:'Information · '+prior.title,lines:[...helpText[state.helpReturn],'i / × · return'],selectedRow:undefined,current:undefined,note:'FINDR context-sensitive practice guidance, not verbatim manufacturer help text. Your selected record and role are unchanged.'};
  }
  if(fireReadout(state)){
    const rows=visibleFires(state),first=activeFireRecords[0],last=activeFireRecords.at(-1),r=rows[state.fireIndex]||rows[0];
    const base={indicators,tab:'FIRE',menuAvailable:state.role==='al2',activeTest:active.length>0};
    if(screen==='fire-list')return {...base,title:'Devices in FIRE',lines:rows.map(f=>f.device+' · Zone '+f.zone),selectedRow:state.fireIndex,note:state.role!=='al2'?'First/latest event recognition only; additional hidden records are not available.':'Fictional device list. Select a row to inspect the same record.'};
    if(screen==='fire-zones')return {...base,title:'Zones in FIRE',lines:fireZones.map(z=>'Zone '+z+(state.role==='al2'?' · '+rows.filter(f=>f.zone===z).length+' records':'')),selectedRow:state.fireZoneIndex,note:'Fictional zone view; Level 2 can browse all records. × is the local trainer return.'};
    if(screen==='fire-zone-detail'){
      const z=fireZones[state.fireZoneIndex],filtered=rows.filter(f=>f.zone===z);
      return {...base,title:'Zone '+z+' · FIRE',lines:filtered.map(f=>f.device+' · '+f.location),selectedRow:filtered.indexOf(r),note:'Read-only fictional records for this zone.'};
    }
    if(screen==='fire-detail')return {...base,title:'Fire device detail',lines:[r.device,'Zone '+r.zone+' · '+r.location,r.address,r.stamp],note:'Fictional record only. Back returns to the same list and selection.'};
    return {...base,title:'Fire summary',lines:[fireZones.length+' ZONES · First Zone '+first.zone+' '+first.time+' · Latest Zone '+last.zone+' '+last.time,'First Zone in FIRE: Zone '+first.zone,'First Device in FIRE: '+first.device,'Show More Zones · Zones in FIRE','✓ · Devices in FIRE'],note:'Pre-existing fictional fire condition. Read-only summary and view keys; no outputs, reset, silence or buzzer activity.'};
  }
  if(screen==='led-test'){
    const name=ledSamples[state.ledStep];
    return {title:'LED Test',indicators:[{label:'Power',active:true,color:'green'},...ledSamples.map(label=>({label,active:label===name,color:redLamps.has(label)?'red':'yellow'}))],
      lines:[name,'Sample indicator '+(state.ledStep+1)+' of '+ledSamples.length],
      ...(state.ledStep>=14?{fireZones:Array.from({length:32},(_,i)=>String(i+1+(state.ledStep===15?32:0)))}:{}),
      note:'Press ✓ to advance or × to stop. The real panel flashes indicators and keys in sequence; this quiet visual sample uses steady lamps and optional zone banks only. Power stays on.'};
  }
  if(screen==='clock-time'||screen==='clock-date'){
    const time=screen==='clock-time', separator=time?':':'/', width=time?4:6;
    const shown=state.clockInput?state.clockInput.padEnd(width,'_'):time?state.time:state.date;
    return {title:time?'Enter Time':'Enter Date',indicators,lines:[clockParts(shown,separator),
      ...(state.clockError?[time?'Enter a valid time (HH:MM).':'Enter a valid date (DD/MM/YY).']:[])],
      note:time?'24-hour demo clock. C clears; ✓ accepts; × skips to the date.':'Demo date only. C clears; ✓ accepts; × cancels the date edit.'};
  }
  if(screen==='buzzer-test')return {title:'Buzzer Test',indicators,lines:['Rapid pulse · visual simulation','× Cancel test'],note:'No sound or equipment output is produced.'};
  if(engineerMenus[screen]){
    const menu=engineerMenus[screen];
    return {title:engineerTitles[screen],indicators,lines:menu.map((label,i)=>(i+1)+': '+label),selectedRow:state.engCursor,current:menu[state.engCursor],
      note:state.engNotice||'Fictional practice only. English labels follow the documented configuration workflow; no hardware is connected.'};
  }
  if(screen==='engineer-results'){
    const loop=(state.resultLoops||pearlLoops)[state.engCursor]||1, r=state.learnReport?.[loop]||{added:0,removed:0};
    return {title:'Auto Learn results · Loop '+loop,indicators,
       lines:['Added: '+r.added+' · Removed: '+r.removed,'Changed: 0','‹ / › next loop · × Back'],
       note:'FINDR simulates inventory results only. The original sensor and CLIP module remain unchanged.'};
  }
  if(screen==='main'||screen==='test-menu'){
    const main=screen==='main', menu=main?mainMenu:testMenu, pick=main?state.choiceMain:state.choiceTest;
    return {title:main?'Main Menu':'Test Menu',indicators,lines:menu,selectedRow:pick,current:menu[pick],tab,activeTest:active.length>0,
      note:main?'2 · Start/End Tests, 3 · Set Clock or 4 · View Status. Other choices are shown for recognition only.':'Zones, LEDs, LCD and the silent buzzer test are playable. Other tests are recognition only.'};
  }
  if(screen==='lcd-start')return {title:'LCD Test',indicators,lines:['Press “✓” to Start Test','Or “×” to Cancel'],note:'Fictional display test only. Press Select to start or Back to cancel.'};
  if(screen==='lcd-pattern')return {title:'LCD Test',indicators,lines:['Pixel pattern '+state.lcdPattern],lcdPattern:state.lcdPattern,
    note:'Press Down to invert the pattern. Press Back to exit. This does not test the physical device.'};
  if(screen==='test-zones'){
    const lines=zones.map((name,i)=>`${i+1}: ${name} · ${i+1 in state.tests?'IN TEST':'NORMAL'}`);
    return {title:'Test Zone',indicators,lines,selectedRow:state.zone-1,current:lines[state.zone-1],tab,activeTest:active.length>0,
      note:'Choose a fictional zone and press ✓ to start or end its test. Use Change Tabs to view simulated device results.'};
  }
  if(screen==='test-tab'){
    const zone=state.testZone,hits=state.pointHits?.[zone]||[];
    return {title:`Zone ${zone} (${active.indexOf(zone)+1} of ${active.length})`,indicators,
      lines:[`Tested: ${hits.length} / Not Tested: ${walkPoints.length-hits.length}`,
        ...walkPoints.map(p=>p.name+' · '+(hits.includes(p.id)?'TESTED':'NOT TESTED'))],
      selectedRow:hits.length?walkPoints.findIndex(p=>p.id===hits.at(-1))+1:1,tab,activeTest:true,
      note:zones[zone-1]+' · Trigger each sample point below. Left/Right changes zone. Return to MENU with Change Tabs to end each test.'};
  }
  if(screen==='view')return {title:'View Status Menu',indicators,lines:viewMenu,selectedRow:state.choice,current:viewMenu[state.choice],
    note:'Press 1, 2 or 3, or use Up/Down and ✓. × returns to panel status.'};
  if(screen==='count')return {title:'Alarm Count',indicators,lines:['Total alarm entries: 0003'],
    note:'Fictional total since installation. No counter changes are simulated.'};
  if(screen==='loop')return {title:'Select Loop',indicators,lines:['1: Loop 1','2: Loop 2'],note:'Use the number keys to choose loop 1 or 2.'};
  if(screen==='type')return {title:'Select device type',indicators,lines:['Loop '+state.loop,'1: Sensors','2: Modules'],note:'Use the number keys to choose a type.'};
  if(screen==='address')return {title:'Enter device address',indicators,lines:[`Loop ${state.loop} ${state.device}: ${state.digits||'___'}`],
    note:'Choose address 1–159. Loop 2 Sensor 20 and Loop 1 Module 52 are fixed examples; fitted points appear after Auto Learn.'};
  if(screen==='device'){
    const opal=state.loop===2&&state.device==='Sensor'&&+state.digits===20;
    const point=getBench(state).find(p=>p.learned&&p.loop===state.loop&&p.type===state.device&&p.address===+state.digits);
    const clip=state.loop===1&&state.device==='Module'&&+state.digits===52;
    const photo=opal||point?.type==='Sensor';
    const lines=point&&!point.fitted?['No reply','Still configured · Add-only did not remove this point']:
      photo?(state.more?['OPAL OPT (Photo)','Sample firmware: 1.1','Demo serial: FINDR-'+String(+state.digits).padStart(3,'0'),'No readings from real equipment.']:
      ['OPAL OPT (Photo)',`Processed: ${49+state.sample} · Raw Photo: ${26+state.sample}`,'Isolator: closed','*: Refresh · ↓: Details']):
      point?.type==='Module'?['OPAL demo input module','Fictional input state: Normal','No hardware readings.']:
      clip?['CLIP MMX (Monitor)',`PW1: 266 · PW2: 297 · PW3: ${297+state.sample}`,'PW4: 1113 · PW5: 311','*: Refresh · ‹›: Adjacent']:
      ['Not configured','PW1–PW5: 000','‹›: Adjacent address'];
    return {title:`Loop ${state.loop} ${state.device} ${+state.digits}`,indicators,lines,
      note:'Fictional values only. * refreshes sample values; × returns to address selection.'};
  }
  if(faultReadout(state)){
    const allRows=activeFaults(state), rows=visibleFaults(state), zoneIds=visibleFaultZones(state), row=rows[state.faultIndex]||rows[0];
    const tab='FAULT';
    const base={indicators,tab,activeFault:true,activeTest:active.length>0,menuAvailable:state.role==='al2'};
    if(screen==='fault-list')return {...base,title:'Current faults',lines:rows.map(f=>f.name+' · Zone '+f.zone),selectedRow:state.faultIndex,note:state.role==='al1'?'First/latest fictional fault records only. Select a row to inspect its location.':'Fictional event list. Select a row to inspect its location.'};
    if(screen==='fault-zones')return {...base,title:'Zones in fault',lines:zoneIds.map(z=>'Zone '+z+' · '+rows.filter(f=>f.zone===z).length+' fault(s)'),selectedRow:state.faultZoneIndex,note:state.role==='al1'?'Zones represented by first/latest fictional records only.':'Select a zone to inspect its fictional records.'};
    if(screen==='fault-zone-detail'){
      const zone=zoneIds[state.faultZoneIndex], filtered=rows.filter(f=>f.zone===zone);
      return {...base,title:'Zone '+zone+' faults',lines:filtered.map(f=>f.name+' · '+f.device),selectedRow:filtered.indexOf(row),note:state.role==='al1'?'First/latest fictional records in the selected zone only.':'Only records from the selected fictional zone.'};
    }
    if(screen==='fault-detail')return {...base,title:'Fault detail',lines:[row.stamp,row.name,'Zone '+row.zone+' · '+row.location,row.device],note:'Fictional record. Back returns to the same list and selection.'};
    const summary=allRows.length+' fault(s) · '+zonesInFault(state).length+' zone(s) · '+new Set(allRows.filter(f=>f.wiringLoop).map(f=>f.wiringLoop)).size+' wiring loop(s)';
    if(state.role==='al1')return {...base,title:'Fault summary',lines:[summary,'Every fault','Zones in fault'],selectedRow:state.faultChoice+1,note:'Level 1: read the first/latest fictional fault records only. The full list is available in the separate simulated User role.'};
    if(state.role!=='al2')return {...base,title:'Fault summary',lines:[summary,rows[0].name+' · Zone '+rows[0].zone,rows.at(-1).name+' · Zone '+rows.at(-1).zone],note:'Level 1 status summary. Select the separate simulated User role to practise full list navigation.'};
    return {...base,title:'Fault summary',lines:[summary,'Every fault','Zones in fault'],selectedRow:state.faultChoice+1,note:'Select a fictional view option. Change Tabs cycles the fictional fault, menu and available test tabs.'};
  }
    const events = eventsFor(state), event = events[state.cursor];
  const counter = '('+(state.cursor+1)+' of '+events.length+')';
  if (state.screen === 'log') {
    const offset = Math.max(0,Math.min(events.length-3,state.cursor-1));
    return {
      title:'View Historic Log '+counter, indicators,
      lines:events.slice(offset,offset+3).map((entry,i) =>
        (offset+i===state.cursor?'▶ ':'  ')+entry.stamp+' · '+entry.name),
      selectedRow:state.cursor-offset,current:event.stamp+' · '+event.name,
      note:'▲ and ▼ highlight an entry. ✓ shows its details; × returns to the View Status Menu.',
    };
  }
  if (state.screen === 'detail') {
    return {
      title:'View Entry Detail '+counter, indicators,
      lines:[event.stamp,event.name,event.zone==='—'?event.location:'Zone '+event.zone+' · '+event.location],
      note:'This record is fictional. × returns to the list at the same entry.',
    };
  }
  return {
    title:state.fault?'Fault summary':'Status Normal', indicators,
    lines:state.fault
      ? ['1 fault · 1 zone affected · 0 wiring loops in fault','Point fault','Zone 4 · Demo workshop']
      : ['NOTIFIER Pearl',`Training panel · ${clockParts(state.date,'/')} ${clockParts(state.time,':')}`],
    note:state.fault
      ? 'The affected zone appears on the LCD. Pearl has no individual zone fault LEDs. The general Fault indicator’s pulse is marked by a ring; the buzzer is not reproduced.'
      : 'Compare the normal and fault screens using FINDR’s separate scenario buttons.',
  };
}

function view(state){
 const v=renderView(state);
 // The LED exercise uses the two complete optional banks, then restores
 // the actual fictional event zones on exit.
 return state.fire&&state.screen!=='led-test'?{...v,activeFire:true,fireZones}:v;
}

// 997-670-000-2 p32. A saved bench may occupy the normal unconfigured
// example. Check that inventory once, then use the real adjacent keys.
function resolveReport(id,state,title){
  if(id!=='unconfigured-address')return view(state).title.startsWith(title)?state:null;
  if(state.screen!=='device'||state.loop!==2||state.device!=='Sensor')return null;
  const used=new Set([20,...getBench(state).filter(p=>p.learned&&p.loop===2&&p.type==='Sensor').map(p=>p.address)]);
  const start=Number(state.digits);
  for(let distance=0;distance<159;distance++){
    for(const address of [start+distance,start-distance]){
      if(address<1||address>159||used.has(address))continue;
      let current=state;
      for(let i=0;i<distance;i++)current=press(current,address>start?'right':'left');
      return view(current).lines[0]==='Not configured'?current:null;
    }
  }
  return null;
}

export const trainer = {
  id:'notifier-pearl',menuMapId:'notifier-pearl',
  title:'NOTIFIER Pearl',
  category:'Fire',
  fascia:'pearl-2loop',
  scope:'Pearl 2-loop · operating manual 997-670-000-2 · fictional zone, LED, LCD and silent buzzer tests, demo clock, device inventory and status reports',
  image:'notifier-pearl.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER Pearl Operating Manual 997-670-000-2',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-Pearl-Fire-Control-Panel-User-Manual.pdf',
  },
  roles,
  controlAvailable:(s,key)=>benchAction(key)?benchAvailable(s,key):demoDeviceKey(key)?canChangeSpare(s,key):walkPoints.some(p=>p.id===key)?canTrigger(s,key):key==='help'?s.screen==='help'||s.role!=='al3'&&Boolean(helpText[s.screen]):key==='show-more-zones'?fireReadout(s):key==='change-tab'?s.screen!=='led-test'&&s.role==='al2'&&(s.fire||s.fault||Object.keys(s.tests).length>0):key==='open-view'?s.screen!=='led-test'&&s.role==='al2':true,
  controls:[
    {id:'change-tab',label:'Change Tabs'},
    {id:'help',label:'Information / context help'},
    {id:'show-more-zones',label:'Show More Zones in Fire'},
    ...walkPoints.map(({id,name})=>({id,label:'Trigger '+name,demo:true})),
    {id:'up',label:'▲ Up'},
    {id:'down',label:'▼ Down'},
    {id:'select',label:'✓ Select'},
    {id:'back',label:'× Back'},
    {id:'one',label:'1'}, {id:'two',label:'2'}, {id:'three',label:'3'},
    ...[0,4,5,6,7,8,9].map(n=>({id:'digit-'+n,label:String(n)})),
    ...['left','right','refresh','clear'].map(id=>({id,label:id})),
    {id:'open-view',label:'Open sample View Status menu',demo:true},
    {id:'demo-pearl-loop-1',label:'Target Loop 1',demo:true},
    {id:'demo-pearl-loop-2',label:'Target Loop 2',demo:true},
    {id:'demo-pearl-fit-sensor',label:'Fit demo OPAL detector',demo:true},
    {id:'demo-pearl-fit-module',label:'Fit demo OPAL module',demo:true},
    {id:'demo-fire',label:'Load fictional active fire events',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-multi-fault',label:'Load multiple fictional faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {mapNode:'context-help',label:'Open and close context-sensitive information',description:'The physical i key opens local guidance for the currently visible supported display. Press i or × to return to the same fictional record. Wording is FINDR guidance, not a transcript of panel help.',pdfPage:5},
    {mapNode:'display-tab-navigation',label:'Change between visible status and menu tabs',description:'In the fictional User role, load a fire or fault record, or an active fictional test; use the physical Change Tabs key to browse only the available displayed tabs.',pdfPage:8},
    {mapNode:'status-leds',label:'Recognise all system indicators and optional zone banks',description:'The silent visual LED training sequence displays each system lamp in its fascia order, skips Power, and samples both optional fire-zone banks. No physical equipment, output or flashing is reproduced.',pdfPage:9},
    {mapNode:'lcd-grey-screen',label:'Inspect the alternating pixel field',description:'Use the existing fictional LCD visual check to see the first grey alternating pixel field; Down inverts the pixels and Back cancels.',pdfPage:27},
    {mapNode:'fire-tab',label:'Recognise the FIRE tab and first/latest zone events',description:'Choose the fictional fire scenario. Inspect first/latest zone and first-device summary. Use Show More Zones and the tick key to view the documented read-only lists. Level 1 shows only first/latest records; Level 2 permits full fictional browsing. No operation or alarm control.',pdfPage:10},
    {mapNode:'fire-zone-summary',label:'Read fictional devices and zones in fire',description:'Use the physical left-side Show More Zones key or tick to view the sample list; select a fictional record to inspect location and address and return. No actual device or fire system is connected.',pdfPage:6},
    {mapNode:'pearl-auto-learn',label:'Learn fictional OPAL points',description:'The simulated Engineer workflow separates loop choice, scan type and whether missing points are removed. Compare the results for each loop.',pdfPage:18,sourceUrl:configManual+'#page=18'},
    {mapNode:'clock',label:'Set the fictional clock and date',description:'In User mode open Set Clock. Edit the time, then date using the keypad. The change is local to the simulator and does not rewrite historic events.',pdfPage:29},
    {mapNode:'buzzer',label:'Start and stop the silent buzzer check',description:'Start/End Tests → Buzzer shows a visual indicator for the rapid pulse. Back cancels. No sounder, physical buzzer or output is connected.',pdfPage:28},
    {mapNode:'device-status',label:'Check the add/remove result on the panel',description:'Fit fictional points, use the simulated Auto Learn workflow, then check their chosen loop, type and address in Device Status.',pdfPage:31},
    {mapNode:'zones',label:'Start, review and end a fictional zone walk test',description:'Choose User mode. Select 2 Start/End Tests, then 1 Zones. Choose a demo zone, press ✓ and use Change Tabs to see TEST. Return to MENU and press ✓ on the same zone to end it. Repeat separately for any other active zone.',pdfPage:23},
    {mapNode:'leds',label:'Inspect the fascia indicator sequence',description:'Open Start/End Tests → LEDs. Press ✓ through the sample system lamps and optional zone banks or × to return. Power stays steady; no outputs or buzzer operate.',pdfPage:26},
    {mapNode:'lcd',label:'Compare both LCD test patterns',description:'Open Start/End Tests → LCD. Select starts the first fictional checker pattern; Down inverts it and Back returns to the Test Menu.',pdfPage:27},
    {mapNode:'lcd-status',label:'Recognise the normal display',description:'Compare the normal status LCD and the front-panel indicators.',pdfPage:6},
    {label:'Read the fault summary',description:'Load a fictional point fault. Choose Every fault or Zones in fault to find the affected zone on the LCD and compare it with the general Fault lamp.',pdfPage:7},
    {mapNode:'historic-log',label:'Browse the historic log',description:'Open the sample View Status Menu, then use 1 or ✓ and scroll through the records.',pdfPage:30},
    {mapNode:'device-status',label:'Read a sample device',description:'View Status → 2 Device Status. Choose Loop 2, Sensors, address 20. Press * to refresh or Down for more details. Loop 1, Module 52 demonstrates CLIP.',pdfPage:31},
    {mapNode:'alarm-count',label:'Read the installed alarm count',description:'View Status → 3 Alarm Count shows the fictional installation total. No clearing is simulated.',pdfPage:33},
    {label:'Read a historic entry',description:'Select an event to see its time, type and location. Return to the same highlighted entry.',pdfPage:30},
  ],
  initialState,press,view,benchRoster,
  labelDirectory:s=>directory('notifier-pearl',[
    {id:'2-S20',loop:2,address:'S20',type:'Optical detector'},{id:'1-M52',loop:1,address:'M52',type:'Input module'},
    ...getBench(s).map(p=>({id:p.id,type:p.type,loop:p.loop,address:(p.type==='Module'?'M':'S')+p.address,status:p.learned?p.fitted?'Learned':'Missing':'Staged'}))
  ],{title:'Notifier Pearl',note:'FINDR previews only. Sensor and module addresses use separate ranges.'}),resolveReport,
  benchHint:'Choose a fictional loop and fit OPAL detectors or modules. Use simulated Engineer Auto Learn, then check the points in Device Status. The CLIP example stays unchanged.',
  benchInfo:s=>'FINDR fit target: Loop '+s.benchLoop,
  savedPractice:{
    key:'findr-notifier-pearl-opal-bench-v1',atomic:true,
    benchMutation:(key,state)=>benchAction(key)||state.screen==='engineer-changes'&&(key==='select'||['one','two','digit-1','digit-2'].includes(key)),
    snapshot:s=>({v:1,rows:getBench(s)}),
    restore:r=>({...initialState(),benchRows:readPearlBench(r?.v===1?r.rows:[])}),
  },
  reset:s=>({...initialState(s.role),benchRows:s.benchRows,spare:s.spare,benchLoop:s.benchLoop}),
};
