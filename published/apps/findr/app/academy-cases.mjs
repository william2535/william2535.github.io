// Unscored evidence exercises. Each site, time and reading is fictional.
// The cards never read or write panel state. These are fresh examples, kept
// separate from assessed tasks and their answer keys.
const catalogue=new Map();
const yes=(label,detail,feedback)=>({label,detail,feedback,match:true});
const no=(label,detail,feedback)=>({label,detail,feedback,match:false});
function scene(brief,question,takeaway,...cards){
 const correct=cards.findIndex(card=>card.match);
 if(correct<0||cards.filter(card=>card.match).length!==1)throw Error('Check the evidence for '+question);
 const options=cards.map(({label,detail,feedback})=>({label,detail,feedback}));
 return {brief,question,options,correct,takeaway};
}
// A retained revision can have a different practical under the same lesson ID.
// A case stays with that revision until its saved session is finished.
function site(id,trainerId,name,lessons,{version=1,earlier}={}){
 catalogue.set(id,{trainerId,name,version,editions:earlier?[{...lessons,...earlier},lessons]:[lessons]});
}
export function caseFor(course,lesson){
 if(!course||course.authorSupplied||course.libraryPackId)return null;
 const data=catalogue.get(course.id);
 if(!data||course.trainerId!==data.trainerId||course.version!==data.version)return null;
 const id=typeof lesson==='string'?lesson:lesson?.id;
 const revision=course.contentRevision??1;
 if(!id||id===course.finalCheck?.id||!Number.isInteger(revision))return null;
 const entries=data.editions[revision-1];
 if(!entries||!Object.hasOwn(entries,id))return null;
 const item=entries[id];
 return {site:data.name,...item,options:item.options.map(option=>({...option}))};
}

site('cast-zfp','c-tec-cast-zfp','Pennine Print Works',{
 'active-point':scene(
  'The printer says the trouble is at the binding bench in Zone 6. There are two benches in that zone. Look for the one we can still see in Faults.',
  'Which card belongs with this call?',
  'Match the label and the active list before copying an address.',
  no('Faults · Loop 1 / 041','Zone 6 · Cutting bench','You’ve got the zone. The cutting bench has its own point, a few metres from the one we want.'),
  no('Event Log · Loop 1 / 044','Binding bench · Yesterday, 17:42','The location matches. That timestamp takes us back to yesterday’s visit.'),
  yes('Faults · Loop 1 / 044','Zone 6 · Binding bench','That ties the report to both the right bench and a fault the panel is still displaying.')),
 'event-history':scene(
  'The shift lead remembers the loading bay fault just before a fire drill. You want both entries in one view so you can compare their times.',
  'Which saved view gives you that sequence?',
  'For a timeline with several event types, start wide and narrow it later.',
  yes('Event Log','11:04 Drill alarm · 11:02 Bay fault','There they are, two minutes apart. Read from the lower time to the higher one to tell the story in order.'),
  no('Alarm Log','11:04 Drill alarm · 08:16 Office alarm','The drill is there. This narrower list leaves out the fault you wanted to compare.')),
 'read-only-report':scene(
  'A support note says “voltage recorded”. Someone has cropped the headings off the pictures. We need the one that also tells us about the loop isolators.',
  'Which picture would you put back in the note?',
  'A value in volts can turn up on several pages. Keep its heading in the picture.',
  no('Supply readings','Battery connected · Supply present','This tells us about the supply. There’s no isolator information here.'),
  yes('Loop 2','35.8 V · Isolator state shown','That gives the exact loop, its sample voltage and the companion field support asked for.'))
});

site('mxpro5-mx5404','mxpro5','Ribble Costume Store',{
 'fault-point':scene(
  'Two rooms have almost the same name. In our practice visit only Costume Store East, Zone 0046, was included. The detector responded and we’ve just finished.',
  'Which note backs up the whole exercise?',
  'Make a second check of the saved list after a test. It catches a surprisingly easy mistake.',
  no('Store West · 0045','Response seen · Test count now zero','You spotted the zero count. Look at the room again. The observed response was in the other store.'),
  yes('Store East · 0046','Response seen · Reopened list shows zero on test','You can trace both the response and the end state to this visit. The room and number agree.'),
  no('Store East · 0046','Response seen · Returned to menu','The right device responded. We still need to see what the zone list says after leaving the test.')),
 history:scene(
  'The pattern room is on Loop 2 at address 055. You’re looking at a current fault, then someone hands you a saved fire entry numbered 0055.',
  'Which pair of records describes the same point?',
  'Look for a loop and address on both records. An event number can look very convincing.',
  no('Entry 0055','Pattern room · Loop 1 / 055','The last digits look right, but the loop has changed. Even a shared room name can hide a second point.'),
  yes('Entry 0083','Pattern room · Loop 2 / 055','The full point matches. The different entry number simply identifies this event in history.')),
 'input-report':scene(
  'A heat detector has appeared in the practice loop summary. The job sheet asks whether the spare at Loop 1, address 027 is the one that appeared.',
  'Which record would let you confirm that?',
  'Follow a discovery total through to the individual device record.',
  yes('Device list · Loop 1','027 · Heat detector · Present','That gives the loop, address and expected type for the spare. We can now say which record we saw.'),
  no('Learn summary','One new device · Loop 1','The total is encouraging. It could still refer to another address or device type.'),
  no('Inputs · Costume Store','Optical detector · Enabled','That describes the mode of a different type of detector. Where’s the record for the heat detector?'))
},{earlier:{
 'fault-point':scene(
  'The corridor and dye room share Zone 14. The call sheet says the corridor point belongs to Node 2.',
  'Which fault detail is worth following up?',
  'From a broad zone, narrow down by node and label before reading the address.',
  yes('Node 2 · Corridor','Zone 14 · Loop 1 / 049','The node and room both fit. Keep the loop and address with them for the handover.'),
  no('Node 1 · Corridor','Zone 14 · Loop 1 / 049','The point numbers match across both examples. That first node number is what separates them.')),
 history:scene(
  'You’re comparing two stored fire events from Monday. One colleague has written down a more recent fault instead.',
  'Which note gives both of Monday’s fire times?',
  'A history filter changes what is visible. Check the heading if a record seems to vanish.',
  no('All events · first two','14:10 Fault · 13:50 Fire','That latest fault has taken the place of one of the fire entries you want.'),
  yes('Fire events · Monday','13:50 Fire · 11:14 Fire','Both entries fit the day and category. The earlier one was at 11:14.')),
 'input-report':scene(
  'The sounder and the smoke detector both have “West Store” in their labels. We want the state of the sounder.',
  'Which report belongs on the sounder line?',
  'Room text may be reused. Check whether the selected point is an input or an output.',
  no('Inputs · West Store','Smoke detector · Enabled','That’s the room, but this row belongs to the detector.'),
  yes('Outputs · West Store','Sounder · State shown','Here the room and type both agree. You can record the displayed state separately from any test result.'))
}});

