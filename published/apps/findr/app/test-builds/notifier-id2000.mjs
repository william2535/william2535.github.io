// NOTIFIER ID2000 Series Operating Manual, 997-434-000-4 Issue 4 (May 2010).
// All timestamps and event/location descriptions belong to a fictional training site.
const demoDays = ['16-Nov','17-Nov','18-Nov','19-Nov','20-Nov'];
const events = [
  {day:0, hour:8, minute:10, description:'System normal', location:'Demo panel'},
  {day:0, hour:14, minute:20, description:'Point fault', location:'Demo office · Zone 2'},
  {day:2, hour:10, minute:47, description:'Point fault cleared', location:'Demo office · Zone 2'},
  {day:2, hour:11, minute:5, description:'System normal', location:'Demo panel'},
  {day:4, hour:9, minute:12, description:'Point fault', location:'Demo workshop · Zone 4'},
];

const today = demoDays.length - 1;
const hourNow = 12;
const cap = (value, high) => Math.min(high,Math.max(0,value));
const hh = n => String(n).padStart(2,'0');
const eventTime = event => event.day*24*60+event.hour*60+event.minute;
const log = state => state.fault ? events : events.slice(0,-1);

// Issue 4 §4.11. Local display clock only. The archived training period stays fixed.
const clockFields=['day','month','year','hour','minute','second'];
const monthNames='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const sampleClock=Object.freeze({day:20,month:11,year:2026,hour:12,minute:0,second:0});
const displayClock=c=>[hh(c.day),monthNames[c.month-1],hh(c.year%100),hh(c.hour),hh(c.minute),hh(c.second)];
function adjustClock(c,field,delta){
  const lastDay=d=>new Date(Date.UTC(d.year,d.month,0)).getUTCDate();
  const [min,max]=({day:[1,lastDay(c)],month:[1,12],year:[2000,2099],hour:[0,23],minute:[0,59],second:[0,59]})[field];
  const value=c[field]+delta;
  const result={...c,[field]:value<min?max:value>max?min:value};
  result.day=Math.min(lastDay(result),result.day);
  return result;
}
function clockKey(s,key){
  if(key==='back')return statusAgain(s);
  if(key==='select')return {...statusAgain(s),clock:s.clockDraft};
  if(key==='left'||key==='right')return {...s,clockField:cap(s.clockField+(key==='left'?-1:1),clockFields.length-1)};
  if(key==='up'||key==='down')return {...s,clockDraft:adjustClock(s.clockDraft,clockFields[s.clockField],key==='up'?1:-1)};
  return s;
}
const startClock=s=>({...s,screen:'clock',clockField:clockFields.length-1,clockDraft:{...s.clock}});
const intervals=['Off','Daily','Weekly'];
const printModes=['Normal','Hold','Disable'];
// The order within this nine-row sequence is illustrative for the 16-zone UK face.
const lampRows=[
  Array.from({length:6},(_,i)=>'Control '+i),
  ['Fire',...Array.from({length:16},(_,i)=>'Zone '+(i+1)+' fire')],
  ['Fault',...Array.from({length:16},(_,i)=>'Zone '+(i+1)+' fault / disable / test')],
  ['Disablement','Pre-Alarm','Remote Output Disabled'],['Test','Sounders Disabled','Remote Output Fault'],
  ['Earth Fault','Sounder Fault','Remote Output Operated'],['Power Supply Fault','Delay Active'],
  ['System Fault','Day Mode'],['Power']
];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const controlAvailable=(s,key)=>key==='demo-auto-schedule'?s.role==='al2'&&!s.walkZone&&!s.autoRunning:
  key==='demo-auto-finish'?s.role==='al2'&&s.autoRunning:
  key==='left'||key==='right'?s.screen==='clock':
  key==='demo-detector'?s.screen==='walk-active'&&s.walkZone>0:
  key==='demo-printer-fitted'?s.role==='al2'&&!s.walkZone:
  s.role==='al1'?!['open-menu','open-log'].includes(key):true;
const choices = {
  test:[['0','Zone'],['1','Output'],['2','Lamps']],
  menu:[['0','Test'],['1','Dis/Enable'],['2','Log/Display'],['3','Set Clock'],['4','Configure'],['5','Alarm Count'],['6','Time of Day Override'],['7','Language']],
  display:[['0','Devices'],['1','Events'],['2','Printer Control']],
  devices:[['0','Display'],['1','Full Printer Dump']],
  type:[['0','Sensor'],['1','Module']],
};
const optionsFor=s=>s.screen==='test'&&s.schedule&&s.role==='al2'
  ?[...choices.test,['3',intervals[s.schedule]+' automatic test NOW']]:choices[s.screen];
