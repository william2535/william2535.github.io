import {quickGuideButton,openQuickGuides} from '../quick-guides.mjs';
// Independent FINDR training illustrations; no real panel connection or access credentials.
// Each scenario is synthetic. The source references define model-specific indicators and readouts.
const source3300='https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-3300.pdf';
const source3300Install='https://www.manualslib.com/manual/2383423/Ptotec-3300.html';
const source3500='https://www.manualslib.com/manual/1440224/Protec-3500.html';
const source6400='https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-6400-Operating-Manual.pdf';
const config = Object.freeze({
 'protec-3300':{model:'3308',title:'Protec 3300 · 3308',zones:8,code:'42321',lampKey:'1',source:source3300,edition:'3300 User Manual · N93-531-79 Issue 0 (2007)',fascia:'Eight-zone conventional · separate control and number buttons',scope:'Eight-zone 3308 illustrated fascia. Recognise fire, MCP, fault and test indications; compare distinct simulated alarm, auxiliary, fire-link and repeater faults; practise a visual lamp check and acknowledgement.',workflows:[
 ['Recognise normal and zone fire',10,'Compare the green supply indicator with the fire and zone LEDs in an example.'],
 ['Successive fictional zone fires',14,'Acknowledge the first sample fire, introduce a second fictional zone fire, and compare the previously acknowledged steady zone with the new flashing zone. No alarm output is operated.'],
 ['Successive fictional faults',12,'Acknowledge a zone fault, introduce a separate sample alarm-circuit fault and note that the local buzzer indication returns. The first fault remains visible.'],
 ['Remote fire indication recognition',11,'An existing example shows General Fire without a local zone fire indicator; no remote input or system is controlled.'],
 ['Compare manual call point and detector indications',11,'The MCP fire lamp distinguishes the sample manual activation.'],
 ['Recognise zone or supply fault',12,'Compare a flashing zone fault and a power supply fault; the fault remains after acknowledgement.'],
 ['Recognise test and disablement status',10,'Compare the supplied example snapshots without changing a live configuration.'],
 ['Distinct alarm, system, auxiliary, fire-link and repeater faults',12,'Select each synthetic fault and compare the common and specific lamps; acknowledgement does not remove the fault.'],
 ['Existing fire-link operated and alarms-silenced indications',10,'Select either separate fictional pre-recorded fire condition to recognise the dedicated fascia lamp. Mute Buzzer is not Silence Alarms; actual output and reset controls remain unavailable.'],
 ['Existing programmed delay and alarm/link status',13,'Compare independently supplied status examples without altering output or link settings.'],
 ['Visual diagnostic examples',32,'Separate local training previews illustrate the older installer manual’s row-based diagnostic displays, not the real engineer access route.',source3300Install],
 ['Visual lamp check',11,'Use the fictional training access code and the numbered lamp-check button. Each row lights in order in the accelerated preview.']]},
 'protec-3504':{model:'3504',title:'Protec 3500 · 3504',zones:4,code:'314242',lampKey:'3',source:source3500,edition:'3500 User Manual · N 93-585-83 Issue 2 AB (2015)',fascia:'Four-zone conventional · family-based enclosure illustration',scope:'Four-zone 3504, based on the 3500 family enclosure and 3504 specification. Explore paired zone LEDs, separate alarm/system/auxiliary fault examples and the visual lamp check; exact four-zone cabinet markings may vary.',workflows:[
 ['Read paired fire and fault indicators',9,'Compare normal, a fictional fire and a fictional zone fault.'],
 ['Successive fictional faults',10,'After acknowledging the sample zone fault, introduce a separate synthetic alarm-circuit fault; both indicators remain and the visual buzzer cadence returns.'],
 ['Recognise power and auxiliary supply faults',10,'The fault summary remains distinct from the specific fault indicator.'],
 ['Distinguish a yellow test or disablement indicator',11,'The same zone lamp has a different meaning depending on the general status indicator.'],
 ['Distinct alarm and system faults',10,'Compare separately identified fault examples; system-fault clearing is not simulated.'],
 ['Auxiliary supply fault status',11,'Read the fictional common and auxiliary fault indications.'],
 ['Existing alarm disablement and output delay',11,'Compare the model-specific read-only indicator snapshots, without entering programming.'],
 ['Recognise optional fire brigade controller',13,'Separate illustrated optional 3500 family controller shown in archived Fig14.0. Compare the operated indicator off/on as two existing snapshots; all controls are inert, and fitted UK 3504 hardware is not inferred.'],
 ['Visual lamp check',15,'Use the fictional practice access code; check the simultaneous lamp preview.'],
 ['Accept a fictional fault',10,'Acknowledge the simulated buzzer without removing the underlying fault.']]},
 'protec-6400':{model:'6400',title:'Protec Algo-Tec 6400 · DCN',source:source6400,edition:'6400 Operating Manual · 93-310-10 Issue 5',code:'726491',fascia:'Legacy DCN · blue LCD, QWERTY and number pad',scope:'Legacy 6400 display/control node. Trigger the practice detector or call point, manage alarms and review the fire history. Practise a single-zone walk test. Compare high readings with the loop report, count detector flashes or choose the Exchange role to rename and replace a detector.',workflows:[
 ['Set the fictional date and time',18,'Explore the older DCN numerical date/time menus and edit the training-session clock only. Use Esc to discard a draft; no network or host clock is changed.'],
 ['Normal display recognition',7,'Read the fictional normal status screen.'],
 ['Scroll multiple active fire events',9,'Use left/right to compare two fictional device locations and zones.'],
 ['Open current fault details',12,'Highlight the fault count, open details and browse between two sample faults.'],
 ['Exercise the smoke detector and call point',8,'Use the practice devices to raise an alarm. Accept quietens the buzzer. A new point brings the buzzer back.'],
 ['Compare alarm controls',10,'Silence the simulated alarm, then compare Sound Alarms with Accept. The sample call point needs its own reset.'],
 ['Clear the alarm and verify',11,'If a stimulus remains, the alarm returns after reset. Clear the cause, silence and reset. Review the activation in Display Events.'],
 ['Acknowledge a fictional event',12,'Accept the example buzzer indication while retaining the fault record.'],
 ['Open the display events submenu',22,'Use a FINDR-only practice code and the supported number-pad route.'],
 ['Browse past fire records',23,'Compare the most recent historic record with an earlier one.'],
 ['Browse past fault records',24,'Inspect older fictional faults and return to the report menu.'],
 ['Local DCN lamp test and software fields',48,'Fictional local display test returns to the same test menu. Version strings are placeholders, not firmware claims.'],
 ['Test one fictional zone',52,'Select and confirm one zone. Re-select its number to finish. Other zones keep their normal simulated fire response.'],
 ['Compare test and alarm responses',53,'Trigger the selected point and check the configured interval. Compare a different zone. The display and outputs are entirely fictional.'],
 ['Recover from an out-of-zone alarm',11,'A simulated cause left active produces another alarm after reset. An unrelated fault remains visible throughout.'],
 ['Read high analogue samples',33,'Load a high reading, compare the first loop graph with the high analogue report, then compare the second loop. Option 7 cancels a local report.'],
 ['Count RVAV flashes',56,'Select a sample 6000-series point. Count the tens and units on the fictional LED. A long flash means zero. Esc ends the visual check.'],
 ['Edit a device description',59,'Choose Exchange practice. Use the text editor, select the point, type the name and press Enter to stage it. Esc opens the save prompt.'],
 ['Commit or discard edits',60,'Save all staged descriptions together or discard them. Reopen the text report to verify.'],
 ['Clear a latched system indicator',61,'Load the standalone system fault fixture. Menu option 7 clears its latch but keeps any other device faults visible.'],
 ['Open Advanced Options',62,'The Exchange role adds the Advanced Options branch for the sample 6000 series loop.'],
 ['Replace the reception detector',63,'Within Exchange Devices, remove the example optical point and fit its replacement. Check the local LED.'],
 ['Check the serial numbers',65,'Compare the missing address with the detected serial number and confirm the fictional assignment.'],
 ['Verify the exchange',67,'Compare the updated serial report, the analogue reading and a walk test of zone 3.'],
 ['Read analogue data by loop',49,'Choose a synthetic loop and page through eight device values at a time; no diagnostic thresholds are inferred.'],
 ['Read device location text',57,'Use the standard-user text viewer to inspect sample locations. Choose Exchange practice for local edits.'],
 ['Preview fictional loop address/analogue reports',31,'The local printer preview supports both synthetic loop selections; serial report is limited to a designated fictional 6000-series fixture. No real readings, thresholds, serial identifiers or print jobs.'],
 ['Read fictional printer-report previews',25,'Explore the archived menu and current or past event report previews on this local trainer. No printer, job, file or export is created.'],
 ['Recognise existing fictional fire/fault link status',43,'Compare separate supplied status examples. The fire-link example includes its documented dedicated disabled indicator; fault-link example shows the common disablement indication. Both are read-only, and actual output control is unavailable.'],
 ['Network LCD repeat display',73,'Open the distinct three-key fictional LCD repeat display below the DCN. Read current fire, fault and existing disablement records; local visual check only. No RDN network controls.'],
 ['Review existing disablement status',39,'Inspect an existing fictional record; changing or normalising a device is blocked.']]}
});
const keys = (model)=> model==='6400'
 ? ['enter','esc','up','down','left','right','accept','sound','silence','reset',...Array.from({length:10},(_,i)=>String(i))]
 : ['1','2','3','4','enter','mute','sound','silence','reset'];
const examples=['normal','detector','mcp','fault','supply','test','disabled','alarm-fault','system-fault','aux-fault','alarms-disabled','programmed-delay'];
const examplesFor=id=>id==='protec-6400'?['normal','detector','fault','disabled','fire-link-disabled','fault-link-disabled']:id==='protec-3300'?[...examples,'remote-fire','fire-link-fault','repeat-fault','fire-link-disabled','fire-link-operated','alarms-silenced','delay-overridden']:examples;
const activeFire=[{node:1,loop:2,address:17,zone:3,type:'OPT SMOKE',place:'Demo office',time:'09:41:06'},{node:2,loop:1,address:34,zone:6,type:'MCP',place:'Demo stair lobby',time:'09:43:12'}];
const activeFault=[{node:1,loop:2,address:23,zone:4,type:'DEVICE NO REPLY',place:'Demo loading bay',time:'10:10:21'},{node:2,loop:1,address:7,zone:1,type:'DEVICE FAULT',place:'Demo reception',time:'10:11:42'}];
const historicFire=[{...activeFire[1],time:'Yesterday 14:04'},{...activeFire[0],time:'Previous visit 08:21'}];
const historicFault=[{...activeFault[1],time:'Yesterday 17:02'},{...activeFault[0],time:'Previous visit 10:15'}];
const clockDefault6400=Object.freeze({year:2026,month:12,day:28,hour:10,minute:0});
const p6400=n=>String(n).padStart(2,'0');
const date6400=c=>new Date(Date.UTC(c.year,c.month-1,c.day)).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).toUpperCase();
const time6400=c=>p6400(c.hour)+':'+p6400(c.minute);
const clockFields6400={date:['month','day','year'],time:['hour','minute']};
const clockMenu6400=['0 RETURN TO MAIN MENU','1 SET DATE','2 SET TIME'];
const clockValue6400=(c,f)=>p6400(f==='year'?c.year%100:c[f]);
const validDate6400=c=>c.day<=new Date(Date.UTC(c.year,c.month,0)).getUTCDate();
const validField6400=(f,v)=>({month:v>=1&&v<=12,day:v>=1&&v<=31,year:v>=0&&v<=99,hour:v>=0&&v<=23,minute:v>=0&&v<=59})[f];
function clockChoice6400(s,n){
 if(n===0)return {...s,screen:'main',choice:1,message:''};
 if(n!==1&&n!==2)return s;
 const clockMode=n===1?'date':'time';
 return {...s,screen:'clock-edit',clockMode,clockDraft:{...s.clock},clockField:0,clockBuffer:clockValue6400(s.clock,clockFields6400[clockMode][0]),choice:n,message:''};
}
function clockExit6400(s,save){
 const {clockMode,clockDraft,clockField,clockBuffer,...rest}=s;
 return {...rest,clock:save?clockDraft:s.clock,screen:'clock-menu',message:save?'Fictional session clock saved. No device or network updated.':'Draft discarded; demo clock unchanged.'};
}
export function initialState(id){if(!config[id])throw Error('Unknown Protec trainer');return {id,scene:'normal',access:false,entry:'',screen:'status',choice:0,index:0,loop:0,returnScreen:'options',ack:false,silenced:false,causeCleared:false,lamps:0,message:'',...(id==='protec-6400'?{...dcnDefaults(),clock:clockDefault6400,walkGlobalFixture:false,walkExpanded:false,walkDelay:5,walkZone:0,walkDraft:'',walkPending:0,walkSeconds:0,walkEvents:[],walkAlarm:null,alarms:[],alarmHistory:[],alarmCount:0,manualSound:false}:{})};}
const params=s=>config[s.id];
// Separate FINDR-only display examples, never the physical diagnostic access route.
// 3300 Installation Manual 93-530-70 Issue 0 pp32–36. All fixture values are invented.
const diagnostics3308=[
 {title:'Software version display',page:32,selected:'silenced',row1:[6,7],row2:[7,8],note:'Fictional main version 6, special version 3. Row 1 and row 2 represent binary data, not fire or zone fault.'},
 {title:'Detector zone diagnostic',page:33,selected:'fault',row1:[3],row2:[6],note:'Fictional open-circuit indication on zone 3 (row 1); short-circuit indication on zone 6 (row 2).'},
 {title:'Alarm circuit diagnostic',page:34,selected:'alarm-fault',row1:[3,4],row2:[1,2],note:'Fictional open-circuit group on alarm circuits 3/4 (row 1); short-circuit group on 1/2 (row 2). Group lights do not identify an individual circuit.'},
 {title:'System fault diagnostic',page:35,selected:'system',row1:[3,5],row2:[],note:'Fictional watchdog and interface-fault indicator positions. No equipment diagnosis or repair is performed.'},
 {title:'Power supply diagnostic',page:36,selected:'power-fault',row1:[3,5],row2:[],note:'Fictional battery-related and mains-to-charger status positions. No electrical readings or repair steps.'}
];
const diagnostic=s=>s.id==='protec-3300'&&Number.isInteger(s.diagnosticPreview)?diagnostics3308[s.diagnosticPreview]:null;
function sceneStatus(s){return s.scene==='normal'?'NORMAL':s.scene==='detector'||s.scene==='mcp'||s.scene==='fire-link-operated'||s.scene==='alarms-silenced'||s.scene==='remote-fire'?'FIRE':s.scene==='fault'||s.scene==='supply'||s.scene.endsWith('-fault')?'FAULT':s.scene==='test'?'TEST':(s.scene==='programmed-delay'||s.scene==='delay-overridden')?'STATUS':'DISABLEMENT';}
const isFire=s=>!!s.walkAlarm||!!s.alarms?.length||sceneStatus(s)==='FIRE';
const fireRows=s=>s.alarms.length?s.alarms:activeFire;
const pastFires=s=>[...s.alarmHistory,...historicFire];
const panelSound=s=>!!(s.manualSound||s.walkSeconds||((s.alarms.length||s.walkAlarm)&&!s.silenced));
const panelBuzzer=s=>!s.ack&&!!(s.manualSound||s.alarms.length||s.walkAlarm||isFault(s)||disabledRecord(s));
// DCN Issue 5, sections 2.1–2.6. The sample display examples remain distinct
// from the two local device inputs. Clearing the input does not drop its latch.
function rememberFire(s,points){
 const time=date6400(s.clock)+' '+time6400(s.clock);
 const recent=points.map(p=>({...p,time}));
 return {...s,alarmCount:s.alarmCount+points.length,alarmHistory:[...recent,...s.alarmHistory].slice(0,60)};
}
const dcnBenchOpen=s=>!s.walkZone&&s.scene!=='detector'&&!s.lamps&&s.screen==='status';
function dcnPoint(s,key){
 if(!dcnBenchOpen(s))return s;
 const id=Number(key.at(-1)),p=activeFire[id];
 if(!p)return s;
 const point=s.alarms.find(row=>row.id===id);
 if(key==='fixture-clear-'+id){
   if(!point?.held)return s;
   return {...s,alarms:s.alarms.map(row=>row.id===id?{...row,held:false}:row),
     message:(id?'Call point restored.':'Smoke cleared.')+' Fire indication still latched.'};
 }
 if(point?.held)return s;
 const entry={...p,id,held:true,time:date6400(s.clock)+' '+time6400(s.clock)};
 const alarms=point?s.alarms.map(row=>row.id===id?entry:row):[...s.alarms,entry];
 return rememberFire({...s,alarms,priorAck:s.alarms.length?s.priorAck:s.ack,index:0,manualSound:false,silenced:false,ack:false,
   message:'Fire · '+p.place+'. Use Accept for the buzzer and Silence for the sounders.'},[entry]);
}
function dcnOutput(s,key){
 if(key==='sound')return {...s,silenced:false,manualSound:!s.alarms.length,ack:false,message:'Fictional sounders active.'};
 if(key==='silence')return {...s,silenced:!!s.alarms.length,manualSound:false,ack:true,message:'Fictional sounders silenced.'};
 if(!s.alarms.length)return s;
 if(!s.silenced)return {...s,message:'Silence the simulated sounders before reset.'};
 const alarms=s.alarms.filter(p=>p.held);
 const next={...s,screen:'status',entry:'',index:0,choice:0,access:false,alarms,silenced:false,ack:false};
 if(alarms.length)return rememberFire({...next,message:'Alarm returned · '+alarms[0].place+' is still active.'},alarms);
 return {...next,ack:!!s.priorAck,message:'No remaining fires. Check the event history.'};
}

