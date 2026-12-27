/** Isolated read-only course adapters over the unchanged original keypad engine. */
import {buildEmulatorModel,createEmulatorState,pressEmulatorKey,emulatorView,setEmulatorZone} from '../emulator-engine.mjs';
import {keypadFace,practiceKeyboardKey} from '../practice.mjs';

const specifications=[
 ['galaxy-dimension','Honeywell Galaxy Dimension','galaxy-user-full',['galaxy-21','galaxy-22','galaxy-23']],
 ['texecom-premier-elite','Texecom Premier Elite 48','eng',['util-zone-status','util-log-1','util-log-2','util-log-3']],
 ['scantronic-ion','Eaton i-on40H+','installer-v6',['i-test-zone-resistances','i-log-all-events','i-log-mandatory-events']],
 ['orisec-cp','Orisec CP-25 / CP-50','user',['user-tests-view-zone-status','user-logs-view-event-log','user-logs-view-mandatory-log','user-logs-view-chime-log']],
 ['menvier-mseries','Menvier M750 / M800','m-engineer',['m-e2.1','m-power-1','m-e2.7.3.4','m-e2.8.1']],
 ['pyronix-enforcer','Pyronix Enforcer V11','py-engineer',['py-diag-wireless-inputs','py-diag-endstation-inputs','py-diag-input-signal','py-log-panel','py-log-access','py-software-panel-software']],
 ['ade-accenta-optima','ADE Accenta G4 / Optima LCD','a-engineer',['a-eC-lcd','a-e3-3']],
 ['risco-lightsys2','RISCO LightSYS2','r-user',['r-u-fault','r-u-zone-status','r-u-log','r-u-version']],
 ['hkc-quantum70','HKC Quantum70 V4','h-engineer',['h-open-zones','h-open-tampers','h-e1.1','h-e1.2.1','h-e1.3.7']],
];
const profileLoads=new WeakMap();
const clone=value=>structuredClone(value);
const json=value=>JSON.stringify(value);
const invariantFields=['profileId','rootId','schemaVersion','records','values','committedValues','zoneStates','zoneTypes','zoneNames','zoneAreas','zoneOmitEnabled','omittedZones','diagnosticOmissions','outputStates','walk','testFlow','events','armed','armingMode','alarm','chime','changed'];
const invariant=engine=>json(Object.fromEntries(invariantFields.map(k=>[k,engine[k]])));
const comparable=engine=>{
 const value={...engine};delete value.steps;delete value.history;delete value.feedback;
 return value;
};
async function read(fetcher,url){const response=await fetcher(url);if(!response?.ok)throw Error('Course keypad data is unavailable. Download the offline app, then retry.');return response.json();}
function profiles(fetcher){
 if(!profileLoads.has(fetcher))profileLoads.set(fetcher,read(fetcher,'./data/practice.json').catch(error=>{profileLoads.delete(fetcher);throw error;}));
 return profileLoads.get(fetcher);
}
function makeAdapter([profileId,title,rootId,leafIds]){
 let model=null,profile=null,preparing=null,allowed=null;
 const ready=()=>{if(!model)throw Error('This keypad course is still preparing.');return model;};
 function allowedNodes(){
  const leaf=new Set(leafIds),nodes=new Set();
  const visit=(id,trail=new Set())=>{
   if(trail.has(id)||!model.nodes[id])return false;
   const n=model.nodes[id];
   if(leaf.has(id)){if(!['zones','log','status'].includes(n.mode))throw Error('The course references an unsupported report.');nodes.add(id);return true;}
   if(n.mode!=='menu')return false;
   const chain=new Set([...trail,id]);let usable=false;
   for(const child of n.children)if(visit(child,chain))usable=true;
   if(usable)nodes.add(id);return usable;
  };
  for(const id of model.rootById[rootId].nodeIds)visit(id);
  for(const id of leafIds)if(!nodes.has(id))throw Error('The course report is not reachable from this source edition: '+id);
  nodes.add('@'+rootId);return nodes;
 }
 function wrap(engine,baseline){
  const view=emulatorView(ready(),engine),frame=engine.trail.at(-1);
  return {engine,nodeId:view.node.id,mode:view.mode,zoneAddress:view.zone?.address||'',zoneStatus:view.zone?.status||'',eventIndex:engine.eventIndex,
   details:!!engine.details,cursor:frame?.cursor||0,_courseInvariant:baseline??invariant(engine)};
 }
 function safe(value){
  try{
   ready();const e=value?.engine;
   if(!e||e.profileId!==profileId||e.rootId!==rootId||!Array.isArray(e.trail)||e.trail.length<1||e.trail.length>24)return false;
   if(e.editor||e.confirm||e.pendingJump?.length||e.loggedOut||e.walk?.running||e.testFlow||e.armed||e.alarm||e.chime||e.changed)return false;
   if(!e.trail.every(f=>allowed.has(f.id)))return false;
   const v=emulatorView(model,e);
   if(!allowed.has(v.node.id)||!['menu','selector','zones','log','status'].includes(v.mode))return false;
   if(typeof value._courseInvariant!=='string'||invariant(e)!==value._courseInvariant)return false;
   // Derived goal fields must describe the actual engine, not an injected completion claim.
   const n=wrap(e,value._courseInvariant);
   return ['nodeId','mode','zoneAddress','zoneStatus','eventIndex','details','cursor'].every(k=>json(n[k])===json(value[k]));
  }catch{return false;}
 }
 function primitive(engine,key){
  const next=pressEmulatorKey(model,engine,key);
  const wrapped=wrap(next,invariant(engine));
  return safe(wrapped)?next:null;
 }
 function select(engine,nodeId){
  const v=emulatorView(model,engine);
  if(v.mode!=='menu'||!allowed.has(nodeId)||!v.children.some(n=>n.id===nodeId))return null;
  let next=engine;const nextKey=v.node.menuNextKey||model.config.navigation?.menuNextKey||'next';
  for(let i=0;i<=v.children.length;i++){
   const current=emulatorView(model,next);
   if(current.selected?.id===nodeId)return primitive(next,'enter');
   const moved=primitive(next,nextKey);if(!moved)return null;next=moved;
  }
  return null;
 }
 const physical=()=>profile.keys.filter(k=>/^[0-9]$/.test(k.id)||['next','previous','left','right','enter','back','details','change','area','reset-key','backspace','star','hash','omit','prog','chime','area-d','logout'].includes(k.id));
 // The newer CP display already includes resistance. A course-only reading
 // control focuses the visible value without invoking the keypad's counters.
 function resistance(state){
  if(profileId!=='orisec-cp'||state.nodeId!=='user-tests-view-zone-status')return '';
  const v=emulatorView(model,state.engine),reading=v.zone?.reading;
  return /^[0-9.kKΩ]+$/.test(reading)&&/^\d+$/.test(state.zoneAddress)&&v.screen.lines.some(line=>line.includes(reading))?reading:'';
 }
 function candidate(state,key){
  if(!safe(state)||typeof key!=='string')return null;
  if(key==='course-reading'&&resistance(state))return {...state.engine,details:!state.details};
  if(key.startsWith('select:'))return select(state.engine,key.slice(7));
  if(!physical().some(k=>k.id===key))return null;
  try{return primitive(state.engine,key);}catch{return null;}
 }
 function controls(state){
  if(!safe(state))throw Error('This saved keypad lesson could not be restored. Restart this practice task.');
  const v=emulatorView(model,state.engine);
  const actions=physical().map(k=>({id:k.id,label:k.label||k.id,kind:/^[0-9]$/.test(k.id)?'number':'navigation'}));
  const reading=resistance(state);
  if(reading)actions.push({id:'course-reading',label:state.details?'Back to zone status':'Read resistance · '+reading,kind:'choice',selected:state.details});
  if(v.mode==='menu')for(const child of v.children)if(allowed.has(child.id))actions.push({id:'select:'+child.id,label:child.label,kind:'choice',selected:v.selected?.id===child.id});
  return actions.map(a=>{const next=candidate(state,a.id);return {...a,disabled:!next||json(comparable(next))===json(comparable(state.engine))};});
 }
 const adapter={id:'main:'+profileId,title,
  async prepare(fetcher=globalThis.fetch){
   if(model)return adapter;
   if(!preparing)preparing=(async()=>{
    const [data,map]=await Promise.all([profiles(fetcher),read(fetcher,'./data/menu-maps/'+profileId+'.json')]);
    const p=data.profiles?.find(p=>p.id===profileId);if(!p)throw Error('The original keypad profile is missing.');
    profile=p;model=buildEmulatorModel(map,p);allowed=allowedNodes();return adapter;
   })().catch(error=>{model=null;profile=null;allowed=null;preparing=null;throw error;});
   return preparing;
  },
  initial(config={}){
   ready();if(config.rootId&&config.rootId!==rootId)throw Error('This course uses one documented practice access edition.');
   if(config.setupActions?.length)throw Error('Keypad scenarios use a declared fictional input, not operational commands.');
   const scenario=config.scenario||'normal';if(!['normal','open-zone','tamper-zone'].includes(scenario))throw Error('Unknown keypad training scenario.');
   let engine=createEmulatorState(model,{rootId});
   if(scenario!=='normal')engine=setEmulatorZone(model,engine,profile.zones[0].address,scenario==='open-zone'?'active':'tamper');
   const result=wrap(engine);if(!safe(result))throw Error('This keypad lesson could not be safely prepared.');return result;
  },
  press(state,key){const next=candidate(state,key);return next?wrap(next,state._courseInvariant):state;},
  view(state){
   if(!safe(state))throw Error('This saved keypad lesson could not be restored. Restart this practice task.');
   const v=emulatorView(model,state.engine);
   return {title:v.screen.heading,lines:v.screen.lines,indicators:[],menuChoices:controls(state).filter(a=>a.kind==='choice'),
    sourceRefs:v.evidence.sourceRefs,sourceEdition:profile.edition,sourceMode:v.evidence.status,
    note:'Fictional, already-authorised read-only practice. No live connection, codes or changes to protection.',
    adaptation:'Uses the original '+title+' simulator. Course controls are adapted; site records and measurements are fictional.',
    original:v};
  },
  // Reuse the standalone face but route only allowed course keys to the course controller.
  courseFace(state,available,readonly,entryScreen=null){
   const v=emulatorView(model,state.engine),mounted=new Set();
   const focus=state.details&&resistance(state);
   const face=(focus?'<p class="training-guided-next">Zone '+state.zoneAddress+' · Resistance '+focus+'</p>':'')+keypadFace(profile,entryScreen||v.screen,state.engine).replace(/ data-practice-action="key" data-key="([a-z0-9-]+)" data-practice-focus="[^"]*"/g,(_,id)=>{
    const action=available.find(a=>a.id===id);
    if(!action)return ' disabled';
    mounted.add(id);
    return ` data-training-key="${id}"${readonly||action.disabled?' disabled':''}`;
   }).replace(' tabindex="0" data-practice-keyboard data-practice-focus="keypad"','');
   return {face,mounted};
  },
  controls,safe,
  key(raw){ready();return practiceKeyboardKey(profile,raw);},
  searchKey(state){return json({...state,engine:comparable(state.engine)});},
  get sources(){ready();return clone(model.map.sources);},
  get entryProfile(){ready();return {rootId,enter:profile.enterLabel,roots:model.roots.map(({id,label,role})=>({id,label,role}))};},
  get fixture(){ready();return {rootId,zones:clone(profile.zones),events:clone(profile.events),targets:leafIds.map(id=>({id,label:model.nodes[id].label,mode:model.nodes[id].mode,sourceRefs:clone(model.nodes[id].sourceRefs)}))};},
 };
 return Object.freeze(adapter);
}
export const intruderAdapters=Object.freeze(specifications.map(makeAdapter));
export const intruderSimulatorIds=Object.freeze(intruderAdapters.map(a=>a.id));