const samples = {
  Sensor:[{id:3,zone:1,type:'Smoke',location:'Demo reception',value:24},{id:12,zone:2,type:'Heat',location:'Demo office',value:31}],
  Module:[{id:8,zone:2,type:'Monitor',location:'Demo office',value:19},{id:21,zone:4,type:'Monitor',location:'Demo workshop',value:23}],
};
const points = state => samples[state.kind].filter(p=>!state.zone || p.zone===state.zone);
const reportRows = state => (samples[state.kind]||[])
  .filter(p=>!state.zone||p.zone===state.zone)
  .filter(p=>!state.threshold||p.value>state.threshold)
  .map(p=>({...p,recordStatus:state.fault&&state.kind==='Module'&&p.id===21?'Point fault (recorded)':p.id===12?'DISABLED (archived sample)':'Normal'}))
  .filter(p=>!state.disabledOnly||p.recordStatus.startsWith('DISABLED'));
// §4.10.4. Hold keeps copies of sample rows. Disable discards print data only.
// A release is a FINDR preview with no printer, file, or change to archived history.
function offerPaper(state){
  if(!state.printerMode)return state;
  const event=state.screen==='event-paper';
  const rows=event?eventPaperRows(state):reportRows(state);
  const held=state.printerMode===1?[...state.held,...rows.map(row=>({row,kind:event?'Event':state.kind}))]:[];
  return {...state,screen:'paper-notice',returnToEvent:event,held};
}
const paperPreview = state => offerPaper({...state,screen:'device-paper',paperCursor:0,input:''});
const historyPreview = (state,end) => {
  const records=log(state).map((event,i)=>({...event,sequence:96+i}));
  const list=records.slice(state.paperStart).filter(event=>eventTime(event)<end);
  if(!list.length)return {...state,screen:'paper-end-time',paperNotice:'Choose a time after the first selected event.'};
  return offerPaper({...state,screen:'event-paper',paperCursor:0,paperEnd:end,paperNotice:''});
};
const eventPaperRows = state => log(state).map((event,i)=>({...event,sequence:96+i}))
  .slice(state.paperStart).filter(event=>eventTime(event)<state.paperEnd);
const cancelPaper = state => ({...state,screen:'log',cursor:state.paperStart,paperNotice:'',searchChanged:false});
const statusAgain = s => ({...initialState(s.role),fault:s.fault,walkZone:s.walkZone,walkTested:s.walkTested,
  printerFitted:s.printerFitted,printerMode:s.printerMode,held:s.held,clock:s.clock,schedule:s.schedule,autoRunning:s.autoRunning});
