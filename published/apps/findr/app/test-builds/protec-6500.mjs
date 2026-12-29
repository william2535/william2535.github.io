// Protec 6500 touchscreen recognition, based on the Protec-authored 6500/6600 user guide.
const url = 'https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html';
const page = (pdfPage, label, description) => ({ pdfPage, label, description, sourceUrl: url + '?page=' + pdfPage });
const scenario = {
  fire: { title:'Fire display',lines:['3 existing fictional fire events'] },
  normal: { title: 'System Normal', lines: ['FINDR training site', 'No active faults in this fictional sample.'] },
  test: {title:'Current test summary example',lines:['1 existing fictional test record','Read-only status example, no test is started or stopped.']},
  disabled: { title:'Disablement summary example', lines:['2 existing fictional disablements','Read-only training fixture; no changes possible.'] },
  auxiliary: { title: 'Fault summary', lines: ['1 fault', 'A fictional auxiliary supply fault is present.'] },
  multipleFaults: {title:'Fault summary',lines:['3 existing fictional faults','Compare the specific indicators and inspect current records.']},
  linkFaults:{title:'Fault summary',lines:['3 existing fictional network and interface faults','Read the separate status conditions; no link or equipment control.']},
  deviceFaults:{title:'Fault summary',lines:['2 existing fictional device faults','Compare current fault records and the device state view.']},
  other:{title:'Other information snapshot',lines:['1 existing fictional informational record','A generic report example; exact event type is not inferred.']},


};
// RDM0001/3_2 pp13, 27–28. Invented independent current records; not historical entries.
const faultFixtures={
 auxiliary:[{label:'Auxiliary Supply Fault',lamp:'Aux Supply Fault',location:'Fictional panel 1',time:'09:43:04',note:'Existing fictional auxiliary supply condition.'}],
 multipleFaults:[
  {label:'Panel System Fault',lamp:'System Fault',location:'Fictional panel 1',time:'09:35:14',note:'Existing fictional software-status record.'},
  {label:'Panel Power Fault',lamp:'Power Fault',location:'Fictional panel 1',time:'09:37:21',note:'Existing fictional panel supply condition.'},
  {label:'Alarm Output Fault',lamp:'Alarm Fault',location:'Fictional panel 1 · Alarm output',time:'09:39:32',note:'Existing fictional alarm-output condition.'}
 ],
 linkFaults:[
  {label:'Network Fault',lamp:'Network Fault',location:'Fictional panel network',time:'09:30:12',note:'Existing network fault example. No network diagnosis or equipment change.'},
  {label:'Fire Link Fault',lamp:'Alarm Routing Fault',location:'Fictional routing interface',time:'09:33:24',note:'Existing monitored path fault; the indication alone cannot establish the root cause.'},
  {label:'Fire Protection Fault',lamp:'Fire Protection Fault',location:'Fictional protection interface',time:'09:35:42',note:'Existing monitored protection path fault; no physical equipment is connected.'}
 ],
 deviceFaults:[
  {label:'Loop Device Missing',location:'Panel 1 · Loop 1 · Address 004 · Zone 01',time:'09:36:20',note:'Fictional existing missed reply record.',address:'004'},
  {label:'Device Fault',location:'Panel 1 · Loop 1 · Address 014 · Zone 03',time:'09:38:25',note:'Fictional existing device fault record.',address:'014'}
 ]
};
const currentFaults=s=>faultFixtures[s.scenario]||[];
const activeFires=[
  {zone:'01',panel:'1',loop:'1',address:'001',type:'Optical smoke detector',location:'Demo entrance',time:'09:40:12',alarm:'Fictional detector event'},
  {zone:'02',panel:'1',loop:'1',address:'007',type:'Manual call point',location:'Demo rear exit',time:'09:41:26',alarm:'Fictional MCP event'},
  {zone:'04',panel:'1',loop:'1',address:'021',type:'Combined optical / heat detector',location:'Demo training room',time:'09:42:53',alarm:'Fictional detector event'},
];
const events = [
  { kind: 'fault', label: 'Auxiliary supply fault', date: '06/12/26', time: '09:43', where: 'Fictional panel 1' },
  { kind: 'fire', label: 'Historical fire event', date: '04/12/26', time: '15:12', where: 'Demo room · Zone 3' },
  { kind: 'fault', label: 'Prior equipment fault', date: '03/12/26', time: '11:20', where: 'Fictional panel 1' },
];
const currentDisablements=[
  {id:'001',label:'Loop device disabled',detail:'Fictional panel 1 · Loop 1 · Address 021 · Demo training room',time:'09:12 · Demo'},
  {id:'002',label:'Zone disabled',detail:'Fictional Zone 03 · Demo workshop and office',time:'09:14 · Demo'},
];
const currentTestRecords=[{id:'001',label:'Zone 04 · Recorded test status',detail:'Fictional panel 1 · Zone 04 · Demo training room',time:'Demo current visit'}];
const printerLabels={'printer-current-faults':'Print All Current Faults','printer-current-disablements':'Print All Current Disablements','printer-current-tests':'Print All Current Tests','printer-recent':'Print The Last 100 Events'};
const loopPrinterLabels={'printer-analogue':'Print Analogue Values','printer-device-information':'Print Device Information'};
function printerRows(s){
 switch(s.printerMode){
  case 'printer-current-faults':return currentFaults(s).map(r=>r.label+' · '+r.location+' · '+r.time);
  case 'printer-current-disablements':return s.scenario==='disabled'?currentDisablements.map(r=>r.label+' · '+r.detail+' · '+r.time):[];
  case 'printer-current-tests':return s.scenario==='test'?currentTestRecords.map(r=>r.label+' · '+r.detail):[];
  case 'printer-recent':return events.slice(0,100).map(r=>r.date+' '+r.time+' · '+r.label+' · '+r.where);
  case 'printer-analogue':return s.printerLoop==='1'?devices.map(d=>d.id+' · '+d.type+' · '+(algoFixtures[d.id]?algoFixtures[d.id].map(c=>c.channel+' · demo values '+c.current.join('/')).join(' · '):'No analogue fixture values')):[];
  case 'printer-device-information':return s.printerLoop==='1'?devices.map(d=>d.id+' · Serial DEMO-'+d.id+' · Isolator / software / sensitivity: not inferred'):[];
  default:return [];
 }
}
const logTypes=[['fire','1 Fires'],['non-fire','2 All non fire'],['fault','3 Faults'],['disable','4 Disablements'],['test','5 Tests']];
// One fictional panel and card, with a populated and an empty loop.
const devices=[
  {id:'001',type:'Optical smoke detector',location:'Demo entrance',zone:'01',condition:'Normal'},
  {id:'004',type:'Optical smoke detector',location:'Demo store',zone:'01',condition:'Normal'},
  {id:'007',type:'Manual call point',location:'Demo rear exit',zone:'02',condition:'Normal'},
  {id:'011',type:'Heat detector',location:'Demo workshop',zone:'03',condition:'Normal'},
  {id:'014',type:'Optical smoke detector',location:'Demo office',zone:'03',condition:'Normal'},
  {id:'018',type:'Manual call point',location:'Demo reception',zone:'01',condition:'Normal'},
  {id:'021',type:'Combined optical / heat detector',location:'Demo training room',zone:'04',condition:'Normal'},
];
// Read-only synthetic example arrays. Exact grouped field labels from RDM0001/3_2 p35.
const algoFixtures={
  '001':[{channel:'CH 1: Optical',current:[12,24,36,48],last:[15,28,42,51]}],
  '004':[{channel:'CH 1: Optical',current:[11,23,34,47],last:[16,27,39,52]}],
  '014':[{channel:'CH 1: Optical',current:[13,25,38,49],last:[17,29,41,53]}],
  '021':[
    {channel:'CH 1: Optical',current:[14,26,37,50],last:[18,30,43,54]},
    {channel:'CH 2: Heat',current:[21,32,44,56],last:[23,35,46,58]},
  ],
};
const loops=[{id:'1',devices},{id:'2',devices:[]}];
// Fictional two-panel System View fixture only. The original printer and contact card
// use their separate single-panel samples. Address numbers may repeat between panels.
const secondDevices=[
 {id:'001',type:'Optical smoke detector',location:'Demo annex entrance',zone:'05',condition:'Normal'},
 {id:'007',type:'Manual call point',location:'Demo annex rear door',zone:'06',condition:'Normal'},
 {id:'011',type:'Heat detector',location:'Demo annex workshop',zone:'06',condition:'Normal'}
];
const secondLoops=[{id:'1',devices:secondDevices},{id:'2',devices:[]}];
const panelNumber=s=>s.networkFixture&&s.selectedPanel==='2'?'2':'1';
const panelName=s=>'Fictional panel '+panelNumber(s);
const panelDevices=s=>panelNumber(s)==='2'?secondDevices:devices;
const panelLoops=s=>panelNumber(s)==='2'?secondLoops:loops;
const panelAlgo=s=>panelNumber(s)==='2'?{}:algoFixtures;
const panelOptions=[['select-panel-1','01 · Demo main building'],['select-panel-2','02 · Demo annex']];
const serialFor=(s,d)=>'DEMO-'+(panelNumber(s)==='2'?'P2-':'')+d.id;