const isFault=s=>s.id==='protec-6400'?faultList(s).length>0:sceneStatus(s)==='FAULT';
const disabledRecord=s=>({
 disabled:{node:1,loop:1,address:9,zone:1,type:'Existing demo device disablement',place:'Demo store',time:'Demo current visit'},
 'fire-link-disabled':{type:'Existing demo fire-link disablement',place:'Fictional network status only',time:'Demo current visit'},
 'fault-link-disabled':{type:'Existing demo fault-link disablement',place:'Fictional network status only',time:'Demo current visit'}
}[s.scene]||null);
const nav=(value,length)=>((value%length)+length)%length;
const constrain=(value,length)=>Math.min(length-1,Math.max(0,value));
function menuItems(s){return [disabledRecord(s)?'1 DISABLEMENT TO VIEW':'NO DISABLEMENTS TO VIEW',isFault(s)?faultCount(s):'NO FAULTS','ENTER SECURITY CODE'];}
const mainItems=['0 EXIT FROM MAIN MENU','1 SET DATE/TIME','2 DISPLAY EVENTS','3 PRINTER MENU','4 DISABLEMENT MENU','5 TEST OPTIONS','6 TEXT EDITOR MENU','7 CLEAR SYSTEM FAULT'];
const displayItems=['0 RETURN TO MAIN MENU','1 DISPLAY PAST FIRES/ALARMS','2 DISPLAY PAST FAULTS'];
const testItems=['0 RETURN TO MAIN MENU','1 LAMP TEST','2 VIEW ANALOGUE VALUES','3 WALK TEST MENU','4 RVAV'];
const printerItems=['0 RETURN TO MAIN MENU','1 CURRENT FAULTS','2 CURRENT DISABLEMENTS','3 PRINT PAST EVENTS','4 PRINT ANALOGUE VALUES','5 PRINT ADDRESS S/N','6 PRINT HIGH ANALOGUE VALUES','7 CANCEL PRINTING'];
const printerPastItems=['0 RETURN TO PREVIOUS MENU','1 PRINT PAST FIRES/ALARMS','2 PRINT PAST FAULTS','3 PRINT PAST DISABLEMENTS','4 PRINT PAST OTHER EVENTS'];
const printerLabels={'current-faults':'LIST OF CURRENT FAULTS','current-disablements':'LIST OF CURRENT DISABLEMENTS','past-fires':'LIST OF PAST FIRE / ALARM EVENTS','past-faults':'LIST OF PAST FAULT EVENTS','past-disablements':'LIST OF PAST DISABLEMENTS','past-other':'LIST OF PAST OTHER EVENTS'};
const printerRecords=(s)=>({
 'current-faults':faultList(s),
 'current-disablements':disabledRecord(s)?[disabledRecord(s)]:[],
 'past-fires':pastFires(s),'past-faults':pastFaults(s),
 'past-disablements':[{node:1,loop:1,address:9,zone:1,type:'Historic demo disablement',place:'Demo store',time:'Previous visit 10:32'}],
 'past-other':[...s.serviceLog,{type:'Fictional historical status entry',place:'Demo panel',time:'Previous visit 11:02'}],
}[s.printerReport]||[]);
const textItems=['0 RETURN TO MAIN MENU','1 VIEW LOOP DEVICE TEXT'];
function disableItems(s){return ['0 RETURN TO MAIN MENU','1 DEVICE DISABLE / NORMALISE',disabledRecord(s)?'2 1 DISABLEMENT TO VIEW':'2 NO DISABLEMENTS TO VIEW','3 ZONE DISABLE / NORMALISE','4 OUTPUT DISABLEMENT MENU','5 CHANGE TO ADDRESS DISABLE'];}
const loopFixtures=[{node:1,loop:1,name:'Demo reception loop',devices:Array.from({length:16},(_,i)=>({address:i+1,type:i%4===0?'MCP':i%4===1?'OPT':i%4===2?'HEA':'O/H',name:i===0?'Reception entrance':i===1?'Reception smoke':'Demo reception point '+(i+1),values:[12+i%7,17+i%5]}))},{node:2,loop:1,name:'Demo stair loop',devices:Array.from({length:8},(_,i)=>({address:i+1,type:i%2?'OPT':'MCP',name:'Demo stair point '+(i+1),values:[9+i%5,14+i%6]}))}];
const loopItems=loopFixtures.map(x=>'NODE '+x.node+' LOOP '+x.loop+' · '+x.devices.length+' DEVICES');
const submenuItems=s=>s.screen==='test-menu'?testItems:s.screen==='text-menu'?textItems:s.screen==='disable-menu'?disableItems(s):s.screen==='printer-menu'?printerItems:s.screen==='printer-past'?printerPastItems:null;
// Issue 5 pp. 33, 54–67. The service point is node 1, loop 1, address 2.
// Identity belongs to the detector. Text and the zone belong to its position.
const dcnDefaults=()=>({exchangeRole:false,textLabels:{},textDrafts:{},systemLatch:false,highSample:false,
    fit:'original',renewals:0,serviceLog:[],eventHistory:[],paper:null,writeStep:0});
