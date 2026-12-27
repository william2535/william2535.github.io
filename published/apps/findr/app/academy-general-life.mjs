// Fictional visits. The drawings show records, never live controls.
// Names on the actual illustrated parts let the tutor follow each view.
const bsi='https://knowledge.bsigroup.com/products/';
const fireCode='BS 5839-1:2025',domestic='BS 5839-6:2019+A1:2020';
const accessSpec='BS EN 60839-11-1:2013',application='BS EN 60839-11-2:2015',release='BS 7273-4:2015+A2:2023';
const mint='#9af6d6',gold='#ffdc73',white='#f5f8ff',blue='#9acaff',ink='#101e31',pale='#bfd0e8';
const group=(key,body)=>`<g data-ag-part="${key}">${body}</g>`;
const rect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const pen=(d,c=white,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`;
const txt=(x,y,text,c=white,size=14)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="740" text-anchor="middle" fill="${c}">${text}</text>`;
const label=(x,y,w,text,c=mint)=>rect(x,y,w,23,c)+txt(x+w/2,y+16,text,ink,13);
function buildings(home){
 return group('office',rect(15,35,118,69,home?'#354d66':'#5386a6',2)+
  rect(11,30,126,7,blue,1)+[25,52,79,106].map(x=>rect(x,45,18,15,'#cfebff',2)+rect(x,71,18,15,'#cfebff',2)).join('')+
  rect(60,70,28,34,ink,1)+pen('M74 71v32',pale)+label(12,112,124,'Offices',home?pale:mint))+
  group('house',rect(199,61,92,43,'#b07159',1)+'<path d="M188 62L245 22L302 62Z" fill="#e6ac80"/>'+
   rect(210,73,20,17,'#fff6c5',1)+rect(256,70,21,34,ink,1)+pen('M220 73v17M210 81h20','#a57f56',1.5)+
   label(185,112,120,'Family home',home?mint:pale))+
  pen('M160 17v112','#617a98',1).replace('<path','<path stroke-dasharray="4 5"')+
  group('system',rect(home?268:91,home?72:76,14,14,'#ef505f',2)+pen(home?'M275 70V12h-26':'M98 74V13H80',gold)+
   label(home?176:12,3,home?90:74,home?'Alarm B':'Alarm A',gold));
}
function zones(panel){
 const plan=group('print',rect(10,10,300,128,'#e5ebee',7)+txt(160,32,'Zone plan · First floor',ink,15))+
  group('west',rect(19,45,137,82,'#b6e5fa',2)+txt(87,76,'West studio',ink,15)+txt(87,106,'Zone 1',ink,18))+
  group('east',rect(164,45,137,82,'#b0ebd8',2)+txt(232,76,'East studio',ink,15)+txt(232,106,'Zone 2',ink,18));
 if(!panel)return plan;
 return rect(17,12,286,124,'#b9c8d9',8)+rect(30,24,260,79,ink,5)+
  group('test',txt(160,44,'Recorded test · First floor',pale,14))+
  group('name',txt(104,80,'East studio',mint,19))+pen('M177 56v34','#70869b')+
  group('zone',txt(232,80,'Zone 1',gold,20))+
  pen('M38 115h73m-73 8h73','#70869b',3)+[208,230,252,274].map(x=>rect(x,112,12,12,'#526a85',3)).join('');
}
function staircase(detail){
 return group('west',rect(11,10,96,126,'#284a68',2)+txt(59,46,'West',white,16)+txt(59,68,'Zone 1',blue,14))+
  group('east',rect(213,10,96,126,'#264f50',2)+txt(261,46,'East',white,16)+txt(261,68,'Zone 2',mint,14))+
  group('stair',rect(108,10,104,126,'#394757',0)+[21,30,39,48,57,66].map(y=>pen('M121 '+y+'h78','#93a5b9')).join('')+
   txt(160,127,'Stair',white,15))+
  group('paths',pen('M108 11V75M108 105v30M212 11V75M212 105v30',white,3)+
   pen('M57 90h72m-7-7 7 7-7 7M263 90h-72m7-7-7 7 7 7',gold,3))+
  (detail?group('point',rect(146,76,28,28,'#f05559',4)+rect(151,81,18,12,white,2)+pen('M156 98h8',white,2)+
   pen('M175 100l26 19h22',gold)+label(223,108,79,'Proposed',gold)):'');
}
function effects(described){
 return group('event',label(11,10,128,'East alarm',gold)+rect(24,49,102,64,'#acbed4')+rect(31,57,88,31,ink)+
  txt(75,78,'Zone 2',mint,16)+pen('M37 98h42m-42 6h42','#495f75',2)+rect(101,94,14,13,'#ed6266',3))+
  group('link',pen('M132 80h44m-8-8 8 8-8 8',described?mint:pale,3)+txt(153,63,described?'if':'?',described?mint:gold,17))+
  group('effect',rect(186,42,122,76,described?'#214d4a':'#364356')+
   txt(247,73,described?'Release':'Door',white,15)+txt(247,95,described?'holder':'response?',described?mint:gold,16)+
   label(185,10,124,'Cross-corridor',pale))+
  txt(160,139,described?'Written sequence · Design intent':'Device list only',pale,13);
}

const fire={
 title:'Fire alarms',site:'Canal Works',
 scope:'Review a proposed office alarm and a simulated test in England. Use the approved fire strategy and competent design team on a real job.',
 refs:[
  [bsi+'fire-detection-and-fire-alarm-systems-for-buildings-design-installation-commissioning-and-maintenance-of-systems-in-non-domestic-premises-code-of-practice',fireCode,'BSI · Fire detection and alarm systems for non-domestic premises.'],
  [bsi+'fire-detection-and-fire-alarm-systems-for-buildings-code-of-practice-for-the-design-installation-commissioning-and-maintenance-of-fire-detection-and-fire-alarm-systems-in-domestic-premises-1',domestic,'BSI · Domestic fire detection and alarm systems.'],
  ['https://members.nsi.org.uk/document/nsi-technical-bulletin-no-0070-revision-of-bs-5839-1/','NSI Technical Bulletin 0070','Changes to Part 1, including zone plans, shared stairs and cause and effect. See clauses 6, 19, 38, 40 and 43 in the full code.']
 ],
 steps:[
  {
   tab:'Scope',title:'Two alarms at one address',
   tutor:'The old mill is now offices. Across the yard, the caretaker lives in a separate house. Each building has its own fire alarm. Part one of the British fire alarm code covers non-domestic premises. Part six covers the family home.',
   reference:fireCode+' · '+domestic,
   takeaway:'Start with the premises and the area the system serves. Mixed buildings can need different references for different systems.',
   picture:'faBuildings',views:['Office job','House job'],art:[buildings(false),buildings(true)],
   captions:['Alarm A serves the offices. The family home has its own system.','Alarm B serves just the house. The offices have a separate alarm.'],
   ask:'The order covers only the office system. Which code should the designer start with?',
   answers:[
    ['BS 5839-6 for both buildings','Part six fits the separate house here. The order covers a workplace.'],
    ['BS 5839-1 for the offices','Exactly. The office alarm serves non-domestic premises. The house needs its own assessment.'],
    ['Whichever code the house used first','The date on the house file cannot tell us which premises the office alarm serves.']
   ],correct:1,tip:'Trace the alarm to its building. Part one for these offices, part six for this home.',
   plan:{
    intro:[['office','now offices'],['house','separate house'],['system','own fire alarm'],['office','Part one'],['house','Part six']],
    views:[[['system','Alarm A'],['office','the offices'],['house','family home']],[['system','Alarm B'],['house','the house'],['office','The offices']]],
    replies:[[['house','separate house'],['office','workplace']],[['office','office alarm'],['house','The house']],[['house','house file'],['office','office alarm']]],
    hint:[['system','the alarm'],['office','Part one'],['house','part six']]
   }
  },
  {
   tab:'Zones',title:'Which way would you send someone?',
   tutor:'Stand by the office panel. On the first floor, the west studio is in zone one. The east studio is in zone two. Now compare that plan with the panel record from a test in the east studio.',
   reference:fireCode+' · 6.6 and 43.3.25',
   takeaway:'Check the panel’s zone identification against the plan. With two zones on one storey, omitting suitable diagrammatic zone information is an unacceptable variation.',
   picture:'faZones',views:['Zone plan','Panel record'],art:[zones(false),zones(true)],
   captions:['West is marked zone one. East is marked zone two. See the panel record for the same floor.','The test entry reads East studio, zone one. Compare the zone number on the plan.'],
   ask:'The east studio test shows zone one on the panel. What do you raise?',
   answers:[
    ['The name matches, so the entry is fine','The room name looks right. Check the zone number as well.'],
    ['The drawing must be wrong','The drawing and panel disagree. These two records alone cannot tell you which needs correcting.'],
    ['The east studio zone differs between the panel and the plan','Good catch. Record the different numbers and ask the competent team to verify the actual location and zoning.']
   ],correct:2,tip:'Match three things for the same event. The room, the panel zone and the zone plan.',
   plan:{
    intro:[['print/test','first floor'],['west/first','west studio'],['east/name','east studio'],['second','panel record']],
    views:[[['west','West'],['east','East'],['second','panel record']],[['test','test entry'],['name','East studio'],['zone','zone one'],['first','the plan']]],
    replies:[[['east/name','room name'],['east/zone','zone number']],[['first','drawing'],['second','panel'],['tabs','two records']],[['east/zone','different numbers'],['reply','competent team']]],
    hint:[['east/name','The room'],['second/zone','panel zone'],['first','zone plan']]
   }
  },
  {
   tab:'Stair',title:'Two zones share a stair',
   tutor:'Follow the arrows out of the west and east studios. Both exits lead onto the same stair. The designer has marked a manual call point on the shared landing. Imagine trying to tell which studio someone came from.',
   reference:fireCode+' · 19.4',
   takeaway:'Where exits from more than one zone lead to the same stairway, the code recommends siting the call points within the accommodation. Refer the exact positions to the designer.',
   picture:'faStairs',views:['Escape routes','Proposed point'],art:[staircase(false),staircase(true)],
   captions:['Both arrows lead to the stair. Open the proposal to find the call point.','The red call point sits on the landing between the two studio exits.'],
   ask:'Where should the designer review call point positions for this shared stair?',
   answers:[
    ['On the studio sides, before people join the stair','Yes. Within the accommodation means on the studio side here. The separate approaches help preserve the location information.'],
    ['On the shared landing so either studio can use the same point','Both studios reach that landing. A single shared point could obscure where the alarm came from.'],
    ['On the landing one floor below','Following the stair down takes you even further from the studio where the fire was seen.']
   ],correct:0,tip:'Follow both arrows. When different zones share a stair, check the accommodation side of the exits.',
   plan:{
    intro:[['paths','the arrows'],['west','west'],['east','east'],['stair','same stair'],['second','manual call point'],['stair','shared landing']],
    views:[[['paths','Both arrows'],['stair','the stair'],['second','proposal']],[['point','red call point'],['stair','landing'],['paths','two studio exits']]],
    replies:[[['west','studio side'],['paths','separate approaches']],[['stair','that landing'],['second/point','single shared point']],[['stair','stair down'],['paths','the studio']]],
    hint:[['paths','both arrows'],['stair','share a stair'],['paths','accommodation side']]
   }
  },
  {
   tab:'Effects',title:'What should the alarm do?',
   tutor:'The team has corrected the zone records. An east studio alarm should release the corridor door holder so the fire door can close. You have a list of devices. Look for the link between the alarm and the intended door response.',
   reference:fireCode+' · Clauses 38 and 40',
   takeaway:'The handover information should explain cause and effect in a matrix or written description. Keep evidence of actual operation separate from the design intent.',
   picture:'faEffects',views:['Device list','Written sequence'],art:[effects(false),effects(true)],
   captions:['The east alarm and the corridor door appear on the list. Their link is missing.','The sequence links an east alarm to release of the door holder. This sheet describes what should happen.'],
   ask:'Which handover note tells the manager exactly what this written sequence proves?',
   answers:[
    ['The equipment list confirms how every door responds','Finding the door on a list tells you it exists. Look for the event that triggers it.'],
    ['The expected release is documented. Check the test evidence for actual closure.','Right. The sequence gives the intended response. The commissioning result should tell you what the door actually did.'],
    ['The door closed in a test because the designer wrote it down','The designer described the intention. Ask for an observed result before claiming a successful test.']
   ],correct:1,tip:'Name the trigger and the intended effect. Then ask what someone actually saw during the test.',
   plan:{
    intro:[['event','east studio alarm'],['effect','door holder'],['first','list of devices'],['link','the link'],['effect','door response']],
    views:[[['event','east alarm'],['effect','corridor door'],['link','link']],[['link','links'],['event','east alarm'],['effect','door holder'],['second','This sheet']]],
    replies:[[['effect','door'],['event','the event']],[['second','sequence'],['effect','intended response'],['reply','commissioning result']],[['second','intention'],['reply','observed result']]],
    hint:[['event','the trigger'],['effect','intended effect'],['tabs','actually saw']]
   }
  }
 ],
 exam:[
  {ask:'A project covers just the domestic alarms in a detached family house. Which part of BS 5839 is the starting point?',choices:['Part 1','Part 6','Part 8'],correct:1,why:'The system serves a home. Part 6 covers domestic alarms.',step:0},
  {ask:'Two zones share a warehouse floor. The client wants to omit the plan and offers no equivalent diagram. How should the design team treat that proposal?',choices:['As an unacceptable variation','As acceptable if both names fit on the display','As acceptable with a signed waiver'],correct:0,why:'A storey with multiple zones needs suitable diagrammatic information. A signature cannot replace it.',step:1},
  {ask:'A test at the loading bay shows zone five. The current plan puts the bay in zone four. Which fact can you record now?',choices:['The drawing is definitely wrong','The panel needs replacing','The panel and plan disagree at the loading bay'],correct:2,why:'Record both numbers and the location. Establish the cause through competent investigation.',step:1},
  {ask:'Two different zones open into one stairway. A draft shows a shared landing call point. Which feature prompts a review under clause 19.4?',choices:['The colour of the stair nosing','Different zones feeding the same stair','The choice of panel manufacturer'],correct:1,why:'This arrangement calls for a review of positions within the accommodation on the approaches to the stair.',step:2},
  {ask:'A handover file contains only device addresses. Which addition describes how an alarm is intended to operate other equipment?',choices:['A cause and effect matrix or written sequence','A list of serial numbers','A dated photograph of the panel'],correct:0,why:'The sequence links events with specified responses. Test results then show how the system performed.',step:3}
 ]
};

function pass(late){
 return group('pass',rect(13,11,96,126,'#e5edf7',12)+rect(47,17,28,6,'#4e637a')+
  '<circle cx="61" cy="46" r="13" fill="#4b6883"/><path d="M35 78a26 16 0 0 1 52 0" fill="#4b6883"/>'+
  txt(61,97,'Courier',ink,15)+pen('M26 109h70m-70 6h70m-70 6h70','#586f85',3))+
  group('place',txt(213,30,'Loading lobby',white,17))+
  group('window',rect(121,42,184,33,'#284c50')+txt(213,64,'09:00 – 12:00',mint,18))+
  group('time',label(125,94,84,late?'14:00':'10:00',pale))+
  group('decision',label(215,94,88,late?'Denied':'Granted',late?gold:mint))+
  txt(214,137,'Tuesday · Test log',pale,13);
}
function sequence(open){
 return group('reader',rect(15,13,63,89,'#627a94',12)+rect(19,17,55,81,ink,10)+rect(29,25,35,5,mint)+
  pen('M35 55q5 5 0 10m7-15q9 10 0 20m7-25q15 15 0 30',white,3)+txt(46,127,'Reader',pale,13))+
  group('grant',rect(91,35,115,48,'#244b4c')+txt(148,55,'Access',mint,14)+txt(148,73,'granted',mint,14))+
  group('door',rect(224,14,77,90,pale,2)+rect(231,21,63,83,'#0b1421',1)+
   (open?'<path d="M231 21l28 10v64l-28 9z" fill="#5696a1"/>':rect(231,21,63,83,'#56869a',0))+
   '<circle cx="'+(open?252:284)+'" cy="63" r="4" fill="#ffdc73"/>')+
  group('seen',label(174,113,139,open?'Seen open':'No movement',open?mint:gold));
}
function purpose(alarm){
 return group('lobby',rect(11,8,144,132,'#20364d',9)+txt(83,29,'Lobby exit',white,15)+
  rect(52,41,62,64,pale,2)+rect(57,46,52,59,'#385568',1)+pen('M66 77h34',white,3)+
  (alarm?pen('M80 53v-2a8 8 0 0 1 16 0',mint,3):pen('M75 55v-4a8 8 0 0 1 16 0v4',gold,3))+
  rect(72,54,22,14,alarm?mint:gold,3)+label(30,110,106,alarm?'Unlock':'Controlled',alarm?mint:gold))+
  group('corridor',rect(165,8,144,132,'#20364d',9)+txt(237,29,'Fire door',white,15)+
   pen('M184 82h23m60 0h22',pale,6)+
   (alarm?pen('M207 82h60',mint,5):pen('M207 82v-42',gold,5)+pen('M267 82A60 42 0 0 0 207 40',pale,1.5).replace('<path','<path stroke-dasharray="3 4"'))+
   '<circle cx="207" cy="82" r="5" fill="#f5f8ff"/>'+label(180,110,114,alarm?'Close':'Held open',alarm?mint:gold));
}
function witness(observed){
 return rect(12,9,296,130,'#e3ebef',8)+group('sheet',txt(160,32,observed?'Observer’s record':'Controller log',ink,16))+
  pen('M26 44h268M26 86h268','#b2c4d0',1.5)+
  group('a',txt(81,70,'Lobby exit',ink,15)+label(148,54,148,observed?'Unlocked':'Signal sent',observed?mint:blue))+
  group('b',txt(81,113,'Fire door',ink,15)+label(148,97,148,observed?'Stopped ajar':'Signal sent',observed?gold:blue));
}

const access={
 title:'Access control',site:'Mill Street Depot',
 scope:'Compare fictional access records and fire door observations in England. Raise any real escape concern immediately with the responsible person. Leave live testing to the authorised team.',
 refs:[
  [bsi+'alarm-and-electronic-security-systems-electronic-access-control-systems-system-and-components-requirements',accessSpec,'BSI · Electronic access control performance and system requirements.'],
  [bsi+'alarm-and-electronic-security-systems-electronic-access-control-systems-application-guidelines',application,'BSI · Applying the system from planning to commissioning, records and maintenance.'],
  [bsi+'code-of-practice-for-the-operation-of-fire-protection-measures-actuation-of-release-mechanisms-for-doors-4',release,'BSI · Electrical arrangements for door release in a fire.'],
  ['https://www.gov.uk/government/publications/fire-safety-risk-assessment-offices-and-shops/fire-safety-risk-assessment-offices-and-shops-accessible','GOV.UK · England','Offices and shops, Appendix B. Fire doors, automatic release devices and control of exits.']
 ],
 steps:[
  {
   tab:'Rights',title:'Same pass, different result',
   tutor:'A courier can enter the loading lobby between nine and noon on Tuesdays. The log shows a grant at ten. Compare the afternoon entry. The reader has seen the same pass, but the controller also checks the time.',
   reference:application,
   takeaway:'Use the approved access schedule to check the intended permissions for each door. These hours are the depot’s own policy.',
   picture:'acRights',views:['Morning','Afternoon'],art:[pass(false),pass(true)],
   captions:['The courier has access from nine until noon. The ten o’clock entry was granted.','The same courier at the same lobby tried at two in the afternoon. The controller denied access.'],
   ask:'What makes the afternoon decision consistent with the depot’s rule?',
   answers:[
    ['The pass has been cancelled','The morning entry was accepted. There is no cancellation record here.'],
    ['The reader has lost power','The controller logged a decision. Compare the time with the permitted hours before suggesting a fault.'],
    ['The attempt falls outside the permitted hours','Yes. Two in the afternoon is outside the morning window. The same valid pass can produce different decisions.']
   ],correct:2,tip:'Check who, where and when. Match the pass, the door and the clock to the agreed hours.',
   plan:{
    intro:[['pass','courier'],['place','loading lobby'],['window','nine and noon'],['decision','a grant'],['time','at ten'],['second','afternoon entry'],['pass','same pass'],['window','checks the time']],
    views:[[['pass','courier'],['window','nine until noon'],['time','ten o’clock'],['decision','granted']],[['pass','same courier'],['place','same lobby'],['time','two in the afternoon'],['decision','denied access']]],
    replies:[[['decision/first','morning entry'],['reply','no cancellation']],[['decision','decision'],['time','the time'],['window','permitted hours']],[['second/time','Two in the afternoon'],['window','morning window'],['pass','same valid pass']]],
    hint:[['pass','the pass'],['place','the door'],['time','the clock'],['window','agreed hours']]
   }
  },
  {
   tab:'Events',title:'Did the door actually open?',
   tutor:'Look at the lobby reader. A green light comes on. The controller records access granted. An observer watches the door during two authorised checks. In one check the door stays shut.',
   reference:accessSpec+' · '+application,
   takeaway:'Part 11-1 covers system and component requirements. Part 11-2 guides commissioning and records, including how the system is applied on site.',
   picture:'acEvent',views:['First check','Second check'],art:[sequence(true),sequence(false)],
   captions:['The reader is green. The controller grants entry and the observer sees the door open.','The log still shows a grant. This time the observer sees no movement.'],
   ask:'Which note describes the second check without guessing the cause?',
   answers:[
    ['Access granted. No door movement observed. Refer for investigation.','That separates the decision from the physical observation. Further authorised checks can establish the cause.'],
    ['The lock has failed','The door stayed shut. That alone cannot tell us which part, if any, failed.'],
    ['A person entered because access was granted','The grant tells you about permission. There is no evidence of someone passing through.']
   ],correct:0,tip:'Read the decision. Watch the door. Record both before diagnosing a fault.',
   plan:{
    intro:[['reader','lobby reader'],['grant','access granted'],['door','watches the door'],['second','one check']],
    views:[[['reader','reader'],['grant','grants entry'],['door','door open']],[['grant','a grant'],['seen','no movement']]],
    replies:[[['grant','decision'],['second/seen','physical observation'],['reply','authorised checks']],[['second/door','door stayed shut'],['reply','which part']],[['grant','grant'],['second/door','passing through']]],
    hint:[['grant','the decision'],['door','the door'],['seen','Record both']]
   }
  },
  {
   tab:'Fire link',title:'Release can mean two things',
   tutor:'Read the depot’s fire strategy. On an alarm the lobby exit must unlock for escape. The corridor fire door has a holder that lets go so the door can close. Picture the different end positions.',
   reference:release,
   takeaway:'The fire interface code covers electrical arrangements that actuate door mechanisms. Check the specified escape and fire protection functions for each door.',
   picture:'acLink',views:['Normal use','Alarm plan'],art:[purpose(false),purpose(true)],
   captions:['Entry at the lobby is controlled. A holder keeps the corridor fire door open.','The lobby exit unlocks. The other door should close when the holder releases it.'],
   ask:'The schedule says “release both”. What clarification is needed for this site?',
   answers:[
    ['Both doors should swing open automatically','Unlocking the lobby exit allows escape. The fire door is meant to close.'],
    ['The lobby exit should unlock and the held fire door should close','Correct. The exit lock and the fire door holder have different functions. Specify the intended outcome for each.'],
    ['Both doors should lock to protect the stock','The fire strategy requires escape at the lobby. A security objective cannot justify blocking that exit.']
   ],correct:1,tip:'Name the device being released. A lock can let people out. A holder can let a fire door shut.',
   plan:{
    intro:[['second','fire strategy'],['lobby','lobby exit'],['corridor','corridor fire door'],['second','end positions']],
    views:[[['lobby','lobby'],['corridor','holder']],[['lobby','lobby exit'],['corridor','other door']]],
    replies:[[['lobby','lobby exit'],['corridor','fire door']],[['lobby','exit lock'],['corridor','fire door holder'],['second','intended outcome']],[['lobby','lobby'],['reply','security objective']]],
    hint:[['lobby','A lock'],['corridor','A holder']]
   }
  },
  {
   tab:'Report',title:'Two signals, one door still ajar',
   tutor:'The test team sent both signals. The observer saw the lobby exit unlock. The corridor fire door moved, then stopped short of closing. Compare the controller log with what the observer saw.',
   reference:release+' · '+application,
   takeaway:'Compare the agreed response with witnessed results. Escalate any unsafe outcome promptly and keep the outstanding action visible until it is resolved and rechecked.',
   picture:'acReport',views:['Controller log','Observer’s record'],art:[witness(false),witness(true)],
   captions:['The controller logged a signal to the lobby exit and another to the fire door.','The lobby exit unlocked. The fire door stopped ajar.'],
   ask:'Which handover note keeps the outstanding safety concern clear?',
   answers:[
    ['The fire door closer needs replacing','The observer saw a gap. The records do not establish why the door stopped.'],
    ['Both outputs worked, so the visit is complete','Both signals were sent. The observer’s report still shows an incomplete closure.'],
    ['Lobby unlocked. Fire door stopped ajar. Escalate immediately and arrange investigation and retest.','Exactly. The lobby result is separate. Keep the fire door concern open for the responsible person and competent team.']
   ],correct:2,tip:'Record the signal and the result at each door. Raise the gap now and follow it through to retest.',
   plan:{
    intro:[['sheet','both signals'],['a','lobby exit'],['b','corridor fire door'],['second','stopped short'],['first','controller log'],['second','the observer saw.']],
    views:[[['sheet','controller'],['a','lobby exit'],['b','fire door']],[['a','lobby exit'],['b','fire door']]],
    replies:[[['second/b','gap'],['reply','why']],[['first','Both signals'],['second/b','incomplete closure']],[['a','lobby result'],['b','fire door concern'],['reply','responsible person']]],
    hint:[['first','the signal'],['second','the result'],['second/b','the gap']]
   }
  }
 ],
 exam:[
  {ask:'The agreed cleaner’s pass covers the main entrance from six to eight. It is declined at the archive at seven. Which detail do you compare first?',choices:['The age of the pass','Whether the archive is included','The finish on the entrance door'],correct:1,why:'The time fits, but the permission specifies a different door.',step:0},
  {ask:'Which reference guides commissioning and documentation of an electronic access control system?',choices:['BS EN 60839-11-2','BS 5839-6','BS 7273-4 alone'],correct:0,why:'Part 11-2 covers application across the life of the access system. Fire interfaces also have their own code.',step:1},
  {ask:'A visitor log says access granted. There is no observation or movement record. What can you confirm?',choices:['The door opened','The visitor crossed the threshold','The system granted permission'],correct:2,why:'Permission, physical movement and passage are three separate facts.',step:1},
  {ask:'Which code addresses the electrical arrangements for a door holder linked to the fire alarm?',choices:['BS 7273-4','BS EN 60839-11-1 alone','BS 5839-6 alone'],correct:0,why:'Part 4 of BS 7273 deals with door release mechanisms in a fire. The agreed strategy defines the intended outcome.',step:2},
  {ask:'A release signal is logged. The observer says a fire door failed to close fully. What belongs in the handover?',choices:['Only the successful signal','The signal, the observed gap and the urgent action for investigation and retest','A confirmed diagnosis of a faulty holder'],correct:1,why:'The incomplete closure matters now. Report it immediately and keep the cause open until investigated.',step:3}
 ]
};
export const lifeCourses={fire,access};