const systemItems=[['device-detail','Device Detail'],['panel-summary','Panel Summary'],['device-state','Device State'],
  ['input-groups','Input Groups'],['output-groups','Output Groups']];
const groupSamples={
  'input-groups':[{id:'01',label:'Demo entrance monitors',active:true},{id:'04',label:'Demo store monitors',active:false}],
  'output-groups':[{id:'02',label:'Demo status relay',active:true},{id:'07',label:'Demo office relay',active:false}],
};
const baseClock=Object.freeze({year:2026,month:12,day:6,hour:9,minute:43});
const clockFields=[['year','Year'],['month','Month'],['day','Day'],['hour','Hour'],['minute','Minute']];
const pad2=value=>String(value).padStart(2,'0');
const dim=(year,month)=>new Date(Date.UTC(year,month,0)).getUTCDate();
const wrap=(n,min,max)=>(n-min+max-min+1)%(max-min+1)+min;
const clockDate=({year,month,day})=>year+'-'+pad2(month)+'-'+pad2(day);
const clockLabel=({year,month,day,hour,minute})=>pad2(day)+'/'+pad2(month)+'/'+year+' '+pad2(hour)+':'+pad2(minute);
function changeClock(draft,field,step) {
  const next={...draft};
  const [min,max]=({year:[2000,2099],month:[1,12],day:[1,dim(draft.year,draft.month)],hour:[0,23],minute:[0,59]})[field];
  next[field]=wrap(draft[field]+step,min,max);
  next.day=Math.min(next.day,dim(next.year,next.month));
  return next;
}
const systemBack={'system-view':'status','panel-summary':'system-view','select-panel':'system-view','select-card':'system-view','select-loop':'select-card',
  'device-state':'select-loop','device-list':'select-loop','device-help':'device-state',settings:'status','software-panels':'settings','software-report':'software-panels',
  'input-groups':'system-view','output-groups':'system-view','show-config':'settings'};
const initialState=()=>({fromMain:false,scenario:'normal',screen:'status',pick:0,from:null,dateMode:null,selected:'',route:null,device:null,clock:baseClock,clockDraft:null,clockField:'day',groupFilter:'active',printerFitted:false,networkFixture:false,selectedPanel:'1'});
const earlier=event=>event.date.split('/').reverse().join('-').replace(/^26-/,'2026-')+'T'+event.time;
const mostRecent=rows=>[...rows].sort((a,b)=>earlier(b).localeCompare(earlier(a)));
const filtered=(type,from,dateMode)=>mostRecent(events.filter(event=>(type==='non-fire'?event.kind!=='fire':event.kind===type)&&
  (!from||(dateMode==='today'?earlier(event).slice(0,10)===from.slice(0,10):earlier(event)>=from))));


const historyFields=['Day','Month','Year','Hour','Minute'];
const validHistoryDate=value=>{
 const m=/^2([0-9]{3})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
 if(!m)return false;
 const [year,month,day,hour,minute]=[Number('2'+m[1]),...m.slice(2).map(Number)];
 return year>=2000&&year<=2099&&month>=1&&month<=12&&day>=1&&day<=dim(year,month)&&hour>=0&&hour<=23&&minute>=0&&minute<=59;
};
function openHistoryDate(s){
 const raw=s.from||clockDate(s.clock)+'T'+pad2(s.clock.hour)+':'+pad2(s.clock.minute);
 const [y,m,d,h,min]=raw.split(/[-T:]/);
 return {...s,historyDateDraft:[d,m,y.slice(2),h,min],historyDateField:0,historyDateDigit:0,historyDateError:''};
}
function closeHistoryDate(s,save){
 const {historyDateDraft,historyDateField,historyDateDigit,historyDateError,...rest}=s;
 if(!save)return rest;
 const [d,m,y,h,min]=historyDateDraft,value='20'+y+'-'+m+'-'+d+'T'+h+':'+min;
 return validHistoryDate(value)?{...rest,from:value,dateMode:'since'}:{...s,historyDateError:'Choose a valid fictional date and time.'};
}
function historyDatePress(s,key){
 if(['date-cancel','exit'].includes(key))return closeHistoryDate(s,false);
 if(key==='date-enter')return closeHistoryDate(s,true);
 const field=/^date-field-([0-4])$/.exec(key);
 if(field)return {...s,historyDateField:Number(field[1]),historyDateDigit:0,historyDateError:''};
 const digit=/^date-digit-([0-9])$/.exec(key);
 if(digit){
  const draft=[...s.historyDateDraft],i=s.historyDateField,offset=s.historyDateDigit;
  draft[i]=offset===0?digit[1]+draft[i][1]:draft[i][0]+digit[1];
  return {...s,historyDateDraft:draft,historyDateField:offset===0?i:(i+1)%5,historyDateDigit:1-offset,historyDateError:''};
 }
 return s;
}

