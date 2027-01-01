import {buildingReplay} from './building-replay.mjs';
import {register,nativeDirectory} from "./practice-labels.mjs";
import {bindFireGuides} from './fire-quick-guides.mjs?findr_release=0.47.105';
import {withPanelSamples} from './main-fire-sample.mjs';
import {virtualSiteFor} from './virtual-sites.mjs';
import {xfpBenchRows,freeXfpAddress,fitXfpBench,unfitXfpBench} from './xfp-bench-devices.mjs';
import {xfpTestPoints,buildXfpModel,createXfpState,restoreXfpState,pressXfpKey,setXfpInput,loadXfpScenario,xfpView,nextXfpHint,findXfpRoute,xfpMenuItems,leaveXfp} from './xfp-engine.mjs?findr_release=0.47.98';
import {xfpCollege,xfpCollegeStorageKey,makeXfpCollege,collegeTransitions,recordCollegeInput} from './xfp-apollo-practice-site.mjs';
import {xfpPanelFace} from './xfp-face.mjs';
import {createHintFeedback} from './emulator-feedback.mjs';
import {helpBar} from './onsite.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=v=>structuredClone(v),storeKey=id=>'xfp-trainer-v1:'+id;
const button=(action,label,attrs='',kind='secondary')=>`<button type="button" class="${kind}" data-xfp-action="${action}" ${attrs}>${esc(label)}</button>`;
const printSource={"id":"xfp-user-publisher","title":"XFP User Manual and Log Book","edition":"DFU2000510 Rev 1","publisher":"C-TEC","url":"https://c-tec.com/download?wpdmdl=12093","totalPdfPages":28};
const printSummary="32-zone only. Print the fictional event log using the optional demo printer, or practise closing the printer fault. No physical printer is used.";
const printReference={"sourceId":"xfp-user-publisher","pdfPage":16,"section":"Event log functions"};
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now());
// Only the standalone trainer uses this FINDR shortcut, never the course engine.
const canChangeXfpDemoDevice=s=>s.mode==='home'&&!s.activeTest&&!s.monitorRestore&&!s.walkZones?.length;
export function changeXfpDemoDevice(model,state,add,target){
 if(!canChangeXfpDemoDevice(state)||model.fixture?.practiceSiteId)return state;
 return add?fitXfpBench(model,state,target??1):unfitXfpBench(state,target??xfpBenchRows(state).findLast(p=>p.fitted)?.id);
}
export function createXfpController({app,db,toast=()=>{},showManuals=()=>{},showFamilyManuals}){
 let data,model,state,variant='32',section='panel',visible=false,token=0,pending,queue=Promise.resolve(),loaded=false,saveError='',saving=0,run=null,guided=null,selectedLoaded=false,completed={},hints=true,zoom='fit',scenarioChoice='normal',lampTimer=null;
 let printerOnline=false,printJob=null,collegeBench=null,collegeJournal=null,collegeBusy=false,lessonBench=null;
 const lastSaved=new Map();
 const feedback=createHintFeedback();
 const lesson=()=>model?.lessons.find(l=>l.id===run?.lessonId),step=()=>lesson()?.steps[run?.index||0];
 const hint=()=>!hints?null:guided?findXfpRoute(model,state,guided):run&&!run.done?nextXfpHint(model,state,{lessonId:run.lessonId,stepIndex:run.index}):null;
 const active=()=>visible&&model&&location.hash.startsWith('#xfp');
 function refs(items=[]){return items.filter(r=>r.sourceId===model.sourceId||r.sourceId==='xfp-user'||r.sourceId===printSource.id).map(r=>{const source=data.sources.find(s=>s.id===r.sourceId);return source?.id===printSource.id?`<a class="secondary" href="${esc(source.url+'#page='+r.pdfPage)}" target="_blank" rel="noopener noreferrer">${esc(source.edition)} · PDF p${r.pdfPage} ↗</a>`:source?`<button class="secondary" type="button" data-xfp-action="source" data-source="${esc(source.id)}">${esc(source.edition)} · PDF p${r.pdfPage}</button>`:'';}).join('');}
 function saveStatus(){
  const el=app.querySelector('#xfp-save-status');if(!el)return;
  el.textContent=collegeBench?'Fictional College practice site':saveError?'Not saved · '+saveError:saving?'Saving practice…':'Practice saved on this device';
  let retry=el.parentElement?.querySelector('[data-xfp-action="retry-save"]');
  if(saveError&&!retry&&el.parentElement){
    retry=document.createElement('button');retry.type='button';retry.className='secondary';retry.dataset.xfpAction='retry-save';
    el.after(retry);
  }
  if(retry){retry.hidden=!saveError;retry.textContent=loaded?'Retry save':'Reload saved practice';}
 }
 function save(){
  if(!loaded||!state||collegeBench)return queue;
  const payload=clone({version:1,variant,state,completed,run,guided,hints,zoom,...(lessonBench?{lessonBench}:{})}),key=storeKey(variant);
  saving++;saveStatus();
  queue=queue.catch(()=>{}).then(async()=>{
    const baseline=lastSaved.get(key)??null;
    if(JSON.stringify(payload)===JSON.stringify(baseline))return;
    let written;
    if(db.compareAndSetSetting)written=await db.compareAndSetSetting(key,baseline,payload);
    else{
      const current=(await db.setting(key))??null;
      written=JSON.stringify(current)===JSON.stringify(baseline);
      if(written)await db.setSetting(key,payload);
    }
    if(!written){
      loaded=false;
      throw Error('A newer practice save exists in another tab. Reload saved practice, then repeat your change.');
    }
    lastSaved.set(key,payload);saveError='';
  }).catch(e=>{saveError=e?.message||'Storage is unavailable.';toast(saveError);})
    .finally(()=>{saving--;if(visible)saveStatus();});
  return queue;
 }
 async function flush(){await queue;if(saveError)throw Error(saveError);}
 function advance(key,input){if(!run||run.done||state.lastAction?.ok===false)return;const current=step();if(!current)return;let done=current.routeNode?findXfpRoute(model,state,current.routeNode).done===true:current.expectedInput?Object.entries(current.expectedInput).every(([k,v])=>input?.[k]===v):current.expectedKeys?.[0]===key;if(!done)return;run.index++;while(lesson().steps[run.index]?.routeNode&&findXfpRoute(model,state,lesson().steps[run.index].routeNode).done)run.index++;feedback.step({runId:run.id,completed:run.index,total:lesson().steps.length});if(run.index>=lesson().steps.length){run.done=true;completed[run.lessonId]={at:new Date().toISOString()};feedback.complete({runId:run.id});}}
 function mutate(reducer,key,input){if(!loaded){toast('Retry reading saved progress before practising.');return;}state=reducer(state);advance(key,input);save();draw();}
 function printing(s=state){return variant==='32'&&s?.nodeId==='print-history'&&s.mode==='form';}
 function printerExit(s,message){
  const next=pressXfpKey(model,s,'ESCAPE');
  return {...next,message,lastAction:{ok:true,message}};
 }
 function press(key){
  if(collegeBench&&!['KEY_SWITCH','MENU','MORE','UP','DOWN','ACCEPT','ESCAPE','RESET','SILENCE_INTERNAL'].includes(key))return;
  feedback.unlock();
  mutate(s=>{
   if(printing(s)){
    if(printJob?.status==='fault'&&key==='RESET'){
     printJob=null;
     return printerExit(s,'Demo printer fault closed. The event log and fire state are unchanged.');
    }
    if(printJob?.status==='printing'&&key==='ESCAPE'){
     printJob.status='stopped';
     return printerExit(s,'Demo print stopped. The event log is unchanged.');
    }
    if(key!=='KEY_SWITCH')return s;
   }
   const next=pressXfpKey(model,s,key);
   if(!printing(s)&&printing(next)){
    printJob=printerOnline?{status:'printing',events:clone(next.history).reverse(),count:0}:{status:'fault'};
    if(!printerOnline)return {...next,message:'No demo printer attached. Press Control Panel Reset to close this printer message.'};
    if(!printJob.events.length){printJob.status='done';return printerExit(next,'There are no fictional events to print.');}
    return {...next,message:'Demo print started. Advance the practice printer below, or press Escape to stop.'};
   }
   if(printing(s)&&!printing(next))printJob=null;
   return next;
  },key);
 }
 function input(value){feedback.unlock();
  if(value.type==='demo-printer-toggle'){
   if(!loaded||variant!=='32'||printing())return;
   printerOnline=!printerOnline;printJob=null;draw();return;
  }
  if(value.type==='demo-printer-step'){
   if(!loaded||!printing()||printJob?.status!=='printing')return;
   const count=++printJob.count;
   if(count===printJob.events.length){printJob.status='done';state=printerExit(state,'Demo print complete. The event log is unchanged.');save();}
   draw();app.querySelector('[data-xfp-input="demo-printer-step"]:not(:disabled)')?.focus({preventScroll:true});return;
  }
  if(value.type==='hold-escape')printJob=null;
  if(value.type==='demo-device-add'||value.type==='demo-device-remove'){
   if(!loaded||run||guided)return;
   const add=value.type==='demo-device-add',next=changeXfpDemoDevice(model,state,add,add?value.loop:value.id);
   if(next!==state){
    state=next;save();draw();
    app.querySelector('[data-xfp-input="demo-device-add"]:not(:disabled)')?.focus({preventScroll:true});
   }
   return;
  }
  mutate(s=>setXfpInput(model,s,value),null,value);
 }
 async function loadData(){if(data)return;if(!pending)pending=fetch('./data/xfp.json').then(r=>{if(!r.ok)throw Error('XFP trainer data could not load.');return r.json();}).then(d=>{data={...d,sources:[...d.sources,printSource]};}).catch(e=>{pending=null;throw e;});await pending;}
 async function loadVariant(id,stamp){if(model&&variant===id)return true;closeCollege();await flush();if(stamp!==token)return false;const m=buildXfpModel(data,{variant:id});let saved,read=true,error='';try{saved=await db.setting(storeKey(id));}catch(e){read=false;error='Saved progress could not be read. Retry before practising.';}if(stamp!==token||!visible)return false;
  variant=id;model=m;printerOnline=false;printJob=null;lastSaved.set(storeKey(id),saved??null);
  if(id==='32'){
   const old=m.nodesById['print-history'],node={...old,kind:'demo-print',summary:printSummary,simulationStatus:'implemented',sourceRefs:[...old.sourceRefs,printReference]};
   m.nodesById['print-history']=node;m.nodes=m.nodes.map(n=>n.id===node.id?node:n);
  }if(!virtualSiteFor(location,'main'))db.setSetting('xfp-trainer-selected-variant-v1',id).catch(()=>{});state=restoreXfpState(m,saved?.state);if(printing())state=printerExit(state,'Saved practice restored. The demo printer is not connected.');completed=saved?.completed&&typeof saved.completed==='object'?clone(saved.completed):{};run=saved?.run&&m.lessons.some(l=>l.id===saved.run.lessonId)&&Number.isInteger(saved.run.index)&&saved.run.index>=0&&saved.run.index<=m.lessons.find(l=>l.id===saved.run.lessonId).steps.length?clone(saved.run):null;
  lessonBench=run&&saved?.lessonBench?restoreXfpState(m,saved.lessonBench):null;
  guided=m.nodesById[saved?.guided]?saved.guided:null;hints=saved?.hints!==false;zoom=saved?.zoom==='large'?'large':'fit';loaded=read;saveError=error;scenarioChoice=state.scenarioId;return true;
 }
 function startLesson(id){closeCollege();printJob=null;if(!loaded)return;const l=model.lessons.find(x=>x.id===id);if(!l)return;lessonBench??=leaveXfp(model,state);state=loadXfpScenario(model,state,l.scenarioId);run={id:uid(),lessonId:id,index:0,done:false};guided=null;hints=true;section='panel';feedback.start(run.id);save();draw();}
 function restoreLessonBench(){if(lessonBench){state=lessonBench;lessonBench=null;}}
 bindFireGuides(app,'.xfp-root',()=>({
  title:'C-TEC XFP · '+variant+' zone',lessons:model.lessons,start:startLesson,
  menus:model.nodes.filter(n=>n.hintsRoute&&n.kind!=='root'&&(!n.variants||n.variants.includes(variant))&&
    (!n.condition||xfpMenuItems(model,lessonBench||state,n.parentId).includes(n.id))&&
    (n.parentId!=='network'||(lessonBench||state).networkCard)),
  guide:startGuided,returnToBench:!!lessonBench,
  current:run&&!run.done?lesson()?.title:guided&&!hint()?.done&&model.nodesById[guided]?.label,
  resume:()=>{hints=true;draw();}
 }));
 function startGuided(id){closeCollege();if(!model.nodesById[id])return;restoreLessonBench();guided=id;run=null;hints=true;section='panel';save();draw();}
 const escapeHint='<small>Hold the panel Escape key to leave access.</small>';
 function inputButton(value,label,disabled=false){return button('input',label,`data-xfp-input="${esc(value.type)}" data-input="${esc(JSON.stringify(value))}" ${disabled?'disabled':''}`);}
 function coach(){const h=hint();if(!run&&!guided)return `<p class="xfp-task-link"><a href="#xfp/learn">Choose a guided call-out task →</a></p>`;
  const l=lesson(),current=step(),label=guided?model.nodesById[guided].label:l?.title;return `<section class="xfp-card xfp-coach" data-xfp-step="${run?.index||0}" data-hint-key="${esc(h?.key||'')}"><h2>${esc(label)}</h2><p>${run?.done?'✓ Task completed':guided&&h?.done?'You reached the documented option. Changes require your own physical keys.':esc(current?.title||'Follow the physical keys to the selected menu.')}</p>${run?`<p>Step ${Math.min(run.index+1,l.steps.length)} of ${l.steps.length}</p>`:''}${h&&!run?.done?`<p role="status">${esc(h.blocked||h.text||'Use the highlighted physical key.')}${h.key?' · '+esc(h.key.replaceAll('_',' ')):''}</p>${h.input&&h.input.type!=='hold-escape'?inputButton(h.input,current?.expectedInput?current.title:h.text||h.blocked):''}`:''}<div class="xfp-actions">${button('hints',hints?'Hide hints':'SHOW HINTS')}${button('sound',feedback.isEnabled()?'Hint sound on':'Hint sound off')}${button('stop','End guided task')}${run?button('restart','Restart fictional task'):''}</div><div class="xfp-refs">${refs(current?.sourceRefs||model.nodesById[guided]?.sourceRefs||[])}</div></section>`;
 }
 function demoDevicesMarkup(){
  const inGuide=Boolean(guided||run),ready=loaded&&canChangeXfpDemoDevice(state)&&!inGuide;
  const reason=inGuide?'End the guided task before changing the demo inventory.':state.activeTest||state.monitorRestore||state.walkZones?.length?'Finish the simulated test before changing the demo inventory.':state.mode!=='home'?'Return to the panel home screen to change the demo inventory.':!loaded?'Restore saved practice before changing the demo inventory.':'';
  if(collegeBench)return '';
  const rows=xfpBenchRows(state);
  const actions=Array.from({length:model.loopCount},(_,i)=>inputButton({type:'demo-device-add',loop:i+1},
    'Fit demo detector · Loop '+(i+1),!ready||freeXfpAddress(model,state,i+1)===null)).join('');
  return `<section class="xfp-card" aria-label="Demo devices"><h2>Demo devices</h2>
    <p>Fit devices here, then use the panel’s <b>Find New Devices</b> to accept and assign them. Device names on this XFP are configured in the PC tool, not on the keypad.</p>
    <div class="xfp-actions">${actions}${inGuide?button('stop','End guided task'):''}</div>${reason?`<p>${esc(reason)}</p>`:''}
    ${rows.length?`<ul>${rows.map(p=>`<li><p><b>Loop ${p.loop} · Device ${p.address}</b> · ${esc(p.learned?(p.fitted?'Enrolled · Zone '+p.zone:'Device missing'):'Unknown Device · not enrolled')}</p>
      ${p.fitted?inputButton({type:'demo-device-remove',id:p.id},'Unfit L'+p.loop+' D'+p.address,!ready):''}</li>`).join('')}</ul>`:'<p>No extra demo detectors fitted.</p>'}
    <small>Fictional bench only. No connection to a panel or PC tool.</small></section>`;
 }
 function printerMarkup(){
  if(variant!=='32')return '';
  const paper=printJob?.events?.slice(0,printJob.count)||[];
  return `<section class="xfp-card" aria-label="Demo event printer"><h2>Demo event printer</h2><p>Fictional output only. No device is contacted.</p><div class="xfp-actions">${inputButton({type:'demo-printer-toggle'},printerOnline?'Disconnect demo printer':'Connect demo printer',printing())}${printJob?.status==='printing'?inputButton({type:'demo-printer-step'},'Print next event'):''}</div>${printJob?.status==='stopped'?'<p>Print stopped.</p>':printJob?.status==='done'?'<p>Print complete.</p>':''}${paper.length?`<ol aria-label="Printed demo events">${paper.map(e=>`<li>${esc(e.text)}</li>`).join('')}</ol>`:''}</section>`;
 }
 function readCollege(){
  try{const value=localStorage.getItem(xfpCollegeStorageKey);if(value!==null)return recordCollegeInput(JSON.parse(value),null);}
  catch{ /* Keep using this tab when storage is unavailable. */ }
  return recordCollegeInput(collegeJournal,null);
 }
 const collegeInput=(state,missing)=>setXfpInput(model,state,{type:'college-device-fault',point:xfpCollege.device,missing});
 function replayCollege(value){return collegeTransitions(value).reduce(collegeInput,createXfpState(model));}
 function closeCollege(){
  if(!collegeBench)return;
  if(lampTimer){clearTimeout(lampTimer);lampTimer=null;}
  feedback.pause();({model,state,run,guided,printJob,printerOnline}=collegeBench);collegeBench=null;
 }
 function openCollege(){
  if(variant!=='32'||collegeBench||collegeBusy||!loaded||(!virtualSiteFor(location,'main')&&Boolean(run&&!run.done||guided)))return;
  if(lampTimer){clearTimeout(lampTimer);lampTimer=null;}
  feedback.pause();collegeBench={model,state,run,guided,printJob,printerOnline};
  model=makeXfpCollege(model);run=null;guided=null;printJob=null;printerOnline=false;
  collegeJournal=readCollege();state=replayCollege(collegeJournal);
  draw();app.querySelector('[data-xfp-action="college-fault"]')?.focus({preventScroll:true});
 }
 async function changeCollege(missing){
  if(!collegeBench||collegeBusy)return;
  collegeBusy=true;
  const apply=()=>{
   if(!collegeBench)return;
   const current=readCollege(),events=collegeTransitions(current);
   if(JSON.stringify(events)!==JSON.stringify(collegeTransitions(collegeJournal)))state=replayCollege(current);
   if(missing!==(events.at(-1)??false))state=collegeInput(state,missing);
   collegeJournal=recordCollegeInput(current,missing);
   try{localStorage.setItem(xfpCollegeStorageKey,JSON.stringify(collegeJournal));}
   catch{toast('Could not save the College log. It remains available in this tab.');}
  };
  try{if(navigator.locks?.request)await navigator.locks.request(xfpCollegeStorageKey,apply);else apply();}
  catch{toast('Could not update the College practice site. Try again.');}
  finally{collegeBusy=false;}
  if(collegeBench){draw();app.querySelector('[data-xfp-action="college-fault"]')?.focus({preventScroll:true});}
 }
 globalThis.addEventListener?.('storage',event=>{
  if(event.key!==xfpCollegeStorageKey||!collegeBench||collegeBusy)return;
  collegeJournal=readCollege();state=replayCollege(collegeJournal);draw();
 });
 function collegeMarkup(){
  if(variant!=='32'||!collegeBench&&!virtualSiteFor(location,'main'))return '';
  const start='<section class="xfp-card" aria-label="College practice site"><div class="eyebrow">VIRTUAL SITES</div>';
  if(!collegeBench)return start+'<h2>Trace a missing device at the College.</h2><p>Use the 32-zone Apollo cabinet in a separate fictional site.</p>'+
    button('college-open','Open College practice site',!loaded?'disabled':'')+'</section>';
  const missing=state.inputs.missing;
  return start+'<h2>FINDR College</h2><p role="status">Library detector · Loop 2 · Address 18 · Zone 5 · '+(missing?'Missing':'Connected')+'</p>'+
    '<p>Use More and Display Fault Events to identify the point. After restoring it, check Display Event History.</p><div class="xfp-actions">'+
    button('college-fault',missing?'Restore Library detector':'Simulate missing Library detector','data-missing="'+!missing+'" '+(collegeBusy?'disabled':''))+
    button('college-close','Back to training bench')+'</div><div class="xfp-refs">'+refs([{sourceId:'xfp32',pdfPage:17},{sourceId:'xfp32',pdfPage:19}])+'</div></section>';
 }
 function collegePanel(v,node){
  const rows=state.devices.map(d=>'<li><strong>L'+d.loop+' D'+d.address+'</strong> · '+esc(d.location)+' · Zone '+d.zone+
    (state.connected.some(connected=>connected.id===d.id)?' · Connected':' · Missing')+'</li>').join('');
  return collegeMarkup()+'<div class="xfp-layout"><div>'+xfpPanelFace(model,v,{zoom})+
    '<div class="xfp-actions">'+button('zoom',zoom==='large'?'Fit panel to screen':'Enlarge physical controls','data-zoom="'+(zoom==='large'?'fit':'large')+'"')+
    escapeHint+'</div><p role="status" class="xfp-message">'+esc(state.message)+'</p>'+
    (node?'<div class="xfp-card"><h3>'+esc(node.label)+'</h3><div class="xfp-refs">'+refs(node.sourceRefs)+'</div></div>':'')+
    '</div><aside class="xfp-controls"><section class="xfp-card"><h3>Fictional loop devices</h3><ul>'+rows+'</ul></section></aside></div>';
 }
 function walkControls(){
  if(!state.walkZones.length)return '';
  const points=xfpTestPoints(state);
  return '<section class="xfp-card" data-walk-points><h3>Walk test · '+points.filter(d=>d.tested).length+' of '+points.length+' inputs tested</h3>'+
    '<p>Zones on test · '+state.walkZones.join(', ')+'</p><div class="xfp-actions">'+
    (points.map(d=>inputButton({type:'test-trigger',point:d.id},
     'Z'+d.zone+' · L'+d.loop+' D'+d.address+' · '+(d.location||d.type)+' · '+(d.reason||(d.tested?'Test again':'Trigger')),!!d.reason)).join('')||
     '<p>No learned inputs in the selected zones.</p>')+
    (state.testPulse?inputButton({type:'end-pulse'},'End fictional sounder pulse'):'')+'</div>'+
    '<p>Use the panel to restore each zone when finished. The event log keeps the test records.</p></section>';
 }
 function diagnosticControls(){
  if(state.activeTest?.kind==='blink')return '<div class="xfp-card"><h3>Demo LED sweep</h3><p>Follow the fictional circuit one step at a time. Press Escape to stop.</p>'+inputButton({type:'sweep-step'},'Next LED step')+'</div>';
  if(state.monitorRestore)return '<p class="xfp-card">Demo readings · AV is the current value, ZP the normal value, FP the fire value and ATL the alarm threshold. The point is temporarily disabled. Escape restores its previous state.</p>';
  if(['fault-events','disabled-events','test-events','fire-events'].includes(state.nodeId))return '<p>Use Up and Down to scroll. Press More for details.</p>';
  return '';
 }
 function panel(){const v=xfpView(model,state),h=hint(),node=model.nodesById[state.nodeId];if(collegeBench)return collegePanel(v,node);if(printing()){
   if(printJob?.status==='fault')v.lcdLines=['Printer fault','Check connections / paper'];
   if(printJob?.status==='printing')v.lcdLines=['Printing Event '+printJob.events[printJob.count]?.sequence,'Press ESC to stop printing'];
  }return `${collegeMarkup()}${coach()}${buildingReplay('xfp',state)}<div class="xfp-layout"><div>${xfpPanelFace(model,v,{hintKey:h?.input?.type==='hold-escape'?'ESCAPE':h?.key,zoom})}${diagnosticControls()}${walkControls()}${register(nativeDirectory('ctec-xfp',model,state))}${demoDevicesMarkup()}${printerMarkup()}<div class="xfp-actions">${button('zoom',zoom==='large'?'Fit panel to screen':'Enlarge physical controls',`data-zoom="${zoom==='large'?'fit':'large'}"`)}${escapeHint}</div><p role="status" class="xfp-message">${esc(state.message)}</p>${node?`<div class="xfp-card"><h3>${esc(node.label)}</h3><p>${esc(node.summary)}</p><p>${node.simulationStatus==='reference-only'?'Source reference only; no hardware result is simulated.':'Fictional practice operation.'}</p><div class="xfp-refs">${refs(node.sourceRefs)}</div></div>`:''}</div><aside class="xfp-controls"><section class="xfp-card"><h2>Training cover &amp; access</h2><p>Access level ${state.accessLevel} · NVM ${state.nvmUnlocked?'unlocked':'locked'} · ${state.coverOpen?'cover removed':'cover fitted'}</p><p>Opening the cover does not grant installer access. Use the documented four-digit code through the panel menu.</p><div class="xfp-actions">${inputButton({type:'cover',open:!state.coverOpen},state.coverOpen?'Refit training cover':'Remove training cover')}${state.coverOpen?inputButton({type:'nvm',enabled:!state.nvmUnlocked},state.nvmUnlocked?'Remove NVM link · lock memory':'Fit NVM link · unlock memory'):''}${state.coverOpen?inputButton({type:'network-card',fitted:!state.networkCard},state.networkCard?'Remove fictional network card':'Fit fictional network card'):''}</div>${state.nvmUnlocked?'<p>Memory remains unlocked until the NVM link is removed, even if the cover is refitted.</p>':''}</section><section class="xfp-card"><h2>Fictional site inputs</h2><label for="xfp-scenario">Load a fresh practice scenario</label><select id="xfp-scenario">${model.scenarios.map(x=>`<option value="${esc(x.id)}" ${scenarioChoice===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>${button('scenario','Load fresh fictional scenario')}<p>Loading a scenario replaces this cabinet’s current practice configuration. Other cabinet progress, manuals and Fault Finder logs are retained.</p><div class="xfp-actions">${inputButton({type:'clear-inputs'},'Restore fictional physical inputs')}</div></section><details class="xfp-card"><summary>Programmed fictional devices</summary><p>${esc(model.fixture.notice)}</p>${state.devices.map(d=>`<p><b>L${d.loop} D${d.address}</b> · ${esc(d.location||'No programmed label')}<br>${esc(d.type)} · ${d.input?'Zone '+d.zone:'Sounder group '+d.group}${state.disabled.devices.includes(d.id)?' · Disabled':''}</p>`).join('')||'<p>No devices in the fictional database.</p>'}</details></aside></div>`;}
 function lessonsMarkup(){return `<p>Starting a task loads its labelled fictional scenario. Every highlighted key must be pressed by you.</p><div class="xfp-lessons">${model.lessons.map(l=>`<article class="xfp-card"><small>${completed[l.id]?'✓ Completed':l.steps.length+' steps'}</small><h2>${esc(l.title)}</h2><p>${esc(l.summary)}</p>${button('lesson','SHOW HINTS',`data-lesson="${esc(l.id)}"`,'primary')}</article>`).join('')}</div>`;}
 function sourcesMarkup(){return `<section class="xfp-card"><h2>Source &amp; scope</h2><p>${esc(model.modelScope)}</p><p>A working trainer is not physical-panel verification.</p><ul>${model.knownLimits.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>${button('manuals','All manuals for this variant','', 'primary')}</section>${data.sources.filter(s=>s.id===model.sourceId||s.id==='xfp-user').map(s=>`<article class="xfp-card"><h2>${esc(s.title)}</h2><p>${esc(s.edition)} · ${s.totalPdfPages} PDF pages</p>${button('source','Open manual archive record',`data-source="${esc(s.id)}"`)}<a class="secondary" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Publisher/source PDF ↗</a><details><summary>Document verification</summary><p>SHA-256 <code>${esc(s.sha256)}</code></p></details></article>`).join('')}`;}
 function mapMarkup(){return `<p>All documented options are indexed below. A reference-only function does not return a simulated hardware measurement. Some level-2 functions have no verified position in the level-3 tree; their hints use the source’s level-2 route.</p><div class="xfp-lessons">${model.nodes.filter(n=>n.kind!=='root'&&(!n.variants||n.variants.includes(variant))).map(n=>`<article class="xfp-card"><small>Access ${n.minLevel} · ${n.simulationStatus==='reference-only'?'Reference only':'Practice available'}</small><h3>${esc(n.label)}</h3><p>${esc(n.summary)}</p>${n.hintsRoute?button('guided','SHOW HINTS',`data-node="${esc(n.id)}"`):''}<div class="xfp-refs">${refs(n.sourceRefs)}</div></article>`).join('')}</div>`;}
 function draw(){cancelEscape();if(!active())return;if(state.mode==='lamps'&&!lampTimer)lampTimer=setTimeout(()=>{lampTimer=null;if(active()&&state.mode==='lamps')mutate(s=>setXfpInput(model,s,{type:'end-lamp-test'}));},2000);else if(state.mode!=='lamps'&&lampTimer){clearTimeout(lampTimer);lampTimer=null;}const focused=document.activeElement?.dataset?.xfpKey,scroll=app.querySelector('.xfp-face-viewport')?.scrollLeft||0;app.innerHTML=`<section class="xfp-root conventional-root"><div class="conventional-top"><a class="back" href="#emulator">← Emulators</a><span id="xfp-save-status" role="status"></span>${saveError?button('retry-save',loaded?'Retry save':'Reload saved practice'):''}</div><header class="conventional-heading"><div><div class="eyebrow">FINDR / ADDRESSABLE FIRE TRAINING</div><h1>C-TEC XFP</h1><p>${esc(model.title)} · ${esc(model.part)} · Apollo XP95 fictional fixture</p></div><span class="conventional-badge">SIMULATION ONLY</span></header><nav class="xfp-tabs" aria-label="XFP variant"><a href="#xfp/variant/32" ${variant==='32'?'aria-current="page"':''}>32 zone · metal</a><a href="#xfp/variant/16" ${variant==='16'?'aria-current="page"':''}>16 zone · plastic</a></nav><nav class="xfp-tabs" aria-label="XFP trainer sections">${[['panel','Panel'],['learn','Call-out tasks'],['map','Menu map'],['sources','Manuals & sources']].map(([id,label])=>`<a href="#xfp${id==='panel'?'':'/'+id}" ${section===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>${helpBar('xfp',{variant,quick:section==='panel'&&!collegeBench&&!printing(),trainerScope:model.modelScope})}${section==='learn'?lessonsMarkup():section==='sources'?sourcesMarkup():section==='map'?mapMarkup():panel()}</section>`;saveStatus();const viewport=app.querySelector('.xfp-face-viewport');if(viewport)viewport.scrollLeft=scroll;if(focused)app.querySelector(`[data-xfp-key="${focused}"]`)?.focus({preventScroll:true});if(zoom==='large'){const target=app.querySelector('[data-xfp-key="'+(hint()?.key||'MENU')+'"]');if(target&&viewport){const b=target.getBoundingClientRect(),v=viewport.getBoundingClientRect();if(b.left<v.left||b.right>v.right)viewport.scrollLeft+=b.left-v.left-(v.width-b.width)/2;}}}
 async function render(nextSection='panel',detail='',options={}){const stamp=++token;visible=true;try{await loadData();if(!selectedLoaded){try{const selected=await db.setting('xfp-trainer-selected-variant-v1');if(['16','32'].includes(selected))variant=selected;}catch{}selectedLoaded=true;}let id=nextSection==='guided'&&detail==='print-history'?'32':['16','32'].includes(String(options.variant))?String(options.variant):nextSection==='variant'?String(detail):variant;if(!['16','32'].includes(id))id='32';if(!await loadVariant(id,stamp)||stamp!==token)return;section=['learn','map','sources'].includes(nextSection)?nextSection:'panel';if(section!=='panel'||!virtualSiteFor(location,'main'))closeCollege();if(nextSection==='coach'&&detail){const requested=decodeURIComponent(detail);if(run?.lessonId===requested){section='panel';draw();}else startLesson(requested);return;}if(nextSection==='guided'&&detail){startGuided(decodeURIComponent(detail));return;}draw();}catch(e){if(stamp===token&&visible)app.innerHTML=`<div class="empty"><h2>XFP trainer could not open.</h2><p>${esc(e.message)}</p>${button('retry','Try again')}</div>`;}}
 async function handle(action,target){feedback.unlock();if(action==='retry'){await render();return;}if(!model)return;
  if(action==='college-open'){openCollege();return;}
  if(action==='college-close'&&collegeBench){closeCollege();draw();app.querySelector('[data-xfp-action="college-open"]')?.focus({preventScroll:true});return;}
  if(action==='college-fault'&&collegeBench){await changeCollege(target.dataset.missing==='true');return;}
  if(collegeBench&&!['zoom','sound','source'].includes(action))return;
  if(action==='input'){const value=JSON.parse(target.dataset.input);if(value?.type!=='hold-escape')input(value);return;}if(action==='lesson'){startLesson(target.dataset.lesson);return;}if(action==='guided'){startGuided(target.dataset.node);return;}if(action==='restart'){startLesson(run?.lessonId);return;}if(action==='stop'){restoreLessonBench();run=null;guided=null;feedback.pause();save();draw();return;}if(action==='hints'){hints=!hints;save();draw();return;}if(action==='sound'){feedback.setEnabled(!feedback.isEnabled());db.setSetting('keypad-hint-sound-v1',feedback.isEnabled()).catch(()=>{});draw();return;}if(action==='zoom'){zoom=target.dataset.zoom;save();draw();return;}if(action==='scenario'){if(!loaded)return;lessonBench=null;run=null;guided=null;printJob=null;state=loadXfpScenario(model,state,scenarioChoice);save();draw();return;}if(action==='manuals'){await flush();if(showFamilyManuals)showFamilyManuals(model.panelId);else showManuals(data.sources.filter(s=>s.id===model.sourceId||s.id==='xfp-user').map(s=>s.recordId),model.title+' manuals');return;}if(action==='source'){const source=data.sources.find(s=>s.id===target.dataset.source);if(source){await flush();showManuals([source.recordId],source.title);}return;}if(action==='retry-save'){if(!loaded){model=null;saveError='';await render('variant',variant);}else{await save();draw();}}}
 // A quick press is Escape / digit 4. Only a continuous hold leaves access.
 const escapeSelector='button[data-xfp-key="ESCAPE"]';
 let escapeHold=null,blockEscapeClick=false;
 function cancelEscape(block=true){
  if(!escapeHold)return;
  clearTimeout(escapeHold.timer);
  if(escapeHold.pointerId!=null)blockEscapeClick=block;
  escapeHold=null;
 }
 function startEscape(button,pointer){
  if(!button||button.disabled||escapeHold)return;
  const hold={button,pointerId:pointer?.pointerId,x:pointer?.clientX,y:pointer?.clientY};
  escapeHold=hold;
  hold.timer=setTimeout(()=>{
   cancelEscape();
   if(active()&&section==='panel'&&button.isConnected)input({type:'hold-escape'});
  },700);
 }
 app.addEventListener('pointerdown',e=>{
  if(!active()||section!=='panel')return;
  cancelEscape();
  if(!e.isPrimary||e.button!==0)return;
  blockEscapeClick=false;
  startEscape(e.target.closest(escapeSelector),e);
 });
 document.addEventListener('pointermove',e=>{
  if(escapeHold?.pointerId!==e.pointerId)return;
  const {x,y,button}=escapeHold;
  if(Math.hypot(e.clientX-x,e.clientY-y)>8||!button.contains(document.elementFromPoint(e.clientX,e.clientY)))cancelEscape();
 });
 document.addEventListener('pointerup',e=>{if(e.pointerId===escapeHold?.pointerId)cancelEscape(false);});
 document.addEventListener('pointercancel',e=>{if(e.pointerId===escapeHold?.pointerId)cancelEscape();});
 document.addEventListener('scroll',()=>{if(escapeHold?.pointerId!=null)cancelEscape();},true);
 globalThis.addEventListener?.('blur',()=>cancelEscape());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelEscape();});
 app.addEventListener('contextmenu',e=>{if(active()&&e.target.closest(escapeSelector))e.preventDefault();});
 app.addEventListener('click',e=>{if(!active())return;const key=e.target.closest('[data-xfp-key]');if(key&&!key.disabled){if(blockEscapeClick&&e.detail&&key.dataset.xfpKey==='ESCAPE')return;press(key.dataset.xfpKey);return;}const target=e.target.closest('[data-xfp-action]');if(target&&!target.disabled)handle(target.dataset.xfpAction,target).catch(e=>toast(e.message));});
 app.addEventListener('change',e=>{if(active()&&e.target.id==='xfp-scenario')scenarioChoice=e.target.value;});
 app.addEventListener('findr:request-hints',e=>{if(!active()||e.detail?.engineId!=='xfp'||!run&&!guided)return;e.preventDefault();hints=true;section='panel';save();draw();app.querySelector('.xfp-coach')?.scrollIntoView({block:'nearest'});});
 document.addEventListener('keydown',e=>{
  if(!active()||section!=='panel'||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,a,[contenteditable]'))return;
  if(e.target.closest('button')&&!e.target.closest('[data-xfp-key]'))return;
  if(e.key==='Escape'){e.preventDefault();startEscape(app.querySelector(escapeSelector));return;}
  const key={ArrowUp:'UP',ArrowDown:'DOWN',ArrowRight:'ACCEPT',ArrowLeft:'ESCAPE','1':'UP','2':'ACCEPT','3':'DOWN','4':'ESCAPE'}[e.key];
  if(key){e.preventDefault();press(key);}
 });
 document.addEventListener('keyup',e=>{
  if(e.key!=='Escape'||!escapeHold||escapeHold.pointerId!=null)return;
  const {button}=escapeHold;
  cancelEscape();
  if(active()&&section==='panel'&&button.isConnected)press('ESCAPE');
 });
 function leave(){cancelEscape();if(!visible)return;visible=false;token++;if(lampTimer){clearTimeout(lampTimer);lampTimer=null;}feedback.pause();if(collegeBench){closeCollege();return;}if(state){const cleanup=Boolean(printing()||state.activeTest||state.monitorRestore||state.testPulse);if(printing())state=printerExit(state,'Demo print ended.');printJob=null;printerOnline=false;state=leaveXfp(model,state);if(cleanup)save();}}
 return withPanelSamples(app,{render,leave,flush},{
    id:'xfp',create:createXfpState,route:findXfpRoute,
    press:pressXfpKey,view:xfpView,
    root:'xfp-root conventional-root',build:buildXfpModel,face:(m,s,v)=>xfpPanelFace(m,v),
    memory:(m,s,enabled)=>setXfpInput(m,s,{type:'nvm',enabled}),
    expire:(m,s)=>setXfpInput(m,s,{type:'end-lamp-test'}),
    action:s=>s.activeTest?.kind==='blink'?{
      label:'Next LED step',run:(m,s)=>setXfpInput(m,s,{type:'sweep-step'})
    }:xfpTestPoints(s).some(d=>!d.reason)?{
      label:s.testPulse?'End test pulse':'Trigger fictional detector',
      run:(m,s)=>setXfpInput(m,s,{type:s.testPulse?'end-pulse':'test-trigger',point:xfpTestPoints(s).find(d=>!d.reason)?.id})
    }:null
  });
}
