// NOTIFIER ID3000 Series Operating Manual, 997-505-000-3 Issue 3 (October 2007).
// The events, clock readings and matches below are fictional. This model has no I/O.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Service'}];
// Issue 3 pp19,22–23: prerecorded event cards, not real alarm or field activity.
// The records deliberately separate zone count, point count and event class.
const fireRecords=[
 {zone:2,zoneText:'Demo archive',time:'10:11',point:'L1 S02',type:'OPT',name:'Archive smoke',value:81},
 {zone:2,zoneText:'Demo archive',time:'10:12',point:'L1 S06',type:'HEAT',name:'Archive heat',value:85},
 {zone:4,zoneText:'Demo workshop',time:'10:14',point:'L1 S04',type:'OPT',name:'Workshop smoke',value:82},
 {zone:1,zoneText:'Demo reception',time:'10:16',point:'L1 M03',type:'MCP',name:'Reception point',value:84},
];
const preRecords=[
 {zone:2,zoneText:'Demo archive',time:'10:11',point:'L1 S02',type:'OPT',name:'Archive smoke',value:53},
 {zone:2,zoneText:'Demo archive',time:'10:12',point:'L1 S06',type:'HEAT',name:'Archive heat',value:49},
 {zone:4,zoneText:'Demo workshop',time:'10:14',point:'L1 S04',type:'OPT',name:'Workshop smoke',value:57},
];
const techRecords=[
 {zone:7,zoneText:'Demo plant area',time:'10:13',point:'L1 S21',type:'GAS',name:'Demo technical sensor A'},
 {zone:7,zoneText:'Demo plant area',time:'10:14',point:'L1 S22',type:'GAS',name:'Demo technical sensor B'},
];
const multiFault=[{zone:4,zoneText:'Demo workshop',time:'10:15',point:'L1 S04',type:'OPT',name:'Demo point fault',cause:'Device fault',value:31}];
const faultRecords=[
 {zone:2,zoneText:'Demo archive',time:'10:13',point:'L1 S02',type:'OPT',name:'Archive smoke',cause:'Device fault',value:22},
 {...multiFault[0]},
 {zone:2,zoneText:'Demo archive',time:'10:16',point:'L1 S06',type:'HEAT',name:'Archive heat',cause:'Device missing',value:0},
];
const disableRecords=[
 {zone:1,zoneText:'Demo entrance',point:'L1 M09',type:'SDR',name:'Recorded sample sounder',kind:'ALL SOUNDERS',fullOutput:true},
 {zone:2,zoneText:'Demo archive',point:'L1 S02',type:'OPT',name:'Archive smoke',kind:'ALL INPUTS',fullInput:true},
 {zone:2,zoneText:'Demo archive',point:'L1 S06',type:'HEAT',name:'Archive heat',kind:'ALL INPUTS',fullInput:true},
 {zone:4,zoneText:'Demo workshop',point:'L1 S04',type:'OPT',name:'Workshop smoke',kind:'part ZONE · INPUT device'},
];
const testRecords=[
 {zone:2,zoneText:'Demo archive',point:'L1 S02',type:'OPT',name:'Archive smoke',tested:true,value:22},
 {zone:2,zoneText:'Demo archive',point:'L1 S06',type:'HEAT',name:'Archive heat',tested:false,value:24},
 {zone:4,zoneText:'Demo workshop',point:'L1 S04',type:'OPT',name:'Workshop smoke',tested:true,value:31},
 {zone:4,zoneText:'Demo workshop',point:'L1 M01',type:'MCP',name:'Workshop call point',tested:false,value:15},
];
const auxRecords=[
 {zone:0,zoneText:'Demo panel',point:'L1 M30',name:'Demo auxiliary status',kind:'AUX. Input Activated',time:'10:11'},
 {zone:0,zoneText:'Demo panel',point:'L1 M31',name:'Demo indication status',kind:'INDICATION',time:'10:12'},
];
const recordedSets={fire:{fire:fireRecords},prealarm:{prealarm:preRecords},technical:{technical:techRecords},mixed:{fire:fireRecords,fault:multiFault},
 faults:{fault:faultRecords},disabled:{disable:disableRecords},tested:{test:testRecords},autotest:{test:[testRecords[0]]},
 auxiliary:{aux:auxRecords},evacuation:{evacuate:[{zone:0,zoneText:'Demo panel',time:'10:13',name:'Prerecorded status'}]}};
