// Fictional service exercises. Every setup, demonstration and target runs through
// trainer.press, including the handover below.
import {routes} from './training-adapters/vigilon-plus-service.mjs?findr_release=0.47.83';
import {accessLesson} from './academy-access-lessons.mjs';

const roleLesson = accessLesson('field-gent-vigilon-plus-academy');
const bench = 'practice-role:al3 demo-scenario:service';
const handover = routes.isolation.slice(0, routes.isolation.indexOf('demo-isolation-input')).join(' ') + ' menu';
const acknowledge = ['demo-authorise-service', 'Our fictional plan is agreed. Acknowledge it here in FINDR. This only unlocks the exercise.', 'Acknowledge the agreed training scope.'];
const verify = ['demo-verify-normal', 'Now run Verify restoration. Look for “Restoration checklist passed” on the home screen.', 'Run the separate restoration check.'];
const serviceSource = 'Plus Basic Commissioning Training, slides 101–103. F-key positions use the generic Vigilon V4 map, pp. 99 and 105. Confirm the fitted edition. The input and checklist are FINDR controls.';

export const field = [
  {
    title: 'Engineer maintenance',
    site: 'Pennine Works · occupied workshop',
    objective: 'Check a detector response and account for each output selection.',
    intro: 'The workshop is still busy. The manager wants to know what the test will affect. We’ll look at two separate jobs on an isolated practice panel so you can explain the difference.',
    lesson: [
      {title:'Agree the job first', body:'A suitably trained engineer needs permission and a site plan covering occupants, monitoring, interfaces, temporary safeguards and handback. Agree who will contact the alarm receiving centre before and after testing. Stop if the scope changes.'},
      {title:'Follow one detector', body:'A zone groups detection points by area. Zone Test lets us check a response without running the usual programmed actions in this exercise. Watch the amber Test light, record the correct zone, then end its test.'},
      {title:'Account for outputs separately', body:'Master alarms are panel circuits. A sector groups outputs assigned on a loop. Our separate bench exercise names only the master alarms and sector 5 on loop 2, shown as 2:5. Other interfaces and routing still need their own checks.'},
      {title:'Know what you have proved', body:'Test and Disablement are different lamps. Clearing a simulated input leaves both output selections in place. Restore each one, compare the panel with the agreed starting state and verify the result. Log exceptions and hand them over.'}
    ],
    source: 'Plus Operating Instructions 4188-1098, p. 4. ' + serviceSource,
    demo: {
      setup: 'demo-scenario:service',
      brief: 'First test workshop zone 2. Then run the separate master and sector exercise.',
      steps: [
        ['demo-door practice-role:al3', roleLesson.before],
        [acknowledge[0], roleLesson.after, acknowledge[2]],
        ['menu f4 f4 enter', 'Open Test/Eng, then UserCode. Physical Enter confirms the fictional engineer role. Look for Loop and the next-page key.'],
        ['f4 f2 f4', 'Turn the page and choose Test twice. We want Zone Test. “Active” should be empty before we start.'],
        ['f2 digit-2 f2', 'Choose On for workshop zone 2. Check the number before confirming. The Test lamp comes on.'],
        ['demo-strike:2', 'Trigger the fictional detector. Look for zone 2 in the test result. The Fire lamp stays off in this exercise.'],
        ['f1 digit-2 f2', 'Choose Off for that same zone. Check the active list is empty and the Test light has gone out.'],
        ['menu', 'Back at home, check the master and sector lines. Testing a zone left both alone.'],
        ['menu f1 f4 enter', 'Start the separate output exercise. Open Control and confirm our practice role to see Enable and Disable.'],
        ['f2 f4 f4 f2', 'On the fictional bench, find MAlarm on page three of Disable. Pause at the confirmation and check the heading.'],
        ['f2', 'The amber Disablement light now refers to the master selection. We still have no sector selected.'],
        ['f2 f4 f1', 'Return to Disable. Sector sits on page two. The first field asks for a sector number.'],
        ['digit-5 f2 digit-2 f2', 'Enter sector 5, then loop 2. FINDR lists that pair the other way round, as 2:5. Check both selections.'],
        ['demo-isolation-input', 'Simulate the agreed input. The bench shows it as active. That tells us nothing about any other output.'],
        ['demo-clear-input', 'Clear the input before restoring the selections. Notice the Disablement light is still on.'],
        ['f1 f4 f4 f2 f2', 'Choose Enable and confirm MAlarm. Master returns to normal. Sector 2:5 still accounts for the amber light.'],
        ['f1 f4 f1 digit-5 f2', 'Go back through Enable to Sector. Enter 5. Read the sector back before choosing its loop.'],
        ['digit-2 f2 menu', 'Confirm loop 2. At home, check there are no selected sectors. Healthy still leaves one check to do.'],
        verify
      ]
    },
    solo: {
      setup: 'demo-scenario:service',
      brief: 'This visit covers reception, zone 1. The separate output brief covers the master alarms and sector 5 on loop 2. Record and clear an input, then restore both.',
      steps: [
        ['practice-role:al3', 'Engineer practice role selected.', 'Open the door. Use the keypad to enter the engineering practice code.'],
        acknowledge,
        ['menu f4 f4 enter f4 f2 f4 f2 digit-1 f2', 'Zone 1 in test.', 'Put only the reception zone in test.'],
        ['demo-strike:1', 'Reception detector response.', 'Record a detector response there.'],
        ['f1 digit-1 f2', 'No zones still in test.', 'End reception’s test.'],
        ['menu menu f1 f4 enter f2 f4 f4 f2 f2', 'Master only.', 'Start the separate output exercise with the master selection.'],
        ['f2 f4 f1 digit-5 f2 digit-2 f2', 'Master and 2:5 selected.', 'Add the agreed sector on the correct loop.'],
        ['demo-isolation-input', 'Input active.', 'Record the simulated input.'],
        ['demo-clear-input', 'Input cleared.', 'Clear that input.'],
        ['f1 f4 f1 digit-5 f2 digit-2 f2', 'Sector restored.', 'Restore the sector first this time.'],
        ['f1 f4 f4 f2 f2', 'Both restored.', 'Restore the master alarms.'],
        verify
      ]
    },
    checks: [
      {q:'Zone 2 has responded. What does the amber Test lamp tell you?', answers:['All routing is isolated','A test is still selected','The workshop is in fire'], correct:1, why:'Check the active zone list. Test tells you about the selected test state. Routing needs separate evidence.'},
      {q:'The simulated input is clear but Disablement is still lit. What next?', answers:['Check each outstanding selection against the plan','Leave it until the next visit','Trigger another detector'], correct:0, why:'Clearing the input leaves the master and sector selections unchanged. Each needs accounting for before handback.'},
      {q:'A manager asks for another area outside the agreed scope. How do you respond?', answers:['Use the same sector numbers','Proceed if the Test light is off','Pause and agree revised permissions and safeguards'], correct:2, why:'A change of area may affect different people and linked equipment. Agree the scope before proceeding.'}
    ],
    recap: 'You saw a detector respond, ended its zone test and accounted for two separate outputs. On site, hand back against the agreed plan, including monitoring, interfaces and any outstanding items.'
  },
  {
    title: 'Commissioning practice',
    site: 'Mill Lane · new extension',
    objective: 'Follow a loop through allocation and check its device list.',
    intro: 'The fitter has handed over a drawing with two points on loop 2. Halfway through allocation someone says, “It’s started, shall we move on?” Let’s see what evidence is still missing.',
    lesson: [
      {title:'Read both loop lines', body:'A loop links the panel to its devices. We’ll use Stop and Allocate only on the agreed practice loop. While stopped, that loop is unavailable. Leave the other loop alone.'},
      {title:'Give the loop time', body:'Allocate starts the exercise. Loop Started is an intermediate state here. Wait for Loop Complete before comparing the list. The two observation buttons advance simulated time. Real timing and status wording can vary.'},
      {title:'Compare names as well as numbers', body:'Our drawing shows a stores sensor at address 7 and a workshop interface at 21. Match both against the loop map. If something is missing, record the difference and investigate before handover.'},
      {title:'Check what survived', body:'A sector selection can survive this Stop and Allocate sequence. Loop Complete tells you about the loop. Check output selections separately and finish the restoration check.'}
    ],
    source: 'Plus Basic Commissioning Training, slides 25 and 35, later Stop route. Plus Operating Instructions, p. 31. Generic V4 map p. 105 informs key positions. Timing and simplified map rows are simulated.',
    demo: {
      setup: bench,
      brief: 'Use loop 2 on the fictional extension. Compare the stores sensor and workshop interface with the drawing.',
      steps: [
        acknowledge,
        ['menu f4 f4 enter f1', 'Open Loop under the engineer menu. Both fitted loops read complete at the start.'],
        ['f2 digit-2 f2', 'Our exercise covers loop 2. Confirm Stop for that loop only. Loop 1 should still read complete.'],
        ['f1 digit-2 f2', 'Allocate the same loop. Its line changes to starting. We have requested allocation, with no result yet.'],
        ['demo-loop-started:2', 'Observe Loop Started. Read the second line carefully. We still need a completion indication.'],
        ['demo-loop-complete:2', 'Advance the exercise to Loop Complete. Now we can compare the records with our drawing.'],
        ['menu', 'Read the home screen. Master is normal and there are no selected sectors. Restoration is still unverified.'],
        ['menu f3 f4 f4 enter f3', 'In Info, turn the page and confirm practice access. Loop Map asks which loop to display.'],
        ['digit-2 f3', 'Read the prompt above F3. Here it means Enter. The first of two records is the stores sensor at address 7, zone 3.'],
        ['f3', 'F3 now means Next. Address 21 is the workshop interface in zone 2. Both records agree with our drawing.'],
        ['f4', 'Quit the map. Check both loop lines again before the separate restoration check.'],
        verify
      ]
    },
    solo: {
      setup: bench,
      brief: 'Take loop 1 through the same exercise. The drawing ends with reception optical at address 12 and workshop heat at 18.',
      steps: [
        acknowledge,
        ['menu f4 f4 enter f1 f2 digit-1 f2', 'Loop 1 stopped.', 'Stop only the agreed practice loop.'],
        ['f1 digit-1 f2', 'Loop 1 starting.', 'Request allocation of that loop.'],
        ['demo-loop-started:1', 'Started observed.', 'Observe the first progress indication.'],
        ['demo-loop-complete:1', 'Completion observed.', 'Confirm completion in the simulation.'],
        ['menu menu f3 f4 f4 enter f3 digit-1 f3 f3', 'Map row 2.', 'Find reception optical on the drawing’s loop map.'],
        ['f3', 'Map row 3.', 'Compare the last map entry with the workshop heat detector.'],
        verify
      ]
    },
    checks: [
      {q:'The practice display says Loop Started. What are you waiting for?', answers:['The Test lamp','An automatic handover','A separate Loop Complete indication'], correct:2, why:'Started is an intermediate observation here. After completion you still need to compare the device records.'},
      {q:'Loop Complete is showing, but the last expected address is missing. What would you record?', answers:['The exact discrepancy for investigation','A successful handover','A confirmed broken sensor'], correct:0, why:'A missing record needs investigation. Completion alone cannot settle the cause or account for the missing point.'}
    ],
    recap: 'You tracked one loop without disturbing the other and checked named devices against a drawing. A matching training map cannot establish real wiring, device operation or commissioning results.'
  },
  {
    title: 'Fault-finding',
    site: 'Canal House · stores and reception',
    objective: 'Trace a reported fault without guessing its cause.',
    intro: 'Reception says the stores detector was sorted this morning. An amber lamp is on again. Before anyone goes looking for a replacement, let’s establish what the panel is telling us now.',
    lesson: [
      {title:'Start with the present', body:'Open Active first. Note the time, event type, loop, address and location. Scroll through every entry. A separate disablement may need its own handover, even if it appeared a few minutes later.'},
      {title:'Read the wording closely', body:'Lost device means the panel has lost communication with that point. The message alone cannot tell you whether the device has failed. A directory entry tells you what belongs there, even while communication is lost.'},
      {title:'Recognise a different fault', body:'On an interface input, OC means open circuit and SC means short circuit. An OC / SC message points to that input circuit. Match the line, device and loop against its label before deciding which records to check.'},
      {title:'Give the next engineer a useful record', body:'Compare the current event with the times in Historic. Record the confirmed symptom, affected area and any further investigation needed. Escalate outstanding protection issues under the site plan. These examples stay open for investigation.'}
    ],
    source: 'Plus Operating Instructions 4188-1098, pp. 16–19, 22–23 and 29–30. Event wording is shortened. Times, interface line and simultaneous conditions are fictional.',
    demo: {
      setup: 'practice-role:al2 demo-scenario:mixed',
      brief: 'Follow the stores fault, check for other current conditions and compare the earlier restoration.',
      steps: [
        ['menu f3 f1 f2', 'View all active records. First of two, 10:30, stores optical, loop 2 address 7. Read the last line for the symptom.'],
        ['f3', 'Next shows a separate disablement on reception optical. It has a different address. Log it separately.'],
        ['f4 menu f3 f2', 'Quit and open Historic. Record 1 is the newest, so we’ll read backwards in time.'],
        ['digit-1 f2 f3', 'Go back one event from the newest record. There’s the 10:30 lost device again.'],
        ['f3', 'At 09:08 the earlier condition cleared. That happened before the current fault, so it cannot clear the later report.'],
        ['f3', 'At 09:02 we can see a previous lost device at the same point. A repeat symptom is worth reporting.'],
        ['menu menu f3 f4 f2 f3 digit-7 f2 digit-2 f2', 'Check the device label for address 7 on loop 2. Stores optical in zone 3 fits the report. A name alone cannot prove communication.'],
        ['f4', 'Back at home, both lamps remain on. We’ve gathered evidence and left the selections alone.']
      ]
    },
    solo: {
      setup: 'practice-role:al2 demo-scenario:input-fault',
      brief: 'A new call concerns the workshop interface. Identify the fault and the separate disablement. Find the label for the affected input, then leave both conditions intact.',
      steps: [
        ['menu f3 f1 f2', 'Fault in the unfiltered active list.', 'Read the first current event. Note the input number, device and loop.'],
        ['f3', 'Separate reception disablement.', 'Identify the other current condition.'],
        ['menu menu f3 f4 f2 f2 digit-2 f2 digit-2 digit-1 f2 digit-2 f2', 'Input 2, address 21, loop 2.', 'Find the affected input’s line label in the directory.'],
        ['f4', 'Unaltered home display.', 'Return home with both conditions still recorded.']
      ]
    },
    checks: [
      {q:'What did the lost device message establish?', answers:['The sensor had been removed','Communication with that point was lost','The detector needed replacing'], correct:1, why:'Several causes could interrupt communication. Preserve the loop, address and timing for investigation.'},
      {q:'How would you describe the workshop fault in the log?', answers:['The whole loop is down','A reception disablement caused it','Interface input 2 reports an open or short circuit'], correct:2, why:'The message identifies an input circuit. The directory links that line to the fictional fan feedback. The precise cause still needs checking.'},
      {q:'Why does the 09:08 restoration matter?', answers:['It helps show a later recurrence','It clears the 10:30 fault','It proves a repair lasted'], correct:0, why:'The earlier episode cleared before the new one appeared. Compare event times with the current list.'}
    ],
    recap: 'You separated an input circuit fault from a communication fault and noticed an unrelated disablement. A useful handover gives times and exact locations, and makes clear what still needs investigating.'
  },
  {
    title: 'Final practical assessment',
    site: 'Brook Mill · shift handover',
    objective: 'Take over a visit, interpret the panel and prove restoration on the simulator.',
    intro: 'You’re taking over an agreed exercise halfway through a shift. Your colleague has logged two output selections. The practice plan and safeguards are already agreed. Before doing anything else, check the handover against the screen.',
    lesson: [
      {title:'Match the written scope', body:'The job sheet names the master alarms and sector 5 on loop 2. Check both current records. If the real situation differed from the agreed handover, pause and resolve that difference before continuing.'},
      {title:'Keep a running account', body:'Record the sample input, then clear it. Observe the loop exercise while the selections remain. Compare the requested point against the loop map and remember its zone. A loop number and a zone number can differ.'},
      {title:'Leave a clear handover', body:'Restore the outputs individually before this bench’s separate zone test. Record the detector response, finish the test and review the active list again. Run the final check. On site you’d also confirm external arrangements, document results and agree handback.'}
    ],
    source: 'Plus Operating Instructions, pp. 4, 23 and 31. Plus Basic Commissioning Training, slides 35 and 101–103. This combined visit, timing and restoration check are fictional. Generic V4 key positions vary by edition.',
    demo: {
      setup: handover,
      brief: 'Rehearse the handover using loop 2 and the stores sensor at address 7. Your assessment will have a different target.',
      steps: [
        ['menu f3 f1 f2', 'Use Active to check the first selection. The master output matches our handover sheet.'],
        ['f3', 'The other entry is 2:5. That’s sector 5 on loop 2, as agreed. Both selections are accounted for.'],
        ['f4 demo-isolation-input', 'Return home and simulate the planned input. Check its state on the practice bench.'],
        ['demo-clear-input', 'Clear it before moving to the loop exercise. The amber Disablement light remains on.'],
        ['menu f4 f4 enter f1 f2 digit-2 f2', 'Choose the briefed loop, 2, and stop it on the bench. Check the other loop remains complete.'],
        ['f1 digit-2 f2', 'Allocate loop 2. Read its state as it begins.'],
        ['demo-loop-started:2', 'Look at Started for a moment. An engineer taking over here would still be waiting.'],
        ['demo-loop-complete:2', 'Now it’s complete. Check the bench. Both output selections have survived.'],
        ['menu menu f3 f4 f4 enter f3 digit-2 f3', 'Find the stores sensor at address 7. The map says zone 3. Keep that number for the separate test.'],
        ['menu menu f1 f4 enter f1 f4 f4 f2 f2', 'Restore the master selection. We still owe the site one sector.'],
        ['f1 f4 f1 digit-5 f2', 'Choose Enable, then Sector. Match 5 against the handover sheet.'],
        ['digit-2 f2', 'Confirm loop 2. The last selection clears and the Disablement light goes out.'],
        ['menu menu f4 f4 enter f4 f2 f4 f2 digit-3 f2', 'Use zone 3 from the stores map entry. Check the Test lamp and the number together.'],
        ['demo-strike:3', 'Record a response in that zone. This bench records a zone response only.'],
        ['f1 digit-3 f2', 'Finish zone 3. The active test list clears.'],
        ['menu menu f3 f1 f2', 'Check all active records again. We expect an empty list and no Test or Disablement light.'],
        verify
      ]
    },
    solo: {
      setup: handover,
      brief: 'Take over both logged selections. Record and clear the sample input. Exercise loop 1 and identify its workshop heat detector. Restore master, then sector. Test the detector’s zone and verify handback.',
      steps: [
        ['menu f3 f1 f2', 'Master selection in current report.', 'Match the first active record with the handover.'],
        ['f3', 'Sector selection in current report.', 'Identify the other active selection. Remember its loop and sector.'],
        ['f4 demo-isolation-input', 'Input witnessed.', 'Leave the report and record the agreed simulated input.'],
        ['demo-clear-input', 'Input cleared.', 'Clear the input without changing either selection.'],
        ['menu f4 f4 enter f1 f2 digit-1 f2', 'Loop 1 stopped, selections retained.', 'Stop the agreed practice loop only.'],
        ['f1 digit-1 f2', 'Loop 1 starting.', 'Request allocation of the same loop.'],
        ['demo-loop-started:1', 'Loop 1 started.', 'Observe the intermediate status.'],
        ['demo-loop-complete:1', 'Both loops complete, both selections retained.', 'Confirm loop completion with both selections still in place.'],
        ['menu menu f3 f4 f4 enter f3 digit-1 f3 f3 f3', 'Loop 1 address 18, zone 2.', 'Find the workshop heat detector on the loop map. Remember its zone.'],
        ['menu menu f1 f4 enter f1 f4 f4 f2 f2', 'Master restored.', 'Restore the master alarms first.'],
        ['f1 f4 f1 digit-5 f2 digit-2 f2', 'Sector 5 on loop 2 restored.', 'Restore the sector identified in the handover.'],
        ['menu menu f4 f4 enter f4 f2 f4 f2 digit-2 f2', 'Workshop zone in test.', 'Start a separate test on the detector’s zone.'],
        ['demo-strike:2', 'Zone response recorded.', 'Record a response in that zone.'],
        ['f1 digit-2 f2', 'No remaining tests.', 'End the zone test.'],
        ['menu menu f3 f1 f2', 'All active records clear.', 'Review the full active list for outstanding conditions.'],
        verify
      ]
    },
    checks: [
      {q:'Which zone matched the workshop heat detector on loop 1?', answers:['Zone 1','Zone 2','Zone 3'], correct:1, why:'The map linked address 18 on loop 1 to zone 2. A loop can serve several areas.'},
      {q:'What did the final check establish?', answers:['The modelled exercise conditions were restored','All external monitoring was proven','The installation passed commissioning'], correct:0, why:'FINDR checks its own state. A real handover needs site evidence, linked-system checks and agreement with the responsible person.'}
    ],
    recap: 'You took over an unfinished visit, checked the records, traced a device and verified the fictional handback. Keep that habit on site. Record what you actually witnessed, who took it over and anything still outstanding.'
  }
];
