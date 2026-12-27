import {nativeDirectory,register} from "../practice-labels.mjs";
import {gentPanelFace} from '../gent.mjs';
import {nanoPanelFace} from '../gent-nano.mjs';
import {conventionalPanelFace} from '../conventional-fire.mjs';
import {xfpPanelFace} from '../xfp-face.mjs';
import {twinflexPanelFace} from '../twinflex-face.mjs';
import {minervaPanelFace} from '../minerva-mx.mjs';
/** Isolated course sessions for FINDR's seven original fire-panel engines. */
import {buildGentModel,createGentState,pressGentKey,gentView,findGentRoute} from '../gent-engine.mjs';
import {buildNanoModel,createNanoState,pressNanoKey,nanoView,findNanoRoute} from '../gent-nano-engine.mjs';
import {buildConventionalModel,createConventionalState,pressConventionalKey,releaseConventionalKey,conventionalView,setConventionalCover} from '../conventional-fire-engine.mjs';
import {buildXfpModel,createXfpState,pressXfpKey,xfpView,findXfpRoute} from '../xfp-engine.mjs';
import {buildTwinflexModel,createTwinflexState,pressTwinflexKey,twinflexView} from '../twinflex-engine.mjs';
import {buildMinervaModel,createMinervaState,pressMinervaKey,minervaView,minervaMenuEntries,MINERVA_TRAINING_LOGIN} from '../minerva-mx-engine.mjs';
const clone=value=>structuredClone(value);
const key=(id,label,kind='navigation')=>({id,label,kind});
const lamp=(label,state,color='yellow')=>({label,active:!!state&&state!=='off',color,pattern:/flash/.test(String(state))?'flashing':undefined});
const ledList=items=>items.map(item=>lamp(item.label||item.id,item.state,item.color||item.colour||'yellow'));
const ledMap=items=>Object.entries(items).map(([id,on])=>lamp(id.replace(/([A-Z])/g,' $1'),on,/fire|alarm/i.test(id)?'red':/power|supply/i.test(id)?'green':'yellow'));
const empty=value=>!value||(Array.isArray(value)?value.length===0:!Object.values(value).some(Boolean));
// Freeze the fictional installation while allowing the original reducers to navigate it.
const invariantFields=['version','schemaVersion','panelId','profileId','fixtureId','variant','sourceVersion','scenarioId','inputs','faults','fireEvents','fireZones','history','events','labels','clock','printer','savedConfiguration','settings','sigmaConfig','configured','applied','devices','connected','disabled','disabledDevices','disabledZones','disabledSectors','disabledChannels','disabledOutputs','testZones','zoneDisabled','soundersDisabled','remoteDisabled','isolations','zoneIsolations','globalIsolations','texts','alarmCounter','alarmCount','initialisationCount','fire','fireLatched','sounders','buzzer','soundersRequested','evacuation','buzzerSilenced','silenced','silencedZones','dayMode','delay','summer'];
const invariant=panel=>JSON.stringify(Object.fromEntries(invariantFields.filter(k=>Object.hasOwn(panel,k)).map(k=>[k,panel[k]])));
function searchKey(state){const p=clone(state.panel);for(const name of ['lastAction','lastEvent','message','notice','sequence','menuIdleMs','elapsedMs','log'])delete p[name];return JSON.stringify(p);}
function createAdapter(spec){
 let model,pending;
 const ensure=()=>{if(!model)throw new Error('This panel course has not finished loading its simulator resources.');return model;};
 const wrap=(panel,baseline=invariant(panel))=>{const v=spec.render(ensure(),panel);return {adapterId:spec.id,panel,screen:v.title,nodeId:panel.nodeId||'status',...spec.facts?.(ensure(),panel,v),_courseInvariant:baseline};};
 const safe=state=>{try{if(!state||state.adapterId!==spec.id||!model||!spec.safe(model,state.panel)||state._courseInvariant!==invariant(state.panel))return false;const actual=wrap(state.panel,state._courseInvariant);return Object.keys(actual).filter(k=>k!=='panel').every(k=>JSON.stringify(state[k])===JSON.stringify(actual[k]));}catch{return false;}};
 const candidate=(state,id)=>{try{const panel=spec.restore?.(state.panel)??state.panel;const next=wrap(spec.press(model,clone(panel),id),panel===state.panel?state._courseInvariant:invariant(panel));return safe(next)?next:null;}catch{return null;}};
 const choices=state=>safe(state)?spec.controls(model,state.panel).map(control=>{const next=candidate(state,control.id);return {...control,disabled:control.disabled===true||!next||searchKey(next)===searchKey(state)};}):[];
 return Object.freeze({id:spec.id,title:spec.title,
  async prepare(fetcher=globalThis.fetch){if(model)return;if(!pending)pending=(async()=>{const response=await fetcher('./data/'+spec.data+'.json');if(!response.ok)throw new Error(spec.title+' simulator resources are unavailable offline. Finish the app download and retry.');model=spec.build(await response.json());})().catch(error=>{pending=null;throw error;});await pending;},
  initial(config={}){if(config.setupActions?.length)throw new Error('Fire courses use a declared fictional scenario, not operational setup commands.');const m=ensure(),panel=spec.initial(m,config);if(!spec.safe(m,panel))throw new Error('Unsupported read-only '+spec.title+' scenario.');return wrap(panel);},
  press(state,raw){
   // Validate only the key being pressed. Building the complete list again
   // would simulate every other key once per button on each keypad redraw.
   if(!safe(state)||!spec.controls(model,state.panel).some(c=>c.id===raw&&!c.disabled))return state;
   const next=candidate(state,raw);
   return next&&searchKey(next)!==searchKey(state)?next:state;
  },
  view(state){if(!safe(state))throw new Error('The saved '+spec.title+' course state is invalid.');return {...spec.render(model,state.panel),adaptation:'Original FINDR engine in an isolated, read-only course session. All site records are fictional.'};},
  fireFace(state){
   if(!safe(state))return '';
   const m=ensure(),p=state.panel;
   return drawPanel(spec.id,m,p)+register(nativeDirectory(spec.id.slice(5),m,p),true);
  },
  controls:choices,safe,searchKey,key:spec.key,
  ...(spec.hint?{hint:(s,c)=>spec.hint(ensure(),s,c)}:{}),
  accessExercise(){return accessExercise(spec.id,ensure());},
 });
}
function drawPanel(id,m,p){
   switch(id){
    case 'main:gent-vigilon':return gentPanelFace(gentView(m,p));
    case 'main:gent-nano':return nanoPanelFace(nanoView(m,p));
    case 'main:ctec-cfp':
    case 'main:kentec-sigma-cp':return conventionalPanelFace(m,conventionalView(m,p));
    case 'main:ctec-xfp':return xfpPanelFace(m,xfpView(m,p));
    case 'main:fike-twinflex':return twinflexPanelFace(m,twinflexView(m,p));
    case 'main:minerva-mx':return minervaPanelFace(m,p,{variant:p.variant,key:(id,label=id)=>`<button type="button" class="minerva-key" data-minerva-key="${id}" aria-label="${id}">${label}</button>`});
    default:return '';
   }
}

