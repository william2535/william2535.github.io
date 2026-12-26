// Spoken links between the four stages of each panel course. These follow the
// taught sequence, without assuming a learner passed or even attempted it.
import {caseFor} from './academy-cases.mjs';
const courses=new Map();
function course(id,stages,earlier={}){
 courses.set(id,{stages,earlier});
}
export function bridgeFor(course,lesson){
 const empty={intro:'',next:''};
 const data=courses.get(course?.id);
 const id=typeof lesson==='string'?lesson:lesson?.id;
 if(!data||!id||!Array.isArray(course.lessons)||!caseFor(course,course.lessons[0]))return empty;
 const i=course.finalCheck?.id===id?3:course.lessons.findIndex(l=>l.id===id);
 if(i<0||i>3)return empty;
 const old=(course.contentRevision??1)===1&&data.earlier[i];
 const [intro,next]=old||data.stages[i];
 return {intro,next};
}

course('cast-zfp',[
 ['Come over to the ZFP with me. Let’s turn a touchscreen full of faults into one useful location.','Keep that point in mind. Next we’ll look for a record that’s disappeared from the current list.'],
 ['You can follow a fault card to a point. What if the call came in yesterday?','Try describing the same incident from the alarm list and the full history. Notice what each leaves out.'],
 ['So far we’ve followed events. Now we’ll see what the panel can tell us about the loop itself.','Take a loop reading and imagine handing it over. Would someone else know exactly where you found it?'],
 ['You’ve got three ways into the ZFP now. I’ll leave you to choose which one suits each request.','When the phone rings, listen for whether the caller wants a current indication, a past event or a device record.']
]);
course('mxpro5-mx5404',[
 ['Let’s follow one detector through a practice visit. I want you to see exactly when the zone changes state.','Hold on to that habit of checking the last screen. It helps when a log entry sounds like a current fault.'],
 ['We’ve followed a change we made ourselves. Now let’s untangle two reports someone else has left us.','Try pointing to the location and time on each record before you say what happened.'],
 ['You can trace an event to a point. Let’s use that skill in a different room and check what’s actually listed there.','Keep a separate note for the detector, the sounder and the spare. It makes the final visit much easier to follow.'],
 ['This time I’ll hand you the MxPro. Take each part of the visit at your own pace.','When you review a job, see if your notes let you retrace the point, the event and the closing check.']
],{
 0:['Let’s start with the corridor warning and see how far the MxPro will take us towards one point.','Once you can recognise a point, try following its reference into the history.'],
 1:['A point has an address. A saved event has a number too. Let’s get comfortable reading them side by side.','Use the full origin of the event to find the individual device in a report.'],
 2:['Now we’ll leave the log and compare an input with an output in a different part of the building.','Ask yourself which screen gave you a device state and which gave you a test response.']
});
course('cf3000',[
 ['Imagine you’ve reached the theatre just as the call sheet lands. Let’s find the room they actually rang about.','Remember how you picked one room from several. Next we’ll make a long history easier to search.'],
 ['You’ve matched a room. Let’s add a time and find out which fault came first.','Try changing the order while keeping the category still. Watch which record moves to the top.'],
 ['Now you can order the records, let’s work out whether a restore belongs to the fault we’re following.','Read the location back on both entries. It’s a quick way to catch a mix-up between rooms.'],
 ['Think of the touchscreen as your notebook for this last call. Which page would you want open first?','When someone asks about an earlier incident, give its time and location before you describe what’s showing today.']
]);
course('simplex-4100es-colour',[
 ['Take a look at the 4100ES with me. We’ll start with a pair of readings that can seem to disagree.','Remember which heading you were under. The next two reports have very similar names.'],
 ['We’ve checked how the cards are reporting. Now let’s identify the versions support might ask you for.','Practise reading the component and revision together. Then we’ll give the whole cabinet an identity.'],
 ['Two panels can have matching software. Let’s find the detail that tells the cabinets apart.','Try writing a support note with one line for the cabinet and another for the application.'],
 ['You’ve met the cards, software and cabinet. Take the support call and choose the right report for each question.','If someone asks for a version, ask which part they mean. It can save a second trip through the menus.']
]);
course('taktis',[
 ['Start on the Taktis touchscreen with me. We’ll see how much one little status word can tell you.','When the question moves from a controller to a particular detector, take a closer look at the event detail.'],
 ['The controller list gave us an overview. Now let’s follow a single report from the stairs.','Keep the exact timestamp. It lets another engineer tell similar reports apart.'],
 ['We’ve looked at one event in detail. Let’s go back to System Information and see what’s beyond its first page.','Notice how the headings change as you move through the pages. Use them to check your place.'],
 ['I’ll give you a controller enquiry and a separate event to follow. Decide which part of the display you need for each.','A clear Taktis handover names the item, the screen and the observation. Try giving one from memory.']
]);
course('sentri-one',[
 ['Five keys can do quite a lot here. Let’s follow one practice zone and check what the panel remembers afterwards.','Keep that distinction between a change and a saved result. We’ll use it to read a pair of events next.'],
 ['The zone exercise had a beginning and an end. Let’s look for the same pattern in a device’s history.','Check both device numbers before treating two events as a pair. Then try the next visit in a different zone.'],
 ['You know how to follow a particular device. Now keep track of the zone as we change rooms.','Take a moment to compare the saved zone state, the current list and the older entries.'],
 ['You’ve had a chance to get used to the five keys. I’ll step back while you work through the final call.','Next time you see an old clearance, ask yourself which point it belongs to and what’s showing now.']
],{
 0:['Let’s get a feel for those five keys by finding a second fault that’s easy to miss.','Once you’ve identified a point, look back through its earlier records.'],
 1:['So far we’ve read a current fault. Now follow one store device through a loss and a clearance.','See if you can tell the story in time order, even though you read it backwards.'],
 2:['Let’s compare that older event with a quiet panel, then finish a short practice test.','Try explaining why the same device can appear in history on a quiet day.']
});

