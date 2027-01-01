// DFU5030050 Rev 3 (CAST only). All addresses, firmware placeholders and records are fictional.
const source='https://c-tec.com/download?wpdmdl=12960';
const faultRows=[
  {kind:'Device missing',time:'11:16',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 023'},
  {kind:'Device fault',time:'10:42',zone:'Zone 2 · Demo workshop',point:'Panel 1 · Loop 1 · Address 008'},
];
const archive=[
  {kind:'System',time:'10:29',message:'Demo panel powered up'},
  {kind:'Fire',time:'10:17',message:'Past fire entry · Demo store, Zone 3'},
  {kind:'Fault',time:'10:01',message:'Past device fault · Demo lobby, Zone 2'},
  {kind:'Fire',time:'09:20',message:'Past fire entry · Demo office, Zone 4'},
];
const active={
  alarm:[{kind:'Smoke detector',time:'11:20',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 017'}],
  faults:faultRows,
  disables:[{kind:'Zone disabled (sample already loaded)',zone:'Zone 3 · Demo store'}],
  tests:[{kind:'Zone in test (sample already loaded)',zone:'Zone 2 · Demo workshop'}],
};
const multiFire=[
 {kind:'Smoke detector',time:'11:20',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 017',zoneId:1},
 {kind:'Heat detector',time:'11:22',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 024',zoneId:1},
 {kind:'Manual call point',time:'11:25',zone:'Zone 2 · Demo workshop',point:'Panel 1 · Loop 1 · Address 018',zoneId:2},
];
const multiDisable=[
 {kind:'Full zone disabled · recorded',time:'11:10',zone:'Zone 1 · Demo reception',point:'Panel 1 · Zone 1'},
 {kind:'Device disabled · recorded',time:'11:12',zone:'Zone 2 · Demo workshop',point:'Panel 1 · Loop 1 · Address 018'},
];
const multiTest=[
 {kind:'Zone in test · recorded',time:'11:10',zone:'Zone 1 · Demo reception',point:'Panel 1 · Zone 1'},
 {kind:'Zone in test · recorded',time:'11:12',zone:'Zone 2 · Demo workshop',point:'Panel 1 · Zone 2'},
];
const recordedSets={ 'multi-fire':multiFire,'multi-disable':multiDisable,'multi-test':multiTest };
const scene={ 'demo-normal':'none','demo-fault':'faults','demo-fire':'alarm','demo-disable':'disables','demo-test':'tests' };
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const zones=[{id:1,name:'Demo reception',device:'Demo reception smoke detector'},{id:2,name:'Demo workshop',device:'Demo workshop call point'}];
const fixtures=[
  {id:1,zone:1,address:'017',type:'Optical smoke detector',device:zones[0].device},
  {id:2,zone:2,address:'018',type:'Manual call point',device:zones[1].device},
  {id:3,zone:1,address:'019',type:'Heat detector',device:'Demo spare heat detector'},
];
// DFU5030000 Rev 5 §§8.5.1, 8.6.1–5. Stable physical identities are independent
// of editable names and addresses. Only the practice heat detector can be moved.
const newSite=()=>({names:{},groups:{},renewals:{},history:{},spareAddress:'019',pending:'',issue:''});
const inventory=s=>fixtures.filter(f=>f.id!==3||s.hasSpare).map(f=>({...f,
  device:s.site.names[f.id]||f.device,address:f.id===3?s.site.spareAddress:f.address}));
const stock=s=>({hasSpare:s.hasSpare,site:{...s.site,pending:'',issue:''}});
const serviceMenus={'verify-loop':'Verify Loop','fix-address':'Fix Address Faults','loop-learn':'Loop Learn'};
const namesMenus={'edit-input-name':['All Input Devices','Class Change','Alert'],'edit-output-name':['All Output Devices','Relay 1','Relay 2']};
const groupTitle=k=>k==='edit-input-name'?'Edit Input Group Name':'Edit Output Group Name';
const groupText=(s,k,i)=>s.site.groups[k+'-'+i]||namesMenus[k][i];
const pointInfo=s=>s.deviceChoice==='address-3'?'address-spare':'address-info';
const identity=(s,f)=>'D'+f.id+'-'+String(1070+f.id*121+(s.site.renewals[f.id]||0)).padStart(4,'0');
const typeCodes=['CA416','CA470','CA402'];
const percentage=(s,f)=>s.site.renewals[f.id]?2:f.id===3?12:42;
const pointRecords=(s,f)=>[...(s.site.history[f.id]||[]),...pointHistory[f.id]];
const serviceLocked=s=>!!s.onTest.length||liveFire(s)||s.scenario!=='none'&&!s.site.issue;
const working=s=>s.screen==='service-progress';
const sampling=s=>s.screen==='read-live-data'||s.screen==='intensive-poll';
const serviceTick=s=>working(s)||sampling(s)||!!s.ledTime;
const ledLine=(s,f)=>s.ledTime&&s.ledDevice===f.id
  ?[s.redLed?'Fire LED':'',s.pollLed?'Polling LED':''].filter(Boolean).join(' + '):'';
function pointOptions(s){
 const items=[select('device-data','Show Device Data'),select('device-history','Read Data History'),
    select('read-config','Read Device Config'),select('read-live-data','Read Live Data'),select('intensive-poll','Intensive Poll'),
    select('device-outputs','Device Outputs'),select('edit-device-name','Edit Device Name'),select('replace-device','Replace Device')];
 if(s.deviceChoice==='address-3')items.push(select('change-address','Change Address'),select('edit-delete','Edit/Del Device'));
 return items.map(o=>({...o,disabled:!['device-data','device-history','read-config'].includes(o.id)&&serviceLocked(s)}));
}
function rememberPoint(s,f,kind,message){
 const next=logBench(s,kind,message);
 const previous=s.site.history[f.id]||[];
 return {...next,site:{...s.site,history:{...s.site.history,[f.id]:[next.sessionLog[0],...previous].slice(0,30)}}};
}
function enterWork(s,operation){
 return change(s,'service-progress',{operation,serviceStep:0,selected:'',deviceNotice:'',ledTime:0});
}
function completeWork(s){
 const {operation,site}=s;
 if(operation==='replace-device'){
   const f=currentPoint(s),renewals={...site.renewals,[f.id]:(site.renewals[f.id]||0)+1};
   const next=change(s,pointInfo(s),{site:{...site,renewals},selected:'read-config',ledTime:0,deviceNotice:'Replaced · check the UID and data history.'});
   return rememberPoint(next,f,'System','A'+f.address+' replaced · '+identity(s,f)+' → '+identity(next,f));
 }
 const duplicate=site.pending==='duplicate',newPoint=site.pending==='ready';
 const enroll=operation==='fix-address'&&duplicate||operation==='loop-learn'&&newPoint;
 const issue=enroll?'':duplicate?'Double address 017':newPoint?'Unrecognised device 019':'';
 const next=change(s,'service-result',{scenario:issue?'faults':'none',muted:false,site:{...site,issue,pending:enroll?'':site.pending,spareAddress:enroll?'019':site.spareAddress},
  hasSpare:s.hasSpare||enroll,selected:'',deviceOrigin:'commissioning',managerFrom:operation});
 const note=issue?issue+' · Stored list unchanged':enroll?duplicate?'Duplicate moved to 019':'Pre-addressed 019 learned':'No configuration faults found';
 const checked=logBench({...next,deviceNotice:note},issue?'Fault':'System',serviceMenus[operation]+' · '+note);
 return operation==='loop-learn'&&!issue?change(checked,'device-manager',{selected:'show-loop'}):checked;
}
function serviceClock(s){
 if(working(s))return s.serviceStep>=2?completeWork(s):{...s,serviceStep:s.serviceStep+1};
 let next=s.ledTime?{...s,ledTime:s.ledTime-1,...(s.ledTime===1?{redLed:false,pollLed:false}:{})}:s;
 if(s.screen==='read-live-data')return {...next,sampleFrame:(s.sampleFrame+1)%6};
 if(s.screen==='intensive-poll'){
   const missed=s.dropReplies?2:0;
   return {...next,good:s.good+8-missed,bad:s.bad+missed};
 }
 return next;
}
function serviceChoices(s){
 const f=currentPoint(s);
 if(serviceMenus[s.screen])return [
   {...select('scan-select-loop',(s.scanLoop?'☑ ':'☐ ')+'Loop 1'),pressed:s.scanLoop},
   {...select('scan-start','GO!'),disabled:!s.scanLoop}];
 if(namesMenus[s.screen])return namesMenus[s.screen].map((_,i)=>select('name-group-'+i,(i+1)+' · '+groupText(s,s.screen,i)));
 switch(s.screen){
  case 'intensive-poll':return [select('device-outputs',f.address+' · '+f.device)];
  case 'device-outputs':return [['fire-led','Fire LED',s.redLed],['poll-led','Polling LED',s.pollLed]].map(([id,label,on])=>({
    ...select(id,label+' · '+(on&&s.ledDevice===f.id?'ON':'OFF')),pressed:!!on&&s.ledDevice===f.id}));
  case 'change-address':return ['017','018','019','020'].map(address=>{
    const row=inventory(s).find(d=>d.address===address);
    return {...select('move-'+address,address+' · '+(row?row.device:'No device fitted')),disabled:!!row};
  });
  case 'confirm-address':return [select('move-no','Cancel'),select('move-yes','✓ Confirm')];
  default:return [];
 }
}
function serviceInput(s,key){
 if(s.level!==3||s.observerOrigin)return null;
 const f=currentPoint(s);
 if(key==='back'){
  if(serviceMenus[s.screen]||namesMenus[s.screen])return change(s,'commissioning',{selected:s.screen});
  if(s.screen==='service-result')return change(s,'commissioning',{selected:s.operation});
  if(s.screen==='confirm-address')return change(s,'change-address',{selected:'move-'+s.nextAddress});
  if(s.screen==='device-outputs'&&s.outputFrom==='intensive-poll')return change(s,'intensive-poll',{selected:'device-outputs'});
  if(['read-live-data','intensive-poll','device-outputs','read-config','replace-device','change-address'].includes(s.screen))
    return change(s,pointInfo(s),{selected:s.screen,deviceNotice:'',stimulus:false,dropReplies:false});
 }
 if(key==='bench-intermittent'&&s.screen==='intensive-poll')return {...s,dropReplies:!s.dropReplies};
 if(key==='bench-stimulus'&&s.screen==='read-live-data')return {...s,stimulus:!s.stimulus};
 if(s.screen==='replace-device'&&['bench-swap','bench-mismatch'].includes(key)){
   if(key==='bench-mismatch')return {...s,deviceNotice:'Different type · original device retained.'};
   return enterWork(s,'replace-device');
 }
 if((serviceMenus[s.screen]||s.screen==='commissioning')&&!s.hasSpare&&!serviceLocked(s)&&
    ['bench-duplicate','bench-ready','bench-unfit'].includes(key)){
    const pending=key==='bench-unfit'?'':key.slice(6);
    return {...s,site:{...s.site,pending},deviceNotice:'Ready to check Loop 1.'};
 }
 if(key==='text-save'&&s.screen==='text-keyboard'&&(s.editorParent==='edit-device-name'||namesMenus[s.editorParent])){
   const name=s.textDraft.trim();
   if(!name)return {...s,editorNotice:'Enter a name before saving.'};
   if(s.editorParent==='edit-device-name'){
    const site={...s.site,names:{...s.site.names,[f.id]:name}};
    return rememberPoint(change(s,pointInfo(s),{site,selected:s.editorParent,deviceNotice:'Name saved to the practice site.'}),f,'System','A'+f.address+' renamed · '+name);
   }
   const groupKey=s.editorParent+'-'+s.groupNumber;
   return change(s,s.editorParent,{selected:'name-group-'+s.groupNumber,site:{...s.site,groups:{...s.site.groups,[groupKey]:name}}});
 }
 if(key==='back'&&s.screen==='text-keyboard'){
   if(s.editorParent==='edit-device-name')return change(s,pointInfo(s),{selected:s.editorParent,deviceNotice:'Edit cancelled.'});
   if(namesMenus[s.editorParent])return change(s,s.editorParent,{selected:'name-group-'+s.groupNumber});
 }
 return null;
}
function serviceChoice(s,key){
 const f=currentPoint(s);
 if(serviceMenus[key])return change(s,key,{scanLoop:false,selected:'',deviceNotice:''});
 if(namesMenus[key])return change(s,key,{selected:''});
 if(key.startsWith('name-group-')){
   const i=Number(key.at(-1));
   return change(s,'text-keyboard',{editorParent:s.screen,groupNumber:i,textDraft:groupText(s,s.screen,i),editorNotice:''});
 }
 if(key==='edit-device-name')return change(s,'text-keyboard',{editorParent:key,textDraft:f.device,editorNotice:''});
 if(key==='scan-select-loop')return {...s,scanLoop:!s.scanLoop,selected:key};
 if(key==='scan-start')return enterWork(s,s.screen);
 if(key==='intensive-poll')return change(s,key,{good:0,bad:0,dropReplies:false,selected:''});
 if(key==='read-live-data')return change(s,key,{stimulus:false,sampleFrame:0,selected:''});
 if(key==='device-outputs')return change(s,key,{outputFrom:s.screen,selected:''});
 if(key==='fire-led'||key==='poll-led'){
  const same=s.ledDevice===f.id&&!!s.ledTime;
  const redLed=key==='fire-led'?!(same&&s.redLed):!!(same&&s.redLed);
  const pollLed=key==='poll-led'?!(same&&s.pollLed):!!(same&&s.pollLed);
  return {...s,selected:key,ledDevice:f.id,redLed,pollLed,ledTime:redLed||pollLed?12:0};
 }
 if(key==='replace-device'||key==='change-address')return change(s,key,{selected:'',deviceNotice:''});
 if(key==='move-no')return change(s,'change-address',{selected:'move-'+s.nextAddress});
 if(key==='move-yes'){
   if(!s.hasSpare||!['019','020'].includes(s.nextAddress)||inventory(s).some(d=>d.address===s.nextAddress))return s;
   const site={...s.site,spareAddress:s.nextAddress};
   return rememberPoint(change(s,'show-loop',{site,selected:'address-3',deviceNotice:'Verify the new address and name.'}),
     f,'System','Heat detector · '+f.address+' → '+s.nextAddress);
 }
 if(/^move-\d{3}$/.test(key))return change(s,'confirm-address',{nextAddress:key.slice(5),selected:''});
 return null;
}
function serviceScreen(s,render){
 const f=currentPoint(s),menu=serviceChoices(s);
 const show=(title,lines,note='')=>render(title,lines,{...(menu.length?{menu,headerLines:lines,selected:s.selected}:{}),note});
 if(serviceMenus[s.screen])return show(serviceMenus[s.screen],['Loop 1 · '+inventory(s).length+' stored points'],
   s.screen==='loop-learn'?'Only pre-addressed devices can be learned.':'Select Loop 1 and start the fictional scan.');
 if(namesMenus[s.screen])return show(groupTitle(s.screen),['Select a group to edit'],'The example names are local to this practice site.');
 switch(s.screen){
  case 'service-progress':return render(serviceMenus[s.operation]||'Replace Device',
    [s.operation==='replace-device'?pointLabel(f):'Loop 1 · Checking points',s.serviceStep===2?'Synchronising…':'Reading device identities…'],
    {scanProgress:25*(s.serviceStep+1),note:'Accelerated training sequence. No hardware connection.'});
  case 'service-result':return show(serviceMenus[s.operation],[s.deviceNotice,'Stored points · '+inventory(s).length],
    'Back returns to Commissioning Functions. Use Device Manager to check the updated records.');
  case 'read-config':return show('Read Device Config',[pointLabel(f),'UID · '+identity(s,f),'Type · '+typeCodes[f.id-1],'Firmware · Demo '+(s.site.renewals[f.id]?2:1)],
     'Fictional identity and revision. Compare before and after replacing a sample device.');
  case 'read-live-data':{
   const noise=[0,1,0,-1,1,0][s.sampleFrame];
   const value=f.id===2?s.stimulus?'Operated':'Normal':f.id===1?'Optical · '+((s.stimulus?91:13)+noise):'Heat · '+((s.stimulus?62:21)+noise)+' °C';
   return show('Read Live Data',[pointLabel(f),value,...(f.id===2?[]:['Contamination · '+percentage(s,f)+'%']),'Reporting suspended · DEMO'],
      'This bench temporarily isolates the reading. Use the stimulus below. Back ends the test. The values are fictional.');
  }
  case 'intensive-poll':return show('Intensive Poll',['Good / Bad · '+s.good+' / '+s.bad,'Reporting suspended · DEMO'],
      'Select the device description for its outputs. Compare the reply count before and after injecting a lost response.');
  case 'device-outputs':return show('Device Outputs',[pointLabel(f),ledLine(s,f)?'Returns to normal in '+s.ledTime+' s':'No active test LEDs'],
      'The LEDs belong to this sample device. A 12-second training timer returns them to normal, including after Back.');
  case 'replace-device':return show('Replace Device',[pointLabel(f),typeCodes[f.id-1]+' · '+identity(s,f),s.deviceNotice||'Waiting for replacement…'],
      'Fit a matching sample from the bench. The original label and address stay with the new device.');
  case 'change-address':return show('Change Address',['Current · '+f.address+' · LED on'],'Choose a vacant sample address.');
  case 'confirm-address':return show('Confirm Address',[f.device,f.address+' → '+s.nextAddress],'Only the fictional spare can be moved.');
  default:return null;
 }
}
const safeBench=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;');
function serviceBench(s){
 if(s.level!==3||s.observerOrigin)return '';
 const button=(key,label)=>`<button type="button" data-key="${key}">${label}</button>`;
 if(!s.hasSpare&&!serviceLocked(s)&&(serviceMenus[s.screen]||s.screen==='commissioning'||s.screen==='service-result')){
   return `<section class="cast-device-bench cast-service"><strong>Practice cable · Loop 1</strong><p>${s.site.pending==='duplicate'?'Heat detector shares 017 with the smoke detector.':s.site.pending==='ready'?'Heat detector at 019 · ready for Loop Learn.':'017 smoke · 018 call point · no spare fitted.'}</p>
    ${s.screen==='service-result'?'':button('bench-duplicate','Fit duplicate 017')+button('bench-ready','Fit at 019')+button('bench-unfit','Remove spare')}</section>`;
 }
 const f=currentPoint(s);
 if(!f||!['address-info','address-spare','replace-device','intensive-poll','read-live-data','read-config','device-outputs','change-address','confirm-address'].includes(s.screen))return '';
 const red=s.screen==='change-address'||s.screen==='confirm-address'||s.ledDevice===f.id&&s.ledTime&&s.redLed;
 const poll=s.ledDevice===f.id&&s.ledTime&&s.pollLed;
 const tools=s.screen==='read-live-data'?button('bench-stimulus',s.stimulus?'Clear stimulus':castActions[f.id-1][0]):
  s.screen==='intensive-poll'?button('bench-intermittent',s.dropReplies?'Restore replies':'Simulate missed replies'):
  s.screen==='replace-device'?button('bench-swap','Fit matching '+typeCodes[f.id-1])+button('bench-mismatch','Try a different type'):'';
 return `<section class="cast-device-bench cast-service" data-lit="${!!red}" data-poll="${!!poll}">
  <span class="practice-photo"><img alt="${f.type}" src="../devices/c-tec-${castPhotos[f.id-1]}.webp"><i></i></span>
  <strong>${safeBench(f.device)}</strong><p>${pointLabel(f)} · ${identity(s,f)}</p>
  <p>${ledLine(s,f)||'Fire and polling LEDs off'}</p>${tools}</section>`;
}

// The two extra cable markers correspond to the recorded workshop and reception
// points. The walk-test and spare exercises retain their own selectable fixtures.
// Physical routing is independent of the address order in Device Manager.
const cableMarkers=[
  {address:'008',device:'Workshop detector'},
  {address:'023',device:'Reception detector'},
];
const cable=s=>[...cableMarkers,...(s.hasSpare?[2,1,3]:[2,1]).map(id=>inventory(s).find(f=>f.id===id))];
// DFU5030050 pp. 7–11, DFU5030000 pp. 40–41. The bench holds a physical
// stimulus separately from the panel latch and the points already tested.
const liveFire=s=>s.fires.length>0;
const canOperate=s=>!s.observerOrigin&&s.level>=2;
const buzzerOn=s=>!s.muted&&(liveFire(s)||s.scenario==='faults');
const canUsePoints=s=>!s.observerOrigin&&(s.scenario==='none'||liveFire(s))&&
  ['status','menu1','menu2','menu3','alarm','fire-detail','engineering','walk-test','walk-alarms','walk-results'].includes(s.screen);
const pointLabel=f=>'L1 A'+f.address+' · Zone '+f.zone;
const panelTime=s=>s.clock.time.slice(0,2)+':'+s.clock.time.slice(2,4);
function logBench(s,kind,message){
  const entry={kind,time:panelTime(s),message};
  return {...s,sessionLog:[entry,...s.sessionLog].slice(0,80),fireCount:s.fireCount+Number(kind==='Fire'),benchNote:message};
}
function benchPoint(s,f,clearing=false,momentary=false){
  const held=s.held.includes(f.id);
  if(clearing!==held)return s;
  if(clearing)return logBench({...s,held:s.held.filter(id=>id!==f.id)},'System',pointLabel(f)+' · Stimulus cleared');
  const heldNext=momentary?s.held:[...s.held,f.id];
  if(s.onTest.includes(f.zone)){
    const tested=[...new Set([...s.tested,f.id])];
    return rememberPoint({...s,held:heldNext,tested,pulses:{...s.pulses,[f.id]:3}},f,'Test',pointLabel(f)+' · Test LED only');
  }
  const fire={id:f.id,kind:f.type,time:panelTime(s),zone:'Zone '+f.zone+' · '+zoneLabel(s,zones[f.zone-1]),
    point:'Panel 1 · Loop 1 · Address '+f.address+' · '+f.device,zoneId:f.zone};
  const fires=s.fires.some(r=>r.id===f.id)?s.fires:[...s.fires,fire];
  return rememberPoint(change(s,'alarm',{fires,ledTime:0,held:heldNext,muted:false,quiet:false,scenario:'alarm',fireGroup:undefined}),
    f,'Fire',pointLabel(f)+' · '+f.device);
}
function resetFire(s){
  if(!canOperate(s))return s;
  if(!s.quiet)return {...s,benchNote:'Sounders are still active. Silence before a simulated reset.'};
  const fires=s.fires.filter(f=>s.held.includes(f.id));
  if(fires.length)return logBench(change(s,'alarm',{fires,muted:false,quiet:false,fireGroup:undefined}),'Fire',
    'Alarm returned · '+fires.map(r=>r.point).join(', '));
  return logBench(change(s,s.onTest.length?'walk-test':'status',{fires:[],scenario:'none',quiet:false,muted:false,fireGroup:undefined}),
    'System','Fire reset · '+(s.onTest.length?'Walk test continues':'No active fires'));
}
const castPhotos=['ca416','ca470-call-point','ca402'];
const castActions=[['Apply smoke','Clear smoke'],['Press call point','Reset call point'],['Apply heat','Remove heat']];
export function castDeviceBench(s){
  if(!canUsePoints(s))return serviceBench(s);
  const buttons=inventory(s).map(f=>{
    const held=s.held.includes(f.id),alarm=s.fires.some(row=>row.id===f.id),test=s.onTest.includes(f.zone);
    const led=alarm||s.pulses[f.id]>0||!!(s.ledTime&&s.redLed&&s.ledDevice===f.id);
    const state=alarm?(held?'Fire · active':'Fire · latched'):test?(led?'Test LED on':held?'Test · active':s.tested.includes(f.id)?'Tested':'On test'):ledLine(s,f)||'Normal';
    return `<button type="button" data-key="${held?'clear':'trigger'}-point-${f.id}" data-lit="${!!led}">
      <span class="practice-photo"><img src="../devices/c-tec-${castPhotos[f.id-1]}.webp" alt="${f.type}"><i></i></span>
      <small>${pointLabel(f)}</small><b>${castActions[f.id-1][Number(held)]}</b><span>${state}</span></button>`;
  }).join('');
  const note=liveFire(s)&&s.level===1?'Choose Level 2 or 3 practice for Silence and Reset.':s.benchNote||
    (s.onTest.length?'Test points light briefly. Other zones can raise a simulated alarm.':'Activate a point below. Use Mute to quiet the panel buzzer.');
  return `<section class="cast-device-bench"><strong>Practice devices · Loop 1</strong>
    <p role="status">Buzzer ${buzzerOn(s)?'on':'off'} · Sounders ${liveFire(s)?s.quiet?'silenced':'on':'off'}</p>
    <div>${buttons}</div><p>${note.replaceAll('&','&amp;').replaceAll('<','&lt;')}</p></section>`;
}
const loopKeys=['demo-loop-open','demo-loop-short'];
const loopLocked=s=>!!s.loopFault?.latched;
const scanActive=s=>s.screen==='break-scanning';
const resetAvailable=s=>loopLocked(s)&&s.level>=2&&!s.observerOrigin&&!s.onTest.length&&
  ['status','menu2','menu3','faults','fault-detail','engineering','loop-status','find-loop-break','break-result'].includes(s.screen);
function injectLoopFault(s,key){
  const short=key==='demo-loop-short';
  const pair=cable(s).slice(short?-2:0,short?undefined:2).map(f=>f.address);
  const kind=short?'Short circuit':'Open circuit';
  const withDeviceFaults=s.loopFault?.withDeviceFaults??(s.scenario==='faults');
  const loopFault={kind,pair,withDeviceFaults,latched:true,repaired:false,identified:false,
    log:[{kind:'Fault',time:'11:30',message:'Loop 1 · '+kind}]};
  return {...initialState(3),screen:'menu3',scenario:'faults',loopFault,...stock(s),
    clock:s.clock,presentation:settingsFor(s),printerFitted:s.printerFitted,supervisoryExample:s.supervisoryExample};
}
function loopEvent(s,update,kind,message){
  const before=s.loopFault;
  const row={kind,time:kind==='Fault'?'11:31':kind==='Repair'?'11:32':'11:33',message:'Loop 1 · '+message};
  const log=before.log[0]?.message===row.message?before.log:[row,...before.log];
  return {...before,...update,log};
}
function tick(s){
  if(serviceTick(s))s=serviceClock(s);
  if(!scanActive(s)){
    if(!Object.keys(s.pulses).length)return s;
    return {...s,pulses:Object.fromEntries(Object.entries(s.pulses).filter(([,n])=>n>1).map(([id,n])=>[id,n-1]))};
  }
  if(!s.scanStep)return {...s,scanStep:1};
  const found=loopLocked(s)&&!s.loopFault.repaired;
  return change(s,'break-result',{loopFault:found?{...s.loopFault,identified:true}:s.loopFault,scanStep:2});
}
const settingsDefault=()=>({panelNotes:'DEMO PANEL',zoneNames:{},dim:[120,120]});
const pointHistory={
  1:[{kind:'System',time:'10:29',message:'Demo device record loaded'},{kind:'Fault',time:'09:56',message:'Fictional device fault restored'}],
  2:[{kind:'System',time:'09:22',message:'Demo device record loaded'}],
  3:[],
};
const currentPoint=s=>inventory(s).find(f=>'address-'+f.id===s.deviceChoice);
const settingsFor=s=>s.presentation||settingsDefault();
const zoneLabel=(s,z)=>settingsFor(s).zoneNames[z.id]||z.name;
const originalClock=Object.freeze({date:'031226',time:'142928',dst:false});
const clockFields=['time','date'];
const alignClock=(s,sep)=>s.padEnd(6,'–').match(/../g).join(sep);
const validClockDate=s=>{
  if(!/^\d{6}$/.test(s))return false;
  const [day,month,year]=s.match(/../g).map(Number);
  const d=new Date(Date.UTC(2000+year,month-1,day));
  return d.getUTCDate()===day&&d.getUTCMonth()===month-1;
};
const validClockTime=s=>/^\d{6}$/.test(s)&&s.match(/../g).every((val,i)=>Number(val)<(i?60:24));
const initialState=(level=1)=>({site:newSite(),ledTime:0,fires:[],held:[],pulses:{},quiet:false,muted:false,sessionLog:[],fireCount:0,benchNote:'',screen:'status',scenario:'none',cursor:0,clock:originalClock,presentation:settingsDefault(),level,role:'al'+level,from:'',selected:'',lamps:false,onTest:[],tested:[],testSessionStarted:false,observerOrigin:null,hasSpare:false,findNew:false,loopPicked:false,deviceOrigin:"engineering",deviceNotice:"",printerFitted:false,supervisoryExample:false});
const menuFor=level=>'menu'+level;
const controlAvailable=(s,key)=>{
  if(scanActive(s)||working(s))return false;
  if(s.screen==='clean-display')return key==='clean-expired';
  if(key==='reset')return liveFire(s)?canOperate(s):resetAvailable(s);
  if(key==='mute')return !s.observerOrigin&&buzzerOn(s);
  if(key==='silence'||key==='resound')return canOperate(s)&&liveFire(s)&&(key==='resound')===s.quiet;
  if(liveFire(s)&&(loopKeys.includes(key)||key==='observe-test-session'))return false;
  if(key==='demo-repair-loop')return loopLocked(s)&&s.loopFault.identified&&!s.loopFault.repaired&&
    !s.observerOrigin&&s.screen==='break-result'&&s.level===3;
  if(loopKeys.includes(key)||key==='practice-engineer')return !s.observerOrigin&&!s.onTest.length&&
    (key!=='practice-engineer'||s.level!==3)&&['status','menu1','menu2','menu3','engineering'].includes(s.screen);
  if(key==='demo-printer-fitted'||key==='demo-supervisory')return !s.observerOrigin&&!s.onTest.length&&
    !['text-keyboard','number-keyboard','set-clock','confirm-find','confirm-find-again','delete-spare'].includes(s.screen)&&
    (key==='demo-printer-fitted'||s.level===2);

  if(key==='observe-test-session')return s.level===3&&s.testSessionStarted&&!s.observerOrigin;
  if(key==='return-test-engineer')return !!s.observerOrigin;
  if(s.observerOrigin)return false;
  return key==='open-al2'?s.level===1:key==='exit-al2'?s.level===2:true;
};
const change=(s,screen,extra)=>({...s,screen,cursor:0,lamps:false,...extra});
const rows=s=>liveFire(s)?s.fires:s.site.issue?[{kind:s.site.issue,zone:'Loop 1 · Configuration',point:'Compare the fitted spare with the stored address list.',time:panelTime(s)}]:loopLocked(s)?[{kind:s.loopFault.kind,time:'11:30',zone:'Loop 1 · '+(s.loopFault.repaired?'Repaired · Latched':'Fault active'),
  point:s.loopFault.identified?'Last scan · '+s.loopFault.pair.join(' + '):'Panel 1 · Addressable loop'},
  ...(s.loopFault.withDeviceFaults?faultRows:[]) ]:
  recordedSets[s.recordedExample]||active[s.scenario]||[];
const fireGroups=s=>rows(s).reduce((groups,r)=>{const found=groups.find(g=>g.zone===r.zone);if(found)found.points.push(r);else groups.push({zone:r.zone,points:[r]});return groups;},[]);
const firePoints=s=>fireGroups(s)[s.fireGroup??s.cursor]?.points||[];
const currentEventRows=s=>s.screen==='alarm'?fireGroups(s):s.screen==='fire-detail'?firePoints(s):rows(s);
const recordWindow=(rows,index)=>rows.slice(Math.max(0,Math.min(index,rows.length-2)),Math.max(0,Math.min(index,rows.length-2))+2);
const indexedCard=(r,i,total,selected,id=null,theme='normal')=>({id,index:i,total,selected,theme,zone:r.zone,point:r.point||'',kind:r.kind,time:r.time||''});
const logs=s=>s.screen==='alarm-log'?[...s.sessionLog,...archive].filter(r=>r.kind==='Fire'):
  [...s.sessionLog,...(s.loopFault?.log||[]),
    ...((s.loopFault?.withDeviceFaults??(s.scenario==='faults'))&&!s.site.issue?faultRows.map(r=>({kind:'Fault',time:r.time,message:r.kind+' · '+r.zone})):[]),...archive];
const logScreen=s=>['event-log','alarm-log'].includes(s);
const select=(id,label,reference=false)=>({id,label,reference});
const al1=[select('reference-al2','Access Level 2',true),select('reference-al3','Access Level 3',true),select('lamp-test','Lamps Test'),
  select('counter','View Alarm Counter'),select('clean-display','Clean the Display')];
const al2=[select('reference-al3','Access Level 3',true),select('display-log','Display Event Log'),select('reference-disable','Disablement Functions',true),
  select('counter','Alarm Counter'),select('set-clock','Set Time/Date'),select('reference-code','Change AL2 Code',true)];
const logMenu=[select('event-log','Show Event Log'),select('alarm-log','Show Alarm Log')];
const al3=[select('engineering','Engineering Functions'),select('commissioning','Commissioning Functions'),select('engineering-event','Event Log Functions'),select('engineering-disable','Disablement Functions',true)];
const readOnlyReports=Object.freeze({
  'psu-status':{label:'Show PSU Status',title:'PSU Status',
    lines:['Panel supply · Demo available','Standby batteries · Demo connected'],
    note:'Example supply and battery states. This training snapshot shows no live readings or acceptance limits.'},
  'loop-status':{label:'Show Loop Status',title:'Loop Status',
    lines:['Loop 1 · 36.0 V (fictional)','Isolators at both ends · Normal (demo)'],
    note:'One fictional fitted loop. An individual device fault does not change this independent sample loop reading.'},
  'system-details':{label:'Show System Details',title:'System Details',
    lines:['Bootloader · DEMO-B1','Main module · DEMO-M1','Loop driver · DEMO-L1',
      'Internal SD card · Demo fitted','A-Bus devices · 0 (demo)','Node · FINDR-DEMO / Site data · Demo 1'],
    note:'These are fictional system identifiers. Nothing can be edited or updated here.'},
});
const engineering=[select('device-manager','Device Manager'),select('psu-status',readOnlyReports['psu-status'].label),
  select('walk-test','Walk Test'),select('clear-tests','Clear All Tests'),
  select('loop-status',readOnlyReports['loop-status'].label),select('find-loop-break','Find Loop Break'),select('system-details',readOnlyReports['system-details'].label),
  select('contamination','Contamination Check'),select('panel-notes','Panel Notes')];
const options=s=>s.screen==='menu1'?al1:s.screen==='menu2'?[...al2,...(s.supervisoryExample?[select('show-supervisory','Show Supervisory')]:[])]:s.screen==='menu3'?al3:
  s.screen==='engineering'?engineering.map(o=>({...o,disabled:o.id==='clear-tests'?!s.onTest.length:o.id==='find-loop-break'&&!!s.onTest.length})):s.screen==='log-menu'?logMenu:
  s.screen==='find-loop-break'?[{...select('break-loop-1',(s.breakPicked?'☑ ':'☐ ')+'Loop 1'),pressed:s.breakPicked},
    {...select('break-go','GO!'),disabled:!s.breakPicked}]:
  s.screen==='commissioning'?[select('device-manager','Device Manager'),select('auto-address','Auto Address'),
    ...Object.entries(serviceMenus).map(([key,label])=>select(key,label)),
    ...Object.keys(namesMenus).map(key=>select(key,groupTitle(key))),select('edit-zone-name','Edit Zone Name'),select('lcd-dimming','LCD Auto-Dimming')]:
  s.screen==='contamination'?[select('threshold-field','Threshold · '+s.threshold+'%'),select('threshold-minus','Decrease threshold'),select('threshold-plus','Increase threshold'),{...select('contam-loop',s.contamLoop?'☑ Loop 1':'☐ Loop 1'),pressed:s.contamLoop}, {...select('contam-go','GO!'),disabled:!s.contamLoop}]:
  s.screen==='lcd-dimming'?[select('dim-field-0','Dim after · '+s.dimDraft[0]+' secs'),select('dim-field-1','Off after a further · '+s.dimDraft[1]+' secs'),select('dim-minus','Decrease seconds'),select('dim-plus','Increase seconds'),select('dim-save','Save demo setting')]:
  s.screen==='panel-notes'?[select('text-edit','Comments')]:
  s.screen==='edit-zone-name'?[...zones.map(z=>({...select('zone-name-'+z.id,'Zone '+String(z.id).padStart(3,'0')),pressed:z.id===s.nameZone})),select('text-edit',zoneLabel(s,zones.find(z=>z.id===s.nameZone))) ]:
  s.screen==='text-keyboard'?[...Array.from('QWERTYUIOPASDFGHJKLZXCVBNM0123456789',k=>select('char-'+k,k)),select('text-space','Space'),select('text-delete','Delete'),select('text-save','Save demo text')]:
  s.screen==='number-keyboard'?[...Array.from('1234567890',k=>select('number-'+k,k)),select('number-save','Apply value')]:

  s.screen==='auto-address'?[{...select('pick-loop',(s.loopPicked?'☑ ':'☐ ')+'Loop 1'),pressed:s.loopPicked},
    {...select('find-new',(s.findNew?'☑ ':'☐ ')+'Find New Devices'),pressed:s.findNew},
    {...select('confirm-find','GO!'),disabled:!s.findNew||!s.loopPicked||s.hasSpare}]:
  ['confirm-find','confirm-find-again'].includes(s.screen)?[select('find-no','✕ Cancel'),select('find-yes','✓ Confirm')]:
  s.screen==='device-manager'?[select('show-loop','Loop 1')]:
  s.screen==='show-loop'?['017','018','019','020'].map(address=>{
    const f=inventory(s).find(f=>f.address===address);
    return f?select('address-'+f.id,address+' · '+f.device):{...select(address==='019'?'vacant-spare':'empty-address',address+' · No device fitted'+(address==='019'?' (demo spare slot)':'')),disabled:true};
  }):
  ['address-info','address-spare'].includes(s.screen)?pointOptions(s):
  s.screen==='edit-delete'?[select('delete-spare','Remove demo detector')]:
  s.screen==='delete-spare'?[select('delete-no','Cancel · Keep demo detector'),select('delete-yes','Confirm removal in simulator')]:serviceChoices(s);
const startRole=(s,level,screen)=>change(initialState(level),screen,{site:s.site,fires:s.fires,quiet:s.quiet,muted:s.muted,sessionLog:s.sessionLog,fireCount:s.fireCount,
  ...(liveFire(s)?{held:s.held,screen:'alarm',onTest:s.onTest,tested:s.tested}:{}),scenario:s.scenario,loopFault:s.loopFault,hasSpare:s.hasSpare,clock:s.clock||originalClock,presentation:settingsFor(s),printerFitted:s.printerFitted,supervisoryExample:s.supervisoryExample,...(s.recordedExample?{recordedExample:s.recordedExample}:{})});
const restrictedChoice=(s,key)=>(!!s.onTest.length&&key==='commissioning')||
  (serviceLocked(s)&&(serviceMenus[key]||namesMenus[key]))||
  (key==='auto-address'&&!!(s.site.issue||s.site.pending))||((s.recordedExample==='multi-fire'||liveFire(s))&&['walk-test','clear-tests','commissioning','set-clock','panel-notes','edit-delete','find-loop-break'].includes(key))||
  (loopLocked(s)&&['commissioning','edit-delete','walk-test'].includes(key));
function press(s,key){
  if(scanActive(s)||working(s))return s;
  const service=serviceInput(s,key);if(service)return service;
  if(s.screen==='clean-display')return key==='clean-expired'?change(s,'menu1',{selected:'clean-display'}):s;
  if(key==='mute')return controlAvailable(s,key)?logBench({...s,muted:true},'System','Panel buzzer muted'):s;
  if(key==='silence'||key==='resound')return controlAvailable(s,key)?
    logBench({...s,quiet:key==='silence'},'System',key==='silence'?'Sounders silenced':'Sounders restarted'):s;
  if(liveFire(s)&&key==='reset')return resetFire(s);
  if(/^(clear|trigger)-point-/.test(key)){
    const point=inventory(s).find(f=>key==='trigger-point-'+f.id||key==='clear-point-'+f.id);
    return point&&canUsePoints(s)?benchPoint(s,point,key.startsWith('clear-')):s;
  }
  if(loopKeys.includes(key))return controlAvailable(s,key)?injectLoopFault(s,key):s;
  if(key==='practice-engineer')return controlAvailable(s,key)?startRole(s,3,'menu3'):s;
  if(key==='demo-repair-loop')return controlAvailable(s,key)?{...s,
    loopFault:loopEvent(s,{repaired:true},'Repair','Cable repaired in demo · fault latched')}:s;
  if(key==='reset'){
    if(!resetAvailable(s))return s;
    const fixed=s.loopFault.repaired;
    return change(s,'status',{scenario:fixed&&!s.loopFault.withDeviceFaults?'none':'faults',selected:'',
      loopFault:loopEvent(s,{latched:!fixed,resetAttempt:true},fixed?'Reset':'Fault',
        fixed?'Restored after reset':'Reset attempted · '+s.loopFault.kind+' persists')});
  }
  if(key==='demo-printer-fitted'||key==='demo-supervisory'){
    if(!controlAvailable(s,key))return s;
    if(key==='demo-printer-fitted'){
      return s.screen==='paper-preview'?change(s,s.paperFilter,{cursor:s.paperCursor,printerFitted:false}):{...s,printerFitted:!s.printerFitted};
    }
    const enabled=!s.supervisoryExample;
    return !enabled&&s.screen==='show-supervisory'?change(s,'menu2',{supervisoryExample:false,selected:''}):{...s,supervisoryExample:enabled};
  }

  // This is a FINDR observer handover, not a real access-code transition.
  // An ordinary role/scenario selection still starts an independent exercise.
  if(key==='observe-test-session'&&controlAvailable(s,key))
    return change(s,'observer-tests',{level:1,role:'al1',observerOrigin:{screen:s.screen,selected:s.selected,cursor:s.cursor},selected:''});
  if(s.observerOrigin){
    if(key==='return-test-engineer'){
      const origin=s.observerOrigin;
      return change(s,origin.screen,{level:3,role:'al3',observerOrigin:null,selected:origin.selected,cursor:origin.cursor});
    }
    if(key==='tests')return change(s,'observer-tests');
    if(key==='back'||key==='menu')return change(s,'observer-status');
    // No configuration, scenario reset, test-device, or other changing
    // action is available to the read-only operator observer.
    return s;
  }
  const role=roles.findIndex(r=>key==='practice-role:'+r.id)+1;
  if(role)return role===s.level||liveFire(s)&&s.onTest.length?s:startRole(s,role,menuFor(role));
  if(['demo-multi-fire','demo-multi-disable','demo-multi-test'].includes(key)){
    if(s.onTest.length||['text-keyboard','number-keyboard','set-clock','confirm-find','confirm-find-again','delete-spare'].includes(s.screen))return s;
    const recordedExample=key.slice(5),scenario={'multi-fire':'alarm','multi-disable':'disables','multi-test':'tests'}[recordedExample];
    return {...initialState(s.level),scenario,recordedExample,...stock(s),clock:s.clock||originalClock,presentation:settingsFor(s),printerFitted:s.printerFitted,supervisoryExample:s.supervisoryExample};
  }
  if(Object.hasOwn(scene,key))return {...initialState(s.level),scenario:scene[key],...stock(s),clock:s.clock||originalClock,presentation:settingsFor(s),printerFitted:s.printerFitted,supervisoryExample:s.supervisoryExample};
  if(key==='open-al2'&&s.level===1)return startRole(s,2,'menu2');
  if(key==='open-log'&&s.level===2)return change(s,'log-menu',{selected:'',from:'menu2'});
  if(s.screen==='set-clock'){
    if(key==='back')return change(s,'menu2',{selected:'set-clock',clockMessage:'Demo edits cancelled.'});
    const field=key==='up'||key==='down'?clockFields.find(f=>f!==s.clockField):
      key.startsWith('clock-field-')&&clockFields.includes(key.slice(12))?key.slice(12):null;
    if(field)return {...s,clockField:field,clockReplace:true,clockMessage:''};
    if(key==='clock-dst')return {...s,clockDraft:{...s.clockDraft,dst:!s.clockDraft.dst},clockMessage:''};
    const n=/^clock-digit-(\d)$/.exec(key)?.[1];
    if(n!==undefined){
      const current=s.clockReplace?'':s.clockDraft[s.clockField];
      return {...s,clockDraft:{...s.clockDraft,[s.clockField]:(current.length===6?'':current)+n},clockReplace:false,clockMessage:''};
    }
    if(key==='clock-accept'){
      const d=s.clockDraft;
      const invalid=!validClockTime(d.time)?'time':!validClockDate(d.date)?'date':null;
      if(invalid)return {...s,clockField:invalid,clockReplace:true,clockMessage:invalid==='time'?'Use a valid 24-hour time, HHMMSS.':'Use a valid calendar date, DDMMYY.'};
      return change(s,'menu2',{selected:'set-clock',clock:{...d},
        clockMessage:'Demo clock saved · '+alignClock(d.time,':')+' '+alignClock(d.date,'/')+' · DST '+(d.dst?'on':'off')+'.'});
    }
    if(key==='menu')return change(s,'menu2',{selected:'set-clock',clockMessage:'Demo edits cancelled.'});
    return s;
  }
  if(s.screen==='practice-access'){
    if(key==='back'||key==='cancel-access')return change(s,menuFor(s.level),{selected:'reference-al'+s.requested});
    if(key==='confirm-access'&&!s.onTest.length&&!s.observerOrigin&&!liveFire(s))
      return startRole(s,s.requested,menuFor(s.requested));
  }
  if(key==='menu')return change(s,menuFor(s.level),{selected:'',from:''});
  if(key==='exit-al2'&&s.level===2)return startRole(s,1,'status');
  if(s.level===3&&key==='tests'&&s.onTest.length)return change(s,'walk-results');
  if(!liveFire(s)&&s.level===3&&key==='alarm'&&s.tested.length)return change(s,'walk-alarms');
  if(s.level===3&&s.screen==='walk-test'){
    const zone=zones.find(z=>key==='zone-'+z.id);
    if(zone&&s.held.some(id=>fixtures.find(f=>f.id===id).zone===zone.id))return {...s,benchNote:'Clear the active point before changing this zone.'};
    if(zone)return {...s,benchNote:'',pulses:{},testSessionStarted:true,selected:key,onTest:s.onTest.includes(zone.id)?s.onTest.filter(id=>id!==zone.id):[...s.onTest,zone.id],
      tested:s.tested.filter(id=>!fixtures.some(f=>f.id===id&&f.zone===zone.id))};
    const fixture=inventory(s).find(f=>key==='fixture-'+f.id&&s.onTest.includes(f.zone));
    if(fixture&&!s.tested.includes(fixture.id))return benchPoint({...s,selected:key},fixture,false,true);
  }
  if(key==='lamp-expired'&&s.screen==='versions'&&s.lamps)return {...s,lamps:false};
  if(key===s.scenario&&Object.hasOwn(active,key))return change(s,key,{selected:'',from:''});
  if(key==='back'){
    if(s.screen==='break-result')return change(s,'find-loop-break',{selected:'break-loop-1'});
    if(s.screen==='find-loop-break')return change(s,'engineering',{selected:'find-loop-break'});
    if(s.screen==='paper-preview')return change(s,s.paperFilter,{cursor:s.paperCursor,selected:''});
    if(s.screen==='show-supervisory')return change(s,'menu2',{selected:'show-supervisory'});
    if(s.screen==='fire-detail')return {...s,screen:'alarm',cursor:s.fireGroup??0,fireGroup:undefined,selected:''};
    if(s.screen==='fault-detail')return {...s,screen:'faults',selected:''};
    if(logScreen(s.screen))return change(s,'log-menu',{selected:s.screen});
    if(s.screen==='log-menu')return change(s,s.level===3?'menu3':'menu2',{selected:s.level===3?'engineering-event':'display-log'});
    if(s.screen==='counter')return change(s,s.from,{selected:'counter'});
    if(s.screen==='walk-results'||s.screen==='walk-alarms')return change(s,'walk-test');
    if(s.screen==='walk-test')return change(s,'engineering',{selected:'walk-test'});
    if(s.screen==='device-history')return change(s,s.deviceChoice==='address-3'?'address-spare':'address-info',{selected:'device-history'});
    if(s.screen==='contamination-result')return change(s,'contamination',{selected:'contam-go'});
    if(s.screen==='contamination'||s.screen==='panel-notes')return change(s,'engineering',{selected:s.screen});
    if(s.screen==='edit-zone-name'||s.screen==='lcd-dimming')return change(s,'commissioning',{selected:s.screen});
    if(s.screen==='text-keyboard')return change(s,s.editorParent,{selected:'text-edit',editorNotice:'Draft cancelled. Demo text unchanged.'});
    if(s.screen==='number-keyboard')return change(s,s.numberParent,{numberError:''});
    if(s.screen==='commissioning')return change(s,'menu3',{selected:'commissioning'});
    if(s.screen==='auto-address')return change(s,'commissioning',{selected:'auto-address'});
    if(['confirm-find','confirm-find-again'].includes(s.screen))return change(s,'auto-address',{selected:'confirm-find',deviceNotice:'Find New Devices cancelled; the loop list is unchanged.'});
    if(s.screen==='device-manager')return change(s,s.deviceOrigin,{selected:s.managerFrom||'device-manager',deviceNotice:''});
    if(s.screen==='show-loop')return change(s,'device-manager',{selected:'show-loop'});
    if(s.screen==='device-data')return change(s,s.deviceChoice==='address-3'?'address-spare':'address-info',{selected:'device-data'});
    if(s.screen==='address-info'||s.screen==='address-spare')return change(s,'show-loop',{selected:s.deviceChoice});
    if(s.screen==='edit-delete')return change(s,'address-spare',{selected:'edit-delete'});
    if(s.screen==='delete-spare')return change(s,'edit-delete',{selected:'delete-spare',deviceNotice:'Removal cancelled. The spare is still fitted.'});
    if(Object.hasOwn(readOnlyReports,s.screen))return change(s,'engineering',{selected:s.screen});
    if(s.screen==='engineering')return change(s,'menu3',{selected:'engineering'});
    if(s.screen==='versions')return change(s,'menu1',{selected:'lamp-test'});
    return change(s,'status',{selected:''});
  }
  if(logScreen(s.screen)&&s.level>=2&&s.printerFitted&&/^paper-row-\d+$/.test(key)){
    const row=Number(key.slice(10));if(row<0||row>=logs(s).length)return s;
    return change(s,'paper-preview',{paperFilter:s.screen,paperCursor:s.cursor});
  }
  if(s.screen==='faults'&&(key==='fault-detail'||/^fault-record-\d+$/.test(key))){
    const cursor=key==='fault-detail'?s.cursor:Number(key.slice(13));if(cursor<0||cursor>=rows(s).length)return s;
    return {...s,screen:'fault-detail',cursor};
  }
  if(s.screen==='alarm'&&(key==='fire-detail'||/^fire-zone-\d+$/.test(key))){
    const group=key==='fire-detail'?s.cursor:Number(key.slice(10));if(group<0||group>=fireGroups(s).length)return s;
    return {...s,screen:'fire-detail',fireGroup:group,cursor:0};
  }
  const choice=options(s).find(o=>o.id===key);
  if(choice){
    if(choice.disabled||restrictedChoice(s,key))return s;
    const result=serviceChoice(s,key);if(result)return result;
    if(key==='find-loop-break')return change(s,key,{breakPicked:false,selected:''});
    if(key==='break-loop-1')return {...s,breakPicked:!s.breakPicked,selected:key};
    if(key==='break-go')return change(s,'break-scanning',{scanStep:0,selected:''});
    if(key==='contamination')return change(s,key,{threshold:30,contamLoop:false});
    if(key==='contam-loop')return {...s,contamLoop:!s.contamLoop,selected:key};
    if(key==='threshold-minus'||key==='threshold-plus')return {...s,threshold:Math.max(0,Math.min(100,s.threshold+(key.endsWith('plus')?10:-10)))};
    if(key==='contam-go')return change(s,'contamination-result');
    if(key==='panel-notes')return change(s,key,{editorNotice:''});
    if(key==='edit-zone-name')return change(s,key,{nameZone:1,editorNotice:''});
    if(/^zone-name-[12]$/.test(key))return {...s,nameZone:Number(key.at(-1)),selected:key,editorNotice:''};
    if(key==='text-edit')return change(s,'text-keyboard',{editorParent:s.screen,
      textDraft:s.screen==='panel-notes'?settingsFor(s).panelNotes:zoneLabel(s,zones.find(z=>z.id===s.nameZone)),editorNotice:''});
    if(s.screen==='text-keyboard'&&(key.startsWith('char-')||key==='text-space'||key==='text-delete')){
      const char=key==='text-space'?' ':key.slice(-1);
      return {...s,textDraft:key==='text-delete'?s.textDraft.slice(0,-1):(s.textDraft+char).slice(0,s.editorParent==='panel-notes'||s.editorParent==='edit-device-name'?60:24)};
    }
    if(key==='text-save'){
      const text=s.textDraft.trim();
      if(s.editorParent==='edit-zone-name'&&!text)return {...s,editorNotice:'Enter a name before saving.'};
      const p=settingsFor(s);
      return change(s,s.editorParent,{selected:'text-edit',editorNotice:'Saved to this demo session.',
        presentation:s.editorParent==='panel-notes'?{...p,panelNotes:text}:{...p,zoneNames:{...p.zoneNames,[s.nameZone]:text}}});
    }
    if(key==='lcd-dimming')return change(s,key,{dimDraft:[...settingsFor(s).dim],dimField:0,dimNotice:''});
    if(/^dim-field-[01]$/.test(key))return change(s,'number-keyboard',{numberParent:s.screen,dimField:Number(key.at(-1)),numberDraft:'',numberError:''});
    if(key==='threshold-field')return change(s,'number-keyboard',{numberParent:s.screen,numberDraft:'',numberError:''});
    if(/^number-[0-9]$/.test(key))return {...s,numberDraft:(s.numberDraft+key.at(-1)).slice(-3),numberError:''};
    if(key==='number-save'){
      const n=Number(s.numberDraft), contamination=s.numberParent==='contamination';
      if(!s.numberDraft||(contamination?n>100:n<1||n>600))return {...s,numberError:contamination?'Use 0–100% in this sample.':'Use 1–600 seconds in this sample.'};
      const dimDraft=s.dimDraft?.map((value,i)=>i===s.dimField?n:value);
      return change(s,s.numberParent,contamination?{threshold:n}:{dimDraft,dimNotice:''});
    }
    if(key==='dim-minus'||key==='dim-plus')return {...s,dimDraft:s.dimDraft.map((value,i)=>i===s.dimField?Math.max(1,Math.min(600,value+(key.endsWith('plus')?10:-10))):value)};
    if(key==='dim-save')return change(s,'commissioning',{selected:'lcd-dimming',dimNotice:'Display settings saved for this demo session.',presentation:{...settingsFor(s),dim:[...s.dimDraft]}});
    if(key==='auto-address')return change(s,key,{findNew:false,loopPicked:false,selected:'',deviceNotice:''});
    if(key==='find-new')return {...s,findNew:!s.findNew,selected:key};
    if(key==='pick-loop')return {...s,loopPicked:!s.loopPicked,selected:key};
    if(key==='find-no')return change(s,'auto-address',{selected:'confirm-find',deviceNotice:'Find New Devices cancelled; the loop list is unchanged.'});
    if(key==='find-yes')return s.screen==='confirm-find'?change(s,'confirm-find-again'):
      change(s,'device-manager',{hasSpare:true,deviceOrigin:'commissioning',managerFrom:'auto-address',selected:'show-loop',deviceNotice:'Fictional detector fitted at 019. Open Loop 1 to verify; 017 and 018 are unchanged.'});
    if(key==='show-loop')return change(s,'show-loop',{selected:s.hasSpare&&s.deviceOrigin==='commissioning'?'address-3':s.selected==='vacant-spare'?'vacant-spare':''});
    if(key==='device-manager')return change(s,key,{deviceOrigin:s.screen,managerFrom:key,deviceNotice:'',selected:'show-loop'});
    if(s.screen==='show-loop'&&key.startsWith('address-'))return change(s,key==='address-3'?'address-spare':'address-info',{deviceChoice:key,deviceNotice:'',selected:''});
    if(key==='edit-delete')return change(s,key,{selected:'delete-spare',deviceNotice:''});
    if(key==='delete-no')return change(s,'edit-delete',{selected:'delete-spare',deviceNotice:'Removal cancelled. The spare is still fitted.'});
    if(key==='delete-yes'){
      if(!s.hasSpare||s.deviceChoice!=='address-3')return s;
      const site={...s.site,spareAddress:'019',names:{...s.site.names},renewals:{...s.site.renewals},history:{...s.site.history}};
      delete site.names[3];delete site.renewals[3];delete site.history[3];
      return change(s,'show-loop',{site,ledTime:0,hasSpare:false,tested:s.tested.filter(id=>id!==3),selected:'vacant-spare',
        deviceNotice:'Loop 1 shows the spare slot vacant. Fictional devices 017 and 018 remain fitted; the spare can be found again.'});
    }
    if(key==='reference-al2'||key==='reference-al3'){
      const requested=key==='reference-al2'?2:3;
      if(s.onTest.length||s.observerOrigin||liveFire(s))return {...s,selected:key};
      return change(s,'practice-access',{requested,selected:''});
    }
    if(choice.reference)return {...s,selected:key};
    if(key==='clear-tests'&&s.held.length)return {...s,benchNote:'Clear the active test devices first.'};
    if(key==='clear-tests')return s.onTest.length?change(s,'engineering',{onTest:[],tested:[],pulses:{},benchNote:'Tests cleared',selected:'clear-tests'}):s;
    if(key==='set-clock')return change(s,key,{clockDraft:{...(s.clock||originalClock)},clockField:'time',clockReplace:true,clockMessage:''});
    if(key==='clean-display')return change(s,'clean-display',{selected:''});
    if(key==='lamp-test')return change(s,'versions',{lamps:true});
    if(key==='counter')return change(s,'counter',{from:s.screen});
    if(key==='display-log'||key==='engineering-event')return change(s,'log-menu',{from:s.screen,selected:''});
    return change(s,key,{selected:''});
  }
  if(key==='up'||key==='down'){
    const limit=s.screen==='device-history'?pointRecords(s,currentPoint(s)).length:logScreen(s.screen)?logs(s).length:s.screen===s.scenario||s.screen==='fire-detail'?currentEventRows(s).length:0;
    if(limit)return {...s,cursor:Math.max(0,Math.min(limit-1,s.cursor+(key==='up'?-1:1)))};
  }
  return s;
}
function view(s){
  const lamps=[
    ['Power','green',true],['Fault','yellow',s.scenario==='faults',true],['Fire','red',s.scenario==='alarm',!s.quiet],
    ['Disablement','yellow',s.scenario==='disables'],['Test','yellow',s.scenario==='tests'||s.onTest.length>0],
    ['Access','yellow',s.level>1],['Supply Fault','yellow',false],['System Fault','yellow',false],
    ['Sounder Fault','yellow',false],['Network Fault','yellow',false],['Delays Running','yellow',false],
  ].map(([label,color,on,flashing])=>({label,color,active:s.lamps||on,...(!s.lamps&&flashing&&on?{pattern:'flashing'}:{})}));
  const render=(title,lines,extra)=>({title,lines,indicators:lamps,screen:s.screen,scenario:s.scenario,count:rows(s).length,canReset:controlAvailable(s,'reset'),canMute:controlAvailable(s,'mute'),
    canSilence:controlAvailable(s,'silence'),canResound:controlAvailable(s,'resound'),buzzerActive:buzzerOn(s),soundersActive:liveFire(s)&&!s.quiet,
    level:s.level,observerMode:!!s.observerOrigin,activeTestCount:s.onTest.length,activeAlarmCount:s.observerOrigin?0:s.tested.length,note:'Fictional training panel. No connection to real equipment.',...extra});
  if(s.screen==='clean-display')return render('Clean the Display',['Touchscreen locked · local practice','Real archived panel: approximately 100 seconds','FINDR preview: 4 seconds, then automatic return.'],{cleanDisplay:true,note:'Accelerated on-screen recognition only. No equipment controls, outputs or physical procedure.'});
  if(s.screen==='show-supervisory')return render('Show Supervisory',['Emergency lighting · recorded signal','Class change · recorded signal'],{note:'These two original fictional non-fire, non-fault events are visible only with the optional recorded fixture. No supervisory control or programming.'});
  if(s.screen==='paper-preview'){
    const list=logs({...s,screen:s.paperFilter});
    return render(s.paperFilter==='alarm-log'?'Alarm Log · local paper preview':'Event Log · local paper preview',
      list.map(r=>r.time+' · '+r.kind+' · '+r.message),{paperRows:list,paperTitle:s.paperFilter==='alarm-log'?'ALARM LOG':'EVENT LOG',
        note:'Optional fictional fitted printer, paper-preview only. All entries in the selected log filter; nothing is sent to a printer. Back returns to the original selected row.'});
  }
  const branch=serviceScreen(s,render);if(branch)return branch;
  if(scanActive(s))return render('Find Loop Break',['Loop 1 · Initialising both ends',s.scanStep?'Checking return path…':'Checking outward path…'],
    {scanProgress:s.scanStep?75:25,note:'Accelerated fictional scan. Wait for the result.'});
  if(s.screen==='break-result'){
    const active=loopLocked(s)&&!s.loopFault.repaired;
    const order=cable(s);
    const lines=active?['Loop 1 · '+s.loopFault.kind,'Between '+s.loopFault.pair.join(' + '),
      ...order.filter(f=>s.loopFault.pair.includes(f.address)).map(f=>f.address+' · '+f.device+' · LED steady red')]:
      ['Loop 1 · No break detected',loopLocked(s)?'Repaired · Fault still latched':'Demo loop intact'];
    return render('Find Loop Break',lines,{cableOrder:order.map(f=>f.address),breakPair:active?s.loopFault.pair:[],
      note:active?'Both devices beside the fault show steady red. Use “Repair demo cable” below to repair this fictional section.':
        loopLocked(s)?'The cable has been repaired. Reset the simulated panel to clear the latched fault.':
        'No open or short circuit on the fictional cable. Unrelated recorded faults stay in the fault list.'});
  }
  if(s.screen==='loop-status'&&loopLocked(s))return render('Loop Status',
    ['Loop 1 · 36.0 V (fictional)',s.loopFault.repaired?'Repaired · Fault still latched':s.loopFault.kind+' · Fault active',
      s.loopFault.repaired?'Isolators normal (demo)':s.loopFault.kind==='Short circuit'?'Section isolated (demo)':'Loop path interrupted (demo)'],
    {loopWarning:true,note:'The yellow indicator shows this training loop has a fault. Only the simulated fault location exercise can change its state.'});
  if(Object.hasOwn(readOnlyReports,s.screen)){
    const report=readOnlyReports[s.screen];
    return render(report.title,[...report.lines],{note:report.note});
  }
  const inTest=inventory(s).filter(f=>s.onTest.includes(f.zone));
  const remaining=inTest.filter(f=>!s.tested.includes(f.id));
  const tested=inTest.filter(f=>s.tested.includes(f.id));
  const progress=s.onTest.length+' demo zone'+(s.onTest.length===1?'':'s')+' on test · '+tested.length+'/'+inTest.length+' fitted points tested';
  if(s.screen==='observer-tests'||s.screen==='observer-status'){
    const lines=s.onTest.map(id=>{const z=zones.find(z=>z.id===id);return 'Zone '+id+' · '+zoneLabel(s,z)+' · ON TEST';});
    if(s.scenario==='tests')lines.push('Recorded example (separate from exercise) · '+active.tests[0].zone);
    if(s.screen==='observer-status')return render('Operator status · read-only',[
      s.onTest.length+' active demo zone'+(s.onTest.length===1?'':'s'),s.onTest.length?'Open Tests to inspect active zones.':'No active exercise zones.'],
      {note:'Same fictional session. Use Return to engineer exercise to continue. No panel changes are possible in this view.'});
    return render('Tests · operator view',lines.length?lines:['No active demo test zones.'],{current:lines[0],
      note:'Read-only general-user view of the same fictional session. An active zone is not a completed or reinstated zone.'});
  }
  if(s.screen==='walk-test'){
    const menu=zones.map(z=>select('zone-'+z.id,'Zone '+z.id+' · '+zoneLabel(s,z)+' · '+(s.onTest.includes(z.id)?'ON TEST':'NORMAL')));
    for(const z of inTest)menu.push({...select('fixture-'+z.id,s.tested.includes(z.id)?'Tested: '+z.device:'Simulate: '+z.device),disabled:s.tested.includes(z.id)});
    return render('Walk Test',menu.map(o=>o.label),{menu,selected:s.selected,headerLines:[progress],note:'Fictional zones and devices only. A zone remains on test after all fitted points are tested. Use the Tests and Alarms tabs to compare progress.'});
  }
  if(s.screen==='walk-results'){
    const lines=s.onTest.flatMap(id=>{const z=zones.find(z=>z.id===id),pending=remaining.filter(f=>f.zone===id);
      return ['Zone '+id+' · '+zoneLabel(s,z)+' · ON TEST',...pending.map(f=>f.device+' · still to test'),...(!pending.length?['All fitted demo points tested · zone remains ON TEST']:[])];});
    if(s.scenario==='tests')lines.push('Separate recorded example · '+active.tests[0].zone);
    return render('Tests',lines.length?lines:['No active exercise test zones.'],{current:lines[0],headerLines:[progress],
      note:'The remaining-point list changes as fictional points are tested. The zone status is independent.'});
  }
  if(s.screen==='walk-alarms'){
    const lines=tested.map(f=>'TEST EVENT · '+f.device+' · Zone '+f.zone+' · '+f.address);
    if(s.scenario==='alarm')lines.unshift('Separate preloaded fire example · '+active.alarm[0].zone);
    return render('Alarms · simulated test events',lines.length?lines:['No demo test events.'],{current:lines[0],headerLines:[progress],
      note:'These are fictional test activations, not evidence of a real fire or a completed commissioning record. Back returns to your exercise.'});
  }
  if(s.screen==='device-history'){
    const device=currentPoint(s), list=pointRecords(s,device);
    return render('Read Data History · '+device.address,list.length?[list[s.cursor].message]:['No sample history recorded for this device.'],
      {records:list.length?[list[s.cursor]]:null,position:s.cursor,total:list.length,note:'Up and Down browse only the selected fictional device’s stored events.'});
  }
  if(s.screen==='contamination-result'){
    const sample=inventory(s).filter(f=>f.id!==2).map(f=>({address:f.address,percent:percentage(s,f)}));
    const hits=sample.filter(pd=>pd.percent>s.threshold);
    return render('Contamination Check · Results',hits.length?hits.map(r=>'Loop 1 · '+r.address+' · '+r.percent+'%'):['No demo detectors above '+s.threshold+'%.'],
      {note:'Current fictional readings, filtered by '+s.threshold+'%. No equipment was measured and this is not an acceptance limit.'});
  }
  if(['address-info','address-spare','device-data'].includes(s.screen)){
    const f=inventory(s).find(f=>'address-'+f.id===s.deviceChoice);
    if(s.screen==='device-data')return render('Show Device Data',['Loop 1 · Address '+f.address,'Device type · '+f.type,
      f.device,'UID · '+identity(s,f),'Zone '+f.zone+' · '+zoneLabel(s,zones[f.zone-1])],{note:'Read-only fictional device record. No live data or changes.'});
    const menu=options(s);
    return render('Loop device',[f.address+' · '+f.device,'Loop 1 · Detection zone '+f.zone,f.type,'Fitted device · Sample record'],
      {menu,headerLines:[f.address+' · '+f.device,'Loop 1 · Detection zone '+f.zone,f.type],selected:s.selected,note:s.deviceNotice||'Select the point record, a diagnostic test or a local edit.'});
  }
  const deviceNotes={
    'auto-address':s.hasSpare?'The spare is already fitted. Remove only the demo spare before practising Find New Devices again.':s.deviceNotice||'Choose Loop 1 and Find New Devices. This exercise finds only the fictional spare at 019; existing records cannot be overwritten.',
    'confirm-find':'Confirm finding new devices on fictional Loop 1.',
    'confirm-find-again':'Confirm adding the new demo fixture while preserving existing fictional records.',
    'device-manager':s.deviceNotice||'Choose the fictional loop to check its device records.',
    'show-loop':s.deviceNotice||'Select a fitted sample device to identify it. Empty addresses have no record to open.',
    'edit-delete':s.deviceNotice||'Only the practice spare can be removed.',
    'delete-spare':'FINDR-only confirmation: remove the demo heat detector at 019 or keep it. 017 and 018 will not change.',
  };
  const clock=s.clock||originalClock;
  if(s.screen==='set-clock'){
    const {time,date,dst}=s.clockDraft;
    const menu=[
      select('clock-field-time','Time '+alignClock(time,':')),
      select('clock-field-date','Date '+alignClock(date,'/')),
      {...select('clock-dst','DST'),pressed:dst},
      ...Array.from({length:10},(_,i)=>{const n=(i+1)%10;return select('clock-digit-'+n,String(n));}),
      select('clock-accept','✓ Save demo clock'),
    ];
    return render(s.clockMessage||'Set Time/Date',menu.map(o=>o.label),{menu,selected:'clock-field-'+s.clockField,
      note:s.clockMessage||'Fictional time and date only. Choose Time or Date, enter six digits, and optionally tick DST. Back discards edits. No block of history is rewritten.'});
  }
  if(s.screen==='practice-access')return render('FINDR · Practice access',['Level '+s.requested],{
    headerLines:['Fictional training role only'],
    menu:[select('confirm-access',s.requested===2?'Practise as authorised user':'Practise as engineer'),select('cancel-access','Cancel')],
    note:'Switching the practice role opens the matching demo menu. No real access details are used.'});
  const menu=options(s);
  if(menu.length)return render({menu1:'Access Level 1',menu2:'Access Level 2',menu3:'Access Level 3',engineering:'Engineering Functions','find-loop-break':'Find Loop Break', 'log-menu':s.level===3?'Event Log Functions':'Event Log',
    contamination:'Contamination Check','lcd-dimming':'LCD Auto-Dimming','panel-notes':'Panel Notes',
    'edit-zone-name':'Edit Zone Name','text-keyboard':s.editorParent==='panel-notes'?'Edit Comments':s.editorParent==='edit-device-name'?'Edit Device Name':namesMenus[s.editorParent]?groupTitle(s.editorParent):'Enter Zone Name',
    'number-keyboard':s.numberParent==='contamination'?'Enter Threshold':'Enter Seconds',
    commissioning:'Commissioning Functions','auto-address':'Auto Address','confirm-find':'Find New Devices','confirm-find-again':'Find New Devices · Confirm',
    'device-manager':'Device Manager','show-loop':'Loop 1 · Devices','edit-delete':'Edit/Del Device','delete-spare':'Remove demo detector'}[s.screen],
    menu.map(o=>o.label),{menu:menu.map(o=>restrictedChoice(s,o.id)?{...o,disabled:true}:o),current:menu.find(o=>o.id===s.selected)?.label||'',selected:s.selected,
      headerLines:s.screen==='find-loop-break'?['Select a loop to check both ends.']:
        s.screen==='engineering'&&s.selected==='clear-tests'&&!s.onTest.length?['Active exercise tests cleared.']:
        loopLocked(s)&&['menu3','engineering'].includes(s.screen)?['Loop 1 · '+(s.loopFault.repaired?'Repaired · Reset required':s.loopFault.kind)]:
        s.screen==='panel-notes'?[settingsFor(s).panelNotes||'No demo comments']:
        s.screen==='text-keyboard'?[s.textDraft||'Empty draft']:
        s.screen==='number-keyboard'?[s.numberDraft||'–']:null,
      note:(s.screen==='number-keyboard'?s.numberError:['panel-notes','edit-zone-name','text-keyboard'].includes(s.screen)?s.editorNotice:'')||(s.screen==='lcd-dimming'?'The limit here applies only to this demo. Save or press Back to discard the draft.':s.screen==='commissioning'?s.dimNotice:'')|| (menu.some(o=>o.reference&&o.id===s.selected)?'Documented label, reference only. This trainer does not open access prompts or change settings.':s.screen==='menu2'&&s.selected==='set-clock'&&s.clockMessage?s.clockMessage:deviceNotes[s.screen])});
  if(s.screen==='status'&&liveFire(s))return render('Fire present',[s.fires.length+' points in alarm',s.quiet?'Sounders silenced':'Sounders active']);
  if(s.screen==='status'&&s.loopFault&&(!s.onTest.length||loopLocked(s)))return render(s.scenario==='faults'?'Fault present':'Normal',
    ['Loop 1 · '+(loopLocked(s)?s.loopFault.kind:'Restored'),loopLocked(s)?
      s.loopFault.repaired?'Repair complete · Reset required':s.loopFault.resetAttempt?'Reset attempted · Fault persists':'Fault active':
      s.loopFault.withDeviceFaults?'Reset complete · Device faults remain':'Reset complete · No active faults'],{note:loopLocked(s)?'A loop fault stays latched until the fictional repair and an authorised reset.':'Check the Event Log for the original fault, repair and reset.'});
  if(s.screen==='status'&&s.onTest.length)return render('Test present',[s.onTest.length+' active test zone'+(s.onTest.length===1?'':'s'),progress]);
  if(s.screen==='status')return render({alarm:'Alarm present',faults:'Fault present',disables:'Disablement present',tests:'Test present'}[s.scenario]||'Normal',
    ['CAST ZFP · Training panel',alignClock(clock.time,':')+'   '+alignClock(clock.date,'/')]);
  if(s.screen==='versions')return render('Firmware versions',['Application: sample only','Bootloader: sample only',s.lamps?'All simulated lamps on · silent visual check':'Lamp check complete · prior indicators restored'],
    {note:'On the real panel Lamps Test illuminates the LEDs for approximately two seconds and displays firmware versions. The exercise is silent, uses version placeholders, and leaves the sample event state unchanged.'});
  if(s.screen==='counter')return render('Alarm Counter',['Alarms since 01/11/26: '+(3+s.fireCount),'Total Alarms: '+(92+s.fireCount)],
    {note:'The top number is since the counter was last cleared; the lower number is the installation total. Both are fictional. Clearing is not simulated.'});
  if(logScreen(s.screen)){
    const list=logs(s), r=list[s.cursor], shown=list.slice(s.cursor,s.cursor+2);
    return render((s.screen==='alarm-log'?'Alarm Log':'Event Log')+' · '+(s.cursor+1)+' / '+list.length,
      [r.time+' · '+r.kind,r.message],{records:shown,position:s.cursor,total:list.length,current:r.time+' · '+r.kind,logPreviewAvailable:s.level>=2&&s.printerFitted,
        note:'Newest first. Up and Down browse records without printing or clearing.'});
  }
  const list=rows(s);
  if(s.screen==='alarm'){
    const groups=fireGroups(s),g=groups[s.cursor]||groups[0],r=g.points[0],total=groups.length;
    const cards=recordWindow(groups,s.cursor).map(group=>{
      const i=groups.indexOf(group),card=indexedCard(group.points[0],i,total,i===s.cursor,i===s.cursor?'fire-detail':'fire-zone-'+i,'fire');
      return {...card,tag:total===1?'First Zone':i===0?'First Zone':i===total-1?'Latest Zone':'Zone '+(i+1),pointCount:group.points.length};
    });
    return render(total+' Zone'+(total===1?'':'s')+' in Alarm'+(s.quiet?' · Silenced':''), [r.zone,r.kind+' · '+r.time],
      {current:r.zone,entryAction:'fire-detail',eventCards:cards,note:liveFire(s)?'Select a zone to inspect active devices. Mute and Silence operate independently.':'Recorded fire-zone summary. Tap a zone card to inspect its fictional point alarms.'});
  }
  if(s.screen==='fire-detail'){
    const points=firePoints(s),r=points[s.cursor]||points[0];
    return render('Fire detail · '+(s.cursor+1)+' / '+points.length,[r.zone,r.point,r.kind+' · '+r.time],
      {current:r.zone,eventCards:recordWindow(points,s.cursor).map(p=>indexedCard(p,points.indexOf(p),points.length,p===r,null,'fire')),
       note:liveFire(s)?'Remove the simulated cause, silence the sounders and reset.':'Recorded active points in this zone. Arrows browse the sample records; Back returns to the same zone card.'});
  }
  const r=list[s.cursor],count=(s.cursor+1)+' / '+list.length;
  if(s.screen==='fault-detail')return render('Fault detail · '+count,[r.zone,r.point,r.kind+' · '+r.time],{current:r.zone});
  const title={faults:'Faults',disables:'Disablements',tests:'Tests'}[s.screen];
  return render(title+' · '+count,[r.zone,r.kind+(r.time?' · '+r.time:'')],{current:r.zone,entryAction:s.screen==='faults'?'fault-detail':null,
    eventCards:recordWindow(list,s.cursor).map(p=>{
      const i=list.indexOf(p);return indexedCard(p,i,list.length,p===r,s.screen==='faults'?(p===r?'fault-detail':'fault-record-'+i):null,s.screen==='faults'?'fault':'normal');
    }),note:loopLocked(s)?'Look for Find Loop Break in the engineer menu. Faults remain latched until repaired and reset.':s.screen==='faults'?'Recorded fault list. Tap a card for its fictional point detail.':'Recorded status list only. No cancellation or device state change is available.'});
}

// Native touchscreen guides derive from the current fictional access level and
// fixture, without setting any scenario, role, output, or hardware state.
const devicePath='engineering device-manager show-loop';
const deviceRoutes=[
 ['device-manager','Open Device Manager','engineering device-manager','device-manager'],
 ['stored-point','View the loop inventory',devicePath,'show-loop'],
 ['dm-live-data','Read detector values',devicePath+' address-1 read-live-data','read-live-data'],
 ['dm-poll','Count good and missed polls',devicePath+' address-1 intensive-poll','intensive-poll'],
 ['dm-outputs','Find the device LED tests',devicePath+' address-1 device-outputs','device-outputs'],
 ['dm-read-config','Read the detector identity',devicePath+' address-1 read-config','read-config'],
 ['dm-name','Open the device name editor',devicePath+' address-1 edit-device-name','text-keyboard'],
 ['dm-replace','Start a detector replacement',devicePath+' address-1 replace-device','replace-device'],
 ['commission-manager','Find Device Manager in Commissioning','commissioning device-manager','device-manager'],
 ['commission-verify','Compare the fitted loop with the records','commissioning verify-loop','verify-loop'],
 ['commission-fix-address','Find the duplicate address check','commissioning fix-address','fix-address'],
 ['commission-learn','Find the pre-addressed loop scan','commissioning loop-learn','loop-learn'],
 ['commission-input','Find the input group names','commissioning edit-input-name','edit-input-name'],
 ['commission-output','Find the output group names','commissioning edit-output-name','edit-output-name']
];
function guideRoutes(s){
 const al1=s.level===1,al2=s.level===2,al3=s.level===3,fire=s.scenario==='alarm',multi=s.recordedExample==='multi-fire';
 if(liveFire(s)||s.observerOrigin||s.onTest.length||['clean-display','text-keyboard','number-keyboard','set-clock','confirm-find','confirm-find-again','delete-spare'].includes(s.screen))return [];
 const logPath=al2?'menu display-log':al3?'menu engineering-event':null;
 return [
  al1?['Test the indicator lamps','menu lamp-test','lights LEDs display firmware versions','versions']:null,
  al1?['Read the alarm counter','menu counter','alarms total count','counter']:null,
  al1?['Recognise the temporary touchscreen lock','menu clean-display','clean display touch lock','clean-display']:null,
  s.scenario==='faults'?['Read first recorded fault detail','faults fault-detail','fault record address','fault-detail']:null,
  s.scenario==='faults'&&rows(s).length>1?['Read second recorded fault detail','faults fault-record-1','second fault record address','fault-detail']:null,
  fire?['Read first recorded fire zone','alarm fire-detail','fire zone point detail','fire-detail']:null,
  multi?['Read second point of first fire zone','alarm fire-detail down','fire point zone detector','fire-detail']:null,
  multi?['Read latest recorded fire zone','alarm fire-zone-1','last latest zone fire point','fire-detail']:null,
  s.scenario==='disables'?['Read existing disablements','disables','disabled unavailable records','disables']:null,
  s.scenario==='tests'?['Read existing recorded tests','tests','test zone current records','tests']:null,
  logPath?['Read fictional event log',logPath+' event-log','mixed history events fault','event-log']:null,
  logPath?['Read fictional alarm log',logPath+' alarm-log','alarm history filter','alarm-log']:null,
  al2&&s.supervisoryExample?['Read recorded supervisory events','menu show-supervisory','supervisory class change non fire fault','show-supervisory']:null,
  logPath&&s.printerFitted?['Preview fictional event log on paper',logPath+' event-log paper-row-0','printer paper event log preview','paper-preview']:null,
  logPath&&s.printerFitted?['Preview fictional alarm log on paper',logPath+' alarm-log paper-row-0','printer paper alarm log preview','paper-preview']:null,
  ...deviceRoutes.map(([id,title,path,end])=>al3&&!serviceLocked(s)?[title,'menu '+path,id+' '+path,end]:null),
  al3&&s.hasSpare&&!serviceLocked(s)?['Find a vacant address for the heat detector','menu '+devicePath+' address-3 change-address','change address','change-address']:null,
  al3?['Read fictional PSU status','menu engineering psu-status','supply standby battery status','psu-status']:null,
  al3?['Read fictional loop status','menu engineering loop-status','loop isolator status voltage','loop-status']:null,
  al3?['Read fictional system details','menu engineering system-details','system panel software version','system-details']:null,
  al3?['Read stored device data','menu engineering device-manager show-loop address-1 device-data','loop address detector point details','device-data']:null,
  al3?['Read one device history','menu engineering device-manager show-loop address-1 device-history','history stored point events','device-history']:null,
  al3&&!multi?['Find a loop break','menu engineering find-loop-break break-loop-1 break-go','open short circuit fault scan cable location','break-scanning']:null,
  al3&&!multi&&!loopLocked(s)?['Open the walk test','menu engineering walk-test','zone tests walk test','walk-test']:null,
 ];
}
const guideInitialState=s=>({...initialState(s.level),site:s.site,scenario:s.scenario,loopFault:s.loopFault,hasSpare:s.hasSpare,presentation:settingsFor(s),clock:s.clock,
 printerFitted:s.printerFitted,supervisoryExample:s.supervisoryExample,...(s.recordedExample?{recordedExample:s.recordedExample}:{})});
const guidePosition=s=>[s.scenario,s.recordedExample,s.fireGroup,s.paperFilter,s.paperCursor,s.printerFitted,s.supervisoryExample,s.deviceChoice,s.deviceOrigin,s.from,s.onTest,s.tested,s.observerOrigin];
// Only an explicit guide opened from the menu map includes a training role
// or scenario button. The in-session Quick guides never change either one.
function menuGuides(s){
  if(s.level!==1||s.observerOrigin||s.screen!=='status'||s.scenario!=='none'||s.loopFault)return [];
  return [
    ['eng-loop-break','Find the open circuit','demo-loop-open engineering find-loop-break break-loop-1 break-go','break-scanning'],
    ['eng-walk','Open the engineer walk test','practice-engineer engineering walk-test','walk-test'],
    ['eng-clear-test','Complete a test and clear the practice zones','practice-engineer engineering walk-test zone-1 fixture-1 back clear-tests','engineering'],
  ].map(([id,title,path,end])=>({id,title,keys:path.split(' '),end}));
}
export const trainer={
  id:'c-tec-cast-zfp',title:'C-TEC CAST ZFP',category:'Fire',menuMapId:'cast-zfp',fascia:'cast-zfp',
  scope:'Standard cabinet with Z41/CA CAST touchscreen (DFU5030050 Rev 3). Activate practice devices, investigate a fire and compare the buzzer with the sounders. Try a walk test or loop diagnosis in Engineer practice. Not Apollo ZFP or CAST XFP.',
  searchVariant:{code:'Z41/CA',excludes:['Z41']},
  image:'c-tec-zfp-cast.webp',packId:'c-tec-fire',
  source:{title:'C-TEC CAST ZFP User Manual & Log Book · DFU5030050 Rev 3',url:source},
  roles,controlAvailable,guideRoutes,guideInitialState,guidePosition,menuGuides,tickActive:s=>serviceTick(s)||scanActive(s)||!!Object.keys(s.pulses).length,tick,roleLocked:s=>working(s)||!!s.observerOrigin||s.screen==='clean-display'||scanActive(s)||liveFire(s)&&s.onTest.length>0,
  sources:[
    {title:'C-TEC CAST ZFP Engineer Manual · DFU5030000 Rev 5, AL3 map',url:'https://c-tec.com/download?wpdmdl=12958#page=3'},
    {title:'C-TEC Technical · Find New Devices (CAST ZFP)',url:'https://c-techelp.zendesk.com/hc/en-gb/articles/6082372831135-Find-new-device-function-on-a-ZFP-CAST-panel'},
    {title:'C-TEC CAST ZFP resources and manuals',url:'https://c-tec.com/info/cast-zfp-docs/'},
    {title:'C-TEC Z41/CA touchscreen specifications',url:'https://c-tec.com/product/addressable-fire-systems/c-tec-cast/zfp-1-8-loop-fire-panels/zfp-touchscreen-control-module-cast-protocol/'},
    {title:'C-TEC field photos: CAST ZFP at Leigh Sports Village',url:'https://c-tec.com/news/case-studies/cast-zfp-scores-at-sports-village/'},
    {title:'C-TEC CAST Device Manager video (separate engineering feature)',url:'https://www.youtube.com/watch?v=_m6J7Hz4pcc'},
  ],
  controls:[
    {id:'demo-loop-open',label:'Engineer · Open circuit',demo:true},
    {id:'demo-loop-short',label:'Engineer · Short circuit',demo:true},
    {id:'demo-repair-loop',label:'Repair demo cable',demo:true},
    {id:'practice-engineer',label:'Open engineer practice',demo:true},
    ...['faults','fault-detail','up','down','back','event-log','alarm-log','menu','lamp-test','counter','display-log','alarm','fire-detail','disables','tests'].map(id=>({id,label:id})),
    {id:'demo-fault',label:'Load two device faults',demo:true},{id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'demo-fire',label:'Load a recorded fire',demo:true},
    {id:'demo-printer-fitted',label:'Toggle fictional fitted printer',demo:true},
    {id:'demo-supervisory',label:'Toggle recorded supervisory events (AL2)',demo:true},
    {id:'demo-multi-fire',label:'Compare multi-zone fire records',demo:true},
    {id:'demo-multi-disable',label:'Compare recorded disablements',demo:true},
    {id:'demo-multi-test',label:'Compare recorded tests',demo:true},{id:'demo-disable',label:'Load a recorded disablement',demo:true},
    {id:'demo-test',label:'Load a recorded test',demo:true},{id:'observe-test-session',label:'View same exercise as operator',demo:true},{id:'return-test-engineer',label:'Return to engineer exercise',demo:true},{id:'open-al2',label:'Open read-only AL2 demo',demo:true},
    {id:'exit-al2',label:'Exit AL2 demo',demo:true},
  ],
  workflows:[
    ...[
      ['dm-live-data','Compare sensor responses',35,'Try the stimulus below the panel, read the value, then remove the stimulus. The isolated sample generates no panel alarm.'],
      ['dm-poll','Identify intermittent replies',36,'Introduce missed replies during Intensive Poll. Restore replies and watch the good count increase while the bad count holds.'],
      ['dm-outputs','Test device indicators',36,'Toggle the fire and polling LEDs on a selected sample. Return to the point and check the lights before they expire.'],
      ['dm-read-config','Identify the original detector',37,'Note the UID and type. Read the record again after replacing a detector.'],
      ['dm-name','Rename a device',37,'Type a new name and save it. Compare the device list, data and event history.'],
      ['dm-replace','Replace and check a detector',38,'Compare the UID and contamination before and after fitting a matching practice detector.'],
      ['dm-address','Move the spare detector',38,'After learning the heat detector, select its address and choose an empty destination. Confirm and verify it in Loop 1.'],
      ['commission-verify','Locate an address fault',49,'Fit a duplicate at 017 below the Commissioning menu. Verify Loop lists the fault without changing the stored list.'],
      ['commission-fix-address','Clear an address conflict',49,'Use Fix Address Faults on the selected loop, then inspect the new address in Device Manager.'],
      ['commission-learn','Learn the pre-addressed spare',50,'Fit the unlisted heat detector at 019. Compare Verify Loop with Loop Learn and confirm the new entry.'],
      ['commission-input','Edit input group names',51,'Select a group, save a description and check it again.'],
      ['commission-output','Edit output group names',52,'Rename a sample group without changing any output behaviour.']
    ].map(([mapNode,label,pdfPage,description])=>({mapNode,label,description,pdfPage,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page='+pdfPage})),
    {mapNode:'al2-silence',label:'Investigate a detector alarm',description:'Activate a practice device and open the zone. Compare Mute with Level 2 Silence. Clear the cause and reset, then review the event log.',pdfPage:10},
    {mapNode:'eng-loop-break',label:'Locate and repair a loop fault',description:'Load an open or short circuit. Choose Engineering Functions → Find Loop Break, select Loop 1 and tap GO! Compare the two red indicators with the cable order. Repair the fictional cable and reset. The event log retains the sequence.',pdfPage:42,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=42'},
    {mapNode:'al2-reset',label:'Check why a fault remains latched',description:'Compare a reset before and after the simulated repair. Reset clears the repaired loop fault and leaves independent device faults visible.',pdfPage:43,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=43'},
    {mapNode:'device-history',label:'Open one device’s sample history',description:'From Engineering Functions, open Device Manager, select Loop 1 and a fitted device, then Read Data History. The report only includes the chosen fictional point.',pdfPage:39,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=39'},
    {mapNode:'eng-contamination',label:'Filter the demo contamination report',description:'In Engineering Functions open Contamination Check, choose a sample threshold and Loop 1, and run the report against fixed example values.',pdfPage:39,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=39'},
    {mapNode:'eng-notes',label:'Edit demo panel notes',description:'Open Engineering Functions and Panel Notes; tap Comments to type on the demo keyboard. Save or back out to cancel.',pdfPage:43,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=43'},
    {mapNode:'commission-zone',label:'Rename a demo zone',description:'In Commissioning Functions choose Edit Zone Name and one of the two example zones. Tap its name to type on the demo keyboard.',pdfPage:51,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=51'},
    {mapNode:'commission-dimming',label:'Practise editing LCD dim timings',description:'In Commissioning Functions choose LCD Auto-Dimming and edit both sample timers. This saves demo settings, never dims your browser and does not control a live panel.',pdfPage:52,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=52'},
    {mapNode:'commission-find-new',label:'Fit the demo spare and verify it',description:'In Level 3 practice choose Commissioning Functions → Auto Address and the Find New Devices option. The exercise only fits the fictional spare at 019. Device Manager opens so you can check it on Loop 1.',pdfPage:48,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=48'},
    {mapNode:'dm-edit-delete',label:'Remove the demo spare and reuse its slot',description:'On Loop 1 select the fitted fictional spare at 019, then Edit/Del Device. FINDR supplies its own Cancel and Confirm controls. Confirm only changes the demo spare; verify 019 is vacant, then practise Find New Devices again if you want.',pdfPage:36,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=36'},
    {mapNode:'device-data',label:'Read a sample device data record',description:'In fictional engineering practice, open Device Manager, choose Loop 1 and select a fitted example device. Show Device Data opens its address and type. Debug details are not simulated.',pdfPage:39,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=39'},
    {label:'Identify the CAST touchscreen',description:'Compare the four event buttons and the lower navigation bar with the standard-panel fascia.',pdfPage:7},
    {mapNode:'al1-clean-display',label:'Recognise the temporary touchscreen lock',description:'In general-user practice, Menu → Clean the Display opens a short accelerated local preview. Four seconds in FINDR represent the documented approximate 100-second control lock, without affecting any equipment.',pdfPage:15},
    {mapNode:'al2-supervisory',label:'Read existing non-alarm supervisory events',description:'In the selected fictional AL2 role, load the optional recorded supervisory sample. Show Supervisory is available only with that fixture and no control is simulated.',pdfPage:22},
    {mapNode:'event-print',label:'Preview the selected log as local paper',description:'Load the optional fictional fitted printer in the standalone trainer, open either authorised or engineer log, select a record. The local paper preview contains the entire selected log filter; Back returns to the original row.',pdfPage:54,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=54'},
    {mapNode:'al1-fire-zones',label:'Compare first/latest fictional fire zones',description:'Load the separate recorded multi-zone example and tap Alarms. Open either zone card and browse only its point records. Back restores the chosen zone; no alarm action.',pdfPage:10},
    {mapNode:'al1-fault-zones',label:'Browse multiple recorded fault cards',description:'Open the fault list in the fictional example. Read the count and select either card to see its corresponding point record.',pdfPage:11},
    {mapNode:'al1-disabled-zones',label:'Compare existing disablement records',description:'Load the separate existing disablement sample and read both cards; no controls to change or cancel them.',pdfPage:11},
    {mapNode:'al1-tested-zones',label:'Compare existing test records',description:'Load the separate recorded tests example and inspect both entries. No test is started, changed or ended.',pdfPage:12},
    {mapNode:'fault-detail',label:'Read an active fire or fault',description:'Load an example, open its top tab and tap the selected card for the sample loop and address. Back preserves the selection.',pdfPage:11},
    {label:'Recognise existing disablements and tests',description:'Load either snapshot. Its top tab turns yellow and shows the count. No change or cancellation is simulated.',pdfPage:12},
    {mapNode:'al2-set-time',label:'Set the local demo date and time',description:'In AL2 practice, open Set Time/Date. Enter a sample 24-hour time and date on the keypad, and choose whether the fictional DST box is ticked. Save or use Back to discard edits. The demo does not change your device or historical log.',pdfPage:22},
    {mapNode:'lamps',label:'Lamps Test and firmware display',description:'Open Menu → Lamps Test. The panel indicators light briefly, while the firmware view remains available to inspect.',pdfPage:14},
    {mapNode:'alarm-counter',label:'Read the two alarm counters',description:'Open Menu → View Alarm Counter. Counts since last clear and since installation are shown separately.',pdfPage:15},
    {label:'Compare event and alarm logs',description:'Open the read-only AL2 demo → Display Event Log. Switch between mixed entries and alarm entries and see the selected filter when you return.',pdfPage:18},
    {label:'Compare fitted and empty loop addresses',description:'Open Level 3 → Engineering Functions → Device Manager → Loop 1. Inspect address 017 and compare it with the unpopulated address 020.',pdfPage:33,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=33'},
    {label:'Compare logs in Engineer mode',description:'Open Level 3 → Event Log Functions. Compare the mixed Event Log with the Alarm Log, then return to the Engineer menu. All records are fictional and read-only.',pdfPage:54,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=54'},
    {mapNode:'psu-status',label:'Compare PSU and standby batteries',description:'In Level 3 practice, open Engineering Functions and Show PSU Status. Read the example states, then use Back.',pdfPage:39,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=39'},
    {mapNode:'loop-status',label:'Check the fictional loop',description:'Open Show Loop Status to view the voltage and isolator example for one fitted training loop.',pdfPage:42,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=42'},
    {mapNode:'system-details',label:'Read System Details',description:'Compare the demo version, module, memory and node fields. No live data or setting changes are available.',pdfPage:44,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=44'},
    {mapNode:'tests',label:'Compare operator status with engineer test progress',description:'Within a fictional engineer test exercise, compare the remaining-point Tests view with the simulated Alarms events. Use the separate FINDR observer button to view the same active zones as a read-only general user, then return to the engineer exercise. A zone remains on test even after every fitted example point is tested.',pdfPage:12,sourceUrl:source+'#page=12'},
    {label:'Start and end a practice walk test',description:'Choose Level 3 Engineer → Engineering Functions → Walk Test. Toggle a fictional zone ON TEST and simulate a detector. Toggle it back to NORMAL or return to Engineering Functions and select Clear All Tests.',pdfPage:40,sourceUrl:'https://c-tec.com/download?wpdmdl=12958#page=40'},
  ],
  initialState,press,view,
};
