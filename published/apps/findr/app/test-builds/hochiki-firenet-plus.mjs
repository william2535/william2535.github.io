// FireNET Plus 1127, V1.075. Read-only fictional device readouts and event log. No panel access mechanism.
const manual='https://www.hochikiamerica.com/img/product/description/FireNET_Plus_Install_Manual_V1.075.pdf';
const roles=Object.freeze([{id:'one',label:'Level 1 · Status'},{id:'two',label:'Level 2 · View devices and clock'},{id:'three',label:'Level 3 · Read-only logs'}]);
const main=['Edit Configuration','Set Times','View Print Event Log','Print Configuration','System Disablements','Loop Data Test'];
const levelTwo=['Disablements','View Devices','Test Zones','Set System Time','Sensor Maintenance Early Warning','Access Level 3'];
const devices=Object.freeze([
  {address:'L1 A011',type:'Photoelectric smoke',zone:'01',location:'Demo foyer',reading:'Obscuration: 0.10 %/ft'},
  {address:'L1 A029',type:'Heat detector',zone:'02',location:'Demo plant room',reading:'Temperature: 68 °F'},
  {address:'L1 A044',type:'Input module',zone:'03',location:'Demo west office',reading:'Input: On'},
  {address:'L1 A060',type:'Output module',zone:'04',location:'Demo loading bay',reading:'Output: Activated'},
].map(Object.freeze));
const clockFields=Object.freeze(['Year · 2026','Month · December','Day · 03','Hour · 14','Minute · 35','Daylight Savings · Off']);
const arrows=new Set(['up','down','left','right']);
const log=['View Event Log','Print Event Log','Clear Event Log','View Archived Event Log','Clear Archived Event Log'];
const types=['Fire','Pre-Alarm','Trouble','Disablements','Other Events','All Events'];
const records=Object.freeze([
  {kind:'Trouble',title:'Demo plant room · Zone 02',point:'Demo point A · Loop 1',at:'14:35 03/12/26',detail:'Sample detector trouble cleared'},
  {kind:'Fire',title:'Demo foyer · Zone 01',point:'Demo point D · Loop 1',at:'14:22 03/12/26',detail:'Historical fictional fire alarm'},
  {kind:'Disablements',title:'Demo zone history · Zone 07',point:'Historical record only',at:'14:16 03/12/26',detail:'Past fictional status change; no current state is changed'},
  {kind:'Other Events',title:'Demo panel event',point:'Controller sample',at:'14:10 03/12/26',detail:'Sample panel status changed'},
  {kind:'Trouble',title:'Demo west office · Zone 04',point:'Demo point B · Loop 1',at:'13:42 03/12/26',detail:'Sample detector trouble'},
  {kind:'Pre-Alarm',title:'Demo lobby · Zone 05',point:'Demo point C · Loop 1',at:'13:05 03/12/26',detail:'Historical fictional pre-alarm'},
].map(Object.freeze));
const init=(role='one')=>({role,page:role==='three'?'main':role==='two'?'level-two-ready':'status',pick:0,type:2,index:0,note:'',sample:false});
const selectedRecords=s=>s.type===5?records:records.filter(r=>r.kind===types[s.type]);
const clamp=(value,limit)=>Math.min(Math.max(0,limit-1),Math.max(0,value));
function press(s,k){
  if(k==='demo-normal'||k==='demo-trouble')return {...init(),sample:k==='demo-trouble'};
  const role=roles.find(r=>'practice-role:'+r.id===k);
  if(role)return init(role.id);
  if(s.role==='two'){
    if(s.page==='level-two-ready')return arrows.has(k)?{...s,page:'level-two-menu',pick:0}:s;
    if(k==='left'||k==='exit')return ['devices','clock'].includes(s.page)?{...s,page:'level-two-menu',pick:s.page==='devices'?1:3,note:''}:{...s,page:'level-two-ready',pick:0,note:''};
    if(k==='up'||k==='down'){
      const delta=k==='up'?-1:1;
      return s.page==='devices'?{...s,index:clamp(s.index+delta,devices.length)}:s.page==='clock'?{...s,index:clamp(s.index+delta,clockFields.length),note:''}:{...s,pick:clamp(s.pick+delta,levelTwo.length),note:''};
    }
    if(k==='right'&&s.page==='level-two-menu')return s.pick===1?
      {...s,page:'devices',index:0,note:''}:s.pick===3?
      {...s,page:'clock',index:0,note:''}:
      {...s,note:'Reference only. This role opens View Devices and a read-only clock sample.'};
    if(k==='right'&&s.page==='clock')return {...s,note:'FINDR read-only clock sample. Editing is not simulated.'};
    return s;
  }
  if(s.role!=='three')return s;
  if(k==='exit'||k==='left'){
    if(s.page==='records')return {...s,page:'types',pick:s.type,note:''};
    if(s.page==='types')return {...s,page:'log',pick:0,note:''};
    if(s.page==='log')return {...s,page:'main',pick:2,note:''};
    return s;
  }
  if(k==='up'||k==='down'){
    const delta=k==='up'?-1:1;
    if(s.page==='records')return {...s,index:clamp(s.index+delta,selectedRecords(s).length)};
    const count=s.page==='main'?main.length:s.page==='log'?log.length:types.length;
    return {...s,pick:clamp(s.pick+delta,count),note:''};
  }
  if(k!=='right')return s;
  if(s.page==='main'&&s.pick===2)return {...s,page:'log',pick:0,note:''};
  if(s.page==='log'&&s.pick===0)return {...s,page:'types',pick:0,note:''};
  if(s.page==='types')return {...s,page:'records',type:s.pick,index:0,note:''};
  if(s.page==='main'||s.page==='log')return {...s,note:'This label is shown for recognition. The trainer cannot change or clear anything.'};
  return s;
}
function view(s){
  const note=s.note||'Offline read-only practice using fictional samples. No credentials, test operation, panel changes, or exports.';
  if(s.page==='status')return s.sample?{title:'Sample Trouble',lines:['General Trouble','Demo plant room · Zone 02'],note}:
    {title:'System Normal',lines:['System Normal','Demo site · FireNET Plus'],note};
  if(s.page==='level-two-ready')return {title:'Level 2 practice',lines:['Sample site · FireNET Plus','Press an arrow to open the menu'],note};
  if(s.page==='level-two-menu')return {title:'Access Level 2 Main Menu',lines:levelTwo,selectedRow:s.pick,current:levelTwo[s.pick],note};
  if(s.page==='devices'){
    const d=devices[s.index];
    return {title:'View Devices · Sample',lines:[d.address+' · Zone '+d.zone,d.type,d.location,d.reading,(s.index+1)+' of '+devices.length],note:'Use Up and Down to browse fictional devices, or Left to go back. These examples are not alarm or servicing thresholds.'};
  }
  if(s.page==='clock')return {title:'Set System Time · Read-only sample',lines:clockFields,selectedRow:s.index,current:clockFields[s.index],note:s.note||'Fictional clock fields. Compare date, time and daylight savings without changing them.'};
  if(s.page==='records'){
    const available=selectedRecords(s),r=available[s.index];
    return {title:'View '+types[s.type]+' Events',lines:r?[r.title,r.point,r.at,r.detail,(s.index+1)+' of '+available.length]:['No matching fictional events'],current:r?.detail||'',note};
  }
  const lines=s.page==='main'?main:s.page==='log'?log:types.map(k=>k+' · '+(k==='All Events'?records.length:records.filter(r=>r.kind===k).length));
  const title=s.page==='main'?'Access Level 3 Menu':s.page==='log'?'View / Print Event Log Menu':'Select event types to view';
  return {title,lines,selectedRow:s.pick,current:lines[s.pick],note};
}
export const trainer={
  id:'hochiki-firenet-plus',menuMapId:'hochiki-firenet-plus',title:'Hochiki FireNET Plus 1127',category:'Fire',packId:'hochiki-fire',
  image:'hochiki-firenet-plus.webp',fascia:'hochiki-firenet-plus-lcd',
  source:{title:'Hochiki FireNET Plus Installation and Operation Manual · V1.075',url:manual},
  scope:'FireNET Plus 1127 front, not FireNET 4127 or UK/EN Latitude. Browse fictional loop devices and clock fields in Level 2, and filtered event history in Level 3. Both roles are read-only practice.',
  roles,controls:[{id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-trouble',label:'Show sample trouble',demo:true},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'right',label:'Right / select'},{id:'left',label:'Left / back'},{id:'exit',label:'Exit'}],
  workflows:[
    {label:'Recognise the 1127 front',description:'Identify the display and direction keys. Each trainer role is a local example, not a way to enter access on a real panel.',pdfPage:23},
    {label:'Open Level 2 practice',description:'Pick Level 2 and press an arrow to open the menu. Highlight View Devices, then press Right.',pdfPage:93},
    {label:'Read sample loop devices',description:'Browse the fictional smoke and heat values and input and output states with Up and Down. Nothing is controlled or changed.',pdfPage:95},
    {label:'Inspect the sample clock fields',description:'In the Level 2 practice role, browse the Set System Time field display. The sample is read-only; no date or time can be edited.',pdfPage:95,mapNode:'view-clock'},
    {label:'View fictional Trouble events',description:'Choose the read-only Level 3 role, then open View Print Event Log → View Event Log → Trouble. The training menus leave all write operations inactive.',pdfPage:123},
    {label:'Compare event history categories',description:'Choose separate fire, pre-alarm, trouble, other event or all-event histories in the fictional Level 3 record set.',pdfPage:123},
    {label:'Review individual sample records',description:'Scroll with Up and Down in the sample history. No panel data is captured or changed.',pdfPage:124},
  ],
  initialState:init,press,view,
};
