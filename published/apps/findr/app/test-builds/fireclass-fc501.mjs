// FireClass FC501 common documented Level 1 read-only reports. No auth or live equipment.
const manual='https://www.acornfiresecurity.com/index.php?filename=Fireclass%2FFC501+User+Guide_compressed.pdf&route=extension%2Fmodule%2Fdocument%2Fdownload';
const types=['ALL','ALARM','DELAY-TO-ALARM','WARNING','WALK TEST','FAULT','RESTORE','GENERIC'];
const sample=Object.freeze([
  {kind:'RESTORE',stamp:'18:09 03/12/26',site:'Demo panel · Zone 2',device:'Demo lobby detector',cause:'Fictional supply status restored'},
  {kind:'FAULT',stamp:'18:05 03/12/26',site:'Demo panel · Zone 2',device:'Demo lobby detector',cause:'Fictional supply fault'},
  {kind:'FAULT',stamp:'17:42 03/12/26',site:'Demo panel · Zone 5',device:'Demo store detector',cause:'Fictional supervision fault'},
  {kind:'GENERIC',stamp:'17:11 03/12/26',site:'Demo panel · status',device:'Demo controller',cause:'Fictional status entry'},
].map(Object.freeze));
const subloops=[{detectors:6,modules:2},{detectors:4,modules:1},{detectors:0,modules:0}];
const init=()=>({screen:'main',logParent:null,filter:0,index:0,field:0,scenario:'normal'});
const entries=s=>s.filter===0?sample:sample.filter(x=>x.kind===types[s.filter]);
const bound=(n,max)=>Math.min(Math.max(n,0),Math.max(max-1,0));
function press(s,k){
  if(k==='demo-normal'||k==='demo-fault')return {...init(),scenario:k==='demo-fault'?'fault':'normal'};
  if(k==='escape'){
    if(s.screen==='main')return s;
    const screen=s.screen==='log'?s.logParent:s.screen==='analyze'?'main':'analyze';
    return {...init(),screen,scenario:s.scenario};
  }
  const openLog=()=>({...s,screen:'log',logParent:s.screen,filter:0,index:0,field:0});
  if(s.screen==='main'){
    if(k==='key-1')return {...s,screen:'analyze'};
    if(k==='key-3')return openLog();
    return s;
  }
  if(s.screen==='analyze'){
    if(k==='key-1')return {...s,screen:'loops',loop:0};
    if(k==='key-8')return openLog();
    if(k==='key-9')return {...s,screen:'firmware'};
    if(k==='key-0')return {...s,screen:'panel'};
    return s;
  }
  if(s.screen==='loops'&&(k==='up'||k==='down'))return {...s,loop:bound(s.loop+(k==='up'?1:-1),subloops.length)};
  if(s.screen!=='log')return s;
  const filter=/^key-([1-7])$/.exec(k)?.[1];
  if(filter)return {...s,filter:Number(filter),index:0,field:0};
  if(k==='up'||k==='down')return {...s,index:bound(s.index+(k==='up'?-1:1),entries(s).length),field:0};
  if(k==='right'||k==='left')return {...s,field:bound(s.field+(k==='right'?1:-1),3)};
  return s;
}
function view(s){
  const note='Offline historical practice. Event types describe fictional recorded entries and never switch on a panel, output or test.';
  if(s.screen==='main')return {title:'FC501 · Main screen',lines:[s.scenario==='fault'?'Fictional fault shown':'System normal','Access level 1','1 · Analyze','3 · View event log'],note};
  if(s.screen==='analyze')return {title:'Level 1 · ANALYZE',lines:['1 · Loop','8 · Log','9 · FW ver.','0 · Panel','Other options: reference only'],note};
  if(s.screen==='loops'){
    const shown=subloops[s.loop];
    return {title:'Level 1 · Loop '+(s.loop+1),lines:[
      'Detectors: '+shown.detectors,'Modules: '+shown.modules,
      'Status: '+(s.scenario==='fault'&&s.loop===1?'Sample fault':'Working (sample)'),
      'Total loops current: 75 mA · demo'
    ],note:'Up selects the next example loop. Down goes to the previous one. Limits are not simulated; these are only fictional readings.'};
  }
  if(s.screen==='firmware')return {title:'Level 1 · FW Versions',lines:['Main Board · example','MB: DEMO 1.00','UI: DEMO 2.00','LC: DEMO 3.00'],note};
  if(s.screen==='panel')return {title:'Level 1 · Panel',lines:['Panel ID: DEMO-01','Serial: not used in training','PCB: Demo revision A','Supply: Demo mains unit','Batteries: Demo standby set','Auxiliary controller: not fitted (demo)'],note};
  const rows=entries(s), e=rows[s.index], header=(s.filter?'* ':'')+types[s.filter]+' · '+(e?s.index+1:0)+'/'+rows.length;
  const field=e?[e.site,e.device,e.cause][s.field]:'No matching sample entries';
  return {title:'Event log',lines:[header,field,e?.stamp||''],selectedRow:1,current:field,note};
}
export const trainer={
  id:'fireclass-fc501',menuMapId:'fireclass-fc501',title:'FireClass FC501',category:'Fire',packId:'fireclass-fire',
  image:'fireclass-fc501.webp',fascia:'fireclass-fc501-lcd',
  source:{title:'FireClass FC501 user manual · 120.615.011_FC-FC501-P-U 9.0',url:manual},
  scope:'FC501-L/H/HK Level 1 practice: Analyze, loop, firmware and panel reports, and fictional Event Log records. Based on user manual release 9.0. No real panel access, tests, or setup.',
  controls:[
    ...Array.from({length:10},(_,i)=>({id:'key-'+i,label:'Key '+i})),
    {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'escape',label:'Escape'},
    {id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-fault',label:'Show fictional fault',demo:true},
  ],
  workflows:[
    {mapNode:'analyze',label:'Use the Analyze menu',description:'From the main screen press 1, then 1 for Loop, 8 for Log, 9 for FW Versions or 0 for Panel. Escape returns to Analyze.',pdfPage:17},
    {mapNode:'loop',label:'Compare sample detector and module counts',description:'In Analyze choose Loop. Up selects the next example loop and Down selects the previous one. Escape returns to Analyze. Counts and current are fictional.',pdfPage:18},
    {mapNode:'firmware',label:'Compare two read-only reports',description:'FW Versions shows the fictional MB, UI and LC entries. Panel shows separate fictional controller and supply details.',pdfPage:23},
    {mapNode:'log',label:'Open the Event Log from Level 1',description:'From the main display, press 3. That opens the read-only log without changing panel state.',pdfPage:22},
    {label:'Select the fault filter and read an information block',description:'In the log press 5 to select Fault. Up and Down move between records; Right and Left move between fields. Escape returns to the screen that opened the log.',pdfPage:22},
  ],
  initialState:init,press,view,
};
