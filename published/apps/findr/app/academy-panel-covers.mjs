import {storyFor} from './academy-stories.mjs';

// Key by course, not simulator. Several visits share a physical panel but
// teach different jobs. No imported strings can choose artwork or CSS.
const editions=new Map(Object.entries({
 'field-gent-vigilon-plus-academy':['ffdc38','dots','Gent','Vigilon Plus','Commissioning',''],
 'field-gent-vigilon-service':['ffb757','pulse','Gent','Vigilon','Walk test & service','Run a zone test on the classic Vigilon. Restore the panel and check which device left a record.'],
 'main-gent-vigilon':['ffe17b','ledger','Gent','Vigilon','Classic panel & logs','One event is still active. Another is in the log. Use the labels to tell the two devices apart.'],
 'sentri-one':['bce97b','dots','Gent','SenTRI ONE','Five-key panel','Follow the prompts above the five keys. Start a test, restore the panel and look up the device.'],
 'main-gent-nano':['78ebd2','rings','Gent','Nano','Loop diagnostics','Start with the fault on the display. Follow the loop map to the device and check its report.'],
 'field-cast-zfp-service':['53d6ff','circuit','C-TEC','CAST ZFP','Walk test & service','Put a zone on walk test, finish the test and find the entry it left in the log.'],
 'cast-zfp':['84aaff','ledger','C-TEC','CAST ZFP','Faults & event history','Is that fault still active? Compare the live display with the time and location in the event history.'],
 'field-cast-zfp-diagnostics':['5bedd2','matrix','C-TEC','CAST ZFP','Engineering reports','Find the power readings, then use the loop report to check what the panel can see.'],
 'main-ctec-cfp':['65ddf0','matrix','C-TEC','CFP Standard','Eight zones','Watch the indicator test. Then work out which lights point to a zone, a supply or an output fault.'],
 'main-ctec-xfp':['77acff','circuit','C-TEC','XFP502/X','32-zone Apollo','Locate the current fault. Compare the stored log with the alarm counter and explain what each tells you.'],
 'mxpro5-mx5404':['ff766b','slant','Advanced','MxPro 5','MX-5404','Take a zone through a test and restore it. Check the history and find the device report for a second location.'],
 'cf3000':['57c8ff','slant','Eaton / Cooper','CF3000','UK touchscreen','Read the active faults first. Filter the event history and put the earlier reports in order.'],
 'taktis':['ff9f58','rings','Kentec','Taktis','Touchscreen','Identify the controller, trace an earlier fault and pick out the system details for your notes.'],
 'main-kentec-sigma-cp':['ffd078','matrix','Kentec','Sigma CP','K11080M2','Read the zone lights after the indicator test. Can you tell a supply fault from an output fault?'],
 'main-fike-twinflex':['fe777b','circuit','Fike','TWINFLEXpro²','Eight zones','Find the affected zone, pick the right log category and check the software report.'],
 'main-minerva-mx':['b8ef78','grid','Tyco','MINERVA MX','Firmware 5.0','Follow a fault from the current display into the log. Check whether the report covers a point or a whole zone.'],
 'simplex-4100es-colour':['ff686d','ledger','Simplex','4100ES','Touchscreen reports','Read a card’s status on the colour touchscreen. Find the software details and check which item they describe.'],
 'field-simplex-color-system-info':['ff9472','circuit','Simplex','4100ES','Card status & revisions','Two cards look alike. Match each one to its hardware revision and software version before you report its status.'],
 'main-orisec-cp':['9c9aff','rings','Orisec','CP-25 / CP-50','LCD keypad','Read a zone on the keypad. Trace the alarm and its restore in the log, then find the resistance reading.'],
 'main-texecom-premier-elite':['65acff','pulse','Texecom','Premier Elite 48','LCD keypad','Find the zone status, choose the right event log and check the resistance shown for the input.'],
 'main-galaxy-dimension':['ff807a','grid','Honeywell','Galaxy Dimension','Mk7 LCD','Find a zone by its number. Follow its history and check the units beside the reading.'],
 'main-scantronic-ion':['7fc7ff','matrix','Scantronic','i-on40H+','Installer v6','Inspect an input, put the dated events in order and read the resistance with its units.'],
 'main-menvier-mseries':['72e1ec','ledger','Menvier','M-Series','M750 / M800','Check a zone and find the dated alarm. Which measurement belongs in your visit notes?'],
 'main-pyronix-enforcer':['5ee2f2','waves','Pyronix','Enforcer V11','LCD keypad','Inspect a wireless input. Follow its history and find the software version on the keypad.'],
 'main-ade-accenta-optima':['ff97b1','waves','ADE / Honeywell','Accenta / Optima','G4 LCD','Read the alarm details. Put the events in time order and find the software information.'],
 'main-risco-lightsys2':['bb9dfa','slant','RISCO','LightSYS2','UK LCD','Use the keypad to compare the current status with the history of one point. What changed?'],
 'main-hkc-quantum70':['85e5ac','pulse','HKC','Quantum70','V4 LCD','Locate an open zone. Check the tamper list, then trace an earlier alarm in the log.'],
 'dualcom-pro-4':['ff7871','waves','CSL','DualCom Pro 4','Alarm signalling','Follow the simulated Orisec connection, trace a missing radio path and compare the fire and fault signals.']
}));

// Add the very same display the learner will use to read a report.
const details=new Map([
 ['field-cast-zfp-diagnostics','cast'],['main-gent-vigilon','vigilon'],
 ['simplex-4100es-colour','simplex'],['main-risco-lightsys2','risco']
]);

export function panelEdition(course){
 if(!course||course.authorSupplied||course.libraryPackId)return null;
 const row=editions.get(course.id);
 if(!row)return null;
 const [colour,motif,brand,model,subject,brief]=row;
 const {photo}=storyFor(course);
 if(!photo)return null;
 return {colour,motif,brand,model,subject,brief,photo,detail:details.get(course.id)};
}

export function themeAttributes(edition){
 if(!edition)return '';
 const {colour,motif}=edition;
 return ` data-fascia="${motif}" style="--face:#${colour};--tint:#${colour}38;--light:#${colour}65;--mist:#${colour}14"`;
}

export function panelArt(edition){
 const {photo,detail}=edition;
 const inset=detail?` data-detail="${detail}"`:'';
 return `<span class="training-cover ac-fascia" aria-hidden="true"><span class="ac-unit"${inset}><img decoding="async" alt="" src="${photo}"></span></span>`;
}

const escape=s=>s.replaceAll('&','&amp;');
export function panelIntro({brand,model,subject,brief},action){
 const last=model.lastIndexOf(' '),split=last>0&&!model.includes('/')?last:0;
 return `<div class="ac-brief"><h1><span class="ac-maker">${escape(brand)} <span>· ${escape(subject)}</span></span>
 ${model.slice(0,split)}<em>${model.slice(split)}</em></h1><p>${brief}</p>${action}</div>`;
}