course('main-ctec-cfp',[
 ['There’s no long message to read on this CFP. Let’s get your eye in by watching the lights change together.','After the lights settle, make a mental picture of what’s left. That’s where our next exercise starts.'],
 ['You’ve seen the lamps together. Now follow just one yellow light and the indicator beside it.','Practise naming the pair aloud. You’ll use the same trick to tell two fault categories apart.'],
 ['The companion lamp helped us with a zone. Let’s see how it helps when two faults share the same general warning.','Try describing the difference to someone who can’t see the fascia. Use the names printed on it.'],
 ['This time you’re the person at the CFP. Talk yourself through what changes, then decide what you can report.','When you photograph a zone light, leave enough of the panel in view to show the rest of the indication.']
]);
course('main-kentec-sigma-cp',[
 ['Let’s look at the Sigma from a step back first. Watch the pattern across the whole bank of indicators.','Keep your eye on the numbered lights as the pattern changes. We’re going to follow one of them.'],
 ['The lamp check showed us where to look. Let’s use a numbered indication to narrow down a call.','Add a room from the zone chart to your observation. See how much clearer that sounds.'],
 ['We’ve used a number to find an area. This time the extra light tells us which kind of fault is showing.','Try covering the general warning in your mind. Which other light gives you the useful detail?'],
 ['You’ve read a few combinations now. I’ll leave you to describe a fresh set of Sigma indications.','On a handover, give the exact lamp names first. That leaves the next person free to investigate the cause.']
]);
course('main-gent-nano',[
 ['Stand beside me at the Nano. We’ll turn the fault count into a message you could read back over the phone.','Keep the current message in mind when you open the older records. The same words can appear in both places.'],
 ['We know where to see a present warning. Now let’s look back at a change made on an earlier visit.','Try reading the timestamps from oldest to newest. Then compare that timeline with a fresh snapshot of the loop.'],
 ['We’ve spent some time with event numbers. Now we’ll meet two numbers in the loop report that can happen to match.','Read across the whole report once before making your note. Small differences between fields are easy to miss.'],
 ['Let’s put the Nano views together. You choose where to find each observation this time.','When two figures happen to match, include both field names. Your note will still make sense when one of them changes.']
]);
course('main-ctec-xfp',[
 ['Come and read a short XFP message with me. A couple of letters will help us narrow down the location.','Keep the reference in your note. You can use it to recognise that point in a much longer history.'],
 ['We’ve found a current point. Now let’s see what stays in the XFP after the display goes quiet.','Pick an earlier entry and describe it with its time. Next we’ll compare that detail with a simple total.'],
 ['The history gave us individual records. What can we still tell when the display gives us just a count?','Try explaining why a fault and an alarm count can tell different stories on the same panel.'],
 ['You’ve got the point, the history and the counter to draw on. Work through the last requests yourself.','Before quoting a number, say what it counts. That small habit makes a phone handover much clearer.']
]);
course('main-fike-twinflex',[
 ['Let’s start with a TWINFLEX warning. I’ll show you how to turn the words on screen into a useful location note.','Keep that zone note handy. We’ll see how the saved records differ from what’s showing now.'],
 ['You know where the current fault sits. Let’s look for an earlier event that came from the panel itself.','Try finding the same start record in two lists. Then we’ll move on to identifying the panel software.'],
 ['We’ve put a time to the panel start. Now let’s find the software it’s running in this exercise.','Pair that label with the model so the office knows which equipment you’re describing.'],
 ['I’ll give you three short enquiries about this panel. You decide which view will settle each one.','A good TWINFLEX note makes the zone, event time and software details easy to pick out separately.']
]);
course('main-minerva-mx',[
 ['Let’s follow the MX fault list until you can name one point with confidence.','Remember the letter at the start of the reference. Next we’ll make sense of the other numbers around an event.'],
 ['You’ve read a point identifier. Now let’s untangle the position, identifier and time on a saved entry.','Try imagining a new event arriving at the top. Which details would help you find your original record again?'],
 ['We’ve followed one historical entry. Let’s widen the view and compare a single point with its whole zone.','Give each state a name as you read it. It helps keep the input, output and zone apart.'],
 ['You’ve been looking at the MX from several angles. Choose the view you need for each part of this final exercise.','If a zone and a point appear to disagree, check how many points the zone summary covers.']
]);
course('main-gent-vigilon',[
 ['Let’s start on the classic Vigilon. I want you to find one office report among the other indications.','Remember that office label. We’ll compare a present condition with an older record next.'],
 ['You can follow a current event. Now imagine someone asks about the previous visit instead.','Put the time beside the event number. Next we’ll use a different pair of numbers to find a location.'],
 ['You’ve used a number to select an event. This time you’ll use a loop and address to read a device label.','Practise saying the cabinet name first, then the individual point. A colleague should be able to follow both.'],
 ['I’ll leave the prompts to you now. Take the office call and work through the remaining requests.','When a location label sounds familiar, check the full device reference before you connect it with an earlier event.']
]);

