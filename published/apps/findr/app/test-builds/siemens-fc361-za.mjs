// Siemens FC360 (FC361-ZA), read-only status, alarm counter and Level 2 history fixture, no observed equipment.
const pdf='https://sgnltechsvcprg01stg01.blob.core.windows.net/container01/Branddetectie/Siemens/Cerberus%20Fit%20FC360/Technische_handleiding_FC361_en_FC362_A6V10951489.pdf';
const entries=Object.freeze([
 Object.freeze({status:'+ Sample trouble',site:'Demo corridor detector',time:'08:41:05'}),
 Object.freeze({status:'− Sample trouble cleared',site:'Demo corridor detector',time:'09:04:31'}),
 Object.freeze({status:'+ Sample power warning',site:'Demo control panel',time:'14:12:43'}),
]);
// A separate pending view: the cleared corridor trouble is historical only.
const statusGroups=[
 ['Alarms',[]],['Faults',[['Sample power warning','Demo control panel','14:12:43'],['Sample device not responding','Demo stockroom detector','14:17:06']]],
 ['Technical',[]],['Isolations',[]],['Test',[]],['Information',[]],
];
const mainRows=role=>[
 ['1 - System status','status'],...(role==='l2'?[['3 - Event memory','memory']]:[]),['8 - Query alarm counter','counter'],
];
const initialState=(role='observer')=>({role,page:'idle',mainPick:role==='l2'?1:0,groupPick:0,index:0});
const parents={main:'idle',status:'main',counter:'main',active:'status',memory:'main',log:'memory',show:'log'};
const clamp=(i,len)=>Math.max(0,Math.min(len-1,i));
function press(s,k){
 if(k==='practice-role:observer')return initialState();
 if(k==='practice-role:l2')return initialState('l2');
 if(k==='menu')return {...initialState(s.role),page:'main'};
 if(k==='back'&&parents[s.page])return {...s,page:parents[s.page],index:0};
 const delta=k==='down'?1:k==='up'?-1:0;
 if(s.page==='main'){
  const rows=mainRows(s.role);
  if(delta)return {...s,mainPick:clamp(s.mainPick+delta,rows.length)};
  if(k==='right')return {...s,page:rows[s.mainPick][1],groupPick:0,index:0};
 }
 if(s.page==='status'){
  if(delta)return {...s,groupPick:clamp(s.groupPick+delta,statusGroups.length)};
  if(k==='right')return {...s,page:'active',index:0};
 }
 if(s.page==='active'&&delta)return {...s,index:clamp(s.index+delta,statusGroups[s.groupPick][1].length)};
 if(s.role!=='l2')return s;
 if(k==='right'&&s.page==='memory')return {...s,page:'log'};
 if(k==='right'&&s.page==='log')return {...s,page:'show',index:0};
 if(s.page==='show'&&delta)return {...s,index:clamp(s.index+delta,entries.length)};
 return s;
}
function view(s){
 const note='Read-only practice using fictional records. No codes, reset, configuration or live equipment.';
 const labels={memory:'Event memory',log:'Event log'};
 const report=(title,lines)=>({title,lines,note});
 const menu=(title,lines,selectedRow)=>({...report(title,lines),selectedRow});
 if(s.page==='idle')return report('FC360',[s.role==='l2'?'Press Menu for Event memory':'Press Menu for status and alarm count.']);
 if(s.page==='main')return menu('Main menu',mainRows(s.role).map(([label])=>label),s.mainPick);
 if(s.page==='status')return menu('System status',statusGroups.map(([label,rows],i)=>`${i+1} - ${label} · ${rows.length}`),s.groupPick);
 if(s.page==='counter')return report('Query alarm counter',['Alarm count: 7','Fictional total, not active alarms.']);
 if(s.page==='active'){
  const [label,rows]=statusGroups[s.groupPick];
  return report(label,rows.length?[`${s.index+1}/${rows.length} pending`,...rows[s.index]]:['No pending sample events.']);
 }
 if(s.page==='show'){
  const e=entries[s.index];
  return {...report('Rec. '+String(s.index+1).padStart(3,'0')+' of 003',[e.status,e.site,e.time]),current:e.status};
 }
 return menu(labels[s.page],[s.page==='memory'?'1 - Event log':'1 - Show log'],0);
}
export const trainer={
 id:'siemens-fc361-za',menuMapId:'siemens-fc361-za',title:'Siemens FC360 · FC361-ZA',category:'Fire',packId:'siemens-fire',image:'siemens-fc360.webp',fascia:'siemens-fc360-event-log',
 source:{title:'Siemens FC361/FC362 Technical Manual · A6V10421795_en--_k',url:pdf},
 scope:'FC361-ZA read-only practice: compare pending status and the alarm counter with Level 2 Event memory. No live controls.',
 roles:[{id:'observer',label:'Level 1 · Observer'},{id:'l2',label:'Level 2'}],
 controls:[{id:'menu',label:'Menu'},{id:'right',label:'Right · select'},{id:'up',label:'Previous entry'},{id:'down',label:'Next entry'},{id:'back',label:'Back'}],
 workflows:[
 {label:'Tell pending faults from history',description:'In Level 1 Observer, open Menu → System status → Faults. Up and Down browse pending examples. The cleared corridor trouble is only in the Level 2 history.',pdfPage:72,sourceUrl:pdf+'#page=72'},
 {label:'Read the fictional alarm counter',description:'In either practice role, select Query alarm counter from the main menu. It is a total, not a list of pending alarms. Nothing resets it.',pdfPage:74,sourceUrl:pdf+'#page=74'},
 {label:'Read fictional Event memory using the Level 2 practice mode',description:'With Level 2 practice selected, press Menu then use Right to confirm Event memory, Event log, and Show log. Scroll using the Up and Down keys.',pdfPage:81,sourceUrl:pdf+'#page=81'},
 {label:'Leave the read-only practice role',description:'Returning to Observer closes the sample log. No role sets or requests a code.',pdfPage:82,sourceUrl:pdf+'#page=82'},
 ],
 initialState,press,view,
};