const mainOptions=s=>s.exchangeRole?[...mainItems,'8 ADVANCED OPTIONS']:mainItems;
const currentSerial=s=>'DEMO-'+String(2+100*s.renewals).padStart(3,'0');
const incomingSerial=s=>'DEMO-'+String(102+100*s.renewals).padStart(3,'0');
const onBench=(loop,address)=>loop===0&&address===2;
function loopData(s,loop=s.loop){
 return loopFixtures[loop].devices.map(d=>{
   const place=loop+'-'+d.address,main=onBench(loop,d.address);
   const baseline=d.type==='MCP'?85:d.type==='HEA'?37:22+d.address%7;
   const value=main?(s.fit!=='original'?0:s.highSample?148:s.renewals?21:26):baseline;
   return {...d,name:s.textLabels[place]||d.name,values:[value,d.type==='O/H'?39:baseline],
     serial:main?currentSerial(s):'DEMO-'+String(d.address).padStart(3,'0'),high:main&&s.highSample&&s.fit==='original'};
 });
}
const servicePoint=s=>loopData(s,0)[1];
const stageTime=s=>date6400(s.clock)+' '+time6400(s.clock);
function serviceRecord(s,type,system=false){
 return {node:1,loop:system?0:1,address:system?0:2,zone:system?0:3,type,
    place:system?'Display control node':servicePoint(s).name,time:stageTime(s)};
}
function serviceNote(s,type,system=false,history=true){
 const record=serviceRecord(s,type,system);
 return {...s,ack:history?false:s.ack,message:type,serviceLog:[record,...s.serviceLog].slice(0,40),
   eventHistory:history?[record,...s.eventHistory].slice(0,40):s.eventHistory};
}
const faultList=s=>[
 ...(s.scene==='fault'?activeFault:[]),
 ...(s.systemLatch?[s.eventHistory.find(r=>r.type==='System fault latched')||serviceRecord(s,'System fault latched',true)]:[]),
 ...(s.fit!=='original'?[serviceRecord(s,'Missing detector · '+currentSerial(s))]:
   s.highSample?[serviceRecord(s,'High analogue · 148')]:[])
];
const faultCount=s=>faultList(s).length+' FAULT'+(faultList(s).length===1?'':'S')+' TO VIEW';
const pastFaults=s=>[...s.eventHistory,...historicFault];
const servicePage=s=>s.screen.startsWith('exchange-')||['advanced','text-compose','text-confirm','text-writing','rvav-active'].includes(s.screen);
const writing=s=>s.screen==='exchange-writing'||s.screen==='text-writing';
const dcnTimer=s=>writing(s)||s.screen==='rvav-active'||s.paper?.running;
// One step represents half a second. Always include tens and units, even for 05.
function ledPattern(address){
 const steps=[];
 for(const [i,d] of [...String(address).padStart(2,'0')].entries()){
   const digit=Number(d);
   for(let n=0;n<Math.max(1,digit);n++){
    steps.push({lit:true,digit,index:i,pulse:n+1});
    if(!digit)steps.push({...steps.at(-1)});
    if(n<digit-1)steps.push({lit:false,digit,index:i,pulse:n+1});
   }
   for(let n=0;n<(digit?3:2);n++)steps.push({lit:false,digit,index:i,pulse:digit||1});
 }
 return steps;
}
function dcnTick(s){
 let next=s;
 if(s.paper?.running){
   const done=s.paper.done+1;
   next={...s,paper:{...s.paper,done,running:done<s.paper.total}};
 }
 if(s.screen==='rvav-active'){
   const size=ledPattern(s.choice+1).length;
   return {...next,flashStep:(s.flashStep+1)%size};
 }
 if(!writing(s))return next;
 if(s.writeStep<3)return {...next,writeStep:s.writeStep+1};
 if(s.screen==='text-writing')return {...next,screen:'text-menu',choice:1,textLabels:{...s.textLabels,...s.textDrafts},textDrafts:{},message:'Location text saved on this training site.'};
 return serviceNote({...next,screen:'advanced',choice:1,fit:'original',renewals:s.renewals+1,highSample:false},
  'Exchange saved · '+incomingSerial(s)+' · Check zone 3 in Walk Test.',false,false);
}
const dcnMove=(s,screen,choice=0,message='')=>({...s,screen,choice,message});
const mayService=s=>!s.walkZone&&!isFire(s)&&!s.manualSound&&!s.lamps;
const draftKey=s=>s.loop+'-'+(s.choice+1);
const pointName=s=>s.textDrafts[draftKey(s)]??textDevices(s)[s.choice].name;
function dcnServicePress(s,k){
 if(k==='service-step')return dcnTick(s);
 if(writing(s))return s;
 if(mayService(s)&&['status','main','printer-menu','analogue-report'].includes(s.screen)){
   if(k==='fixture-high'&&s.fit==='original')return serviceNote({...s,highSample:!s.highSample},s.highSample?'Analogue sample restored':'High analogue · 148',false,!s.highSample);
   if(k==='fixture-system'&&!s.systemLatch)return serviceNote({...s,systemLatch:true},'System fault latched',true);
   if(k==='fixture-role'&&['status','main'].includes(s.screen)&&s.fit==='original')return {...s,exchangeRole:!s.exchangeRole,choice:0,message:s.exchangeRole?'Standard practice':'Exchange practice · fictional site only'};
 }
 if(s.screen==='rvav-active')return k==='esc'?dcnMove(s,'rvav-addresses',s.choice):s;
 if(s.screen==='text-report'&&s.exchangeRole&&mayService(s)){
   if(k==='enter'){
     const draft=pointName(s);
     return {...s,screen:'text-compose',draft,cursor:draft.length,message:''};
   }
   if((k==='esc'||k==='0')&&Object.keys(s.textDrafts).length)return dcnMove(s,'text-confirm');
 }
 if(s.screen==='text-compose'){
   if(k==='esc')return dcnMove(s,'text-report',s.choice,'Current edit discarded.');
   if(k==='enter'){
     const text=s.draft.trim();
     if(!text)return {...s,message:'Enter some location text.'};
     return {...dcnMove(s,'text-report',s.choice,'Staged · Esc to review all edits.'),textDrafts:{...s.textDrafts,[draftKey(s)]:text}};
   }
   if(['left','right','up','down'].includes(k))return {...s,cursor:Math.max(0,Math.min(s.draft.length,s.cursor+({left:-1,right:1,up:-20,down:20})[k]))};
   if(k==='delete'&&s.cursor)return {...s,draft:s.draft.slice(0,s.cursor-1)+s.draft.slice(s.cursor),cursor:s.cursor-1,message:''};
   if(k==='clear-text')return {...s,cursor:0,draft:'',message:''};
   const ch=k==='space'?' ':/^letter-[A-Z]$/.test(k)?k.at(-1):/^\d$/.test(k)?k:'';
   if(!ch)return s;
   if(s.draft.length>=60)return {...s,message:'60 characters in this sample. Delete to make space.'};
   return {...s,draft:s.draft.slice(0,s.cursor)+ch+s.draft.slice(s.cursor),cursor:s.cursor+1,message:''};
 }
 if(s.screen==='text-confirm'){
   if(k==='esc')return {...dcnMove(s,'text-menu',1,'All staged edits discarded.'),textDrafts:{}};
   if(k==='enter')return {...dcnMove(s,'text-writing'),writeStep:0};
   return s;
 }
 if(s.screen==='advanced'){
   if(k==='up'||k==='down')return {...s,choice:1-s.choice};
   if(k==='0'||k==='esc'||k==='enter'&&!s.choice)return dcnMove(s,'main',8);
   if(k==='1'||k==='enter')return dcnMove(s,'exchange-start');
   return s;
 }
 if(s.screen==='exchange-start'){
   if(k==='fixture-remove'&&s.fit==='original')return serviceNote({...s,fit:'removed'},'Detector removed · '+currentSerial(s));
   if(k==='fixture-new'&&s.fit==='removed')return {...s,fit:'new',message:'New detector found · '+incomingSerial(s)};
   if(k==='fixture-refit'&&s.fit!=='original')return serviceNote({...s,fit:'original'},'Original detector refitted',false,false);
   if(k==='enter')return s.fit==='new'?dcnMove(s,'exchange-loop'):{...s,message:'A matching replacement has not been detected yet.'};
   if(k==='esc')return dcnMove(s,'advanced',1);
   return s;
 }
 if(s.screen.startsWith('exchange-')){
   const steps=['exchange-start','exchange-loop','exchange-warning','exchange-address','exchange-serial','exchange-review','exchange-confirm','exchange-writing'];
   const i=steps.indexOf(s.screen);
   if(k==='esc')return dcnMove(s,'exchange-start',0,'Not committed. Check the physical sample on the bench.');
   if(k==='enter')return {...dcnMove(s,steps[i+1]),writeStep:0};
   return s;
 }
 return null;
}
function serviceLcd(s){
 const d=servicePoint(s);
 const list=(title,options)=>({lines:[title],options});
 const lines=(...lines)=>({lines});
 switch(s.screen){
  case 'advanced':return list('ADVANCED OPTIONS',['0 RETURN TO MAIN MENU','1 EXCHANGE DEVICES']);
  case 'exchange-start':return lines('EXCHANGE DEVICES','N1 L1 A002 · '+d.name,'OLD · '+currentSerial(s),
    s.fit==='original'?'WAITING FOR EXCHANGE':s.fit==='removed'?'MISSING · A002':'NEW · '+incomingSerial(s),'ENTER · CHECK LOOP   ESC · EXIT');
  case 'exchange-loop':return list('SELECT LOOP',[loopItems[0]]);
  case 'exchange-warning':return lines('CHECK LOCATION','A WRONG MATCH CAN REPORT','THE WRONG FIRE LOCATION','ENTER · REVIEW   ESC · CANCEL');
  case 'exchange-address':return list('MISSING ADDRESS',['002 · OPT · '+d.name]);
  case 'exchange-serial':return list('NEW SERIAL NUMBER',[incomingSerial(s)+' · OPT']);
  case 'exchange-review':return lines('CHECK EXCHANGE','N1 L1 A002 · OPT',d.name,currentSerial(s)+' → '+incomingSerial(s),'ENTER · CONFIRM   ESC · CANCEL');
  case 'exchange-confirm':return lines('SAVE EXCHANGE?','002 · '+incomingSerial(s),'ENTER · SAVE   ESC · CANCEL');
  case 'exchange-writing':case 'text-writing':return lines('SAVING TO DEMO MEMORY',s.writeStep*25+'%');
  case 'text-compose':{
   const body=s.draft.slice(0,s.cursor)+'▏'+s.draft.slice(s.cursor);
   return lines('EDIT DEVICE TEXT · '+(s.choice+1),...(body.match(/.{1,20}/g)||[]),'ENTER · STAGE   ESC · DISCARD');
  }
  case 'text-confirm':return lines('SAVE LOCATION TEXT?',Object.keys(s.textDrafts).length+' DEVICE(S) CHANGED','ENTER · SAVE ALL   ESC · DISCARD');
  case 'rvav-active':{
   const f=textDevices(s)[s.choice],step=ledPattern(f.address)[s.flashStep];
   return lines('RVAV SINGLE · '+String(f.address).padStart(2,'0'),f.name,
      (step.index?'UNITS':'TENS')+' · '+(step.digit?step.pulse+' OF '+step.digit:'0 · LONG FLASH'),
      'FIRE LED · '+(step.lit?'ON':'OFF'),'DEMO POINT IN TEST · ESC STOPS');
  }
 }
}
function highPaper(s){
 const rows=loopData(s,s.choice).filter(d=>d.high).map(d=>'A'+String(d.address).padStart(3,'0')+' '+d.type+' · '+d.values[0]+' · '+d.name);
 return {...s,screen:'printer-menu',choice:6,paper:{rows,node:s.choice+1,done:0,total:6+rows.length*2,running:true,cancelled:false},message:'Local high analogue report started. Select 7 to cancel.'};
}
function dcnEquipment(s){
 const btn=(k,label)=>'<button type="button" data-prx-key="'+k+'">'+esc(label)+'</button>';
 let out='';
 if(mayService(s)&&['status','main','printer-menu','analogue-report'].includes(s.screen)){
   out+='<div class="prx-scenarios">'+
    (['status','main'].includes(s.screen)&&s.fit==='original'?btn('fixture-role',s.exchangeRole?'Use standard role':'Use Exchange role'):'')+
    (s.fit==='original'?btn('fixture-high',s.highSample?'Restore A002 sample':'Load high reading · A002'):'')+
    (!s.systemLatch?btn('fixture-system','Load latched system fault'):'')+'</div>';
   if(['status','main'].includes(s.screen))out+='<p>'+(s.exchangeRole?'Exchange role · 6 edits location text. 8 opens Advanced Options.':'Standard role · View device text. Exchange practice adds local edits and detector replacement.')+'</p>';
 }
 if(s.screen==='exchange-start'){
   out+='<div class="prx-scenarios">'+(s.fit==='original'?btn('fixture-remove','Remove optical A002'):(s.fit==='removed'?btn('fixture-new','Fit replacement '+incomingSerial(s)):'')+btn('fixture-refit','Restore original'))+'</div>';
 }
 if(['rvav-active','exchange-start','analogue-report'].includes(s.screen)){
   const rvav=s.screen==='rvav-active',d=rvav?textDevices(s)[s.choice]:servicePoint(s);
   const lit=rvav?ledPattern(d.address)[s.flashStep].lit:s.fit==='new';
   const image={MCP:'6000-mcp',HEA:'6000plus-ht','O/H':'6000plus-ophtco',OPT:'6000plus-op'}[d.type];
   if(s.screen!=='analogue-report'||!s.loop&&!s.index)out+='<div class="prx-point-readback" data-lit="'+lit+'">'+
    '<span><img src="../devices/protec-'+image+'.webp" alt="Example '+esc(d.type)+'"><i></i></span><strong>'+esc(d.name)+'</strong>'+
    '<p>N1 L1 A'+String(d.address).padStart(3,'0')+' · '+esc(s.fit==='new'&&!rvav?incomingSerial(s):d.serial)+'</p><p>'+
    (rvav?'Count the LED flashes. A long flash represents zero.':s.fit==='removed'?'No detector fitted':s.fit==='new'?'New detector detected':'Reading · '+d.values[0])+'</p></div>';
 }
 if(s.paper&&s.screen==='printer-menu'){
   const p=s.paper;
   out+='<div class="prx-paper"><b>High analogue values · N'+p.node+' L1</b><p>'+
     (p.cancelled?'Cancelled':p.running?'Preparing preview… select 7 to cancel.':'Local preview complete')+'</p>'+
     (!p.running&&!p.cancelled?(p.rows.length?p.rows.map(line=>'<p>'+esc(line)+'</p>').join(''):'<p>No high values on this sample loop.</p>'):'')+'</div>';
 }
 return out?'<section class="prx-equipment"><strong>Fictional service bench</strong>'+out+'</section>':'';
}
const textDevices=s=>loopData(s);
// Operating Manual 93-310-10 Issue 5, pp.51–53. These are isolated training fixtures.
// The current zone is independent of the menu. Returning from a menu never ends a test.
const walkLimit=s=>s.walkExpanded?800:100;
const walkOther=s=>s.walkZone===6?3:6;
function walkPoint(zone){
 if(zone===3)return {zone,node:1,loop:1,address:2,type:'OPT',place:'Reception smoke'};
 if(zone===6)return {zone,node:2,loop:1,address:2,type:'OPT',place:'Demo stair point 2'};
 // A synthetic point for every additional zone, separate from the two bench loops.
 return {zone,node:3+Math.floor((zone-1)/100),loop:1,address:(zone-1)%100+1,type:'OPT',place:'Demo corridor '+zone};
}
function activateWalkPoint(s,zone){
 if(!s.walkZone||s.walkAlarm||!['walk-menu','walk-fire'].includes(s.screen))return s;
 const inside=zone===s.walkZone;
 if(inside&&s.walkSeconds)return s;
 if(zone===3&&s.fit!=='original')return {...s,message:'Address 002 is missing. Complete the exchange or refit the original.'};
 const original=walkPoint(zone);
 const point={...original,place:zone===3?servicePoint(s).name:zone===6?loopData(s,1)[1].name:original.place,time:date6400(s.clock)+' '+time6400(s.clock),inside};
 const next={...s,walkEvents:[point,...s.walkEvents].slice(0,20),message:'',walkSeconds:0};
 if(inside)return {...next,screen:'walk-fire',walkSeconds:s.walkDelay};
 return rememberFire({...next,screen:'walk-alarm',walkAlarm:point,walkAck:s.ack,ack:false,silenced:false,causeCleared:false},[point]);
}
function walkAlarmPress(s,key){
 if(key==='sound')return {...s,ack:false,silenced:false,message:'Fictional alarm sounders active.'};
 if(key==='fixture-walk-clear')return {...s,causeCleared:true,message:'Simulated detector has cleared. The alarm is still latched.'};
 if(key==='accept')return {...s,ack:true,message:'Local buzzer acknowledged. The fictional alarm remains.'};
 if(key==='silence')return {...s,ack:true,silenced:true,message:'Fictional alarm silenced. Check the detector before resetting.'};
 if(key!=='reset')return s;
 if(!s.silenced)return {...s,message:'Silence the fictional alarm before resetting.'};
 if(!s.causeCleared)return rememberFire({...s,ack:false,silenced:false,message:'Fire returned. The fictional detector is still active.'},[s.walkAlarm]);
 return {...s,screen:'walk-menu',walkAlarm:null,ack:s.walkAck,silenced:false,causeCleared:false,message:'Alarm reset. Zone '+s.walkZone+' remains in test.'};
}
function selectWalkZone(s,k){
 const back={...s,screen:'walk-menu',choice:1,walkDraft:'',walkPending:0,message:''};
 if(k==='esc')return back;
 if(s.walkPending){
  if(k!=='enter')return s;
  return {...back,walkZone:s.walkPending,walkAck:s.ack,message:'Zone '+s.walkPending+' in test. Use a fictional detector below.'};
 }
 if(k==='left')return {...s,walkDraft:s.walkDraft.slice(0,-1),message:''};
 if(/^\d$/.test(k))return s.walkDraft.length===3?{...s,message:'Three digits maximum. Use ← to correct.'}:{...s,walkDraft:s.walkDraft+k,message:''};
 if(k!=='enter')return s;
 const zone=Number(s.walkDraft);
 if(!zone||zone>walkLimit(s))return {...s,walkDraft:'',message:'Choose zone 1–'+walkLimit(s)+' for this demonstration site.'};
 if(zone===s.walkZone)return {...back,walkZone:0,message:'Zone '+zone+' returned to normal. Walk test ended.'};
 if(s.walkZone)return {...s,walkDraft:'',message:'Only one zone at a time. Select '+s.walkZone+' to end its test first.'};
 return {...s,walkPending:zone,message:'Enter confirms zone '+zone+'. Esc returns with no zone selection.'};
}
const walkMenu6400=s=>['0 RETURN TO TEST OPTIONS MENU','1 SELECT WALK TEST ZONE',...(s.walkGlobalFixture?['2 ENTER GLOBAL WALK TEST']:[])];
const rvavMenu6400=['0 RETURN TO TEST OPTIONS','1 RVAV SINGLE'];
const rvavLoopOptions=['NODE 1 LOOP 1 · 16 DEVICES · DEMO 6000 SERIES','NODE 2 LOOP 1 · 8 DEVICES · SERIES UNSPECIFIED'];
function pressTestRecognition6400(s,k){
 const exit=(screen,choice)=>({...s,screen,choice,message:''});
 if(s.screen==='walk-event-preview'){
  if(k==='esc'||k==='enter'||k==='0')return exit(s.walkEventReturn||'walk-menu',0);
  return s;
 }
 if(s.screen==='walk-zone-preview')return selectWalkZone(s,k);
 if(s.screen==='walk-menu'){
  if(k==='esc'||k==='0')return exit('test-menu',3);
  if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),walkMenu6400(s).length),message:''};
  const n=k==='enter'?s.choice:/^[12]$/.test(k)?Number(k):-1;
  if(n===0)return exit('test-menu',3);
  if(n===1)return {...exit('walk-zone-preview',0),walkDraft:'',walkPending:0};
  if(n===2&&s.walkGlobalFixture)return {...s,message:'Optional global test label recognised; no test mode or outputs can be activated.'};
  return s;
 }
 if(s.screen==='rvav-menu'){
  if(k==='esc'||k==='0')return exit('test-menu',4);
  if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),2),message:''};
  if(k==='1'||k==='enter'&&s.choice===1)return exit('rvav-loops',0);
  if(k==='enter')return exit('test-menu',4);
  return s;
 }
 if(s.screen==='rvav-loops'){
  if(k==='esc'||k==='0')return exit('rvav-menu',1);
  if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),rvavLoopOptions.length),message:''};
  if(k==='enter')return s.choice===0?{...exit('rvav-addresses',0),loop:0}:{...s,message:'Only a designated fictional 6000-series loop supports the LED exercise.'};
  return s;
 }
 if(s.screen==='rvav-addresses'){
  if(k==='esc'||k==='0')return exit('rvav-loops',0);
  if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),textDevices(s).length),message:''};
  if(k==='enter'){
    if(s.walkZone)return {...s,message:'Finish Walk Test before starting RVAV.'};
    if(s.choice===1&&s.fit!=='original')return {...s,message:'No reply from the programmed detector at 002.'};
    return {...s,screen:'rvav-active',flashStep:0,message:'Count the simulated flashes on the device below. Esc ends the check.'};
  }
  return s;
 }
 return s;
}
function submenuChoice(s,n){
 if(s.screen==='printer-past'&&n===0)return {...s,screen:'printer-menu',choice:3,message:''};
 if(s.screen==='printer-menu'&&n===0)return {...s,screen:'main',choice:3,message:''};
 if(s.screen==='printer-menu'){
  if(n===3)return {...s,screen:'printer-past',choice:0,message:''};
  if(n===6)return {...s,screen:'printer-loops',choice:0,index:0,printerMode:'high',message:''};
  if(n===7)return s.paper?.running?{...s,choice:7,paper:{...s.paper,running:false,cancelled:true},message:'Local preview cancelled.'}:{...s,message:'No local preview is running.'};
  if(n===4||n===5)return {...s,screen:'printer-loops',choice:0,index:0,printerMode:n===4?'analogue':'serial',message:''};
  if(n===1||n===2)return {...s,screen:'printer-preview',printerReport:n===1?'current-faults':'current-disablements',choice:n,index:0,printerReturn:'main',message:''};
  return {...s,message:'No printer attached. This option is reference-only in the local trainer.'};
 }
 if(s.screen==='printer-past'&&n>=1&&n<=4)return {...s,screen:'printer-preview',printerReport:['past-fires','past-faults','past-disablements','past-other'][n-1],choice:n,index:0,printerReturn:'printer-past',message:''};
 if(n===0)return {...s,screen:'main',choice:({ 'test-menu':5,'text-menu':6,'disable-menu':4 })[s.screen],message:''};
 if(s.screen==='test-menu'){
  if(n===1)return {...s,screen:'lamp-preview',lamps:1,message:'Simulated local DCN display check.'};
  if(n===2)return {...s,screen:'analogue-loops',choice:0,index:0,message:''};
  if(n===3||n===4)return isFire(s)?{...s,message:'Test-screen recognition is unavailable in this active-fire example.'}:{...s,screen:n===3?'walk-menu':'rvav-menu',choice:0,index:0,message:''};
 }
 if(s.screen==='text-menu'&&n===1)return {...s,screen:'text-loops',choice:0,index:0,message:''};
 if(s.screen==='disable-menu'&&n===2){
  return disabledRecord(s)?{...s,screen:'disable-report',returnScreen:'disable-menu',index:0,message:''}:{...s,message:'There are no disablements in this fictional scenario.'};
 }
 return {...s,message:'Documented configuration or system-control option; not playable in this experimental build.'};
}
function select6400(s){
 if(s.screen==='options'){
   if(s.choice===1&&isFault(s))return {...s,screen:'faults',index:0};
   if(s.choice===0&&disabledRecord(s))return {...s,screen:'disable-report',returnScreen:'options',index:0};
   if(s.choice===2)return {...s,screen:'code',entry:'',message:''};
   return {...s,message:'No records in this fictional scenario.'};
 }
 if(s.screen==='main')return mainChoice(s,s.choice);
 if(s.screen==='display')return displayChoice(s,s.choice);
 if(submenuItems(s))return submenuChoice(s,s.choice);
 if(s.screen==='printer-loops')return s.printerMode==='high'?highPaper(s):{...s,screen:'printer-loop-preview',loop:s.choice,index:0,message:''};
 if(['analogue-loops','text-loops'].includes(s.screen))return {...s,screen:s.screen==='analogue-loops'?'analogue-report':'text-report',loop:s.choice,choice:0,index:0,message:''};
 if(s.screen==='text-report')return {...s,message:'Location text is view-only with standard fictional user access.'};
 if(s.screen==='disable-report')return {...s,message:'Existing sample status only; changes and normalisation are not simulated.'};
 return s;
}
function mainChoice(s,n){
 if(n===8&&s.exchangeRole&&mayService(s))return dcnMove(s,'advanced');
 if(n===8&&!s.exchangeRole)return {...s,message:'Choose the fictional Exchange role at the service bench for Advanced Options.'};
 if(n===7)return s.systemLatch?serviceNote({...s,systemLatch:false},'System fault latch cleared',true,false):{...s,message:'No latched system fault.'};
 if(n===0)return {...s,screen:'status',access:false,choice:0};if(n===1)return isFire(s)?{...s,message:'Date/time editing is unavailable in this active-fire fixture.'}:{...s,screen:'clock-menu',choice:0,message:''};if(n===2)return {...s,screen:'display',choice:0,message:''};if(n===3)return {...s,screen:'printer-menu',choice:0,message:''};if(n===4)return {...s,screen:'disable-menu',choice:0,message:''};if(n===5)return {...s,screen:'test-menu',choice:0,message:''};if(n===6)return {...s,screen:'text-menu',choice:0,message:''};return {...s,message:'This route is documented but not playable in this experimental build.'};}
