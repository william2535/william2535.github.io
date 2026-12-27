import {teachingCadence} from './academy-cadence.mjs';
import {
 checkSimulation, controlsFor, createSimulation, findSimulationHint, getSimulator,
 simulationSearchKey, simulationView, transitionSimulation
} from './training-simulator.mjs';
import {applyTrainingFaceZoom, renderFireFace} from './training-fire-face.mjs';

// Legal control IDs from the course adapters. Avoid a fresh graph search on
// every tap, especially on a phone. No saved screens or solved states here.
// Verify every route against the loaded edition before showing any part of it.
const routes=new Map([
 ['cast-zfp-active-point-lesson-do','faults down fault-detail'],
 ['cast-zfp-event-history-lesson-do','menu display-log alarm-log down'],
 ['cast-zfp-extra-full-log-do','menu display-log event-log down down'],
 ['cast-zfp-read-only-report-lesson-do','menu engineering loop-status'],
 ['cf3000-active-faults-lesson-do','faults-tab row-store'],
 ['cf3000-extra-test-log-do','others-tab view-log test'],
 ['cf3000-history-context-lesson-do','others-tab view-log'],
 ['cf3000-log-order-lesson-do','others-tab view-log oldest fault'],
 ['dcp4-lead-do','com1 blue pin0 red pin1 green pin2 check'],
 ['dcp4-panel-do','arc account protocol protocol seq events area savearc port com mode saveport'],
 ['dcp4-path-do','a details move a'],
 ['dcp4-profile-do','hardware edit one save next next next next next next'],
 ['dcp4-prove-do','event0 event1 event2 event3 event4 event5 event6 event7'],
 ['dcp4-review-do','module service enclosure hold'],
 ['dcp4-routing-do','hardware pins accept ch1 ch2 ch2 in1 in2 in2 pin1 pin2 pin2 design'],
 ['dcp4-test-do','test0 test1 test2 test3 test4 test5'],
 ['field-cast-zfp-diagnostics-loop-lesson-do','menu engineering loop-status'],
 ['field-cast-zfp-diagnostics-psu-lesson-do','menu engineering psu-status'],
 ['field-cast-zfp-diagnostics-system-lesson-do','menu engineering system-details'],
 ['field-cast-zfp-service-add','menu practice-role:al3 commissioning auto-address pick-loop find-new confirm-find find-yes find-yes show-loop address-3 device-data'],
 ['field-cast-zfp-service-enter','menu practice-role:al3'],
 ['field-cast-zfp-service-event','faults fault-detail menu practice-role:al3 engineering-event event-log down down down'],
 ['field-cast-zfp-service-existing-record','menu practice-role:al3 commissioning auto-address pick-loop find-new confirm-find find-yes find-yes show-loop address-1 device-data'],
 ['field-cast-zfp-service-finish','menu practice-role:al3 engineering walk-test zone-1 fixture-1 tests back zone-1'],
 ['field-cast-zfp-service-identify-disable','disables'],
 ['field-cast-zfp-service-start','menu practice-role:al3 engineering walk-test zone-1'],
 ['field-gent-vigilon-service-active','MENU_ON_OFF F3 F1 F2'],
 ['field-gent-vigilon-service-device','MENU_ON_OFF F3 F4 F2 F3 device:1 F2 loop:2 F2'],
 ['field-gent-vigilon-service-engage','MENU_ON_OFF F4 F4 practice-role:engineer'],
 ['field-gent-vigilon-service-historic','MENU_ON_OFF F3 F2 F2'],
 ['field-gent-vigilon-service-off','MENU_ON_OFF F4 F4 practice-role:engineer F4 F2 F4 F2 zone:1 F2 demo:pulse demo:restore MENU_ON_OFF MENU_ON_OFF F4 F4 practice-role:engineer F4 F2 F4 F1 zone:1 F2'],
 ['field-gent-vigilon-service-on','MENU_ON_OFF F4 F4 practice-role:engineer F4 F2 F4 F2 zone:1 F2'],
 ['field-gent-vigilon-service-restored-record','MENU_ON_OFF F3 F2 event:3 F2'],
 ['field-gent-vigilon-service-trip','MENU_ON_OFF F4 F4 practice-role:engineer F4 F2 F4 F2 zone:1 F2 demo:pulse'],
 ['field-simplex-color-system-info-cards-lesson-do','menu system-info card-revisions'],
 ['field-simplex-color-system-info-extra-serial-do','menu system-info panel-serial'],
 ['field-simplex-color-system-info-software-lesson-do','menu system-info software-revisions'],
 ['field-simplex-color-system-info-status-lesson-do','menu system-info card-status'],
 ['main-ade-accenta-optima-chronology-practice-do','select:a-eC select:a-eC-lcd next next next'],
 ['main-ade-accenta-optima-event-details-practice-do','select:a-eC select:a-eC-lcd next next enter'],
 ['main-ade-accenta-optima-extra-practical','select:a-eC select:a-eC-lcd next'],
 ['main-ade-accenta-optima-identity-practice-do','select:a-e3 select:a-e3-3'],
 ['main-ctec-cfp-extra-sounder-do','RELEASE'],
 ['main-ctec-cfp-lamp-check-lesson-do','TOGGLE'],
 ['main-ctec-cfp-specific-fault-lesson-do','RELEASE'],
 ['main-ctec-cfp-zone-indication-lesson-do','RELEASE'],
 ['main-ctec-xfp-alarm-counter-lesson-do','MENU DOWN DOWN DOWN ACCEPT'],
 ['main-ctec-xfp-extra-older-do','MENU UP UP UP ACCEPT DOWN ACCEPT UP'],
 ['main-ctec-xfp-fault-point-lesson-do','MENU DOWN ACCEPT'],
 ['main-ctec-xfp-stored-history-lesson-do','MENU UP UP UP ACCEPT DOWN ACCEPT'],
 ['main-fike-twinflex-current-zone-lesson-do','ENTER ENTER DOWN ENTER'],
 ['main-fike-twinflex-event-filter-lesson-do','ENTER DOWN DOWN DOWN DOWN ENTER ENTER DOWN'],
 ['main-fike-twinflex-extra-panel-log-do','ENTER DOWN DOWN DOWN DOWN ENTER UP ENTER'],
 ['main-fike-twinflex-software-report-lesson-do','ENTER UP UP UP UP ENTER DOWN DOWN ENTER'],
 ['main-galaxy-dimension-extra-log-details-do','select:galaxy-20 select:galaxy-22 previous details'],
 ['main-galaxy-dimension-log-context-practice-do','select:galaxy-20 select:galaxy-22 previous'],
 ['main-galaxy-dimension-resistance-practice-do','select:galaxy-20 select:galaxy-21 details'],
 ['main-galaxy-dimension-zone-state-practice-do','select:galaxy-20 select:galaxy-21'],
 ['main-gent-nano-current-fault-lesson-do','LEFT_SOFT LEFT_SOFT LEFT_SOFT NEXT LEFT_SOFT LEFT_SOFT'],
 ['main-gent-nano-extra-loop-compare-do','LEFT_SOFT NEXT LEFT_SOFT NEXT NEXT NEXT LEFT_SOFT NEXT NEXT LEFT_SOFT'],
 ['main-gent-nano-historic-event-lesson-do','LEFT_SOFT LEFT_SOFT NEXT LEFT_SOFT LEFT_SOFT MINUS'],
 ['main-gent-nano-loop-report-lesson-do','LEFT_SOFT NEXT LEFT_SOFT NEXT NEXT NEXT LEFT_SOFT NEXT NEXT LEFT_SOFT'],
 ['main-gent-vigilon-active-condition-lesson-do','MENU_ON_OFF F3 F1 F2'],
 ['main-gent-vigilon-extra-device-label-do','MENU_ON_OFF F3 F4 F2 F3 device:1 F2 loop:1 F2'],
 ['main-gent-vigilon-historic-selection-lesson-do','MENU_ON_OFF F3 F2 event:2 F2'],
 ['main-gent-vigilon-label-report-lesson-do','MENU_ON_OFF F3 F4 F2 F4 F2 F2'],
 ['main-hkc-quantum70-extra-practical','select:h-e1 select:h-e1.2 select:h-e1.2.1 next next'],
 ['main-hkc-quantum70-log-context-practice-do','select:h-e1 select:h-e1.2 select:h-e1.2.1 next'],
 ['main-hkc-quantum70-open-tamper-practice-do','select:h-e1 select:h-e1.3 select:h-e1.3.2 select:h-open-tampers'],
 ['main-hkc-quantum70-open-zone-practice-do','select:h-e1 select:h-e1.3 select:h-e1.3.2 select:h-open-zones'],
 ['main-kentec-sigma-cp-extra-sounder-do','RELEASE'],
 ['main-kentec-sigma-cp-lamp-check-lesson-do','LAMP_TEST'],
 ['main-kentec-sigma-cp-specific-fault-lesson-do','RELEASE'],
 ['main-kentec-sigma-cp-zone-indication-lesson-do','RELEASE'],
 ['main-menvier-mseries-extra-practical','select:m-e2 select:m-e2.7 select:m-e2.7.3 select:m-e2.7.3.4'],
 ['main-menvier-mseries-log-context-practice-do','select:m-e2 select:m-e2.8 select:m-e2.8.1 previous previous'],
 ['main-menvier-mseries-readings-practice-do','select:m-e2 select:m-e2.7 select:m-e2.7.1 select:m-power-1'],
 ['main-menvier-mseries-zone-state-practice-do','select:m-e2 select:m-e2.1'],
 ['main-minerva-mx-current-point-fault-lesson-do','F1 6 4'],
 ['main-minerva-mx-event-position-lesson-do','F1 5 1 F2'],
 ['main-minerva-mx-extra-zone-do','F1 2 4 F5'],
 ['main-minerva-mx-point-status-lesson-do','F1 2 1 1 F5'],
 ['main-orisec-cp-extra-practical','select:user-logs select:user-logs-view-event-log'],
 ['main-orisec-cp-log-context-practice-do','select:user-logs select:user-logs-view-event-log next'],
 ['main-orisec-cp-resistance-practice-do','select:user-tests select:user-tests-view-zone-status course-reading'],
 ['main-orisec-cp-zone-state-practice-do','select:user-tests select:user-tests-view-zone-status'],
 ['main-pyronix-enforcer-extra-practical','select:py-logs select:py-log-access'],
 ['main-pyronix-enforcer-identity-practice-do','select:py-software'],
 ['main-pyronix-enforcer-log-context-practice-do','select:py-logs select:py-log-panel area-d'],
 ['main-pyronix-enforcer-wireless-state-practice-do','select:py-diagnostics select:py-diag-wireless select:py-diag-wireless-inputs enter'],
 ['main-risco-lightsys2-extra-practical','select:r-u-view select:r-u-zone-status previous'],
 ['main-risco-lightsys2-identity-practice-do','select:r-u-view select:r-u-info select:r-u-version'],
 ['main-risco-lightsys2-log-context-practice-do','select:r-u-log next next'],
 ['main-risco-lightsys2-zone-state-practice-do','select:r-u-view select:r-u-zone-status'],
 ['main-scantronic-ion-extra-mains-restore-do','select:i-log select:i-log-all-events right'],
 ['main-scantronic-ion-log-context-practice-do','select:i-log select:i-log-all-events next'],
 ['main-scantronic-ion-resistance-practice-do','select:i-test select:i-test-zone-resistances left'],
 ['main-scantronic-ion-zone-state-practice-do','select:i-test select:i-test-zone-resistances'],
 ['main-texecom-premier-elite-event-log-practice-do','select:utils select:util-log select:util-log-2'],
 ['main-texecom-premier-elite-extra-restore-do','select:utils select:util-log select:util-log-1 next'],
 ['main-texecom-premier-elite-resistance-practice-do','select:utils select:util-zone-status area'],
 ['main-texecom-premier-elite-zone-state-practice-do','select:utils select:util-zone-status'],
 ['mxpro5-mx5404-course-walk-finish','practice-role:al2 menu:1:0 menu:0:0 menu:0:0 enter sample-detector esc menu:0:0 menu:0:0 menu:0:0'],
 ['mxpro5-mx5404-course-walk-start','practice-role:al2 menu:1:0 menu:0:0 menu:0:0 enter'],
 ['mxpro5-mx5404-extra-output-do','menu menu:0:0 menu:1:2 right right'],
 ['mxpro5-mx5404-fault-point-lesson-do','right down right right'],
 ['mxpro5-mx5404-history-lesson-do','menu menu:0:0 menu:2:1 menu:1:1 menu:1:0 down'],
 ['mxpro5-mx5404-input-report-lesson-do','menu menu:0:0 menu:1:1 down down right'],
 ['mxpro5-mx5404-service-mixed-cycle','practice-role:al2 menu:1:0 menu:0:0 menu:0:0 down enter sample-detector esc menu:0:0 menu:0:0 menu:0:0 down'],
 ['mxpro5-mx5404-service-role','practice-role:al2'],
 ['mxpro5-mx5404-service-spare','practice-role:al3 menu:0:0 menu:0:0 demo-loop-spare menu:0:1 menu:0:0 esc menu:0:0'],
 ['sentri-one-active-faults-lesson-do','menu-select menu-select menu-select cycle menu-select menu-select plus'],
 ['sentri-one-course-walk-finish','practice-role:al2 cycle menu-select cycle menu-select cycle cycle plus menu-select menu-select demo-sentri-detector cycle cycle plus menu-select menu-select'],
 ['sentri-one-course-walk-start','practice-role:al2 cycle menu-select cycle menu-select cycle cycle plus menu-select menu-select'],
 ['sentri-one-extra-old-fault-do','menu-select menu-select cycle menu-select menu-select plus'],
 ['sentri-one-historic-pair-lesson-do','menu-select menu-select cycle menu-select menu-select plus plus'],
 ['sentri-one-present-vs-past-lesson-do','menu-select menu-select menu-select cycle menu-select menu-select'],
 ['sentri-one-service-mixed-cycle','practice-role:al2 cycle menu-select cycle menu-select plus cycle cycle plus menu-select menu-select demo-sentri-detector cycle cycle plus menu-select menu-select'],
 ['sentri-one-service-role','practice-role:al2'],
 ['simplex-4100es-colour-card-report-lesson-do','menu system-info card-status'],
 ['simplex-4100es-colour-extra-card-revisions-do','menu system-info card-revisions'],
 ['simplex-4100es-colour-panel-identity-lesson-do','menu system-info panel-serial'],
 ['simplex-4100es-colour-software-report-lesson-do','menu system-info software-revisions'],
 ['taktis-controller-report-lesson-do','system-info'],
 ['taktis-event-detail-lesson-do','event-log event-detail:e1'],
 ['taktis-extra-board-firmware-do','system-info more-info'],
 ['taktis-system-info-lesson-do','system-info more-info more-info'],
]);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
import {routes as practiceRoutes} from './academy-visit-data.mjs';
for(const [id,route] of Object.entries(practiceRoutes))routes.set(id,route);
const cache=new WeakMap();

