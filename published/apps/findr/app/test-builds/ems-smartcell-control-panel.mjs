// EMS SmartCell TSD113 Issue 5: immutable fictional status and history displays only.
const guide='https://pim.firesecurityproducts.com/sites/default/files/product_downloads/2024/user_manual/tsd113-0001-99_smartcell_control_panel_user_guide_issue_5.pdf';
const roles=Object.freeze([{id:'level1',label:'Level 1 · Current faults'},{id:'level2',label:'Level 2 · Read-only status and history'}]);
const main=['View System Status','Enable/Disablements','Maintenance/Test','Panel Information'];
const system=['Event History','Fire Alarms','Fire Zones','Information','Faults','In Disablement','Zones In Test','Total Devices'];
const groups=['Fire','Information','Fault','All Events'];
const events=Object.freeze([
  {kind:'Fault',a:'Z02 A04 · FAULT',b:'Demo corridor detector',c:'Sample controller only',d:'11:06 03/12/26'},
  {kind:'Information',a:'Z05 A02 · INFORMATION',b:'Demo meeting room',c:'Fictional status record',d:'10:57 03/12/26'},
  {kind:'Fault',a:'Z02 A01 · FAULT',b:'Demo lobby detector',c:'Fictional earlier event',d:'10:28 03/12/26'},
].map(Object.freeze));
const active=Object.freeze({
  fire:Object.freeze({a:'Z01 A03 · FIRE',b:'Demo workshop detector',c:'Fire alarm example',d:'11:15 03/12/26'}),
  zone:Object.freeze({a:'Zone 01',b:'Demo workshop',c:'1 demo fire alarm',d:'Current sample'}),
  info:Object.freeze({a:'Z05 A02 · INFORMATION',b:'Demo meeting room',c:'Information alert example',d:'11:12 03/12/26'}),
});
const devices=Object.freeze([
  {id:'A01',zone:'Z02',name:'Demo lobby detector'},
  {id:'A02',zone:'Z05',name:'Demo meeting room'},
  {id:'A03',zone:'Z01',name:'Demo workshop detector'},
  {id:'A04',zone:'Z02',name:'Demo corridor detector'},
].map(Object.freeze));
const historyEvents=s=>s.activeEvents?[{...active.fire,kind:'Fire'},{...active.info,kind:'Information'},...events]:events;
const history=s=>s.group===3?historyEvents(s):historyEvents(s).filter(e=>e.kind===groups[s.group]);
const faultRecords=events.filter(e=>e.kind==='Fault');
const current=s=>{
 const faults=s.sample?faultRecords:[];
 const fire=s.activeEvents?[active.fire]:[],zones=s.activeEvents?[active.zone]:[],info=s.activeEvents?[active.info]:[];
 const directory=devices.map(d=>({
  a:d.zone+' '+d.id,b:d.name,c:s.activeEvents&&d.id==='A03'?'Sample Fire':s.activeEvents&&d.id==='A02'?'Sample Information':s.sample&&['A01','A04'].includes(d.id)?'Sample Fault':'Normal sample',d:'Read-only device status'
 }));
 // These are observations of the fixture, never controls over any device.
 return [null,fire,zones,info,faults,[],[],directory];
};
const count=(n,width=2)=>String(n).padStart(width,'0');
const clamp=(x,n)=>Math.max(0,Math.min(x,Math.max(n-1,0)));
const init=(role='level1')=>({role,screen:role==='level2'?'menu':'status',sample:false,activeEvents:false,pick:0,index:0,group:0,statusGroup:0,note:''});
function press(s,k){
  const role=roles.find(r=>k==='practice-role:'+r.id);
  if(role)return init(role.id);
  if(['demo-normal','demo-faults','demo-current-events'].includes(k)){
    const sample=k!=='demo-normal',activeEvents=k==='demo-current-events';
    // Sample selectors remain outside the panel; a mixed fixture is only
    // available in the explicitly chosen read-only Level 2 practice role.
    return {...init(k==='demo-current-events'?'level2':s.role),sample,activeEvents};
  }
  if(s.role==='level1'){
    if(k==='two'&&s.sample&&s.screen==='status')return {...s,screen:'faults',index:0};
    if(k==='four')return {...s,screen:'status',index:0};
    if(s.screen==='faults'&&(k==='one'||k==='three'))return {...s,index:clamp(s.index+(k==='one'?-1:1),faultRecords.length)};
    return s;
  }
  if(k==='four'){
    const back={system:['menu',0],groups:['system',0],records:['groups',s.group],statusRecords:['system',s.statusGroup]}[s.screen];
    return back?{...s,screen:back[0],pick:back[1],index:0,note:''}:s;
  }
  if(k==='one'||k==='three'){
    const delta=k==='one'?-1:1;
    if(s.screen==='records'||s.screen==='statusRecords'){
      const rs=s.screen==='records'?history(s):current(s)[s.statusGroup];
      return {...s,index:clamp(s.index+delta,rs.length)};
    }
    const n=s.screen==='menu'?main.length:s.screen==='system'?system.length:groups.length;
    return {...s,pick:clamp(s.pick+delta,n),note:''};
  }
  if(k!=='select')return s;
  if(s.screen==='menu'&&s.pick===0)return {...s,screen:'system',pick:0,note:''};
  if(s.screen==='system'&&s.pick===0)return {...s,screen:'groups',pick:0,note:''};
  if(s.screen==='system'&&s.pick>0)return {...s,screen:'statusRecords',statusGroup:s.pick,index:0,note:''};
  if(s.screen==='groups')return {...s,screen:'records',group:s.pick,index:0,note:''};
  if(s.screen==='menu')return {...s,note:'Reference only. No changes to equipment are simulated.'};
  return s;
}
function view(s){
  const note=s.note||'Offline, fictional records only. No access codes, commissioning, panel operation, or outputs are simulated.';
  if(s.screen==='status')return s.sample?{title:'Current fault sample',lines:['Fire Control Panel','Sample faults: 002','Press ② to view current faults'],note}:{title:'System Normal',lines:['Fire Control Panel','System Normal','Demo clock · 11:10'],note};
  if(['faults','records','statusRecords'].includes(s.screen)){
    const rs=s.screen==='faults'?faultRecords:s.screen==='records'?history(s):current(s)[s.statusGroup],e=rs[s.index];
    const title=s.screen==='faults'?'Current faults':s.screen==='records'?'Event History':system[s.statusGroup];
    return {title,lines:e?[e.a,e.b,e.c,e.d]:['No fictional events in this category'],selectedRow:e?0:undefined,current:e?.a||'',recordCount:rs.length,recordIndex:s.index,note};
  }
  const rows=current(s);
  const lines=s.screen==='menu'?main:s.screen==='system'?system.map((name,i)=>i===0?name:name+' · '+count(rows[i].length,i===3?3:2)):groups.map((g,i)=>g+' '+count(i===3?historyEvents(s).length:historyEvents(s).filter(x=>x.kind===g).length,3));
  const title=s.screen==='menu'?'User menu':s.screen==='system'?'View System Status':'Event History filters';
  return {title,lines,selectedRow:s.pick,current:lines[s.pick],note};
}
export const trainer={
  id:'ems-smartcell-control-panel',menuMapId:'ems-smartcell-control-panel',title:'EMS SmartCell wireless control panel',category:'Fire',packId:'ems-fire',
  image:'ems-smartcell-control-panel.webp',fascia:'ems-smartcell-lcd',
  source:{title:'EMS SmartCell Control Panel User Guide · TSD113-0001-99 Issue 5',url:guide},
  scope:'SmartCell front, distinct from EMS FireCell and FirePoint. Read current sample reports, independent filtered history and the fictional device directory. All equipment commands remain inactive.',
  roles,controls:[
    {id:'one',label:'1 · Up'},{id:'two',label:'2 · View current events'},{id:'three',label:'3 · Down'},{id:'four',label:'4 · Back'},{id:'select',label:'Select'},
    {id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-faults',label:'Show two sample faults',demo:true},
    {id:'demo-current-events',label:'Show mixed current events (Level 2)',demo:true},
  ],
  workflows:[
    {label:'Compare current status and history access',description:'In Level 1 load the two-fault sample. Press 2 to view current faults and use 1 or 3 to browse. This does not open Event History.',pdfPage:9},
    {label:'Open the read-only Level 2 history',description:'Choose the fictional Level 2 role, View System Status and Event History. Read the Fault category newest first and return using 4.',pdfPage:17},
    {label:'Read a fictional event entry',description:'Identify zone/address, the sample unit and event timestamp.',pdfPage:17},
    {label:'Review current fire alarms and fire zones',description:'Load the mixed current-events example and open View System Status. Compare the Fire Alarms and Fire Zones reports; each is a different view of current sample conditions.',pdfPage:19},
    {label:'Review current information alerts and faults',description:'In the mixed example, browse Information and Faults under View System Status. Compare the sample records with the separate historical log.',pdfPage:19},
    {label:'Read the current sample status summary',description:'Inspect the status-only reports in the example. The trainer cannot change any equipment state.',pdfPage:19},
    {label:'Browse the sample device directory',description:'Open Total Devices under View System Status. The four local records are ordered by device address; scroll through their read-only status.',pdfPage:20},
  ],
  guideInitialState:s=>({...init(s.role),sample:s.sample,activeEvents:s.activeEvents}),
  guidePosition:s=>[s.sample,s.activeEvents,s.screen==='statusRecords'?s.statusGroup:null,s.screen==='records'?s.group:null],
  guideRoutes:s=>{
    if(s.role==='level1')return s.sample?[
      ['Read current faults','two','active fault device warning','faults'],
      ['Read the next current fault','two three','additional active fault','faults'],
    ]:[];
    return [
      ['Read fault history','select select three three select','historical fault log events','records'],
      ['Read all event history','select select three three three select','all history event log','records'],
      ['Read current fire alarms','select three select','active fire alarm devices','statusRecords'],
      ['Read current fire zones','select three three select','active alarm zones','statusRecords'],
      ['Read current information','select three three three select','current information alerts','statusRecords'],
      ['Read current faults','select three three three three select','active device faults trouble','statusRecords'],
      ['Read current status summary','select three three three three three select','status report current sample','statusRecords'],
      ['Read current zones in test status','select three three three three three three select','read only test status','statusRecords'],
      ['Read the device directory','select three three three three three three three select','total devices inventory device status','statusRecords'],
    ];
  },
  initialState:init,press,view,
};