function displayChoice(s,n){if(n===0)return {...s,screen:'main',choice:2};if(n===1||n===2)return {...s,screen:n===1?'past-fires':'past-faults',index:0,message:''};return s;}
function press6400(s,k){
 if(['walk-menu','walk-zone-preview','walk-event-preview','rvav-menu','rvav-loops','rvav-addresses'].includes(s.screen))return pressTestRecognition6400(s,k);
 if(s.screen==='clock-menu'){
  if(k==='esc')return clockChoice6400(s,0);
  if(/^[012]$/.test(k))return clockChoice6400(s,Number(k));
  if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),clockMenu6400.length),message:''};
  if(k==='enter')return clockChoice6400(s,s.choice);
  return s;
 }
 if(s.screen==='clock-edit'){
  if(k==='esc')return clockExit6400(s,false);
  if(k==='left')return {...s,clockBuffer:s.clockBuffer.slice(0,-1),message:''};
  if(/^\d$/.test(k))return s.clockBuffer.length>=2?s:{...s,clockBuffer:s.clockBuffer+k,message:''};
  if(k!=='enter')return s;
  const fields=clockFields6400[s.clockMode],f=fields[s.clockField],v=Number(s.clockBuffer);
  if(!s.clockBuffer.length||!validField6400(f,v))return {...s,message:'Enter a valid fictional field value.'};
  const draft={...s.clockDraft,[f]:f==='year'?2000+v:v};
  if(s.clockField===fields.length-1){
    if(!validDate6400(draft))return {...s,message:'Invalid calendar date. Esc discards the draft; no changes saved.'};
    return clockExit6400({...s,clockDraft:draft},true);
  }
  const field=s.clockField+1;
  return {...s,clockDraft:draft,clockField:field,clockBuffer:clockValue6400(draft,fields[field]),message:''};
 }

 if(k==='esc'||(k==='0'&&!['code','main','display','test-menu','text-menu','disable-menu','printer-menu','printer-past'].includes(s.screen))){
   if(s.screen==='printer-loop-preview'||s.screen==='printer-loops')return {...s,screen:'printer-menu',choice:s.printerMode==='serial'?5:s.printerMode==='high'?6:4,index:0,message:''};
   if(s.screen==='printer-preview')return {...s,screen:s.printerReturn,choice:s.printerReturn==='main'?3:s.choice,index:0,message:''};
   if(s.screen==='lamp-preview')return {...s,screen:'test-menu',choice:1,lamps:0,message:'Visual check cancelled; prior indicators restored.'};
   if(s.screen==='analogue-loops'||s.screen==='analogue-report')return {...s,screen:'test-menu',choice:2,index:0,message:''};
   if(s.screen==='text-report')return {...s,screen:'text-menu',choice:1,index:0,message:''};
   if(s.screen==='text-loops')return {...s,screen:'text-menu',choice:1,index:0,message:''};
   if(submenuItems(s))return submenuChoice(s,0);
   if(s.screen==='disable-report'&&s.returnScreen==='disable-menu')return {...s,screen:'disable-menu',choice:2,index:0,message:''};
   if(['past-fires','past-faults'].includes(s.screen))return {...s,screen:'display',choice:s.screen==='past-fires'?1:2,index:0};
   if(s.screen==='display')return {...s,screen:'main',choice:2};
   if(['faults','disable-report','code'].includes(s.screen))return {...s,screen:'options',entry:'',index:0};
   return {...s,screen:'status',access:false,index:0,choice:0,entry:'',message:''};
 }
 if(s.screen==='code'){
   if(k==='enter')return s.entry===params(s).code?{...s,screen:'main',access:true,entry:'',choice:2,message:''}:{...s,entry:'',message:'Incorrect FINDR practice code. No real codes accepted.'};
   if(/^\d$/.test(k))return {...s,entry:(s.entry+k).slice(0,6)};
   return s;
 }
 if(s.screen==='status'){
   if(k==='enter')return {...s,screen:'options',choice:0,message:''};
   if(isFire(s)&&['left','right'].includes(k))return {...s,index:nav(s.index+(k==='right'?1:-1),fireRows(s).length)};
   return s;
 }
 if(['options','main','display','analogue-loops','text-loops','printer-loops'].includes(s.screen)||submenuItems(s)){
   let len=s.screen==='options'?3:s.screen==='main'?mainOptions(s).length:s.screen==='display'?displayItems.length:submenuItems(s)?.length||(s.screen==='printer-loops'&&s.printerMode==='serial'?1:loopItems.length);
   if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),len),message:''};
   if(k==='enter')return select6400(s);
   if(s.screen==='main'&&/^\d$/.test(k))return mainChoice(s,Number(k));
   if(s.screen==='display'&&/^[012]$/.test(k))return displayChoice(s,Number(k));
   if(submenuItems(s)&&/^\d$/.test(k)&&Number(k)<len)return submenuChoice(s,Number(k));
 }
 if(s.screen==='printer-loop-preview'&&['left','right'].includes(k))return {...s,index:constrain(s.index+(k==='right'?1:-1),textDevices(s).length)};
 if(s.screen==='printer-preview'&&['left','right'].includes(k))return {...s,index:Math.max(0,constrain(s.index+(k==='right'?1:-1),printerRecords(s).length))};
 if(s.screen==='analogue-report'&&['left','right'].includes(k))return {...s,index:constrain(s.index+(k==='right'?1:-1),Math.ceil(textDevices(s).length/8)),message:''};
 if(s.screen==='text-report'&&['up','down'].includes(k))return {...s,choice:nav(s.choice+(k==='down'?1:-1),textDevices(s).length),message:''};
 if(['disable-report','text-report'].includes(s.screen)&&k==='enter')return select6400(s);
 if(['faults','past-fires','past-faults'].includes(s.screen)&&['left','right'].includes(k)){
   let current=s.screen==='faults', delta=(k==='right'?1:-1)*(current?1:-1);
   return {...s,index:current?nav(s.index+delta,faultList(s).length):constrain(s.index+delta,s.screen==='past-fires'?pastFires(s).length:pastFaults(s).length)};
 }
 return s;
}
export function press(s,key){
 const c=params(s);
 if(c.model==='6400'&&writing(s))return key==='service-step'?dcnTick(s):s;
 if(key.startsWith('scenario:')){
   const scene=key.slice(9);
   return examplesFor(s.id).includes(scene)?{...initialState(s.id),scene,...(scene==='alarms-silenced'?{ack:true}:{}),...(c.model==='6400'?{clock:s.clock,textLabels:s.textLabels,renewals:s.renewals,exchangeRole:s.exchangeRole,walkGlobalFixture:s.walkGlobalFixture,walkExpanded:s.walkExpanded,walkDelay:s.walkDelay}:{})}:s;
 }

 if(c.model==='3504'&&['preview-controller-off','preview-controller-operated'].includes(key))return {...s,controllerOperated:key==='preview-controller-operated'};
 if(c.model==='6400'){
   const handled=dcnServicePress(s,key);if(handled)return handled;
   if(s.walkAlarm)return walkAlarmPress(s,key);
   if(/^fixture-(trigger|clear)-[01]$/.test(key))return dcnPoint(s,key);
   if(['sound','silence','reset'].includes(key)&&(s.alarms.length||s.manualSound||key==='sound'&&s.scene==='normal'&&dcnBenchOpen(s)))return dcnOutput(s,key);
   if(s.manualSound&&!['accept','mute'].includes(key))return s;
   if(key==='fixture-walk-point')return activateWalkPoint(s,s.walkZone);
   if(key==='fixture-walk-other')return activateWalkPoint(s,walkOther(s));
   if(s.screen==='walk-fire'){
     if(key!=='tick')return s;
     return s.walkSeconds>1?{...s,walkSeconds:s.walkSeconds-1}:
       {...s,screen:'walk-menu',walkSeconds:0,message:'Test fire reset. Zone '+s.walkZone+' is ready for another activation.'};
   }
   if(!s.walkZone&&s.screen==='walk-menu'){
     if(key==='fixture-walk-expanded')return {...s,walkExpanded:!s.walkExpanded,message:''};
     if(key==='fixture-walk-delay')return {...s,walkDelay:s.walkDelay===5?10:5,message:''};
   }
 }
 if(c.model==='6400'&&key==='preview-walk-global'&&s.screen==='walk-menu')return {...s,walkGlobalFixture:!s.walkGlobalFixture,choice:0,message:''};
 if(c.model==='6400'&&key==='preview-walk-record'&&['walk-menu','walk-zone-preview'].includes(s.screen))return {...s,screen:'walk-event-preview',walkEventReturn:s.screen,message:'Pre-recorded fictional test-fire display only. Enter or Esc returns; no timed output or test mode.'};
 if(c.model==='6400'&&['clock-menu','clock-edit'].includes(s.screen))return press6400(s,key);
 const d=diagnostic(s);
 if(d){
   if(key==='preview-exit'){const {diagnosticPreview,...rest}=s;return rest;}
   if(key==='preview-next'||key==='preview-prev')return {...s,diagnosticPreview:nav(s.diagnosticPreview+(key==='preview-next'?1:-1),diagnostics3308.length)};
   return s;
 }
 if(key==='preview-diagnostics'&&c.model==='3308'&&!s.lamps)return {...s,diagnosticPreview:0};
 // The next-event buttons are FINDR fixture transitions, not manufacturer controls.
 // Preserve previously accepted events and re-arm the visual local-buzzer indication.
 if(c.model==='3308'&&key==='fixture-next-fire'&&!s.lamps&&s.scene==='detector'&&s.ack&&!s.additionalFire)
   return {...s,ack:false,additionalFire:true,message:'New fictional fire in zone 4; the previously accepted zone 2 remains visible.'};
 if(c.model!=='6400'&&key==='fixture-next-fault'&&!s.lamps&&s.scene==='fault'&&s.ack&&!s.additionalFault)
   return {...s,ack:false,additionalFault:true,message:'New fictional alarm-circuit fault. The earlier zone fault remains; the example buzzer returns.'};
 if(key==='tick'){
   if(!s.lamps)return s;
   if(c.model==='6400'){
    if(s.screen!=='lamp-preview')return {...s,lamps:0};
    return s.lamps>=4?{...s,screen:'test-menu',choice:1,lamps:0,message:'Local visual check complete; prior indicators restored.'}:{...s,lamps:s.lamps+1};
   }
   const max=c.model==='3308'?4:1;
   return {...s,lamps:s.lamps>=max?0:s.lamps+1,message:s.lamps>=max?'Lamp preview complete; prior indicators restored.':'Accelerated visual lamp preview.'};
 }
 if(key==='accept'||key==='mute'){
   if(c.model==='3504'&&!s.access)return {...s,message:'Enter the fictional FINDR practice code first.'};
   return {...s,ack:true,message:'Fictional buzzer acknowledged; the underlying indication stays visible.'};
 }
 if(['sound','silence','reset'].includes(key)){
   // These buttons exist on the physical fascia, but external outputs and live operations are out of scope.
   return {...s,message:'Physical control shown for identification. External outputs and live reset are not simulated. Select a new fictional scenario instead.'};
 }
 if(c.model==='6400')return press6400(s,key);
 if(!s.access && /^[1-4]$/.test(key)){
   const entry=s.entry+key;
   if(entry.length<c.code.length)return {...s,entry,message:'Fictional training code entry: '+'•'.repeat(entry.length)};
   return entry===c.code?{...s,entry:'',access:true,message:'FINDR practice access active.'}:{...s,entry:'',message:'Incorrect fictional code. Try the displayed practice code.'};
 }
 if(s.access&&key===c.lampKey)return {...s,lamps:1,message:'Accelerated visual lamp preview; no real outputs.'};
 if((c.model==='3308'&&key==='4')||(c.model==='3504'&&key==='enter'))return {...s,access:false,entry:'',lamps:0,message:'Returned to general-user practice.'};
 if(s.access&&/^[1-4]$/.test(key))return {...s,message:'This programming option is not playable in the experimental build.'};
 return s;
}
const indicator=(id,label,color,row)=>({id,label,color,row});
function conventionalIndicators(s){
 const c=params(s), n=c.zones;
 let all=[
 indicator('general-fire','General Fire','red',1),indicator('mcp','MCP Fire','red',1),
 ...Array.from({length:n},(_,i)=>indicator('fire-'+(i+1),'Zone '+(i+1)+' fire','red',1)),
 ...Array.from({length:n},(_,i)=>indicator('zone-'+(i+1),'Zone '+(i+1)+' fault / test / disablement','amber',2)),
 indicator('power',c.model==='3308'?'Supply Present':'Power','green',3),indicator('access',c.model==='3308'?'Level 2 Accessed':'Access Level','amber',3),
 indicator('test','General Test','amber',3),indicator('disable','General Disablement','amber',3),indicator('delay','Outputs Delayed','amber',3),indicator('alarms-disabled','Alarms Disabled','amber',3),
 indicator('fault','General Fault','amber',4),indicator('system','System Fault','amber',4),indicator('alarm-fault','Alarm Fault','amber',4),indicator('power-fault','Power Supply Fault','amber',4),indicator('aux','Aux Supply Fault','amber',4)
 ];
 if(c.model==='3308')all.push(indicator('fire-link','Fire Link Operated','red',3),indicator('fire-link-disabled','Fire Link Disabled','amber',3),indicator('silenced','Alarms Silenced','amber',4),indicator('fire-link-fault','Fire Link Fault','amber',4),indicator('repeat','Repeat Panel Fault','amber',4));
 if(c.model==='3504')all=all.filter(x=>x.id!=='mcp');
 const d=diagnostic(s);
 if(d){
   const active=new Set([d.selected,...d.row1.map(n=>'fire-'+n),...d.row2.map(n=>'zone-'+n)]);
   return all.map(x=>({...x,label:/^fire-\d+$/.test(x.id)?'Zone '+x.id.slice(5)+' diagnostic row 1':/^zone-\d+$/.test(x.id)?'Zone '+x.id.slice(5)+' diagnostic row 2':x.label,active:active.has(x.id),pattern:'steady'}));
 }
 const lit=new Set(['power',...(s.access?['access']:[])]);
 const flash=new Set();
 if(isFire(s)){
   lit.add('general-fire');
   if(s.scene!=='remote-fire'){
     lit.add('fire-2');if(c.model!=='3308'||!s.ack&&!s.additionalFire)flash.add('fire-2');
     if(s.additionalFire){lit.add('fire-4');if(!s.ack)flash.add('fire-4');}
   }
   if(s.scene==='mcp'&&c.model==='3308')lit.add('mcp');
 }
 if(s.scene==='fault'){lit.add('fault');lit.add('zone-3');flash.add('zone-3');if(s.additionalFault){lit.add('alarm-fault');if(c.model==='3308'&&!s.ack)flash.add('alarm-fault');}}
 if(s.scene==='supply'){lit.add('fault');lit.add('power-fault');if(c.model==='3308'&&!s.ack)flash.add('power-fault');}
 const specificFault={'alarm-fault':'alarm-fault','system-fault':'system','aux-fault':'aux','fire-link-fault':'fire-link-fault','repeat-fault':'repeat'}[s.scene];
 if(specificFault){lit.add('fault');lit.add(specificFault);if(c.model==='3308'&&!s.ack)flash.add(specificFault);}
 if(s.scene==='test'){lit.add('test');lit.add('zone-1');}
 if(s.scene==='disabled'){lit.add('disable');lit.add('zone-1');}
 if(s.scene==='alarms-disabled'){lit.add('disable');lit.add('alarms-disabled');}
 if(s.scene==='programmed-delay')lit.add('delay');
 if(s.scene==='fire-link-disabled'&&c.model==='3308'){lit.add('disable');lit.add('fire-link-disabled');}
 if(s.scene==='fire-link-operated'&&c.model==='3308')lit.add('fire-link');
 if(s.scene==='alarms-silenced'&&c.model==='3308')lit.add('silenced');
 return all.map(x=>({...x,active:s.lamps?(c.model==='3308'?x.row===s.lamps:true):lit.has(x.id),pattern:!s.lamps&&flash.has(x.id)?'flashing':'steady'}));
}
function eventLines(e,title,index,total){return [title+' '+(index+1)+' OF '+total,e.type+' · ZONE '+e.zone,'NODE '+e.node+' LOOP '+e.loop+' ADDR '+e.address,e.time,e.place];}
export function view(s){
 const c=params(s),status=sceneStatus(s);
 if(c.model!=='6400'){
   const d=diagnostic(s);
   if(d)return {title:'Fictional diagnostic · '+d.title,lines:[d.title,'Training example '+(s.diagnosticPreview+1)+' of '+diagnostics3308.length],indicators:conventionalIndicators(s),note:d.note+' · Installer manual p. '+d.page+'. Not a live panel state.'};
   const title=s.lamps?'Visual lamp test':status==='NORMAL'?'Normal':'Sample '+status.toLowerCase();
   // Text-only cadence represents the documented local buzzer without emitting sound.
   const buzzer=s.lamps?'Visual lamp-test sample':(isFire(s)||isFault(s))&&s.ack?'Acknowledged · condition retained':isFire(s)?'Fast pulse (visual only)':isFault(s)?'Slow pulse (visual only)':'Quiet';
   return {title,buzzer,...(c.model==='3504'?{controllerOperated:Boolean(s.controllerOperated)}:{}),lines:[title,s.lamps?'Row '+s.lamps:'Training only; inspect indicators'],indicators:conventionalIndicators(s),note:s.message||({'remote-fire':'Existing fictional remote fire indication; no local zone is shown and no equipment is connected.','alarms-disabled':'Existing fictional alarm disablement indication; no output setting is changed.','programmed-delay':'A preconfigured delay is indicated. No timer, configuration or activation is simulated.','fire-link-disabled':'Existing fictional link disablement indication; no link setting is changed.','fire-link-operated':'Pre-recorded fictional fire and fitted fire-link operated indication. It does not prove remote receipt. No output is operated.','alarms-silenced':'Pre-recorded accepted fire and alarms-silenced indication. The fire remains present. Mute Buzzer does not operate alarm outputs.','delay-overridden':'Pre-recorded delay-override example with Output Delay off; the lamp alone cannot distinguish an override from no configured delay. Nothing is configured or timed.'}[s.scene])||(s.scene==='mcp'&&c.model==='3504'?'This model shows a zone fire; the source of activation is a fictional scenario label.':'All values are fictional. Indicators do not establish actual equipment condition.')};
 }
 let lines=[],options=null,selected=s.choice,graph=null;
 const head='SYSTEM STATUS : '+(isFire(s)?'FIRE':isFault(s)?'FAULT':status);
 const service=servicePage(s)?serviceLcd(s):null;
 if(service){lines=service.lines;options=service.options||null;}
 else if(s.manualSound)lines=['ALARMS ON','MANUAL SOUND ALARMS','SILENCE TO FINISH'];
 else if(s.screen==='status')lines=isFire(s)?[head,...eventLines(fireRows(s)[s.index],'FIRE',s.index,fireRows(s).length),
  ...(s.alarms.length?[s.silenced?'ALARMS SILENCED':'ALARMS ON']:[]),...(fireRows(s).length>1?['← → TO VIEW MORE']:[]),'ENTER FOR OPTIONS']:[head,'DEMO SITE · '+date6400(s.clock)+' '+time6400(s.clock),isFault(s)?faultCount(s):disabledRecord(s)?'1 DISABLEMENT TO VIEW':'NO ACTIVE EVENTS','ENTER FOR OPTIONS'];
 else if(s.screen==='options'){lines=[head];options=menuItems(s);}
 else if(s.screen==='code')lines=[head,'SECURITY CODE','X'.repeat(s.entry.length)||'·','ESC TO CANCEL'];
 else if(s.screen==='main'){lines=[s.exchangeRole?'MAIN MENU · EXCHANGE':'MAIN MENU'];options=mainOptions(s);}
 else if(s.screen==='clock-menu'){lines=['SET DATE AND TIME',date6400(s.clock)+' '+time6400(s.clock),'DEMO CLOCK ONLY'];options=clockMenu6400;}
 else if(s.screen==='clock-edit'){
  const f=clockFields6400[s.clockMode][s.clockField],label=({month:'MONTH',day:'DATE',year:'YEAR',hour:'HOURS',minute:'MINUTES'})[f];
  const range=({month:'01–12',day:'01–31',year:'00–99',hour:'00–23',minute:'00–59'})[f];
  lines=[s.clockMode==='date'?'DATE SET':'TIME SET','CURRENT '+(s.clockMode==='date'?'DATE IS '+date6400(s.clock):'TIME IS '+time6400(s.clock)+':00'),'ENTER THE '+label+' '+s.clockBuffer+'_',range,'DEMO ONLY · ESC TO CANCEL'];
 }

 else if(s.screen==='display'){lines=['DISPLAY EVENTS','FIRE ALARM COUNT = '+(2+s.alarmCount)];options=displayItems;}
 else if(s.screen==='printer-menu'){lines=['PRINTER MENU',s.paper?.running?'HIGH ANALOGUE · '+Math.floor(s.paper.done/s.paper.total*100)+'%':'LOCAL PREVIEW ONLY'];options=printerItems;}
 else if(s.screen==='printer-past'){lines=['PAST EVENTS','LOCAL PREVIEW ONLY'];options=printerPastItems;}
 else if(s.screen==='printer-loops'){lines=['SELECT LOOP','FICTIONAL REPORT PREVIEW'];options=s.printerMode==='serial'?[loopItems[0]+' · DEMO 6000 SERIES']:loopItems;}
 else if(s.screen==='printer-loop-preview'){
  const l=loopFixtures[s.loop],d=textDevices(s)[s.index],serial=s.printerMode==='serial';
  lines=[serial?'LIST OF DEVICE SERIAL NUMBERS':'LIST OF ANALOGUE VALUES','FICTIONAL PREVIEW · NO PRINTER','NODE '+l.node+' LOOP '+l.loop,
    'ADDRESS '+d.address+' · TYPE '+d.type,
    ...(serial?['SER · '+d.serial,'ISO / VER · NOT SPECIFIED','SNS / DNSNS · NOT SPECIFIED']:['VALUE · '+d.values[0]+' (SYNTHETIC)']),
    'RECORD '+(s.index+1)+' OF '+l.devices.length,'← → VIEW · ESC EXIT'];
 }
 else if(s.screen==='printer-preview'){
  const rows=printerRecords(s),r=rows[s.index],title=printerLabels[s.printerReport];
  lines=[title,'FICTIONAL PREVIEW · NO PRINTER',r?'RECORD '+(s.index+1)+' OF '+rows.length:'NO RECORDS IN THIS SAMPLE',
    ...(r?[r.type,r.time,r.place,...(r.node?['NODE '+r.node+' LOOP '+r.loop+' ADDR '+r.address+' ZONE '+r.zone]:[])]:[]),'← → VIEW · ESC EXIT'];
 }
 else if(s.screen==='test-menu'){lines=['TEST OPTIONS','MONITOR: DEMO · OPERATING: DEMO'];options=testItems;}
 else if(s.screen==='walk-menu'){
  lines=['WALK TEST',s.walkZone?'ZONE '+s.walkZone+' IN TEST':'CONFIGURATION · 1–'+walkLimit(s),'DELAY = DEMO VALUE · '+s.walkDelay+' SECONDS'];
  options=walkMenu6400(s);
 }
 else if(s.screen==='walk-fire'||s.screen==='walk-alarm'){
  const p=s.walkAlarm||s.walkEvents[0];
  lines=[(s.walkAlarm?'FIRE':'TEST FIRE')+' IN ZONE '+p6400(p.zone),'NODE '+p.node+' LOOP '+p.loop+' ADDRESS '+p.address+' · '+p.type,p.time,p.place,
    '1 DEVICE IN ALARM',s.walkAlarm?(s.silenced?'ALARMS SILENCED':'ALARMS ON'):'NODE '+p.node+' · RESET IN '+s.walkSeconds+'s'];
 }
 else if(s.screen==='walk-zone-preview'){lines=s.walkPending?['WALK TEST','PRESS ENTER TO TEST ZONE '+s.walkPending,'ESC TO EXIT']:['WALK TEST','ENTER ZONE NUMBER',s.walkDraft+'_','ZONE 1 TO '+walkLimit(s),s.walkZone?'SELECT '+s.walkZone+' AGAIN TO END':'← CORRECT · ESC TO RETURN'];}
 else if(s.screen==='walk-event-preview'){lines=['TEST FIRE IN ZONE 03','NODE 1 LOOP 1 ADDRESS 2 · OPT','DEMO DATE / TIME','Demo reception smoke','1 FICTIONAL DEVICE IN ALARM','Recorded display · no actual test or output','ENTER OR ESC TO RETURN'];}
 else if(s.screen==='rvav-menu'){lines=['RVAV','LOCAL LED PRACTICE'];options=rvavMenu6400;}
 else if(s.screen==='rvav-loops'){lines=['SELECT LOOP','FICTIONAL SERIES ELIGIBILITY'];options=rvavLoopOptions;}
 else if(s.screen==='rvav-addresses'){const l=loopFixtures[s.loop];lines=['SELECT ADDRESS','NODE '+l.node+' LOOP '+l.loop+' · DEMO 6000'];const start=Math.floor(s.choice/6)*6;lines.push('ADDRESS '+(s.choice+1)+' OF '+l.devices.length);options=textDevices(s).slice(start,start+6).map(d=>d.name+' · '+d.address);selected=s.choice-start;}

 else if(s.screen==='disable-menu'){lines=['DISABLEMENT MENU'];options=disableItems(s);}
 else if(s.screen==='text-menu'){lines=['TEXT EDITOR MENU',s.exchangeRole?'EXCHANGE · LOCAL EDITS':'STANDARD USER · VIEW ONLY'];options=s.exchangeRole?[textItems[0],'1 EDIT LOOP DEVICE TEXT']:textItems;}
 else if(s.screen==='lamp-preview'){lines=s.lamps===3?[' ']:['LOCAL DCN LAMP TEST','SIMULATED DISPLAY CHECK'];}
 else if(['analogue-loops','text-loops'].includes(s.screen)){lines=['SELECT LOOP'];options=loopItems;}
 else if(s.screen==='analogue-report'){const l=loopFixtures[s.loop];lines=['ANALOGUE VALUES · DEMO','NODE '+l.node+' LOOP '+l.loop+' · PAGE '+(s.index+1)+'/'+Math.ceil(l.devices.length/8)];graph=textDevices(s).slice(s.index*8,s.index*8+8);}
 else if(s.screen==='text-report'){const l=loopFixtures[s.loop],d=textDevices(s)[s.choice];lines=[s.exchangeRole?'EDIT LOOP DEVICE TEXT':'VIEW LOOP DEVICE TEXT','NODE '+l.node+' LOOP '+l.loop,'ADDRESS '+d.address+' '+d.type,pointName(s),s.exchangeRole?'↑ ↓ SELECT · ENTER EDIT · ESC EXIT':'↑ ↓ BROWSE · ESC EXIT'];}
 else if(s.screen==='faults')lines=[head,...eventLines(faultList(s)[s.index],'FAULT',s.index,faultList(s).length),'ESC TO EXIT OR ← → TO VIEW MORE'];
 else if(s.screen==='disable-report'){
  const d=disabledRecord(s);
  lines=[head,'1 SAMPLE DISABLEMENT',d?.type||'No record',d?.node?'DEMO STORE · ZONE 1':d?.place||'','Existing fictional status only','ESC TO EXIT'];
 }
 else {const fire=s.screen==='past-fires',events=fire?pastFires(s):pastFaults(s);lines=['HISTORIC '+(fire?'FIRE':'FAULT'),...eventLines(events[s.index],'LOG',s.index,events.length),'← OLDER · → NEWER · ESC'];}
 if(s.walkZone&&!s.screen.startsWith('walk-')&&s.screen!=='lamp-preview')lines.push('ZONE '+s.walkZone+' IN WALK TEST');
 if(isFault(s)&&(s.alarms.length&&s.screen==='status'||['walk-menu','walk-fire','walk-alarm'].includes(s.screen)))lines.push(faultCount(s));
 const lamps=s.screen==='lamp-preview';
 const indicators=[{id:'power',label:'Power',color:'green',active:true},{id:'fire',label:'Fire',color:'red',active:isFire(s)||s.screen==='walk-fire'},{id:'fault',label:'Fault',color:'amber',active:isFault(s)},{id:'disabled',label:'Disablement',color:'amber',active:Boolean(disabledRecord(s))},{id:'fire-link-disabled',label:'Fire Link Disabled',color:'amber',active:s.scene==='fire-link-disabled'}].map((i,j)=>({...i,active:lamps?s.lamps===1||s.lamps===2&&j<2||s.lamps===4&&j>=2:i.active}));
 if(s.systemLatch)indicators.push({id:'system-fault',label:'System Fault',color:'amber',active:true});
 if(s.alarms.length||s.walkAlarm||s.manualSound||s.walkSeconds)indicators.push(
   {id:'alarms-on',label:'Alarms On',color:'red',active:panelSound(s)},
   {id:'alarms-silenced',label:'Alarms Silenced',color:'amber',active:s.silenced});
 return {title:lines[0].trim()||'Local lamp test',lines,options,selected,graph,indicators,soundersActive:panelSound(s),buzzerActive:panelBuzzer(s),note:s.message||(s.screen==='walk-menu'?'Option 1 selects a zone. Re-enter the active zone to end its test. The global option is for recognition only.':s.screen==='rvav-addresses'?'Select a device and press Enter for a local flash count. Esc stops the check.':graph?'Fictional sample values and simplified two-column graph only. No threshold or diagnosis is inferred. ← → browse; Esc returns.':'Fictional DCN. Changes last for this session only.')};
}