function replay(task,initial,keys){
 const frames=[initial];
 for(const key of keys){
  const before=frames.at(-1);
  if(checkSimulation(task,before))return null;
  const after=transitionSimulation(task,before,key);
  if(same(before,after))return null;
  frames.push(after);
 }
 return checkSimulation(task,frames.at(-1))?{frames,keys}:null;
}

function prepared(task){
 if(!routes.has(task.id))return null;
 const previous=cache.get(task);
 const signature=JSON.stringify([task.id,task.simulator]);
 if(previous?.signature===signature)return previous.plan;
 const plan=replay(task,createSimulation(task),routes.get(task.id).split(' '));
 cache.set(task,{signature,plan});
 return plan;
}

function fromHere(task,state){
 const plan=prepared(task);
 if(!plan||!state)return plan;
 const signature=simulationSearchKey(task,state);
 const index=plan.frames.findIndex(frame=>simulationSearchKey(task,frame)===signature);
 if(index<0||index===plan.keys.length)return null;
 if(same(plan.frames[index],state))return {frames:plan.frames.slice(index),keys:plan.keys.slice(index)};
 return replay(task,structuredClone(state),plan.keys.slice(index));
}

// Practice can take a different path. Ask the existing simulator for a new
// hint when the student has left the example or installed another edition.
export async function demoHint(task,state,options={}){
 if(options.signal?.aborted||checkSimulation(task,state))return null;
 const plan=fromHere(task,state);
 const action=plan&&controlsFor(task,state).find(c=>!c.disabled&&c.id===plan.keys[0]);
 return action?{key:action.id,label:action.label,remaining:plan.keys.length}:findSimulationHint(task,state,options);
}

