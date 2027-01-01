import {buildingReplay} from './building-replay.mjs';
import {register,nativeDirectory} from "./practice-labels.mjs";
import {bindFireGuides,fireMenuControls,fireMenuKey} from './fire-quick-guides.mjs?findr_release=0.47.104';
import {withPanelSamples} from './main-fire-sample.mjs';
import {menuEntryRoutes,menuSimulationLabel} from './menu-map-registry.mjs';
import {virtualSiteFor} from './virtual-sites.mjs';
import {withGentStandaloneReports} from './gent-standalone-reports.mjs';
import {helpBar} from './onsite.mjs';
import {vigilonDepot,vigilonDepotStorageKey,makeVigilonDepotSource,depotTransitions,recordDepotInput} from './gent-vigilon-practice-site.mjs';
import {
  buildGentModel, createGentState, pressGentKey, setGentDeviceInput, setGentFault,
  setGentAccess, loadGentScenario, setGentZoneTest, tickGent, gentView,
  restoreGentState, leaveGent, findGentRoute, evaluateGentConditions,
} from './gent-engine.mjs?findr_release=0.47.94';
import {readVigilonBench,fitVigilonBench,allocateVigilonBench,vigilonBenchSource,withVigilonBenchAllocation,vigilonAllocationRefs} from './vigilon-bench-inventory.mjs';
import {createHintFeedback} from './emulator-feedback.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asArray = value => Array.isArray(value) ? value : value == null ? [] : [value];
const textOf = value => typeof value === 'string' ? value : Array.isArray(value) ? value.map(textOf).join(' ') : value && typeof value === 'object' ? Object.values(value).map(textOf).join(' ') : String(value ?? '');
const button = (action, label, cls='secondary gent-compact', attrs='') => `<button type="button" class="${cls}" data-gent-action="${action}" ${attrs}>${label}</button>`;
const keyLabels = {MENU_ON_OFF:'Menu On/Off',CANCEL_BUZZER:'Cancel Buzzer',SOUND_ALARMS:'Sound Alarms',SILENCE_ALARMS:'Silence Alarms',RESET:'Reset',VERIFY:'Verify',PREVIOUS:'Previous ↑',NEXT:'Next ↓',ENTER:'Enter',DELETE:'Delete',INSERT:'Insert',SPACE:'Space',SHIFT:'Shift',LEFT:'←',RIGHT:'→'};
const storeKey='gent-vigilon-trainer-v1';
const soundKey='keypad-hint-sound-v1';
const getNodes = data => Array.isArray(data.nodes) ? data.nodes : Object.values(data.nodes || {});
const titleOf = node => node?.title || node?.label || node?.id || '';
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);

/** Code-drawn panel recognises the actual p7 control arrangement. No photo hotspots. */
export function gentPanelFace(view, {hintKey=null,touch=false}={}) {
  const physical = new Map((view.physicalKeys || []).map(key=>[key.id,key]));
  const key = (id,label=id,cls='gent-round-key',extra='') => {
    const spec=physical.get(id), enabled=spec ? spec.enabled !== false : view.status.accessLevel >= 2;
    return `<button type="button" class="gent-key ${cls}${id===hintKey?' gent-hint-key':''}" data-gent-action="key" data-key="${esc(id)}" aria-label="${esc(keyLabels[id]||spec?.label||label)}${id===hintKey?' — next hinted key':''}" ${id===hintKey?'aria-describedby="gent-next-cue"':''} ${enabled?'':'disabled'} ${extra}>${esc(label)}</button>`;
  };
  const leds = new Map((view.leds || []).map(led=>[led.id,led]));
  const lamp = (id,shortLabel) => {const led=leds.get(id)||{id,label:id,state:'off',color:'amber'};return `<span class="gent-led ${esc(led.state)} ${esc(led.color)}" aria-label="${esc(led.label)}: ${esc(led.state)}"><i class="gent-lamp" aria-hidden="true"></i><span>${esc(shortLabel||led.label)}</span></span>`;};
  const fireZones=new Set((view.zones||[]).filter(z=>z.fire).map(z=>Number(z.number ?? String(z.id).replace(/\D/g,''))));
  const captionKey = (id,label) => `<div class="gent-key-caption"><span>${esc(label||keyLabels[id])}</span>${key(id,'','gent-wide-key')}</div>`;
  const rows=[['1','2','3','4','5','6','7','8','9','0','-','INSERT','U1'],[...'QWERTYUIOP',';','DELETE','U2'],[...'ASDFGHJKL','PREVIOUS','.','ENTER','U3'],['SHIFT',...'ZXCVBNM','LEFT','NEXT','RIGHT','SPACE','U4']];
  const display = view.screen || {};
  const lines = asArray(display.lines).map(String);
  if(display.heading && lines[0]!==display.heading)lines.unshift(display.heading);
  const soft=(display.softKeys || view.softKeys || []);
  return `<div class="gent-face" role="group" aria-label="GENT Vigilon style simulated control panel">
    <div class="gent-face-brand"><strong>GENT</strong><span>VIGILON</span></div>
    <div class="gent-zone-strip"><span>Zones</span><div class="gent-zone-numbers">${Array.from({length:32},(_,i)=>`<span class="${fireZones.has(i+1)?'lit':''}">${i+1}</span>`).join('')}</div></div>
    <div class="gent-indicator-deck"><div class="gent-leds">${['fault','power-fault','system-fault','delay','test','disablement'].map(id=>lamp(id)).join('')}</div><div>
      <div class="gent-screen-frame"><div class="gent-screen" role="status" aria-live="polite" aria-atomic="true" aria-label="Panel display"><div class="gent-screen-lines">${lines.slice(0,soft.length?7:8).map(line=>esc(line)).join('\n')}</div>${soft.length?`<div class="gent-screen-softkeys">${['F1','F2','F3','F4'].map(k=>{const item=soft.find(x=>x.key===k);if(touch&&item?.label&&item.enabled!==false&&physical.get(k)?.enabled!==false)return fireMenuKey(k,item.label);return `<span class="${item?.enabled===false?'inactive':''}">${esc(item?.label||'·')}</span>`;}).join('')}</div>`:''}</div></div>
      <div class="gent-event-scroll">${button('key','Previous',hintKey==='PREVIOUS'?'gent-hint-key':'',`data-key="PREVIOUS" aria-label="Previous fire event"`)}${button('key','Next',hintKey==='NEXT'?'gent-hint-key':'',`data-key="NEXT" aria-label="Next fire event"`)}</div>
    </div><div class="gent-leds right">${['fire','verify','sounder'].map(id=>lamp(id)).join('')}<div class="gent-routing-leds"><span>Fire Routing O/P</span>${lamp('fire-routing-active','Active')}${lamp('fire-routing-fault','Fault/Dis')}</div>${lamp('power')}</div></div>
    <div class="gent-soft-row">${captionKey('MENU_ON_OFF')}<div class="gent-soft-group">${['F1','F2','F3','F4'].map(k=>key(k,k,'gent-wide-key')).join('')}</div>${captionKey('CANCEL_BUZZER')}</div>
    <div class="gent-operation-row">${['SOUND_ALARMS','SILENCE_ALARMS','RESET','VERIFY'].map(k=>captionKey(k)).join('')}</div>
    <div class="gent-keyboard">${rows.flat().map(id=>key(id,({PREVIOUS:'↑',NEXT:'↓',INSERT:'Insert',DELETE:'Delete',ENTER:'Enter',SHIFT:'Shift',SPACE:'Space',LEFT:'←',RIGHT:'→'})[id]||id,'gent-round-key'+(['INSERT','DELETE','ENTER','SHIFT','SPACE'].includes(id)?' small-word':'')+(['PREVIOUS','NEXT'].includes(id)?' fire-arrow':''))).join('')}</div>
    <div class="gent-face-foot"><span>4 / 6 LOOP · 2 km CARDS</span><span class="gent-simulation-stamp">FINDR SIMULATION</span></div>
  </div>`;
}

export function gentSearch(items, query) {
  const normalise=value=>String(value||'').toLowerCase().replace(/\b(vigilion|vigillion|viglion)\b/g,'vigilon').replace(/\bwalk[-\s]?test\b/g,'walk test').replace(/[\/–—-]/g,' ');
  const terms=normalise(query).trim().split(/\s+/).filter(term=>term&&!['how','to','put','a','the','in','into','please'].includes(term));
  return items.filter(item=>terms.every(term=>normalise(textOf(item)).includes(term)));
}

export function gentKeypadMapHint(map, nodeId, page, target) {
  if(!target||!map?.byId.has(target))return null;
  if(nodeId===target)return {done:true};
  let next=map.byId.get(target);
  for(let i=0;i<50&&next;i++){
    if((next.parentId||null)===(nodeId||null)){
      const children=map.children.get(nodeId)||[];
      const index=children.findIndex(n=>n.id===next.id);
      if(index<0)return null;
      const size=children.length>4?3:4;
      return Math.floor(index/size)!==page ?
        {key:'F4',text:'Press <etc> for more options.'} :
        {key:'F'+(index%size+1),text:'Open '+next.label+'.'};
    }
    next=map.byId.get(next.parentId);
  }
  return {key:'PREVIOUS',text:'Go back one level to find the right branch.'};
}