function initialState(role='al2') {
  return {role,walkZone:0,walkPick:0,walkTested:false,screen:'status',fault:false,cursor:0,day:today,hour:hourNow,printerFitted:false,printerMode:0,held:[],clock:sampleClock,schedule:0,autoRunning:false,reportMode:null,input:''};
}

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al1'?'status':role.id==='al2'?'menu':'service-ref',pick:role.id==='al2'?0:2,reportMode:null};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-normal'||key==='demo-fault')return {...statusAgain(state),fault:key==='demo-fault'};
  if(key==='demo-auto-schedule')return {...statusAgain(state),schedule:(state.schedule+1)%intervals.length};
  if(key==='demo-auto-finish')return {...statusAgain(state),autoRunning:false};
  if(key==='demo-printer-fitted')return {...statusAgain(state),printerFitted:!state.printerFitted,printerMode:0,held:[]};
  if(state.screen==='lamp-test'){
    if(key==='tick-lamp')return state.frame===lampRows.length-1?statusAgain(state):{...state,frame:state.frame+1};
    return state;
  }
  if(state.screen==='clock')return clockKey(state,key);
  if (key === 'open-menu') return {...state,screen:'menu',pick:2,reportMode:null};
  const digit = /^digit-([0-9])$/.exec(key)?.[1];
  if(state.screen==='status'&&state.role==='al1')return state;
  if(state.screen==='service-ref'&&key==='back')return {...state,role:'al2',screen:'menu',pick:2};
  if(state.screen==='auto-confirm'){
    if(key==='back')return {...state,screen:'test',pick:3};
    if(key==='select')return {...statusAgain(state),autoRunning:true};
    return state;
  }
  if(state.screen==='printer-control'){
    if(key==='back')return {...state,screen:'display',pick:2};
    if(!['0','1','2'].includes(digit))return state;
    const mode=Number(digit);
    if(mode===0&&state.held.length)return {...statusAgain(state),screen:'held-paper',released:state.held,held:[],printerMode:0,paperCursor:0};
    return {...statusAgain(state),printerMode:mode,held:mode===1?state.held:[]};
  }
  if(state.screen==='paper-notice')return key==='back'?(state.returnToEvent?cancelPaper(state):statusAgain(state)):state;
  if(state.screen==='held-paper'){
    if(key==='back')return statusAgain(state);
    return key==='up'||key==='down'?{...state,paperCursor:cap(state.paperCursor+(key==='up'?1:-1),state.released.length-1)}:state;
  }
  if(state.screen==='walk-entry'){
    if(digit)return {...state,input:(state.input+digit).slice(0,2)};
    if(key==='back')return {...state,screen:'test',pick:0};
    if(key==='select'&&[1,2,3,4].includes(Number(state.input)))return {...state,screen:'walk-confirm',walkPick:Number(state.input)};
    return state;
  }
  if(state.screen==='walk-confirm'){
    if(key==='back')return {...state,screen:'walk-entry'};
    if(key==='select')return {...state,screen:'walk-active',walkZone:state.walkPick,walkTested:false,autoRunning:false};
  }
  if(state.screen==='walk-active'){
    if(key==='back')return {...state,screen:'menu',pick:0};
    if(key==='demo-detector')return {...state,walkTested:true};
    return state;
  }
  if(state.screen==='walk-cancel'){
    if(key==='back')return {...state,screen:'walk-active'};
    if(key==='select')return {...statusAgain(state),walkZone:0,walkTested:false};
  }
  const options=optionsFor(state);
  if (options) {
    if(key==='up'||key==='down') return {...state,pick:cap((state.pick||0)+(key==='up'?-1:1),options.length-1)};
    const selected=digit ?? (key==='select'?options[state.pick||0][0]:null);
    if(key==='back') return state.screen==='menu'?statusAgain(state):{...state,screen:({test:'menu',display:'menu',devices:'display',type:'devices'})[state.screen],pick:({display:2})[state.screen]||0};
    if(state.role==='al2'){
      if(state.screen==='menu'&&selected==='3')return startClock(state);
      if(state.screen==='test'&&selected==='2')return {...state,screen:'lamp-test',frame:0};
      if(state.screen==='test'&&selected==='3'&&state.schedule&&!state.autoRunning&&!state.walkZone)return {...state,screen:'auto-confirm'};
      if(state.screen==='display'&&selected==='2'&&state.printerFitted)return {...state,screen:'printer-control'};
    }
    const next=({menu:{0:'test',2:'display',5:'counter'},test:{0:state.walkZone?'walk-cancel':'walk-entry'},display:{0:'devices',1:'log'},devices:{0:'type',...(state.printerFitted&&state.role==='al2'?{1:'type'}:{})},type:{0:'zone',1:'zone'}})[state.screen][selected];
    if(next) return {...state,screen:next,pick:0,cursor:next==='log'?log(state).length-1:0,input:'',
      kind:state.screen==='type'?(selected==='0'?'Sensor':'Module'):state.kind,
      ...(state.screen==='devices'?{reportMode:selected==='1'?'device-paper':null,threshold:0,disabledOnly:false}:{}),
      ...(next==='log'?{paperStart:null,searchChanged:false}: {})};
    const index=options.findIndex(([id])=>id===selected);
    return index<0?state:{...state,pick:index};
  }
  if(state.screen==='status'&&state.role==='al2'&&digit==='0')return {...state,screen:'test',pick:0};
  if(state.screen==='status'&&state.role==='al2'&&digit==='3')return startClock(state);
  if(state.screen==='status'&&digit==='2') return {...state,screen:'display',pick:0,reportMode:null};
  if(state.screen==='status'&&digit==='5') return {...state,screen:'counter'};
  if(state.screen==='status'&&(key==='select'||key==='back')) return {...state,screen:'menu',pick:2};
  if(state.screen==='counter') return key==='back'||key==='select'?statusAgain(state):state;
  if(state.screen==='zone'){
    if(digit) return {...state,input:(state.input+digit).slice(0,2)};
    if(key==='back') return state.reportMode?statusAgain(state):{...state,screen:'type',pick:0};
    if(key==='select'){
      if(state.reportMode==='device-paper'){
        const zone=Number(state.input);
        return zone?paperPreview({...state,zone,threshold:0,disabledOnly:false}):{...state,screen:'report-threshold',zone:0,input:'',threshold:0,disabledOnly:false};
      }
      return {...state,screen:'point',zone:Number(state.input),cursor:-1,input:''};
    }
    return state;
  }
  // Section 4.10.2, physical PDF pp.37–38: read-only local paper preview,
  // never a printer job or a change to a device's existing record.
  if(state.screen==='report-threshold'){
    if(key==='back')return statusAgain(state);
    if(digit)return {...state,input:(state.input+digit).slice(0,3)};
    if(key==='select'){
      const threshold=Number(state.input);
      return threshold?paperPreview({...state,threshold}):{...state,screen:'report-disabled-filter',threshold:0,input:''};
    }
    return state;
  }
  if(state.screen==='report-disabled-filter'){
    if(key==='back')return statusAgain(state);
    if(digit==='0'||digit==='1')return paperPreview({...state,disabledOnly:digit==='1'});
    return state;
  }
  if(state.screen==='device-paper'||state.screen==='event-paper'){
    if(key==='back')return state.screen==='event-paper'?cancelPaper(state):statusAgain(state);
    const length=state.screen==='device-paper'?reportRows(state).length:eventPaperRows(state).length;
    if((key==='up'||key==='down')&&length)return {...state,paperCursor:cap(state.paperCursor+(key==='up'?1:-1),length-1)};
    return state;
  }
  if(['point','location','reading'].includes(state.screen)){
    const list=points(state);
    if(key==='back') return statusAgain(state);
    if(!list.length) return state;
    if(state.screen==='point'&&digit) return {...state,input:(state.input+digit).slice(0,3)};
    if(key==='up'||key==='down') return {...state,screen:state.screen==='reading'?'reading':'point',input:'',
      cursor:state.cursor<0?0:cap(state.cursor+(key==='up'?1:-1),list.length-1)};
    if(key==='select'&&state.screen==='point'&&state.input){
      const n=Number(state.input);
      const closest=list.reduce((best,item,i)=>Math.abs(item.id-n)<Math.abs(list[best].id-n)?i:best,0);
      return {...state,cursor:closest,input:''};
    }
    if(key==='select'&&state.screen==='point') return {...state,screen:'location',cursor:Math.max(0,state.cursor)};
    if(key==='select'&&state.screen==='location') return {...state,screen:'reading'};
    return state;
  }
  // FINDR can also open the sample log directly. No credential entry is simulated.
  if (key === 'open-log') return {...state,screen:'log',cursor:log(state).length-1,reportMode:null,paperStart:null,searchChanged:false};
  if (state.screen === 'status') return state;

  // Section 4.10.3, pp.39–40: selecting a date/time and optionally
  // previewing an existing part of the log if a fictional printer is fitted.
  if(['paper-start-confirm','paper-end-date','paper-end-time'].includes(state.screen)){
    if(key==='back')return cancelPaper(state);
    if(key==='select'){
      if(state.screen==='paper-start-confirm')return {...state,screen:'paper-end-date',day:today,hour:hourNow,paperNotice:''};
      if(state.screen==='paper-end-date')return {...state,screen:'paper-end-time'};
      return historyPreview(state,(state.day*24+state.hour)*60);
    }
    if((key==='up'||key==='down')&&state.screen!=='paper-start-confirm'){
      const delta=key==='up'?1:-1;
      if(state.screen==='paper-end-date')return {...state,day:cap(state.day+delta,today),paperNotice:''};
      return {...state,hour:cap(state.hour+delta,state.day===today?hourNow:23),paperNotice:''};
    }
    return state;
  }
  if (key === 'back') {
    return state.screen==='log'?statusAgain(state):{...state,screen:'log',searchChanged:false,paperStart:null};
  }

  if (key === 'select') {
    if (state.screen === 'log') return {...state,screen:'date',day:today,hour:hourNow,searchChanged:false,paperStart:state.cursor};
    if (state.screen === 'date') return {...state,screen:'time'};
    if (state.screen === 'time') {
      if(state.printerFitted&&state.role==='al2'&&!state.searchChanged&&state.paperStart>=0)
        return {...state,screen:'paper-start-confirm',cursor:state.paperStart};
      const cursor = log(state).findIndex(event=>eventTime(event) > (state.day*24+state.hour)*60);
      return {...state,screen:'log',cursor,paperStart:null,searchChanged:false};
    }
  }

  if (key !== 'up' && key !== 'down') return state;
  const delta = key === 'up' ? 1 : -1;
  if (state.screen === 'date') {
    const day=cap(state.day+delta,today);return {...state,day,searchChanged:state.searchChanged||day!==state.day};
  }
  if (state.screen === 'time') {
    const hour=cap(state.hour+delta,state.day===today?hourNow:23);return {...state,hour,searchChanged:state.searchChanged||hour!==state.hour};
  }
  if (state.screen === 'log') {
    const last = log(state).length-1;
    return {...state,cursor:state.cursor === -1
      ? (delta < 0 ? last : -1)
      : cap(state.cursor+delta,last)};
  }

  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'amber'},
    {label:'Zone 4 fault / disable / test',active:state.fault||state.walkZone===4,color:'amber'},
    ...Array.from({length:3},(_,i)=>({label:'Zone '+(i+1)+' fault / disable / test',active:state.walkZone===i+1,color:'amber'})),
    {label:'Fire',active:false},
    {label:'Test',active:state.walkZone>0,color:'amber'},
  ];

  if(state.screen==='lamp-test'){
    const width=10,step=state.frame<=4?state.frame:state.frame-4,count=Math.floor(width*step/4);
    const outer=state.frame<=4?'█':' ',inner=state.frame<=4?' ':'█';
    const bar=outer.repeat(count)+inner.repeat((width-count)*2)+outer.repeat(count);
    return {title:'Lamp and display test',lampFrame:state.frame,indicators:lampRows[state.frame].map(label=>({label,active:true,color:label==='Power'?'green':/fire/i.test(label)?'red':'amber'})),
      lines:state.frame?[bar,bar]:['NOTIFIER ID2000','Panel DEMO · Loop PCB DEMO'],
      note:'Silent visual exercise. Rows and LCD bars advance automatically. Timing, row order and version text are illustrative.'};
  }
  if(state.screen==='auto-confirm')return {title:'Automatic sensor test',indicators,
    lines:[intervals[state.schedule]+' automatic test NOW','Confirm (✓/X)?'],selectedRow:1,current:'Confirm or cancel the sample test',
    note:'Silent example. A confirmed zone walk test cancels the automatic test in this configuration.'};
  if(state.screen==='clock'){
    const parts=displayClock(state.clockDraft),current=clockFields[state.clockField];
    return {title:'Set Clock',indicators,clockParts:parts,clockField:state.clockField,current:current+' · '+parts[state.clockField],
      lines:['SETTING CLOCK',parts.slice(0,3).join('-')+' '+parts.slice(3).join(':')],
      note:'Left/Right selects a field. Up/Down changes it. ✓ saves the sample display and × discards edits. The historical log keeps its own dates. No running time or host clock changes.'};
  }
  if(state.screen==='printer-control')return {title:'Printer Control',indicators,
    lines:['0=Normal/1=Hold/2=Disable',printModes[state.printerMode]+' · '+state.held.length+' rows held'],selectedRow:1,current:printModes[state.printerMode],
    note:'0 releases held rows into a local preview. 1 keeps report rows in memory. 2 discards print data. × cancels. Sample events and devices stay intact.'};
  if(state.screen==='paper-notice')return {title:'Local printer',indicators,
    lines:[state.printerMode===1?'HOLD · '+state.held.length+' rows in memory':'DISABLED · Print data discarded','× to return'],
    note:'FINDR report status only. Use Printer Control to change the sample mode. No hardware or files.'};
  if(state.screen==='held-paper'){
    const {kind,row}=state.released[state.paperCursor];
    return {title:'Released reports · local preview',indicators,
      lines:[kind==='Event'?'#'+row.sequence+' '+demoDays[row.day]+' '+hh(row.hour)+':'+hh(row.minute):kind+' '+row.id+' · Zone '+row.zone,
        kind==='Event'?row.description+' · '+row.location:row.location+' · '+row.value+'% · '+row.recordStatus],
      current:'Released row '+(state.paperCursor+1)+'/'+state.released.length,
      note:'Up/Down reviews held data in report order. × returns to status. Nothing is sent or printed.'};
  }
  const walkViews={
    'service-ref':['Engineer access',['Configuration is recognition only. Choose User to practise the walk test.']],
    'walk-entry':['TEST MODE',['Enter ZONE no.: '+state.input,'✓ to select']],
    'walk-confirm':['TEST ZONE '+state.walkPick,['Confirm (✓/X)?']],
    'walk-active':['ZONE '+state.walkZone+' IN TEST',[state.walkTested?'Demo detector tested.':'Trigger a fictional detector.','× opens top-level menu']],
    'walk-cancel':['CANCEL TEST MODE',['Confirm (✓/X)?']],
  };
  if(walkViews[state.screen]){const [title,lines]=walkViews[state.screen];return {title,lines:[title,lines.join(" · ")],indicators,selectedRow:1,current:lines[0],
    note:state.screen==='walk-active'?'To end: ×, 0 Test, 0 Zone, ✓ confirm. This is an offline, silent exercise.':'Demo only. No safety outputs or equipment are operated.'};}
  if(choices[state.screen]){
    const group=optionsFor(state);
    const selected=group[state.pick||0];
    return {title:({menu:'Top-level key list',test:'TEST',display:'Log/Display',devices:'Devices',type:'Display device type'})[state.screen],
      indicators,choices:group,pick:state.pick||0,current:selected.join(' = '),
      lines:group.map(pair=>pair.join('=')),note:state.screen==='test'?'Use 0 for a zone test and 2 for a visual lamp test. The automatic test needs a configured daily or weekly example and no test in progress. Output is recognition only.':
        'Use the numbered choices. The menu highlight is a FINDR aid. '+(state.printerFitted&&state.role==='al2'?'Sample printer mode is '+printModes[state.printerMode]+'.':'Printer options need the fictional fitted printer.')};
  }
  if(state.screen==='report-threshold')return {
    title:'Select report value threshold',indicators,lines:['Print ONLY if value above (%)?',state.input||'0'],
    selectedRow:1,current:'Fictional threshold: '+(state.input||'0')+'%',
    note:'Read-only local report; specific zone and threshold cannot be combined. Confirm 0 for all values.'};
  if(state.screen==='report-disabled-filter')return {
    title:'Select recorded-status filter',indicators,lines:['Print only DISABLED devices?','(0=NO, 1=YES):'],
    selectedRow:1,current:'Choose the report filter',note:'Archived sample status only. This cannot disable any device.'};
  if(state.screen==='device-paper'){
    const rows=reportRows(state),p=rows[state.paperCursor];
    const scope=state.zone?'Zone '+state.zone:state.threshold?'Above '+state.threshold+'%':state.disabledOnly?'Recorded disabled only':'All zones and values';
    const text=p?p.location+' · '+p.value+'% · '+p.recordStatus:'No matching fictional devices';
    return {title:'Device data · local paper preview',indicators,
      lines:[p?(state.kind==='Sensor'?'Sens. ':'Mod. ')+p.id+' Zone '+p.zone+' · '+p.type:'NO MATCHES',text],
      selectedRow:1,current:'LOCAL PREVIEW · '+scope+' · '+(p?(state.paperCursor+1)+'/'+rows.length:'0 records'),
      paperRows:rows,note:'Fictional read-only printout preview. Up/Down review records; Cancel returns to status. Nothing is printed, sent or changed.'};
  }
  if(state.screen==='event-paper'){
    const rows=eventPaperRows(state),p=rows[state.paperCursor];
    return {title:'Event history · local paper preview',indicators,lines:[
      p?'#'+p.sequence+' '+demoDays[p.day]+' '+hh(p.hour)+':'+hh(p.minute):'NO MATCHES',p?p.description+' · '+p.location:'No recorded events'],
      selectedRow:1,current:'LOCAL PREVIEW · '+(p?(state.paperCursor+1)+'/'+rows.length:'0 records'),
      paperRows:rows,note:'Original sequence numbers retained. Up/Down browse the local paper preview; Cancel returns to the original event. Nothing is printed or cleared.'};
  }
  if(state.screen==='paper-start-confirm'){
    const p=log(state)[state.paperStart];
    return {title:'Confirm event reprint preview',indicators,lines:['RE-PRINT Log from this point (✓/X)?',
      demoDays[p.day]+' '+hh(p.hour)+':'+hh(p.minute)+' · '+p.description],selectedRow:1,current:'Confirm the selected recorded event',
      note:'Fictional report preview only. Confirm to choose the end date/time or Cancel to return to the original event.'};
  }
  if(state.screen==='counter') return {title:'Alarm Count',indicators,lines:['ALARM COUNT','3 · fictional installation'],selectedRow:1,current:'Fictional alarm count: 3',note:'Read-only count. No reset or changes are available.'};
  if(state.screen==='zone') return {title:'Choose zone',indicators,lines:['Choose from ZONE no. (0 = ALL)?',state.input||'0'],selectedRow:1,current:'Zone '+(state.input||'0 (all)'),note:'Enter a fictional zone or press ✓ for all zones.'};
  if(['point','location','reading'].includes(state.screen)){
    const list=points(state);
    const p=list[state.cursor];
    const head=p?(state.kind==='Sensor'?'Sens.':'Mod.')+' '+p.id+' Zone '+p.zone+' '+p.type:'LOG/DISPLAY Device: Please select';
    const detail=!list.length?'No sample devices in this zone':state.input?state.kind+' no. '+state.input:
      state.screen==='reading'?'NOT LOGGED ...present value '+p.value+'%':p?p.location:'Use ↑ ↓ to step up/down, ✓ to select';
    return {title:'Device display',indicators,lines:[state.input?'LOG/DISPLAY Device: Please select':head,detail],
      selectedRow:1,current:detail,note:'Fictional values only. Use arrows or enter a sample device number. ✓ selects then opens its reading. Logging and LED pulsing are not simulated.'};
  }
  if (state.screen === 'status') {
    const parts=displayClock(state.clock);
    const stamp=parts.slice(0,3).join('-')+' '+parts.slice(3).join(':');
    return {
      title:'Panel status', indicators,
      lines:['STATUS: '+(state.fault?'FAULT':'NORMAL')+'   '+stamp,state.autoRunning?intervals[state.schedule]+' automatic test in progress':state.fault?'Point fault · Demo workshop':'NOTIFIER ID2000 · Demo panel'],
      current:[state.printerFitted?'Sample printer '+printModes[state.printerMode]+' · '+state.held.length+' held':'',state.schedule?intervals[state.schedule]+' test configured':''].filter(Boolean).join(' · '),
      note:state.autoRunning?'Use the FINDR finish control to simulate elapsed test time. A confirmed zone test also ends this sample.':state.fault
        ? 'The sample shows the amber fault and affected zone indications. The simulator does not reproduce flashing or buzzer timing.'
        : 'Compare the Power and Fault indicators using the separate FINDR scenario buttons.',
    };
  }

  if (['date','time','paper-end-date','paper-end-time'].includes(state.screen)) {
    const day = demoDays[state.day];
    const time = hh(state.hour) + ':00';
    const paper=state.screen.startsWith('paper-end-');
    const field=state.screen.endsWith('date')?'date':'time';
    const selection = field === 'date' ? '['+day+']   '+time : day+'   ['+time+']';
    return {
      title:paper?'Event reprint end time':'Event log search',indicators,
      lines:[paper?'RE-PRINT Log up to when?':'DATE & TIME from which to review?',selection],
      field,day,time,current:state.paperNotice||(field==='date'?'Date '+day:'Time '+time),
      note:state.paperNotice||(paper?'Fictional local report: set the end after the last desired event. Confirm each field; Cancel restores the original record.':field === 'date'
        ? '▲ or ▼ changes the date in one-day steps. ✓ moves to the time field; × cancels.'
        : '▲ or ▼ changes the hour. ✓ shows the first event after that time; × cancels.'),
    };
  }

  const event = log(state)[state.cursor];
  return {
    title:'Event log',indicators, selectedRow:1,current:event?event.description+' · '+event.location:'No matching sample event',
    lines:event
      ? [demoDays[event.day]+'   '+hh(event.hour)+':'+hh(event.minute),event.description,event.location]
      : ['No sample events after this time','Press ▼ to return to the newest event.'],
    note:'▲ shows later entries; ▼ shows earlier entries. ✓ searches by date and time; × returns to status. When the fictional printer is fitted, local event history previews are available; there is no physical printing.',
  };
}

