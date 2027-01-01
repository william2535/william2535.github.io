// EMS FireCell Radio Hub, Rev 3, MK98-99 issue 20. No pairing, RF, configuration or output control.
// Addressed fixtures and battery examples are fictional. Device and shared links have separate snapshots.
const url='https://emsgroup.co.uk/wp-content/uploads/2026/01/MK98-99-FireCell-Programming-Guide-Issue-20.pdf';
const units=[
 {id:'hub',address:1,type:'Hub',text:'Reception'},
 {id:'r1',address:2,type:'RCC01',text:'West wing'},
 {id:'r2',address:6,type:'RCC02',text:'East wing'}
];
const points=[
 {id:'d3',address:3,type:'Optic',text:'Office',via:'r1'},
 {id:'d4',address:4,type:'MCP',text:'West exit',via:'r1'},
 {id:'d5',address:5,type:'I/O',text:'Plant interface',via:'r1'},
 {id:'d7',address:7,type:'Heat',text:'Kitchen',via:'r2'}
];
const all=[...units,...points].sort((a,b)=>a.address-b.address);
const byId=id=>all.find(p=>p.id===id);
const via=p=>byId(p.via);
const pad=n=>String(n).padStart(3,'0');
const address=p=>'L1 A'+pad(p.address);
const detail=p=>address(p)+' · '+p.text;
const byRcc=r=>points.filter(p=>p.via===r.id);
const base={d3:[[34,32],[33,35]],d4:[[35,37],[33,36]],d5:[[31,32],[32,33]],d7:[[35,39],[32,34]],r1:[[68,65],[67,66]],r2:[[61,62],[64,63]]};
const weak={d3:[[11,16],[13,12]],r1:[[8,9],[10,7]]};
const history={d3:30,d4:31,d5:30,d7:33,r1:62,r2:60};
const cases={
 device:{target:'d3',title:'Call 1 · West office',brief:'A003 drops out. Compare a neighbouring point and its communicator.'},
 shared:{target:'r1',title:'Call 2 · West wing',brief:'Several west points have stopped reporting. Compare their common link with the east wing.'},
 battery:{target:'d4',title:'Call 3 · West exit',brief:'A004 reports a fault. Compare both battery packs before choosing a repair.'}
};
const radioCase=s=>s.job!=='battery';
const target=s=>cases[s.job].target;
const jobDevice=s=>byId(target(s));
const sharedDown=s=>s.job==='shared'&&!s.sampled;
const stale=(s,p)=>sharedDown(s)&&p.via==='r1';
const fault=(s,p)=>s.sampled||p.id!==target(s)?'':s.job==='device'?'Signal Fault':s.job==='shared'?'No Signal/PSU':'Battery Fault';
const batteries=(s,p)=>s.job==='battery'&&p.id==='d4'&&!s.repaired?['OK','Low']:['OK','OK'];
const batteryText=(s,p)=>batteries(s,p).map((value,i)=>'P'+(i+1)+' '+value).join(' · ');
const casesKeys=[['demo-device','West office'],['demo-shared','West wing'],['demo-battery','West exit']];
const repairs=[['demo-repair-device','Restore office link'],['demo-repair-rcc','Restore RCC01 link'],['demo-repair-pack','Replace A004 packs']];
const repairKey={device:'demo-repair-device',shared:'demo-repair-rcc',battery:'demo-repair-pack'};
function initialState(job='device'){
 const scenario=Object.hasOwn(cases,job)?job:'device';
 const id=cases[scenario].target,problem=scenario!=='battery';
 return {
  job:scenario,screen:'front',index:0,stack:[],selected:null,channel:0,direction:0,
  values:problem?{...base,[id]:weak[id]}:{...base},global:problem?{...history,[id]:id==='d3'?10:8}:{...history},
  pending:null,idle:0,inspected:false,repaired:false,sampled:false,checked:0,verified:false,feedback:''
 };
}
const root=['Device Status','Add New Device','Assign Device','Remove Device','Hub/RCC Options','Radio Channels','Advanced'];
const deviceOptions=['Fault Status','Alarm Status','Battery Level','Signal Level','Manual Update','RCC Number & Ident','Software Version'];
const options=['Set Hub Addr','Add RCC','Remove RCC','Hub/RCC Status'];
const radioOptions=['Fault Status','Signal Level','Manual Update','Background Level','Radio Channels','Ident','Software Version','Refresh RCC'];
const advanced=['Change Address','Dev RCC Listing','Global Batt Stat','Global Sig Stat','Individual Test','Start Fast Test','RCC Comms Path','Chg RCC Comm Path','Replace RCC','Sounder Mode','Call in verify','Analogue 35 mode','Audio Detect','Batt Smoothing'];
const menuRows=s=>({
 main:root,devices:points,deviceOptions,hubOptions:options,units,unitOptions:radioOptions,
 advanced,assignment:units.slice(1),assigned:byRcc(byId(s.selected)||units[0]),batteries:points,signals:all.slice(1),path:units.slice(1)
})[s.screen];
const position=s=>({screen:s.screen,index:s.index,selected:s.selected});
const push=(s,screen,selected=s.selected)=>({...s,screen,index:0,selected,stack:[...s.stack,position(s)],direction:0,channel:0,idle:0,feedback:''});
const back=s=>!s.stack.length?s:{...s,...s.stack.at(-1),stack:s.stack.slice(0,-1),direction:0,channel:0,idle:0,feedback:''};
const front=s=>({...s,screen:'front',index:0,selected:null,stack:[],idle:0,direction:0,channel:0,feedback:''});
const isSignal=s=>s.screen==='pointSignal'||s.screen==='unitSignal';
const tickActive=s=>s.screen!=='front'||!!s.pending;
const controlAvailable=(s,key)=>{
 if(!key.startsWith('demo-'))return true;
 if(casesKeys.some(([k])=>k===key))return true;
 return repairs.some(([k])=>k===key)&&!s.repaired;
};
function tick(s){
 if(!tickActive(s))return s;
 let next=s.screen==='front'?s:{...s,idle:s.idle+1};
 if(s.pending){
  const {id,left,repairedAtRequest}=s.pending;
  if(left>1)next={...next,pending:{...s.pending,left:left-1}};
  else{
   const ok=id===target(s)&&repairedAtRequest&&radioCase(s);
   const blocked=stale(s,byId(id))||id==='r1'&&s.job==='shared'&&!ok;
   next={...next,pending:null,values:ok?{...s.values,[id]:base[id]}:s.values,sampled:s.sampled||ok,
    feedback:blocked?'No new response. The last reading remains on file.':'Request complete. Return to Signal Level to check both channels.'};
  }
 }
 if(next.idle>=30)return front(next);
 return next;
}
function observe(s){
 const selected=s.selected===target(s);
 if(s.job==='battery'){
  const relevant=(s.screen==='pointBattery'&&selected)||(s.screen==='batteries'&&points[s.index].id===target(s));
  return relevant?{...s,inspected:true,verified:s.sampled}:s;
 }
 if(!isSignal(s)||!selected)return s;
 if(!s.sampled)return {...s,inspected:true};
 const checked=s.checked|(1<<(s.channel*2+s.direction));
 return {...s,checked,verified:checked===15};
}
function fix(s,k){
 if(s.repaired)return s;
 if(!s.inspected)return {...s,feedback:'Read the affected signal or battery display before choosing a repair.'};
 if(k!==repairKey[s.job])return {...s,feedback:'That change leaves the fault in place. Compare the office, west exit and RCC01 readings.'};
 const battery=s.job==='battery';
 return {...s,repaired:true,sampled:battery,checked:0,feedback:battery?'Both packs replaced. Check the battery report again.':'Fixture restored. Request a new sample on the repaired link, then check both directions on both channels.'};
}
function request(s){
 if(s.pending)return {...s,feedback:'A request is still pending. Wait for that sample before asking for another.'};
 return {...push(s,'waiting'),pending:{id:s.selected,left:3,repairedAtRequest:s.repaired}};
}
const unavailable=s=>({...s,feedback:'Reference only. This exercise covers diagnosis and readback.'});
function open(s){
 const i=s.index;
 switch(s.screen){
  case 'front':return push(s,'main');
  case 'main':return i===0?push(s,'devices'):i===4?push(s,'hubOptions'):i===6?push(s,'advanced'):unavailable(s);
  case 'devices':return push(s,'deviceOptions',points[i].id);
  case 'deviceOptions':
   if(i===4)return request(s);
   return push(s,['pointFault','pointAlarm','pointBattery','pointSignal',null,'pointId','pointVersion'][i]);
  case 'hubOptions':return i===3?push(s,'units'):unavailable(s);
  case 'units':return push(s,'unitOptions',units[i].id);
  case 'unitOptions':
   if(i===7||s.selected==='hub'&&(i===1||i===2))return unavailable(s);
   if(i===2)return request(s);
   return push(s,['unitFault','unitSignal',null,'background','channels','ident','unitVersion'][i]);
  case 'advanced':return [1,2,3,6].includes(i)?push(s,advancedScreens[i]):unavailable(s);
  case 'assignment':return push(s,'assigned',units[i+1].id);
  case 'path':return push(s,'pathTarget',units[i+1].id);
  case 'pointSignal':case 'unitSignal':return {...s,direction:1-s.direction};
  default:return s;
 }
}
const advancedScreens={1:'assignment',2:'batteries',3:'signals',6:'path'};
function press(s,k){
 if(k==='tick')return tick(s);
 if(casesKeys.some(([id])=>k===id))return initialState(k.slice(5));
 if(repairs.some(([id])=>k===id))return fix(s,k);
 if(!['push','back','prev','next'].includes(k))return s;
 if(s.screen==='front'&&k!=='push')return s;
 const state={...s,idle:0,feedback:''};
 if(k==='back')return observe(back(state));
 if(k==='push')return observe(open(state));
 if(isSignal(s)||s.screen==='background')return observe({...state,channel:1-s.channel});
 const list=menuRows(s);
 if(!list?.length)return s;
 return observe({...state,index:(s.index+list.length+(k==='next'?1:-1))%list.length});
}
function bench(s){
 const info=cases[s.job],progress=s.verified?'Verified · '+detail(jobDevice(s))+' rechecked':
  s.sampled?radioCase(s)?'New sample · '+[1,2,4,8].filter(n=>s.checked&n).length+' of 4 channel readings checked':'Reopen Battery Level or Global Batt Stat.':
  s.repaired?'Awaiting a fresh reading. Check Manual Update on the repaired link.':
  s.inspected?'Reading inspected. Choose a simulated repair.':'Identify the affected link or battery pack.';
 return {benchTitle:info.title,benchLines:[info.brief,progress,'Office A003 · West exit A004 · Plant A005 · Kitchen A007']};
}
function view(s){
 const p=byId(s.selected),i=s.index,rows=menuRows(s);
 const counts='TOT'+pad(all.length)+' A000 F'+pad(s.sampled?0:1);
 const result=(title,lines=[],note='')=>({title,lines,screen:s.screen,...bench(s),note:s.feedback||note||'Turn to browse. Push to select. Back returns one level.',
  indicators:[{label:'Power',active:true,color:'green'},{label:'Fault',active:!s.sampled,color:'amber'}]});
 const picker=(title,detail='')=>result(title,[detail,(i+1)+' / '+rows.length].filter(Boolean));
 const reading=(p,details)=>result(address(p)+' · '+p.type,[p.text,details]);
 switch(s.screen){
  case 'front':return result(counts,['FireCell · Radio Hub','Push to open'],'Rev 3 training hub. Use the rotary controls to investigate the call.');
  case 'main':case 'hubOptions':case 'advanced':return picker(rows[i]);
  case 'devices':case 'units':{
   const selected=rows[i];
   return picker(address(selected)+' '+(fault(s,selected)?'!':'L')+' '+selected.type,selected.text);
  }
  case 'deviceOptions':case 'unitOptions':return picker(p.type==='I/O'&&i===1?'I/O Status':rows[i],detail(p));
  case 'pointFault':case 'unitFault':return result('Fault Status',[detail(p),fault(s,p)||(stale(s,p)?'Last report · No device faults':'No device faults')]);
  case 'pointAlarm':return reading(p,p.type==='I/O'?'IN 0-0 · OUT 0-0':'No alarms');
  case 'pointBattery':return reading(p,batteryText(s,p));
  case 'pointId':return reading(p,via(p).type+' · ID '+(45000+p.address));
  case 'unitVersion':case 'pointVersion':return reading(p,'Software · Rev 3 demo');
  case 'ident':return reading(p,'ID '+(45000+p.address));
  case 'channels':return reading(p,p.id==='hub'?'Ch 01 / 32':p.id==='r1'?'Ch 04 / 29':'Ch 07 / 26');
  case 'background':return reading(p,'Ch'+(s.channel+1)+' · '+(s.channel?'−102':'−105')+' dB');
  case 'unitSignal':case 'pointSignal':{
   const pair=p.via?['D',via(p).type]:[p.type,'Hub'];
   if(s.direction)pair.reverse();
   const level=s.values[p.id][s.direction][s.channel];
   const old=stale(s,p)||(s.job==='shared'&&p.id==='r1'&&!s.sampled);
   const sample=s.pending?.id===p.id?'Update requested':old?'Last report · Link unavailable':
    p.id===target(s)&&s.sampled?'Refreshed snapshot':'Stored reading';
   return result('Ch'+(s.channel+1)+' '+pair.join(' → '),[pad(level)+' dB · '+address(p),sample],
    'Rotate to change channel. Push to reverse direction. Back returns to Signal Level.');
  }
  case 'waiting':return result(s.pending?.id===p.id?'Update requested':'Request finished',[detail(p),'Back · Return to signal menu'],'This training request takes three seconds. Reopen Signal Level to verify it.');
  case 'assignment':return picker(rows[i].type,byRcc(rows[i]).length+' assigned devices');
  case 'assigned':return picker(p.type+' · '+rows[i].type,detail(rows[i]));
  case 'batteries':return picker(address(rows[i]),batteryText(s,rows[i]));
  case 'signals':return picker(address(rows[i])+' · '+rows[i].type,'24 h · '+pad(s.global[rows[i].id])+' dB');
  case 'path':return picker(rows[i].type+' · '+address(rows[i]),'1 hop · Push for destination');
  case 'pathTarget':return result(p.type+' → Hub',['Direct · '+address(units[0])]);
 }
}
const pointPath='push push push',rccPath='push prev prev prev push prev push next push',advPath='push prev push';
const routes=[
 ['Check the office fault',pointPath+' push','point fault status','pointFault'],
 ['Compare office signals',pointPath+' next next next push','signal level channels office A003','pointSignal'],
 ['Inspect both office battery packs',pointPath+' next next push','pack P1 P2 batteries','pointBattery'],
 ['Check west exit batteries','push push next push next next push','battery level fault A004','pointBattery'],
 ['Identify the office communicator',pointPath+' prev prev push','RCC number ident','pointId'],
 ['Check RCC01 faults',rccPath+' push','shared link no signal fault','unitFault'],
 ['Compare RCC01 signals',rccPath+' next push','hub shared link channel','unitSignal'],
 ['Browse RCC01 members',advPath+' next push push','device listing membership','assigned'],
 ['Compare all battery packs',advPath+' next next push','global battery status','batteries'],
 ['Review the 24-hour signal history',advPath+' next next next push','global sig stat','signals'],
 ['Trace the RCC01 link',advPath+' next next next next next next push push','comms path hops','pathTarget']
];
function guideRoutes(s){
 return [...routes,...(s.pending?[]:[
  ['Request an office reading',pointPath+' next next next next push','manual update detector','waiting'],
  ['Request an RCC01 reading',rccPath+' next next push','manual update communicator','waiting']
 ])];
}
const workflow=(label,pdfPage,description)=>({label,pdfPage,description,sourceUrl:url+'#page='+pdfPage});
export const trainer={
 id:'ems-firecell-radio-hub-rev3',menuMapId:'ems-firecell-radio-hub-rev3',title:'EMS FireCell Radio Hub · Rev 3',category:'Fire',packId:'ems-fire',
 fascia:'firecell-rotary',image:'ems-firecell-2xa.webp',deviceImage:'ems-firecell-radio-hub-fcx-500-004.webp',
 scope:'Three fictional call-outs. Check the radio links and battery packs, choose a repair and verify it on the hub. Rev 3 diagnostics only. Changes to the installation are unavailable.',
 source:{title:'EMS FireCell Programming Manual · MK98-99 Issue 20 · Rev 3',url},
 workflows:[
  workflow('Use the rotary menus',17,'Rotate to browse, push to select and use Back to return. Inactivity returns the display to standby.'),
  workflow('Compare battery packs',21,'Read P1 and P2 for A004. Check again after the simulated replacement.'),
  workflow('Identify a weak point',22,'Compare both channels and directions on the device link. Request a fresh sample after a repair.'),
  workflow('Compare the common link',27,'Check the RCC01 link to the hub against RCC02. The last reading can outlive a loss of communication.'),
  workflow('Request a fresh RCC reading',28,'Wait for the request to complete and revisit Signal Level.'),
  workflow('Find affected devices',32,'Browse the devices assigned to the same communicator.'),
  workflow('Compare the previous 24 hours',33,'The historical summary remains separate from a single new sample.'),
  workflow('Trace the route to the hub',34,'Read the hop count and check the next unit on the direct path.')
 ],
 controls:[{id:'prev',label:'↶ Turn'},{id:'push',label:'Push'},{id:'next',label:'Turn ↷'},{id:'back',label:'Back'},
  ...[...casesKeys,...repairs].map(([id,label])=>({id,label,demo:true}))],
 initialState,press,view,tick,tickActive,controlAvailable,guideRoutes,guideInitialState:front,
 guidePosition:s=>[s.selected,s.channel,s.direction,s.stack.map(({screen,index})=>[screen,index])]
};