site('cf3000','eaton-cf3000','Hollin Theatre',{
 'active-faults':scene(
  'The stage manager remembers a warning in the fly tower. It’s between two other reports on the touchscreen.',
  'Which row will tell you what is showing there now?',
  'A first and last summary can leave the record you need somewhere in the middle.',
  no('View Log · 14:01','Fly tower · Restore','Good eye for the location. We’re looking at an earlier restoration in this view.'),
  yes('Faults · 2 of 3','Fly tower · Device fault · 14:26','You found the middle row. It belongs to the active list and names the right part of the theatre.'),
  no('Faults · 3 of 3','Stage left · Device fault · 14:31','It’s the latest current fault, but stage left and the fly tower have separate entries.')),
 'log-order':scene(
  'We need the first fault of the morning. The log also holds a test at 07:15 and several later faults. Compare the first rows here.',
  'Which screen puts the earliest fault first?',
  'Choose the record type and the direction separately. One setting can be right while the other is wrong.',
  no('Show All · Oldest','07:15 Test · 07:34 Fault','You’ve got the direction right. The earlier test is still at the top of the combined list.'),
  no('Show Faults · Newest','08:45 Fault · 07:34 Fault','The filter is right. Read the times and you’ll see they run backwards.'),
  yes('Show Faults · Oldest','07:34 Fault · 08:45 Fault','That puts the earliest relevant record on top. The test drops out without losing its place in the full log.')),
 'history-context':scene(
  'The log says a fault restored backstage. The current list still shows a fault in the dressing room. Everyone remembers a single incident.',
  'Which detail explains why both screens can be right?',
  'When a restore looks out of place, compare the point names before building a timeline.',
  yes('Two locations','Restore at props store · Fault in dressing room','Exactly. Both rooms are backstage, but the restored point and the current fault belong to different rooms.'),
  no('Same shift','Both entries after 16:00','Sharing an afternoon doesn’t tell us whether we’re following one point or two.'))
});

site('simplex-4100es-colour','simplex-4100es','Kingsley Arts Centre',{
 'card-report':scene(
  'Both installed cards read Normal. The front display still shows one supervisory indication. The duty manager needs a one-line update.',
  'Which note would you send back in the exercise?',
  'When two views cover different things, report both alongside their headings.',
  no('Cards normal','No outstanding indications','The first half is fair. We’d lose the supervisory count if we copied the second half.'),
  yes('Two cards normal','Main display · SUPV 1','That keeps the scope of each observation clear. A module report and an event count can sit side by side.')),
 'software-report':scene(
  'The support desk knows which controller card is installed. They still need the application revision running on the touchscreen.',
  'Which label goes with their request?',
  'Even when two lines say “display”, read whether they refer to a card or an application.',
  no('Display card','Card Revisions · Sample C','The component sounds familiar, but that row identifies hardware.'),
  no('Panel application','Software Revisions · Sample 3.2','This is a software row for the other application. Look at the first word.'),
  yes('Touchscreen application','Software Revisions · Sample 3.1','You matched the application as well as the type of report. Keep that full line in the note.')),
 'panel-identity':scene(
  'The gallery and studio each have a 4100ES. Both run the same application version. The gallery asset list ends in 804.',
  'Which line ties this visit to the gallery cabinet?',
  'When models and software are identical, use the individual cabinet identifier.',
  yes('Panel Serial Number','Gallery · TRAIN-804','That matches the asset suffix. You could still distinguish these cabinets if their software changed.'),
  no('Software Revisions','Gallery and studio · Sample 5','This line is shared by both cabinets, so it leaves the asset match open.'))
});

site('taktis','kentec-taktis-view-devices','Wren Science Centre',{
 'controller-report':scene(
  'A colleague has copied “online” and a version number into the same box. You need the condition of the controller serving the exhibition hall.',
  'Which picture answers that particular question?',
  'A controller, a service version and a detector can each have their own line.',
  no('Graphical interface','Version TRAIN-8.6','That identifies the interface software. There’s no state for the hall controller here.'),
  yes('Hall controller','System Information · Online','That’s the controller row. We can report its displayed state and leave individual point checks separate.'),
  no('Hall detector','Event Log · 09:43 Fault','It’s in the right hall, but a saved detector event answers a different question.')),
 'event-detail':scene(
  'The call sheet gives the east stair smoke at 16:32:14. There were two reports within the same minute, both in the same zone.',
  'Which event detail would you attach?',
  'Seconds matter when several points report close together.',
  yes('East stair · Smoke','16:32:14 · Loop 1 / 072','The seconds and the device description agree. Take the loop reference with the time.'),
  no('West stair · Smoke','16:32:41 · Loop 1 / 027','It’s easy to swap 14 and 41. That small change puts you on the other staircase.')),
 'system-info':scene(
  'Someone has cropped three screenshots from System Information. We need the firmware on the second board, labelled B on the report.',
  'Which line should stay with that photograph?',
  'If several boards are listed, keep the letter beside the revision when you crop a screenshot.',
  no('System Board A','Firmware · TRAIN-4.6','You found the firmware page. Move down one board before copying the value.'),
  yes('System Board B','Firmware · TRAIN-4.3','That’s the matching label. The letters matter even when the version strings are very similar.'),
  no('Alarm counter','Total · 43','The same two digits appear here by chance. This is a count on another page.'))
});

site('sentri-one','gent-sentri-one','Hazel Bookbindery',{
 'active-faults':scene(
  'In the simulator you’ve just finished the detector exercise. You saw Test NO while editing the packing room zone, then made one more keypress.',
  'Which sequence proves the change was kept?',
  'Check the saved value after leaving an edit. A choice still on the form may only be a draft.',
  no('Quit, then reopen','Packing room · Test YES','The edit disappeared when you left it. It’s the reopened value that tells the story.'),
  yes('Save, then reopen','Packing room · Test NO','You’ve got the same room and the saved value together. That catches a surprisingly easy slip.')),
 'historic-pair':scene(
  'An earlier entry says Device 021 was lost on Loop 01 in the bindery. We’ve got three later records. Take your time with the digits.',
  'Which one completes the pair?',
  'Read the identity and the event type. Either can change between neighbouring entries.',
  no('Loop 01 · Device 012','Bindery · Cleared at 12:08','The room agrees. Read those last two digits again. They’ve changed places.'),
  no('Loop 01 · Device 021','Bindery · Lost again at 12:09','You found the right point, but this line repeats the loss. Look for the change of condition.'),
  yes('Loop 01 · Device 021','Bindery · Cleared at 12:12','The loop, the point and the event type line up. That’s the matching clearance.')),
 'present-vs-past':scene(
  'You’ve switched to the second exercise. Its saved test setting is NO. A screenshot from the previous room is sitting beside it.',
  'Which pair of notes belongs to the same zone?',
  'When your practice location changes, check the zone at both ends of the exercise.',
  yes('Finishing room · Zone 4','Response in 4 · Saved NO in 4','Both pieces of evidence follow the same zone through the exercise.'),
  no('Finishing room · Zone 4','Response in 4 · Saved NO in 1','That older screenshot proves something about Zone 1. We’re missing the closing view for Zone 4.'))
},{earlier:{
 'active-faults':scene(
  'A device in the paper store has stopped reporting in our exercise. The current list contains two entries.',
  'Which view gives the detail for the paper store?',
  'Browse each current record. A count alone says little about the second location.',
  yes('Active Faults · 2 of 2','Paper store · Device 032 lost','The heading and the room both match. You can now place the report against a named device.'),
  no('Historic · 2 of 2','Paper store · Device 032 cleared','The device matches but this is a stored clearance. Check which list has two rows.')),
 'present-vs-past':scene(
  'The active list is empty on a fresh sample. A colleague remembers seeing a record from the wrapping room yesterday.',
  'Which screenshot could support that memory?',
  'An empty current list and a saved earlier event can both be accurate.',
  no('Active Fault Events','Today · No current faults','That tells us what’s visible today. There’s no entry here for yesterday’s room.'),
  yes('Historic','Yesterday · Wrapping room · Device lost','That’s evidence for the earlier report. It makes sense alongside a quiet display today.'))
}});

