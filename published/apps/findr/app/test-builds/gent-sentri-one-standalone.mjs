import {directory} from "../practice-labels.mjs";
import {nextSentriAddress,readSentriBench,sentriBenchPoints} from './sentri-bench-inventory.mjs';
// SenTRI ONE Operating Instructions, Gent by Honeywell, 4188-978 Issue 1 (04-10).
// Fictional display and saved zone test fixture only. No hardware or access codes.
import {sentriSiteKey,youthSnapshot,changeYouthStatus,youthReport} from './sentri-practice-site.mjs';
const pointFaults = [
  {time:'11:16:20',event:'Device lost',device:'Device 023 · Loop 01',zone:'Zone 4 · Demo workshop'},
  {time:'10:42:01',event:'Device lost',device:'Device 008 · Loop 01',zone:'Zone 2 · Demo lobby'},
];
const archived = [
  {time:'09:52:41',event:'Device fault cleared',device:'Device 014 · Loop 01',zone:'Zone 3 · Demo store'},
  {time:'09:20:31',event:'Device lost',device:'Device 014 · Loop 01',zone:'Zone 3 · Demo store'},
];
const activeExamples={
 fire:{time:'11:22:05',event:'Sample fire',device:'Device 018 · Loop 01',zone:'Zone 1 · Demo reception'},
 disablement:{time:'10:30:24',event:'Sample device disabled',device:'Device 019 · Loop 01',zone:'Zone 2 · Demo lobby'},
};
const activeCategories={'fire-log':'fire','fault-log':'fault','disablement-log':'disablement','test-log':'test'};
const isLog=screen=>screen==='historic-log'||Object.hasOwn(activeCategories,screen);
const records = state => {
 const category=activeCategories[state.screen];
 if(state.youth)return category==='fault'||state.screen==='status'?state.youth.report.active:
   state.screen==='historic-log'?state.youth.report.entries:[];
 if(category==='test')return testZones(state).map(zone=>({time:shortTime(state.clock)+':00',event:'Zone in Test',device:'',zone:'Zn '+zone+': Zone '+zone}));
 if(category==='fault'||state.screen==='status')return state.fault?pointFaults:[];
 if(category)return state.sampleActive===category?[activeExamples[category]]:[];
 if(state.fault)return [...pointFaults,...archived];
 return state.sampleActive?[activeExamples[state.sampleActive],...archived]:archived;
};
const roles=[
  {id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Customer'},{id:'al3',label:'Level 3 · Engineer (reference only)'},{id:'al4',label:'Level 4 · Maintenance (reference only)'},
];
const options=['Logs','User','Settings','Engineering'];
// 4188-978 Issue 1, pp8–9, 19–20: expose supported read-only general-user logs.
const menuOptions=s=>s.role==='al1'?['Logs']:options;
const userOptions=['System','Zones','Alarms','Loop'];
const systemOptions=['Display Test','Day Night Mode','Weekly Test'];
// Issue 1 pp.22–25 and 27: Customer mode read-only routes.
const reportMenus={
  'user-alarms':[['Sectors','alarm-sectors'],['Other','alarm-other']],
  'user-loop':[['Devices','loop-map'],['Channels','loop-channels'],['Status','loop-status'],['Repair',null]],
  'engineering':[['System','engineering-system']],
  'engineering-system':[['Versions','engineering-versions']],
  'engineering-versions':[['Firmware','firmware'],['Site Data','site-data']],
};
const loopFixtures=[
  {address:1,label:'Demo reception',type:'Optical sensor',zone:1,safe:true},
  {address:8,label:'Demo lobby',type:'Optical sensor',zone:2},
  {address:18,label:'Demo interface',type:'4-channel interface'},
  {address:19,label:'Demo store',type:'Optical sensor',zone:3,spur:true},
  {address:20,label:'Demo corridor',type:'Optical sensor',zone:3,spur:true},
  {address:23,label:'Demo workshop',type:'Heat sensor',zone:4},
];
const spare={address:24,label:'FINDR demo call point',type:'Manual call point',zone:1};
const roster=s=>s.youth?s.youth.report.roster:[...loopFixtures,...(s.demoSpare?[spare]:[]),...sentriBenchPoints(s.benchRows,loopFixtures)].sort((a,b)=>a.address-b.address);
const inventoryKeys=['demo-add-spare','demo-remove-spare'];
const referenceRole=role=>role==='al3'||role==='al4';
const editable=s=>!referenceRole(s.role)&&!s.weekly&&!s.zoneTests.length&&['status','menu','user','user-loop','loop-map','loop-device','loop-status'].includes(s.screen);
const benchAction=k=>['demo-fit-optical','demo-fit-heat','demo-apply-staged'].includes(k)||/^demo-unfit-\d{1,3}$/.test(k);
const benchAvailable=(s,k)=>{
  if(s.youth||!editable(s))return false;
  const rows=s.benchRows||[];
  if(k==='demo-apply-staged')return rows.some(r=>!r.allocated);
  if(k.startsWith('demo-unfit-'))return rows.some(r=>r.address===Number(k.slice(11)));
  return nextSentriAddress(rows,loopFixtures)!==null;
};
const benchRows=s=>s.youth?null:[
  ...(s.demoSpare?[{id:'24',address:'L1A24',name:spare.label,status:'In Loop Map · Weekly Test',canRemove:editable(s)}]:[]),
  ...(s.benchRows||[]).map(r=>({id:String(r.address),address:'L1A'+r.address,name:r.type,status:r.allocated?'In Loop Map':'Unknown Device · awaiting application',canRemove:editable(s)})),
].sort((a,b)=>Number(a.id)-Number(b.id));
const testZones=s=>s.weekly?Array.from({length:16},(_,i)=>i+1):s.zoneTests;
const activeKinds=['fire','fault','disablement','test'];
const channelFixtures=['Demo channel one','Demo channel two','Demo channel three','Demo channel four'];
const sectors=Array.from({length:16},(_,i)=>i===0?'Demo reception sector':i===1?'Demo workshop sector':'Demo sector '+(i+1));
const zoneLabels=Array.from({length:16},(_,i)=>['Demo reception','Demo lobby','Demo store','Demo workshop'][i]||'Demo Zone '+(i+1));

const reportLengths={'loop-channels':channelFixtures.length,'alarm-sectors':sectors.length};
const reportReadouts=new Set(['day-night','loop-device','loop-channels','loop-status','alarm-sectors','alarm-other','firmware','site-data']);
const openReport=(s,screen)=>({...s,screen,cursor:0,reportPick:0,reportNote:''});
const initialClock=Object.freeze({hour:11,minute:30,day:2,month:12,year:2026});
const clockFields=[['hour','Hour',0,23],['minute','Minute',0,59],['day','Day',1,31],['month','Month',1,12],['year','Year',2000,2099]];
const pad=n=>String(n).padStart(2,'0');
const toDate=c=>new Date(Date.UTC(c.year,c.month-1,c.day));
const isRealDate=c=>toDate(c).getUTCDate()===c.day;
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const shortTime=c=>pad(c.hour)+':'+pad(c.minute);
const shortDate=c=>pad(c.day)+'/'+pad(c.month)+'/'+String(c.year).slice(2);
const mainClock=c=>shortTime(c)+' '+weekdays[toDate(c).getUTCDay()].slice(0,3)+' '+shortDate(c);
const showcaseLamps=['Disablement','Delay','Verify','System Fault','Power Fault','Sounder Fault','Sounder Disablement',
  ...Array.from({length:16},(_,i)=>'Zone '+(i+1))];
const activeTest=(s,z)=>s.zoneTests.includes(z);
const baseControlAvailable=(s,k)=>inventoryKeys.includes(k)?editable(s):k==='demo-weekly-call-point'
  ?s.role==='al2'&&s.screen==='weekly-active'&&s.weekly&&s.demoSpare&&!s.weeklyTested
  :k==='demo-sentri-detector'?s.role==='al2'&&s.screen==='zone-form'&&!s.weekly&&activeTest(s,s.zone)&&!s.tested.includes(s.zone):true;
const backTargets = {
  user:'menu','zone-form':'user','user-system':'user','day-night':'user-system',settings:'menu','settings-system':'settings',
  'user-alarms':'user','alarm-sectors':'user-alarms','alarm-other':'user-alarms',
  'user-loop':'user','loop-map':'user-loop','loop-device':'loop-map','loop-channels':'user-loop','loop-status':'user-loop',
  engineering:'menu','engineering-system':'engineering','engineering-versions':'engineering-system',
  firmware:'engineering-versions','site-data':'engineering-versions',
  'weekly-menu':'user-system','weekly-confirm':'weekly-menu','weekly-active':'weekly-menu',
  logs:'menu',
  'active-kind':'logs',
  'historic-view':'logs',
  'fault-view':'active-kind','fire-view':'active-kind','disablement-view':'active-kind','test-view':'active-kind',
};

function initialState(role='al2') {
  return {role,benchRows:[],zone:1,field:0,testDraft:false,clock:initialClock,clockDraft:null,clockField:0,clockError:false,systemOption:0,zoneTests:[],tested:[],userOption:0,menuOption:0,screen:referenceRole(role)?'reference':'status',fault:false,dayExample:false,type:'active',active:'fire',cursor:0,demoSpare:false,weekly:false,weeklyTested:false};
}

function controlAvailable(state,key){return state.youth&&key.startsWith('demo-')?false:benchAction(key)?key==='demo-unfit-24'?state.demoSpare&&editable(state):benchAvailable(state,key):baseControlAvailable(state,key);}

function press(state,key) {
  if(state.youth){
    if(key.startsWith('demo-')||key.startsWith('practice-role:')||key==='force-reset')return state;
    if(key==='menu-select'){
      if(state.screen==='menu'&&state.menuOption>1)return state;
      if(state.screen==='user'&&state.userOption!==3)return state;
      if(state.screen==='user-loop'&&state.reportPick>0)return state;
    }
  }
  if(key==='demo-unfit-24')return press(state,'demo-remove-spare');
  if(benchAction(key)){
    if(!benchAvailable(state,key))return state;
    const rows=state.benchRows||[];
    let next;
    if(key==='demo-apply-staged')next=rows.map(r=>({...r,allocated:true}));
    else if(key.startsWith('demo-unfit-'))next=rows.filter(r=>r.address!==Number(key.slice(11)));
    else next=[...rows,{address:nextSentriAddress(rows,loopFixtures),allocated:false,type:key==='demo-fit-heat'?'Heat sensor':'Optical sensor'}];
    const updated={...state,benchRows:readSentriBench(next,loopFixtures),inventoryNotice:''};
    if(['loop-map','loop-device'].includes(state.screen))updated.cursor=Math.min(state.cursor,roster(updated).length-1);
    return updated;
  }
  if(state.inventoryNotice&&!inventoryKeys.includes(key))state={...state,inventoryNotice:''};
  if(inventoryKeys.includes(key)){
    if(!editable(state))return state;
    const adding=key==='demo-add-spare';
    const next={...state,demoSpare:adding};
    if(['loop-map','loop-device'].includes(state.screen))next.cursor=Math.min(state.cursor,roster(next).length-1);
    return {...next,inventoryNotice:'Demo call point 024 '+(adding?(state.demoSpare?'already on':'added to'):(state.demoSpare?'removed from':'already absent from'))+' Loop 1.'};
  }
  if(key==='demo-weekly-call-point')return controlAvailable(state,key)?{...state,weeklyTested:true}:state;
  if(state.screen==='weekly-confirm'&&state.role==='al2'){
    if(key==='cycle')return {...state,weeklyYes:!state.weeklyYes};
    if(key==='menu-select'){
      if(!state.weeklyYes)return {...state,screen:'weekly-menu'};
      if(state.weekly)return {...state,screen:'weekly-menu',weekly:false,weeklyTested:false,zoneTests:[],tested:[]};
      return {...state,screen:'weekly-active',weekly:true,weeklyTested:false};
    }
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al2'?'menu':role.id==='al1'?'status':'reference',menuOption:0,clockDraft:null,clockError:false};
  if (['demo-normal','demo-fault','demo-fire','demo-disablement','demo-day-snapshot'].includes(key))
    return {...initialState(state.role),fault:key==='demo-fault',dayExample:key==='demo-day-snapshot',sampleActive:key==='demo-fire'?'fire':key==='demo-disablement'?'disablement':null,zoneTests:state.zoneTests,tested:state.tested,clock:state.clock,demoSpare:state.demoSpare,benchRows:state.benchRows,weekly:state.weekly,weeklyTested:state.weeklyTested};
  if(referenceRole(state.role)||!controlAvailable(state,key))return state;
  if(state.screen==='display-test')return key==='sentri-display-finished'?{...state,screen:'status',cursor:0}:state;
  if(state.screen==='clock'&&state.role==='al2'){
    if(key==='quit')return {...state,screen:'settings-system',clockDraft:null,clockError:false};
    if(key==='menu-select')return isRealDate(state.clockDraft)
      ? {...state,screen:'settings-system',clock:state.clockDraft,clockDraft:null,clockError:false}
      : {...state,clockError:true};
    if(key==='cycle')return {...state,clockField:(state.clockField+1)%clockFields.length};
    if(key==='plus'||key==='minus'){
      const [field,,min,max]=clockFields[state.clockField],v=state.clockDraft[field]+(key==='plus'?1:-1);
      return {...state,clockError:false,clockDraft:{...state.clockDraft,[field]:v>max?min:v<min?max:v}};
    }
    return state;
  }
  if(state.screen==='zone-form'&&state.role==='al2'){
    if(key==='demo-sentri-detector')return {...state,tested:[...state.tested,state.zone]};
    if(key==='cycle')return {...state,field:(state.field+1)%3};
    if(key==='plus'||key==='minus'){
      if(state.field===0){
        const zone=(state.zone-1+(key==='plus'?1:15))%16+1;
        return {...state,zone,testDraft:activeTest(state,zone)};
      }
      if(state.field===2)return {...state,testDraft:!state.testDraft};
      return state;
    }
    if(key==='menu-select'){
      if(state.weekly)return {...state,screen:'user'};
      const zoneTests=state.testDraft?[...new Set([...state.zoneTests,state.zone])]:state.zoneTests.filter(n=>n!==state.zone);
      const tested=state.testDraft?state.tested:state.tested.filter(n=>n!==state.zone);
      return {...state,zoneTests,tested,screen:'user'};
    }
  }
  if (key==='menu-select') {
    if (state.screen==='status'&&['al1','al2'].includes(state.role)) return {...state,screen:'menu',cursor:0,menuOption:0};
    if(state.screen==='menu'&&state.role==='al1')return {...state,screen:'logs',menuOption:0};
    if (state.screen==='menu'&&state.role==='al2'){
      if(state.menuOption===0)return {...state,screen:'logs'};
      if(state.menuOption===1)return {...state,screen:'user',userOption:0};
      if(state.menuOption===2)return {...state,screen:'settings'};
      if(state.menuOption===3)return openReport(state,'engineering');
      return state;
    }
    if(state.role==='al2'){
      const choices=reportMenus[state.screen];
      if(choices){
        const target=choices[state.reportPick||0][1];
        return target?openReport(state,target):{...state,reportNote:'Repair is a manual reference only; this simulator cannot perform it.'};
      }
      if(state.screen==='loop-map')return {...state,screen:'loop-device'};
      if(state.screen==='user'&&state.userOption===2)return openReport(state,'user-alarms');
      if(state.screen==='user'&&state.userOption===3)return openReport(state,'user-loop');
      if(state.screen==='user'&&state.userOption===0)return {...state,screen:'user-system',systemOption:0};
      if(state.screen==='user-system'&&state.systemOption===0)return {...state,screen:'display-test'};
      if(state.screen==='user-system'&&state.systemOption===1)return openReport(state,'day-night');
      if(state.screen==='user-system'&&state.systemOption===2)return {...state,screen:'weekly-menu'};
      if(state.screen==='weekly-menu')return {...state,screen:'weekly-confirm',weeklyYes:false};
      if(state.screen==='settings')return {...state,screen:'settings-system'};
      if(state.screen==='settings-system')return {...state,screen:'clock',clockDraft:{...state.clock},clockField:0,clockError:false};
    }
    if(state.screen==='user'&&state.role==='al2'&&state.userOption===1)return {...state,screen:'zone-form',field:0,testDraft:activeTest(state,state.zone)};
    if (state.screen==='logs') return {...state,screen:state.type==='historic'?'historic-view':'active-kind'};
    if (state.screen==='active-kind') return {...state,screen:state.active+'-view'};
    if (state.screen==='historic-view') return {...state,screen:'historic-log',cursor:0};
    if (['fire-view','fault-view','disablement-view','test-view'].includes(state.screen)) return {...state,screen:state.screen.replace('-view','-log'),cursor:0};
  }
  if(state.role==='al2'){
    const choices=reportMenus[state.screen];
    if(choices&&key==='cycle')return {...state,reportPick:((state.reportPick||0)+1)%choices.length,reportNote:''};
    const size=['loop-map','loop-device'].includes(state.screen)?roster(state).length:reportLengths[state.screen];
    if(size&&(key==='plus'||key==='minus'))return {...state,cursor:Math.max(0,Math.min(size-1,state.cursor+(key==='plus'?1:-1)))};
    if(key==='quit'&&(choices||reportReadouts.has(state.screen)||state.screen==='loop-map')){
      if(state.screen==='loop-device')return {...state,screen:'loop-map'};
      const parents={'alarm-sectors':0,'alarm-other':1,'loop-map':0,'loop-channels':1,'loop-status':2,firmware:0,'site-data':1};
      return {...openReport(state,backTargets[state.screen]),reportPick:parents[state.screen]||0};
    }
  }
  if(key==='cycle'&&state.screen==='menu')return menuOptions(state).length===1?state:{...state,menuOption:(state.menuOption+1)%menuOptions(state).length};
  if(key==='cycle'&&state.screen==='user-system')return {...state,systemOption:(state.systemOption+1)%systemOptions.length};
  if(key==='cycle'&&state.screen==='user')return {...state,userOption:(state.userOption+1)%userOptions.length};
  if (key==='cycle' && state.screen==='logs') {
    return {...state,type:state.type==='active'?'historic':'active'};
  }
  if (key==='cycle' && state.screen==='active-kind') {
    return {...state,active:activeKinds[(activeKinds.indexOf(state.active)+1)%activeKinds.length]};
  }
  if (key==='quit') {
    if (isLog(state.screen)) return {...state,screen:'menu',cursor:0};
    const target = backTargets[state.screen];
    if (target) return {...state,screen:target};
    if (state.screen==='menu') return {...state,screen:'status',cursor:0};
  }
  if ((key==='plus' || key==='minus') && (isLog(state.screen) || state.screen==='status')) {
    const range = records(state).length;
    if (range===0) return state;
    const cursor = Math.max(0,Math.min(range-1,state.cursor+(key==='plus'?1:-1)));
    return {...state,cursor};
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Test',active:testZones(state).length>0,color:'amber'},
    {label:'Power',active:true,color:'green'},
    {label:'Common Fault',active:state.fault,color:'amber'},
    {label:'Delay',active:state.dayExample===true,color:'amber'},
    {label:'Common Fire',active:state.sampleActive==='fire',color:'red'},
    ...(state.sampleActive==='disablement'?[{label:'Disablement',active:true,color:'amber'}]:[]),
  ];
  const legend = state.screen==='display-test'||state.role==='al3'||state.role==='al4'?['','']:state.screen==='status' ? [['al1','al2'].includes(state.role)?'Menu':'',''] : ['zone-form','clock'].includes(state.screen)?['Save','Quit']:isLog(state.screen) ? ['','Quit'] : reportReadouts.has(state.screen)?['','Back']:['Select','Back'];
  const frame = (title,lines,note) => {
    const selected = lines.findIndex(line=>line.startsWith('▶ '));
    return {title,lines:lines.map(line=>line.replace(/^▶ /,'')),note:state.inventoryNotice||note,indicators,legend,clockLabel:mainClock(state.clock),
      selectedRow:selected<0?null:selected,current:selected<0?'':lines[selected].slice(2)};
  };
  if(state.role==='al3'||state.role==='al4')return frame(state.role==='al3'?'Panel in Engineering Mode':'Panel in Maintenance Mode',
    ['Mode identification only.'], 'The exact installer workflows are not included in this manual. Choose Customer mode for fictional walk testing and demo device changes. The saved bench is read-only here.');
  if(reportMenus[state.screen]){
    const titles={'user-alarms':'Alarms','user-loop':'Loop',engineering:'Engineering','engineering-system':'System','engineering-versions':'Versions'};
    return frame(titles[state.screen],reportMenus[state.screen].map(([label,target],i)=>
      (i===(state.reportPick||0)?'▶ ':'')+label+(target?' >':' · reference only')),
      state.reportNote||'Cycle highlights an option. Select opens the sample; Back restores the parent menu.');
  }
  switch (state.screen) {
    case 'loop-map': {
      const devices=roster(state);
      const offset=Math.max(0,Math.min(state.cursor-1,devices.length-4));
      return frame('Loop Map',devices.slice(offset,offset+4).map((d,i)=>(i+offset===state.cursor?'▶ ':'')+
        (d.spur?'↳ ':'')+pad(d.address)+(d.safe?'+':'')+' · '+d.label),
        '− / + moves through the stored example. + beside an address indicates SAFE addressing; indented records are sample spur points. Select opens read-only device details.');
    }
    case 'loop-device': {
      const d=roster(state)[state.cursor];
      return frame('Device details',['Device: '+pad(d.address),'Label: '+d.label,'Type: '+d.type,'Status: ENABLED',
        ...(d.zone?['Assigned to Zone '+d.zone]:[])],
        'Fictional readout only. − / + browses another installed sample; Back restores that selection in Loop Map.');
    }
    case 'loop-channels':
      return frame('Channels',['Channel: Device 18 Channel '+(state.cursor+1),'Label: '+channelFixtures[state.cursor],'Status: ENABLED'],
        '− / + browses the four sample channels. Find, relay/output and Save actions are not available.');
    case 'loop-status':
      return frame('Loop status',['Current status: Started','Total devices: '+roster(state).length,'Wiring Status: Complete',
        'Last device found at address: '+roster(state).at(-1).address],
        'One fictional Loop status snapshot. The installed total is independent of the largest address. No live equipment is queried.');
    case 'alarm-sectors':
      return frame('Sector',['Sector: '+(state.cursor+1),'Label: '+sectors[state.cursor],'Activation Control: EVACUATE',
        'Status Control: ENABLED (read only)','Current State: IDLE'],
        '− / + browses the sample sectors. No enablement or control changes are available.');
    case 'alarm-other':
      return frame('Alarms Status',['Master Alarms: INACTIVE · ENABLED','Fire Relay: INACTIVE · ENABLED','Evacuate Input: INACTIVE · ENABLED'],
        'Read-only fictional state. No setting, relay or input is changed.');
    case 'firmware':
      return frame('Firmware Version Numbers',['Main Controller: DEMO 2.37','Loop Driver: DEMO 1.03','Vig Compact PSU: DEMO 2.05'],
        'Fictional component versions for locating fields, not requirements or upgrade advice.');
    case 'site-data':
      return frame('Site Data Version Details',['Version Number: 003 (demo)','Last Updated: 02-12-2026 (demo)'],
        'Fictional revision/date readout only. No upload, edit or site data retrieval is simulated.');
    case 'menu':
      return frame('Menu',menuOptions(state).map((label,i)=>(i===state.menuOption?'▶ ':'')+label),state.role==='al1'?'In General user practice, Select opens the supported read-only Logs. Other menus require separate Customer practice.':'In Customer practice, use Cycle and Select to open Logs, User, Settings or Engineering version readouts.');
    case 'user':
      return frame('User',userOptions.map((label,i)=>(i===state.userOption?'▶ ':'')+label),'Cycle between System, Zones, Alarms and Loop, then Select. Alarm and loop reports are read only.');
    case 'user-system':
      return frame('System',systemOptions.map((label,i)=>(i===state.systemOption?'▶ ':'')+label),'Try the visual Display Test, read-only Day Night Mode, or fictional Weekly Test.');
    case 'day-night':
      return frame('Day Mode Control',[
        'Mode: CALENDAR','State: '+(state.dayExample?'DAY':'NIGHT'),'Level 2 Override: NONE (read only)'],
        'Fictional readout only. A preloaded calendar-day example illuminates the Delay indicator; this screen cannot override the mode or change settings.');
    case 'weekly-menu':
      return frame('Weekly Test',['▶ Start/Stop',state.weekly?'Weekly test active':'Weekly test inactive'],
        'Select opens a confirmation. No equipment is connected.');
    case 'weekly-confirm':
      return frame(state.weekly?'Stop Weekly Fire Test':'Start Weekly Fire Test',
        [state.weekly?'All fictional zones will leave the test state.':'All fictional zones will enter the test state.',
          ...['Yes','No'].map((label,i)=>(i===(state.weeklyYes?0:1)?'▶ ':'')+label)],
        'Cycle chooses Yes or No. Select confirms the highlighted answer.');
    case 'weekly-active':
      return frame('Weekly Fire Test',['ALL ZONES IN TEST STATE',state.weeklyTested?'Demo call point 024 tested.':state.demoSpare?'Next: Dev 024 · Zn 001':'No demo call point fitted.'],
        'Back leaves this display without ending the weekly exercise. To finish, use Start/Stop and confirm Yes.');
    case 'display-test':
      return {...frame('Display Test',['Visual check running'], 'The simulated display and lamps are being checked. The buzzer is not reproduced.'),
        displayTest:true, indicators:[...indicators.filter(i=>!showcaseLamps.includes(i.label)).map(i=>({...i,active:true})),
          ...showcaseLamps.map(label=>({label,active:true,color:label.startsWith('Zone ')?'red':'amber'}))]};
    case 'settings':
      return frame('Settings',['▶ System >'],'Select System.');
    case 'settings-system':
      return frame('System',['▶ Clock'],'Select Clock to edit the fictional date and time.');
    case 'clock': {
      const c=state.clockDraft;
      const rows=clockFields.map(([field,label],i)=>(i===state.clockField?'▶ ':'')+label+': [ '+(field==='year'?c[field]:pad(c[field]))+' ]');
      rows.push('Current Day: '+(isRealDate(c)?weekdays[toDate(c).getUTCDay()]:'Invalid date'));
      return frame('System Clock',rows,state.clockError?'That day does not exist in the selected month. Adjust the date or Quit.':'Cycle chooses a field. − / + adjusts it. Save applies the demo clock; Quit discards edits.');
    }
    case 'zone-form': {
      const rows=['Zone: [ '+state.zone+' ]','Status: [ ENABLED ]','Test: [ '+((state.weekly||state.testDraft)?'YES':'NO')+' ]'].map((label,i)=>(i===state.field?'▶ ':'')+label);
      rows.splice(1,0,'Label: '+zoneLabels[state.zone-1]);
      return frame('Zone',rows,
        state.weekly?'This zone is included in the active fictional Weekly Test. Use Weekly Test to finish.':state.tested.includes(state.zone)?'Fictional detector tested. Set Test to NO and Save to clear this exercise.':'Cycle changes the field. − / + chooses a zone or sets Test. Save applies the fictional change; Quit discards edits.');
    }
    case 'logs':
      return frame('Logs',[(state.type==='active'?'▶ ':'')+'Active >',(state.type==='historic'?'▶ ':'')+'Historic >'],
        'Use the cycle key to switch between Active and Historic. Select to continue; Back returns to Menu.');
    case 'active-kind':
      return frame('Active',['Fire >','Fault >','Disablement >','Test >'].map((label,i)=>
        (activeKinds[i]===state.active?'▶ ':'')+label),
        'Use the circular-arrow key to choose an active list, then Select.');
    case 'historic-view':
    case 'fault-view':
    case 'fire-view':
    case 'test-view':
    case 'disablement-view':
      return frame(({'historic-view':'Historic Events','fault-view':'Active Fault Events','fire-view':'Active Fire Events','disablement-view':'Active Disablement Events','test-view':'Active Test Events'})[state.screen],['▶ View'],
        'Select View. No printer is connected to this fictional panel.');
    case 'historic-log':
    case 'fault-log':
    case 'fire-log':
    case 'test-log':
    case 'disablement-log': {
      const entries = records(state);
      const title = ({'historic-log':'Event Log','fault-log':'Fault Log','fire-log':'Fire Log','disablement-log':'Disablement Log','test-log':'Test Log'})[state.screen]+' ('+entries.length+')';
      if (entries.length===0) return frame(title,[state.screen==='historic-log'?'No historic events':'No active '+activeCategories[state.screen]+' events'],'Quit returns to Menu.');
      const line = entries[state.cursor];
      return frame(title,[(state.cursor+1)+':   '+(line.date??'20-Nov')+' '+line.time,line.event,...(line.device?[line.device]:[]),line.zone],
        'Use + / − to review the fictional entries. Entry 1 is the most recent in the Historic log. Quit returns to Menu.');
    }
    default: {
      if(state.sampleActive)return frame('Sample '+state.sampleActive+' status',[activeExamples[state.sampleActive].event,activeExamples[state.sampleActive].zone],
        'This condition is preloaded for read-only log practice. No panel settings are changed.');
      if (!state.fault) return frame('Normal status',['SenTRI Fire Alarm System','Training panel · '+shortDate(state.clock)+' '+shortTime(state.clock),...(state.dayExample?['Fictional calendar daytime status']:[])],
        'Power is present and the training panel has no current faults. Press Menu to view sample history.');
      const active=records(state),line=active[state.cursor];
      return frame('Fault status',['FAULT:'+active.length+'   DISABLE:0   TEST:'+testZones(state).length,state.cursor===0?'LATEST FAULT':'EARLIER FAULT',
        line.event+' · '+(line.date??'20-Nov')+' '+line.time,line.device,line.zone],
        state.youth?'One simulated fault. Compare the Active Fault and Historic lists after restoration.':
          'Two fictional faults are present. Use + / − to see the other one. The buzzer is not reproduced.');
    }
  }
}

function syncYouth(state,value){
  if(!state.youth)return state;
  const journal=youthSnapshot(value),report=youthReport(journal);
  const id=records(state)[state.cursor]?.id;
  const next={...state,fault:report.fault,youth:{...state.youth,journal,report}};
  if(isLog(state.screen)||state.screen==='status')next.cursor=state.cursor>0?Math.max(0,records(next).findIndex(e=>e.id===id)):0;
  return next;
}
const practiceSite={
  key:sentriSiteKey,title:'Youth Centre · fictional SenTRI ONE',
  description:'Trace the Hall Store detector using Active Fault, Historic Events and the Loop Map. Only this fictional site changes.',
  openLabel:'Open Youth Centre practice site',faultLabel:'Simulate Hall Store device lost',restoreLabel:'Restore Hall Store detector',
  snapshot:youthSnapshot,active:s=>Boolean(s.youth),faulted:s=>s.youth?.journal.status==='lost',
  open:(bench,journal)=>syncYouth({...initialState(),youth:{bench,report:youthReport(journal)}},journal),
  close:s=>s.youth?.bench??s,sync:syncYouth,
  change:(_,latest)=>changeYouthStatus(latest,latest.status==='lost'?'normal':'lost'),
};
export const trainer = {
  id:'gent-sentri-one',menuMapId:'gent-sentri-one',title:'Gent SenTRI ONE',category:'Fire',
  scope:'SenTRI ONE control panel with five-key navigation · 4188-978 Issue 1 · Customer zone and weekly test practice, demo clock, logs and read-only reports. FINDR bench controls fit virtual sensors and the weekly-test call point, not the reproduced panel fascia.',
  image:'gent-sentri-one.webp',packId:'gent-fire',fascia:'gent-sentri-one',
  video:{title:'SMS SenTRI ONE panel demonstration',url:'https://www.youtube.com/watch?v=g8cF2DxAQus'},
  source:{
    title:'Gent by Honeywell SenTRI ONE Operating Instructions · 4188-978 Issue 1 (04-10)',
    url:'https://www.bacsecurity.com/wp-content/uploads/2020/10/SENTRI-ONE-Fire-Panel-User-Manual.pdf',
  },
  roles,controlAvailable,benchRoster:benchRows,
  labelDirectory:s=>directory('gent-sentri-one',roster(s).map(d=>({...d,id:d.address,loop:1})),{title:'Gent SenTRI ONE',zones:zoneLabels.map((label,i)=>({id:i+1,label})),note:'FINDR previews for allocated points. Label editing is unavailable here.'}),
  benchHint:'Fit virtual sensors, then apply them to the practice Loop Map from the FINDR controls. Actual engineer allocation is not reproduced.',
  savedPractice:{
    key:'findr-sentri-one-bench-v1',
    atomic:true,
    snapshot:s=>({v:1,demoSpare:(s.youth?.bench??s).demoSpare===true,rows:readSentriBench((s.youth?.bench??s).benchRows,loopFixtures)}),
    restore:raw=>({...initialState(),demoSpare:raw?.v===1&&raw.demoSpare===true,benchRows:readSentriBench(raw?.v===1?raw.rows:[],loopFixtures)}),
  },
  controls:[
    {id:'demo-add-spare',label:'Add demo device',demo:true},
    {id:'demo-remove-spare',label:'Remove demo device',demo:true},
    {id:'demo-fit-optical',label:'Fit demo optical sensor',demo:true},
    {id:'demo-fit-heat',label:'Fit demo heat sensor',demo:true},
    {id:'demo-apply-staged',label:'Apply staged sensors to Loop Map',demo:true},
    {id:'demo-weekly-call-point',label:'Trigger demo call point 024',demo:true},
    {id:'demo-sentri-detector',label:'Trigger this fictional test detector',demo:true},
    {id:'menu-select',label:'Menu / Select'},
    {id:'minus',label:'−'},
    {id:'cycle',label:'⟳ Next option'},
    {id:'plus',label:'+'},
    {id:'quit',label:'Back / Quit'},
    {id:'demo-fault',label:'Load two device faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'demo-day-snapshot',label:'Load fictional calendar-day readout',demo:true},
    {id:'demo-fire',label:'Load sample fire record',demo:true},
    {id:'demo-disablement',label:'Load sample disablement record',demo:true},
  ],
  workflows:[
    {mapNode:'system-day-night',label:'Read the fictional Day/Night status',description:'Open User → System → Day Night Mode to compare the panel’s preloaded calendar state and Delay lamp. This is a read-only snapshot; there is no override action.',pdfPage:21},
    {mapNode:'weekly-test',label:'Start and finish the fictional weekly test',description:'Add the demo call point before the exercise. In Customer practice, open User → System → Weekly Test and use Start/Stop. Confirm Yes to move the fictional zones into or out of test; no outputs or equipment are connected.',pdfPage:10},
    {mapNode:'test-log-view',label:'Check the active test log',description:'Open Logs → Active → Test → View to read which fictional zones are in test. Compare the active list before and after finishing the exercise.',pdfPage:11},
    {mapNode:'loop-device-detail',label:'Navigate the loop map and identify a device',description:'In Customer practice choose User → Loop → Devices. Browse the sample map, select a point, compare its label/type and optional zone assignment, then return to the selected row.',pdfPage:22},
    {mapNode:'loop-channels',label:'Read a fictional four-channel interface',description:'Use User → Loop → Channels and step among the four sample readouts. No Find, output, protection or Save actions are available.',pdfPage:23},
    {mapNode:'loop-status',label:'Read the current sample loop status',description:'Use User → Loop → Status and compare the installed count with the last address found. Nothing connects to real equipment.',pdfPage:24},
    {mapNode:'alarm-sectors',label:'Compare fictional sector readouts',description:'Use User → Alarms → Sectors and browse sample IDLE states. Controls are read only.',pdfPage:22},
    {mapNode:'alarm-other',label:'Read the three other alarm states',description:'Use User → Alarms → Other to read the sample master alarm, fire relay, and evacuate input states without changing any settings.',pdfPage:23},
    {mapNode:'engineering-firmware',label:'Find component firmware fields',description:'While still in Customer practice, open Engineering → System → Versions → Firmware. Report values are examples only.',pdfPage:24},
    {mapNode:'engineering-site',label:'Find the fictional site data revision',description:'While in Customer practice, open Engineering → System → Versions → Site Data to compare version and last-updated fields.',pdfPage:25},
    {mapNode:'system-display',label:'Run the silent visual check',description:'In Customer practice, choose User → System → Display Test. Let the demonstration finish and return to the earlier panel status.',pdfPage:18},
    {mapNode:'settings-clock',label:'Set the fictional panel clock',description:'In Customer practice, open Settings → System → Clock. Use the centre key to choose a field and − / + to change it. Save or Quit. Earlier event times do not change.',pdfPage:18},
    {label:'Practise one fictional zone test',description:'Choose Customer mode. Select User then Zones, move to Test and select YES. Save to start. Reopen the same fictional zone and save Test NO to end. The Status field is recognition only.',pdfPage:21},
    {label:'Identify the front panel',description:'Compare the reproduced front and the Power, Fire and Fault indicators in the operating instructions.',pdfPage:6},
    {label:'Read active fault status',description:'Load two fictional device faults and use the + / − keys to review their display details.',pdfPage:15},
    {mapNode:'historic',label:'View Historic Events',description:'Open Menu, select Logs, cycle to Historic, and select View. Entry 1 is the newest sample event.',pdfPage:19},
    {mapNode:'active-fire',label:'View active sample fire events',description:'Load the fictional fire record. In Customer practice choose Logs → Active → Fire → View. This only reads preloaded data.',pdfPage:19},
    {mapNode:'active-disablement',label:'View active sample disablement events',description:'Load the fictional disablement record. Choose Logs → Active → Disablement → View. No protections are changed.',pdfPage:20},
    {mapNode:'active-fault',label:'View Active Fault Events',description:'In Logs select Active, then Fault, then View. A normal scenario contains no active fault entries.',pdfPage:20},
  ],
  practiceSite,initialState,press,view,
  reset:s=>s.youth?s:{...initialState(s.role),demoSpare:s.demoSpare,benchRows:s.benchRows},
};
