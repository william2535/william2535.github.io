import {trainer} from '../test-builds/mxpro5.mjs';
import {withNativePracticeAccess,nativeAccessLines} from '../test-builds/native-practice-access.mjs';

// Both service panels use the same on-panel digit editor as the guided
// access lesson. Resolve the fictional card from the emulator's role list.
export function serviceAccess(machine){
 const local=withNativePracticeAccess(machine);
 const spec=local.nativeAccessSpec;
 const card=exercise=>local.nativeAccessChoices.find(r=>r.id===(exercise==='spare'?'al3':'al2'));
 function press(s,key,exercise){
  const editor=s.findrNativeAccess;
  if(editor&&!local.nativeAccessAllowed(s,key))return s;
  const next=local.press(s,key);
  if(editor&&key===spec.ok&&!next.findrNativeAccess&&editor.digits!==card(exercise).code){
   return {...s,findrNativeAccess:{...editor,digits:'0000',cursor:0,notice:'Check the practice card and retry.'}};
  }
  return next;
 }
 function view(s){
  const v=machine.view(s),a=s.findrNativeAccess;
  if(!a)return v;
  const lines=nativeAccessLines(s,spec),code=card(s._course?.exercise).code;
  const confirm=spec.ok==='menu-select'?'Select':'✓';
  return {...v,title:'FINDR practice access',matrix:null,selected:null,selectedRow:null,current:'',
   lines:['Practice card · '+code,lines[2],a.notice?'Check code and retry':spec.ok==='menu-select'?'− / + change · ⟳ next':'↑ / ↓ change · → next · '+confirm+' confirm'],
   legend:[confirm,'Quit'],practiceEditor:a,note:'Use only the fictional code on the practice card.'};
 }
 function hint(s,exercise){
  const {digits,cursor}=s.findrNativeAccess,code=card(exercise).code;
  if(digits===code)return spec.ok;
  const delta=(Number(code[cursor])-Number(digits[cursor])+10)%10;
  if(delta)return delta>5?spec.down:spec.up;
  // Walk around the editor to correct any digit skipped by the learner.
  return spec.next;
 }
 return {press,view,hint};
}
const access=serviceAccess(trainer);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const id='mxpro5-service';
const screens=new Set(['home','level1','main','commission1','loopSelect','loopMenu','loopList','learnNew','learnSummary','testMenu','testSounders','testZones','testExit','view1','view2','logOptions','events','faultZones','faultInputs','faultDetail']);
const labels={level1:['ENABLE CONTROLS'],main:['TEST','VIEW','STATUS'],commission1:['LOOPS','VIEW','EXIT'],loopSelect:['1st-Loop'],loopMenu:['VIEW/EDIT','AUTO LEARN'],learnNew:['ACCEPT NEW DEVICE','REJECT NEW DEVICE'],testMenu:['ZONES'],testSounders:['WITHOUT SOUNDERS'],testExit:['FINISHED TEST','KEEP ZONES IN TEST'],view1:['FAULTS','Next Menu'],view2:['LOG','Next Menu'],logOptions:['ALL EVENTS','FIRE EVENTS ONLY']};
const allowedConfig=c=>['access','walk','walk-log','spare'].includes(c.exercise)&&[0,1].includes(c.targetZone??0);
const base=c=>trainer.initialState('al1');
function enrich(panel,c,proof,actions){return {...panel,adapterId:id,serviceTarget:c.targetZone,serviceStarted:proof.started,serviceResponded:proof.responded,serviceFinished:proof.finished,serviceCheckedRestored:proof.checked,serviceUnrelatedUnchanged:proof.unrelated,serviceSpareVerified:proof.spare,_course:{exercise:c.exercise,targetZone:c.targetZone,actions}};}
const blank=()=>({started:false,responded:false,finished:false,checked:false,unrelated:true,spare:false});
function keys(panel,c){
 const result=[{id:'menu',label:'MENU',kind:'navigation'},{id:'up',label:'↑',kind:'navigation'},{id:'down',label:'↓',kind:'navigation'},{id:'left',label:'←',kind:'navigation'},{id:'right',label:'→',kind:'navigation'},{id:'enter',label:'Select ✓',kind:'navigation'},{id:'esc',label:'ESC',kind:'navigation'}];
 if(['walk','walk-log'].includes(c.exercise)&&panel.screen==='testZones'&&panel.onTest.includes(panel.testRow))result.push({id:'sample-detector',label:'Trigger the selected fictional detector',kind:'choice'});
 if(c.exercise==='spare'&&panel.screen==='loopMenu'&&panel.role==='al3'&&!panel.wireSpare)result.push({id:'demo-loop-spare',label:'Place the fictional spare on Loop 1',kind:'choice'});
 return result;
}
function reduce(panel,key,c,legacy=false){
 if(!keys(panel,c).some(k=>k.id===key))return panel;
 const p=panel;
 if(key==='enter'&&!p.findrNativeAccess){const v=trainer.view(p);if(v.matrix&&!labels[p.screen]?.includes(v.matrix[p.row]?.[p.column]))return panel;}
 // From level one teach MENU → ENABLE CONTROLS. Do not let ESC skip
 // the menu, or open a role prompt on a panel that already has access.
 const editorFromHome=p.screen==='home'&&!p.findrNativeAccess&&key==='esc';
 const recoverSpare=c.exercise==='spare'&&p.role==='al2';
 const next=legacy||editorFromHome&&!recoverSpare?trainer.press(p,key):access.press(p,key,c.exercise);
 if(!screens.has(next.screen))return panel;
 if(c.exercise!=='spare'&&(next.wireSpare||next.storedSpare))return panel;
 if(!['walk','walk-log'].includes(c.exercise)&&(next.onTest.length||next.struck.length))return panel;
 if(c.exercise==='spare'&&next.onTest.length)return panel;
 return next;
}
// Older saved attempts recorded a whole menu selection as one action.
// Only history replay can read it. New inputs must pass reduce() first.
function replay(panel,key,c,old){
 if(typeof key==='string'&&/^practice-role:al[123]$/.test(key)){
  if(panel.onTest.length||panel.findrNativeAccess||key==='practice-role:al3'&&!['access','spare'].includes(c.exercise))return panel;
  return trainer.press(panel,key);
 }
 const legacy=typeof key==='string'&&/^menu:(\d):(\d)$/.exec(key);
 if(!legacy)return reduce(panel,key,c,old);
 const row=Number(legacy[1]),column=Number(legacy[2]);
 const label=trainer.view(panel).matrix?.[row]?.[column];
 if(!label||!labels[panel.screen]?.includes(label))return panel;
 let p=panel;
 for(let i=0;i<16;i++){
  const step=towards(p,row,column),next=reduce(p,step,c,true);
  if(same(next,p))return panel;
  if(step==='enter')return next;
  p=next;
 }
 return panel;
}
function derive(c,actions,legacyLength=0){
 let panel=base(c),proof=blank();
 for(const [index,key] of actions.entries()){const prior=panel;panel=replay(panel,key,c,index<legacyLength);if(same(panel,prior))throw Error('Invalid course action history.');const target=c.targetZone;
  proof.started ||= panel.onTest.includes(target);proof.responded ||= panel.struck.includes(target);
  proof.finished ||= prior.onTest.includes(target)&&!panel.onTest.includes(target)&&proof.responded;
  proof.unrelated &&= panel.onTest.every(z=>z===target)&&panel.struck.every(z=>z===target);
  proof.checked ||= proof.finished&&panel.screen==='testZones'&&panel.testRow===target&&panel.onTest.length===0&&panel.struck.length===0;
  proof.spare ||= c.exercise==='spare'&&panel.screen==='loopList'&&panel.wireSpare&&panel.storedSpare;
 }
 return enrich(panel,c,proof,actions);
}
function config(s){return {exercise:s?._course?.exercise,targetZone:s?._course?.targetZone};}
function historyLength(s){
 const c=config(s),actions=s?._course?.actions;
 if(s?.adapterId!==id||!allowedConfig(c)||!Array.isArray(actions)||actions.length>160)return -1;
 // Early course versions let Enable Controls display a message. Preserve
 // that old prefix on resume while using the native editor for new presses.
 const old=s._course.legacyLength??0;
 if(!Number.isInteger(old)||old<0||old>actions.length)return -1;
 const replayMatches=length=>{
  try{
   const state=derive(c,actions,length);
   if(old)state._course.legacyLength=old;
   return same(s,state);
  }catch{return false;}
 };
 if(replayMatches(old))return old;
 return !old&&!s.findrNativeAccess&&replayMatches(actions.length)?actions.length:-1;
}
const safe=s=>historyLength(s)>=0;
function initial(c={}){const conf={exercise:c.exercise||'walk',targetZone:c.targetZone??0};if(!allowedConfig(conf)||c.setupActions?.length||c.initialRole!==undefined)throw Error('Unsupported fictional MxPro service setup.');return derive(conf,[]);}
function press(s,key){
 const old=historyLength(s);
 if(old<0||s._course.actions.length>=160)return s;
 const c=config(s);
 if(same(reduce(s,key,c),s))return s;
 try{
  const next=derive(c,[...s._course.actions,key],old);
  if(old)next._course.legacyLength=old;
  return next;
 }catch{return s;}
}

