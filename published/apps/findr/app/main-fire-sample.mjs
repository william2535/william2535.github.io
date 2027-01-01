import {buildingReplay} from './building-replay.mjs';
// A short-lived session on the same fascia and engine as the directory panel.
// Never read a user's lesson, access settings, saved events or custom site.
import {guidedReports,takeSampleOrigin} from './main-menu-paths.mjs';
import {xfpMenuItems} from './xfp-engine.mjs';
import {minervaRequiredRank,prepareMinervaSample} from './minerva-mx-engine.mjs';

const xfpCommission=new Set('network comms-mode panel-number loop-learn find-new assign day-night dst sounder-mode earth'.split(' '));
const scenarios={'loop-learn':'new-device','find-new':'new-device','zone-test-off':'zone-test','fire-events':'fire','fault-events':'missing','view-disablement':'zone-disabled','logs-disablement':'zone-disabled','view-fire':'fire','view-fault':'fault',
 'events-disables':'disabled-zone','events-fires':'fire','events-faults':'zone-fault',accept:'fault',faults:'fault','event-filter':'fault'};
const minervaRoleChoices=Array.from({length:9},(_,i)=>[i+1,i<7?'Operator '+(i+1):'Manager '+(i-6)]);
// Existing source-reviewed engineer menu roots that are not counted as new
// main map entries. Access is a labelled fictional session, never a PIN.
const engineerEntry={
 'gent-vigilon':new Set(['test-engineer','safe-setup-first']),
};
const gentCustomerTargets=new Set('enable-device disable-device enable-zone disable-zone edit-device edit-io edit-zone edit-local edit-custom save'.split(' '));
const gentSafeScreens=new Set('main setup safe-setup-first safe-setup-more safe-setup-group safe-device-menu safe-device-more safe-select-device safe-select-loop safe-pick-command safe-enter-address'.split(' '));
// The fictional role belongs only to the disposable map exercise. The full
// simulator still handles its own practice credential and saved sessions.
function gentSampleRole(s,branch,engineering=false){
 const nodeId=engineering?'safe-setup-first':branch+'-user';
 return {...s,authenticatedLevel:engineering?3:2,nodeId,menuOpen:true,trail:['main',branch,nodeId],form:{},cursor:0,viewMode:null,message:''};
}
const gentEngineerMenus=new Set(['test-engineer','test-engineer-more','test-engineer-tests','safe-setup-first','safe-setup-more','safe-setup-group','safe-device-menu','safe-device-more']);
const approvedSample=(id,target)=>Object.hasOwn(guidedReports,id)&&(guidedReports[id].split(' ').includes(target)||engineerEntry[id]?.has(target));
const twinflexRoles=[['1','Normal (1)'],['2A','User (2A)'],['2B','Supervisor (2B)'],['3A','Engineer (3A)']];
export function sampleStart(id,target,m,{create,route,press},{demoRole,minervaRole,nanoRole,xfpScenario='normal'}={}){
 if(!approvedSample(id,target))return null;
 const role=id==='twinflex'&&target==='root'?(twinflexRoles.some(([r])=>r===demoRole)?demoRole:'2B'):null;
 const gentRestore=id==='gent-vigilon'&&(target==='enable-device'?'disabled-device':target==='enable-zone'?'disabled-zone':null);
 let s=create(m,{scenarioId:role==='1'||id==='twinflex'&&target==='events'?'zone-fault':gentRestore||scenarios[target]||(id==='xfp'&&['root1','root2','root3'].includes(target)&&['normal','fire','missing','earth'].includes(xfpScenario)?xfpScenario:'normal'),...(id==='gent-nano'?{deviceDisablementLevel:3}:{})});
 // Synthetic roles are local to the sample. No code entry or saved session changes.
 if(id==='twinflex'){
  s.accessLevel=role||(['software','pb-baud','pb-rate','panel-details','peripheral','pb-config','activate-outputs','activate-fire-relay','activate-fault-relay','activate-monitored-1','activate-monitored-2','test-inputs','test-input-prog-1','test-input-prog-2','test-input-monitored'].includes(target)?'3A':
   ['events','events-fires','events-faults','events-disables'].includes(target)?'1':
   ['events-warnings','tests','test-controls','test-lcd','test-leds','test-buzzer','test-keyboard'].includes(target)?'2A':'2B');
  if(target==='root')s.menuOpen=true;
 }
 if(id==='minerva'){
  const rank=target==='main'&&minervaRoleChoices.some(([r])=>r===minervaRole)?minervaRole:minervaRequiredRank(m,target);
  if(!Number.isInteger(rank)||rank>9)return null;
  s=prepareMinervaSample(m,s,target);
  Object.assign(s,{enabled:true,accessRank:rank});
 }
 if(id==='xfp'){
  s.accessLevel=m.nodesById[target].minLevel||1;
  // Only this disposable commissioning fixture has the cover open and memory link fitted.
  if(xfpCommission.has(target))Object.assign(s,{coverOpen:true,nvmUnlocked:true,
   networkCard:['network','comms-mode','panel-number'].includes(target)});
  if(target==='root2'){s.history=[...s.history,{sequence:0,text:'Fictional inspection completed'},{sequence:0,text:'Fictional system review opened'}];}
  if(target==='disabled-events')s.disabled.zones=[1];
  if(target==='test-events')s.walkZones=[1];
 }
 if(id==='gent-nano'&&!/^(logs|view-)/.test(target)){const level=target==='user'&&nanoRole===1?1:2;Object.assign(s,{accessLevel:level,authenticatedLevel:level===2?2:0});}
 if(id==='gent-vigilon'&&target.startsWith('zone-test-')){
  Object.assign(s,{authenticatedLevel:3,nodeId:'test-engineer',menuOpen:true,trail:['main','test-engineer'],form:{}});
 }
 if(id==='gent-vigilon'&&gentCustomerTargets.has(target)){
  if(target==='save'){s.labels.local='RIVERSIDE DEMO PANEL';s.dirty=true;}
  s=gentSampleRole(s,/^(enable|disable)-/.test(target)?'control':'setup');
 }
 if(id==='gent-vigilon'&&target==='safe-select-device')s=gentSampleRole(s,'setup',true);
 if(id==='gent-vigilon'&&target==='clock'){
  Object.assign(s,{authenticatedLevel:2,nodeId:'setup-user',menuOpen:true,trail:['main','setup','setup-user'],form:{}});
 }
 if(id==='gent-vigilon'&&engineerEntry[id].has(target)){
  const node=m.nodes[target];if(!node||node.accessLevel!==3||!node.sourceRefs?.length)return null;
  return {...s,authenticatedLevel:3,nodeId:target,menuOpen:true,trail:['main',target],form:{},viewMode:null};
 }
 if(id==='gent-vigilon'&&['diag-test','diag-histfire','diag-card-status','view-map','info-status-reference'].includes(target)){
  Object.assign(s,{authenticatedLevel:2,nodeId:'info-user',menuOpen:true,trail:['main','info','info-user']});
 }
 for(let step=0;step<64&&s.nodeId!==target;step++){
  if(['login','code'].includes(s.mode)||s.nodeId?.endsWith('pin'))return null;
  const hint=route(m,s,target);
  if(hint.keys){
   if(!hint.found||hint.nodeIds?.some(id=>id.endsWith('pin')))return null;
   s=hint.keys.reduce((current,k)=>press(m,current,k),s);
   break;
  }
  if(!hint.key)return null;
  s=press(m,s,hint.key);
 }
 return s.nodeId===target?s:null;
}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=id=>id==='minerva'?'minerva-mx':id;
const variants={xfp:['32','16'],minerva:['mx','mx2']};
const allowed={
 'gent-vigilon':/^(MENU_ON_OFF|F[1-4]|PREVIOUS|NEXT|ENTER|DELETE|[0-9])$/,
 'gent-nano':/^(LEFT_SOFT|RIGHT_SOFT|NEXT|PLUS|MINUS|UP|DOWN|LEFT|RIGHT)$/,
 xfp:/^(MENU|ACCEPT|UP|DOWN|ESCAPE|MORE)$/,
 twinflex:/^(ESC|ENTER|UP|DOWN|LEFT|RIGHT|HASH|[0-9])$/,
 minerva:/^(F[1-5]|[0-9]|UP|DOWN|ENABLE)$/,
};
// The root Info sample stays inside read-only operator menu pages. Returning to
// the main menu requires the real Menu On/Off key; no protected access flow.
const gentInfoScreens=new Set(['main','info','info-more','info-label','info-label-more',
 'history','active','active-card','info-events','diag-fault','diag-fault-card',
 'diag-disable','diag-disable-card','diag-warning','diag-warning-card',
 'view-device','view-device-loop','view-io','view-io-device','view-io-loop','view-zone','view-local']);
