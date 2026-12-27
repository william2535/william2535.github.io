// These two short turns are also the spoken script. Keep the second turn for
// the learner's review, once the simulator has reached the target display.
const lessons = new Map();
function add(ids, title, before, after) {
  for (const id of ids.split(' ')) lessons.set(id, { title, before, after });
}

add('mxpro5-mx5404', 'From Tools to Commission',
  'You’re in the user menu. Can you find Commission under Tools? Confirm the prompt, then use the arrows to enter the engineer code on your practice card.',
  'Look for Loops and Zones. That’s how you know you’ve reached the commission menu. You’ve changed your practice role. You haven’t started a loop scan.');
add('sentri-one', 'Open the customer menu',
  'Start at the status screen and press Quit. Use plus and minus to change a digit, then Cycle to move across. Confirm your practice code with Menu Select.',
  'You’re in as a customer. Look for Logs and User. If you need to check a fault, start with Logs. The engineer role here is for reference only.');
add('main-gent-vigilon', 'Read the changing function keys',
  'Open the menu and follow the labels along the bottom of the screen. Watch what happens to the label above the fourth key when you press it.',
  'Can you see Loop and Card? You’ve reached the engineering test menu. You can tell which choices are available without starting a test.');
add('field-gent-vigilon-service', 'Check the engineer menu',
  'A colleague says the test menu is missing. Before you agree, open the menu and read the fourth label twice. What does it say after the first press?',
  'There’s the engineering menu. If you were talking a colleague through this, give them the new label as well as the key number. That way, they can check they’re with you.');
add('field-gent-vigilon-plus-academy', 'Recognise the engineer role',
  'Open the practice door. Use the engineer code shown in the simulator and press Enter. Before you go any further, check the role shown below the keypad.',
  'You’ve entered the engineer role. Take a moment to check the scope of your practice job before you choose a commissioning task.');
add('main-gent-nano', 'Use the customer digit editor',
  'You’re looking for customer access. Watch the cursor as you change a digit. Use Next to move across and read the label above the left key before you confirm.',
  'You’ve reached customer access. That’s the level we’ll use to find the display test. The higher settings in this exercise are for reference.');
add('main-ctec-xfp', 'Recognise installer access',
  'Open the menu and take a look at the keys on the practice card. Each key can stand for a digit here. Follow the card, then read the heading on the display.',
  'There’s access level three. The first item is just a menu choice. Seeing it on the screen doesn’t mean you’ve changed a setting.');
add('main-fike-twinflex', 'Tell the practice roles apart',
  'You need the engineer menu for this job. Use the practice card and keep an eye on the display as you press the last digit. What changes?',
  'The menu opens at level three A. That last letter matters when you describe the screen to someone else. Give them the full level and the menu heading.');
add('main-minerva-mx', 'Separate the user ID from the code',
  'Turn the simulated key, then choose Passcode. Watch for the prompt to change after the user number. That’s your cue to enter the second part of your practice login.',
  'You’re in the manager menu. If you get stuck next time, check which prompt is showing. A user number and a passcode answer two different questions.');
add('main-ctec-cfp', 'Compare the key switch and the cover',
  'In the simulator, turn the key switch first. Now open the virtual cover. Which extra control would you use to enter engineering practice?',
  'Look at the engineering indication. The key switch enabled the user controls. Opening the cover let you see the engineer control. Pressing it changed the mode.');
add('main-kentec-sigma-cp', 'Locate Write Enable',
  'This panel gives you a different clue. Open the virtual cover and look for Write Enable. As you select it, watch which indication changes.',
  'Write Enable is on in the simulator. That tells you the state of the control. You haven’t selected or changed a setting. Keep those two facts separate in your handover.');
add('cast-zfp', 'Find Commissioning Functions',
  'Choose the engineer role. You’ll see two very similar names. Look for Commissioning Functions, then stop and read the first option.',
  'There’s Auto Address. You’ve found where the process begins, and you can still back out. Simply opening this menu hasn’t added a device.');
add('field-cast-zfp-diagnostics', 'Choose the right branch',
  'You’ve been asked where Auto Address lives. Choose the engineer role and compare Engineering Functions with Commissioning Functions. Which one will you open?',
  'You found Auto Address under Commissioning Functions. If a colleague needs the same screen, tell them both the role and the branch you took.');