function meets(s,g){if(!g)return false;if(g.all)return g.all.every(x=>meets(s,x));if(g.any)return g.any.some(x=>meets(s,x));const v=g.path?.split('.').reduce((v,k)=>v?.[k],s);return Object.hasOwn(g,'eq')?same(v,g.eq):g.oneOf?.some(x=>same(v,x));}
function goalValue(g,path){if(g?.path===path)return g.eq;for(const child of g?.all||g?.any||[]){const v=goalValue(child,path);if(v!==undefined)return v;}}
function hint(s,c={}){if(!safe(s)||!s.serviceUnrelatedUnchanged)return null;const route=[],seen=new Set();let p=s;for(let i=0;i<90;i++){if(meets(p,c.goal))return route.length?{route}:null;const key=nextHint(p,c);if(!key)return null;const signature=JSON.stringify({...p,_course:undefined,feedback:undefined});if(seen.has(signature))return null;seen.add(signature);const next=press(p,key);if(same(next,p))return null;route.push(key);p=next;}return null;}

// A menu is a display on this model. Each hint is one physical press.
function towards(s,row,column){
 if(s.row!==row)return s.row<row?'down':'up';
 if(s.column!==column)return s.column<column?'right':'left';
 return 'enter';
}
// A saved refresher visit has a key log, unlike a lesson snapshot. Rebuild
// that log with the same keys a learner can press today. Never trust a saved
// pass flag, fabricate an action on the panel or change the initial state.
export function expandServiceRoute(adapter,initial,actions){
 if(!adapter.safe(initial)||!Array.isArray(actions)||actions.length>160)throw Error('Invalid service visit.');
 const route=[];
 let s=initial;
 const push=key=>{
  const next=adapter.press(s,key);
  if(same(s,next))throw Error('Invalid service visit key.');
  route.push(key);s=next;
 };
 for(const key of actions){
  if(typeof key!=='string')throw Error('Invalid service visit key.');
  if(key==='practice-role:al1'&&!s.serviceStarted&&!s.wireSpare&&initial.role==='al1'){
   // Older visits could abandon access before starting a test.
   route.length=0;s=initial;continue;
  }
  if(/^practice-role:al[23]$/.test(key)){
   const target=s._course.exercise==='spare'?'al3':'al2';
   if(key!=='practice-role:'+target||s.role===target)throw Error('Wrong service access.');
   const plan=adapter.hint(s,{...s._course,goal:{path:'role',eq:target}});
   if(!plan?.route?.length)throw Error('No practice access route.');
   plan.route.forEach(push);
   continue;
  }
  const menu=adapter.id===id&&/^menu:(\d):(\d)$/.exec(key);
  if(!menu){push(key);continue;}
  const row=Number(menu[1]),column=Number(menu[2]);
  const label=adapter.view(s).matrix?.[row]?.[column];
  if(!label||!labels[s.screen]?.includes(label))throw Error('Invalid service menu.');
  while(s.row!==row||s.column!==column)push(towards(s,row,column));
  push('enter');
 }
 return route;
}
function nextHint(s,c){
 if(s.findrNativeAccess)return access.hint(s,c.exercise);
 const target=c.exercise==='spare'?'al3':'al2';
 if(s.role!==target){
  if(s.screen==='level1')return towards(s,0,0);
  if(s.screen==='home'&&s.role==='al1')return 'menu';
  return 'esc';
 }
 if(c.exercise==='access')return s.screen==='home'?'menu':'esc';
 if(c.exercise==='spare'){
  if(s.screen==='home')return 'menu';
  if(s.screen==='commission1')return towards(s,0,0);if(s.screen==='loopSelect')return towards(s,0,0);
  if(s.screen==='loopMenu')return !s.wireSpare?'demo-loop-spare':s.storedSpare?towards(s,0,0):towards(s,0,1);
  if(s.screen==='learnNew')return towards(s,0,0);return 'esc';
 }
 const end=goalValue(c.goal,'serviceFinished')===true||goalValue(c.goal,'serviceCheckedRestored')===true;
 if(s.serviceCheckedRestored&&c.exercise==='walk-log'){
  if(s.screen==='main')return towards(s,0,0);if(s.screen==='view1')return towards(s,2,1);if(s.screen==='view2')return towards(s,1,1);if(s.screen==='logOptions')return towards(s,0,0);if(s.screen==='events')return s.eventIndex<(goalValue(c.goal,'eventIndex')??2)?'down':'up';return 'esc';
 }
 if(s.screen==='home'||s.screen==='level1')return 'menu';if(s.screen==='main')return towards(s,1,0);
 if(s.screen==='testMenu'||s.screen==='testSounders')return towards(s,0,0);
 if(s.screen==='testExit')return end&&s.serviceResponded?towards(s,0,0):'esc';
 if(s.screen==='testZones'){
  if(s.testRow!==c.targetZone)return s.testRow<c.targetZone?'down':'up';
  if(s.serviceFinished)return null;
  if(!s.onTest.includes(c.targetZone))return 'enter';
  if(end&&!s.serviceResponded)return 'sample-detector';
  if(end&&s.serviceResponded)return 'esc';return null;
 }
 return 'esc';
}

export const mxproService=Object.freeze({id,title:'Advanced MxPro 5 · MX-5404',image:'advanced-mxpro5.webp',changesFixture:true,prepare(){},initial,safe,press,hint,controls:s=>keys(s,config(s)),view:access.view,expandRoute:(s,keys)=>expandServiceRoute(mxproService,s,keys),searchKey:s=>JSON.stringify({...s,_course:{...s._course,actions:undefined},feedback:undefined}),key:k=>({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'esc',m:'menu',M:'menu'})[k]||null});