async function discover(task,state,signal){
 const frames=[state?structuredClone(state):createSimulation(task)],keys=[];
 while(!checkSimulation(task,frames.at(-1))){
  if(signal?.aborted||keys.length>=120)return null;
  const hint=await findSimulationHint(task,frames.at(-1),{signal});
  if(!hint||signal?.aborted)return null;
  const next=transitionSimulation(task,frames.at(-1),hint.key);
  if(same(frames.at(-1),next))return null;
  frames.push(next);
  keys.push(hint.key);
 }
 return {frames,keys};
}

// Replace stock feedback with observations tied to these particular examples.
const readings={
 'cast-zfp-active-point-lesson-do':'See the difference between Zone 2 and address 008? The first gives you an area. The address picks out a point on Loop 1.',
 'cast-zfp-event-history-lesson-do':'Look at 09:20 beside Fire. You’re looking back through the alarm log. A saved event alone can’t tell you what’s active now.',
 'cast-zfp-read-only-report-lesson-do':'Read the loop number before the voltage. The next line describes the isolators at both ends of that same loop.',
 'mxpro5-mx5404-fault-point-lesson-do':'Follow the location down to the last line. Loop 2 and address 031 identify the missing point inside Zone 0012.',
 'mxpro5-mx5404-history-lesson-do':'Entry 0101 is a record number. Look further down for the loop, address and zone of the device involved.',
 'mxpro5-mx5404-input-report-lesson-do':'Look in the heading for Zone 0020, then across the row for the mode and the detector name. Which input is enabled?',
 'cf3000-active-faults-lesson-do':'You’ve picked out the store room. Put the time, location and type of fault together before you describe it.',
 'cf3000-log-order-lesson-do':'Oldest changes the order and Show Faults narrows the list. Both choices matter when you’re tracing what happened first.',
 'cf3000-history-context-lesson-do':'See “Fault restored” in the log? Read the time and location with it. This entry only describes that one event.',
 'simplex-4100es-colour-card-report-lesson-do':'Read down the status column. The controller and display each have their own result.',
 'simplex-4100es-colour-software-report-lesson-do':'The two version strings happen to match here. Check the label on each line so you know which application it describes.',
 'simplex-4100es-colour-panel-identity-lesson-do':'This example serial number belongs to the panel. You’d look on the separate revisions page for software details.',
 'taktis-event-detail-lesson-do':'Start with the event time. Now match the location to the loop and address in More Details.',
 'taktis-system-info-lesson-do':'The heading stayed the same as we moved through the pages. Look at which component each row describes.',
 'sentri-one-active-faults-lesson-do':'Find the second record. It’s the lobby device on Loop 01. Read the device number and zone separately.',
 'sentri-one-historic-pair-lesson-do':'“Device fault cleared” is its own entry. Use the device and location to match it with the earlier fault.',
 'sentri-one-present-vs-past-lesson-do':'The active fault count is zero in this example. Earlier faults can still be in the historic log.',
 'main-gent-nano-current-fault-lesson-do':'“Mains supply failed” sits under the active fault heading. Check that heading before reporting what’s happening now.',
 'main-gent-nano-historic-event-lesson-do':'Here’s a saved event for the reception sensor. Now ask yourself which screen you’d use to check its present state.',
 'main-gent-nano-loop-report-lesson-do':'Started tells you the loop is running. Look two lines lower for the separate wiring status.',
 'main-ctec-xfp-fault-point-lesson-do':'Read “Device missing” with the two references beside it. L1 means Loop 1 and D1 identifies device 1.',
 'main-ctec-xfp-stored-history-lesson-do':'The heading says Event History. This line records when the practice scenario loaded. It doesn’t report a new fault.',
 'main-ctec-xfp-alarm-counter-lesson-do':'The counter reads zero even with a missing device. Think about which events this particular counter records.',
 'main-fike-twinflex-current-zone-lesson-do':'Find Zone 1 and the missing end-of-line message together. That narrows your enquiry to the indicated zone.',
 'main-fike-twinflex-event-filter-lesson-do':'Check the filter in the heading and the position at the bottom. We’ve moved to the second of two saved entries.',
 'main-fike-twinflex-software-report-lesson-do':'The software page carries a practice label. On a real report, always distinguish the version from the product name.',
 'main-minerva-mx-current-point-fault-lesson-do':'A001 and the reception description belong together. Use the address as well as the name when recording that point.',
 'main-minerva-mx-event-position-lesson-do':'Compare Event ID 1 with the position at the bottom. One identifies a record, the other tells you where you are in the list.',
 'main-minerva-mx-point-status-lesson-do':'The last two lines describe different things. Read the input condition separately from the output state.',
 'main-gent-vigilon-active-condition-lesson-do':'Active shows one current condition. Pair “Lost Device” with the office sensor label so you can describe the problem precisely.',
 'main-gent-vigilon-historic-selection-lesson-do':'We’re on the second historic entry. It tells us the reception device was restored at that time.',
 'main-gent-vigilon-label-report-lesson-do':'Read the heading first. “Local panel label” tells us this name belongs to the panel itself.'
};
function takeaway(task){
 if(/main-(ctec-cfp|kentec-sigma-cp)-lamp-check/.test(task.id))return 'All the lamps are lit while the test is held. Watch which ones remain when the control is released in the next exercise.';
 if(/main-(ctec-cfp|kentec-sigma-cp)-zone-indication/.test(task.id))return 'With lamp test released, look for the zone number beside the fault indication. Which area would you record?';
 if(/main-(ctec-cfp|kentec-sigma-cp)-specific-fault/.test(task.id))return 'Look beyond the general fault lamp. The supply indication gives you a more specific lead in this example.';
 return Object.hasOwn(readings,task.id)?readings[task.id]:task.explanation||task.prompt;
}

