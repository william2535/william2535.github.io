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
const initialState=(role='l2')=>({role,screen:'main',filter:'all',index:0,date:'2026-12-04'});
function relevant(s){
 return s.filter==='all'?rows:s.filter==='date'?rows.filter(r=>r[0]===s.date):rows.filter(r=>r[2].toLowerCase()===s.filter);
}
function press(s,key){
 if(['role-l1','role-l2'].includes(key))return initialState(key.slice(5));
 if(s.role!=='l2')return s;
 if(s.screen==='main')return key==='event-log'?{...s,screen:'event-menu'}:key==='data-menu'?{...s,screen:'data-menu'}:s;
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
  if(key.startsWith('date:')&&rows.some(r=>r[0]===key.slice(5)))return {...s,date:key.slice(5)};
  return s;
 }
 if(key==='back')return {...s,screen:'filters'};
 const max=Math.max(0,Math.ceil(relevant(s).length/5)-1);
 if(key==='up'&&s.index>0)return {...s,index:s.index-1};
 if(key==='down'&&s.index<max)return {...s,index:s.index+1};
 return s;
}
function view(s){
 const title={main:'Main Menu','data-menu':'View Data','system-details':'System Details','event-menu':'Event Log',filters:'View Event Log',date:'Filter By Date',results:'Event Log Results'}[s.screen];
 return {...s,title,lines:[title],filters,cards:s.screen==='system-details'?cards:[],records:s.screen==='results'?relevant(s).slice(s.index*5,s.index*5+5):[],count:relevant(s).length,pages:Math.max(1,Math.ceil(relevant(s).length/5)),dates:[...new Set(rows.map(r=>r[0]))],
 note:'Level 2 practice unlocks read-only history and sample card versions. All records are invented. The trainer cannot change the system.'};
}
export const trainer={
 id:'eaton-xdetect-event-log',menuMapId:'eaton-xdetect-event-log',title:'Eaton xDetect modular',category:'Fire',packId:'eaton-cooper-fire',fascia:'eaton-xdetect-event-log',
 image:'eaton-xdetect.webp',illustration:'eaton-xdetect-event-training.svg',
 source:{title:'Eaton xDetect installation and operation · 25-15050-I',url:guide},
 scope:'Use the modular xDetect touchscreen to filter fictional events and step through matching records. The separate System Details page shows sample card identification and versions. Level 1 is view-only standby in this practice.',
 controls:[{id:'data-menu',label:'View Data'},{id:'system-details',label:'System Details'},{id:'event-log',label:'Event Log'},{id:'view-log',label:'View Event Log'},{id:'filter-fault',label:'Filter By Faults'},{id:'down',label:'Next page'},{id:'up',label:'Previous page'},{id:'back',label:'Back'}],
 workflows:[{label:'View only fault events',description:'In Level 2 practice, open Event Log, then View Event Log. Tap Filter By Faults and use the arrows to browse sample records.',pdfPage:197,sourceUrl:guide+'#page=197'},
 {label:'Compare sample panel cards',description:'In Level 2 practice, select View Data then System Details. Compare fictional card addresses, software and bootloader versions. The trainer does not alter panel configuration.',pdfPage:151,sourceUrl:guide+'#page=151'}],
 initialState,press,view,
};