add('field-cast-zfp-service', 'Check before a device search',
  'Imagine the next job involves a new detector. Can you get as far as Auto Address from the engineer menu and stop before you start a search?',
  'You’re looking at the starting point. Before you go further in a practice job, say which device you expect to find and how you’ll recognise it.');
add('cf3000', 'Find the supervisor log',
  'You’ve got a report of an earlier fault. Switch to supervisor practice, then look under Others for the log. Which entry is at the top?',
  'Check the time and the event type together. A restore can appear above the fault that led to it. Read both before you describe the sequence.');
add('taktis', 'Unlock the device view',
  'Try the level two practice role. Find View Devices and check which group you’re looking at before you start searching for a particular detector.',
  'Now look at how the list is grouped. If a detector seems to be missing, check the loop or zone you’re viewing before you draw a conclusion.');
add('simplex-4100es-colour field-simplex-color-system-info', 'Locate System Info',
  'You’re on the colour display. You need a report, so open Menu and find System Info. Which heading tells you that you’re in the right place?',
  'Look at the separate choices for card and software revisions. Before you quote a version, check which of those two reports the job calls for.');

add('main-galaxy-dimension', 'Start with the full user menu',
  'Your first task is to check a zone. Enter the full user code on your practice card and confirm it. Read the first line of the menu back to yourself.',
  'You’re in the user menu. If someone reports a door opening earlier, think about the difference between its state now and the events stored in the log.');
add('main-texecom-premier-elite', 'Find the engineer starting point',
  'You’re following up an intermittent fault. Use the engineer card to open the practice menu. Check the first heading before you look for the utilities.',
  'You’ve got the engineer menu. Zone status can help with what’s happening now. If the fault has cleared, the log is where you’ll want to look next.');
add('main-scantronic-ion', 'Identify the installer menu',
  'You want to compare a zone reading with an earlier event. Use the installer card and confirm the code. What’s the first menu you can see?',
  'You’re in the installer menu. Keep the two checks separate. A reading tells you about this moment. A log entry tells you what the system recorded earlier.');
add('main-orisec-cp', 'Check the user route',
  'A door chime sounded earlier. Can you open the user menu with your practice card? Start by reading the options you’ve got at this level.',
  'You’re in the user menu. If the door is closed now, its current state won’t tell you when it opened. That’s a good reason to check the chime log.');
add('main-menvier-mseries', 'Start in the engineer menu',
  'A colleague needs to pick up a check where you left off. Use the engineer practice card, then read the first heading and option as if you were on the phone.',
  'You’ve opened the engineer menu. Give your colleague the starting menu as well as the option you’re looking for. That makes a wrong turn much easier to spot.');
add('main-pyronix-enforcer', 'Prepare for a signal check',
  'You’ve been asked about a wireless input. Use the engineer practice card to get into the menu. Before you move on, name the reading you need.',
  'You’re ready to look for diagnostics. Keep the input number with its signal reading. Without that number, someone else could easily check a different device.');
add('main-ade-accenta-optima', 'Recognise the engineer menu',
  'You’re about to check the display. Enter the engineer code from the practice card, confirm it and look closely at the first menu line.',
  'You’ve entered the engineer menu. Take a moment to read the option as well as its number. That gives you a way to check your place if you get interrupted.');
add('main-risco-lightsys2', 'Check the user menu first',
  'You’ve got a fault report and a time from the customer. Open the user menu with your practice card. Which check would tell you if the fault is still present?',
  'Start with the current fault view. Then use the time you were given to check the log. That way, you can explain what’s active and what happened earlier.');
add('main-hkc-quantum70', 'Prepare to check open inputs',
  'You’ve been asked what’s open. Use the engineer practice card and confirm the code. While the menu opens, think about what that question might mean.',
  'An open zone and an open tamper are different checks. Ask which one was reported, then choose the matching list when you work through the lesson.');

export const accessLesson = id => lessons.get(id);
export const accessScripts = () => Object.fromEntries(
  Array.from(lessons, ([id, {before, after}]) => [id, [before, after]])
);
