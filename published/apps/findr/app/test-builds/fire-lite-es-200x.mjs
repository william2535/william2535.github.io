// Fire-Lite ES-200X. Password-free fictional Read Status and session-only Maintenance clock.
const pdf='https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/reference-guides/LS10131-000FL-E.pdf';
const devices=Object.freeze({detector:Object.freeze({'041':Object.freeze(['NORMAL SMOKE(PHOTO)','DEMO LIBRARY','Z003','1D041'])}),module:Object.freeze({'052':Object.freeze(['NORMAL MONITOR','DEMO RECEPTION','Z006','1M052'])})});
// Newest first. These are static practice records, not live panel events.
const events=Object.freeze([
 Object.freeze({type:'trouble',lines:['TROUBLE · SMOKE','DEMO ARCHIVE','1D042 · 10:36 07/14/26']}),
 Object.freeze({type:'alarm',lines:['ALARM · SMOKE','DEMO LIBRARY','1D041 · 09:42 07/14/26']}),
 Object.freeze({type:'supervisory',lines:['SUPERVISORY · MONITOR','DEMO RECEPTION','1M052 · 08:15 07/14/26']}),
 Object.freeze({type:'alarm',lines:['ALARM · SMOKE','DEMO ARCHIVE','1D042 · 08:01 07/14/26']}),
]);
const filtered=filter=>events.filter(event=>filter==='all'||(filter==='alarm'?event.type==='alarm':event.type!=='alarm'));
const pageRows=[
 ['1=SYSTEM POINT','2=ZONES'],
 ['1=TROUBLE REMINDER','2=TIMERS','3=NACS · reference only'],
 ['1=RELAYS','2=PROGRAM CHECK · reference only','3=HISTORY'],
];
const zoneMenus=[
 ['1=ZONES INSTALLED','2=ZONES ENABLED','3=ZONES DISABLED'],
 ['1=SPECIAL PURPOSE · reference only','2=ZONE TYPE · reference only','3=ZONE MESSAGE · reference only'],
];
const zoneLists={
 installed:['Z003 · DEMO LIBRARY','Z006 · DEMO RECEPTION','Z009 · DEMO SPARE'],
 enabled:['Z003 · DEMO LIBRARY','Z006 · DEMO RECEPTION'],
 disabled:['Z009 · DEMO SPARE'],
};
// Values are illustrative readouts, not recommendations or settings.
const timerPages=[['PAS DELAY 000 s','PRE SIGNAL 000 s','WATERFLOW 000 s'],
 ['AC LOSS DELAY 2 h','CON MOD DLY 000 s']];
