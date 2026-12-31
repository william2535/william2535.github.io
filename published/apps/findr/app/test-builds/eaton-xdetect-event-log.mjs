const guide='https://www.eaton.com/content/dam/eaton/products/safety-security-emergency-communications/fire/addressable/xdetect/en/eaton-fire-systems-xdetect-installation-manual-en.pdf';
const rows=Object.freeze([
 ['2026-12-04','14:42','Fault','Loop response missing','Sample corridor head'],
 ['2026-12-04','14:18','Fire','Fire alarm recorded','Sample break-glass 01'],
 ['2026-12-04','13:07','Fault','Supply trouble recorded','Training cabinet'],
 ['2026-12-03','16:10','Test','Sample test recorded','Practice zone 2'],
 ['2026-12-03','12:41','Fire','Fire alarm recorded','Sample smoke point'],
 ['2026-12-03','10:55','Fault','Power supply trouble','Demo panel 1'],
 ['2026-12-03','10:03','Fault','Device recovery recorded','Sample lobby'],
 ['2026-12-02','09:05','Disablement','Past event recorded','Fictional zone 8'],
 ['2026-12-02','08:52','Fault','Interface response restored','Sample interface'],
 ['2026-12-02','08:30','Fault','Initial interface fault','Sample interface'],
].map(Object.freeze));
const cards=Object.freeze([
 ['PSE Backplane','0','Demo 1.0.0','Demo A','Demo 1.0','1','Demo 0.1'],
 ['HMI 1','1','Demo 1.2.0','Demo B','Demo 1.0','1','Demo 0.2'],
 ['Gateway 1','2','Demo 1.1.0','Demo A','Demo 1.0','1','Demo 0.2'],
 ['Loop 1','5','Demo 1.3.0','Demo C','Demo 1.1','1','Demo 0.3'],
].map(Object.freeze));
const filters=Object.freeze({fire:'Fires',fault:'Faults',test:'Test',disablement:'Disablements',date:'Date',all:'No Filter'});
const tests=Object.freeze({'led-test':'Panel LED Test',weekly:'Weekly Test',walk:'Walk Test'});
const loops=[
 [{type:'Call Point',values:[20,20,20,20,20,20,20]},{type:'Optical',values:[23,23,25,31,34,35,39]}],
 [{type:'Call Point',values:[20,20,20,1,1,20,20]},{type:'Optical',values:[28,31,36,43,51,54,52]}]
];
const initialState=(role='l2')=>({
 role,screen:'main',filter:'all',index:0,date:'2026-12-04',history:[],test:null,
 active:false,feedback:0,counts:[0,0],loop:0,address:0,reset:false
});
function relevant(s){
 const all=[...s.history,...rows];
 return s.filter==='all'?all:s.filter==='date'?all.filter(r=>r[0]===s.date):all.filter(r=>r[2].toLowerCase()===s.filter);
}
function record(s,action,zone=0){
 // Keep the sample clock independent of device time. Newest records first.
 const stamp=new Date(Date.UTC(2026,11,4,15,0,s.history.length)).toISOString();
 const item=[stamp.slice(0,10),stamp.slice(11,19),'Test',tests[s.test]+' '+action,zone?'Zone '+zone:'Panel 1'];
 return {...s,history:[item,...s.history].slice(0,11000-rows.length)};
}
function endTest(s){
 const led=s.test==='led-test';
 const complete=led?s:record(s,'ended');
 return {...initialState(s.role),history:complete.history,screen:led?'tests':'main',reset:!led};
}
function press(s,key){
 if(key==='feedback-end'&&s.feedback)return {...s,feedback:0};
 if(key==='led-end'&&s.test==='led-test'&&s.active)return endTest(s);
 if(['role-l1','role-l2','role-l3'].includes(key)&&!s.active)return {...initialState(key.slice(5)),history:s.history};
 if(!['l2','l3'].includes(s.role))return s;
 if(s.screen==='main')return ['event-log','data-menu','tests'].includes(key)?{...s,screen:key==='event-log'?'event-menu':key,reset:false}:s;
 if(s.screen==='tests'){
  if(key==='back')return {...s,screen:'main'};
  if(key==='analogue'&&s.role==='l3')return {...s,screen:'loops'};
  if(Object.hasOwn(tests,key)&&(key!=='walk'||s.role==='l3'))return {...s,test:key,screen:'test-start'};
  return s;
 }
 if(s.screen==='test-start'){
  if(key==='cancel'||key==='back')return {...s,test:null,screen:'tests'};
  if(key!=='confirm')return s;
  const started={...s,screen:'testing',active:true};
  return s.test==='led-test'?started:record(started,'started');
 }
 if(s.screen==='testing'){
  if(key==='cancel')return {...s,screen:'test-exit'};
  if(s.test==='led-test')return s;
  if(key==='test-details')return {...s,screen:'totals'};
  if(!s.feedback&&['signal-1','signal-2'].includes(key)){
   const zone=Number(key.slice(-1));
   const counts=s.counts.map((count,i)=>count+Number(i===zone-1));
   return record({...s,counts,feedback:zone},'activation',zone);
  }
  return s;
 }
 if(s.screen==='totals')return key==='back'?{...s,screen:'testing'}:s;
 if(s.screen==='test-exit'){
  if(key==='cancel'||key==='back')return {...s,screen:'testing'};
  return key==='confirm'?endTest(s):s;
 }
 if(s.screen==='loops'){
  if(key==='back')return {...s,screen:'tests'};
  return ['loop-1','loop-2'].includes(key)?{...s,screen:'addresses',loop:Number(key.slice(-1))}:s;
 }
 if(s.screen==='addresses'){
  if(key==='back')return {...s,screen:'loops',loop:0};
  return ['address-1','address-2'].includes(key)?{...s,screen:'reading',address:Number(key.slice(-1))}:s;
 }
 if(s.screen==='reading')return key==='back'?{...s,screen:'addresses',address:0}:s;
 if(s.screen==='data-menu')return key==='system-details'?{...s,screen:'system-details'}:key==='back'?{...s,screen:'main'}:s;
 if(s.screen==='system-details')return key==='back'?{...s,screen:'data-menu'}:s;
 if(s.screen==='event-menu')return key==='view-log'?{...s,screen:'filters'}:key==='back'?{...s,screen:'main'}:s;
 if(s.screen==='filters'){
  if(key==='back')return {...s,screen:'event-menu'};
  const filter=key.startsWith('filter-')?key.slice(7):null;
  if(filter&&Object.hasOwn(filters,filter))return {...s,filter,screen:filter==='date'?'date':'results',index:0};
  return s;
 }
 if(s.screen==='date'){
  if(key==='back')return {...s,screen:'filters'};
  if(key==='apply-date')return {...s,screen:'results',index:0};
  if(key.startsWith('date:')&&[...s.history,...rows].some(r=>r[0]===key.slice(5)))return {...s,date:key.slice(5)};
  return s;
 }
 if(key==='back')return {...s,screen:'filters'};
 const max=Math.max(0,Math.ceil(relevant(s).length/5)-1);
 if(key==='up'&&s.index>0)return {...s,index:s.index-1};
 if(key==='down'&&s.index<max)return {...s,index:s.index+1};
 return s;
}
function view(s){
 const title={main:'Main Menu','data-menu':'View Data','system-details':'System Details','event-menu':'Event Log',filters:'View Event Log',date:'Filter By Date',results:'Event Log Results',
  tests:'Tests',totals:'Current test details',loops:'SMC Loops',addresses:'Loop Analogue Values · Select Address',reading:'Loop Analogue Values'}[s.screen]||tests[s.test];
 const cardsShown=s.screen==='system-details'?cards:[];
 const device=s.screen==='reading'?loops[s.loop-1][s.address-1]:null;
 const reading=device&&{type:device.type,values:[...device.values],current:device.values.at(-1),min:Math.min(...device.values),max:Math.max(...device.values)};
 const events=relevant(s);
 const led=s.active&&s.test==='led-test';
 return {...s,title,lines:[title],filters,reading,led,cards:cardsShown,
  records:s.screen==='results'?events.slice(s.index*5,s.index*5+5):[],count:events.length,pages:Math.max(1,Math.ceil(events.length/5)),
  dates:[...new Set([...s.history,...rows].map(r=>r[0]))],
  note:'Fictional two-zone system. FINDR shows sounder and buzzer activity visually. Test inputs are simulated separately from touchscreen controls. Sample values are for practice only.'};
}
function guideRoutes(s){
 if(!['l2','l3'].includes(s.role))return [];
 return [
  ['Open the event log','event-log view-log','history records','filters'],
  ['Filter for faults','event-log view-log filter-fault','event history fault log','results'],
  ['Read system details','data-menu system-details','view data panel cards software','system-details'],
  ['Start a weekly test','tests weekly confirm','weekly walk test signal','testing'],
  ['Run a panel LED test','tests led-test confirm','lamps indicators lights buzzer','testing'],
  ['Check test history','event-log view-log filter-test','weekly walk test activations log','results'],
  s.role==='l3'&&['Start a walk test','tests walk confirm','walk test engineer signal','testing'],
  s.role==='l3'&&['Read Loop 2 address 2','tests analogue loop-2 address-2','loop analogue values optical min max diagnostics','reading']
 ];
}
export const trainer={
 id:'eaton-xdetect-event-log',menuMapId:'eaton-xdetect-event-log',title:'Eaton xDetect modular',category:'Fire',packId:'eaton-cooper-fire',fascia:'eaton-xdetect-event-log',
 image:'eaton-xdetect.webp',illustration:'eaton-xdetect-event-training.svg',
 source:{title:'Eaton xDetect installation and operation · 25-15050-I',url:guide},
 scope:'Choose Level 2 for weekly tests, panel lamps and event history. Level 3 adds walk tests and loop analogue values. The sample role selector is for practice, with no codes or connections.',
 controls:[{id:'data-menu',label:'View Data'},{id:'system-details',label:'System Details'},{id:'event-log',label:'Event Log'},{id:'view-log',label:'View Event Log'},{id:'filter-fault',label:'Filter By Faults'},{id:'down',label:'Next page'},{id:'up',label:'Previous page'},{id:'back',label:'Back'},
  {id:'tests',label:'Tests'},{id:'weekly',label:'Weekly Test'},{id:'walk',label:'Walk Test'},{id:'led-test',label:'Panel LED Test'},
  {id:'confirm',label:'Confirm'},{id:'cancel',label:'Cancel'},{id:'test-details',label:'Current test details'},{id:'analogue',label:'Loop Analogue Values'}],
 workflows:[{label:'View only fault events',description:'In Level 2 practice, open Event Log, then View Event Log. Tap Filter By Faults and use the arrows to browse sample records.',pdfPage:197,sourceUrl:guide+'#page=197'},
 {label:'Compare sample panel cards',description:'In Level 2 practice, select View Data then System Details. Compare fictional card addresses, software and bootloader versions. The trainer does not alter panel configuration.',pdfPage:151,sourceUrl:guide+'#page=151'},
 {label:'Check panel indicators',description:'From Tests choose Panel LED Test. Confirm, then watch the sample lights return to normal. To stop early use Cancel and confirm.',pdfPage:159},
 {label:'Run a weekly test',description:'In Tests start Weekly Test, confirm, then trigger a simulated input. Watch the output indication and check the zone totals via the top bar.',pdfPage:162},
 {label:'Run a walk test',description:'Choose Level 3, then Tests and Walk Test. Confirm and simulate inputs for both zones. Check the counts, go Back, cancel the test and confirm the simulated reset.',pdfPage:166},
 {label:'Find completed tests',description:'After leaving a weekly or walk test, open Event Log, View Event Log and Filter By Test. Compare start, activations and end.',pdfPage:167},
 {label:'Compare point values',description:'At Level 3 open Tests and Loop Analogue Values. Choose a loop and address. Use Back to compare another point. All curves and readings are fictional.',pdfPage:175}],
 guideInitialState:s=>initialState(s.role),guideRoutes,guidePosition:s=>[s.test,s.loop,s.address],
 initialState,press,view,
};