export const trainer = {
  id:'notifier-id2000',menuMapId:'notifier-id2000',
  title:'NOTIFIER ID2000',
  category:'Fire',
  scope:'ID2000 Series · Issue 4 operating manual · UK fascia · read-only reports and optional local paper previews · sample clock and silent zone, sensor and lamp tests',
  fascia:'id2000',
  image:'notifier-id2000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-434-000-4 Issue 4 (May 2010)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID2000-Fire-Control-Panel-User-Manual.pdf',
  },
  roles,controlAvailable,
  controls:[
    {id:'demo-detector',label:'Trigger fictional detector',demo:true},
    {id:'up',label:'▲ Up'},
    {id:'down',label:'▼ Down'},
    {id:'select',label:'✓ Confirm'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'open-menu',label:'Open top-level demo',demo:true},
    {id:'demo-printer-fitted',label:'Toggle fictional fitted printer and reset its queue',demo:true},
    {id:'demo-auto-schedule',label:'Switch automatic test example · Off / Daily / Weekly',demo:true},
    {id:'demo-auto-finish',label:'Finish fictional automatic test',demo:true},
    {id:'left',label:'◂ Previous clock field'},
    {id:'right',label:'▸ Next clock field'},
  ],
  workflows:[
    {label:'Practise the visual lamp test',description:'Choose 0 Test then tap 2 Lamps. Watch the silent row sequence, sample sign-on and LCD bars return to status. The factory long press is outside this exercise.',pdfPage:16},
    {label:'Start a sample automatic sensor test',description:'Switch the FINDR example to Daily or Weekly. Choose 0 Test then 3, and confirm or cancel. Finish the sample using the separate FINDR control. In this configuration a confirmed walk test cancels an automatic test.',pdfPage:23},
    {label:'Hold and release a local report',description:'Fit the fictional printer. Under 2 Log/Display choose 2 Printer Control and 1 Hold. Prepare a device or event report. Return to Printer Control and choose 0 Normal to review held rows. 2 Disable discards print data only.',pdfPage:40},
    {label:'Set the sample clock',description:'Select 3 Set Clock. Start at seconds. Use Left/Right for a field and Up/Down for the value. Confirm to save this display, or cancel to recover the previous setting.',pdfPage:41},
    {label:'Recognise status indicators',description:'Compare power and fault indicators on an ID2000 panel.',pdfPage:6},
    {label:'Read the fault display',description:'Load a fictional fault and compare the panel and zone indicators with the text display.',pdfPage:9},
    {label:'Scroll historical events',description:'Open the fictional event log via the FINDR shortcut, then step through events with the panel arrows.',pdfPage:39},
    {label:'Browse sensor and module values',description:'Press 2 → 0 → 0 on the panel, then choose the device type and a sample zone.',pdfPage:33},
    {label:'Read the alarm count',description:'Press 5 from the top-level screen to read the fictional installation total.',pdfPage:11},
    {label:'Start and end a fictional zone walk test',description:'In User mode, select 0 Test then 0 Zone, enter a demo zone and confirm. To end, press × then 0 Test, 0 Zone and confirm CANCEL TEST MODE.',pdfPage:21},
    {label:'Find a point in time',description:'Use ✓ to enter date search, choose the date and hour, and find the first sample event after that time.',pdfPage:39},
    {label:'Preview device data by zone or value',description:'With the fictional fitted printer, select the documented read-only Full Printer Dump branch. Review the resulting local sample records and cancel to return to status.',pdfPage:37},
    {label:'Preview a recorded event range',description:'With the fictional fitted printer, locate the first recorded event. Confirm unchanged search date/time to start a local reprint preview; select an end time after the desired last record. Original event sequence numbers stay intact.',pdfPage:40},
  ],
  guideInitialState:statusAgain,
  guidePosition:s=>s.screen==='status'?[s.printerFitted]:[s.printerFitted,s.reportMode,s.kind,s.zone,s.day,s.hour,s.searchChanged,s.paperStart,s.paperCursor],
  guideRoutes:s=>s.role!=='al2'?[]:[
    ['Read the event log','select select down select','log display events history','log'],
    ['Find the sensor display','select select select select select select down','devices sensor display zones','point'],
    ['Read the alarm count','digit-5','alarms count total','counter'],
    ['Read the sensor value','digit-2 digit-0 digit-0 digit-0 select up select select','analogue value sensor reading','reading'],
    !s.printerMode&&s.printerFitted&&['Preview device data','digit-2 digit-0 digit-1 digit-0 select select digit-0','printer dump sensor data report','device-paper'],
    !s.printerMode&&s.printerFitted&&['Preview the newest recorded event','digit-2 digit-1 select select select select select select','reprint log paper history report','event-paper'],
    ['Find the clock editor','digit-3','set clock time date seconds','clock'],
    ['Find the zone test prompt','digit-0 digit-0','walk zone test',s.walkZone?'walk-cancel':'walk-entry'],
    ['Run the visual lamp test','digit-0 digit-2','LED lamps display test','lamp-test'],
    s.printerFitted&&['Find printer control','digit-2 digit-2','normal hold disable printer','printer-control'],
    s.schedule&&!s.walkZone&&!s.autoRunning&&['Review the automatic test prompt','digit-0 digit-3','daily weekly sensor test now','auto-confirm'],
  ],
  initialState,press,view,
};
