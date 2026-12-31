import {register,nativeDirectory} from "./practice-labels.mjs";
import {bindFireGuides} from './fire-quick-guides.mjs';
import {indicatorSamples,conventionalOperations,conventionalControlKeys} from './main-menu-paths.mjs';
import {virtualSiteFor} from './virtual-sites.mjs';
import {cfpBenchPolicy,sigmaBenchPolicy,fitConventionalBench,readConventionalBench} from './conventional-bench-inventory.mjs';
import {
  buildConventionalModel, createConventionalState, createConventionalIndicatorSample, pressConventionalKey,
  releaseConventionalKey, setConventionalInput, loadConventionalScenario,
  conventionalView, restoreConventionalState, leaveConventional,
  nextConventionalHint, evaluateConventionalConditions, advanceConventionalTest, selectConventionalMode,
  setConventionalCover, setConventionalDelay, advanceConventionalTime,
} from './conventional-fire-engine.mjs';
import {cfpStandardFace} from './cfp-standard-face.mjs?findr_release=0.46.61';
import {sigmaCPFace} from './sigma-cp-face.mjs?findr_release=0.46.62';
import {withSigmaOfflineDiagnostics} from './sigma-cp-offline-diagnostics.mjs';
import {createHintFeedback} from './emulator-feedback.mjs';
import {helpBar} from './onsite.mjs';
import {cfpHall,cfpHallStorageKey,makeCFPHall,hallTransitions,recordHallInput} from './cfp-practice-site.mjs';
import {sigmaAnnex,sigmaAnnexStorageKey,makeSigmaAnnex,isAnnexInput,annexSnapshot,annexInputs,recordAnnexInput,annexPanelInput} from './sigma-practice-site.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=value=>Array.isArray(value)?value:[];
const clone=value=>structuredClone(value);
const button=(action,label,cls='secondary',extra='')=>`<button type="button" class="${cls}" data-conventional-action="${action}" ${extra}>${label}</button>`;
const href=(id,section='',detail='')=>'#fire-panel/'+encodeURIComponent(id)+(section?'/'+section:'')+(detail?'/'+encodeURIComponent(detail):'');
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const storeKey=id=>'conventional-fire-trainer-v1:'+id;
const knownSections=['panel','callouts','learn','sources'];
const benchPolicyFor=id=>id==='c-tec-cfp-standard'?cfpBenchPolicy:id==='kentec-sigma-cp'?sigmaBenchPolicy:null;
const familyOf=model=>String(model.family||model.id).toLowerCase().includes('sigma')?'sigma':'cfp';
const sigmaFaultLabels=[['mains-fail','Mains fail'],['batt-fail','Battery fail'],['cpu','CPU fault'],['aux-24v','Aux 24V'],['batt-low','Battery low'],['earth','Earth fault'],['system-fuse','System fuse'],['s1','Sounder circuit 1'],['s2','Sounder circuit 2'],['comms','Communications']];

/** Physical controls remain separate from FINDR's scenario and lesson controls. */
export function conventionalPanelFace(model,view,options={}){
  return familyOf(model)==='cfp'?cfpStandardFace(model,view,options):sigmaCPFace(model,view,options);
}