function press(state,key){
  if(['demo-normal','demo-auxiliary','demo-multiple-faults','demo-device-faults','demo-link-faults','demo-other','demo-disabled','demo-current-test','demo-fire'].includes(key))return {...initialState(),clock:state.clock,printerFitted:state.printerFitted,networkFixture:state.networkFixture,scenario:key==='demo-normal'?'normal':key==='demo-disabled'?'disabled':key==='demo-current-test'?'test':key==='demo-fire'?'fire':key==='demo-multiple-faults'?'multipleFaults':key==='demo-device-faults'?'deviceFaults':key==='demo-link-faults'?'linkFaults':key==='demo-other'?'other':'auxiliary'};
  if(key==='demo-network-option')return {...initialState(),clock:state.clock,scenario:state.scenario,printerFitted:state.printerFitted,networkFixture:!state.networkFixture};
  // RDM0001/3_2 p59: printer menu is optional. The local fixture switch is independent of hardware.
  if(key==='demo-printer-option')return {...(state.historyDateDraft?closeHistoryDate(state,false):state),screen:'status',fromMain:false,printerFitted:!state.printerFitted,clockDraft:null,printerMode:null,printerLoop:null};
  if(state.historyDateDraft){if(key==='demo-return')return {...closeHistoryDate(state,false),screen:'status',fromMain:false};return historyDatePress(state,key);}
  if(state.scenario==='fire'){
    if(key==='fire-idle-timeout'&&['current-fire-list','current-fire-detail'].includes(state.screen))return {...state,screen:'status',fireReturn:null,fireIndex:null};
    if(key==='current-fire-list'&&state.screen==='status')return {...state,screen:'current-fire-list'};
    if(state.screen==='status'&&['first-fire','latest-fire'].includes(key))return {...state,screen:'current-fire-detail',fireIndex:key==='first-fire'?0:activeFires.length-1,fireReturn:'status'};
    if(state.screen==='current-fire-list'&&/^current-fire-[0-2]$/.test(key))return {...state,screen:'current-fire-detail',fireIndex:Number(key.slice(-1)),fireReturn:'current-fire-list'};
  }
  if(state.screen==='clock-edit'){
    if(key==='clock-set')return {...state,screen:'settings',clock:state.clockDraft,clockDraft:null};
    if(key==='clock-cancel'||key==='exit')return {...state,screen:'settings',clockDraft:null};
    const field=clockFields.find(([id])=>key==='clock-field-'+id);
    if(field)return {...state,clockField:field[0]};
    if(key==='clock-plus'||key==='clock-minus')return {...state,
      clockDraft:changeClock(state.clockDraft,state.clockField,key==='clock-plus'?1:-1)};
    if(!['demo-return','system-view','settings-demo','history'].includes(key))return state;
    state={...state,clockDraft:null};
  }
  if(state.screen==='status'&&state.scenario!=='fire'&&key==='access-preview')return {...state,screen:'access-preview'};
  if(state.screen==='access-preview'&&key==='service-info')return {...state,screen:'service-info'};
  if(state.scenario==='other'&&state.screen==='status'&&key==='other-summary')return {...state,screen:'other-summary'};
  if(state.screen==='other-summary'&&key==='other-record')return {...state,screen:'other-detail'};
  if(key==='demo-return')return {...state,screen:'status',fromMain:false};
  if(key==='main-menu'&&state.screen==='status')return {...state,screen:'main-menu'};
  if(state.screen==='main-menu'){
    if(key==='main-system')return {...state,screen:'system-view',fromMain:true,route:null,device:null,systemSelected:null,selectedPanel:'1'};
    if(key==='main-settings')return {...state,screen:'settings',fromMain:true};
    if(key==='main-history')return {...state,screen:'history',fromMain:true};
    if(key==='main-disable')return {...state,screen:'disable-menu',fromMain:true};
    if(key==='main-test')return {...state,screen:'test-menu',fromMain:true};
    if(key==='main-printer'&&state.printerFitted)return {...state,screen:'printer-menu',fromMain:true};
  }
  if(state.printerFitted&&state.screen==='printer-menu'){
    if(key==='printer-loop-menu')return {...state,screen:'printer-loop-menu'};
    if(Object.hasOwn(printerLabels,key))return {...state,screen:'printer-report',printerMode:key,printerReturn:'printer-menu'};
  }
  if(state.printerFitted&&state.screen==='printer-loop-menu'&&Object.hasOwn(loopPrinterLabels,key))return {...state,screen:'printer-loop-select',printerMode:key};
  if(state.printerFitted&&state.screen==='printer-loop-select'&&['printer-loop-1','printer-loop-2'].includes(key))return {...state,screen:'printer-report',printerLoop:key.slice(-1),printerReturn:'printer-loop-select'};
  if(state.scenario==='test'&&state.screen==='status'&&key==='current-test-summary')return {...state,screen:'current-tests'};
  if(state.screen==='current-tests'&&key==='current-test-record')return {...state,screen:'current-test-detail'};
  if(state.scenario==='disabled'&&state.screen==='status'&&key==='disabled-summary')return {...state,screen:'current-disablements',disabledReturn:'status'};
  if(state.screen==='disable-menu'&&key==='current-disablements')return {...state,screen:'current-disablements',disabledReturn:'disable-menu'};
  if(state.screen==='current-disablements'&&/^disabled-record-[12]$/.test(key)&&state.scenario==='disabled')return {...state,screen:'disabled-detail',disabledRecord:key.slice(-1)-1};
  if(state.screen==='test-menu'&&key==='test-options')return {...state,screen:'test-options'};
  if(state.screen==='test-menu'&&key==='lamp-preview')return {...state,screen:'lamp-intro'};
  if(state.screen==='lamp-intro'&&key==='accept')return {...state,screen:'lamp-black'};
  if(state.screen==='lamp-black'&&key==='accept')return {...state,screen:'lamp-white'};
  if(state.screen==='lamp-white'&&key==='accept')return {...state,screen:'test-menu'};
  if(key==='system-view')return {...state,screen:'system-view',fromMain:false,route:null,device:null,systemSelected:null,selectedPanel:'1'};
  if(key==='settings-demo')return {...state,screen:'settings',fromMain:false};
  if(state.screen==='settings'&&key==='clock-edit')return {...state,screen:'clock-edit',clockDraft:{...state.clock},clockField:'day'};
  if(state.screen==='settings'&&key==='show-config')return {...state,screen:'show-config'};
  if(state.screen==='settings'&&key==='software-versions')return {...state,screen:'software-panels'};
  if(state.screen==='software-panels'&&key==='software-panel-1')return {...state,screen:'software-report'};
  if(key==='history')return {...state,screen:'history',fromMain:false};
  if(key==='fault-summary'&&state.screen==='status'&&currentFaults(state).length)return {...state,screen:'current-fault-list',faultIndex:0};
  if(state.screen==='current-fault-list'){
    if(key==='fault-up'||key==='fault-down')return {...state,faultIndex:wrap(state.faultIndex+(key==='fault-down'?1:-1),0,currentFaults(state).length-1)};
    if(/^current-fault-[0-9]+$/.test(key)){
      const faultIndex=Number(key.slice('current-fault-'.length));
      if(faultIndex<currentFaults(state).length)return {...state,screen:'detail',faultIndex};
    }
  }
  if(key==='exit'){
    if(state.screen==='printer-report')return {...state,screen:state.printerReturn};
    if(state.screen==='printer-loop-select')return {...state,screen:'printer-loop-menu'};
    if(state.screen==='printer-loop-menu')return {...state,screen:'printer-menu'};
    if(state.screen==='printer-menu')return {...state,screen:'main-menu'};
    if(state.screen==='service-info')return {...state,screen:'access-preview'};
    if(state.screen==='access-preview'||state.screen==='other-summary')return {...state,screen:'status'};
    if(state.screen==='other-detail')return {...state,screen:'other-summary'};
    if(state.screen==='current-fire-detail')return {...state,screen:state.fireReturn||'status',fireIndex:null,fireReturn:null};
    if(state.screen==='current-fire-list')return {...state,screen:'status'};
    if(state.screen==='current-test-detail')return {...state,screen:'current-tests'};
    if(state.screen==='current-tests')return {...state,screen:'status'};
    if(state.screen==='disabled-detail')return {...state,screen:'current-disablements'};
    if(state.screen==='current-disablements')return {...state,screen:state.disabledReturn||'status'};
    if(['lamp-intro','lamp-black','lamp-white','test-options'].includes(state.screen))return {...state,screen:'test-menu'};
    if(state.fromMain&&['system-view','settings','history','test-menu','disable-menu'].includes(state.screen))return {...state,screen:'main-menu'};
    if(state.screen==='detail')return {...state,screen:'current-fault-list'};
    if(state.screen==='current-fault-list')return {...state,screen:'status',faultIndex:null};
  if(state.scenario==='fire'&&state.screen==='status')return state;
    if(state.screen==='main-menu')return {...state,screen:'status',fromMain:false};
    if(state.screen==='algo-data')return {...state,screen:'device-detail'};
    if(state.screen==='device-detail')return {...state,screen:state.route,device:null};
    if(state.networkFixture&&['select-card','panel-summary'].includes(state.screen))return {...state,screen:'select-panel'};
    if(Object.hasOwn(systemBack,state.screen))return {...state,screen:systemBack[state.screen]};
    if(state.screen==='filtered')return {...state,screen:'types'};
    if(['types','count','fire-history','other-history'].includes(state.screen))return {...state,screen:'history'};
    return {...state,screen:'status'};
  }
  if(['history','fire-history','other-history'].includes(state.screen)){
    if(key==='all-fires')return {...state,screen:'fire-history',selected:key};
    if(key==='all-non-fires')return {...state,screen:'other-history',selected:key};
    if(key==='types')return {...state,screen:'types',pick:0,from:null,dateMode:null,selected:'types'};
    if(key==='count')return {...state,screen:'count',selected:'count'};
  }
  if(Object.hasOwn(groupSamples,state.screen)&&(key==='group-all'||key==='group-active'))return {...state,groupFilter:key==='group-all'?'all':'active'};
  if(state.screen==='system-view'){
    if(Object.hasOwn(groupSamples,key))return {...state,screen:key,systemSelected:key,groupFilter:'active'};
    if(key==='panel-summary')return {...state,screen:state.networkFixture?'select-panel':key,systemSelected:key,route:key,selectedPanel:'1'};
    if(key==='device-detail'||key==='device-state')return {...state,screen:state.networkFixture?'select-panel':'select-card',
      systemSelected:key,selectedPanel:'1',route:key==='device-state'?'device-state':'device-list'};
  }
  if(state.screen==='select-panel'&&state.networkFixture&&panelOptions.some(([id])=>id===key))return {...state,selectedPanel:key.slice(-1),device:null,screen:state.route==='panel-summary'?'panel-summary':'select-card'};
  if(state.screen==='select-card'&&key==='card-1')return {...state,screen:'select-loop'};
  if(state.screen==='select-loop'&&key==='loop-1')return {...state,screen:state.route};
  if(state.screen==='device-list'||state.screen==='device-state'){
    if(state.screen==='device-state'&&key==='device-help')return {...state,screen:'device-help'};
    const device=panelDevices(state).find(entry=>key==='device-'+entry.id);
    if(device)return {...state,screen:'device-detail',device:device.id};
  }
  if(state.screen==='device-help'&&key==='ok')return {...state,screen:'device-state'};
  if(state.screen==='device-detail'&&['previous-device','next-device'].includes(key)){
    const ds=panelDevices(state),i=ds.findIndex(entry=>entry.id===state.device);
    if(i>=0)return {...state,device:ds[wrap(i+(key==='next-device'?1:-1),0,ds.length-1)].id};
  }
  if(state.screen==='device-detail'&&key==='algo-data'&&Object.hasOwn(panelAlgo(state),state.device))return {...state,screen:'algo-data'};
  if(state.screen==='count'&&key==='ok')return {...state,screen:'history'};
  if(state.screen==='types'){
    const index=/^type-([0-4])$/.exec(key)?.[1];
    if(index!==undefined)return {...state,pick:+index};
    if(key==='up'||key==='down')return {...state,pick:Math.max(0,Math.min(4,state.pick+(key==='up'?-1:1)))};
    if(key==='date')return openHistoryDate(state);
    if(key==='today')return {...state,from:clockDate(state.clock)+'T00:00',dateMode:'today'};
    if(key==='accept')return {...state,screen:'filtered'};
    if(key.startsWith('from:')){
      const value=key.slice(5);
      if(validHistoryDate(value))return {...state,from:value,dateMode:'since'};
    }
  }
  return state;
}

