import {intruderAdapters} from './training-adapters/intruder.mjs';
import {fireAdapters} from './training-adapters/fire.mjs';
import {castService} from './training-adapters/cast-service.mjs';
import {gentService} from './training-adapters/gent-service.mjs';
import {mxproService} from './training-adapters/mxpro-service.mjs';
import {vigilonPlusService} from './training-adapters/vigilon-plus-service.mjs';
import {sentriService} from './training-adapters/sentri-service.mjs';
/** Course-only adapter. The original simulators are imported unchanged and have no persistence here. */
import {trainer as cast} from './test-builds/c-tec-cast-zfp.mjs';
import {trainer as mxpro} from './test-builds/mxpro5.mjs';
import {trainer as cf3000} from './test-builds/eaton-cf3000.mjs';
import {trainer as simplex} from './test-builds/simplex-4100es.mjs';
import {trainer as taktis} from './test-builds/kentec-taktis-view-devices.mjs';
import {trainer as sentri} from './test-builds/gent-sentri-one.mjs';

const trainers = Object.freeze(Object.fromEntries([cast,mxpro,cf3000,simplex,taktis,sentri].map(t=>[t.id,t])));
const extensions=Object.freeze(Object.fromEntries([...intruderAdapters,...fireAdapters,castService,gentService,mxproService,sentriService,vigilonPlusService].map(a=>[a.id,a])));
const copy = value => structuredClone(value);
const safeScreens = {
 'c-tec-cast-zfp':new Set(['status','menu1','menu2','menu3','engineering','log-menu','event-log','alarm-log','faults','fault-detail','alarm','fire-detail','counter','psu-status','loop-status','system-details','device-manager','show-loop','address-info']),
 mxpro5:new Set(['home','level1','main','view1','view2','faultZones','faultInputs','faultDetail','logOptions','events','counter','browseZones','browsePoint','browseDetail','panelInfo','software','softwareDetails','localHardware','networkHardware','networkCircuits','network']),
 'eaton-cf3000':new Set(['status','faults','others','log']),
 'simplex-4100es':new Set(['home','activity','menu','info','card-revisions','software-revisions','panel-serial','card-status']),
 'kentec-taktis-view-devices':new Set(['controls','devices','details','info','events','event-detail']),
 'gent-sentri-one':new Set(['status','menu','logs','active-kind','historic-view','fault-view','historic-log','fault-log']),
};
const setupKeys={
 'c-tec-cast-zfp':new Set(['demo-normal','demo-fault','demo-fire','practice-role:al1','practice-role:al2','practice-role:al3']),
 mxpro5:new Set(['practice-role:al1','practice-role:al2']),
 'eaton-cf3000':new Set(['healthy','show-faults','supervisor-demo']),
 'simplex-4100es':new Set(['demo-normal','demo-events']),
 'kentec-taktis-view-devices':new Set(['role-l2']),
 'gent-sentri-one':new Set(['demo-normal','demo-fault','practice-role:al2']),
};
const config = task => task?.simulator || task;
const idOf = task => config(task)?.id || config(task)?.trainerId || task?.trainerId;
export const trainingSimulatorIds = Object.freeze([...Object.keys(trainers),...Object.keys(extensions)]);
export function getSimulator(id){
 const trainer=trainers[id]||extensions[id];
 if(!trainer)throw new Error('This course simulator is not installed.');
 return trainer;
}
// Selection is narrow: only these shipped synthetic walk-test tasks can
// change their own demo fixture. Ordinary diagnosis tasks remain read-only.
const walkTask=(id,task)=>id==='mxpro5'?/^mxpro5-mx5404-course-walk-(start|finish)$/.test(task?.id||''):
 id==='gent-sentri-one'?/^sentri-one-course-walk-(start|finish)$/.test(task?.id||''):false;
const walkScreens={mxpro5:new Set(['home','main','testMenu','testSounders','testZones','testExit']),
 'gent-sentri-one':new Set(['status','menu','user','zone-form'])};
