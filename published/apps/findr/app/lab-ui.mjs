import {quickProgress,fireRecord,restoreFire} from './lab-quick-save.mjs?findr_release=pair-13';
import {quickPanel} from './lab-quick-panel.mjs?findr_release=pair-12';
import {preparePanel} from './lab-console.mjs?findr_release=pair-12';
import {labModes,zoomQuick} from './lab-modes.mjs?findr_release=pair-13';
import {boardControls,isWood,quickNext,quickPairControls} from './lab-surface.mjs?findr_release=pair-12';
import {boardSound} from './lab-sound.mjs?findr_release=pair-7';
import {firePreview,confirmPlacement,placementSound} from './lab-preview.mjs';
import {coreControls,busyMark,usedBy,lens} from './lab-core-ui.mjs?findr_release=pair-12';
import {boardTasks,taskTitle} from './lab-task.mjs?findr_release=pair-12';
import {circuitView,cameraLock,quickLock,fastTap,deviceTaps,boardGestures,gestureHint,boardZoom,boardOptions} from './lab-gestures.mjs?findr_release=pair-4';
import {buildController,routeControls,boardLayer,workModes} from './lab-install.mjs';
import {panelChooser,diagramHeader} from './lab-chooser.mjs';
import {coverMotion} from './lab-cover.mjs';
import {keyName,mcpName,mcpSource,keys,matchingKey} from './lab-mcp-info.mjs';
import {makeScene,leads} from './lab-scene.mjs?findr_release=pair-12';
import {alarmAt,poleFrame,smokeLayer} from './lab-smoke.mjs';
import {trainingZone,linkEnds,pointTerminal,pointName,pairId,trainerKit} from './lab-zone.mjs?findr_release=pair-13';
const icons={
 mark:'M4 3v6m6-6v6M2 9h10v2a4 4 0 0 1-4 4v1a4 4 0 0 0 8 0V9a3 3 0 1 1 6 0v3',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',next:'M4 12h16m-7-7 7 7-7 7',
 back:'M20 12H4m7-7-7 7 7 7',undo:'M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v1',
 plus:'M4 12h16m-8-8v16',minus:'M4 12h16',close:'M6 6l12 12M6 18 18 6',
 tick:'M4 12l5 5L20 6',book:'M12 6v15M2 4c4-2 7-1 10 2 3-3 6-4 10-2v15c-4-2-7-1-10 2Z',
 panel:'M3 4h18v16H3zM6 10h12M7 14h1m4 0h5',
 smoke:'M2 14l1-3h18l1 3v2H2zM5 11l2-5h10l2 5M10 9v2m4-2v2M6 19h12'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(id,label,cls='',off=false,attrs='')=>`<button type="button" data-lab="${id}" class="${cls}" ${off?'disabled':''} ${attrs}>${label}</button>`;
const tool=(id,k,label)=>btn(id,icon(k),'lsq',false,`aria-label="${label}" title="${label}"`);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const colour=leads.map(lead=>lead.index);
const flatStages=new Set(['place',...workModes,'wire','eol','heads']);
const camera=mode=>({yaw:mode==='setup'?-.075:0,pitch:flatStages.has(mode)||mode==='test'?0:mode==='setup'?.34:.16,zoom:1,dx:0,dy:0});
const next=(label,disabled=false)=>btn('next',label+icon('next'),'lgo',disabled);
const info=(title,detail,ok=null)=>({title,detail,ok});
const num=n=>String(n).padStart(2,'0');
const gentTechnical=kit=>`<dialog class="lref"><header><b>${kit.model} · Loop 1</b>${tool('close','close','Close reference')}</header>
<p>${kit.sen?'SenTRI ONE · 4188-979 pp. 19–20. PP1 and PP2 carry the two ends of the loop. The DRN terminals are outside this exercise.':kit.id==='gent-nano'?'Gent NANO-24 · 4188-948 issue 11, pp. 18–19. The exercise covers PP1 and PP2 and omits DRN.':kit.sourceUrl?'Vigilon Plus 4/6 · 4188-1100 issue 4, pp. 27–28. Use the Loop 1 side of P3 on the terminal card.':'Vigilon 4/6 · 4188-856 issue 7, p. 28. Use the Loop 1 side of P3 on the terminal card.'}</p>
${kit.sourceUrl?`<a href="${kit.sourceUrl}" rel="noopener" target="_blank">Open terminal card drawing ↗</a>`:`<img src="./wiring/${kit.source}.webp" alt="Loop 1 panel drawing">`}
<h3>${kit.sen?'SEN-715 and SEN-700':'S4-715 and S4-700'}</h3>
<p>Follow L1 to IN4, continue from OUT5 to the next IN4 and return the last OUT5 to L2. Both C3 screws share the 0V connection. EM2 is outside the loop pair.</p>
${kit.sen?'<p>The base is rotated relative to the panel drawing. Follow its moulded markings.</p>':'<img src="./wiring/gent-0ba4cfc5de7c-p2-squad-base-loop-io.webp" alt="S-Quad base reference">'}
<p>Two conductors only. The trainer omits screen continuity, power, loop configuration and commissioning. Terminal sizes, displays and indications are illustrative.</p></dialog>`;
const loopTechnical=kit=>kit.gent?gentTechnical(kit):`<dialog class="lref"><header><b>Loop 1 · ${kit.model}</b>${tool('close','close','Close reference')}</header>
<p>${kit.xfp?'C-TEC XFP /X Apollo version only. Follow Figure 5 on page 9. This exercise starts at A and returns to B on Loop 1.':`Two-conductor loop exercise with ${kit.id==='mxpro4'?'MXP-002':'MXP-568'} Apollo protocol card. ${kit.id==='mxpro4'?'The terminal detail follows page 24 of 680-014. The mounting view on page 18 is rotated.':'The terminal detail follows page 28 of 680-165.'}`}</p>
<img src="./wiring/${kit.source}.webp" alt="Panel detector loop drawing" />
<h3>XP95 optical · XPERT 8</h3>
<p>This exercise follows Figure 1 using the two L1 terminals for the negative path. XP95 heads have no built-in isolator. Apollo recommends Figure 2 for systems without isolators and for retrofits. The L2 screws share the positive terminal. Return both conductors to the panel.</p>
<img src="./wiring/apollo-1288f40f26a2-p2-xpert8-base-loop.webp" alt="XPERT 8 mounting base wiring" />
<a href="https://apollo-fire.co.uk/wp-content/uploads/2025/10/pp2513_xpert-8-intelligent-mounting-base_issue-5.pdf" target="_blank" rel="noopener">Apollo reference ↗</a>
<p>Practice only. Addresses are assigned in advance. The exercise omits isolators, screen wiring, loop design and commissioning. The display and fault indications are simulated.</p></dialog>`;
const technical=sigma=>`<dialog class="lref">
 <header><b>Drawing reference</b>${tool('close','close','Close reference')}</header>
 <p>Isolated practice for one conventional detector zone. Only the zone pair and end-of-line component are modelled. The practice leads are brown (+) and blue (−). Check polarity from terminal markings.</p>
 ${sigma?`<h3>Kentec Sigma CP · K11080M2</h3>
 <p>The K series has separate sounder circuits. This exercise uses Zone 1 with Series 65 optical detectors and diode bases. It excludes the two-wire T series.</p>
 <p>Man-1078 Issue 25 · Tables 4 and 5, sections 6 and 8. The K-series drawing on page 11 shows the standard resistor. In this head-removal exercise, the Kentec LCMU replaces that resistor.</p>
 <img src="./wiring/kentec-0d82d93522c3-p10-sigma-cp-circuit-board-terminal-layout.webp" alt="Sigma CP field terminal order and cabinet layout"/>
 <a href="https://kentec.co.uk/wp-content/uploads/2018/08/Man-1078_SigmaCP_25.pdf#page=7" target="_blank" rel="noopener">Kentec compatibility tables ↗</a>
 <h3>Line continuity monitoring unit</h3>
 <p>The LCMU monitors the end of the zone so a missing head can register as a fault. The base diode lets the circuit continue to devices beyond that head. DS20 specifies a maximum of 20 detectors per zone with the LCMU. The Sigma CP uses no extra panel capacitor.</p>
 <a href="https://kentec.co.uk/wp-content/uploads/2018/07/DS20-LCMU-datasheet.pdf#page=2" target="_blank" rel="noopener">Kentec LCMU circuit drawing ↗</a>`:`
 <h3>C-TEC CFP Standard</h3><p>DFU7004010 · Figures 4 and 11 · Detector circuit and control board</p>
 <img src="./wiring/c-tec-4b1267f3fefc-p7-cfp-standard-detector-zone-wiring.webp" alt="CFP detector circuit drawing"/>
 <a href="https://c-tec.com/download?wpdmdl=13537" target="_blank" rel="noopener">CFP manual ↗</a>`}
 <h3>Apollo Series 65</h3>
 <p>45681-201 diode base · 39117-266 Issue 2 · Monitored detector circuit</p>
 <p>Positive passes through L1 IN and L1 OUT. The two L2 screws share the negative connection. ${sigma?'The final base takes the pink LCMU lead (+) on L1 OUT and black lead (−) on L2.':'The final capacitor spans L1 OUT and L2.'}</p>
 <a href="https://www.doriscctv.co.uk/downloads/Series%2065%20Diode%20Mounting%20Base%20Installation%20Guide.PDF" target="_blank" rel="noopener">Apollo wiring sheet ↗</a>
 <p>This training example does not establish system approval. Check device compatibility and current manufacturer instructions. Screens, power supplies, sounders and commissioning are outside its scope.</p></dialog>`;
export function mountWiringLab(root,id='c-tec-cfp-standard'){
 const kit=trainerKit(id),sigma=kit.activeEol;
 const loop=kit.loop,detector=kit.sen?'SenTRI SEN-715':kit.gent?'Gent S4-715':loop?'Apollo XP95':'Apollo Series 65';
 const baseType=kit.sen?'SEN-700 bases':kit.gent?'S4-700 bases':loop?'XPERT 8 bases':'45681-201 diode bases';
 const subtitle=i=>!i?kit.short+(loop?' · Loop 1':' · Zone 1'):i===state.zone.mcp?'MCP '+num(i):'Base '+i;
 const terminal=p=>pointTerminal(p,kit,state.zone.mcp);
 const newZone=devices=>trainingZone(devices.length,kit,devices.indexOf('mcp')+1);
 const example=()=>['mcp','smoke','smoke'];
 const devices=example();
 const state={kit,covers:new Map(),selectedRun:-1,panel:true,job:null,mounts:null,cursor:null,zone:newZone(devices),devices,selected:0,lidOpen:0,mode:'setup',leg:0,focus:-1,showAll:false,view:camera('setup'),animation:null,
  inspection:'all',blink:true,feedback:null,quick:false,hints:false};
 const progress=quickProgress(id,data=>restoreFire(kit,data));
 const canPlace=i=>state.devices.length>1&&(loop||i!==state.devices.length);
 function place(action){
  state.proposed=null;
  const a=state.devices;
  let i=state.selected;
  const before=a.slice();
  if(action==='clear'){a.fill('');i=0;state.panel=false}
  if(action==='add-panel'){state.panel=true;i=Math.max(1,a.indexOf('')+1)}
  if(action==='example'){state.panel=true;a.splice(0,a.length,...example());i=1}
  if(action==='less'&&a.length>1){
   a.pop();i=Math.min(a.length,i);
   if(!canPlace(a.length)&&a.at(-1)==='mcp')a[a.length-1]=state.wood?'':'smoke';
  }
  if(action==='more'&&a.length<4){a.push(state.wood?'':'smoke');i=a.length}
  if(action.startsWith('slot'))i=Number(action.slice(4));
  if(action==='add-smoke'||action==='add-mcp'){
   if(i===0)i=Math.max(1,a.indexOf('')+1);
   if(action==='add-mcp'){
    if(!canPlace(i))return;
    const old=a.indexOf('mcp');
    if(old!==-1)a[old]=a[i-1];
    a[i-1]='mcp';
   }else a[i-1]='smoke';
   const next=a.indexOf('');
   i=next<0?i%a.length+1:next+1;
  }
  before.forEach((device,j)=>{
   if(device!==a[j]||action==='example'){
    lifts.get(j+1)?.dispose();lifts.delete(j+1);state.covers.delete(j+1);
   }
  });
  state.job=state.mounts=null;
  state.selected=i;state.zone=newZone(a);state.inspection='all';state.feedback=null;
 }
 root.innerHTML=`<section class="wirelab" aria-label="Wiring Lab">
  <header class="lhead"><a href="#home" aria-label="Back to FINDR">${icon('mark')}fINDR</a><b>Wiring Lab</b>
   <div class="lspacer"></div><small>TRAINING ONLY</small>
   ${btn('docs',icon('book')+'<span>Reference</span>','lsub',false,'aria-label="Drawing reference"')}
   ${tool('leave','close','Leave Wiring Lab')}</header>
  <div class="lwrap">
   <div class="lsteps"></div>
   <div class="lbody">
    <div class="lfboard">
    <div class="lstage">
     <canvas aria-label="3D trainer board"></canvas><div class="ltargets"></div>
     <svg class="ldrag" aria-hidden="true"><path/></svg>
     <div class="lcamera lcover">${btn('lid','Remove cover','lsub')}${btn('panel-view','Panel view','lsub')}</div>
     <div class="lcamera">${btn('pair',lens,'lsq lpair',false,'aria-label="Magnify cable terminals" hidden')}${tool('minus','minus','Zoom out')}${tool('plus','plus','Zoom in')}${tool('fit','fit','Fit view')}</div>${quickLock}
    </div>
     <div class="lftray" hidden></div>
    </div>
    <div class="lside"></div>
   </div>
   <div class="lfoot"></div>
  </div>${loop?loopTechnical(kit):technical(sigma)}
 </section>`;
 const $=q=>root.querySelector(q),canvas=$('canvas'),stage=$('.lstage'),targets=$('.ltargets'),dialog=$('dialog');
 let renderer;
 try{renderer=makeScene(canvas,kit)}catch(err){
  console.error(err);root.innerHTML='<h2>Wiring Lab</h2><p>The 3D board could not start. Try reloading or use the drawings.</p><a href="#downloads/wiring">View wiring pictures</a>';return ()=>{};
 }
 dialog.insertAdjacentHTML('beforeend',`<h3>Moving the board</h3>
  <p>${gestureHint()}. In Quick wire, close the padlock to hold the angle and slide with one finger. The lock stays on across sections and views until you tap it again. Pinch in to see your whole circuit. Spread your fingers to return to the current section. Drag from a screw to wire it. Slide the Wire Index all the way down to switch the layout or adjust the gap between devices. Fit view restores the original spacing. Double tap a base to attach or remove a head/cover. During Test, tap once to test a device or press Shift + Enter on a focused device to toggle its cover.</p>
  <h3>${mcpName(kit)}</h3>
  <p>Manual call point · ${keyName(kit)}. Match the incoming and outgoing pair. The terminal view is simplified for practice. ${loop?'The address is preset.':'This example uses a resistor-equipped call point before the final diode base.'} Tap the face to test, release the element with its key, then reset the panel. In this exercise lifting the cover also triggers fire. Refit it before resetting.</p>
  ${mcpSource(kit)}`);
 const vapour=smokeLayer(stage,kit.gent);
 let geo,raf,disposed=false,blinkTimer,consoleFace,focusHead;
 preparePanel(id,false);
 const wrap=$('.wirelab'),lidButton=$('[data-lab=lid]'),detailButton=$('[data-lab=panel-view]');
 const lock=$('[data-camera-lock]');
 lock.onclick=()=>{tasks.stop();gestures.toggleLock(wrap)};
 const flat=()=>flatStages.has(state.mode)&&(state.wood||!['wire','eol'].includes(state.mode))&&state.inspection!=='panel'&&!state.showAll&&!state.fullBoard;
 const fx=state.fx=boardSound(wrap);
 // A latched alarm still allows the call point cover to move and any
 // previously removed heads to be refitted. A press stays a single tap.
 const canToggle=i=>!state.zone.fire||i===state.zone.mcp||state.zone.missing.has(i);
 const taps=deviceTaps(i=>{
  if(i&&state.mode==='test'&&!state.fullBoard)testDevice(i);
 },toggleDevice);
 const controller=buildController(state,()=>geo,mode,update,animate);
 const tasks=boardTasks(stage,()=>state.view,paint);
 const cores=coreControls(stage,state,()=>state.zone,()=>geo,paint,update,result=>state.feedback=result);
 boardOptions(stage,state,()=>{state.view=camera(state.mode);state.inspection='all';update()});
 const surface=boardControls(wrap);
 const pairTools=quickPairControls(wrap,turn=>{
  tasks.stop();
  if(turn)state.view=camera('wire');
  paint();
 });
 stage.querySelectorAll('.lcamera:not(.lcover) button').forEach(fastTap);
 state.wood=isWood(wrap);
 // The finish and the exercise are independent. Only a real, active
 // installation has first-fix steps, prepared ends and mounted boxes.
 const installing=()=>state.wood&&state.job&&!state.resume;
 function changeBoard(){
  taps.cancel();tasks.stop();
  state.fullBoard=null;state.showAll=false;state.inspection='all';
  fx.cancel();state.proposed=null;
  cores.clear();
  state.wood=isWood(wrap);
  state.view=camera(state.mode);
  const motion=state.animation;
  if(['base','drive','strip','zoom'].includes(motion?.kind)){
   cancelAnimationFrame(raf);state.animation=null;
   if(motion.kind==='zoom')controller.finished('zoom',motion.i);
  }
  // A change of surface can pause first fix, even in the middle of
  // drawing a run. Keep the same circuit and all completed connections.
  if(!state.wood&&['boxes','bases','fix','clips','strip'].includes(state.mode)){
   state.resume={key:state.mode,run:state.selectedRun};
   controller.resumeWiring();
  }else if(state.wood&&state.resume&&!state.quick&&['wire','terminate'].includes(state.mode)
   &&!state.zone.first&&!state.zone.links.some((_,i)=>state.zone.done(i))){
   // The learner can return to an unfinished physical installation.
   // Once a section is wired, stay with the working circuit instead.
   state.afterFix={key:state.mode,leg:state.leg};
   controller.stage(state.resume.key);
   state.selectedRun=state.resume.run;
   state.resume=null;
  }else if(state.wood&&state.quick&&state.mode==='study'&&!state.job&&!state.zone.linked){
   mode('setup',0);
  }
  update();
 }
 wrap.addEventListener('boardchange',changeBoard);
 const lifts=new Map();
 function resetCovers(){
  for(const lift of lifts.values())lift.dispose();
  lifts.clear();state.covers.clear();
 }
 function selectedDevice(){
  return state.inspection==='all'&&['setup','place'].includes(state.mode)?state.selected:0;
 }
 function coverLabel(){
  const i=selectedDevice(),t=i?lifts.get(i)?.open:lid.open;
  lidButton.textContent=t?'Refit cover':'Remove cover';
  lidButton.disabled=i?!state.devices[i-1]:!state.panel;
  lidButton.title=(t?'Refit ':'Remove ')+(i?(i===state.zone.mcp?'call point ':'detector ')+num(i):kit.short)+' cover';
  wrap.dataset.coverTarget=String(i);
 }
 function toggleCover(){
  const i=selectedDevice();
  if(!i)return lid.set(!lid.open,true);
  if(!state.devices[i-1])return;
  if(!lifts.has(i))lifts.set(i,coverMotion(value=>{
   state.covers.set(i,value);coverLabel();paint();
  }));
  const lift=lifts.get(i);
  lift.set(!lift.open,true);
 }
 const lid=coverMotion(value=>{
  state.lidOpen=value;
  wrap.dataset.lid=value===Number(lid.open)?lid.open?'open':'closed':lid.open?'opening':'closing';
  coverLabel();
  if(geo&&['heads','test'].includes(state.mode)&&!installing()&&(value===0||value===1))update();
  else if(geo)paint();
 });
 // The lid's target changes immediately, even on the first frame where
 // the opening distance can still be zero. Wait for the final closing frame.
 const needsLid=()=>!installing()&&(lid.open||state.lidOpen>0);
 wrap.dataset.lid='closed';
 function mode(key,leg=state.leg){
  taps.cancel();
  if(!state.wood&&(key!==state.mode||leg!==state.leg))$('.lside').scrollTop=0;
  state.fullBoard=null;
  if(key!=='setup'&&key!=='place')resetCovers();
  if(key==='setup'){state.selected=0;state.quick=false}
  tasks.stop();cores.clear();
  const keep=state.wood&&state.inspection!=='panel'&&key!=='setup';
  state.proposed=null;
  state.resetHints=false;
  state.mode=key;state.zone.clear();state.leg=leg;
  if(!keep)state.view=camera(key);
  else if(flatStages.has(key)||key==='detail'){state.view.pitch=0;state.view.yaw=0}
  Object.assign(state,{focus:-1,feedback:null,inspection:'all',showAll:false,blink:true});
  state.cursor=null;state.selectedRun=-1;
  if(key==='setup'||key==='place'){state.job=state.mounts=state.resume=state.afterFix=null}
  if(key==='test'&&!state.wood)state.view.pitch=0;
  lid.set(!['setup','place','test'].includes(key));
 }
 function expected(line){
  const z=state.zone;
  if(state.mode==='wire'&&z.links[state.leg][line])return z.links[state.leg][line];
  if(state.mode==='eol'&&z.eol)return z.eol;
  const ref=state.mode==='eol'?[[z.count,'out'],[z.count,'com']]:linkEnds(kit,z.count,state.leg,line,z.mcp);
  if(kit.gent)return ref.map(([i,k])=>i!==z.mcp&&i&&['com','com2'].includes(k)&&z.used([i,k])?[i,k==='com'?'com2':'com']:[i,k]);
  if(loop)return ref.map(([i,k])=>i!==z.mcp&&i&&['in','out'].includes(k)&&z.used([i,k])?[i,k==='in'?'out':'in']:[i,k]);
  return ref.map(([i,k])=>i!==z.mcp&&i&&z.used([i,k])&&['com','in','out'].includes(k)&&!z.used([i,k+'2'])?[i,k+'2']:[i,k]);
 }
 function paint(){
  if(disposed)return;
  // The progress view uses the same zone, with covers lifted. It never
  // asks the example for missing wires or consumes a selected screw.
  const wide=circuitView(state.view,!state.wood&&!state.fullBoard&&!state.showAll&&
   ['wire','eol'].includes(state.mode)&&state.inspection!=='panel');
  wrap.toggleAttribute('data-zoom-board',!!wide);
  const shown=state.fullBoard||wide?{...state,view:wide||state.view,mode:'progress',focus:-1,inspection:'all',lidOpen:1}:state;
  lock.hidden=state.wood||flat()||!!state.animation;
  if(!lock.hidden)cameraLock(lock,state.view,wrap);else state.view.panOnly=false;
  const pairLayout=pairTools.current(shown.mode==='wire'&&!shown.wood&&!shown.showAll&&shown.inspection!=='panel',
   canvas.clientHeight>canvas.clientWidth*.96);
  geo=renderer.render(pairLayout?{...shown,pairLayout}:shown);if(!geo)return;
  if(state.mode==='test'){
   consoleFace??=quickPanel(wrap,kit,id,state.zone,update);
   consoleFace.position(geo,state);
  }else if(consoleFace){consoleFace.dispose();consoleFace=null}
  vapour(geo.cup,state.animation?.t,!!state.zone.fire);
  const {zone:z,mode:m,leg,focus}=shown;
  const ref=state.hints&&['wire','eol'].includes(m)?expected(focus>=0?focus:z.links[leg]?.[0]?1:0):[];
  const linked=new Map();
  if(m==='detail')for(const line of [0,1]){
   const pair=linkEnds(kit,z.count,leg,line,z.mcp);
   if(line&&leg)pair[0][1]='com2';
   pair.forEach(p=>linked.set(pairId(p),colour[line]));
  }
  z.links.forEach(pair=>pair.forEach((pts,i)=>pts?.forEach(p=>linked.set(pairId(p),colour[i]))));
  z.eol?.forEach((p,i)=>linked.set(pairId(p),sigma?(i?'#b4bfcd':'#ed98b8'):'#ffcd48'));
  const active=document.activeElement?.dataset.port;
  if(targets.contains(document.activeElement))focusHead=document.activeElement.dataset.head;
  // A close-up only draws the current cable. Keep the previous cable
  // marked at its occupied screws on the shared base as we move along.
  const occupied=m==='wire'?usedBy(z,installing()?state.job:null):new Map();
  const blocked=geo.targets.map(({id,x,y,r,p})=>{
   const n=occupied.get(id);
   if(n==null||n===leg)return '';
   // Leave the adjacent free clamp of a twin terminal exposed.
   const twin=geo.targets.find(q=>q.id!==id&&q.p[0]===p[0]&&terminal(q.p)===terminal(p));
   if(twin){
    const d=Math.max(1,Math.hypot(x-twin.x,y-twin.y)),offset=Math.max(0,18-d);
    x+=(x-twin.x)*offset/d;y+=(y-twin.y)*offset/d;
   }
   return busyMark(x,y,r,n);
  }).join('');
  targets.innerHTML=(m==='detail'?[]:geo.targets).map(({id,p,x,y,r})=>{
   const selected=z.first&&id===pairId(z.first);
   const hinted=ref.some((q,i)=>pairId(q)===id&&(!sigma||m!=='eol'||i===Number(!!z.first)));
   const tint=selected?'#ffe447':linked.get(id)||(hinted?(m==='eol'?'#ffdc50':colour[focus>=0?focus:z.links[leg]?.[0]?1:0]):'');
   const d=r*2;
   return `<button type="button" class="lpin ${selected||hinted?'lhot':''}" data-port="${id}" aria-label="${pointName(p,kit,z.mcp)}${p[0]!==z.mcp&&p[1].endsWith('2')&&!(loop&&!kit.gent&&p[1]==='com2')?' · second screw':''}" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;--lc:${tint||'transparent'}"></button>`;
  }).join('')+geo.tags.map(({i,x,y,tx,ty,r,w,h,ghost})=>{
   const call=i&&i===z.mcp,placing=m==='place',head=z.fitted(i);
   const quick=i&&(m==='heads'||m==='test')&&canToggle(i)&&!state.animation;
   const eligible=quick||placing||m==='setup';
   const empty=placing&&(i?!state.devices[i-1]:!state.panel),selected=(placing||m==='setup')&&i===state.selected;
   const tag=ghost?(i?(state.preview.devices[i-1]==='mcp'?'MCP ':'SD ')+num(i)+(w>=45?' · Preview':''):kit.short+' · Preview'):!i?kit.short+(loop?' · L1':' · Z1'):empty?'Point '+i:call?'MCP '+num(i):'SD '+num(i);
   const checked=i&&((m==='test'&&z.tested.has(i))||(m==='heads'&&head));
   const style=ghost?'lghosttag':i&&z.fire===i?'lfire':z.missing.has(i)?'lfault':checked?'lok':selected?'lfchoice':'';
   const text=eligible&&m==='heads'&&!head?'＋ '+tag:tag;
   const attr=placing||m==='setup'?'data-lab="slot'+i+'"':'data-head="'+i+'" data-fitted="'+head+'"'+(quick?' aria-keyshortcuts="Shift+Enter"':'');
   const part=(call?'call point cover ':'head ')+i;
   const label=placing||m==='setup'?i?'Select point '+i:'Select panel location':
    m==='heads'?(head?'Remove ':'Fit ')+part:
    quick&&(!head||needsLid()||z.missing.size||z.fire)?(head?'Remove ':'Refit ')+part:
    call?'Press call point '+i:'Test head '+i;
   const d=2*r;
   const button=eligible?`<button type="button" ${attr} aria-label="${label}" class="lheadbtn${selected?' lfselected':''}${ghost?' lghostslot':empty?' lfempty':''}" style="top:${y}px;left:${x}px;width:${placing||m==='setup'?w:d}px;height:${placing||m==='setup'?h:d}px">${empty&&!ghost?icon('plus'):''}</button>`:'';
   return button+`<span class="ltag ${style}" ${eligible&&!placing&&m!=='setup'?attr:''} style="left:${tx}px;top:${ty}px">${checked?'✓ ':''}${text}</span>`;
  }).join('')+boardLayer(shown,geo)+tasks.prompts(shown,geo,z,m,leg,state.showAll||state.inspection==='panel')+blocked+cores.html();
  if(focusHead&&!state.animation){
   if(document.activeElement===document.body)targets.querySelector('button[data-head="'+focusHead+'"]')?.focus({preventScroll:true});
   focusHead=null;
  }
  if(active)targets.querySelector('[data-port="'+active+'"]')?.focus({preventScroll:true});
 }
 function feedback(){
  const {zone:z,mode:m,leg,focus,hints:guided,showAll}=state;
  if(showAll)return info('Your circuit so far',z.linked+' of '+z.links.length*2+' leads connected. Return to the close-up to carry on.');
  if(m==='test'&&needsLid())return info('Test paused',id==='c-tec-cfp-standard'?
   'Tap SW8 for Level 3. Refit the panel lid to continue.':'Refit the panel lid to continue.');
  if(m==='heads'&&!installing()&&z.heads.size===z.count)
   return needsLid()?info('Refit the panel lid','Close the cabinet before starting the test.'):
    info('Panel closed','Start the test and use the controls on the panel.',true);
  if(state.feedback){
   // Keep corrective prompts available through Hints. Still identify the
   // attempted terminals and explain occupied screws without disclosing
   // the correct pair after a failed attempt.
   if(!state.hints&&state.feedback.ok===false&&state.feedback.attempt){
    return info('Check the connection',state.feedback.attempt+' · Try another pair.',false);
   }
   return state.feedback;
  }
  if(m==='setup')return info('Explore the finished circuit','Tap a numbered cable to see its terminals. Switch to wood for first fix and clipping.');
  if(m==='detail')return info('Section '+(leg+1)+' · Worked example','Choose brown or blue to follow its path. Return to the full circuit to select another section.');
  if(m==='place'&&state.preview)return info('Preview · '+(state.preview.i?'Point '+state.preview.i:kit.short),'Choose a device, then tap Place to fit it.');
  if(m==='place'&&!state.panel&&!state.selected)return info('Place the panel first','Choose the panel in the tray, then add a device at each numbered position.');
  if(m==='place')return info('Select a point, then a device',!canPlace(state.selected)?'The last base holds the end of line. Choose a smoke detector here.':'Tap a fitted device to swap it or clear the board and build your own.');
  if(z.mcp&&m==='study')return info(focus===1?(kit.gent?'Loop 0V':'Negative return'):focus===0?(loop?'Loop line':'Positive feed'):loop?'Follow Loop 1':'Follow the zone','Trace the pair through the call point and smoke bases'+(loop?' back to the panel.':'. The '+(sigma?'LCMU':'capacitor')+' sits on the final base.'));
  if(kit.gent&&m==='study')return focus===1?info('Loop 0V','Trace both C3 screws on each base.'):
   focus===0?info('Loop line','Start at L1, follow IN4 and OUT5, then return to L2.'):
   info('Follow Loop 1','The final base connects back to the second pair on the panel.');
  if(loop&&m==='study')return focus===1?info('Loop negative','Follow L1 IN to L1 OUT on each base.'):
   focus===0?info('Loop positive','Both screws on L2 share the positive path.'):
   info('Follow Loop 1','The last detector connects back to the input pair on the panel.');
  if(m==='study')return focus===1?info('Negative return','The blue lead connects to the shared L2 terminal on each base.'):
   focus===0?info('Positive feed','Follow the brown lead from L1 IN to L1 OUT on each base.'):
   info('Follow the zone','Tap a colour to trace its path. The '+(sigma?'LCMU':'capacitor')+' sits on the last base.');
  if(m==='wire'){
   if(z.done(leg))return info('Pair complete','Both leads match this section of the drawing.',true);
   if(guided){
    const line=focus>=0?focus:z.links[leg][0]?1:0;
    const [a,b]=expected(line);
    return info(terminal(a)+'  →  '+terminal(b),loop||z.mcp&&[a[0],b[0]].includes(z.mcp)?'Tap the terminals or drag between them.':line?'Use a free L2 screw for the negative lead.':'Tap both screws or drag between them.');
   }
   return info('Tap or drag between screws',state.wood?'Choose a device to magnify its terminals.':'Tap the magnifier to zoom to each end.');
  }
  if(m==='eol'&&sigma)return info('Fit the LCMU',guided?'Select L1 OUT for pink (+), then a free L2 screw for black (−).':'Choose the pink (+) terminal first, then the black (−) terminal.');
  if(m==='eol')return info('Fit the EOL capacitor',guided?'Select L1 OUT and the free L2 screw.':'Choose two terminals on the last base.');
  if(m==='heads')return info('Fitting devices',z.heads.size+' of '+z.count+' fitted. Double tap again to take one off.');
  if(state.animation?.kind==='smoke'&&!z.fire)return info('Testing SD '+num(state.animation.i),'Applying smoke with the test pole.');
  if(state.animation?.kind==='key')return info('Resetting the call point',keyName(kit)+' · Releasing the element.');
  if(z.mcpOpen)return info('Fire · MCP '+num(z.mcp),'Double tap the call point to refit its cover before resetting.');
  if(z.operated)return info('Fire · MCP '+num(z.mcp),'Choose the reset key for the '+mcpName(kit)+' call point.');
  if(z.fire&&z.fire===z.mcp)return info('Call point restored','The fire is still latched. Reset the panel to continue.');
  if(loop&&z.fire)return info('Fire · Loop 1','Optical detector '+num(z.fire)+' is in alarm.');
  if(z.missing.size){
   const open=[...z.missing].map(i=>(i===z.mcp?'MCP ':'SD ')+num(i)).join(', ');
   return info(z.removed?loop?'Missing head · Loop 1':'Fault · Zone 1':'Call point cover off','Double tap to refit · '+open);
  }
  if(z.fire)return info('Fire · Zone 1','The panel shows the zone. SD '+num(z.fire)+' is lit.');
  if(z.cleared)return info('Practice complete','All devices tested and head removal checked.',true);
  if(z.tested.size===z.count)return info(z.mcp?'All devices tested':'Smoke tests complete','Double tap a detector to remove its head and check the fault indication.',true);
  return info(loop?'Normal · Loop 1':'Normal · Zone 1',z.mcp?'Tap once to test. Double tap to remove or refit. Lifting the call point cover triggers fire.':'Tap once to test. Double tap to remove or refit a head.',true);
 }
 function diagramControls(){
  const {zone:z,selectedRun:run,focus,fullBoard,mode:m}=state;
  const review=!!fullBoard;
  $('.lsteps').innerHTML=diagramHeader(kit.title);
  $('.lftray').hidden=true;
  $('.lcover').hidden=review;
  wrap.classList.add('lfcover');
  detailButton.hidden=true;
  $('[data-lab=pair]').hidden=true;
  wrap.dataset.camera='orbit';
  wrap.dataset.step=review?'progress':'study';
  if(review){
   const total=z.links.length*2,left=total-z.linked;
   const caption=left?left+(left===1?' core left':' cores left'):!loop&&!z.eol?'End of line still to fit':'All connections made';
   $('.lside').innerHTML='<div class="ldiagram-title"><b>Your wiring</b><span>Drag to spin · Pinch to zoom</span></div>'+
    '<div class="lprogress" role="status"><b>'+z.linked+' / '+total+' cores</b><span>'+caption+'</span></div>';
   const sections=m==='wire'&&!state.quick?btn('sections','Choose section','lsub'):'';
   $('.lfoot').innerHTML=sections+btn('overview',icon('back')+(m==='heads'?'Back to devices':m==='test'?'Back to test':'Back to terminals'),'lgo lboard-toggle');
  }else{
   const route=routeControls(state,btn);
   const lines=leads.map(({name},i)=>{
    const desc=run<0?(kit.gent?(i?'Loop 0V':'Loop line'):i?'Negative':'Positive'):
     linkEnds(kit,z.count,run,i,z.mcp).map(terminal).join(' → ');
    return btn('line'+i,'<i style="--line:'+colour[i]+'">'+(kit.gent?(i?'0':'L'):i?'−':'+')+'</i><span><b>'+name+'</b><small>'+desc+'</small></span>',
     'lkey'+(focus===i?' lon':''),false,'aria-pressed="'+(focus===i)+'"');
   }).join('');
   $('.lside').innerHTML='<div class="ldiagram-title"><b>Trace a section</b><span>Drag to spin · Pinch to zoom</span></div>'+
    route.nav+'<div class="ltrace">'+lines+'</div>';
   $('.lfoot').innerHTML=btn('kit','Setup','lsub')+next('Start wiring');
   fastTap($('.lfoot .lgo'));
  }
  paint();
 }
 function update(){
  if(!disposed&&progress.active)progress.save(fireRecord(state,lid.open));
  const {zone:z,mode:m,leg,focus,showAll,inspection}=state;
  const setup=m==='setup',placing=m==='place',detail=m==='detail',study=m==='study'||detail,work=workModes.includes(m),wire=m==='wire',cap=m==='eol',heads=m==='heads',test=m==='test';
  if(test&&!state.wood&&!z.fire&&inspection==='panel'){
   state.inspection='all';state.view=camera(m);
  }
  const resetFocus=test&&!state.wood&&!!z.fire&&inspection==='panel'&&!state.fullBoard;
  wrap.dataset.resetFocus=String(resetFocus);
  const diagram=state.fullBoard||!state.wood&&state.quick&&m==='study';
  if(diagram){
   wrap.dataset.diagram='true';
   return diagramControls();
  }
  delete wrap.dataset.diagram;
  const applying=state.animation?.kind==='smoke'&&!z.fire;
  const pending=state.preview=firePreview(state,state.proposed);
  wrap.dataset.preview=pending?.type||'';
  const n=z.count,selected=state.selected,placed=state.devices.filter(Boolean).length;
  const install=setup||work||m==='study'?routeControls(state,btn):null;
  if(m==='terminate'&&state.wood&&!installing())install.f.detail='Tap a numbered section to select its terminals.';
  coverLabel();
  $('[data-lab=pair]').hidden=showAll||!(state.wood
   ?detail||wire||state.job?.ready&&(m==='terminate'||m==='strip')
   :wire||cap);
  const hasLid=!['boxes','bases'].includes(m)&&(setup||placing&&(state.panel||placed>0)||m==='study'||work||test||heads||showAll);
  wrap.classList.toggle('lfcover',hasLid||state.wood);
  $('.lcover').hidden=!hasLid||!!state.animation;
  detailButton.hidden=!(setup||placing&&state.panel);
  detailButton.textContent=inspection==='panel'?'Full view':'Panel view';
  const steps=[['place','Place'],...(installing()||state.wood&&placing?[['boxes','Boxes'],['bases','Bases'],['fix','Route'],['clips','Clips'],['strip','Strip']]:[]),['wire','Wire'],...(!loop?[['eol','EOL']]:[]),['heads','Fit'],['test','Test']];
  const step=steps.findIndex(([key])=>key===(m==='terminate'?'wire':m));
  const installTitle=work?install.title:'';
  const stageName=placing?'Place the panel & devices':work?installTitle:wire||detail?subtitle(leg)+'  →  '+subtitle(loop&&leg===n?0:leg+1):cap?'Base '+n+' · End of line':heads?'Double tap a base to attach or remove a head/cover':test?loop?'Test the loop':'Test the zone':study?'Circuit overview':'Build your circuit';

  $('.lsteps').innerHTML=setup?panelChooser:`<div><span class="llabel">${setup?loop?'ADDRESSABLE FIRE':'CONVENTIONAL FIRE':wire?'SECTION '+num(leg+1)+' / '+num(z.links.length):detector.toUpperCase()}</span><h1>${stageName}</h1></div>
   <div class="lpath">${study?'':steps.map(([,label],j)=>`<span class="${j===step?'lcurrent':j<step?'ldone':''}"><i>${j<step?icon('tick'):j+1}</i>${label}</span>`).join('')}</div>`;
  const f=work?install.f:feedback(),colourKeys=study||wire;
  const caption=setup||placing?kit.title:work?(install.caption||'CABLE SECTIONS'):test?'PANEL RESPONSE':cap?'COMPONENT':heads?'DEVICES FITTED':'WIRE INDEX';
  const paused=test&&needsLid();
  const canGuide=test&&!state.wood&&!paused&&z.fire&&!z.resetBlocked;
  const hints=canGuide?btn('reset-hints',state.resetHints?'✓ Hints':'Hints','lsub',false,
   'aria-pressed="'+!!state.resetHints+'" title="Highlight the next panel control"'):'';
  const go=setup?next(state.wood?'Place devices':'Start wiring'):placing?confirmPlacement(btn,pending,next(state.wood?'First fix':'Start wiring',!state.panel||placed!==n||!!pending)):work?install.go:study?next('Back to circuit'):wire?next(z.links.every((_,i)=>z.done(i))?loop?'Next':'End of line':'Next section',!z.done(leg)):cap?next('Next',!z.eol):heads?next(needsLid()&&z.heads.size===n?'Refit panel lid':loop?'Test loop':'Test zone',z.heads.size!==n||needsLid()&&!lid.open):
   paused?btn('refit-lid',lid.open?'Refit panel lid':'Refitting…','lgo',!lid.open):
   applying?btn('cancel-test','Cancel test','lsub'):z.resetBlocked?btn('reset',z.mcpOpen?'Refit call point cover':state.animation?.kind==='key'?'Restoring call point…':'Reset panel','lgo',true):z.fire?btn('reset',resetFocus?'Show circuit':z.fire===z.mcp?'Reset panel':'Reset simulation','lgo',false,canGuide?'aria-expanded="'+resetFocus+'"':''):'';
  const tray=$('.lftray');
  const choosingKey=test&&!paused&&z.operated&&!z.mcpOpen&&!state.animation;
  // Restore the pictured reset keys if the learner operated a call point
  // with the controls folded away in the full-screen view.
  if(choosingKey&&wrap.matches('.lbfull:not(.lbmenus)'))wrap.querySelector('[data-surface=controls]')?.click();
  tray.hidden=!placing&&!choosingKey;
  tray.classList.toggle('lfkeys',!!choosingKey);
  const tile=(id,art,name,detail,off=false)=>btn('add-'+id,`<img src="./lab-${art}.webp" alt=""><span><b>${name}</b><small>${detail}</small></span>${icon('plus')}`,'lfpick',off,`aria-pressed="${pending?pending.type===id:id==='panel'?state.panel:state.devices[selected-1]===id}"`);
  tray.innerHTML=placing?tile('panel',kit.xfp?'xfp':id,'Panel',kit.short)+tile('smoke',kit.sen?'sen':kit.gent?'s4':loop?'xp95':'series65','Smoke',detector)+
   tile('mcp',kit.gent?'mcp-gent':loop?'mcp-apollo':'mcp-zone','Call point',canPlace(selected)?mcpName(kit):'Last base · EOL',!canPlace(selected)):'';
  if(choosingKey)tray.innerHTML=keys.map(key=>btn('key-'+key.id,`<img src="./lab-key-${key.id}.webp" alt=""><span><b>${key.name}</b><small>${key.key}</small></span>`,'lfpick',false,'aria-label="Use '+key.name+' reset key"')).join('');
  let controls='';
  if(setup){
   controls=`<div class="lfexplain">Tap a section to see its terminals</div>${install.nav}
     <div class="lfactions">${btn('study','See all wiring','lsub')}${btn('custom',state.wood?'Use this layout':'Place devices','lsub')}</div>`;
  }else if(placing){
   controls=`<div class="lfslots">${state.devices.map((device,i)=>btn('slot'+(i+1),(i+1)+' · '+(!device?'Empty':device==='mcp'?'MCP':'Smoke'),'lsub',false,'aria-pressed="'+(i+1===selected)+'"')).join('')}</div>`;
  }else if(work){
   controls=install.nav;
  }else if(colourKeys){
   controls=[0,1].map(i=>{
    const desc=study&&(detail||loop||z.mcp)?linkEnds(kit,z.count,detail?leg:0,i,z.mcp).map(terminal).join(' → '):study?(i?'Panel −  →  L2':'Panel +  →  L1 IN'):(state.hints||z.links[leg][i])?linkEnds(kit,z.count,leg,i,z.mcp).map(terminal).join('  →  '):'';
    return btn('line'+i,`<i style="--line:${colour[i]}">${kit.gent?(i?'0':'L'):i?'−':'+'}</i><span><b>${kit.gent?(i?'Loop 0V':'Loop line'):loop?(i?'Loop negative':'Loop positive'):i?'Negative return':'Positive feed'}</b><small>${leads[i].name}${desc?' · '+desc:' core'}</small></span>${wire&&z.links[leg][i]?icon('tick'):''}`,'lkey '+(focus===i?'lon':''),false,`aria-pressed="${focus===i}"`);
   }).join('');
  }else if(cap){
   controls=sigma?`<div class="lkit"><i class="lcap llcmu">LCMU</i><div><b>Active end of line</b><small>Pink (+) · Black (−)</small></div></div>`:
    `<div class="lkit"><i class="lcap">EOL</i><div><b>Zone capacitor</b><small>Supplied with the CFP</small></div></div>`;
  }else if(test)controls=`<div class="lpanel ${z.fire?'lfire':z.removed?'lfault':'lok'}"><i></i>${z.fire?'FIRE':z.removed?'GENERAL FAULT':sigma?'POWER ON':'SUPPLY PRESENT'}</div>${state.wood?btn('inspect',inspection==='panel'?'Show detectors':'Inspect panel','lsub',applying):''}`;
  const status=setup?'Example':placing?selected?'Place at '+selected:'Place panel':work?install.status:wire?z.linked+' / '+(z.links.length*2):test?z.tested.size+' / '+n+' tested':heads?z.heads.size+' / '+n:cap?(z.eol?'1 / 1':'0 / 1'):'';
  $('.lside').innerHTML=`<div class="ltitle">${taskTitle(caption,state.wood&&!showAll&&(work||wire||cap||detail),btn)}<b>${status}</b></div><div class="lcontrols">${controls}</div>
   <div class="lmessage ${f.ok===false?'lbad':z.fire?'lfire':z.removed?'lfault':f.ok?'lok':''}" role="status">${hints}<b>${f.title}</b><span${canGuide?' data-reset-line':''}>${resetFocus&&canGuide?'Use the panel controls to reset the alarm.':f.detail}</span></div>
   ${showAll?btn('overview','Back to terminals','lgo'):go}`;
  const reset=state.quick&&wire&&!state.job&&!z.linked
   ?btn('kit','Setup','lsub',false,'aria-label="Circuit setup"'):btn('restart','New circuit','lsub');
  $('.lfoot').innerHTML=`${setup||study?btn('guided',state.hints?'✓ Hints':'Hints','lsub',false,'aria-pressed="'+!!state.hints+'"'):wire||cap||heads?btn('undo',icon('undo')+' Undo','lsub',!z.canUndo&&!(wire&&state.wood&&state.job?.endHistory?.length)):reset}
   ${wire||cap?btn('hint',state.hints?'✓ Hints':'Hints','lsub',false,'aria-pressed="'+!!state.hints+'"')+btn('overview',showAll?'Close-up':loop?'Whole loop':'Whole zone','lsub'):study?btn('kit','Edit kit','lsub'):''}
   <span class="lspacer"></span><span class="linstruction">${setup?gestureHint():study?kit.gent?'Brown line · Blue 0V · Detector pair only':'Brown + · Blue − · Detector pair only':test?'Simulated indications':'Training only · '+z.misses+' '+(z.misses===1?'retry':'retries')}</span>
   ${wire||cap||heads?reset:''}`;
  if(work)$('.lfoot').innerHTML=install.foot;
  if(!state.wood&&(wire||cap||heads||test)){
   const foot=$('.lfoot'),existing=foot.querySelector('[data-lab=overview]');
   if(existing){
    existing.textContent='See full board';existing.classList.add('lboard-toggle');
   }else foot.insertAdjacentHTML('afterbegin',btn('overview','See full board','lsub lboard-toggle'));
  }
  if(wire||cap||heads)quickNext(wrap);
  if(placing){
   $('.lfoot').innerHTML=btn('back','Back','lsub')+btn('guided',state.hints?'✓ Hints':'Hints','lsub',false,'aria-pressed="'+!!state.hints+'"')+
    '<span class="lspacer"></span><div class="lcount"><b>Points</b>'+btn('less','−','lsq',n===1,'aria-label="Remove point"')+'<strong>'+n+'</strong>'+btn('more','+','lsq',n===4,'aria-label="Add point"')+
    (placed||state.panel?btn('clear','Clear','lsub'):btn('example','Example','lsub'))+'</div>';
  }
  if(study)$('.lfoot').innerHTML=btn('back','Full circuit','lsub')+(detail?btn('study','See all wiring','lsub'):'');
  if(setup)$('.lfoot').insertAdjacentHTML('beforeend','<span class="lfmode">'+(state.wood?'Wood · First fix':'Black · 360°')+'</span>');
  wrap.dataset.camera=flat()?'flat':'orbit';
  wrap.dataset.step=m;
  paint();
 }
 function animate(kind,i,reverse=false){
  const quickHead=kind==='head';
  const smoke=kind==='smoke',sound=placementSound(fx,kind);
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:quickHead?180:kind==='mount'?400:kind==='base'?560:kind==='drive'?2240:kind==='strip'?3350:kind==='zoom'?280:smoke?2580:kind==='key'?2660:kind==='press'?1250:kind==='cap'?410:970;
  const start=performance.now();
  let previous=-1;
  function frame(){
   if(disposed)return;
   const f=duration?clamp((performance.now()-start)/duration,0,1):1;
   if(previous===f){raf=requestAnimationFrame(frame);return}
   const first=previous<0;
   previous=f;
   sound(f);
   if(smoke){
    // No credit until the smoke has reached the detector. With reduced
    // motion the same simulation completes in a single frame.
    const held=state.animation?.lift===1;
    const alarm=!state.zone.fire&&f>=alarmAt&&state.zone.simulate('smoke',i);
    state.animation=f<1?poleFrame(i,f):null;
    if(first||alarm||f===1)update();
    else if(held&&geo?.cup&&state.animation.lift===1)vapour(geo.cup,f,!!state.zone.fire);
    else paint();
    if(f<1)raf=requestAnimationFrame(frame);
    return;
   }
   if(kind==='mount'||kind==='base'||kind==='drive'||kind==='strip'||kind==='zoom'){
    state.animation=f<1?{kind,i,t:f,...(kind==='zoom'?state.zoomPoint:{})}:null;
    if(f===1)controller.finished(kind,i);
    if(first||f===1)update();else paint();
    if(f<1)raf=requestAnimationFrame(frame);
    return;
   }
   const t=reverse?1-f:f;
   const close=['press','key'].includes(kind)?Math.min(1,f*5,(1-f)*5):0;
   if(kind==='key'&&f===1)state.zone.simulate('key',i);
   state.animation=f<1?{kind,i,t,close:close*close*(3-2*close)}:null;
   if(f===1||first&&(kind==='key'||kind==='press'))update();else paint();
   if(f<1)raf=requestAnimationFrame(frame);
  }
  frame();
 }
 function pick(p){
  if(state.animation||state.showAll)return;
  const {zone:z,leg,mode:m}=state;
  if(m!=='wire'&&m!=='eol')return;
  if(m==='wire'&&z.done(leg)||m==='eol'&&z.eol)return;
  const from=z.first;
  state.feedback=m==='wire'?cores.pick(leg,p):z.pick(leg,p);
  if(from&&!z.first&&state.feedback.ok===false){
   const describe=pin=>terminal(pin).replace(/^Z(\d+) /,'Zone $1 ');
   state.feedback={...state.feedback,attempt:describe(from)+' to '+describe(p)};
  }
  if(state.feedback.ok!==null)state.focus=-1;
  if(state.feedback.ok&&z.eol)animate('cap',leg);
  else update();
 }
 function toggleDevice(i){
  const {zone:z,mode:m}=state;
  if(disposed||state.fullBoard||state.animation||!canToggle(i))return;
  if(i===0){
   if(m==='heads'||m==='test')lid.set(!lid.open,true);
   return;
  }
  const removing=z.fitted(i);
  if(m==='heads'){
   if(!(removing?z.unfit(i):z.fit(i).ok))return;
  }else if(m!=='test'||!z.toggleCover(i))return;
  state.feedback=null;state.blink=true;
  animate('head',i,removing);
 }
 function testDevice(i){
  const {zone:z,mode:m}=state;
  if(m!=='test'||needsLid()||state.animation||z.missing.size||z.fire||!z.fitted(i))return;
  if(consoleFace?.disabled(i)){
   state.feedback=info('Point disabled','Enable this point at the panel to test it.');return update();
  }
  state.feedback=null;state.inspection='all';if(!state.wood)state.view=camera(m);
  if(i===z.mcp){if(z.simulate('press',i))animate('press',i);return}
  animate('smoke',i);
 }
 function proceed(shortcut){
  const {mode:m,leg:j,zone:z}=state;
  if(m==='study'&&state.quick&&!state.wood){
   const leg=z.links.findIndex((_,i)=>!z.done(i));
   if(leg>=0)mode('wire',leg);
  }else if(m==='setup'){
   if(state.wood){place('clear');mode('place',0)}
   else controller.stage('terminate');
  }else if(m==='place'){
   if(state.wood)controller.startInstall();
   else controller.stage('terminate');
  }else if(m==='detail'||m==='study')mode('setup',0);
  else if(m==='wire'&&z.done(j)){
   if(z.links.every((_,i)=>z.done(i)))mode(loop?'heads':'eol',z.count);
   else if(!installing()&&(state.quick||shortcut)){
    // A custom circuit can start anywhere. Continue after this section,
    // then wrap to any unfinished one without opening the section picker.
    const after=z.links.findIndex((_,i)=>i>j&&!z.done(i));
    mode('wire',after<0?z.links.findIndex((_,i)=>!z.done(i)):after);
   }
   else controller.stage('terminate');
  }
  else if(m==='eol'&&z.eol)mode('heads');
  else if(m==='heads'&&z.heads.size===z.count){
   if(needsLid()){if(lid.open)lid.set(false,true);return}
   mode('test');
  }
 }
 // With reduced motion the tray moves under the finger before the browser
 // synthesises a click for the call-point tap. Only accept a pointer click
 // that began on the same key. Keyboard activation has detail zero.
 // On touch screens the reset-key tray can resize the stage between
 // pointerup and the compatibility click. Don't operate a control that
 // moved under a finger that was actually pressing a device.
 let pressedKey,pressedCamera;
 stage.addEventListener('pointerdown',e=>{
  if(e.shiftKey||e.target.closest('.lcamera'))taps.cancel();
  pressedCamera=e.target.closest('.lcamera button,button.lcamera');
 },true);
 // A fast refit can expose live panel controls under the second finger.
 stage.addEventListener('touchstart',e=>{
  if(['heads','test'].includes(state.mode)&&!e.target.closest('.lcamera,.ltaskdock,button[data-board]')&&e.cancelable)e.preventDefault();
 },{passive:false});
 stage.addEventListener('click',e=>{
  const button=e.target.closest('.lcamera button,button.lcamera');
  if(e.detail&&button&&button!==pressedCamera){e.preventDefault();e.stopPropagation()}
 },true);
 $('.lftray').onpointerdown=e=>{pressedKey=e.target.closest('[data-lab^="key-"]')};
 function click(e){
  const el=e.target.closest('button,[data-head]');if(!el||el.disabled||e.detail>0&&targets.contains(el))return;
  if(state.animation&&!(state.wood&&['minus','plus','fit'].includes(el.dataset.lab))){
   const k=el.dataset.lab;
   if(state.animation.kind!=='smoke')return;
   if(k==='leave'){location.hash='#home';return}
   if(k!=='cancel-test'&&k!=='reset'&&k!=='reset-hints'&&k!=='inspect')return;
   cancelAnimationFrame(raf);state.animation=null;
  }
  if(el.dataset.board&&e.detail===0)return controller.hit(el.dataset.board);
  if(el.dataset.port&&e.detail===0)return pick(geo.targets.find(q=>q.id===el.dataset.port).p);
  if(el.dataset.head&&e.detail===0){
   const i=Number(el.dataset.head);
   if(state.mode==='heads'||state.zone.fire||state.zone.missing.size||needsLid())return toggleDevice(i);
   return testDevice(i);
  }
  taps.cancel();
  const shortcut=el.hasAttribute('data-quick-next');
  let k=shortcut?'next':el.dataset.lab;
  if(!k)return;
  if(k==='place-item'&&state.preview)k='add-'+state.preview.type;
  const {zone:z,leg:j,mode:m}=state;
  if(k==='leave'){location.hash='#home';return}
  if(k==='docs'){dialog.showModal();return}
  if(k==='close'){dialog.close();return}
  if(k==='sections'){controller.stage('terminate');return update()}
  if(k==='overview'&&!state.wood){
   tasks.stop();
   if(state.fullBoard){
    state.view=state.fullBoard;state.fullBoard=null;
   }else{
    state.fullBoard=state.view;state.view=camera('study');
   }
   return update();
  }
  if(k==='pair'&&!state.wood){
   if(state.view.circuit){state.view=camera(m);paint()}
   // Bring the screws back into reach even after spinning the model over.
   if(state.view.pitch||state.view.yaw){state.view.pitch=state.view.yaw=0;paint()}
   return zoomQuick(stage.querySelector('canvas'),geo,tasks,z.first);
  }
  if(state.wood&&(m==='detail'||m==='wire'&&!installing())&&(k==='pair'||k==='focus-task'))return geo.zoomPair?.();
  if((k==='pair'||k==='focus-task'&&['terminate','wire'].includes(m))&&state.wood&&state.job?.ready){
   if(m==='strip'){controller.command('next');update()}
   if(state.mode==='terminate'){controller.command('next');update()}
   geo.zoomPair?.();return;
  }
  if(k==='focus-task')return geo.zoomTask?.();
  if(k==='undo'&&['terminate','wire','strip'].includes(m)&&cores.undo())return;
  if(m==='terminate'&&state.wood&&k==='next'&&z.links.every((_,i)=>z.done(i))){
   mode(loop?'heads':'eol',z.count);update();return;
  }
  if(k==='lid'){toggleCover();if(m==='heads'||m==='test')update();return}
  if(k==='refit-lid'){if(lid.open)lid.set(false,true);return update()}
  if(m==='test'&&needsLid()&&(k.startsWith('key-')||['reset','reset-hints'].includes(k)))return;
  if(k.startsWith('key-')&&z.operated&&!z.mcpOpen){
   if(e.detail&&pressedKey!==el)return;
   pressedKey=null;
   const expected=matchingKey(kit);
   if(k!=='key-'+expected.id){
    state.feedback=info('That key doesn’t fit','Look for the '+expected.name+' '+expected.key+' key. The call point is still operated.',false);
    return update();
   }
   state.feedback=null;state.inspection='all';if(!state.wood)state.view=camera(m);return animate('key',z.mcp);
  }
  if(m==='bases'&&k.startsWith('base-')||m==='boxes'&&k.startsWith('box-')||k.startsWith('section-')||workModes.includes(m)&&['next','draw','strip','undo','guides','cancel-route','unroute','routes','back-clips','edit-layout'].includes(k)&&!(m==='terminate'&&k==='undo')){
   if(k==='box-left'||k==='box-right')fx.play('turn');
   controller.command(k);update();return;
  }
  if(k==='study')mode('study',0);
  if(k==='custom'){
   if(state.wood)controller.startInstall();
   else{place('clear');mode('place',0)}
  }
  if(k==='back'){place('example');mode('setup',0)}
  if(k==='next')proceed(shortcut);
  if(m==='setup'&&k.startsWith('slot')){state.selected=Number(k.slice(4));state.inspection='all'}
  if(m==='place'&&state.wood&&k.startsWith('add-')){
   const type=k.slice(4);
   if(state.inspection==='panel'){state.inspection='all';state.view=camera(m)}
   const candidate=firePreview(state,type);
   if(candidate&&candidate.type===state.preview?.type&&candidate.i===state.preview.i){
    place(k);animate('mount',candidate.i);return;
   }
   state.selected=candidate?.i??(type==='panel'?0:state.selected);
   state.proposed=candidate?.type;
   update();return;
  }
  if(m==='place'&&(k.startsWith('slot')||k.startsWith('add-')||['more','less','clear','example'].includes(k)))place(k);
  if(k==='guided'||k==='hint'){state.guides=state.hints=!state.hints;state.feedback=null;state.focus=-1}
  if(k==='kit'||k==='restart'){
   if(k==='restart'&&!state.confirm){
    state.confirm=true;$('.lref').insertAdjacentHTML('afterend',`<dialog class="lref lconfirm"><h3>Start a new circuit?</h3><p>This clears Quick Wire for this model. Your Practice Board stays saved.</p><header>${btn('cancel','Keep going','lsub')}${btn('confirm','New circuit','lgo')}</header></dialog>`);
    const d=$('.lconfirm');d.onclose=()=>{state.confirm=false;d.remove()};d.showModal();return;
   }
   mode('setup',0);
  }
  if(k==='cancel'||k==='confirm'){
   $('.lconfirm').close();if(k==='cancel')return;
   progress.clear();place('example');mode('setup',0);
  }
  if(k==='fit'){
   if(m==='wire'&&!state.wood&&!state.fullBoard)pairTools.reset();
   if(state.wood)state.inspection='all';
   state.view=camera(state.fullBoard?'study':m);
  }
  if(k==='plus'||k==='minus')gestures.zoomBy(k==='plus'?1.28:1/1.28);
  if(k==='overview'&&m==='wire'){controller.stage('terminate');update();return}
  if(k==='overview'){
   state.showAll=!state.showAll;state.view=camera(m);z.clear();state.feedback=null;
  }

  if(k.startsWith('line')){
   const i=Number(k.at(-1));
   if(m==='wire'&&!state.hints&&!z.links[j][i]){
    state.feedback=info(leads[i].name+' core','Tap Hints to show the matching screws.');update();return;
   }
   state.focus=state.focus===i?-1:i;
   state.feedback=null;z.clear();
  }
  if(k==='undo'){
   const item=z.undo();state.feedback=null;state.focus=-1;state.showAll=false;
   if(item?.leg!=null)mode('wire',item.leg);
   if(item?.eol)mode('eol',z.count);
   if(item?.head)mode('heads');
  }
  if(k==='inspect'||k==='panel-view'){
   state.inspection=state.inspection==='all'?'panel':'all';
   if(state.wood&&state.inspection==='panel')tasks.zoomTo(state.lidOpen>.9&&geo.terminals?.[0]||geo.frames[0]);
   else state.view=camera(m);
  }
  if(k==='reset'||k==='reset-hints'){
   if(m!=='test'||!z.fire||z.resetBlocked)return;
   if(state.wood){
    z.simulate('reset',z.fire);state.inspection='all';
   }else{
    // Focus the live fascia. Only its own reset event can clear the fire.
    if(k==='reset-hints')state.resetHints=!state.resetHints;
    if(k==='reset'||state.resetHints){
     state.inspection=k==='reset'&&state.inspection==='panel'?'all':'panel';
     state.view=camera(m);
    }
    state.feedback=null;
   }
  }
  update();
 }
 function nearest(x,y){
  return geo.targets.map(q=>({q,d:Math.hypot(q.x-x,q.y-y)})).filter(q=>q.d<=Math.max(14,q.q.r*1.4)).sort((a,b)=>a.d-b.d)[0]?.q;
 }
 const line=$('.ldrag path');
 function coverKey(e){
  if(!e.shiftKey||e.key!=='Enter')return;
  const id=e.target.dataset.head;
  if(id){e.preventDefault();taps.cancel();if(!e.repeat)toggleDevice(Number(id))}
 }
 targets.addEventListener('keydown',coverKey);
 window.addEventListener('blur',taps.cancel);
 stage.addEventListener('wheel',taps.cancel,{passive:true});
 const gestures=boardGestures(stage,{
  camera:()=>state.view,draw:paint,enabled:()=>!!geo&&(!state.animation||state.wood),flat:()=>!!state.animation||flat(),speed:.011,
  minZoom:()=>state.wood?.45:flat()?1:.4,maxZoom:()=>state.wood?boardZoom:14,
  begin(e,x,y){
   const id=Number(e.target.closest('[data-head]')?.dataset.head)||0;
   if(!state.fullBoard&&canToggle(id)&&!state.animation&&['heads','test'].includes(state.mode)&&!e.target.closest('button[data-board]')){
    // Mounted emulator keys own their events. Only the cabinet surface
    // and the field devices participate in cover gestures here.
    const panel=geo.tags.find(t=>t.i===0);
    if(id||panel&&Math.abs(x-panel.x)<=panel.w/2&&Math.abs(y-panel.y)<=panel.h/2){
     taps.begin(id);
     return {device:id};
    }
   }
   taps.cancel();
   if(state.fullBoard||state.view.circuit)return {review:true};
   if(state.animation)return {locked:true};
   const action=e.target.closest('button[data-board]')?.dataset.board;
   const held=!action&&cores.begin(e,x,y);if(held)return held;
   return {from:action?null:nearest(x,y),action,
    slot:e.target.closest('[data-lab^=slot]')?.dataset.lab};
  },
  hover(x,y){
   if(geo.facing&&state.mode==='fix'&&state.job.draft){state.cursor=controller.point(x,y);paint()}
  },
  cancel(g){taps.cancel();cores.cancel(g);line.removeAttribute('d');controller.abortDrag(g)},
  drag(g,x,y,samples){
   taps.cancel();
   if(g.locked||state.animation)return true;
   if(cores.drag(g,x,y))return true;
   if(controller.dragCable(g,x,y,samples)){paint();return true}
   const {from}=g;
   if(!from)return false;
   const k=from.p[1];
   const conductor=/^(plus|backPlus|twoPlus|in2?|out2?)$/.test(k)?0:/^(minus|backMinus|twoMinus|com2?)$/.test(k)?1:-1;
   line.classList.toggle('lflex',!state.wood);
   line.style.stroke=state.mode==='wire'&&conductor>=0?colour[conductor]:'';
   const end=nearest(x,y);
   line.setAttribute('d',`M${from.x} ${from.y} Q${(from.x+x)/2} ${(from.y+y)/2+25} ${end?.x??x} ${end?.y??y}`);
   return true;
  },
  finish(g,x,y){
   if(g.device!=null){
    if(g.moved||Math.hypot(x-g.x,y-g.y)>=6)return taps.cancel();
    return taps.end(g.device);
   }
   if(g.review||g.locked||state.animation||cores.finish(g,x,y))return;
   line.removeAttribute('d');
   if(g.drawing)return controller.dropCable(x,y);
   if(g.moved&&g.from){
    const end=nearest(x,y);
    if(!end||end.id===g.from.id)return;
    const {zone:z,leg}=state;z.clear();
    const res=state.mode==='wire'?cores.pick(leg,g.from.p):z.pick(leg,g.from.p);
    if(z.first)pick(end.p);else{state.feedback=res;update()}
   }else if(!g.moved){
    if(g.slot){
     if(state.mode==='place')place(g.slot);
     else if(state.mode==='setup')state.selected=Number(g.slot.slice(4));
     update();
    }else if(g.from)pick(g.from.p);
    else controller.hit(g.action,x,y);
   }
  }
 });
 stage.onpointerleave=()=>{if(state.cursor){state.cursor=null;paint()}};
 root.addEventListener('click',click);
 const resize=new ResizeObserver(paint);resize.observe(stage);
 // Hold the LED steady through both taps. A full high-density redraw
 // can otherwise replace the target while the second tap is in flight.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 blinkTimer=setInterval(()=>{
  if(!state.zone.removed||state.animation||taps.active||document.hidden||reduced.matches||needsLid())return;
  state.blink=!state.blink;paint();
 },540);
 update();
 function startQuick(fresh=false){
  if(fresh){
   cancelAnimationFrame(raf);state.animation=null;state.hints=state.guides=false;
   progress.clear();place('example');mode('setup',0);
  }
  if(!progress.active){
   const saved=progress.begin();
   if(saved){
    const {lid:open,...rest}=saved;
    Object.assign(state,rest,{view:camera(rest.mode),selectedRun:rest.mode==='terminate'?rest.leg:-1});
    if(rest.mode==='test')preparePanel(id,false);
    lid.set(open);update();return;
   }
  }else if(!fresh&&progress.exists&&!state.job)return;
  // Keep a live exercise intact when switching back from a free board.
  if(!['setup','terminate'].includes(state.mode))return;
  const leg=state.zone.links.findIndex((_,i)=>!state.zone.done(i));
  if(leg<0)return;
  state.quick=true;
  mode(state.zone.linked||state.job?'wire':'study',leg);update();
 }
 const leaveModes=labModes(wrap,kit,false,startQuick,progress);
 return ()=>{disposed=true;taps.cancel();window.removeEventListener('blur',taps.cancel);stage.removeEventListener('wheel',taps.cancel);targets.removeEventListener('keydown',coverKey);consoleFace?.dispose();leaveModes();fx.dispose();tasks.dispose();gestures.dispose();wrap.removeEventListener('boardchange',changeBoard);surface();resetCovers();lid.dispose();clearInterval(blinkTimer);cancelAnimationFrame(raf);vapour(null);resize.disconnect();root.removeEventListener('click',click);renderer.dispose()};
}
