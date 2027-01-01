import {buildingReplay} from './building-replay.mjs';
import {register,nativeDirectory} from "./practice-labels.mjs";
import {bindFireGuides,fireMenuControls} from './fire-quick-guides.mjs?findr_release=0.47.104';
import {withPanelSamples} from './main-fire-sample.mjs';
import {virtualSiteFor} from './virtual-sites.mjs';
import {fitTwinflexBench,readTwinflexBench,validTwinflexZone,twinflexZoneCapacity} from './twinflex-bench-inventory.mjs';
import {helpBar} from './onsite.mjs';
import {createHintFeedback} from './emulator-feedback.mjs';
import {twinflexPanelFace} from './twinflex-face.mjs';
import {buildTwinflexModel,createTwinflexState,pressTwinflexKey,setTwinflexCover,setTwinflexInput,setTwinflexTestInput,advanceTwinflexTime,loadTwinflexScenario,twinflexView,restoreTwinflexState,findTwinflexRoute} from './twinflex-engine.mjs?findr_release=0.47.98';
import {twinflexStudio,twinflexStudioStorageKey,makeTwinflexStudio,restrictStudioMenus,studioTransitions,recordStudioInput} from './twinflex-practice-site.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=value=>JSON.parse(JSON.stringify(value));
export const TWINFLEX_STORE_KEY='twinflex-trainer-v1';
const button=(action,label,extra='',cls='secondary')=>`<button type="button" class="${cls}" data-twinflex-action="${action}" ${extra}>${label}</button>`;
const actionLabel=a=>a.type==='io-input'?'Trigger fictional monitored input':a.type==='cover'?(a.open?'Remove right-hand cover':'Refit right-hand cover'):a.type==='tick'?`Advance ${a.seconds} simulated seconds`:a.type==='acknowledge'?'Fictional work checked':a.kind==='fault'?'Clear fictional EOL fault':a.value===false?'Clear fictional detector input':'Trigger fictional '+a.value+' input';
function applyAction(model,state,a){if(a.type==='io-input')return setTwinflexTestInput(model,state,a.active);if(a.type==='cover')return setTwinflexCover(model,state,a.open);if(a.type==='input')return setTwinflexInput(model,state,a.zone,a.kind,a.value);if(a.type==='tick')return advanceTwinflexTime(model,state,a.seconds);return clone(state);}
function fingerprint(state){const value=clone(state);for(const key of ['notice','events','eventSequence','scenarioId'])delete value[key];return JSON.stringify(value);}
/** Every hint is user-driven; rendering and global HINTS never press a key. */
export function createTwinflexController({app,db,toast,showManuals,showFamilyManuals}){
  let model,data,state,pending,visible=false,token=0,section='panel',detail='',run=null,routeId=null,completed={},hints=true,zoom='fit',keypadOpen=true,saveChain=Promise.resolve(),saveError=null,loadError=null,saving=0,savedOnce=false,scenario='normal',mapQuery='';
  let demoRows=[],demoZone=1,demoMessage='',zonePreview=null,savedBaseline,saveConflict=false;
  let studioBench=null,studioJournal=null,studioBusy=false;
  const validZone=validTwinflexZone;
  const feedback=createHintFeedback({enabled:true});
  const lesson=()=>data?.lessons.find(l=>l.id===run?.lessonId);
  const step=()=>lesson()?.steps[run?.index];
  const currentView=()=>{
    const v={...twinflexView(model,state),keypadOpen};
    if(state.menuOpen&&state.nodeId==='zone-description'){
      v.lcdLines=[v.lcdLines[0],'ZONE NAMES',zonePreview?'NAME: '+model.data.fixture.zoneNames[zonePreview-1]:'ENTER ZONE: '+(state.buffer||'00'),zonePreview?'ZONE '+String(zonePreview).padStart(2,'0')+' · ESC returns':'Press ENTER Key'];
    }
    return v;
  };
  function refs(items=[]){return `<div class="twinflex-refs">${items.map(ref=>{const source=data.sources.find(s=>s.id===ref.sourceId);return source?button('source',`${esc(source.edition)} · PDF p${ref.pdfPage}`,`data-source="${esc(source.id)}" data-page="${ref.pdfPage}"`):'';}).join('')}</div>`;}
  async function load(){if(model)return;if(!pending)pending=(async()=>{const response=await fetch('./data/twinflex.json');if(!response.ok)throw Error('Could not load the Twinflex source data.');const raw=await response.json();const saved=await db.setting(TWINFLEX_STORE_KEY);savedOnce=Boolean(saved?.state);savedBaseline=saved;demoRows=readTwinflexBench(saved?.demoRows,saved?.demoZones);data=raw;model=buildTwinflexModel(data);
    const names=model.nodes.get('zone-description');
    if(names)model.nodes.set(names.id,{...names,kind:'zone-name-preview',options:[''],simulationStatus:'implemented',summary:"Read the selected fictional zone name. Physical text editing remains a reference because the keypad character-entry mapping has not been verified."});
    state=saved?.state?restoreTwinflexState(model,saved.state):createTwinflexState(model);completed=saved?.completed&&typeof saved.completed==='object'?saved.completed:{};hints=saved?.hints!==false;zoom=saved?.zoom==='large'?'large':'fit';keypadOpen=saved?.keypadOpen!==false;if(saved?.run&&data.lessons.some(l=>l.id===saved.run.lessonId)&&Number.isInteger(saved.run.index)&&saved.run.index>=0&&saved.run.index<=data.lessons.find(l=>l.id===saved.run.lessonId).steps.length){run=clone(saved.run);feedback.start(run.id);}loadError=null;})().catch(e=>{pending=null;loadError=e;throw e;});return pending;}
  function save(){
    if(!state||loadError||studioBench||saveConflict)return saveChain;
    const payload=clone({version:1,state,completed,hints,zoom,keypadOpen,run,demoRows});
    saving++;saveStatus();
    saveChain=saveChain.catch(()=>{}).then(async()=>{
      if(saveConflict||JSON.stringify(payload)===JSON.stringify(savedBaseline))return;
      if(db.compareAndSetSetting){
        if(!await db.compareAndSetSetting(TWINFLEX_STORE_KEY,savedBaseline,payload)){
          saveConflict=true;
          toast?.('A newer Twinflex practice save exists. Reload saved practice before repeating changes.');
          if(visible)draw();
          return;
        }
      }else await db.setSetting(TWINFLEX_STORE_KEY,payload);
      savedBaseline=payload;
    }).then(()=>{saving--;savedOnce=true;saveError=null;saveStatus();}).catch(e=>{saving--;saveError=e;saveStatus();toast?.('Twinflex practice remains open, but this device could not save it. Retry saving.');throw e;});
    saveChain.catch(()=>{});return saveChain;
  }
  function saveStatus(){
    const el=app.querySelector?.('[data-twinflex-save]');
    if(el)el.textContent=studioBench?'Fictional Studio practice site':saveConflict?'A newer practice save exists':saveError?'Not saved — retry below':saving?'Saving practice…':savedOnce?'Practice saved on this device':'New practice — changes save on this device';
  }
  function canonical(){const l=lesson();if(!l)return null;let expected=createTwinflexState(model,{scenarioId:l.scenarioId});for(let i=0;i<run.index;i++){const s=l.steps[i];if(s.action)expected=applyAction(model,expected,s.action);else for(const k of s.expectedKeys)expected=pressTwinflexKey(model,expected,k);}for(const k of (step()?.expectedKeys||[]).slice(0,run.keyIndex||0))expected=pressTwinflexKey(model,expected,k);return expected;}
  function progress(kind,value){if(!run||run.done)return;const s=step();if(!s)return;const expected=canonical();let desired=null;if(kind==='key'&&s.expectedKeys?.[run.keyIndex||0]===value)desired=pressTwinflexKey(model,expected,value);if(kind==='action'&&s.action&&JSON.stringify(s.action)===JSON.stringify(value))desired=applyAction(model,expected,value);
    if(!desired||fingerprint(desired)!==fingerprint(state)){run.deviated=true;return;}
    run.deviated=false;if(kind==='key')run.keyIndex=(run.keyIndex||0)+1;
    if(kind==='action'||run.keyIndex===s.expectedKeys?.length){run.index++;run.keyIndex=0;feedback.step({runId:run.id,completed:run.index,total:lesson().steps.length});if(run.index===lesson().steps.length){run.done=true;completed[run.lessonId]={at:new Date().toISOString()};feedback.complete({runId:run.id});}}
  }
  function physicalKey(key){
    if(studioBench&&['WRITE_ENABLE','SOUND_ALARMS','SILENCE_ALARMS'].includes(key))return;
    const showing=state.menuOpen&&state.nodeId==='zone-description';
    if(showing&&zonePreview&&key==='ENTER'&&!state.buffer)return;
    const next=pressTwinflexKey(model,state,key);
    if(showing&&next.nodeId==='zone-description'&&state.phase==='zone'&&next.phase==='edit'){
      zonePreview=next.zone;next.phase='zone';next.buffer='';
    }else if(!showing||key==='ESC'||/^\d$/.test(key)||next.nodeId!=='zone-description'||!next.menuOpen)zonePreview=null;
    mutate(next,'key',key);
  }
  function mutate(next,kind,value){state=next;progress(kind,value);save();draw();}
  function startLesson(id){closeStudio();zonePreview=null;const selected=data.lessons.find(l=>l.id===id);if(!selected)return;feedback.cancel();state=createTwinflexState(model,{scenarioId:selected.scenarioId});run={id:Date.now().toString(36)+'-'+id,lessonId:id,index:0,keyIndex:0,done:false,deviated:false};routeId=null;hints=true;section='panel';keypadOpen=true;feedback.start(run.id);save();draw();}
  bindFireGuides(app,'.twinflex-trainer',()=>({
    title:'Fike TWINFLEXpro²',lessons:data.lessons,start:startLesson,
    menus:data.nodes.filter(n=>n.hintsRoute),
    guide:id=>{routeId=id;run=null;hints=true;keypadOpen=true;feedback.cancel();save();draw();},
    current:run&&!run.done?lesson()?.title:routeId&&!hint().arrived&&model.nodes.get(routeId)?.title,
    resume:()=>{hints=true;keypadOpen=true;draw();}
  }));
  function menuHint(){
    const target=model.nodes.get(routeId);
    if(!target)return {};
    if(state.menuOpen&&state.phase!=='menu'&&state.nodeId!==routeId){
      return {message:'Finish or leave the current operation on the panel first. Hints will not discard an edit.'};
    }
    const route=findTwinflexRoute(model,state,routeId);
    if(route.found)return {key:route.keys[0]||null,message:route.reason,arrived:!route.keys.length};
    // Start from the learner's actual access level, using only the applied
    // fictional code. Never enter digits or grant a higher role for them.
    const role=({'2A':'user','2B':'supervisor','3A':'engineer'})[target.access];
    const code=state.applied.codes[role];
    if(!code)return {message:route.reason};
    if(state.menuOpen)return {key:'ESC',message:'Return to Normal to change practice access.'};
    if(!code.startsWith(state.pin))return {key:'ESC',message:'Clear the partial entry, then try the practice code again.'};
    return {key:code[state.pin.length],message:'Enter the fictional '+role+' code on the keypad.'};
  }
  function hint(){if(run&&!run.done){const s=step();return {key:run.deviated?null:s?.expectedKeys?.[run.keyIndex||0],message:run.deviated?'The panel differs from this lesson step. Your progress is retained; restart the lesson for the guided sequence.':s?.expected||'',action:s?.action};}if(routeId)return menuHint();return {};}
  function coach(){const l=lesson(),s=step(),next=hint();if(run?.done)return `<section class="twinflex-card twinflex-coach" data-twinflex-complete="${esc(l.id)}"><div class="eyebrow">LESSON COMPLETE</div><h2>${esc(l.title)}</h2><progress aria-label="Lesson progress" value="${l.steps.length}" max="${l.steps.length}"></progress><p>${esc(l.summary)}</p>${button('restart','Practise again')}${button('free','Free practice')}${refs(l.sourceRefs)}</section>`;
    if(l&&s)return `<section class="twinflex-card twinflex-coach" aria-label="Twinflex lesson coach"><div class="eyebrow">GUIDED LESSON · ${run.index+1} / ${l.steps.length}</div><progress aria-label="Lesson progress" value="${run.index}" max="${l.steps.length}"></progress><h2>${esc(s.title)}</h2><p>${esc(s.expected)}</p>${s.expectedKeys?`<p>${hints&&next.key?`Next physical control: <strong>${esc(next.key)}</strong>`:'Follow the documented controls yourself.'} · ${run.keyIndex||0} / ${s.expectedKeys.length} keys in this step</p>`:''}${run.deviated?`<p role="status">${esc(next.message)}</p>`:''}${s.action?button('lesson-action',esc(actionLabel(s.action)),'','primary'):''}<div class="twinflex-toolbar">${button('hints',hints?'Hints on':'Show hints',`aria-pressed="${hints}"`)}${button('sound',feedback.isEnabled()?'Sound on':'Sound off',`aria-pressed="${feedback.isEnabled()}"`)}${button('restart','Restart lesson')}${button('free','Free practice')}</div>${refs(s.sourceRefs)}</section>`;
    if(routeId)return `<section class="twinflex-card twinflex-coach"><div class="eyebrow">PHYSICAL MENU HINTS</div><h2>${esc(model.nodes.get(routeId)?.title)}</h2><p>${esc(next.message)}</p>${next.key&&hints?`<strong>Next physical key: ${esc(next.key)}</strong>`:''}<p>Hints stop at the selection. Review the zone and value, then confirm yourself.</p>${button('hints',hints?'Hints on':'Show hints')}${button('free','End route hints')}${refs(model.nodes.get(routeId)?.sourceRefs)}</section>`;
    return `<div class="twinflex-toolbar"><a class="primary" href="#twinflex/learn">Guided service call-outs →</a><details><summary>Practice access codes</summary><p>User <b>${esc(state.applied.codes.user)}</b> · Supervisor <b>${esc(state.applied.codes.supervisor)}</b> · Engineer <b>${esc(state.applied.codes.engineer)}</b>. Exit to Normal with ESC before entering a higher code.</p></details></div>`;
  }
  function demoDevices(v){
    const open=app.querySelector('.twinflex-demo-devices')?.open===true;
    const devices=demoRows.filter(d=>d.zone===demoZone);
    const allowed=!saveConflict&&!run&&!routeId;
    const ready=allowed&&devices.length<twinflexZoneCapacity;
    const name=type=>type==='heat'?'Demo heat detector':'Demo smoke detector';
    const indicator=v.zones.find(z=>z.id===demoZone);
    return `<details class="twinflex-card twinflex-demo-devices" ${open?'open':''}><summary>Demo devices</summary>
      <p>These are FINDR bench labels. The panel reports by zone, not by an individual address.</p>
      ${saveConflict?'<p role="status">A newer practice save exists. These changes were not saved.</p>'+button('reload-save','Reload saved practice'):''}
      <label for="twinflex-demo-zone">Demo detector zone</label> <select id="twinflex-demo-zone">${v.zones.map(z=>`<option value="${z.id}" ${z.id===demoZone?'selected':''}>Zone ${z.id} · ${esc(z.name)}</option>`).join('')}</select>
      <p>Zone ${demoZone} · ${devices.length} / ${twinflexZoneCapacity} demo detectors</p>
      <div class="twinflex-toolbar">${button('demo-add','Add smoke detector',`data-type="smoke" ${ready?'':'disabled'}`)}${button('demo-add','Add heat detector',`data-type="heat" ${ready?'':'disabled'}`)}${button('demo-clear','Clear demo zone input',allowed&&state.inputs[demoZone-1].alarm?'':'disabled')}</div>
      <p role="status">${esc(demoMessage)}</p>
      ${devices.length?`<ul aria-label="Fitted demo devices">${devices.map(d=>`<li><strong>Zone ${d.zone} · Device ${d.number}</strong> · ${name(d.type)}
      <div class="twinflex-toolbar">${button('demo-trigger','Trigger Device '+d.number,`data-unit="${d.number}" ${allowed&&!indicator?.disabled?'':'disabled'}`)}${button('demo-remove','Remove Device '+d.number,`data-unit="${d.number}" ${allowed?'':'disabled'}`)}</div></li>`).join('')}</ul>`:'<p>No extra demo detectors fitted in this zone.</p>'}
      <p>Bench capacity is for these fictional detector-only devices, not a site loading or battery calculation.</p>
      ${refs([{sourceId:'twinflex-pro2-engineer-18',pdfPage:14}])}
      </details>`;
  }
  function readStudio(){
    try{const saved=localStorage.getItem(twinflexStudioStorageKey);if(saved!==null)return recordStudioInput(JSON.parse(saved),null);}
    catch{ /* Simulate in this tab if browser storage is unavailable. */ }
    return recordStudioInput(studioJournal,null);
  }
  const studioInput=(snapshot,fault)=>setTwinflexInput(model,snapshot,twinflexStudio.zone,'fault',fault);
  function replayStudio(value){return studioTransitions(value).reduce(studioInput,createTwinflexState(model));}
  function closeStudio(){
    if(!studioBench)return;
    feedback.pause();({model,state,run,routeId,zonePreview,keypadOpen,zoom}=studioBench);studioBench=null;
  }
  function openStudio(){
    if(studioBench||studioBusy||loadError||(!virtualSiteFor(location,'main')&&Boolean(run&&!run.done||routeId)))return;
    feedback.pause();studioBench={model,state,run,routeId,zonePreview,keypadOpen,zoom};
    model=restrictStudioMenus(buildTwinflexModel(makeTwinflexStudio(data)));run=null;routeId=null;zonePreview=null;keypadOpen=true;
    studioJournal=readStudio();state=replayStudio(studioJournal);
    draw();app.querySelector('[data-twinflex-action="studio-fault"]')?.focus({preventScroll:true});
  }
  async function changeStudio(fault){
    if(!studioBench||studioBusy)return;
    studioBusy=true;
    const apply=()=>{
      if(!studioBench)return;
      const current=readStudio(),events=studioTransitions(current);
      if(JSON.stringify(events)!==JSON.stringify(studioTransitions(studioJournal)))state=replayStudio(current);
      if(fault!==(events.at(-1)??false))state=studioInput(state,fault);
      studioJournal=recordStudioInput(current,fault);
      try{localStorage.setItem(twinflexStudioStorageKey,JSON.stringify(studioJournal));}
      catch{toast?.('Could not save the Studio event history. It remains available in this tab.');}
    };
    try{if(navigator.locks?.request)await navigator.locks.request(twinflexStudioStorageKey,apply);else apply();}
    catch{toast?.('Could not update the Studio practice site. Try again.');}
    finally{studioBusy=false;}
    if(studioBench){draw();app.querySelector('[data-twinflex-action="studio-fault"]')?.focus({preventScroll:true});}
  }
  globalThis.addEventListener?.('storage',event=>{
    if(event.key!==twinflexStudioStorageKey||!studioBench||studioBusy)return;
    studioJournal=readStudio();state=replayStudio(studioJournal);draw();
  });
  function studioMarkup(){
    if(!studioBench&&!virtualSiteFor(location,'main'))return '';
    const start='<section class="twinflex-card" aria-label="Studio practice site"><div class="eyebrow">VIRTUAL SITES</div>';
    if(!studioBench)return start+'<h2>Trace a zone fault at the Studio.</h2><p>Separate fictional site. Your training bench stays as it is.</p>'+
      button('studio-open','Open Studio practice site','')+'</section>';
    const fault=state.inputs[twinflexStudio.zone-1].fault;
    return start+'<h2>FINDR Studio</h2><p role="status">Editing room · Zone 6 · '+(fault?'EOL fault':'Normal')+'</p>'+
      '<p>Trace the fault in Current Faults, restore the simulated circuit, then read both entries in Fault Logs.</p>'+
      '<details><summary>Find the practice menus</summary><p>Use ENTER for View Current Events. For Fault Logs, return to Normal and use the FINDR-only Supervisor practice code <strong>'+esc(data.fixture.codes.supervisor)+'</strong>. It is not a real panel code.</p></details>'+
      '<div class="twinflex-toolbar">'+button('studio-fault',fault?'Restore Studio circuit':'Simulate Studio EOL fault','data-fault="'+!fault+'" '+(studioBusy?'disabled':''))+
      button('studio-close','Back to training bench')+'</div>'+refs([{sourceId:'twinflex-pro2-engineer-18',pdfPage:36},{sourceId:'twinflex-pro2-engineer-18',pdfPage:40}])+'</section>';
  }
  function studioPanel(v){
    return studioMarkup()+'<div class="twinflex-toolbar">'+button('zoom',zoom==='fit'?'Larger physical keys':'Fit whole panel')+
      button('keypad',keypadOpen?'Close keypad flap':'Open keypad flap')+'</div>'+twinflexPanelFace(model,v,{zoom})+
      '<div class="twinflex-notice" role="status">'+esc(v.notice||'Use the fascia to read the fictional Studio status.')+'</div>'+
      '<section class="twinflex-card"><h2>'+esc(v.node.title)+'</h2>'+refs(v.node.sourceRefs)+'</section>';
  }
  function ioControls(v){
    if(v.phase!=='diagnostic')return '';
    if(v.node.command==='test-output')return `<section class="twinflex-card"><h2>Sample outputs</h2><p>${Object.entries(v.outputs).map(([id,on])=>esc(model.nodes.get(id).title)+' '+(on?'ON':'OFF')).join(' · ')}</p></section>`;
    if(v.node.command!=='test-input'||run&&!run.done)return '';
    return '<div class="twinflex-toolbar">'+button('io-input',(state.ioValue?'Release':'Trigger')+' fictional '+esc(v.node.title))+'</div>';
  }
  function activeMenu(v){
    if(!keypadOpen)return '';
    if(!state.menuOpen)return state.pin?fireMenuControls('Access code · '+v.lcdLines[2],[['ESC','Clear']]):
      fireMenuControls('',[['ENTER','Open menu','Enter']]);
    if(state.phase==='menu')return fireMenuControls(v.node.title+' · Access '+v.accessLevel,[
      ['ESC',state.nodeId==='root'?'Exit':'Back'],['UP','▲','Up'],['ENTER',state.buffer?'Option '+state.buffer:v.lcdLines[2],'Enter'],['DOWN','▼','Down']
    ]);
    if(state.phase==='reference')return fireMenuControls(v.node.title,[['ESC','Back']]);
    if(state.phase==='diagnostic')return fireMenuControls(v.node.title,[['ESC','Esc']]);
    const edit=state.phase==='edit';
    const sideways=edit&&v.node.direction!=='vertical';
    return fireMenuControls(v.lcdLines.slice(1).filter(Boolean).join(' · '),[
      ['ESC','Esc'],sideways?['LEFT','◀','Left']:['UP','▲','Up'],
      ['ENTER','Enter'],sideways?['RIGHT','▶','Right']:['DOWN','▼','Down']
    ]);
  }
  function panel(){const v=currentView(),next=hint();if(studioBench)return studioPanel(v);return `${studioMarkup()}${coach()}${buildingReplay('twinflex',state)}<div class="twinflex-toolbar">${button('zoom',zoom==='fit'?'Larger physical keys':'Fit whole panel')}${button('keypad',keypadOpen?'Close keypad flap':'Open keypad flap')}${button('cover',state.coverOpen?'Refit right-hand cover':'Remove right-hand cover',`data-open="${!state.coverOpen}"`)}</div><p><strong>Access ${esc(v.accessLevel)}</strong> · Write Enable ${state.writeEnabled?'ON':'OFF'} · ${state.coverOpen?'Right-hand cover removed':'Right-hand cover fitted'}</p>${v.pendingReset?'<p class="twinflex-notice" role="status"><strong>Configuration stored — RESET required.</strong> Applied settings remain unchanged until Reset System.</p>':''}${v.writeReminder?'<p class="twinflex-notice">Write Enable is ON outside Engineer access. The System Fault reminder and fault relay indicate this; it does not shut down the zones.</p>':''}${activeMenu(v)}${twinflexPanelFace(model,v,{hintKey:hints?next.key:null,zoom})}${ioControls(v)}${register(nativeDirectory('fike-twinflex',model,state,demoRows))}${demoDevices(v)}<div class="twinflex-notice" role="status">${esc(v.notice||'Fictional site. Panel display examples and response timing are illustrative; controls and menu choices are source-backed.')}</div><section class="twinflex-card"><h2>${esc(v.node.title)}</h2><p>${esc(v.node.summary)}</p>${v.node.simulationStatus==='reference-only'?'<strong>Reference only — no hardware action or guessed key sequence.</strong>':''}${state.phase==='fields'?`<p>Editing <strong>${esc(v.node.editor==='code'?['EXISTING','NEW','CONFIRM'][state.fieldIndex]:v.node.editor==='time'?'WEEKLY TIME (HHMM)':['DATE (DDMMYY)','TIME (HHMMSS)'][state.fieldIndex])}</strong> · UP/DOWN moves fields; ENTER confirms; ESC cancels.</p>`:''}${refs(v.node.sourceRefs)}</section><section class="twinflex-card"><h2>Fictional zone status</h2><p>${v.summary.fires} fire · ${v.summary.faults} fault · ${v.summary.disabled} disabled/off · ${v.summary.tests} in test · Buzzer ${v.buzzer?'sounding':'silent'}</p><div class="twinflex-zone-list">${v.zones.map(z=>`<div><strong>${z.id}. ${esc(z.name)}</strong><span>Supply ${z.power} · ${z.fire?'FIRE':z.fault?'EOL fault':z.disabled?'Inputs disabled / off':'normal'}${z.test?' · test '+state.testZones[z.id-1]:''} · sounder ${z.sounder?'on':'off'}</span></div>`).join('')}</div></section><details class="twinflex-card"><summary>Fictional input and time controls</summary><p>These are labelled training assists, separate from the panel controls. They represent known inputs, not a diagnosis of real wiring.</p><label>Scenario <select data-twinflex-scenario>${data.scenarios.map(s=>`<option value="${s.id}"${scenario===s.id?' selected':''}>${esc(s.title)}</option>`).join('')}</select></label>${button('scenario','Load fictional scenario')}<div class="twinflex-toolbar">${button('input','Zone 1 smoke input','data-kind="alarm" data-value="smoke"')}${button('input','Zone 1 heat input','data-kind="alarm" data-value="heat"')}${button('input','Zone 1 MCP input','data-kind="alarm" data-value="mcp"')}${button('input','Clear Zone 1 alarm input','data-kind="alarm" data-value="false"')}${button('input','Apply Zone 1 EOL fault','data-kind="fault" data-value="true"')}${button('input','Clear Zone 1 EOL fault','data-kind="fault" data-value="false"')}${button('tick','Advance 5 simulated seconds','data-seconds="5"')}${button('tick','Advance 1 simulated minute','data-seconds="60"')}</div></details>`;}
  function lessons(){return `<h2>Guided call-outs</h2><p>Starting a lesson resets this trainer’s fictional practice only. Your completed lessons and FINDR’s other saved work remain.</p><div class="twinflex-grid">${data.lessons.map(l=>`<article class="twinflex-card"><div class="eyebrow">${completed[l.id]?'COMPLETED':'GUIDED PRACTICE'} · ${l.steps.length} steps</div><h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p>${button('lesson','Start call-out',`data-id="${esc(l.id)}"`,'primary')}${refs(l.sourceRefs)}</article>`).join('')}</div>`;}
  function sources(){return `<h2>Source edition and simulation scope</h2><p>${esc(data.modelScope)}</p>${button('family-manuals','All verified manuals for this model','','primary')}<div class="twinflex-grid">${data.sources.map(s=>`<article class="twinflex-card"><h3>${esc(s.title)}</h3><p>${esc(s.edition)} · ${s.totalPdfPages} PDF pages</p><p>${esc(s.scope)}</p>${button('source','Open or save this manual',`data-source="${s.id}"`)}<details><summary>Verified source fingerprint</summary><code style="overflow-wrap:anywhere">${s.sha256}</code></details></article>`).join('')}</div><section class="twinflex-card"><h3>What is and is not simulated</h3><ul>${data.knownLimits.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p>Code and date/time editors are functional for this practice fixture. Text names, external wiring/input tests, RDU supervision with conflicting source choice numbers, unavailable networking and printer operations remain references.</p></section>`;}
  function map(){const nodes=data.nodes.filter(n=>!mapQuery||JSON.stringify(n).toLowerCase().includes(mapQuery.toLowerCase()));return `<h2>Installer and operator menu map</h2><p>${data.nodes.length} source-backed entries. Reference-only options remain visible with their limits; physical hints do not confirm settings.</p><label>Find a menu <input data-twinflex-search value="${esc(mapQuery)}" placeholder="Zone status, codes, I/O…"></label><div class="twinflex-grid">${nodes.map(n=>`<article class="twinflex-card"><small>Access ${n.access}${n.requiresWrite?' · 3B to store':''} · ${n.simulationStatus==='reference-only'?'Reference only':'Practice supported'}</small><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>${n.hintsRoute?button('route','Show physical route',`data-id="${n.id}"`):''}${refs(n.sourceRefs)}</article>`).join('')}</div>`;}
  function draw(){if(!visible||!model)return;const previousViewport=app.querySelector?.('.twinflex-face-viewport'),enteringLarge=zoom==='large'&&!previousViewport?.classList?.contains('twinflex-face-large'),scroll=previousViewport?.scrollLeft||0,focus=globalThis.document?.activeElement?.dataset?.twinflexKey;app.innerHTML=`<section class="twinflex-trainer"><a class="back" href="#emulator">← Emulators</a><header><div class="eyebrow">FINDR / SOURCE-BASED FIRE PANEL TRAINING</div><h1>Fike TWINFLEXpro²</h1><p>V3.00+ manual baseline · eight-zone fictional site · installer 3A / 3B</p><p data-twinflex-save>${studioBench?'Fictional Studio practice site':saveError?'Not saved — retry below':saving?'Saving practice…':savedOnce?'Practice saved on this device':'New practice — changes save on this device'}</p> ${saveError&&!saveConflict?button('retry-save','Retry save'):''}</header><nav class="twinflex-tabs" aria-label="Twinflex trainer sections">${[['panel','Panel'],['learn','Call-outs'],['map','Menu map'],['sources','Manuals & sources']].map(([id,title])=>`<a href="#twinflex${id==='panel'?'':'/'+id}"${id===section?' aria-current="page"':''}>${title}</a>`).join('')}</nav>${helpBar('twinflex',{quick:section==='panel'&&!studioBench,panelId:'fike-twinflexpro2',trainerScope:data.modelScope})}${section==='learn'?lessons():section==='map'?map():section==='sources'?sources():panel()}</section>`;const viewport=app.querySelector?.('.twinflex-face-viewport');if(viewport){viewport.scrollLeft=scroll;const target=viewport.querySelector?.('.twinflex-key-hint')||(enteringLarge?viewport.querySelector?.('[data-twinflex-key="'+(keypadOpen?'ENTER':'SILENCE_ALARMS')+'"]'):null);if(zoom==='large'&&target?.getBoundingClientRect){const box=target.getBoundingClientRect(),frame=viewport.getBoundingClientRect();if(box.left<frame.left||box.right>frame.right)viewport.scrollLeft+=box.left-frame.left-(frame.width-box.width)/2;}}if(focus)app.querySelector?.(`[data-twinflex-key="${focus}"]`)?.focus?.({preventScroll:true});}
  async function render(next='panel',id=''){const current=++token;visible=true;section=next||'panel';detail=id||'';try{await load();if(!visible||current!==token)return;if(section!=='panel'||!virtualSiteFor(location,'main'))closeStudio();if(section==='coach'){if(run?.lessonId===detail)section='panel';else startLesson(detail);}else if(section==='guided'){run=null;routeId=model.nodes.has(detail)?detail:null;section='panel';}if(!['panel','learn','sources','map'].includes(section))section='panel';draw();}catch(e){if(visible&&current===token)app.innerHTML=`<section class="twinflex-card"><h1>Twinflex practice could not be loaded</h1><p>${esc(e.message)}</p><p>Existing saved practice has not been overwritten.</p>${button('retry-load','Retry loading')}</section>`;}}
  app.addEventListener('click',event=>{if(!visible)return;const target=event.target.closest?.('[data-twinflex-key],[data-twinflex-action]');if(!target||target.disabled)return;const action=target.dataset.twinflexAction;
    if(action==='retry-load'){render(section,detail);return;}if(!model)return;
    if(action==='studio-open'){openStudio();return;}
    if(action==='studio-close'&&studioBench){closeStudio();draw();app.querySelector('[data-twinflex-action="studio-open"]')?.focus({preventScroll:true});return;}
    if(action==='studio-fault'&&studioBench){void changeStudio(target.dataset.fault==='true');return;}
    if(studioBench&&action&&!['zoom','keypad','source','sound'].includes(action))return;
    feedback.unlock();
    const key=target.dataset.twinflexKey;if(key){physicalKey(key);return;}
    if(action==='reload-save'){
      if(!saveConflict||studioBench)return;
      saveChain.catch(()=>{}).then(()=>{
        if(!visible||!saveConflict)return;
        feedback.cancel();model=null;pending=null;run=null;routeId=null;saveConflict=false;demoMessage='';
        render(section,detail);
      });
      return;
    }
    if(['demo-add','demo-remove','demo-trigger','demo-clear'].includes(action)){
      if(!validZone(demoZone)||saveConflict||run||routeId)return;
      const number=Number(target.dataset.unit),device=demoRows.find(d=>d.zone===demoZone&&d.number===number);
      if(action==='demo-add'){
        const before=demoRows;
        demoRows=fitTwinflexBench(before,demoZone,target.dataset.type);
        if(demoRows.length===before.length)return;
        demoMessage='Detector added to Zone '+demoZone+'.';
      }else if(action==='demo-remove'){
        if(!device)return;
        demoRows=demoRows.filter(d=>d!==device);
        demoMessage='Device '+number+' removed from Zone '+demoZone+'.';
      }else if(action==='demo-trigger'){
        if(!device||currentView().zones.find(z=>z.id===demoZone)?.disabled)return;
        state=setTwinflexInput(model,state,demoZone,'alarm',device.type);
        demoMessage='Device '+number+' triggered Zone '+demoZone+' on the fictional panel.';
      }else{
        if(!state.inputs[demoZone-1].alarm)return;
        state=setTwinflexInput(model,state,demoZone,'alarm',false);
        demoMessage='Zone '+demoZone+' input cleared. The panel may still need a simulated reset.';
      }
      save();draw();
      const actionSelector=action==='demo-add'?'[data-twinflex-action="demo-add"][data-type="'+target.dataset.type+'"]':'[data-twinflex-action="demo-trigger"][data-unit="'+number+'"]';
      (app.querySelector(actionSelector)||app.querySelector('#twinflex-demo-zone'))?.focus({preventScroll:true});
      return;
    }
    if(action==='lesson'){startLesson(target.dataset.id);return;}if(action==='restart'){if(run)startLesson(run.lessonId);return;}
    if(action==='io-input'&&(!run||run.done)){const a={type:'io-input',active:!state.ioValue};mutate(applyAction(model,state,a),'action',a);return;}
    if(action==='lesson-action'){const a=step()?.action;if(a)mutate(applyAction(model,state,a),'action',a);return;}
    if(action==='cover'){const a={type:'cover',open:target.dataset.open==='true'};mutate(setTwinflexCover(model,state,a.open),'action',a);return;}
    if(action==='route'){routeId=target.dataset.id;run=null;section='panel';hints=true;feedback.cancel();save();draw();return;}
    if(action==='free'){run=null;routeId=null;feedback.cancel();save();draw();return;}
    if(action==='hints'){hints=!hints;save();draw();return;}if(action==='sound'){feedback.setEnabled(!feedback.isEnabled());draw();return;}
    if(action==='zoom'){zoom=zoom==='fit'?'large':'fit';save();draw();return;}if(action==='keypad'){keypadOpen=!keypadOpen;save();draw();return;}
    if(action==='retry-save'){save().then(draw).catch(draw);return;}
    if(action==='source'){const source=data.sources.find(s=>s.id===target.dataset.source);if(source)showManuals?.([source.recordId],`${source.title}${target.dataset.page?' · PDF p'+target.dataset.page:''}`);return;}
    if(action==='family-manuals'){if(showFamilyManuals)showFamilyManuals('fike-twinflexpro2');else showManuals?.(data.sources.map(s=>s.recordId),'TWINFLEXpro² verified manuals');return;}
    if(action==='scenario'){zonePreview=null;run=null;routeId=null;feedback.cancel();state=loadTwinflexScenario(model,state,scenario);save();draw();return;}
    if(action==='input'){const value=target.dataset.value==='false'?false:target.dataset.value==='true'?true:target.dataset.value;mutate(setTwinflexInput(model,state,1,target.dataset.kind,value),'assist',null);return;}
    if(action==='tick')mutate(advanceTwinflexTime(model,state,Number(target.dataset.seconds)),'assist',null);
  });
  app.addEventListener('change',event=>{
    if(visible&&event.target.id==='twinflex-demo-zone'&&validZone(Number(event.target.value))){demoZone=Number(event.target.value);demoMessage='';draw();app.querySelector('#twinflex-demo-zone')?.focus({preventScroll:true});return;}
    if(visible&&event.target.dataset?.twinflexScenario!==undefined)scenario=event.target.value;});
  app.addEventListener('input',event=>{if(visible&&event.target.dataset?.twinflexSearch!==undefined){mapQuery=event.target.value;draw();const field=app.querySelector?.('[data-twinflex-search]');field?.focus?.();field?.setSelectionRange?.(mapQuery.length,mapQuery.length);}});
  app.addEventListener('findr:request-hints',event=>{if(!visible||section!=='panel'||!(run||routeId)||event.detail?.engineId!=='twinflex')return;event.preventDefault();hints=true;draw();save();app.querySelector?.('.twinflex-coach')?.scrollIntoView?.({block:'nearest'});});
  globalThis.document?.addEventListener('keydown',event=>{if(!visible||section!=='panel'||!model||event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||globalThis.document.querySelector?.('.onsite-dialog[open]'))return;if(event.target.closest?.('input,textarea,select,button,a,dialog,[contenteditable="true"]'))return;const key=({Escape:'ESC',Enter:'ENTER',ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',Backspace:'HASH'})[event.key]||(/^\d$/.test(event.key)?event.key:null);if(key){event.preventDefault();feedback.unlock();physicalKey(key);}});
  globalThis.document?.addEventListener('visibilitychange',()=>{if(globalThis.document.hidden)feedback.pause();});
  function leave(){if(!visible)return;visible=false;token++;feedback.pause();if(studioBench){closeStudio();return;}if(state)save();}
  async function flush(){await saveChain;}
  return withPanelSamples(app,{render,leave,flush},{
    id:'twinflex',create:createTwinflexState,route:findTwinflexRoute,
    press:pressTwinflexKey,view:twinflexView,
    root:'twinflex-trainer',build:buildTwinflexModel,face:(m,s,v)=>twinflexPanelFace(m,v),
    action:s=>{
      if(s.diagnostic==='test-input')return {label:(s.ioValue?'Release':'Trigger')+' fictional input',run:(m,s)=>setTwinflexTestInput(m,s,!s.ioValue)};
      if(s.diagnostic==='test-output')return null;
      if(s.nodeId==='disable-zone'&&s.phase==='edit'&&s.zoneDisabled[s.zone-1]&&s.applied['zone-power'][s.zone-1]==='ON'){
        const active=Boolean(s.inputs[s.zone-1].alarm);
        return {label:(active?'Clear':'Trigger')+' fictional input · zone '+s.zone,
          run:(m,s)=>setTwinflexInput(m,s,s.zone,'alarm',active?false:'smoke')};
      }
      const i=s.testZones.findIndex((mode,i)=>mode&&!s.zoneDisabled[i]&&s.applied['zone-power'][i]==='ON');
      if(i<0)return null;
      return s.testUntil[i]?{label:'Advance five seconds',run:(m,s)=>advanceTwinflexTime(m,s,5)}:
        {label:'Trigger fictional zone '+(i+1),run:(m,s)=>setTwinflexInput(m,s,i+1,'alarm','smoke')};
    }
  });
}