site('main-ctec-cfp','main:ctec-cfp','Larkspur Pottery',{
 'lamp-check':scene(
  'You’ve got a short video of the CFP. All the indicators come on together during the check. Afterwards only the green supply lamp stays on.',
  'Which caption belongs under the middle frame?',
  'Before interpreting a still picture, ask what the person at the panel was doing.',
  no('All zones reporting','Every indicator lit at once','That picture came from the middle of the lamp check. It can’t tell us which zones were reporting beforehand.'),
  yes('Lamp check in progress','Indicators lit while the control was held','You used the frames on either side to put the bright one in context. That’s a useful observation about the lights.')),
 'zone-indication':scene(
  'There’s a flashing yellow lamp under the glaze room label in both photographs. One picture was taken during a zone test. The other records a fault.',
  'Which picture belongs in the test notes?',
  'Keep the companion indicator in shot when a single lamp has more than one meaning.',
  yes('Glaze room · Yellow flashing','Test light also showing','The shared zone light gains its meaning from the Test indication alongside it.'),
  no('Glaze room · Yellow flashing','General Fault also showing','Look beyond the room label. General Fault changes how we read the same flashing zone lamp.')),
 'specific-fault':scene(
  'The office has filed both of yesterday’s photographs as supply faults because both show a green supply light and a general warning.',
  'Which photograph has ended up in the wrong folder?',
  'Use the most specific indicator in the photograph to classify the report.',
  no('Photograph 1','Supply Present · Power Supply Fault','This one belongs in the supply folder. The green light and a supply warning can appear together.'),
  yes('Photograph 2','Supply Present · Sounder Status flashing','That flashing sounder indication points to the other category. We can correct the folder without guessing which component failed.'))
});

site('main-kentec-sigma-cp','main:kentec-sigma-cp','Moor End Joinery',{
 'lamp-check':scene(
  'The apprentice watched a lamp check from the front of the Sigma. Nobody was in the workshop to observe the sounders.',
  'Which box can the apprentice honestly complete?',
  'A witness can describe the part of a test they actually observed.',
  yes('Front indicators','Observed lighting during the check','That’s what the apprentice saw. The note even says when the lamps were observed.'),
  no('Workshop sounders','Operation confirmed during lamp check','Where was the observer for this one? Watching panel lights leaves the sounder question unanswered.')),
 'zone-indication':scene(
  'The zone chart puts the saw room in Zone 5. A photo shows General Fault and the numbered Zone 5 fault lamp. There’s no further evidence yet.',
  'Which entry would help the next engineer start in the right place?',
  'A zone name can get you to a room. It takes more evidence to name a failed component.',
  no('Saw room wiring','Cable break behind the extraction fan','The photo gets us to the room. There’s nothing in those two lamps that singles out that cable.'),
  no('Saw room detector','Head removed from the first base','Removal is one possible explanation. The numbered lamp can’t tell us which base, or even that a head was removed.'),
  yes('Zone 5 · Saw room','General Fault and Zone Fault lit','The indicator and the chart agree. You’ve narrowed the search without turning a possibility into a diagnosis.')),
 'specific-fault':scene(
  'These two maintenance photos were taken a week apart. Both include General Fault. The second job concerned a sounder circuit.',
  'Which photo would you label as the second visit?',
  'The common warning gets your attention. The second indicator tells you which circuit category to report.',
  no('Photo with power warning','General Fault · Supply fault indicator','This records the supply category. A shared General Fault lamp makes the pictures look more alike than they are.'),
  yes('Photo with sounder warning','General Fault · Sounder Fault','The specific lamp fits the job description. We still can’t say which individual sounders were affected.'))
});

site('main-gent-nano','main:gent-nano','Copper Lane Studios',{
 'current-fault':scene(
  'The studio manager points to one fault on the Nano. An old job sheet mentions a battery problem. Let’s check what the display actually says today.',
  'Which record would you read back to the manager?',
  'Report the current message first. Use an old repair note as background.',
  no('Service notes · March','Standby battery replaced','That tells us about a past visit. It gives no reading for the warning on screen today.'),
  yes('Active Fault Log','Count 1 · Mains supply failed','The count and message come from the current report. Quoting those words avoids guessing why the supply failed.')),
 'historic-event':scene(
  'The gallery opened at 09:00. A device was disabled just before opening. The newest Historic entry is a later event at 09:24.',
  'Which row fits the time the caretaker remembers?',
  'Use the timestamp to choose an event. The number beside it only places it in the list.',
  yes('Historic · Entry 3','08:52 · Gallery device disabled','Eight minutes before opening fits the account. Larger entry numbers take us further back on this screen.'),
  no('Historic · Entry 1','09:24 · Gallery device disabled','The wording looks right, but the gallery had already opened by then.'),
  no('Historic · Entry 2','09:02 · Gallery device restored','Close in time, but it came after opening and describes a different change.')),
 'loop-report':scene(
  'A fresh training loop has devices at addresses 1, 2, 5 and 8. You need to complete the count and last-address fields on a loop report.',
  'Which pair would you expect to see?',
  'A gap in the numbering is enough to separate the highest address from the device count.',
  no('Total 8','Last address 8','Eight is the last position. Count the four listed devices with me. Some numbers are skipped.'),
  yes('Total 4','Last address 8','Four devices occupy those four positions. The final one uses address 8, so the two fields can differ.'),
  no('Total 4','Last address 4','The count is spot on. Read the actual address of the fourth device to complete the line.'))
});

site('main-ctec-xfp','main:ctec-xfp','Westmere Textiles',{
 'fault-point':scene(
  'There’s a device missing at L2 D17 in this exercise. The two production floors use the same device numbers on different loops.',
  'Which record matches all of the short reference?',
  'Always expand the letters before comparing nearly identical point numbers.',
  no('Spinning floor','Loop 1 · Device 17','The device number fits. The first digit in L2 D17 sends us to the other loop.'),
  yes('Weaving floor','Loop 2 · Device 17','You kept the loop and device together. That locates the reported point on this fictional list.'),
  no('Dye store','Loop 2 · Device 71','You’re on the right loop. Read the last two digits in order before you pick the row.')),
 'stored-history':scene(
  'The shift supervisor recalls a fault at 06:00. The display is quiet now. The most recent saved entry is a restore at 06:05.',
  'Which evidence would let you check the original report?',
  'When the latest entry describes the end of a sequence, look back for its beginning.',
  yes('Previous saved entry','06:00 · Machine room fault','That’s the earlier event the supervisor remembers. Match the room as well as the time when you compare it with the restore.'),
  no('Latest saved entry','06:05 · Machine room restore','The right room is here. This line only gives the later change, so we still need the earlier record.')),
 'alarm-counter':scene(
  'At the end of a practice visit the alarm counter has the same value as it did at the start. A device fault has appeared since then.',
  'Which handover note can account for both observations?',
  'A counter can stay still while something outside its category changes.',
  no('No changes during visit','Alarm total unchanged','The total covers alarms. We’d lose the new fault if we used it to describe everything that happened.'),
  yes('Counter unchanged','New device fault seen separately','That’s a fair account of both screens. The fault belongs to a different category from the tally.'))
});