export function createConventionalFireController({app,db,toast=()=>{},showManuals=()=>{}}){
  let data,pending,model,state,profileId='',section='panel',visible=false,renderToken=0,queue=Promise.resolve(),saveError='',saving=0,loaded=false;
  let completed={},run=null,hints=true,faceZoom='fit',scenarioChoice='normal',pressed=null,lastPhysical=null,sequenceIndex=0;
  let demoZones=[],demoRows=[],demoZone='',demoMessage='',benchSave=null;
  let siteBench=null,siteBusy=false;
  const siteMemory=new Map();
  const siteKeys=new Set(['KEYSWITCH','BUZZER','RESET']);
  const siteProfiles={
    'c-tec-cfp-standard':{label:'Hall',key:cfpHallStorageKey,model:makeCFPHall,
      sanitize:value=>recordHallInput(value,null),inputs:hallTransitions,record:recordHallInput,
      accepts:input=>['fault','normal'].includes(input),
      panelInput:input=>({zoneId:cfpHall.zone,state:input,...(input==='fault'?{faultType:'open'}:{})})},
    'kentec-sigma-cp':{label:'Annex',key:sigmaAnnexStorageKey,model:makeSigmaAnnex,
      sanitize:annexSnapshot,inputs:annexInputs,record:recordAnnexInput,accepts:isAnnexInput,panelInput:annexPanelInput}
  };
  const siteProfile=()=>siteProfiles[profileId];
  const restoreDemoZones=value=>[...new Set(list(value).filter(id=>model.zones.some(z=>z.id===id)))];
  const feedback=createHintFeedback({enabled:true});
  const profiles=()=>list(data?.profiles);
  const lessons=()=>list(model?.lessons);
  const lesson=()=>lessons().find(item=>item.id===run?.lessonId);
  const step=()=>list(lesson()?.steps)[run?.index||0];
  const view=()=>conventionalView(model,state);
  const hint=()=>run?.menu?modeHint():run&&!run.done&&hints?nextConventionalHint(model,state,{lessonId:run.lessonId,stepIndex:run.index}):null;
  const sources=()=>{const ids=new Set();const walk=value=>{if(!value||typeof value!=='object')return;if(value.sourceId)ids.add(value.sourceId);for(const [key,child] of Object.entries(value))if(key!=='sources')walk(child);};walk(model);return [...list(data?.sources),...list(model?.sources)].filter((source,index,all)=>ids.has(source.id)&&all.findIndex(other=>other.id===source.id)===index);};
  const actionNow=()=>globalThis.performance?.now?.()??Date.now();

  function refs(references=[]){return list(references).map(ref=>{const source=sources().find(item=>item.id===ref.sourceId);if(!source?.url)return '';let url;try{url=new URL(source.url);if(!['http:','https:'].includes(url.protocol))return '';}catch{return '';}const page=ref.pdfPage||ref.pages?.[0];if(page)url.hash='page='+page;return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.documentNumber||source.title||source.id)}${page?' · PDF p'+page:''}${ref.section?' · '+esc(ref.section):''} ↗</a>`;}).join('');}
  async function loadData(){if(data)return;if(!pending)pending=fetch('./data/conventional-fire.json').then(response=>{if(!response.ok)throw Error('Could not load the conventional panel trainers.');return response.json();}).then(value=>{if(!list(value.profiles).length)throw Error('The panel trainer catalogue is empty.');data=value;}).catch(error=>{pending=null;throw error;});await pending;}
  async function loadProfile(id,stamp){
    const profile=profiles().find(item=>item.id===id);if(!profile)throw Error('This panel profile is not available.');
    if(profileId===id&&model)return true;closeSite();await flush();if(stamp!==renderToken||!visible)return false;
    const candidateModel=withSigmaOfflineDiagnostics(buildConventionalModel(data,id));let candidateState=createConventionalState(candidateModel,{scenarioId:'normal'}),candidateCompleted={},candidateHints=true,candidateLoaded=false,candidateError='',saved;
    try{saved=await db.setting(storeKey(id));candidateLoaded=true;}catch{candidateError='Saved progress could not be read. Retry before saving this panel.';}
    if(saved){candidateState=restoreConventionalState(candidateModel,saved.state||saved);candidateCompleted=saved.completed&&typeof saved.completed==='object'?clone(saved.completed):{};candidateHints=saved.hints!==false;}
    let sound;try{sound=await db.setting('keypad-hint-sound-v1');}catch{}
    if(stamp!==renderToken||!visible)return false;
    model=candidateModel;profileId=id;state=candidateState;completed=candidateCompleted;hints=candidateHints;faceZoom=saved?.faceZoom==='large'?'large':'fit';loaded=candidateLoaded;saveError=candidateError;run=null;sequenceIndex=0;
    demoZones=restoreDemoZones(saved?.demoZones);
    const policy=benchPolicyFor(id);
    benchSave=policy?{baseline:saved,conflict:false}:null;
    demoRows=policy?readConventionalBench(saved?.demoRows,model.zones.map(z=>z.id),policy,demoZones):[];
    demoZone=model.zones[0]?.id||'';demoMessage='';
    if(typeof sound==='boolean')feedback.setEnabled(sound);scenarioChoice=state.scenarioId||'normal';return true;
  }
  function status(){const el=app.querySelector('#conventional-save-status');if(el)el.textContent=preview?'Fictional sample · not saved':siteBench?'Fictional '+siteProfile().label+' practice site':benchSave?.conflict?'A newer practice save exists':saveError?'Not saved · '+saveError:saving?'Saving practice…':'Practice saved on this device';}
  function save(){
    if(!state||!model||siteBench||benchSave?.conflict)return queue;
    if(!loaded){status();return Promise.reject(Error(saveError));}
    const id=profileId,context=benchSave,payload=clone({version:1,profileId:id,state,completed,hints,faceZoom,...(context?{demoRows}:{demoZones})});
    saving++;status();
    const attempt=queue.catch(()=>{}).then(async()=>{
      if(context){
        if(context.conflict||JSON.stringify(payload)===JSON.stringify(context.baseline))return;
        if(db.compareAndSetSetting){
          if(!await db.compareAndSetSetting(storeKey(id),context.baseline,payload)){
            context.conflict=true;toast('A newer practice save exists. Reload saved practice before repeating changes.');
            if(isActive()&&benchSave===context)draw();
            return;
          }
        }else await db.setSetting(storeKey(id),payload);
        context.baseline=payload;
      }else await db.setSetting(storeKey(id),payload);
    });
    queue=attempt.then(()=>{saveError='';},error=>{saveError=error?.message||'Device storage is unavailable.';toast('Practice is still visible but was not saved. Use Retry save.');}).finally(()=>{saving--;if(visible)status();});
    return queue;
  }
  function persist(){save().catch(()=>{});}
  function cancelRun(){run=null;sequenceIndex=0;feedback.pause();}
  function isActive(){return visible&&model&&location.hash.startsWith('#fire-panel/'+profileId);}
  function advance(key,input){if(!run||run.done)return;if(state.lastAction?.ok===false)return;const current=step();if(!current)return;const expected=list(current.expectedKeys);let eligible=false;if(expected.length){if(key===expected[sequenceIndex]){sequenceIndex++;eligible=sequenceIndex===expected.length;}else if(key)sequenceIndex=0;}else if(input?.type==='cover'){eligible=typeof current.expectedCover==='boolean'&&current.expectedCover===input.open;}else if(input?.type==='delay-setting'&&current.expectedDelayMinutes!==undefined){eligible=current.expectedDelayMinutes===input.minutes;}else if(input?.type==='mode'){eligible=current.expectedMode===input.mode;}else if(input){const expectedInput=current.expectedInput||current.input||current.action?.input;eligible=expectedInput?Object.entries(expectedInput).every(([k,v])=>input[k]===v):current.expectedAction==='advance-test'&&input.type==='advance-test';}if(!eligible)return;const result=evaluateConventionalConditions(model,state,current.conditions||current.goal||{});if(result!==true&&result?.met!==true&&result?.ok!==true){sequenceIndex=0;return;}sequenceIndex=0;run.index++;feedback.step({runId:run.id,completed:run.index,total:lesson().steps.length});if(run.index>=lesson().steps.length){run.done=true;completed[run.lessonId]={at:new Date().toISOString(),withHints:hints};feedback.complete({runId:run.id});}}
  function mutate(reducer,key=null,input=null){if(!state)return;if(!loaded){toast('Retry reading saved progress before practising on this profile.');return;}state=reducer(state);advance(key,input);persist();draw();}
  function keyPress(key,heldMs=0){locatedControl='';if(siteBench&&!siteKeys.has(key))return;feedback.unlock();mutate(current=>pressConventionalKey(model,current,key,{heldMs}),key);}
  // The documented Sigma targets are known but the real MODE cycle order is
  // not verified. Stop at MODE instead of asking the learner to use a preset.
  const modeGuides=[
    {id:'t',title:'Walk test · Zone test',code:'t1'},
    {id:'d',title:'Disable or restore a zone',code:'d1'},
    {id:'db',title:'Disable or restore sounders',code:'db'},
    {id:'Ad',title:'Sounder delay',code:'Ad'}
  ];
  function modeHint(){
    if(state.writeEnabled)return {message:'Finish the current engineering operation before entering the user menu.'};
    if(!view().accessEnabled)return {key:'KEYSWITCH',message:'Turn the Enable Control key on.'};
    if(state.modeChooser||state.sigmaMode===run.menu.id)return {message:'Mode selection reached. Look for '+run.menu.code+
      (['t','d'].includes(run.menu.id)?' for zone 1':'')+'. The full MODE cycle is unverified, so this guide stops before selection.'};
    return {key:'MODE',message:'Press Mode to reach the documented target selection.'};
  }
  bindFireGuides(app,'.conventional-root[data-profile]',()=>({
    title:model.title||model.name,
    lessons:lessons().filter(l=>!l.steps.some(step=>step.expectedMode)),start:startLesson,
    menus:familyOf(model)==='sigma'?modeGuides:[],
    guide:id=>{cancelRun();locatedControl='';run={menu:modeGuides.find(n=>n.id===id)};hints=true;draw();},
    current:run?.menu?.title||run&&!run.done&&lesson()?.title,
    resume:()=>{hints=true;draw();}
  }));
  function startLesson(id){closeSite();if(!loaded){toast('Retry reading saved progress before starting a lesson.');return;}const selected=lessons().find(item=>item.id===id);if(!selected)return;state=loadConventionalScenario(model,state,selected.scenarioId||selected.scenario||'normal');run={id:uid(),lessonId:id,index:0,done:false};sequenceIndex=0;hints=true;section='panel';feedback.start(run.id);persist();if(location.hash!==href(profileId))location.hash=href(profileId);draw();}
  function sourceDetails(){return `<div class="conventional-card"><h2>What this trainer covers</h2><p>${esc(model.scope||model.description||'Operator controls on the named panel variant.')}</p><p>${esc(model.limitationsText||model.notice||'The training events and site are fictional. This does not connect to equipment or establish a procedure for another panel variant.')}</p><ul>${list(model.limitations||model.unsupported).map(item=>`<li>${esc(typeof item==='string'?item:item.text||item.label)}</li>`).join('')}</ul><p>Check the exact model and manual edition on site. A working simulation is not physical-panel verification.</p>${button('manuals','Panel manuals','secondary')}</div>${sources().map(source=>`<article class="conventional-card"><h3>${esc(source.title||source.documentNumber||source.id)}</h3><p>${esc([source.publisher,source.documentNumber,source.edition||source.revision].filter(Boolean).join(' · '))}</p><div class="conventional-refs">${refs([{sourceId:source.id}])}</div><details><summary>Source identification</summary><p>Document SHA-256: <code>${esc(source.sha256||'Not supplied')}</code></p><p>${esc(source.scope||'Use the cited pages for the implemented controls and their limits.')}</p></details></article>`).join('')}`;}
  function lessonCards(){return `<div class="conventional-section-head"><h2>Practise one operation.</h2><p>Starting a lesson opens a fresh fictional scenario. SHOW HINTS points to a control; you press it yourself.</p></div><div class="conventional-lessons">${lessons().map(item=>`<article class="conventional-card"><small>${completed[item.id]?'✓ Completed on this device':item.steps.length+' steps'}</small><h3>${esc(item.title)}</h3><p>${esc(item.summary||item.description||'')}</p>${button('lesson','SHOW HINTS','primary',`data-id="${esc(item.id)}"`)}<div class="conventional-refs">${refs(item.sourceRefs)}</div></article>`).join('')}</div>`;}
  function calloutCards(){return `<div class="conventional-section-head"><h2>Choose the call-out.</h2><p>Sigma CP is conventional: a zone can contain several detectors and call points. These tasks practise panel controls and clearly separate any simulated physical work.</p></div><div class="conventional-lessons sigma-callouts">${list(model.callOuts).map(item=>`<article class="conventional-card"><small>${completed[item.lessonId]?'✓ Practised on this device':'GUIDED CALL-OUT'}</small><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p>${item.scope?`<p class="small">${esc(item.scope)}</p>`:''}${button('callout','Start this task','primary',`data-id="${esc(item.id)}"`)}<div class="conventional-refs">${refs(item.sourceRefs)}</div></article>`).join('')}</div>`;}
  function calloutIntro(){return familyOf(model)==='sigma'&&!run&&list(model.callOuts).length?`<section class="sigma-callout-intro"><h2>What are you here to do?</h2><p>Disable a detector’s zone, add or replace a detector, test, or investigate a fault.</p><div class="conventional-inline">${list(model.callOuts).slice(0,2).map(item=>button('callout',esc(item.title),'secondary',`data-id="${esc(item.id)}"`)).join('')}<a class="primary" href="${href(profileId,'callouts')}">All call-out tasks</a></div></section>`:'';}
  function lessonActionMarkup(){const current=step();return run&&!run.done&&(current?.expectedInput||current?.input||current?.action||current?.expectedAction==='advance-test')?button('lesson-input',current.action?.label||current.inputLabel||(current.expectedAction==='advance-test'?'Advance fictional test cycle':'Apply this fictional input'),'secondary'):'';}
  function coachMarkup(){if(run?.menu)return '';const current=step(),next=hint();if(!run)return `<section class="conventional-card conventional-coach"><h2>Try the documented controls.</h2><p>Use a fictional scenario, or follow a guided task with the next button highlighted.</p><a class="primary" href="${href(profileId,'learn')}">Choose a lesson</a><p class="small">Hold a highlighted control for the stated time. The training inputs below are separate from the real panel buttons.</p></section>`;const active=lesson();return `<section class="conventional-card conventional-coach" aria-label="Current lesson"><small>${run.done?'LESSON COMPLETE':'SHOW HINTS · '+(run.index+1)+' / '+active.steps.length}</small><h2>${esc(active.title)}</h2><progress max="${active.steps.length}" value="${Math.min(run.index,active.steps.length)}"></progress><p id="conventional-next-cue" role="status">${esc(run.done?(active.completionText||'You completed the recorded controls and final checks for this fictional scenario.'):(next?.message||next?.instruction||current?.instruction||''))}</p>${!run.done&&current?.holdMs?`<p class="conventional-hold-note">Press and hold the highlighted control for ${current.holdMs/1000} seconds.</p>`:''}${familyOf(model)!=='sigma'?lessonActionMarkup():''}<div class="conventional-inline">${button('hints',hints?'Hints on':'SHOW HINTS','secondary')}${button('restart','Restart lesson','subtle')}${button('stop','Finish lesson','subtle')}</div><div class="conventional-refs">${refs(current?.sourceRefs||active.sourceRefs)}</div></section>`;}
  function scenariosMarkup(v){return `<details class="conventional-card conventional-scenarios"><summary>FINDR scenario controls · fictional site</summary><p>These controls create training conditions. They are not buttons on the panel.</p><label>Starting scenario<select id="conventional-scenario">${list(model.scenarios).map(item=>`<option value="${esc(item.id)}" ${item.id===scenarioChoice?'selected':''}>${esc(item.title||item.label||item.id)}</option>`).join('')}</select></label>${button('scenario','Load fresh scenario','secondary')}<div class="conventional-inputs">${list(v.zones).map((zone,index)=>`<label>Zone ${esc(zone.number||index+1)} fictional input<select data-conventional-input="${esc(zone.id||'Z'+(index+1))}">${[['normal','Normal'],['alarm',familyOf(model)==='sigma'?'Detector fire input':'Fire input'],...(familyOf(model)==='sigma'?[['call-point','Call point fire input']]:[]),['fault','Zone fault (unspecified)'],...(familyOf(model)==='cfp'?[['open','Open-circuit fault'],['short','Short-circuit fault']]:[])].map(([value,label])=>`<option value="${value}" ${(familyOf(model)==='sigma'&&zone.input==='alarm'&&state.inputs?.[zone.id]?.alarmKind==='call-point'?'call-point':zone.input==='fault'&&state.inputs?.[zone.id]?.faultType||zone.input||'normal')===value?'selected':''}>${label}</option>`).join('')}</select></label>`).join('')}</div>${familyOf(model)==='cfp'?`<div class="cfp-diagnostic-inputs"><p>Documented diagnostic sources · fictional inputs</p>${[['watchdog','Watchdog'],['site-memory','Site memory'],['pll','PLL']].map(([id,label])=>`<label>${label}<select data-conventional-diagnostic="system" data-fault="${id}"><option value="normal">Normal source</option><option value="active" ${state.diagnostics?.systemInputs?.includes(id)?'selected':''}>Fault source active</option></select></label>`).join('')}${Array.from({length:8},(_,index)=>index+1).map(number=>`<label>Repeater ${number}<select data-conventional-diagnostic="repeater" data-repeater="${number}"><option value="normal">Normal source</option><option value="active" ${state.diagnostics?.repeaters?.includes(number)?'selected':''}>Fault source active</option></select></label>`).join('')}</div>`:''}${familyOf(model)==='sigma'?`<div class="sigma-diagnostic-inputs"><p>Named internal fault sources · fictional inputs</p>${sigmaFaultLabels.map(([id,label])=>`<label>${label}<select data-sigma-diagnostic="${id}"><option value="normal">Normal source</option><option value="active" ${state.sigmaDiagnostics?.active?.includes(id)?'selected':''}>Fault source active</option></select></label>`).join('')}</div>${button('tick','Advance fictional test cycle','secondary')}`:''}<p class="small">The simulated test cycle uses a training-time step. It does not assert the exact timing of a real installation.</p></details>`;}
  function engineeringMarkup(v){if(familyOf(model)==='sigma')return sigmaEngineeringMarkup(v);const e=v.engineering||{},definition=list(model.engineering?.functions).find(f=>f.id===e.functionId),selection=e.selection;return `<section class="cfp-engineering-card" id="cfp-engineering-status" aria-label="CFP access and engineering status"><small>ACCESS LEVEL ${esc(v.accessLevel||1)} · ${v.coverOpen?'COVER REMOVED':'COVER FITTED'}</small><h3>${e.active?esc(definition?.label||e.label||e.functionId):v.coverOpen?'Internal controls':'Panel controls'}</h3><p class="cfp-engineering-live">${e.active?'Access level 3 is active. Exit access mode leaves programming.':v.coverOpen?'Press the exposed Access Level Three Functions button (SW8) to enter programming.':'Remove the simulated cover to reach the documented main control PCB.'}</p>${definition?`<p>${esc(definition.scope||'')}</p>`:''}${definition?.warning?`<p class="notice">${esc(definition.warning)}</p>`:''}${selection?`<p><strong>Selected: ${esc(selection.option)}</strong> · staged ${selection.draftEnabled?'on':'off'} · confirmed ${selection.committedEnabled?'on':'off'}</p><small>Next Option confirms this selection. The trainer retains confirmed choices; exit/wrap draft handling is a conservative training policy.</small>`:''}${e.kind==='diagnostic'||definition?.kind==='diagnostic'?'<p>Diagnostic indications are read-only. Create or clear a fictional source under FINDR scenario controls.</p>':''}${v.coverOpen?`<label>VR1 · Delay minutes<select id="conventional-delay-minutes" class="${step()?.expectedDelayMinutes!==undefined?'conventional-key-hint':''}" aria-label="VR1 delay minutes">${Array.from({length:10},(_,index)=>index+1).map(value=>`<option value="${value}" ${value===v.settings?.delayMinutes?'selected':''}>${value} minute${value===1?'':'s'}</option>`).join('')}</select></label><small>VR1 sets the shared delay period. It does not by itself assign a delayed zone or output.</small>`:''}${v.walkTestActive?'<p>Fictional walk test running. Time controls below demonstrate its approximate cadence.</p>':v.walkTestSuspended?'<p>Configured test mode is suspended while programming or a normal fire condition is active.</p>':''}${v.delayPending?'<p>Fictional output delay running. The time controls advance simulation time only.</p>':''}<div class="cfp-time-controls"><span>Simulation time: ${esc(v.simulationSeconds||0)}s</span>${[1,5,60].map(seconds=>button('advance-time','+'+seconds+'s','secondary'+(step()?.expectedInput?.type==='advance-time'&&step().expectedInput.seconds===seconds?' conventional-key-hint':''),`data-seconds="${seconds}"`)).join('')}</div><small>These time controls belong to FINDR, not the physical panel.</small></section>`;}
  function sigmaEngineeringMarkup(v){const e=v.engineering||{},codes=list(model.engineering?.configurationCodes),code=e.code??state.engineering?.code,option=e.option||codes.find(item=>item.code===code),configured=list(state.sigmaConfig?.codes),diagnostics=v.sigmaDiagnostics||{};return `<section class="sigma-engineering-card" aria-label="Sigma access and engineering status"><small>ACCESS LEVEL ${esc(v.accessLevel||1)} · ${v.coverOpen?'COVER OPEN':'COVER CLOSED'}</small><h3>${e.active?'Level 3 · configuration':'Write Enable is off'}</h3><p>${e.active?'Write Enable is ON; the documented warning is three buzzer pips. MODE adds 10; SELECT adds 1. ENTER sets the displayed supported option. A flashing units dot identifies an option that is set.':v.coverOpen?'Use Write Enable at the exposed panel-plate aperture to enter level 3.':'Open the simulated cover to reach Write Enable.'}</p>${e.active&&!v.coverOpen?'<p class="notice">Write Enable remains ON under the closed cover. Reopen it to turn the switch OFF.</p>':''}${e.active?`<div class="sigma-configuration-current"><strong>${esc(code||'—')} · ${esc(option?.label||'No documented option selected')}</strong><p>${configured.includes(code)?'Option set · flashing units dot':'Option not set'}</p>${option?.scope?`<p>${esc(option.scope)}</p>`:''}${option?.warning?`<p class="notice">${esc(option.warning)}</p>`:''}${option?.status==='reference-only'?'<p class="notice">Reference only for this training profile. ENTER does not apply this option.</p>':''}<div class="conventional-refs">${refs(option?.sourceRefs)}</div></div><details class="sigma-code-reference" ${step()?.expectedInput?.type==='sigma-configuration-target'?'open':''}><summary>Find a code / training starting point</summary><p>This FINDR chooser positions the display. It is not a panel button sequence; the manual does not establish every starting code, wrap or letter-bank route.</p><label>Documented code<select id="sigma-configuration-code" class="${step()?.expectedInput?.type==='sigma-configuration-target'?'conventional-key-hint':''}" aria-label="Sigma configuration code training starting point"><option value="">Choose a documented code</option>${codes.map(item=>`<option value="${esc(item.code)}" ${item.code===code?'selected':''}>${esc(item.code+' · '+item.label+(item.status==='reference-only'?' · reference only':''))}</option>`).join('')}</select></label></details><details class="sigma-code-reference"><summary>Review configured options (${configured.length})</summary><div class="sigma-code-list">${configured.map(item=>`<span>${esc(item)}</span>`).join('')}</div><p>ENTER sets an option. A second press does not invent an undocumented clear operation. The control below restores this fictional configuration only.</p>${button('sigma-training-reset','Restore training configuration','secondary')}</details>`:''}${v.coverOpen?`<details class="sigma-diagnostic-tools" ${step()?.expectedKeys?.includes('WATCHDOG_RESET')||step()?.expectedInput?.type==='sigma-diagnostic'?'open':''}><summary>Internal fault references</summary><p>These named controls and indicators are documented on page 19. Their physical positions are not mapped onto the aperture figure.</p><div class="sigma-diagnostic-readings">${sigmaFaultLabels.map(([id,label])=>`<span class="${diagnostics.indicators?.some?.(entry=>entry.id===id&&entry.on)?'on':''}">${label}: ${diagnostics.indicators?.some?.(entry=>entry.id===id&&entry.on)?'indicated':'not indicated'}</span>`).join('')}</div>${button('key','Watchdog reset · named training control','conventional-key'+(step()?.expectedKeys?.includes('WATCHDOG_RESET')?' conventional-key-hint':''),'data-key="WATCHDOG_RESET"')}<p>Processor reset remains a manual reference; no undocumented reset behaviour is simulated.</p><div class="conventional-refs">${refs([{sourceId:'sigma-main-25',pdfPage:19,section:'Watchdog reset and internal indications'}])}</div></details>`:''}${v.delayPending?`<p>Fictional sounder delay running. Advance training time:</p><div class="conventional-inline">${[1,30,60].map(seconds=>button('advance-time','+'+seconds+'s','secondary',`data-seconds="${seconds}"`)).join('')}</div>`:''}${e.active?'<p class="small">The training display starts at 00. This does not claim the power-on code of a physical panel.</p>':''}</section>`;}
  function modeChooserMarkup(v){return v.modeChooser&&!run?.menu?`<section class="conventional-mode-helper" aria-label="FINDR mode starting point"><strong>FINDR training starting point</strong><p>The manual identifies these mode targets; the exact MODE cycling order is not verified. Choose a target here, then practise the documented Select and Enter controls.</p><div class="conventional-inline">${list(v.modeTargets).map(mode=>button('mode',esc(mode),'secondary',`data-mode="${esc(mode)}"`)).join('')}</div></section>`:'';}
  function multiBenchMarkup(open,policy){
    const points=demoRows.filter(d=>d.zone===demoZone),detectors=points.filter(d=>d.type!=='call-point').length;
    const ready=loaded&&!benchSave?.conflict&&(!run||run.done);
    const title=type=>({smoke:'Smoke detector',heat:'Heat detector','call-point':'Manual call point'})[type];
    const add=(type,count)=>button('bench-fit', 'Add '+title(type).toLowerCase(),'secondary',`data-type="${type}" ${ready&&points.length<policy.maxTotal&&count?'':'disabled'}`);
    const labels=z=>'Zone '+(z.number||model.zones.indexOf(z)+1);
    return `<details class="conventional-card conventional-scenarios conventional-demo-devices" ${open?'open':''}><summary>Demo devices</summary>
      <p>These are FINDR bench labels. The panel reports the circuit as a zone, not an individual device address.</p>
      ${benchSave?.conflict?'<p role="status">A newer practice save exists. These changes were not saved.</p>'+button('reload-bench-save','Reload saved practice'):''}
      <label for="conventional-demo-zone">Demo detector zone</label> <select id="conventional-demo-zone">${model.zones.map(z=>`<option value="${esc(z.id)}" ${z.id===demoZone?'selected':''}>${esc(labels(z))}</option>`).join('')}</select>
      <p>${esc(labels(model.zones.find(z=>z.id===demoZone)))} · ${policy===sigmaBenchPolicy?'':detectors+' / '+policy.maxDetectors+' detectors · '}${points.length} / ${policy.maxTotal} combined</p>
      <div class="conventional-inline">${add('smoke',detectors<policy.maxDetectors)}${add('heat',detectors<policy.maxDetectors)}${add('call-point',true)}${button('bench-clear','Clear demo zone input','secondary',ready&&state.inputs[demoZone]?.alarm?'':'disabled')}</div>
      <p role="status">${esc(demoMessage)}</p>
      ${points.length?`<ul aria-label="Fitted demo devices">${points.map(d=>`<li><strong>${esc(labels(model.zones.find(z=>z.id===d.zone)))} · Device ${d.number}</strong> · ${title(d.type)}
        ${button('bench-trigger','Trigger Device '+d.number,'secondary',`data-unit="${d.number}" ${ready?'':'disabled'}`)}
        ${button('bench-remove','Remove Device '+d.number,'secondary',`data-unit="${d.number}" ${ready?'':'disabled'}`)}</li>`).join('')}</ul>`:'<p>No extra demo devices fitted in this zone.</p>'}
      <p>Fictional bench only. Do not use this count to design or certify a site.</p>
      ${policy===sigmaBenchPolicy?'<p>Detector-only examples follow the Series 65 compatibility table; other device families can have lower limits.</p><div class="conventional-refs">'+refs([{sourceId:'sigma-main-25',pdfPage:5},{sourceId:'sigma-main-25',pdfPage:6}])+'</div>':''}
      </details>`;
  }
  function demoDevicesMarkup(open){
    const policy=benchPolicyFor(profileId);if(policy)return multiBenchMarkup(open,policy);
    const present=demoZones.includes(demoZone);
    const label=z=>'Zone '+(z.number||model.zones.indexOf(z)+1);
    return `<details class="conventional-card conventional-scenarios conventional-demo-devices" ${open?'open':''}><summary>Demo devices</summary><p>Add or remove a practice detector by zone. This only changes FINDR’s fictional equipment list. The panel still works by zone and does not enrol individual devices.</p><label for="conventional-demo-zone">Demo detector zone</label><select id="conventional-demo-zone">${model.zones.map(z=>`<option value="${esc(z.id)}" ${z.id===demoZone?'selected':''}>${esc(label(z))}${demoZones.includes(z.id)?' · detector fitted':''}</option>`).join('')}</select><div class="conventional-inline">${button('demo-add','Add demo device','secondary',present?'disabled':'')}${button('demo-remove','Remove demo device','secondary',present?'':'disabled')}</div><p role="status">${esc(demoMessage)}</p>${demoZones.length?`<ul aria-label="Fitted demo devices">${model.zones.filter(z=>demoZones.includes(z.id)).map(z=>`<li>${esc(label(z))} · Demo smoke detector</li>`).join('')}</ul>`:'<p>No extra demo detectors fitted.</p>'}</details>`;
  }
  function readSite(spec){
    try{const raw=localStorage.getItem(spec.key);if(raw!==null)return spec.sanitize(JSON.parse(raw));}
    catch{ /* The simulation stays usable if browser storage is unavailable. */ }
    return spec.sanitize(siteMemory.get(spec.key));
  }
  function replaySite(spec,value){
    return spec.inputs(value).reduce((snapshot,input)=>setConventionalInput(model,snapshot,spec.panelInput(input)),createConventionalState(model));
  }
  function closeSite(){
    if(!siteBench)return;
    cancelRun();pressed=null;lastPhysical=null;
    ({model,state,run,sequenceIndex}=siteBench);siteBench=null;
  }
  function focusSite(action,value){
    const items=[...app.querySelectorAll('[data-conventional-action="'+action+'"]')];
    (items.find(item=>value&&item.dataset.value?.split('-')[0]===value.split('-')[0])||items[0])?.focus({preventScroll:true});
  }
  function openSite(){
    const spec=siteProfile();
    if(!spec||siteBench||siteBusy||!loaded||!virtualSiteFor(location,'main')&&(run&&!run.done))return;
    siteBench={model,state,run,sequenceIndex};cancelRun();pressed=null;lastPhysical=null;
    model=spec.model(model);
    const stored=readSite(spec);siteMemory.set(spec.key,stored);state=replaySite(spec,stored);
    draw();focusSite('site-input');
  }
  async function changeSite(input){
    const spec=siteProfile();
    if(!siteBench||siteBusy||!spec?.accepts(input))return;
    siteBusy=true;
    const apply=()=>{
      if(!siteBench||spec!==siteProfile())return;
      const current=readSite(spec),next=spec.record(current,input);
      if(JSON.stringify(current)!==JSON.stringify(siteMemory.get(spec.key)))state=replaySite(spec,current);
      if(JSON.stringify(current)===JSON.stringify(next)){siteMemory.set(spec.key,current);return;}
      state=setConventionalInput(model,state,spec.panelInput(input));
      siteMemory.set(spec.key,next);
      try{localStorage.setItem(spec.key,JSON.stringify(next));}
      catch{toast('Could not save '+spec.label+' practice history. It remains visible in this tab.');}
    };
    try{if(navigator.locks?.request)await navigator.locks.request(spec.key,apply);else apply();}
    catch{toast('Could not update the '+spec.label+' practice site. Try again.');}
    finally{siteBusy=false;}
    if(siteBench&&spec===siteProfile()){draw();focusSite('site-input',input);}
  }
  globalThis.addEventListener?.('storage',event=>{
    const spec=siteProfile();
    if(!spec||event.key!==spec.key||!siteBench||siteBusy)return;
    const stored=readSite(spec);siteMemory.set(spec.key,stored);state=replaySite(spec,stored);draw();
  });
  function hallMarkup(){
    if(profileId!=='c-tec-cfp-standard'||!siteBench&&!virtualSiteFor(location,'main'))return '';
    const start='<section class="conventional-card" aria-label="Hall practice site"><div class="eyebrow">VIRTUAL SITES</div>';
    if(!siteBench)return start+'<h2>Trace a zone fault in the Hall.</h2><p>Practise on a separate conventional site without changing your training bench.</p>'+button('site-open','Open Hall practice site','secondary',!loaded?'disabled':'')+'</section>';
    const active=state.inputs[cfpHall.zone].fault;
    const events=hallTransitions(siteMemory.get(cfpHallStorageKey)).slice(-8).reverse().map(item=>'<li>Zone 4 · Main Hall · '+(item==='fault'?'Simulated circuit fault':'Simulated circuit restored')+'</li>').join('');
    return start+'<h2>FINDR Hall</h2><p role="status">Zone 4 · Main Hall · '+(active?'Circuit fault':'Normal')+'</p>'+
      '<p>Use the fascia indicators, Silence Buzzer and Reset. Reset does not repair a fault that is still present. Other panel functions stay in the training bench.</p><div class="conventional-inline">'+
      button('site-input',active?'Restore Hall circuit':'Simulate Hall circuit fault','secondary','data-value="'+(active?'normal':'fault')+'" '+(siteBusy?'disabled':''))+button('site-close','Back to training bench')+'</div>'+
      '<details><summary>FINDR practice history</summary><p>Recorded by this exercise, not by the CFP panel.</p>'+(events?'<ol>'+events+'</ol>':'<p>No practice events yet.</p>')+'</details>'+
      '<div class="conventional-refs">'+refs([{sourceId:'cfp-user-rev2',pdfPage:8},{sourceId:'cfp-user-rev2',pdfPage:9}])+'</div></section>';
  }
  function annexMarkup(){
    if(profileId!=='kentec-sigma-cp'||!siteBench&&!virtualSiteFor(location,'main'))return '';
    const start='<section class="conventional-card" aria-label="Annex practice site"><div class="eyebrow">VIRTUAL SITES</div>';
    if(!siteBench)return start+'<h2>Tell two faults apart at the Annex.</h2><p>Practise distinguishing a detection zone from a sounder circuit.</p>'+button('site-open','Open Annex practice site','secondary',!loaded?'disabled':'')+'</section>';
    const zone=state.inputs[sigmaAnnex.detectionZone].fault;
    const sounder=state.sigmaDiagnostics.active.includes(sigmaAnnex.sounderCircuit);
    const actions=annexSnapshot(siteMemory.get(sigmaAnnexStorageKey)).events;
    const labels={'zone-on':'Zone 2 · Reception circuit fault','zone-off':'Zone 2 · Reception circuit restored','sounder-on':'Sounder circuit 1 · Fault','sounder-off':'Sounder circuit 1 · Restored'};
    const show=(name,status,active,inactive)=>button('site-input',name,'secondary','data-value="'+(status?active:inactive)+'" '+(siteBusy?'disabled':''));
    const events=actions.slice(-8).reverse().map(input=>'<li>'+labels[input]+'</li>').join('');
    return start+'<h2>FINDR Annex</h2><p role="status">Zone 2 · Reception: '+(zone?'Fault':'Normal')+' | Sounder circuit 1: '+(sounder?'Fault':'Normal')+'</p>'+
      '<p>Check the zone and Sounder Fault indicators on the simulated fascia. Restore each circuit separately.</p><div class="conventional-inline">'+
      show(zone?'Restore Reception circuit':'Simulate Reception zone fault',zone,'zone-off','zone-on')+
      show(sounder?'Restore Sounder circuit 1':'Simulate Sounder circuit 1 fault',sounder,'sounder-off','sounder-on')+
      button('site-close','Back to training bench')+'</div><details><summary>FINDR practice history</summary><p>Recorded by this exercise, not by the panel.</p>'+
      (events?'<ol>'+events+'</ol>':'<p>No practice events yet.</p>')+'</details><div class="conventional-refs">'+refs([{sourceId:'sigma-main-25',pdfPage:9},{sourceId:'sigma-main-25',pdfPage:15}])+'</div></section>';
  }
  // Map-only snapshot, isolated from the training bench and its save queue.
  let preview=null;
  const faultExamples=['zone-fault','sounder-fault','power-fault'];
  const lampExamples=['normal','zone-fault','fire-zone-1'];
  function showIndication(id,example){
    const samples=indicatorSamples[profileId],operations=conventionalOperations[profileId];
    if(!samples||!Object.hasOwn(samples,id)&&!Object.hasOwn(operations||{},id))return false;
    const operation=Object.hasOwn(operations||{},id)?operations[id]:null;
    const lampKey=['TOGGLE','LAMP_TEST'].includes(operation)?operation:null;
    const scenarioId=lampKey?(lampExamples.includes(example)?example:'normal'):
      operation==='BUZZER'?(faultExamples.includes(example)?example:'zone-fault'):
      operation==='ALARM'?'fire-zone-1':operation?'normal':samples[id];
    let sample=createConventionalIndicatorSample(model,scenarioId);
    if(lampKey==='TOGGLE'||operation==='ZONE_TEST')sample=pressConventionalKey(model,sample,'KEYSWITCH');
    // The manual names t but does not specify the full Sigma MODE cycle.
    if(operation==='ZONE_TEST')sample=selectConventionalMode(model,sample,'t');
    if(id==='indications-buzzer-silenced')sample=pressConventionalKey(model,sample,'BUZZER');
    preview={id,operation,lampKey,scenarioId,sample};
    section='indication';
    draw();
    return true;
  }

  // Every panel action passes through the same reducer as free practice.
  // Only these disposable exercises limit the set of usable fascia keys.
  function previewKeys(v){
    const {operation,lampKey,sample}=preview;
    if(lampKey)return [lampKey];
    if(operation==='ACCESS')return ['KEYSWITCH'];
    if(operation==='ALARM')return ['KEYSWITCH',...(v.buzzerActive?['BUZZER']:[]),
      ...(v.accessEnabled&&v.status.fire?['SOUNDERS','RESET']:[])];
    if(operation==='ZONE_TEST')return sample.fireZones.length?[]:['SELECT','ENTER'];
    return v.buzzerActive?['BUZZER']:[];
  }

  function exerciseMarkup(v){
    const {sample,operation}=preview;
    if(operation==='ACCESS')return {
      title:'Access key',hint:'KEYSWITCH',feature:'access',
      status:'Level '+v.accessLevel+' · Controls '+(v.accessEnabled?'enabled':'locked'),
      note:'Turn the simulated key and watch the access level change. Turn it back to finish.'
    };
    if(operation==='ALARM'){
      const zones=v.zones.slice(0,2),responding=zones.some(z=>z.input==='alarm');
      const controls=zones.map((z,i)=>button('preview-input',(z.input==='alarm'?'Restore':'Trigger')+' Z'+(i+1)+' detector',
        'secondary','data-zone="'+esc(z.id)+'"')).join('');
      const note=!v.status.fire?'Panel clear. Trigger a demo detector to practise again.':
        !v.accessEnabled?'The local buzzer and alarm sounders are separate. Turn the practice key to try the other controls.':
        responding?'An active input can bring the alarm back after reset. Try a second zone and compare the lamps.':
        'All detector inputs are clear. The panel still shows the latched fire until reset.';
      const lamps=zones.map((z,i)=>'Z'+(i+1)+' '+(z.fireState==='on'?'steady':z.fireState)+' ('+(z.input==='alarm'?'triggered':'clear')+')');
      const outputs=familyOf(model)==='cfp'?[['Remote',v.outputs.remote],['Auxiliary',v.outputs.auxiliary]]:
        [['Fire relay',v.outputs.fireRelay],['Local fire relay',v.outputs.localFireRelay]];
      return {title:'Alarm and reset',feature:'alarm',controls,note,
        hint:!v.accessEnabled?'KEYSWITCH':v.soundersActive?'SOUNDERS':!responding&&v.status.fire?'RESET':null,
        status:'Level '+v.accessLevel+' · Buzzer '+(v.buzzerActive?'active':'quiet')+' · Sounders '+(v.soundersActive?'active':'quiet'),
        detail:lamps.join(' · ')+'<br>'+outputs.map(([name,on])=>name+' '+(on?'on':'off')).join(' · ')};
    }
    if(operation==='ZONE_TEST'){
      const selected=sample.sigmaZone,active=sample.testZones.includes(selected),alarm=sample.inputs[selected].alarm;
      const pending=sample.fireZones.includes(selected);
      return {title:'Zone test',feature:'zone-test',hint:pending?null:'ENTER',
        status:'Test zones · '+(sample.testZones.join(', ')||'None')+' · Selected '+selected+(alarm?' · Detector active':pending?' · Awaiting auto reset':''),
        controls:!active?'':pending&&!alarm?button('preview-test-reset','Advance to automatic reset'):
          button('preview-input',(alarm?'Restore ':'Trigger ')+selected+' detector','secondary','data-zone="'+esc(selected)+'"'),
        note:pending?'Restore the fictional detector, then advance the simulated reset. The selected zone stays in test.':
          'This exercise starts at the documented t display. Select moves between zones. Enter toggles the test on the selected zone.'};
    }
    return null;
  }

  function indicationMarkup(){
    const {id,sample,operation,lampKey}=preview,v=conventionalView(model,sample);
    const lamp=v.leds.find(l=>l.id===id.slice('indications-'.length));
    const active=v.leds.filter(l=>l.state!=='off').map(l=>esc(l.label)+' ('+esc(l.state)+')');
    const allowed=previewKeys(v),exercise=exerciseMarkup(v);
    const keys=v.keys.map(k=>({...k,enabled:allowed.includes(k.id)}));
    const face=conventionalPanelFace(model,{...v,keys},{frontOnly:true,zoom:faceZoom,hintKey:exercise?exercise.hint:allowed[0]});
    const title=exercise?.title||(lampKey?'Lamp test':operation?'Fault response':lamp.label);
    const choices=operation==='BUZZER'?faultExamples:lampKey?lampExamples:[];
    const controls=exercise?.controls||choices.map(fault=>
      button('preview-fault',fault==='fire-zone-1'?'Zone 1 fire':fault.replace('-',' '),'secondary','data-fault="'+fault+'" aria-pressed="'+(preview.scenarioId===fault)+'"')).join('');
    const status=exercise?.status||(sample.lampTest?'Lamp test active · All lamps on · Buzzer active':
      (lampKey?'Lamp test ready · ':'')+active.join(' · ')+' · Buzzer '+(v.buzzerActive?'active':'quiet'));
    const note=exercise?.note||(id==='indications-repeater-fault'?'The fictional repeater has a communication fault. The Repeater Fault and General Fault lamps keep flashing when you mute the buzzer.':
      lampKey?'Choose a starting condition. Hold the highlighted key to light the indicators. Release to return to that condition.':
      v.buzzerActive?'Mute the local buzzer to see which indications remain.':'Compare the lit indicators on this fictional panel.');
    const evidence=exercise?model.features.find(f=>f.id===exercise.feature):lamp||v.keys.find(k=>k.id===operation);
    return `<section class="conventional-card" data-indication="${esc(id)}" data-enabled="${allowed.join(' ')}">
      <h2>${esc(title)} · fictional panel</h2>
      <p role="status">${status}${exercise?.detail?'<br>'+exercise.detail:''}</p>
      <div class="conventional-inline">${controls}${button('preview-reset','Replay sample')}<a class="secondary" href="#menus/${profileId}/${id}">Back to map</a></div>
      <p id="conventional-next-cue">${esc(note)} Your practice panel is unchanged.</p>
      ${face}${exercise&&v.lastAction?.kind==='key'?'<p>'+esc(v.message)+'</p>':''}<div class="conventional-refs">${refs(evidence?.sourceRefs)}</div></section>`;
  }
  function startPreviewLamp(event){
    if(!preview?.lampKey||preview.held||!isActive()||event.repeat)return;
    const target=event.target.closest?.('[data-conventional-action="key"]');
    if(!target||target.disabled||target.dataset.key!==preview.lampKey)return;
    if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
    event.preventDefault();
    preview.held={pointer:event.pointerId,key:event.key};
    preview.sample=pressConventionalKey(model,preview.sample,preview.lampKey);
    draw();
  }
  function endPreviewLamp(event){
    const held=preview?.held;
    if(!held||!isActive())return;
    if(event.type.startsWith('pointer')&&event.pointerId!==held.pointer)return;
    if(event.type==='keyup'&&event.key!==held.key)return;
    preview.held=null;
    preview.sample=releaseConventionalKey(model,preview.sample,preview.lampKey);
    draw();
  }
  app.addEventListener('pointerdown',startPreviewLamp);
  app.addEventListener('keydown',startPreviewLamp);
  for(const type of ['pointerup','pointercancel','keyup'])document.addEventListener(type,endPreviewLamp);
  globalThis.addEventListener?.('blur',endPreviewLamp);
  document.addEventListener('visibilitychange',event=>{if(document.hidden)endPreviewLamp(event);});
  // Point to a control without pushing it or starting a lesson.
  let locatedControl='';
  function panelMarkup(demoOpen){const raw=view(),v=siteBench?{...raw,keys:raw.keys.map(key=>({...key,enabled:key.enabled&&siteKeys.has(key.id)}))}:raw,next=hint(),statusText=v.message||state.message||v.status?.message||'Use the documented indicators and controls.';return `${hallMarkup()}${annexMarkup()}${siteBench?'':calloutIntro()}<div class="conventional-workspace${familyOf(model)==='sigma'?' sigma-workspace':''}"><div class="conventional-console"><div class="conventional-panel-toolbar"><span>Fictional training panel</span>${button('sound',feedback.isEnabled()?'Sound on':'Sound off','subtle')}</div>${run?.menu?`<div class="conventional-mobile-cue" role="status"><small>${esc(run.menu.title)}</small><p>${esc(next.message)}</p>${button('stop','End hints','secondary')}</div>`:run&&!run.done?`<div class="conventional-mobile-cue"><small>STEP ${run.index+1} / ${lesson().steps.length}</small><p>${esc(next?.message||step()?.instruction||'')}</p>${familyOf(model)==='sigma'?lessonActionMarkup():''}</div>`:''}${conventionalPanelFace(model,v,{hintKey:locatedControl||next?.key||next?.nextKey,holdMs:next?.holdMs||step()?.holdMs,zoom:faceZoom,frontOnly:Boolean(siteBench),hintCover:step()?.expectedCover,hintInput:step()?.expectedDelayMinutes!==undefined?{type:'delay-setting'}:step()?.expectedInput})}${siteBench?'':register(nativeDirectory(profileId,model,state,demoRows))}${siteBench?'':demoDevicesMarkup(demoOpen)}<div class="conventional-simulation-status"><strong>FINDR simulation status</strong><p role="status">${esc(statusText)}</p><div class="conventional-refs">${refs(v.sourceRefs||model.sourceRefs)}</div></div>${siteBench?'':engineeringMarkup(v)+modeChooserMarkup(v)+scenariosMarkup(v)}</div><aside>${siteBench?'':coachMarkup()}<section class="conventional-card"><h3>Source and scope</h3><p>${esc(model.scope||'Operator controls for this exact training profile.')}</p><div class="conventional-inline">${button('manuals','Panel manuals','secondary')}${sources().some(source=>source.catalogueHashVerified===false)?'<small>Check the saved/downloaded edition against the checked source.</small>':''}<a class="subtle" href="${href(profileId,'sources')}">Verified controls &amp; limits</a></div></section></aside></div>`;}
  function draw(){if(!isActive())return;const oldViewport=app.querySelector('.cfp-viewport, .sigma-viewport'),oldScroll=oldViewport?.scrollLeft||0,hadLarge=(oldViewport?.classList?.contains('cfp-zoom-large')||oldViewport?.classList?.contains('sigma-zoom-large')),focusKey=document.activeElement?.dataset?.key,demoOpen=app.querySelector('.conventional-demo-devices')?.open===true&&app.querySelector('.conventional-root')?.dataset?.profile===profileId;app.innerHTML=`<section class="conventional-root" data-profile="${esc(profileId)}"><div class="conventional-top"><a class="back" href="#emulator">← Emulators</a><span id="conventional-save-status" role="status"></span>${saveError&&!siteBench?button('retry-save','Retry save','secondary'):''}</div><header class="conventional-heading"><div><div class="eyebrow">FINDR / CONVENTIONAL FIRE TRAINING</div><h1>${esc(model.title||model.name)}</h1><p>${esc(model.subtitle||model.scope||'Documented operator controls on a fictional site.')}</p></div><span class="conventional-badge">SIMULATION ONLY</span></header><nav class="conventional-tabs" aria-label="Trainer sections">${[['panel','Panel'],...(familyOf(model)==='sigma'?[['callouts','Call-outs']]:[]),['learn','Learn'],['sources','Sources & scope']].map(([id,label])=>`<a href="${href(profileId,id==='panel'?'':id)}" ${section===id?'aria-current="page"':''}>${label}</a>`).join('')}<small>${Object.keys(completed).filter(id=>lessons().some(item=>item.id===id)).length} / ${lessons().length} lessons completed</small></nav>${helpBar(profileId,{quick:section==='panel'&&!preview&&!siteBench,trainerScope:model.scope})}${preview?indicationMarkup():section==='learn'?lessonCards():section==='callouts'?calloutCards():section==='sources'?sourceDetails():panelMarkup(demoOpen)}</section>`;status();
    if(preview)for(const key of app.querySelectorAll('[data-indication] [data-key]')){
      key.disabled=!key.closest('[data-indication]').dataset.enabled.split(' ').includes(key.dataset.key);
    }
    if(faceZoom==='large'){const viewport=app.querySelector('.cfp-viewport, .sigma-viewport'),target=viewport?.querySelector('.conventional-key-hint')||(!hadLarge?viewport?.querySelector('[data-key]'):null);if(viewport){viewport.scrollLeft=oldScroll;if(target){const box=target.getBoundingClientRect(),frame=viewport.getBoundingClientRect();if(box.left<frame.left||box.right>frame.right)viewport.scrollLeft+=box.left-frame.left-(frame.width-box.width)/2;}}}if(focusKey&&(section==='panel'||preview))app.querySelector('[data-key="'+focusKey+'"]')?.focus?.({preventScroll:true});}

  async function render(id,nextSection='panel',detail=''){const stamp=++renderToken;visible=true;try{await loadData();if(!id)id=profiles()[0].id;if(!await loadProfile(decodeURIComponent(id),stamp))return;if(stamp!==renderToken||!visible)return;locatedControl='';
    preview=null;pressed=null;lastPhysical=null;
    if(nextSection==='indication'){
      closeSite();
      if(showIndication(detail))return;
      toast('No verified indicator for that model. Opening the panel.');
    }
    if(nextSection==='control'){
      const controls=conventionalControlKeys[profileId];
      const target=controls&&Object.hasOwn(controls,detail)?controls[detail]:null;
      if(target){
        closeSite();cancelRun();locatedControl=target;section='panel';draw();
        const key=app.querySelector('[data-key="'+target+'"]');
        key?.scrollIntoView?.({block:'center',inline:'center'});
        toast('Highlighted '+model.physicalKeys.find(k=>k.id===target).label+' on the practice panel.');
        return;
      }
    }
    section=knownSections.includes(nextSection)?nextSection:'panel';if(section!=='panel')closeSite();if(nextSection==='coach'&&detail){startLesson(decodeURIComponent(detail));return;}draw();}catch(error){if(stamp===renderToken&&visible)app.innerHTML=`<div class="empty"><h2>Panel trainer could not open.</h2><p>${esc(error.message)}</p>${saveError&&model?button('retry-save','Retry saved progress','primary'):button('retry','Try again','primary')}<a class="secondary" href="#emulator">All emulators</a></div>`;}}
  async function handle(action,target){if(action==='retry'){await render(profileId);return;}if(!model||!visible)return;
    if(preview){
      if(!isActive())return;
      if(action==='preview-reset')return showIndication(preview.id,preview.scenarioId);
      if(action==='preview-fault'&&(preview.operation==='BUZZER'?faultExamples:preview.lampKey?lampExamples:[]).includes(target.dataset.fault))
        return showIndication(preview.id,target.dataset.fault);
      const {operation,sample}=preview;
      if(action==='key'&&!preview.lampKey&&previewKeys(conventionalView(model,sample)).includes(target.dataset.key)){
        preview.sample=pressConventionalKey(model,sample,target.dataset.key);
      }else if(action==='preview-input'){
        const zoneId=target.dataset.zone;
        const usable=operation==='ALARM'?model.zones.slice(0,2).some(z=>z.id===zoneId):
          operation==='ZONE_TEST'&&zoneId===sample.sigmaZone&&sample.testZones.includes(zoneId);
        if(!usable)return;
        preview.sample=setConventionalInput(model,sample,{zoneId,state:sample.inputs[zoneId].alarm?'normal':'alarm'});
      }else if(action==='preview-test-reset'&&operation==='ZONE_TEST'){
        preview.sample=advanceConventionalTest(model,sample);
      }else return;
      draw();
      return;
    }
    if(action==='site-open'){openSite();return;}
    if(action==='site-close'&&siteBench){closeSite();draw();app.querySelector('[data-conventional-action="site-open"]')?.focus({preventScroll:true});return;}
    if(action==='site-input'&&siteBench){await changeSite(target.dataset.value);return;}
    if(siteBench&&!['key','sound','manuals','face-zoom'].includes(action))return;
    if(action==='reload-bench-save'){
      if(!benchSave?.conflict)return;
      await flush();const id=profileId;model=null;profileId='';await render(id,section);return;
    }
    const policy=benchPolicyFor(profileId);
    if(policy&&['bench-fit','bench-remove','bench-trigger','bench-clear'].includes(action)){
      if(!loaded||!isActive()||benchSave?.conflict||run&&!run.done)return;
      const number=Number(target.dataset.unit),device=demoRows.find(d=>d.zone===demoZone&&d.number===number);
      const zoneNumber=model.zones.findIndex(z=>z.id===demoZone)+1;
      if(action==='bench-fit'){
        const rows=fitConventionalBench(demoRows,model.zones.map(z=>z.id),policy,demoZone,target.dataset.type);
        if(rows.length===demoRows.length)return;
        demoRows=rows;demoMessage='Demo device added to Zone '+zoneNumber+'.';
      }else if(action==='bench-remove'){
        if(!device)return;demoRows=demoRows.filter(d=>d!==device);demoMessage='Demo device '+number+' removed from Zone '+zoneNumber+'.';
      }else if(action==='bench-trigger'){
        if(!device)return;state=setConventionalInput(model,state,{zoneId:demoZone,state:'alarm',alarmKind:device.type});
        demoMessage='Device '+number+' triggered the fictional Zone '+zoneNumber+' input.';
      }else{
        if(!state.inputs[demoZone]?.alarm)return;state=setConventionalInput(model,state,{zoneId:demoZone,state:'normal'});
        demoMessage='Zone '+zoneNumber+' input cleared. The simulated alarm may still require reset.';
      }
      persist();draw();(action==='bench-fit'?app.querySelector('[data-conventional-action="bench-fit"][data-type="'+target.dataset.type+'"]'):app.querySelector('#conventional-demo-zone'))?.focus({preventScroll:true});return;
    }
    feedback.unlock();if(action==='key'){const key=target.dataset.key;if(lastPhysical?.key===key&&actionNow()-lastPhysical.at<800){lastPhysical=null;return;}keyPress(key);if(['LAMP_TEST','TOGGLE'].includes(key)){state=releaseConventionalKey(model,state,key);persist();draw();}return;}if(action==='demo-add'||action==='demo-remove'){
    if(!isActive()||!loaded||!model.zones.some(z=>z.id===demoZone))return;
    const add=action==='demo-add';if(add===demoZones.includes(demoZone))return;
    demoZones=add?[...demoZones,demoZone]:demoZones.filter(id=>id!==demoZone);
    const number=model.zones.findIndex(z=>z.id===demoZone)+1;
    demoMessage=add?'Added a demo smoke detector to Zone '+number+'.':'Removed the demo smoke detector from Zone '+number+'.';
    persist();draw();app.querySelector('[data-conventional-action="'+(add?'demo-remove':'demo-add')+'"]')?.focus({preventScroll:true});return;
  }if(action==='lesson'){startLesson(target.dataset.id);return;}if(action==='callout'){const item=list(model.callOuts).find(item=>item.id===target.dataset.id);if(item)startLesson(item.lessonId);return;}if(action==='sigma-training-reset'){const input={type:'sigma-training-reset'};mutate(value=>setConventionalInput(model,value,input),null,input);return;}if(action==='restart'){if(run)startLesson(run.lessonId);return;}if(action==='stop'){cancelRun();persist();draw();return;}if(action==='hints'){hints=!hints;persist();draw();return;}if(action==='sound'){feedback.setEnabled(!feedback.isEnabled());db.setSetting('keypad-hint-sound-v1',feedback.isEnabled()).catch(()=>{});draw();return;}if(action==='manuals'){await flush();const ids=[...new Set([...list(model.recordIds||model.manualRecordIds),...sources().flatMap(source=>[source.recordId,...list(source.recordIds)])].filter(Boolean))];showManuals(ids,model.title||'Panel manuals');return;}if(action==='face-zoom'){faceZoom=target.dataset.value==='large'?'large':'fit';persist();draw();return;}if(action==='cover'){const open=target.dataset.open==='true';mutate(current=>setConventionalCover(model,current,open),null,{type:'cover',open});return;}if(action==='focus-delay'){const control=app.querySelector('#conventional-delay-minutes');control?.scrollIntoView?.({block:'center',behavior:'smooth'});control?.focus?.();return;}if(action==='advance-time'){const seconds=Number(target.dataset.seconds);mutate(current=>advanceConventionalTime(model,current,seconds),null,{type:'advance-time',seconds});return;}if(action==='scenario'){cancelRun();state=loadConventionalScenario(model,state,scenarioChoice);persist();draw();return;}if(action==='mode'){const mode=target.dataset.mode;mutate(current=>selectConventionalMode(model,current,mode),null,{type:'mode',mode});return;}if(action==='tick'){mutate(current=>advanceConventionalTest(model,current),null,{type:'advance-test'});return;}if(action==='lesson-input'){const current=step(),input=current?.expectedInput||current?.input||current?.action?.input;if(current?.expectedAction==='advance-test'){mutate(value=>advanceConventionalTest(model,value),null,{type:'advance-test'});}else if(input)mutate(value=>setConventionalInput(model,value,input),null,input);return;}if(action==='retry-save'){if(!loaded){try{const saved=await db.setting(storeKey(profileId));if(saved){state=restoreConventionalState(model,saved.state||saved);completed=saved.completed&&typeof saved.completed==='object'?clone(saved.completed):{};hints=saved.hints!==false;demoZones=restoreDemoZones(saved.demoZones);}loaded=true;saveError='';}catch(error){toast(error.message);return;}}await save();if(!isActive())location.hash=href(profileId);draw();}}
  app.addEventListener('findr:request-hints',event=>{if(!visible||section!=='panel'||!run||event.detail?.engineId!==profileId)return;event.preventDefault();hints=true;persist();draw();app.querySelector('.conventional-coach')?.scrollIntoView?.({block:'nearest'});});
  app.addEventListener('click',event=>{const target=event.target.closest('[data-conventional-action]');if(!target||target.disabled||!visible)return;handle(target.dataset.conventionalAction,target).catch(error=>toast(error.message));});
  app.addEventListener('change',event=>{if(!isActive()||siteBench)return;if(event.target.id==='conventional-demo-zone'&&model.zones.some(z=>z.id===event.target.value)){demoZone=event.target.value;demoMessage='';draw();app.querySelector('#conventional-demo-zone')?.focus({preventScroll:true});return;}if(event.target.id==='conventional-scenario')scenarioChoice=event.target.value;if(event.target.id==='sigma-configuration-code'&&event.target.value){const input={type:'sigma-configuration-target',code:event.target.value};mutate(value=>setConventionalInput(model,value,input),null,input);}if(event.target.id==='conventional-delay-minutes'){const minutes=Number(event.target.value);mutate(value=>setConventionalDelay(model,value,minutes),null,{type:'delay-setting',minutes});}if(event.target.dataset.sigmaDiagnostic){const input={type:'sigma-diagnostic',fault:event.target.dataset.sigmaDiagnostic,active:event.target.value==='active'};mutate(value=>setConventionalInput(model,value,input),null,input);}if(event.target.dataset.conventionalDiagnostic){const kind=event.target.dataset.conventionalDiagnostic,input=kind==='system'?{type:'system-fault',fault:event.target.dataset.fault,active:event.target.value==='active'}:{type:'repeater-fault',repeater:Number(event.target.dataset.repeater),active:event.target.value==='active'};mutate(value=>setConventionalInput(model,value,input),null,input);}if(event.target.dataset.conventionalInput){const raw=event.target.value,input={zoneId:event.target.dataset.conventionalInput,state:raw==='open'||raw==='short'?'fault':raw==='call-point'?'alarm':raw,...(['open','short'].includes(raw)?{faultType:raw}:{}),...(familyOf(model)==='sigma'&&['alarm','call-point'].includes(raw)?{alarmKind:raw==='call-point'?'call-point':'detector'}:{})};mutate(value=>setConventionalInput(model,value,input),null,input);}});
  app.addEventListener('pointerdown',event=>{if(preview)return;const target=event.target.closest('[data-conventional-action="key"]');if(!target||target.disabled||!isActive()||!loaded)return;pressed={key:target.dataset.key,at:actionNow(),profileId};if(['LAMP_TEST','TOGGLE'].includes(pressed.key)){keyPress(pressed.key);pressed.started=true;}});
  const endPress=()=>{if(!pressed)return;const previous=pressed;pressed=null;if(previous.profileId!==profileId||!isActive())return;const heldMs=Math.max(0,actionNow()-previous.at);lastPhysical={key:previous.key,at:actionNow()};if(!previous.started)keyPress(previous.key,heldMs);if(['LAMP_TEST','TOGGLE'].includes(previous.key)){state=releaseConventionalKey(model,state,previous.key);persist();draw();}};
  document.addEventListener('pointerup',endPress);document.addEventListener('pointercancel',()=>{if(pressed?.started&&state){state=releaseConventionalKey(model,state,pressed.key);persist();draw();}pressed=null;});
  document.addEventListener('keydown',event=>{if(!isActive()||section!=='panel'||event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;if(event.target.closest('input,textarea,select,dialog,[contenteditable="true"]'))return;const target=event.target.closest('[data-conventional-action="key"]');if(target&&[' ','Enter'].includes(event.key)){event.preventDefault();if(!pressed)pressed={key:target.dataset.key,at:actionNow(),profileId};return;}if(event.target.closest('button,a'))return;const map=familyOf(model)==='cfp'?{'1':'KEY_1','2':'EXIT','3':'NEXT_OPTION','4':'TOGGLE'}:{};if(map[event.key]){event.preventDefault();pressed={key:map[event.key],at:actionNow(),profileId};}});
  document.addEventListener('keyup',event=>{if(pressed&&([' ','Enter','1','2','3','4'].includes(event.key))){event.preventDefault();endPress();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){feedback.pause();if(state&&!preview)persist();}});
  function leave(){if(!visible)return;visible=false;renderToken++;pressed=null;if(preview){preview=null;return;}if(siteBench){closeSite();return;}cancelRun();if(state){state=leaveConventional(model,state);persist();}}
  async function flush(){await queue;if(saveError)throw Error(saveError);}
  return {render,leave,flush};
}
