// A guided access rehearsal on a fresh copy of the simulator. No assessment
// actions, XP, persisted digits, edits or links to a standalone panel session.
import {accessLesson} from './academy-access-lessons.mjs';
import {getSimulator} from './training-simulator.mjs';
import {renderFireFace} from './training-fire-face.mjs';
import {practiceAccessChoices,newPracticeAccess,practiceAccessKey,practiceAccessScreen} from './practice-access.mjs';
import {withNativePracticeAccess,nativeAccessLines} from './test-builds/native-practice-access.mjs';
import {trainer as mx} from './test-builds/mxpro5-standalone.mjs';
import {trainer as sentri} from './test-builds/gent-sentri-one-standalone.mjs';

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const controlNames={
 menu:'Menu',MENU:'Menu',MENU_ON_OFF:'Menu on/off',down:'Down',right:'Right',up:'Up',enter:'✓ Select',
 plus:'+',minus:'−',cycle:'Cycle',quit:'Quit','menu-select':'Menu / Select',ENTER:'Enter',ACCEPT:'Accept',ESCAPE:'Escape',
 LEFT_SOFT:'Left selection',PLUS:'+',MINUS:'−',NEXT:'Next',KEYSWITCH:'Key switch',OPEN_COVER:'Open cover',
 ENGINEER:'SW8',WRITE_ENABLE:'Write Enable',ENABLE:'Key switch','practice-role:al3':'Level 3 · Engineer',
 'supervisor-demo':'Supervisor practice','others-tab':'Others','view-log':'View Log','role-l2':'Level 2 practice',
 'view-devices':'View Devices','system-info':'System Info',commissioning:'Commissioning Functions'
};

function keypad(t){
 const {rootId,enter,roots}=t.entryProfile;
 const choices=practiceAccessChoices(roots),target=choices.find(r=>r.id===rootId);
 const panel=newPracticeAccess(),role=roots.find(r=>r.id===rootId).role||target.label;
 return {
  panel,keys:[...target.code,'enter'],card:role+' · '+target.code+' · Press '+enter,
  press(s,k){
   const {gate,role}=practiceAccessKey(s,choices,k);
   // Only initialise the target menu when the actual practice gate accepts it.
   return role===rootId?t.initial({rootId:role}):gate;
  },
  goal:s=>s.engine?.rootId===rootId&&t.safe(s),
  render(s,controls,locked){
   const full=!!s.engine;
   return t.courseFace(full?s:t.initial(),controls,locked,full?null:practiceAccessScreen(s,enter));
  },
  label:k=>k==='enter'?enter:k
 };
}

function nativeEntry(machine,role){
 const t=withNativePracticeAccess(machine),spec=t.nativeAccessSpec;
 const code=t.nativeAccessChoices.find(r=>r.id===role).code;
 const engineer=role==='al3';
 const panel=engineer?t.press(t.initialState('al2'),'menu'):t.initialState('al1');
 const keys=engineer?['down','right','right','enter','enter','enter']:['quit'];
 // Both models use an on-panel digit editor, with different physical keys.
 for(const [i,d] of [...code].entries()){
  if(i)keys.push(spec.next);
  keys.push(...Array(Math.min(Number(d),10-Number(d))).fill(Number(d)>5?spec.down:spec.up));
 }
 keys.push(spec.ok);
 return {
  id:t.id,panel,keys,card:(engineer?'Engineer':'Customer')+' · '+code,press:t.press,
  goal:s=>!s.findrNativeAccess&&s.role===role&&s.screen===(engineer?'commission1':'menu'),
  view(s){
   const v=t.view(s),lines=nativeAccessLines(s,spec);
   if(!lines)return v;
   return {...v,title:lines[0],lines:lines.slice(1),matrix:null,selectedRow:null,legend:['Select','Quit']};
  }
 };
}

