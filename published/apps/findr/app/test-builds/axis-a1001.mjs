// A single offline A1001. Source selection needs a cluster, so it is omitted.
const guide='https://help.axis.com/download/um_a1001_t10010336_2511.pdf';
const doors=[['any','All sample doors'],['lobby','Demo lobby'],['workshop','Demo workshop']];
const topics=[['any','All topics'],['card','Card presentation'],['rex','Exit request']];
const users=[['any','All users'],['engineer','Sample engineer'],['visitor','Sample visitor']];
const entries=Object.freeze([
  {id:'r4',time:'10:17',door:'workshop',topic:'rex',detail:'Fictional input event at Workshop.'},
  {id:'r3',time:'10:12',door:'lobby',topic:'card',user:'visitor',detail:'Fictional lobby card presentation.'},
  {id:'r2',time:'10:08',door:'workshop',topic:'card',user:'engineer',detail:'Fictional workshop card presentation.'},
  {id:'r1',time:'10:03',door:'lobby',topic:'rex',detail:'Fictional input event at Lobby.'},
].map(Object.freeze));
const alarms=Object.freeze([
  {id:'a2',time:'10:26',door:'workshop',topicName:'Door open too long',detail:'Workshop door was still open after an equipment delivery. Training check complete. Door now closed.'},
  {id:'a1',time:'10:19',door:'lobby',topicName:'Door open too long',detail:'Lobby door was held open by a trolley. Training check complete. Door now closed.'}
].map(Object.freeze));
const times=entries.map(e=>[e.time,e.time]).reverse();
const choices={door:doors,topic:topics,user:users,from:times,to:times};
const defaults={door:'any',topic:'any',user:'any',from:times[0][0],to:times.at(-1)[0]};
const init=()=>({page:'overview',draft:{...defaults},applied:{...defaults},selected:null,acknowledged:[],invalid:false});
const matching=f=>entries.filter(e=>['door','topic','user'].every(k=>f[k]==='any'||e[k]===f[k])&&e.time>=f.from&&e.time<=f.to);
const pending=s=>alarms.filter(a=>!s.acknowledged.includes(a.id));
const label=(values,id)=>values.find(x=>x[0]===id)?.[1]||'';
function press(s,k){
  if(['overview','event-log','alarm-log'].includes(k))return {...s,page:k,selected:null,invalid:false,draft:{...s.applied}};
  if(s.page==='alarm-log'){
    const rows=pending(s);
    const row=rows.find(r=>'alarm-'+r.id===k);
    if(row)return {...s,selected:s.selected===row.id?null:row.id};
    if(k==='acknowledge'&&rows.some(r=>r.id===s.selected))return {...s,selected:null,acknowledged:[...s.acknowledged,s.selected]};
    if(k==='acknowledge-all'&&rows.length)return {...s,selected:null,acknowledged:alarms.map(a=>a.id)};
    return s;
  }
  if(s.page!=='event-log')return s;
  if(k==='apply')return s.draft.from>s.draft.to?{...s,invalid:true}:{...s,applied:{...s.draft},selected:null,invalid:false};
  const row=matching(s.applied).find(r=>'event-'+r.id===k);
  if(row)return {...s,selected:s.selected===row.id?null:row.id};
  const m=/^filter-(door|topic|user|from|to):(.+)$/.exec(k);
  if(m&&label(choices[m[1]],m[2]))return {...s,draft:{...s.draft,[m[1]]:m[2]},invalid:false};
  return s;
}
function view(s){
  const note='Fictional records on 4 Dec 2026. Acknowledging an alarm removes it from this practice list only. No credentials, devices, door operations or exports.';
  if(s.page==='overview')return {title:'Overview',lines:['AXIS A1001','Demo Entry Manager controller','Offline training fixture'],note};
  const alarm=s.page==='alarm-log';
  const rows=(alarm?pending(s):matching(s.applied)).map(x=>({...x,doorName:label(doors,x.door),
    topicName:x.topicName||label(topics,x.topic),userName:label(users,x.user)}));
  return {title:alarm?'Alarm Log':'Event Log',lines:rows.length?rows.map(x=>x.time+' · '+x.doorName+' · '+x.topicName):[alarm?'No outstanding sample alarms':'No matching sample events'],
    rows,selected:s.selected,doors,topics,users,times,current:rows.find(x=>x.id===s.selected)?.topicName||'',note};
}
export const trainer={
  id:'axis-a1001',menuMapId:'axis-a1001',title:'AXIS A1001 · Entry Manager',category:'Access control',packId:'axis-access-control',
  image:'axis-a1001.webp',fascia:'axis-entry-manager-a1001',
  source:{title:'AXIS A1001 and AXIS Entry Manager user manual · T10010336',url:guide},
  scope:'Practise with the built-in AXIS Entry Manager on a fictional standalone A1001. Filter events and review the separate alarm queue.',
  controls:[{id:'overview',label:'Overview'},{id:'event-log',label:'Event Log'},{id:'apply',label:'Apply filters'},
    {id:'alarm-log',label:'Alarm Log'},{id:'acknowledge',label:'Acknowledge'},{id:'acknowledge-all',label:'Acknowledge all alarms'}],
  workflows:[
    {label:'Read local sample Event Log records',description:'Open Event Log to review the time, sample door and topic. Expand one row to read its fictional detail.',pdfPage:41},
    {label:'Apply a combination of filters',description:'Choose a sample door and a topic, then Apply filters. The displayed list does not change while a selection is still a draft.',pdfPage:41},
    {label:'Find a user in a time span',description:'Choose Sample visitor, set the interval from 10:08 to 10:12 on the sample day, then apply. Open the result to check the user and door.',pdfPage:41},
    {label:'Review an alarm and acknowledge it',description:'Open Alarm Log and expand a row. Read the fictional cause and door state before acknowledging that alarm. The Event Log keeps its records.',pdfPage:42},
    {label:'Clear the reviewed alarm queue',description:'After checking the fictional causes in both rows, use Acknowledge all alarms. Check the empty queue and compare it with Event Log.',pdfPage:42}
  ],
  initialState:init,press,view,
};
