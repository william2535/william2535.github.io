import {quickProgress,intruderRecord,restoreIntruder} from './lab-quick-save.mjs?findr_release=pair-13';
import {circuitView,deviceTaps} from './lab-gestures.mjs?findr_release=pair-4';
import {labModes,zoomQuick} from './lab-modes.mjs?findr_release=pair-13';
import {boardSound} from './lab-sound.mjs?findr_release=pair-7';
import {alarmPreview,confirmPlacement,placementSound} from './lab-preview.mjs';
import {alarmInstaller} from './lab-alarm-install.mjs?findr_release=pair-12';
import {routeControls,boardLayer,workModes} from './lab-install.mjs';
import {boardControls,isWood,quickNext,quickPairControls} from './lab-surface.mjs?findr_release=pair-12';
import {twistControl,coreControls,busyMark,lens} from './lab-core-ui.mjs?findr_release=pair-12';
import {boardTasks,taskTitle} from './lab-task.mjs?findr_release=pair-12';
import {cameraLock,quickLock,fastTap,boardGestures,gestureHint,boardZoom,boardOptions} from './lab-gestures.mjs?findr_release=pair-4';
import {sensorTools} from './lab-sensor-test.mjs?findr_release=pair-12';
import {circuit,addr,deviceLabels,detectors,names,colours,coreNames,sensorEvent,detectorArt} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {makeSecurityScene} from './lab-security-scene.mjs?findr_release=pair-12';
import {actionLabel} from './lab-intruder-devices.mjs?findr_release=pair-12';
import {panelChooser,diagramHeader} from './lab-chooser.mjs';
import {coverMotion} from './lab-cover.mjs';
import {quickIntruder} from './lab-quick-intruder.mjs?findr_release=pair-12';
import {preparePanel} from './lab-console.mjs?findr_release=pair-12';

