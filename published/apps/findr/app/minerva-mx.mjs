import {buildingReplay} from './building-replay.mjs';
import {register,nativeDirectory} from "./practice-labels.mjs";
import {bindFireGuides,fireMenuControls,fireMenuKey} from './fire-quick-guides.mjs?findr_release=0.47.104';
import {withPanelSamples} from './main-fire-sample.mjs';
import {virtualSiteFor} from './virtual-sites.mjs';
import {helpBar} from './onsite.mjs';
import {createHintFeedback} from './emulator-feedback.mjs';
import {MINERVA_STORE_KEY,MINERVA_TRAINING_LOGIN,MINERVA_TRAINING_USERS,canChangeMinervaDemo,changeMinervaBench,carryMinervaBench,minervaBenchView,buildMinervaModel,createMinervaState,restoreMinervaState,pressMinervaKey,setMinervaInput,setMinervaText,minervaView,minervaHint,minervaPath,minervaMenuEntries} from './minerva-mx-engine.mjs?findr_release=0.47.98';
import {minervaGallery,galleryStorageKey,makeMinervaGallery,gallerySeed,galleryTransitions,recordGalleryInput} from './minerva-practice-site.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,attrs='',style='secondary')=>`<button type="button" class="${style}" data-minerva-action="${action}" ${attrs}>${label}</button>`;
const controls=[['SILENCE_BUZZER','Silence buzzer'],['SILENCE_RESOUND','Silence / resound'],['RESET','Reset'],['DAY_NIGHT','Day / night'],['INVESTIGATE_DELAY','Investigate delay'],['EVACUATE','Evacuate']];
const keyLabel=id=>({ENABLE:'Enable key',UP:'↑',DOWN:'↓',SILENCE_BUZZER:'Silence buzzer',SILENCE_RESOUND:'Silence / resound',RESET:'Reset',DAY_NIGHT:'Day / night',INVESTIGATE_DELAY:'Investigate delay',EVACUATE:'Evacuate',FUNCTION:'Function'}[id]||id);
 function led(label,on,color='amber'){return `<span class="minerva-led-label"><i class="minerva-led minerva-led-${color} ${on?'on':''}"></i>${esc(label)}</span>`;}