// Issue 5 pp73–78,81–82,84: distinct three-key LCD repeat display.
// A read-only fictional companion within the DCN trainer, not a new main emulator or an RDN.
const repeatMain=s=>[
 ['fire','VIEW CURRENT FIRES / ALARMS'],
 ...(s.showFaults?[['fault','VIEW CURRENT FAULTS']]:[]),
 ...(s.showDisable?[['disabled','VIEW CURRENT DISABLEMENTS']]:[]),
 ['lamp','LAMPTEST'],['abort','ABORT PRINTOUT']
];
const repeatRows=s=>s.kind==='fire'&&s.scene==='fire'?activeFire:s.kind==='fault'&&s.scene==='fault'&&s.showFaults?activeFault:s.kind==='disabled'&&s.scene==='disabled'&&s.showDisable?[disabledRecord({scene:'disabled'})]:[];
const repeatChoices=s=>[
 ['next',s.kind==='fire'?'VIEW NEXT FIRE/ALARM':s.kind==='fault'?'VIEW NEXT FAULT':'VIEW NEXT DISABLEMENT'],
 ['location','VIEW LOCATION TEXT'],...(s.kind==='fire'?[['alarm','VIEW ALARM TEXT']]:[]),['details','SHOW DETAILS']
];
export const repeatInitialState=()=>({scene:'normal',showFaults:true,showDisable:true,screen:'status',choice:0,index:0,kind:'fire',detail:'details',acked:false,phase:0,note:''});
export function repeatPress(s,k){
 if(k.startsWith('repeat-scene:')){
  const scene=k.slice(13);
  return ['normal','fire','fault','disabled'].includes(scene)?{...repeatInitialState(),scene,showFaults:s.showFaults,showDisable:s.showDisable}:s;
 }
 if(k==='repeat-faults-option'||k==='repeat-disable-option')return {...repeatInitialState(),scene:s.scene,showFaults:k==='repeat-faults-option'?!s.showFaults:s.showFaults,showDisable:k==='repeat-disable-option'?!s.showDisable:s.showDisable,acked:s.acked};
 if(k==='repeat-tick'){
  if(s.screen==='lamp')return {...s,screen:'menu',note:'Local visual preview complete; prior status unchanged.'};
  return s.screen==='status'&&s.scene==='fire'?{...s,phase:1-s.phase}:s;
 }
 if(k==='repeat-menu'){
  if(s.screen==='status')return {...s,screen:'menu',choice:0,note:''};
  if(s.screen==='menu')return {...s,screen:'status',index:0,phase:0,note:''};
  if(s.screen==='report'||s.screen==='lamp')return {...s,screen:'menu',choice:repeatMain(s).findIndex(([id])=>id===(s.screen==='lamp'?'lamp':s.kind)),note:''};
 }
 if(k==='repeat-mute'){
  if(s.screen==='status')return {...s,acked:true,note:'Local fictional buzzer acknowledged; current event remains.'};
  if(s.screen==='menu')return {...s,choice:nav(s.choice+1,repeatMain(s).length),note:''};
  if(s.screen==='report')return {...s,choice:nav(s.choice+1,repeatChoices(s).length),note:''};
 }
 if(k==='repeat-select'&&s.screen==='menu'){
  const id=repeatMain(s)[s.choice]?.[0];
  if(id==='lamp')return {...s,screen:'lamp',note:'Simulated local LED and LCD visual check.'};
  if(id==='abort')return {...s,note:'Reference only. No printer or job exists in this LCD fixture.'};
  return {...s,screen:'report',kind:id,index:0,choice:0,detail:'details',note:''};
 }
 if(k==='repeat-select'&&s.screen==='report'){
  const id=repeatChoices(s)[s.choice]?.[0],rows=repeatRows(s);
  if(!rows.length)return {...s,note:'No records in this fictional example.'};
  return id==='next'?{...s,index:nav(s.index+1,rows.length),detail:'details',note:''}:{...s,detail:id,note:''};
 }
 return s;
}
const repeatDetail=r=>r?.node?'Node '+r.node+' Lp '+r.loop+' Add '+r.address+' Zone '+r.zone:'Details not specified';
export function repeatView(s){
 const fault=s.scene==='fault'&&s.showFaults,disabled=s.scene==='disabled'&&s.showDisable,fire=s.scene==='fire';
 const lamps=[{label:'FIRE',color:'red',active:fire},{label:'Fault',color:'amber',active:fault},{label:'Disablement',color:'amber',active:disabled},{label:'Power On',color:'green',active:true}].map(v=>({...v,active:s.screen==='lamp'||v.active}));
 let upper=[],lower=[],selected=false;
 if(s.screen==='lamp'){upper=['████████████████','████████████████'];lower=[...upper];}
 else if(s.screen==='menu'){upper=['MENU OPTIONS :-',repeatMain(s)[s.choice][1]];selected=true;lower=['SW: DEMO · Node: DEMO','Serial / network values not inferred'];}
 else if(s.screen==='report'){
  const rows=repeatRows(s),r=rows[s.index];
  const title=s.kind==='fire'?'Events':s.kind==='fault'?'Faults':'Disablements';
  upper=[rows.length+' '+title+' : '+(s.kind==='fire'?'Event':s.kind==='fault'?'Fault Event':'Disablement Number')+' '+(r?s.index+1:0),repeatChoices(s)[s.choice][1]];selected=true;
  lower=!r?['No records in this example']:s.detail==='location'?[r.place] : s.detail==='alarm'?[r.type] : s.kind==='disabled'?[r.type] : [repeatDetail(r),r.time+(s.kind==='fault'?' · '+r.type:'')];
 }
 else if(fire){const r=activeFire[0];upper=['FIRE 1 of '+activeFire.length,repeatDetail(r)];lower=[s.phase?r.type:r.place];}
 else {upper=[(fault?'2 Faults':disabled?'1 Disablement':'System Normal')+'  ·  28 Dec, 10:00','FICTIONAL PROTEC 6400'];}
 return {upper,lower,selected,lamps,note:s.note||'Read-only fictional repeat-display practice. No connection to real equipment.'};
}