function display(state) {
  const example = Object.hasOwn(scenario, state?.scenario) ? scenario[state.scenario] : scenario.normal;
  const faults=currentFaults(state);
  const indicators = ['General Fault',...new Set(faults.length?faults.map(e=>e.lamp).filter(Boolean):['Aux Supply Fault'])].map(label => ({
    label, active: Boolean(faults.length),color:'yellow',
    ...(faults.length ? {pattern:'flashing'} : {}),
  }));
  if(state.scenario==='fire')indicators.push({label:'General Fire',active:true,color:'red'});
  if(state.scenario==='test')indicators.push({label:'Test',active:true,color:'yellow'});
  if(state.scenario==='disabled')indicators.push({label:'General Disablement',active:true,color:'yellow'});
  const note = 'Only selected read-only display features are simulated. Example labels and entries are fictional; no hardware or outputs are connected.';
  const conditionFor=d=>panelNumber(state)==='2'?'Normal':state.scenario==='fire'&&activeFires.some(e=>e.address===d.id)?'Recorded fire event':state.scenario==='disabled'&&(d.zone==='03'||d.id==='021')?'Recorded disablement':state.scenario==='deviceFaults'&&d.id==='004'?'Device missed reply':state.scenario==='deviceFaults'&&d.id==='014'?'Device fault':d.condition;
  const tiles=panelDevices(state).map(d=>({id:d.id,type:d.type,state:conditionFor(d),key:'device-'+d.id}));
  const deviceScreen=(title,lines,menu=[],extra={})=>({title,lines,menu,indicators,note,showLines:true,...extra});
    if(state.screen==='access-preview')return deviceScreen('Access screen preview',[],[],{accessPreview:true,
    note:'Recognition only: the numeric keypad cannot accept credentials. Service Info is a read-only entry here. The existing FINDR Main Menu is a separate exercise.'});
  if(state.screen==='service-info')return deviceScreen('Service Info',['This system is serviced by','Demo Service Department','Fictional training placeholder','Address / website / telephone: not configured','Site Number: DEMO','Panel Type: 6500 (training fixture)','Panel Number: 1 of 1','Panel ID: DEMO · Contractor code: not shown'],[['upgrade','Upgrade',true]],
    {serviceInfo:true,note:'Adapted fictional contact card based on archived p26. No real contact information, site number, credential or upgrade. Exit returns to the access preview.'});
  if(state.screen==='other-summary')return deviceScreen('Other information',['001 · Existing fictional informational record'],[['other-record','View record 001']],{note:'RDM0001/3_2 p27 documents Other summary presentation, but does not define this example’s record type. This generic record does not claim specific hardware behaviour.'});
  if(state.screen==='other-detail')return deviceScreen('Other information record',['Example 001 · Fictional panel 1','No event type or additional fields inferred'],[],{note:'Adapted read-only recognition. Exit returns to the same list.'});
  if(state.scenario==='fire'&&state.screen==='status')return deviceScreen('Fire display',[],[],{fireView:'summary',fireRows:[{...activeFires[0],key:'first-fire',label:'First Fire'},{...activeFires.at(-1),key:'latest-fire',label:'Latest Fire'}],note:'Pre-existing fictional active fire records; recognition only. No silence, reset, login or operational actions.'});
  if(state.screen==='current-fire-list')return deviceScreen('Current Fire List',[],[],{fireView:'list',fireRows:activeFires.map((row,i)=>({...row,key:'current-fire-'+i,label:String(i+1).padStart(3,'0')})),fireIdle:true,note:'Current fictional events, separate from History. The display returns after 30 seconds without interaction.'});
  if(state.screen==='current-fire-detail'){
    const e=activeFires[state.fireIndex];
    if(e)return deviceScreen('Fire '+(state.fireIndex+1)+' of '+activeFires.length,[],[],{fireView:'detail',fireEvent:e,fireIdle:true,note:'Fictional active-event detail, no print or operational actions. The display returns after 30 seconds without interaction.'});
  }
  if(state.screen==='current-tests')return deviceScreen('Current Test Summary',['1 existing fictional record',...currentTestRecords.map(r=>r.id+' · '+r.label)],[['current-test-record','View record 001']],
    {note:'Read-only status example from archived p27. Presentation adapted because exact test detail screen has not been verified.'});
  if(state.screen==='current-test-detail')return deviceScreen('Test record',['Fictional panel 1 · Zone 04','Demo training room · Existing test status'],[],
    {note:'Snapshot only; no live or fictional operational test control. Exit returns to the same list.'});
  if(state.screen==='main-menu')return deviceScreen('Main Menu',[],[
    ['main-system','System View'],['main-disable','Disable / Enable'],['main-history','History'],
    ['main-settings','Settings'],['main-test','Test Menu'],...(state.printerFitted?[['main-printer','Printer Menu']]:[])],
    {note:'Fictional user menu only; no credentials or live functions. '+(state.printerFitted?'Optional printer fixture enabled; all reports are local previews only.':'Optional printer is not configured.')});
  if(state.screen==='printer-menu'&&state.printerFitted)return deviceScreen('Printer Menu',['Fitted fictional printer · local previews only'],[
    ['printer-current-faults',printerLabels['printer-current-faults']+' · Preview'],
    ['printer-current-disablements',printerLabels['printer-current-disablements']+' · Preview'],
    ['printer-current-tests',printerLabels['printer-current-tests']+' · Preview'],
    ['printer-loop-menu','Loop Device Reports'],['printer-load-paper','Load Paper',true],
    ['printer-recent',printerLabels['printer-recent']+' · Preview']],
    {note:'Archived RDM0001/3_2 p59–60. No real printer, printing, output file or paper loading. This older edition has a single last-100 event report, not the later categorized history menu.'});
  if(state.screen==='printer-loop-menu'&&state.printerFitted)return deviceScreen('Loop Device Reports',[],[
    ['printer-analogue',loopPrinterLabels['printer-analogue']+' · Preview'],['printer-device-information',loopPrinterLabels['printer-device-information']+' · Preview']],
    {note:'Read-only report categories from p60. No actual analogue readings or device settings.'});
  if(state.screen==='printer-loop-select'&&state.printerFitted)return deviceScreen('Loop Selection',['Fictional panel 1 · Separate single-panel printer sample'],
    loops.map(l=>['printer-loop-'+l.id,'Loop '+l.id+' · '+l.devices.length+' devices']),
    {note:'Choose a synthetic loop for local preview. Empty loop returns an empty report; no hardware selection.'});
  if(state.screen==='printer-report'&&state.printerFitted){
    const rows=printerRows(state);
    return deviceScreen(printerLabels[state.printerMode]||loopPrinterLabels[state.printerMode],
      rows.length?rows:['No records in this fictional sample.'],[],{paperPreview:true,paperMeta:state.printerLoop&&Object.hasOwn(loopPrinterLabels,state.printerMode)?'Fictional panel 1 · Loop '+state.printerLoop+' · '+rows.length+' entries':rows.length+' fictional entries',
      note:'Adapted local paper preview; original printed report layout is not claimed. No printer, file, export, threshold, configuration or hardware action. Exit returns to the selected report menu.'});
  }
  if(state.screen==='disable-menu')return deviceScreen('Disable / Enable',[],[
    ['current-disablements','Current Disablements'],['disable-zone','Zone',true],['disable-device','Device',true],
    ['disable-group','Output Group',true],['disable-output','Output',true]],
    {note:'Only the existing-record report is available. This fictional trainer cannot disable, restore or otherwise alter any zone, device or output.'});
  if(state.screen==='current-disablements'){
    const rows=state.scenario==='disabled'?currentDisablements:[];
    return deviceScreen('Current Disablement List',rows.length?['Existing synthetic records only',...rows.map(d=>d.id+' · '+d.label)]:['No disablements in this sample.'],
      rows.map((d,i)=>['disabled-record-'+(i+1),d.id+' · View record']),{note:'Read-only current snapshot, not the historic log. No keypad, printing or normalisation actions.'});
  }
  if(state.screen==='disabled-detail'){
    const d=currentDisablements[state.disabledRecord];
    if(d)return deviceScreen('Disablement detail',[d.id+' · '+d.label,d.detail,d.time],[],{note:'Fictional snapshot only; no operational actions.'});
  }
  if(state.screen==='test-menu')return deviceScreen('Test Menu',[],[
    ['lamp-preview','Lamp / Buzzer Test'],['zone-test','Zone Test',true],['complete-test','Complete System Test',true],
    ['test-options','Test Options']],{note:'Only the silent local visual preview and read-only synthetic Test Options report are playable. No equipment is tested.'});
  if(state.screen==='test-options')return deviceScreen('Test Options Menu',[
    'Alarm Outputs During Test · Demo status only','User System Test · Unavailable',
    'Selective Display · Demo status only','Auto Reset · Demo status only','Auto Reset Delay · Not configured in this fixture'],
    [],{note:'Read-only label recognition from the archived guide p53. No option can be enabled, disabled, configured or applied.'});
  if(['lamp-intro','lamp-black','lamp-white'].includes(state.screen)){
    const stage=state.screen.slice(5);
    return deviceScreen('LCD Test',stage==='intro'?['Observe the display change from black to white.','Silent visual demonstration only.']:[],
      [],{lampStage:stage,note:'Training-only LCD preview. Accept steps through two colour samples at your own pace, rather than reproducing unverified hardware timing. Exit cancels immediately; no buzzer or outputs.'});
  }
  if(state.screen==='settings')return deviceScreen('Settings',['Fictional panel only'],[
    ['clock-edit','Set Time / Date'],['show-config','Show Configuration'],['software-versions','Software Versions']]);
  if(state.screen==='clock-edit'){
    const field=clockFields.find(([id])=>id===state.clockField);
    return deviceScreen('Set Time / Date',[
      'Saved demo clock: '+clockLabel(state.clock),
      'Draft: '+clockLabel(state.clockDraft),
      'Selected field: '+field[1]+' · '+pad2(state.clockDraft[field[0]]),
    ],[...clockFields.map(([id,label])=>['clock-field-'+id,label]),
      ['clock-minus','− Decrease'],['clock-plus','+ Increase'],['clock-cancel','Cancel'],['clock-set','Set']],
    {selected:'clock-field-'+state.clockField,note:'This edits only the fictional clock. Set saves the draft for this session; Cancel or Exit discards it. Seconds and device time are not changed.'});
  }
  if(state.screen==='show-config')return deviceScreen('Show Configuration',['Fictional site file','Demo panel 1 · One configured loop card'],
    [],{note:'Illustrative configuration identification only. The trainer cannot load, modify, export or read a real site file.'});
  if(Object.hasOwn(groupSamples,state.screen)){
    const rows=groupSamples[state.screen].filter(group=>state.groupFilter==='all'||group.active);
    return deviceScreen(state.screen==='input-groups'?'Input Groups':'Output Groups',[
      'View: '+(state.groupFilter==='all'?'All groups':'Active groups only'),
      ...rows.map(group=>'Group '+group.id+' · '+group.label+' · '+(group.active?'Active':'Inactive')),
    ],[['group-active','View Active'],['group-all','View All']],
    {selected:'group-'+state.groupFilter,note:'Sample group status only. Changing the filter does not change any group, panel state or output.'});
  }
  if(state.screen==='software-panels')return deviceScreen('Panel Selection',[],[['software-panel-1','Demo Panel 1']]);
  if(state.screen==='software-report')return deviceScreen('Software Versions',['Demo Panel 1','Main card · DEMO-MAIN','Loop card 1 · DEMO-LOOP']);
  if(state.screen==='system-view')return deviceScreen('System View',state.networkFixture?['Fictional two-panel System View fixture']:[],systemItems,{selected:state.systemSelected,
    current:systemItems.find(row=>row[0]===state.systemSelected)?.[1]});
  if(state.screen==='select-panel')return deviceScreen('Panel Selection',[],panelOptions,{selectionList:true,selected:'select-panel-'+state.selectedPanel,note:'Archived p24 panel picker appears on networked systems; here it selects one of two independent fictional read-only device snapshots.'});
  if(state.screen==='panel-summary')return deviceScreen('Panel Summary',[panelName(state)+' · Loop card 1',
    ...panelLoops(state).map(loop=>'Loop '+loop.id+' · '+loop.devices.length+' assigned devices')]);
  if(state.screen==='select-card')return deviceScreen('Card Selection',[panelName(state)],[['card-1','Loop Card 1']],{selectionList:state.networkFixture});
  if(state.screen==='select-loop')return deviceScreen('Loop Selection',[panelName(state)+' · Loop card 1'],
    panelLoops(state).map(loop=>['loop-'+loop.id,'Loop '+loop.id+' · '+loop.devices.length+' devices',!loop.devices.length]),{selectionList:state.networkFixture});
  if(state.screen==='device-list'||state.screen==='device-state'){
    const grid=state.screen==='device-state';
    const list=panelDevices(state).slice(0,20).map(d=>['device-'+d.id,grid?d.id+' · '+conditionFor(d):d.id+' · '+d.location]);
    if(grid)list.push(['device-help','Help']);
    return deviceScreen(grid?'Device State':'Device Selection',[panelName(state)+' · Loop 1'],list,
      {...(grid?{deviceTiles:tiles}:{}),note:grid?'Touch a device tile to open its report. FINDR uses labelled tiles, not the original icon art.':'Only assigned addresses appear in this fictional loop.'});
  }
  if(state.screen==='device-help')return deviceScreen('Device State · Help',[
    'A tile shows a demo address and its current status.','Touch a tile for Device Detail.','This guide revision does not support Device Pre-Alarm here.'],
    [],{deviceTiles:tiles,deviceHelp:true,note:'Archived p37 Help legend adapted with generic icons. Pre-Alarm is shown for recognition only; no active pre-alarm state is simulated.'});
  if(state.screen==='device-detail'){
    const ds=panelDevices(state),d=ds.find(row=>row.id===state.device);
    if(d)return deviceScreen('Device Detail',[panelName(state)+' · Loop 1 · Address '+d.id,d.type,
      d.location+' · Zone '+d.zone,'Device state: '+conditionFor(d),
      'Serial Number: '+serialFor(state,d)+' · Version: not inferred · Map: not inferred','Sensitivity / volume / coverage: not inferred'],
      Object.hasOwn(panelAlgo(state),d.id)?[['algo-data','Algo-Tec Data']]:[],
      {deviceDetailNav:{index:ds.indexOf(d)+1,total:ds.length},...(d.id==='011'?{note:'The archived detector-only report is documented, but this heat-only fixture is reference-only until its channel mapping is verified.'}:{})});
  }
  if(state.screen==='algo-data'){
    const d=panelDevices(state).find(row=>row.id===state.device), rows=panelAlgo(state)[state.device];
    if(d&&rows)return deviceScreen('Algo-Tec Data',[panelName(state)+' · Loop 1 · Address '+d.id,
      d.type+' · Zone '+d.zone],[],{algoData:rows,note:'Synthetic training values only; field names and grouped readout are based on archived RDM0001/3_2 p35. No live readings, thresholds, diagnostic interpretation or device actions.'});
  }
  if(state.screen==='current-fault-list')return deviceScreen('Current Fault List',[],[],{
    faultView:'list',faultRows:faults.map((row,i)=>({...row,key:'current-fault-'+i,number:String(i+1).padStart(3,'0'),selected:i===state.faultIndex})),
    faultSelection:state.faultIndex,
    note:'Read-only current fault list from the archived p28 display. The rows and timestamps are invented; the arrows select a record. Print, keypad and equipment controls are unavailable.'});
  if(state.screen==='detail'&&faults[state.faultIndex]){
    const e=faults[state.faultIndex];
    return deviceScreen('Fault detail',[e.label,e.location,e.time+' · Demo',e.note],[],{note:'Adapted FINDR detail view, not an independently verified separate hardware screen. The underlying fixture stays unchanged.'});
  }
  if (state.screen==='history'||state.screen==='count'){
    const menu=[['all-fires','View All Fires'],['all-non-fires','View All Non Fires'],['types','View By Type'],['count','Historic Alarm Count']];
    if(state.screen==='count')return {title:'Historic Alarm Count',lines:['Historic alarm count = 3'],menu,modal:true,indicators,note:'This fictional count is since the last reset. The user cannot clear it here.'};
    return {title:'History',lines:['Historic Log'],menu,selected:state.selected,current:menu.find(x=>x[0]===state.selected)?.[1],indicators,note};
  }
  if(state.screen==='types')return {title:'Select log type',lines:logTypes.map(x=>x[1]),selectedRow:state.pick,current:logTypes[state.pick][1],
    from:state.from,indicators,historyDate:state.historyDateDraft?{fields:historyFields.map((name,i)=>({name,value:state.historyDateDraft[i]})),active:state.historyDateField,error:state.historyDateError}:null,note:'Today uses the fictional clock date. Date opens a local numerical date/time filter; no host or panel clock is changed.'};
  if(state.screen==='filtered'){
    const [type,label]=logTypes[state.pick], list=filtered(type,state.from,state.dateMode);
    return {title:'View By Type',lines:list.length?list.map(row=>row.date+' '+row.time+' · '+row.label+' · '+row.where):
      ['No matching events in the sample.'], current:label,indicators,note};
  }
  if (state?.screen === 'fire-history' || state?.screen === 'other-history') {
    const fires = state.screen === 'fire-history';
    return {
      title: fires ? 'View all fires' : 'View all non-fires',
      lines: events.filter(event => (event.kind === 'fire') === fires)
        .map(event => event.date + ' ' + event.time + ' · ' + event.label + ' · ' + event.where),
      indicators, note,
    };
  }
  return { title: example.title, menu:[['main-menu','Main Menu · Demo'],['access-preview','Access screen preview']],showLines:true, lines: [...example.lines, ...(state.clock===baseClock?[]:['Demo clock: '+clockLabel(state.clock)])], indicators, note };
}
function view(state){ return {...display(state),demoClock:clockLabel(state.clock),fireCount:state.scenario==='fire'?activeFires.length:0,testCount:state.scenario==='test'?1:0,disabledCount:state.scenario==='disabled'?currentDisablements.length:0,otherCount:state.scenario==='other'?1:0,faultCount:currentFaults(state).length}; }