const recorded=s=>recordedSets[s.recordedExample]||null;
const groupsFor=(s,tab)=>((recorded(s)||{})[tab]||[]).reduce((groups,r)=>{
 const group=groups.find(g=>g.zone===r.zone);
 if(group)group.points.push(r);else groups.push({zone:r.zone,text:r.zoneText,time:r.time,points:[r]});return groups;
},[]);
const tabNames={fire:'Fire',technical:'Tech.Alarm',prealarm:'Prealarm',fault:'Fault',disable:'Disable',test:'Test',evacuate:'Evacuate',aux:'Aux',user:'User'};
const tabsFor=s=>[...['fire','technical','prealarm','fault','disable','test','evacuate','aux'].filter(k=>recorded(s)?.[k]),...(s.role==='al1'?[]:['user'])];
const eventView=(s,tab,reset=false)=>({...s,screen:tab==='user'?'user':'recorded-events',eventTab:tab,
 ...(reset?{eventZone:0,eventPoint:0,eventDetail:false,faultRecordIndex:0}:{}),menuIndex:0,reference:false});
const currentGroup=s=>groupsFor(s,s.eventTab)[s.eventZone||0];
const bounded=(v,n)=>Math.max(0,Math.min(n-1,v));
const fireHeader=s=>{
 const list=groupsFor(s,'fire'),selected=bounded(s.eventTab==='fire'?s.eventZone||0:s.fireZone||0,list.length);
 if(!list.length)return [];
 const latest=list.length-1,primary=selected===latest?Math.max(0,latest-1):selected;
 const format=(g,prefix)=>prefix+' Fire ZONE '+g.zone+(g.points.length>1?' (X'+g.points.length+')':'')+' · '+g.time;
 return [format(list[primary],primary===0?'FIRST':(primary+1)+'nd')+' · Total '+list.length,format(list[latest],'LATEST')];
};
const spare={type:0,zone:2,code:'L1 S05',name:'Fictional spare heat',value:24};
const demoTestZones=['2: Archive room','4: Workshop'];
const controlAvailable=(s,k)=>k==='demo-stored-data'||k==='demo-printer-fitted'?s.role!=='al1'&&s.walkZone<0&&!['clock','learn-range','learn-difference','start-test','cancel-test','lamp-test'].includes(s.screen):k==='zones-in-alarm'?!!recorded(s)?.fire:k.startsWith('demo-recorded-')?s.walkZone<0&&!['clock','learn-range','learn-difference','start-test','cancel-test','lamp-test'].includes(s.screen):k==='demo-detector'?s.screen==='walk-status'&&s.walkZone>=0:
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
// 480 original immutable synthetic samples. No polling, recording, limits or hardware.
const archiveGraph=Object.freeze(Array.from({length:480},(_,i)=>Math.round(23+7*Math.sin(i/27)+3*Math.cos(i/8)+((i*17)%9)/3)));
const graphWindows=[480,240,120,60];
const graphPoint=s=>s.storedData&&s.deviceType===0&&devicesFor(s)[s.deviceIndex]?.code==='L1 S02';
const sampleTime=i=>{const m=8*60+Math.floor(i/2);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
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
  return {role,clock:[...draftClock],clockDraft:null,clockCursor:5,clockDigits:'',lampPhase:0,walkZone:-1,walkTested:false,learned:false,sparePresent:false,learnedResult:'',testIndex:0,configIndex:0,loopIndex:0,screen:'status', fault:false, index:0, mode:0, menuIndex:0, logMenuIndex:0, source:'status', deviceType:0, zoneIndex:0, deviceIndex:0, detail:false,storedData:false,printerFitted:false};
}