export function createGentController({app,db,toast}) {
  let data,lessonsData,model,state,pending,benchRows=[],savedBaseline,saveConflict=false,visible=false,token=0,section='panel',detail='';
  let run=null,routeRun=null,completed={},hints=true,panelZoom='fit',lessonQuery='',helpQuery='',mapQuery='',helpCategory='',mapLimit=30;
  let scenarioChoice='normal',saveChain=Promise.resolve(),saveWarning=false,lastNotice='',completedNow=false,displayTimer=null,timerStartedAt=null;
  let depotModel, benchSession=null, depotJournal=null, depotBusy=false;
  let keypadMap, keypadMapLoading, keypadMapError='', keypadNode=null, keypadPage=0, keypadTarget=null, keypadQuery='';
  async function openKeypadMap(stamp) {
    if(!keypadMapLoading)keypadMapLoading=fetch('./data/menu-maps/gent-vigilon.json').then(r=>{
      if(!r.ok)throw Error('Could not open the saved Vigilon menu map.');
      return r.json();
    }).then(map=>{
      if(!Array.isArray(map.nodes)||map.profileId!=='gent-vigilon')throw Error('This is not the classic Vigilon map.');
      const byId=new Map(map.nodes.map(n=>[n.id,n])),children=new Map();
      for(const n of map.nodes){
        if(n.id==='practice-tasks'||n.lessonId)continue;
        const siblings=children.get(n.parentId)||[];
        siblings.push(n);children.set(n.parentId,siblings);
      }
      for(const siblings of children.values())siblings.sort((a,b)=>(a.order||0)-(b.order||0));
      const routes=new Map();
      for(const nodes of children.values())for(const node of nodes){
        const path=[];for(let n=node;n&&path.length<50;n=byId.get(n.parentId))path.unshift(n.label);
        routes.set(node.id,path.join(' › '));
      }
      keypadMap={...map,byId,children,routes};
    }).catch(e=>{keypadMapError=e.message||'Menu map unavailable.';}).finally(()=>{keypadMapLoading=null;});
    await keypadMapLoading;
    if(visible&&stamp===token&&section==='keypad-map')draw();
  }
  function mapChoices(){
    if(!keypadMap)return {items:[],count:0};
    const all=keypadMap.children.get(keypadNode)||[];
    const size=all.length>4?3:4;
    return {items:all.slice(keypadPage*size,(keypadPage+1)*size),count:Math.max(1,Math.ceil(all.length/size))};
  }
  function mapPress(key){
    if(key==='MENU_ON_OFF'){keypadNode=null;keypadPage=0;draw();return;}
    const {items,count}=mapChoices();
    if(['PREVIOUS','LEFT','DELETE'].includes(key)){
      keypadNode=keypadMap?.byId.get(keypadNode)?.parentId||null;keypadPage=0;
    } else if(key==='NEXT'||(key==='F4'&&count>1)){
      keypadPage=(keypadPage+1)%count;
    } else if(/^F[1-4]$/.test(key)&&items[Number(key[1])-1]){
      keypadNode=items[Number(key[1])-1].id;keypadPage=0;
    } else return;
    draw();
  }
  const feedback=createHintFeedback({enabled:true});
  const sourceById=()=>new Map((data?.sources||[]).map(source=>[source.id,source]));
  const currentLesson=()=>lessonsData?.lessons.find(lesson=>lesson.id===run?.lessonId);
  const currentStep=()=>currentLesson()?.steps[run?.index];
  const view=()=>gentView(model,state);
  const nodeFor=id=>getNodes(data).find(node=>node.id===id);

  function refs(references=[]) {
    const sources=sourceById();
    return `<div class="gent-refs">${asArray(references).map(ref=>{
      const source=sources.get(ref.sourceId);if(!source?.url)return '';
      let url;try{url=new URL(source.url);if(!['http:','https:'].includes(url.protocol))return '';}catch{return '';}
      const pages=ref.pages || [ref.pdfPage || ref.printedPage].filter(Boolean);
      if(pages[0])url.hash='page='+pages[0];
      return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.documentNumber||source.document||source.shortTitle||'Source manual')} · p${esc(pages.join(', '))} ↗</a>`;
    }).join('')}</div>`;
  }

  async function load() {
    if(model)return;
    if(!pending)pending=(async()=>{
      const files=await Promise.all(['gent-vigilon','gent-lessons'].map(async name=>{const response=await fetch(`./data/${name}.json`);if(!response.ok)throw Error(`Could not load ${name}.`);return response.json();}));
      [data,lessonsData]=files;data=withGentStandaloneReports(data);
      let saved;
      try{saved=await db.setting(storeKey);const sound=await db.setting(soundKey);if(typeof sound==='boolean')feedback.setEnabled(sound);}catch{}
      adoptSaved(saved);
    })().catch(error=>{pending=null;model=null;throw error;});
    return pending;
  }

  function makeMainModel(){return buildGentModel(vigilonBenchSource(withVigilonBenchAllocation(data),benchRows));}
  function syncMissing(){
    for(const row of benchRows)if(row.allocated&&!row.fitted&&state.inputs[row.id]!=='fault')state=setGentDeviceInput(model,state,row.id,'fault');
  }
  function adoptSaved(saved){
    savedBaseline=saved;benchRows=readVigilonBench(data,saved?.benchRows,saved?.demoSpare===true);
    model=makeMainModel();
    state=saved?.state?restoreGentState(model,saved.state):createGentState(model,{scenarioId:'normal',access:2});
    syncMissing();
    completed=saved?.completed&&typeof saved.completed==='object'?saved.completed:{};hints=saved?.hints!==false;
  }
  function save() {
    if(!state||benchSession||saveConflict)return saveChain;
    const payload=JSON.parse(JSON.stringify({version:1,state,completed,hints,benchRows}));
    saveChain=saveChain.catch(()=>{}).then(async()=>{
      if(saveConflict||JSON.stringify(savedBaseline)===JSON.stringify(payload))return;
      if(db.compareAndSetSetting){
        if(!await db.compareAndSetSetting(storeKey,savedBaseline,payload)){
          saveConflict=true;toast?.('A newer Vigilon save exists. Reload saved practice before repeating changes.');
          if(visible)draw();return;
        }
      }else await db.setSetting(storeKey,payload);
      savedBaseline=payload;
    }).catch(()=>{
      if(!saveWarning){saveWarning=true;toast?.('GENT still works, but this device could not save your practice progress.');}
    });
    return saveChain;
  }

  function restoreBench(){
    if(!benchSession)return;
    cancelRun();
    ({model,state,run,routeRun,completedNow}=benchSession);
    benchSession=null;
  }

  function readDepot(){
    try {
      const raw=localStorage.getItem(vigilonDepotStorageKey);
      if(raw!==null)return JSON.parse(raw);
    } catch { /* A blocked store does not prevent using this tab. */ }
    return depotJournal;
  }

  function replayDepot(data){
    let fresh=createGentState(depotModel,{scenarioId:'normal',access:2});
    for(const input of depotTransitions(data))fresh=setGentDeviceInput(depotModel,fresh,vigilonDepot.device,input);
    return fresh;
  }

  function openDepot(){
    if(benchSession||depotBusy||!virtualSiteFor(location,'main')&&guidedActive())return;
    depotModel??=buildGentModel(makeVigilonDepotSource(data));
    pausePanelTimer();feedback.pause();
    benchSession={model,state,run,routeRun,completedNow};run=null;routeRun=null;completedNow=false;model=depotModel;
    depotJournal=readDepot();state=replayDepot(depotJournal);
    draw();
    app.querySelector('[data-gent-action="depot-input"]')?.focus({preventScroll:true});
  }

  async function changeDepotInput(input){
    if(!benchSession||depotBusy||!['fault','normal'].includes(input))return;
    depotBusy=true;
    const apply=()=>{
      if(!benchSession)return;
      const current=readDepot();
      const next=recordDepotInput(current,input);
      const previous=depotTransitions(current);
      const same=JSON.stringify(previous)===JSON.stringify(depotTransitions(depotJournal));
      if(!same)state=replayDepot(current);
      if(input!==(previous.at(-1)||'normal'))state=setGentDeviceInput(model,state,vigilonDepot.device,input);
      depotJournal=next;
      try{localStorage.setItem(vigilonDepotStorageKey,JSON.stringify(next));}
      catch{toast?.('This browser could not save the Depot history. It remains available in this tab.');}
    };
    try{
      if(navigator.locks?.request)await navigator.locks.request(vigilonDepotStorageKey,apply);
      else apply();
    }catch{toast?.('Could not update the Depot scenario. Try the control again.');}
    finally{depotBusy=false;}
    if(benchSession){
      draw();
      app.querySelector('[data-gent-action="depot-input"]')?.focus({preventScroll:true});
    }
  }

  globalThis.addEventListener?.('storage',event=>{
    if(event.key!==vigilonDepotStorageKey||!benchSession||depotBusy)return;
    depotJournal=readDepot();
    state=replayDepot(depotJournal);
    draw();
  });

  function depotControls(){
    if(!benchSession&&!virtualSiteFor(location,'main'))return '';
    const action='secondary gent-compact';
    if(!benchSession)return '<section class="gent-card gent-walk-card" aria-label="Practice site"><div><div class="eyebrow">VIRTUAL SITES</div><h2>Trace a lost device at the Depot.</h2><p>Try a fault and restoration without changing your training bench.</p></div>'+button('depot-open','Open Depot practice site',action)+'</section>';
    const fault=state.inputs[vigilonDepot.device]==='fault';
    return '<section class="gent-card" aria-label="Depot practice site"><div class="eyebrow">FICTIONAL OFFLINE SITE</div><h2>FINDR Depot</h2><p role="status">Stores sensor · Loop 2 · Device 7 · '+(fault?'Lost Device':'Normal')+'</p>'+
      '<div class="gent-inline">'+button('depot-input',fault?'Restore Stores sensor':'Simulate lost Stores sensor',action,'data-value="'+(fault?'normal':'fault')+'" '+(depotBusy?'disabled':''))+button('depot-close','Back to training centre',action)+'</div>'+
      '<p class="gent-note">Use the panel’s Loop Map and Historic events menu to trace the change. These site controls do not connect to equipment.</p>'+
      refs([{sourceId:'gent-vigilon-4188-1025-2015',pages:[22]},{sourceId:'gent-vigilon-4188-1025-2015',pages:[31]}])+'</section>';
  }

  function heading() {
    return `<div class="gent-family-switch" aria-label="Choose GENT panel"><a href="#gent" aria-current="page">Classic Vigilon · 4/6 loop</a><a href="./test-builds/index.html#build/gent-vigilon-plus">Vigilon Plus · modern</a><a href="#nano">Nano · single loop</a></div><header class="gent-heading"><div><div class="eyebrow">FINDR / FIRE PANEL TRAINING</div><h1>Meet the GENT Vigilon.</h1><p>4/6-loop panel with 2 km loop cards · July 2015 operator manual.<br>Learn the controls, practise the routes, understand what the panel is telling you.</p></div><span class="gent-badge">${benchSession?'FICTIONAL DEPOT SITE':'FICTIONAL TRAINING SITE'}</span></header><nav class="gent-tabs" aria-label="GENT trainer sections">${[['panel','Panel'],['learn','Learn'],['help','Help centre'],['map','Menu map'],['keypad-map','Keypad map'],['sources','Sources & scope']].map(([id,label])=>`<a href="#gent${id==='panel'?'':'/'+id}" ${section===id?'aria-current="page"':''}>${label}</a>`).join('')}<small>${lessonsData.lessons.length} guided lessons · ${Object.keys(completed).filter(id=>lessonsData.lessons.some(l=>l.id===id)).length} completed</small></nav>`;
  }

  function nextHint() {
    const step=currentStep(),v=view();
    if(run&&!run.done&&step){
      if(v.status.accessLevel<2 && step.nextKey && !['PREVIOUS','NEXT'].includes(step.nextKey))return {key:null,message:'Open the demo door to reveal the operator controls.',openDoor:true};
      for(const entry of step.requiredEntries||[]){
        const actual=String(v.form[entry.name]||''),expected=String(entry.value);
        if(actual===expected)continue;
        if(v.nodeId!==entry.nodeId){const route=findGentRoute(model,state,entry.nodeId);if(route.found&&route.keys.length)return {key:route.keys[0],message:'Restore the '+entry.name+' selection before completing this step.',recovery:true};return {key:null,message:route.reason||'Restart this lesson to recover its field selections.'};}
        if(v.screen.field?.cursor<actual.length)return {key:'RIGHT',message:'Move to the end of the field to correct its value.',recovery:true};
        return {key:expected.startsWith(actual)?expected[actual.length]:'DELETE',message:'Restore '+entry.name+' '+expected+' before accepting this operation.',recovery:true};
      }
      const target=step.goal?.nodeId || (typeof step.goal==='string'?step.goal:null);
      if(target && (v.menuOpen?v.nodeId:'status')!==target){const route=findGentRoute(model,state,target);if(route.found&&route.keys.length)return {key:route.keys[0],message:'Return to '+(target==='status'?'the status display':titleOf(nodeFor(target)))+' to continue this step.',recovery:true};if(!route.found)return {key:null,message:route.reason||'Use Menu On/Off to return, then resume the route.'};}
      const expectedField=asArray(step.conditions).find(c=>c.type==='field'&&c.name===v.screen.field?.name);
      if(expectedField && /^[A-Z0-9]$/.test(step.nextKey||'')){
        const actual=String(v.screen.field.value||''),expected=String(expectedField.value);
        if(actual && (!expected.startsWith(actual)||actual===expected))return {key:v.screen.field.cursor<actual.length?'RIGHT':'DELETE',message:'Remove the extra character, then enter the value shown in this step.',recovery:true};
        if(expected.startsWith(actual)&&actual!==expected)return {key:v.screen.field.cursor<actual.length?'RIGHT':expected[actual.length],message:actual.length<expected.length-1?'Rebuild the field shown in this step.':'Press the indicated key yourself.',recovery:actual.length<expected.length-1};
      }
      if(step.nextKey==='ENTER'&&nodeFor(v.nodeId)?.enter?.action==='authenticate'){
        const actual=String(v.form.pin||''),expected=String(step.requiredAccess===3?data.fixture.trainingEngineeringPin:data.fixture.trainingPin);
        if(!expected.startsWith(actual))return {key:v.screen.field?.cursor<actual.length?'RIGHT':'DELETE',message:'Correct the fictional practice code before accepting it.',recovery:true};
        if(actual!==expected)return {key:v.screen.field?.cursor<actual.length?'RIGHT':expected[actual.length],message:'Finish entering the fictional practice code before pressing Enter.',recovery:true};
      }
      return {key:step.nextKey||null,message:step.action?'Use the training action after checking the panel.':'Press the indicated key yourself.'};
    }
    if(routeRun&&!routeRun.done&&state.accessLevel<2)return {key:null,openDoor:true,message:'Open the demo door, then follow the highlighted key.'};
    if(routeRun&&!routeRun.done){const route=findGentRoute(model,state,routeRun.targetId);return {key:route.keys[0]||null,message:route.found?'Follow the highlighted physical key.':route.reason};}
    return {key:null,message:''};
  }

  function panelStatus(v) {
    return `<div class="gent-live-summary">${[['fireCount','Fire','hot'],['faultCount','Fault','warn'],['disablementCount','Disablement','warn'],['testCount','Zone test','warn']].map(([id,label,cls])=>`<div class="gent-stat ${v.status[id]?cls:''}"><strong>${v.status[id]||0}</strong>${label}</div>`).join('')}</div>`;
  }

  function lessonActionLabel(action) {
    if(action.type==='acknowledge')return 'I’ve checked this';
    if(action.type==='set-input')return 'Set simulated input to '+esc(action.value);
    if(action.type==='set-fault')return 'Clear this fictional fault';
    if(action.type==='advance-time')return 'Advance 5 simulated seconds';
    return 'Run training action';
  }

  function coach(v) {
    const lesson=currentLesson(),step=currentStep(),hint=nextHint();
    if(run?.done){const restoreId=({'gent-disable-device':'gent-enable-device','gent-disable-zone':'gent-enable-zone'})[lesson.id];return `<section class="gent-card gent-coach"><div class="gent-completed"><div class="gent-completed-mark" aria-hidden="true">✓</div><div class="eyebrow">LESSON COMPLETE</div><h2>${esc(lesson.title)}</h2><p>You worked through every step and reached the lesson’s final state.</p>${v.status.disablementCount?`<div class="gent-callout">${v.status.disablementCount} simulated disablement${v.status.disablementCount===1?' is':'s are'} still active. Restore protection explicitly; Reset does not do this.</div>`:''}<p>${esc(lesson.restoreInstruction||'Keep checking the indications before moving on.')}</p><div class="gent-inline">${restoreId?button('start-lesson','Learn the matching re-enable route →','primary gent-compact',`data-id="${restoreId}"`):''}${button('restart-lesson','Try again','secondary gent-compact')}<a class="secondary gent-compact" href="#gent/learn">Choose next lesson →</a></div></div>${refs(lesson.sourceRefs)}</section>`;}
    if(lesson&&step)return `<section class="gent-card gent-coach" aria-label="GENT lesson coach"><div class="gent-step-count"><span>GUIDED LESSON</span><span>${run.index+1} / ${lesson.steps.length}</span></div><progress max="${lesson.steps.length}" value="${run.index}" aria-label="Lesson progress"></progress><div class="gent-step-number">${esc(lesson.title)}</div><h2 class="gent-step-title">${esc(step.title)}</h2><p>${esc(step.explanation)}</p><p class="gent-outcome"><strong>Look for:</strong> ${esc(step.expected)}</p>${hint.recovery?`<div class="gent-callout">${esc(hint.message)} Your completed steps are kept.</div>`:''}${step.action?button('lesson-action',lessonActionLabel(step.action),'primary gent-compact'):''}${hint.openDoor?button('door','Open demo door','primary gent-compact'):''}<div class="gent-inline" style="margin-top:16px">${button('hints',hints?'Hints on':'SHOW HINTS','secondary gent-compact',`aria-pressed="${hints}"`)}${button('sound',feedback.isEnabled()?'Sound on':'Sound off','secondary gent-compact',`aria-pressed="${feedback.isEnabled()}"`)}</div>${step.commonMistake?`<details class="gent-details"><summary>Common mistake to avoid</summary><p>${esc(step.commonMistake)}</p></details>`:''}<details class="gent-details"><summary>All steps in this lesson</summary><ol class="gent-step-list">${lesson.steps.map((s,i)=>`<li class="${i<run.index?'done':i===run.index?'current':''}">${esc(s.title)}</li>`).join('')}</ol></details>${refs(step.sourceRefs||lesson.sourceRefs)}<div class="gent-inline" style="margin-top:17px">${button('restart-lesson','Restart lesson','subtle gent-compact')}${button('stop-lesson','Free practice','subtle gent-compact')}</div></section>`;
    if(routeRun){const done=routeRun.done;return `<section class="gent-card gent-coach"><div class="eyebrow">${done?'MENU REACHED':'SHOW HINTS'}</div><h2>${esc(titleOf(nodeFor(routeRun.targetId)))}</h2><p>${done?'You pressed the route yourself. Read the screen and check its fields before committing an action.':'The highlight follows a supported navigation route from your current screen. You press every key yourself.'}</p>${done?'<div class="gent-completed-mark" aria-hidden="true">✓</div>':`<p>${esc(hint.message)}</p>`}<div class="gent-inline">${button('hints',hints?'Hints on':'SHOW HINTS','secondary gent-compact')}${button('sound',feedback.isEnabled()?'Sound on':'Sound off','secondary gent-compact')}${button('stop-lesson','Finish route','subtle gent-compact')}</div>${refs(nodeFor(routeRun.targetId)?.sourceRefs)}</section>`;}
    return `<section class="gent-card"><div class="eyebrow">YOUR OWN PRACTICE PANEL</div><h2>Start with a guided lesson.</h2><p>Learn a complete task with a highlighted next key, an explanation at each step and checks against what the panel actually did.</p><a class="primary gent-compact" href="#gent/learn">Explore ${lessonsData.lessons.length} lessons →</a><div class="gent-practice-code">FINDR customer practice code: <code>${esc(data.fixture?.trainingPin||'2468')}</code><br>Engineering practice for Test/Eng or Set Up (SAFE) <code>${esc(data.fixture?.trainingEngineeringPin||'3917')}</code><br>Both are made up for this emulator. They are not manufacturer or site codes.</div><details class="gent-details"><summary>Keyboard shortcuts</summary><p>Use letters and numbers to type. Enter accepts a PIN or label; use the displayed F1–F4 prompt for numeric selections. Esc toggles Menu On/Off. The on-screen controls show the actual panel labels.</p></details></section>`;
  }

  const guidedActive=()=>Boolean(run&&!run.done||routeRun&&!routeRun.done);
  function demoDevices(v) {
    const allowed=!saveConflict&&!run&&!routeRun&&!v.status.fireCount&&!v.status.testCount;
    const controls=data.fixture.loops.map(l=>{
      const loop=Number(l.id??l.number),canFit=JSON.stringify(fitVigilonBench(data,benchRows,loop))!==JSON.stringify(benchRows);
      const refit=benchRows.some(r=>r.loop===loop&&!r.fitted);
      return button('demo-device-add',(refit?'Refit':'Fit')+' demo sensor · Loop '+loop,'secondary gent-compact',`data-loop="${loop}" ${allowed&&canFit?'':'disabled'}`);
    }).join('');
    return `<section class="gent-card" aria-label="Demo devices"><h3>Demo devices</h3>
      <p>Fit one or more fictional sensors below. Use Allocate on the simulated panel to add them to the selected loop’s map, then review the suggested names. Use the panel’s label menu to change them.</p>
      ${saveConflict?'<p role="status">A newer Vigilon save exists. These changes were not saved.</p>'+button('reload-save','Reload saved practice'):''}
      <div class="gent-inline">${controls}</div>
      ${benchRows.length?`<ul>${benchRows.map(r=>`<li><p><strong>Loop ${r.loop} · Device ${r.address}</strong> · ${r.allocated?esc(state.labels.devices[r.id]||'Demo optical sensor')+' · '+(r.fitted?'Allocated':'Lost Device'):'Unknown Device · awaiting allocation'}</p>
        ${r.fitted?button('demo-device-remove','Unfit demo sensor · '+r.id,'secondary gent-compact',`data-unit="${r.id}" ${allowed?'':'disabled'}`):''}</li>`).join('')}</ul>`:'<p>No extra demo sensors fitted.</p>'}
      ${refs(vigilonAllocationRefs)}</section>`;
  }

  function simulator(v) {
    return `<details class="gent-card gent-sim"><summary>Training controls · fictional site</summary><p>These controls create events for practice. They are FINDR controls, outside the panel face.</p><label for="gent-scenario">Start a scenario</label><select id="gent-scenario" data-gent-scenario>${asArray(data.scenarios).map(s=>`<option value="${esc(s.id)}" ${s.id===scenarioChoice?'selected':''}>${esc(s.title||s.label||s.id)}</option>`).join('')}</select><div class="gent-inline" style="margin-top:10px">${button('scenario','Load scenario','secondary gent-compact')}${button('normal','Fresh normal panel','subtle gent-compact')}</div><p>Loading a scenario starts a fresh fictional panel and ends the current lesson. Completed lessons stay saved.</p><div class="gent-device-list">${v.devices.map(d=>`<div class="gent-device-row"><strong>${esc(d.label||d.name||d.id)}</strong><small>${esc(d.id)} · Zone ${esc(d.zoneId||d.zone||'')}</small>${d.disablementScopeUnknown?'<span class="gent-state-tag">Zone disabled · MCP scope not verified</span>':d.effectivelyDisabled?'<span class="gent-state-tag">Sensing disabled</span>':''}<label for="gent-input-${esc(d.id)}">Simulated input</label><select id="gent-input-${esc(d.id)}" data-gent-input="${esc(d.id)}">${['normal','fire','fault'].map(input=>`<option value="${input}" ${d.input===input?'selected':''}>${input==='normal'?'Normal input':input==='fire'?'Fire stimulus':'Device fault'}</option>`).join('')}</select></div>`).join('')}</div><h3>Zone-test scenario presets</h3><p>These FINDR controls preset a fictional test state. To learn the panel menu sequence, start Walk test with SHOW HINTS.</p><div class="gent-inline">${v.zones.map(z=>button('zone-test',`${esc(z.label||z.id)}: ${z.test?'finish test':'demonstrate test'}`,'secondary gent-compact',`data-zone="${esc(z.id)}" data-value="${z.test?'off':'on'}"`)).join('')}${button('tick','Advance simulated time 5 seconds','subtle gent-compact')}</div><p class="gent-note">Zone tests stop when you leave or reload this trainer. Real panel procedures still require an explicit end-of-test check.</p></details>`;
  }

  function keypadHintResults(){
    const clean=s=>String(s||'').toLowerCase().replace(/\bsave address\b/g,'safe address').replace(/[^a-z0-9]+/g,' ').trim();
    const q=clean(keypadQuery),words=q.split(' ').filter(w=>w&&!['how','to','steps','please'].includes(w));
    if(!words.length)return '';
    const found=[...keypadMap.routes].map(([id,path])=>({id,path,n:keypadMap.byId.get(id)}))
      .filter(({n,path})=>words.every(w=>clean([path,n.label,...(n.aliases||[])].join(' ')).includes(w)))
      .sort((a,b)=>Number(clean(b.n.label)===words.join(' '))-Number(clean(a.n.label)===words.join(' '))||a.path.length-b.path.length);
    if(!found.length)return '<p class="gent-note" role="status">No matching branch. Try the display wording, e.g. SAFE Address.</p>';
    return `<p class="gent-note" role="status">${found.length} matching map ${found.length===1?'entry':'entries'}${found.length>12?' · add a word to narrow the list':''}</p><div class="gent-branch-list">${found.slice(0,12).map(({id,path,n})=>button('map-target',`<strong>${esc(n.label)}</strong><br><small>${esc(path)}</small>`,'secondary gent-compact',`data-id="${esc(id)}"`)).join('')}</div>`;
  }

  function keypadMapPanel(){
    if(!keypadMap)return `<section class="gent-card"><h2>Vigilon keypad map</h2><p role="status">${esc(keypadMapError||'Opening the saved menu map…')}</p>${keypadMapError?button('retry-keypad-map','Retry'):''}</section>`;
    const n=keypadMap.byId.get(keypadNode),{items,count}=mapChoices();
    const short=s=>s.length>14?s.slice(0,13)+'…':s;
    const lines=items.map((child,i)=>'F'+(i+1)+' · '+child.label);
    const path=[];
    for(let entry=n;entry&&path.length<50;entry=keypadMap.byId.get(entry.parentId))path.unshift(entry.label);
    const hint=gentKeypadMapHint(keypadMap,keypadNode,keypadPage,keypadTarget);
    const disabled=new Set(['MENU_ON_OFF','PREVIOUS','NEXT','LEFT','DELETE',...items.map((_,i)=>'F'+(i+1)),...(count>1?['F4']:[])]);
    const panel=gentPanelFace({status:{accessLevel:2},physicalKeys:view().physicalKeys.map(k=>({...k,enabled:disabled.has(k.id)})),screen:{
      heading:'KEYPAD MAP · '+(n?short(n.label):'Main menu'),
      lines:[...(count>1?['Page '+(keypadPage+1)+' / '+count]:[]),...lines,...(!items.length?['End of this branch.','Previous ↑ to go up.']:[])],
      softKeys:[...items.map((child,i)=>({key:'F'+(i+1),label:short(child.label)})),...(count>1?[{key:'F4',label:'<etc>'}]:[])]
    }},{hintKey:hint?.key});
    const links=n?menuEntryRoutes(keypadMap,n):{};
    return `<section class="gent-card" aria-label="Vigilon keypad map"><div class="gent-inline"><strong>Keypad map · read only</strong><a class="secondary gent-compact" href="#gent">Back to practice panel →</a>${button('zoom',panelZoom==='fit'?'Larger keys':'Fit whole panel')}</div><p class="gent-note">Use F1–F4 to open a menu, &lt;etc&gt; for more, and Previous to go back. Only the practice panel runs actions. Key grouping here is for browsing, not a claim about firmware.</p><div class="gent-inline" aria-label="Map shortcuts">${button('map-up','↑ Back one level','secondary gent-compact',n?'':'disabled')}${button('map-home','Main menu')}</div>${keypadTarget?`<div class="gent-next-key" id="gent-next-cue" role="status"><span><strong>${hint?.done?'Found it':'Map hint'}</strong><br><small>${esc(keypadMap.routes.get(keypadTarget))}</small><br>${esc(hint?.text||'You reached this entry. Read its manual reference below.')}</span>${hint?.key?`<kbd>${esc(keyLabels[hint.key]||hint.key)}</kbd>`:''}${button('map-clear-target','Clear hint')}</div>`:''}<details class="gent-card" ${!keypadTarget?'open':''}><summary>Find a menu with hints</summary><p class="gent-note">Pick any entry and follow the yellow keys. These hints navigate the map only, not a live panel.</p><label for="vigilon-map-search">Menu name</label><input id="vigilon-map-search" type="search" placeholder="e.g. SAFE Address or Loop Map" value="${esc(keypadQuery)}" autocomplete="off"><div data-vigilon-map-matches>${keypadHintResults()}</div></details><div class="gent-panel-scroll" tabindex="0" aria-label="Keypad map controls"><div class="gent-panel-stage">${panel}</div></div><div class="gent-callout"><small>${esc(path.join(' › ')||'Control · Set Up · Info · Test/Eng')}</small><h3>${esc(n?.label||'Choose a menu')}</h3>${n?`<p><strong>${esc(menuSimulationLabel(n)||'Documented branch')}</strong>${n.access?' · '+esc(n.access):''}</p><p>${esc(n.summary||'')}</p><div class="gent-inline"><a class="secondary gent-compact" href="#menus/gent-vigilon/${encodeURIComponent(n.id)}">Manual pages &amp; full reference →</a>${links.hints?`<a class="primary gent-compact" href="${esc(links.hints)}">Practise this route →</a>`:''}</div>`:'<p>Browse the classic EN54 Vigilon map. Model-specific and configuration-dependent entries keep their source labels.</p>'}</div></section>`;
  }

  function activeMenu(v) {
    if(v.status.accessLevel<2||state.displayTestRemainingMs)return '';
    const keys=v.softKeys.filter(item=>item.label&&item.enabled!==false).map(item=>[item.key,item.label,item.key]);
    return fireMenuControls(v.menuOpen?v.screen.heading:'',[
      ['MENU_ON_OFF',v.menuOpen?'Close menu':'Menu'],...keys
    ]);
  }

  function panel() {
    const v=view(),hint=nextHint(),message=v.screen?.message||state.lastAction?.message||lastNotice;
    return `${helpBar('gent',{quick:!benchSession})}${buildingReplay('gent-vigilon',state)}${depotControls()}${!benchSession&&!run&&!routeRun?walkTestFeature():''}${!benchSession&&!guidedActive()?'<div class="gent-inline"><a class="secondary gent-compact" href="#gent/keypad-map">Browse full map on keypad →</a></div>':''}<div class="gent-workspace"><div class="gent-console-column"><div class="gent-panel-toolbar"><small>${v.status.accessLevel>=2?(v.status.authenticatedLevel===3?'Demo door open · Engineering practice access':'Demo door open · Operator controls'):'Demo door closed · View only'} · ${v.status.normal?'Panel normal':'Check active indications'}</small><div class="gent-inline">${button('zoom',panelZoom==='fit'?'Larger keys':'Fit whole panel','secondary gent-compact gent-panel-zoom')}${button('door',v.status.accessLevel>=2?'Close demo door':'Open demo door','secondary gent-compact')}</div></div>${(run&&!run.done||routeRun&&!routeRun.done)?`<div class="gent-next-key" id="gent-next-cue"><span>${hints&&hint.key?'Next key':hints?'Next step':'Try it yourself'}<br><small>${esc(hint.recovery?'Return to the lesson screen':currentStep()?.title||titleOf(nodeFor(routeRun?.targetId)))}</small></span>${hints&&hint.key?`<kbd>${esc(keyLabels[hint.key]||hint.key)}</kbd>`:hints?'<span>'+(hint.openDoor?'Open demo door':'Read the coach')+'</span>':button('hints','SHOW HINTS','secondary gent-compact')}</div>`:''}${run&&!run.done&&currentStep()?`<section class="gent-mobile-step" aria-label="Current lesson step"><p>${esc(currentStep().explanation)}</p><p><strong>Look for:</strong> ${esc(currentStep().expected)}</p>${currentStep().action?button('lesson-action',lessonActionLabel(currentStep().action),'primary gent-compact'):''}${hint.openDoor?button('door','Open demo door','primary gent-compact'):''}</section>`:''}${activeMenu(v)}<div class="gent-panel-scroll" tabindex="0" aria-label="Panel controls; scroll sideways on smaller screens"><div class="gent-panel-stage">${gentPanelFace(v,{hintKey:hints?hint.key:null,touch:true})}</div></div><p class="gent-panel-caption">Panel layout based on the operating manual, p7. <strong>On a phone, choose Larger keys to zoom in, then slide sideways to reach every control.</strong> The yellow highlight follows the next key.</p>${benchSession?'':register(nativeDirectory('gent-vigilon',model,state))}${benchSession?'':demoDevices(v)}${panelStatus(v)}<section class="gent-card"><div class="gent-step-count"><span>WHAT THE PANEL IS DOING</span></div><h3>${esc(v.screen?.heading||'Panel status')}</h3>${message?`<p role="status">${esc(message)}</p>`:''}<p>${esc(v.note||'Use Menu On/Off to open the operator menus.')}</p><p class="gent-note"><strong>Panel buzzer:</strong> ${v.status.buzzer?'sounding':'quiet'} · <strong>Alarm sounders:</strong> ${v.status.sounders?'running':'quiet'}. These are simulated output states; lesson sounds are optional feedback.</p>${v.screen?.field?`<p class="gent-callout"><strong>${esc(v.screen.field.label)}:</strong> ${esc(v.screen.field.displayValue??v.screen.field.value)}<br>Use the physical keys to enter or change the value.</p>`:''}<small>${(v.breadcrumb||[]).map(n=>esc(titleOf(n))).join(' › ')}</small>${refs(v.references)}</section>${benchSession?'':simulator(v)}<details class="gent-card"><summary>Fictional event history</summary><ul class="gent-event-list">${v.events.slice(0,35).map(event=>`<li>${esc(event.message||event.label||event.type)}<small>${esc(event.time||event.timestamp||'')} ${esc(event.device||event.zone||'')}</small></li>`).join('')||'<li>No events recorded.</li>'}</ul></details></div><aside class="gent-side-column">${benchSession?'':coach(v)}<section class="gent-card"><h3>Need the meaning behind a menu?</h3><p>Search common panel phrases, check indications or read why a sequence works.</p><div class="gent-inline"><a class="secondary gent-compact" href="#gent/help">Help centre →</a><a class="secondary gent-compact" href="#gent/map">Menu map →</a></div><p class="gent-note">For a real fire or suspected fire, follow the site emergency procedure. FINDR is an offline practice panel and has no connection to equipment.</p></section></aside></div>`;
  }

  function walkTestFeature() {
    if(!lessonsData.lessons.some(lesson=>lesson.id==='gent-walk-test'))return '';
    return `<section class="gent-card gent-walk-card" aria-label="Walk test with hints"><div><div class="eyebrow">WALK TEST / ZONE TEST</div><h2>Put a zone in test. Learn every press.</h2><p>Follow the highlighted keys to start Zone Test, try a fictional detector and finish with the zone back in normal operation.</p><p class="gent-note">GENT Vigilon EN 4/6-loop · V4.53+ menu diagram. Uses a fictional FINDR engineering code.</p></div><div class="gent-walk-actions">${button('start-lesson','SHOW HINTS','primary', 'data-id="gent-walk-test"')}${button('start-lesson','Finish walk test','secondary','data-id="gent-end-walk-test"')}<a href="#gent/help/zone-test-behaviour">How Zone Test works →</a></div></section>`;
  }

  function lessonCard(lesson) {
    return `<article class="gent-lesson-card ${completed[lesson.id]?'complete':''}"><span class="gent-lesson-meta">${lesson.steps.length} steps · about ${lesson.durationMinutes||5} min ${completed[lesson.id]?'<span class="gent-done-marker">✓ Completed</span>':''}</span><h3>${esc(lesson.title)}</h3><p>${esc(lesson.summary)}</p><div class="gent-inline">${button('start-lesson','SHOW HINTS','primary',`data-id="${esc(lesson.id)}"`)}${button('challenge','Without hints','secondary',`data-id="${esc(lesson.id)}"`)}</div></article>`;
  }

  function lessonResults() {
    const matches=gentSearch(lessonsData.lessons,lessonQuery);
    return `<p class="gent-note" role="status">${matches.length} matching lessons</p>${lessonsData.tracks.map((track,i)=>{
      const lessons=matches.filter(lesson=>lesson.trackId===track.id);if(!lessons.length)return '';
      return `<section class="gent-track"><div class="gent-track-heading"><span class="gent-track-number">${String(i+1).padStart(2,'0')}</span><div><h2>${esc(track.title)}</h2><p>${esc(track.description)}</p></div></div><div class="gent-lesson-grid">${lessons.map(lessonCard).join('')}</div></section>`;
    }).join('')}${matches.length?'':'<div class="gent-empty">No lesson matches yet. Try walk test, reset, disable sensing or another short phrase.</div>'}`;
  }

  function matchingWalkLessons(query) {
    if(!query.trim())return '';
    const matches=gentSearch(lessonsData.lessons.filter(lesson=>['gent-walk-test','gent-end-walk-test'].includes(lesson.id)),query);
    return matches.length?`<section class="gent-card"><h3>Practise with SHOW HINTS</h3><div class="gent-inline" style="margin-top:14px">${matches.map(lesson=>button('start-lesson',esc(lesson.title)+' · SHOW HINTS','primary gent-compact',`data-id="${esc(lesson.id)}"`)).join('')}</div></section>`:'';
  }

  function learn() {
    const count=lessonsData.lessons.filter(lesson=>completed[lesson.id]).length;
    return `<div class="gent-learn-intro"><div><h2>From first look to confident operation.</h2><p>Each lesson explains the reason, guides your next press and checks the result. Choose a task or search the words you use on site.</p><p class="gent-note">Times are practice estimates. Progress is saved on this device.</p></div><div class="gent-learning-progress"><strong>${count} / ${lessonsData.lessons.length}</strong>lessons completed</div></div>${walkTestFeature()}<label class="sr-only" for="gent-lesson-query">Search GENT lessons</label><input id="gent-lesson-query" class="gent-search" type="search" data-gent-search="learn" value="${esc(lessonQuery)}" placeholder="Try walk test, zone test, reset or disable sensing…"><div id="gent-lesson-results">${lessonResults()}</div>`;
  }

  function blocks(body) {
    return asArray(body).map(block=>typeof block==='string'?block.split(/\n\n/).map(p=>`<p>${esc(p)}</p>`).join(''):`${block.heading?`<h3>${esc(block.heading)}</h3>`:''}${block.text?`<p>${esc(block.text)}</p>`:''}${block.items?`<ul>${block.items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`:''}`).join('');
  }

  function help() {
    const article=lessonsData.helpArticles.find(a=>a.id===detail);
    if(article)return `<article class="gent-article"><a class="back" href="#gent/help">← Help centre</a><div class="gent-lesson-meta" style="margin-top:18px">${esc(article.category)}</div><h2>${esc(article.title)}</h2><p class="gent-summary">${esc(article.summary)}</p>${blocks(article.body)}${article.commonMistake?`<div class="gent-callout"><strong>Watch for this:</strong> ${esc(article.commonMistake)}</div>`:''}${refs(article.sourceRefs)}${article.relatedLessonIds?.length?`<section class="gent-card" style="margin-top:25px"><h3>Practise it on the panel</h3><div class="gent-inline">${article.relatedLessonIds.map(id=>{const l=lessonsData.lessons.find(l=>l.id===id);return l?button('start-lesson','SHOW HINTS · '+esc(l.title),'secondary gent-compact',`data-id="${esc(id)}"`):'';}).join('')}</div></section>`:''}</article>`;
    const categories=[...new Set(lessonsData.helpArticles.map(a=>a.category))];
    return `<div><h2>Understand the panel’s language.</h2><p style="margin-top:14px">Search a display phrase, a control or a question. Every topic keeps its model scope and source pages.</p><label class="sr-only" for="gent-help-query">Search GENT help</label><input id="gent-help-query" class="gent-search" type="search" data-gent-search="help" value="${esc(helpQuery)}" placeholder="Try walk test, zone test, reset, buzzer…"><div class="gent-help-layout"><nav class="gent-help-nav" aria-label="Help topics">${['',...categories,'Glossary'].map(c=>button('help-category',esc(c||'All topics'),helpCategory===c?'active':'',`data-value="${esc(c)}"`)).join('')}</nav><div id="gent-help-results">${helpResults()}</div></div></div>`;
  }

  function helpResults() {
    const articles=gentSearch(lessonsData.helpArticles.filter(a=>!helpCategory||a.category===helpCategory),helpQuery);
    const glossary=gentSearch(lessonsData.glossary||[],helpQuery);
    if(helpCategory==='Glossary')return `<dl class="gent-glossary">${glossary.map(item=>`<div><dt>${esc(item.term)}</dt><dd>${esc(item.definition)}${refs(item.sourceRefs)}</dd></div>`).join('')}</dl>`;
    return `${matchingWalkLessons(helpQuery)}<p class="gent-note" role="status">${articles.length} matching help topics</p><div class="gent-help-grid">${articles.map(article=>`<article class="gent-help-card"><span class="gent-lesson-meta">${esc(article.category)}</span><h3>${esc(article.title)}</h3><p>${esc(article.summary)}</p><a href="#gent/help/${encodeURIComponent(article.id)}">Read explanation →</a></article>`).join('')}</div>${!articles.length?'<div class="gent-empty">No saved explanation matches. Try a shorter phrase, or check Sources & scope for unresolved details.</div>':''}${!helpCategory&&helpQuery&&glossary.length?`<h3 style="margin:24px 0 12px">Matching terms</h3><dl class="gent-glossary">${glossary.map(item=>`<div><dt>${esc(item.term)}</dt><dd>${esc(item.definition)}</dd></div>`).join('')}</dl>`:''}`;
  }

  function mapItems() {
    const nodes=getNodes(data),used=new Set();
    const references=asArray(data.menuReference).map(ref=>{const node=nodes.find(n=>n.id===(ref.nodeId||ref.emulatorNodeId||ref.id));if(node)used.add(node.id);return {...ref,emulatorNodeId:node?.id,title:ref.title||ref.label||ref.route?.at(-1)||ref.id};});
    return [...nodes.filter(n=>!used.has(n.id)).map(n=>({...n,emulatorNodeId:n.id,status:n.status||((n.confidence==='reference'||n.confidence==='conflict'||n.kind==='reference'||n.referenceOnly)?'reference':'implemented')})),...references];
  }

  function menuMap() {
    const nodes=getNodes(data);
    return `<div class="gent-learn-intro"><div><h2>Follow the wording on the display.</h2><p>Browse the documented hierarchy and working operator routes. Reference entries show additional menus without claiming a verified physical-key sequence.</p></div><div class="gent-learning-progress"><strong>${nodes.length}</strong>mapped panel screens</div></div><label class="sr-only" for="gent-map-query">Search GENT menus</label><input id="gent-map-query" class="gent-search" type="search" data-gent-search="map" value="${esc(mapQuery)}" placeholder="Search a menu or task, e.g. walk test, sensing, historic…"><div id="gent-map-results">${mapResults()}</div>`;
  }

  function mapResults() {
    const items=gentSearch(mapItems(),mapQuery);
    return `${matchingWalkLessons(mapQuery)}<p class="gent-note" role="status">${items.length} matching entries · select SHOW HINTS to press the navigation route yourself</p><div class="gent-map-results">${items.slice(0,mapLimit).map(item=>{
      const node=item.emulatorNodeId?nodeFor(item.emulatorNodeId):null;
      const routable=node&&node.confidence==='verified'&&!node.referenceOnly&&node.kind!=='reference'&&item.status==='implemented'&&
        findGentRoute(model,{...state,accessLevel:2},node.id).found;
      return `<article class="gent-map-node">${item.status&&item.status!=='implemented'?`<span class="gent-reference-tag">${esc(item.status==='conflict'?'Source conflict':item.status==='conditional'?'Conditional reference':'Reference only')}</span>`:''}<div class="gent-map-path">${esc(asArray(item.route||item.path).join(' › '))}${item.accessLevel?' · Access '+esc(item.accessLevel):''}</div><h3>${esc(titleOf(item))}</h3><p>${esc(item.note||item.description||item.summary||'Open the source pages for the model-specific details.')}</p>${refs(item.sourceRefs)}${routable?`<div class="gent-inline">${button('open-node','Open on panel','secondary',`data-id="${esc(node.id)}"`)}${button('hint-node','SHOW HINTS','primary',`data-id="${esc(node.id)}"`)}</div>`:''}</article>`;
    }).join('')}</div>${items.length>mapLimit?`<div style="margin-top:20px">${button('more-map','Show more entries','secondary')}</div>`:''}${items.length?'':'<div class="gent-empty">No documented match. Try the exact display wording or a shorter phrase.</div>'}`;
  }

  function sources() {
    const scope=data.modelScope||{};
    const gaps=asArray(data.knownLimits||data.sourceGaps||data.gaps||lessonsData.sourceGaps);
    return `<article class="gent-article"><h2>Exact model. Visible limits.</h2><p class="gent-summary">This is a manual-based training model of the GENT Vigilon 4/6-loop control panel with 2 km loop cards, using the July 2015 operating instructions.</p><p>The fictional site has two fitted loops and three zones. Panel states and addresses belong to FINDR. Compact, Plus, voice-alarm variants and other firmware can have different controls and menus.</p>${blocks(scope.limits||scope.limitations)}<div class="gent-callout">Manufacturer-document research supports this trainer. It has not been validated against a physical panel, and FINDR is not affiliated with or endorsed by GENT or Honeywell.</div><h3>Sources</h3>${(data.sources||[]).map(source=>`<section class="gent-source"><h3>${esc(source.title)}</h3><p>${esc(source.edition||source.date||'')} ${esc(source.scope||source.note||'')}</p><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">Open original manufacturer document ↗</a>${source.sha256?`<p class="gent-note">Pinned file SHA-256<br><code>${esc(source.sha256)}</code></p>`:''}</section>`).join('')}<h3>What still needs checking</h3><p>The entries below stay explicit so a missing detail cannot become an invented button sequence. To resolve one, record the exact model, software version, preceding screen and the key you pressed.</p>${gaps.map(gap=>`<section class="gent-source"><h3>${esc(gap.title||gap.id||'Source limit')}</h3><p>${esc(typeof gap==='string'?gap:gap.description||gap.explanation||gap.note||gap.detail||textOf(gap))}</p>${refs(gap.sourceRefs)}</section>`).join('')}<a class="secondary" href="./data/gent-vigilon.json" download="FINDR-GENT-Vigilon-reference.json">Download menu reference data ↓</a></article>`;
  }

  function draw() {
    if(!visible||!model)return;
    pausePanelTimer();
    const scroll=app.querySelector('.gent-panel-scroll')?.scrollLeft||0;
    const openSim=app.querySelector('.gent-sim')?.open;
    const focused=document.activeElement?.dataset?.key;
    const mapControls=section==='keypad-map'&&app.querySelector('.gent-panel-scroll')?.contains(document.activeElement);
    app.innerHTML=`<section class="gent-root" data-gent-root>${heading()}${section==='learn'?learn():section==='help'?help():section==='map'?menuMap():section==='keypad-map'?keypadMapPanel():section==='sources'?sources():panel()}</section>`;
    const scroller=app.querySelector('.gent-panel-scroll');
    fitPanel();
    if(scroller){scroller.scrollLeft=panelZoom==='fit'?0:scroll;const hinted=scroller.querySelector('.gent-key.gent-hint-key');if(hinted&&panelZoom!=='fit'){const box=hinted.getBoundingClientRect(),bounds=scroller.getBoundingClientRect();if(box.left<bounds.left+10||box.right>bounds.right-10)scroller.scrollLeft+=box.left-bounds.left-bounds.width/2+box.width/2;}}
    if(openSim&&app.querySelector('.gent-sim'))app.querySelector('.gent-sim').open=true;
    if(mapControls){
      const next=scroller?.querySelector('button.gent-hint-key:not(:disabled)');
      const same=focused?[...scroller.querySelectorAll('button[data-key]:not(:disabled)')].find(el=>el.dataset.key===focused):null;
      (next||same||scroller)?.focus({preventScroll:true});
    } else if(focused){const key=[...app.querySelectorAll('[data-gent-action="key"]')].find(el=>el.dataset.key===focused);key?.focus({preventScroll:true});}
    scheduleDisplayTest();
  }

  function fitPanel() {
    const scroller=app.querySelector('.gent-panel-scroll'),stage=app.querySelector('.gent-panel-stage'),face=app.querySelector('.gent-face');
    if(!scroller||!stage||!face)return;
    face.style.position='relative';face.style.transform='none';stage.style.height='';scroller.style.overflowX='auto';
    const available=stage.clientWidth,naturalWidth=face.offsetWidth;
    if(panelZoom==='fit'&&available>0&&available<naturalWidth){
      const ratio=available/naturalWidth,height=face.offsetHeight;
      face.style.position='absolute';face.style.transformOrigin='top left';face.style.transform=`scale(${ratio})`;stage.style.height=`${height*ratio}px`;scroller.style.overflowX='hidden';
    }
  }

  function scheduleDisplayTest() {
    const pauseZoneTests=run&&!run.done&&currentLesson()?.manualTestTime;
    const cycles=pauseZoneTests?[]:Object.values(state?.testCycles||{}).map(cycle=>cycle.remainingMs);
    const remaining=Math.min(...[state?.displayTestRemainingMs,...cycles].filter(value=>Number.isFinite(value)&&value>0));
    if(visible&&!document.hidden&&Number.isFinite(remaining)){
      timerStartedAt=Date.now();
      displayTimer=setTimeout(()=>{
        if(!visible)return;pausePanelTimer();save();draw();
      },remaining);
    }
  }

  function pausePanelTimer() {
    clearTimeout(displayTimer);displayTimer=null;
    const started=timerStartedAt;timerStartedAt=null;
    if(started!==null&&state){const elapsed=Math.max(0,Date.now()-started);if(elapsed)state=tickGent(model,state,elapsed,{pauseZoneTests:!!(run&&!run.done&&currentLesson()?.manualTestTime)});}
  }

  function navigatePanel() {
    section='panel';detail='';
    if(location.hash!=='#gent')location.hash='#gent';else draw();
  }

  function cancelRun(){pausePanelTimer();run=null;routeRun=null;completedNow=false;feedback.cancel();}

  function startLesson(id,showHints=true) {
    const lesson=lessonsData.lessons.find(l=>l.id===id);if(!lesson)return;
    restoreBench();
    cancelRun();state=loadGentScenario(model,state,typeof lesson.scenario==='string'?lesson.scenario:lesson.scenario?.id||'normal');
    state=setGentAccess(model,state,2);hints=showHints;run={id:uid(),lessonId:id,index:0,done:false};
    feedback.start(run.id);save();navigatePanel();
  }

  function advance(before, actionType) {
    const lesson=currentLesson(),step=currentStep();
    if(run&&!run.done&&step){
      const conditions=asArray(step.conditions);
      const hasEvent=conditions.some(c=>c.type==='event');
      const freshEvent=!hasEvent || state.lastEvent?.sequence!==before?.lastEvent?.sequence;
      const actionAllowed=step.action ? actionType==='lesson-action' : actionType==='key' && state.lastAction?.ok!==false;
      if(actionAllowed&&freshEvent&&evaluateGentConditions(model,state,conditions)){
        run.index++;feedback.step({runId:run.id,completed:run.index,total:lesson.steps.length});
        if(run.index>=lesson.steps.length){
          if(evaluateGentConditions(model,state,lesson.completionConditions||[])){
            run.done=true;completed[lesson.id]={at:new Date().toISOString(),withHints:hints};completedNow=true;feedback.complete({runId:run.id});
          }else{run.index=lesson.steps.length-1;lastNotice='The final panel state still needs attention. '+(lesson.restoreInstruction||'Check the active indications.');toast?.(lastNotice);}
        }
      }
    }
    if(routeRun&&!routeRun.done){
      const v=view(),remaining=findGentRoute(model,state,routeRun.targetId);
      if(v.nodeId===routeRun.targetId){routeRun.done=true;feedback.complete({runId:routeRun.id});}
      else if(remaining.found&&remaining.keys.length<routeRun.bestRemaining){routeRun.bestRemaining=remaining.keys.length;routeRun.progress++;feedback.step({runId:routeRun.id,completed:routeRun.progress,total:routeRun.total});}
    }
  }

  function mutate(reducer,actionType='key') {
    pausePanelTimer();
    const before=state;state=reducer(state);
    if(!benchSession&&!saveConflict&&state.lastAction?.type==='vigilon-bench-allocate'&&state.lastAction.ok&&state.lastEvent?.sequence!==before.lastEvent?.sequence){
      const card=state.lastEvent.card;
      benchRows=allocateVigilonBench(data,benchRows,card);
      model=makeMainModel();state=restoreGentState(model,state);syncMissing();
      state.message='Practice loop '+card+' allocated';
    }
    advance(before,actionType);save();draw();
  }

  bindFireGuides(app,'[data-gent-root]',()=>{
    // A closed door is a learner action, never an implicit access change.
    const preview=state.accessLevel<2?{...state,accessLevel:2}:state;
    return {
      title:'Gent Vigilon',lessons:lessonsData.lessons,start:startLesson,
      menus:getNodes(data).filter(n=>!['reference','conflict'].includes(n.confidence)&&findGentRoute(model,preview,n.id).found),
      guide:id=>routeTo(id,true,true),
      current:guidedActive()&&(currentLesson()?.title||nodeFor(routeRun?.targetId)?.title),
      resume:()=>{hints=true;draw();}
    };
  });
  function routeTo(id,guided,keepDoor=false) {
    const preview=state.accessLevel<2?{...state,accessLevel:2}:state;
    const node=model.nodes[id];
    const route=node?.confidence==='verified'&&!node.referenceOnly&&node.kind!=='reference'&&findGentRoute(model,preview,id);
    if(!route?.found){
      toast?.(route?.reason||'A verified key route is not available for this entry.');
      if(location.hash.startsWith('#gent/guided/'))navigatePanel();
      return;
    }
    cancelRun();
    if(!keepDoor)state=setGentAccess(model,state,2);
    if(guided){hints=true;routeRun={id:uid(),targetId:id,total:route.keys.length,bestRemaining:route.keys.length,progress:0,done:route.keys.length===0};feedback.start(routeRun.id);}
    else for(const key of route.keys)state=pressGentKey(model,state,key);
    save();navigatePanel();
  }

  async function render(nextSection,nextDetail) {
    const stamp=++token;visible=true;section=['learn','help','map','keypad-map','sources'].includes(nextSection)?nextSection:'panel';detail=nextDetail?decodeURIComponent(nextDetail):'';
    if(benchSession&&!virtualSiteFor(location,'main'))restoreBench();
    if(!model)app.innerHTML='<div class="loading">Opening the GENT fire panel trainer…</div>';
    try{await load();if(stamp!==token||!visible||!location.hash.startsWith('#gent'))return;if(nextSection==='guided'){routeTo(detail,true);return;}if(nextSection==='coach'&&lessonsData.lessons.some(l=>l.id===detail)){startLesson(detail,true);return;}if(section==='keypad-map'&&!keypadMap){draw();void openKeypadMap(stamp);return;}draw();}catch(error){if(stamp===token)app.innerHTML=`<div class="gent-empty"><h2>GENT could not load.</h2><p>${esc(error.message)}</p>${button('retry','Try again')}</div>`;}
  }

  app.addEventListener('findr:request-hints',event=>{if(!visible||section!=='panel'||!(run||routeRun)||event.detail?.engineId!=='gent-vigilon')return;event.preventDefault();hints=true;save();draw();app.querySelector('.gent-coach')?.scrollIntoView?.({block:'nearest'});});

  app.addEventListener('click',event=>{
    const target=event.target.closest('[data-gent-action]');if(!visible||!target||target.disabled)return;
    const action=target.dataset.gentAction,id=target.dataset.id;
    if(action==='retry'){render(section,detail);return;}
    if(!model)return;
    if(section==='keypad-map'){
      if(action==='key')mapPress(target.dataset.key);
      if(action==='map-up')mapPress('PREVIOUS');
      if(action==='map-home')mapPress('MENU_ON_OFF');
      if(action==='map-target'&&keypadMap?.routes.has(id)){
        keypadTarget=id;keypadQuery='';draw();
        const hint=gentKeypadMapHint(keypadMap,keypadNode,keypadPage,keypadTarget);
        app.querySelector('#gent-next-cue')?.scrollIntoView({block:'nearest'});
        if(hint?.key)app.querySelector(`.gent-soft-row [data-key="${hint.key}"], .gent-event-scroll [data-key="${hint.key}"]`)?.focus({preventScroll:true});
      }
      if(action==='map-clear-target'){keypadTarget=null;draw();app.querySelector('#vigilon-map-search')?.focus();}
      if(action==='retry-keypad-map'){keypadMapError='';draw();void openKeypadMap(token);}
      if(action==='zoom'){panelZoom=panelZoom==='fit'?'large':'fit';draw();}
      return;
    }
    feedback.unlock();
    if(action==='depot-open'){openDepot();return;}
    if(action==='depot-close'&&benchSession){restoreBench();draw();app.querySelector('[data-gent-action="depot-open"]')?.focus({preventScroll:true});return;}
    if(action==='depot-input'&&benchSession){void changeDepotInput(target.dataset.value);return;}
    if(benchSession&&!['zoom','key','door'].includes(action))return;
    if(action==='zoom'){panelZoom=panelZoom==='fit'?'large':'fit';draw();return;}
    if(action==='key'){mutate(s=>pressGentKey(model,s,target.dataset.key));return;}
    if(action==='door'){mutate(s=>setGentAccess(model,s,view().status.accessLevel>=2?1:2),'trainer');return;}
    if(action==='start-lesson'||action==='challenge'){startLesson(id,action==='start-lesson');return;}
    if(action==='restart-lesson'){if(run)startLesson(run.lessonId,hints);return;}
    if(action==='stop-lesson'){cancelRun();save();draw();return;}
    if(action==='hints'){hints=!hints;save();draw();return;}
    if(action==='sound'){feedback.setEnabled(!feedback.isEnabled());if(feedback.isEnabled())feedback.unlock();db.setSetting(soundKey,feedback.isEnabled()).catch(()=>{});draw();return;}
    if(action==='lesson-action'){
      const step=currentStep(),a=step?.action;if(!a)return;
      if(a.type==='set-input')mutate(s=>setGentDeviceInput(model,s,a.device,a.value),'lesson-action');
      else if(a.type==='set-fault')mutate(s=>setGentFault(model,s,a.fault,a.value),'lesson-action');
      else if(a.type==='advance-time')mutate(s=>tickGent(model,s,Math.min(60000,Math.max(0,Number(a.milliseconds)||5000))),'lesson-action');
      else if(a.type==='acknowledge')mutate(s=>s,'lesson-action');
      return;
    }
    if(action==='reload-save'){
      saveChain.then(async()=>{
        const latest=await db.setting(storeKey);
        if(!visible||!saveConflict||benchSession)return;
        cancelRun();adoptSaved(latest);saveConflict=false;draw();
      }).catch(()=>toast?.('Could not reload the saved Vigilon practice.'));
      return;
    }
    if(action==='demo-device-add'||action==='demo-device-remove'){
      const status=view().status;
      if(saveConflict||benchSession||run||routeRun||status.fireCount||status.testCount)return;
      if(action==='demo-device-add'){
        const loop=Number(target.dataset.loop),missing=benchRows.find(r=>r.loop===loop&&!r.fitted);
        benchRows=fitVigilonBench(data,benchRows,loop);
        if(missing&&benchRows.some(r=>r.id===missing.id&&r.fitted))state=setGentDeviceInput(model,state,missing.id,'normal');
      }else{
        const row=benchRows.find(r=>r.id===target.dataset.unit&&r.fitted);
        if(!row)return;
        benchRows=readVigilonBench(data,benchRows.map(r=>r.id===row.id?{...r,fitted:false}:r));
        syncMissing();
      }
      save();draw();return;
    }
    if(action==='scenario'||action==='normal'){cancelRun();state=loadGentScenario(model,state,action==='normal'?'normal':scenarioChoice);state=setGentAccess(model,state,2);if(!benchSession)syncMissing();save();draw();return;}
    if(action==='zone-test'){mutate(s=>setGentZoneTest(model,s,target.dataset.zone,target.dataset.value==='on'),'trainer');return;}
    if(action==='tick'){mutate(s=>tickGent(model,s,5000),'trainer');return;}
    if(action==='help-category'){helpCategory=target.dataset.value||'';draw();return;}
    if(action==='more-map'){mapLimit+=30;const el=app.querySelector('#gent-map-results');if(el)el.innerHTML=mapResults();return;}
    if(action==='open-node'||action==='hint-node'){routeTo(id,action==='hint-node');return;}
  });

  app.addEventListener('input',event=>{
    if(!visible||!model)return;const kind=event.target.dataset.gentSearch;
    if(kind==='learn'){lessonQuery=event.target.value;app.querySelector('#gent-lesson-results').innerHTML=lessonResults();}
    if(kind==='help'){helpQuery=event.target.value;app.querySelector('#gent-help-results').innerHTML=helpResults();}
    if(kind==='map'){mapQuery=event.target.value;mapLimit=30;app.querySelector('#gent-map-results').innerHTML=mapResults();}
    if(section!=='keypad-map'||!keypadMap||event.target.id!=='vigilon-map-search')return;
    keypadQuery=event.target.value;
    app.querySelector('[data-vigilon-map-matches]').innerHTML=keypadHintResults();
  });
  app.addEventListener('change',event=>{
    if(!visible||!model)return;
    if(event.target.hasAttribute('data-gent-scenario'))scenarioChoice=event.target.value;
    if(event.target.hasAttribute('data-gent-input')&&(benchSession||!benchRows.some(r=>r.id===event.target.dataset.gentInput&&!r.fitted)))mutate(s=>setGentDeviceInput(model,s,event.target.dataset.gentInput,event.target.value),'trainer');
  });
  document.addEventListener('keydown',event=>{if(document.querySelector('.onsite-dialog[open]'))return;
    if(!visible||!['panel','keypad-map'].includes(section)||!model||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;
    if(event.target.closest('input,textarea,select,[contenteditable="true"],dialog'))return;
    const focusedMapButton=section==='keypad-map'&&event.target.matches('button[data-gent-action="key"]')&&
      app.querySelector('.gent-panel-scroll')?.contains(event.target);
    if(event.target.matches('button,a')&&!(focusedMapButton&&/^(?:F[1-4]|Arrow(?:Up|Down|Left)|Escape)$/.test(event.key)))return;
    const key=({Escape:'MENU_ON_OFF',Enter:'ENTER',Backspace:'DELETE',Delete:'DELETE',ArrowUp:'PREVIOUS',ArrowDown:'NEXT',ArrowLeft:'LEFT',ArrowRight:'RIGHT',' ':'SPACE'})[event.key]||(/^F[1-4]$/.test(event.key)?event.key:/^[a-z0-9]$/i.test(event.key)?event.key.toUpperCase():null);
    if(!key)return;event.preventDefault();if(section==='keypad-map'){mapPress(key);return;}feedback.unlock();mutate(s=>pressGentKey(model,s,key));
  });
  globalThis.addEventListener?.('resize',()=>{if(visible&&['panel','keypad-map'].includes(section))fitPanel();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){feedback.pause();pausePanelTimer();save();}else if(visible)draw();});

  function leave() {
    if(!visible)return;visible=false;token++;if(benchSession){restoreBench();return;}cancelRun();if(state){state=leaveGent(model,state);save();}
  }
  async function flush(){if(state)await save();await saveChain;}
  return withPanelSamples(app,{render,leave,flush},{
    id:'gent-vigilon',create:createGentState,route:findGentRoute,
    press:pressGentKey,view:gentView,point:setGentDeviceInput,
    expire:(m,s,duration)=>tickGent(m,s,duration),
    root:'gent-root',fit:fitPanel,
    build:(raw,options)=>buildGentModel(withGentStandaloneReports(raw),options),
    face:(m,s,v)=>`<div class="gent-panel-scroll"><div class="gent-panel-stage">${gentPanelFace(v)}</div></div>`
  });
}
