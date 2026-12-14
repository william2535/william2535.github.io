const guide='https://docs.johnsoncontrols.com/autocall/api/khub/documents/jT5mGpuWhRXu9wXxgCd6IA/content';
const history=Object.freeze([
 Object.freeze(['Entry 36','10:48 am','Lobby demo detector','Fault restored']),
 Object.freeze(['Entry 35','10:46 am','Lobby demo detector','No answer']),
 Object.freeze(['Entry 34','09:17 am','Sample monitor point','Point trouble']),
]);
// 579-1165 pp. 13, 15–16, 20–21; records and report values are invented.
const alarms=Object.freeze([
 Object.freeze(['Entry 17','10:32 am','Workshop demo call point','Fire alarm']),
 Object.freeze(['Entry 16','09:25 am','Hall demo smoke detector','Fire alarm']),
 Object.freeze(['Entry 15','08:42 am','Reception demo smoke detector','Fire alarm']),
]);
const cards=Object.freeze([
 Object.freeze({name:'Demo master controller',revision:'TRAIN-M1',status:'Normal'}),
 Object.freeze({name:'Demo MX interface',revision:'TRAIN-M2',status:'Normal'}),
]);
const reports=Object.freeze({
 'card-revisions':{title:'Card Revisions',rows:cards.map(x=>x.name+' · '+x.revision)},
 'software-revisions':{title:'Software Revisions',rows:['Master revision: TRAIN-SW 1.2']},
 'panel-serial':{title:'Panel Serial Number',rows:['TRAIN-4007-001']},
 'card-status':{title:'Select Card for Status',rows:cards.map(x=>x.name)},
});
const initialState=()=>({screen:'standby',selected:0,returnKey:null});
const start=(screen,returnKey)=>({screen,selected:0,returnKey});
function press(s,k){
 if(k==='menu'&&s.screen==='standby')return start('menu','trouble-log');
 if(s.screen==='menu'){
  if(k==='trouble-log')return start('history',null);
  if(k==='alarm-log')return start('alarm-history',null);
  if(k==='system-info')return start('system-info','card-revisions');
 }
 if(s.screen==='system-info'&&Object.hasOwn(reports,k))return start(k,null);
 if(s.screen==='card-status'&&k==='accept')return {...s,screen:'card-detail'};
 if(k==='return') {
  if(s.screen==='history'||s.screen==='alarm-history')return start('menu',s.screen==='history'?'trouble-log':'alarm-log');
  if(s.screen==='system-info')return start('menu','system-info');
  if(Object.hasOwn(reports,s.screen))return start('system-info',s.screen);
  if(s.screen==='card-detail')return {...s,screen:'card-status',returnKey:'accept'};
  if(s.screen==='menu')return {...initialState(),returnKey:'menu'};
 }
 const size=s.screen==='history'?history.length:s.screen==='alarm-history'?alarms.length:s.screen==='card-status'?cards.length:0;
 if(size&&(k==='up'||k==='down')){
  const selected=Math.min(size-1,Math.max(0,s.selected+(k==='up'?-1:1)));
  if(selected!==s.selected)return {...s,selected,returnKey:null};
 }
 return s;
}
function view(s){
 const isLog=s.screen==='history'||s.screen==='alarm-history';
 const records=s.screen==='alarm-history'?alarms:s.screen==='history'?history:[];
 const report=Object.hasOwn(reports,s.screen)?reports[s.screen]:null;
 const title=s.screen==='standby'?'System normal':s.screen==='menu'?'Main Menu':
  s.screen==='system-info'?'System Info':s.screen==='history'?'Trouble Log':s.screen==='alarm-history'?'Alarm Log':
  s.screen==='card-detail'?'Card Status':report.title;
 const rows=s.screen==='card-detail'?[cards[s.selected].name,cards[s.selected].status]:report?.rows||[];
 return {...s,title,lines:isLog?[title,records[s.selected][2],records[s.selected][3]]:[title,...rows],records,rows,
  note:'Read-only fictional history and system reports. Logged alarms do not mean the demo panel is in alarm. No live connection or operating controls.'};
}
export const trainer={
 id:'autocall-4007es-trouble-log',menuMapId:'autocall-4007es-trouble-log',title:'Autocall 4007ES',category:'Fire',packId:'autocall-fire',
 fascia:'autocall-4007es-trouble-log',image:'autocall-4007es.webp',illustration:'autocall-4007es-training.svg',
 source:{title:'Autocall AC4007-0004 Rev. 1 · 4007ES Operator interface',url:guide},
 scope:'Browse alarm/trouble history and read-only System Info on the platinum 4.3-inch MX trainer. Records and report values are fictional.',
 controls:[{id:'menu',label:'Open Main Menu'},{id:'trouble-log',label:'Trouble Log'},{id:'alarm-log',label:'Alarm Log'},
  {id:'system-info',label:'System Info'},{id:'card-revisions',label:'Card Revisions'},{id:'software-revisions',label:'Software Revisions'},
  {id:'panel-serial',label:'Panel Serial Number'},{id:'card-status',label:'Card Status'},{id:'accept',label:'Accept'},
  {id:'up',label:'Scroll up'},{id:'down',label:'Scroll down'},{id:'return',label:'Return'}],
 workflows:[
  {label:'Compare alarm and trouble history',description:'Open Main Menu, then Alarm Log or Trouble Log. Browse the separate sample entries with the arrows. Return goes back without changing current status.',pdfPage:20,sourceUrl:'https://interamsa.com/downloads/operacion_4007ES.pdf#page=20'},
  {label:'Compare sample cards and software information',description:'Open System Info. Card Revisions and Card Status use the same demo cards. Software Revisions and Panel Serial Number are separate reports.',pdfPage:16,sourceUrl:'https://interamsa.com/downloads/operacion_4007ES.pdf#page=16'},
 ],
 initialState,press,view,
};