course('main-galaxy-dimension',[
 ['Let’s start at the Mk7. I want you to turn two short lines of text into a clear account of one input.','Keep the four digits with the name. They’ll help when the same point crops up in the log.'],
 ['We’ve read what the input says now. Let’s wind back to the stockroom alarm and find its detail.','Try moving back and forward through that entry until you can spot the descriptor without losing the time.'],
 ['You’ve matched an event to a zone. Now let’s find out which reading belongs to that zone and which belongs to the module.','Say the units aloud. You’ll hear how easily a bare number could be misunderstood.'],
 ['You’ve followed the zone, the alarm and the readings. See how much of this Mk7 visit you can do from memory.','If someone reads you two values from a Galaxy, ask what each one belongs to before you write it down.']
]);
course('main-texecom-premier-elite',[
 ['Imagine the caller can only tell you it’s a door. Let’s use the Premier Elite to give that description some detail.','Remember the complete zone number. We’re going to follow another one through two logs.'],
 ['You know how to match a zone. Now see if you can spot two changes just seconds apart.','Read those times back in order. A few seconds can be the most useful part of a report.'],
 ['We needed every digit of the timestamp. On the next screen a single letter makes all the difference to a reading.','Try writing the compact value out in full. Could a colleague turn it back into the original display?'],
 ['I’ll hand the keypad over. You’ve got a contact to identify, a record to find and a reading to check.','Read your completed note aloud once. Listen for a missing zone digit, time or unit.']
]);
course('main-scantronic-ion',[
 ['Take a look at the i-on with me. We’re going to put an exact input number to that status word.','Keep the name and number together. We’ll use the same attention to detail on a supply report next.'],
 ['We’ve read one input at a moment in time. Now let’s follow a supply event over a few minutes.','Check the date on each entry as well as the time, especially around midnight.'],
 ['You’ve just used the clock to separate two events. Let’s slow down with another compact number, this time a resistance.','Try copying the display exactly before translating it into the units on a form.'],
 ['You’ve practised with the front door. This time there’s a different detector to keep track of.','When you move between an event and a reading, check the selected input again before attaching the two.']
]);
course('main-orisec-cp',[
 ['Let’s get comfortable with the Orisec display. We’ll pick out the one word that describes an input right now.','Once you’ve named the input, try following its number through a log.'],
 ['You can read a single state. Let’s see how the same point can appear twice in a couple of minutes.','Read both entries back as a short story. What changed and how much time passed?'],
 ['We’ve followed the hall detector through time. Now let’s look at the extra detail available on a different input.','If a display gives you no figure, say so. That’s a useful observation in its own right.'],
 ['I’ll leave you with the store enquiry. Check the wording of each request before choosing a view.','A useful Orisec note keeps the present reading, earlier event and displayed units easy to tell apart.']
]);
course('main-menvier-mseries',[
 ['Let’s find the front door on this M-Series keypad. We’re going to keep the number as carefully as the name.','Take those four digits with you when you start looking at dated entries.'],
 ['The number helped us identify a zone. Let’s follow another one back to the moment an alarm was recorded.','Try describing when the alarm occurred without mixing in the time of a later action.'],
 ['We’ve got a time for the stockroom alarm. Now the office has asked for two readings from different parts of the system.','Before copying a figure, call out the heading and unit. They’re a useful pair of checks.'],
 ['Let’s put those reports to work. You decide which one to open for each part of the M-Series enquiry.','When a note includes the panel supply and a zone reading, give them a line each.']
]);
course('main-pyronix-enforcer',[
 ['The Enforcer packs a lot into a small display. Let’s start by reading the letter beside one wireless input.','Try saying the whole input name and what that letter means. We’ll need that precision again in the logs.'],
 ['You’ve looked at the door input. Now let’s find out what the keypad can tell us about an earlier reader event.','If two events happen in the same minute, name the log each one came from.'],
 ['We’ve separated two logs. Let’s try the same idea with the version pages for different parts of the Enforcer.','Read the part name before the software label. That gives support the whole answer in one go.'],
 ['You’ve got the Enforcer to yourself now. Try the wireless, history and identification requests in order.','On a busy handover, keeping the source beside each short label makes it easier to pick the work up later.']
]);
course('main-ade-accenta-optima',[
 ['Let’s open an Accenta record together. The first number you see is only the start of the story.','Notice what appeared when you opened the detail. Next we’ll follow a change across several entries.'],
 ['You’ve followed one alarm to a zone. Let’s see whether two supply events belong together even with another record in between.','Try telling the sequence in time order. Read the labels before working out the interval.'],
 ['You’ve used the keypad to look back in time. Now let’s find a detail about the software running the panel.','Copy the model with the version. That pair will still make sense when the guide is closed.'],
 ['Take the last Accenta call yourself. There’s an entry to open, a time to find and a version to read.','If the office asks how you found an event, give its number and the extra detail that confirmed your choice.']
]);
course('main-risco-lightsys2',[
 ['The LightSYS cabinet looks quiet from here. Let’s use the practice keypad to check two different inputs.','Keep an eye on which sample is loaded. We’ll look for an earlier event on the store input next.'],
 ['You’ve seen how the store reads now. What might the same input have reported earlier that afternoon?','Try placing each entry in time before looking back at the present status.'],
 ['The log told us when something happened. Let’s give the office a separate piece of information about this panel.','Read both labels in Service Info. Imagine putting the values into two separate boxes on an asset sheet.'],
 ['You’ve looked at the store, its history and the equipment details. I’ll leave the last set of checks to you.','A handover is easier to follow when each number has a name and every event has a time.']
]);
course('main-hkc-quantum70',[
 ['Come and look at the Quantum’s list headings with me. They’re the quickest clue to what a named input is reporting.','Keep the name of that door in mind. The next exercise uses it in a different list.'],
 ['You’ve seen the front door once already. Read the heading again before you decide what it means this time.','Try describing the two samples separately. Then we’ll put a set of related records into time order.'],
 ['We’ve compared two present indications. Now let’s go backwards through the log and reconstruct which alarm came first.','Tell the story forwards once you’ve read it backwards. It’s a useful way to catch a swapped timestamp.'],
 ['I’ll give you a fresh set of Quantum requests. Check the selected list as you work through each one.','Before reporting a familiar input, read back the list heading and the condition it actually showed.']
]);

