const manual='https://www.eaton.com/content/dam/eaton/products/safety-security-emergency-communications/fire/addressable/cf3000-panel/en/eaton-fire-addressable-control-panel-cf3000-manual-25-14682-en.pdf';
const preAlarms=Object.freeze([Object.freeze({id:'pre-demo',zone:5,point:'Demo east lobby',time:'10:13',detail:'Fictional pre-alarm record'})]);
const fires=Object.freeze([
  {id:'fire-demo-east',zone:3,point:'Demo east stair',time:'10:22',detail:'Smoke detector in fire'},
  {id:'fire-demo-loading',zone:8,point:'Demo loading bay',time:'10:24',detail:'Call point in fire'},
].map(Object.freeze));
const faults=Object.freeze([
  {id:'north',zone:4,point:'Demo north lobby',time:'10:09',detail:'Detector missing'},
  {id:'store',zone:7,point:'Demo store room',time:'10:14',detail:'Device fault'},
].map(Object.freeze));
const log=Object.freeze([
  {id:'latest',type:'Restore',time:'10:19',zone:2,point:'Demo entrance',detail:'Fault restored'},
  {id:'store',type:'Fault',...faults[1]},
  {id:'north',type:'Fault',...faults[0]},
  {id:'test',type:'Test',time:'10:06',zone:3,point:'Demo workshop',detail:'Historical test record'},
  {id:'fire',type:'Fire',time:'10:04',zone:2,point:'Demo entrance',detail:'Historical fire record'},
  {id:'normal',type:'Status',time:'10:00',zone:null,point:'Demo control panel',detail:'System healthy'},
].map(Object.freeze));
export const logFilters=Object.freeze([
  ['all','Show All'],['fire','Show Fires'],['fault','Show Faults'],['test','Show Tests'],
].map(Object.freeze));
const disabledCategories=Object.freeze([['zone','Zone'],['addresses','Addresses'],['io','I/O']].map(Object.freeze));
const sampleDisabled=Object.freeze([{id:'sample-address',zone:6,point:'Demo workshop',detail:'Loop 1 · Address 014 · Smoke detector'}].map(Object.freeze));
const printChoices=Object.freeze([
 ['all','Print All Log Records'],['fire','Print Fire Log'],['recent','Print Last 10 Log Records'],['fault','Print Fault Log'],['disabled','Print Disablements'],['test','Print Test Log'],['current-fault','Print Current Faults'],['current-fire','Print Current Fires']
].map(Object.freeze));
// CF3000, 25-14682-A pp.77 and 79. The maintenance text gives a five-minute window.
const dialogs={
  'weekly-confirm': ['Weekly Test','Start the weekly test?', [['weekly-yes','Yes'],['weekly-no','No']]],
  'weekly-wait': ['Weekly Test','Awaiting alarm signal · automatic reset after 5 minutes.', [['weekly-cancel','Cancel']]],
  'weekly-hit': ['Weekly Test','Zone 3 · Workshop call point registered. Reset to finish.', [['weekly-reset','Reset']]],
  'config-menu': ['Check Config.', 'Choose a check.', [['check-auto','Check Auto Config'],['config-exit','Exit']]],
  'config-confirm': ['Check Auto Config','Check the sample loop for changes?', [['config-yes','Yes'],['config-no','No']]],
  'config-result': ['Check Auto Config','', [['config-back','Back'],['config-exit','Exit']]],
};
const testing=s=>s.screen==='weekly-wait'||s.screen==='weekly-hit';
const controlAvailable=(s,key)=>key!=='demo-weekly-point'||(s.screen==='weekly-wait'&&s.mode==='supervisor');
function pressDialog(s,key){
  if(s.mode!=='supervisor')return s;
  const back={...s,screen:'others',weeklyDeadline:null};
  if(testing(s)&&Date.now()>=s.weeklyDeadline)return {...back,screen:'status'};
  switch(s.screen){
    case 'weekly-confirm':
      if(key==='weekly-no')return back;
      if(key==='weekly-yes')return {...s,screen:'weekly-wait',weeklyDeadline:Date.now()+300000};
      break;
    case 'weekly-wait':
      if(key==='weekly-cancel')return back;
      if(key==='demo-weekly-point'){
        const sequence=s.sequence+1;
        const record={id:'weekly-'+sequence,type:'Test',time:'10:30',zone:3,point:'Demo workshop',detail:'Weekly test · call point registered'};
        return {...s,screen:'weekly-hit',sequence,weeklyRecords:[record,...s.weeklyRecords].slice(0,50)};
      }
      break;
    case 'weekly-hit':
      if(key==='weekly-reset')return {...back,screen:'status'};
      break;
    case 'config-menu':
      if(key==='check-auto')return {...s,screen:'config-confirm'};
      if(key==='config-exit')return back;
      break;
    case 'config-confirm':
      if(key==='config-no')return {...s,screen:'config-menu'};
      if(key==='config-yes')return {...s,screen:'config-result'};
      break;
    case 'config-result':
      if(key==='config-back')return {...s,screen:'config-menu'};
      if(key==='config-exit')return back;
  }
  return s;
}
const init=()=>({weeklyDeadline:null,weeklyRecords:[],sequence:0,printChoice:null,lampPreview:false,disabledCategory:null,scenario:'normal',mode:'public',screen:'status',index:0,filter:'all',newest:true,returnScreen:null,returnIndex:0,logEntry:null});
function visible(state){
  const history=state.weeklyRecords.length?[...state.weeklyRecords,...log]:log;
  if(state.screen==='print'&&state.printChoice){
    const choice=state.printChoice;
    if(choice==='current-fire')return state.scenario==='fires'?fires:[];
    if(choice==='current-fault')return state.scenario==='faults'?faults:[];
    if(choice==='disabled')return state.scenario==='disabled'?sampleDisabled:[];
    return choice==='recent'?history.slice(0,10):choice==='all'?history:history.filter(row=>row.type.toLowerCase()===choice);
  }
  if(state.screen==='fires')return state.scenario==='fires'?fires:[];
  if(state.screen==='pre-alarm')return state.scenario==='pre-alarm'?preAlarms:[];
  if(state.screen==='faults')return state.scenario==='faults'?faults:[];
  if(state.screen!=='log')return [];
  const rows=history.filter(e=>state.filter==='all'||e.type.toLowerCase()===state.filter);
  return state.newest?rows:rows.reverse();
}
function press(state,key){
  if(['healthy','show-faults','show-pre-alarm','show-fires','show-disabled'].includes(key))return {...init(),mode:state.mode,scenario:({healthy:'normal','show-faults':'faults','show-pre-alarm':'pre-alarm','show-fires':'fires','show-disabled':'disabled'})[key]};
  if(dialogs[state.screen])return pressDialog(state,key);
  if(state.screen==='print'){
    if(key==='exit-print')return {...state,screen:'others',printChoice:null,index:0};
    if(key==='print-back')return {...state,printChoice:null,index:0};
    const choice=printChoices.find(([id])=>key==='print-'+id);
    if(choice)return {...state,printChoice:choice[0],index:0};
  }else if(state.screen==='lamp'){
    if(key==='lamp-exit')return {...state,screen:'others',lampPreview:false};
    if(key==='lamp-preview')return {...state,lampPreview:true};
    return state;
  }else if(state.screen==='log'){
    if(key==='exit-log')return {...state,screen:state.returnScreen,index:state.returnIndex,returnScreen:null,returnIndex:0,logEntry:null};
    if(key==='newest'||key==='oldest')return {...state,newest:key==='newest',index:0};
    if(logFilters.some(([id])=>id===key))return {...state,filter:key,index:0};
  }else{
    if(key==='open-log'||(key==='view-log'&&state.mode==='supervisor'&&state.screen==='others')){
      return {...state,screen:'log',index:0,filter:'all',newest:true,returnScreen:state.screen,returnIndex:state.index,logEntry:key};
    }
    if(state.mode==='supervisor'&&state.screen==='others'){
      if(key==='weekly-menu')return {...state,screen:'weekly-confirm',index:0};
      if(key==='config-menu')return {...state,screen:'config-menu',index:0};
      if(key==='print-menu')return {...state,screen:'print',printChoice:null,index:0};
      if(key==='lamp-menu')return {...state,screen:'lamp',lampPreview:false,index:0};
    }
    if(key==='supervisor-demo')return {...state,screen:'status',mode:state.mode==='supervisor'?'public':'supervisor',index:0};
    if(key==='disabled-tab'&&state.mode==='supervisor')return {...state,screen:'disabled',disabledCategory:null,index:0};
    if(state.screen==='disabled'&&state.mode==='supervisor'){
      if(key==='disabled-back')return {...state,disabledCategory:null};
      const category=disabledCategories.find(([id])=>key==='disabled-'+id);
      if(category)return {...state,disabledCategory:category[0]};
    }
    if(key==='others-tab'&&state.mode==='supervisor')return {...state,screen:'others',index:0};
    if(key==='fires-tab')return {...state,screen:'fires',index:0};
    if(key==='pre-alarm-tab')return {...state,screen:'pre-alarm',index:0};
    if(key==='faults-tab')return {...state,screen:'faults',index:0};
    if(key==='status-tab')return {...state,screen:'status',index:0};
  }
  if(!['log','faults','pre-alarm','fires','print'].includes(state.screen))return state;
  const rows=visible(state);
  const index=key==='up'||key==='down'?Math.max(0,Math.min(rows.length-1,state.index+(key==='up'?-1:1))):
    typeof key==='string'&&key.startsWith('row-')?rows.findIndex(row=>row.id===key.slice(4)):-1;
  return index<0||index===state.index?state:{...state,index};
}
function view(state){
  const fireCount=state.scenario==='fires'?fires.length:0, active=state.scenario==='faults', preCount=state.scenario==='pre-alarm'?preAlarms.length:0,rows=visible(state),selected=rows[state.index];
  const disabledCounts=disabledCategories.map(([id,label])=>({id,label,count:id==='addresses'&&state.scenario==='disabled'?sampleDisabled.length:0}));
  const disabledRows=state.scenario==='disabled'&&state.disabledCategory==='addresses'?sampleDisabled:[];
  const category=disabledCounts.find(row=>row.id===state.disabledCategory);
  const disabledLines=category?(disabledRows.length?disabledRows.map(row=>row.point+' · Zone '+row.zone+' · '+row.detail):['No sample entries in '+category.label+'.']):['Choose a category to view its sample entries.'];
  const dialog=dialogs[state.screen];
  const title=dialog?.[0]??(state.screen==='print'?'Print · preview':state.screen==='lamp'?'Lamp Test · visual preview':state.screen==='disabled'?'View Disabled':state.screen==='log'?'View Log':state.screen==='others'?'Others':state.screen==='fires'?'Fires':state.screen==='faults'?'Faults':state.screen==='pre-alarm'?'Pre Alarm':fireCount?'Active fire summary':active?'Active fault summary':preCount?'Active pre-alarm summary':state.scenario==='disabled'?'Sample disabled address':'System Healthy');
  const configSummary=active?'Sample loop 1 · missing detector at Demo north lobby, zone 4.':'Sample loop 1 · no configuration changes detected.';
  const lines=dialog?[state.screen==='config-result'?configSummary:dialog[1]]:state.screen==='print'?[state.printChoice?printChoices.find(([id])=>id===state.printChoice)?.[1]+' · '+rows.length+' sample records':'Choose a fictional report to preview.']:state.screen==='lamp'?[state.lampPreview?'Sample indicators illuminated.':'Silent demonstration; no equipment test.']:state.screen==='disabled'?disabledLines:state.screen==='status'?(fireCount?['First event: '+fires[0].point,'Last event: '+fires.at(-1).point]:active?['First event: '+faults[0].point,'Last event: '+faults.at(-1).point]:preCount?['First event: '+preAlarms[0].point,'Last event: '+preAlarms[0].point]:[state.scenario==='disabled'?'1 sample disabled address':'0 active faults']):
    state.screen==='others'?['Select a report or a simulated check.']:selected?[selected.detail]:
    [state.screen==='log'?'No sample events in this filter.':state.screen==='fires'?'No active sample fires':state.screen==='pre-alarm'?'No sample pre-alarms':'No sample faults'];
  return {
    title,lines,rows,selected,printChoices,dialogKeys:dialog?.[2],testZone:state.screen==='weekly-hit'?3:null,lampPreview:state.screen==='lamp'&&state.lampPreview,active,preCount,fireCount,disabledCounts,fireZones:fireCount?fires.map(row=>row.zone):[],total:active?faults.length:0,
    logFilters,
    current:selected?`${selected.time} · ${selected.point} · ${selected.detail}`:'',
    indicators:[{label:'Power On',active:true,color:'green'},{label:'General Fault',active,color:'amber'},{label:'Fire',active:fireCount>0,color:'red'},{label:'System Test',active:testing(state),color:'amber'}],
    note:state.screen==='weekly-wait'?'Use the fictional workshop call point below the panel. No real equipment is connected.':'Offline practice with fictional data. The supervisor role is simulated.',
  };
}
export const trainer=Object.freeze({
  id:'eaton-cf3000',title:'Eaton Cooper CF3000',category:'Fire',menuMapId:'eaton-cf3000',packId:'eaton-cooper-fire',fascia:'eaton-cf3000-touch',
  scope:'UK CF3000 touchscreen practice. Compare active fires, faults and pre-alarms with historical events, and use the simulated Supervisor menu to reach the log, disabled status, Weekly Test and Check Auto Config.',
  image:'eaton-cf3000.webp',
  source:Object.freeze({title:'Eaton CF3000 Installation and Operation Manual · 25-14682-C',url:manual}),
  controlAvailable,
  controls:Object.freeze([
    {id:'demo-weekly-point',label:'Trigger workshop call point · Zone 3',demo:true},
    ...[['weekly-menu','Weekly Test'],['config-menu','Check Config.'],...Object.values(dialogs).flatMap(d=>d[2])]
      .filter(([id],i,keys)=>keys.findIndex(k=>k[0]===id)===i).map(([id,label])=>({id,label})),
    {id:'show-fires',label:'Load two sample fires',demo:true},
    {id:'show-faults',label:'Show two sample faults',demo:true},
    {id:'show-disabled',label:'Load sample disabled address',demo:true},
    {id:'show-pre-alarm',label:'Load a sample pre-alarm',demo:true},
    {id:'healthy',label:'Show healthy sample',demo:true},
    {id:'open-log',label:'Open sample View Log',demo:true},
    {id:'supervisor-demo',label:'Supervisor practice'},{id:'others-tab',label:'Others'},
    {id:'view-log',label:'View Log'},{id:'exit-log',label:'Exit'},
    {id:'status-tab',label:'Status'},{id:'fires-tab',label:'Fires'},{id:'faults-tab',label:'Faults'},{id:'pre-alarm-tab',label:'Pre Alarm'},
    {id:'up',label:'Up'},{id:'down',label:'Down'},
    {id:'newest',label:'Newest'},{id:'oldest',label:'Oldest'},
    ...logFilters.map(([id,label])=>({id,label})),
  ].map(Object.freeze)),
  guideInitialState:s=>({...init(),mode:s.mode,scenario:s.scenario}),
  guidePosition:s=>[s.screen,s.index,s.filter,s.disabledCategory,s.printChoice,s.lampPreview],
  guideRoutes:s=>[
    ['Check fault status','faults-tab','faults warnings active'],['View pre-alarms','pre-alarm-tab','pre alarm status'],['Check the fire list','fires-tab','fires alarms status'],
    ...(s.mode==='supervisor'?[
      ['Start a weekly test','others-tab weekly-menu weekly-yes','weekly test call point'],
      ['Check auto configuration','others-tab config-menu check-auto config-yes','loop changes missing detector'],
      ['View event log','others-tab view-log','history log'],
      ['Filter historical faults','others-tab view-log fault','fault log history'],
      ['Preview historical print report','others-tab print-menu print-fault','print report fault history'],
      ['Preview current fault report','others-tab print-menu print-current-fault','print current active faults'],
      ['View disabled status','disabled-tab disabled-addresses','status disabled address'],
      ['Visual indicator preview','others-tab lamp-menu lamp-preview','lamp LED visual preview']
    ]:[])
  ],
  workflows:Object.freeze([
    {mapNode:'weekly-test',label:'Run a fictional weekly test',description:'In Supervisor practice, select Others and Weekly Test. Confirm, trigger the workshop call point below the panel, then reset. Compare the zone and System Test lamps with the new entry in View Log.',pdfPage:77},
    {mapNode:'check-auto',label:'Check a sample loop for changes',description:'Load two sample faults. In Supervisor practice, open Others, Check Config. and Check Auto Config. Confirm and compare the missing detector with the fault list.',pdfPage:79},
    {mapNode:'print',label:'Preview a sample print report',description:'Compare current sample faults with older log entries using the Print menu. This local preview never sends anything to a printer.',pdfPage:76},
    {mapNode:'lamp-preview',label:'Preview the panel indicators',description:'Open the silent visual illustration of the lamp display. Exit restores the original scenario; no equipment is tested.',pdfPage:76},
    {mapNode:'disabled-test',label:'Read the Disabled / Test status tab',description:'Load a sample disabled address. On the touchscreen choose Supervisor practice, then Disabled / Test. Compare the Addresses and Zone lists. Opening the view does not change device status or run a test.',pdfPage:74},
    {mapNode:'active-fires',label:'Read current fires, not the history',description:'Load two fictional fires, touch Fires and use the touchscreen arrows to compare zones. Show Fires in View Log is a separate historical filter.',pdfPage:68},
    {mapNode:'pre-alarm',label:'Read a pre-alarm without changing the history',description:'Load a fictional pre-alarm and open its touchscreen counter. The detail is separate from historical events. Return to Status when done.',pdfPage:68},
    {mapNode:'status',label:'Read the status counters',description:'Compare the healthy sample with two faults. Touch Faults to browse them without altering the scenario.',pdfPage:68},
    {label:'Find first and last conditions',description:'The status shows the first and last fictional faults. Touch Faults, then use the arrows or select a row.',pdfPage:68},
    {mapNode:'view-log',label:'Open View Log from the touchscreen',description:'Choose Supervisor practice → Others → View Log. Exit returns to Others. The separate sample-log shortcut opens the same records.',pdfPage:78},
    {mapNode:'filters',label:'Compare historical event types',description:'Choose Show Fires, Show Faults or Show Tests, then Newest or Oldest. Selecting a historical event does not change the active panel status.',pdfPage:78},
  ].map(Object.freeze)),
  initialState:init,press,view,
});
