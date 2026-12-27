// Short tutor scripts keyed by the course and lesson IDs in the supplied packs.
// Addresses, labels, readings and times refer only to FINDR's fictional sites.
// Keep these outside the versioned packs so a new illustration or script never
// changes an assessment, an imported course, a saved session or a badge.
const figures = new Map(Object.entries({
 'c-tec-cast-zfp':['c-tec-zfp-cast','Find the blue screen to the right of the indicator banks.'],
 'mxpro5':['advanced-mxpro5','Spot the round navigation pad beside the display.'],
 'eaton-cf3000':['eaton-cf3000','Find the touchscreen to the right of the zone indicators.'],
 'simplex-4100es':['simplex-4100es','Look for the colour screen in the top section of the cabinet.'],
 'kentec-taktis-view-devices':['kentec-taktis','Find the touchscreen above the lower panel.'],
 'gent-sentri-one':['gent-sentri-one','Find the five keys immediately below the green display.'],
 'main:ctec-cfp':['c-tec-cfp-standard','Spot the eight white zone labels above the rows of lights.'],
 'main:kentec-sigma-cp':['kentec-sigma-cp','Find the bank of zone indicators above the round buttons.'],
 'main:gent-nano':['gent-nano','Look for the small keys just under the rectangular display.'],
 'main:ctec-xfp':['c-tec-xfp-32-zone','Find the arrow keys on the left of the long green display.'],
 'main:fike-twinflex':['fike-twinflexpro2','Locate the small screen above the four red controls.'],
 'main:minerva-mx':['tyco-minerva-mx','Match the row of grey keys to the prompts above them.'],
 'main:gent-vigilon':['gent-vigilon-4-6-loop','Find the green display between the two banks of indicators.'],
 'gent-vigilon-plus-service':['gent-vigilon-plus','Spot the display in the upper part of the dark cabinet.'],
 'main:galaxy-dimension':['honeywell-galaxy-mk7-keypad','Find the extra column of keys to the right of the numbers.'],
 'main:texecom-premier-elite':['texecom-premier-elite-lcdlp-keypad','Find the long blue display above the closed flap.'],
 'main:scantronic-ion':['eaton-scantronic-i-on-series','Pick out the keypad with a display in front of the enclosure.'],
 'main:orisec-cp':['orisec-rk-400-lcd-keypad','On this example Orisec LCD keypad, find the short blue display.'],
 'main:menvier-mseries':['menvier-m750-m800-m800id','Look for the blue two-line display above the numbered keys.'],
 'main:pyronix-enforcer':['pyronix-enforcer-v11','Find the display in the centre, above the keypad cover.'],
 'main:ade-accenta-optima':['ade-accenta-optima-lcd-keypad','Find the green display and the two lights to its right.'],
 'main:risco-lightsys2':['risco-lightsys-2','This is the control box. We’ll read its reports on the simulated keypad.'],
 'main:hkc-quantum70':['hkc-quantum-70','Find the keypad to the left of the speaker grille.']
}));
for(const [alias,id] of Object.entries({
 'gent-vigilon-service':'main:gent-vigilon','c-tec-cast-zfp-service':'c-tec-cast-zfp',
 'mxpro5-service':'mxpro5','gent-sentri-one-service':'gent-sentri-one',
 'twinflex-service':'main:fike-twinflex','xfp-service':'main:ctec-xfp',
 'c-tec-cfp-standard-service':'main:ctec-cfp','main:minerva-mx-service':'main:minerva-mx',
 'main:gent-nano-service':'main:gent-nano','main:galaxy-dimension-service':'main:galaxy-dimension',
 'main:scantronic-ion-service':'main:scantronic-ion','main:pyronix-enforcer-service':'main:pyronix-enforcer',
 'eaton-cf3000-service':'eaton-cf3000'
}))figures.set(alias,figures.get(id));