const relayReports=Object.freeze(['ALARM','TROUBLE','SUPERVISORY']);
const roles=[{id:'status',label:'Read Status practice'},{id:'maintenance',label:'Fictional Maintenance'}];
const clockDefault=Object.freeze({year:2026,month:7,day:14,hour:10,minute:0,format:'12HR'});
const two=n=>String(n).padStart(2,'0');
const clockTime=(c,format=c.format)=>format==='24HR'?two(c.hour)+':'+two(c.minute):two(c.hour%12||12)+':'+two(c.minute)+(c.hour<12?' AM':' PM');
const clockDate=c=>[...(c.format==='24HR'?[two(c.day),two(c.month)]:[two(c.month),two(c.day)]),c.year].join('-');
const draftText=(s,width)=>s.entry.padEnd(width,'_');
const clockPages=new Set(['maintenance','maintenance-system','clock','clock-time','clock-date']);
function dateFields(entry){
 const month=+entry.slice(0,2),day=+entry.slice(2,4),year=2000+Number(entry.slice(4));
 if(month<1||month>12||day<1||day>new Date(Date.UTC(year,month,0)).getUTCDate())return null;
 return {month,day,year};
}
const initialState=()=>({page:'normal',type:null,entry:'',fault:false,statusPage:0,zonePage:0,zoneFilter:'installed',timerPage:0,relay:null,filter:null,eventIndex:0,role:'status',clock:clockDefault,clockError:''});
function press(s,k){
 const role=roles.find(item=>k==='practice-role:'+item.id)?.id;
 if(role)return {...s,role,page:role==='maintenance'?'maintenance':'normal',entry:'',clockError:''};
 if(k==='demo-trouble')return {...initialState(),clock:s.clock,fault:true};
 if(k==='demo-normal')return {...initialState(),clock:s.clock};
 if(clockPages.has(s.page)){
  if(s.role!=='maintenance')return s;
  if(k==='esc'){
   const next={maintenance:'normal','maintenance-system':'maintenance',clock:'maintenance-system','clock-time':'clock','clock-date':'clock'}[s.page];
   return {...s,page:next,role:next==='normal'?'status':s.role,entry:'',clockError:''};
  }
  if(s.page==='maintenance')return k==='digit-2'?{...s,page:'maintenance-system',maintenanceScreen:1}:s;
  if(s.page==='maintenance-system'){
   if(k==='up'||k==='down')return {...s,maintenanceScreen:k==='up'?1:2};
   return k==='digit-1'&&s.maintenanceScreen!==1?{...s,page:'clock'}:s;
  }
  if(s.page==='clock'){
   if(k==='digit-1'||k==='digit-2')return {...s,page:k==='digit-1'?'clock-time':'clock-date',entry:'',clockError:''};
   if(k==='digit-3')return {...s,clock:{...s.clock,format:s.clock.format==='12HR'?'24HR':'12HR'}};
   return s;
  }
  const digit=/^digit-(\d)$/.exec(k)?.[1];
  if(digit===undefined)return s;
  if(s.page==='clock-time'){
   if(s.entry.length===4){
    if(digit!=='1'&&digit!=='2')return s;
    const hour=Number(s.entry.slice(0,2))%12+(digit==='2'?12:0),minute=Number(s.entry.slice(2));
    return {...s,page:'clock',entry:'',clockError:'',clock:{...s.clock,hour,minute}};
   }
   const entry=s.entry+digit;
   if(entry.length===4&&(Number(entry.slice(0,2))<1||Number(entry.slice(0,2))>12||Number(entry.slice(2))>59))return {...s,entry:'',clockError:'INVALID TIME · USE 01:00–12:59'};
   return {...s,entry,clockError:''};
  }
  const entry=s.entry+digit;
  if(entry.length<6)return {...s,entry,clockError:''};
  const fields=dateFields(entry);
  return fields?{...s,page:'clock',entry:'',clockError:'',clock:{...s.clock,...fields}}:
   {...s,entry:'',clockError:'INVALID DATE · USE MMDDYY'};
 }
 if(k==='esc'){
  const parent={entry:'normal',status:'entry',system:'status',address:'system',result:'address',zones:'status','zone-list':'zones',reminder:'status',timers:'status',relays:'status','relay-report':'relays',history:'status',events:'history'}[s.page];
  return parent?{...s,page:parent,entry:''}:s;
 }
 if((k==='enter'||k==='mode')&&s.page==='normal')return {...s,page:'entry'};
 if(k==='digit-1'&&s.page==='entry')return {...s,page:'status',statusPage:0};
 if(s.page==='status'){
  if(k==='up'||k==='down')return {...s,statusPage:Math.min(pageRows.length-1,Math.max(0,s.statusPage+(k==='down'?1:-1)))};
  if(s.statusPage===0&&k==='digit-1')return {...s,page:'system'};
  if(s.statusPage===0&&k==='digit-2')return {...s,page:'zones',zonePage:0};
  if(s.statusPage===1&&k==='digit-1')return {...s,page:'reminder'};
  if(s.statusPage===1&&k==='digit-2')return {...s,page:'timers',timerPage:0};
  if(s.statusPage===2&&k==='digit-1')return {...s,page:'relays',relay:null};
  if(s.statusPage===2&&k==='digit-3')return {...s,page:'history',filter:null,eventIndex:0};
 }
 if(s.page==='zones'){
  if(k==='up'||k==='down')return {...s,zonePage:k==='down'?1:0};
  const zoneFilter={'digit-1':'installed','digit-2':'enabled','digit-3':'disabled'}[k];
  if(s.zonePage===0&&zoneFilter)return {...s,page:'zone-list',zoneFilter};
 }
 if(s.page==='timers'&&(k==='up'||k==='down'))return {...s,timerPage:k==='down'?1:0};
 if(s.page==='relays'&&/^digit-[1-3]$/.test(k))return {...s,page:'relay-report',relay:Number(k.slice(-1))};
 if(s.page==='history'){
  const filter={'digit-1':'all','digit-2':'alarm','digit-3':'other'}[k];
  if(filter)return {...s,page:'events',filter,eventIndex:0};
 }
 if(s.page==='events'&&(k==='up'||k==='down')){
  return {...s,eventIndex:Math.min(filtered(s.filter).length-1,Math.max(0,s.eventIndex+(k==='down'?1:-1)))};
 }
 if(s.page==='system'&&(k==='digit-1'||k==='digit-2'))return {...s,page:'address',type:k==='digit-1'?'detector':'module',entry:''};
 const digit=/^digit-(\d)$/.exec(k)?.[1];
 if(digit!==undefined&&s.page==='address'){
  const entry=s.entry+digit;
  return {...s,entry,page:entry.length===3?'result':'address'};
 }
 return s;
}
function view(s){
 if(clockPages.has(s.page)){
  const fact='Fictional clock only. No hardware, operational setting or actual logging time is changed.';
  const out=(title,lines,note=fact,selectedRow=null)=>({title,lines,note,selectedRow,current:selectedRow===null?'':lines[selectedRow]});
  if(s.page==='maintenance')return out('PROGRAMMING · MAINTENANCE 2',['1=WALKTEST · reference only','2=SYSTEM','3=ZONE SETUP · reference only'],
   'The FINDR role shortcut starts on Maintenance Screen 2. Only System’s fictional clock branch is available.',1);
  if(s.page==='maintenance-system')return s.maintenanceScreen===1?
   out('SYSTEM · SCREEN 1',['1=NACS ENAB · reference only','2=REM SYNC ENAB · reference only'],'Press Down to view System Screen 2. Neither control on this screen operates.'):
   out('SYSTEM · SCREEN 2',['1=TIME/DATE','2=CHARGER ENAB · reference only','3=4XTM SPV ENB · reference only'],fact,0);
  if(s.page==='clock')return out('TIME AND DATE',[
   '1=TIME '+clockTime(s.clock),'2=DATE '+clockDate(s.clock),'3=CLOCK FORMAT '+s.clock.format,
  ],'Changes apply only to this fictional session. Clock Format also changes the date display order; it does not change the entered date.');
  if(s.page==='clock-time')return out('ENTER TIME',[
   draftText(s,4).slice(0,2)+':'+draftText(s,4).slice(2),
   ...(s.clockError?[s.clockError]:[]),
   ...(s.entry.length===4?['1=AM   2=PM']:['ENTER HHMM · ESC CANCEL']),
  ],'The trainer uses the documented 12-hour AM/PM entry pattern even when the clock display is set to 24HR. Escape discards the unfinished entry.',0);
  const d=draftText(s,6);
  return out('ENTER DATE',[d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4),
   ...(s.clockError?[s.clockError]:[]),'MONTH DAY YEAR · ESC CANCEL'],
   'Enter a valid MMDDYY date; input remains month first in either clock format. The last digit saves the demo date. Escape cancels.',0);
 }
 const sample=s.page==='events'?filtered(s.filter)[s.eventIndex]:null;
 const note=s.page==='status'
  ? 'Read Status page '+(s.statusPage+1)+' of 3 in this trainer. Use ▲ / ▼ to change page. Entries marked reference only do not open in this trainer.'
  : s.page==='events'
   ? 'Fictional history. Use ▼ for older events and ▲ for newer events. ESC returns to the filters.'
   : s.page==='zone-list' ? 'Adapted fictional list; reading it does not change zone settings. ESC returns to Zones.'
   : s.page==='timers' ? 'Fictional read-only timer values. Use ▲ / ▼ for the second page; AC Loss Delay is shown in hours.'
   : s.page==='relay-report' ? 'Adapted fictional readout of the relay function, not its live contact state. No relay can be activated or changed here. ESC returns to Relays.'
   : 'Offline Read Status practice. A new fictional trouble interrupts any read view.';
 const entry={
  normal:s.fault?['TROUBLE','DEMO PANEL SUPERVISION']:['SYSTEM NORMAL',clockTime(s.clock)+'  '+clockDate(s.clock),'FINDR · SAMPLE PANEL'],
  entry:['1=READ STATUS'],
  status:pageRows[s.statusPage],
  zones:zoneMenus[s.zonePage],
  'zone-list':zoneLists[s.zoneFilter],
  reminder:['TROUBLE REM 24HR · DEMO'],
  timers:timerPages[s.timerPage],
  relays:['1=RELAY 1','2=RELAY 2','3=RELAY 3'],
  'relay-report':[relayReports[s.relay-1],s.relay===2?'FIXED FUNCTION':'DEMO CONFIGURED FUNCTION'],
  history:['1=VIEW ALL','2=VIEW ALARMS','3=VIEW OTHER EVENTS'],
  events:sample?[...sample.lines]:['NO EVENTS IN HISTORY'],
  system:['SELECT TYPE','1=DETECTOR','2=MODULE'],
  address:['ENTER '+(s.type||'detector').toUpperCase()+'#',s.entry.padEnd(3,'*')],
  result:s.type?(devices[s.type][s.entry]||['NO SAMPLE POINT','ESC TO RETURN']):[],
 }[s.page];
 const title={normal:s.fault?'SYSTEM TROUBLE':'FIRE-LITE ES-200X',entry:'READ STATUS ENTRY',status:'READ STATUS',zones:'ZONES','zone-list':'ZONES '+s.zoneFilter.toUpperCase(),reminder:'TROUBLE REMINDER',timers:'TIMERS',relays:'RELAY','relay-report':'RELAY '+s.relay,system:'READ SYSTEM POINT',address:'READ SYSTEM POINT',result:'READ SYSTEM POINT',history:'HISTORY',events:'HISTORY'}[s.page];
 return {title,lines:[...entry],current:s.page==='result'||s.page==='events'||s.page==='relay-report'?entry[0]:'',note};
}
export const trainer={
 id:'fire-lite-es-200x',menuMapId:'fire-lite-es-200x',title:'Fire-Lite ES-200X',category:'Fire',packId:'fire-lite-fire',
 image:'fire-lite-es-series.webp',illustration:'fire-lite-es-200x-training.svg',fascia:'firelite-es200x-read-status',
 source:{title:'Fire-Lite ES-200X Series Manual · Rev D',url:pdf},
 scope:'Fictional Read Status reports plus a local Maintenance clock. All readings and records are fictional; labelled reference branches do not operate.',
 roles,
 controls:[{id:'mode',label:'Mode'},{id:'enter',label:'Enter'},{id:'esc',label:'Escape'},{id:'up',label:'Up arrow'},{id:'down',label:'Down arrow'},...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:'Key '+i})),{id:'demo-trouble',label:'Show fictional trouble',demo:true},{id:'demo-normal',label:'Show the normal status fixture',demo:true}],
 workflows:[
  {mapNode:'maintenance-clock',label:'Set the fictional Maintenance clock',description:'Select Fictional Maintenance mode. On Maintenance Screen 2 choose 2=System, use Down for System Screen 2, and choose 1=Time/Date. Enter 12-hour HHMM plus AM or PM, an MMDDYY date, or toggle the display format. Escape cancels unfinished entries; no real controls or records are changed.',pdfPage:104,sourceUrl:pdf+'#page=104'},
  {mapNode:'system-point',label:'Read a fictional detector or module',description:'Enter the Read Status route, choose System Point and the device type, and enter sample detector 041 or module 052.',pdfPage:115,sourceUrl:pdf+'#page=115'},
  {mapNode:'zones',label:'Compare installed, enabled and disabled zones',description:'On the first Read Status page choose Zones. Open the three fictional zone lists in turn and use Escape to return. The next Zones page shows reference-only labels.',pdfPage:115,sourceUrl:pdf+'#page=115'},
  {mapNode:'timers',label:'Read the trouble reminder and timer screens',description:'From the second Read Status page, open Trouble Reminder or Timers. Use the arrows to compare both timer pages. AC Loss Delay is shown in hours, the other example values in seconds.',pdfPage:116,sourceUrl:pdf+'#page=116'},
  {mapNode:'relays',label:'Compare the three fictional relay functions',description:'From Read Status page 3 choose Relays. Open each numbered report, and use Escape to return. Identify the relay with a fixed Trouble function. The display does not operate any output.',pdfPage:116,sourceUrl:pdf+'#page=116'},
  {mapNode:'history',label:'Filter fictional panel history',description:'From Read Status page 1, use the down arrow twice, then select History. Compare All, Alarms and Other Events. Use the arrows to browse each list; Escape returns to the filters.',pdfPage:117,sourceUrl:pdf+'#page=117'},
  {label:'See what a new simulated trouble interrupts',description:'While reading a sample view, show a fictional trouble. The practice display returns to status, leaving the informational menu.',pdfPage:114,sourceUrl:pdf+'#page=114'},
 ],
 initialState,press,view,
};