const gentCustomerScreens=new Set([...gentCustomerTargets,...'main control control-user enable disable enable-more disable-more enable-device-loop disable-device-loop setup setup-user setup-more modify modify-label modify-label-more edit-device-loop edit-device-label edit-zone-label edit-local-label edit-custom-label edit-io-device edit-io-loop edit-io-label'.split(' '),...gentInfoScreens]);
const extraScreens={'gent-nano':['weekly-running','main','status','settings','settings-system','user-alarms'],'gent-vigilon':['diag-events-more','diag-events-test','view-device-loop','view-io-device','view-io-loop']};
const keyAttrs=['data-key','data-xfp-key','data-twinflex-key','data-minerva-key'];
const readKey=el=>keyAttrs.map(k=>el.getAttribute(k)).find(Boolean);

export function reopenWalk(model,state,{route,press}){
 if(state.nodeId!=='engineer'||!state.walkZones?.length)return null;
 let next=state;
 for(let i=0;i<40&&next.nodeId!=='walk-test';i++){
  const {key}=route(model,next,'walk-test');
  if(!['UP','DOWN','ACCEPT'].includes(key))return null;
  next=press(model,next,key);
 }
 return next.nodeId==='walk-test'?next:null;
}

// The original controller retains its directory, course, virtual site and guided URLs.
export function withPanelSamples(app,controller,spec){
 const {id,build,face,view,press}=spec;
 const valid=new Set([...guidedReports[id].split(' '),...(extraScreens[id]||[]),...(engineerEntry[id]||[]),...(id==='gent-vigilon'?gentEngineerMenus:[])]);
 let token=0,timer,sourceData;
 function close(){
  token++;clearTimeout(timer);timer=null;
 }
 function leave(){close();controller.leave();}
 async function render(section,target,...rest){
  close();
  if(section!=='sample')return controller.render(section,target,...rest);
  controller.leave();
  const stamp=token,hash=location.hash;
  const live=()=>stamp===token&&hash===location.hash;
  const home=takeSampleOrigin(hash,id);
  const unavailable=()=>{if(live())app.innerHTML=`<section class="empty"><p>Sample unavailable for this panel.</p><a href="${esc(home)}">Return to map</a></section>`;};
  if(!valid.has(target)||!approvedSample(id,target))return unavailable();
  try{
   app.innerHTML='<p role="status">Opening fictional panel…</p>';
   if(!sourceData){
    const response=await fetch('./data/'+source(id)+'.json');
    if(!response.ok)throw Error('Missing panel fixture');
    const data=await response.json();
    if(!live())return;
    sourceData=data;
   }
   let model,state,variant,finished=false,notice='',demoRole='2B',minervaRole=1,nanoRole=2,xfpScenario='normal';
   const gentWalk=id==='gent-vigilon'&&target.startsWith('zone-test-');
   const gentCustomer=id==='gent-vigilon'&&gentCustomerTargets.has(target);
   const gentSafe=id==='gent-vigilon'&&target==='safe-select-device';
   const allowedKey=key=>allowed[id].test(key)||gentCustomer&&(
     ['RESET','SILENCE_ALARMS','CANCEL_BUZZER'].includes(key)||
     model.nodes[state.nodeId]?.field?.kind==='text'&&/^(INSERT|SHIFT|LEFT|RIGHT|SPACE|[A-Z.;-])$/.test(key));
   const gentPrinter=id==='gent-vigilon'&&target==='printer';
   const gentDisplay=id==='gent-vigilon'&&target==='test-eng';
   const gentInfo=id==='gent-vigilon'&&target==='info';
   const gentEngineer=id==='gent-vigilon'&&engineerEntry[id].has(target);
   const nanoExplore=id==='gent-nano'&&target==='user';
   const nanoReviewed=id==='gent-nano'&&['clock','sectors','zones','other-alarms','day-night','loop-repair','user','user-system','weekly-menu','user-loop','engineering','engineering-system','versions'].includes(target);
   const minervaExplore=id==='minerva'&&target==='main';
   const minervaReviewed=id==='minerva';
   const xfpDisable=id==='xfp'&&target.startsWith('disable')&&target!=='disabled-events';
   const xfpBench=id==='xfp'&&xfpCommission.has(target);
   const xfpReviewed=xfpBench||id==='xfp'&&['root1','root2','root3','commissioning','engineer'].includes(target);
   const xfpSafe=new Set(['root1','root2','root3','commissioning','engineer','fire-events','fault-events','disabled-events','test-events','lamps','alarm-counter','event-log','history','fitted','database','versions','psu','current']);
   if(xfpBench)for(const menu of xfpCommission)xfpSafe.add(menu);
   const twinflexExplore=id==='twinflex'&&target==='root';
   const twinflexReviewed=id==='twinflex'&&['root','panel-details','peripheral','pb-config','enable-disable','disable-remote','disable-sounders','disable-delays','disable-zone','activate-outputs','activate-fire-relay','activate-fault-relay','activate-monitored-1','activate-monitored-2','test-inputs','test-input-prog-1','test-input-prog-2','test-input-monitored'].includes(target);
   function restart(version,role=demoRole,rank=minervaRole,level=nanoRole){
    clearTimeout(timer);timer=null;notice='';finished=false;variant=version;demoRole=role;minervaRole=rank;nanoRole=level;
    model=build(structuredClone(sourceData),{variant,standaloneDemo:true});
    state=sampleStart(id,target,model,spec,{demoRole,minervaRole,nanoRole,xfpScenario});
    if(!state)return unavailable();
    if(nanoReviewed&&target==='loop-repair')state=spec.fault(model,state,'loop-open',true);
    draw();
   }
   function take(next){
    if(!live())return;
    // A parent may be outside this exercise. Render that return screen, then
    // end the exercise before accepting a key on any unrelated branch.
    if(xfpDisable&&next.nodeId&&!['root2','disablements','disabled-events'].includes(next.nodeId)&&!next.nodeId.startsWith('disable-')){
     notice='Open Set/Clear Disablements or review active disablements.';draw();return;
    }
    if(xfpReviewed&&next.nodeId&&!xfpSafe.has(next.nodeId)){notice='This branch is outside the reviewed read-only practice. Choose another menu.';draw();return;}
    if(nanoReviewed&&next.nodeId==='pin'){
     notice='This option requires a different fictional access context. No PIN entry is enabled here.';draw();return;
    }
    if(nanoReviewed&&!valid.has(next.nodeId)){
     notice='This option is outside the reviewed Nano sample.';draw();return;
    }
    if(minervaReviewed&&next.mode==='home'&&next.enabled&&state.pendingTexts.length&&!next.pendingTexts.length){
     // A deliberate Restart returns to the same sample to verify applied text.
     state=next;finished=false;draw();return;
    }
    if(minervaReviewed&&next.nodeId&&!valid.has(next.nodeId)){
     notice='This option is not included in the reviewed fictional menus.';draw();return;
    }
    if(gentCustomer||gentSafe){
     if(next.nodeId==='setup-pin'||gentCustomer&&next.nodeId==='control-pin'){
      next=gentSampleRole(next,next.nodeId.split('-')[0],gentSafe);
     }
     if(next.menuOpen&&!(gentSafe?gentSafeScreens:gentCustomerScreens).has(next.nodeId)){
      notice=gentSafe?'This exercise covers Set Up and SAFE addresses only.':'This sample covers sensing, zones, labels, Save and Info. Choose another branch.';
      draw();return;
     }
     state=next;draw();return;
    }
    if(gentPrinter&&next.menuOpen&&!['main','control','printer','printer-confirm'].includes(next.nodeId)){
     notice='This printer exercise stays in Control and Printer.';draw();return;
    }
    if(gentWalk&&next.menuOpen&&!['test-engineer','test-engineer-more','test-engineer-tests','zone-test-mode','zone-test-on','zone-test-off'].includes(next.nodeId)){
     notice='Use the Test branch of the fictional engineering menu.';draw();return;
    }
    if(gentEngineer&&next.menuOpen&&!gentEngineerMenus.has(next.nodeId)){
     notice='This branch is outside the reviewed engineering menu exploration. No codes or configuration writes are available.';draw();return;
    }
    if(gentInfo&&next.menuOpen&&!gentInfoScreens.has(next.nodeId)){
     notice='This branch is outside the read-only Info exploration.';draw();return;
    }
    if(!gentInfo&&(next.nodeId?.endsWith('pin')||['login','code'].includes(next.mode)||
       (!valid.has(next.nodeId)&&!['screen','menu','home',undefined].includes(next.mode)))){
     notice='This option is outside the sample.';draw();return;
    }
    // Keep a Twinflex exploration session in the reviewed tree. Unsupported
    // branches are visible in the original menu, but cannot open in this sample.
    if(twinflexReviewed&&!valid.has(next.nodeId)){
     notice='This branch is not yet verified in the fictional free-exploration sample. Choose a reviewed menu at this access level.';draw();return;
    }
    state=next;finished=gentPrinter?false:gentEngineer&&!state.menuOpen||!gentInfo&&(!(xfpReviewed&&(state.mode==='home'||xfpSafe.has(state.nodeId)))&&!valid.has(state.nodeId)||(id==='twinflex'&&!state.menuOpen)||(id==='gent-nano'&&!nanoReviewed&&['main','status'].includes(state.nodeId)));draw();
   }
   function draw(){
    if(!live())return;
    const v=view(model,state);
    const variantButtons=(variants[id]||[]).map(x=>`<button type="button" class="secondary" data-version="${x}" aria-pressed="${x===variant}">${x.toUpperCase()}</button>`).join(' ');
    const xfpScenarioPicker=xfpReviewed&&/^root[123]$/.test(target)?`<label>Fictional site condition <select data-xfp-scenario>${[['normal','Normal'],['fire','Fire event'],['missing','Missing device'],['earth','Earth fault']].map(([value,label])=>`<option value="${value}" ${value===xfpScenario?'selected':''}>${label}</option>`).join('')}</select></label>`:'';
    const roleButtons=twinflexExplore?twinflexRoles.map(([role,label])=>`<button type="button" class="secondary" data-demo-role="${role}" aria-pressed="${role===demoRole}">${label}</button>`).join(''):'';
    const nanoRoleButtons=nanoExplore?[1,2].map(rank=>`<button type="button" class="secondary" data-nano-role="${rank}" aria-pressed="${rank===nanoRole}">${rank===1?'Normal · Level 1':'Customer · Level 2'}</button>`).join(''):'';
    const minervaRolePicker=minervaExplore?`<details><summary>Fictional sample role</summary><p>For physical passcode entry, open the full emulator. The role below only changes this separate reference sample.</p><label>Reference sample role <select data-minerva-role>${minervaRoleChoices.map(([rank,label])=>`<option value="${rank}" ${minervaRole===rank?'selected':''}>${label}</option>`).join('')}</select></label><p>A different role starts a fresh sample. Only reviewed local menu functions open.</p></details>`:'';
    const walkPending=id==='xfp'&&target==='walk-test'&&state.nodeId==='engineer'&&state.walkZones.length>0;
    const action=(!finished||walkPending)&&spec.action?.(state);
    const nanoCycle=nanoReviewed&&Object.values(state.testCycles)[0];
    const loopFault=nanoReviewed&&state.faults['loop-open'];
    const nanoPoints=nanoReviewed&&state.accessLevel===2?model.fixture.devices.filter(d=>
      (state.weeklyTest||state.testZones.includes(d.zone))&&['sensor','mcp'].includes(d.type)
      &&!state.disabledZones.includes(d.zone)&&!state.disabledDevices.includes(d.id)):[];
    const nanoCue=nanoReviewed?[
     nanoCycle?(nanoCycle.phase==='sound'?'Test active · '+nanoCycle.device:'Silenced · waiting for automatic reset'):
       state.lastEvent?.type==='test-reset'?'Test reset · '+state.lastEvent.device:state.message,
     loopFault?(loopFault.physicalActive!==false?'Open circuit present. Restore the fictional wiring first.':'Cause restored. Select Repair on the panel to clear the indication.'):'',
     state.nodeId==='zones'?'Next selects the field. Plus or minus changes the draft. Save applies this zone.':'',
     state.testZones.length?'Zones on test '+state.testZones.join(', '):'',
    ].filter(Boolean).join(' · '):'';
    const cycle=gentWalk&&Object.values(state.testCycles)[0];
    const testPoints=gentCustomer?model.fixture.devices.filter(d=>d.type==='sensor'):gentWalk?model.fixture.devices.filter(d=>state.testZones.includes(d.zone)&&['sensor','mcp'].includes(d.type)):[];
    const gentCue=gentSafe?[
     'Fictional engineer · UserCode selects the practice role',
     state.message,
     Object.entries(state.safeAddresses).map(([key,value])=>key+' → SAFE '+value).join(', ')||'No SAFE addresses stored',
     state.nodeId==='safe-select-device'?'Try device 3 on loop 1. Choose an unused address, such as 23.':'',
     !state.menuOpen?'Menu → Set Up → UserCode to revisit this loop. Replay clears all practice addresses.':'',
    ].filter(Boolean).join(' · '):gentCustomer?[
     'Fictional customer · UserCode selects the practice role',
     state.message,
     state.disabledZones.length||state.disabledDevices.length?'Disabled '+[...state.disabledZones,...state.disabledDevices].join(', '):'No disablements',
     state.dirty?'Unsaved label · Menu → Set Up → UserCode → <etc> → Save. Reset discards unsaved labels.':'No pending edits',
     state.nodeId==='save'?'Local label '+state.labels.local+' · F2 saves to simulated memory.':'',
     model.nodes[state.nodeId]?.field?.kind==='text'?'Use the panel keyboard and Enter to accept the label.':'',
     state.nodeId?.startsWith('edit-io')?'I/O lines 1–4 · device 4 on loop 1':'',
     /^(enable|disable)-device/.test(state.nodeId)?'Try sensor 1 on loop 1.':'',
     /^(enable|disable)-zone/.test(state.nodeId)?'Try zone 2 with the office sensor.':'',
     !state.menuOpen?'Menu opens the same site. Replay starts again.':'',
    ].filter(Boolean).join(' · '):gentWalk?[
     'Fictional engineer · '+(state.testZones.length?'Zones on test '+state.testZones.join(', '):'No zones on test'),
     cycle?'Five-second test cycle · '+cycle.device:state.message,
     state.nodeId==='zone-test-mode'?'F2 On or F1 Off':state.nodeId?.startsWith('zone-test-')?'Enter zone 1–3 and press F2. F4 quits the menu.':'',
    ].filter(Boolean).join(' · '):gentPrinter?'Demo printer '+(state.printer.enabled?'On':'Off')+' · '+state.printer.feeds+' lines fed · '+state.printer.tests+' tests. Menu → Control → Printer.':
     gentDisplay?(state.displayTestRemainingMs?'Display test active':'F1 tests the display for four seconds.'):
     id==='gent-vigilon'&&target==='clock'?(state.message||'Fictional clock · adjust the draft and press F4 to apply within this exercise.'):'';

    const twinflexCue=id==='twinflex'&&!finished?(v.notice|| (state.diagnostic==='test-output'?'Test the selected sample output with 1 or 2. ESC restores normal operation.':state.diagnostic==='test-input'?'Use the fictional input control to check line 3. ENTER ends the test.':state.nodeId==='enable-disable'?'Use 1–4 and ENTER to select a function. ESC returns to review current events and logs.':state.nodeId.startsWith('disable-')?'Fictional panel only. Select a zone if requested, then 1 to disable or 2 to enable. ENTER applies. ESC returns.':state.nodeId==='time-date'?'Editing '+['date (DDMMYY)','time (HHMMSS)'][state.fieldIndex]+' · UP/DOWN selects the field. ENTER confirms; ESC cancels.':state.nodeId==='root'?({'1':'Normal: fictional active fault; view current events only.','2A':'User: current events and local display tests.','2B':'Supervisor: current events, zone tests, enable and disable, local clock and logs.','3A':'Engineer practice includes input and output tests, software and bus readouts and supervisor menus. Configuration writes are not available in this sample.'}[state.accessLevel]||'Choose a reviewed menu.'):'')) : '';
    const xfpCue=xfpBench?[
     'Isolated level 3 · '+(state.nvmUnlocked?'demo memory link fitted':'memory locked'),
     state.networkCard?'Demo network card fitted':'',
     state.nodeId==='loop-learn'&&state.editor?.stage===2?'Escape runs Learn and preserves labels. Accept opens the erase confirmation.':'',
     state.nodeId==='find-new'&&state.editor?.stage===2?'Accept chooses this device. Escape rejects it.':'',
     state.message,
    ].filter(Boolean).join(' · '):'';
    const status=notice||xfpCue||nanoCue||gentCue||(xfpDisable?'Fictional level 2. Confirm changes with Accept. Escape returns to the menu to review or restore disablements. '+(state.message||''):id==='xfp'&&target==='blink'?'Demo circuit · select a loop and direction, then advance the LEDs. Escape stops the sweep.':id==='xfp'&&target==='monitor'?'Demo readings only. Escape restores the previous point status.':id==='xfp'&&target==='time-date'?state.message||'Set the fictional clock using Up, Down and Accept.':gentEngineer?(finished?'Returned to normal practice display. Replay or return to the main panel.':'Fictional Level 3 engineering · browse the documented Set Up/Test/Eng menus; unreviewed actions remain reference only.'):'')||(id==='gent-nano'&&target==='engineering'?'Customer-mode Engineering readouts. Level 3/4 commissioning remains reference only.':'')||(minervaReviewed&&(v.notice||state.pendingTexts.length&&'Pending text only. 9 Restart applies it from Configuration. Key OFF discards it.'||finished&&'This fictional session has ended. Replay opens a fresh sample.'||v.node?.hint))||(xfpReviewed?'Fictional access level '+state.accessLevel+' · use the panel Menu, arrows, Accept and Escape. Only reviewed read-only branches open.':'')||(gentInfo?'Explore Active, Historic, Events and Labels. Use Menu On/Off to exit; then reopen Info. Other branches are not enabled in this read-only sample.':'')||twinflexCue||(walkPending?(state.testPulse?'Fictional detector recorded. Test pulse active.':'Zones in test · '+state.walkZones.join(', ')):finished?'Returned from the sample. Replay or return to the map.':'Only keys for this sample are active. Practice progress stays unchanged.');
    const old=app.querySelector('[data-panel-sample]'),scroll=old?.querySelector('[class*="-viewport"],[class*="-panel-scroll"]')?.scrollLeft||0;
    app.innerHTML=`<section class="${spec.root}" data-panel-sample="${target}"><a class="back" href="${esc(home)}">← Back to map</a>
      <p class="eyebrow">FINDR · FICTIONAL PANEL</p>
      <div class="gent-inline">${variantButtons}<button type="button" class="secondary" data-replay>Replay</button>
      ${nanoRoleButtons?`<details><summary>Set up a separate read-only sample</summary><p>On the full panel, use its physical access keys.</p><div class="gent-inline">${nanoRoleButtons}</div></details>`:''}
      ${minervaRolePicker}${xfpScenarioPicker}
      ${roleButtons?`<details><summary>Set up a separate reference sample</summary><p>On the full panel, use its fictional code / enable key.</p><div class="gent-inline">${roleButtons}</div></details>`:''}
      ${xfpBench?`<button type="button" class="secondary" data-xfp-link>${state.nvmUnlocked?'Relock demo memory':'Fit demo memory link'}</button>`:''}
      ${loopFault&&loopFault.physicalActive!==false?'<button type="button" class="secondary" data-nano-wiring>Restore fictional wiring</button>':''}
      ${nanoPoints.map(d=>`<button type="button" class="secondary" data-nano-point="${esc(d.id)}" ${nanoCycle?'disabled':''}>Test ${esc(d.zone+' · '+d.label)}</button>`).join('')}
      ${gentWalk&&!state.menuOpen?'<button type="button" class="secondary" data-resume-test>Return to fictional Test/Eng</button>':''}
      ${testPoints.map(d=>`<button type="button" class="secondary" data-zone-point="${esc(d.id)}" ${cycle?'disabled':''}>${state.inputs[d.id]==='fire'?'Restore':'Trigger'} ${esc(d.zone+' · '+d.label)}</button>`).join('')}
      ${walkPending?'<button type="button" class="secondary" data-walk-return>Return to Walk Test</button>':''}
      ${action?`<button type="button" class="secondary" data-sample-action>${esc(action.label)}</button>`:''}</div>
      <p role="status">${esc(status)}</p>${buildingReplay(id,state)}${face(model,state,v)}</section>`;
    const root=app.querySelector('[data-panel-sample]');
    for(const button of root.querySelectorAll('button')){
     if(button.matches('[data-xfp-link],[data-nano-wiring],[data-nano-point],[data-zone-point],[data-resume-test],[data-replay],[data-version],[data-sample-action],[data-walk-return],[data-demo-role],[data-nano-role]'))continue;
     const key=readKey(button);
     if(finished||!key||!allowedKey(key)||(id==='xfp'&&key==='MENU'&&!xfpReviewed))button.disabled=true;
    }
    spec.fit?.();
    const viewport=root.querySelector('[class*="-viewport"],[class*="-panel-scroll"]');
    if(viewport)viewport.scrollLeft=scroll;
    root.addEventListener('change',event=>{
     if(xfpReviewed&&live()&&root.isConnected&&event.target.matches('[data-xfp-scenario]')){xfpScenario=event.target.value;restart(variant);return;}
     if(!minervaExplore||!live()||!root.isConnected||!event.target.matches('[data-minerva-role]'))return;
     const rank=Number(event.target.value);
     if(minervaRoleChoices.some(([r])=>r===rank))restart(variant,demoRole,rank);
    });
    root.addEventListener('click',event=>{
     const button=event.target.closest('button');
     if(!live()||!button||button.disabled||!root.isConnected)return;
     if(button.hasAttribute('data-replay'))return restart(variant);
     if(button.hasAttribute('data-version'))return restart(button.dataset.version);
     if(nanoExplore&&['1','2'].includes(button.dataset.nanoRole))return restart(variant,demoRole,minervaRole,Number(button.dataset.nanoRole));
     if(twinflexExplore&&twinflexRoles.some(([role])=>role===button.dataset.demoRole))return restart(variant,button.dataset.demoRole);
     notice='';
     if(xfpBench&&button.hasAttribute('data-xfp-link'))return take(spec.memory(model,state,!state.nvmUnlocked));
     if(loopFault&&button.hasAttribute('data-nano-wiring'))return take(spec.fault(model,state,'loop-open',false));
     if(nanoReviewed&&!nanoCycle&&nanoPoints.some(d=>d.id===button.dataset.nanoPoint)){
      // A momentary stimulus restores the input while the panel runs the full test cycle.
      const point=button.dataset.nanoPoint;
      return take(spec.point(model,spec.point(model,state,point,'fire'),point,'normal'));
     }
     if(gentWalk&&button.hasAttribute('data-resume-test')&&!state.menuOpen){
      // Reopen the same isolated practice role. No draft or test is committed.
      return take({...state,authenticatedLevel:3,nodeId:'test-engineer',menuOpen:true,trail:['main','test-engineer'],form:{},message:''});
     }
     if((gentCustomer||gentWalk)&&!cycle&&button.hasAttribute('data-zone-point')){
      const d=testPoints.find(d=>d.id===button.dataset.zonePoint);
      if(d)return take(spec.point(model,state,d.id,state.inputs[d.id]==='fire'?'normal':'fire'));
     }
     if(action&&button.hasAttribute('data-sample-action'))return take(action.run(model,state));
     if(walkPending&&button.hasAttribute('data-walk-return')){
      const next=reopenWalk(model,state,spec);
      if(next)return take(next);
      notice='Walk Test could not reopen. Replay to clear this sample.';draw();return;
     }
     if(finished)return;
     const key=readKey(button);
     if(!key||!allowedKey(key))return;
     if(xfpReviewed&&key==='ACCEPT'&&state.mode==='menu'&&!xfpSafe.has(xfpMenuItems(model,state)[state.selection])){notice='This branch is outside the reviewed read-only practice. Choose another menu.';draw();return;}
     const next=press(model,state,key);
     // A display test has its own timeout. The exit key on other screens
     // goes through the same reducer as the directory panel.
     take(next);
    });
    const duration=(nanoCycle?5000:0)||cycle?.remainingMs||state.displayTestRemainingMs||(state.mode==='lamps'?2000:0);
    if(!duration||(finished&&!gentWalk&&!gentDisplay)){clearTimeout(timer);timer=null;}
    else if(!timer&&spec.expire)timer=setTimeout(()=>{timer=null;if(live())take(spec.expire(model,state,duration));},duration);
   }
   const chosen=rest[0]?.variant;
   restart(variants[id]?.includes(chosen)?chosen:variants[id]?.[0]);
  }catch{unavailable();}
 }
 return {...controller,render,leave};
}
