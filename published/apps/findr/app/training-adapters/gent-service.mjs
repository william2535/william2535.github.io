import {fireAdapters} from './fire.mjs';
import {gentPanelFace} from '../gent.mjs';
import {buildGentModel,createGentState,gentView,pressGentKey,setGentDeviceInput,tickGent} from '../gent-engine.mjs';

// Course-only boundary around the unchanged classic EN Vigilon engine.
// Only a declared fictional sensor may respond; no live output or disable command.
const id='gent-vigilon-service';
const operator=fireAdapters.find(a=>a.id==='main:gent-vigilon');
const isOperator=state=>state?.adapterId===operator.id;
const fixed=['version','panelId','fixtureId','mapVersion','sourceFingerprint','scenarioId','accessLevel','disabledDevices','disabledZones','faults','labels','clock','clockDraft','printer','trainingPin','savedConfiguration','dirty','displayTestRemainingMs','manualSounders','alarmSounders'];
const serviceNodes=new Set(['main','test-eng','test-pin','test-engineer','test-engineer-more','test-engineer-tests','zone-test-mode','zone-test-on','zone-test-off']);
const reportNodes=new Set(['info','info-output','info-more','history']);
const serviceKeys={
 main:['F4'], 'test-eng':['F4'], 'test-pin':['practice-role:engineer'],
 'test-engineer':['F4'], 'test-engineer-more':['F2','F4'], 'test-engineer-tests':['F4'],
 'zone-test-mode':['F1','F2'], 'zone-test-on':['F2','F3','F4','1','DELETE'], 'zone-test-off':['F2','F3','F4','1','DELETE'],
};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const files='./data/gent-vigilon.json';
const subjects={Z1:'L1D1',Z2:'L1D3',Z3:'L2D1'};
let model,baseline,pending;
function normal(){return createGentState(model,{scenarioId:'normal',access:2});}
function scope(state){const zone=state.targetZone||'Z1';return {zone,subject:subjects[zone],mode:state.courseMode||'walk'};}
function wrap(panel,phase=0,options={}){
 const zone=options.zone||options.targetZone||'Z1',subject=subjects[zone],mode=options.mode||options.courseMode||'walk';
 return {adapterId:id,panel,phase,targetZone:zone,targetDevice:subject,courseMode:mode,
  engineer:panel.authenticatedLevel===3,inTest:panel.testZones.includes(zone),input:panel.inputs[subject],sounders:panel.sounders,
  unrelatedZonesUnchanged:panel.testZones.every(z=>z===zone)&&Object.entries(panel.inputs).every(([key,value])=>key===subject||value===baseline.inputs[key]),
  viewedTestRecord:phase===4&&panel.viewMode==='history'&&panel.viewIndex===0&&panel.history[0]?.test===true&&panel.history[0]?.device===subject,
 };
}
function safe(state){
 try{
  if(isOperator(state))return operator.safe(state);
  if(!model||state?.adapterId!==id)return false;
  const {panel:p,phase}=state,{zone,subject,mode}=scope(state);
  if(!subject||!['walk','handover'].includes(mode))return false;
  if(!Number.isInteger(phase)||phase<0||phase>4||!fixed.every(k=>equal(p[k],baseline[k])))return false;
  if(![0,3].includes(p.authenticatedLevel)||p.menuOpen!==Boolean(p.nodeId))return false;
  if(p.nodeId&&!serviceNodes.has(p.nodeId)&&!(mode==='handover'&&phase===4&&reportNodes.has(p.nodeId)))return false;
  if(p.form?.pin||p.display||p.viewMode&&!(mode==='handover'&&phase===4&&p.viewMode==='history'))return false;
  const inTest=phase>0&&phase<4;
  if(!equal(p.testZones,inTest?[zone]:[]))return false;
  if(!equal(p.inputs,{...baseline.inputs,[subject]:phase===2?'fire':'normal'}))return false;
  if(p.fireEvents.length!==(phase===2?1:0)||!p.fireEvents.every(f=>f.test&&f.device===subject&&f.zone===zone))return false;
  if(p.sounders!==(phase===2)||p.buzzer!==(phase===2))return false;
  if(!equal(Object.keys(p.testCycles),phase===2?[zone]:[])||p.testSuppressedInputs.length)return false;
  if(phase===2&&(p.testCycles[zone].device!==subject||p.testCycles[zone].remainingMs!==5000||p.testCycles[zone].silenced!==false))return false;
  if(!equal(p.history.slice(-baseline.history.length),baseline.history)||p.history.length!==baseline.history.length+(phase>=2?1:0))return false;
  if(phase>=2&&(!p.history[0]?.test||p.history[0]?.device!==subject||p.history[0]?.zone!==zone||p.history[0]?.type!=='fire-detected'))return false;
  const actual=wrap(p,phase,{zone,mode});
  if(!['engineer','inTest','input','sounders'].every(k=>state[k]===actual[k]))return false;
  // Old in-progress snapshots have no new scope/report fields. They keep their
  // original Zone 1 meaning; new snapshots must match every derived fact.
  return ['targetZone','targetDevice','courseMode','unrelatedZonesUnchanged','viewedTestRecord'].every(k=>!Object.hasOwn(state,k)||state[k]===actual[k]);
 }catch{return false;}
}
function searchKey(state){
 if(isOperator(state))return operator.searchKey(state);
 const p=state.panel;
 return JSON.stringify([state.targetZone||'Z1',state.courseMode||'walk',p.nodeId,p.authenticatedLevel,p.form.zone,p.form.event,p.form.output,p.cursor,p.viewMode,p.viewIndex,state.phase]);
}
function apply(state,key){
 let p=state.panel,phase=state.phase;const {zone,subject,mode}=scope(state);
 if(key==='practice-role:engineer'){
  // The fictional role is entered only from the matching UserCode screen.
  // The engine's internal training credential is never displayed or entered by learners.
  if(p.nodeId!=='test-pin'||!model.fixture.trainingEngineeringPin)return state;
  for(const digit of model.fixture.trainingEngineeringPin)p=pressGentKey(model,p,digit);
  p=pressGentKey(model,p,'ENTER');
 }else if(key==='demo:pulse'){
  if(phase!==1||!p.testZones.includes(zone))return state;
  p=setGentDeviceInput(model,p,subject,'fire');phase=2;
 }else if(key==='demo:restore'){
  if(phase!==2)return state;
  p=tickGent(model,p,5000);p=setGentDeviceInput(model,p,subject,'normal');phase=3;
 }else if(/^zone:[1-3]$/.test(key)&&['zone-test-on','zone-test-off'].includes(p.nodeId)){
  for(let n=0;n<8&&p.form.zone;n++)p=pressGentKey(model,p,'DELETE');
  p=pressGentKey(model,p,key.slice(-1));
 }else if(/^event:[1-4]$/.test(key)&&mode==='handover'&&p.nodeId==='history'){
  for(let n=0;n<8&&p.form.event;n++)p=pressGentKey(model,p,'DELETE');
  p=pressGentKey(model,p,key.slice(-1));
 }else{
  if(p.nodeId==='zone-test-off'&&key==='F2'&&phase!==3)return state;
  if(p.nodeId==='zone-test-on'&&key==='F2'&&phase!==0)return state;
  p=pressGentKey(model,p,key);
  if(!phase&&p.testZones.includes(zone))phase=1;
  else if(phase===3&&!p.testZones.length)phase=4;
 }
 const next=wrap(p,phase,{zone,mode});
 return safe(next)&&searchKey(next)!==searchKey(state)?next:state;
}
function controls(state){
 if(!safe(state))return [];
 if(isOperator(state))return operator.controls(state);
 const p=state.panel,v=gentView(model,p),{zone,subject,mode}=scope(state);
 let keys=['MENU_ON_OFF',...(serviceKeys[p.nodeId]||[])];
 if(['zone-test-on','zone-test-off'].includes(p.nodeId)){keys.push('zone:'+zone.slice(1));if(zone!=='Z1')keys.push('2','3');}
 if(mode==='handover'&&state.phase===4){
  if(p.nodeId==='main')keys.push('F3');
  if(reportNodes.has(p.nodeId))keys.push(...v.softKeys.map(k=>k.key),...(v.screen.field?[...Array.from({length:Math.min(4,p.history.length)},(_,i)=>'event:'+(i+1)),'DELETE']:[]));
 }
 if(state.phase===1)keys.push('demo:pulse');
 if(state.phase===2)keys.push('demo:restore');
 const labels={MENU_ON_OFF:'Menu On/Off','practice-role:engineer':'Use FINDR practice engineer role','demo:pulse':`Trigger fictional ${model.devices[subject].label.toLowerCase()}`,'demo:restore':'Complete demo cycle and restore sensor',DELETE:'Delete'};
 return [...new Set(keys)].map(k=>({id:k,label:labels[k]||(/^event:/.test(k)?'Select event '+k.slice(-1):/^zone:/.test(k)?'Enter zone '+k.slice(-1):v.softKeys.find(x=>x.key===k)?.label)||k,kind:/^(practice-role|demo|event|zone):/.test(k)?'choice':'navigation',disabled:apply(state,k)===state}));
}