function walkState(id,state){
 if(!walkScreens[id].has(state?.screen)||state.role!=='al2')return false;
 if(id==='mxpro5')return !state.wireSpare&&!state.storedSpare&&state.onTest.every(i=>i===0)&&state.struck.every(i=>i===0);
 return state.zone===1&&state.zoneTests.every(i=>i===1)&&state.tested.every(i=>i===1);
}
function safeState(id,state,task){
 if(walkTask(id,task))return walkState(id,state);
 if(extensions[id])return extensions[id].safe(state);
 if(!state || !safeScreens[id]?.has(state.screen))return false;
 if(id==='c-tec-cast-zfp')return !state.onTest?.length&&!state.tested?.length&&!state.hasSpare&&!state.findNew;
 if(id==='mxpro5')return !state.onTest?.length&&!state.struck?.length&&!state.wireSpare&&!state.storedSpare;
 if(id==='gent-sentri-one')return state.role==='al2'&&!state.zoneTests?.length&&!state.tested?.length;
 if(id==='kentec-taktis-view-devices')return state.role==='l2';
 return true;
}
export function createSimulation(task){
 const c=config(task),id=idOf(task),t=getSimulator(id);
 if(extensions[id]){const state=extensions[id].initial(c);if(!safeState(id,state,task))throw new Error('The course scenario is not a read-only practice state.');return copy(state);}
 const role=c.initialRole;
 const roles=id==='c-tec-cast-zfp'?[1,2,3]:id==='mxpro5'?['al1','al2']:id==='gent-sentri-one'?['al2']:id==='kentec-taktis-view-devices'?['l2']:[];
 if(role!==undefined&&!roles.includes(role))throw new Error('Unsupported course practice role.');
 let state=t.initialState(role);
 if(!Array.isArray(c.setupActions??[]))throw new Error('Invalid course scenario setup.');
 for(const key of c.setupActions||[]){
  if(!setupKeys[id].has(key))throw new Error('A course setup may only load a declared fictional scenario.');
  state=t.press(state,key);
 }
 if(!safeState(id,state,task))throw new Error('The course scenario is not a read-only practice state.');
 return copy(state);
}
const choice=(id,label,extra={})=>({id,label,kind:'choice',...extra});
const nav=(id,label)=>choice(id,label,{kind:'navigation'});
function actions(task,state){
 const id=idOf(task),t=getSimulator(id);if(extensions[id])return extensions[id].controls(state);const v=t.view(state);
 if(id==='mxpro5'){
  const result=[nav('menu','MENU'),nav('up','Up'),nav('down','Down'),nav('left','Left'),nav('right','Right'),nav('enter','Select'),nav('esc','ESC')];
  if(walkTask(id,task)&&state.screen==='testZones'&&state.onTest.includes(0))result.push(choice('sample-detector','Trigger demo detector'));
  if(v.matrix)v.matrix.forEach((row,r)=>row.forEach((label,c)=>{if(label)result.push(choice(`menu:${r}:${c}`,label,{selected:r===state.row&&c===state.column}));}));
  if(['faultZones','browseZones','events'].includes(state.screen))for(let i=0;i<10;i++)result.push(choice('digit-'+i,String(i),{kind:'number'}));
  return result;
 }
 if(id==='c-tec-cast-zfp'){
  const result=[nav('menu','Menu'),nav('back','Back')];
  if(['faults','alarm','event-log','alarm-log'].includes(state.screen))result.push(nav('up','Up'),nav('down','Down'));
  if(state.scenario==='faults')result.push(choice('faults','Faults'));
  if(state.scenario==='alarm')result.push(choice('alarm','Alarms'));
  for(const item of v.menu||[])if(!item.reference)result.push(choice(item.id,item.label,{disabled:!!item.disabled,selected:item.id===state.selected}));
  if(v.entryAction)result.push(choice(v.entryAction,'Open selected details'));
  return result;
 }
 if(id==='eaton-cf3000'){
  if(state.screen==='log')return [nav('exit-log','Exit'),nav('up','Up'),nav('down','Down'),choice('newest','Newest',{selected:state.newest}),choice('oldest','Oldest',{selected:!state.newest}),...v.logFilters.map(([id,label])=>choice(id,label,{selected:state.filter===id})),...v.rows.map((r,i)=>choice('row-'+r.id,`${r.time} · ${r.type} · ${r.point}`,{selected:i===state.index}))];
  return [choice('status-tab','Status'),choice('faults-tab','Faults'),...(state.mode==='supervisor'?[choice('others-tab','Others')]:[]),...(state.screen==='others'?[choice('view-log','View Log')]:[]),...(state.screen==='faults'?[nav('up','Up'),nav('down','Down'),...v.rows.map((r,i)=>choice('row-'+r.id,`${r.time} · ${r.point}`,{selected:i===state.index}))]:[])];
 }
 if(id==='simplex-4100es')return [nav('home','Home'),nav('menu','Menu'),...(v.back?[nav('back','Back')]:[]),...(v.buttons||[]).filter(([id])=>!id.startsWith('reference-')&&!['system-files','ip-info','ip-gateway'].includes(id)).map(([id,label])=>choice(id,label))];
 if(id==='kentec-taktis-view-devices'){
  if(state.screen==='controls')return [choice('system-info','System Information'),choice('event-log','View Event Log'),choice('view-devices','View Devices')];
  const result=[nav('back','Back')];
  if(state.screen==='info'){if(state.infoPage<v.infoPageCount-1)result.push(choice('more-info','More'));return result;}
  if(state.screen==='events')return [...result,...v.eventKinds.map(k=>choice('event-kind:'+k,k+' events',{selected:state.eventKind===k})),...v.eventRows.map(r=>choice('event-detail:'+r[0],`${r[1]} · ${r[2]} · ${r[3]} · More Details`))];
  if(state.screen!=='devices')return result;
  return [...result,choice('by-loop','By loop',{selected:state.by==='loop'}),choice('by-zone','By zone',{selected:state.by==='zone'}),...v.values.map(n=>choice('value:'+n,`${state.by==='loop'?'Loop':'Zone'} ${n}`,{selected:state.value===n})),choice('all-types','All device types',{selected:!state.types.length}),...v.typeOptions.map(k=>choice('type:'+k,k,{selected:state.types.includes(k)})),...v.rows.map(r=>choice('sel-'+r[0],`${r[0]} · ${r[4]}`,{selected:state.selected===r[0]})),choice('more','More Details',{disabled:!state.selected})];
 }
 const demo=walkTask(id,task)&&state.screen==='zone-form'&&state.zoneTests.includes(1)&&!state.tested.includes(1)?[choice('demo-sentri-detector','Trigger demo detector')]:[];
 return [...demo,nav('menu-select',v.legend?.[0]||'Select'),nav('minus','Minus'),nav('cycle','Next option'),nav('plus','Plus'),nav('quit',v.legend?.[1]||'Back')];
}
function rawTransition(id,state,key){
 if(extensions[id])return extensions[id].press(state,key);
 const t=getSimulator(id),matrixKey=/^menu:(\d+):(\d+)$/.exec(key);
 if(matrixKey&&id==='mxpro5'){
  const targetRow=Number(matrixKey[1]),targetColumn=Number(matrixKey[2]),v=t.view(state);
  if(!v.matrix?.[targetRow]?.[targetColumn])return state;
  let next=state;
  // Touchscreen adaptation of the same existing arrow-pad reducer: no injected screen or cursor.
  for(let count=0;count<12&&(next.row!==targetRow||next.column!==targetColumn);count++){
   const action=next.row!==targetRow?(next.row<targetRow?'down':'up'):(next.column<targetColumn?'right':'left');
   const moved=t.press(next,action);if(moved===next)return state;next=moved;
  }
  if(next.row!==targetRow||next.column!==targetColumn)return state;
  return t.press(next,'enter');
 }
 return t.press(state,key);
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function transitionAllowed(task,state,key,available){
 const id=idOf(task),c=config(task);
 if(!safeState(id,state,task))return null;
 if(c.allowedActions&&!c.allowedActions.includes(key))return null;
 const a=(available||actions(task,state)).find(item=>item.id===key);
 if(!a||a.disabled)return null;
 let next=rawTransition(id,state,key);
 if(walkTask(id,task)&&next!==state&&(state.courseFixtureResponded||next.struck?.length||next.tested?.length))next={...next,courseFixtureResponded:true};
 if(!safeState(id,next,task))return null;
 // Reference rows remain visible for recognition but can never become a course achievement.
 if(id==='mxpro5'&&next.feedback?.startsWith('Reference only:'))return null;
 if(id==='c-tec-cast-zfp'&&next.selected?.startsWith('reference-'))return null;
 return next;
}
export function controlsFor(task,state){
 if(!safeState(idOf(task),state,task))throw new Error('The saved course simulator state is invalid.');
 const available=actions(task,state);
 return available.map(action=>{
  const next=transitionAllowed(task,state,action.id,available);
  return {...action,disabled:!!action.disabled||next===null||same(next,state)};
 });
}
export function transitionSimulation(task,state,key){
 if(typeof key!=='string')return state;
 const next=transitionAllowed(task,state,key);
 return next===null?state:copy(next);
}
export function simulationView(task,state){
 const id=idOf(task),t=getSimulator(id);
 if(!safeState(id,state,task))throw new Error('The saved course simulator state is invalid.');
 const original=t.view(state),lines=[...original.lines];
 if(id==='kentec-taktis-view-devices'){
  if(state.screen==='info')lines.push(...original.information.map(r=>r.join(' · ')));
  else if(state.screen==='details'&&original.detail){const [address,loop,zone,type,label,status]=original.detail;lines.push(label,`Address ${address} · Loop ${loop} · Zone ${zone}`,type,status);}
  else if(state.screen==='event-detail'&&original.eventDetail){const [,time,type,label,detail,loop,zone,address]=original.eventDetail;lines.push(`${time} · ${type}`,label,detail,`Loop ${loop} · Zone ${zone} · Address ${address}`);}
  else if(state.screen==='devices')lines.push(...original.rows.map(r=>`${r[0]} · ${r[4]} · ${r[5]}`));
  else if(state.screen==='events')lines.push(...original.eventRows.map(r=>`${r[1]} · ${r[2]} · ${r[3]}`));
 }
 return {...original,lines,trainerId:id,menuChoices:controlsFor(task,state).filter(a=>a.kind==='choice'),
  adaptation:'Adapted course controls and fictional data. Uses the existing FINDR simulator; no live equipment connection.',
  note:(t.changesFixture||walkTask(id,task))?'Practice changes apply only to the fictional course fixture.':'Read-only course session. Use the display and navigation controls; operational controls are excluded.'};
}
function atPath(value,path){
 if(typeof path!=='string'||!path||path.split('.').some(k=>['__proto__','prototype','constructor'].includes(k)))return undefined;
 return path.split('.').reduce((current,k)=>current!=null&&Object.hasOwn(current,k)?current[k]:undefined,value);
}
export function matchesSimulatorGoal(state,goal){
 if(!goal||typeof goal!=='object'||Array.isArray(goal))return false;
 if(Object.hasOwn(goal,'all'))return Array.isArray(goal.all)&&goal.all.length>0&&goal.all.every(g=>matchesSimulatorGoal(state,g));
 if(Object.hasOwn(goal,'any'))return Array.isArray(goal.any)&&goal.any.length>0&&goal.any.some(g=>matchesSimulatorGoal(state,g));
 const value=atPath(state,goal.path);
 if(value===undefined)return false;
 if(Object.hasOwn(goal,'eq'))return same(value,goal.eq);
 if(Object.hasOwn(goal,'oneOf'))return Array.isArray(goal.oneOf)&&goal.oneOf.some(item=>same(value,item));
 return false;
}
export function checkSimulation(task,state){
 return safeState(idOf(task),state,task)&&matchesSimulatorGoal(state,config(task).goal);
}
export function simulatorKey(task,key){
 const id=idOf(task);
 if(extensions[id])return extensions[id].key(key);
 if(id==='mxpro5')return ({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'esc',m:'menu',M:'menu'})[key]||(/^\d$/.test(key)?'digit-'+key:null);
 if(id==='gent-sentri-one')return ({ArrowUp:'minus',ArrowDown:'plus',ArrowLeft:'quit',ArrowRight:'cycle',Enter:'menu-select',Escape:'quit','+':'plus','-':'minus'})[key]||null;
 return ({ArrowUp:'up',ArrowDown:'down',Escape:id==='eaton-cf3000'?'exit-log':'back',Home:id==='simplex-4100es'?'home':'menu'})[key]||null;
}

/** Find one next legal control from the current state; never presses it for the learner. */
export async function findSimulationHint(task,state,{limit=1500,signal}={}){
 if(signal?.aborted)return null;
 if(!safeState(idOf(task),state,task)||checkSimulation(task,state))return null;
 const directed=extensions[idOf(task)]?.hint?.(state,config(task));
 if(directed&&Array.isArray(directed.route)&&directed.route.length>0&&directed.route.length<=120){let reached=copy(state),valid=true;for(const key of directed.route){const next=transitionSimulation(task,reached,key);if(same(next,reached)){valid=false;break;}reached=next;}if(valid&&checkSimulation(task,reached)){const action=controlsFor(task,state).find(a=>a.id===directed.route[0]&&!a.disabled);if(action)return{key:action.id,label:action.label,remaining:directed.route.length};}}
 const bound=Math.max(1,Math.min(5000,Number.isFinite(limit)?Math.floor(limit):1500));
 const queue=[{state:copy(state),first:null,length:0}],seen=new Set([simulationSearchKey(task,state)]);
 let lastYield=Date.now();
 for(let cursor=0;cursor<queue.length&&cursor<bound;cursor++){
  if(signal?.aborted)return null;
  if(cursor>0&&(cursor%100===0||Date.now()-lastYield>=16)){await new Promise(resolve=>setTimeout(resolve,0));lastYield=Date.now();if(signal?.aborted)return null;}
  const node=queue[cursor];
  // All shipped goals are reachable through menu choices and scrolling. Omitting the
  // optional number pad avoids exponentially exploring equivalent numeric drafts.
  const options=controlsFor(task,node.state).filter(a=>!a.disabled&&a.kind!=='number').sort((a,b)=>(a.kind==='choice'?0:1)-(b.kind==='choice'?0:1));
  for(const action of options){
   const next=transitionSimulation(task,node.state,action.id),first=node.first||action,length=node.length+1;
   if(checkSimulation(task,next))return {key:first.id,label:first.label,remaining:length};
   const key=simulationSearchKey(task,next);
   if(!seen.has(key)&&seen.size<bound){seen.add(key);queue.push({state:next,first,length});}
  }
 }
 return null;
}

/** Load only the selected existing simulator data. The original standalone stores are never opened. */
export async function prepareTrainingSimulators(items,fetcher=globalThis.fetch){
 const ids=[...new Set((Array.isArray(items)?items:[items]).filter(item=>typeof item==='string'||item?.kind!=='question').map(item=>typeof item==='string'?item:idOf(item)).filter(Boolean))];
 await Promise.all(ids.map(id=>{getSimulator(id);return extensions[id]?.prepare(fetcher);}));
}
export function simulationSearchKey(task,state){return extensions[idOf(task)]?.searchKey?.(state)||JSON.stringify(state);}