const spokenKeys=new Map(Object.entries({'←':'Left','→':'Right','↑':'Up','↓':'Down','▲':'Up','▼':'Down','◀':'Left','▶':'Right','+':'Plus','−':'Minus','-':'Minus','#':'Hash','< B':'B, previous','<etc>':'Next page','|<<':'First record'}));
const readable=label=>spokenKeys.get(label)||String(label).replace(/[✓⟳]/g,'').trim();
function instruction(step,after,again){
 const label=readable(step.label),here=step.view.title,there=after.title;
 if(step.key.startsWith('select:'))return 'Choose '+label+' from the course shortcuts. Watch the keypad display change.';
 if(step.key==='course-reading')return 'The reading is already on the display. Use the course control to pick it out beside the zone number.';
 if(step.key==='RELEASE')return 'I’ll release Lamp Test. Keep an eye on which lights stay on.';
 if(step.key==='LAMP_TEST'||step.key==='TOGGLE')return 'Watch the indicators as I hold Lamp Test on the training panel.';
 if(step.key.startsWith('practice-role:'))return 'Choose the practice role shown here. Watch the access heading change.';
 if(step.key.startsWith('demo:')||step.key.startsWith('fixture-'))return label+'. Watch how the example responds.';
 if(there&&there!==here){
  const next=String(there).replace(/\s*·\s*\d+\s*\/\s*\d+$/,'');
  if(next.toLowerCase()===label.toLowerCase())return 'Open '+label+'. Look for the record that matches the task.';
  if(next===String(here).split(' · ')[0])return 'Press '+label+'. Notice the record number change.';
  return 'Choose '+label+' to open '+there+'.';
 }
 const changed=after.lines.find(line=>line&&!step.view.lines.includes(line));
 const result=after.current&&after.current!==step.view.current?after.current:changed;
 if(result&&String(result).length<58)return 'Press '+label+(again?' again':'')+'. Look for “'+result+'”.';
 return 'Choose '+label+(again?' again':'')+'. Watch what changes on the display.';
}