site('main-fike-twinflex','main:fike-twinflex','Whittle Park Pavilion',{
 'current-zone':scene(
  'The screen says “Zone 3 EOL missing”. The club secretary asks which part of the building that covers. Your chart lists Zone 3 as changing rooms.',
  'Which note could you defend from those two clues?',
  'Use the zone chart to add context. Leave exact fault locations open until there’s evidence.',
  yes('Changing rooms','Zone 3 · EOL missing','That combines the chart and the panel wording. Another engineer can identify the area without assuming where the break is.'),
  no('Changing rooms','Last detector beside showers has failed','We know the area. The display hasn’t singled out a detector or shown us its physical condition.')),
 'event-filter':scene(
  'You’ve been given three exports from a mock visit. The request is for the panel start on Saturday, with the rest of the fault traffic out of sight.',
  'Which extract should you attach?',
  'A narrower view is handy when you know which part of the system generated the event.',
  no('Fault Logs','Saturday · Zone 3 fault','The day agrees. A zone fault is a different record from a panel start.'),
  no('All Event Logs','Saturday · Start, fault and restore','You found the start, but this extract still carries the extra fault records the caller wanted left out.'),
  yes('Panel Event Logs','Saturday · Panel start','That gives the requested event without the unrelated zone history. It’s still a stored event.')),
 'software-report':scene(
  'The support form asks for two things, the model and the operating software. One number comes from the guide cover and one comes from the practice panel.',
  'Which pair belongs in the form?',
  'Photograph the report heading with its value so a guide edition can’t creep into the version field.',
  no('TWINFLEXpro²','Guide issue 9 · Document cover','The cover identifies a publication. We need a reading from the panel’s software view.'),
  yes('TWINFLEXpro²','Software Version · PRACTICE B','That’s the model and the sample software label from the correct report.'))
});

site('main-minerva-mx','main:minerva-mx','Rowan College Annexe',{
 'current-point-fault':scene(
  'Two lecture rooms have the same point number on different loops. The note from reception says “loop B, point seven, current fault”.',
  'Which line would you put on the call sheet?',
  'One letter can move you to another loop. Copy it with the digits.',
  no('View Faults · A007','Lecture room west · Current fault','The point number agrees. The letter at the start takes us to Loop A.'),
  yes('View Faults · B007','Lecture room east · Current fault','That’s the right loop, point and current list. The room label gives the next person a useful cross-check.'),
  no('Event Log · B007','Lecture room east · Yesterday','The reference agrees but we’re reading yesterday’s entry. We still need the current list.')),
 'event-position':scene(
  'The header clock reads 15:20. You’re viewing the third event of six. That row says 14:56, with event ID 118.',
  'What would you write to help someone find it tomorrow?',
  'List positions can move as new events arrive. Keep the event identifier and its own time.',
  yes('Event 118','Recorded at 14:56','Exactly. Those details come from the entry itself, even if its place in the list changes.'),
  no('Event 3','Recorded at 15:20','Three is where you found it today, and 15:20 is when you were looking at it. Recheck the selected row.'),
  no('Event 118','Recorded at 15:20','You’ve kept the right identifier. The time beside the actual event is earlier than the header clock.')),
 'point-status':scene(
  'The zone summary on our MX shows a fault. A colleague is puzzled because point A011 in that zone reads Normal. You can see a second point, A012.',
  'Which evidence would explain the summary?',
  'Before challenging a zone summary, look at another member of the same group.',
  no('A011 · Output','Off · Same zone','An output being off tells us very little about the second point’s input. Have a look at A012.'),
  yes('A012 · Input','Fault · Same zone','That second point accounts for the zone warning. A011 can be normal at the same time.'))
});

site('main-gent-vigilon','main:gent-vigilon','North Fold Library',{
 'active-condition':scene(
  'The librarian recalls a lost device in the archive. You can see one old event and one current report for the same room.',
  'Which line supports a note about what remains on the screen?',
  'Headings do a lot of work on a small display. Say the heading as you read the event.',
  yes('Active · Archive','Lost Device · Loop 2 / 013','The Active heading gives us the present context. Keep that device reference with the message.'),
  no('Historic · Archive','Lost Device · 07:50','The room and message fit, but the saved timestamp alone can’t tell us whether the condition remains.')),
 'historic-selection':scene(
  'The restore happened at 13:40. The library desk remembers another event at 13:45 and a third at 14:00. Those are the only three entries.',
  'Which position would you expect the restore to occupy?',
  'Arrange the times from newest to oldest before choosing a number in Historic.',
  no('Historic 1','Newest of the three','That position goes to 14:00. Count back past the 13:45 entry as well.'),
  no('Historic 2','Middle of the three','That would give you 13:45. One earlier record remains in this little list.'),
  yes('Historic 3','Oldest of the three','You ordered all three times. The 13:40 restore sits below both of the more recent entries.')),
 'label-report':scene(
  'The delivery note simply says “Device 6”. The panel is called North Fold and the request is for the address on Loop 3.',
  'Which line would identify the room?',
  'Use the local label for the cabinet. Keep the loop with a point whenever you describe a room.',
  no('Local label','North Fold · Main panel','That tells us which panel we’re reading. We still need the label assigned to the requested device.'),
  yes('Loop 3 · Device 6','Reading room alcove','There’s the complete reference and its location text. Another loop can have its own Device 6.'),
  no('Loop 1 · Device 6','Archive entrance','The device number fits both rows. The loop is the clue that separates them.'))
});

site('main-galaxy-dimension','main:galaxy-dimension','Fellside Bike Co-op',{
 'zone-state':scene(
  'One shutter is up for deliveries. The Mk7 has a zone called REAR SHUTTER at 1023. Your colleague wants the state it’s reporting just now.',
  'Which screenshot could answer your colleague?',
  'If a label is familiar, still check the address and the selected menu.',
  no('Display Log · 1023','REAR SHUTTER · Opened at 07:14','That’s the right point. The log can tell us what happened at 07:14, but it could have changed since.'),
  yes('Display Zones · 1023','REAR SHUTTER · Open','The address, text and present reading all match. The status word is the piece the colleague asked for.'),
  no('Display Zones · 1032','FRONT SHUTTER · Open','This is a current reading for another shutter. Check where the 2 sits in the address.')),
 'log-context':scene(
  'The first event on screen is from 11:20. You’re after a stockroom alarm at 11:05 on the same day. A second alarm was logged at 11:06.',
  'Which route and detail would you keep?',
  'On the Galaxy log, use the time to get close and the descriptor to settle the match.',
  yes('Earlier with B · 11:05','INTRUDER · STOCKROOM / 1042','You went back past the later alarm and opened the detail. That descriptor is what ties the time to this room.'),
  no('Earlier with B · 11:06','INTRUDER · REPAIRS / 1041','The direction was right. You’re one alarm away from the one we want.'),
  no('Later with A · 11:20','SET · SHOP FLOOR','Later takes you away from 11:05. Compare the target time with the first time you saw.')),
 resistance:scene(
  'An apprentice copied “1031, 2400 Ω, RIO 13.6 V” onto one line. The form has separate boxes for zone resistance and module supply.',
  'Which pair of entries preserves the meaning?',
  'Read the unit and the equipment label together. A voltage on a zone detail page can belong to the RIO.',
  no('Zone 1031 · 13.6 V','RIO resistance · 2400 Ω','The numbers are right but their owners have switched. Look back at the RIO label beside the voltage.'),
  no('Zone 1031 · 2400 V','RIO supply · 13.6 Ω','The values stayed in order and the units swapped. The ohm symbol goes with the resistance.'),
  yes('Zone 1031 · 2400 Ω','RIO supply · 13.6 V','That keeps both the units and the source. We’re recording what this practice display says, without setting a pass limit.'))
});