// A fresh, short-lived panel for the role exercise, never the assessed state.
// Keep these routes separate from the read-only course allowlists above.
function accessExercise(id,m){
 let panel,keys,card,press,goal;
 if(id==='main:gent-vigilon'){
  panel=createGentState(m);
  keys=findGentRoute(m,panel,'test-engineer').keys;
  card='Engineer · '+m.fixture.trainingEngineeringPin;
  press=pressGentKey;
  goal=s=>s.nodeId==='test-engineer'&&s.authenticatedLevel===3&&!s.testZones.length;
 }else if(id==='main:gent-nano'){
  panel=createNanoState(m);
  // End at customer access, before the subsequent display test.
  const route=findNanoRoute(m,panel,'display-test').keys;
  keys=[];let preview=panel;
  for(const k of route){
   keys.push(k);preview=pressNanoKey(m,preview,k);
   if(preview.authenticatedLevel===2)break;
  }
  card='Customer · '+panel.trainingPin;
  press=pressNanoKey;
  goal=s=>s.authenticatedLevel===2&&s.accessLevel===2&&!s.displayTestRemainingMs;
 }else if(id==='main:ctec-xfp'){
  panel=createXfpState(m);
  const code=panel.settings.code3;
  keys=[];let preview=panel;
  while(preview.menuId!=='root3'&&keys.length<20){
   const {key}=findXfpRoute(m,preview,'root3');
   if(!key)break;
   keys.push(key);preview=pressXfpKey(m,preview,key);
  }
  card='Level 3 · '+code+' · 1 Up, 2 Accept, 3 Down, 4 Escape';
  press=pressXfpKey;
  goal=s=>s.menuId==='root3'&&s.accessLevel===3&&!s.nvmUnlocked;
 }else if(id==='main:fike-twinflex'){
  panel=createTwinflexState(m);
  keys=[...panel.applied.codes.engineer];
  card='Engineer · '+keys.join('');
  press=pressTwinflexKey;
  goal=s=>s.accessLevel==='3A'&&s.menuOpen&&!s.writeEnabled;
 }else if(id==='main:minerva-mx'){
  panel=createMinervaState(m);
  const login=MINERVA_TRAINING_LOGIN;
  keys=['ENABLE','F3',...login.id,...login.pin,'F5'];
  card=login.role+' · ID '+login.id+' · Code '+login.pin;
  press=pressMinervaKey;
  goal=s=>s.mode==='menu'&&s.accessRank===login.rank;
 }else{
  const cfp=id==='main:ctec-cfp';
  panel=createConventionalState(m);
  keys=cfp?['KEYSWITCH','OPEN_COVER','ENGINEER']:['OPEN_COVER','WRITE_ENABLE'];
  card=cfp?'Key switch → Cover → SW8':'Cover → Write Enable';
  press=(model,s,k)=>k==='OPEN_COVER'?setConventionalCover(model,s,true):pressConventionalKey(model,s,k);
  goal=s=>s.coverOpen&&(cfp?s.keyEnabled&&!!s.engineering:s.writeEnabled);
 }
 return {id,panel,keys,card,goal,press:(s,k)=>press(m,s,k),fireFace:s=>drawPanel(id,m,s)
  .replace('data-conventional-action="cover"','data-key="OPEN_COVER"')};
}
const gentNodes=new Set(['main','info','info-output','info-more','active','active-card','history','info-label','info-label-more','view-device','view-device-loop','view-zone','view-local']);
const nanoNodes=new Set(['status','main','logs','logs-active','logs-fire','view-fire','logs-fault','view-fault','logs-historic','view-historic','user','user-loop','loop-map','device-details','loop-status']);
const xfpNodes=new Set(['root1','root2','fault-events','fire-events','lamps','alarm-counter','event-log','history']);
const twinNodes=new Set(['root','events','events-fires','events-faults','events-warnings','logs','log-all','log-fire','log-fault','log-panel','panel-details','software']);
const minervaNodes=new Set(['main','status','status-point','status-point-loop','status-zone','event-log','event-view','view-print','faults']);
const vigilon=createAdapter({id:'main:gent-vigilon',title:'Gent Vigilon',data:'gent-vigilon',build:buildGentModel,
 initial(m,c){if(!['normal','fault'].includes(c.scenarioId||'normal'))throw Error('Unsupported Vigilon course scenario.');return createGentState(m,{scenarioId:c.scenarioId||'normal',access:2});},
 safe(m,p){return !!p&&(!p.menuOpen||gentNodes.has(p.nodeId))&&!p.dirty&&!p.clockDraft&&!p.displayTestRemainingMs&&!p.manualSounders&&!p.disabledDevices.length&&!p.disabledZones.length&&!p.testZones.length&&!p.printer.lastJob&&!p.printer.feeds&&!p.printer.tests;},
 press:pressGentKey,
 controls(m,p){
  const v=gentView(m,p),name=v.screen.field?.name;
  return [key('MENU_ON_OFF','Menu On/Off'),...v.softKeys.map(k=>key(k.key,k.label)),
   ...(name?[...Array.from({length:10},(_,i)=>key(String(i),String(i),'number')),key('DELETE','Delete')]:[])];
 },
 // Each hint is checked by the common simulator against the live panel
 // state. Keep all digits usable without searching every numeric draft.
 hint(m,s,c){
  const goal=path=>c.goal?.all?.find(item=>item.path===path)?.eq;
  const pair=/^Loop (\d+) Device (\d+)$/.exec(goal('panel.display.lines.1')||'');
  const device=goal('panel.form.device')??pair?.[2],loop=goal('panel.form.loop')??pair?.[1];
  const route=['MENU_ON_OFF','F3'];
  if(goal('viewMode')==='active')route.push('F1','F2');
  else if(goal('viewMode')==='history'){
   route.push('F2');
   if(goal('viewIndex'))route.push(...String(goal('viewIndex')+1));
   route.push('F2');
  }else if(goal('displayHeading')==='Local panel label')route.push('F4','F2','F4','F2','F2');
  else if(device&&loop)route.push('F4','F2','F3',...String(device),'F2',...String(loop),'F2');
  else return null;
  const panel=s.panel;
  let example=pressGentKey(m,clone(panel),'MENU_ON_OFF');
  if(!panel.menuOpen)example=panel;
  for(let i=0;i<route.length;i++){
   if(searchKey({panel:example})===searchKey(s))return {route:route.slice(i)};
   example=pressGentKey(m,example,route[i]);
  }
  return panel.menuOpen?{route:['MENU_ON_OFF',...route]}:null;
 },
 render(m,p){const v=gentView(m,p);return {title:v.screen.heading,lines:v.screen.lines,indicators:ledList(v.leds)};},
 facts(m,p){return {viewMode:p.viewMode,viewIndex:p.viewIndex,displayHeading:p.display?.heading||'',menuOpen:p.menuOpen};},
 key:k=>({m:'MENU_ON_OFF',M:'MENU_ON_OFF',Escape:'MENU_ON_OFF',F1:'F1',F2:'F2',F3:'F3',F4:'F4',Backspace:'DELETE'})[k]||(/^\d$/.test(k)?k:null),
});
const nano=createAdapter({id:'main:gent-nano',title:'Gent Nano',data:'gent-nano',build:buildNanoModel,
 initial(m,c){if(!['normal','fault','loop-fault'].includes(c.scenarioId||'normal'))throw Error('Unsupported Nano course scenario.');const p=createNanoState(m,{scenarioId:c.scenarioId||'normal',deviceDisablementLevel:3});p.accessLevel=2;p.authenticatedLevel=2;return p;},
 safe(m,p){return !!p&&nanoNodes.has(p.nodeId)&&p.accessLevel===2&&p.deviceDisablementLevel===3&&['disabledDevices','disabledZones','disabledSectors','disabledChannels','disabledOutputs','testZones'].every(k=>!p[k].length)&&!p.weeklyTest&&!p.manualSounders&&!p.displayTestRemainingMs&&!p.printer.jobs.length;},
 press:pressNanoKey,
 controls(m,p){const v=nanoView(m,p),soft=new Map(v.softKeys.map(k=>[k.key,k.label]));return ['LEFT_SOFT','MINUS','NEXT','PLUS','RIGHT_SOFT'].map(k=>key(k,soft.get(k)||({LEFT_SOFT:'Left selection',RIGHT_SOFT:'Right selection',MINUS:'−',PLUS:'+',NEXT:'Next / Verify'})[k]));},
 render(m,p){const v=nanoView(m,p);return {title:v.screen.heading,lines:v.screen.lines,indicators:ledList(v.leds)};},
 facts(m,p){return {viewIndex:p.viewIndex,selectedDevice:p.selectedDevice,menuIndex:p.menuIndex};},
 key:k=>({Enter:'LEFT_SOFT',Escape:'RIGHT_SOFT',ArrowUp:'MINUS',ArrowDown:'PLUS',ArrowRight:'NEXT','+':'PLUS','-':'MINUS'})[k]||null,
});
function conventional(id,title,profile){return createAdapter({id,title,data:'conventional-fire',build:d=>buildConventionalModel(d,profile),
 initial(m,c){if(!['normal','zone-fault','power-fault','sounder-fault'].includes(c.scenarioId||'normal'))throw Error('Unsupported indication fixture.');let p=createConventionalState(m,{scenarioId:c.scenarioId||'normal'});if(profile==='c-tec-cfp-standard')p=pressConventionalKey(m,p,'KEYSWITCH');if(c.startWithLamps===true)p=pressConventionalKey(m,p,profile==='c-tec-cfp-standard'?'TOGGLE':'LAMP_TEST');return p;},
 safe(m,p){return !!p&&p.profileId===profile&&!p.coverOpen&&!p.engineering&&!p.writeEnabled&&!p.disabledZones.length&&!p.disabledOutputs.length&&!p.testZones.length&&!p.soundersRequested&&!p.evacuation&&!p.buzzerSilenced&&!p.selection&&!p.sigmaMode&&(profile!=='c-tec-cfp-standard'||p.keyEnabled===true);},
 press(m,p,k){return k==='RELEASE'?releaseConventionalKey(m,p,profile==='c-tec-cfp-standard'?'TOGGLE':'LAMP_TEST'):pressConventionalKey(m,p,k);},
 controls(m,p){return p.lampTest?[key('RELEASE','Release Lamp Test')]:[key(profile==='c-tec-cfp-standard'?'TOGGLE':'LAMP_TEST','Hold Lamp Test')];},
 render(m,p){const v=conventionalView(m,p);return {title:title+' indicators',displayType:'led-only',lines:[p.lampTest?'Lamp test held — all panel indicators are illuminated.':v.status.summary,...v.zones.filter(z=>z.fault).map(z=>z.label+' · fault indication'),...(p.faults.power?['Supply fault indication remains in this fictional fixture.']:[]),...(p.faults.sounder?['Sounder fault indication remains in this fictional fixture.']:[])],indicators:[...ledList(v.leds),...v.zones.flatMap(z=>[lamp(z.label+' Fire',z.fireState,'red'),lamp(z.label+' Fault / Test / Disablement',z.statusState)])]};},
 facts(m,p){const v=conventionalView(m,p);return {lampTest:p.lampTest,zoneFaults:v.zones.filter(z=>z.fault).length,powerFault:p.faults.power,sounderFault:p.faults.sounder,scenarioId:p.scenarioId};},
 key:k=>k==='Enter'?(profile==='c-tec-cfp-standard'?'TOGGLE':'LAMP_TEST'):k==='Escape'?'RELEASE':null,
});}
// Earlier saved XFP lessons only had a single log entry. Give the missing-device
// fixture one earlier record before locking its history for read-only navigation.
function xfpHistory(p){
 if(p.scenarioId!=='missing'||p.history.length!==1||p.history[0].text!=='Loaded fictional scenario: missing')return p;
 return {...p,history:[{text:'Demo device missing · Loop 1',sequence:p.eventSequence+1},...p.history],eventSequence:p.eventSequence+1};
}
const xfp=createAdapter({id:'main:ctec-xfp',title:'C-TEC XFP 32-zone',data:'xfp',build:d=>buildXfpModel(d,{variant:'32'}),
 initial(m,c){if(!['normal','missing','earth'].includes(c.scenarioId||'normal'))throw Error('Unsupported XFP course scenario.');return xfpHistory(pressXfpKey(m,createXfpState(m,{scenarioId:c.scenarioId||'normal'}),'KEY_SWITCH'));},
 restore:xfpHistory,
 safe(m,p){return !!p&&p.variant==='32'&&p.accessLevel===2&&p.keySwitch&&!p.coverOpen&&!p.nvmUnlocked&&['home','menu','form','lamps'].includes(p.mode)&&(!p.nodeId||xfpNodes.has(p.nodeId))&&xfpNodes.has(p.menuId)&&Object.values(p.disabled).every(a=>!a.length)&&!p.walkZones.length&&!p.activeTest&&!p.monitorRestore;},
 press:pressXfpKey,
 controls(m,p){return [key('MENU','Menu'),key('UP','Up'),key('ACCEPT','Accept'),key('DOWN','Down'),key('ESCAPE','Escape'),...(p.mode==='home'?[key('MORE','More information')]:[])];},
 render(m,p){const v=xfpView(m,p);return {title:v.lcdLines[0],lines:v.lcdLines.slice(1),indicators:ledMap(v.leds)};},
 facts(m,p){return {mode:p.mode,selection:p.selection,more:p.more,historyIndex:p.editor?.index??0};},
 key:k=>({m:'MENU',M:'MENU',Enter:'ACCEPT',Escape:'ESCAPE',ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'ESCAPE',ArrowRight:'ACCEPT'})[k]||null,
});
const twinflex=createAdapter({id:'main:fike-twinflex',title:'Fike TWINFLEXpro²',data:'twinflex',build:buildTwinflexModel,
 initial(m,c){if(!['normal','zone-fault'].includes(c.scenarioId||'normal'))throw Error('Unsupported Twinflex course scenario.');const p=createTwinflexState(m,{scenarioId:c.scenarioId||'normal'});p.accessLevel='3A';return p;},
 safe(m,p){return !!p&&p.accessLevel==='3A'&&twinNodes.has(p.nodeId)&&['menu','status'].includes(p.phase)&&!p.coverOpen&&!p.writeEnabled&&!p.pendingReset&&!p.zoneDisabled.some(Boolean)&&!p.testZones.some(Boolean)&&!p.soundersDisabled&&!p.remoteDisabled&&!p.diagnostic&&!p.evacuate&&!p.silenced&&!p.buzzerSilenced&&JSON.stringify(p.configured)===JSON.stringify(p.applied);},
 press:pressTwinflexKey,
 controls(m,p){return [key('ENTER','Enter'),key('UP','Up'),key('DOWN','Down'),key('ESC','Escape')];},
 render(m,p){const v=twinflexView(m,p);return {title:p.menuOpen?v.node.title:'TWINFLEXpro² status',lines:v.lcdLines,indicators:ledMap(v.leds)};},
 facts(m,p){return {phase:p.phase,menuOpen:p.menuOpen,selection:p.selection};},
 key:k=>({Enter:'ENTER',Escape:'ESC',ArrowUp:'UP',ArrowDown:'DOWN'})[k]||null,
});
const minerva=createAdapter({id:'main:minerva-mx',title:'Tyco Minerva MX',data:'minerva-mx',build:d=>buildMinervaModel(d,{variant:'mx'}),
 initial(m,c){if(!['normal','fault'].includes(c.scenarioId||'normal'))throw Error('Unsupported Minerva course scenario.');const p=createMinervaState(m,{scenarioId:c.scenarioId||'normal'});p.enabled=true;p.accessRank=4;return p;},
 safe(m,p){return !!p&&p.variant==='mx'&&p.enabled&&p.accessRank===4&&p.mode!=='login'&&(!p.nodeId||minervaNodes.has(p.nodeId))&&minervaNodes.has(p.menuId)&&!p.login&&!p.pendingTexts.length&&!p.dirtyTextKind&&!p.walk&&!p.testActive&&!p.printJobs.length&&empty(p.isolations)&&empty(p.zoneIsolations)&&empty(p.globalIsolations);},
 press:pressMinervaKey,
 controls(m,p){const v=minervaView(m,p);return [...v.softkeys.flatMap((label,i)=>label?[key('F'+(i+1),label)]:[]),...(p.mode==='menu'?minervaMenuEntries(m,p).filter(e=>!/^F/.test(e.key)).map(e=>key(String(e.key),String(e.key)+' · '+e.label,'choice')):[])];},
 render(m,p){const v=minervaView(m,p);return {title:v.title,lines:v.lines,indicators:[lamp('Fire',v.fire,'red'),lamp('Fault',v.fault),lamp('Power',true,'green')]};},
 facts(m,p){return {mode:p.mode,stage:p.stage,eventIndex:p.eventIndex,point:p.editor?.values?.point||0,zone:p.editor?.values?.zone||0,panelNumber:p.editor?.values?.panel||0,loop:p.editor?.values?.loop||''};},
 key:k=>({Escape:'F1',Enter:'F5',F1:'F1',F2:'F2',F3:'F3',F4:'F4',F5:'F5'})[k]||(/^\d$/.test(k)?k:null),
});
export const fireAdapters=Object.freeze([vigilon,nano,conventional('main:ctec-cfp','C-TEC CFP Standard','c-tec-cfp-standard'),conventional('main:kentec-sigma-cp','Kentec Sigma CP','kentec-sigma-cp'),xfp,twinflex,minerva]);