// The demo shows the very same faces as the assessed exercise, but with no
// actionable training keys and no persistence. The transcript is also useful
// on the smallest screens or when a control appears beside the panel.
function picture(trainer,step){
 if(typeof document==='undefined')return '';
 const {state,key,controls}=step;
 const fire=renderFireFace(trainer,state,controls,true);
 const visual=fire||trainer.courseFace?.(state,controls,true);
 if(!visual)return '';
 const wrapper=document.createElement('div');
 wrapper.className='training-board-visual '+(fire?'is-fire':'is-keypad');
 wrapper.innerHTML=visual.face;
 applyTrainingFaceZoom(wrapper.querySelector('.training-fire-face'),'fit');
 for(const item of wrapper.querySelectorAll('[data-training-key],[data-training-select]')){
  if(key&&(item.dataset.trainingKey===key||item.dataset.trainingSelect&&key.startsWith(item.dataset.trainingSelect)))item.classList.add('ad-target');
  item.removeAttribute('data-training-key');
  item.removeAttribute('data-training-select');
 }
 for(const item of wrapper.querySelectorAll('[data-training-face-action],.xfp-source-reference,.twinflex-source-reference'))item.remove();
 if(key&&!wrapper.querySelector('.ad-target')){
  const choices=controls.filter(c=>!c.disabled&&c.kind==='choice'&&!visual.mounted.has(c.id));
  const position=choices.findIndex(c=>c.id===key);
  const nearby=position<0?[{id:key,label:step.label}]:choices.slice(Math.max(0,position-1),position+2);
  return '<div class="ad-shortcuts"><small>Course controls</small>'+nearby.map(c=>'<span class="'+(c.id===key?'ad-target':'')+'">'+esc(c.label)+'</span>').join('')+'</div>'+wrapper.outerHTML;
 }
 return wrapper.outerHTML;
}