site('main-texecom-premier-elite','main:texecom-premier-elite','Hawthorn Florist',{
 'zone-state':scene(
  'There are two doors into the cold store. The counter staff call them both “the flower door”. We’ve been asked about the side entrance, Zone 012.',
  'Which note would help a second engineer find that exact input?',
  'A nickname can cover more than one entrance. Include the programmed text and full number.',
  yes('012 · Cold store side','View Zone Status · Active','That’s the right number, the side entrance and a present state. This would make sense to someone new to the shop.'),
  no('021 · Cold store rear','View Zone Status · Active','The state matches but the number and door are different. A shared nickname has hidden two separate inputs.')),
 'event-log':scene(
  'On Monday the alarm list shows Zone 011 at 17:59:57. The system log has three restores. We need the matching one, four seconds later.',
  'Which record completes the timeline?',
  'Count through the minute boundary and check the date on both entries.',
  no('Monday · 18:00:01','Zone 010 · Restore','The timing is spot on. The zone has changed by one digit, so we’ve followed a different input.'),
  yes('Monday · 18:00:01','Zone 011 · Restore','Three seconds gets you to the hour and one more gets you here. The date and zone agree too.'),
  no('Tuesday · 18:00:01','Zone 011 · Restore','Same clock time, same input, different day. The date rules this one out.')),
 resistance:scene(
  'The small display reads 4k7 on Zone 008, the workshop contact. Someone is typing it into a sheet that already has a kilo-ohms column.',
  'Which row keeps the scale and input intact?',
  'When a form supplies its own unit, check how the keypad’s compact notation fits that unit.',
  no('Zone 008 · Workshop','47 in the kilo-ohms column','Dropping the letter lost the decimal place. Here the k sits between the whole number and its fraction.'),
  yes('Zone 008 · Workshop','4.7 in the kilo-ohms column','That keeps the compact reading and the form in agreement. The sample records a reading. Judging the input takes separate evidence.'),
  no('Zone 080 · Workshop','4.7 in the kilo-ohms column','You translated the value correctly. The keypad address was 008, so it belongs on the other row.'))
});

site('main-scantronic-ion','main:scantronic-ion','Canal Basin Workshop',{
 'zone-state':scene(
  'In the practice yard, the tool room has Zone 016 and the paint store has Zone 061. Someone’s written “alarm in the store” after reading 016.',
  'Which corrected entry matches the keypad?',
  'Read back a three-digit reference before turning a familiar word into a location.',
  no('061 · Paint store','Alarm · View taken now','The word “store” led us here. Check the order of the 1 and 6 on the original display.'),
  yes('016 · Tool room','Alarm · View taken now','That’s the point the screen actually described. We can put the right room beside the status without making a wider claim.')),
 'log-context':scene(
  'The power log shows Panel A/C Fail at 23:58 on 8 April. A message says the supply was restored six minutes later.',
  'Which later entry would you pair with the failure?',
  'When a call crosses midnight, follow the calendar as well as the clock.',
  no('8 April · 00:04','Panel supply restored','That’s the right clock time on the wrong side of midnight. This entry came before the failure.'),
  no('9 April · 00:04','Workshop contact restored','The timing works. The point name shows this is a different kind of restoration.'),
  yes('9 April · 00:04','Panel supply restored','Two minutes to midnight and another four take us to the next day. It’s the same panel supply.')),
 resistance:scene(
  'A note from the i-on reads “009, 3k30”. The report software asks for kilo-ohms and a separate zone number.',
  'Which entry would survive a read-back against the keypad?',
  'Keep the zeros until you know whether they belong to the address or the reading.',
  yes('Zone 009','3.30 kilo-ohms','That preserves the full address and the scale. Saying “three point three zero” makes the original notation easy to recognise.'),
  no('Zone 009','330 kilo-ohms','The zone is right. The letter k in the sample gives the decimal position as well as the scale.'))
});

site('main-orisec-cp','main:orisec-cp','Willow Dance School',{
 'zone-state':scene(
  'The keypad shows seven activations against Studio Door. A parent asks whether the door input is active at this moment.',
  'Which evidence would let you answer?',
  'A count can stay the same while the reading changes. Look for the state field.',
  no('Activity · Studio Door','Recorded activations 7','That gives a quantity. It leaves open whether the last change is still being reported.'),
  yes('View Zone Status','06 · Studio Door · Active','There’s a present status attached to the selected input. We can answer the question about that input alone.')),
 'log-context':scene(
  'The rehearsal room alarm on Zone 08 was logged at 18:35. At 18:36 another room restored. A second restore came in a minute after that.',
  'Which line belongs with the rehearsal alarm?',
  'Pair the zone ID first. Rebuild the timings once you know you have the same input.',
  yes('18:37 · Restore 08','Rehearsal room','The matching input wins here. The restore next to the alarm in the list happened to be for another room.'),
  no('18:36 · Restore 09','Costume room','It’s closer in time. Look at the last digit and you’ll spot that it belongs to the costume room.')),
 resistance:scene(
  'The practice keypad gives a resistance for the front contact. For the next input the field is blank. You’re filling in a two-line note.',
  'Which note keeps the missing reading honest?',
  'Leave room in your notes for “no value displayed”. A blank can carry important information.',
  no('Front 4.2 kΩ · Hall 0 kΩ','Zero entered for the blank field','Zero is a specific measurement. We didn’t see a number on that second line.'),
  no('Front 4.2 kΩ · Hall 4.2 kΩ','Previous value copied down','It’s easy to carry a value over. This reading belonged to the front contact only.'),
  yes('Front 4.2 kΩ · Hall blank','No resistance shown for Hall','That records exactly what we saw. If a reading is needed for Hall, it’s clear which detail remains open.'))
});