function eventsFor(state) {
  if(recorded(state)){
    const added=Object.entries(recorded(state)).flatMap(([tab,rs])=>rs.filter(r=>r.time).map(r=>({day:'20-Nov',time:r.time,text:'Recorded '+tabNames[tab]+' · '+r.name,location:r.zoneText+' · '+(r.point||'Demo panel')}))).sort((a,b)=>a.time.localeCompare(b.time));
    return [...fixtures.slice(0,-1),...added.map((r,i)=>({...r,number:92+i}))];
  }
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
const goLog = (s,source) => ({...s,screen:'log',source,index:lastIndex(eventsFor(s)),mode:0,paperStage:null,paperNotice:''});
const prev = (s,screen) => ({...s,screen,detail:false,reference:false,deviceEntry:'',lookupNote:''});

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role&&recorded(state))return eventView({...state,role:role.id,fireZone:0},tabsFor({...state,role:role.id})[0],true);
  if(role&&role.id!==state.role)return {...prev(state,role.id==='al1'?'status':'user'),role:role.id,menuIndex:0,clockDraft:null,clockDigits:''};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-stored-data'){
    if(state.screen==='stored-graph')return {...state,storedData:false,screen:'devices',detail:true,graphEnd:undefined,graphScale:undefined,lookupNote:''};
    return {...state,storedData:!state.storedData,lookupNote:''};
  }
  if(key==='demo-printer-fitted'){
    if(state.screen==='history-paper'||state.paperStage)return {...state,printerFitted:false,screen:'log',index:state.paperSavedIndex??state.index,mode:state.paperSavedMode??state.mode,paperStage:null,paperNotice:''};
    return {...state,printerFitted:!state.printerFitted};
  }
  if(key.startsWith('demo-recorded-')){
    const example=key.slice(14),data=recordedSets[example];
    if(!data)return state;
    const s={...initialState(state.role),learned:state.learned,sparePresent:state.sparePresent,walkZone:state.walkZone,walkTested:state.walkTested,clock:state.clock,recordedExample:example,fireZone:0,storedData:state.storedData,printerFitted:state.printerFitted};
    return eventView(s,tabsFor(s)[0],true);
  }
  if (key === 'demo-fault'||key==='demo-normal') return {...initialState(state.role),fault:key==='demo-fault',
    learned:state.learned,sparePresent:state.sparePresent,walkZone:state.walkZone,walkTested:state.walkTested,clock:state.clock,storedData:state.storedData,printerFitted:state.printerFitted};
  if (key === 'open-log') return recorded(state)?state:goLog(state,'status');
  if(recorded(state)){
    const tabs=tabsFor(state),fire=!!recorded(state).fire;
    if(key==='recorded-fire-idle')return fire&&!(state.screen==='recorded-events'&&state.eventTab==='fire')
      ?eventView({...state,eventZone:state.fireZone||0,eventPoint:0,eventDetail:false},'fire'):state;
    if(key==='zones-in-alarm'&&fire){
      const current=state.screen==='recorded-events'&&state.eventTab==='fire';
      const eventZone=current?((state.eventZone||0)+1)%groupsFor(state,'fire').length:state.fireZone||0;
      return eventView({...state,eventZone,fireZone:eventZone,eventPoint:0,eventDetail:false},'fire');
    }
    if(key==='change-tabs'){
      const next=tabs[(tabs.indexOf(state.eventTab)+1)%tabs.length];
      return eventView({...state,eventZone:next==='fire'?state.fireZone||0:0,eventPoint:0,eventDetail:false,faultRecordIndex:0},next);
    }
    if(state.screen==='recorded-events'){
      const groups=groupsFor(state,state.eventTab),group=currentGroup(state),tab=state.eventTab;
      const delta=key==='older'||key==='left'?-1:1;
      if(tab==='evacuate'||state.recordedExample==='autotest')return state;
      if(tab==='aux'&&(key==='older'||key==='newer')){
        const n=bounded((state.eventPoint||0)+delta,group.points.length);
        return n===(state.eventPoint||0)?state:{...state,eventPoint:n};
      }
      if(tab==='aux')return state;
      if(tab==='fault'){
        const list=recorded(state).fault;
        if(key==='right'){
          if(!state.eventDetail){
            const i=list.findIndex(r=>r.zone===group.zone);
            return {...state,eventDetail:1,faultRecordIndex:Math.max(0,i)};
          }
          const phase=Math.min(3,Number(state.eventDetail)+1);
          return phase===state.eventDetail?state:{...state,eventDetail:phase};
        }
        if(key==='left'){
          if(!state.eventDetail)return state;
          const i=list[state.faultRecordIndex||0],eventZone=groups.findIndex(g=>g.zone===i.zone);
          return {...state,eventDetail:state.eventDetail<=1?false:state.eventDetail-1,eventZone:Math.max(0,eventZone)};
        }
        if(key==='older'||key==='newer'){
          const field=state.eventDetail?'faultRecordIndex':'eventZone',n=bounded((state[field]||0)+delta,state.eventDetail?list.length:groups.length);
          return n===(state[field]||0)?state:{...state,[field]:n};
        }
        return state;
      }
      if(tab==='disable'){
        if(key==='right'&&!state.eventDetail)return {...state,eventDetail:1,eventPoint:0};
        if(key==='left'&&state.eventDetail&&!(state.eventPoint||0))return {...state,eventDetail:false};
        if((key==='right'||key==='left')&&state.eventDetail){
          const n=bounded((state.eventPoint||0)+delta,group.points.length);return n===(state.eventPoint||0)?state:{...state,eventPoint:n};
        }
        if(key==='older'||key==='newer'){
          const n=bounded((state.eventZone||0)+delta,groups.length);return n===(state.eventZone||0)?state:{...state,eventZone:n,eventPoint:0,eventDetail:false};
        }
        return state;
      }
      if(tab==='test'){
        if(key==='right')return state.eventDetail===2?state:{...state,eventDetail:state.eventDetail?2:1};
        if(key==='left')return !state.eventDetail?state:{...state,eventDetail:state.eventDetail===2?1:false,eventPoint:state.eventDetail===2?state.eventPoint:0};
        if(key==='older'||key==='newer'){
          const field=state.eventDetail?'eventPoint':'eventZone',n=bounded((state[field]||0)+delta,state.eventDetail?group.points.length:groups.length);
          return n===(state[field]||0)?state:{...state,[field]:n,...(!state.eventDetail?{eventPoint:0}:{})};
        }
        return state;
      }
      if(key==='left'||key==='right'){
        const n=bounded((state.eventPoint||0)+(key==='left'?-1:1),group?.points.length||1);
        return n===(state.eventPoint||0)?state:{...state,eventPoint:n,eventDetail:false};
      }
      if(key==='newer'||key==='older'){
        if(state.eventTab==='fire'){
          if(state.role==='al1')return state;
          const eventDetail=key==='newer';return eventDetail===state.eventDetail?state:{...state,eventDetail};
        }
        const eventZone=bounded((state.eventZone||0)+(key==='newer'?1:-1),groups.length);
        return eventZone===(state.eventZone||0)?state:{...state,eventZone,eventPoint:0,eventDetail:false};
      }
      return state;
    }
  }
  const screen = state.screen;
  if(screen==='stored-graph'){
    if(key==='back')return {...state,screen:'devices',detail:true,lookupNote:''};
    if(key==='older'||key==='newer'){
      const graphScale=bounded(state.graphScale+(key==='older'?1:-1),graphWindows.length);
      const graphEnd=Math.max(graphWindows[graphScale],state.graphEnd);
      return graphScale===state.graphScale?state:{...state,graphScale,graphEnd};
    }
    if(key==='left'||key==='right'){
      const win=graphWindows[state.graphScale],step=Math.max(1,Math.floor(win/4));
      const graphEnd=Math.max(win,Math.min(archiveGraph.length,state.graphEnd+(key==='left'?-step:step)));
      return graphEnd===state.graphEnd?state:{...state,graphEnd};
    }
    return state;
  }
  if(screen==='history-paper')return key==='back'?{...state,screen:'log',index:state.paperSavedIndex,mode:state.paperSavedMode,paperStage:null,paperNotice:''}:state;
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
    if(screen==='log'&&state.paperStage)return {...state,index:state.paperSavedIndex,mode:state.paperSavedMode,paperStage:null,paperNotice:''};
    if(screen==='user'&&recorded(state))return eventView({...state,eventZone:state.fireZone||0,eventPoint:0,eventDetail:false},tabsFor(state)[0]);
    const parent={user:'status','log-menu':'user',log:state.source,'alarm-count':'user',
      'device-types':'log-menu',zones:'device-types',devices:'zones','test-menu':'user','test-zones':'test-menu',
      'start-test':'test-zones','cancel-test':'test-zones','walk-status':'test-menu',config:'user','loop-config':'config',
      'learn-range':'loop-config','learn-difference':'loop-config','learn-result':'loop-config'}[screen];
    return parent ? prev(state,parent) : state;
  }
  if (screen==='log') {
    if(state.printerFitted&&state.role!=='al1'&&key==='select'){
      if(!state.paperStage)return {...state,paperStage:'start-confirm',paperSavedIndex:state.index,paperSavedMode:state.mode,paperNotice:''};
      if(state.paperStage==='start-confirm')return {...state,paperStage:'pick-end',paperStart:state.index,paperNotice:''};
      if(state.paperStage==='pick-end')return state.index<state.paperStart?{...state,paperNotice:'Choose the same or a later recorded event.'}:{...state,paperStage:'end-confirm',paperNotice:''};
      if(state.paperStage==='end-confirm')return {...state,screen:'history-paper',paperEnd:state.index,paperStage:null,paperNotice:''};
    }
    if(['start-confirm','end-confirm'].includes(state.paperStage))return state;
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
    if(key==='search-mode'&&state.detail&&state.role!=='al1'){
      if(graphPoint(state))return {...state,screen:'stored-graph',graphEnd:archiveGraph.length,graphScale:1,lookupNote:''};
      return {...state,lookupNote:'No prerecorded log for this point. At least 240 stored samples are required.'};
    }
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
  if(recorded(state)&&screen==='user'&&![2,4].includes(i))return {...s,reference:true};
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
      label==='Power'||(label==='Fault'&&(state.fault||!!recorded(state)?.fault))||(label==='Test'&&state.walkZone>=0)||label==='Fire'&&!!recorded(state)?.fire||label==='Pre-alarm'&&!!recorded(state)?.prealarm||label==='Technical alarm'&&!!recorded(state)?.technical||
      label==='Disablement'&&!!recorded(state)?.disable||label==='Sounder fault/disabled'&&!!recorded(state)?.disable?.some(r=>r.fullOutput)||
      label==='Test'&&!!recorded(state)?.test,
    ...(state.screen!=='lamp-test'&&(label==='Fault'&&(state.fault||recorded(state)?.fault)||label==='Fire'&&recorded(state)?.fire||label==='Pre-alarm'&&recorded(state)?.prealarm||label==='Technical alarm'&&recorded(state)?.technical)?{pattern:'flashing'}:{})}));
  const [clockDay,clockMonth,clockYear,clockHour,clockMinute]=state.clock.map(digitsFor);
  const base={indicators,clockText:`${clockDay}/${clockMonth}/${clockYear} · ${clockHour}:${clockMinute}`,footer:state.screen==='status'?(state.fault?'Fault':'Status: NORMAL'):state.role==='al3'?'Service':'User'};
  if(recorded(state)){
    base.eventTabs=tabsFor(state).map(k=>({id:k,label:tabNames[k],selected:k===state.eventTab}));
    if(recorded(state).fire)base.pinnedFire=fireHeader(state);
    base.fireIdle=!!recorded(state).fire&&!(state.screen==='recorded-events'&&state.eventTab==='fire');
  }
  const screen=state.screen;
  if(screen==='recorded-events'){
    const tab=state.eventTab,groups=groupsFor(state,tab),group=currentGroup(state),point=group.points[state.eventPoint||0];
    const suffix=group.points.length>1?' (X'+group.points.length+')':'';
    const count=groups.reduce((n,g)=>n+g.points.length,0);
    if(tab==='fault'){
      const list=recorded(state).fault,r=list[state.faultRecordIndex||0];
      const rows=state.eventDetail?['Faults: ZONES '+groups.length+'; EVENTS '+count,'Fault Event: Zone '+r.zone+' · '+r.time,'Location: Demo panel',r.zoneText,
        state.eventDetail===1?r.name:state.eventDetail===2?r.cause:r.point+' · '+r.type+' · '+r.value+'%']:
        ['Faults: ZONES '+groups.length+'; EVENTS '+count,'Fault: Zone '+group.zone,'Location: Demo panel',group.text,'▶ Existing event records'];
      return {...base,title:'Current fault',lines:rows,rows,selectedRow:1,note:'Recorded faults by zone, or chronological event description, fault and address. No real diagnostic or repair.'};
    }
    if(tab==='disable'){
      const fullInput=groups.filter(g=>g.points.every(p=>p.fullInput)).length,fullOutput=groups.filter(g=>g.points.some(p=>p.fullOutput)).length;
      const rows=['DEVICES '+count+'; ZONES: Input '+fullInput+' Output '+fullOutput,'ZONE '+group.zone+' · '+group.points[0].kind,'Location: Demo panel',group.text+' · ('+group.points.length+')',
        state.eventDetail?point.point+' · '+point.name+' · '+point.type:'▶ Existing device details'];
      return {...base,title:'Disablement records',lines:rows,rows,selectedRow:1,note:'Prerecorded full/partial input and output statuses. The count includes only fully unavailable input zones; no changes or enabling/disabling.'};
    }
    if(tab==='test'){
      if(state.recordedExample==='autotest'){
        const rows=['Weekly automatic test in progress','Currently being tested: '+point.point,point.name,'Zone '+point.zone+' · '+point.type+' · '+point.value+'%'];
        return {...base,title:'Recorded automatic test',lines:rows,rows,selectedRow:1,note:'Archived screen recognition only. No test is started, no timer or detector action.'};
      }
      const done=group.points.filter(p=>p.tested).length;
      const rows=[groups.length+' ZONES IN TEST','ZONE '+group.zone+' IN TEST','Inputs: Tested '+done+'; Not Tested '+(group.points.length-done),'Location: Demo panel · '+group.text,
        state.eventDetail===2?point.point+' · '+point.type+' · '+point.value+'%':state.eventDetail?(point.tested?'TESTED · ':'NOT TESTED · ')+point.point+' · '+point.name:'▶ Existing device records'];
      return {...base,title:'Test status records',lines:rows,rows,selectedRow:state.eventDetail?4:1,note:'Recorded multi-zone test summary and per-point status only; tested counts do not remove zones and no new test action.'};
    }
    if(tab==='aux'){
      const rows=[point.kind+' · '+point.time,'Location: Demo panel',point.point+' · '+point.name];
      return {...base,title:'Auxiliary event record',lines:rows,rows,selectedRow:0,note:'Recorded non-alarm input/indication status only. No real action or change.'};
    }
    if(tab==='evacuate'){
      const rows=['EVACUATE initiated · '+point.time,'Location: Demo panel'];
      return {...base,title:'Recorded evacuation indication',lines:rows,rows,selectedRow:0,note:'Pre-recorded display recognition only. No evacuation is triggered, output controlled, or sound played.'};
    }
    const eventRows=tab==='fire'?[...fireHeader(state),
      ...(state.eventDetail?[group.text,'Recorded at '+point.time+' · Sample value '+point.value+'%']:['Location: Demo panel · '+point.point,group.text,point.name+' · '+point.type])]:
      [tabNames[tab]+': ZONES '+groups.length+'; Events '+count,'ZONE '+group.zone+suffix+' · '+group.time,'Location: Demo panel · '+point.point,group.text,point.name+' · '+point.type+(tab==='prealarm'?' · '+point.value+'%':'')];
    return {...base,pinnedFire:tab==='fire'?null:base.pinnedFire,title:tab==='fire'?'Fire alarm':tab==='technical'?'Technical alarm':'Current '+tab,
      lines:eventRows,rows:eventRows,selectedRow:tab==='fire'?(state.eventZone===groups.length-1?1:0):1,
      note:tab==='fire'?'Existing recorded fire only. ZONES IN ALARM browses zones; left/right browse points. No alarm-related control actions are enabled.':tab==='technical'?'Recorded technical-alarm indication; distinct from FIRE, no zone lamp or actual gas/equipment action.':'Recorded example only; arrows browse the existing points without changes.'};
  }
  if(screen==='stored-graph'){
    const win=graphWindows[state.graphScale],end=state.graphEnd,start=end-win,values=archiveGraph.slice(start,end);
    return {...base,title:'Analog Graphical Display',lines:['L1 S02 · Archive smoke','Recorded '+values.length+' / '+archiveGraph.length+' fictional samples',
      sampleTime(start)+' – '+sampleTime(end)+' · ◀▶ Scan ▲▼ Zoom'],graph:{values,start,end,window:win},
      note:'Pre-recorded original sample only. The solid/dotted reference markings are symbolic; no real threshold, limits, polling, diagnosis, logging configuration or printer action.'};
  }
  if(screen==='history-paper'){
    const list=eventsFor(state).slice(state.paperStart,state.paperEnd+1);
    return {...base,title:'Event History · local paper preview',lines:list.map(r=>String(r.number).padStart(5,'0')+' '+r.day+' '+r.time+' · '+r.text),
      paperRows:list,note:'Fictional selected history range. Original event numbers retained. Nothing printed, exported, transmitted or cleared. Back returns to the original record.'};
  }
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
        device&&state.detail?deviceTypes[device.type]+' · '+device.value+'% · Demo reading'+(graphPoint(state)?' · Data Log: 480 prerecorded samples · * Graph':''):'',
      note:screen==='loop-config'?'Spare '+(state.sparePresent?'fitted':'not fitted')+'. Fit or remove only the fictional spare using the demo button. Learn Devices on Loops compares the one sample address.':
        screen==='learn-difference'?(state.reference?'This action is not applicable to the current fictional difference.':state.sparePresent?'Demo spare found; no configured record. ACCEPT records it or LEAVE UNCHANGED leaves the slot empty.':'Configured demo spare is missing. DELETE removes its record; LEAVE UNCHANGED retains it.'):
      state.reference?'Recognise this menu label; the operation is not simulated.':
        state.screen==='devices'?(state.lookupNote||'Use arrows or a sample loop digit and two point digits. ▶ reads the example value, ◀ returns. Nothing is written or logged.'):
        '▲/▼ highlight a row. ✓ or * selects it; numbered choices can be opened directly. × goes back.'};
  }
  if (state.screen==='alarm-count') return {...base,title:'Alarm count',lines:['ALARM COUNT = '+(recorded(state)?.fire?'0001':'0000')],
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
    lines:[parts.join('   '),text,location,...(state.paperStage?[state.paperNotice||({ 'start-confirm':'Start local preview from this point (✓/×)?','pick-end':'Choose last event for local preview · ✓','end-confirm':'Preview up to this point (✓/×)?' })[state.paperStage]]:[])],
    note:state.paperStage?'Fictional optional paper preview only; no actual printing. Cancel restores original selection.':state.printerFitted?'Recorded history browsing. ✓ starts the optional local paper preview. No printer output.':'▲ shows earlier entries; ▼ shows later entries. * changes search field. × goes back. Printing is not simulated.'};
}