/** A state-aware next action for the bounded service lifecycle. Every suggested
 * key is checked against the same enabled original-engine actions as a touch. */
function nextHint(state,config={}){
 if(!safe(state)||isOperator(state))return null;
 const goal=config.simulator?.goal||config.goal;
 const leaves=goal?.all||[goal];
 const wantsRole=leaves.some(g=>g?.path==='engineer'&&g.eq===true),wantsPhase=leaves.find(g=>g?.path==='phase')?.eq,wantsRecord=leaves.some(g=>g?.path==='viewedTestRecord'&&g.eq===true);
 if(!wantsRole&&![1,2,3,4].includes(wantsPhase)&&!wantsRecord)return null;
 const p=state.panel,{zone}=scope(state);let key;
 if(state.phase===1&&wantsPhase>1)key='demo:pulse';
 else if(state.phase===2&&wantsPhase>2)key='demo:restore';
 else if(state.phase===4&&wantsRecord){
  if(p.viewMode)key='MENU_ON_OFF';
  else if(!p.menuOpen)key='MENU_ON_OFF';
  else if(p.nodeId==='main')key='F3';
  else if(p.nodeId==='info-output')key='F1';
  else if(p.nodeId==='info')key='F2';
  else if(p.nodeId==='history')key=String(p.form.event)==='1'?'F2':'event:1';
  else key='MENU_ON_OFF';
 }else{
  const off=state.phase===3,form=off?'zone-test-off':'zone-test-on';
  if(!p.menuOpen)key='MENU_ON_OFF';
  else if(p.nodeId==='main')key='F4';
  else if(p.nodeId==='test-eng')key='F4';
  else if(p.nodeId==='test-pin')key='practice-role:engineer';
  else if(p.nodeId==='test-engineer')key='F4';
  else if(p.nodeId==='test-engineer-more')key='F2';
  else if(p.nodeId==='test-engineer-tests')key='F4';
  else if(p.nodeId==='zone-test-mode')key=off?'F1':'F2';
  else if(p.nodeId===form)key=String(p.form.zone)===zone.slice(1)?'F2':'zone:'+zone.slice(1);
  else key='MENU_ON_OFF';
 }
 const action=controls(state).find(a=>a.id===key&&!a.disabled);
 return action?{key:action.id,label:action.label}:null;
}