const button=(id,text,disabled=false)=>'<button type="button" data-demo="'+id+'" '+(disabled?'disabled':'')+'>'+text+'</button>';

export async function createDemo(task,{signal,state,redraw,busy,speaking,speed,narrated,startAt=0}={}){
 if(signal?.aborted||task?.kind!=='practical'||!task.simulator)return null;
 const plan=fromHere(task,state)||await discover(task,state,signal);
 if(!plan?.keys.length||signal?.aborted)return null;
 const trainer=getSimulator(task.simulator.id),end=plan.keys.length;
 // Render only the visible frame. A longer route can contain dozens of faces.
 const frames=[];
 function frame(i){
  if(!frames[i]){
   const key=plan.keys[i],state=plan.frames[i];
   const controls=controlsFor(task,state);
   const action=controls.find(a=>a.id===key&&!a.disabled);
   const view=simulationView(task,state);
   frames[i]={state,key,view,controls,label:action?.label||''};
  }
  return frames[i];
 }
 let index=Math.max(0,Math.min(end,startAt|0)),timer,playing=false,closed=false,previousCaption="";
 const caption=()=>index===end?takeaway(task):instruction(frame(index),frame(index+1).view,index>0&&plan.keys[index-1]===plan.keys[index]);
 function pause(){clearTimeout(timer);playing=false;}
 function destroy(){closed=true;pause();signal?.removeEventListener('abort',destroy);}
 signal?.addEventListener('abort',destroy,{once:true});
 function schedule(){
  if(!playing||index===end||closed)return;
  const line=caption(),gate=teachingCadence({text:line,repeated:line===previousCaption,speed:typeof speed==="function"?speed():speed,narrated:narrated?.()});previousCaption=line;let last=performance.now();
  const tick=()=>{
   if(closed||!playing)return;
   const now=performance.now(),ready=gate({delta:now-last,busy:!!busy?.(),speaking:speaking?.(),hidden:!!globalThis.document?.hidden,voiceOn:!!narrated?.()});last=now;
   if(!ready){timer=setTimeout(tick,100);return;}
   index++;
   if(index===end)pause();
   redraw?.();
   schedule();
  };
  timer=setTimeout(tick,100);
 }
 function act(action){
  if(closed)return;
  if(action==='play'){
   if(playing){pause();return;}
   if(index===end)index=0;
   playing=true;schedule();
  }else{
   pause();
   if(action==='next')index=Math.min(end,index+1);
   if(action==='prev')index=Math.max(0,index-1);
   if(action==='restart')index=0;
   if(/^jump-\d+$/.test(action))index=Math.min(end,Number(action.slice(5)));
  }
 }
 function html(){
  const step=frame(index),{view,label}=step,done=index===end;
  const display=[...new Set([view.title,...view.lines,view.current].filter(Boolean))];
  const photo=step.photo??=picture(trainer,step);
  // During the spoken result, show the actual post-press frame. The
  // preview is read-only and carries no next-key highlight. Seeking back
  // restores the original face without advancing playback or the simulator.
  const next=!done&&photo?frame(index+1):null;
  const preview=next&&(next.preview??=picture(trainer,{...next,key:null}));
  const result=preview?[...new Set([next.view.title,...next.view.lines,next.view.current].filter(Boolean))]:[];
  const before=index?frame(index-1).view:null;
  const prior=before?[before.title,...before.lines,before.current]:[];
  const changed=display.filter(line=>!prior.includes(line));
  const log=index?`<details class="aj-history"><summary>Review the last ${index===1?'step':index+' steps'}</summary>
    ${plan.keys.slice(0,index).map((_,n)=>button('jump-'+n,(n+1)+' · '+esc(frame(n).label))).join('')}</details>`:'';
  return `<section class="ad-watch" aria-label="Worked example">
   <div class="ad-caption"><span>${done?'What to notice':'Step '+(index+1)+' of '+end}</span><b>${done?'✓ '+esc(view.title):esc(label)}</b></div>
   <p class="ad-coaching" aria-live="polite">${esc(caption())}</p>
   <div class="ad-buttons">${button('prev','‹ Back',!index)}${button('play',playing?'Pause':done?'Play again':'Play')}${button(done?'restart':'next',done?'Restart':'Step ›')}</div>
   <progress aria-label="Demonstration" max="${end}" value="${index}"></progress>
   ${before&&changed.length?`<div class="aj-delta"><b>After ${esc(frame(index-1).label)}</b><span>${esc(changed.slice(0,2).join(' · '))}</span></div>`:''}
   <div class="ad-face" inert aria-hidden="true">${preview?`<div class="apt-frames"><div class="apt-press">${photo}</div><div class="apt-after">${preview}</div></div>`:photo}</div>
   <details class="ad-lines"${!photo||['main:ctec-xfp','main:fike-twinflex'].includes(trainer.id)?' open':''}><summary>Read the display</summary>${display.map(line=>'<div class="apt-current-line">'+esc(line)+'</div>').join('')}${result.map(line=>'<div class="apt-next-line">'+esc(line)+'</div>').join('')}</details>
   ${log}<small>Fictional exercise · ${esc(trainer.title)} · Adapted controls</small>
  </section>`;
 }
 return {act,html,destroy,get position(){return index;},get narration(){return caption();},get finished(){return index===end;},get playing(){return playing;}};
}
