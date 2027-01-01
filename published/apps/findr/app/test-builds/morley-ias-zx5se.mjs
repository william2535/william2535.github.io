// Morley-IAS ZX5Se, software 834. The example site and training actions are local.
// References: 996-182-000-1 Rev 01 §§4, 5.2–5.4.5 and 996-175-000-1 Rev 01 §§5.1–5.2.1, 6.
const user='https://www.aaisecurity.co.uk/wp-content/uploads/2019/04/Morley-IAS-ZX5Se-Control-Unit-User-Manual.pdf';
const commission='https://www.manualslib.com/manual/1630381/Honeywell-Morley-Ias-Zx-Series.html';
const roles=[{id:'al1',label:'Level 1 · Observer'},{id:'al2',label:'Level 2 · Operator'},{id:'al3',label:'Level 3 · Engineer'}];
const point=(id,loop,address,zone,type,text)=>({id,loop,address,zone,type,text});
// Physical identity must survive an address conflict. The schedule never changes during a learn.
const schedule=[
 point('door',1,1,1,'MCP','Front entrance'),
 point('office',1,2,3,'Optical','Office corridor'),
 point('stores',1,3,4,'Heat','Stores'),
 point('kitchen',2,1,5,'Heat','Kitchen'),
 point('stairs',2,2,6,'Optical','East stair'),
 point('exit',2,3,7,'MCP','Final exit')
];
const office=schedule[1],stores=schedule[2],stairs=schedule[4];
const spare=point('spare',1,4,3,'Optical','West office');
const sameAddress=(a,b)=>a.loop===b.loop&&a.address===b.address;
const address=p=>'L'+p.loop+' A'+String(p.address).padStart(3,'0');
const label=p=>address(p)+' · Z'+p.zone+' · '+p.text;
const copyRows=rows=>rows.map(p=>({...p}));
const sameTypeAt=(rows,p)=>rows.some(q=>sameAddress(q,p)&&q.type===p.type);
const inRange=(s,p)=>s.walk&&p.zone>=s.walk.from&&p.zone<=s.walk.to;
const rowFor=(s,id)=>s.fitted.find(p=>p.id===id);
const duplicates=rows=>rows.filter((p,i)=>rows.slice(0,i).some(q=>sameAddress(p,q)));
const loopRows=(rows,loop)=>rows.filter(p=>p.loop===loop).sort((a,b)=>a.address-b.address);
const freshMenu=(s,screen,changes={})=>({...s,screen,index:0,entry:'',note:'',...changes});
const append=(s,text)=>({...s,sequence:s.sequence+1,log:[{number:s.sequence+1,text},...s.log].slice(0,100)});
const statusPage=s=>s.fire?'status':s.walk?'walk':'status';
const currentFaults=s=>[
 ...duplicates(s.fitted).map(p=>'Duplicate address · '+address(p)),
 ...s.learned.filter(p=>!sameTypeAt(s.fitted,p)).map(p=>'No reply · '+label(p)),
 ...s.fitted.filter(p=>!sameTypeAt(s.learned,p)&&!s.fitted.some(q=>q.id!==p.id&&sameAddress(q,p))).map(p=>'Unexpected · '+label(p))
];
const openFaults=s=>[...new Set([...currentFaults(s),...s.latched])];
function updateInventory(s,changes,event){
 const next=append({...s,...changes,index:0,note:''},event);
 const faults=currentFaults(next),previous=currentFaults(s);
 for(const text of faults)if(!previous.includes(text))next.muted=false;
 next.latched=[...new Set([...s.latched,...faults])];
 return next;
}
function initialState(role='al2'){
 return {
  role,screen:'status',entry:'',index:0,note:'',selectedLoop:1,selectedAddress:2,
  schedule:copyRows(schedule),fitted:copyRows(schedule),learned:copyRows(schedule),
  latched:[],log:[{number:1,text:'Practice site loaded · Two loops'}],sequence:1,
  unlocked:false,disabledSample:false,muted:false,silenced:false,fire:null,cause:false,
  walk:null,closing:0,pulse:0,testPoint:null,visual:0,ring:false,firstZone:0,
 };
}
const timerActive=s=>!!(s.pulse||s.closing||s.visual);
function tick(s){
 if(!timerActive(s))return s;
 let next=s;
 if(s.pulse)next={...next,pulse:s.pulse-1,testPoint:s.pulse===1?null:s.testPoint};
 if(s.visual){
  next={...next,visual:s.visual-1};
  if(!next.visual)next=freshMenu(next,'test');
 }
 if(s.closing){
  next={...next,closing:s.closing-1};
  if(!next.closing){
   next=append({...next,walk:null,pulse:0,testPoint:null},'Walk test ended');
   if(s.screen==='closing')next=freshMenu(next,'status');
  }
 }
 return next;
}
const scenario=[
 ['demo-missing','Unfit office smoke · L1 A002'],['demo-duplicate','Duplicate L1 A002'],['demo-repair','Refit at scheduled address'],
 ['demo-add','Fit spare · L1 A004'],['demo-remove','Remove spare · L1 A004'],
 ['demo-lock','Open memory lock'],['demo-relock','Close memory lock'],
 ['demo-disabled','Load disablement report'],['demo-clear-report','Clear sample report'],
 ['demo-office','Trigger office · Z3'],['demo-stores','Trigger stores · Z4'],['demo-stairs','Trigger stairs · Z6'],['demo-clear','Clear detector stimulus']
];
const triggers=Object.fromEntries([...schedule,spare].map(p=>['demo-'+p.id,p]));
// Device taps use the same learned-versus-fitted checks as a walk test.
function benchHTML(s){
 const cards=[...schedule,...(rowFor(s,'spare')?[spare]:[])].map(p=>{
  const fitted=rowFor(s,p.id),conflict=fitted&&s.fitted.some(q=>q!==fitted&&sameAddress(fitted,q));
  const active=s.fire?.id===p.id||s.testPoint?.id===p.id&&s.pulse>0;
  const key=active&&s.cause?'demo-clear':'demo-'+p.id;
  const status=active?s.cause?'Clear input':s.fire?'Latched':'Testing':!fitted?'Not fitted':conflict?'Address clash':!sameAddress(p,fitted)?'Moved':
    !sameTypeAt(s.learned,p)?'Not learned':s.walk?.tested.includes(p.id)?'Tested':inRange(s,p)?'Trigger test':'Trigger fire';
  const img=p.type==='MCP'?'apollo-intelligent-mcp-sa5900-908':p.type==='Heat'?'apollo-xp95-heat-a2s-55000-420':'apollo-xp95-optical-55000-620';
  return `<button type="button" data-live="${!!active}" data-key="device-${key}" ${controlAvailable(s,key)?'':'disabled'}><img alt="" src="../devices/${img}.webp"><span>${address(p)} · Z${p.zone}<small>${p.text} · ${status}</small></span></button>`;
 }).join('');
 return `<section class="site102"><strong>Mill Lane · Two loops</strong><p>${s.fitted.length} fitted · ${s.learned.length} learned · ${s.walk?s.walk.tested.length+' tested':'Practice inputs'}</p><div class="site102-heads">${cards}</div><p>Use a device to simulate an input, then check the panel. Images are illustrative.</p></section>`;
}
const accessLocked=s=>!!(s.walk||s.fire||s.visual);
function controlAvailable(s,k){
 if(!k.startsWith('demo-'))return true;
 if(k==='demo-clear')return !!s.cause;
 if(s.fire||s.visual||s.closing)return false;
 if(triggers[k]){
  const p=triggers[k];
  return s.role!=='al1'&&(!!s.walk||s.screen==='status')&&!!rowFor(s,p.id)&&sameAddress(rowFor(s,p.id),p)&&sameTypeAt(s.learned,p)&&
   !s.fitted.some(q=>q.id!==p.id&&sameAddress(q,p))&&(!s.pulse||!inRange(s,p));
 }
 if(s.walk)return false;
 const healthyOffice=!!rowFor(s,office.id)&&sameAddress(rowFor(s,stores.id),stores);
 switch(k){
  case 'demo-lock':return s.role==='al3'&&!s.unlocked;
  case 'demo-relock':return s.role==='al3'&&s.unlocked;
  case 'demo-missing':case 'demo-duplicate':return healthyOffice;
  case 'demo-repair':return !healthyOffice;
  case 'demo-add':return !rowFor(s,spare.id);
  case 'demo-remove':return !!rowFor(s,spare.id);
  case 'demo-disabled':return !s.disabledSample;
  case 'demo-clear-report':return s.disabledSample;
  default:return false;
 }
}
function fixture(s,k){
 if(!controlAvailable(s,k))return s;
 if(k==='demo-clear')return {...s,cause:false,note:'The sample detector has cleared. The alarm remains latched.'};
 if(k==='demo-lock'||k==='demo-relock'){
  const unlocked=k==='demo-lock';
  const next=!unlocked&&['configure','loop','configDevices','learn','quick','totals','conflict'].includes(s.screen)?freshMenu(s,'commission'):s;
  return {...next,unlocked,note:unlocked?'Fictional memory lock open.':'Fictional memory lock closed.'};
 }
 if(k==='demo-disabled'||k==='demo-clear-report')return {...s,disabledSample:k==='demo-disabled',index:0,note:'Fictional read-only report changed.'};
 if(k==='demo-missing')return updateInventory(s,{fitted:s.fitted.filter(p=>p.id!==office.id)},'No reply · '+label(office));
 if(k==='demo-duplicate')return updateInventory(s,{fitted:s.fitted.map(p=>p.id===stores.id?{...p,address:office.address}:p)},'Duplicate address · '+address(office));
 if(k==='demo-repair'){
  const fitted=[...copyRows(schedule),...s.fitted.filter(p=>p.id===spare.id)];
  const next=updateInventory(s,{fitted},'Office and stores back at scheduled addresses');
  return {...next,note:currentFaults(next).length?'The learned list still differs. Compare loop 1 in Engineer mode.':'Detector restored. Use System Reset, then check View → Faults.'};
 }
 if(k==='demo-add'||k==='demo-remove'){
  const adding=k==='demo-add';
  return updateInventory(s,{fitted:adding?[...s.fitted,{...spare}]:s.fitted.filter(p=>p.id!==spare.id)},(adding?'Fitted ':'Removed ')+label(spare));
 }
 const p=triggers[k];
 if(inRange(s,p)){
  const tested=[...new Set([...s.walk.tested,p.id])];
  return append({...s,walk:{...s.walk,tested},testPoint:p,pulse:4,muted:false,note:''},'Test fire · '+label(p));
 }
 return append(freshMenu(s,'status',{pulse:0,testPoint:null,fire:p,cause:true,silenced:false,muted:false,visual:0}),(s.walk?'Fire outside test · ':'Fire · ')+label(p));
}
const closeVisual=s=>freshMenu(s,'test',{visual:0});
const startVisual=(s,screen,seconds)=>freshMenu(s,screen,{visual:seconds});
const blocked=(s,note)=>({...s,note});
const cursor=(s,k,count)=>!count?s:{...s,index:(s.index+(k==='right'?1:-1)+count)%count,note:''};
const readReports=['device','log','faults','outputs','disabledMenu','system'];
const extraReports=['disabledZones','disabledInputs','disabledOutputs'];
const reportTitles={disabledZones:'Zones',disabledInputs:'Inputs',disabledOutputs:'Outputs'};
const demoReport={disabledZones:'Zone 8 · Partial',disabledInputs:'L2 A018 · Spare bay',disabledOutputs:'Relay 4 · Plant room'};
function reset(s){
 if(s.fire&&s.cause)return blocked({...s,silenced:false,muted:false},'Alarm returned. The sample detector is still active.');
 const faults=currentFaults(s);
 const next=freshMenu(s,s.walk?'walk':'status',{latched:faults,fire:null,cause:false,muted:false,silenced:false,visual:0,
   note:faults.length?'The underlying condition remains. Check View → Faults.':'Check View → Faults and compare the log.'});
 return append(next,faults.length?'Reset · Fault remains':'System reset · No current faults');
}
function readAddress(s,k){
 if(k==='no')return freshMenu(s,'view');
 if(k==='left')return {...s,entry:s.entry.slice(0,-1),note:''};
 const digits=/^\d$/.test(k)?s.entry+k:s.entry;
 if(!/^\d$/.test(k)&&k!=='enter')return s;
 if(digits.length<3&&k!=='enter')return {...s,entry:digits,note:''};
 const p=s.learned.find(q=>q.loop===s.selectedLoop&&q.address===Number(digits));
 if(!p)return blocked({...s,entry:''},'No programmed detector at that address. Read L1 A002 or L2 A002.');
 return freshMenu(s,'device',{selectedAddress:p.address});
}
function readZone(s,k){
 if(k==='no')return freshMenu(s,'test');
 if(k==='left')return {...s,entry:s.entry.slice(0,-1),note:''};
 if(/^\d$/.test(k))return s.entry.length===2?blocked(s,'Use ← to correct the zone.'): {...s,entry:s.entry+k,note:''};
 if(k!=='enter')return s;
 const zone=Number(s.entry);
 if(zone<1||zone>20||s.screen==='last'&&zone<s.firstZone)return blocked({...s,entry:''},'Choose a zone from '+(s.screen==='last'?s.firstZone:1)+' to 20.');
 if(s.screen==='first')return freshMenu(s,'last',{firstZone:zone});
 const walk={from:s.firstZone,to:zone,ring:s.ring,tested:[]};
 return append(freshMenu(s,'walk',{walk}),'Walk test started · Z'+walk.from+'–'+walk.to);
}
function learn(s){
 const found=loopRows(s.fitted,s.selectedLoop);
 if(duplicates(found).length)return freshMenu(s,'conflict',{note:'The training bench keeps the programmed list intact. Correct the duplicate and scan again.'});
 const keep=s.learned.filter(p=>p.loop!==s.selectedLoop);
 const learned=found.map(p=>{
  const prior=s.learned.find(q=>sameAddress(p,q));
  return {...p,text:prior?.text??p.text};
 });
 const next=updateInventory(s,{learned:[...keep,...learned]},'Auto Learn · Loop '+s.selectedLoop+' · '+learned.length+' points');
 return freshMenu(next,'totals',{totals:copyRows(learned)});
}
function press(s,k){
 if(k==='tick')return tick(s);
 if(k.startsWith('practice-role:')){
  const role=k.slice('practice-role:'.length);
  if(!roles.some(r=>r.id===role)||accessLocked(s)||role===s.role)return s;
  return freshMenu(s,'status',{role,unlocked:false});
 }
 if(k.startsWith('device-demo-'))k=k.slice(7);
 if(k.startsWith('demo-'))return fixture(s,k);
 if(s.screen==='status'&&!s.fire&&(k==='left'||k==='right'))return cursor(s,k,openFaults(s).length);
 if(s.role==='al1')return k==='shift'?blocked(s,'Observer only. Select Operator or Engineer practice for menus.'):s;
 if(s.closing)return s;
 if(k==='mute')return {...s,muted:true,note:'Local buzzer acknowledged. Conditions remain visible.'};
 if(k==='silence'&&s.fire)return {...s,silenced:!s.silenced,note:s.silenced?'Fictional sounders active.':'Fictional sounders silenced.'};
 if(k==='reset')return reset(s);
 if(s.visual)return k==='no'?closeVisual(s):s;
 if(k==='left'||k==='right'){
  if(s.screen==='device'){
   const rows=loopRows(s.learned,s.selectedLoop),i=rows.findIndex(p=>p.address===s.selectedAddress);
   return {...s,selectedAddress:rows[(i+rows.length+(k==='right'?1:-1))%rows.length].address,note:''};
  }
  if(s.screen==='log')return cursor(s,k,s.log.length);
  if(s.screen==='faults')return cursor(s,k,openFaults(s).length);
  if(s.screen==='configDevices')return cursor(s,k,loopRows(s.learned,s.selectedLoop).length);
  if(s.screen==='inspect')return cursor(s,k,s.learned.length);
  if(s.screen==='system')return cursor(s,k,3);
 }
 if(k==='shift'&&['status','walk'].includes(s.screen))return freshMenu(s,'options');
 switch(s.screen){
  case 'status':return s;
  case 'options':
   if(k==='no')return freshMenu(s,statusPage(s));
   if(k==='7')return freshMenu(s,'view');
   if(k==='2')return s.fire?blocked(s,'A fictional fire is active. Test is unavailable.'):freshMenu(s,'test');
   if(k==='1'){
    if(s.role!=='al3')return blocked(s,'Commission requires Engineer practice.');
    if(s.walk||s.fire)return blocked(s,'Finish the current exercise first.');
    return freshMenu(s,'commission');
   }
   return /^[3-6]$/.test(k)?blocked(s,'Reference only. Choose Test or View for this exercise.'):s;
  case 'view':
   if(k==='no')return freshMenu(s,'options');
   if(k==='1')return freshMenu(s,'deviceLoop');
   return /^[2-6]$/.test(k)?freshMenu(s,readReports[Number(k)-1]):s;
  case 'deviceLoop':
   if(k==='no')return freshMenu(s,'view');
   if(/^[12]$/.test(k))return freshMenu(s,'deviceAddress',{selectedLoop:Number(k)});
   return /^\d$/.test(k)?blocked(s,'Only loops 1 and 2 are fitted here.'):s;
  case 'deviceAddress':return readAddress(s,k);
  case 'disabledMenu':
   if(k==='no')return freshMenu(s,'view');
   return /^[123]$/.test(k)?freshMenu(s,extraReports[Number(k)-1]):s;
  case 'test':
   if(k==='no')return freshMenu(s,'options');
   if(k==='3')return freshMenu(s,s.walk?'walk':'bells');
   if(s.walk)return blocked(s,'Return to the current walk test with 3.');
   if(k==='1')return startVisual(s,'lamps',45);
   if(k==='2')return startVisual(s,'lcd',3);
   if(k==='5')return startVisual(s,'buzzer',1);
   return k==='4'?blocked(s,'Output operation is outside this trainer.'):s;
  case 'bells':
   return k==='yes'||k==='no'?freshMenu(s,'first',{ring:k==='yes'}):s;
  case 'first':case 'last':return readZone(s,k);
  case 'walk':
   if(k==='right')return freshMenu(s,'options');
   if(k==='no')return freshMenu(s,'closing',{closing:20});
   return s;
  case 'commission':
   if(k==='no'||k==='3')return freshMenu(s,'options');
   if(k==='2')return freshMenu(s,'inspect');
   if(k==='1')return s.unlocked?freshMenu(s,'configure'):blocked(s,'Memory locked. Use the fictional memory lock below.');
   return s;
  case 'configure':
   if(k==='no')return freshMenu(s,'commission');
   if(k==='1'||k==='2')return freshMenu(s,'loop',{selectedLoop:Number(k)});
   return /^\d$/.test(k)?blocked(s,'This example contains two configured loops.'):s;
  case 'loop':
   if(k==='no')return freshMenu(s,'configure');
   if(k==='2')return freshMenu(s,'configDevices');
   if(k==='3')return freshMenu(s,'learn');
   return s;
  case 'learn':return k==='no'?freshMenu(s,'quick'):k==='yes'?learn(s):s;
  case 'inspect':case 'quick':case 'totals':case 'conflict':
   return /^(?:no|yes|enter|[0-9]|left|right)$/.test(k)?freshMenu(s,'commission'):s;
  case 'configDevices':return k==='no'?freshMenu(s,'loop'):s;
  case 'disabledZones':case 'disabledInputs':case 'disabledOutputs':
   return k==='no'?freshMenu(s,'disabledMenu'):s;
  default:return k==='no'&&(readReports.includes(s.screen)||extraReports.includes(s.screen))?freshMenu(s,'view'):s;
 }
}
function deviceState(s,p){
 if(duplicates(s.fitted).some(q=>sameAddress(p,q)))return 'Duplicate address';
 if(!sameTypeAt(s.fitted,p))return 'No reply';
 if(s.fire?.id===p.id)return 'FIRE';
 if(s.testPoint?.id===p.id)return 'TEST FIRE';
 return 'Normal';
}
function countRow(rows){
 return ['Optical','Heat','MCP'].map(t=>t+' '+rows.filter(p=>p.type===t).length).join(' · ');
}
const range=s=>'Z'+s.walk.from+'–'+s.walk.to;
function view(s){
 const faults=openFaults(s),f=!!s.fire,inside=!!s.pulse,alarms=f?!s.silenced:inside&&s.walk.ring;
 const lamp=(label,color,on,flash=false)=>({label,color,active:s.screen==='lamps'||!!on,pattern:flash?'flashing':'steady'});
 const indicators=[lamp('AC Power','green',true),lamp('Fire','red',f),lamp('Fault','amber',faults.length),lamp('Test','amber',s.walk),
  lamp('Disablement','amber',s.disabledSample),lamp('Alarms silenced','amber',s.silenced),lamp('Buzzer','amber',s.screen==='buzzer'||(!s.muted&&(f||inside||faults.length)))];
 if(f||inside)indicators.push(lamp('Zone '+(s.fire||s.testPoint).zone+' fire','red',true,f));
 if(s.screen==='lamps')indicators.push(lamp('Zone '+(Math.floor((45-s.visual)/2)%20+1),'amber',true));
 const benchTitle=s.walk?'Zone test · '+range(s):s.role==='al3'?'Mill Lane · Detector schedule':'Mill Lane · Detector check';
 const benchLines=s.walk?[
  'Office Z3 · Stores Z4 · East stair Z6',
  s.fire?'Outside the range. Clear the stimulus, silence and reset.':s.closing?'Closing the test.':s.walk.tested.length+' different points tested. Use NO at the walk display to finish.'
 ]:[
  'Office smoke L1 A002 · East stair smoke L2 A002',
  ...(s.role==='al3'?['Schedule per loop · 1 optical, 1 heat, 1 MCP. Spare A004 is additional.']:[]),
  currentFaults(s).length?'Compare the device record with the current faults. Resolve the cause on the practice site.':
   s.latched.length?'Cause cleared. Reset the panel, then check View → Faults.':
   s.screen==='faults'&&s.log.some(e=>e.text.startsWith('No reply')||e.text.startsWith('Duplicate address'))?'Verified · No current faults. Compare the earlier events in the log.':
   'Remove the office detector or introduce a duplicate address to practise fault finding.'
 ];
 const result=(title,lines,note='')=>({screen:s.screen,title,lines,indicators,benchTitle,benchLines,soundersActive:!!alarms,buzzerActive:indicators.some(i=>i.label==='Buzzer'&&i.active),note:s.note||note||
  (s.fire?'Clear the sample input, silence and reset.':'Fictional two-loop panel. NO returns from each report.')});
 const scroll=(title,rows,empty='No records')=>result(title,rows.length?[rows[s.index%rows.length],s.index%rows.length+1+' / '+rows.length+' · < > browse']:[empty]);
 const activity=s.walk?'Walk test '+range(s):faults.length?faults.length+' fault(s)':'System normal';
 switch(s.screen){
  case 'status':
   if(f)return result('FIRE · Zone '+s.fire.zone,[label(s.fire),s.silenced?'Alarms silenced':'Alarms active',s.cause?'Detector still active':'Detector clear']);
   if(faults.length)return result('Fault · '+(s.index%faults.length+1)+' / '+faults.length,[faults[s.index%faults.length],'SHIFT · Options'],'Compare View → Devices and View → Faults. Correct the simulated fault before System Reset.');
   return result('Morley-IAS · ZX5Se',['Mill Lane · Two loops',s.disabledSample?'Existing disablement report':'System normal','SHIFT · Options'],'Try removing the office smoke. Find its record at loop 1, address 002. Compare it with loop 2, address 002.');
  case 'options':return result('User options',[f?'Fire active':activity,'1 Commission · 2 Test · 7 View','NO · Return'],'Test zone 3 or review the logs. Commission requires the Engineer role.');
  case 'test':return result('Test',['1 LEDs · 2 LCD · 3 Zones','4 Outputs · Reference only','5 Audible indicator']);
  case 'lamps':return result('LED check',['Zone '+(Math.floor((45-s.visual)/2)%20+1)+' · Fire / fault',s.visual+' s · NO to finish'],'Visual sequence only.');
  case 'lcd':return result('LCD check',[s.visual===3?'0123456789 ABCDEFGHIJKLM':s.visual===2?'NOPQRSTUVWXYZ .?!−+/': '████████████████████','NO · Return'],'Short display sample.');
  case 'buzzer':return result('Audible indicator',['One beep · visual preview']);
  case 'bells':return result('Walk test',['Ring bells?','YES · Brief response','NO · Silent test'],'This choice applies only to the selected zones.');
  case 'first':case 'last':return result('Walk test · '+(s.ring?'Bells':'Silent'),[s.screen==='first'?'First zone':'From '+s.firstZone+' · Last zone',s.entry+'_','ENTER · Confirm'],'Zones 1–20. Try 3 to 4 for the office and stores. NO cancels.');
  case 'walk':return result('Walk test · '+range(s),inside?['TEST FIRE · '+label(s.testPoint),alarms?'Bells · Relays idle':'Silent · Relays idle','Reset in '+s.pulse+' s']:['W · '+(s.ring?'Bells':'Silent')+' · '+s.walk.tested.length+' checked','> · Menus','NO · End walk test'],'Trigger a sample point below. A detector outside the selected range causes an ordinary fictional fire.');
  case 'closing':return result('Walk test ending',['Allow detectors to clear',s.closing+' s remaining'],'Returns automatically after the 20-second closing interval.');
  case 'view':return result('View',['1 Devices · 2 Log · 3 Faults','4 Outputs · 5 Disablements','6 Sys. Events']);
  case 'deviceLoop':return result('View devices',['Loop number · 1 or 2']);
  case 'deviceAddress':return result('Loop '+s.selectedLoop,['Address '+s.entry.padEnd(3,'_'),'Three digits or ENTER'],'Try 002. The same address belongs to a different point on each loop.');
  case 'device':{
   const p=s.learned.find(q=>q.loop===s.selectedLoop&&q.address===s.selectedAddress);
   return result('Device · '+address(p),[p.type+' · Zone '+p.zone,p.text,deviceState(s,p)],'A change in condition updates this record. Compare the active fault list after reset.');
  }
  case 'log':return scroll('Event log',s.log.map(e=>'#'+e.number+' · '+e.text));
  case 'faults':return scroll('Current faults',faults,'No current faults');
  case 'outputs':return result('Requested outputs',['Sounders · '+(alarms?'On':'Off'),'Relays · '+(f?'On':'Off')],'Fictional programmed response only.');
  case 'disabledMenu':return result('Disablements',['1 Zones · 2 Inputs · 3 Outputs'],'The optional report contains pre-existing examples only.');
  case 'disabledZones':case 'disabledInputs':case 'disabledOutputs':return result('Disabled · '+reportTitles[s.screen],[s.disabledSample?demoReport[s.screen]:'None listed']);
  case 'system':return scroll('System events',['001 '+(f?'*':'−')+' Fire','002 '+(faults.length?'+':'−')+' Fault','003 '+(s.walk?'+':'−')+' Test']);
  case 'commission':return result('Commission',['1 Configure · 2 Inspect','3 Normal operation','Memory '+(s.unlocked?'open':'locked')],'Inspect is read-only. The training switch below allows comparison of learned and fitted devices.');
  case 'inspect':case 'configDevices':{
   const rows=s.screen==='inspect'?s.learned:loopRows(s.learned,s.selectedLoop);
   return scroll(s.screen==='inspect'?'Inspect · Read only':'Devices · Stored',rows.map(p=>label(p)+' · '+p.type));
  }
  case 'configure':return result('Configure',['Loop 1 · Loop 2','NO · Back']);
  case 'loop':return result('Loop '+s.selectedLoop,['2 Devices · 3 Auto Learn','NO · Back']);
  case 'learn':return result('Auto Learn · Loop '+s.selectedLoop,['Scan this loop?','YES · Full Auto Learn','NO · Quick Status Check'],'NO displays stored totals. YES learns the fitted points on this fictional loop.');
  case 'conflict':return result('Duplicate address',['Loop '+s.selectedLoop+' · Inventory unchanged','ENTER · Return']);
  case 'quick':case 'totals':{
   const rows=s.screen==='quick'?loopRows(s.learned,s.selectedLoop):s.totals;
   const expected=loopRows(s.schedule,s.selectedLoop);
   return result(s.screen==='quick'?'Quick status · Stored':'Auto Learn · Found',['Loop '+s.selectedLoop+' · '+rows.length+' points',countRow(rows),'ENTER · Return'],'Training schedule for this loop · '+countRow(expected)+'. Compare type and address in Devices.');
  }
 }
}
function guideRoutes(s){
 if(s.role==='al1'||s.visual||s.closing)return [];
 if(s.walk&&!s.fire)return [
  ['Review the log during a walk test','right 7 2','walk test history log','log'],
  ['End the walk test','no','stop finish exit walk test','closing']
 ];
 const rows=[
  ['Read the event log','shift 7 2','history fire log','log'],
  ['Review current faults','shift 7 3','no reply active faults','faults'],
  ['Check the office detector','shift 7 1 1 0 0 2','view device loop 1 address 002','device'],
  ['Check the east stair detector','shift 7 1 2 0 0 2','view device loop 2 address 002','device'],
  ['Read system events','shift 7 6','event flags','system'],
  ['View disabled zones','shift 7 5 1','disablements report','disabledZones']
 ];
 if(s.fire)return rows;
 rows.push(['Start a silent zone 3 walk test','shift 2 3 no 3 enter 3 enter','test zone detector','walk'],
  ['Check the indicator lamps','shift 2 1','lamp LED test','lamps']);
 if(s.role==='al3'){
  rows.push(['Inspect saved devices','shift 1 2','read only device list','inspect']);
  if(s.unlocked)rows.push(['View programmed loop totals','shift 1 1 1 3 no','quick status auto learn stored devices','quick']);
 }
 return rows;
}
const authorisedSources=[19,20,40].map(page=>({title:'Commissioning manual · 996-175-000-1 Rev 01 · p. '+(page-4),url:commission+'?page='+page}));
const workflow=(label,pdfPage,description,engineering=false)=>({label,pdfPage,description,sourceSection:(engineering?'Commissioning':'User')+' manual p. '+(pdfPage-(engineering?4:3)),sourceUrl:engineering?commission+'?page='+pdfPage:user+'#page='+pdfPage});
export const trainer={
 id:'morley-ias-zx5se',menuMapId:'morley-ias-zx5se',title:'Morley-IAS ZX5Se',category:'Fire',packId:'morley-ias-fire',
 fascia:'zx5se',image:'morley-ias-zx-series.webp',
 scope:'ZX5Se · Software 834 · Two fictional loops. Use SHIFT to start. Investigate a missing detector, compare loop counts and run a zone walk test. No connected equipment.',
 source:{title:'ZX User Manual 996-182-000-1 Rev 01',url:user},sources:authorisedSources,
 roles,roleLocked:accessLocked,controlAvailable,benchHTML,
 controls:[
  ...['1','2','3','4','5','6','7','8','9','0'].map(id=>({id,label:id})),
  ...[['shift','Shift'],['left','←'],['right','→'],['enter','Enter'],['yes','Yes'],['no','No'],['mute','Mute buzzer'],['silence','Silence / resound'],['reset','System reset']].map(([id,label])=>({id,label})),
  ...scenario.map(([id,label])=>({id,label,demo:true}))
 ],
 workflows:[
  workflow('Find a missing detector',22,'Compare L1 A002 with L2 A002 in Devices. Check current faults separately from past events.'),
  workflow('Repair and verify',12,'Restore the simulated detector, reset, then compare the fault list and history.'),
  workflow('Check the display',14,'Run the indicator or character sample. NO returns to the Test menu.'),
  workflow('Practise a walk test',14,'Select the sounder response and the limits of a zone range.'),
  workflow('Compare inside and outside the range',15,'A test activation clears automatically. A fire outside the range stays latched.'),
  workflow('Check the log during a test',15,'Use the right arrow for menus. Review Log, then return through Test and Zones.'),
  workflow('Read the programmed inventory',40,'Use the Engineer role and Inspect to read the stored devices.',true),
  workflow('Compare fitted and stored counts',20,'With the sample memory lock open, compare Quick Status Check and Full Auto Learn on one loop.',true),
  workflow('Resolve a duplicate address',20,'Find the conflict, fix the fictional address and repeat the scan.',true)
 ],
 initialState,press,view,tick,tickActive:timerActive,guideRoutes,
 guideInitialState:s=>freshMenu(s,statusPage(s)),guidePosition:s=>[s.selectedLoop,s.firstZone,s.unlocked,s.walk?.from,s.walk?.to],
};