// Source-backed guide plans use only present touchscreen keys, no hidden demo shortcut.
function guideRoutes(s){
 const nonFire=s.scenario!=='fire',main='main-menu ',sys=main+'main-system ',hist=main+'main-history ';
 const panel=s.networkFixture?'select-panel-1 ':'';
 const item=(title,keys,keywords,end)=>[title,keys,keywords,end];
 return [
  nonFire?item('Read today’s fault history',hist+'types type-2 today accept','event log historical filters today','filtered'):null,
  nonFire?item('Open the History Date keypad',hist+'types date','date time event log filter','types'):null,
  nonFire?item('View all historical fires',hist+'all-fires','past events fire log record','fire-history'):null,
  nonFire?item('View all historical non-fires',hist+'all-non-fires','past events fault history','other-history'):null,
  nonFire?item('Find main-building device detail',sys+'device-detail '+panel+'card-1 loop-1 device-001','detector location device address serial','device-detail'):null,
  nonFire?item('Read main-building detector data',sys+'device-detail '+panel+'card-1 loop-1 device-021 algo-data','analogue values optical heat current last data','algo-data'):null,
  nonFire?item('Read the main-building panel summary',sys+'panel-summary'+(s.networkFixture?' select-panel-1':''),'loop device totals assigned addresses','panel-summary'):null,
  nonFire&&s.networkFixture?item('Find annex panel device detail',sys+'device-detail select-panel-2 card-1 loop-1 device-001','network panel selection annex second panel address','device-detail'):null,
  nonFire?item('View the Device State help legend',sys+'device-state '+panel+'card-1 loop-1 device-help','tile device status icons help missed reply','device-help'):null,
  nonFire?item('Read example software versions',main+'main-settings software-versions software-panel-1','firmware main loop card version','software-report'):null,
  nonFire&&s.printerFitted?item('Preview the last 100 history events',main+'main-printer printer-recent','printer paper local preview optional fitted report','printer-report'):null,
  nonFire?item('Inspect fictional Service Info','access-preview service-info','access recognition service contact panel site','service-info'):null,
  currentFaults(s).length?item('Inspect the first current fault','fault-summary current-fault-0','active current status trouble fault record','detail'):null,
  s.scenario==='disabled'?item('View first existing disablement','disabled-summary disabled-record-1','read existing disablement status current record','disabled-detail'):null,
  s.scenario==='test'?item('Read existing test record','current-test-summary current-test-record','read existing test status current record','current-test-detail'):null,
  s.scenario==='fire'?item('Inspect second current fire event','current-fire-list current-fire-1','active fire alarm details record zone','current-fire-detail'):null,
  s.scenario==='fire'?item('Inspect latest current fire','latest-fire','active fire latest alarm record zone','current-fire-detail'):null,
  nonFire?item('Find the local LCD visual preview',main+'main-test lamp-preview','display lamp visual indicator test','lamp-intro'):null,
 ];
}
const guideInitialState=s=>({...initialState(),clock:s.clock,scenario:s.scenario,networkFixture:s.networkFixture,printerFitted:s.printerFitted});
const guidePosition=s=>[s.scenario,s.fromMain,s.networkFixture,s.printerFitted,s.selectedPanel,s.route,s.device,s.systemSelected,s.faultIndex,s.fireIndex,s.fireReturn,s.disabledRecord,s.dateMode,s.from,s.historyDateDraft,s.historyDateField,s.historyDateDigit];