site('main-menvier-mseries','main:menvier-mseries','Newbridge Record Shop',{
 'zone-state':scene(
  'The two shop windows have nearly identical labels on the M-Series. The request is for window B, reference 0018. The note must include its state.',
  'Which line could the next engineer check without guessing?',
  'When two inputs share a description, the full address is the safest way to tell their records apart.',
  no('Window B','Active · Display seen at 10:40','That sounds promising, but the shop repeats that short description. We still need the four digits.'),
  yes('0018 · Window B','Active · Display seen at 10:40','You kept the unique digits with the short text and the actual state. That makes the observation repeatable.'),
  no('0081 · Window B','Active · Display seen at 10:40','Same text and state, yet the digits take us to the other input.')),
 'log-context':scene(
  'The supervisor remembers an alarm in the record store, then a reset. She’d like the time the alarm was recorded for Zone 0029.',
  'Which timestamp belongs in the alarm column?',
  'Pick the event type before you copy the time. A reset can have a timestamp close to the alarm.',
  yes('10:13:44 · ALARM 0029','Back stockroom · 5 June','The event type and point agree. This is the time the alarm was logged for that zone.'),
  no('10:14:08 · RESET','Back stockroom · 5 June','That’s the later action. It can go on the timeline in its own right, but it would move the alarm time forward.')),
 readings:scene(
  'The handover form asks for the panel’s auxiliary supply. Two photographs have numbers near thirteen. Look right to the end of each line.',
  'Which photograph gives the requested quantity?',
  'Treat the unit like part of the number. Similar digits can describe unrelated quantities.',
  no('Zone Resistance · 0032','13.0 K Ohms · Loading bay','That’s an input resistance. The similar digits can trick you if you miss the unit.'),
  yes('Panel Voltage','13.6 Volts · Sample reading','This is the auxiliary supply report. We can record the value shown without drawing a conclusion about battery endurance.'))
});

site('main-pyronix-enforcer','main:pyronix-enforcer','Cedar Row Bakery',{
 'wireless-state':scene(
  'You’ve been asked to check the rear entrance in the wireless input list. The two bakery doors have the same first word, “Bread”.',
  'Which note correctly describes the open rear entrance?',
  'Read the input name through to the end before decoding the single letter.',
  no('Bread counter · 05','O · Open','The status letter fits. The counter is at the front, so this belongs to another door.'),
  no('Bread delivery · Rear 07','C · Open','The name is right but the letter has been misread. C means Closed in this view.'),
  yes('Bread delivery · Rear 07','O · Open','The location and the letter agree. We can describe the entrance without making any claim about signal or battery condition.')),
 'log-context':scene(
  'The bakery lost power around the time of the morning delivery. The manager wants the reader event to help reconstruct the order.',
  'Which record would you put on the delivery line?',
  'Build a timeline from the source of each event. Avoid inferring that one caused another.',
  yes('Access Log · 05:42','Goods entrance · Reader event','That puts the reader activity on the timeline. You can compare it with the supply event in the Panel Log.'),
  no('Panel Log · 05:42','Mains Failure','The minute matches. This tells you when the power event was logged, with no reader activity in the entry.')),
 identity:scene(
  'Support has already written down the hub version. They now want the internal Wi-Fi revision from the simulated Enforcer.',
  'Which screenshot should go with their second request?',
  'If software pages look alike, keep the component heading visible in each picture.',
  no('Hub software','Demo H2 · Software Revision','You’ve found the value they already have. Move on to the component named in their second request.'),
  yes('Internal Wi-Fi','Demo W3 · Software Revision','That identifies the requested component. The version string belongs to this fictional example.'),
  no('Panel software','Demo P3 · Software Revision','The panel has a revision of its own. A shared final digit doesn’t make it the Wi-Fi value.'))
});

site('main-ade-accenta-optima','main:ade-accenta-optima','West Gate Pet Supplies',{
 'event-details':scene(
  'An old call note just says “17”. The saved INTRUDER entry is numbered 017. Its extra detail reads “Zone 5, stock door”.',
  'Which rewritten note would prevent a mix-up?',
  'Before copying a bare number, ask whether it points to an event or a physical zone.',
  yes('Event 017','Zone 5 · Stock door','That keeps both references in their right places. A colleague can find the history row and then identify the input.'),
  no('Event 005','Zone 17 · Stock door','Both numbers appear in the case, but their jobs have been exchanged. Check where the word Zone appeared.')),
 chronology:scene(
  'The shift lead remembers a power loss at 12:06. Event 060 says MAINS FAIL. Entry 061 is an alarm and the next entry is MAINS OK at 12:11.',
  'Which pair gives the recorded supply interval?',
  'Events from other parts of the system can sit between a failure and its restoration.',
  no('060 with 061','12:06 Failure · 12:09 Alarm','Neighbouring entries can be unrelated. The alarm line says nothing about the supply returning.'),
  yes('060 with 062','12:06 Failure · 12:11 Mains OK','Those two labels describe the supply changes. The recorded interval is five minutes, even with another event in between.')),
 identity:scene(
  'The office has a guide cover, an event detail and a picture of the keypad’s version screen. They need the software label for this practice panel.',
  'Which photo would you file under equipment details?',
  'A document issue and a software revision may look similar. Keep the source visible.',
  no('Guide cover','Accenta · Issue 2','This identifies a publication. It can’t tell the office which software is running in the trainer.'),
  no('Event details','Zone 2 · 10:02','A zone and time belong in the event notes. The repeating twos don’t identify software.'),
  yes('Version screen','Accenta Optima · Demo 2.00','You’ve found the model and its software identifier in the same view. Both fields belong on the practice record.'))
});

site('main-risco-lightsys2','main:risco-lightsys2','Long Acre Workshop',{
 'zone-state':scene(
  'The drawing shows two storerooms. The carpenter wants to know what the parts store detector, Zone 12, is reporting now.',
  'Which line belongs to the parts store enquiry?',
  'When room names overlap, start with the zone ID from the drawing.',
  no('Zone Status · 21','Timber store · Closed','That’s a current reading, but the digits are reversed and this is the other storeroom.'),
  yes('Zone Status · 12','Parts store · Open','The number matches the drawing and the room label agrees. The status describes that one input.')),
 'log-context':scene(
  'An alarm on Zone 12 appears in Alarm Memory at 16:06. You’re looking for a time-stamped entry that follows it on the same point.',
  'Which second record adds the missing context?',
  'Match two entries in the timeline before describing how an alarm developed.',
  yes('Event Log · 16:09','Restore Z=12 · Parts store','That’s a later change for the same input. The date and time give it a place beside the alarm.'),
  no('Zone Status · Now','Zone 12 · Closed','That’s useful present information. It leaves the time of the earlier change unknown.'),
  no('Event Log · 16:08','Restore Z=21 · Timber store','The timing looks plausible, but the restore belongs to the timber store.')),
 identity:scene(
  'The support form already has an entry under Panel ID. You’ve been asked to fill the blank next to firmware using Service Info.',
  'Which entry would you copy across?',
  'An identifier stays with an asset. A version tells you about the software loaded at the time.',
  no('Panel ID','TRAIN-481 · Service Info','That repeats the first box. Look again at the heading for the software entry.'),
  yes('System Version','Practice build B · Service Info','There’s the requested software label. Keeping the heading makes it clear what that text describes.'))
});