// Simplified equipment illustration using the same layout as dualcom-device.mjs.
// No simulated connections are drawn and no imported content enters the SVG.
const dualcom='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 202">
 <defs><linearGradient id="red" x2=".25" y2="1"><stop stop-color="#fa463e"/><stop offset="1" stop-color="#b81022"/></linearGradient></defs>
 <rect x="8" y="142" width="414" height="56" rx="6" fill="#154235"/>
 <rect x="6" y="5" width="418" height="153" rx="12" fill="url(#red)" stroke="#950e19" stroke-width="4"/>
 <g font-family="Arial,sans-serif" font-weight="bold">
 <rect x="25" y="30" width="163" height="101" rx="6" fill="#eeeeec"/>
 <path d="M25 31h163v28H25z" fill="#262639"/><text x="35" y="50" fill="white" font-size="15">DualCom Pro 4</text>
 <text x="35" y="87" font-size="18">GradeShift Pro</text><text x="35" y="113" fill="#585854" font-size="11">TRAINING UNIT</text>
 ${['A','B','C','Panel'].map((key,i)=>`<g transform="translate(${225+51*i},27)"><circle r="7" fill="#67111c"/>${i<3?'<rect x="-15" y="20" width="30" height="30" rx="7" fill="#eee2df" stroke="#4f2224" stroke-width="3"/>':''}<text text-anchor="middle" y="80" font-size="15" fill="#fff">${key}</text></g>`).join('')}
 ${Array.from({length:31},(_,i)=>`<circle cx="${20+i*13}" cy="169" r="5" fill="#ccc"/>`).join('')}
 <text x="18" y="190" font-size="11" fill="white">RS485　232　TTL　　 RELAYS　　　　 PINS　　　　 POWER</text></g></svg>`);

const lesson=(title,brief,explain,example,takeaway)=>({title,brief,explain,example,takeaway});
const scripts = {
 'cast-zfp':{
  'active-point':lesson('Which point needs attention?',
   'You’ve been told there’s a fault in the workshop. The first card shows somewhere else. Let’s find the right one.',
   'The Faults list can hold several current reports. Open a card and read its zone, loop and address together. A zone can cover several points.',
   'In our workshop, Zone 2 narrows the area down. Loop 1, address 008 tells the next engineer exactly which record you read.',
   'Give the location, full point reference and exact message.'),
  'event-history':lesson('Why is the lobby fault missing?',
   'A colleague remembers a fault just after ten. You can see fires in the log, but no fault. Check the heading first.',
   'Alarm Log gives you alarm history. Event Log includes faults and system events too. Within a list the newest entries appear first.',
   'Try the office alarm at 09:20, then the lobby fault at 10:01. Notice which list can show both.',
   'Choose the list before you start scrolling.'),
  'read-only-report':lesson('Give that voltage a label',
   'Someone has written “36 volts” on a job sheet. Can you tell what they measured?',
   'Show Loop Status pairs each loop’s voltage with its isolator condition. Show PSU Status answers a different question about the supply.',
   'Our loop report shows 36.0 V. Add the loop number and isolator state to that note. This one fictional reading gives us no universal pass mark.',
   'Name the report, the loop and the units.'),
  'final-check':lesson('Three checks at the ZFP',
   'The handover mentions a fire, a recent alarm and a device position. You’re in charge of checking all three.',
   'Plan a separate note for each request. They need different kinds of evidence from the same panel.',
   'Earlier we followed a workshop fault to its full reference. Use that same care with the records you’re about to inspect.',
   'Read each heading before committing to an answer.')
 },
 'mxpro5-mx5404':{
  'fault-point':lesson('Follow one zone through a test',
   'We’ve got permission for one fictional workshop. How will we prove we left it as we found it?',
   'The training role opens the controls. A test indicator tells us something is on test. The saved zone list tells us exactly where.',
   'Check 0003 against Training Workshop. Watch for the detector response, finish the test, then reopen the list. The count should be zero in this exercise.',
   'Match the zone before and after. Leaving a menu proves very little.'),
  history:lesson('Two records, two different times',
   'A corridor fault is showing. An older fire is in the log too. Let’s keep those two stories straight.',
   'Open the current zone, then its input and point details. A log entry has its own number and time. The fire filter narrows those saved entries.',
   'The corridor point is on Loop 2 at address 031. Entry 0101 identifies an earlier event. Try reading each number out with its label.',
   'Use the point reference for “where” and the entry time for “when”.'),
  'input-report':lesson('Read the device behind the row',
   'We’ve moved from the workshop to the corridor. Could you spot a familiar row that belongs to the wrong zone?',
   'Check the zone text first. Inputs describe points such as detectors. Outputs include sounders. When the simulator adds a spare, open the individual record to verify it.',
   'The lobby detector says Enabled. That’s its mode. To describe a test you’d also need the response you observed and the saved state afterwards.',
   'Confirm the identity, then read the type and state.'),
  'final-check':lesson('Hand over the corridor visit',
   'Pick up the Bench area call and work through the rest of the visit without a prompt if you can.',
   'Keep a place for the point details, the dated event and any work you perform in the simulator.',
   'Imagine someone else is opening your notes tomorrow. Would they know which entry and which device to look up?',
   'Make each claim traceable to a screen you saw.')
 },
 cf3000:{
  'active-faults':lesson('Find the store room call',
   'Two rooms have been mentioned. Let’s use the touchscreen to find the fault that belongs to the store.',
   'The first and last indications help you see the range of activity. Browse Faults and open the row whose location matches the call.',
   'Demo store room shows a Device fault in Zone 7 at 10:14. That’s enough to identify the record. We still need evidence for the cause.',
   'Match the room and the time before describing the fault.'),
  'log-order':lesson('Put the first fault at the top',
   'You need the earliest fault. The first record on screen is a restore. What would you change?',
   'A filter chooses which events you see. The sort direction decides which end of that list you start at. You can change one and keep the other.',
   'In View Log, Show Faults leaves out the restore. Choosing Oldest now brings the 10:09 fault to the top of our sample.',
   'Filter for the kind of event, then choose the order.'),
  'history-context':lesson('What exactly was restored?',
   'There’s a reassuring restore at the top of the history. Does it even belong to the call you’re checking?',
   'A restore has a location and a time. Compare both with the current list. Tests have their own category in the log too.',
   'The restore here belongs to Demo entrance in Zone 2. The workshop test at 10:06 is another record entirely.',
   'Follow the same location from one list to the next.'),
  'final-check':lesson('Reconstruct a call on the CF3000',
   'The site contact wants a current update and an earlier fire record. Take the two requests in turn.',
   'Before choosing an answer, say which sample you’re looking at and what question you asked the touchscreen.',
   'Earlier we changed the order while keeping the same category. See if you can do that again with a different set of events.',
   'Pause at the top of each list and read its settings.')
 },
 'simplex-4100es-colour':{
  'card-report':lesson('Why can a normal card sit beside a warning?',
   'You’ve opened Card Status and everything listed looks normal. Cast your eye back to the main display.',
   'Card Status reports on installed modules. The main indications have separate counts for trouble, supervisory and other events.',
   'Our two cards say Normal. TRBL 2 and SUPV 1 still appear in this example. Those counts describe activity outside the card list.',
   'Keep the card report and the event counts side by side.'),
  'software-report':lesson('Which version did they ask for?',
   'The office wants a revision. Before you copy a value, find out whether they mean the software or a particular card.',
   'Software Revisions lists the loaded software. Card Revisions gives individual modules their own rows. Both reports are under System Info.',
   'Our controller says Example A and the display says Example B. Trace across from the card name so the two values stay attached to the right parts.',
   'Write the component name next to the revision.'),
  'panel-identity':lesson('Give this cabinet its own identity',
   'Two identical cabinets can run the same software. How would you tell their service records apart?',
   'Panel Serial Number gives the panel’s identifier. Viewing it leaves the current trouble indications in place.',
   'DEMO-4100ES belongs to the practice cabinet. Go Home after reading it and compare the event display with what you saw at the start.',
   'Record the serial and the software in separate fields.'),
  'final-check':lesson('Complete a 4100ES asset record',
   'The office has left three blanks on the asset sheet. This time, decide which report belongs in each one.',
   'Read each request carefully enough to identify the part of the system it’s about.',
   'Picture two displays with identical version labels on separate sites. Could the next engineer match your notes to the requested equipment?',
   'Keep each value beside the heading you read it under.')
 },
 taktis:{
  'controller-report':lesson('What does Online actually cover?',
   'A colleague has seen Online and wants to tick off the whole loop. Let’s look at the row they read.',
   'System Information lists controllers and services. A row tells you about the named service. Testing an individual detector takes separate evidence.',
   'TRAIN-2.4 sits beside the graphical interface version in our sample. Look at how that row differs from one reporting a service state.',
   'Read the item name first, then the value beside it.'),
  'event-detail':lesson('Find the stair detector in history',
   'You’re following up a call from the stairs. Several devices share the area, so the word “fault” won’t get us far.',
   'Narrow View Event Log to Fault Events, then use More Details on the relevant row. The timestamp and device identity tie the note to one event.',
   'At 09:27:18 our stair smoke appears. Read its full reference before comparing it with another device in the same zone.',
   'Keep the event time with its device reference.'),
  'system-info':lesson('Look beyond the first page',
   'You’ve found the controller list, but you were asked for Board B firmware and the alarm counter.',
   'Use More to move through System Information. The board versions and alarm counter are on different pages, each with its own labels.',
   'Board B reads TRAIN-1.3 in this sample. On the following page the counter reads 2. It’s a tally, so check current indications separately.',
   'Check the board letter and the report page.'),
  'final-check':lesson('Prepare a Taktis handover',
   'You’re taking over a controller enquiry and a call point report. Work through both using the touchscreen.',
   'Decide what you want to establish before opening each report. Keep your observations attached to their source.',
   'We looked closely at the stair detector earlier. Give the next event the same attention, right down to the selected row.',
   'Could someone else find the same record from your note?')
 },
 'sentri-one':{
  'active-faults':lesson('Did that edit stick?',
   'Let’s put just one fictional zone on test, observe the detector and get the zone back to normal.',
   'The five keys let you move between fields and change a value. On this form, Save applies your edit. Quit discards it.',
   'After the Demo Zone 1 response, save Test NO. Open Zone 1 again and read the value back. That last look catches a forgotten Save.',
   'Edit, save, reopen and check the same zone.'),
  'historic-pair':lesson('Follow one device through time',
   'Someone’s spotted a cleared fault. Let’s see whether the device you’re looking at is the one that cleared.',
   'Active Fault Events lists current faults. Historic Events can hold both a loss and its clearance. Match the loop and device across the two views.',
   'Device 014 has a cleared record. Device 008 is still listed as lost. The numbers explain how both can be true.',
   'A clearance belongs to a particular device.'),
  'present-vs-past':lesson('Try a different zone',
   'This time you’ve been sent to Demo Zone 2. Read the selected number before you change anything in the exercise.',
   'Check the saved setting after the test, then compare the current and historic fault views on the normal sample.',
   'The store’s older Device 014 record is still there even when Active Fault Events is empty. The panel has kept the story of an earlier visit.',
   'Check the saved zone state and read the current list separately.'),
  'final-check':lesson('Take the five keys yourself',
   'You’ve got a device number, a history request and a fresh panel sample. Work through them at your own pace.',
   'Watch the prompts change as you move between menus. Check which sample is loaded each time.',
   'Remember how easy it was to follow the wrong device in the store? Read the full reference back before you answer.',
   'Give yourself time to check the last screen.')
 },
 'main-ctec-cfp':{
  'lamp-check':lesson('Why did every lamp come on?',
   'The whole face lights up together. Before you count the warnings, notice which button is being held.',
   'Lamp Test lets you see the indicators working as a group. Release it to see which lights belong to the underlying panel state.',
   'A steady green Supply Present tells us the panel has power. We’d need a separate check to say how long its batteries would last.',
   'Read the lamps again after the indicator check.'),
  'zone-indication':lesson('Read the yellow light in context',
   'There’s a flashing yellow zone light. Look across the fascia with me. Which other light is on?',
   'On this CFP, a yellow zone lamp can carry different meanings. Read the zone number, flashing pattern and companion indicator together.',
   'Flashing alongside General Fault gives us a zone fault. Flashing alongside Test tells us that zone is on test. Same zone, different message.',
   'Name both lights and the zone number.'),
  'specific-fault':lesson('Spot the lamp that changed',
   'Both examples show General Fault. Can you find the clue that separates them?',
   'Power Supply Fault covers several possibilities including mains, charging and standby power. A flashing Sounder Status points to the sounder circuit category.',
   'Picture Supply Present lit at the same time as Power Supply Fault. Power is reaching the panel, yet the supply still has a warning to investigate.',
   'Report the warning you saw. Leave the component diagnosis open.'),
  'final-check':lesson('Talk someone through the CFP',
   'Your colleague is on the phone and can’t see the panel. Describe what you find in each exercise.',
   'Work slowly enough to notice the colours and any change in the pattern.',
   'Try describing the display without pointing at it. Would your colleague know which area of the fascia to look at?',
   'Use the printed names of the indicators.')
 },
 'main-kentec-sigma-cp':{
  'lamp-check':lesson('Watch the Sigma light up',
   'Let’s check the indicators on a quiet training panel. Keep an eye on how many change at once.',
   'Lamp Test temporarily lights the front indicators together. Watch them while the control is held and compare what you see after release.',
   'You could describe a particular lamp lighting during the check. To report that a sounder worked in another room you’d need a separate observation.',
   'Say exactly what you tested on the fascia.'),
  'zone-indication':lesson('Narrow it down to one zone',
   'The site contact says there’s a general warning. Let’s see how much more the Sigma can tell us.',
   'General Fault draws your attention. The numbered Zone Fault light gives you the area. This conventional display leaves several possible causes open.',
   'A removed detector and a wiring fault could both lead you to the same zone indication. The numbered lamp gives you the place to investigate.',
   'Write the zone number next to the warning.'),
  'specific-fault':lesson('Compare two sets of warning lights',
   'Keep the position of General Fault in mind. It’ll be there in both examples.',
   'Look for the specific fault lamp beside the common warning. A supply indication and a Sounder Fault direct attention to different parts of the system.',
   'A power warning could involve charging or the standby battery connection. Copy the actual indication before naming any suspected component.',
   'Describe the circuit category the panel identifies.'),
  'final-check':lesson('Read a fresh Sigma display',
   'You’re about to see three short examples. Imagine making a separate service note for each one.',
   'Start each observation from scratch. Look at the entire indicator bank before deciding what to say.',
   'If a colleague asked you to point to the evidence behind each word, which lamps would you show them?',
   'Take a second look before you answer.')
 },
 'main-gent-nano':{
  'current-fault':lesson('What’s the Nano reporting now?',
   'You’ve seen a fault count. Let’s turn that one number into a useful description.',
   'Open the Active Fault Log and read the text under its heading. The count belongs to that list. Each entry gives more detail.',
   'This sample says “Mains supply failed”. That’s the phrase to record. It leaves the condition of the standby batteries an open question.',
   'Use the active message as your starting point.'),
  'historic-event':lesson('Follow an older disablement',
   'Someone remembers a device being disabled during a visit. Let’s look for the record they’re thinking of.',
   'Historic opens at entry 1, the newest event. A larger entry number takes you further back in this list. Use the timestamp to place it.',
   '“Practice device disabled” tells us what was recorded then. We’d need to check present indications to say whether it’s still disabled.',
   'Read the event number as a position in time.'),
  'loop-report':lesson('Two sevens on the same screen',
   'The device count and last address happen to agree here. Would you notice if they meant different things?',
   'Total devices counts the points found. Last address gives the last address found. Current status and wiring each have their own line too.',
   'Our first report counts seven devices. In the second sample, notice how Started stays on screen while the wiring line changes.',
   'Read every value with its own field name.'),
  'final-check':lesson('Write three Nano observations',
   'You’ve been asked for the current position, a record from history and a loop report.',
   'Pause after each change of sample. Decide which screen would support the note you’re about to make.',
   'Think back to the two sevens. Would a plain number without its heading mean anything to the next engineer?',
   'Label the evidence as you go.')
 },
 'main-ctec-xfp':{
  'fault-point':lesson('Read the short point reference',
   'The XFP is reporting a missing device. We need to tell the next engineer which one.',
   'Display Fault Events appears when faults are active. Read the message together with the loop and device numbers, then check for any further information.',
   '“Device missing” with L1 D1 identifies Loop 1, Device 1 in our example. Several causes could explain the missing response.',
   'Keep both parts of the point reference.'),
  'stored-history':lesson('Look back one event',
   'The normal sample looks quiet. Let’s see what the XFP remembers.',
   'Display Event History opens on the last saved event. Scrolling to a previous record changes the selection while leaving the panel state alone.',
   'Look at the first entry, move back one, then compare the messages. If you were taking notes you’d keep the time with each one.',
   'A quiet panel can still have a full history.'),
  'alarm-counter':lesson('Why does the counter say zero?',
   'There’s a device fault, yet the alarm count reads zero. Both readings can make sense together.',
   'The alarm counter counts fire alarm conditions. The fault list answers another question. Event History is where you can inspect individual saved records.',
   'Our missing-device example leaves the practice counter at zero. You’d still include that fault in your notes.',
   'Ask what the counter counts before drawing a conclusion.'),
  'final-check':lesson('Choose the right XFP view',
   'You’ve got three requests to handle without changing the panel. Decide where you’ll look for each one.',
   'As you browse, make sure the screen title matches the wording of the request.',
   'Imagine the office rings back to ask where you got a figure. Can you remember the actual menu label?',
   'Keep each observation with its screen title.')
 },
 'main-fike-twinflex':{
  'current-zone':lesson('What can you tell from a zone?',
   'The first line mentions an end of line. Let’s read the complete record before we name a location.',
   'Current Faults reports the affected zone and the panel’s wording. The number of records in that list tells us how many entries we can browse.',
   '“Zone 1 EOL missing” gives us an area and a message. It leaves the precise physical fault location to be established.',
   'Write the zone and wording exactly as shown.'),
  'event-filter':lesson('Find a panel start among the logs',
   'You need the earlier start record. There are several categories to choose from. Which will give the shortest search?',
   'All Event Logs combines the stored records. Panel Event Logs narrows that history to events generated by the panel itself.',
   'Look for the start entry in the combined view, then recognise it again under Panel Event Logs. It’s the same occurrence seen through two filters.',
   'Pick the category to suit the event source.'),
  'software-report':lesson('Put the version beside the model',
   'The office wants to match a guide to the equipment. The clock and the software label both contain numbers.',
   'Under Panel Details, Software Version identifies the operating software. Viewing this information leaves the configuration alone.',
   'V3.xx PRACTICE belongs to this simulator. In a training note, pair it with the TWINFLEX model so the two fields make sense together.',
   'Keep the model, version and date in their own fields.'),
  'final-check':lesson('Answer a TWINFLEX call',
   'A zone warning, an earlier start and an equipment query have come in together. Handle them one at a time.',
   'Check the title of each view and consider how much detail it actually gives you.',
   'Imagine dictating your report to another engineer. Would they be able to retrace each step from what you say?',
   'Stay within the detail on the display.')
 },
 'main-minerva-mx':{
  'current-point-fault':lesson('Pick out the point reference',
   'Reception has reported a warning. Let’s get the exact point from the MX before we write anything down.',
   'View Faults lists current faults. The total belongs to this list. Read the individual point identifier and description on the selected record.',
   'Our practice point is A001. Keep the letter as well as all three digits so another engineer can recognise the same point.',
   'Copy the identifier and the fault text together.'),
  'event-position':lesson('One event, several numbers',
   'You need the time the panel started. There are two clocks in view. Look closely at where each one is printed.',
   'The event has a timestamp of its own. Its ID identifies the record. Its position tells you how far you’ve browsed from the newest entry.',
   'The older start sits second out of two in this log. That gives its place in the list. Use the time on the entry for the history note.',
   'Keep the event ID, position and time distinct.'),
  'point-status':lesson('One point or the whole zone?',
   'A colleague found a normal point in Zone 1. Why might the zone still show a fault?',
   'A Loop Point report separates its input and output states. Zone Status covers a group, so check the other points as well.',
   'On the reception detector, A001, Input shows Fault while the output is off. Now compare the two point rows in Zone 1.',
   'Check which part of the system the heading covers.'),
  'final-check':lesson('Trace an MX record unaided',
   'You’ll move from a fault example to a fresh sample. Give each one a clean start.',
   'Plan the fields you’ll need before you choose a view. There’s no rush to answer.',
   'Try reading your note back without looking at the screen. Could a colleague identify the point and the report?',
   'Look again whenever the sample changes.')
 },
 'main-gent-vigilon':{
  'active-condition':lesson('Find the office sensor',
   'The office has called about a device warning. Let’s see exactly what this Vigilon is reporting.',
   'Active holds current conditions, including faults, fires and disablements. Use Previous and Next to compare the entries and find the right label.',
   'This office record says Lost Device. The location text identifies the sample area. We still need more evidence to explain the loss.',
   'Pair the message with the location text.'),
  'historic-selection':lesson('Select a moment in history',
   'Someone remembers a restore in reception. Let’s bring that entry back up with the event selector.',
   'Historic uses event 1 for the most recent record. The number you select here identifies a saved entry within the list.',
   'Choose event 2 in our sample and read the reception restore with its time. It belongs to an earlier visit.',
   'Check the event number, then read the timestamp.'),
  'label-report':lesson('Whose name is on screen?',
   'You’ve been given the panel name and a device reference. Let’s see which location each label describes.',
   'The local label identifies the panel or node. For a device label, you need the loop and the device address. We’ll stay in the viewing controls.',
   'Compare the local name with the text for Loop 1, Device 1. Imagine using one to find the cabinet and the other to find a room.',
   'Check whether you’re reading a panel or device label.'),
  'final-check':lesson('Take over at the Vigilon',
   'You’ve been asked to check an office report, an entry in history and the cabinet name.',
   'Read each request through once. Let the prompts above the keys guide your next move.',
   'Pretend you’re leaving a short handover for a colleague who hasn’t seen this panel. What would help them retrace your steps?',
   'Give each observation its own line.')
 },
 'main-galaxy-dimension':{
  'zone-state':lesson('Read the Mk7 one line at a time',
   'The display gives you an address, a name and a state. Let’s make a simple sentence out of those three things.',
   'Display Zones gives the present reading for the selected zone. Look for the address on the top line and a descriptor below it where one is programmed.',
   'Read our example aloud. “Zone 1001, Front Door, Open.” The name tells us where to look. Open tells us what the input is reporting.',
   'Keep the address, descriptor and status together.'),
  'log-context':lesson('Go back to the store alarm',
   'The call was about an alarm yesterday morning. The first entry you see is much later.',
   'Display Log opens at the newest event. On this view, B moves earlier and A moves later. The detail can give you the zone text for an alarm.',
   'Find 09:42 on 29 October. The INTRUDER entry opens out to STORE PIR, zone 1004. Read the date as carefully as the time.',
   'Think B for back in time on this log.'),
  resistance:lesson('Two readings, two different units',
   'The zone detail gives you ohms and volts on the same visit. Where does each reading belong?',
   'The ohm symbol marks the resistance of the selected zone. The voltage belongs to the RIO. Write them as separate observations.',
   'Our zone 1001 reads 2000 ohms. That value describes this practice input in this state. Each real setup needs its own criteria.',
   'Give each number a unit and an owner.'),
  'final-check':lesson('Make a Galaxy service note',
   'A colleague wants a store reading, an event and a measurement. Take the Mk7 from here.',
   'Before you answer, look at the address and the view you’ve chosen.',
   'Imagine reading back a note containing just four digits. What would you add so the number made sense tomorrow?',
   'Keep the context attached to every number.')
 },
 'main-texecom-premier-elite':{
  'zone-state':lesson('Describe the front door input',
   '“Front door” sounds clear, but it only gives us a name. Let’s find the rest of the reading.',
   'View Zone Status gives you a zone number and the condition reported now. A programmed function tells you what the input is meant to do.',
   'In Engineer Utils, open View Zone Status. Match Zone 001 to Front door in the job sheet, then read the status word on the keypad.',
   'Say the number, name and status in one breath.'),
  'event-log':lesson('What happened eight seconds later?',
   'The alarm log shows an activation. The next clue is in a wider list.',
   'The full system log includes more kinds of events. Match the date and zone, then compare the seconds on the two timestamps.',
   'On 28 October, Zone 003 shows Alarm at 11:42:02. The system log shows Restore at 11:42:10. Those eight seconds give the alarm some context.',
   'Keep the seconds when two events are close.'),
  resistance:lesson('Make sense of a short reading',
   'The number on this little screen has a letter in the middle. Let’s read it slowly.',
   'Open View Zone Status in Engineer Utils. Leave the reading visible beside the state. In 6k9, the k marks kilo-ohms and sits where you’d put the decimal point.',
   'You could record 6.9 kilo-ohms beside Zone 001 and its displayed state in this exercise. That describes the example setup only.',
   'Keep the chosen zone and its reading together.'),
  'final-check':lesson('Handle a Premier Elite enquiry',
   'The store contact, an earlier alarm and a resistance check are all on today’s list.',
   'Start each task by matching the exact zone or date on the request. There’s time to double-check.',
   'Try saying your observation aloud. Would it make sense to a colleague who can’t see the keypad?',
   'Keep the leading zeroes and the units.')
 },
 'main-scantronic-ion':{
  'zone-state':lesson('Which input says Alarm?',
   'You’ve found an Alarm indication. Let’s make sure you know exactly which input is selected.',
   'Read the number beside the zone type, the programmed name and the status word. That status belongs to the selected input.',
   'In this example, “001 Front Door, Alarm” tells another engineer much more than “alarm showing”. We’ve only looked at one input so far.',
   'Check the number before copying the status.'),
  'log-context':lesson('Trace two minutes in All Events',
   'The log mentions a supply failure. Let’s follow the same supply forward in time.',
   'All Events can show both the failure and a later restoration. Compare the dates and the event descriptions before working out the interval.',
   'On 29 October our panel reports A/C Fail at 09:12. At 09:14 a separate entry records restoration. A present supply check would be a new observation.',
   'Put both timestamps in the note.'),
  resistance:lesson('Read the k in 6k90',
   'A colleague has copied “690” from the display. A single missing letter changes that reading.',
   'Zone Resistances shows a wired zone reading. Here the k both places the decimal point and tells you the scale is kilo-ohms.',
   '6k90 means 6.90 kilo-ohms in our exercise. Write it beside Zone 001 and the state you observed. It’s specific to this sample.',
   'Keep the k or write the unit out in full.'),
  'final-check':lesson('Switch between two i-on inputs',
   'You’ll be looking at the kitchen and a dated alarm record. Watch the requested reference change.',
   'Make a fresh selection for each request. Read the row back before choosing an interpretation.',
   'Imagine a note with two similar zone numbers side by side. Could you still tell which reading went with which one?',
   'Check the digits each time you switch views.')
 },
 'main-orisec-cp':{
  'zone-state':lesson('A zone’s job and its state',
   'You know the input is used for a door. Can you tell what the keypad is seeing right now?',
   'View Zone Status shows one input at a time. The programmed text names it, its function describes its job and the status gives its present reading.',
   'Zone 01 is labelled FRONT DOOR. In our sample it says Active. An activation count, where available, would answer how often it had operated.',
   'Read the status word, even when you know the zone.'),
  'log-context':lesson('Follow the Hall PIR',
   'The hall detector is mentioned twice. Let’s put the two entries in order.',
   'Use the system event log and match the same input number and date. The event description tells you what changed at each time.',
   'On 28 October, Intruder Alarm 02 appears at 14:30. The Hall PIR restore follows at 14:32. Two separate records give us a two-minute interval.',
   'Trace one input through both events.'),
  resistance:lesson('What if the value is blank?',
   'You’ve been asked to write down a resistance. Let’s make sure there really is a reading to copy.',
   'Under System tests, open View Zone Status. Read the number beside the status with its unit. The count after it is a separate value. If the field is absent, you have no measured value to report.',
   'The demo Front Door shows 6.9 kilo-ohms. Keep it with Zone 01 and its setup. Writing zero for an absent reading would invent a result.',
   'A blank field and a measured zero mean different things.'),
  'final-check':lesson('Check the Orisec store input',
   'The store has a current enquiry and an earlier call. Work through both before you report back.',
   'Notice the exact wording on the small display. Keep track of which screen you’re in as you move between tasks.',
   'Try giving a handover without saying “it”. Naming the point every time can make an error easier to spot.',
   'Read the full label, even on a familiar input.')
 },
 'main-menvier-mseries':{
  'zone-state':lesson('Keep all four digits',
   'Someone’s asked for the front door reading. Let’s give them a note they can match to this M-Series keypad.',
   'View Zones pairs a four-digit number with the programmed text. Read the selected zone’s status separately from its configured role.',
   'The first sample shows 0001, Front Door, Active. Keeping those leading zeroes makes the note look just like the display.',
   'Copy the reference as the keypad presents it.'),
  'log-context':lesson('Put the Store PIR alarm in context',
   'You’ve been told an alarm was reset. Let’s find the original event and give it a time.',
   'The log pairs each event type with a date and time. Look at any further details offered for that entry. Later actions have their own records.',
   'At 10:35:00 on 29 October, ALARM 0004 points to the Store PIR. You’d use View Zones for a fresh reading of that input.',
   'Keep the event wording with its timestamp.'),
  readings:lesson('Which report gives you volts?',
   'You need a supply value and a front door reading. The two numbers describe very different things.',
   'Panel Voltage reports the supply available to auxiliaries and peripherals. Zone Resistance gives the selected input’s resistance. The units help you tell them apart.',
   'Our 13.72 volts belongs on the supply line. Look for K Ohms on the zone line. Remote readings can be rounded.',
   'Name the report and include the unit.'),
  'final-check':lesson('Finish the M-Series visit',
   'You’ll move between the store, the event history and the front door.',
   'Check which four-digit reference matters for each request. Give the display time to change before reading it.',
   'Think of the two reports we compared earlier. Could another engineer follow your notes to the right one?',
   'Write each observation in its own field.')
 },
 'main-pyronix-enforcer':{
  'wireless-state':lesson('Read a one-letter status',
   'The Enforcer can tell you about a wireless input in a single letter. Let’s start with two you can remember.',
   'In this wireless View Inputs report, O stands for Open and C stands for Closed. Battery and supervision conditions have separate indications.',
   'Read “01 FRONT DOOR O” as “Input 01, Front Door, Open”. You can now describe that input without guessing anything about the battery.',
   'Match the letter to the selected wireless input.'),
  'log-context':lesson('Which log holds the reader event?',
   'You’ve been asked about a mains failure and an early reader event. One list won’t answer both requests.',
   'The Panel Log records system events. The Access Log covers access-control activity. Check the time on the individual event you open.',
   'Look in the Panel Log for the 09:12 mains failure. Then change lists to find the 07:58 reader event. The reader record tells us about that moment.',
   'Choose the log by the source of the event.'),
  identity:lesson('Panel, hub or Wi-Fi?',
   'A request for “the version” can mean several things on this system. Let’s narrow it down.',
   'Software Revision can identify different parts of the system. Check the heading as you move between the panel, hub and internal Wi-Fi entries.',
   'V11 DEMO is our fictional panel label. Imagine how confusing it would be to enter that value against the hub.',
   'Give the component and its version together.'),
  'final-check':lesson('Give an Enforcer handover',
   'A door check, an alarm enquiry and a software query have arrived together. Take each one in turn.',
   'The screen is small. Look at the heading and the full line of text before answering.',
   'Imagine the person receiving your report has a different Enforcer in front of them. How will they know which part you inspected?',
   'Read the precise field the question asks for.')
 },
 'main-ade-accenta-optima':{
  'event-details':lesson('What’s behind entry 248?',
   'The keypad says INTRUDER. The contact wants to know which part of the building the record refers to.',
   'Find the event by its number and open the extra detail. The number in the list identifies the event. The detail can identify a zone.',
   'Our entry 248 opens to Zone 2, Hall. Writing both numbers makes it clear how you found the room.',
   'Keep the event number beside its zone detail.'),
  chronology:lesson('A supply story in two entries',
   'The power went off and came back. Can you put a time against each change?',
   'Look for MAINS FAIL and MAINS OK on the same date. Other events can appear between them, so compare the labels as well as their numbers.',
   'Event 247 reports failure at 10:31. Entry 249 reports restoration at 10:35:12. That’s four minutes and twelve seconds in our example.',
   'Follow the message and time through the log.'),
  identity:lesson('Find the software on the LCD',
   'You’re updating an equipment list. The last person wrote the model and left the version blank.',
   'The system version view displays software identification. You can read it without changing any flags or settings.',
   'The example reads Accenta Optima, Version 1.00. Copy both parts into a practice record so the version has a model to go with it.',
   'Pair the software with the model you read.'),
  'final-check':lesson('Revisit the Accenta records',
   'You need the detail behind one event, another entry by time and the software identification.',
   'Take the keypad yourself. Check which kind of reference you’ve been given before opening each view.',
   'Imagine having to find the same item tomorrow. Would your note lead you back to the exact entry?',
   'Read the whole display before moving on.')
 },
 'main-risco-lightsys2':{
  'zone-state':lesson('Compare the door and the store',
   'You’ll see two different LightSYS examples. Before reading the state, check which zone is selected.',
   'Zone Status gives the current state of an individual zone. Use its number and programmed name to keep similar-looking screens apart.',
   'In the first sample, Front Door 01 is Open. On the normal sample, Store PIR 04 is Closed. Both the input and the scenario have changed.',
   'Name the input and sample before the state.'),
  'log-context':lesson('Find the store event by time',
   'A caller remembers an alarm at about half past two. We need a dated entry we can point to.',
   'The Event Log records the zone, event and timestamp. Alarm Memory gives a shorter alarm list. The full log gives you room to follow related events.',
   'On 29 October the 14:29 alarm shows Z=04. Link that number to Store PIR, then look for the same input on any later restore.',
   'Follow the zone ID as the time changes.'),
  identity:lesson('Which line identifies firmware?',
   'The service screen offers several identifiers. Let’s choose the one the software enquiry actually needs.',
   'Service Info groups information about the system. Look for System Version when you need the installed firmware. The panel’s own identifier has a different entry.',
   'The simulator says FINDR demo baseline. Treat that as a practice software label and leave the hardware identifier separate.',
   'Read the field name along with its value.'),
  'final-check':lesson('Pick up the LightSYS call',
   'There’s a question about the store, a specific log time and a request for software details.',
   'Read the complete request first. Watch for the moment you need a different view of the system.',
   'Think back to the two zone samples. Would your answer still make sense if the sample changed?',
   'Base each answer on the screen in front of you.')
 },
 'main-hkc-quantum70':{
  'open-zone':lesson('Find the open front door',
   'The menu says Open Inputs and offers several lists. Let’s choose one that answers the door enquiry.',
   'The Quantum separates open zones, points and tampers. Start with the open-zone view and read the number beside the name.',
   'Our 001 Front door appears as Open. That tells us about the selected zone in this sample. Another input needs its own check.',
   'Choose the list, then match the input.'),
  'open-tamper':lesson('Same door, different indication',
   'The front door is back on screen. This is a different practice example. Check the list heading before you describe it.',
   'Show Open Tampers gives tamper indications their own view. A matching name in two exercises can hide a change in the reported condition.',
   'Zone 001 now appears under tampers. Copy the Tamper indication and leave the physical cause open for investigation.',
   'Read the condition as carefully as the name.'),
  'log-context':lesson('Which alarm came first?',
   'The office and front door both appear in the history. Let’s work out the order.',
   'View Log opens at the newest entry. Browse back, matching each zone number to its own timestamp.',
   'The Front door at 10:14 appears before the Office entry at 10:12 as you browse. In time order, the Office alarm came first.',
   'Read the times before retelling the sequence.'),
  'final-check':lesson('Move between Quantum reports',
   'You’ve got two current examples and a request from the log. See if you can choose the view for each one.',
   'Familiar zone text can be tempting. Wait until you’ve read the heading before you decide.',
   'Imagine giving a note to someone who only knows the room name. Which other details would help them check it?',
   'Describe exactly what the selected list shows.')
 },
 'field-cast-zfp-service':{
  'engineer-start':lesson('One ZFP zone, one clear scope',
   'You’re looking after reception in this simulation. The workshop needs to stay exactly as it is.',
   'The fictional engineer role opens the practice controls. Read the level heading, then compare both zone rows before and after selecting the test.',
   'Reception should show ON TEST while the workshop stays NORMAL. In this walk test, a detector response alone tells you nothing about sounder operation.',
   'Check the zone you selected and the one you left alone.'),
  'restore-and-logs':lesson('An empty list can be misleading',
   'The reception detector has responded. Tests has nothing left on its list. Is the zone still in test mode?',
   'Tests tracks the devices still outstanding. The zone list shows the saved test state. Check both in the simulator before moving on to the log.',
   'After the last response, compare the empty list with the reception row. Finish the exercise and check both zones read NORMAL. Then look up the stored event separately.',
   'Check what remains to test and what remains on test.'),
  devices:lesson('Check the original point as well',
   'The training loop has a spare. Let’s see what has changed and what was already there.',
   'A discovery result gives you a starting point. Device Manager lets you check a particular loop address and type. An existing disablement has its own scope.',
   'Look up the new sample record, then return to the original reception detector at 017. Compare their details before reviewing the existing disablement.',
   'Check the new record and a known original.'),
  'final-check':lesson('Run the workshop visit',
   'You’re taking a different zone this time. The site contact also wants two older records.',
   'Take the requests in their given order. Keep your observations from the exercise clear enough for a colleague to follow.',
   'Earlier you checked an unchanged zone as well as the one you worked on. Think about what you’ll want to see before leaving this visit.',
   'Pause at each handover point and read the screen.')
 },
 'field-gent-vigilon-service':{
  start:lesson('Let the prompts guide your fingers',
   'The Vigilon’s function keys stay still while their jobs change. Watch the words immediately above them.',
   'Use Test/Eng in the simulator to enter the fictional engineer session. Follow the prompts through to the zone-number row. Highlighting an item alone leaves a choice to make.',
   'On that row, F2 is labelled Enter. After confirming the practice selection, check which zone is actually on test.',
   'Read the label above the key every time the page changes.'),
  close:lesson('Watch what happens after a response',
   'The reception sensor has responded and the panel has gone quiet again. What’s happened to the test selection?',
   'The simulated input can return to normal while Zone 1 is still selected for testing. Check the input and the zone as two separate things.',
   'Watch the reception response, restore the practice input and look at Zone 1. After finishing the test, verify the zone state again.',
   'A quiet panel is your cue to check the saved state.'),
  diagnostics:lesson('Follow the loop as well as the device',
   'There’s a restore at reception and a lost sensor in the office. Could one explain the other?',
   'Use Historic for the dated sequence and Active to check what remains. When reading a label, match both the loop and device number.',
   'The reception restore at 08:50 belongs to Loop 1, Device 1. The office event at 09:00 belongs to Device 3. Try spotting the difference before reading the location text.',
   'Match loop, device and time before linking two records.'),
  final:lesson('Take the Vigilon visit yourself',
   'You’ve practised with reception. Now follow each request on the simulated panel at your own pace.',
   'Read the scope of each task and decide what evidence you’ll need to collect before leaving that screen.',
   'Imagine someone questioning one line of your service note. Could you bring the exact record back up?',
   'Make every observation easy to retrace.')
 },
 'field-gent-vigilon-plus-service':{
  zone:lesson('What changed in Zone 1?',
   'You’re back at the Plus practice cabinet. Let’s follow one fictional detector through a complete exercise.',
   'Entering the practice role, selecting a zone, observing a response and checking restoration each give you different information.',
   'Compare the Zone 1 screen before the response with the display after ending the exercise. Look for the point where the test state actually changes.',
   'Observe the response, then prove the final state.'),
  isolation:lesson('Keep two selections in view',
   'The training brief names two independent selections. Let’s make a separate line for each.',
   'The master and the simulated sector have their own states. A zone number describes something different from an output sector. Stay within this fictional exercise.',
   'Watch the two state labels as the trainer changes one at a time. After the practice input clears, account for both selections again.',
   'Follow each item from its original state back to that state.'),
  loop:lesson('Notice the pause after Started',
   'The first encouraging message has appeared. Keep watching the loop status a little longer.',
   'The trainer separates Stopped, Started and Complete. These are different stages of the simulated loop exercise. Verification follows completion.',
   'When Started appears, pause and predict the next change. Compare the screen again when Complete appears, then check the final verification.',
   'Name the stage you can actually see.'),
  final:lesson('Finish the Plus bench exercise',
   'The combined exercise brings the scope and loop observations together.',
   'Read the brief once before touching a key. Keep track of the original state as you follow the simulated visit.',
   'Imagine handing the bench over to someone who missed the first half. What would help them understand what you saw?',
   'Check the full display before you finish.')
 },
 'field-cast-zfp-diagnostics':{
  psu:lesson('Connected for how long?',
   'The display says the standby battery is connected. Someone asks how many hours it will last.',
   'Show PSU Status gives a snapshot of supply and standby indications. A capacity assessment would take different evidence. Then we’ll consider where the cabinet can be reached.',
   'Our sample says “Demo connected”. Copy that wording and leave the runtime question open. For the siting questions, picture someone actually trying to read the display.',
   'Separate what’s connected from what’s been measured.'),
  loop:lesson('Look at the whole loop report',
   'You need a reading for Loop 1. The voltage catches your eye, but there’s another field worth taking with it.',
   'Show Loop Status presents the voltage and isolator condition together. Both belong to the selected loop. Individual devices need their own checks.',
   'Our sample shows 36.0 V. Add the isolator indication to your note. Then consider whether the cabinet position makes the display easy to see and the buzzer easy to hear.',
   'Pair the voltage with the loop and isolator indication.'),
  system:lesson('Give support a useful identifier',
   'Support needs to know which part of the ZFP you’re describing. Start with System Details.',
   'The loop driver and node fields give different pieces of information. Keep the displayed field names with the values you copy.',
   'Read the sample loop driver line first, then find the node. For the mounting questions, picture removing and refitting the lid in the space available.',
   'Keep the component and the site reference separate.'),
  'final-check':lesson('Prepare a ZFP support handover',
   'Someone else needs to pick this job up from your notes. You’ve got three report requests and a siting review.',
   'Decide what each request needs before picking a page. Check the scope of any conclusion you draw.',
   'Picture a colleague reading a bare version number or voltage. What words would make it useful to them?',
   'Give each observation a heading and a clear scope.')
 },
 'field-simplex-color-system-info':{
  cards:lesson('Read across the card list',
   'The controller and display have both been mentioned in a support call. Which revision goes with which card?',
   'Open Card Revisions under System Info. Treat each row as a pair, the hardware name and the revision printed next to it.',
   'In this example the controller reads Example A and the display reads Example B. Cover the names in your mind and see how quickly the letters lose their meaning.',
   'Write the card name first, then its revision.'),
  software:lesson('Two applications with matching values',
   'Both rows show the same version in our example. Would you still record them separately?',
   'Software Revisions identifies the loaded applications. The panel and the touchscreen have separate rows even when the version strings match.',
   'Try making two lines in a support note. Put the panel application on the first and the touchscreen application on the second. Keep both labels.',
   'Matching numbers can belong to different applications.'),
  status:lesson('What did the card report prove?',
   'The cards both read Normal. Before you tell support, think about how wide a claim that lets you make.',
   'Card Status covers the listed cards. It gives no individual detector test result. Panel Serial Number supplies a separate identifier for the cabinet.',
   'Report the two fictional card states, then add DEMO-4100ES as the example panel serial. Now support can tell the equipment and the observation apart.',
   'Keep state, revision and serial in different fields.'),
  'final-check':lesson('Complete the support call',
   'The caller has three precise questions about the 4100ES. Pick the screen that supports each answer.',
   'Go one request at a time. The menu names look similar, so pause to read the full heading before selecting.',
   'Imagine passing the completed note to another engineer. Would the labels still tell them what each value describes?',
   'Read back the component and the value as a pair.')
 },
 'dualcom-pro-4':{
  'orisec-link':lesson('Trace the practice link',
   'The training unit is beside an Orisec keypad. Let’s follow the connection from the supplied lead to the account details.',
   'Use the labels in the fictional diagram to identify the connections. The communicator settings and panel settings are separate checks. Lead colour alone is an unreliable guide.',
   'In this exercise the Account field identifies the training account. Number is a separate field. Watch what happens to the indicators during the simulated restart.',
   'Check the label at each end and the selected profile.'),
  'paths-and-receipt':lesson('Watch the lamps change with time',
   'You’ve spotted amber on C. Was that during startup, or was the communicator already at rest?',
   'In this simulator a steady amber C at rest indicates a lost path. Use the path view to investigate. Seeing activity locally and confirming receipt are separate checks.',
   'Follow a test call from the simulated keypad. Notice the panel activity light, then look for the corresponding receiving-centre record.',
   'Match the lamp pattern to the stage of the exercise.'),
  'fire-routing':lesson('Follow each signal in the training rig',
   'You’ve been given an unidentified interface and some loose parts. How much of the intended design can you actually establish?',
   'Start by checking the supplied evidence. The second scenario is a separate fictional design with defined signal directions. Treat its mapping as specific to that exercise.',
   'Follow a practice event out to the receiving centre, then trace what comes back. Compare that with a fault and its restore. Give each direction its own line.',
   'Keep the two designs separate and flag missing evidence.'),
  'final-check':lesson('Decide what you can hand over',
   'You have a fresh indicator pattern and an incomplete set of records. Give the next engineer an honest account of the exercise.',
   'Read the new sample in full before making your decision. Keep what you observed separate from what you expected.',
   'Imagine another engineer asking you to point to the evidence for every item you’ve signed off. Which screen would you show?',
   'Be precise about what you could verify.')
 }
};

// The course engine can resume an older saved edition. Its first practical
// may be completely different even when the lesson ID stayed the same.
const previous={
 'mxpro5-mx5404':{
  'fault-point':lesson('Follow a corridor fault down to the point',
   'We have a zone number. Now let’s get enough detail to find one input within it.',
   'Open the affected zone, then the input and the detail. Look for the node, loop and address. A separate workshop exercise lets you compare the test indication.',
   'The corridor record gives Zone 0012, Loop 2, address 031. These numbers describe different parts of one reference.',
   'A zone narrows the search. Point details finish the reference.'),
  history:lesson('Narrow the log to fires',
   'There’s a lot of activity on the MxPro. We’re looking for an earlier fire entry.',
   'Fire Events Only narrows the history. Down takes you to earlier records here and Up moves back towards recent ones.',
   'Entry 0101 gives you a historical reference. Read the point origin and timestamp alongside it.',
   'Keep the log entry number separate from the point address.'),
  'input-report':lesson('Move from input to output',
   'There’s a lobby detector to check, a workshop test to finish and a sounder to identify.',
   'Inputs gives the selected detector’s mode. Outputs provides a different list of points. Open the details for their type and state.',
   'Our lobby detector shows Enabled. Compare that with the response you observe during the workshop test. The two observations answer different questions.',
   'Name the type of point and the evidence you saw.')
 },
 'sentri-one':{
  'active-faults':lesson('Follow the second active fault',
   'The first fault on the screen is only part of the picture. Let’s find another one.',
   'Use the five keys to browse Active Fault Events. Read the loop, device and zone on the selected item. A separate scenario introduces the test light.',
   'Device 008 belongs to Loop 01 and Zone 2 here. The message beside those numbers tells you the reported condition.',
   'Read the whole entry before you move on.'),
  'historic-pair':lesson('Pair a loss with its clearance',
   'We’re going to follow a single store device through two different events.',
   'Historic opens at the most recent entry. Match the same device and loop as you browse, then use the times to reconstruct the sequence.',
   'Follow Device 014 on Loop 01. A later clearance for that device leaves the other devices’ records to be checked separately.',
   'Match the point before comparing the times.'),
  'present-vs-past':lesson('Can a quiet panel remember a fault?',
   'The current list is quiet. The store still appears in Historic. Let’s see how that can happen.',
   'The active list tells us about current faults. Historic keeps the older records. When you run the separate zone test, look for its saved final state.',
   'The old store entry names Device 014. It’s still in history on the normal sample even when the active list is empty.',
   'Read the list heading before describing the event.')
 },
 'field-cast-zfp-service':{
  devices:lesson('Check the new practice spare',
   'The discovery screen has found a spare. Let’s verify the record it created.',
   'Read the individual device in Device Manager. When you review the existing disablement, check whether it concerns one point or a whole zone.',
   'Use the new entry’s loop and address to find it again. Compare its label with the separate disablement you’re asked to inspect.',
   'Verify the record and the scope of each indication.'),
  'final-check':lesson('Close the reception exercise',
   'You’ve got a test to complete and a request for historical information.',
   'Read each task through and decide what you need to see before leaving the screen.',
   'Picture someone asking you to bring up your last observation again. Would you remember how to find it?',
   'Check what the caller actually asked for.')
 },
 'field-gent-vigilon-service':{
  diagnostics:lesson('Compare two views of the Vigilon',
   'You’ve been given a device number. Let’s work out what else you need to find the right record.',
   'Historic opens at the newest entry. Active shows what remains present. Device labels depend on both the loop and the address.',
   'Try comparing Device 1 on two different loops. The address alone would leave you with two possible choices.',
   'Read the loop number with every device address.')
 }
};

// Close-ups of the training screens make the tabs and counters legible. The
// figures are orientation aids only. Every live value comes from the simulator.
const closeUps={
 'c-tec-cast-zfp':'c-tec-cast-zfp-course-emulator',
 'c-tec-cast-zfp-service':'c-tec-cast-zfp-course-emulator',
 'simplex-4100es':'simplex-4100es-course-emulator'
};
const closeUpFocus={
 'cast-zfp':{
  'active-point':'Find Faults at the top. See how its count changes in the exercise.',
  'event-history':'Spot Menu at the bottom left of the blue screen.',
  'read-only-report':'Find the small status lights beside the screen, then look for details in the reports.'
 },
 'field-cast-zfp-service':{
  'engineer-start':'Locate the Tests tab on the top row of the touchscreen.',
  'restore-and-logs':'Find Tests above and the Test indicator below. Watch both in the practical.',
  devices:'Spot the separate Faults and Disablements headings.'
 },
 'field-cast-zfp-diagnostics':{
  psu:'Look for the green Power light above the other indicators.',
  loop:'Follow the left edge of the blue screen down to Menu.',
  system:'Find the panel name on this example screen.'
 },
 'simplex-4100es-colour':{
  'card-report':'Spot the four event counts to the left of Menu.',
  'software-report':'Find the Menu key next to Home on the touchscreen.',
  'panel-identity':'Spot the 4100ES model number below the display.'
 },
 'field-simplex-color-system-info':{
  cards:'Find the Menu button on the bottom edge of the screen.',
  software:'Notice the row of counters to the left of the menu controls.',
  status:'Locate the status message along the top of the display.'
 }
};

// Orient the learner to a relevant detail before moving to the interactive
// display. A full cabinet reference returns for the independent check.
const observations={
 'mxpro5-mx5404':{
  'fault-point':'Find the indicator bank below the screen. What extra detail can the display give you?',
  history:'Spot the up and down arrows on the round pad beside the display.',
  'input-report':'Look for the right arrow. In the point list you’ll use it to open details.'
 },
 cf3000:{
  'active-faults':'Find the numbered grid on the left and the touchscreen on the right.',
  'log-order':'Look at the screen area where you’ll choose both a filter and a direction.',
  'history-context':'Compare the size of the zone grid with the screen where you’ll read one event.'
 },
 taktis:{
  'controller-report':'Find the colour screen between the two banks of indicators.',
  'event-detail':'Focus on the display above the printer. That’s where the event details will appear.',
  'system-info':'Look at the touchscreen. We’ll use several pages inside that same display.'
 },
 'sentri-one':{
  'active-faults':'Spot the outer two keys in the row of five. Watch their prompts change.',
  'historic-pair':'Find the plus and minus keys either side of the centre key.',
  'present-vs-past':'Look for the four columns of indicators below the navigation keys.'
 },
 'main-ctec-cfp':{
  'lamp-check':'Locate the controls just to the left of the two long rows of lights.',
  'zone-indication':'Trace down from one white zone label through the two rows of lights.',
  'specific-fault':'Look below the zone rows for the individual fault indications.'
 },
 'main-kentec-sigma-cp':{
  'lamp-check':'Count the round controls below the lights. We’ll use just one for this check.',
  'zone-indication':'Find the two groups of four zones above the round controls.',
  'specific-fault':'Find the group of general status lights to the left of the numbered lamps.'
 },
 'main-gent-nano':{
  'current-fault':'Notice how the display sits above the indicator columns.',
  'historic-event':'Spot the small navigation keys between the two outer buttons.',
  'loop-report':'Look at the two ends of the display. The prompts sit above the outer keys.'
 },
 'main-ctec-xfp':{
  'fault-point':'Find the long display directly above the numbered zone lights.',
  'stored-history':'Find the up and down arrows to the left of the screen.',
  'alarm-counter':'Spot the separate display and indicator rows. We’ll read one number on the display.'
 },
 'main-fike-twinflex':{
  'current-zone':'Look for the eight zone positions beneath the screen.',
  'event-filter':'Find the small display between the status lights and zone indicators.',
  'software-report':'Spot the Fike name above the display. We’ll look for the software label inside it.'
 },
 'main-minerva-mx':{
  'current-point-fault':'Find the blue numeric keys to the right of the green screen.',
  'event-position':'Look at the top of the display. Which time belongs to the record you select?',
  'point-status':'Count the soft keys below the display, from F1 on the left to F5 on the right.'
 },
 'main-gent-vigilon':{
  'active-condition':'Find the indicator strips to either side of the screen.',
  'historic-selection':'Notice the row of indicators above the display. Our event numbers will be on the screen.',
  'label-report':'Spot the Vigilon badge at the bottom right. Where would you find the site’s own name?'
 },
 'field-gent-vigilon-service':{
  start:'Find the display at the top. Watch its lower edge when we open the engineer simulator.',
  close:'Locate the indicator banks around the display. Keep them in view during the test.',
  diagnostics:'Focus on the central screen. We’ll compare two very similar references there.'
 },
 'main-galaxy-dimension':{
  'zone-state':'Spot the wide display above the blue keys. Look at the top line first.',
  'log-context':'Look at the right-hand column. Can you find A and B above the Enter key?',
  resistance:'Find the two rows of text space above the numeric keys. Watch for the units.'
 },
 'main-texecom-premier-elite':{
  'zone-state':'Look for the blue screen just above the Texecom name.',
  'event-log':'Notice how wide the display is. We’ll need the timestamp right down to the seconds.',
  resistance:'Look at the narrow display. This keypad uses a short way of writing kilo-ohms.'
 },
 'main-scantronic-ion':{
  'zone-state':'Find the small keypad in front of the larger enclosures.',
  'log-context':'Pick out the navigation pad just below the keypad display.',
  resistance:'Locate the screen above the number keys. Watch how the reading fits on one line.'
 },
 'main-orisec-cp':{
  'zone-state':'Find the short display above the number keys on this example Orisec keypad.',
  'log-context':'Spot the clock on the blue display. Each event will have its own time too.',
  resistance:'Notice the small display area. Keep the unit attached to the number you read.'
 },
 'main-menvier-mseries':{
  'zone-state':'Find the arrows down the left of the four-column keypad.',
  'log-context':'Look for the clock on the blue screen. We’ll compare it with a recorded event time.',
  readings:'See the two lines on the display. Read the report name before its value.'
 },
 'main-pyronix-enforcer':{
  'wireless-state':'Notice the short display between the grilles. A single letter can carry a whole status.',
  'log-context':'Find the clock on the lower line. Each log entry will have a time of its own.',
  identity:'Look for the model text above the time. We’ll open the software report next.'
 },
 'main-ade-accenta-optima':{
  'event-details':'Spot the green display above the first row of numbers.',
  chronology:'Find the Power light beside the screen. Earlier changes are stored in the log.',
  identity:'Locate the LCD above the keys. We’ll look for the model and version there.'
 },
 'main-risco-lightsys2':{
  'zone-state':'This is the control box. We’ll use its simulated keypad to see individual inputs.',
  'log-context':'There’s no event display on the front of this enclosure. Follow the keypad view next.',
  identity:'Spot the small badge on the cabinet. We’ll use the keypad to find the installed version.'
 },
 'main-hkc-quantum70':{
  'open-zone':'Locate the small keypad behind the open cover.',
  'open-tamper':'Find the blue display on the left. The heading will change in this exercise.',
  'log-context':'Look for the row of indicators below the screen. The dated records appear above them.'
 },
 'dualcom-pro-4':{
  'orisec-link':'Locate the green terminal strip along the lower edge of the training unit.',
  'paths-and-receipt':'Find the lamps above A, B and C, then the separate Panel lamp on the right.',
  'fire-routing':'Find the groups labelled Relays and Pins on this simplified diagram.'
 }
};

export function storyFor(course,stage){
 const trainer=course?.trainerId;
 const [asset,focus]=figures.get(trainer)||[];
 const illustration=trainer==='dualcom-pro-4';
 const id=typeof stage==='string'?stage:stage?.id;
 const key=course?.id;
 const lessonData=typeof stage==='string'?[...(course?.lessons||[]),course?.finalCheck].find(l=>l?.id===id):stage;
 const edition=course?.contentRevision||1;
 const known=!course?.authorSupplied&&!course?.libraryPackId&&Object.hasOwn(scripts,key);
 const old=known&&edition===1&&Object.hasOwn(previous,key)?previous[key]:null;
 const script=old&&Object.hasOwn(old,id)?old[id]:known&&Object.hasOwn(scripts[key],id)?scripts[key][id]:null;
 const closeCaption=script&&Object.hasOwn(closeUpFocus,key)&&Object.hasOwn(closeUps,trainer)&&closeUpFocus[key][id];
 const file=closeCaption?closeUps[trainer]:asset;
 const photo=illustration?dualcom:file?'./panels/'+file+'.webp':'';
 const detail=script&&!old&&Object.hasOwn(observations,key)&&observations[key][id];
 const overview=illustration?'Spot the three lettered keys and the separate Panel light.':focus;
 const picture={photo,illustration,focus:closeCaption||detail||overview||'Look for the heading and the controls in the practice view.'};
 if(script)return {...picture,...script,authored:true};
 // Imported packs keep their own text and their own attribution. The only
 // image they can select is the built-in reference for an installed trainer.
 const task=lessonData?.tasks?.find(t=>t.kind==='practical');
 const final=lessonData?.id===course?.finalCheck?.id;
 return {...picture,authored:false,
  title:lessonData?.title||course?.title||'Meet the practice panel',
  brief:lessonData?.briefing||lessonData?.summary||course?.scope||'Let’s look at what this exercise asks you to find.',
  explain:final?'Read each request in full and decide which view you need before selecting a control.':
   (lessonData?.briefing&&lessonData?.summary)||task?.explanation||'Read the selected item and its heading together. Which part answers the question?',
  example:final?'Imagine handing your notes to someone else. Could they find the same record from your description?':
   task?.prompt||'Read the observation aloud and name the screen it came from.',
  takeaway:final?'Check the evidence before you answer.':task?.hint||'Keep the displayed reference with your observation.'};
}
