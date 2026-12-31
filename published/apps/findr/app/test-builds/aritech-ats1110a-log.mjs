const guide='https://www.ibdglobal.pt/resources/FileUploads/Produtos/ibd-ats1500a-ip-mm_guia-rapido-util_en.pdf';
const main=['1 Zones & Fobs','3 Display logs'];
const filters=['1 All','2 Mandatory','3 Non mandatory','4 Installer','5 Access','6 Dialer'];
// Synthetic teaching records only. The filter names and navigation are manufacturer-documented;
// the records and their classification are fictional, not live event exports or a code table.
const record=(time,label,detail,category)=>Object.freeze({time,label,detail,category});
const fixtures=Object.freeze([
 record('03 Dec 11:26:02','TEST RECORD','Practice lobby',2),
 record('03 Dec 11:22:18','SYSTEM CHECK','Sample office',3),
 record('03 Dec 11:17:35','FAULT RESTORED','Practice plant',1),
 record('03 Dec 11:12:16','PRACTICE REVIEW','Sample visit',5),
 record('03 Dec 11:08:42','SAMPLE EVENT','Training record',4),
 record('03 Dec 11:03:11','SERVICE NOTE','Demo report',3),
 record('03 Dec 10:56:04','SAMPLE REPORT','Practice record',5),
 record('03 Dec 10:51:42','TEST RECORD','Sample event',4),
 record('03 Dec 10:49:35','REVIEW ENTRY','Demo record',1),
 record('03 Dec 10:42:07','SYSTEM CHECK','Practice report',2),
]);
const entriesFor=filter=>filter===0?fixtures:fixtures.filter(r=>r.category===filter);
const initialState=()=>({screen:'idle',row:0,event:0,filter:0});
const open=(s,screen)=>({...s,screen,row:0});
function press(s,key){
 if(s.screen==='idle'&&key==='menu')return open(s,'main');
 if(key==='clear'||key==='left'){
  if(s.screen==='detail')return {...s,screen:'history'};
  if(s.screen==='history')return {...s,screen:'filters',row:s.filter};
  if(s.screen==='filters')return {...s,screen:'main',row:1};
  if(s.screen==='main')return initialState();
 }
 const dir=key==='up'?-1:key==='down'?1:0;
 const accept=key==='enter'||key==='right';
 if(s.screen==='main'){
  if(key==='3'||(accept&&s.row===1))return open(s,'filters');
  if(dir)return {...s,row:Math.max(0,Math.min(main.length-1,s.row+dir))};
 }
 if(s.screen==='filters'){
  const filter=/^[1-6]$/.test(key)?Number(key)-1:accept?s.row:null;
  if(filter!==null)return {...open(s,'history'),filter,event:0};
  if(dir)return {...s,row:Math.max(0,Math.min(filters.length-1,s.row+dir))};
 }
 if(s.screen==='history'){
  if(accept&&entriesFor(s.filter)[s.event])return {...s,screen:'detail'};
  if(dir)return {...s,event:Math.max(0,Math.min(entriesFor(s.filter).length-1,s.event+dir))};
 }
 return s;
}
function view(s){
 const rows=s.screen==='main'?main:s.screen==='filters'?filters:null;
 const first=rows?Math.min(s.row,rows.length-2):0;
 const selected=rows?s.row-first:-1;
 const entries=entriesFor(s.filter),item=entries[s.event];
 const lines=rows?rows.slice(first,first+2).map((line,i)=>i===selected?line.replace(' ','>'):line):
  s.screen==='idle'?['Aritech training','03 Dec 11:30']:
  s.screen==='detail'?['Event details',item?.detail??'No sample event']:
  item?[item.time,item.label]:['No sample events','Clear to return'];
 const inLog=s.screen==='detail'||s.screen==='history';
 return {...s,selected,lines,title:lines[0],count:entries.length,
  note:inLog?`${filters[s.filter].slice(2)} · sample ${s.event+1} of ${entries.length}. Fictional record and classification; no live panel changes.`:
  'Practice access is pre-authorized. All six documented log filters are read-only; all sample records are fictional.'};
}
export const trainer={
 id:'aritech-ats1110a-log',menuMapId:'aritech-ats1110a-log',title:'Aritech Advisor Advanced ATS1110A',category:'Intruder',packId:'aritech-security',
 image:'aritech-ats111xa-keypad.webp',illustration:'aritech-ats1110a-log-training.svg',fascia:'aritech-ats1110a-log',
 source:{title:'Aritech Advisor Advanced Quick User Guide · 466-2526 (EN) Rev C',url:guide},
 scope:'Use the 2×16 LCD to select Display logs, choose any documented log category, scroll through sample records, and inspect read-only details. The connected panel and its software determine what menus are present.',
 controls:[{id:'menu',label:'Star / Menu'},...filters.map((filter,i)=>({id:String(i+1),label:i===2?'3 · Display logs / Non mandatory':filter})),{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left · back'},{id:'right',label:'Right · select'},{id:'enter',label:'Enter · details or select'},{id:'clear',label:'X · Clear'}],
 workflows:[
  {label:'Open the fictional log',description:'Press Menu to enter the already-authorized exercise. Choose 3 Display logs, then All.',pdfPage:3,sourceUrl:guide+'#page=3',mapNode:'all'},
  {label:'Select the category and compare records',description:'Select any named category with Up/Down and Enter, or its on-screen number. Filtered fictional records are a subset of All; Clear returns to the selected category.',pdfPage:3,sourceUrl:guide+'#page=3',mapNode:'display-logs'},
  {label:'Browse and read a sample record',description:'Use Up and Down to scroll, Enter to inspect details and Clear to return.',pdfPage:3,sourceUrl:guide+'#page=3',mapNode:'record'},
 ],
 guideRoutes:()=>[
  ['View all events','menu 3 1','history display logs'],
  ['Inspect the latest event','menu 3 1 enter','log details'],
  ['Read the previous event','menu 3 1 down','log older'],
  ...filters.slice(1).map((label,i)=>[label.slice(2)+' events','menu 3 '+(i+2),label.slice(2)+' log category history']),
 ],
 initialState,press,view,
};