site('main-hkc-quantum70','main:hkc-quantum70','Birch Court Nursery',{
 'open-zone':scene(
  'The practice keypad has several Open Inputs lists. The question concerns an open garden door, Zone 007. A second entry mentions the same door under another heading.',
  'Which card supports the open-zone note?',
  'A matching input name is only half the story on a filtered list.',
  no('Show Open Tampers','007 · Garden door','You have the right door and a different condition. The list heading tells us this is a tamper entry.'),
  yes('Show Open Zones','007 · Garden door','The filter and the zone agree. Now the note can say which input is shown open.')),
 'open-tamper':scene(
  'The first snapshot shows the garden contact open. In a separate exercise the same number appears in Show Open Tampers.',
  'Which comparison stays within what the snapshots prove?',
  'Keep the practice scenario with each screenshot, especially when two views use the same zone number.',
  yes('Two different samples','007 open in one · Tamper in the other','Both views identify the input. Because they’re separate examples we can’t use them as a sequence from one visit.'),
  no('One incident','Opening 007 caused its tamper','We saw two different examples. Neither picture explains what caused the tamper, or which physical event came first.')),
 'log-context':scene(
  'The practice log opens most recent first. It shows 15:24 Unset, 15:22 Playroom alarm and 15:19 Lobby alarm. You’re writing it in the order it happened.',
  'Which first line would you use?',
  'Read the times before telling the story. A newest-first display runs in the opposite direction to your notes.',
  no('15:24 · Unset','Top row on the keypad','That row opens the display but closes this sequence. Read back through the times.'),
  no('15:22 · Playroom','First alarm visible as you scroll','That’s the first alarm you encounter going backwards. There’s an earlier alarm a few minutes below it.'),
  yes('15:19 · Lobby','Oldest of the three entries','That’s the earliest time. Start there, then follow the playroom alarm and finally the unset.'))
});

site('dualcom-pro-4','dualcom-pro-4','Rosebank Training Rig',{
 'orisec-link':scene(
  'There are two practice drawings on your bench. One names the connected port and the communicator profile. Someone has copied a profile from the other rig.',
  'Which training note agrees with a drawing marked “Orisec, Port A”?',
  'Check both ends of the same drawing before carrying settings from one exercise to another.',
  no('Orisec profile','Lead on Port A · Settings for Port B','The right profile can still be attached to the wrong port. Follow that Port A label across both halves of the drawing.'),
  yes('Orisec profile','Lead on Port A · Settings for Port A','The profile and connected port both agree with the practice sheet. We still need separate evidence of a received signal.')),
 'paths-and-receipt':scene(
  'The simulated keypad sent a test at 09:18 from the Rosebank account. We saw a flash on the communicator. Two entries came back from the practice receiving centre.',
  'Which evidence confirms receipt for this account?',
  'Compare the event, its time and the receiving account. A local activity light only shows part of that journey.',
  no('Panel light','09:18 · Activity seen locally','The timing is right but the observation stops at the communicator. We need the receiving end too.'),
  no('Practice centre · Elm','09:18 · Test received','The time and event match. The account belongs to the other bench.'),
  yes('Practice centre · Rosebank','09:18 · Test received','That ties the event to the right account and time at the receiving end. It covers this test alone.')),
 'fire-routing':scene(
  'Our fictional drawing lists a fault indication and its return to normal as separate records. The event has arrived. You’re checking the evidence for the return.',
  'Which line closes the pair in the simulated log?',
  'Keep a separate space for each expected restore when you compare a drawing with a log.',
  yes('Rosebank · Fault restore','11:03 · Same channel as the earlier fault','The channel and the change of state both fit. We can account for that pair without claiming anything about other signals.'),
  no('Rosebank · Fire restore','11:03 · Separate fire channel','It’s a restore, but it belongs to a different signal. Our fault record is still waiting for its partner.'),
  no('Rosebank · Fault','11:03 · Repeat on the same channel','You’ve matched the channel. The repeated fault still leaves the return to normal unaccounted for.'))
});

site('field-cast-zfp-diagnostics','c-tec-cast-zfp','Millstone Archive',{
 psu:scene(
  'The archive manager wants to know how long the standby batteries would last. Your only evidence is a ZFP status picture showing a supply and a connected battery.',
  'Which reply is fair to the manager?',
  'A status snapshot can settle a connection question. Runtime needs evidence of its own.',
  no('Runtime confirmed','Battery connected in the picture','I can see why that looks reassuring. The picture gives us a connection state and no duration.'),
  yes('Runtime still unknown','Connection shown · No capacity result','That explains exactly what’s missing and gives the manager a useful answer without promising a duration.')),
 loop:scene(
  'The store and reading room are on different loops. The support request asks for the store loop voltage and isolator state together. The drawing says Store, Loop 2.',
  'Which report contains the requested pair?',
  'One report can cover several loops. Copy the row label with both readings.',
  no('Loop 1 · Reading room','35.9 V · Isolator state recorded','Both fields are here. Check the room name again before you send a reading from the other loop.'),
  yes('Loop 2 · Store','35.7 V · Isolator state recorded','That matches the drawing and gives both requested fields. This is one example reading, with no universal target implied.'),
  no('Loop 2 · Store','35.7 V · Device count 21','Loop and voltage match, but the device count has taken the place of the isolator state.')),
 system:scene(
  'Support has mixed two buildings in one email. You’ve been asked for the loop driver version at Node 3, where the archive cabinet sits.',
  'Which screenshot would let them check both details?',
  'A component version becomes much more useful when you leave the node visible.',
  no('Node 3 · Loop Status','Loop 1 · 35.7 V','The cabinet is right. The unit at the end of this value gives away that it’s a voltage.'),
  no('Node 2 · System Details','Loop driver · TRAIN-R4','You’ve got the right field for the other building. Check the node number before attaching the screenshot.'),
  yes('Node 3 · System Details','Loop driver · TRAIN-R6','Both pieces appear in the same picture. That should prevent the other building’s version getting copied across.'))
},{version:2});

site('field-cast-zfp-service','c-tec-cast-zfp-service','Dale Street Pottery School',{
 'engineer-start':scene(
  'In this bench exercise the glaze room alone is on the practice sheet. The kiln room is beside it on the list. Compare the three snapshots.',
  'Which picture matches the agreed training scope?',
  'The neighbouring row matters too. It’s a quick way to spot an extra selection.',
  no('Glaze room · ON TEST','Kiln room · ON TEST','The intended room is included, but we’ve also brought in the kiln room. Check both rows together.'),
  yes('Glaze room · ON TEST','Kiln room · NORMAL','That accounts for the named room and the neighbouring one. We’re looking at test state, before any response.'),
  no('Glaze room · NORMAL','Kiln room · ON TEST','There’s only one zone on test, just as planned. Its name is the clue that it’s the wrong one.')),
 'restore-and-logs':scene(
  'There are no outstanding detectors in the practice Tests view. The learner is about to mark the zone exercise complete. Look at the other evidence.',
  'Which line would make you pause before signing off the exercise?',
  'Zero devices outstanding and zero zones left on test answer two separate questions.',
  yes('Glaze room · ON TEST','Outstanding devices · 0','That’s the trap. The response list is empty, yet this room still appears on test.'),
  no('Glaze room · NORMAL','Kiln room · NORMAL','Those are the expected closing states for the two practice zones. The concern is the other picture.')),
 devices:scene(
  'The training list now shows a new spare at address 031. We also promised to check that the original optical detector at 024 retained its glaze room label.',
  'Which evidence shows we checked the original as well?',
  'Keep one known original record beside the new one when reviewing a change.',
  no('Discovery result','One new device · 031','That covers the new item. The older optical detector’s label is still missing from the evidence.'),
  yes('Device Manager · Loop 1','024 Glaze room optical · 031 New spare','Both records are there. The original label and type agree with the earlier sheet, and the new spare has a separate address.'),
  no('Device Manager · Loop 1','024 Kiln room heat · 031 New spare','You’ve found both numbers. The name and type at 024 disagree with the original sheet, so that discrepancy matters.'))
},{earlier:{
 'restore-and-logs':scene(
  'A trainee has an empty Tests list and an alarm in yesterday’s history. You want to see the current state of the pottery school’s practice zones.',
  'Which of these pictures covers that gap?',
  'A list of tasks and a list of active test zones answer different questions.',
  no('Alarm history','Yesterday · Glaze room alarm','That’s from another time. Yesterday’s alarm can’t confirm where today’s exercise finished.'),
  yes('Current zone list','Glaze and kiln rooms both NORMAL','This answers the question about saved zone state and complements the empty Tests list.')),
 devices:scene(
  'A practice spare appears in the new-device summary. A separate existing warning mentions a disabled zone.',
  'Which note keeps those two observations separate?',
  'Check the scope of a disablement before attaching it to an individual point.',
  yes('Two observations','Spare present · Zone disablement also shown','That preserves both observations. The zone warning doesn’t identify the new spare as missing.'),
  no('Spare missing','Zone disablement proves the spare is absent','The warning covers a zone. It doesn’t give that individual device result. Check the separate record for the spare.'))
}});

