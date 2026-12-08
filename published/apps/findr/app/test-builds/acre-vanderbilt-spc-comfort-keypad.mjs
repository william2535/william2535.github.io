// SPC Comfort SPCK620 / SPCK623. No codes, proximity IDs, arm/unset, or configuration.
const guide='https://www.spcsupportinfo.com/connectspcdata/userdata/documentation/SPCK620_623_User_Manual_en.pdf';
const roles=Object.freeze([{id:'status',label:'Status only'},{id:'user',label:'User · Read-only menu'}]);
const events=Object.freeze({
  '03':['10:16 · Demo hall restored','10:11 · Sample zone report','09:55 · Demo cabinet status'],
  '02':['15:05 · Demo reception report','14:41 · Sample status update'],
});
const menu=['SYSTEM STATUS','EVENT LOG'];
const statuses=[
  {label:'BATTERY',lines:['Voltage: 13.4 V · Demo','Current: 0.12 A · Demo']},
  {label:'AUX',lines:['Voltage: 13.7 V · Demo','Current: 0.21 A · Demo']},
];
const init=(role='status')=>({role,page:role==='user'?'menu':'status',day:'03',index:0,menuIndex:1,statusIndex:0,sample:false});
const show=(s,k)=>k==='demo-day-02'||k==='demo-day-03'||k==='demo-next'?s.page==='history':true;
function press(s,k){
  const role=roles.find(r=>'practice-role:'+r.id===k);
  if(role)return init(role.id);
  if(k==='demo-status')return {...init(),sample:true};
  if(k==='demo-normal')return init();
  if(s.role!=='user')return s;
  if(k==='exit'){
    if(s.page==='report')return {...s,page:'system-status'};
    if(s.page==='history'||s.page==='system-status')return {...s,page:'menu'};
    return s;
  }
  if(k==='up'||k==='down'){
    if(s.page==='menu')return {...s,menuIndex:(s.menuIndex+menu.length+(k==='up'?-1:1))%menu.length};
    if(s.page==='system-status')return {...s,statusIndex:(s.statusIndex+statuses.length+(k==='up'?-1:1))%statuses.length};
    return s;
  }
  if(k==='select'&&s.page==='menu')return {...s,page:s.menuIndex===1?'history':'system-status',index:0,statusIndex:0};
  if(k==='select'&&s.page==='system-status')return {...s,page:'report'};
  if(s.page!=='history')return s;
  if(k==='demo-day-02'||k==='demo-day-03')return {...s,day:k.slice(-2),index:0};
  if(k==='demo-next')return {...s,index:(s.index+1)%events[s.day].length};
  return s;
}
function view(s){
  const note='Fictional records only. The date shortcuts and Next demo event replace numeric entry and timed text rotation. No real login or panel controls.';
  if(s.page==='history'){
    const rows=events[s.day];
    return {title:'EVENT LOG',lines:[s.day+' Dec 2026 · Demo history',rows[s.index],'Most recent: '+rows[0]],selectedRow:1,current:rows[s.index],note};
  }
  if(s.page==='menu')return {title:'User menu',lines:menu,selectedRow:s.menuIndex,current:menu[s.menuIndex],note:'Practice only. Use ▲ or ▼ to choose a supported report.'};
  if(s.page==='system-status')return {title:'SYSTEM STATUS',lines:statuses.map(item=>item.label),selectedRow:s.statusIndex,current:statuses[s.statusIndex].label,note:'Only BATTERY and AUX are simulated.'};
  if(s.page==='report'){
    const report=statuses[s.statusIndex];
    return {title:report.label,lines:report.lines,current:report.label,note:'Fictional readings, not equipment measurements or pass/fail thresholds.'};
  }
  return {title:s.sample?'Fictional keypad status':'SPC Comfort standby',lines:s.sample?['Fictional keypad status','Demo hall · status update']:['SPC Comfort standby','Offline training'],note};
}
export const trainer={
  id:'acre-vanderbilt-spc-comfort-keypad',title:'Vanderbilt SPC Comfort · SPCK620 / SPCK623',category:'Intruder',packId:'acre-vanderbilt-security',
  image:'acre-vanderbilt-spc-comfort-keypad.webp',fascia:'spc-comfort-lcd',
  menuMapId:'acre-vanderbilt-spc-comfort-keypad',
  source:{title:'Vanderbilt SPCK620/623 Comfort Keypad Operation Manual · A6V10271018',url:guide},
  scope:'Read the fictional User Event Log or inspect System Status reports on the Comfort keypad. This does not represent SPCK420/421 or any real access credentials.',
  roles,controlAvailable:show,
  controls:[
    {id:'select',label:'Select'},{id:'exit',label:'Back'},
    {id:'demo-status',label:'Show sample status',demo:true},{id:'demo-normal',label:'Show normal standby',demo:true},
    {id:'demo-day-02',label:'Demo date: 2 December',demo:true},{id:'demo-day-03',label:'Demo date: 3 December',demo:true},
    {id:'demo-next',label:'Next demo event',demo:true},
  ],
  workflows:[
    {label:'Open the documented User Event Log',description:'Choose the User practice mode and select Event Log. Status-only mode does not expose that practice menu.',pdfPage:32},
    {label:'Inspect battery and auxiliary supply readings',description:'In the User practice menu, scroll to System Status, select it, then choose Battery or AUX. Read the fictional voltage and current. Back returns to the list without editing anything.',pdfPage:28},
    {label:'Compare fictional events from two days',description:'Choose a demo date. The newest record stays on the lower line; the Next demo event control replaces the original timed rotation.',pdfPage:32},
  ],
  initialState:init,press,view,
};