// Source-backed physical-key quick guides for the three custom legacy
// fascias. Planning only calls pure reducers; no action is dispatched.
const legacyTask=(id,title,keywords,detail,prep,path,goal)=>({id,title,keywords,detail,prep,path,goal});
const legacyRoutes6400=[
 legacyTask('current-fault','Read current fictional fault records','fault trouble active fault list','Current fault overview; inspect the existing fictional fault list.','fault',[],s=>s.screen==='faults'),
 legacyTask('current-disabled','Read existing disablement record','disabled current disablement','Read the existing fictional disablement record. No state changes.','disabled',[],s=>s.screen==='disable-report'),
 legacyTask('past-fire','Read historic fire records','fire alarm history event log','Display Events → Past Fires/Alarms. Browse fictional records.','main',['2','1'],s=>s.screen==='past-fires'),
 legacyTask('past-fault','Read historic fault records','fault history event log','Display Events → Past Faults. Browse fictional records.','main',['2','2'],s=>s.screen==='past-faults'),
 legacyTask('analogue','Find fictional loop analogue values','analogue detector loop readings','Test Options → View Analogue Values → first fictional loop. Read only.','main',['5','2','enter'],s=>s.screen==='analogue-report'),
 legacyTask('lamp','Find local visual lamp check','lamp led display visual check','Test Options → Lamp Test. Quiet local visual demonstration only.','main',['5','1'],s=>s.screen==='lamp-preview'&&s.lamps>0),
 legacyTask('walk-menu','Open the walk test menu','walk test select','Choose a zone to test.','main',['5','3'],s=>s.screen==='walk-menu'),
 legacyTask('walk-start','Start a walk test in zone 6','walk test start zone 6','Confirm the zone, then use a fictional detector. Re-enter zone 6 to end the test.','main',['5','3','1','6','enter','enter'],s=>s.screen==='walk-menu'&&s.walkZone===6),
 legacyTask('walk-prompt','Select a walk test zone','walk test zone prompt','Test Options → Walk Test Menu → zone prompt. Enter a number and confirm.','main',['5','3','1'],s=>s.screen==='walk-zone-preview'),
 legacyTask('rvav-signal','Count the LED flashes at address 02','rvav flashes remote address visual check','Open the sample optical detector. Esc stops the flash count.','main',['5','4','1','enter','down','enter'],s=>s.screen==='rvav-active'&&s.choice===1),
 legacyTask('print-high','Check high analogue values','printer high readings list','Choose the first loop. The local report may be empty.','main',['3','6','enter'],s=>s.screen==='printer-menu'&&s.paper?.running),
 legacyTask('exchange-start','Open the detector exchange bench','advanced exchange 6000 replace serial','In Exchange practice only. Stop at the illustrated replacement bench.','main',['8','1'],s=>s.screen==='exchange-start'),
 legacyTask('edit-point','Open the location editor for address 002','text edit label address','Open a draft in Exchange practice. Nothing has been saved.','main',['6','1','enter','down','enter'],s=>s.screen==='text-compose'),
 legacyTask('rvav-list','Inspect RVAV address recognition list','rvav address loop point recognition','Open the sample address list. Choose an address to practise counting LED flashes.','main',['5','4','1','enter'],s=>s.screen==='rvav-addresses'),
 legacyTask('text','Read fictional device location text','device text label location loop','Text Editor Menu → View Loop Device Text → first fictional loop. Standard access is read only.','main',['6','1','enter'],s=>s.screen==='text-report'),
 legacyTask('print-current-fault','Preview current fault paper record','printer print current fault','Printer Menu → Current Faults. Local paper preview; nothing is printed.','main',['3','1'],s=>s.screen==='printer-preview'&&s.printerReport==='current-faults'),
 legacyTask('print-past-fire','Preview past fire paper records','printer print past fire history','Printer Menu → Past Events → Past Fires/Alarms. Local paper example only.','main',['3','3','1'],s=>s.screen==='printer-preview'&&s.printerReport==='past-fires'),
 legacyTask('print-past-fault','Preview past fault paper records','printer print past fault history','Printer Menu → Past Events → Past Faults. Local paper example only.','main',['3','3','2'],s=>s.screen==='printer-preview'&&s.printerReport==='past-faults'),
 legacyTask('print-current-disabled','Preview current disablement paper record','printer current existing disablement','Printer Menu → Current Disablements. Existing fictional status only.','main',['3','2'],s=>s.screen==='printer-preview'&&s.printerReport==='current-disablements'),
 legacyTask('print-past-disabled','Preview historic disablement paper record','printer past disablement history','Printer Menu → Past Events → Past Disablements. Local sample only.','main',['3','3','3'],s=>s.screen==='printer-preview'&&s.printerReport==='past-disablements'),
 legacyTask('print-past-other','Preview other historic paper records','printer other past events history','Printer Menu → Past Events → Past Other Events. Local sample only.','main',['3','3','4'],s=>s.screen==='printer-preview'&&s.printerReport==='past-other'),
 legacyTask('disabled-menu-report','Read existing disablements from the main menu','view disabled disablement report','Disablement Menu → current view. Recognition of an existing fictional record only; no change to device state.','main',['4','2'],s=>s.screen==='disable-report'&&s.returnScreen==='disable-menu'),
 legacyTask('print-analogue','Preview fictional analogue paper record','printer loop analogue','Printer Menu → Print Analogue Values → first fictional loop. Local paper only.','main',['3','4','enter'],s=>s.screen==='printer-loop-preview'&&s.printerMode==='analogue'),
 legacyTask('print-serial','Preview fictional address / serial paper record','printer loop serial address','Printer Menu → Address S/N → designated fictional loop. No actual serial identifiers.','main',['3','5','enter'],s=>s.screen==='printer-loop-preview'&&s.printerMode==='serial'),
 legacyTask('clock','Find local date and time menu','clock time date','Set Date/Time. Stop before editing the fictional clock.','main',['1'],s=>s.screen==='clock-menu'),
];
export function legacyQuickGuides(state){
 const c=params(state);
 if(c.model==='6400'&&(servicePage(state)||Object.keys(state.textDrafts).length))return [];
 if(state.manualSound||state.walkPending||state.walkSeconds||state.walkAlarm||state.walkDraft&&!state.walkZone)return [];
 if(state.lamps||diagnostic(state)||state.screen==='clock-edit')return [];
 // Keep the end-test route available if the trainee leaves the menu with a test running.
 function endWalk(){
  const zone=String(state.walkZone);
  const prefix={'test-menu':['3','1'],'walk-menu':['1'],'walk-zone-preview':['esc','1']}[state.screen];
  const partial=state.screen==='walk-zone-preview'&&zone.startsWith(state.walkDraft);
  const path=partial?[...zone.slice(state.walkDraft.length),'enter']:[...(prefix||['5','3','1']),...zone,'enter'];
  return legacyTask('walk-stop','End the walk test in zone '+zone,'walk test stop cancel finish','Re-select the zone in test to return it to normal.',prefix?'none':'main',path,s=>!s.walkZone&&s.screen==='walk-menu');
 }
 const tasks=state.walkZone?[endWalk()]:c.model==='6400'?[...legacyRoutes6400,
  ...(state.access?[legacyTask('return-user','Return to general-user practice','exit return normal user','Leave the fictional access menus, keeping the existing sample condition.','status',[],s=>s.screen==='status'&&!s.access)]:[]),
  ...(isFire(state)?[legacyTask('fire-next','Browse next fictional fire record','fire alarm current location','Browse current fictional fire locations. No alarm operation.','status',['right'],s=>s.screen==='status'&&s.index!==state.index)]:[]),
  ...(isFault(state)&&!state.ack?[legacyTask('ack-fault','Acknowledge fictional buzzer','fault buzzer acknowledge','Local buzzer acknowledgement only; the fault remains.','none',['accept'],s=>s.ack)]:[]),
 ]:[
  legacyTask('lamp','Find visual lamp check','lamp led visual check','Use the numbered fascia keys and FINDR-only training access to run the local visual check.','access',[c.lampKey],s=>s.lamps>0),
  ...(isFault(state)&&!state.ack?[legacyTask('ack-fault','Acknowledge fictional buzzer','fault buzzer acknowledge','Local buzzer acknowledgement only; all existing sample faults remain.',c.model==='3504'?'access':'none',['mute'],s=>s.ack)]:[]),
  ...(c.model==='3308'&&isFire(state)&&!state.ack?[legacyTask('ack-fire','Acknowledge fictional fire indication','fire alarm buzzer accept acknowledgement','Local buzzer acknowledgement only. The existing fire-zone LEDs become steady; alarm outputs are not operated.','none',['mute'],s=>s.ack)]:[]),
  ...(state.access?[legacyTask('return-user','Return to general-user practice','exit access return normal user','Return to the general-user training state, keeping the existing fictional condition.','none',[c.model==='3308'?'4':'enter'],s=>!s.access)]:[])
 ];
 return tasks.flatMap(task=>{
  if(task.goal(state))return [];
  // Current-report options only exist when corresponding fixture is present.
  if(task.prep==='fault'&&!isFault(state)||task.prep==='disabled'&&!disabledRecord(state))return [];
  if(task.id==='print-current-fault'&&!isFault(state))return [];
  if(['print-current-disabled','disabled-menu-report'].includes(task.id)&&!disabledRecord(state))return [];
  let s=state;const plan=[];
  const follow=k=>{const next=press(s,k);if(next===s||JSON.stringify(next)===JSON.stringify(s))return false;plan.push(k);s=next;return true};
  const returnTo=valid=>{
   for(let n=0;n<12&&!valid.includes(s.screen);n++){if(!follow('esc'))return false;}
   return valid.includes(s.screen);
  };
  if(task.prep==='access'&&!s.access){
   if(!c.code.startsWith(s.entry))return [];
   for(const k of c.code.slice(s.entry.length))if(!follow(k))return [];
   if(!s.access)return [];
  }
  if(task.prep==='status'&&!returnTo(['status']))return [];
  if(['main','fault','disabled'].includes(task.prep)){
   if(task.prep==='main'){
    if(!returnTo(['main','options','status','code']))return [];
    if(s.screen==='status'&&!follow('enter'))return [];
    if(s.screen==='options'){
     while(s.choice!==2)if(!follow('down'))return [];
     if(!follow('enter'))return [];
    }
    if(s.screen==='code'){
     if(!c.code.startsWith(s.entry))return [];
     for(const k of c.code.slice(s.entry.length))if(!follow(k))return [];
     if(!follow('enter'))return [];
    }
    if(s.screen!=='main'||!s.access)return [];
   }else{
    if(!returnTo(['status','options']))return [];
    if(s.screen==='status'&&!follow('enter'))return [];
    const target=task.prep==='fault'?1:0;
    while(s.choice!==target)if(!follow('down'))return [];
    if(!follow('enter'))return [];
   }
  }
  for(const k of task.path)if(!follow(k))return [];
  return plan.length&&task.goal(s)?[{...task,keys:plan}]:[];
 });
}