function exercise(c){
 const t=getSimulator(c.trainerId);
 if(t.entryProfile)return keypad(t);
 if(t.accessExercise)return t.accessExercise();
 if(t.id==='gent-vigilon-service')return getSimulator('main:gent-vigilon').accessExercise();
 if(t.id==='mxpro5')return nativeEntry(mx,'al3');
 if(t.id==='gent-sentri-one')return nativeEntry(sentri,'al2');
 const base={id:t.id,view:t.view,press:t.press};
 if(['c-tec-cast-zfp','c-tec-cast-zfp-service'].includes(t.id)){
  const zfp=getSimulator('c-tec-cast-zfp');
  // Use the service fascia's existing level-three training button.
  return {id:'c-tec-cast-zfp-service',view:zfp.view,press:zfp.press,panel:zfp.initialState(1),
   card:'Level 3 → Commissioning Functions',keys:['menu','practice-role:al3','commissioning'],
   goal:s=>s.level===3&&s.screen==='commissioning'&&!s.hasSpare&&!s.findNew};
 }
 if(t.id==='eaton-cf3000')return {...base,panel:t.initialState(),card:'Supervisor → Others → View Log',
  keys:['supervisor-demo','others-tab','view-log'],goal:s=>s.mode==='supervisor'&&s.screen==='log'};
 if(t.id==='kentec-taktis-view-devices')return {...base,panel:t.initialState('l1'),card:'Level 2 → View Devices',
  keys:['role-l2','view-devices'],goal:s=>s.role==='l2'&&s.screen==='devices'&&s.by==='loop'};
 if(t.id==='simplex-4100es')return {...base,panel:t.initialState(),card:'Menu → System Info',
  keys:['menu','system-info'],goal:s=>s.screen==='info'};
 return null;
}

// Point at the evidence the tutor asks the learner to read back, rather
// than the key they just used. The conventional panels have LEDs or a switch.
export function accessReadout(page){
 return page.querySelector([
  '.practice-lcd-lines','.gent-screen-softkeys','.nano-lcd-lines','.minerva-lcd-main','.xfp-lcd span:first-child','.twinflex-lcd',
  '[data-cfp-led^="engineering-"].flashing','.sigma-write-switch','.mx-menu','.sentri-rows',
  '.cast-zfp-menu [data-key="auto-address"]','.cf3-rows li:first-child','.tak168-filters > div:first-child','.se105-menu'
 ].join(','));
}

export function courseAccess(c){
 if(!c||c.authorSupplied||c.libraryPackId||c.academy||c.id==='field-gent-vigilon-plus-academy')return null;
 return accessLesson(c.id)||null;
}

export function createAccessPractice(c){
 const lesson=courseAccess(c);
 if(!lesson)return null;
 const e=exercise(c);
 if(!e?.keys?.length)return null;
 const frames=[e.panel];
 const current=()=>frames.at(-1),step=()=>frames.length-1;
 const next=()=>e.keys[step()];
 const done=()=>step()===e.keys.length&&e.goal(current());
 const label=()=>e.label?.(next())||controlNames[next()]||next();
 function press(k){
  if(!next()||k!==next())return false;
  const state=e.press(current(),k);
  if(!state||step()+1===e.keys.length&&!e.goal(state))return false;
  frames.push(state);
  return true;
 }
 function html(){
  const heading=done()?'Check the display':'Step '+(step()+1)+' of '+e.keys.length+' · '+label();
  const controls=done()?[]:[{id:next(),label:label()}];
  const visual=e.render?e.render(current(),controls,done()):renderFireFace(e,current(),controls,done());
  // Some simulated roles have no physical key (e.g. Taktis). Label those
  // explicitly as practice choices, never as a manufacturer login prompt.
  const role=next()==='role-l2'&&!visual.mounted.has(next())
   ?'<button type="button" class="fa-btn" data-training-key="role-l2">Level 2 practice</button>':'';
  return `<section class="training-panel at-access" aria-label="${esc(c.model)} access exercise">
   <div class="at-practice-card"><small>FINDR practice card</small><strong>${esc(e.card)}</strong>
    <span role="status">${esc(heading)}</span></div>${role}
   <div class="training-board-visual ${e.render?'is-keypad':'is-fire'}">${visual.face}</div>
  </section>`;
 }
 return {html,press,undo(){if(frames.length>1)frames.pop();},get done(){return done();},
  get next(){return next();},get step(){return step();},get size(){return e.keys.length;},
  get state(){return structuredClone(current());}};
}
