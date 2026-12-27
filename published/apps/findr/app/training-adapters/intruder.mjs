import {keypadDirectory,register} from "../practice-labels.mjs";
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
  // A reading must actually be on the LCD. In particular the Orisec status
  // report already includes ohms, and Texecom Area switches to the zone name.
  const value=view.zone?.reading;
  const zoneReading=view.mode==='zones'&&value&&view.screen.lines.some(line=>line.includes(value))?value:'';
  // A filtered log's first row can be a different event (or an empty list).
  // The shipped tasks refer to positions within the original report.
  const eventIndex=view.mode==='log'&&frame?.practiceLogIndex?-1:engine.eventIndex;
  return {engine,nodeId:view.node.id,mode:view.mode,zoneAddress:view.zone?.address||'',zoneStatus:view.zone?.status||'',zoneReading,eventIndex,
   details:!!engine.details,cursor:frame?.cursor||0,_courseInvariant:baseline??invariant(engine)};
 }
 function safeEngine(e,baseline){
   if(!e||e.profileId!==profileId||e.rootId!==rootId||!Array.isArray(e.trail)||e.trail.length<1||e.trail.length>24)return false;
   if(e.editor||e.confirm||e.pendingJump?.length||e.loggedOut||e.walk?.running||e.testFlow||e.armed||e.alarm||e.chime||e.changed)return false;
   if(!e.trail.every(f=>allowed.has(f.id)))return false;
   return typeof baseline==='string'&&invariant(e)===baseline;
 }
 const allowedView=n=>allowed.has(n.nodeId)&&['menu','selector','zones','log','status'].includes(n.mode);
 function safe(value){
  try{
   ready();const e=value?.engine;
   if(!safeEngine(e,value?._courseInvariant))return false;
   // Derived goal fields must describe the actual engine, not an injected completion claim.
   const n=wrap(e,value._courseInvariant);
   const legacy=value.zoneReading===undefined;
   return allowedView(n)&&(legacy||n.zoneReading===value.zoneReading)&&
    value.eventIndex===(legacy?e.eventIndex:n.eventIndex)&&
    ['nodeId','mode','zoneAddress','zoneStatus','details','cursor'].every(k=>json(n[k])===json(value[k]));
  }catch{return false;}
 }
 // Callers have checked the starting state and the key against the fascia.
 function primitive(state,key){
  const engine=pressEmulatorKey(model,state.engine,key);
  if(!safeEngine(engine,state._courseInvariant))return null;
  const next=wrap(engine,state._courseInvariant);
  return allowedView(next)?next:null;
 }
 const physical=()=>profile.keys.filter(k=>/^[0-9]$/.test(k.id)||['next','previous','left','right','enter','back','details','change','area','reset-key','backspace','star','hash','omit','prog','chime','area-d','logout'].includes(k.id));
 function candidate(state,key){
  if(!safe(state)||typeof key!=='string')return null;
  if(!physical().some(k=>k.id===key))return null;
  try{return primitive(state,key);}catch{return null;}
 }
 function menuKeys(view,id){
  const index=view.children.findIndex(item=>item.id===id);
  if(view.mode!=='menu'||!allowed.has(id)||index<0)throw Error('Invalid keypad menu selection: '+id);
  const forward=view.node.menuNextKey||model.config.navigation?.menuNextKey||'next';
  const reverse=view.node.menuPreviousKey||model.config.navigation?.menuPreviousKey||'previous';
  const count=view.children.length,delta=index-view.cursor;
  const canReverse=physical().some(k=>k.id===reverse);
  const rewind=canReverse&&(view.node.menuWrap===false?delta<0:(count-delta)%count<(count+delta)%count);
  return [...Array((count+(rewind?-delta:delta))%count).fill(rewind?reverse:forward),'enter'];
 }
 // Expand older lesson scripts only. Neither the rendered controls nor press()
 // can accept a menu ID. Follow the actual keypad's scroll direction, including
 // NO / B on Pyronix and the one-way arrow on an Accenta.
 function expandRoute(initial,keys){
  if(!safe(initial)||!Array.isArray(keys))throw Error('Invalid starting point for a keypad demonstration.');
  let state=initial;
  const route=[],legacy=keys.some(k=>typeof k==='string'&&k.startsWith('select:'));
  function move(key){
   const next=candidate(state,key);
   if(!next||json(comparable(next.engine))===json(comparable(state.engine)))throw Error('Unusable keypad step for '+profileId+': '+key);
   route.push(key);
   state=next;
  }
  for(const key of keys){
   if(legacy&&state.zoneReading&&((key==='course-reading'&&profileId==='orisec-cp')||
     (key==='area'&&profileId==='texecom-premier-elite'&&state.nodeId==='util-zone-status')))continue;
   if(typeof key!=='string'||!key.startsWith('select:')){move(key);continue;}
   const id=key.slice(7),view=emulatorView(model,state.engine);
   for(const step of menuKeys(view,id)){
    if(step==='enter'&&emulatorView(model,state.engine).selected?.id!==id)throw Error('The keypad did not reach '+id);
    move(step);
   }
  }
  return route;
 }
 // Some saved sessions pin the earlier lesson definition and LCD snapshot.
 // Reconstruct only derived fields. Never migrate a learner's answers, progress
 // or raw keypad state. Restrict goal repair to the six shipped old fixtures.
 const evidence=state=>state.zoneReading===undefined?wrap(state.engine,state._courseInvariant):state;
 function assessmentConfig(task){
  const orisec=profileId==='orisec-cp';
  if(!orisec&&profileId!=='texecom-premier-elite')return;
  const skill='main-'+profileId+'-resistance';
  if(task?.kind!=='practical'||task.skill!==skill||task.simulator?.id!=='main:'+profileId)return;
  const fixture=new Map([
   [skill+'-practice-do',['open-zone',orisec?'01':'001','active']],
   [skill+'-review-do',['normal',orisec?'02':'002','secure']],
   [skill+'-final-do',orisec?['normal','03','secure']:['tamper-zone','001','tamper']]
  ]).get(task.id);
  if(!fixture||task.simulator.scenario!==fixture[0])return;
  const nodeId=orisec?'user-tests-view-zone-status':'util-zone-status';
  const fields=[{path:'nodeId',eq:nodeId},{path:'mode',eq:'zones'},{path:'zoneAddress',eq:fixture[1]}];
  if(json(task.simulator.goal)!==json({all:[...fields,{path:'details',eq:true}]}))return;
  return {...task.simulator,goal:{all:[...fields,{path:'zoneReading',eq:profile.readings[fixture[2]]}]}};
 }
 // A detour should teach a way back on the same keypad. Trace menu ancestry
 // first, then search only the chosen report's rows and display toggles. The
 // shared hint verifier replays the result against the learner's own state.
 function hint(initial,config){
  const conditions=config?.goal?.all;
  if(!safe(initial)||!Array.isArray(conditions)||!conditions.every(c=>c&&Object.hasOwn(c,'eq')))return null;
  const target=conditions.find(c=>c.path==='nodeId')?.eq;
  if(!leafIds.includes(target))return null;
  const ancestors=new Set([target]);
  function leadsTo(id,trail=new Set()){
   if(ancestors.has(id))return true;
   if(!allowed.has(id)||trail.has(id))return false;
   if(!model.nodes[id]?.children.some(child=>leadsTo(child,new Set([...trail,id]))))return false;
   ancestors.add(id);return true;
  }
  const route=[],seen=new Set();
  let s=evidence(initial);
  while(s.nodeId!==target||s.engine.digits||s.eventIndex===-1){
   const key=json(comparable(s.engine));
   if(seen.has(key)||route.length>=100)return null;
   seen.add(key);
   const v=emulatorView(model,s.engine);
   const child=v.mode==='menu'&&!s.engine.digits&&v.children.find(n=>leadsTo(n.id));
   for(const k of child?menuKeys(v,child.id):['back']){
    s=candidate(s,k);
    if(!s)return null;
    route.push(k);
   }
  }
  const keys=physical().map(k=>k.id).filter(k=>!/^\d$/.test(k)&&k!=='back'&&k!=='logout');
  seen.add(json(comparable(s.engine)));
  const queue=[{s,route}];
  for(let i=0;i<queue.length&&i<64;i++){
   const item=queue[i];
   if(conditions.every(c=>item.s[c.path]===c.eq))return {route:item.route};
   for(const k of keys){
    const next=primitive(item.s,k);
    if(!next||next.nodeId!==target||next.eventIndex===-1)continue;
    const key=json(comparable(next.engine));
    if(seen.has(key))continue;
    seen.add(key);
    queue.push({s:next,route:[...item.route,k]});
   }
  }
  return null;
 }
 function controls(state){
  if(!safe(state))throw Error('This saved keypad lesson could not be restored. Restart this practice task.');
  const actions=physical().map(k=>({id:k.id,label:k.label||k.id,kind:/^[0-9]$/.test(k.id)?'number':'navigation'}));
  const before=json(comparable(state.engine));
  return actions.map(a=>{const next=primitive(state,a.id);return {...a,disabled:!next||json(comparable(next.engine))===before};});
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
  press(state,key){return candidate(state,key)??state;},
  view(state){
   if(!safe(state))throw Error('This saved keypad lesson could not be restored. Restart this practice task.');
   const v=emulatorView(model,state.engine);
   return {title:v.screen.heading,lines:v.screen.lines,indicators:[],menuChoices:[],
    sourceRefs:v.evidence.sourceRefs,sourceEdition:profile.edition,sourceMode:v.evidence.status,
    note:'Fictional, already-authorised read-only practice. No live connection, codes or changes to protection.',
    adaptation:'Uses the original '+title+' simulator keypad. Site records and measurements are fictional.',
    original:v};
  },
  // Reuse the standalone face but route only allowed course keys to the course controller.
  courseFace(state,available,readonly,entryScreen=null){
   const v=emulatorView(model,state.engine),mounted=new Set();
   const face=keypadFace(profile,entryScreen||v.screen,state.engine).replace(/ data-practice-action="key" data-key="([a-z0-9-]+)" data-practice-focus="[^"]*"/g,(_,id)=>{
    const action=available.find(a=>a.id===id);
    if(!action)return ' disabled';
    mounted.add(id);
    return ` data-training-key="${id}"${readonly||action.disabled?' disabled':''}`;
   }).replace(' tabindex="0" data-practice-keyboard data-practice-focus="keypad"','');
   return {face:entryScreen?face:face+register(keypadDirectory(model,state.engine),true),mounted};
  },
  controls,safe,expandRoute,hint,assessmentConfig,evidence,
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