const icons={
 mark:'M4 3v6m6-6v6M2 9h10v2a4 4 0 0 1-4 4v1a4 4 0 0 0 8 0V9a3 3 0 1 1 6 0v3',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',next:'M4 12h16m-7-7 7 7-7 7',
 plus:'M4 12h16m-8-8v16',minus:'M4 12h16',close:'M6 6l12 12M6 18 18 6',
 tick:'M4 12l5 5L20 6',book:'M12 6v15M2 4c4-2 7-1 10 2 3-3 6-4 10-2v15c-4-2-7-1-10 2Z',
 back:'M20 12H4m7-7-7 7 7 7',undo:'M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v1'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const button=(k,label,cls='lsub',disabled=false,extra='')=>
 '<button type="button" data-sec="'+k+'" class="'+cls+'" '+(disabled?'disabled ':'')+extra+'>'+label+'</button>';
const tool=(k,label)=>button(k,svg(k),'lsq',false,'aria-label="'+label+'" title="'+label+'"');
const pressed=b=>'aria-pressed="'+b+'"';
const pos=(x,y,w,h)=>'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const camera=stage=>({dx:0,dy:0,zoom:1,pitch:stage==='setup'?.37:(stage==='wire'||workModes.includes(stage))?0:.23,yaw:stage==='setup'?-.12:0});

export function mountIntruder(root,kit,family){
 const progress=quickProgress(kit.id,data=>restoreIntruder(kit,data));
 let z=circuit(kit),selected=0,study=null,overview=false,inspection='',hint=-1,feedback=null;
 let view=camera('setup'),geo,frame,animation,disposed=false;
 let lidOpen=0,lidPhase='setup',refitting=false,keypad=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const zone=i=>'Zone '+addr(kit,i);
 const deviceName=i=>i===2?'Keypad':zone(i)+(z.devices[i]?' · '+names[z.devices[i]]:'');
 const radio=i=>!kit.pins[i].length;
 const key=actionLabel(kit.id);
 root.innerHTML=`<section class="wirelab ilab" aria-label="Intruder Wiring Lab">
  <header class="lhead"><a href="#home" aria-label="Back to FINDR">${svg('mark')}fINDR</a><b>Wiring Lab</b>
   <div class="lspacer"></div><small>TRAINING ONLY</small>
   ${button('docs',svg('book')+'<span>Reference</span>','lsub',false,'aria-label="Reference"')}
   <a href="#wiring-lab/panels" class="lsq" aria-label="All panels">${svg('close')}</a>
  </header>
  <div class="lwrap"><div class="lsteps"></div>
   <div class="lbody">
    <div class="iboard">
     <div class="lstage">
      <canvas aria-label="3D ${kit.name} exercise"></canvas><div class="ltargets"></div>
      <svg class="ldrag" aria-hidden="true"><path/></svg>
      <div class="icabinet">${button('lid','Remove cover')}${button('panel','Panel view')}${button('test-tool','Test tool','lsub',false,'hidden aria-haspopup="dialog"')}${button('alarm-test','Alarm test','lsub',false,'hidden')}</div>
      ${button('keypad',lens,'lcamera lglass lsq',false,'hidden aria-label="Full keypad controls" title="Full keypad controls"')}
      <div class="lcamera">${button('pair',lens,'lsq lpair',false,'aria-label="Magnify cable terminals" hidden')}${tool('minus','Zoom out')}${tool('plus','Zoom in')}${tool('fit','Fit view')}</div>${quickLock}
     </div>
     <div class="itray" aria-label="Choose detector"></div>
    </div>
    <div class="lside"></div>
   </div>
   <div class="lfoot"></div>
  </div>
  <dialog class="lref"><header><b>${kit.name}</b>${tool('close','Close reference')}</header>
   <p>${kit.note}</p>
   <a href="${kit.url}" target="_blank" rel="noopener">${kit.source} ↗</a>
   <h3>About this exercise</h3>
   <p>${gestureHint()}. In Quick wire, close the padlock to hold the angle and slide with one finger. The lock stays on across sections and views until you tap it again. Drag from a screw to wire it. Slide the Wire Index all the way down to switch the layout or adjust the gap between devices. Fit view restores the original spacing.</p>
   <p>Pick a detector for each position. Use the labelled screw terminals in the close-up. Hold to twist the required pairs. Magnetic contacts only use yellow and blue. Red twists with black, yellow with blue. Tap one end then the other, or drag a lead across. Switch on Hints to reveal the connections and select a conductor to highlight its screws.</p>
   <p>The PIR detects changes in infrared energy. Dual technology needs both infrared and microwave movement within three seconds. A magnetic contact uses a passive reed circuit, so separate the magnet to open it and bring it back to restore. Try a light tap or impact on a shock sensor. For an acoustic glass detector, use Glass break, or send Impact then Shatter less than four seconds apart. Choose Test tool to change the signal or shock sensitivity. Auto simulates the right event for each detector.</p>
   <p>Refit the lid and tap either detector to start testing. You can also use the keypad walk test. For a sounding alarm, select Alarm test and tap a detector. Use the keypad to silence and reset it. Tap the keypad display to enlarge it and see the practice codes. Tap a detector once to apply the selected test. In Quick Wire, double tap a detector to remove or refit its cover, or use Shift + Enter when it has focus. After the walk test, check both covers this way. Double tap the cabinet in Panel view to remove or refit its lid.</p>
   <p>Isolated practice only. Cabinet detail, detector connections, keypad backplates, cable colours and test displays are illustrative. The training backplates use a shared four-core layout or radio pairing. Shock sensitivity and impact force are relative exercise settings. Resistors and device addresses are preset. Power installation and commissioning are outside this exercise.</p>
   <h3>Detector references</h3>
   <a rel="noopener" target="_blank" href="https://www.satel.eu/en/download/instrukcje/slim-dual_en_7224115c.pdf">SATEL SLIM-DUAL · section 2 ↗</a>
   <a rel="noopener" target="_blank" href="https://www.satel.eu/en/download/instrukcje/dbc4389742cde2dac775b6afb72666c871ac4462.pdf">SATEL INDIGO · section 3 ↗</a>
   <a rel="noopener" target="_blank" href="https://www.texe.com/products/impaq-s/">Texecom Impaq S · sensitivity settings ↗</a>
   <a href="#wiring-lab/${kit.id}/drawings">Drawings and emulator controls →</a>
  </dialog>
  <dialog class="lref irebuild"><h3>Clear this circuit?</h3><p>This clears Quick Wire for this model. Your Practice Board stays saved.</p><header>${button('cancel','Keep going')}${button('confirm','New circuit','lgo')}</header></dialog>
 </section>`;
 const $=s=>root.querySelector(s),wrap=$('.ilab'),stage=$('.lstage'),targets=$('.ltargets');
 const scene=makeSecurityScene($('canvas'),kit);
 const tasks=boardTasks(stage,()=>view,draw);
 const releaseBoard=boardControls(wrap);
 const pairTools=quickPairControls(wrap,turn=>{
  tasks.stop();
  if(turn)view=camera('wire');
  draw();
 });
 const installer=alarmInstaller(kit,()=>z,()=>geo,update,restore,installMotion);
 const {state:rig,controller}=installer;
 const fx=rig.fx=boardSound(wrap);
 const twister=twistControl(stage,leg=>{
  z.twists[leg]=1;fx.play('clip');
  const message={ok:true,text:'Both pairs ready · Tap or drag between screws'};
  if(rig.active)rig.feedback=message;else feedback=message;
  update();
 },(leg,amount)=>{
  z.twists[leg]=amount;
  if(rig.wood)draw();
 });
 rig.twistNeeded=(leg,i)=>kit.pins[leg]?.length>=4&&i>=0&&i<4&&z.twists[leg]<1;
 const cores=coreControls(stage,rig,()=>z,()=>geo,draw,update,result=>{
  if(rig.active)rig.feedback=result;else feedback=result;
 });
 boardOptions(stage,rig,()=>{rig.job=null;view=camera('setup');inspection='';update()});
 rig.wood=isWood(wrap);
 let chosen=rig.wood?-1:0;
 const lock=$('[data-camera-lock]');
 fastTap($('[data-sec=keypad]'));
 stage.querySelectorAll('.lcamera:not(.lcover) button').forEach(fastTap);
 lock.onclick=()=>{tasks.stop();gestures.toggleLock(wrap)};
 const flat=()=>!overview&&!inspection&&(rig.active||rig.wood&&z.stage==='wire');
 const installed=i=>i<0?rig.panel:i===2?rig.keypad:!!z.devices[i];
 const placing=()=>!study&&z.stage==='setup'&&!rig.active;
 const diagram=()=>!!study||(!rig.wood&&!!overview);
 const runName=i=>(i<2?'Z'+addr(kit,i)+' · ':'')+names[(study||z).devices[i]]+(radio(i)?' · RF':'');
 function installMotion(kind,i){
  const sound=placementSound(fx,kind);
  const start=performance.now(),duration=reduced.matches?0:kind==='base'?560:kind==='drive'?2240:kind==='strip'?3350:290;
  function tick(){
   if(disposed)return;
   const t=duration?clamp((performance.now()-start)/duration,0,1):1;
   sound(t);
   rig.animation=t<1?{kind,i,t}:null;
   if(t<1){draw();frame=requestAnimationFrame(tick)}
   else{controller.finished(kind,i);update()}
  }
  tick();
 }
 function material(){
  taps.cancel();
  study=null;fx.cancel();rig.proposed=null;
  cancelAnimationFrame(frame);animation=rig.animation=null;
  const switching=z.stage!=='setup'&&!rig.active;
  tasks.stop();cores.clear();
  installer.material(isWood(wrap));
  view=camera(rig.active?rig.mode:z.stage);
  chosen=rig.wood&&!rig.panel?-1:selected;
  if(switching&&!rig.active){
   // Keep the selected screw, progress, current test and the live keypad.
   overview=false;inspection='';
  }else restore();
  update();
 }
 const lidButton=$('[data-sec=lid]'),panelButton=$('[data-sec=panel]'),alarmButton=$('[data-sec=alarm-test]');
 const testButton=$('[data-sec=test-tool]');
 // Detector LEDs are momentary. The panel memory stays latched until reset.
 const lamps=rig.indicators=[],timers=[];
 function indicate(i,status,duration){
  clearTimeout(timers[i]);lamps[i]=status;
  timers[i]=setTimeout(()=>{lamps[i]=null;draw()},duration);
  draw();
 }
 function clearLamps(){
  for(const timer of timers)clearTimeout(timer);
  lamps.length=timers.length=0;
 }
 const stimuli=sensorTools(wrap,()=>{note.hidden=true;update()},()=>z.devices.includes('shock'));
 const note=document.createElement('div');
 note.className='lqnotice';note.hidden=true;note.setAttribute('role','status');stage.append(note);
 let noteTimer,signalMode;
 function tell(text){
  note.hidden=false;note.textContent=text;clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>note.hidden=true,2500);
 }
 // Free inspection is independent of the scored tamper exercise. A
 // detector stays open while looking at its neighbour or the cabinet.
 const lid=coverMotion(value=>{
  lidOpen=value;
  if(refitting&&!lid.open&&value===0){
   refitting=false;
   // Replacing the lid during inspection should leave the cabinet in view.
   if(!inspection)restore();
   update();return;
  }
  cabinetControls();
  draw();
 });
 const detectorOpen=[0,0,0];
 const covers=detectorOpen.map((_,i)=>coverMotion(value=>{
  detectorOpen[i]=value;
  cabinetControls();
  draw();
 }));
 const coverIndex=()=>{
  const i=rig.wood?chosen:selected;
  return placing()&&!inspection&&i>=0&&installed(i)&&(i<2||!radio(i))?i:-1;
 };
 function seatCover(i){
  if(covers[i].open||detectorOpen[i])covers[i].set(false);
 }
 function cabinetControls(){
  const detail=inspection==='panel';
  const contactAlarm=z.alarm!==null&&z.devices[z.alarm]==='contact';
  testButton.hidden=!!inspection||refitting||!!overview||!['ready','walk'].includes(z.stage)||(z.alarm!==null&&!contactAlarm)||!keypad;
  if(!testButton.hidden){
   const label=stimuli.id==='auto'?'Test tool':stimuli.label;
   if(!testButton.querySelector('svg')||testButton.textContent!==label)testButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-10 2 2h4"/></svg>'+label;
   testButton.setAttribute('aria-label','Test tool · '+stimuli.label);
  }
  alarmButton.hidden=z.armed||!!inspection||refitting||!!overview||z.stage!=='ready'||z.alarm!==null||z.open!==null||!keypad;
  alarmButton.textContent=z.alarmMode?'Cancel alarm':'Alarm test';
  alarmButton.setAttribute('aria-pressed',String(z.alarmMode));
  const i=coverIndex(),active=covers[i]||lid;
  const amount=i<0?lidOpen:detectorOpen[i];
  const action=active.open?'Refit':'Remove';
  panelButton.hidden=diagram()&&overview||!!rig.animation||rig.active||rig.wood&&placing()&&!rig.panel;
  lidButton.disabled=rig.wood&&placing()&&!inspection&&(!installed(chosen)||chosen===2&&radio(2));
  lidButton.hidden=diagram()||rig.active||!(detail||overview||z.stage==='setup'||(z.stage==='wire'&&radio(z.leg)));
  lidButton.textContent=action+(i<0?'':' '+names[z.devices[i]])+' cover';
  if(refitting&&!diagram()){
   panelButton.hidden=true;lidButton.hidden=false;
   lidButton.disabled=!lid.open;lidButton.textContent='Refit panel lid';
  }
  lidButton.title=action+' cover · '+(i<0?kit.name:deviceName(i));
  panelButton.textContent=detail?(overview?'Full circuit':z.stage==='setup'?'All devices':'Back'):'Panel view';
  wrap.dataset.coverTarget=i<0?'panel':'slot'+i;
  wrap.dataset.lid=amount===Number(active.open)?(active.open?'open':'closed'):(active.open?'opening':'closing');
 }
 function draw(){
  if(disposed)return;
  lock.hidden=rig.wood||flat()||!!rig.animation||!!animation;
  if(!lock.hidden)cameraLock(lock,view,wrap);else view.panOnly=false;
  const wide=circuitView(view,!rig.wood&&!study&&!overview&&!inspection&&!rig.active&&z.stage==='wire');
  wrap.toggleAttribute('data-zoom-board',!!wide);
  const pairLayout=pairTools.current(!rig.wood&&!study&&!overview&&!wide&&!inspection&&!rig.active&&
   z.stage==='wire'&&!radio(z.leg),true);
  geo=scene.render({z,rig,pairLayout,view:wide||view,study,overview:overview||!!wide||refitting,inspection:refitting&&!overview?'panel':inspection,animation,lidOpen,detectorOpen});
  if(!geo)return;
  keypad?.position(!refitting&&!inspection?geo.pad:null);
  if(!geo.facing){
   geo.ports=[];geo.spares=[];geo.targets=[];geo.anchors=[];
  }
  const {scale}=geo,active=document.activeElement?.dataset.port;
  const focused=targets.contains(document.activeElement)?document.activeElement.dataset.sec:null;
  const ports=geo.ports.map(({side,i,x,y,r:radius})=>{
   const pins=kit.pins[z.leg];
   const same=k=>side==='p'?pins[k]===pins[i]:k===i;
   const id=side+i,sel=z.first?.side===side&&same(z.first.i),done=z.links[z.leg].some(same);
   const tag=side==='p'?'Panel '+kit.pins[z.leg][i].label:names[z.devices[z.leg]]+' '+deviceLabels(kit,z.leg)[i];
   const guide=rig.hints?(hint>=0?hint:z.required(z.leg).find(k=>!z.links[z.leg].includes(k))??-1):-1;
   const r=radius??clamp(scale*5,10,25),lit=sel||guide>=0&&same(guide);
   return '<button type="button" aria-label="'+tag+'" data-port="'+id+'" class="lpin '+(lit?'lhot':'')+'" style="'+pos(x,y,r*2,r*2)+'--lc:'+(sel?'#ffdc36':lit?colours[guide]||'#ffdc36':done?colours[i]:'#ffffffa3')+'"></button>';
  }).join('');
  const items=geo.targets.map(({i,x,y,tag,size,w,h})=>{
   const setup=placing(),panel=i<0,empty=setup&&(rig.wood?!installed(i):!z.devices[i]),walk=z.stage==='walk';
   const contactAlarm=z.alarm===i&&z.devices[i]==='contact';
   const contactOpen=z.contactOpen(i);
   const test=!refitting&&!panel&&i<2&&(z.alarm===null||z.open===i||contactAlarm)&&(z.stage==='ready'||walk||z.stage==='tamper'||z.stage==='pass');
   const pad=rig.wood&&keypad&&i===2&&!inspection&&!refitting;
   const clickable=pad||setup&&(rig.wood||i<2)||test&&(z.open===null||z.open===i);
   const done=z.open!==i&&(walk?z.walked:z.checked).has(i);
   const desc=panel?'Panel':i===2?'Keypad':deviceName(i);
   const id=panel?'cabinet':pad?'pad-face':(setup?'slot':'test')+i;
   const style=pos(x,y,w||67*size,h||104*size);
   const tagStyle='left:'+tag.x+'px;top:'+tag.y+'px';
   if(diagram()||wide){
    const chosen=study?.section===i;
    const control=study?button('trace-'+i,'','itarget'+(chosen?' iselected':''),false,
     'aria-label="Trace '+runName(i)+'" style="'+style+'"'):'';
    const label=i===2?'Keypad':names[(study||z).devices[i]];
    return control+'<span class="ltag '+(chosen?'ichoice':'')+'" style="'+tagStyle+'">'+label+(radio(i)?' · RF':'')+'</span>';
   }
   const ghost=setup&&i===rig.preview?.i;
   const choice=setup&&i===(rig.wood?chosen:selected);
   const tone=ghost?'lghosttag':(z.open===i||z.alarm===i||contactOpen)?'lfault':done?'lok':choice?'ichoice':'';
   const title=pad?'Open keypad controls':setup?'Select '+desc:z.alarm===i&&contactAlarm?'Restore '+desc:z.open===i?'Refit cover on '+desc:
    z.stage==='ready'?(z.alarmMode?'Trigger alarm at ':'Test ')+desc:walk?'Test '+desc+'. Shift + Enter to remove cover':'Remove cover on '+desc;
   const overlay=clickable?button(id,empty&&!ghost?svg('plus'):'','itarget'+(choice?' iselected':'')+(ghost?' lghostslot':empty?' iempty':''),false,'aria-label="'+title+'" style="'+style+'"'):'';
   // Keep adjacent radio labels readable on a narrow board.
   const gap=Math.min(...geo.targets.filter(p=>p.i!==i&&p.i>=0&&Math.abs(tag.y-p.tag.y)<24).map(p=>Math.abs(p.tag.x-tag.x)));
   if(!ghost&&!panel&&gap<110){
    const short=i===2?'Keypad':names[z.devices[i]]||'Empty';
    const label=(done?'✓ ':'')+(i===2?'':'Z'+addr(kit,i)+' · ')+(short==='Glass break'?'Glass':short);
    const row=gap<57&&i!==2?(done?'✓ ':'')+'Z'+addr(kit,i):label;
    const second=gap<57&&i!==2?(short==='Glass break'?'Glass':short):'';
    return overlay+'<span class="ltag icompact '+tone+'" style="'+tagStyle+'">'+row+
     (radio(i)||second?'<span>'+second+(radio(i)?(second?' · ':'')+'RF':'')+'</span>':'')+'</span>';
   }
   const name=(ghost?(panel?kit.short||'Panel':names[rig.preview.type])+(panel||w>=36?' · Preview':''):rig.wood&&i>=0&&i<2?'Z'+addr(kit,i)+(z.devices[i]?' · '+names[z.devices[i]]:''):desc)+(contactOpen?' · Open':'');
   return overlay+'<span class="ltag '+tone+'" style="'+tagStyle+'">'+(done?'✓ ':'')+name+(!panel&&radio(i)?' · RF':'')+'</span>';
  }).join('');
  const anchors=geo.anchors.map(({action,x,y,r})=>button(action,'','ianchor',false,
    'style="'+pos(x,y,Math.max(30,2*r),Math.max(30,2*r))+'" aria-label="'+(action==='next'?'Press '+key:'Pair '+deviceName(z.leg))+'"')).join('');
  // One physical panel common may appear on several cable schedules.
  // Mark it as shared and leave the screw available to the current run.
  const busy=new Map();
  if(rig.wood&&rig.job&&!rig.active&&z.stage==='wire'&&!overview&&geo.facing){
   for(const {run,side,i,x,y,r} of geo.allPorts){
    const device=rig.job.board.legs[run].device;
    if(device===z.leg||side!=='p')continue;
    const pins=kit.pins[device],pin=pins[i];
    if(!pins.some((q,k)=>q===pin&&(z.links[device].includes(k)||rig.job.ends?.has(run+'-'+k+'-0'))))continue;
    const shared=geo.ports.some(p=>p.side==='p'&&p.x===x&&p.y===y);
    busy.set(x+','+y,busyMark(x,y,r,run,shared));
   }
  }
  targets.innerHTML=ports+items+anchors+(rig.active?boardLayer(rig,geo):'')+tasks.prompts(rig,geo,z,rig.active?rig.mode:z.stage,z.leg,overview||inspection||animation)+[...busy.values()].join('')+cores.html();
  if(focused?.startsWith('test'))targets.querySelector('[data-sec="'+focused+'"]')?.focus({preventScroll:true});
  if(active)targets.querySelector('[data-port="'+active+'"]')?.focus({preventScroll:true});
 }
 function diagramControls(){
  const {section,core}=study;
  const sections=scene.diagramOrder.map(i=>button('section-'+i,runName(i),'lsub',false,pressed(section===i)));
  let trace;
  if(section<0)trace='<span>Tap a device to follow its connections.</span>';
  else if(radio(section))trace='<span>'+names[study.devices[section]]+' · RF pairing by radio, no wired connection.</span>';
  else{
   const labels=deviceLabels(kit,section);
   trace=kit.pins[section].map(({label},k)=>button('core-'+k,
    '<i style="--wire:'+colours[k]+'"></i><span>'+label+'</span><b>'+labels[k]+'</b>','lsub',false,
    pressed(core===k)+' aria-label="'+coreNames[k]+' core, panel '+label+' to '+names[study.devices[section]]+' '+labels[k]+'"')).join('');
  }
  return '<div class="ldiagram-title"><b>Trace a section</b><span>Drag to spin · Pinch to zoom</span></div>'+
   '<div class="lcsections">'+sections.join('')+'</div><div class="ltrace" aria-live="polite">'+trace+'</div>';
 }
 function update(){
  if(!disposed&&progress.active&&!rig.job&&!study)progress.save(intruderRecord(z,selected,refitting));
  const {leg,stage:s,links}=z;
  // A half-confirmed signal must not carry over into another test or set.
  const mode=z.alarm!==null?'alarm':z.armed?'armed':z.alarmMode?'drill':s;
  if(signalMode!==mode){stimuli.clear();signalMode=mode;note.hidden=true}
  const work=rig.active,setup=placing(),wiring=s==='wire'&&!work,wireless=radio(leg);
  const run=rig.selectedRun,working=work&&['strip','terminate'].includes(rig.mode)&&rig.job?.stripped[run];
  const section=working?rig.job.board.legs[run].device:leg;
  twister.show(!inspection&&!diagram()&&!overview&&!rig.animation&&(wiring||working)&&rig.twistNeeded(section,2)?section:null,z.devices[section]==='contact');
  if(!setup)rig.proposed=null;
  const pending=rig.preview=inspection?null:alarmPreview(rig,z,chosen,selected,rig.proposed);
  wrap.dataset.preview=pending?.type||'';
  const spec=work?routeControls(rig,button):null;
  $('[data-sec=pair]').hidden=rig.wood
   ?!(rig.job?.ready&&['terminate','strip'].includes(rig.mode)||wiring&&!wireless&&!overview&&!inspection)
   :!wiring||wireless||overview||!!inspection;
  const testing=!setup&&!work&&!wiring&&!study;
  if(!testing){if(keypad){stimuli.reset();clearLamps()}keypad?.dispose();keypad=null;refitting=false}
  else{
   keypad??=quickIntruder(wrap,kit,z,key,{
    begin:()=>handle('next'),update,
    walkChanged(running){
     stimuli.clear();taps.cancel();
     if(running){restore();view=camera('walk')}
     update();
    }
   });
   keypad.sync();
  }
  const ringing=z.alarm!==null,openInputs=z.openContacts(),delay=keypad?.countdown();
  fx.signal(testing&&ringing&&!z.silenced?'intruder':'');
  const phase=diagram()?'diagram':setup?'setup':work||wiring?'wire':refitting?'refit':'test';
  const path=rig.wood?['Place','Boxes','Bases','Route','Clips','Strip','Wire','Test']:['Devices','Zones','Keypad','Test'];
  const k=rig.wood?(setup?0:work?['',...workModes].indexOf(rig.mode):wiring?6:7):setup?0:wiring?(leg===2?2:1):3;
  const coverHint='Double tap a detector to remove or refit its cover';
  const heading=work?spec.title:wiring?(wireless?'Pair ':'Wire ')+deviceName(leg):refitting?'Double tap the panel to refit its lid':
   z.open!==null&&s==='ready'?'Tamper · '+zone(z.open):
   ringing?(z.silenced?'Silenced':'Alarm')+' · '+zone(z.alarm):
   {ready:delay?delay.startsWith('Entry')?'Unset on the keypad':'Leave the protected area':z.armed?'Set · Test a detector':z.alarmMode?'Tap a detector for an alarm':'Tap to start a walk test',walk:'Walk test · '+z.walked.size+' / 2',tamper:coverHint,pass:'Circuit complete'}[s];
  wrap.dataset.camera=flat()?'flat':'orbit';
  wrap.dataset.step=diagram()?(study?'study':'progress'):work?rig.mode:refitting?'refit':s;
  if(diagram())wrap.dataset.diagram='true';else delete wrap.dataset.diagram;
  $('.lsteps').innerHTML=diagram()?diagramHeader(kit.name):setup?panelChooser:'<div><small class="llabel">'+kit.name.toUpperCase()+'</small><h1>'+heading+'</h1></div><div class="lpath">'+
   path.map((t,i)=>'<span class="'+(k===i?'lcurrent':k>i?'ldone':'')+'"><i>'+(k>i?svg('tick'):i+1)+'</i>'+t+'</span>').join('')+'</div>';
  const tray=$('.itray');
  tray.hidden=!setup;
  tray.setAttribute('aria-label',rig.wood?'Place equipment':'Choose detector');
  tray.innerHTML=setup?detectors.map(t=>button('add-'+t.id,'<img src="'+detectorArt(t.id)+'" alt=""><span><b>'+t.label+'</b><small>'+t.detail+'</small></span>'+svg('plus'),'ipick',false,pressed(z.devices[selected]===t.id))).join(''):'';
  if(setup&&rig.wood){
   const tile=(id,file,name,on)=>button('add-'+id,'<img src="'+detectorArt(file)+'" alt=""><b>'+name+'</b>','ipick',false,pressed(pending?pending.type===id:on));
   tray.innerHTML=tile('panel',kit.id,'Panel',chosen<0)+detectors.map(d=>tile(d.id,d.id,d.label,chosen>=0&&chosen<2&&z.devices[chosen]===d.id)).join('')+
    tile('keypad','pad-'+kit.id,'Keypad',chosen===2);
  }
  const row=(title,n)=>'<div class="ltitle">'+taskTitle(title,rig.wood&&(rig.active||wiring&&!overview),button)+'<b>'+n+'</b></div>';
  const msg=(t,d='',cls='')=>'<div class="lmessage '+cls+'" role="status"><b>'+t+'</b>'+(d?'<span>'+d+'</span>':'')+'</div>';
  const next=(t,off=false)=>button('next',t+svg('next'),'lgo',off);
  let body='',foot=setup?'':button('back',svg('back')+' Back');
  if(study){
   body=diagramControls();
   foot=button('back',svg('back')+' Choose devices')+next('Start wiring');
  }else if(diagram()){
   const total=links.reduce((n,_,i)=>n+z.required(i).length,0);
   const connected=links.reduce((n,run,i)=>n+(radio(i)?0:run.length),0);
   const paired=links.filter((run,i)=>radio(i)&&z.wired(i)).length;
   const left=total-connected;
   const caption=radio(1)?paired+' / 2 RF devices paired':left?left+(left===1?' core left':' cores left'):'All connections made';
   body='<div class="ldiagram-title"><b>Your wiring</b><span>Drag to spin · Pinch to zoom</span></div>'+
    '<div class="lprogress" role="status"><b>'+connected+' / '+total+' cores</b><span>'+caption+'</span></div>';
   foot=button('overview',svg('back')+(wiring?(wireless?'Back to pairing':'Back to terminals'):'Back to test'),'lgo lboard-toggle');
  }else if(work){
   body=row(spec.caption||'Cable sections',spec.status)+spec.nav+msg(spec.f.title,spec.f.detail,spec.f.ok===false?'lbad':spec.f.ok?'lok':'')+spec.go;
   foot=spec.foot;
  }else if(setup){
   const n=z.devices.slice(0,2).filter(Boolean).length;
   body=row('<span class="ipanelname">'+kit.name+' · </span>Fit to '+zone(selected),n+' / 2')+'<div class="islots">'+[0,1].map(i=>
    button('slot'+i,zone(i)+' · '+(names[z.devices[i]]||'Empty'),'lsub',false,pressed(i===selected))).join('')+'</div>'+
    msg('Two detectors and a keypad','Fit a detector to each zone. Select a fitted detector to swap it.')+next('Start wiring',n<2);
   if(rig.wood){
    const count=n+Number(rig.panel)+Number(rig.keypad);
    const name=chosen<0?'Panel':chosen===2?'Keypad':zone(selected);
    body=row(kit.name,count+' / 4')+'<div class="islots">'+[0,1].map(i=>
      button('slot'+i,zone(i)+' · '+(names[z.devices[i]]||'Empty'),'lsub',false,pressed(i===chosen))).join('')+'</div>'+
     msg(pending?'Preview · '+name:count===4?'Ready for first fix':'Place equipment · '+name,
      pending?'Choose a device, then tap Place to fit it.':count===4?(radio(1)?'Wire the first detector. Pair the second detector and keypad by radio.':'Draw one cable from the panel to each device.'):
      'Tap a tray item to preview it. Select a detector position to swap it.')+confirmPlacement(button,pending,next('First fix',count!==4||!!pending));
   }
   foot='<b class="llabel">'+kit.name+'</b><div class="ipoints" role="group" aria-label="Detector position">Point'+
    button('point-prev',svg('minus'),'lsq',selected===0,'aria-label="Previous detector position"')+
    '<output aria-label="Selected position">'+(selected+1)+'</output>'+
    button('point-next',svg('plus'),'lsq',selected===1,'aria-label="Next detector position"')+'</div>'+
    button('clear','Clear','lsub',!n&&!(rig.wood&&(rig.panel||rig.keypad)),'title="Clear detectors"')+
    '<a class="lsub" href="#wiring-lab/'+kit.id+'/drawings">References</a>';
  }else if(wiring){
   const pins=kit.pins[leg],here=links[leg],done=z.wired(leg);
   if(wireless){
    body=row('Radio link',done?'Paired':'Waiting')+
     msg(done?'Device enrolled':leg===1?'Wireless second detector':'RF-RKP remote keypad',
      done?'The panel has learnt this device.':'The Quantum 70 has one wired input. Tap the highlighted device to enrol it by radio.',done?'lok':'')+
     (done?next(leg===1?'Pair keypad':rig.wood?'Fit covers & test':'Finish wiring'):button('enrol','Pair device','lgo'));
   }else{
    const labels=deviceLabels(kit,leg);
    body=row('Panel → '+names[z.devices[leg]],here.length+' / '+z.required(leg).length)+
     '<div class="iwires">'+z.required(leg).map(i=>button('hint'+i,
      '<i style="--wire:'+colours[i]+'"></i>'+(rig.hints||here.includes(i)?pins[i].label+' → '+labels[i]:coreNames[i]+' core')+(here.includes(i)?svg('tick'):''),
      'lsub',false,pressed(!!rig.hints&&hint===i))).join('')+'</div>'+
     (overview?msg('Your circuit so far','Return to the terminals to continue.'):
      feedback?msg(feedback.text,'',feedback.ok===true?'lok':feedback.ok===false?'lbad':''):
      msg(done?'Connections complete':rig.hints?'Join the highlighted screws':'Tap or drag between screws',done?'':rig.hints?'Select a core to trace its path.':rig.wood?'Tap Hints to reveal the connections.':'Tap the magnifier to zoom to each end.'))+
     (overview?button('overview','Return to terminals','lgo'):next(rig.wood?(z.links.every((_,i)=>z.wired(i))?'Fit covers & test':radio(1)?'Pair detector':'Next section'):leg===2?'Finish wiring':leg===1?'Connect keypad':'Next detector',!done));
   }
   foot+=button('undo',svg('undo')+'Undo','lsub',!here.length&&!z.first&&!(rig.wood&&rig.job?.endHistory?.length));
   if(!wireless&&!overview){
    if(!rig.wood)foot+=button('tips',rig.hints?'✓ Hints':'Hints','lsub',false,pressed(!!rig.hints));
    if(rig.wood)foot+=button('overview','Full circuit');
   }
  }else if(refitting){
   body=msg('All connections made','Close the cabinet to continue.');
  }else{
   const walk=s==='walk',end=s==='pass',n=walk?z.walked.size:z.checked.size;
   const start=s==='ready';
   const display=z.open!==null&&start?(z.silenced?'Silenced · ':'')+zone(z.open)+' · Tamper':ringing?(z.silenced?'Silenced':'Alarm')+' · '+zone(z.alarm):start?(delay|| (z.armed?'System set':openInputs.length?openInputs.map(zone).join(', ')+' · Contact open':'Keypad online')):end?'Both zones passed':z.open!==null?kit.nc?'Tamper loop open':zone(z.open)+' · Tamper':
     walk&&z.last!==null?zone(z.last)+' · '+sensorEvent(z.devices[z.last],z.contactOpen(z.last)?'open':'closed'):walk?'Walk test active':'Tamper test active';
   body=row('Panel response',ringing?'Alarm':start?(z.open!==null?'Tamper':delay?'Timed':z.armed?'Set':'Ready'):end?'4 / 4':n+' / 2')+
    '<div class="lpanel '+(ringing||z.open!==null||openInputs.length&&!z.armed?'lfault':'lok')+'" role="status"><i></i>'+display+'</div>';
   if(start&&z.open!==null)body+=msg('Double tap '+zone(z.open)+' to refit its cover',ringing?'Use the keypad to unset and reset the alarm.':'Refit the cover before testing.');
   else if(ringing)body+=msg(z.silenced&&z.contactOpen(z.alarm)?'Restore the magnetic contact':z.silenced?'Reset on the keypad':'Silence on the keypad',
    z.contactOpen(z.alarm)?'Tap the contact with Auto or Close contact to restore it.':'Tap the keypad for controls and practice codes.');
   else if(start&&delay)body+=msg(delay.startsWith('Entry')?'Enter your user code':'Restore the exit door','Use the keypad to unset before the countdown ends.');
   else if(start&&z.armed)body+=msg('System set','Tap a detector to trigger the alarm. Use the keypad to unset.');
   else if(start)body+=z.alarmMode?msg('Sound the siren','Tap a detector, then use the keypad to silence and reset.'):
    msg('Test either detector','Tap once for Auto, or choose a signal with Test tool. You can also start a walk test on the keypad.')+next('Start walk test');
   else if(end)body+=msg('All covers secure','Both detectors responded to their tests and both covers were opened and refitted.')+button('again','Repeat tests','lgo');
   else{
    if(walk)body+='<div class="ilive">'+[0,1].map(i=>
     button('test'+i,(z.walked.has(i)?svg('tick'):'')+deviceName(i),'lsub',z.open!==null)
    ).join('')+'</div>';
    const detail=walk&&z.last!==null?({dt:'Infrared and microwave detected motion.',pir:'Infrared movement detected.',shock:'Impact detected on the frame.',glass:'The thud and shatter matched.',contact:z.contactOpen(z.last)?'Magnet separated · contact open.':'Magnet restored · contact closed.'})[z.devices[z.last]]:'';
    if(z.open!==null)body+=walk?msg('Double tap '+zone(z.open)+' to refit its cover.','Close the cover to resume the walk test.'):msg('Refit the cover on '+zone(z.open));
    else if(walk)body+=msg(n===2&&openInputs.length?'Restore the open contacts':n===2?'Both zones responded':'Tap a detector to test it',detail||coverHint+'.');
    else body+=msg(n?'Check the other detector':'Check both covers, one at a time.');
    if(walk&&n===2&&z.open===null)body+=next('Check tampers',!!openInputs.length);
   }
   // Keep the next step reachable even when Slide has just a few pixels open.
   if(start&&!z.alarmMode&&z.open===null)foot+=button('start-walk','Walk test','lgo itestgo');
   if(walk&&n===2&&z.open===null)foot+=button('check-tampers','Tampers','lgo itestgo',!!openInputs.length);
   if(end)foot+=button('repeat-test','Repeat','lgo itestgo');
   if(rig.wood)foot+=button('overview',overview?'Test view':'Full circuit');
   if(end)foot+='<a class="lsub lpanelgo" href="'+family.route+'">Emulator</a>';
  }
  if(!diagram()&&!setup&&!work){
   if(!rig.wood)foot+=button('overview','See full board','lsub lboard-toggle');
   if(s!=='pass')foot+='<span class="lspacer"></span>';
   foot+=button('reset','Restart');
  }
  $('.lside').innerHTML=body;
  $('.lfoot').innerHTML=foot;
  if(wiring&&!diagram())quickNext(wrap);
  if(study)fastTap($('.lfoot .lgo'));
  if(phase!==lidPhase){
   lidPhase=phase;
   seatCover(0);seatCover(1);seatCover(2);
   lid.set(diagram()||wiring||work||refitting);
  }else{
   cabinetControls();
   draw();
  }
 }
 function restore(){
  tasks.stop();cores.clear();
  if(!rig.wood||inspection)view=camera(rig.active?rig.mode:z.stage);
  else if(rig.active||z.stage==='wire'){view.pitch=0;view.yaw=0}
  z.clear();hint=-1;feedback=null;overview=false;inspection='';
 }
 function animate(kind,i){
  const sound=placementSound(fx,kind);
  if(reduced.matches){sound(1);return}
  const start=performance.now(),duration=kind==='mount'?400:390;
  const step=time=>{
   if(disposed)return;
   const t=clamp((time-start)/duration,0,1);
   sound(t);
   animation=t<1?{kind,i,t:1-(1-t)**3}:null;
   draw();if(animation)frame=requestAnimationFrame(step);
  };
  step(start);
 }
 function movement(i){
  const o=geo.targets.find(t=>t.i===i);
  if(!o||reduced.matches)return;
  const pulse=document.createElement('div');
  pulse.className='ipulse';
  pulse.style.cssText=pos(o.x,o.y+o.size*19,o.size*88,o.size*110);
  const symbol=z.devices[i];
  if(symbol==='contact'){
   pulse.classList.add('ievent');
   pulse.innerHTML='<svg viewBox="0 0 100 110" aria-hidden="true"><rect x="12" y="38" width="31" height="30" rx="5"/><rect x="57" y="38" width="31" height="30" rx="5"/><path d="M43 53h14" stroke="#ffdc36" stroke-width="5" stroke-dasharray="5 4"/><circle cx="27" cy="53" r="5" fill="#ffdc36"/><circle cx="73" cy="53" r="5" fill="#ffdc36"/></svg>';
  }else if(symbol==='shock'||symbol==='glass'){
   pulse.classList.add('ievent');
   pulse.innerHTML='<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="50" r="39"/><circle cx="50" cy="50" r="45"/>'+
    (symbol==='shock'?'<path d="M21 50h12l8-16 9 31 9-36 8 21h12"/>':'<path d="M53 25 44 47l15 6-11 22M26 60l18-13-12-13M59 53l15-15M59 53l11 14"/>')+'</svg>';
  }else pulse.innerHTML='<svg viewBox="0 0 100 110"><path d="M50 22L5 95Q50 110 95 95Z" fill="#ffe45045" stroke="#ffdf50"/>'+
   (z.devices[i]==='dt'?'<path d="M29 43Q50 61 71 43M20 57Q50 79 80 57M13 71Q50 94 87 71" stroke="#65e4ff" stroke-width="3"/>':'')+
   '<g stroke="white" stroke-width="4"><circle cx="50" cy="61" r="3" fill="white"/><path d="M37 78L50 68L60 77M50 68L48 81L37 94M48 81L58 95"/></g></svg>';
  stage.append(pulse);pulse.onanimationend=()=>pulse.remove();
 }
 function connect(side,i){
  feedback=cores.pick(z.leg,{side,i});hint=-1;update();
 }
 function handle(action){
  taps.cancel();
  if(action==='test-tool')return stimuli.open();
  if(action==='back'&&(z.armed||z.alarm!==null))return tell(z.armed?'Unset on the keypad before returning to wiring.':'Reset the alarm on the keypad first.');
  if(action==='start-walk'||action==='check-tampers')action='next';
  if(action==='repeat-test')action='again';
  if(action==='alarm-test'){
   if(keypad?.nativeWalk())return tell('End the walk test on the keypad first.');
   if(z.alarmCommand('choose')){stimuli.clear();update()}
   return;
  }
  if(action==='place-item'&&rig.preview)action='add-'+rig.preview.type;
  stage.querySelector('.ipulse')?.remove();
  if((rig.animation||rig.wood&&animation?.kind==='mount')&&!['plus','minus','fit'].includes(action))return;
  if((action==='pair'||action==='focus-task'&&rig.wood&&z.stage==='wire')&&(!rig.wood||!rig.job?.ready)){
   if(view.circuit){view=camera('wire');draw()}
   // Bring the screws back into reach even after spinning the model over.
   if(view.pitch||view.yaw){view.pitch=view.yaw=0;draw()}
   return zoomQuick(stage.querySelector('canvas'),geo,tasks,z.first);
  }
  if((action==='pair'||action==='focus-task'&&['terminate','wire'].includes(rig.mode||z.stage))&&rig.wood&&rig.job?.ready){
   if(rig.mode==='strip'){controller.command('next');update()}
   if(rig.mode==='terminate'){controller.command('next');update()}
   geo.zoomPair?.();return;
  }
  if(action==='focus-task')return geo.zoomTask?.();
  if(action==='undo'&&['strip','terminate','wire'].includes(rig.mode||z.stage)&&cores.undo())return;
  if(action==='next'&&rig.mode==='terminate'&&rig.job.board.legs.every(l=>z.wired(l.device))){
   rig.mode='';z.selectWire(0);installer.next();restore();update();return;
  }
  if(rig.active){
   if(action==='back-strip'){controller.stage('strip');update();return}
   if(action.startsWith('base-')||action.startsWith('box-')||action.startsWith('section-')||['next','draw','strip','undo','guides','cancel-route','unroute','routes','back-clips','edit-layout'].includes(action)){
    if(action==='box-left'||action==='box-right')fx.play('turn');
    controller.command(action);update();return;
   }
  }
  if(action==='docs')return $('dialog').showModal();
  if(action==='close')return $('dialog').close();
  if(action==='keypad'||action==='pad-face'){
   if(!inspection&&!refitting&&geo?.facing&&(rig.wood?geo.frames?.[2]:geo.pad))keypad?.open();
   return;
  }
  if(refitting&&action==='lid'){
   if(lid.open)lid.set(false,true);
   return;
  }
  if(action==='lid'){
   // Reopening the cabinet for inspection must not bypass the lid check.
   if(keypad&&!rig.wood&&!lid.open){
    refitting=true;lidPhase='refit';
    lid.set(true,true);update();return;
   }
   const active=covers[coverIndex()]||lid;
   return active.set(!active.open,true);
  }
  if(study){
   if(action.startsWith('section-')||action.startsWith('trace-')){
    const i=Number(action.at(-1));
    study.section=study.section===i?-1:i;study.core=-1;
    if(inspection){inspection='';view=camera('wire')}
   }
   if(action.startsWith('core-')){
    const k=Number(action.at(-1));study.core=study.core===k?-1:k;
   }
   if(action==='back'){study=null;restore();update();return}
   if(action==='next'){
    for(const i of [0,1])if(!z.devices[i])z.fit(i,study.devices[i]);
    study=null;
   }
  }
  if(action==='point-prev')action='slot0';
  if(action==='point-next')action='slot1';
  // Keep the two kit inputs fixed. Clearing a wired setup needs the same
  // confirmation as Restart, since it also removes the connections.
  if(action==='clear')action=rig.job?.routed||z.links.some(leg=>leg.length)?'reset':'confirm';
  if(animation){cancelAnimationFrame(frame);animation=null}
  if(action==='confirm'){progress.clear();rig.hints=false;rig.proposed=null;z=circuit(kit);selected=0;installer.reset();chosen=rig.wood?-1:0;seatCover(0);seatCover(1);seatCover(2);$('.irebuild').close();restore()}
  if(action==='reset')return $('.irebuild').showModal();
  if(action==='cancel')return $('.irebuild').close();
  if(action==='next'&&!refitting&&installer.next()){
   if(z.stage==='tamper')keypad?.finishWalk();
   if(!rig.wood)$('.lside').scrollTop=0;
   refitting=(!rig.wood||!rig.job?.ready)&&z.stage==='ready';
   if(z.stage==='wire'&&z.leg===2)preparePanel(kit.id,true);
   restore();
  }
  if(action==='back'){
   if(!rig.wood)$('.lside').scrollTop=0;
   if(rig.wood&&z.stage==='wire'&&rig.job?.ready)controller.stage('terminate');
   else{
    z.back();
    if(rig.wood&&z.stage==='wire'&&!rig.job?.ready)installer.material(true);
   }
   restore();
  }
  if(action==='again'){clearLamps();stimuli.reset();keypad?.finishWalk();z.repeat();restore()}
  if(action==='enrol')z.enrol();
  if(action==='undo'){z.undo();restore()}
  if(action==='panel'){
   inspection=inspection?'':'panel';
   if(rig.wood&&inspection)tasks.zoomTo(lidOpen>.9&&geo.terminals?.[-1]||geo.frames[-1]);
   else view=camera(diagram()?'wire':z.stage);
  }
  if(action==='overview'&&!rig.wood){
   // Keep the current screw, feedback, inspection and zoom intact.
   tasks.stop();
   if(overview){view=overview.view;inspection=overview.inspection;overview=false}
   else{overview={view,inspection};view=camera('wire');inspection=''}
  }else if(action==='overview'){
   inspection='';overview=!overview;view=camera(overview?'setup':z.stage);z.clear();hint=-1;feedback=null;
  }
  if(action==='cabinet'||action.startsWith('slot')){
   rig.proposed=null;
   chosen=action==='cabinet'?-1:Number(action.at(-1));
   if(chosen===0||chosen===1)selected=chosen;
   if(inspection)restore();
  }
  if(action.startsWith('add-')){
   const type=action.slice(4);
   if(rig.wood){
    if(inspection)restore();
    const candidate=alarmPreview(rig,z,chosen,selected,type);
    if(!candidate||candidate.type!==rig.preview?.type||candidate.i!==rig.preview.i){
     chosen=candidate?.i??(type==='panel'?-1:type==='keypad'?2:selected);
     rig.proposed=candidate?.type;
     update();return;
    }
    rig.proposed=null;rig.preview=null;
   }
   if(rig.wood&&(type==='panel'||type==='keypad')){
    const i=type==='panel'?-1:2;
    const fresh=!installed(i);
    rig[type]=true;chosen=i;
    if(fresh&&i<0)lid.set(false);
    if(fresh)animate('mount',i);
    if(fresh)chosen=!z.devices[selected]?selected:!rig.panel?-1:!rig.keypad?2:i;
   }else{
    const i=selected;
    if(z.devices[i]!==type)seatCover(i);
    if(z.fit(i,type)){
     if(!z.devices[1-i])selected=1-i;
     chosen=rig.wood&&z.devices.every(Boolean)?!rig.panel?-1:!rig.keypad?2:selected:selected;
     animate('mount',i);
    }
   }
   if(inspection)restore();
  }
  if(action==='tips'){
   rig.guides=rig.hints=!rig.hints;hint=-1;feedback=null;
  }
  if(action.startsWith('hint')){
   const i=Number(action.at(-1));
   if(!rig.hints){
    feedback={ok:null,text:z.links[z.leg].includes(i)?coreNames[i]+' core connected.':'Tap Hints to show the matching screws.'};
    update();return;
   }
   hint=hint===i?-1:i;feedback=null;z.clear();
   if(overview||inspection){inspection='';overview=false;view=camera('wire')}
  }
  if(action.startsWith('cover')){
   const i=Number(action.at(-1));
   if(z.toggleCover(i)){
    stimuli.clear(i);note.hidden=true;
    if(z.open===i&&z.stage==='ready')tell('Cover open · Double tap to refit.');
    animate('cover',i);
   }
  }
  if(action.startsWith('test')&&(z.stage==='walk'||z.stage==='ready')){
   const i=Number(action.at(-1));
   if(z.open!==null||refitting)return;
   const contact=z.devices[i]==='contact',omitted=keypad?.disabled(i);
   const outside=!z.alarmMode&&keypad?.canWalk(i)===false;
   if(!contact&&omitted)return tell(zone(i)+' is omitted on the keypad.');
   if(!contact&&outside)return tell(zone(i)+' is outside this walk test');
   const event=stimuli.try(z.devices[i],i,z.contactOpen(i));
   if(!event.hit){
    if(event.indication)indicate(i,event.indication,event.duration);
    return tell(event.message);
   }
   note.hidden=true;
   if(event.state&&!z.setContact(i,event.state))return tell(event.state==='open'?'Contact is already open.':'Contact is already closed.');
   if(event.state&&(omitted||outside)){
    update();return tell(event.message+' · '+(omitted?'Zone omitted.':'Outside the selected walk test.'));
   }
   if(z.alarm!==null&&!(z.devices[i]==='contact'&&event.state==='closed'))return;
   if(z.alarmMode){
    if(event.state==='closed'){update();tell(event.message);return;}
    if(z.armed&&keypad?.delayed(i)){update();return}
    if(z.alarmCommand('activate',i)){
     indicate(i,'zone1',2000);update();movement(i);tell('Use the keypad to silence and reset.');
    }
    return;
   }
   if(event.state==='closed'&&z.stage==='ready'){update();return tell(event.message)}
   if(z.stage==='ready'&&!z.next())return;
   const result=keypad?.movement(i,event.state==='open'?'active':event.state==='closed'?'secure':undefined);
   // Some native walk tests only award a hit when the input restores.
   // A closure by itself must not score an unopened or unselected input.
   if(event.state==='closed'&&!keypad?.nativeWalk()&&!result?.accepted){update();return tell(event.message)}
   if(result?.accepted===false){update();return tell(result.message)}
   if(z.test(i)){
    indicate(i,'zone1',2000);update();movement(i);
    if(stimuli.id!=='auto'||['glass','shock'].includes(z.devices[i]))tell(event.message);
    return;
   }
  }
  if(action==='fit'){
   if(z.stage==='wire'&&!rig.wood&&!overview)pairTools.reset();
   if(rig.wood)inspection='';
   view=camera(diagram()?'wire':overview?'setup':rig.active?rig.mode:z.stage);
  }
  if(action==='plus'||action==='minus')gestures.zoomBy(action==='plus'?1.28:1/1.28);
  update();
 }
 function click(e){
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.hasAttribute('data-quick-next'))return handle('next');
  if(b.dataset.board&&e.detail===0)return controller.hit(b.dataset.board);
  if(b.dataset.sec&&e.detail>0&&targets.contains(b))return;
  if(b.dataset.sec?.startsWith('test')&&targets.contains(b)&&(!['ready','walk'].includes(z.stage)||z.open!==null))return handle('cover'+b.dataset.sec.at(-1));
  if(b.dataset.sec)return handle(b.dataset.sec);
  if(b.dataset.port&&e.detail===0)connect(b.dataset.port[0],Number(b.dataset.port[1]));
 }
 const line=$('.ldrag path');
 function near(x,y){
  let best,dist=clamp(geo.scale*6.5,18,40);
  for(const p of [...geo.ports,...geo.spares]){
   const d=Math.hypot(x-p.x,y-p.y);
   if(d<dist){best=p;dist=d}
  }
  return best;
 }
 function spare(){
  const i=z.first?.side==='d'?z.first.i:z.required(z.leg).find(k=>!z.links[z.leg].includes(k))??-1;
  z.clear();hint=rig.hints?i:-1;
  feedback={ok:false,text:i<0?'Connections complete.':rig.hints?'That screw is outside this run. Try the highlighted pair.':'That screw is outside this run. Try another.'};
  update();
 }
 // Delay walk credit until a second tap on the same detector is ruled out.
 const taps=deviceTaps(i=>{
  if(i>=0&&['ready','walk'].includes(z.stage)&&z.open===null)handle('test'+i);
 },i=>{
  handle(i<0?'lid':'cover'+i);
 },true);
 // The keypad may replace the cabinet under the finger on pointer-up.
 // Suppress the follow-up compatibility click on that newly exposed key.
 function coverTouch(e){
  if(e.cancelable&&!diagram()&&(geo?.panel||geo?.pad||e.target.dataset.sec==='pad-face'||e.target.dataset.sec?.startsWith('test')))e.preventDefault();
 }
 function interrupt(e){
  if(e.shiftKey||!targets.contains(e.target))taps.cancel();
 }
 function coverKey(e){
  if(!e.shiftKey||e.key!=='Enter'||!e.target.dataset.sec?.startsWith('test'))return;
  e.preventDefault();
  if(!e.repeat)handle('cover'+e.target.dataset.sec.at(-1));
 }
 const gestures=boardGestures(stage,{
  camera:()=>view,draw,enabled:()=>!!geo,flat:()=>!!rig.animation||flat(),
  wheel(){taps.cancel();return true},
  minZoom:()=>rig.wood?.45:.4,maxZoom:()=>rig.wood?boardZoom:14,
  begin(e,x,y){
   if(rig.animation)return {locked:true};
   if(view.circuit)return {review:true};
   const command=e.target.closest('button[data-sec]')?.dataset.sec;
   const panel=geo.panel||(rig.wood&&geo.facing&&['ready','walk','tamper','pass'].includes(z.stage)&&geo.frames[-1]);
   let device;
   if(!diagram()){
    if(command?.startsWith('test'))device=Number(command.at(-1));
    else if(panel&&Math.abs(x-panel.x)<=panel.width/2&&Math.abs(y-panel.y)<=panel.height/2)device=-1;
   }
   if(device!=null){taps.begin(device);return {device}}
   taps.cancel();
   // The projected keys handle their own presses. A tap on the keypad
   // surround or LCD can enlarge it without intercepting pan or pinch.
   if(command==='next')return {command:keypad?.shortcutReady()?'next':'pad-face'};
   const pad=geo.pad;
   if(pad&&pad.w>0&&pad.h>0&&Math.abs(x-pad.u)<=pad.w/2&&
      Math.abs(y-pad.v-(x-pad.u)*pad.shear/pad.w)<=pad.h/2)return {command:'pad-face'};
   const action=e.target.closest('button[data-board]')?.dataset.board;
   const held=!action&&cores.begin(e,x,y);if(held)return held;
   return {from:action?null:near(x,y),action,command};
  },
  hover(x,y){
   if(geo.facing&&rig.mode==='fix'&&rig.job?.draft){rig.cursor=controller.point(x,y);draw()}
  },
  cancel(g){taps.cancel();cores.cancel(g);line.removeAttribute('d');controller.abortDrag(g)},
  drag(g,x,y,samples){
   taps.cancel();
   if(g.locked||rig.animation)return true;
   if(cores.drag(g,x,y))return true;
   if(controller.dragCable(g,x,y,samples)){draw();return true}
   const {from}=g;
   if(!from)return false;
   line.classList.toggle('lflex',!rig.wood);
   const dest=near(x,y);line.style.stroke=colours[from.i]||'#ffdc36';
   line.setAttribute('d','M'+from.x+' '+from.y+' Q'+(from.x+x)/2+' '+((from.y+y)/2+20)+' '+(dest?.x??x)+' '+(dest?.y??y));
   return true;
  },
  finish(g,x,y){
   if(g.device!=null){
    if(g.moved||Math.hypot(x-g.x,y-g.y)>=6)return taps.cancel();
    return taps.end(g.device);
   }
   if(g.locked||g.review||rig.animation||cores.finish(g,x,y))return;
   line.removeAttribute('d');
   if(g.drawing)return controller.dropCable(x,y);
   if(!g.from){
    if(!g.moved&&g.command)return handle(g.command);
    if(!g.moved&&(rig.active||g.action))controller.hit(g.action,x,y);
    return;
   }
   if(!g.from.side)return spare();
   if(g.moved){
    const to=near(x,y);if(!to||to===g.from)return;
    if(!to.side)return spare();
    z.clear();feedback=cores.pick(z.leg,g.from);
    if(z.first)connect(to.side,to.i);else update();
   }else connect(g.from.side,g.from.i);
  }
 });
 stage.onpointerleave=()=>{if(rig.cursor){rig.cursor=null;draw()}};
 const resize=new ResizeObserver(draw);
 wrap.addEventListener('pointerdown',interrupt,true);
 targets.addEventListener('touchstart',coverTouch,{passive:false});
 targets.addEventListener('keydown',coverKey);
 wrap.addEventListener('boardchange',material);
 root.addEventListener('click',click);resize.observe(stage);update();
 function startQuick(fresh=false){
  if(fresh){
   cancelAnimationFrame(frame);animation=rig.animation=null;
   study=null;refitting=false;rig.hints=false;progress.clear();
   z=circuit(kit);installer.reset();chosen=selected=0;restore();update();
  }
  if(!progress.active){
   const saved=progress.begin();
   if(saved){
    z=saved.z;selected=chosen=saved.selected;refitting=saved.refitting;
    if(z.stage==='ready')preparePanel(kit.id,true);
    view=camera(z.stage);update();return;
   }
  }else if(!fresh&&progress.exists&&!rig.job)return;
  if(z.stage!=='setup')return;
  // The model is a read-only reference. Only Start wiring fits defaults.
  if(z.links.some(run=>run.length)){
   if(z.next()){restore();update()}
   return;
  }
  cancelAnimationFrame(frame);animation=null;
  study={devices:[z.devices[0]||'pir',z.devices[1]||'dt','keypad'],section:-1,core:-1};
  inspection='';view=camera('wire');update();
 }
 const leaveModes=labModes(wrap,kit,true,startQuick,progress);
 return ()=>{
  disposed=true;clearLamps();stimuli.dispose();clearTimeout(noteTimer);taps.cancel();twister.dispose();
  wrap.removeEventListener('pointerdown',interrupt,true);
  targets.removeEventListener('touchstart',coverTouch);
  targets.removeEventListener('keydown',coverKey);
  keypad?.dispose();leaveModes();fx.dispose();tasks.dispose();gestures.dispose();
  wrap.removeEventListener('boardchange',material);releaseBoard();resize.disconnect();
  cancelAnimationFrame(frame);lid.dispose();for(const cover of covers)cover.dispose();
  root.removeEventListener('click',click);scene.dispose();
 };
}
