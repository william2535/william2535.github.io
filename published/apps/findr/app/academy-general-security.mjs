// Fictional commissioning records. Each tutor target is part of the drawing
// itself, so that resizing the lesson cannot separate a cue from its evidence.
const bsi='https://knowledge.bsigroup.com/products/';
const video='BS EN IEC 62676-4:2025';
const scheme='PD 6662:2017',system='BS EN 50131-1:2006+A3:2020',panel='BS EN 50131-3:2026';
const link='BS EN 50136-1:2012+A1:2018',confirmation='BS 8243:2021',centre='BS 9518:2021';
const mint='#93f5d8',gold='#ffda77',white='#f1f7ff',ink='#102136';
const part=(id,svg)=>`<g data-ag-part="${id}">${svg}</g>`;
const box=(x,y,w,h,fill,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const label=(x,y,text,fill=white,size=14)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" font-weight="760">${text}</text>`;
const badge=(id,x,y,w,text,fill=mint)=>part(id,box(x,y,w,24,fill)+label(x+w/2,y+17,text,ink,13));

// The depot uses temporary number boards. The digits are a customer task,
// never a substitute for standardised targets or an image quality test.
function van(x,y,scale,glare=false){
 return `<g transform="translate(${x} ${y}) scale(${scale})">
  <ellipse cx="53" cy="86" rx="61" ry="6" fill="#0c1b2b" opacity=".5"/>
  ${box(6,69,16,20,ink)}${box(84,69,16,20,ink)}
  ${box(0,0,106,81,'#dfe9f2',10)}
  <path d="M53 2v72M6 55h94" stroke="#99aebb" stroke-width="2"/>
  ${part('board',box(20,8,66,42,glare?'#fffdec':gold)+label(53,41,'27',glare?'#f8f5dd':ink,36))}
  ${box(4,58,8,14,'#f14a44',2)}${box(94,58,8,14,'#f14a44',2)}
  ${box(0,74,106,8,'#526578',2)}${box(35,62,36,8,'#718092',1)}
  ${glare?'<ellipse cx="53" cy="29" rx="48" ry="29" fill="#fffade" opacity=".43"/>':''}
 </g>`;
}
function yard(tight){
 return box(0,0,320,148,'#456077',0)+
  '<path d="M0 81H320V148H0Z" fill="#273b50"/><path d="M112 81L38 148M201 81L275 148" stroke="#f2f3c7" stroke-width="3"/>'+
  '<path d="M62 89V14H250V89" fill="none" stroke="#b6cedd" stroke-width="8"/>'+box(68,19,178,63,'#263e51',0)+part('gate',label(157,39,'EAST GATE',mint,14))+
  (tight?van(105,47,1):van(124,53,.60))+
  badge('camera',7,113,83,tight?'GATE 2':'YARD 1',white)+
  part('line',Array.from({length:7},(_,i)=>box(98+17*i,136,13,6,'#ffd867',0)).join(''));
}
function framing(masked){
 return box(0,0,320,148,'#53829a',0)+
  '<path d="M0 92H320V148H0Z" fill="#374f60"/><path d="M24 90V17H184V90" stroke="#b7ced8" stroke-width="8" fill="#203548"/>'+
  part('gate',label(104,38,'EAST GATE',mint))+van(54,48,.96)+
  '<path d="M210 95V45L257 13L304 45V95Z" fill="#b77458"/><path d="M202 45L257 8L312 45" stroke="#263444" stroke-width="8" fill="none"/>'+
  part('window',masked?box(216,42,82,49,'#071019',2)+label(257,71,'MASK',white,14):
    box(231,47,52,38,'#feecab',1)+'<path d="M257 47V85M231 66H283" stroke="#fff" stroke-width="4"/>')+
  '<path d="M195 95H320V103H195Z" fill="#dbad7c"/>'+badge('boundary',194,112,121,'NEXT DOOR',gold);
}
function recording(night){
 return box(0,0,320,148,night?'#111a30':'#52778d',0)+
  '<path d="M0 88H320V148H0Z" fill="#27374d"/><path d="M87 92V11H233V92" stroke="#7b93ab" stroke-width="6" fill="#21364d"/>'+
  van(100,16,1.13,night)+badge('clock',7,11,69,night?'22:00':'14:00',white)+
  badge('mode',235,11,78,'REPLAY',mint)+
  part('track',box(13,124,294,7,'#657d91')+box(13,124,night?236:96,7,mint)+`<circle cx="${night?249:109}" cy="127" r="8" fill="#fff"/>`);
}
function storage(policy){
 return box(14,10,292,128,'#20374f',11)+badge('source',27,20,policy?150:125,policy?'DEPOT POLICY':'RECORDER')+
  part('period',label(160,81,policy?'7 days':'30 days',gold,29))+
  part('basis',box(26,97,268,29,'#132336')+label(160,117,policy?'Delivery query window':'Estimated disk capacity'));
}
const cctv={
 title:'CCTV and video surveillance',site:'Mill Lane Depot',
 scope:'Use the fictional gate recordings only. Real surveillance needs an agreed purpose, a lawful basis and appropriate safeguards.',
 refs:[
  ['https://webstore.ansi.org/preview-pages/BSI/preview_30485531.pdf#page=2',video+' · BSI preview','The national foreword schedules withdrawal of the 2015 edition for 30 November 2028. Check the edition specified for the job. See sections 5, 11 and 13 for requirements, playback and test planning.'],
  ['https://ico.org.uk/for-organisations/advice-for-small-organisations/getting-started-with-gdpr/data-protection-self-assessment-medium-businesses/cctv-checklist/','ICO · CCTV checklist','Plan the field of view to limit intrusion and check privacy risks.'],
  ['https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/cctv-and-video-surveillance/guidance-on-video-surveillance-including-cctv/how-can-we-comply-with-the-data-protection-principles-when-using-surveillance-systems/','ICO · Video surveillance principles','Purpose, data minimisation, image quality, storage and retention. Check current regulator guidance.']
 ],
 steps:[
  {
   tab:'Brief',title:'What must the gate camera prove?',
   tutor:'Two identical vans arrive at the east gate. The depot wants to read the yellow fleet number as each van crosses the line, even after dark. Compare the yard camera with the gate camera.',
   reference:video+' · Section 5',
   takeaway:'An operational requirement puts a task in a place and specifies the conditions. The depot needs readable numbers on recorded video at the gate, day and night.',
   picture:'depotTask',views:['Yard camera','Gate camera'],art:[yard(false),yard(true)],
   captions:['The yard camera shows the approach. The number board occupies a small part of the picture.','The gate camera gives the board more space. The number is twenty seven in this daylight example.'],
   ask:'Which instruction gives the installer a clear result to test?',
   answers:[
    ['Show the widest possible view of the yard','A wide view shows where the van goes. The fleet number could still be too small to read.'],
    ['Read the fleet number on gate recordings by day and night','That gives us a target, a location and two lighting conditions. We can now plan a playback test.'],
    ['Fit a higher resolution camera at the gate','Resolution is one specification. It leaves out the size of the number in the picture and the light on it.']
   ],correct:1,
   tip:'Name the detail, the place and the conditions before choosing a camera.',
   plan:{
    intro:[['gate','east gate'],['board','yellow fleet number'],['line','crosses the line'],['first','yard camera'],['second','gate camera.']],
    views:[[['camera','yard camera'],['board','number board']],[['camera','gate camera'],['board','the board']]],
    replies:[[['first','wide view'],['board','fleet number']],[['board','a target'],['gate','a location'],['reply','lighting conditions']],[['board','size of the number']]],
    hint:[['board','the detail'],['gate','the place'],['tabs','choosing a camera']]
   }
  },
  {
   tab:'Privacy',title:'What slipped into the frame?',
   tutor:'Look past the van. That bright window belongs to the house next door. The depot only needs the number at the gate. A privacy mask can cover an area of the picture.',
   reference:video+' · ICO guidance on data minimisation',
   takeaway:'Limit the scene to what the purpose needs. Where reframing is impractical, check that any agreed mask protects the relevant live, recorded and exported views.',
   picture:'depotPrivacy',views:['Original view','Privacy mask'],art:[framing(false),framing(true)],
   captions:['The gate and the neighbouring window are both in shot.','The black mask covers the window. The yellow board is still visible.'],
   ask:'The window serves no part of the brief. What should the team do?',
   answers:[
    ['Keep the full view because the depot has signs','A sign explains surveillance. The window is still an unnecessary intrusion.'],
    ['Cover the whole gate in the recorded picture','That would also hide the number the depot needs to see.'],
    ['Exclude the window and verify the gate detail still works','Yes. Check the protected area and the number together, including on playback.']
   ],correct:2,
   tip:'Keep the target in, keep private areas out, then check the recording.',
   plan:{
    intro:[['board','van.'],['window','bright window'],['boundary','next door'],['board','the number'],['gate','the gate'],['second','privacy mask']],
    views:[[['gate','The gate'],['window','neighbouring window']],[['window','black mask'],['board','yellow board']]],
    replies:[[['window','The window']],[['board','the number']],[['window','protected area'],['board','the number']]],
    hint:[['board','the target'],['window','private areas'],['second','the recording']]
   }
  },
  {
   tab:'Replay',title:'Would you bet on those digits?',
   tutor:'Here are two saved clips from the gate. The afternoon recording shows the digits clearly. Now open the night recording. Glare washes out the board, even though you can still see a van.',
   reference:video+' · Sections 11 and 13',
   takeaway:'Use the agreed test plan to assess recorded detail under representative conditions. A clear live picture alone leaves playback quality untested.',
   picture:'depotReplay',views:['Day recording','Night recording'],art:[recording(false),recording(true)],
   captions:['At two in the afternoon, the recording shows twenty seven.','At ten at night, the recorded board is almost white. The digits are hard to distinguish.'],
   ask:'What do these two samples establish?',
   answers:[
    ['The day sample works. Record the night issue and arrange a retest.','Right. The night sample misses the agreed detail. Keep the time and camera reference with the finding.'],
    ['The camera passes because both clips show a vehicle','You can spot the van, but can you read the board after dark? That is the agreed task.'],
    ['The night camera has stopped recording','The replay bar shows a recorded clip. The missing detail is in the picture itself.']
   ],correct:0,
   tip:'Play it back at the hardest time of day and check the exact detail requested.',
   plan:{
    intro:[['mode','saved clips'],['clock','afternoon'],['board','the digits'],['second','night recording'],['second','Glare']],
    views:[[['clock','two in the afternoon'],['board','twenty seven']],[['clock','ten at night'],['board','recorded board']]],
    replies:[[['second/board','night sample'],['clock','the time']],[['second/board','the board']],[['track','replay bar'],['board','missing detail']]],
    hint:[['mode','Play it back'],['second','hardest time'],['second/board','exact detail']]
   }
  },
  {
   tab:'Records',title:'How much footage should stay?',
   tutor:'The recorder could store thirty days. The depot has documented a seven-day period for routine delivery queries. The night issue is still open. Read both sheets before handing over.',
   reference:video+' · ICO guidance on storage limitation',
   takeaway:'The organisation must justify the retention period for its purpose. UK data protection law sets no universal CCTV period. Specific incidents can justify preserving selected clips longer.',
   picture:'depotPolicy',views:['Disk estimate','Depot policy'],art:[storage(false),storage(true)],
   captions:['Thirty days is an estimate based on storage space.','Seven days is this depot’s documented period for routine delivery queries.'],
   ask:'Which handover note fits both the policy and the outstanding work?',
   answers:[
    ['Keep thirty days by default and record the night issue','The disk estimate tells us what fits. Check the period the depot has justified.'],
    ['Verify routine retention against seven days and log the night retest','Exactly. Record the depot’s own period and keep the night retest open until there is evidence.'],
    ['Set seven days as a legal minimum on every job','Seven days belongs to this depot. Another organisation must justify its own period.']
   ],correct:1,
   tip:'Capacity tells you what fits. Purpose tells you what to keep.',
   plan:{
    intro:[['source','recorder'],['period','thirty days'],['second','depot'],['second','seven-day'],['copy','night issue'],['tabs','both sheets']],
    views:[[['period','Thirty days'],['basis','storage space']],[['period','Seven days'],['basis','delivery queries']]],
    replies:[[['basis/first','disk estimate'],['second/period','the period']],[['second/period','own period'],['reply','night retest']],[['second/period','Seven days'],['second/source','this depot']]],
    hint:[['basis/first','Capacity'],['second/basis','Purpose']]
   }
  }
 ],
 exam:[
  {step:0,ask:'A school needs evidence of deliveries at a side entrance. Which brief is testable?',choices:['Show the largest possible area around the school','Install a modern camera above the side door','Show parcel labels on side door replay throughout delivery hours'],correct:2,why:'The label, location, playback and hours define what the team can check.'},
  {step:1,ask:'A loading bay camera also shows a private garden. The garden is outside the agreed purpose. Which change best addresses this?',choices:['Restrict the view and recheck the loading bay','Add a larger CCTV notice by the road','Keep fewer days of the same wide footage'],correct:0,why:'Minimisation starts with what the camera captures. Recheck that the required view still works.'},
  {step:2,ask:'The live view shows pallet codes at dawn, but the customer needs to read them later. Which evidence is missing?',choices:['A midday screenshot from the live screen','A replay of the dawn test showing legible codes','A photograph of the recorder model'],correct:1,why:'The task involves recorded detail in dawn light. Check the actual playback.'},
  {step:3,ask:'A shop doubles its disk space. What should determine routine retention?',choices:['The new number of days the disk will hold','The longest period used by another shop','The documented period necessary for this shop’s purpose'],correct:2,why:'Storage capacity alone gives no reason to keep personal data for longer.'},
  {step:0,ask:'Which document helps plan a video surveillance test against the customer’s operational requirements?',choices:[video,confirmation,scheme],correct:0,why:'Part 4 gives video surveillance application guidance. The other two concern intruder and hold-up alarms.'}
 ]
};

function grade(quote){
 return box(22,9,276,130,'#f7f2de',10)+
  badge('sheet',37,20,quote?119:154,quote?'DRAFT QUOTE':'INSURER LETTER',quote?gold:mint)+
  '<path d="M210 24h58m-58 11h37M38 54h244" stroke="#bbc5c8" stroke-width="3"/>'+
  part('scope',label(160,79,quote?'Proposed intruder system':'Required intruder system',ink,15))+
  part('grade',label(160,116,quote?'Grade 2':'Grade 3','#145c5c',28));
}
function specification(site){
 return box(9,10,302,128,'#20374f',10)+
  (site?
    '<path d="M32 123V56L69 25L106 56V123Z" fill="#375875" stroke="#adc8ce" stroke-width="3"/><path d="M24 56L69 18L114 56" stroke="#f1c783" stroke-width="6" fill="none"/>'+
      box(50,72,38,51,ink,1)+box(54,77,30,13,'#90e5d0',1)+label(69,111,'HQ',white,13):
    box(28,23,82,102,'#c7d5dc',9)+box(38,33,62,25,ink,3)+label(69,50,'CTRL',mint,12)+
      Array.from({length:12},(_,n)=>box(40+n%3*21,67+Math.floor(n/3)*13,16,9,'#495f76',2)).join(''))+
  badge('sheet',129,21,166,site?'SITE BRIEF':'PANEL DATA',white)+
  badge('security',129,55,166,'Security grade 3',mint)+
  badge('environment',129,89,166,site?'Environment III':'Environment II',gold);
}
function receipt(remote){
 return box(10,9,300,130,'#20374f',10)+
  part('local',box(24,19,90,42,remote?'#496079':mint)+label(69,45,'Panel',remote?white:ink,15))+
  part('path','<path d="M125 40h66m-11-10 11 10-11 10" fill="none" stroke="#ffda77" stroke-width="4" stroke-linecap="round"/>')+
  part('remote',box(206,19,90,42,remote?mint:'#496079')+label(251,45,'ARC',remote?ink:white,15))+
  box(22,72,276,56,'#091a27',7)+
  badge('time',30,88,57,'10:24',gold)+
  part('event',label(187,96,'Workshop · Alarm',white,15))+
  part('result',label(187,116,remote?'Test signal received':'Test event logged',mint,13));
}
function response(detailed){
 return box(12,9,296,130,'#20374f',11)+badge('file',24,20,141,detailed?'STATUS LOG':'SIGNAL LOG',white)+
  badge('time',224,20,71,'10:24',gold)+
  part('event',label(160,72,'Workshop · Alarm',white,17))+
  part('outcome',box(28,89,264,36,detailed?'#ffe1a4':mint)+label(160,113,detailed?'Unconfirmed':'Signal received',ink,17));
}
const intruder={
 title:'Intruder and hold-up alarms',site:'Pennine Cycle Works',
 scope:'Read fictional records only. Never trigger an alarm or change a live system for this exercise. Refer discrepancies to the responsible designer or monitoring provider.',
 refs:[
  [bsi+'scheme-for-the-application-of-european-standards-for-intrusion-and-hold-up-alarm-systems-1',scheme+' · UK application scheme','Brings together the relevant standards for intrusion and hold-up systems.'],
  [bsi+'alarm-systems-intrusion-and-hold-up-systems-system-requirements',system+' · System requirements','System requirements for wired and wireless installations.'],
  [bsi+'alarm-systems-intrusion-and-hold-up-systems-control-and-indicating-equipment-2',panel+' · Control and indicating equipment','Published in March 2026. Covers four security grades and four environmental classes.'],
  [bsi+'alarm-systems-alarm-transmission-systems-and-equipment-general-requirements-for-alarm-transmission-systems',link+' · Transmission','Transmission between the premises and the receiving centre.'],
  [bsi+'design-installation-and-configuration-of-intruder-and-hold-up-alarm-systems-designed-to-generate-confirmed-alarm-conditions-code-of-practice',confirmation+' · Alarm confirmation','Confirmed alarm design where signals go to a receiving centre and police response is required.'],
  [bsi+'processing-of-alarm-signals-by-an-alarm-receiving-centre-code-of-practice',centre+' · Signal processing','How alarm receiving centres handle incoming signals.'],
  ['https://www.nsi.org.uk/your-workplace/more-about-security-systems/','NSI · Workplace security','Risk assessment, grading and insurer requirements.']
 ],
 steps:[
  {
   tab:'Grade',title:'Which grade was agreed?',
   tutor:'The workshop now stores expensive electric bikes. Its insurer has specified grade three for the intruder system. The draft quote is still on file. Compare the two documents before anyone orders equipment.',
   reference:scheme+' · '+system,
   takeaway:'PD 6662 brings the UK scheme together. Part 1 of BS EN 50131 covers system requirements. Check the risk assessment and any insurer conditions against the proposed design.',
   picture:'alarmGrade',views:['Insurer letter','Draft quote'],art:[grade(false),grade(true)],
   captions:['The insurer letter specifies grade three for the workshop system.','The quote proposes grade two for that same system.'],
   ask:'What would you send back to the designer?',
   answers:[
    ['A request to change the draft to grade three without a design review','Changing the wording alone leaves the proposed system unchecked. Ask for a design review.'],
    ['A note accepting grade two because it is a small workshop','Floor area alone cannot settle a security grade. Recheck the insurer letter and the current risk.'],
    ['The grade mismatch, with a request to review the design and insurer terms','Yes. Both documents refer to the whole system. Resolve the conflict before accepting the quote.']
   ],correct:2,
   tip:'Read the risk, the insurer’s terms and the design side by side.',
   plan:{
    intro:[['sheet','insurer'],['grade','grade three'],['scope','intruder system'],['second','draft quote'],['tabs','two documents']],
    views:[[['sheet','insurer letter'],['grade','grade three'],['scope','workshop system']],[['sheet','quote'],['grade','grade two'],['scope','same system']]],
    replies:[[['second/scope','proposed system'],['reply','design review']],[['grade','security grade'],['first','insurer letter']],[['tabs','Both documents'],['scope','whole system'],['second','quote']]],
    hint:[['first','insurer’s terms'],['second','the design'],['tabs','side by side']]
   }
  },
  {
   tab:'Panel',title:'Why are there two ratings?',
   tutor:'The revised design calls for a grade three panel. The panel data also lists environmental class two. The security grade describes security performance. The class describes the conditions the equipment is built to withstand. Check the site brief.',
   reference:panel+' · Control and indicating equipment',
   takeaway:'Security grade and environmental class are separate checks. Compare both against the design for that particular location. A panel marking alone cannot establish the grade of the installation.',
   picture:'alarmPanel',views:['Panel data','Site brief'],art:[specification(false),specification(true)],
   captions:['The panel is marked security grade three and environmental class two.','The brief requires security grade three and environmental class three at this location.'],
   ask:'What needs review for this panel at the proposed location?',
   answers:[
    ['The environmental class differs from the brief','Exactly. Security grade three matches. The panel lists class two where the design specifies class three.'],
    ['The security grade is too low','Read the security row on both sheets. Both say grade three. Now compare the environmental row.'],
    ['Neither rating, because grade three covers both','The security grade and the environmental class describe different things. One cannot stand in for the other.']
   ],correct:0,
   tip:'Grade for security. Class for conditions. Check both at the actual location.',
   plan:{
    intro:[['security','grade three panel'],['sheet','panel data'],['environment','environmental class two'],['security','The security grade'],['environment','The class'],['second','site brief']],
    views:[[['security','security grade three'],['environment','environmental class two']],[['sheet','brief'],['security','security grade three'],['environment','environmental class three']]],
    replies:[[['security','Security grade three'],['environment/first','class two'],['second/environment','class three']],[['security','security row'],['tabs','both sheets'],['environment','environmental row']],[['security','security grade'],['environment','environmental class']]],
    hint:[['security','Grade'],['environment','Class'],['second','actual location']]
   }
  },
  {
   tab:'Signal',title:'Did it reach the other end?',
   tutor:'Later, the team reviews an authorised test. The panel logged a workshop alarm at ten twenty four. The arrow represents the transmission path to the alarm receiving centre, often called the ARC. Compare the two logs.',
   reference:link+' · Alarm transmission',
   takeaway:'Part 1 covers the transmission system between the premises and the alarm receiving centre. Match the site, event and time at both ends. One receipt only supports the event tested.',
   picture:'alarmReceipt',views:['Panel log','ARC log'],art:[receipt(false),receipt(true)],
   captions:['The panel records the workshop alarm at ten twenty four. This is the local entry.','The receiving centre records the same workshop alarm at ten twenty four as a test signal received.'],
   ask:'What is the strongest evidence that this test signal arrived?',
   answers:[
    ['The event on the panel alone','The local log is the starting point. Look at the receiving centre’s record for evidence of arrival.'],
    ['The matching event and time in the receiving centre log','Correct. The receiving centre logged the workshop event at the matching time. That supports receipt of this signal only.'],
    ['A different event from another site at the same time','A time match alone could identify the wrong event. Check the site and message as well.']
   ],correct:1,
   tip:'Follow one signal from panel to centre. Match the place, the message and the time.',
   plan:{
    intro:[['local','panel logged'],['event','workshop alarm'],['time','ten twenty four'],['path','arrow'],['remote','alarm receiving centre'],['tabs','two logs']],
    views:[[['local','panel'],['event','workshop alarm'],['time','ten twenty four'],['result','local entry']],[['remote','receiving centre'],['event','workshop alarm'],['time','ten twenty four'],['result','test signal received']]],
    replies:[[['local','local log'],['second/result','receiving centre’s record']],[['remote','receiving centre'],['event','workshop event'],['time','matching time'],['second/result','receipt']],[['time','time match'],['event','site and message']]],
    hint:[['path','one signal'],['local','panel'],['remote','centre'],['event','the place'],['time','the time']]
   }
  },
  {
   tab:'Status',title:'Received or confirmed?',
   tutor:'The manager points to the words signal received. This site has a confirmed alarm arrangement for police response. Receiving the signal and confirming the alarm are separate decisions. Open the status log for the same test.',
   reference:confirmation+' · '+centre,
   takeaway:'BS 8243 addresses systems designed to generate confirmed alarm conditions for police response. BS 9518 covers signal handling at the centre. Use the agreed procedure to interpret the status.',
   picture:'alarmStatus',views:['Signal log','Status log'],art:[response(false),response(true)],
   captions:['The signal log records receipt of the workshop alarm at ten twenty four.','The status log marks that workshop event as unconfirmed. This was a test.'],
   ask:'Which note belongs on the handover sheet?',
   answers:[
    ['Confirmed alarm because a signal arrived','Receipt shows a message arrived. The status log is where the confirmation decision appears.'],
    ['Transmission failed because the status is unconfirmed','The signal log records receipt. An unconfirmed event can still reach the centre.'],
    ['Workshop test received at ten twenty four. Status unconfirmed.','Yes. You recorded the time, the receipt and the status without claiming that police attended.']
   ],correct:2,
   tip:'Received means it arrived. Read the confirmation status separately.',
   plan:{
    intro:[['outcome','signal received'],['first','Receiving the signal'],['second','confirming the alarm'],['second','status log']],
    views:[[['file','signal log'],['outcome','receipt'],['event','workshop alarm'],['time','ten twenty four']],[['file','status log'],['event','workshop event'],['outcome','unconfirmed']]],
    replies:[[['outcome/first','Receipt'],['second/outcome','status log']],[['first','signal log'],['outcome/first','receipt'],['second/outcome','unconfirmed']],[['time','the time'],['outcome/first','the receipt'],['second/outcome','the status']]],
    hint:[['outcome/first','Received'],['second/outcome','confirmation status']]
   }
  }
 ],
 exam:[
  {step:0,ask:'A surveyor needs the UK scheme that brings the intruder and hold-up standards together. Which document fits?',choices:[link,scheme,confirmation],correct:1,why:'PD 6662 brings the standards together. The other documents focus on transmission and confirmation.'},
  {step:1,ask:'A proposal specifies environmental class two. A replacement panel is marked security grade two. Which detail is still missing?',choices:['The panel’s declared environmental class','The grade printed on the original quotation','The monitoring account reference'],correct:0,why:'Matching numbers across different ratings do not establish environmental suitability.'},
  {step:2,ask:'At a second workshop, the panel logged a test at noon. The centre log at noon names a different account. Which conclusion is justified?',choices:['Both sites must have sent the same signal','The second workshop has a proven transmission fault','Receipt for the second workshop still needs checking'],correct:2,why:'The time matches but the account does not. Investigate the discrepancy before concluding what happened.'},
  {step:3,ask:'A manager asks which reference covers the design of a system intended to generate confirmed alarm conditions for police response. Which fits?',choices:[confirmation,centre,panel],correct:0,why:'BS 8243 deals with the design and configuration for confirmation. BS 9518 covers handling at the centre.'},
  {step:3,ask:'A service report shows an alarm was received. The confirmation field is blank. What should you record?',choices:['The alarm was confirmed','Receipt is evidenced. Check the status with the centre.','The alarm was definitely unconfirmed'],correct:1,why:'A missing field leaves the status unknown. Check the corresponding centre record and agreed procedure.'}
 ]
};

export const securityCourses={cctv,intruder};
