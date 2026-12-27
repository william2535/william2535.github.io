// Tutor captions describe a move. The Plus trainer supplies all display and lamp data.
// Independent checkpoints are observable outcomes, with a reference route for replay.
const customer='practice-role:al2';
const task=(keys,aim)=>[keys,aim,aim];
const manual='Honeywell Gent · Vigilon Plus operating instructions 4188-1098, issue 3';
// Erase existing text using the cursor and Del on the practice keyboard.
// The two fixtures start with the cursor at the first character.
const erase=text=>('label-right '.repeat(text.length)+'delete '.repeat(text.length)).trim();
const save='menu f2 f4 enter f4 f3 f2';

export const foundations=[
 {
  title:'Meet the Vigilon Plus',
  site:'Alder House · Reception',
  objective:'Recognise the normal display and check the indicator lamps.',
  intro:'The receptionist asks whether that little green light means everything’s working. Before you touch a key, take in the whole front of the panel. That light tells us one useful thing.',
  lesson:[
   {title:'Check the model first',body:'The front of the cabinet is the fascia. FINDR’s classic Vigilon is marked VIG1. Here we’re using the dark VIGPLUS-24 or VIGPLUS-72. Match the model to its own instructions before relying on familiar menus.'},
   {title:'Read the screen and the lamps together',body:'Green Power means a supply is present. On our quiet site you’ll see Panel Healthy on the screen (LCD), with Power lit on its own. That’s a useful starting point. We still haven’t checked a single detector.'},
   {title:'Find the controls',body:'With the outer door closed, level 1 lets you read the display and scroll fire events. Open it in FINDR to see the inner door controls at level 2. Level 3 is our separate engineer practice role. Never enter a real code here.'},
   {title:'Watch for a brief change',body:'Menu brings up four choices. Each function key, F1 to F4, takes the name shown above it. Under Test/Eng, Disp Test blanks the display and lights the indicators for about four seconds. We’re practising the visual check only.'}
  ],
  source:manual+', pp. 7–11, 20–21. Plus installation instructions 4188-1100, p. 15. Roles are simulated. The hardware buzzer tones are omitted.',
  demo:{setup:'',brief:'Check the Plus at reception, then leave it as you found it.',steps:[
   ['demo-door','Open the outer door. The controls are in reach now. Look back at the green Power lamp. Opening the door hasn’t changed the supply.'],
   ['menu','Bring up the main menu. Find Test/Eng at the right of the screen.'],
   ['f4','Choose Test/Eng. Look across to the left now. F1 has changed from Control to Disp Test.'],
   ['f1','Run the display check. Look for the blank screen, the zone lights and the red and amber lamps together.'],
   ['display-finish','Let the check finish. Look for the normal message and just the green lamp again. A lamp that stayed out during the check would need reporting.'],
   ['demo-door','Close up. You can still read the panel. That’s the view the receptionist will see.']
  ]},
  solo:{setup:'demo-model-72',brief:'At the annexe there’s a VIGPLUS-72. Check its display and lamps, wait for normal status and leave the door closed.',steps:[
   task('demo-door menu f4 f1','Run the visual display check.'),
   task('display-finish','Wait for the normal screen and green Power lamp.'),
   task('demo-door','Leave the panel at level 1.')
  ]},
  checks:[
   {q:'What can you tell the receptionist from the green Power lamp alone?',answers:['All detectors have passed','The panel has a supply','Every output has been tested'],correct:1,why:'Power tells you about supply. To describe the panel’s condition, read the message and the other lamps as well.'},
   {q:'All the lamps lit up during Disp Test. What have you actually checked?',answers:['The visual indicators and screen','A detector in every zone','The engineer access level'],correct:0,why:'You saw the display clear and return, and could check the lamps. No detector was operated.'}
  ],
  recap:'You found the controls and watched the panel return to its usual display. On site, note the starting condition and agree the scope with the responsible person before any work.'
 },
 {
  title:'Read the event trail',
  site:'Birch Mill · Occupied offices',
  objective:'Separate a current condition from an earlier entry in the log.',
  intro:'We’re replaying a training incident after the office drill. Three reports came in close together. Let’s find where the first one came from and what followed. In a real alarm, follow the site fire procedure immediately. Never delay it to browse records.',
  lesson:[
   {title:'Keep the first report in sight',body:'Red Fire and the lit zone numbers draw attention to the affected areas. Next and Previous scroll the fire reports. The first stays at the top so you can compare it with later ones underneath.'},
   {title:'Give the engineer a precise location',body:'A zone describes an area. A loop is a circuit serving devices. An address picks out one device on that loop. For example, L2 A7 means loop 2, address 7. The zone number could be entirely different.'},
   {title:'Read both amber indications',body:'Fault flags a problem, such as losing contact with a device. Disablement means a function or point has been taken out of service. If both show, account for each separately. A lost device message alone can’t tell you the cause.'},
   {title:'Choose the right list',body:'Info → Active lists what’s outstanding now. Info → Historic includes earlier events, with number 1 the newest. Check the heading and time. Even a restoration entry only describes what happened at that moment.'}
  ],
  source:manual+', pp. 8–9, 14–19, 22–23. The times, addresses and event order belong to the fictional site.',
  demo:{setup:'demo-scenario:fire',brief:'Trace the three fire reports, then compare the current list with the log.',steps:[
   ['next','Find the reception call point at the top. Next brings the workshop report underneath. Two areas are involved.'],
   ['next','Read the third report. We’re back in reception, but this time it’s an optical detector. Three events can light just two zone numbers.'],
   ['previous','Go back one. The workshop heat detector is easier to pick out now. The first event is still there.'],
   ['demo-door menu f3','Open the controls and choose Info. We’ll read the details without changing the incident.'],
   ['f1 f2','Choose Active and the on-screen Enter. Record 1 identifies the reception call point on loop 1, device 1.'],
   ['f3','Use the Next prompt in this list. Read the workshop details across the line. Zone 2, loop 1, device 18.'],
   ['f4','Quit takes us to status. The red lamp stays on because leaving a list doesn’t clear an event.'],
   ['menu f3 f2','Return to Info and choose Historic. The number it wants now is a position in the log.'],
   ['digit-1 f2','Ask for the newest record. Compare its time with the first fire. The most recent is the optical detector at 10:23:19.'],
   ['f3','Move one record further back. The time goes back to 10:22:12. This is the workshop entry we saw in Active.']
  ]},
  solo:{setup:'demo-scenario:mixed',brief:'A caretaker reports two amber lamps. Read both outstanding entries, then check the latest log entry and the one before it. Leave the conditions untouched.',steps:[
   task('demo-door menu f3 f1 f2','Read the first active event, including its loop and address.'),
   task('f3','Read the second active event.'),
   task('f4 menu f3 f2 digit-1 f2','Find the newest historic record.'),
   task('f3','Read the preceding historic record.'),
   task('f4','Return to status with both conditions still present.')
  ]},
  checks:[
   {q:'You see a restoration at 09:08 in Historic. How would you check for an outstanding problem now?',answers:['Read only the 09:08 entry','Count the records in Historic','Check Active and the current indications'],correct:2,why:'A later fault can arise after an earlier restoration. Active and the fascia tell you what’s showing now.'},
   {q:'The stores report says Zone 3, L2 A7. Which pair identifies the device?',answers:['Loop 2, address 7','Loop 3, address 2','Loop 7, address 3'],correct:0,why:'Zone 3 describes the area. The engineer looking through the directory needs both the loop and the address.'},
   {q:'Why did three fire reports light only two zones?',answers:['The first fire drops out','Two reports came from the same area','The log only holds two records'],correct:1,why:'The call point and optical detector are both in reception. Zone lights count affected areas.'}
  ],
  recap:'You traced the first fire, read a device location and compared two lists. For the handover, keep the time, exact message, zone, loop and address together. Flag any outstanding disablement separately.'
 },
 {
  title:'Find your way round the menus',
  site:'Calder Works · Workshop',
  objective:'Use the directory to match an interface line to a location.',
  intro:'The fitter’s note says “fan feedback”. There are several connections on one interface beside the workshop. We’ll check which one the note refers to, without touching any outputs.',
  lesson:[
   {title:'Read or change?',body:'Info is where we look things up. Set Up holds settings and label changes. Control deals with operations such as enabling and disabling. Test/Eng covers checks and engineering menus. A directory enquiry only needs Info.'},
   {title:'Follow the words above the keys',body:'The same F key can mean something different after each press. The <etc> prompt turns the page. Menu exits a menu or abandons an unfinished entry. Quit, where shown, also takes us back to status.'},
   {title:'One interface, several connections',body:'An interface links other equipment to the system. Each input or output (I/O) line can have its own label. For this job the schedule says line 2 on device 21, loop 2. Check the name of each field before entering its number.'},
   {title:'Read a zone name from the panel',body:'Open Menu and choose Info. Turn the page to find Label. Turn the page inside Label to find Zone, then check that the panel asks for a zone number.'}
  ],
  source:manual+', pp. 20, 29–31. The exercise assumes no printer. The two fitted loops belong to FINDR.',
  demo:{setup:customer,brief:'Check workshop device 21 on loop 2, its zone and the label on line 2.',steps:[
   ['menu f3','Choose Info for a read-only enquiry. We’ve got Active and Historic here. Label is one page further on.'],
   ['f4 f2','Turn the page using <etc> and choose Label. F2 now offers IO Line and F3 offers Device.'],
   ['f3 digit-2 digit-1','Choose Device and key in 21. Check you can see both digits. Del removes a mistyped digit.'],
   ['f2 digit-2 f2','Follow Loop, enter 2 and confirm. Read Workshop interface and Zone 2. Make a note of both.'],
   ['f4 menu f3 f4 f2 f4 f1','Quit, then open Menu and choose Info. Turn the page, select Label, turn the page again and choose Zone.'],
   ['digit-2 f2','Read zone 2. The directory says DEMO WORKSHOP. Device and area agree.'],
   ['f4 menu f3','Quit and go back to Info. We still need to identify the individual connection.'],
   ['f4 f2 f2','Return to Label and choose IO Line. The first prompt wants the line number this time.'],
   ['digit-2 f2','Enter line 2. Notice how the next field asks for the interface device.'],
   ['digit-2 digit-1 f2','Key in device 21 and move on to Loop. These numbers together pick out the connection.'],
   ['digit-2 f2','Enter loop 2. Look for Demo fan feedback. The label describes the connection. It can’t tell us whether the fan is running.'],
   ['menu','Leave the report. Check the status screen has returned and Power is still the only lamp lit.']
  ]},
  solo:{setup:customer,brief:'The next enquiry covers the stores and the workshop plant. Check the stores sensor and its zone, then identify a different line on the workshop interface.',steps:[
   task('menu f3 f4 f2 f3 digit-7 f2 digit-2 f2','Look up device 7 on loop 2.'),
   task('f4 menu f3 f4 f2 f4 f1 digit-3 f2','Read the name of zone 3.'),
   task('f4 menu f3 f4 f2 f2 digit-1 f2 digit-2 digit-1 f2 digit-2 f2','Identify line 1 on device 21, loop 2.'),
   task('menu','Leave the directory and return to normal status.')
  ]},
  checks:[
   {q:'You can see Active and Historic, but need Label. What does <etc> do?',answers:['Accepts a change','Closes the door','Shows another page of choices'],correct:2,why:'You stay in Info. Read the new prompts above F1 to F4.'},
   {q:'The line label says fan feedback. What have we established?',answers:['The fan is running','How that connection is named','All the outputs have operated'],correct:1,why:'A directory lookup tells us the recorded name. Proving operation needs an authorised test and evidence.'}
  ],
  recap:'You followed changing prompts and checked three different kinds of label. When a number looks right but the name doesn’t, stop and compare the line, device and loop with the site schedule.'
 },
 {
  title:'Edit a label and check it back',
  site:'Oak Yard · Refurbishment',
  objective:'Draft, accept, save and independently read back an agreed name.',
  intro:'A partition has moved and the location schedule has changed. Imagine trying to find a detector when the screen still shows the old room. We’ve got approval for one change in this practice directory.',
  lesson:[
   {title:'Choose the right piece of text',body:'A device label names a single point. An I/O label describes one connection. A zone names the area. Local identifies the panel itself on a network. Custom is a message on the normal display, for example a service contact.'},
   {title:'Check the old name first',body:'Under Set Up, the practice UserCode prompt accepts the separate Enter key. No code is needed here. Look on the next page for Modify → Label. Device and IO Line are here. Turn the page again for Zone, Local and Custom.'},
   {title:'Work on a draft',body:'The keyboard overwrites from the cursor. A short name can leave part of the old one behind. Use the right arrow to reach the end. Press Del once for each old character. Quit abandons the draft. The separate Enter key accepts it.'},
   {title:'Keep acceptance and saving separate',body:'An accepted name can already appear in the directory. Use the separate Save in Set Up, then read it back through Info. Save is blocked during a disablement. Stop and report the restriction. Never remove protection measures just to save a label.'}
  ],
  source:manual+', pp. 23, 29–35. The manual describes panel memory and customer access requirements. Here Save affects only the fictional exercise.',
  demo:{setup:customer,brief:'The signed schedule now says BAY4 for the heat detector at loop 1, address 18. Leave the zone name alone.',steps:[
   ['menu f2 f4','Open Set Up and choose UserCode. Check that you’re looking at the practice access screen.'],
   ['enter f4','Confirm the practice role with the separate Enter key. Turn the page to find both Modify and Save.'],
   ['f1 f1','Choose Modify, then Label. Check the heading. This time we’re editing the directory.'],
   ['f4','Look at the second page. Zone would change the area name. Local and Custom refer to the panel. Leave these alone for this job.'],
   ['f4 f3','Turn back and choose Device. The new name belongs to just one point.'],
   ['digit-1 digit-8 f2','Enter address 18. Read the next prompt carefully. It wants the loop.'],
   ['digit-1 f2','Select loop 1 and read the existing Workshop heat detector text. That matches our schedule.'],
   [erase('Workshop heat detector'),'Move right to the end of the name. Use Del to remove each character, including spaces. Check the cursor returns to the start.'],
   ['letter:B letter:A letter:Y digit-4','Type BAY4. Read all four characters back before committing. You can still quit at this point.'],
   ['enter','Accept with the separate Enter key. The normal screen returns. There’s one more job before we check the name.'],
   ['menu f2 f4 enter','Go back through Set Up and confirm the same practice role. This is where we save the accepted text.'],
   ['f4 f3','On the next page choose Save. Read the confirmation screen carefully. This covers the practice clock and labels.'],
   ['f2','Confirm using the Enter prompt over F2. We’ve now saved the accepted name in this exercise.'],
   ['menu f3 f4 f2 f3','Open Menu, then Info. Turn the page, choose Label and select Device. Check the title before typing.'],
   ['digit-1 digit-8 f2 digit-1 f2','Look up device 18 on loop 1 again. Compare BAY4 with the schedule and check that zone 2 is unchanged.']
  ]},
  solo:{setup:customer,brief:'A separate schedule renames the stores area. Change only the zone 3 label to STORES. Save it and verify it in the directory.',steps:[
   task('menu f2 f4 enter f4 f1 f1 f4 f1 digit-3 f2','Open the existing zone 3 label for editing.'),
   task(erase('DEMO STORES')+' letter:S letter:T letter:O letter:R letter:E letter:S enter','Accept the exact zone name STORES.'),
   task(save,'Save the accepted label in the exercise.'),
   task('menu f3 f4 f2 f4 f1 digit-3 f2','Read back zone 3 in the directory.')
  ]},
  checks:[
   {q:'You’ve typed over the wrong point and the draft is still open. What now?',answers:['Quit and recheck the address','Accept it and move on','Save the whole directory'],correct:0,why:'Quit discards the open draft. Check the approved schedule before starting again.'},
   {q:'A new label is visible after you accepted it. Which step still matters?',answers:['Run a lamp test','Close the outer door','Save separately and check the directory'],correct:2,why:'Acceptance updates the working name. The separate Save retains it in this exercise. Read it back against the schedule.'},
   {q:'The change concerns just one connection on an interface. Which label should be reviewed?',answers:['Local','I/O line','Custom'],correct:1,why:'The specific line, device and loop identify the connection. Local identifies the panel and Custom is a display message.'}
  ],
  recap:'You changed one agreed name and checked it back against the schedule. Record what changed and where. If the directory and site records disagree, raise that discrepancy before handover.'
 }
];