// Native readout guides. Existing role/snapshot stays selected; no guide
// loads a fixture, enters an access code or changes protection.
function guideRoutes(s){
 const example=s.recordedExample,op=s.role!=='al1',fire=example==='fire'||example==='mixed';
 if(s.walkZone>=0||['clock','learn-range','learn-difference','start-test','cancel-test'].includes(s.screen))return [];
 const userPath=op?(example?Array(tabsFor(s).length-1).fill('change-tabs').join(' '):'change-tabs'):null;
 const logPath=userPath?userPath+' digit-3 digit-3':null;
 const devicePath=userPath?userPath+' digit-3 digit-1 digit-1 select right':null;
 return [
  !example&&op?['Find the zone walk test','change-tabs digit-1 digit-1','test zones detector','test-zones']:null,
  logPath?['Read the event log',logPath,'events history faults','log']:null,
  !example&&op?['Run the lamp test','change-tabs digit-1 digit-3','lights LEDs indicators','lamp-test']:null,
  userPath?['Read the fictional alarm count',userPath+' digit-5','alarm counter total','alarm-count']:null,
  devicePath?['Read a fictional device record',devicePath,'device address analogue readout','devices']:null,
  devicePath&&s.storedData?['Inspect the prerecorded analogue graph',devicePath+' search-mode','data history graph sensor analogue','stored-graph']:null,
  devicePath&&s.storedData?['Scan and zoom the prerecorded graph',devicePath+' search-mode left older','graph history earlier zoom','stored-graph']:null,
  logPath&&s.printerFitted?['Preview a fictional history range on paper',logPath+' older select select newer select select','record history local paper preview','history-paper']:null,
  fire?['Browse latest recorded fire zone','zones-in-alarm zones-in-alarm','fire latest zone','recorded-events']:null,
  fire?['Read second point in first recorded fire zone','right','fire first zone second point','recorded-events']:null,
  fire&&op?['Read fictional fire point sample value','newer','fire point readout sample detail','recorded-events']:null,
  example==='mixed'?['View recorded fault tab with fire header','change-tabs','fire fault priority tabs','recorded-events']:null,
  example==='mixed'?['Read mixed recorded fault point detail','change-tabs right right right','fire fault point detail','recorded-events']:null,
  example==='prealarm'?['Read second recorded pre-alarm point','right','prealarm detector point','recorded-events']:null,
  example==='prealarm'?['Browse next recorded pre-alarm zone','newer','prealarm zone list','recorded-events']:null,
  example==='technical'?['Browse second technical-alarm record','right','technical alarm gas recorded point','recorded-events']:null,
  example==='faults'?['Read first recorded fault address','right right right','fault detail point address','recorded-events']:null,
  example==='disabled'?['Read second existing unavailable input point','newer right right','disablement existing input address','recorded-events']:null,
  example==='tested'?['Read pending recorded test point','right newer','test not tested point','recorded-events']:null,
  example==='auxiliary'?['Read second auxiliary indication','newer','auxiliary indication input record','recorded-events']:null,
 ];
}
function guideInitialState(s){
 const base={...initialState(s.role),fault:s.fault,clock:s.clock,learned:s.learned,sparePresent:s.sparePresent,
   storedData:s.storedData,printerFitted:s.printerFitted,walkZone:s.walkZone,walkTested:s.walkTested};
 if(!s.recordedExample)return base;
 const r={...base,recordedExample:s.recordedExample,fireZone:0};
 return eventView(r,tabsFor(r)[0],true);
}
const guidePosition=s=>[s.fault,s.recordedExample,s.eventTab,s.eventZone,s.eventPoint,s.eventDetail,s.faultRecordIndex,s.fireZone,
 s.menuIndex,s.logMenuIndex,s.deviceType,s.zoneIndex,s.deviceIndex,s.detail,s.deviceEntry||'',s.testIndex,s.walkZone,
 s.screen==='stored-graph'?s.graphScale:null,s.screen==='stored-graph'?s.graphEnd:null,s.storedData,s.printerFitted,s.paperStage||null,
 s.paperStage||s.screen==='history-paper'?s.paperStart:null,s.screen==='history-paper'?s.paperEnd:null];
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
  sources:[{title:'NOTIFIER ID3000 exact UK Issue 3 operator manual (manufacturer mirror)',url:'https://www.notifier.nl/docs/notifierfiresystems/nl/m/997-505-000-3%20ID3000%20Operating%20manual.pdf'},{title:'NOTIFIER ID3000 Series Panel Configuration Manual · 997-506-000-3 Issue 3',url:'https://www.notifier.nl/docs/notifierfiresystems/nl/m/997-506-000-3%20ID3000%20Configuration.pdf'}],
  roles,controlAvailable,guideRoutes,guideInitialState,guidePosition,
  controls:[
    {id:'demo-detector',label:'Trigger fictional detector',demo:true},
    {id:'demo-spare',label:'Fit / remove the fictional spare',demo:true},
    {id:'change-tabs',label:'Change tabs'},
    {id:'zones-in-alarm',label:'Zones in alarm'},
    {id:'demo-recorded-fire',label:'Load recorded multi-zone fire',demo:true},
    {id:'demo-recorded-prealarm',label:'Load recorded pre-alarm',demo:true},
    {id:'demo-recorded-technical',label:'Load recorded technical alarm',demo:true},
    {id:'demo-recorded-mixed',label:'Compare recorded fire and fault tabs',demo:true},
    {id:'demo-recorded-faults',label:'Compare recorded faults by zone or event',demo:true},
    {id:'demo-recorded-disabled',label:'Load existing disablement records',demo:true},
    {id:'demo-recorded-tested',label:'Load prerecorded walk test records',demo:true},
    {id:'demo-recorded-autotest',label:'View recorded automatic test status',demo:true},
    {id:'demo-recorded-auxiliary',label:'View recorded auxiliary status',demo:true},
    {id:'demo-recorded-evacuation',label:'View recorded evacuation display',demo:true},
    {id:'demo-stored-data',label:'Toggle prerecorded analogue samples (L1 S02)',demo:true},
    {id:'demo-printer-fitted',label:'Toggle fictional fitted printer',demo:true},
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
    {mapNode:'device-stored-log',label:'Recognise stored analogue sample history',description:'Load the optional prerecorded data sample for fictional L1 S02. In the existing Log/display device data path choose the record and view its data. No capture or logging setup.',pdfPage:56},
    {mapNode:'device-data-graph',label:'Inspect the prerecorded analogue graph',description:'With that optional pre-recorded history, open the selected device readout and press * to view the static example graph. Left/right scan the stored window, up/down zoom; cancel returns to the same device.',pdfPage:56},
    {mapNode:'reprint',label:'Preview a fictional history range on paper',description:'Choose the optional fictional printer and display a recorded history entry. Select the start and end using the actual confirmation screens; the chosen sample rows are shown locally only. No printing or export.',pdfPage:59},
    {mapNode:'fault-zone-event',label:'Compare existing faults by zone and event',description:'Load the prerecorded fault example and browse zones or chronological event detail. Right/Left switch from zones to the particular recorded event and back. No repair or control.',pdfPage:29},
    {mapNode:'active-disable',label:'Read existing full and partial unavailable zones',description:'Load the prerecorded disablement example; inspect existing full/partial input and output group records and the assigned points. No enable/disable action.',pdfPage:30},
    {mapNode:'active-test',label:'Read existing zone and point test records',description:'Load the prerecorded multi-zone test example. Browse each recorded zone and its point-level tested/not-tested status. No test is started or ended.',pdfPage:31},
    {mapNode:'active-auto-test',label:'Recognise recorded automatic test display',description:'View the separate prerecorded automatic-test status, not a test start function. No actual timing or action.',pdfPage:32},
    {mapNode:'active-aux',label:'Inspect recorded auxiliary indications',description:'Load the separate prerecorded non-alarm auxiliary status sample and browse records in chronological order.',pdfPage:32},
    {mapNode:'active-evacuate',label:'Recognise a recorded evacuation display',description:'View the separate prerecorded notification of a prior evacuation state. No alarm or evacuation is initiated by the display.',pdfPage:32},
    {mapNode:'active-fire',label:'Read first and latest recorded fire zones',description:'Load the separate prerecorded multi-zone example. ZONES IN ALARM browses the existing zones; left and right inspect points. Authorised fictional roles can view the recorded sample value only.',pdfPage:27},
    {mapNode:'active-prealarm',label:'Read recorded pre-alarm points',description:'Load the separate prerecorded pre-alarm example. Browse existing zones and points using the arrows; no alarm action.',pdfPage:28},
    {mapNode:'active-technical',label:'Recognise Technical Alarm separately',description:'Load the prerecorded technical alarm example. Inspect its distinct status tab and lamp, not a common fire or zonal alarm. No physical equipment response.',pdfPage:28},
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