site('field-gent-vigilon-service','gent-vigilon-service','Langley Furniture Hall',{
 start:scene(
  'The trainee remembers pressing a function key twice. You have a photo of the zone-number row and another after the selection. We want to know which zone was accepted.',
  'Which picture shows the result of the selection?',
  'A key changes function as its prompt changes. Check the result after each selection.',
  no('Zone-number row','Workshop 3 typed · Enter offered','That shows the proposed zone. We can still see the prompt asking for confirmation.'),
  yes('Active test list','Workshop · Zone 3 listed','You waited for the result. The named zone appears in the list, which is much stronger evidence than a keypress count.')),
 close:scene(
  'The short response has ended at the upholstery bench. The trainee has taken a picture of the restored sensor and wants to finish the exercise.',
  'Which second picture would complete the closing record?',
  'The input returning to normal and the zone leaving test are two moments worth capturing separately.',
  yes('Zone 3 · Upholstery','Test off · Saved state checked','That gives us the missing zone evidence to go with the restored input. Both parts of the exercise are accounted for.'),
  no('Upholstery sensor','Response finished · Input normal','This is useful evidence, but it repeats the first picture. We still don’t know what the test list says.')),
 diagnostics:scene(
  'At 08:20 a chair store sensor on Loop 2, Device 6 was reported lost. We’re trying to match a later restoration in the training history.',
  'Which entry could complete that timeline?',
  'Use time as well as point identity. Even a perfect address match can belong to an earlier incident.',
  no('08:11 · Restored','Loop 2 · Device 6 · Chair store','Perfect point match. But this restore happened nine minutes before the loss we’re investigating.'),
  no('08:28 · Restored','Loop 1 · Device 6 · Chair store','The time works. Two devices share the address and room text, so we need the loop as well.'),
  yes('08:31 · Restored','Loop 2 · Device 6 · Chair store','Both the point and the order fit. You could now compare the Active view separately for the present condition.'))
},{earlier:{
 diagnostics:scene(
  'Two devices have address 4. The furniture store is listed on Loop 2 and the sales floor on Loop 1.',
  'Which label lookup belongs with the furniture store?',
  'A device number can be reused on another loop. Read the two numbers together.',
  yes('Loop 2 · Device 4','Store entrance','The loop puts this device in the requested part of the building. Keep both numbers beside that label.'),
  no('Loop 1 · Device 4','Sales floor entrance','You’ve got the address but this is the sales floor loop. One extra digit changes the location.'))
}});

site('field-gent-vigilon-plus-service','gent-vigilon-plus-service','Woodcroft Practice Suite',{
 zone:scene(
  'We’ve got two pictures from a fictional Zone 3 exercise. One shows the test selection. The other shows a detector response. Your colleague wants evidence that the input actually reported.',
  'Which record would you show them?',
  'Separate the setup, observed response and end state in a practice record.',
  no('Zone 3 selected','Test indication present','This tells us the exercise was set up. We still need to see an input respond.'),
  yes('Zone 3 response','Practice detector event recorded','That’s the observation we wanted. It describes the input in this exercise and leaves the closing check separate.')),
 isolation:scene(
  'The printed training brief has two output entries, a master selection and a separate sector. Someone has ticked both after seeing the input clear.',
  'Which closing evidence actually covers the pair?',
  'Trace every named selection back to its starting state. A cleared input only covers the input.',
  no('Input clear','Master checked · Sector unrecorded','The master line is accounted for. The input clearing doesn’t fill the missing sector line.'),
  no('Sector checked','Input clear · Master unrecorded','This covers the other half. We still need the separate master observation.'),
  yes('Both selections reviewed','Master and named sector match starting states','That covers the two entries named on the fictional sheet. The observation is limited to those two.')),
 loop:scene(
  'The practice display changed twice while the trainee was writing. Their first note says “Started”. They have room for one further line about completion and verification.',
  'Which addition records the missing observations?',
  'Give each stage its own time. It makes a gap in the record easy to spot.',
  yes('10:22 · Complete','10:23 · Verification observed','That follows the earlier Started note with two distinct observations. You can see how far the exercise progressed.'),
  no('10:22 · Started','10:23 · Home screen viewed','We’ve repeated the first observation. A change of page alone gives us neither a Complete indication nor the verification result.'))
});

site('field-simplex-color-system-info','simplex-4100es','Orchard Lane Conference Hall',{
 cards:scene(
  'The controller was recorded as card revision C and the display as D. An email from support asks for the display hardware line with its heading.',
  'Which clipping should go in the email draft?',
  'Keep the component name and report title when you share a short revision string.',
  no('Card Revisions','Controller · C','Correct page. This row belongs to the controller immediately above the one we need.'),
  yes('Card Revisions','Display · D','The page identifies hardware and the selected row identifies the display. That leaves little room for confusion.'),
  no('Software Revisions','Display application · D','The same letter appears here by chance. The heading shows this is an application version.')),
 software:scene(
  'At the first visit both applications were marked TRAIN-2. Today the panel still reads TRAIN-2 and the touchscreen reads TRAIN-3. Support needs a change note.',
  'Which comparison follows the same component across both visits?',
  'Compare rows by component name, especially when two values used to match.',
  yes('Touchscreen application','Before TRAIN-2 · Today TRAIN-3','That follows the same row over time. The panel application stayed on its earlier value.'),
  no('Panel application','Before TRAIN-2 · Today TRAIN-3','You’ve copied the new touchscreen value onto the panel line. Read the first word beside today’s value again.')),
 status:scene(
  'The conference hall and entrance foyer each have a cabinet. Both report two normal cards. Support needs the result for the foyer, whose serial ends in 73.',
  'Which bundle identifies the right cabinet and its reported card states?',
  'A matching list of card states can belong to more than one panel. Attach the serial to the same visit.',
  no('TRAIN-37 · Card Status','Controller Normal · Display Normal','The card readings are here. The two digits in the serial belong to the other cabinet.'),
  no('TRAIN-73 · Card Revisions','Controller C · Display D','Right cabinet, different question. These letters give revisions rather than the current card states.'),
  yes('TRAIN-73 · Card Status','Controller Normal · Display Normal','The serial matches the foyer and the two states belong to its Card Status report. Keep the claim limited to these cards.'))
});