export const protecTrainers=Object.freeze(Object.entries(config).map(([id,c])=>({
 id,menuMapId:id,title:c.title,category:'Fire',packId:'protec-fire',fascia:'protec-experimental-legacy',illustration:id+'-training.svg',image:id+'-training.svg',scope:c.scope,source:{title:c.edition,url:c.source},
 controls:keys(c.model).map(k=>({id:k,label:k})),
 workflows:c.workflows.map(([label,pdfPage,description,override])=>({label,pdfPage,description,sourceUrl:override?override+'?page='+pdfPage:c.model==='3504'?c.source+'?page='+pdfPage:c.source+'#page='+pdfPage})),
 initialState:()=>initialState(id),press,view,
})));
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function protecDeviceBench(s){
 if(s.id!=='protec-6400')return '';
 const testing=s.walkZone&&['walk-menu','walk-fire','walk-alarm'].includes(s.screen);
 if(!testing&&!dcnBenchOpen(s))return '';
 const inputs=testing?[walkPoint(s.walkZone),walkPoint(walkOther(s))]:activeFire;
 const buttons=inputs.map((p,i)=>{
  const point=s.alarms.find(row=>row.id===i);
  const lit=testing?(i?!!s.walkAlarm:!!s.walkSeconds):!!point;
  const held=testing?(i&&s.walkAlarm&&!s.causeCleared):point?.held;
  const mcp=p.type==='MCP';
  const state=testing?(i?lit?'Fire':'Outside test':lit?'Test fire':'On test'):held?'Active':lit?'Latched':'Normal';
  const key=testing?(i?held?'fixture-walk-clear':'fixture-walk-other':'fixture-walk-point'):'fixture-'+(held?'clear-':'trigger-')+i;
  const disabled=testing&&((!!s.walkAlarm&&!held)||(!i&&s.walkSeconds));
  const action=disabled?'Waiting for reset':mcp?held?'Reset call point':'Press call point':held?'Clear smoke':'Apply smoke';
  return `<button type="button" data-prx-key="${key}" data-lit="${lit}" ${disabled?'disabled':''}>
    <span class="practice-photo"><img src="../devices/protec-${mcp?'6000-mcp':'6000plus-op'}.webp" alt="${mcp?'Call point':'Smoke detector'}"><i></i></span>
    <small>N${p.node} L${p.loop} A${String(p.address).padStart(3,'0')} · Z${p.zone}</small>
    <b>${action}</b><span>${state}</span></button>`;
 }).join('');
 return `<section class="prx-device-bench"><strong>Practice devices · ${testing?'Zone '+s.walkZone+' test':'DCN'}</strong>
  <p role="status">Buzzer ${panelBuzzer(s)?'on':'off'} · Sounders ${panelSound(s)?'on':s.silenced?'silenced':'off'}</p>
  <div>${buttons}</div>
  <p>${esc(s.message||(testing?'Apply smoke in the test zone or compare the other zone.':'Activate a point. Accept quietens the buzzer. Silence stops the sounders.'))}</p></section>`;
}
const pin=(key,label,extra='')=>'<button type="button" class="prx-key '+extra+'" data-prx-key="'+esc(key)+'">'+esc(label)+'</button>';
const controls=(s,c,keys)=>keys.map(([k,l])=>pin(k,l,k==='sound'?'prx-red':'')).join('');
function lamp(i,mini=false){return '<span class="prx-lamp '+(mini?'prx-mini ':'')+(i.active?'is-on ':'')+(i.pattern==='flashing'?'is-flash ':'')+'" data-colour="'+esc(i.color)+'" aria-label="'+esc(i.label)+': '+(i.active?(i.pattern==='flashing'?'flashing':'on'):'off')+'" title="'+esc(i.label)+'"><i aria-hidden="true"></i>'+(mini?'':esc(i.label))+'</span>'}
function face3300(s,v){
 const get=id=>v.indicators.find(i=>i.id===id), z=Array.from({length:8},(_,i)=>i+1), row=ids=>ids.map(x=>lamp(get(x))).join('');
 return '<div class="prx-case prx-3300"><div class="prx-brand">Protec <strong>3308</strong></div><div class="prx-3300-face"><div class="prx-3300-keys">'+controls(s,params(s),[['reset','Reset Panel'],['1','1'],['mute','Mute Buzzer'],['2','2'],['silence','Silence Alarm'],['3','3'],['sound','Sound Alarms'],['4','4']])+'</div><div class="prx-3300-lamps"><div class="prx-led-label">'+(diagnostic(s)?'DIAGNOSTIC ROW 1 · not fire':'Fire zones')+'</div>'+row(['general-fire','mcp'])+'<div class="prx-zones">'+z.map(n=>'<div>'+lamp(get('fire-'+n),true)+'<b>'+n+'</b>'+lamp(get('zone-'+n),true)+'</div>').join('')+'</div><div class="prx-led-label">'+(diagnostic(s)?'DIAGNOSTIC ROW 2 · not normal zone status':'Fault / disablement / test zones')+'</div><div class="prx-status-grid">'+row(['power','fire-link','access','test','delay','disable','alarms-disabled','fire-link-disabled','silenced','fault','system','alarm-fault','power-fault','fire-link-fault','aux','repeat'])+'</div></div></div><div class="prx-case-footer">FIRE ALARM CONTROL PANEL <span aria-hidden="true">◉</span></div></div>';
}
function face3504(s,v){
 const get=id=>v.indicators.find(i=>i.id===id), z=Array.from({length:4},(_,i)=>i+1), row=ids=>ids.map(x=>lamp(get(x))).join('');
 return '<div class="prx-case prx-3504"><div class="prx-3504-face"><header class="prx-plate"><strong>3504</strong><small>Fire Alarm Control Panel</small></header><div class="prx-general">'+row(['general-fire','fault','disable','test'])+'</div><div class="prx-zones">'+z.map(n=>'<div>'+lamp(get('zone-'+n),true)+lamp(get('fire-'+n),true)+'<b>'+n+'</b></div>').join('')+'</div><div class="prx-3504-controls"><div>'+controls(s,params(s),[['reset','Reset Panel'],['silence','Silence Alarms']])+'</div><div class="prx-navpad">'+pin('1','▲ 1')+pin('2','◀︎ 2')+pin('enter','↵')+pin('3','3 ▶︎')+pin('4','▼ 4')+'</div><div>'+controls(s,params(s),[['sound','Sound Alarms'],['mute','Mute Buzzer']])+'</div></div><div class="prx-status-grid">'+row(['power','system','alarms-disabled','alarm-fault','aux','power-fault','delay','access'])+'</div></div><div class="prx-case-footer"><strong>Protec</strong><span aria-hidden="true">◉</span></div></div>';
}
function dcnKeyboard(s){
 const active=s.screen==='text-compose';
 const letters=Array.from('QWERTYUIOPASDFGHJKLZXCVBNM').map(x=>active?pin('letter-'+x,x):'<span>'+x+'</span>').join('');
 return '<div class="prx-qwerty'+(active?' prx-edit-keys':'')+'" aria-label="Location text keyboard">'+letters+
   (active?pin('space','Space')+pin('delete','⌫')+pin('clear-text','Clear'):'')+'</div>';
}
function face6400(s,v){
 const graph=v.graph?'<div class="prx-analogue-graph" aria-label="Synthetic analogue values">'+v.graph.map(d=>'<div class="prx-analogue-device" title="'+esc('Fictional values '+d.values.join(' / '))+'"><div class="prx-analogue-bars">'+d.values.map(n=>'<span style="height:'+Math.min(100,n*100/170)+'%" aria-label="'+esc('Sample '+n)+'"></span>').join('')+'</div><b>'+d.address+'</b><small>'+esc(d.type)+' '+d.values[0]+'</small></div>').join('')+'</div>':'';
 const options=v.options?'<div class="prx-menu">'+v.options.map((x,i)=>'<button type="button" data-prx-row="'+i+'" '+(i===v.selected?'class="prx-selected" aria-current="true"':'')+'>'+esc(x)+'</button>').join('')+'</div>':
   s.screen==='code'?'<small>FINDR practice · '+esc(params(s).code)+'</small>':'';
 const nav=['lamp-preview','text-writing','exchange-writing','walk-fire','walk-alarm'].includes(s.screen)?'':
   '<div class="prx-lcd-nav">'+(s.screen==='status'?'<button type="button" data-prx-nav="enter">Enter · Menu</button>':'<button type="button" data-prx-nav="esc">‹ Esc</button>')+
   (s.screen==='code'?'<button type="button" data-prx-nav="enter">Enter</button>':'')+'</div>';
 return '<div class="prx-case prx-6400"><div class="prx-6400-top"><div class="prx-6400-lamps">'+v.indicators.map(i=>lamp(i)).join('')+'</div><div class="prx-lcd" aria-label="Fictional 6400 display" role="status" aria-live="polite">'+v.lines.map(l=>'<div>'+esc(l)+'</div>').join('')+options+graph+nav+'</div></div><div class="prx-6400-keys"><div class="prx-6400-actions">'+controls(s,params(s),[['sound','Sound Alarms'],['silence','Silence'],['accept','Accept'],['reset','Reset']])+'</div>'+dcnKeyboard(s)+'<div class="prx-6400-nav">'+controls(s,params(s),[['up','↑'],['left','←'],['enter','Enter'],['right','→'],['down','↓'],['esc','Esc']])+'</div><div class="prx-num">'+['7','8','9','4','5','6','1','2','3','0'].map(k=>pin(k,k)).join('')+'</div></div><div class="prx-case-footer"><strong>Protec · Algo-Tec 6400</strong><span aria-hidden="true">◉</span></div></div>';
}
export function renderProtec(content,t){
 let state=initialState(t.id),timer;
 const c=config[t.id], docs=t.workflows.map(w=>'<li><strong>'+esc(w.label)+'</strong><p>'+esc(w.description)+'</p><a href="'+esc(w.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Manual p. '+w.pdfPage+'</a></li>').join('');
 content.innerHTML='<div class="nav"><a class="button" href="#builds">← All test builds</a><a class="button" href="../#pack/protec-fire">Open manual pack</a><a class="button" href="../#menus/'+esc(t.id)+'">Menu map →</a></div><p class="eyebrow">EXPERIMENTAL · FIRE · OFFLINE PRACTICE</p><h1>'+esc(t.title)+'</h1><p class="intro">'+esc(t.scope)+'</p><div class="prx-trainer"><section class="fqr-dock prx-guide" aria-label="Panel guidance">'+quickGuideButton+'<div class="fqr-coach" hidden><div aria-live="polite" aria-atomic="true"><small></small><strong></strong></div><button type="button" data-fqr-stop aria-label="End guide">×</button></div></section><div class="prx-panel" aria-label="Interactive fictional panel"></div><div class="prx-instructions"><p class="eyebrow">FINDR ONLY · FICTIONAL ACCESS</p><p>Practice code <kbd>'+esc(c.code)+'</kbd> (not a real panel code). '+(c.model==='6400'?'Use the display options, choose security code, then choose 5 → 3 for Walk Test. Only fictional devices are available.':c.model==='3308'?'Mute Buzzer works in general-user practice. Enter the fictional code on the number keys for the visual lamp check.':'Use the numbered fascia keys. The fictional code unlocks the visual lamp check and sample acknowledgement.')+'</p><p class="prx-feedback" role="status" aria-live="polite"></p></div><div class="demo"><p class="eyebrow">FINDR SCENARIOS · NO CONNECTION TO REAL EQUIPMENT</p><div class="prx-scenarios">'+examplesFor(t.id).map(k=>'<button type="button" data-prx-key="scenario:'+k+'">'+esc(({normal:'Normal',detector:c.model==='6400'?'Recorded multiple fires':'Detector fire',mcp:'Manual call point',fault:'Zone / device fault',supply:'Supply fault',test:'Test indication',disabled:'Existing disablement','fire-link-disabled':'Existing fire-link status','fault-link-disabled':'Existing fault-link status','alarm-fault':'Alarm circuit fault','system-fault':'System fault','aux-fault':'Auxiliary supply fault','fire-link-fault':'Fire link fault','repeat-fault':'Repeat panel fault','alarms-disabled':'Existing alarms disabled','programmed-delay':'Existing programmed delay','fire-link-operated':'Existing fire-link operated','alarms-silenced':'Existing alarms silenced','remote-fire':'Existing remote fire indication','delay-overridden':'Existing delay override record'})[k])+'</button>').join('')+'</div></div></div><section class="scope"><h2>Practice and evidence</h2><p>Experimental front-panel illustration. No hardware, actual codes or outputs; configuration and other unverified functions are not simulated. Always use current manufacturer instructions and authorised procedures on site.</p><ol class="source-list">'+docs+'</ol><p><a href="'+esc(c.source)+'" target="_blank" rel="noopener noreferrer">'+esc(c.edition)+'</a></p></section>';
 const panel=content.querySelector('.prx-panel'),feedback=content.querySelector('.prx-feedback');
 const dock=content.querySelector('.prx-guide'),coach=dock.querySelector('.fqr-coach'),opener=dock.querySelector('[data-quick-guides]');
 let guide=null,guideStep=0;
 const clearGuideMark=()=>{for(const a of panel.querySelectorAll('[data-fqr-next]')){a.removeAttribute('data-fqr-next');a.removeAttribute('aria-describedby');}};
 const guideNote=(status,title,text)=>{dock.dataset.state=status;coach.hidden=false;coach.querySelector('small').textContent=title;coach.querySelector('strong').textContent=text;};
 coach.querySelector('[aria-live]').id='prx-guide-next';
 function stopGuide(){clearGuideMark();guide=null;guideStep=0;coach.hidden=true;dock.removeAttribute('data-state');}
 function finishGuide(ok){const title=guide.title;clearGuideMark();guide=null;guideStep=0;guideNote(ok?'done':'paused',title,ok?'Guide complete · Check the fictional display':'Panel changed. Choose an available route from the current display.');}
 function paintGuide(scroll=false){
  if(!guide)return;clearGuideMark();
  const k=guide.keys[guideStep],button=panel.querySelector('[data-prx-key="'+CSS.escape(k)+'"]');
  if(!button||button.disabled){finishGuide(false);return;}
  button.setAttribute('data-fqr-next','true');button.setAttribute('aria-describedby','prx-guide-next');
  const codeStep=state.screen==='code'||c.model!=='6400'&&!state.access&&/^\d$/.test(k);
  guideNote('active',(guideStep+1)+' / '+guide.keys.length+' · '+guide.title,'Press '+button.innerText.trim()+(codeStep?' · FINDR practice code':''));
  const r=button.getBoundingClientRect();
  if(scroll&&(r.top<dock.offsetHeight+10||r.bottom>innerHeight-12))button.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 }
 opener.addEventListener('click',()=>{
  const routes=legacyQuickGuides(state);
  const items=routes.map(g=>({title:g.title,keywords:g.keywords,detail:g.detail,kind:'Key by key · '+g.keys.length+' presses',run:()=>{stopGuide();guide=g;guideStep=0;paintGuide(true);}}));
  for(const w of t.workflows)items.push({title:w.label,detail:w.description,reference:true,kind:'Written guide',run:()=>{stopGuide();guideNote('reference',w.label,w.description);}});
  openQuickGuides({opener,title:t.title,items,placeholder:'Search lamp, event log, fault or device',notice:routes.length?'Choose a task and press each highlighted fascia key. No actual system is operated.':'Written guidance only from this current display.'});
 });
 dock.querySelector('[data-fqr-stop]').addEventListener('click',stopGuide);

 if(c.model!=='6400'){
   const events=document.createElement('section');events.className='demo prx-successive';
   events.innerHTML='<p class="eyebrow">FINDR · LOCAL BUZZER AND SUCCESSIVE EVENTS</p><p class="prx-buzzer" role="status"></p><p class="prx-successive-note"></p><div class="prx-scenarios">'+(c.model==='3308'?'<button type="button" data-prx-key="fixture-next-fire">Introduce next sample fire</button>':'')+'<button type="button" data-prx-key="fixture-next-fault">Introduce next sample fault</button></div><p>These are fictional event fixtures, not panel controls or a native event log. The sound is represented visually. Choose another scenario to start fresh.</p>';
   content.querySelector('.prx-instructions').after(events);
 }

 if(c.model==='3308'){
   const section=document.createElement('div');section.className='demo prx-diagnostic';
   section.innerHTML='<p class="eyebrow">FINDR-ONLY DIAGNOSTIC EXAMPLES · READ ONLY</p><p>Compare five pre-recorded indicator patterns from the older installer manual. These are invented display snapshots and not the real engineer menu.</p><div class="prx-scenarios"><button data-prx-key="preview-diagnostics">Open diagnostic examples</button><button data-prx-key="preview-prev" hidden>Previous example</button><button data-prx-key="preview-next" hidden>Next example</button><button data-prx-key="preview-exit" hidden>Return to prior example</button></div><p class="prx-diagnostic-progress"></p>';
   content.querySelector('.prx-instructions').after(section);
 }



 if(c.model==='3504'){
   const extra=document.createElement('details');extra.className='demo prx-controller';
   extra.innerHTML='<summary>Optional 3500 family fire brigade controller · recognition only</summary><p>Archived Figure 14.0 shows a separate optional unit marked to an Australian specification. The pictured variant is not assumed to be fitted to this UK 3504 training fascia. No key or equipment control is functional.</p><div class="prx-controller-face"><b>FIRE BRIGADE PANEL</b><div class="prx-controller-bank"><div class="prx-controller-switch" aria-label="Inert key-switch illustration"><span>│</span><small>OPERATED</small><i data-controller-operated="false" role="img" aria-label="Operated indicator: off"></i></div><button type="button" disabled class="prx-controller-buzzer">Silence<br>Buzzer</button><button type="button" disabled class="prx-controller-alarms">Silence<br>Alarms</button><button type="button" disabled class="prx-controller-reset">Reset</button><button type="button" disabled class="prx-controller-disable">Disable</button></div></div><div class="prx-scenarios"><button type="button" data-prx-key="preview-controller-off">Recorded indicator off</button><button type="button" data-prx-key="preview-controller-operated">Recorded indicator on</button></div><p class="prx-controller-note">Separate read-only indicator examples only.</p>';
   content.querySelector('.prx-instructions').after(extra);
 }

 if(c.model==='6400'){
   const extra=document.createElement('div');extra.className='demo prx-test-recognition';extra.hidden=true;
   extra.innerHTML=`<p class="eyebrow">FINDR · FICTIONAL DETECTORS</p><p class="prx-walk-info"></p>
    <div class="prx-scenarios">
     <button type="button" data-prx-key="fixture-walk-delay">Use 10 s example</button>
     <button type="button" data-prx-key="fixture-walk-expanded">Expanded site</button>
     <button type="button" data-prx-key="preview-walk-global">Optional Global label</button>
     <button type="button" data-prx-key="preview-walk-record">Recorded test fire</button>
    </div><details class="prx-walk-log"><summary>Session checks</summary><ol></ol></details>`;
   const bench=document.createElement('div');bench.className='prx-device-mount';
   panel.after(bench,extra);
   const section=document.createElement('details');section.className='demo prx-repeat';
   section.innerHTML='<summary>Network LCD repeat display · separate hardware</summary><p>Archived Issue 5 network LCD (three keys), a separate local trainer. It has no RDN silence or reset controls. The original DCN and this example are independent.</p><div class="prx-repeat-face"></div><p class="prx-repeat-feedback" role="status"></p><div class="prx-repeat-fixtures"><span>Fictional repeat-display examples</span><div class="prx-scenarios">'+['normal','fire','fault','disabled'].map(k=>'<button type="button" data-repeat-key="repeat-scene:'+k+'">'+({normal:'Normal',fire:'Multiple fires',fault:'Faults',disabled:'Existing disablement'})[k]+'</button>').join('')+'</div><p>Example variant options (not device configuration)</p><div class="prx-scenarios"><button type="button" data-repeat-key="repeat-faults-option">Fault display</button><button type="button" data-repeat-key="repeat-disable-option">Disablement display</button></div></div>';
   content.querySelector('.prx-instructions').after(section);
   let rs=repeatInitialState(),rt;
   const face=section.querySelector('.prx-repeat-face');
   function paintRepeat(focusKey){
     const v=repeatView(rs);
     const lcd=(lines,name,selected)=>'<div class="prx-repeat-lcd" role="status" aria-label="'+name+'">'+lines.map((x,i)=>'<div '+(selected&&i===1?'class="prx-repeat-selected"':'')+'>'+esc(x)+'</div>').join('')+'</div>';
     face.innerHTML='<div class="prx-repeat-top"><div class="prx-repeat-lamps">'+v.lamps.map(x=>'<div class="prx-repeat-led" data-colour="'+esc(x.color)+'" data-on="'+x.active+'" role="img" aria-label="Repeat '+esc(x.label)+': '+(x.active?'on':'off')+'"><i></i>'+esc(x.label)+'</div>').join('')+'</div><div class="prx-repeat-screens">'+lcd(v.upper,'Repeat system status',v.selected)+lcd(v.lower,'Repeat location or alarm text',false)+'<div class="prx-repeat-keys">'+[['repeat-menu','Menu'],['repeat-select','Select'],['repeat-mute','Mute']].map(([k,l])=>'<button type="button" data-repeat-key="'+k+'">'+l+'</button>').join('')+'</div></div></div><div class="prx-repeat-brand">6400 · Fire Alarm Repeat Display</div>';
     section.querySelector('.prx-repeat-feedback').textContent=v.note;
     section.querySelectorAll('[data-repeat-key^="repeat-scene:"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.repeatKey==='repeat-scene:'+rs.scene)));
     section.querySelector('[data-repeat-key="repeat-faults-option"]').setAttribute('aria-pressed',String(rs.showFaults));
     section.querySelector('[data-repeat-key="repeat-disable-option"]').setAttribute('aria-pressed',String(rs.showDisable));
     if(focusKey)face.querySelector('[data-repeat-key="'+CSS.escape(focusKey)+'"]')?.focus({preventScroll:true});
   }
   function repeatSchedule(){clearTimeout(rt);if(!section.open||!section.isConnected)return;
    if(rs.screen==='lamp'||rs.screen==='status'&&rs.scene==='fire')rt=setTimeout(()=>{if(!section.isConnected||!section.open)return;rs=repeatPress(rs,'repeat-tick');paintRepeat();repeatSchedule();},rs.screen==='lamp'?650:3000);}
   section.addEventListener('toggle',repeatSchedule);
   section.addEventListener('keydown',e=>e.stopPropagation());
   section.addEventListener('click',e=>{const k=e.target.closest('[data-repeat-key]')?.dataset.repeatKey;if(k){rs=repeatPress(rs,k);paintRepeat(k);repeatSchedule();}});
   paintRepeat();
 }

 function paint(focusKey){
   const v=view(state);panel.innerHTML=c.model==='3308'?face3300(state,v):c.model==='3504'?face3504(state,v):face6400(state,v);
   if(c.model==='6400'){
     const mount=content.querySelector('.prx-device-mount'),html=protecDeviceBench(state)+dcnEquipment(state);
     if(mount.lastView!==html){mount.innerHTML=html;mount.lastView=html;}
     content.dispatchEvent(new CustomEvent('findr:panel-output',{bubbles:true,detail:{soundersActive:!!v.soundersActive,buzzerActive:!!v.buzzerActive}}));
   }
   feedback.textContent=v.title+' · '+(state.ack&&!diagnostic(state)?'Example buzzer acknowledged. ':'')+v.note;
   if(c.model!=='6400'){
     const section=content.querySelector('.prx-successive'),safe=!state.lamps&&!diagnostic(state);
     section.querySelector('.prx-buzzer').textContent='Local buzzer · '+(diagnostic(state)?'Diagnostic snapshot only':v.buzzer);
     const fire=section.querySelector('[data-prx-key="fixture-next-fire"]');
     if(fire)fire.disabled=!(safe&&state.scene==='detector'&&state.ack&&!state.additionalFire);
     section.querySelector('[data-prx-key="fixture-next-fault"]').disabled=!(safe&&state.scene==='fault'&&state.ack&&!state.additionalFault);
     section.querySelector('.prx-successive-note').textContent=state.additionalFire?'Zone 2 was acknowledged before zone 4 entered the sample.':state.additionalFault?'Zone 3 fault remains, alongside the fictional alarm-circuit fault.':'Select a zone fault'+(c.model==='3308'?' or detector fire':'')+' and acknowledge the sample before introducing a second event.';
   }
   if(c.model==='3308'){
     const d=diagnostic(state);
     content.querySelectorAll('.prx-diagnostic button').forEach(b=>{b.hidden=b.dataset.prxKey==='preview-diagnostics'?Boolean(d):!d;});
     content.querySelector('.prx-diagnostic-progress').textContent=d?'Example '+(state.diagnosticPreview+1)+' / '+diagnostics3308.length+' · '+d.title:'';
   }
   if(c.model==='3504'){
     const o=content.querySelector('[data-controller-operated]');
     o.dataset.controllerOperated=String(v.controllerOperated);
     o.setAttribute('aria-label','Operated indicator: '+(v.controllerOperated?'on':'off'));
     content.querySelectorAll('.prx-controller [data-prx-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.prxKey===(v.controllerOperated?'preview-controller-operated':'preview-controller-off'))));
   }
   if(c.model==='6400'){
     const ex=content.querySelector('.prx-test-recognition'),menu=state.screen==='walk-menu',active=!!state.walkZone;
     ex.hidden=!['walk-menu','walk-zone-preview','walk-fire','walk-alarm'].includes(state.screen);
     const button=(id,show,label,pressed)=>{
      const el=ex.querySelector('[data-prx-key="'+id+'"]');el.hidden=!show;
      if(label)el.textContent=label;
      if(pressed!==undefined)el.setAttribute('aria-pressed',String(pressed));
     };
     button('fixture-walk-delay',menu&&!active,state.walkDelay===5?'Use 10 s example':'Use 5 s example');
     button('fixture-walk-expanded',menu&&!active,null,state.walkExpanded);
     button('preview-walk-global',menu&&!active,null,state.walkGlobalFixture);
     button('preview-walk-record',!active&&['walk-menu','walk-zone-preview'].includes(state.screen));
     ex.querySelector('.prx-walk-info').textContent=state.walkAlarm?'An outside-zone fire stays active until its cause clears and the fictional alarm is silenced and reset.':
       state.walkSeconds?'Only the example sounder on this node responds. No coincidence output operates.':
       active?'Zone '+state.walkZone+' is in test. Select this zone again to end the test.':
       state.walkPending?'Enter confirms the zone. Esc cancels.':'Try zone 6. The delay and site size are sample settings.';
     ex.querySelector('details').hidden=!state.walkEvents.length;
     ex.querySelector('ol').innerHTML=state.walkEvents.map(p=>'<li>'+esc((p.inside?'Test':'Alarm')+' · Z'+p.zone+' · '+p.place+' · '+p.time)+'</li>').join('');
   }
   content.querySelectorAll('.prx-scenarios button[data-prx-key^="scenario:"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.prxKey==='scenario:'+state.scene)));
   if(focusKey)panel.querySelector('[data-prx-key="'+CSS.escape(focusKey)+'"]')?.focus({preventScroll:true});
   paintGuide(Boolean(focusKey));
 }
 let walkTimer,serviceTimer;
 function schedule(){
   if(c.model==='6400'&&dcnTimer(state)&&!serviceTimer)serviceTimer=setTimeout(()=>{
     serviceTimer=undefined;
     if(!panel.isConnected||!dcnTimer(state))return;
     state=press(state,'service-step');paint();schedule();
   },500);
   if(c.model==='6400'&&!dcnTimer(state)){clearTimeout(serviceTimer);serviceTimer=undefined;}
   if(state.walkSeconds&&!walkTimer)walkTimer=setTimeout(()=>{
     walkTimer=undefined;
     if(!panel.isConnected||!state.walkSeconds)return;
     state=press(state,'tick');paint();schedule();
   },1000);
   if(!state.walkSeconds){clearTimeout(walkTimer);walkTimer=undefined;}
   clearTimeout(timer);if(state.lamps)timer=setTimeout(()=>{if(!panel.isConnected)return;state=press(state,'tick');paint();schedule();},650);}
 function operate(k){
   state=press(state,k);
   if(guide){
     if(k===guide.keys[guideStep]){
       guideStep++;if(guideStep===guide.keys.length)finishGuide(guide.goal(state));
     }else{
       const next=legacyQuickGuides(state).find(g=>g.id===guide.id);
       if(next){guide=next;guideStep=0;}else finishGuide(false);
     }
   }
   paint(k);schedule();
 }
 const trainer=content.querySelector('.prx-trainer');
 trainer.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button||button.disabled)return;
   const {prxKey,prxRow,prxNav}=button.dataset;
   if(prxKey||prxNav){operate(prxKey||prxNav);return;}
   if(prxRow===undefined)return;
   const before=view(state),row=Number(prxRow),current=state.screen;
   if(!before.options?.[row])return;
   const diff=row-before.selected;
   for(let i=0;i<Math.abs(diff);i++)operate(diff<0?'up':'down');
   const after=view(state);
   if(state.screen===current&&after.selected===row&&after.options?.[row]===before.options[row])operate('enter');
 });
 trainer.addEventListener('keydown',e=>{
   if(state.screen==='text-compose'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    const value=/^[a-z]$/i.test(e.key)?'letter-'+e.key.toUpperCase():({Backspace:'delete',' ':'space'})[e.key];
    if(value){e.preventDefault();operate(value);return;}
   }
   if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'esc',Enter:'enter'},k=map[e.key]||(/^[0-9]$/.test(e.key)?e.key:null);if(k&&keys(c.model).includes(k)){e.preventDefault();operate(k);}});
 paint();
}
