import {practiceAccessChoices} from '../practice-access.mjs';

// Physical keys only. A guide stops at the named menu, report or selection
// screen, before applying a setting, starting a zone test or learning devices.
const walk='walk test walktest zone test detector testing one man silent test';
const history='history event log past events previous alarms historic records';
const fault='faults trouble current warnings active faults';
const clock='clock change set time date daylight savings';
const disable='disabled points disablements isolations';
const loop='detector loop devices map point addresses sensors';
const guide=(id,title,keywords,detail,path,end=id,role='al2')=>({id,title,keywords,detail,path,end,role});
const plusControls=[
 guide('disable-sensing','Disable sensing',disable+' sensor device','Control → UserCode → Disable → Sensing. Stop at the device number.','f1 f4 enter f2 f1','control-device'),
 guide('enable-sensing','Enable sensing','restore sensor device point','Control → UserCode → Enable → Sensing. Select the same point and loop.','f1 f4 enter f1 f1','control-device'),
 guide('disable-zone','Disable a zone',disable+' zone','Control → UserCode → Disable → <etc> → Zone. Stop at the zone number.','f1 f4 enter f2 f4 f2','control-zone'),
 guide('enable-zone','Enable a zone','restore zone isolation','Control → UserCode → Enable → <etc> → Zone. Check for individual points afterwards.','f1 f4 enter f1 f4 f2','control-zone')
];
const plus=[
 guide('walk','Walk test a zone',walk,'Test/Eng → UserCode → Engineer → Test → Test. Stop at the On / Off choice.','f4 f4 enter f4 f2 f4','test-mode','al3'),
 guide('history','Read historic events',history,'Info → Historic → event 1 → Enter. Browse the local event log.','f3 f2 digit-1 f2','history-report'),
 guide('active','View active events',fault+' '+disable,'Info → Active → Enter. Check the current conditions on this panel.','f3 f1 f2','active-report'),
 guide('device','Read a device label',loop+' device label name','Info → Label → Device. Stop at the address field.','f3 f4 f2 f3','device-entry'),
 guide('zone','Read a zone label','zone names descriptions text','Info → Label → Zone. Stop at the zone number.','f3 f4 f2 f4 f1','zone-entry'),
 guide('map','Find the loop map',loop,'Info → UserCode → Loop Map. Choose a loop on the panel.','f3 f4 f4 enter f3','loop-map'),
 guide('clock','Find Set Clock',clock,'Set Up → UserCode → SetClock. No changes are saved.','f2 f4 enter f1'),
 guide('labels','Modify labels','edit change names text rename device label','Set Up → UserCode → Modify → Label. Choose a label type.','f2 f4 enter f4 f1 f1','edit-label'),
 guide('display','Find Display Test','LED lamp display LCD indicator test','Test/Eng → Disp Test. Stop before starting the display check.','f4','test-eng')
];
function advanced(five,s){
 // Archived 680-166 pp36–38 (MxPro5 Tools) vs 680-015-10A pp18,34–36
 // (MxPro4 direct Print). Only expose a paper guide when the user has
 // already selected our optional local fixture; no scenario key in guide.
 const paper=five?'down right right enter right enter ':'right down enter ';
 const hasPaper=s.printerFitted&&!s.onTest.length&&!s.pointTest&&!s.archive&&s.site!=='library'&&!s.conditionSample;
 return [
  ...(five&&s.onTest.length?[
   guide('walk','Resume the zone test',walk+' keep finish restore sounders','Return to Test → Zones. Confirm the current sounder mode to review the active test. ESC offers Finish or Keep.',
     s.role==='al3'?'down down enter down down enter right enter enter enter':'down enter enter enter','testZones',s.role)
  ]:[
   guide('walk','Walk test without sounders',walk,'Test → Zones → Without Sounders. Stop at the zone list.','down enter enter enter','testZones'),
   ...(five?[guide('walk-sounders','Walk test with sounders','walk test with sounders bells','Test → Zones → With Sounders. Stop at the zone list. Sounder indications are visual only.','down enter enter down enter','testZones')]:[])
  ]),
  guide('history','Find the event log',history,'View → Log. Choose between the event lists and the alarm counter.',five?'enter down down enter down right enter':'enter right right right right enter','logOptions'),
  guide('faults','Find zones in fault',fault,'View → Faults. Inspect the zones before opening a point.','enter right enter','faultZones'),
  guide('inputs','View inputs','detectors sensors input status location devices','View → Inputs. Read the zone list for fitted inputs.',five?'enter down right enter':'enter down enter',five?'browseZones':'viewZones'),
  guide('outputs','View outputs','output sounder circuits relay status','View → Outputs. Inspect the output list without operating anything.',five?'enter down right right enter':'enter down right enter',five?'browseZones':'viewZones'),
  guide('panel','Read panel circuits','battery power charger voltage supply readings hardware',five?'View → Panel → Local hardware. Read the circuit values.':'View → Panel. Browse the circuit readings.',five?'enter down down enter enter enter':'enter down right right enter',five?'localHardware':'panelReport'),
  guide('display','Find the display test','LED lamp indicator display LCD buzzer test','Test → Display. Stop on the highlighted option.','down enter right','testMenu'),
  guide('clock','Find time and date',clock,five?'Tools → Change Time. Stop at the clock fields.':'Commission → Time/Date. Stop at the clock fields.',five?'down right right enter right right enter':'down right enter','clock',five?'al2':'al3'),
  guide('loop','Read loop 1 devices',loop,'Commission → Loops → 1st Loop → View/Edit. Stop at the list.','enter enter enter','loopList','al3'),
  ...(hasPaper?[
   guide('paper-menu','Find the optional local Print Menu','print printer paper report','Browse the already-selected fictional local printer menu. No physical printer. ',paper.trim(),'printMenu'),
   guide('paper-inputs','Read a local input paper preview','print inputs detectors zones input report','Inspect the existing fictional input records in the default shown zone range. Local paper only.',paper+'enter right','printPreview'),
   guide('paper-outputs','Read a local output paper preview','print outputs recorded output report','Inspect the existing fictional output records, without operating any device.',paper+'right enter right','printPreview'),
   guide('paper-faults','Read a local fault paper preview','print faults current fault report','Inspect the current fictional fault records if present. No fault is changed.',paper+'right right enter right','printPreview'),
   guide('paper-disabled','Read an existing disabled-input paper preview','print disabled inputs record report','Inspect only pre-existing fictional disabled inputs, if available.',paper+'right right right enter right','printPreview'),
   ...(!five&&s.statusExample==='disabled'?[guide('paper-disabled-outputs','Read existing disabled-output paper preview','print disabled outputs recorded report','Review the existing input group, then its separate preloaded output group. No outputs are operated.',paper+'right right right enter right enter right','printPreview')]:[]),
   guide('paper-history','Read all local history paper preview','print history event log report','Read existing fictional history. No printing.',paper+'down enter enter','printPreview'),
   guide('paper-fire-log','Read local fire history preview','print fire history event log','Read fictional fire-only history. No printing.',paper+'down enter down enter','printPreview'),
   guide('paper-counter','Read display-only alarm counter from Print','print alarm counter historical total','Choose the historical count; it is displayed only, never printed.',paper+'down enter down down enter','printCounter'),
  ]:[]),
  ...(five?[
   guide('disabled','Read disabled inputs',disable,'View → Disabled. Check which inputs are out of service.','enter down enter','disabledBenchView'),
   guide('software','Find software versions','firmware software version panel about','View → Panel → Software. Select a component.','enter down down enter enter right enter','software'),
   guide('meter','Open the loop meter','loop 1 meter electrical measurements','Commission → Loops → 1st Loop → Meter. Read the measurements.','enter enter down right enter','loopMeter','al3'),
   guide('loop-history','Read loop history','loop 1 last activation last test point history','Commission → Loops → 1st Loop → History. Read recent point activity.','enter enter down enter','loopHistory','al3')
  ]:[
   guide('network','View the network','network nodes communications network status','View → Network. Inspect the panel network report.','enter down right right right enter','viewReport'),
   guide('driver','Find loop driver readings','loop 1 voltage load driver current meter','Commission → Loops → 1st Loop → Driver. Read the simulated loop load.','enter enter down enter','driverReport','al3')
  ])
 ];
}
const morley=[
 guide('walk','Set up a zone walk test',walk,'Test → Zones → Set-up Zone Tests. Check the zone state before changing it.','two three one','zoneState'),
 guide('history','Read the event log',history,'View Mode → Log. Start at the most recent record.','five two','log'),
 guide('faults','View current faults',fault,'View Mode → Faults. Check the current list.','five three','viewFaults'),
 guide('devices','Read loop devices',loop,'View Mode → Devices. Browse stored addresses.','five one'),
 guide('disabled','View disabled points',disable,'View Mode → Disabled. Read the stored disablements.','five four'),
 guide('clock','Find the clock',clock,'Clock → Time or Date. Stop at the choice.','three'),
 guide('volts','Read voltages','voltage supply battery power','View Mode → More → Voltages. Browse the readings.','five down seven'),
 guide('version','Check software version','version firmware software revision','View Mode → More → Version. Read the software details.','five down eight'),
 guide('count','Read alarm count','counter fire total number activations','View Mode → More → Alarm Count.','five down six'),
 guide('test','Find lamp and LCD tests','LED lamp LCD buzzer display test','Test → LEDs or LCD. Stop at the test choices.','two','testMenu')
];
const pearl=[
 guide('walk','Find a zone walk test',walk,'Start/End Tests → Zones. Stop at the zone list.','two one','test-zones'),
 guide('history','Read the historic log',history,'View Status → Historic Log. Browse the stored entries.','digit-4 one','log'),
 guide('status','Find device status',loop+' status analogue','View Status → Device Status. Stop at Select Loop.','digit-4 two','loop'),
 guide('count','Read the alarm count','counter fire total number activations','View Status → Alarm Count.','digit-4 three'),
 guide('clock','Find Set Clock',clock,'Set Clock → Enter Time. Stop before editing.','three','clock-time'),
 guide('display','Find LCD Test','LCD display screen test','Start/End Tests → LCD. Stop before displaying the pattern.','two digit-5','lcd-start'),
 guide('tests','Find lamp and buzzer tests','LED lamp sound buzzer test','Start/End Tests. Check the LED and buzzer options.','two','test-menu'),
 guide('historic-record','Read the selected historic event','history event detail time zone address','View Status → Historic Log → selected event details.','digit-4 one select','detail'),
 guide('opal-record','Read fictional OPAL sensor data','opal sensor detector processed raw analogue readings','View Status → Device Status → sample Loop 2 Sensor 20.','digit-4 two two one two digit-0 select','device'),
 guide('clip-record','Read fictional CLIP module data','clip module pulse width monitor readings','View Status → Device Status → sample Loop 1 Module 52.','digit-4 two one two digit-5 two select','device'),
 guide('visual-lcd','Preview the local LCD pixel field','grey visual pixel display lcd field','Inspect the fictional alternating pixels. This checks no physical display.','two digit-5 select','lcd-pattern'),
 guide('information','Open context-sensitive information','information help context i key','Use the physical information key to see original local guidance for the menu.','help','help')
];
function sentri(s){
 // Logs remember the last selected list even after returning to the main menu.
 const cycles=n=>'cycle '.repeat(n);
 const logs='menu-select '+cycles(s.type==='historic'?1:0)+'menu-select ';
 const kinds=['fire','fault','disablement','test'];
 const active=(kind)=>logs+cycles((kinds.indexOf(kind)-kinds.indexOf(s.active)+4)%4)+'menu-select menu-select';
 const user='cycle menu-select ',loops=user+'cycle cycle cycle menu-select ';
 const general=s.role==='al1'&&!s.findrNativeAccess, logRole=general?'al1':'al2';
 return [
  guide('walk','Find zone walk test',walk,'User → Zones → Test. Check the highlighted field without changing its value.',user+'cycle menu-select cycle cycle','zone-form'),
  guide('weekly','Find the weekly fire test','weekly fire test call point routine','User → System → Weekly Test. Stop before starting the test.',user+'menu-select cycle cycle menu-select','weekly-menu'),
  guide('history','Read the event log',history,'Logs → Historic → View. Browse the historic records.','menu-select '+cycles(s.type==='historic'?0:1)+'menu-select menu-select','historic-log',logRole),
  guide('faults','Read current faults',fault,'Logs → Active → Fault → View.',active('fault'),'fault-log',logRole),
  guide('disabled','Read current disablements',disable,'Logs → Active → Disablement → View.',active('disablement'),'disablement-log',logRole),
  guide('fire','Read current fires','fire log current fire alarm','Logs → Active → Fire → View.',active('fire'),'fire-log',logRole),
  ...(general?[guide('test-log','Read the active test log','test log active recorded zones','Logs → Active → Test → View. Read existing test records only.',active('test'),'test-log','al1')]:[]),
  guide('map','Find the loop map',loop,'User → Loop → Loop Map. Browse the installed points.',loops+'menu-select','loop-map'),
  guide('status','Read loop status','loop status wiring total count installed','User → Loop → Status. Compare device count and wiring state.',loops+'cycle cycle menu-select','loop-status'),
  guide('firmware','Read firmware versions','version firmware software revision','Engineering → System → Versions → Firmware.','cycle cycle cycle menu-select menu-select menu-select menu-select'),
  guide('clock','Find the system clock',clock,'Settings → System → System Clock. Stop before editing.','cycle cycle menu-select menu-select menu-select'),
  guide('display','Find the display test','lamp LED LCD test display','User → System. Stop at Display Test.',user+'menu-select','user-system')
 ];
}
function duonet(s){
 const engineer=s.role==='engineer',role=engineer?'engineer':'supervisor';
 const top=engineer?'Engineer':'Supervisor',logs=engineer?'digit-1 enter ':'digit-3 enter ';
 return [
  guide('walk-local','Find Local Audible Test',walk+' local audible',top+' → Test Modes → Local Audible Test.',(engineer?'digit-5':'digit-6')+' enter digit-2 enter','local-'+role,role),
  guide('walk-system','Find System Test',walk+' system alarm delay',top+' → Test Modes → System Test.',(engineer?'digit-5':'digit-6')+' enter digit-3 enter','system-'+role,role),
  guide('walk','Find Silent Test',walk,top+' → Test Modes → Silent Test. Stop at the practice zone list.',engineer?'digit-5 enter enter':'digit-6 enter enter','silent-'+role,role),
  guide('history','Read the event log',history,'View Logs → Event Logs → All Events.',logs+'digit-5 enter enter','all',role),
  guide('faults','Read current faults',fault,'View Logs → Current Faults. Check the present list.',logs+'down enter','active',role),
  guide('disabled','View current disablements',disable,'View Logs → Current Disablements.',logs+'digit-3 enter','disabled',role),
  guide('tests','View current tests','zones under test active tests','View Logs → Current Tests.',logs+'digit-4 enter','tests',role),
  guide('warnings','Read current warnings','warning alerts issues','View Logs → Current Warnings.',logs+'enter','warnings',role),
  guide('clock','Find time and date',clock,top+' → Set Time & Date. Stop before editing.',engineer?'digit-4 enter':'digit-5 enter','clock',role),
  guide('find','Find a device',loop+' locate find device','Supervisor → Find Device. Browse the fictional points.','digit-8 enter','locate','supervisor'),
  guide('schedule','Read day and night settings','day night mode timetable schedule','Supervisor → Day / Night Mode → View Day / Night settings.','digit-7 enter digit-4 enter','schedule','supervisor'),
  guide('local-point','Find local history by loop and device','local event history loop device address','View Logs → Event Logs → By Loop No – Device No. Stop at the fictional point list.',logs+'digit-5 enter digit-4 enter','local-point',role),
  guide('local-date','Find local history by date','local event history dates','View Logs → Event Logs → By Date. Stop at the fictional date list.',logs+'digit-5 enter digit-5 enter','local-date',role),
  guide('device-types','Find local event history by device type','local event device type detector module call point','View Logs → Event Logs → By Device Type. Stop at the device category list.',logs+'digit-5 enter digit-3 enter','device-types',role),
  guide('network','Find network event filters','network panel history remote events','View Logs → Event Logs → Network Events. Stop at the filters.',logs+'digit-5 enter digit-6 enter','network',role),
  guide('net-all','Read all fictional network events','network event log all remote records','Network Events → All Events. Read only the fictional record list.',logs+'digit-5 enter digit-6 enter enter','net-all',role),
  guide('net-type','Find network history by event type','network history event type fire fault','Network Events → By Event Type. Stop at the selection list.',logs+'digit-5 enter digit-6 enter digit-2 enter','net-type',role),
  guide('net-panel','Find network history by panel','network history panel remote','Network Events → By Panel. Stop at the fictional panel list.',logs+'digit-5 enter digit-6 enter digit-3 enter','net-panel',role),
  guide('net-date','Find network history by date','network history remote date','Network Events → By Date. Stop at the fictional dates.',logs+'digit-5 enter digit-6 enter digit-4 enter','net-date',role),
  ...(engineer?[
   guide('programmed-report','Read fictional programmed point count','engineer programmed devices loop total count','Engineer Controls → View / Edit Attributes → View No. of Devices Programmed. Read only.', 'digit-7 enter digit-2 enter digit-6 enter','programmed-report','engineer'),
   guide('initialised-report','Read fictional last-initialised point count','engineer last init devices loop count','Engineer Controls → View / Edit Attributes → View No. of Devices in Last Init. Read only.','digit-7 enter digit-2 enter digit-7 enter','initialised-report','engineer'),
  ]:[])
 ];
}
const names=['zero','one','two','three','four','five','six','seven','eight','nine'];
function digit(id,n){
 return id==='morley-dimension-dx'||id==='notifier-pearl'&&'123'.includes(n)?names[n]:'digit-'+n;
}
function accessKeys(t,s,role){
 const code=t.nativeAccessChoices.find(c=>c.id===role)?.code;
 const spec=t.nativeAccessSpec,a=s.findrNativeAccess;
 if(!code||a.mode==='engineer'&&role!=='al3')return null;
 const keys=[];
 if(spec.digits){
  // A single cursor movement clears a partially typed numeric code.
  if(!code.startsWith(a.typed))keys.push(spec.next);
  const rest=keys.length?code:code.slice(a.typed.length);
  for(const n of rest)keys.push(digit(t.id,n));
 }else{
  // MxPro 5 and SenTRI ONE use cursor keys on the practice access screen.
  for(let i=0;i<code.length;i++){
   const j=(i+a.cursor)%code.length;
   const by=(Number(code[j])-Number(a.digits[j])+10)%10;
   if(i)keys.push(spec.next);
   for(let k=0;k<Math.min(by,10-by);k++)keys.push(by<=5?spec.up:spec.down);
  }
  while(keys.at(-1)===spec.next)keys.pop();
 }
 return [...keys,spec.ok];
}
function routeStart(t,state,role,root){
 let s=state;
 const keys=[],spec=t.nativeAccessSpec;
 if(!spec)return null;
 function follow(key){keys.push(key);s=t.press(s,key);}
 // Use only the panel's own back key to leave other reports. Don't discard
 // a draft, end an active test or switch the practice fixture.
 for(let i=0;i<14;i++){
  if(s.findrNativeAccess){
   const code=accessKeys(t,s,role);
   if(!code)return null;
   for(const k of code)follow(k);
   if(s.findrNativeAccess||s.role!==role)return null;
  }
  if(s.role===role){
   if(s.screen===root){
    if(t.id.startsWith('mxpro')&&(s.row||s.column)){follow('esc');follow('menu');}
    if(t.id==='gent-sentri-one'&&s.menuOption){
     for(let j=s.menuOption;j<4;j++)follow('cycle');
    }
    return s.screen===root?{keys,s}:null;
   }
   if(s.screen==='home'&&t.id.startsWith('mxpro')){follow('menu');continue;}
   if(s.screen==='status'&&t.id==='gent-sentri-one'){follow('menu-select');continue;}
   if(s.screen==='status'&&t.id==='notifier-pearl'){follow(s.fault||s.fire?'change-tab':'select');continue;}
  }
  if(/clock|label|draft|textEdit|setupDate|learn|testExit|weekly-confirm|display-test/i.test(s.screen||'')||s.pointTest||s.walk?.running||s.screen==='printRange'&&s.printDigits)return null;
  if(s.screen==='zone-form'&&s.testDraft!==s.zoneTests.includes(s.zone))return null;
  const previous=s;
  follow(spec.back);
  if(s===previous)return null;
 }
 return null;
}
// If the same panel state occurs halfway through a plan, start there
// instead of asking the user to go back and repeat the same menu choices.
// Check the entire fixture, not just the screen name or highlighted row.
const sameState=(a,b)=>a.screen===b.screen&&a.role===b.role&&JSON.stringify(a)===JSON.stringify(b);
function plusKeys(t,s,route){
 if(['label-edit','clock','display-test'].includes(s.screen))return null;
 const keys=[];
 if(s.entry?.locked||s.role==='al1'||route.role==='al3'&&s.role!=='al3'){
  if(s.onTest.length||s.masterOff||s.sectorOff.length||s.response==='active'||Object.values(s.loops).some(x=>x!=='complete'))return null;
  // demo-door is the visible cabinet lock, never an access-level shortcut.
  if(!s.entry?.locked){
   if(s.role!=='al1')keys.push('demo-door');
   keys.push('demo-door');
  }
  const code=practiceAccessChoices(t.roles).find(c=>c.id===route.role).code;
  let entered=s.entry?.digits||'';
  while(!code.startsWith(entered)){keys.push('delete');entered=entered.slice(0,-1);}
  keys.push(...[...code.slice(entered.length)].map(n=>digit(t.id,n)),'enter','menu');
 }else if(s.screen!=='root'){
  if(s.screen!=='home')keys.push('menu');
  keys.push('menu');
 }
 const plan=[...keys,...route.path.split(' ')];
 if(s.entry?.locked||keys.includes('demo-door'))return plan;
 let current=s;
 for(let i=0;i<plan.length-1;i++){
  current=t.press(current,plan[i]);
  if(sameState(current,s))return plan.slice(i+1);
 }
 return plan;
}
const starts={
 mxpro4:{al2:'main',al3:'commission1'},mxpro5:{al2:'main',al3:'commission1'},
 'gent-sentri-one':{al1:'menu',al2:'menu'},'morley-dimension-dx':{al2:'userMenu'},
 'notifier-pearl':{al2:'main'},'fike-duonet':{supervisor:'supervisor',engineer:'engineer'}
};
const guides={
 'gent-vigilon-plus':s=>s.scenario==='healthy'?[...plus,...plusControls]:plus,mxpro4:s=>advanced(false,s),mxpro5:s=>advanced(true,s),
 'gent-sentri-one':sentri,'morley-dimension-dx':()=>morley,
 'notifier-pearl':()=>pearl,'fike-duonet':duonet
};
// Active Pearl readouts (997-670-000-2 pp6–8,10,12). Work with the
// already-selected fictional event and role. No change to inventory, tests,
// alarm state or credentials: search only actual navigation control paths.
function pearlCurrentGuides(t,state){
 if(t.id!=='notifier-pearl'||state.findrNativeAccess||state.role==='al3'||!state.fire&&!state.fault)return [];
 const targets=state.fire?[
  ['fire-devices','Browse fictional fire devices','fire list fire event devices','fire-list'],
  ['fire-zones','Browse zones in fire','fire zone list first latest','fire-zones'],
  ['fire-device-detail','Inspect a fictional fire device','fire detail device record location','fire-detail'],
 ]:[
  ['fault-devices','Browse fictional current faults','faults trouble event list','fault-list'],
  ['fault-zones','Browse zones in fault','fault zones affected','fault-zones'],
  ['fault-device-detail','Inspect a fictional fault record','fault detail location device','fault-detail'],
 ];
 const keys=state.fire?['select','show-more-zones','back','change-tab','up','down']:['select','back','change-tab','up','down'];
 const out=[];
 for(const [id,title,keywords,end] of targets){
  if(state.screen===end)continue;
  const queue=[{s:state,keys:[]}],seen=new Set([JSON.stringify(state)]);
  while(queue.length){
   const current=queue.shift();
   if(current.s.screen===end){out.push({id,title,keywords,detail:'Use only the highlighted fascia keys to browse the existing fictional event. No controls or instruments are operated.',end,keys:current.keys});break;}
   if(current.keys.length>=7)continue;
   for(const k of keys){
    // Do not enter a code gate, alter role, or navigate unrelated menus.
    if(current.s.screen==='status'&&k==='back')continue;
    const next=t.press(current.s,k);
    if(next===current.s||next.findrNativeAccess||next.role!==state.role||next.fire!==state.fire||next.fault!==state.fault)continue;
    if(!['status','main','help'].includes(next.screen)&&!next.screen.startsWith(state.fire?'fire-':'fault-'))continue;
    const sig=JSON.stringify(next);if(seen.has(sig))continue;seen.add(sig);queue.push({s:next,keys:[...current.keys,k]});
   }
  }
 }
 return out;
}
export function publishedGuides(t,state){
 const rows=guides[t.id]?.(state)||[],roots=new Map(),result=pearlCurrentGuides(t,state);
 for(const route of rows){
  const {role,path,...info}=route;
  if(t.id==='gent-vigilon-plus'){
   const keys=plusKeys(t,state,route);
   if(keys)result.push({...info,keys});
   continue;
  }
  if(!roots.has(role))roots.set(role,routeStart(t,state,role,starts[t.id][role]));
  const start=roots.get(role);
  if(!start)continue;
  // These reducers are pure. Probe the specific navigation path for this
  // fixture without dispatching anything or writing a panel state.
  const keys=start.keys.slice();
  let s=start.s;
  for(const key of path.split(' ')){
   const next=t.press(s,key);
   if(next===s||next.screen===s.screen&&key.startsWith('digit-')&&next.cursor===s.cursor&&!(t.id==='notifier-pearl'&&s.screen==='address'&&s.digits!==next.digits))continue;
   if(keys.length&&sameState(s,state))keys.length=0;
   keys.push(key);
   s=next;
  }
  if(s.screen===route.end&&!s.findrNativeAccess)result.push({...info,keys});
 }
 return result;
}