course('dualcom-pro-4',[
 ['Let’s follow one fictional connection from the drawing to the practice screen. Keep track of the port at both ends.','Once the labels match, the next question is how far a test signal actually travelled.'],
 ['We’ve traced the practice link. Now we’ll follow a call beyond the local lights and look for evidence at the receiving end.','Keep the account and time together. You’ll need them when there are several different signals to follow.'],
 ['You’ve followed one test call. This time there’s a different drawing and more than one direction to account for.','Give each expected event and its return a space in your notes. An empty space can be easy to miss.'],
 ['I’ll leave the training rig with you. Take a fresh look at the lights and decide what the available records support.','A useful handover makes the evidence you have and the questions still open equally clear.']
]);
course('field-cast-zfp-diagnostics',[
 ['Imagine the site manager asks about standby power. Let’s see how far one ZFP report can take us towards an answer.','Keep the name of the supply report in mind. You’ll meet another voltage on a different page.'],
 ['We’ve looked at the supply. This time let’s find the figures that describe a particular loop.','Practise reading across one whole row. It helps when several loops appear together.'],
 ['You know where the loop readings live. Let’s find the identifiers support would need to put those readings in context.','Try putting the node, component and version into one short sentence.'],
 ['You’ve seen three engineering reports. I’ll give you the requests and let you choose the evidence for each.','A good support picture keeps the heading and selected item in view alongside the figure.']
]);
course('field-cast-zfp-service',[
 ['Let’s treat this as a small, agreed practice visit. We’ll check one room and keep an eye on its neighbour.','Remember both starting states. You’ll want them when you come back to finish the exercise.'],
 ['We’ve selected a room. Now let’s follow the response and find out what’s still left to do.','Look at the saved zone list once more before you turn to the history.'],
 ['You’ve checked what changed during a test. Let’s apply that same care to the device list when a spare appears.','Try finding the original entry as well as the new one. That comparison belongs in your closing note.'],
 ['We’re moving from reception to the workshop. You’ll take this visit through to the closing checks and the log request.','Keep the response, final state and earlier history separate when you talk someone through the visit.']
],{
 2:['You’ve finished the practice test. This time there’s a spare to find and a separate warning to interpret.','Read the scope of the warning before linking it to any individual address.'],
 3:['You’ve seen how a test ends and how to choose a log. Let’s bring both skills together.','When handing over, keep what you saw during testing separate from the older history.']
});
course('field-gent-vigilon-service',[
 ['The classic Vigilon has four function keys to guide us. Let’s watch what each prompt does as we choose a practice zone.','Keep the zone number in sight. We’ll follow the same one right through the response.'],
 ['The zone is selected. Let’s see what changes when the sensor responds and what stays behind afterwards.','Try pointing to the moment the input returns, then the moment the zone leaves test.'],
 ['You’ve followed one sensor through a response. Now we’ll follow two different points through the records.','Keep the loop beside the device number. That pair can be more useful than a familiar room name.'],
 ['This time the function prompts are yours to follow. Check the location every time the visit changes rooms.','If you had to explain the visit tomorrow, which observation would show where you finished?']
],{
 2:['We’ve watched the zone go back to normal. Let’s compare current events, saved history and a label on another loop.','Read the full point reference as you go. Two loops can share the same device number.'],
 3:['Try the whole practice test yourself, then use the address details to look up a label.','When handing over, include the final zone observation as well as the location you found.']
});
course('field-gent-vigilon-plus-service',[
 ['Let’s start on the Plus with one practice detector. I’ll help you spot the difference between selecting a test and seeing a response.','Keep those observations apart. Next we’ll compare two independent output selections on the bench.'],
 ['We’ve followed a detector. The bench exercise now gives us two separate output states to account for.','Check your closing notes against both starting states before moving to the loop exercise.'],
 ['You’ve seen two selections change independently. Let’s slow down and watch a sequence of changes on one simulated loop.','Name each stage as it appears. That makes it much easier to spot a missing observation.'],
 ['You’ve practised the stages separately. Now follow the full bench brief and decide when you’ve seen enough to finish.','Try telling someone how you knew the exercise was complete. Include the last thing you actually checked.']
]);
course('field-simplex-color-system-info',[
 ['Let’s take a support call together. We’ll start by giving each fitted card its own revision.','Keep the display card in mind. The next report also mentions the display, for a different reason.'],
 ['You’ve found the display hardware. Let’s compare the software on the touchscreen with the panel application.','Try keeping both rows in your notes, even when the version strings happen to match.'],
 ['We’ve identified the hardware and software. Now let’s read the card states and tie the report to one cabinet.','Imagine the building has two identical cabinets. Could someone match your results to the right one?'],
 ['You’ve got the component names and the reports in front of you. Take the final support requests yourself.','A clear support note keeps the cabinet identity, hardware revision, application version and observed state easy to distinguish.']
]);