export const trainer = {
  id: 'protec-6500', menuMapId:'protec-6500',
  title: 'Protec Algo-Tec 6500',
  category: 'Fire',
  fascia: 'protec-6500',
  scope: 'Touchscreen 6500 fascia and selected read-only displays and a session-only demo clock, from the shared 6500/6600 user guide RDM0001/3_2. Not the Protec 6000PLUS repeater. FINDR starts in a fictional training context without login or outputs.',
  image: 'protec-6500.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6500/6600 User Manual · RDM0001/3_2 (archived copy)', url },
  controls: [
    { id: 'main-menu', label: 'Open fictional Main Menu', demo: true },
    { id: 'fault-summary', label: 'Fault summary · view' },
    { id: 'history', label: 'Open History demo', demo: true },
    { id: 'system-view', label: 'Open System View demo', demo: true },
    { id: 'settings-demo', label: 'Open Settings demo', demo: true },
    { id: 'all-fires', label: 'View all fires' },
    { id: 'all-non-fires', label: 'View all non-fires' },
    ...['types','count','exit','ok','today','date','accept','up','down'].map(id=>({id,label:id})),
    ...logTypes.map((row,i)=>({id:'type-'+i,label:row[1]})),
    {id:'demo-printer-option',label:'Switch fictional printer fitted / unavailable',demo:true},
    {id:'demo-network-option',label:'Switch fictional single / two-panel System View',demo:true},
    { id: 'demo-normal', label: 'Show normal example', demo: true },
    {id:'demo-device-faults',label:'Show existing fictional device faults',demo:true},
    {id:'demo-link-faults',label:'Show sample network and interface faults',demo:true},
    {id:'demo-other',label:'Show existing fictional Other information',demo:true},
    { id: 'demo-auxiliary', label: 'Show sample auxiliary supply fault', demo: true },
    {id:'demo-multiple-faults',label:'Show multiple current faults',demo:true},
    { id:'demo-disabled',label:'Show existing fictional disablements',demo:true },
    { id:'demo-current-test',label:'Show existing fictional test status',demo:true },
    { id:'demo-fire',label:'Show fictional active fire events',demo:true },
    { id: 'demo-return', label: 'Return to sample status', demo: true },
  ],
  workflows: [
    {...page(24,'Select a panel in the fictional two-panel System View','Switch fictional single / two-panel System View, then choose Device Detail, Device State or Panel Summary. Select the main building or annex and browse only its existing records. Single-panel practice skips the picker. No network connection or configuration.'),mapNode:'device-panel-selector'},
    {...page(59,'Explore the optional Printer Menu','Switch the fictional printer option on. The Main Menu now contains Printer Menu. Preview the existing current faults, disablements and tests from the appropriate sample. Switch the option off and the menu disappears. No actual printing or paper loading.'),mapNode:'printer-menu'},
    {...page(60,'Preview loop device and last-100 reports','In the fictional Printer Menu choose Loop Device Reports and a populated or empty synthetic loop, or preview the original single last-100 report. All values and records are fictional; no physical printer or export.'),mapNode:'printer-loop-reports'},

    {...page(26,'Review fictional Service Info','Open the separate access-screen preview and choose Service Info. Read the fictional contact/site identification card, then Exit twice. No credentials, contractor code or upgrade action are available.'),mapNode:'service-info'},
    {...page(27,'Review Other information','Open the generic fictional Other information record from its status count. The exact individual event type is not inferred; use Exit to return to the unchanged status.'),mapNode:'other-info-summary'},
    {...page(37,'Read the Device State tiles and Help','Load the fictional device-fault status; view populated Loop 1 and compare missed-reply/fault tile markings. Help shows the archived legend; pre-alarm remains recognition only. Choose a tile for Device Detail.'),mapNode:'device-state-tiles'},
    {...page(33,'Browse Device Details and identity','In Device Detail, the arrows browse existing fictional assigned addresses. Compare an address with its invented serial placeholder. Operational controls remain unavailable; Exit returns to the previous selection.'),mapNode:'device-address-identity'},

    {...page(29,'Recognise first and latest active fire events','Choose the fictional active-fire scenario. Inspect first and latest event cards and the total zones, without operating any equipment. The current list is distinct from the historical fire log.'),mapNode:'fire-alarm-display'},
    {...page(30,'Inspect the current fire list and details','Use View All Fires in the fictional status screen, then select one of three example records. Exit returns to the list; the display automatically returns to the active summary after 30 seconds of inactivity.'),mapNode:'first-latest-fire'},
    {...page(27,'Read an existing test status','Choose the existing fictional test-status example and open its Tests summary. Inspect the sample record and Exit to the unchanged status. This is not the Test Menu, historical tests, or a test operation.'),mapNode:'test-summary'},
    {...page(40,'Read the existing fictional disablements','Select the existing-record scenario, then open the Disabled summary at the top of the practice touchscreen. Open a synthetic record and Exit to the same list. The Main Menu also has a read-only current report; no equipment state changes.'),mapNode:'disablement-summary'},
    {...page(31,'Navigate the sample Main Menu','Open the fictional Main Menu and choose System View, Settings, History or Test Menu. Exit returns to the same local menu. This does not log into a real panel.'),mapNode:'system-view'},
    {...page(51,'Recognise the LCD visual test','In the fictional Main Menu, choose Test Menu, then Lamp / Buzzer Test. The silent preview changes from black to white when you advance with Accept. Exit cancels without modifying the example.'),mapNode:'test-menu-reference'},
    {...page(53,'Read the test-option labels','In Test Menu, open Test Options and identify the archived labels shown as a read-only fixture. Exit returns to Test Menu; nothing is applied.'),mapNode:'test-options-report'},
    {...page(50, 'Read example card firmware versions', 'Open the Settings demo and choose Software Versions. Choose Demo Panel 1 to read the fictional cards and firmware. Exit returns to panel selection.'),mapNode:'software-versions'},
    {...page(48,'Adjust the demo clock','Open Settings, choose Set Time / Date, pick a field and use the minus/plus controls. Set commits a fictional date/time; Cancel leaves it unchanged. History’s Today filter follows the saved demo date. This editor is adapted for touch and never changes the host clock.'),mapNode:'clock-display-reference'},
    {...page(49,'Read the fictional site file summary','Open Settings and choose Show Configuration. Read the illustrative summary and Exit; no file changes are offered.'),mapNode:'show-config'},
    {...page(38,'Compare active and all input groups','Open System View → Input Groups. Compare the fictional active list with View All, then switch back using View Active.'),mapNode:'input-groups'},
    {...page(39,'Compare active and all output groups','Open System View → Output Groups. Use View All and View Active; these are only filters and no output changes.'),mapNode:'output-groups'},
    {...page(35,'Recognise the detector data readout','In fictional System View, choose Device Detail and address 021 to open Algo-Tec Data. Compare the two labelled current / last activated groups, then Exit to the same device. All values are invented for the training example.'),mapNode:'algo-data'},
    page(36, 'Read the panel summary', 'Open System View and choose Panel Summary to compare assigned devices on both fictional loops. The single-panel scenario skips the panel picker.'),
    page(37, 'Inspect loop devices by state', 'Choose Device State, Loop Card 1 and populated Loop 1. Open a numbered device tile, then Exit to return to the same list.'),
    page(33, 'Find the same device through Device Detail', 'Open Device Detail, choose Loop Card 1 and populated Loop 1, then select an assigned address to read its sample report.'),
    page(13, 'Recognise the paired fault indications', 'Find General Fault and Aux Supply Fault in the fictional auxiliary supply example.'),
    {...page(28,'Browse the Current Fault List','Choose the fictional multiple-fault scenario, select the fault count and browse the existing rows using the arrows. A selected row opens an adapted local detail, then Exit returns to the list. No keypad, print, reset or equipment actions.'),mapNode:'current-fault-list'},
    page(55, 'Filter fire history', 'In History, view the historical fire entry on its own. These are synthetic events.'),
    page(56, 'Filter non-fire history', 'Switch to non-fires and confirm the sample faults appear without the fire event.'),
    page(57, 'Use the log-type filter', 'View By Type highlights the chosen category. Try Faults and Today, then Accept. Date opens a fictional numeric date/time dialog based on p57. Only the five independently confirmed categories are included.'),
    page(58, 'Read the Historic Alarm Count', 'Open the read-only popup, then OK to return to the selected menu option.'),
  ],
  initialState, press, view, guideRoutes, guideInitialState, guidePosition,
};
