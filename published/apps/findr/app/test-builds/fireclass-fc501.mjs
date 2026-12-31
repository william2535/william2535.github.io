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
// Small fictional inventory for this exercise, not the aggregate loop report.
const points=[
  [{address:5,label:'Lobby smoke',zone:2,smoke:12},{address:10,label:'Store smoke',zone:5,smoke:8}],
  [{address:21,label:'Landing smoke',zone:7,smoke:9}],
  [],
];
const address=n=>String(n).padStart(3,'0');
const row=s=>points[s.loop][s.point];
const nearest=(rows,n)=>rows.reduce((best,d,i)=>Math.abs(d.address-n)<Math.abs(rows[best].address-n)?i:best,0);
const listNames=['DIS. Zones','Dis. Dev.','Dis. Part','Walk Test','Faults','Warnings','Dev. in test'];
const zoneNames={2:'Demo lobby',5:'Demo store',7:'Demo landing'};
// FC501 manual v9.0, tables 24–25 and p.27. A Level 1 observer can
// read a prepared walk test. No Level 2 changes are made by the observer.
const walkZones=[2,7];
const inTest=(s,zone)=>s.scenario==='walk'&&walkZones.includes(zone);
function listItems(s,list=s.list){
  if(list===4&&s.scenario==='fault')return ['L1 · 010 · Demo store smoke','Demo panel · sample supply fault'];
  if(s.scenario!=='walk')return [];
  if(list===3)return walkZones.map(n=>'Zone '+n+' · '+zoneNames[n]);
  if(list===6)return points.flatMap((loop,i)=>loop.filter(d=>inTest(s,d.zone))
    .map(d=>'L'+(i+1)+' · '+address(d.address)+' · '+d.label+' · Z'+d.zone));
  return [];
}
const init=()=>({screen:'main',logParent:null,filter:0,index:0,field:0,scenario:'normal',zone:1,list:0,brightness:2});
const entries=s=>s.filter===0?sample:sample.filter(x=>x.kind===types[s.filter]);
const bound=(n,max)=>Math.min(Math.max(n,0),Math.max(max-1,0));
function press(s,k){
  if(['demo-normal','demo-fault','demo-walk'].includes(k))return {...init(),scenario:k.slice(5)};
  if(k==='escape'){
    if(s.screen==='main')return s;
    if(s.screen==='device-info')return {...s,screen:'device-select'};
    if(s.screen==='device-select')return {...s,screen:'device-loop',typed:''};
    const screen=s.screen==='log'?s.logParent:['analyze','lists'].includes(s.screen)?'main':s.screen==='list'?'lists':'analyze';
    return {...init(),screen,scenario:s.scenario,brightness:s.brightness};
  }
  const openLog=()=>({...s,screen:'log',logParent:s.screen,filter:0,index:0,field:0});
  if(s.screen==='main'){
    if(k==='key-1')return {...s,screen:'analyze'};
    if(k==='key-2')return {...s,screen:'lists'};
    if(k==='up'||k==='down')return {...s,brightness:bound(s.brightness+(k==='up'?1:-1),5)};
    if(k==='key-3')return openLog();
    return s;
  }
  if(s.screen==='analyze'){
    if(k==='key-1')return {...s,screen:'loops',loop:0};
    if(k==='key-2')return {...s,screen:'device-loop',loop:0,point:0,typed:''};
    const screens={'key-3':'zones','key-4':'outputs','key-5':'network','key-6':'communicator','key-7':'options'};
    if(screens[k])return {...s,screen:screens[k],zone:1};
    if(k==='key-8')return openLog();
    if(k==='key-9')return {...s,screen:'firmware'};
    if(k==='key-0')return {...s,screen:'panel'};
    return s;
  }
  if(s.screen==='zones'&&(k==='left'||k==='right'))return {...s,zone:Math.max(1,Math.min(32,s.zone+(k==='right'?1:-1)))};
  if(s.screen==='lists'&&/^key-[1-7]$/.test(k))return {...s,screen:'list',list:Number(k.slice(-1))-1,index:0};
  if(s.screen==='list'&&(k==='up'||k==='down'))return {...s,index:bound(s.index+(k==='up'?1:-1),listItems(s).length)};
  if(s.screen==='loops'&&(k==='up'||k==='down'))return {...s,loop:bound(s.loop+(k==='up'?1:-1),subloops.length)};
  if(s.screen==='device-loop'){
    if(k==='enter')return {...s,screen:'device-select',point:0,typed:''};
    if(k==='left'||k==='right')return {...s,loop:bound(s.loop+(k==='right'?1:-1),points.length)};
    if(/^key-[123]$/.test(k))return {...s,loop:Number(k.slice(-1))-1};
    return s;
  }
  if(s.screen==='device-select'||s.screen==='device-info'){
    const rows=points[s.loop];
    if(!rows.length)return s;
    if(k==='left'||k==='right')return {...s,point:bound(s.point+(k==='right'?1:-1),rows.length),typed:''};
    if(s.screen==='device-info')return s;
    if(k==='enter')return {...s,screen:'device-info'};
    if(/^key-[0-9]$/.test(k)){
      const typed=(s.typed.length===3?'':s.typed)+k.slice(-1);
      return {...s,typed,point:nearest(rows,Number(typed))};
    }
    return s;
  }
  if(s.screen!=='log')return s;
  const filter=/^key-([1-7])$/.exec(k)?.[1];
  if(filter)return {...s,filter:Number(filter),index:0,field:0};
  if(k==='up'||k==='down')return {...s,index:bound(s.index+(k==='up'?-1:1),entries(s).length),field:0};
  if(k==='right'||k==='left')return {...s,field:bound(s.field+(k==='right'?1:-1),3)};
  return s;
}
function view(s){
  const note='Offline historical practice. Event types describe fictional recorded entries and never switch on a panel, output or test.';
  if(s.screen==='main')return {title:'FC501 · Main screen',lines:[s.scenario==='fault'?'Fictional fault shown':s.scenario==='walk'?'Walk test · 2 zones':'System normal','Access level 1','1 · Analyze','2 · View lists','3 · View event log'],brightness:s.brightness,note};
  if(s.screen==='analyze')return {title:'Level 1 · ANALYZE',lines:['1 Loop · 2 Device','3 SW zone · 4 Output','5 Network · 6 Communic.','7 Options · 8 Log','9 FW ver. · 0 Panel'],note};
  if(s.screen==='zones'){
    const zoneStatus=i=>zoneNames[i]?(s.scenario==='fault'&&i===5?'F':'_'):':';
    const selected=zoneStatus(s.zone);
    const grid=Array.from({length:4},(_,r)=>Array.from({length:8},(_,c)=>zoneStatus(r*8+c+1)).join(' '));
    return {title:'Level 1 · SW zone '+s.zone,lines:[...grid,zoneNames[s.zone]||'Unassigned',inTest(s,s.zone)?'WALK TEST':selected==='F'?'FAULT':selected==='_'?'ST-BY':'UNUSED'],note:'Left / Right selects a software zone. Status letters show fictional conditions only.'};
  }
  if(s.screen==='outputs')return {title:'Level 1 · Outputs',lines:['SC: __  __','OC: __  __','__ = Standby (sample)'],note:'Read-only compact example. No outputs can be controlled.'};
  if(s.screen==='network')return {title:'Level 1 · Network',lines:['Repeaters 1–4: OK! — — —','MFI 1–4: — — — —','OK! = Working · — = Not enrolled'],note};
  if(s.screen==='communicator')return {title:'Level 1 · Communic.',lines:['Type: IP (illustrative)','Status: demonstration only','FW: DEMO · IP: 192.0.2.1'],note:'Reserved example IP; nothing connects to a network.'};
  if(s.screen==='options')return {title:'Level 1 · Options',lines:['Operating mode','DAY (sample)'],note:'View only. No operating mode can be altered.'};
  if(s.screen==='lists')return {title:'Level 1 · View lists',lines:listNames.map((name,i)=>String(i+1)+' · '+name+(listItems(s,i).length?' ('+listItems(s,i).length+')':'')),note:'Choose a list. Only fictional records are displayed.'};
  if(s.screen==='list'){
    const rows=listItems(s);
    return {title:'Level 1 · '+listNames[s.list],lines:[(rows.length?s.index+1:0)+' / '+rows.length,rows[s.index]||'No sample entries'],note:'Up / Down browses records. Esc returns to lists. Read-only; no panel commands.'};
  }
  if(s.screen==='loops'){
    const shown=subloops[s.loop];
    return {title:'Level 1 · Loop '+(s.loop+1),lines:[
      'Detectors: '+shown.detectors,'Modules: '+shown.modules,
      'Status: '+(s.scenario==='fault'&&s.loop===1?'Sample fault':'Working (sample)'),
      'Total loops current: 75 mA · demo'
    ],note:'Up selects the next example loop. Down goes to the previous one. Limits are not simulated; these are only fictional readings.'};
  }
  if(s.screen==='device-loop')return {title:'Level 1 · ANALYZE',lines:['Choose loop',points.map((_,i)=>i===s.loop?'[L'+(i+1)+']':'L'+(i+1)).join('  ')],note:'Select 1–3 or use Left/Right, then Enter. This exercise uses a small set of fictional points.'};
  if(s.screen==='device-select'){
    const d=row(s);
    if(!d)return {title:'Loop '+(s.loop+1)+' · Device',lines:['No sample devices'],note:'Press Esc to pick another loop.'};
    const valid=!s.typed||Number(s.typed)===d.address;
    return {title:'Loop '+(s.loop+1)+' · Device',lines:[
      'Add: '+(valid?'['+address(d.address)+']':'<'+address(Number(s.typed))+'>'),
      points[s.loop].map((p,i)=>i===s.point?'[D'+address(p.address)+']':'D'+address(p.address)).join('  '),
      d.label
    ],note:'Try 006 on Loop 1. Angle brackets mark an address not enrolled here. The bracketed D number is the point Enter will open. Left/Right browses points.'};
  }
  if(s.screen==='device-info'){
    const d=row(s), fault=s.scenario==='fault'&&s.loop===0&&d.address===10;
    return {title:d.label,lines:[
      'L'+(s.loop+1)+':'+address(d.address)+' · Zone '+d.zone,
      fault?'FAULT':inTest(s,d.zone)?'IN TEST':'WORKING',
      fault?'Readings unavailable':'S · Analogue '+d.smoke+'% (demo)'
    ],note:'Left/Right reads the next or previous point. Esc returns to address selection. Readings are fictional and are only shown for working devices.'};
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
  scope:'FC501-L/H/HK Level 1 practice: all ten Analyze report entries, seven view-list reports and fictional Event Log records. Based on user manual release 9.0. No real panel access, tests, or setup.',
  controls:[
    ...Array.from({length:10},(_,i)=>({id:'key-'+i,label:'Key '+i})),
    {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'escape',label:'Escape'},{id:'enter',label:'Enter'},
    {id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-fault',label:'Show fictional fault',demo:true},
    {id:'demo-walk',label:'Load sample walk test',demo:true},
  ],
  guideInitialState:s=>({...init(),scenario:s.scenario}),
  guidePosition:s=>[s.screen,s.loop||0,s.point||0,s.zone||1,s.list||0,s.filter||0,s.index||0,s.field||0],
  guideRoutes:()=>[
    ['View zones in walk test','key-2 key-4','zones in test walk mode'],
    ['View devices in test','key-2 key-7','detectors in test walk mode'],
    ['Read a detector value','key-1 key-2 enter enter','device analyse loop 1 analogue'],['Read the event log','key-3','events faults history'],['Find firmware versions','key-1 key-9','FW software version'],
    ['View software zones','key-1 key-3','zone status map'],['View outputs report','key-1 key-4','output status'],['View network devices','key-1 key-5','repeater mfi network status'],['View communicator status','key-1 key-6','communicator IP status'],['View operating mode','key-1 key-7','options day night'],['View active faults list','key-2 key-5','current active fault list'],['View loop report','key-1 key-1','loop counts'],['View panel information','key-1 key-0','panel information'],['View historical faults','key-3 key-5','fault log history']
  ],
  workflows:[
    {mapNode:'view-walk-test',label:'Compare zones and devices in test',description:'Load the example walk test. Open View lists, then 4 for zones or 7 for devices. Up shows the next record, Down the previous one. Esc returns to the list menu.',pdfPage:23},
    {mapNode:'zones',label:'Read software zone status',description:'Browse the compact zone display with Left and Right. Fault and healthy samples use the same fictional inventory; Escape returns to Analyze.',pdfPage:20},
    {mapNode:'outputs',label:'Read the outputs report',description:'View compact sample output status and return with Escape. No output can be operated.',pdfPage:20},
    {mapNode:'network',label:'Read network devices',description:'Compare fictional repeater and MFI inventory status. Nothing connects to a network.',pdfPage:21},
    {mapNode:'communicator',label:'Read communicator information',description:'View fictional communicator type, firmware and reserved sample IP address.',pdfPage:21},
    {mapNode:'options',label:'Read operating mode',description:'View the example operating mode without changing it.',pdfPage:21},
    {mapNode:'view-lists',label:'Read active fault lists',description:'From the main display choose View lists, then Faults. Use Up or Down to browse and Escape to return. The records are fictional.',pdfPage:23},
    {mapNode:'analyze',label:'Use the Analyze menu',description:'From the main screen press 1, then 1 for Loop, 2 for Device, 8 for Log, 9 for FW Versions or 0 for Panel. Other report entries are available in the same menu. Escape returns to Analyze.',pdfPage:17},
    {mapNode:'loop',label:'Compare sample detector and module counts',description:'In Analyze choose Loop. Up selects the next example loop and Down selects the previous one. Escape returns to Analyze. Counts and current are fictional.',pdfPage:18},
    {mapNode:'devices',label:'Read a point without mistaking the address',description:'From Analyze press 2. Choose Loop 1 and Enter. Enter 006: compare <006> with [D005]. Enter opens 005, the nearest enrolled sample. Switch to the fictional fault scenario to see why point 010 has no analogue reading.',pdfPage:19},
    {mapNode:'firmware',label:'Compare two read-only reports',description:'FW Versions shows the fictional MB, UI and LC entries. Panel shows separate fictional controller and supply details.',pdfPage:23},
    {mapNode:'log',label:'Open the Event Log from Level 1',description:'From the main display, press 3. That opens the read-only log without changing panel state.',pdfPage:22},
    {label:'Select the fault filter and read an information block',description:'In the log press 5 to select Fault. Up and Down move between records; Right and Left move between fields. Escape returns to the screen that opened the log.',pdfPage:22},
  ],
  initialState:init,press,view,
};
