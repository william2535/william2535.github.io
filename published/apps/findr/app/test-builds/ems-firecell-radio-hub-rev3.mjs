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
// Keep the original call's progress at the top level for the scenario controls.
// The diagram can add a separate call to each other address.
const startJob=job=>({job,inspected:false,repaired:false,sampled:false,checked:0,verified:false});
const work=(s,id)=>id===target(s)?s:s.extra[id];
const update=(s,id,patch)=>id===target(s)?{...s,...patch}:
 {...s,extra:{...s.extra,[id]:{...work(s,id),...patch}}};
const outstanding=(s,id)=>work(s,id)?.sampled===false;
const stale=(s,p)=>p.via&&outstanding(s,p.via);
const fault=(s,p)=>!outstanding(s,p.id)?'':({device:'Signal Fault',shared:'No Signal/PSU',battery:'Battery Fault'})[work(s,p.id).job];
const countFaults=s=>all.filter(p=>outstanding(s,p.id)).length;
const batteries=(s,p)=>work(s,p.id)?.job==='battery'&&!work(s,p.id).repaired?['OK','Low']:['OK','OK'];
const batteryText=(s,p)=>batteries(s,p).map((value,i)=>'P'+(i+1)+' '+value).join(' · ');
const casesKeys=[['demo-device','West office'],['demo-shared','West wing'],['demo-battery','West exit']];
const repairs=[['demo-repair-device','Restore office link'],['demo-repair-rcc','Restore RCC01 link'],['demo-repair-pack','Replace A004 packs']];
const repairKey={device:'demo-repair-device',shared:'demo-repair-rcc',battery:'demo-repair-pack'};
function initialState(job='device'){
 const scenario=Object.hasOwn(cases,job)?job:'device';
 const id=cases[scenario].target,problem=scenario!=='battery';
 return {
  screen:'front',index:0,stack:[],selected:null,channel:0,direction:0,
  values:problem?{...base,[id]:weak[id]}:{...base},global:problem?{...history,[id]:id==='d3'?10:8}:{...history},
  pending:null,idle:0,feedback:'',focus:id,extra:{},...startJob(scenario)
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
   const blocked=stale(s,byId(id))||work(s,id)?.job==='shared'&&!repairedAtRequest;
   const ok=!blocked&&repairedAtRequest&&radioCase(work(s,id));
   if(ok)next=update(next,id,{sampled:true});
   next={...next,pending:null,values:ok?{...s.values,[id]:base[id]}:s.values,
    feedback:blocked?'No new response. The last reading remains on file.':'Request complete. Return to Signal Level to check both channels.'};
  }
 }
 if(next.idle>=30)return front(next);
 return next;
}
function observe(s){
 const id=s.screen==='batteries'?points[s.index].id:s.selected;
 const job=work(s,id);
 if(!job||stale(s,byId(id)))return s;
 if(!radioCase(job))return ['pointBattery','batteries'].includes(s.screen)?
  update(s,id,{inspected:true,verified:job.sampled}):s;
 if(!isSignal(s))return s;
 if(!job.sampled)return update(s,id,{inspected:true});
 const checked=job.checked|(1<<(s.channel*2+s.direction));
 return update(s,id,{checked,verified:checked===15});
}
function fix(s,k,id=target(s)){
 const job=work(s,id);
 if(!job||job.repaired)return s;
 if(stale(s,byId(id)))return {...s,feedback:'Restore the shared link before working on this point.'};
 if(!job.inspected)return {...s,feedback:'Read the affected signal or battery display before choosing a repair.'};
 if(k!==repairKey[job.job])return {...s,feedback:'That change leaves the fault in place. Compare the office, west exit and RCC01 readings.'};
 const battery=job.job==='battery';
 return {...update(s,id,{repaired:true,sampled:battery,checked:0}),feedback:battery?'Both packs replaced. Check the battery report again.':'Fixture restored. Request a new sample on the repaired link, then check both directions on both channels.'};
}
function request(s){
 if(s.pending)return {...s,feedback:'A request is still pending. Wait for that sample before asking for another.'};
 return {...push(s,'waiting'),pending:{id:s.selected,left:3,repairedAtRequest:!!work(s,s.selected)?.repaired}};
}
const unavailable=s=>({...s,feedback:'Reference only. This exercise covers diagnosis and readback.'});
function open(s){
 const i=s.index;
 switch(s.screen){
  case 'front':return push(s,'main');
  case 'main':return i===0?push(s,'devices'):i===4?push(s,'hubOptions'):i===5?push(s,'channels','hub'):i===6?push(s,'advanced'):unavailable(s);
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
  case 'assigned':return push(s,'deviceOptions',menuRows(s)[i].id);
  case 'batteries':return push(s,'pointBattery',points[i].id);
  case 'signals':{
   const link=menuRows(s)[i];
   return push(s,link.via?'pointSignal':'unitSignal',link.id);
  }
  case 'assignment':return push(s,'assigned',units[i+1].id);
  case 'path':return push(s,'pathTarget',units[i+1].id);
  case 'pointSignal':case 'unitSignal':return {...s,direction:1-s.direction};
  default:return s;
 }
}
const advancedScreens={1:'assignment',2:'batteries',3:'signals',6:'path'};
function press(s,k){
 if(k==='tick')return tick(s);
 if(k.startsWith('net-'))return networkPress(s,k);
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
 const faults=countFaults(s),counts='TOT'+pad(all.length)+' A000 F'+pad(faults);
 const result=(title,lines=[],note='')=>({title,lines,screen:s.screen,...bench(s),
  browse:rows?.length>1||isSignal(s)||s.screen==='background',select:!!rows?.length||isSignal(s),note:s.feedback||note||'Turn to browse. Push to select. Back returns one level.',
  indicators:[{label:'Power',active:true,color:'green'},{label:'Fault',active:!!faults,color:'amber'}]});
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
  case 'pointBattery':return reading(p,(stale(s,p)?'Last report · ':'')+batteryText(s,p));
  case 'pointId':return reading(p,via(p).type+' · ID '+(45000+p.address));
  case 'unitVersion':case 'pointVersion':return reading(p,'Software · Rev 3 demo');
  case 'ident':return reading(p,'ID '+(45000+p.address));
  case 'channels':return reading(p,p.id==='hub'?'Ch 01 / 32':p.id==='r1'?'Ch 04 / 29':'Ch 07 / 26');
  case 'background':return reading(p,'Ch'+(s.channel+1)+' · '+(s.channel?'−102':'−105')+' dB');
  case 'unitSignal':case 'pointSignal':{
   const pair=p.via?['D',via(p).type]:[p.type,'Hub'];
   if(s.direction)pair.reverse();
   const level=s.values[p.id][s.direction][s.channel];
   const old=stale(s,p)||(!p.via&&outstanding(s,p.id));
   const sample=s.pending?.id===p.id?'Update requested':old?'Last report · Link unavailable':
    work(s,p.id)?.sampled&&radioCase(work(s,p.id))?'Refreshed snapshot':'Stored reading';
   return result('Ch'+(s.channel+1)+' '+pair.join(' → '),[pad(level)+' dB · '+address(p),sample],
    'Rotate to change channel. Push to reverse direction. Back returns to Signal Level.');
  }
  case 'waiting':return result(s.pending?.id===p.id?'Update requested':'Request finished',[detail(p),'Back · Return to signal menu'],'This training request takes three seconds. Reopen Signal Level to verify it.');
  case 'assignment':return picker(rows[i].type,byRcc(rows[i]).length+' assigned devices');
  case 'assigned':return picker(p.type+' · '+rows[i].type,detail(rows[i]));
  case 'batteries':return picker(address(rows[i]),(stale(s,rows[i])?'Last report · ':'')+batteryText(s,rows[i]));
  case 'signals':return picker(address(rows[i])+' · '+rows[i].type,'24 h · '+pad(s.global[rows[i].id])+' dB');
  case 'path':return picker(rows[i].type+' · '+address(rows[i]),'1 hop · Push for destination');
  case 'pathTarget':return result(p.type+' → Hub',['Direct · '+address(units[0])]);
 }
}
// Diagram actions operate on fictional fixtures. Only the rotary LCD can
// inspect, request or verify a reading. Each link keeps its own snapshots.
const images={
 hub:'radio-hub-fcx-500-004',r1:'rcc-230v-fc-555-001',r2:'rcc-230v-fc-555-001',
 d3:'optical-fcx-177-001',d4:'call-point-fc-200-002',d5:'dual-io-fc-610-001'
};
const heatIcon='<svg aria-hidden="true" viewBox="0 0 56 44"><g fill="#f1eee5" stroke="#8e938e" stroke-width="2"><rect x="3" y="6" width="50" height="10" rx="4"></rect><path d="M6 16h44L38 35H18z"></path><path d="M12 21h32M16 26h24M20 31h16"></path><circle cx="28" cy="35" r="3" fill="#cf513c"></circle></g></svg>';
const apparatus=p=>images[p.id]?'<img src="../devices/ems-firecell-'+images[p.id]+'.webp" alt="">':heatIcon;
function choices(s,p){
 if(p.id==='hub'||s.pending||stale(s,p))return [];
 const job=work(s,p.id);
 if(job&&!job.verified)return job.inspected&&!job.repaired?[['fix',radioCase(job)?'Restore link':'Replace packs']]:[];
 if(p.id===target(s))return [['repeat','Repeat fault']];
 return p.via?[['device','Weaken link'],['battery','Lower pack 2']]:[['shared','Lose RCC link']];
}
function networkPress(s,key){
 const p=all.find(x=>key==='net-focus-'+x.id);
 if(p)return {...s,focus:p.id};
 const selected=byId(s.focus),id=selected.id;
 const action=choices(s,selected).find(([k])=>key==='net-'+k)?.[0];
 if(!action)return s;
 if(action==='fix')return fix(s,repairKey[work(s,id).job],id);
 const job=action==='repeat'?s.job:action;
 const sample=weak[id]||(selected.via?[[10,13],[12,9]]:[[9,10],[7,8]]);
 const next=update(s,id,startJob(job));
 return {...next,feedback:'New simulated fault at '+address(selected)+'. Inspect it on the hub.',
  values:job==='battery'?s.values:{...s.values,[id]:sample}};
}
function networkStatus(s,p){
 const job=work(s,p.id);
 if(stale(s,p))return ['hold','Last report'];
 if(s.pending?.id===p.id)return ['hold','Updating'];
 if(!job)return ['ok',p.id==='hub'?'Online':'Normal'];
 if(job.verified)return ['ok','Verified'];
 if(job.sampled)return ['review','Recheck'];
 if(job.repaired)return ['hold','Update due'];
 return ['fault',job.inspected?'Inspected':'Fault'];
}
function nextStep(s,p){
 const job=work(s,p.id);
 if(p.id==='hub')return 'Two direct RCC links. Use Advanced → Dev RCC Listing to check the four assigned devices.';
 if(stale(s,p))return 'Last report only. Restore '+via(p).type+' and refresh its reading before checking this device.';
 if(s.pending?.id===p.id)return 'Request in progress. Check Signal Level when it finishes.';
 if(!job||job.verified)return (job?'Recheck complete. ':'')+(s.pending?'Wait for the current request.':'Choose a simulated fault here or select another address.');
 if(!job.inspected)return (p.via?'Device Status':'Hub/RCC Options → Hub/RCC Status')+' → A'+pad(p.address)+' → '+(radioCase(job)?'Signal Level':'Battery Level')+'. Inspect this report on the rotary display.';
 if(!job.repaired)return (radioCase(job)?'Poor link. ':'Pack 2 is low. ')+(s.pending?'Wait for the current request.':'Use the simulated repair below.');
 if(!job.sampled)return 'Request Manual Update for this address. The stored reading stays until the reply.';
 if(!radioCase(job))return 'Reopen Battery Level or check this address in Global Batt Stat.';
 return 'Reopen Signal Level. Turn to change channel and push to reverse direction.';
}
function benchHTML(s){
 const p=byId(s.focus),job=work(s,p.id),faults=countFaults(s);
 function node(unit){
  const [tone,status]=networkStatus(s,unit);
  return '<button type="button" class="rb-node" data-tone="'+tone+'" data-key="net-focus-'+unit.id+'" aria-pressed="'+(p===unit)+'">'+
   apparatus(unit)+'<span><b>A'+pad(unit.address)+' · '+unit.type+'</b><small>'+unit.text+'</small><strong>'+status+'</strong></span></button>';
 }
 const branch=r=>'<div class="rb-branch">'+node(r)+'<div class="rb-leaves">'+byRcc(r).map(node).join('')+'</div></div>';
 const route=p.via?via(p).type+' → Hub':p.id==='hub'?'Loop 1':byRcc(p).length+' assigned · Direct to hub';
 const checks=job?.sampled&&radioCase(job)?'<div class="rb-checks">'+[0,1,2,3].map(i=>'<span data-tone="'+(job.checked&(1<<i)?'ok':'hold')+'">'+
  (job.checked&(1<<i)?'✓ ':'○ ')+'Ch'+(1+(i>>1))+(i%2?' ←':' →')+'</span>').join('')+'</div>':'';
 const actions=choices(s,p).map(([key,label])=>'<button type="button" data-key="net-'+key+'">'+label+'</button>').join('');
 return '<section class="rb-bench" aria-label="FireCell training network"><div class="rb-head"><b>Radio network</b><span>'+faults+' active fault'+(faults===1?'':'s')+'</span></div>'+
  '<p>Choose any unit. Add faults together and check each repair on the hub.</p>'+
  '<div class="rb-root">'+node(units[0])+'</div><div class="rb-tree">'+units.slice(1).map(branch).join('')+'</div>'+
  '<section class="rb-detail" aria-label="Selected FireCell unit"><b>'+detail(p)+'</b><small>'+route+'</small><p>'+nextStep(s,p)+'</p>'+
  checks+(actions?'<div class="rb-actions">'+actions+'</div>':'')+'</section></section>';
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
 initialState,press,view,tick,tickActive,controlAvailable,guideRoutes,benchHTML,guideInitialState:front,
 guidePosition:s=>[s.selected,s.channel,s.direction,s.stack.map(({screen,index})=>[screen,index])]
};