function matchesGoal(state,goal){
 if(!goal||typeof goal!=='object')return false;
 if(goal.all)return goal.all.every(item=>matchesGoal(state,item));
 if(goal.any)return goal.any.some(item=>matchesGoal(state,item));
 if(typeof goal.path!=='string'||goal.path.split('.').some(key=>['__proto__','constructor','prototype'].includes(key)))return false;
 const actual=goal.path.split('.').reduce((value,key)=>value!=null&&Object.hasOwn(value,key)?value[key]:undefined,state);
 return actual!==undefined&&(Object.hasOwn(goal,'eq')?equal(actual,goal.eq):Array.isArray(goal.oneOf)&&goal.oneOf.some(value=>equal(actual,value)));
}
function hint(state,config={}){
 if(!safe(state)||isOperator(state))return null;
 const goal=config.simulator?.goal||config.goal,seen=new Set(),route=[];let next=state,first;
 for(let count=0;count<80;count++){
  if(matchesGoal(next,goal))return first?{...first,remaining:route.length,route}:null;
  const signature=searchKey(next);if(seen.has(signature))return null;seen.add(signature);
  const action=nextHint(next,config);if(!action)return null;
  first||=action;route.push(action.key);const changed=apply(next,action.key);if(changed===next)return null;next=changed;
 }
 return null;
}
export const gentService=Object.freeze({
 id,title:'Gent Vigilon walk-test practice',changesFixture:true,
 async prepare(fetcher=globalThis.fetch){
  if(model)return operator.prepare(fetcher);
  if(!pending)pending=(async()=>{const r=await fetcher(files);if(!r.ok)throw Error('Vigilon trainer resources are unavailable offline.');model=buildGentModel(await r.json());baseline=normal();})().catch(e=>{model=null;pending=null;throw e;});
  await Promise.all([pending,operator.prepare(fetcher)]);
 },
 initial(config={}){
  if(config.scenarioId==='fault')return operator.initial(config);
  const zone=config.targetZone||'Z1',mode=config.scenarioId==='handover'?'handover':'walk';
  if(!model||config.setupActions?.length||!subjects[zone]||!['normal','handover',undefined].includes(config.scenarioId))throw Error('Unsupported Vigilon walk-test setup.');
  return wrap(normal(),0,{zone,mode});
 },
 safe,controls,searchKey,hint,
 press(state,key){if(isOperator(state))return operator.press(state,key);return controls(state).some(a=>a.id===key&&!a.disabled)?apply(state,key):state;},
 key:k=>operator.key(k)||({m:'MENU_ON_OFF',M:'MENU_ON_OFF',Escape:'MENU_ON_OFF',F1:'F1',F2:'F2',F3:'F3',F4:'F4',Backspace:'DELETE','1':'1','2':'2','3':'3'})[k]||null,
 fireFace(state){if(isOperator(state))return operator.fireFace(state);return safe(state)?gentPanelFace(gentView(model,state.panel)):'';},
 view(state){
  if(isOperator(state))return operator.view(state);
  const v=gentView(model,state.panel),{zone,subject}=scope(state),number=model.zones[zone].number,notes={
   1:`Zone ${number}: test active`,2:`Zone ${number}: fictional ${model.devices[subject].label.toLowerCase()} in test`,3:`Fictional input restored; Zone ${number} remains in test`,4:`Zone ${number}: test off; fictional input normal`,
  };
  return {title:v.screen.heading,lines:[...v.screen.lines,...(notes[state.phase]?[notes[state.phase]]:[])],indicators:v.leds.map(l=>({label:l.label||l.id,active:!!l.state&&l.state!=='off',color:l.color||l.colour||'yellow',pattern:/flash/.test(String(l.state))?'flashing':undefined}))};
 },
});