export function minervaPanelFace(model,state,{variant=state.variant,large=false,key,touch=false}){const v=minervaView(model,state),all=s=>s||state.testActive;const groups=[['GENERAL',led('FIRE',all(v.fire),'red')+led('FAULT',all(v.fault))+led('DISABLED',all(v.disabled))+led('TEST',all(v.test))],['SYSTEM',led('PRE ALARM',state.testActive)+led('DAY MODE',all(v.dayMode))+(variant==='mx2'?led('STATUS 1',state.testActive)+led('STATUS 2',state.testActive):'')],['SOUNDERS',led('ACTIVATED',all(v.sounders))+led('FAULT',state.testActive)+led('DISABLED',all(state.globalIsolations.sounders))],['SIGNALLING',led('ACTIVATED',all(v.fire&&!state.globalIsolations['alarm-signalling']),'red')+led('FAULT',state.testActive)+led('DISABLED',all(state.globalIsolations['alarm-signalling']))],['CONTROLLER',led('POWER ON',true,'green')+led('MAINS FAULT',state.testActive)+led('SYSTEM FAULT',state.testActive)+(variant==='mx'?led('POWER FAULT',state.testActive):'')]];
 const menuKey=line=>touch&&state.mode==='menu'&&/^[0-9] - /.test(line)?fireMenuKey(line[0],line):esc(line)||'&nbsp;';
 const digits=[1,2,3,4,5,6,7,8,9,0],letters=['','*', 'ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
 return `<div class="minerva-face-viewport ${large?'minerva-large':''}"><div class="minerva-cabinet minerva-${variant}" aria-label="Tyco Minerva ${variant.toUpperCase()} simulated front panel"><div class="minerva-module"><div class="minerva-upper"><div class="minerva-display-stack"><div class="minerva-lcd" aria-label="Panel LCD"><div class="minerva-lcd-status"><strong>${variant==='mx2'?'MX2':'MX'} PANEL</strong><span>${esc(model.practiceSite?.siteLabel||'FINDR training site')}</span><span>${v.fire?'FIRE':v.fault?'FAULT':'General'}</span><small>${esc(v.access)}</small></div><div class="minerva-lcd-main">${v.lines.map(line=>`<span>${menuKey(line)}</span>`).join('')}</div><div class="minerva-soft-labels">${v.softkeys.map((label,i)=>`<span>${touch&&label?fireMenuKey('F'+(i+1),label):esc(label)}</span>`).join('')}</div></div><div class="minerva-softkeys">${[1,2,3,4,5].map(i=>key('F'+i)).join('')}</div></div><div class="minerva-keyboard"><div class="minerva-arrows">${key('UP','▲')}${key('DOWN','▼')}</div><div class="minerva-numbers">${digits.map(d=>key(String(d),`<b>${d}</b>${letters[d]?`<small>${letters[d]}</small>`:''}`,d===0?'style="grid-column:2"':'')).join('')}</div></div></div><div class="minerva-lower"><div class="minerva-indications">${groups.map(([title,body])=>`<section><b>${title}</b>${body}</section>`).join('')}</div><div class="minerva-fire-controls">${variant==='mx'?key('ENABLE',`<span class="minerva-keyhole ${state.enabled?'turned':''}"></span><small>0 / I</small>`):''}${controls.flatMap(([id,label])=>id==='EVACUATE'?[variant==='mx2'?key('FUNCTION','Function'):'<span class="minerva-spare-key" aria-label="Unassigned control position"></span>',key(id,esc(label))]:[key(id,esc(label))]).join('')}</div></div>${variant==='mx2'?`<div class="minerva-zone-board"><b>ZONE DISPLAY</b><div>${Array.from({length:80},(_,i)=>`<span><i class="minerva-led minerva-led-red ${state.testActive||v.fire&&i===0?'on':''}"></i>${i+1}</span>`).join('')}</div></div><div class="minerva-mx2-enable">${key('ENABLE',`<span class="minerva-keyhole ${state.enabled?'turned':''}"></span><small>0 / I</small>`)}</div>`:''}</div></div></div>`;
 }
function minervaTouchKeys(v,state,key,sample=false){return `<details class="minerva-card minerva-touch-controls" ${sample||innerWidth<600?'open':''}><summary>Large touch controls</summary><p>These duplicate the labelled physical keys above. They perform the same actions.</p><div class="minerva-readable-display" aria-label="Readable LCD copy">${v.lines.map(line=>`<div>${esc(line)||'&nbsp;'}</div>`).join('')}</div><div class="minerva-touch-soft">${v.softkeys.map((label,i)=>key('F'+(i+1),`F${i+1}<small>${esc(label)||'—'}</small>`)).join('')}</div><div class="minerva-touch-digits">${[1,2,3,4,5,6,7,8,9,'UP',0,'DOWN'].map(id=>key(String(id),state.stage==='text'&&id>=2?String(id)+'<small>'+['ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'][id-2]+'</small>':keyLabel(id))).join('')}</div><div class="minerva-actions">${key('ENABLE',state.enabled?'Enable key ON':'Enable key OFF')}${sample?'':controls.map(([id,label])=>key(id,esc(label))).join('')}</div></details>`;}
function minervaSampleFace(m,s,v){
 const key=(id,label=keyLabel(id),extra='')=>
   `<button type="button" class="minerva-key" data-minerva-key="${esc(id)}" aria-label="${esc(keyLabel(id))}" ${extra}>${label}</button>`;
 const touch=(id,label=keyLabel(id))=>
   `<button type="button" class="minerva-key" data-key="${esc(id)}">${label}</button>`;
 const job=s.printJobs.at(-1);
 const receipt=job?`<details class="minerva-card"><summary>Last fictional print · ${esc(job.title)}</summary>
  ${job.settings.destination?`<p>${esc(job.settings.destination)} · from ${job.settings.howFarBack} · entries ${job.settings.entries} · lowest priority ${job.settings.lowestPriority}</p>
  <p>This preview shows the selected range. Priority is recorded only because the example events have no assigned priorities.</p>`:''}
  ${job.rows.length?job.rows.map(row=>`<div>${esc(row)}</div>`).join(''):'<p>No matching rows</p>'}</details>`:'';
 return minervaPanelFace(m,s,{key})+minervaTouchKeys(v,s,touch,true)+receipt;
}
export function createMinervaController({app,db,toast,showManuals,showFamilyManuals,openSource}){
 let data,model,state,loading,loaded=false,visible=false,token=0,section='panel',variant='mx',guided=null,lessonId=null,hints=true,large=false,mapQuery='',saveChain=Promise.resolve(),saveError='',saving=0,completed={},scenario='normal',savedBaseline,saveConflict=false;
 let galleryBench=null,galleryJournal=null,galleryBusy=false;
 const feedback=createHintFeedback({enabled:true}),active=()=>visible&&location.hash.startsWith('#minerva'),currentLesson=()=>data?.lessons.find(l=>l.id===lessonId);
 function sourceRefs(refs=[]){return `<div class="minerva-refs">${refs.map(ref=>{const source=data.sources.find(s=>s.id===ref.sourceId);return source?button('source',`${esc(source.publication||source.id)} · PDF p${ref.pdfPage}`,`data-source="${esc(source.id)}" data-page="${ref.pdfPage}"`):'';}).join('')}</div>`;}
 async function load(){if(loaded)return;if(loading)return loading;loading=(async()=>{const response=await fetch('./data/minerva-mx.json');if(!response.ok)throw Error('The Minerva reference pack is missing. Finish the offline update and retry.');data=await response.json();const [stored,sound]=await Promise.all([db.setting(MINERVA_STORE_KEY),db.setting('keypad-hint-sound-v1')]);feedback.setEnabled(sound!==false);savedBaseline=stored;variant=['mx','mx2'].includes(stored?.variant)?stored.variant:'mx';model=buildMinervaModel(data,{variant,standaloneDemo:true});state=stored?.state?restoreMinervaState(model,stored.state):createMinervaState(model);guided=model.nodes[stored?.guided]?stored.guided:null;lessonId=data.lessons.some(l=>l.id===stored?.lessonId)?stored.lessonId:null;hints=stored?.hints!==false;large=stored?.large===true;completed=stored?.completed&&typeof stored.completed==='object'?stored.completed:{};loaded=true;})();try{await loading;}finally{loading=null;}}
 function saveStatus(){
  const el=app.querySelector('[data-minerva-save]');if(el)el.textContent=galleryBench?'Fictional Gallery practice site':saveConflict?'A newer practice save exists':saveError?'Not saved — retry':saving?'Saving practice…':'Practice saved on this device';
 }
 function save(){
  if(!loaded||galleryBench||saveConflict)return saveChain;
  const snapshot=structuredClone({schemaVersion:1,state,variant,guided,lessonId,hints,large,completed});
  saving++;saveStatus();
  saveChain=saveChain.catch(()=>{}).then(async()=>{
    if(saveConflict||JSON.stringify(snapshot)===JSON.stringify(savedBaseline))return;
    if(db.compareAndSetSetting){
     if(!await db.compareAndSetSetting(MINERVA_STORE_KEY,savedBaseline,snapshot)){
      saveConflict=true;
      toast?.('A newer Minerva practice save exists. Reload saved practice before repeating changes.');
      if(active())draw();
      return;
     }
    }else await db.setSetting(MINERVA_STORE_KEY,snapshot);
    savedBaseline=snapshot;
  }).then(()=>{saveError='';}).catch(error=>{saveError=error?.message||'Could not save practice.';toast?.('Minerva could not save this practice. Retry when storage is available.');}).finally(()=>{saving--;saveStatus();});
  return saveChain;
 }
 function next(){return guided?minervaHint(model,state,guided):{key:null,arrived:false,reason:'Choose a guided task or find a menu. Hints follow the actual panel state.'};}
 function key(id,label=keyLabel(id),extra=''){const h=next(),hint=hints&&h.key===id;return `<button type="button" class="minerva-key ${hint?'minerva-key-hint':''}" data-minerva-key="${id}" ${hint?'aria-describedby="minerva-next-instruction"':''} aria-label="${esc(keyLabel(id)+(id==='ENABLE'?(state.enabled?' ON — turn off':' OFF — turn on'):''))}" ${extra}>${label}</button>`;}
 function press(id){if(galleryBench&&['EVACUATE','DAY_NIGHT','INVESTIGATE_DELAY','SILENCE_RESOUND','FUNCTION'].includes(id))return;feedback.unlock();const before=next();state=pressMinervaKey(model,state,id);const after=next();if(before.key===id&&state.lastAction.ok)feedback.step({runId:guided||'free',completed:1,total:2});if(after.arrived&&!before.arrived&&guided){completed[guided]={at:new Date().toISOString()};feedback.complete({runId:guided});}save();draw();}
 function coach(){const h=next(),lesson=currentLesson(),n=model.nodes[guided];return `<section class="minerva-card minerva-coach" aria-label="Minerva hints"><div class="minerva-heading"><div><div class="eyebrow">${guided?'GUIDED PANEL HINTS':'HINTS READY'}</div><h2>${esc(lesson?.title||n?.title||'What do you want to practise?')}</h2></div>${button('hints',hints?'💡 Hints on':'💡 Hints off',`aria-pressed="${hints}"`)}</div><p id="minerva-next-instruction" data-minerva-next-key="${hints?h.key||'':''}" data-minerva-arrived="${h.arrived===true}">${hints&&h.key?`Next physical key: <strong>${esc(keyLabel(h.key))}</strong>. `:''}${esc(hints?h.reason:'Hints are hidden. Your route is saved; turn them on to see the next key.')}</p>${h.arrived?'<p class="minerva-arrived">Route reached. No isolation, walk test or configuration change has been confirmed for you.</p>':''}<div class="minerva-actions"><a class="secondary" href="#minerva/learn">Guided call-outs</a><a class="secondary" href="#minerva/map">Find a menu</a>${guided?button('free','End route hints'):''}${button('sound',feedback.isEnabled()?'Sound on':'Sound off',`aria-pressed="${feedback.isEnabled()}"`)}</div>${lesson?`<details ${h.arrived?'open':''}><summary>What to do at this screen</summary><ol>${lesson.steps.map(step=>`<li><strong>${esc(step.title)}</strong><p>${esc(step.instruction)}</p></li>`).join('')}</ol></details>`:''}${n?sourceRefs(n.sourceRefs):''}</section>`;}
 function face(){return minervaPanelFace(model,state,{variant,large,key,touch:true});}
 function activeMenu(v){
  const choices=v.softkeys.map((label,i)=>label&&['F'+(i+1),label,'F'+(i+1)]);
  if(state.mode==='home')choices.unshift(['ENABLE',state.enabled?'Turn key off':'Turn key on']);
  const menu=state.mode==='menu'?minervaMenuEntries(model,state).filter(e=>/^\d$/.test(e.key)):[];
  return fireMenuControls(v.title,choices)+(menu.length?
   '<div class="minerva-menu-rows" role="group" aria-label="Numbered panel choices">'+
   menu.map(e=>fireMenuKey(e.key,e.label,e.key)).join('')+'</div>':'');
 }
 function largeKeys(){return minervaTouchKeys(minervaView(model,state),state,key);}
 function demoDevices(){
  const v=minervaBenchView(model,state),ready=canChangeMinervaDemo(state)&&!guided&&!saveConflict;
  const b=(action,label,enabled,extra='')=>button(action,label,extra+' '+(enabled?'':'disabled'));
  return `<section class="minerva-card" aria-label="Demo devices"><h2>Demo devices</h2>
   <p>MX and MX2 share this fictional two-loop bench. Fit detectors here, then apply them to the FINDR practice configuration. The real commissioning tool is not reproduced. Once configured, use Point Text on the keypad to name a point.</p>
   ${saveConflict?'<p role="status">A newer practice save exists. These changes were not saved.</p>'+button('reload-save','Reload saved practice'):''}
   <div class="minerva-actions">${b('demo-fit','Fit demo detector · Loop A',ready&&v.canFit.A,'data-loop="A"')}${b('demo-fit','Fit demo detector · Loop B',ready&&v.canFit.B,'data-loop="B"')}${b('demo-apply','Apply FINDR bench configuration',ready&&v.canApply)}</div>
   ${v.rows.length?`<ul aria-label="Fitted demo devices">${v.rows.map(d=>`<li><strong>Loop ${d.loop} · Point ${String(d.address).padStart(3,'0')}</strong> · ${esc(d.label)} · ${d.allocated?(d.fitted?'Configured':'Missing detector'):'Unknown Device · waiting for configuration'} ${d.fitted?b('demo-unfit','Unfit point '+d.id,ready,`data-point="${d.id}"`):''}</li>`).join('')}</ul>`:'<p>No extra demo detectors fitted.</p>'}
   ${sourceRefs([{sourceId:'mx-operating-issue5',pdfPage:30}])}
  </section>`;
 }
 function readGallery(){
  try{const raw=localStorage.getItem(galleryStorageKey);if(raw!==null)return recordGalleryInput(JSON.parse(raw),null);}
  catch{ /* Keep the exercise usable without browser persistence. */ }
  return recordGalleryInput(galleryJournal,null);
 }
 function galleryInput(current,fault){
  const next=setMinervaInput(model,current,minervaGallery.device,fault?'Fault':'Normal');
  if(!fault&&!next.fire&&!next.devices.some(device=>device.input==='Fault'))next.buzzer=false;
  return next;
 }
 function replayGallery(value){return galleryTransitions(value).reduce(galleryInput,gallerySeed(model,createMinervaState(model)));}
 function closeGallery(){
  if(!galleryBench)return;
  feedback.pause();({model,state,guided,lessonId,large}=galleryBench);galleryBench=null;
 }
 function openGallery(){
  if(variant!=='mx2'||galleryBench||galleryBusy||!loaded||!virtualSiteFor(location,'main')&&guided)return;
  feedback.pause();galleryBench={model,state,guided,lessonId,large};
  model=makeMinervaGallery(model);guided=null;lessonId=null;
  galleryJournal=readGallery();state=replayGallery(galleryJournal);draw();
  app.querySelector('[data-minerva-action="gallery-fault"]')?.focus({preventScroll:true});
 }
 async function changeGallery(fault){
  if(!galleryBench||galleryBusy)return;
  galleryBusy=true;
  const apply=()=>{
   if(!galleryBench)return;
   const current=readGallery(),events=galleryTransitions(current);
   if(JSON.stringify(events)!==JSON.stringify(galleryTransitions(galleryJournal)))state=replayGallery(current);
   if(fault!==(events.at(-1)??false))state=galleryInput(state,fault);
   galleryJournal=recordGalleryInput(current,fault);
   try{localStorage.setItem(galleryStorageKey,JSON.stringify(galleryJournal));}
   catch{toast?.('Could not save the Gallery log. It remains available in this tab.');}
  };
  try{if(navigator.locks?.request)await navigator.locks.request(galleryStorageKey,apply);else apply();}
  catch{toast?.('Could not update the Gallery practice site. Try again.');}
  finally{galleryBusy=false;}
  if(galleryBench){draw();app.querySelector('[data-minerva-action="gallery-fault"]')?.focus({preventScroll:true});}
 }
 globalThis.addEventListener?.('storage',event=>{
  if(event.key!==galleryStorageKey||!galleryBench||galleryBusy)return;
  galleryJournal=readGallery();state=replayGallery(galleryJournal);draw();
 });
 function galleryMarkup(){
  if(variant!=='mx2'||!galleryBench&&!virtualSiteFor(location,'main'))return '';
  const start='<section class="minerva-card" aria-label="Gallery practice site"><div class="eyebrow">VIRTUAL SITES</div>';
  if(!galleryBench)return start+'<h2>Trace a point fault in the Gallery.</h2><p>Separate fictional MX2 practice site.</p>'+
    button('gallery-open','Open Gallery practice site')+'</section>';
  const active=state.devices.find(device=>device.id===minervaGallery.device).input==='Fault';
  return start+'<h2>FINDR Gallery</h2><p role="status">Store detector · Loop B · Address 19 · Zone 2 · '+(active?'Fault':'Normal')+'</p>'+
    '<p>Use View Status to check the point. The Event Log keeps its fault and return to normal.</p>'+
    '<details><summary>Find the practice menus</summary><p>Use FINDR-only Manager 2 training credentials for View Faults and Event Log. These do not work on a real system.</p></details>'+
    '<div class="minerva-actions">'+button('gallery-fault',active?'Restore Gallery store detector':'Simulate Gallery store detector fault','data-fault="'+!active+'" '+(galleryBusy?'disabled':''))+
    button('gallery-close','Back to training bench')+'</div>'+sourceRefs([{sourceId:'mx-operating-issue5',pdfPage:18},{sourceId:'mx-operating-issue5',pdfPage:22},{sourceId:'mx-operating-issue5',pdfPage:24}])+'</section>';
 }
 function galleryPanel(v){
  return galleryMarkup()+'<div class="minerva-actions">'+button('zoom',large?'Fit panel':'Larger panel')+
    '<details><summary>Fictional practice login</summary><p>Manager 2 training only · ID '+esc(MINERVA_TRAINING_LOGIN.id)+' · PIN '+esc(MINERVA_TRAINING_LOGIN.pin)+
    '</p></details></div>'+face()+largeKeys()+'<div class="minerva-notice" role="status">'+esc(v.notice||'Read the fictional point status on the panel.')+'</div>'+
    '<section class="minerva-card"><h2>'+esc(v.title)+'</h2>'+sourceRefs(v.sourceRefs)+'</section>';
 }
 function panel(){const v=minervaView(model,state);if(galleryBench)return galleryPanel(v);return `${galleryMarkup()}${coach()}${buildingReplay('minerva',state)}<div class="minerva-actions">${button('zoom',large?'Fit panel':'Larger panel')}${button('manuals','Open panel manual')}<details><summary>Fictional practice login</summary><p>These are FINDR training credentials, never manufacturer defaults. Turn ENABLE on, F3 Passcode, enter the two-digit ID, then enter PIN and F5.</p><ul>${MINERVA_TRAINING_USERS.map(u=>`<li>${esc(u.role)}: ID <b>${esc(u.id)}</b> · PIN <b>${esc(u.pin)}</b></li>`).join('')}</ul></details></div>${activeMenu(v)}${face()}${register(nativeDirectory('minerva-mx',model,state))}${demoDevices()}<p class="minerva-appearance-note">Controls follow the MX / MX2 manual figures. Use Large touch controls when the full front panel is too small.</p>${largeKeys()}<div class="minerva-notice" role="status">${esc(v.notice||'Fictional panel ready. Hints never press a key for you.')}</div>${state.pendingTexts.length?'<p class="minerva-notice"><strong>Text saved; Restart required.</strong> Apply through Configuration → 9 Restart. Key OFF discards pending changes. Do not use Back from Configuration.</p>':''}<section class="minerva-card"><h2>${esc(v.title)}</h2><p>${esc(v.node.hint||'Use the physical keys or select a guided call-out.')}</p>${state.mode==='screen'&&state.stage==='text'?`<form data-minerva-text-form><label>Training text-entry helper<textarea data-minerva-text maxlength="160">${esc(state.editor.draft)}</textarea></label><button type="submit" class="primary">Enter this text</button><small>Helper only; use F5 Enter and F4 Yes on the panel to save. Restart applies it.</small></form>`:''}${sourceRefs(v.sourceRefs)}</section><details class="minerva-card"><summary>Fictional input controls and scenario</summary><p>These setup controls represent known simulated inputs. They are not panel buttons or a diagnosis of physical wiring.</p><label>Scenario<select data-minerva-scenario><option value="normal" ${scenario==='normal'?'selected':''}>Normal</option><option value="fault" ${scenario==='fault'?'selected':''}>Detector fault</option><option value="fire" ${scenario==='fire'?'selected':''}>Callpoint active</option></select></label>${button('scenario','Load scenario')}<div class="minerva-device-grid">${state.devices.map(d=>`<article><strong>${esc(d.id)} · ${esc(d.text)}</strong><span>${esc(d.input)}${state.isolations[d.id]?.input?' · input isolated':''}${state.isolations[d.id]?.output?' · output isolated':''}</span><div class="minerva-actions">${button('input','Activate',`data-point="${d.id}" data-value="Active"`)}${button('input','Clear',`data-point="${d.id}" data-value="Normal"`)}${button('input','Fault',`data-point="${d.id}" data-value="Fault"`)}</div></article>`).join('')}</div></details><details class="minerva-card"><summary>Compare the source front panel</summary><img class="minerva-source-photo" src="./${esc(model.selected.panelImage||'panels/tyco-minerva-'+variant+'.webp')}" alt="Manufacturer figure of the Tyco Minerva ${variant.toUpperCase()} panel"><p>${esc(data.sources[0].title)} · ${variant==='mx'?'Fig.1, PDF page3':'Fig.2, PDF page4'}. The source figure is a reference, not a live control.</p>${sourceRefs(model.selected.sourceRefs)}</details>`;}
 function mapResults(){const q=mapQuery.toLowerCase().trim(),nodes=Object.values(model.nodes).filter(n=>!q||[n.title,n.summary,...n.aliases||[],minervaPath(model,n.id)?.map(p=>model.nodes[p.to]?.title||p.to).join(' ')].join(' ').toLowerCase().includes(q));return nodes.map(n=>{const path=minervaPath(model,n.id);return `<article class="minerva-card"><div class="eyebrow">${n.kind==='menu'?'MENU':n.simulationStatus==='reference-only'?'SOURCE BOUNDARY':'DOCUMENTED SCREEN'} · ${esc(n.access||'Source-scoped access')}</div><h3>${esc(n.title)}</h3><p class="minerva-path">${path?'Main menu'+path.map(p=>' → '+p.key+' '+(model.nodes[p.to]?.title||'results')).join(''):'No documented selection number'}</p><p>${esc(n.hint||n.summary||'')}</p>${n.simulationStatus!=='reference-only'&&path?button('guided','💡 Practise with hints',`data-id="${esc(n.id)}"`,'primary'):''}${sourceRefs(n.sourceRefs)}</article>`;}).join('')||'<p>No matching documented menu. Try the wording on the display.</p>';}
 function map(){return `<h2>Find a Minerva menu</h2><p>Firmware 5.0 reference. Every published route comes from the cited manual; source boundaries stay visible.</p><label>Search menus and tasks<input type="search" data-minerva-search value="${esc(mapQuery)}" placeholder="event history, isolate, loop counters…"></label><div class="minerva-map-results">${mapResults()}</div>`;}
 function lessons(){return `<h2>Guided call-outs — with hints</h2><p>Each task highlights the next physical key from the actual current screen. It stops before you confirm an isolation, start a test or save a change.</p><div class="minerva-grid">${data.lessons.map(l=>`<article class="minerva-card"><h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p>${button('lesson','Start with hints',`data-id="${esc(l.id)}"`,'primary')}${sourceRefs(l.sourceRefs)}</article>`).join('')}</div>`;}
 function sources(){return `<h2>Manual and source boundaries</h2><p>${esc(data.scope)}</p>${data.sources.map(s=>`<article class="minerva-card"><h3>${esc(s.title)}</h3><p>${esc(s.edition||s.revision||s.publication||'')} · firmware 5.0</p>${button('source','Open or save manual',`data-source="${esc(s.id)}"`)}<details><summary>Source fingerprint</summary><code>${esc(s.sha256)}</code></details></article>`).join('')}<section class="minerva-card"><h3>Documented limits</h3><ul>${data.boundaries.map(b=>`<li>${esc(typeof b==='string'?b:b.reason||b.summary||b.description||JSON.stringify(b))}</li>`).join('')}</ul><p>Readings, devices, printer requests, menus points and outcomes use a clearly fictional practice site. This emulator cannot verify live wiring, configured cause-and-effect, current installed hardware or other firmware releases.</p></section>`;}
 function draw(){if(!active()||!model)return;const scroll=app.querySelector('.minerva-face-viewport')?.scrollLeft||0,focus=document.activeElement?.dataset.minervaKey;app.innerHTML=`<section class="minerva-trainer"><header class="minerva-heading"><div><div class="eyebrow">FINDR / ADDRESSABLE FIRE PRACTICE</div><h1>Tyco Minerva ${variant.toUpperCase()}</h1><p>MX / MX2 · firmware 5.0 · 17A-05-O Issue 5</p></div><span class="minerva-badge">SIMULATION ONLY</span></header><nav class="minerva-tabs" aria-label="Minerva panel variant"><a href="#minerva/variant/mx" ${variant==='mx'?'aria-current="page"':''}>MX</a><a href="#minerva/variant/mx2" ${variant==='mx2'?'aria-current="page"':''}>MX2</a></nav><nav class="minerva-tabs" aria-label="Minerva sections">${[['panel','Panel'],['learn','Call-out tasks'],['map','Find a menu'],['sources','Manual & sources']].map(([id,label])=>`<a href="#minerva${id==='panel'?'':'/'+id}" ${section===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>${helpBar('minerva',{quick:section==='panel'&&!galleryBench,panelName:'Tyco Minerva '+variant.toUpperCase(),trainerScope:'Firmware 5.0 · 17A-05-O Issue 5',edition:'11/04'})}<p class="small" data-minerva-save></p>${button('retry-save','Retry save',saveError?'':'hidden')}${section==='map'?map():section==='learn'?lessons():section==='sources'?sources():panel()}</section>`;saveStatus();const viewport=app.querySelector('.minerva-face-viewport');if(viewport){viewport.scrollLeft=scroll;if(large&&hints){const target=viewport.querySelector('.minerva-key-hint');if(target){const a=target.getBoundingClientRect(),b=viewport.getBoundingClientRect();if(a.left<b.left||a.right>b.right)viewport.scrollLeft+=a.left-b.left-(b.width-a.width)/2;}}}if(focus)app.querySelector(`[data-minerva-key="${focus}"]`)?.focus({preventScroll:true});bindForms();}
 function bindForms(){const search=app.querySelector('[data-minerva-search]');if(search)search.oninput=()=>{mapQuery=search.value;app.querySelector('.minerva-map-results').innerHTML=mapResults();};const select=app.querySelector('[data-minerva-scenario]');if(select)select.onchange=()=>scenario=select.value;const form=app.querySelector('[data-minerva-text-form]');if(form)form.onsubmit=e=>{e.preventDefault();state=setMinervaText(model,state,form.querySelector('textarea').value);save();draw();};}
 bindFireGuides(app,'.minerva-trainer',()=>{
  const tasks=new Map(data.lessons.map(l=>[l.targetNode,l]));
  return {
   title:'Tyco Minerva '+variant.toUpperCase(),
   menus:Object.values(model.nodes).filter(n=>minervaPath(model,n.id)&&n.id!==model.rootId&&
     (n.id!=='restart'||state.pendingTexts.length)).map(n=>({...n,keywords:tasks.get(n.id)?.title})),
   guide:id=>start(id,tasks.get(id)?.id),
   current:guided&&!next().arrived&&(currentLesson()?.title||model.nodes[guided]?.title),
   resume:()=>{hints=true;draw();}
  };
 });
 function start(target,lesson=null){if(!model.nodes[target]||model.nodes[target].simulationStatus==='reference-only')return;guided=target;lessonId=lesson;hints=true;section='panel';feedback.start(target);save();draw();}
 async function render(nextSection='panel',detail=''){visible=true;const stamp=++token;try{await load();if(stamp!==token||!visible)return;if(!virtualSiteFor(location,'main'))closeGallery();if(nextSection==='variant'&&['mx','mx2'].includes(detail)){variant=detail;model=buildMinervaModel(data,{variant,standaloneDemo:true});state=restoreMinervaState(model,state);if(!virtualSiteFor(location,'main'))save();}section=['map','learn','sources'].includes(nextSection)?nextSection:'panel';if(nextSection==='guided'){start(decodeURIComponent(detail));return;}if(nextSection==='coach'){const lesson=data.lessons.find(l=>l.id===decodeURIComponent(detail));if(lesson){start(lesson.targetNode,lesson.id);return;}}draw();}catch(error){if(stamp===token&&visible)app.innerHTML=`<section class="minerva-card"><h2>Minerva practice could not open.</h2><p>${esc(error.message)}</p>${button('retry','Retry loading')}</section>`;}}
 app.addEventListener('click',e=>{if(!active())return;const physical=e.target.closest('[data-minerva-key]');if(physical){press(physical.dataset.minervaKey);return;}const el=e.target.closest('[data-minerva-action]');if(!el)return;const action=el.dataset.minervaAction;
 if(action==='gallery-open'){openGallery();return;}
 if(action==='gallery-close'&&galleryBench){closeGallery();draw();app.querySelector('[data-minerva-action="gallery-open"]')?.focus({preventScroll:true});return;}
 if(action==='gallery-fault'&&galleryBench){void changeGallery(el.dataset.fault==='true');return;}
 if(galleryBench&&!['zoom','source','manuals'].includes(action))return;
 feedback.unlock();
 if(action==='reload-save'){
  if(!saveConflict||galleryBench)return;
  saveChain.then(()=>{
   if(!active()||!saveConflict)return;
   loaded=false;saveConflict=false;guided=null;lessonId=null;feedback.cancel();
   const [route,detail]=location.hash.split('/').slice(1);
   render(route,detail);
  });
  return;
 }
 if(['demo-fit','demo-unfit','demo-apply'].includes(action)){
  if(el.disabled||!loaded||guided||saveConflict)return;
  const next=changeMinervaBench(model,state,action.slice(5),el.dataset.point||el.dataset.loop);
  if(next!==state){
   state=next;save();draw();
   (el.dataset.loop?app.querySelector('[data-minerva-action="demo-fit"][data-loop="'+el.dataset.loop+'"]'):app.querySelector('[data-minerva-action="demo-apply"]'))?.focus({preventScroll:true});
  }
  return;
 }
 if(action==='retry'){render();return;}if(!loaded)return;if(action==='guided'){location.hash='#minerva/guided/'+encodeURIComponent(el.dataset.id);return;}if(action==='lesson'){const l=data.lessons.find(l=>l.id===el.dataset.id);if(l)location.hash='#minerva/coach/'+encodeURIComponent(l.id);return;}if(action==='hints')hints=!hints;else if(action==='free'){guided=null;lessonId=null;feedback.cancel();location.hash='#minerva';}else if(action==='sound'){feedback.setEnabled(!feedback.isEnabled());db.setSetting('keypad-hint-sound-v1',feedback.isEnabled()).catch(()=>toast?.('The hint sound preference could not be saved.'));}else if(action==='zoom')large=!large;else if(action==='input'){if(!minervaBenchView(model,state).rows.some(p=>p.id===el.dataset.point&&!p.fitted))state=setMinervaInput(model,state,el.dataset.point,el.dataset.value);}else if(action==='scenario'){state=carryMinervaBench(model,createMinervaState(model,{scenarioId:scenario}),state);guided=null;lessonId=null;feedback.cancel();}else if(action==='retry-save'){save();return;}else if(action==='manuals'||action==='source'){const source=action==='source'?data.sources.find(s=>s.id===el.dataset.source):data.sources[0];if(source){if(openSource&&el.dataset.page)Promise.resolve(openSource(source.recordId,Number(el.dataset.page),source.title)).catch(error=>toast?.(error.message));else showManuals?.([source.recordId],source.title);}return;}save();draw();});
 app.addEventListener('findr:request-hints',e=>{if(!active()||e.detail?.engineId!=='minerva'||!guided)return;e.preventDefault();hints=true;section='panel';save();draw();app.querySelector('.minerva-coach')?.scrollIntoView({block:'nearest'});});
 document.addEventListener('keydown',e=>{if(!active()||section!=='panel'||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,button,a,[contenteditable]'))return;const key=/^[0-9]$/.test(e.key)?e.key:({Escape:'F1',Enter:'F5',ArrowUp:'UP',ArrowDown:'DOWN',F1:'F1',F2:'F2',F3:'F3',F4:'F4',F5:'F5'})[e.key];if(key){e.preventDefault();press(key);}});
 return withPanelSamples(app,{render,leave(){if(galleryBench)closeGallery();visible=false;token++;feedback.pause();},async flush(){await saveChain;if(saveError)throw Error(saveError);}},{
    id:'minerva',create:createMinervaState,route:minervaHint,
    press:pressMinervaKey,view:minervaView,
    root:'minerva-trainer',build:buildMinervaModel,
    face:minervaSampleFace,
    action:s=>{
      const device=s.walk?.selected.find(id=>s.devices.some(d=>d.id===id&&d.input==='Active'))||
        s.walk?.selected.find(id=>!s.walk.tested.includes(id));
      if(!device)return null;
      const active=s.devices.find(d=>d.id===device)?.input==='Active';
      return {label:(active?'Restore ':'Trigger ')+device+' · demo',run:(m,s)=>setMinervaInput(m,s,device,active?'Normal':'Active')};
    }
  });
}
