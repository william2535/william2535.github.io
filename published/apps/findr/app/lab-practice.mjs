import {upgradePanels} from './lab-panel-size.mjs?findr_release=pair-12';
import {fittingMenu,safeLabel} from './lab-fitting-menu.mjs?findr_release=pair-13';
import {installFitting,fitHead,removeFitting,nameFitting} from './lab-fitting.mjs?findr_release=pair-12';
import {wireGuide,hintEnd,autoSounder,autoSounderFitted} from './lab-hints.mjs?findr_release=pair-13';
import {guideCard,showPath,hintPorts} from './lab-hint-view.mjs?findr_release=pair-12';
import {programBoard,addressable,nextAddress,beaconModel,dualSensor,addressLimit} from './lab-program.mjs?findr_release=pair-6';
import {openProgram,availableZones} from './lab-program-ui.mjs?findr_release=pair-12';
import {terminalLens} from './lab-lens.mjs?findr_release=pair-12';
import {detectors,detectorArt,addr} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {sensorTools} from './lab-sensor-test.mjs?findr_release=pair-12';
import {testMenu} from './lab-test-menu.mjs?findr_release=pair-6';
import {panelConsole,preparePanel} from './lab-console.mjs?findr_release=pair-12';
import {boardControls} from './lab-surface.mjs?findr_release=pair-5';
import {boardGestures,boardZoom,holdScale,cameraLock,fastTap} from './lab-gestures.mjs';
import {boardTasks} from './lab-task.mjs?findr_release=pair-12';
import {twistControl} from './lab-core-ui.mjs?findr_release=pair-12';
import {boardSound} from './lab-sound.mjs?findr_release=pair-7';
import {placementSound} from './lab-preview.mjs';
import {unproject,nearRun,halfway} from './lab-plan.mjs';
import {freeScene} from './lab-free-scene.mjs?findr_release=pair-12';
import {portsFor} from './lab-galv.mjs';
import {freeRoute} from './lab-free-route.mjs';
import {boxNames,names,inputDetector,findItem,findRun,used,dims,fits,freshBoard,trouble,vacant,snapped,pickGland,
 addRun,tidyRun,toggleClip,connect,changeRun,obstacles,liftDevice,releaseCore,touches} from './lab-free-board.mjs?findr_release=pair-12';

import {bare,partName,baseIcon,beaconIcon,sounding,sounderIcon,inspect,powerPanel,eolTargets,eolPart} from './lab-free-controls.mjs?findr_release=pair-13';
const icons={
 program:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 hand:'M8 12V5a1.5 1.5 0 0 1 3 0v6V3a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-3 0-5-1-7-4l-3-5a1.7 1.7 0 0 1 2.6-2L8 14Z',
 power:'M12 2v9m-5-6a9 9 0 1 0 10 0',
 check:'M4 13l5 5L20 6',
 grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
 down:'M6 9l6 6 6-6',
 modes:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 fit:'M12 3v6m0 6v6M3 12h6m6 0h6 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
 cable:'M4 5h8q4 0 4 4t-4 4H9a3 3 0 0 0 0 6h11M3 3v4m18 10v4',
 clip:'M4 17v-6a8 8 0 1 1 16 0v6M1 17h6m10 0h6M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 wire:'M4 20v-7q0-5 4-5V3M12 20V8M16 20v-6l4-4V4M9 8h6',
 orbit:'M2 12Q7 4 12 4t10 8q-5 8-10 8T2 12M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 delete:'M3 6h18m-13 0V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7',close:'M5 5l14 14M5 19 19 5',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6m-14-11h6m-3-3v6',
 reset:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',minus:'M4 12h16',plus:'M12 4v16M4 12h16',
 undo:'M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v1',redo:'M15 5l6 6-6 6m6-6H9a6 6 0 0 0-6 6v1',
 turn:'M17 3v6h6M21 9a9 9 0 1 0 0 7',cancel:'M5 5l14 14M5 19 19 5',
 docs:'M12 6v15M2 4c4-2 7-1 10 2 3-3 6-4 10-2v15c-4-2-7-1-10 2 3-3 6-4 10-2v-15'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const btn=(id,html,title='',cls='',disabled=false)=>'<button type="button" data-free="'+id+'" class="lsub '+cls+'"'+
 (title?' title="'+title+'" aria-label="'+title+'"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
const key=(id,title)=>btn(id,icon(id),title,'pfkey');
const pos=(u,v)=>'left:'+u+'px;top:'+v+'px';
const pct=x=>Math.round(x*100)+'%';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const centre=()=>({zoom:1,dx:0,dy:0,pitch:0,yaw:0});
const pinSize=(scale,alarm)=>clamp(scale*(alarm?3.2:4.3),4,20);
function boxIcon(type,turn){
 const outlets=portsFor(type,turn).map(({dir,offset})=>
  '<path transform="rotate('+dir*90+' 20 20)" d="M'+(17+offset/4)+' 9V3h6v6"/>').join('');
 return '<svg viewBox="0 0 40 40" aria-hidden="true">'+outlets+
  '<circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="8.5"/><path d="M15 22h1m8-4h1"/></svg>';
}
function closest(list,x,y,max){
 let best;
 for(const p of list){const d=Math.hypot(x-p.u,y-p.v);if(d<max){best=p;max=d}}
 return best;
}

// As in Jobs, remember the last usable height for a short upward pull.
// Only resize the tray. The board owns the active tool, draft and camera.
function practiceDrawer(wrap){
 const grip=wrap.querySelector('.pfgrip'),drawer=wrap.querySelector('.pfdrawer');
 const desk=drawer.querySelector('.pfdesk');
 const mobile=matchMedia('(max-width:940px) and (orientation:portrait), (max-width:639px), (max-width:685px) and (min-height:491px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let height=null,prior=null,drag,motion,moved=false;
 const current=()=>drawer.getBoundingClientRect().height;
 const full=()=>desk.offsetHeight+7;
 const size=n=>drawer.style.height=n==null?'':n+'px';
 function state(){
  const open=height!==0||!mobile.matches;
  grip.setAttribute('aria-expanded',String(open));
  grip.setAttribute('aria-label',open?'Fold away tools':'Show tools');
  grip.title=open?'Drag down or tap to fold away tools':'Drag up or tap to show tools';
  drawer.inert=!open;
 }
 function settle(next,animate=true){
  const start=current();
  motion?.cancel();
  if(next===0&&height!==0)prior=height;
  height=next;
  size(height);state();
  const end=current();
  if(animate&&!reduced.matches&&Math.abs(start-end)>1&&drawer.animate){
   motion=drawer.animate([{height:start+'px'},{height:end+'px'}],
    {duration:190,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
 }
 const toggle=()=>settle(height===0?prior:0);
 function change(){
  drag=null;grip.classList.remove('pfpull');motion?.cancel();size(mobile.matches?height:null);state();
 }
 grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  e.stopPropagation();
  const start=current();
  motion?.cancel();size(start);
  moved=false;
  drag={id:e.pointerId,y:e.clientY,start,limit:full()};
  grip.setPointerCapture(e.pointerId);
 };
 grip.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const dy=drag.y-e.clientY;
  if(!moved&&Math.abs(dy)<4)return;
  moved=true;
  grip.classList.add('pfpull');
  size(clamp(drag.start+dy,0,drag.limit));
 };
 grip.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return;
  const {start,y,limit}=drag;
  drag=null;grip.classList.remove('pfpull');
  if(!moved){
   size(height);
   // A quick tap just after a drag can lose its synthetic click. Resolve
   // the touch here once, leaving keyboard and mouse clicks to onclick.
   if(e.pointerType==='touch'){moved=true;toggle()}
   return;
  }
  const visible=clamp(start+y-e.clientY,0,limit);
  if(visible<105)settle(height===0&&y-e.clientY>8?prior:0);
  else settle(visible>=limit-8?null:Math.round(visible));
 };
 grip.onpointercancel=grip.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return;
  drag=null;moved=true;grip.classList.remove('pfpull');settle(height);
 };
 grip.onclick=e=>{
  e.stopPropagation();
  if(!moved||!e.detail)toggle();
 };
 grip.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home'||e.key==='End')return settle(e.key==='Home'?null:0);
  const next=current()+(e.key==='ArrowUp'?32:-32);
  settle(next<105?height===0&&next>0?prior:0:next>=full()-8?null:next);
 };
 mobile.addEventListener('change',change);
 state();
 return {
  expand(){if(mobile.matches)settle(null,false)},
  dispose(){motion?.cancel();mobile.removeEventListener('change',change)}
 };
}

export function practiceBoard(owner,kit,alarm,leave){
 const id=kit.id||(kit.activeEol?'kentec-sigma-cp':'c-tec-cfp-standard');
 preparePanel(id,alarm);
 const storage='findr.wiring.sandbox.v1.'+id;
 const title=alarm?kit.name:kit.title;
 const elements=alarm?['panel','box',...detectors.map(d=>d.id),'keypad']:['panel','box','smoke','mcp'];
 const conventional=!alarm&&!kit.loop;
 if(conventional)elements.push('sounder');
 const tiles=alarm?elements:['panel','box','base',...(kit.loop?['beacon']:[]),'smoke','heat','mcp',...(conventional?['sounder']:[])];
 const art={panel:kit.xfp?'xfp':id,smoke:kit.sen?'sen':kit.gent?'s4':kit.loop?'xp95':'series65',
  mcp:kit.gent?'mcp-gent':kit.loop?'mcp-apollo':'mcp-zone',keypad:'pad-'+id};
 const wrap=document.createElement('section');
 wrap.className='wirelab pfboard';
 wrap.setAttribute('aria-label','Practice board');
 wrap.innerHTML=`<header class="lhead"><a href="#home">fINDR</a><b>Practice board</b><span class="lspacer"></span>
 ${key('docs','Board options')}${key('close','Lab modes')}</header>
 <div class="pfbody"><div class="pfsheet">
 <nav class="pftop"><a href="#wiring-lab/panels">${icon('modes')}<span></span></a>
 <select aria-label="Board orientation"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select>
 ${btn('smaller',icon('minus'),'Smaller board','pfkey')}<output aria-label="Board size"></output>
 ${btn('bigger',icon('plus'),'Bigger board','pfkey')}</nav>
 <div class="lstage"><canvas data-board="wood" aria-label="Free practice board"></canvas><div class="ltargets"></div>
 <div class="lcamera pfactions">
  ${btn('place',icon('check')+'<span>Place</span>','','pfgo')}
  ${key('grid','Grid and snapping')}${btn('lock','','Lock angle to slide with one finger','pfkey')}
  ${key('hand',alarm?'Use keypad on board':'Use panel on board')}<span class="pflevel" hidden></span>
 </div>
 <div class="lcamera pfstart">${btn('power',icon('power')+'<span>Power on</span>','','pfswitch')}${btn('show-panel',icon('zoom')+'Panel','Zoom to powered panel','pfpanel')}${btn('eol','EOL','End of line','pfterm')}${btn('zones',icon('program')+'Zones','Zones and programming','pfzones')}</div>
 <div class="pfmessage" role="status" hidden></div>
 <div class="pfrail"><div class="lcamera pfleft">${key('undo','Undo')}${key('redo','Redo')}</div>
 <button type="button" class="pfgrip" aria-controls="pf-tools" aria-expanded="true"><i></i><span>Tools</span></button>
 <div class="lcamera">${key('zoom','Zoom to selection')}${key('minus','Zoom out')}${key('plus','Zoom in')}${key('reset','Fit whole board')}</div>
 </div></div></div>
 <div class="pfdrawer" id="pf-tools"><aside class="pfdesk"><div class="pftest" role="status" hidden></div><nav class="pftools">${Object.entries({fit:'Place',cable:'Cable',clip:'Clips',wire:'Wire',orbit:'View'}).map(([k,t])=>btn(k,icon(k)+t)).join('')}</nav>
 <div class="pftray"></div><div class="pfguide" role="status" hidden></div><div class="pfline"></div>
 <div class="pffoot"><span class="pfstats"></span>${btn('hints','Hints')}${btn('example','Worked example')}</div></aside></div></div>
 <dialog class="lref"><header><b>Practice board</b>${btn('shut',icon('close'),'Close options','pfkey')}</header>
 <p>Tap Box to choose the entries. Drag the preview into position and tap Place at the top left. Turn on the grid to snap fittings, cable bends and clips into line.</p>
 <p>${alarm?'Choose a PIR, dual technology, shock or acoustic glass break detector. Use a separate input for each and fit a keypad for controls.':'Fit a back box first. Select the fitted box, fit a Base, then choose a smoke or heat head.'} ${kit.loop?(kit.gent?'Choose Beacon for an S4-700 base with the '+beaconModel(kit)+' optical heat sounder strobe head.':'Choose Beacon for an Apollo 45681-330 base. Wire the inner terminal blocks and use separate addresses for the base and detector.'):''} Tap a fitting for wiring, naming and programming options. Drag a fitted part to move it. Lift off keeps the back box and cable runs in place so you can fit a different device.</p>
 <p>In Cable, drag between glands or tap bends along the way. Select a cable and tap Tidy run to simplify its route. Tap any cable in Clips to add or remove a fixing. In Wire, select a cable, strip the ends, then drag each core to a terminal. Tap an end of the cable in the toolbar to see its terminals. Select a fitted core and tap Disconnect to free it. Unwire frees this cable at the selected device only. Ticks appear once the circuit passes its checks. Turn on Hints for terminal guidance. On loop panels, Path shows every leg back to the panel.</p>
 ${alarm?'<p>With power on, Test tool lets you simulate different events. Auto uses a matching event. Choose a device in the tray or tap it on the board. Double-tap a powered detector to open or refit its cover and check the tamper indication. These tests leave your saved wiring unchanged.</p>':''}
 <p>Double-tap to focus and lock the view. Tap the padlock or zoom out to release focus. With the padlock open, drag to spin and tilt. Close it to hold the angle and slide the board with one finger. This setting stays on across views until you tap the padlock again. With power on, tap a detector to test it. Tap the hand to work on the live ${alarm?'keypad':'panel'}. Drag on empty space, or anywhere in View. Pinch to zoom and slide with two fingers. Tap Fit whole board to return to the front. On desktop, use the wheel and Shift + drag.</p>
 <p>On a phone, drag or tap the small bar between Undo and Zoom to hide or restore the tools.</p>
 <p>${alarm?'':'Choose Base for an empty detector base. Use Fit head or Remove head to change it without disturbing the wiring. '}${conventional?'Tap EOL at the last base, call point or sounder. Tap two screws or drag between them. Choose a new pair to move the component, or tap Remove EOL. ':''}In Wire, tap the magnifying glass above a panel to see the terminals and cable cores together. Select a core and tap a screw, or drag it there. Power on starts a simulation with a virtual supply and checks the circuits you built. Unused zones are assumed healthy. Tap the ${alarm?'connected keypad':'powered cabinet'} or the hand to use its keys. ${alarm?'Full keypad':'Full controls'} opens the larger view. Practice access lists the training codes and access method. Use Test device to trigger an alarm and the ${alarm?'keypad':'panel'} to silence and reset it. Power off to edit.</p>
 <p>Tap Zones to name ${alarm?'the inputs you wire. Zone text follows the panel terminals, even when you replace a detector.':kit.loop?'your zones. Under Loop 1, set addresses, device text and zones. Auto-learn checks the loop and shows changes before you save. Learn again when devices change.':'each wired circuit. Use a separate terminal pair and end of line for each radial.'} You can also open Zones &amp; programming after power-up.</p>
 <p>Training simulation only. It cannot verify a real installation.</p>
 ${btn('quick','Quick wire')}${btn('empty','Clear board')}</dialog>
 <dialog class="pfboxmenu" aria-label="Back box type">
  <header><b>Back box</b>${btn('cancel-box',icon('close'),'Cancel box selection','pfkey')}</header>
  <div></div>
 </dialog>`;
 owner.after(wrap);
 const $=q=>wrap.querySelector(q),el=k=>$('[data-free="'+k+'"]');
 const shelf=$('.pftray');
 function showShelfPosition(){
  const width=shelf.clientWidth,total=shelf.scrollWidth;
  shelf.toggleAttribute('data-scrollable',width>0&&total>width+1);
  if(!width||total<=width+1)return;
  shelf.style.setProperty('--visible',100*width/total+'%');
  shelf.style.setProperty('--offset',100*Math.max(0,Math.min(1,shelf.scrollLeft/(total-width)))+'%');
 }
 shelf.addEventListener('scroll',showShelfPosition,{passive:true});
 const shelfObserver=new ResizeObserver(showShelfPosition);
 shelfObserver.observe(shelf);

 $('.pftop a span').textContent=title;
 const stage=$('.lstage'),canvas=$('canvas'),layer=$('.ltargets'),options=$('dialog.lref');
 const menu=$('.pfboxmenu'),placeButton=el('place');
 const surface=boardControls(wrap),drawer=practiceDrawer(wrap);
 canvas.dataset.board=wrap.dataset.board='wood';
 $('[data-surface=wood]').hidden=true;
 const scene=freeScene(canvas,kit,alarm),fx=boardSound(wrap);
 const s={tool:'fit',hints:false,grid:false,board:freshBoard(),view:centre(),selected:null,preview:null,
  animation:null,route:null,drag:null};
 const history=[],redo=[];
 let hand=null,handZoom=false,previousTap,pendingTap;
 let eol,bootTimer,flashTimer,editState,consoles;
 let geo,first,chosen,activeCable,busyFrame,disposed=false,notice,box=alarm?'stop':'through',turn=alarm?0:1,cores=alarm?4:2;
 const tasks=boardTasks(stage,()=>s.view,draw);
 let twistDraft;
 const passiveRun=r=>!!r&&s.board.objects.some(o=>o.type==='contact'&&touches(r,o.id));
 const needsTwist=r=>alarm&&r?.stripped&&r.count>=4&&r.twist!==1&&
  !Object.keys(r.ends).some(k=>/:[23]$/.test(k));
 function previewTwist(id,amount){
  twistDraft=amount?{id,amount}:null;
  if(!disposed)draw();
 }
 function finishTwist(id){
  twistDraft=null;
  if(!needsTwist(findRun(s.board,id))||s.power||s.animation)return;
  commit(changeRun(s.board,id,{twist:1}));
  fx.play('clip');refresh();tell('Both pairs ready · Connect the cores');
 }
 const twister=alarm?twistControl(stage,finishTwist,previewTwist):null;
 const stimuli=alarm?sensorTools(wrap,()=>refresh(),()=>s.board.objects.some(o=>o.type==='shock')):null;
 function tell(msg){
  const toast=$('.pfmessage');
  clearTimeout(notice);toast.textContent=msg;toast.hidden=!msg;
  if(msg)notice=setTimeout(()=>toast.hidden=true,2100);
 }
 try{
  const saved=JSON.parse(localStorage.getItem(storage));
  if(saved?.objects&&saved.runs&&Number.isFinite(saved.size)&&saved.objects.every(o=>elements.includes(o.type))){
   // In older boards opening a smoke detector meant taking its head off.
   for(const part of saved.objects)if(part.type==='smoke'&&part.head==null&&part.open){
    part.head=false;part.open=false;
   }
   s.board=alarm?saved:upgradePanels(saved,scene.dimensions);
  }
 }catch{}
 const selected=()=>findItem(s.board,s.selected),run=()=>findRun(s.board,s.selected);
 function save(board=s.board){
  try{localStorage.setItem(storage,JSON.stringify(board))}
  catch{tell('Storage full · changes kept for this session')}
 }
 function commit(next,programming=false){
  if(!next)return false;
  history.push(programming?editState.board:s.board);if(history.length>80)history.shift();
  redo.length=0;
  if(programming)editState.board=next;else s.board=next;
  save(next);return true;
 }
 function resetDraft(){s.preview=s.route=chosen=first=s.drag=eol=null}
 function record(o,patch){
  commit({...s.board,objects:s.board.objects.map(p=>p===o?{...p,...patch}:p)});
 }
 // Use the same depth as the projected marker, even when viewed side-on.
 const world=(x,y,z=s.tool==='fit'?10:4)=>unproject(x,y,geo.project,z);
 const facing=()=>Math.cos(s.view.yaw)*Math.cos(s.view.pitch)>.16;
 const radio=o=>alarm&&(o?.type==='keypad'?!kit.pins[2].length:inputDetector(o)&&o.wireless);
 const freePorts=()=>geo.ports.filter(p=>!used(s.board,p.key)&&!radio(findItem(s.board,p.owner)));
 function glandAt(x,y){
  // Test occupied entries as well. A tap on one must not silently connect
  // a cable to its neighbour in a tightly spaced panel bank.
  const p=pickGland(geo.ports,geo.project,x,y,first?25:21);
  return p&&p.owner!==first?.owner&&!used(s.board,p.key)&&!radio(findItem(s.board,p.owner))?p:null;
 }
 function placement(){
  const p=s.preview,old=findItem(s.board,p.id);
  // Fitting to an existing box preserves its exact position and gland keys.
  if(!s.grid||old&&p.x===old.x&&p.y===old.y)return p;
  return snapped(s.board,p,[p.x,p.y],0,true);
 }
 // A bigger sheet must not make the same bank of screws harder to read.
 function maxZoom(){
  const {width,height}=dims(s.board);
  return Math.max(2*boardZoom*Math.max(1,s.board.size),22*width/(canvas.clientWidth||1),22*height/(canvas.clientHeight||1));
 }
 // Avoid repeating the circuit check while projecting a moving board.
 let checkedBoard,guideCache;
 function guidance(){
  if(checkedBoard!==s.board){
   guideCache=wireGuide(s.board,kit,alarm,geo?.allPins||[]);
   checkedBoard=s.board;
  }
  return guideCache;
 }
 const cue=guide=>hintEnd(guide,s.drag||chosen,selected()?.id,selectedRun()?.id);
 function draw(){
  if(disposed)return;
  const {width,height}=dims(s.board);
  holdScale(s.view,canvas,width,height,maxZoom(),.4);
  const snapshot=twistDraft?{...s,board:changeRun(s.board,twistDraft.id,{twist:twistDraft.amount})}:s;
  geo=scene.render(snapshot,s.tool==='wire'?selectedRun():null);
  if(!geo)return;
  wrap.toggleAttribute('data-focused',!!s.view.focusLock);
  cameraLock(el('lock'),s.view,owner);
  const {objects,scale,pins,loose,runs,project}=geo;
  consoles?.position(geo,hand,geo.facing,handZoom);
  lens.position(!s.animation&&s.tool==='wire'&&!eol&&!s.drag&&facing()?geo:null,canvas);
  if(s.animation||s.tool==='orbit'||!facing()){layer.innerHTML=geo.effect;return}
  let html='';
  const badge=(cls,x,y,attr,extra='',text='')=>'<i class="pfmark '+cls+'" '+attr+' style="'+pos(x,y)+';'+extra+'">'+text+'</i>';
  const size=(w,h=w)=>'width:'+w+'px;height:'+h+'px;';
  // Keep outlines on the mounting plane, including at an oblique angle.
  const {yaw,pitch}=s.view;
  const tilt=yaw||pitch?'transform:translate(-50%,-50%) matrix('+[Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch),0,Math.cos(pitch),0,0].join(',')+');':'';
  for(const p of objects){
   const active=p.id===s.selected&&!s.preview;
   html+=badge('pfpart'+(active&&!p.face?' pfsel':''),p.u,p.v,'data-object="'+p.id+'"',size(p.w*scale,p.h*scale)+tilt);
   if(!s.power&&(s.hints||p.label&&active))html+=badge('pfname',p.u,p.v-p.h*scale/2-10,'','',safeLabel(p.label||partName(p)+' '+p.id));
  }
  // Project the guides from the timber face, so they track the visible
  // grid even while the board is tilted. The cable itself sits above it.
  const draft=s.preview,tail=s.route?.preview().at(-1);
  if(s.grid&&(draft||tail&&!s.route.target)){
   const [x,y]=draft?[draft.x,draft.y]:tail;
   const xy=(a,b)=>project([a,b,-1]).slice(0,2).join(' ');
   const path='M'+xy(-width/2,y)+'L'+xy(width/2,y)+'M'+xy(x,-height/2)+'L'+xy(x,height/2);
   html+='<svg class="pfwire" data-alignment aria-hidden="true" style="pointer-events:none"><path d="'+path+'" style="fill:none;stroke:#072d38;stroke-width:3;opacity:.5"/><path d="'+path+'" style="fill:none;stroke:#abffff;stroke-width:1.5;stroke-dasharray:5 4"/></svg>';
  }
  if(tail&&!s.route.target&&s.route.points.length){
   const [x,y]=project([...tail,4]);
   html+=badge('pfport pfhot',x,y,'data-cable-tip',size(12));
  }
  if(s.preview){
   const p=s.preview;
   html+=badge('pfpart pfghost'+(trouble(s.board,draft)?' pfbad':''),...project([p.x,p.y,10]).slice(0,2),'data-ghost',size(p.w*scale+5,p.h*scale+5)+tilt);
  }
  const guided=s.hints&&!s.power&&['wire','cable'].includes(s.tool)?guidance():null;
  const suggestions=s.tool==='cable'?hintPorts(s.board,guided?.route.cable,first):[];
  if(s.tool==='cable')for(const p of freePorts()){
   const active=first?.key===p.key||s.route?.target?.key===p.key;
   html+=badge('pfport'+(suggestions.includes(p.key)?' pfroute':'')+(active?' pfhot':''),p.u,p.v,'data-port="'+p.key+'"',size(clamp(scale*13,8,16)));
  }
  runs.forEach((path,i)=>{
   const r=s.board.runs[i];
   if(s.power||r.id!==s.selected&&!s.hints)return;
   const [x,y]=halfway(path);
   html+=badge('pfrun',x,y,'data-run="'+r.id+'"','',String(i+1));
  });
  if(eol){
   const screws=pins.filter(p=>p.owner===s.selected);
   const from=screws.find(p=>p.id===(eol.drag?.id||eol.first));
   const target=eol.drag&&eolPin(eol.drag.x,eol.drag.y);
   if(eol.drag&&from)html+='<svg class="pfhintlead"><path d="M'+from.u+' '+from.v+' L'+(target?.u??eol.drag.x)+' '+(target?.v??eol.drag.y)+'"/></svg>';
   const fitted=selected().eol;
   for(const p of screws){
    const on=p===target||p===from,goal=s.hints&&!eol.error(p.id,from?.id);
    const seated=!from&&(p.id===fitted?.a||p.id===fitted?.b);
    const style=on?' pfhot pfeolpick':goal||seated?' pfgoal':'';
    const pin=p.owner+':'+p.id,label=p.label+(p.id.endsWith('2')&&selected().type==='smoke'?' · 2':'');
    html+='<button type="button" class="pfmark pfpin pfshow'+style+'" data-pin="'+pin+'" aria-label="'+label+
     '" aria-pressed="'+(p===from)+'" style="'+pos(p.u,p.v)+';'+size(clamp(scale*8,7,38))+'"></button>';
    if(p===target)html+=badge('pfname pfread',p.u,p.v-30,'','',p.label);
   }
  }else if(s.tool==='wire'){
   const active=s.drag||chosen;
   const hint=guided&&!guided.route.blocked?cue(guided):null;
   const goal=hint?.stripped&&pins.find(p=>p.owner===hint.owner&&p.id===hint.pin);
   const wrong=hint?.status==='wrong'&&pins.find(p=>p.owner===hint.owner&&p.id===hint.actual);
   const tip=s.drag?{u:s.drag.x,v:s.drag.y}:wrong||loose.find(c=>c.id===hint?.id);
   if(goal&&tip)html+='<svg class="pfhintlead"><path d="M'+tip.u+' '+tip.v+' L'+goal.u+' '+goal.v+'"/></svg>';
   const target=s.drag&&closest(pins.filter(p=>p.owner===active.owner),s.drag.x,s.drag.y,22);
   if(s.drag){
    const [x,y]=geo.project(s.drag.origin);
    const {x:u,y:v,color}=s.drag;
    html+='<svg class="pfwire"><path d="M'+x+' '+y+' C'+x+' '+(y+46)+' '+u+' '+(v+18)+' '+u+' '+v+'" style="stroke:'+color+';stroke-width:'+clamp(scale*2.3,3,10)+'px"/></svg>';
   }
   for(const c of loose){
    if(s.drag?.id===c.id)continue;
    html+=badge('pftip'+(hint?.id===c.id?' pfgoal':'')+(active?.id===c.id?' pfhot':''),c.u,c.v,'data-core="'+c.id+'"',size(clamp(scale*7,7,15))+'--core:'+c.color);
   }
   for(const p of pins){
    const on=target===p,near=active?.owner===p.owner;
    const panel=objects.some(o=>o.type==='panel'&&o.id===p.owner);
    html+=badge('pfpin'+(goal===p?' pfgoal':wrong===p?' pfmiss':'')+(near||goal===p||wrong===p||scale>2.8?' pfshow':'')+(on?' pfhot':''),p.u,p.v,'data-pin="'+p.owner+':'+p.id+'"',size(panel?Math.min(pinSize(scale,alarm),Math.max(2,scale*2)):pinSize(scale,alarm)));
    if(on)html+=badge('pfname pfread',p.u,p.v-23,'','',p.label);

   }
  }
  layer.innerHTML=html;
 }
 const removeButton=()=>btn('delete',icon('delete'),'Remove selection','pfkey');
 function selectedRun(){
  const b=s.board,active=findRun(b,activeCable);
  return findRun(b,chosen?.run)||run()||
   (active&&(!selected()||touches(active,s.selected))?active:null)||
   (selected()?b.runs.find(r=>touches(r,s.selected)):b.runs.find(r=>!r.stripped)||b.runs[0]);
 }
 const endpoint=(c,side)=>findItem(s.board,Number(c[side].split(':')[0]));
 const isDevice=type=>!['box','panel'].includes(type);
 const shade=(k,state)=>el(k).setAttribute('aria-pressed',String(!!state));
 function positionBoxes(){
  if(!menu.open)return;
  const tile=el('pick-box').getBoundingClientRect();
  const w=menu.offsetWidth,h=menu.offsetHeight;
  const x=tile.left+tile.width/2-w/2;
  const y=tile.top>=h+16?tile.top-h-7:tile.bottom+7;
  menu.style.left=clamp(x,10,wrap.clientWidth-w-10)+'px';
  menu.style.top=clamp(y,10,wrap.clientHeight-h-10)+'px';
 }
 function openBoxes(){
  const current=s.preview?.type==='box'?s.preview:{box,turn};
  const list=menu.querySelector('div');
  list.innerHTML=Object.entries(boxNames).map(([k,name])=>
   btn('box-'+k,boxIcon(k,current.turn)+'<span>'+name+'</span>'+icon('check'),'','pfchoice')).join('');
  for(const k of Object.keys(boxNames))shade('box-'+k,current.box===k);
  menu.showModal();positionBoxes();
  el('box-'+current.box).focus({preventScroll:true});
 }
 menu.onclick=e=>{
  if(e.target!==menu)return;
  const r=menu.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
 };
 function update(){
  const b=s.board,p=s.preview,o=selected(),r=run(),tool=s.tool;
  const on=!!s.power;
  const pending=alarm&&tool==='wire'&&!on&&!s.animation&&selectedRun();
  twister?.show(needsTwist(pending)?pending.id:null,passiveRun(pending));
  const guide=!on&&!eol&&(tool==='wire'||s.hints&&tool==='cable')?guidance():null;
  const hint=s.hints&&guide&&tool==='wire'?cue(guide):null;
  guideCard($('.pfguide'),s.hints?guide:null,hint,tool);
  el('power').hidden=!on&&!b.objects.some(o=>o.type==='panel');
  el('power').querySelector('span').textContent=on?'Power off':'Power on';
  shade('power',on);
  el('zones').hidden=on||el('power').hidden||!!p||!!s.route;
  el('eol').hidden=on||!conventional||!['wire','fit'].includes(tool)||!!p||!eolTargets(b).length;
  shade('eol',!!eol);
  $('.pftop select').disabled=el('bigger').disabled=on;
  el('smaller').disabled=on||b.size<=.75;
  $('.pftest').hidden=!on;
  el('show-panel').hidden=!on;
  el('hand').hidden=!on;
  shade('hand',!!hand);
  if(on){
   updateOutputs();
   placeButton.hidden=true;
   el('undo').disabled=el('redo').disabled=true;
   const {mode,html}=powerPanel(s.power,b,alarm,btn,stimuli);
   wrap.dataset.power=mode;
   $('.pftest').innerHTML=html;
   return;
  }
  delete wrap.dataset.power;
  $('.pftest').innerHTML='';
  for(const k of ['fit','cable','clip','wire','orbit'])shade(k,k===tool);
  shade('hints',s.hints);
  shade('grid',s.grid);
  placeButton.hidden=tool!=='fit'||!p;
  $('output').textContent=pct(b.size);
  $('.pftop select').value=b.landscape?'landscape':'portrait';

  el('undo').disabled=!history.length&&!s.route&&!p&&!eol?.first;
  el('redo').disabled=!redo.length||!!s.route||!!p;
  $('.pfstats').textContent=b.objects.length+' fitted · '+b.runs.length+(b.runs.length===1?' run':' runs');
  let tray='',line='';
  const label=(t,sub='')=>'<div class="pfinfo"><b>'+t+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div>';
  const cancel=key('cancel','Cancel');
  if(tool==='fit'){
   const tile=p?.beacon?'beacon':bare(p)?'base':p?.sensor==='heat'?'heat':p?.type;
   tray=tiles.map(k=>{
    const cls=tile===k?'pfactive':'';
    if(k==='beacon')return btn('pick-beacon',beaconIcon+'Beacon','Sounder beacon '+(kit.gent?'kit':'base')+' · '+beaconModel(kit),cls);
    const part=k==='base'?baseIcon:k==='sounder'?sounderIcon:k==='box'?'<span class="pfbox"></span>':
     '<img alt="" draggable="false" src="'+(alarm&&inputDetector({type:k})?detectorArt(k):'./lab-'+art[k==='heat'?'smoke':k]+'.webp')+'">';
    const text=k==='base'?'Base':k==='heat'?'Heat':k==='sounder'?'Sounder':names[k];
    return btn('pick-'+k,part+text+(k==='box'?icon('down'):''),'',cls);
   }).join('');
   if(p){
    const warning=trouble(b,p);
    const old=findItem(b,p.id);
    line=label(p.type==='box'?boxNames[p.box]:partName(p),p.type==='panel'?title:p.type==='box'?'Back box':radio(p)?'Wireless':p.beacon?beaconModel(kit):boxNames[p.box]);
    if(p.type!=='panel'&&!(bare(p)&&old?.type==='box'))line+=btn('turn',icon('turn')+(p.turn*90)+'°','Rotate box clockwise');
    line+=cancel;
    placeButton.disabled=!!warning;
    placeButton.querySelector('span').textContent=warning||(bare(p)&&old?.type==='box'?'Fit base':old?.type===p.type?'Confirm':'Place');
   }else if(o){
    line=label(o.type==='box'?boxNames[o.box]:partName(o),o.type==='panel'?title:o.type==='box'?'Back box':radio(o)?'Wireless':o.beacon?beaconModel(kit):boxNames[o.box]);
    if(o.type!=='panel')line+=key('turn','Rotate box clockwise');
    if(o.type==='smoke')line+=btn('head',bare(o)?'Fit head':'Remove head','','pfhead');
    else if(o.type!=='box')line+=btn('cover',o.open?'Refit cover':'Remove cover');
    if(isDevice(o.type))line+=btn('lift','Lift off','Remove device and keep the back box','pftake');
    line+=removeButton();
   }else line=label('Equipment',title);
  }
  if(tool==='cable'){
   tray=label(alarm?'Alarm cable':'Fire cable',alarm?'White sheath':'Brown & blue')+
    (alarm?[4,6].map(n=>btn('cores-'+n,n+' core','',cores===n?'pfactive':'')).join(''):'<span class="pfsample"></span>');
   if(first)line=label('Drawing cable',s.route.points.length+' bends')+btn('back','Undo bend','','',!s.route.points.length)+cancel;
   else line=r?label('Cable '+(b.runs.indexOf(r)+1),r.count+' cores')+btn('tidy-run','Tidy run','Simplify the route and keep all clips')+removeButton():label('Free routing',freePorts().length+' free entries');
  }
  if(tool==='clip'){
   tray=label('Saddle clips','Tap a run to add or remove')+icon('clip');
   line=label(b.runs.reduce((n,r)=>n+r.clips.length,0)+' clips fitted',r?'Cable '+(1+b.runs.indexOf(r)):'');
  }
  if(eol){
   const pin=geo.pins.find(p=>p.owner===o.id&&p.id===eol.first);
   const lead=eol.kind==='active'?(pin?'Black (−) next':'Pink (+) first'):eol.pair;
   tray=label(eol.name+(o.eol?' · Fitted':''),pin?'Tap a second screw or tap again to clear':'Tap two screws or drag between them')+cancel;
   line=label(partName(o)+' '+o.id+(pin?' · '+pin.label:''),lead);
   if(o.eol)line+=btn('remove-eol','Remove EOL');
   if(eolTargets(b).length>1)line+=btn('all-eol','Devices','Choose another device on the board');
  }else if(tool==='wire'){
   const target=selectedRun();
   if(target){
    activeCable=target.id;
    const choices=b.runs.map((t,i)=>'<option value="'+t.id+'"'+(t===target?' selected':'')+'>Cable '+(i+1)+'</option>');
    tray='<select aria-label="Cable">'+choices.join('')+'</select>';
    for(const side of ['a','b']){
     const part=endpoint(target,side),name=partName(part);
     tray+=btn('end-'+side,icon('zoom')+'<span>'+name+'</span>','Zoom to '+name+' '+part.id,'pfend');
    }
    const focus=chosen?findItem(b,chosen.owner):o;
    const side=focus&&endSide(target,focus.id);
    const attached=side!=null&&Object.keys(target.ends).some(key=>key.startsWith(side+':'));
    tray+=!target.stripped?btn('strip','Strip ends','','pfgo'):
     chosen?.label!=null?btn('disconnect','Disconnect','Disconnect this core from '+chosen.label):
     btn('release','Unwire',focus?'Disconnect this cable at '+partName(focus)+' '+focus.id+' only':'Zoom to a cable end to unwire it','',!attached);
    const n=target.count*2-Object.keys(target.ends).length;
    line=chosen?label('Core '+(chosen.line+1),'Cable '+(1+b.runs.indexOf(findRun(b,chosen.run))))+cancel:
     label(o?partName(o):target.stripped?n?n+(n===1?' loose end':' loose ends'):guide.ready?'Checked':'Ends fitted':'Sheathed',o?target.count+' core':target.stripped&&n?'Drag a core to a screw':target.count+' core');
    if(focus?.type==='panel'){
     const sets=banks(focus.id);
     if(sets.length>1)line+='<select aria-label="Terminal group">'+sets.map((g,i)=>
      '<option value="'+i+'"'+(i===bankIndex?' selected':'')+'>'+(i+1)+' · '+g[0].label+(g.length>1?' – '+g.at(-1).label:'')+'</option>').join('')+'</select>';
    }
    if(focus)line+=btn('zoom-item',icon('zoom'),'Zoom to terminals','pfkey');
    if(focus&&geo){
     const ends=[...geo.loose,...geo.landed].filter(c=>c.owner===focus.id)
      .sort((a,b)=>a.run-b.run||a.line-b.line);
     if(ends.length){
      line+='<div class="pfends">'+ends.map(c=>{
       const number=1+b.runs.findIndex(x=>x.id===c.run);
       const dot='<i style="background:'+c.color+'"></i>'+number;
       const name='Cable '+number+' · Core '+(c.line+1);
       const state=guide.ends.get(c.id)?.status;
       const checked=state==='correct',wrong=s.hints&&state==='wrong';
       const extra=hint?.id===c.id?' pfnext':'';
       if(c.label!=null)return btn('loosen-'+c.id,dot+icon(checked?'check':wrong?'close':'cable'),
        'Select '+name+' at '+c.label+(checked?' · Checked':wrong?' · Wrong terminal':' · Fitted'),
        (checked?'pfseated':wrong?'pfwrong':'pfpending')+(chosen?.id===c.id?' pfactive':'')+extra);
       return btn('tip-'+c.id,dot,name,(chosen?.id===c.id?'pfactive':'')+extra);
      }).join('')+'</div>';
     }
    }
   }else tray=label('No cables fitted');
  }
  if(tool==='orbit'){
   tray=label('Inspect in 3D','Lock to slide · Pinch to zoom')+btn('front','Front view');
   line=label('Practice board',b.landscape?'Landscape':'Portrait');
  }
  const scroll=shelf.scrollLeft,prior=shelf.querySelector('.pfactive')?.dataset.free;
  $('.pftray').innerHTML=tray;
  if(tool==='fit'){
   shelf.scrollLeft=scroll;
   const selected=shelf.querySelector('[aria-pressed=true],.pfactive');
   if(selected&&prior!==selected.dataset.free){
    const box=selected.getBoundingClientRect(),bounds=shelf.getBoundingClientRect();
    shelf.scrollLeft+=Math.min(0,box.left-bounds.left)+Math.max(0,box.right-bounds.right);
   }
  }
  showShelfPosition();
  el('pick-box')?.setAttribute('aria-haspopup','dialog');
  const previous=$('.pfends')?.scrollLeft||0;
  $('.pfline').innerHTML=line;
  const palette=$('.pfends');
  if(palette)palette.scrollLeft=previous;
  if(tool==='wire'&&activeCable&&el('end-a')){
   for(const side of ['a','b'])shade('end-'+side,endpoint(selectedRun(),side).id===(chosen?.owner??o?.id));
  }
 }
 const refresh=()=>{draw();update()};
 function animate(kind,id,done,i,trigger){
  tasks.stop();
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:
    {smoke:2580,heat:2580,press:1250,key:2660,drive:2240,mount:450,base:590,head:380,cover:380,strip:3350}[kind];
  const at=performance.now(),sound=placementSound(fx,kind);
  function step(now){
   if(disposed)return;
   const t=duration?clamp((now-at)/duration,0,1):1;
   s.animation={kind,id,i,t};sound(t);
   if(trigger&&t>=(kind==='press'?.38:.58)){trigger();trigger=null}
   if(t<1){draw();busyFrame=requestAnimationFrame(step)}
   else{s.animation=null;done?.();if(!s.animation)refresh()}
  }
  step(at);
 }
 // The S4-700 accepts the combined head on a previously wired base.
 // Retain the loop address, all landed cores and the original fixing.
 function fitStrobe(o){
  if(!kit.gent||!bare(o))return;
  if(commit(fitHead(s.board,o.id,'multi',kit)))animate('head',o.id);
 }
 function pick(type,point){
  const beacon=type==='beacon'&&beaconModel(kit);
  const baseOnly=type==='base'||!!beacon,heat=type==='heat';
  if(baseOnly&&(s.preview||selected()?.type!=='box'))return tell('Place a back box first, then select it to fit the base.');
  if(heat||type==='smoke')return tell('Fit a base first, then choose a detector head.');
  if(baseOnly||heat)type='smoke';
  if(!facing()){s.view.pitch=s.view.yaw=0;draw()}
  const b=s.board,chosenBox=selected();
  const base=s.preview?.type==='box'?s.preview:chosenBox;
  const old=base?.type==='box'&&isDevice(type)?base:null;
  const q=point||world(canvas.clientWidth/2,canvas.clientHeight/2);
  const o={id:b.serial+1,type,turn,box,...scene.dimensions(type),open:false,
   address:b.objects.reduce((n,p)=>Math.max(n,p.address||0),0)+1};
  s.preview=old?{...old,type,...scene.dimensions(type)}:vacant(b,o,q,s.grid);
  // The second Quantum 70 detector is RF. A keypad has its own slot.
  // Never turn a pre-wired box into a radio device or reuse an occupied RF slot.
  if(alarm&&isDevice(type)){
   const part=s.preview;
   delete part.wireless;delete part.wirelessSlot;delete part.rfZone;delete part.rfPanelId;
   if(type==='keypad'&&!kit.pins[2].length)part.wireless=true;
   if(inputDetector(part)&&!kit.pins[1].length&&(!old||!b.runs.some(r=>touches(r,old.id)))){
    const sensors=b.objects.filter(inputDetector);
    if((sensors.length||old?.wirelessSlot===1)&&!sensors.some(d=>d.wirelessSlot===1))
     Object.assign(part,{wireless:true,wirelessSlot:1,rfZone:String(addr(kit,1))});
   }
  }
  if(kit.loop&&addressable(s.preview)){
   s.preview.address=old?.zone&&old.address||nextAddress(b.objects);
   s.preview.zone=old?.zone||1;
  }
  if(type==='smoke'){
   s.preview.head=!baseOnly;
   if(heat)s.preview.sensor='heat';else delete s.preview.sensor;
   if(beacon){
    Object.assign(s.preview,scene.dimensions('beacon'),{beacon});
    if(kit.gent)s.preview.sensor='multi';
    else s.preview.beaconAddress=nextAddress([...b.objects,s.preview]);
   }
  }
 }
 function place(){
  const p=placement(),old=findItem(s.board,p.id);
  if(kit.loop&&addressable(p)&&(p.address>addressLimit||p.beaconAddress>addressLimit))return tell('No spare loop address');
  let next=installFitting(s.board,p,s.grid);
  if(next&&conventional&&old?.type==='box'&&p.type==='sounder'){
   const wired=autoSounderFitted(next,kit,p.id);
   if(next!==wired)tell('Sounder output connected at panel');
   next=wired;
  }
  if(!commit(next))return tell(trouble(s.board,p)||'No room to reroute the cable');
  s.selected=p.id;resetDraft();update();
  if(p.type==='panel')animate('mount',p.id);
  else if(old?.type==='box'&&isDevice(p.type)&&old.turn===p.turn&&old.box===p.box&&old.x===p.x&&old.y===p.y)animate('base',p.id);
  else animate('drive',p.id,()=>{if(isDevice(p.type))animate('base',p.id)});
 }
 function begin(e,x,y){
  if(!facing())return {inspect:true};
  const [a,b]=world(x,y,10);
  // On a tilted board a detector face projects beyond its base. Intersect
  // the touch ray with the whole part and prefer the nearest visible hit.
  const [c,d]=world(x,y,11);
  const hitDepth=p=>{
   let low=0,high=p.type==='box'?22:p.beacon&&!kit.gent?(bare(p)?60:92):bare(p)||p.open&&!s.power?35:p.type==='smoke'?72:50;
   for(const [offset,step,size] of [[a-p.x,c-a,p.w],[b-p.y,d-b,p.h]]){
    const radius=Math.max(16/geo.scale,size/2+8);
    if(Math.abs(step)<1e-7){
     if(Math.abs(offset)>radius)return -1;
    }else{
     const near=10+(-radius-offset)/step,far=10+(radius-offset)/step;
     low=Math.max(low,Math.min(near,far));
     high=Math.min(high,Math.max(near,far));
     if(low>high)return -1;
    }
   }
   return high;
  };
  let item,depth=-1;
  for(const p of geo.objects){
   const z=hitDepth(p);
   if(z>depth){item=p;depth=z}
  }
  if(s.power||s.tool==='orbit'||((s.view.focusLock||s.view.panOnly)&&s.tool==='fit'&&!s.preview))return {item};
  if(s.tool==='fit'){
   const p=s.preview||item;
   if(!p)return {};
   return {item,part:s.preview||findItem(s.board,p.id),draft:s.preview,offset:hitDepth(p)>=0?[p.x-a,p.y-b]:null};
  }
  if(s.tool==='cable'){
   // A run or its number may be inside a neighbouring gland's enlarged
   // touch target. Preserve a direct hit on the cable at overview zoom.
   const onCable=!first&&nearRun(geo.runs,x,y,7)>=0&&!pickGland(geo.ports,geo.project,x,y,6);
   const start=onCable?null:glandAt(x,y);
   const fresh=!first&&!!start;
   if(fresh){
    first=start;s.route=freeRoute(obstacles(s.board),first,s.grid);
    s.selected=null;draw();
   }
   const tail=s.route?.preview().at(-1);
   const tip=tail&&geo.project([...tail,4]);
   return {fresh,drawing:fresh||!!tip&&Math.hypot(tip[0]-x,tip[1]-y)<24};
  }
  if(eol){tasks.stop();return {item,screw:eolPin(x,y)}}
  if(s.tool==='wire')return {item,core:closest(geo.loose,x,y,18)};
  return {item};
 }
 function movePart(g,x,y){
  if(bare(g.part)&&findItem(s.board,g.part.id)?.type==='box')return;
  const [u,v]=world(x,y);
  const [dx,dy]=g.offset||[0,0];
  s.preview=snapped(s.board,g.part,[u+dx,v+dy],Math.min(14,6/geo.scale),s.grid);
 }
 function drag(g,x,y,samples){
  previousTap=null;clearTimeout(pendingTap);
  if(eol&&g.screw){
   eol.drag={id:g.screw.id,x,y};draw();return true;
  }
  if(s.view.focusLock&&!g.core&&!g.offset&&!g.drawing){g.inspect=true;return true}
  if(hand){hand=null;shade('hand',false)}
  if(g.offset)movePart(g,x,y);
  else if(g.drawing&&s.route){
   const end=glandAt(x,y);
   for(const [u,v] of samples||[])s.route.follow(world(u,v),end);
   s.route.follow(world(x,y),end);
  }else if(g.core)s.drag={...g.core,x,y};
  else{g.inspect=true;return false}
  draw();return true;
 }
 function cancel(g){
  if(eol)eol.drag=null;
  if(g.part)s.preview=g.draft;
  if(g.fresh)resetDraft();else s.route?.cancelStroke();
  s.drag=null;
  if(!disposed)refresh();
 }
 // The stripped tips hang beyond the casing. Frame this fitting's working
 // area, including the mouth of each connected cable, in a clear part of
 // the canvas. The bottom tool rail is already outside the canvas.
 function focusWiring(o){
  const c=canvas.getBoundingClientRect();
  const {scale,project}=geo;
  const [x,y]=project([o.x,o.y,10]);
  let l=x-o.w*scale/2,r=x+o.w*scale/2,t=y-o.h*scale/2,b=y+o.h*scale/2;
  function include(u,v){
   l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
  }
  if(eol){
   // On a short phone, prioritise the terminal bank and the component.
   // At larger sizes leave the whole fitting in view for context.
   if(c.height<390){
    if(o.type==='smoke')t=y-4*scale;
    else{l=x-35*scale;r=x+35*scale;t=y-38*scale;b=y+29*scale}
   }
  }else{
   for(const pin of geo.pins)if(pin.owner===o.id)include(pin.u,pin.v);
   for(const port of geo.ports)if(port.owner===o.id&&used(s.board,port.key))include(port.u,port.v);
   for(const core of geo.loose)if(core.owner===o.id){
    include(core.u,core.v);include(...project(core.origin));
   }
  }
  const width=r-l,height=b-t;
  // On short phones there is often more room between the buttons than
  // below them. Pick the largest fit, keeping a finger margin at the edge.
  const controls=[...stage.querySelectorAll('.pfactions button,.pfstart button')]
   .map(el=>el.getBoundingClientRect()).filter(box=>box.width&&box.height);
  let area,best=0;
  for(const top of [0,...controls.map(box=>box.bottom-c.top)]){
   let left=0,right=c.width;
   for(const box of controls){
    if(box.bottom-c.top<=top)continue;
    if(box.left-c.left<c.width/2)left=Math.max(left,box.right-c.left);
    else right=Math.min(right,box.left-c.left);
   }
   const w=right-left-24,h=c.height-top-24;
   const fit=Math.min(w/width,h/height);
   if(fit<=best)continue;
   best=fit;
   area={width:w,height:h,dx:(right+left-c.width)/2,dy:top/2};
  }
  tasks.zoomTo({x:(l+r)/2,y:(t+b)/2,width,height,area,fit:.94,maxZoom:maxZoom()});
 }
 function focusPart(o){
  if(!o)return;
  tasks.stop();s.view.focusLock=o.id;s.view.yaw=s.view.pitch=0;
  s.selected=o.id;chosen=null;
  if(s.tool==='orbit')s.tool='fit';
  refresh();
  if(!s.power&&s.tool==='wire'){
   // Selection can add a row of cores, changing the size of the canvas.
   tell('');draw();return focusWiring(o);
  }
  const [x,y]=geo.project([o.x,o.y,10]);
  tasks.zoomTo({x,y,width:o.w*geo.scale,height:o.h*geo.scale,fit:o.type==='panel'?.81:.72,maxZoom:maxZoom()});
 }
 function panelItems(panel){
  if(!alarm)return [panel];
  return s.board.objects.filter(item=>item.type==='keypad'&&s.power.keypads?.[item.id]===panel.id);
 }
 function usePanel(o,item,enlarge=false){
  if(!o||!s.power)return;
  const items=panelItems(o);
  const target=item||items.find(p=>p.id===s.selected)||items[0];
  tell('');hand=o.id;
  // An explicit keypad shortcut also works on a board with no remote
  // keypad fitted. It must never focus the intruder cabinet in its place.
  handZoom=enlarge||!target;
  if(target)focusPart(target);
  else{s.view.focusLock='keypad';refresh()}
 }
 function editFitting(o){
  if(disposed||s.power||s.animation||s.preview||s.route||selected()!==o||$('dialog[open]'))return;
  previousTap=null;
  fittingMenu(wrap,o,{board:s.board,alarm,icon,kit,title,wireless:radio(o),
   canResize:!alarm&&o.type==='panel'&&o.w<scene.dimensions('panel').w,
   save(values){
    commit(nameFitting(s.board,o,kit,values,inspect(s.board,kit,alarm,geo.allPins)));
    refresh();tell('Changes saved');
   },
   act(action){
    resetDraft();tell('');
    if(action==='program')return programming();
    if(action==='focus')return focusPart(o);
    if(action==='resize'){
     const larger=upgradePanels(s.board,scene.dimensions,o.id);
     if(larger===s.board)return tell('Make room around the panel and its cables first.');
     commit(larger);refresh();return tell('Panel resized');
    }
    if(action==='cable'){
     s.tool='cable';drawer.expand();return refresh();
    }
    if(action==='rewire'){
     const list=s.board.runs.filter(r=>touches(r,o.id));
     const run=list.find(r=>!r.stripped)||list[0];
     s.tool='wire';activeCable=run.id;drawer.expand();
     s.view.yaw=s.view.pitch=0;bankIndex=0;
     refresh();focusOutput(o,run);return zoomSelection();
    }
    s.tool='fit';
    if(action==='beacon'&&bare(o))return fitStrobe(o);
    if(action==='base'||action==='beacon'){pick(action);if(s.preview)place();return}
    if(action==='smoke'||action==='heat'){
     if(commit(fitHead(s.board,o.id,action)))return animate('head',o.id);
    }
    refresh();
    el(action)?.click();
   }
  });
 }
 // Keep a partial EOL in the tool, never in saved wiring. The second
 // tap and a drag both finish against the current projected screws.
 function focusEol(device){
  eol=eolPart(s.board,device,kit);
  s.tool='wire';focusPart(device);
 }
 function eolPin(x,y){
  return closest(geo.pins.filter(p=>p.owner===s.selected),x,y,clamp(geo.scale*8,8,22));
 }
 function finishEol(g,item,x,y){
  eol.drag=null;tell('');
  const device=selected();
  if(!g.moved&&!g.screw&&eolTargets(s.board).includes(item))return focusEol(item);
  const pin=g.moved?eolPin(x,y):g.screw;
  const a=g.moved?g.screw?.id:eol.first,b=pin?.id;
  if(!b||g.moved&&a===b)return draw();
  if(a===b){eol.first=null;return refresh()}
  const error=a&&eol.error(a)||eol.error(b,a);
  if(error){tell(error);return draw()}
  if(!a){eol.first=b;return refresh()}
  const {kind,name}=eol;
  record(device,{eol:{kind,a,b}});
  eol=null;fx.play('clip');refresh();tell(name+' fitted');
 }
 // Pointer gestures are handled by the board. Keyboard and assistive
 // clicks on the projected screw buttons share the same two-tap path.
 layer.addEventListener('click',event=>{
  const pin=event.target.dataset.pin;
  if(!eol||!pin||event.detail)return;
  const screw=geo.pins.find(p=>p.owner+':'+p.id===pin);
  if(!screw)return;
  tasks.stop();finishEol({screw});
  (eol?layer.querySelector('[data-pin="'+pin+'"]'):el('eol'))?.focus({preventScroll:true});
 });
 function finish(g,x,y,now){
  if(g.inspect)return;
  const item=g.item&&findItem(s.board,g.item.id);
  if(eol)return finishEol(g,item,x,y);
  // An intruder cabinet is a fitting to inspect. Only the connected
  // keypad is a control surface, on both single and double taps.
  if(s.power&&!g.moved&&item?.type===(alarm?'keypad':'panel')){
   clearTimeout(pendingTap);previousTap=null;
   if(s.power.booting)return;
   if(!alarm)return usePanel(item);
   const panel=findItem(s.board,s.power.keypads?.[item.id]);
   return panel?usePanel(panel,item):tell('Check the keypad connection');
  }
  if(!g.moved&&s.tool==='wire'&&!chosen){
   // Opening the core palette on tap one can shift the fitting under the
   // finger. Resolve a second tap there before picking the newly exposed tip.
   const last=previousTap;
   if(last&&now-last.time<360&&last.id===s.selected&&Math.hypot(last.x-x,last.y-y)<12){
    previousTap=null;clearTimeout(pendingTap);
    return focusPart(selected());
   }
   // At overview scale the generous drag radius can cover the whole PIR.
   // Keep it for dragging, but let a tap on its body select the fitting.
   if(g.core&&item&&Math.abs(g.item.u-x)<=item.w*geo.scale/2&&Math.abs(g.item.v-y)<=item.h*geo.scale/2&&
      Math.hypot(x-g.core.u,y-g.core.v)>Math.max(5,geo.scale*4))g.core=null;
  }
  if(!g.moved&&!g.core&&item&&!s.preview&&!s.route&&s.tool!=='cable'&&!(s.tool==='wire'&&chosen)){
   // Compare touch times even when the last render held up event delivery.
   const last=previousTap;
   previousTap={id:item.id,time:now,x,y};
   clearTimeout(pendingTap);
   if(last&&now-last.time<360&&last.id===item.id&&Math.hypot(last.x-x,last.y-y)<26){
    previousTap=null;
    hand=null;
    if(s.power&&alarm&&inputDetector(item))return sensorCover(item.id);
    return focusPart(item);
   }
  }else previousTap=null;
  if(s.power){
   if(s.power.booting)return;
   if(hand){hand=null;shade('hand',false)}
   if(item){
    s.selected=item.id;
    if(!alarm&&['smoke','mcp'].includes(item.type)){
     clearTimeout(pendingTap);
     pendingTap=setTimeout(()=>{
      previousTap=null;
      if(s.power&&!disposed&&!s.animation&&s.selected===item.id)showTests(item.id);
     },285);
    }else if(alarm&&inputDetector(item)&&(!s.power.alarmId||s.power.alarmId===item.id&&item.type==='contact')){
     // Let a second tap open the cover before submitting any stimulus.
     const p=s.power;
     pendingTap=setTimeout(()=>{
      previousTap=null;
      if(disposed||p!==s.power||p.alarmId&&!(p.alarmId===item.id&&item.type==='contact')||s.animation||s.selected!==item.id)return;
      const index=p.tests.findIndex(t=>t.id===item.id);
      if(index<0)return tell(item.tamper?'Double-tap to refit the cover':'Check the wiring before testing this device.');
      testDevice(index);
     },360);
    }
   }
   draw();return;
  }
  if(item&&!g.moved&&!s.route&&!s.preview&&!g.core&&!chosen&&
    (s.tool==='fit'||s.tool==='orbit'||s.tool==='wire'&&!closest(geo.pins,x,y,16))){
   s.selected=item.id;
   clearTimeout(pendingTap);
   pendingTap=setTimeout(()=>editFitting(item),310);
   return refresh();
  }
  if(s.tool==='orbit'||s.view.focusLock&&!item&&!s.preview&&!g.core&&!g.drawing&&!chosen)return;
  const [u,v]=world(x,y)||[0,0];
  const r=s.board.runs[nearRun(geo.runs,x,y,Math.max(15,geo.scale*5))];
  if(s.tool==='fit'){
   if(g.draft&&bare(g.draft)&&findItem(s.board,g.draft.id)?.type==='box')return;
   if(g.part&&(g.draft||g.moved)){
    const target=geo.objects.find(o=>o.type==='box'&&o.id!==g.part.id&&Math.hypot(o.x-u,o.y-v)<48);
    if(!findItem(s.board,g.part.id)&&isDevice(g.part.type)&&target){
     s.selected=target.id;pick(g.part.beacon?'beacon':bare(g.part)?'base':g.part.sensor==='heat'?'heat':g.part.type);
    }else movePart(g,x,y);
   }else s.selected=g.item?.id;
  }else if(s.tool==='cable'){
   if(!first)s.selected=r?.id;
   else if(!g.fresh||g.moved){
    const end=glandAt(x,y);
    if(end){
     const path=s.route.finish(end);
     if(commit(addRun(s.board,first,end,path,cores))){
      s.selected=s.board.serial;resetDraft();
     }else tell('No clear route · move the last bend');
    }else if(!(g.moved?s.route.pause([u,v]):s.route.bend([u,v])))tell('Bend too close to a fitting');
   }
  }else if(s.tool==='clip'&&r){
   s.selected=r.id;
   if(!commit(toggleClip(s.board,r.id,{x:u,y:v},s.grid)))tell('Pick a straight part of the cable');
  }else if(s.tool==='wire'){
   // Inspecting a landed core must never move it on a stray tap.
   const core=g.moved?g.core:chosen?.inspect?null:chosen;
   // At low zoom a loose tip on the next detector may be within the
   // hit radius of a screw on the last one. Resolve the tap in screen
   // space before restricting a connection to its own end of the cable.
   const tapTip=!g.moved&&g.core;
   const range=core?20:Math.min(12,geo.scale*3.8);
   const near=closest(g.moved&&core?geo.pins.filter(p=>p.owner===core.owner):geo.pins,x,y,range);
   const preferTip=tapTip&&(!near||Math.hypot(x-tapTip.u,y-tapTip.v)<=Math.hypot(x-near.u,y-near.v));
   const pin=preferTip?null:near;
   if(pin&&!core)bankIndex=Math.max(0,banks(pin.owner).findIndex(g=>g.includes(pin)));
   s.drag=null;
   if(core&&pin&&core.owner===pin.owner){
    if(core.line<4&&needsTwist(findRun(s.board,core.run))){
     activeCable=core.run;s.selected=core.run;chosen=null;
     tell(passiveRun(findRun(s.board,core.run))?'Hold to twist yellow with blue':'Hold to twist red with black and yellow with blue');
    }else if(commit(connect(s.board,core,pin))){
     activeCable=core.run;chosen=null;s.selected=pin.owner;const advice=s.hints&&guidance().ends.get(core.id);
     tell(advice?.status!=='wrong'?'Fitted to '+pin.label:pin.label===advice.label?
      'Use the free '+advice.label+' screw':'Move '+pin.label+' → '+advice.label);
    }
   }else if(g.core&&!pin){
    chosen=g.core;s.selected=chosen.run;
   }else if(pin){
    chosen=null;s.selected=pin.owner;tell(pin.label);
   }else{
    chosen=null;s.selected=g.item?.id||r?.id;
   }
  }
  refresh();
 }
 function endSide(cable,id){
  return cable.a.startsWith(id+':')?0:cable.b.startsWith(id+':')?1:null;
 }
 function finishStrip(id){
  const stripped=changeRun(s.board,id,{stripped:true});
  const next=conventional?autoSounder(stripped,kit,id):stripped;
  if(next!==stripped)tell('Sounder output connected at panel');
  commit(next);
 }
 let bankIndex=0;
 function focusOutput(part,cable){
  if(!conventional||part.type!=='panel')return;
  const output=guidance().steps.find(e=>e.sounder&&e.owner===part.id&&e.run===cable.id);
  if(!output)return;
  const index=banks(part.id).findIndex(group=>group.some(p=>p.id===(output.actual||output.pin)));
  if(index>=0)bankIndex=index;
 }
 // Group nearby screws on the same physical strip. Keep each group
 // small enough to read its markings on a portrait phone.
 function banks(id){
  const groups=[];
  for(const pin of geo.pins.filter(p=>p.owner===id)){
   const next=groups.find(g=>g.length<8&&g.some(p=>
    (p.x===pin.x||p.y===pin.y)&&Math.hypot(p.x-pin.x,p.y-pin.y)<(alarm?9:22)));
   if(next)next.push(pin);else groups.push([pin]);
  }
  return groups;
 }
 const lens=terminalLens(wrap,stage,{
  twist:alarm?{needsTwist,finishTwist}:null,
  icon:icon('zoom'),
  start(id){
   tasks.stop();tell('');
   return {groups:banks(id),bank:selected()?.id===id||chosen?.owner===id?bankIndex:0,
    selected:chosen?.owner===id?chosen:null,cable:selectedRun()?.id};
  },
  read(id){
   const b=s.board;
   return {guide:guidance(),hints:s.hints,runs:b.runs.map((r,i)=>({...r,number:i+1})).filter(r=>touches(r,id)),
    ends:[...geo.loose,...geo.landed].filter(c=>c.owner===id)
     .map(c=>({...c,pin:c.label==null?undefined:findRun(b,c.run).ends[c.side+':'+c.line]}))
     .sort((a,b)=>a.side-b.side||a.line-b.line)};
  },
  apply(core,pin,index){
   if(pin&&core.line<4&&needsTwist(findRun(s.board,core.run)))return false;
   if(!commit(pin?connect(s.board,core,pin):releaseCore(s.board,core)))return false;
   chosen=null;s.selected=core.owner;activeCable=core.run;bankIndex=index;
   fx.play('clip');refresh();return true;
  },
  strip(id,done){
   const r=findRun(s.board,id);
   if(!r||r.stripped)return;
   resetDraft();s.selected=activeCable=id;
   animate('strip',id,()=>{
    finishStrip(id);
    draw();done();
   },s.board.runs.indexOf(r));
  }
 });
 const gestures=boardGestures(stage,{camera:()=>s.view,draw,enabled:()=>!!geo&&!disposed&&!s.animation,
  speed:.011,minZoom:()=>.4,maxZoom,begin,drag,cancel,finish});
 function zoomSelection(){
  const item=s.preview||selected()||findItem(s.board,chosen?.owner)||s.board.objects[0];
  if(s.view.yaw||s.view.pitch){s.view.yaw=s.view.pitch=0;draw()}
  let points,width=24,height=24;
  if(run()&&!chosen)points=run().path;
  else if(item){
   const pins=geo.pins.filter(p=>p.owner===item.id);
   if(pins.length&&item.type==='panel'){
    const sets=banks(item.id);
    const set=sets[bankIndex]||sets[0];
    width=alarm?12:10;height=22;
    points=set.map(p=>[p.x,p.y]);
   }else{
    points=[[item.x,item.y+8]];width=item.w+22;height=item.h+48;
   }
  }else return;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);
  const [x,y]=geo.project([(x1+x2)/2,(y1+y2)/2,0]);
  tasks.zoomTo({x,y,width:(x2-x1+width)*geo.scale,height:(y2-y1+height)*geo.scale,fit:.9,maxZoom:maxZoom()});
 }
 function resize(change){
  let next={...s.board,...change};
  if(!fits(next)&&change.landscape!==undefined){
   const need=Math.max(dims(s.board).width,dims(s.board).height);
   while(Math.min(dims(next).width,dims(next).height)<need&&!fits(next))next.size+=.25;
  }
  if(!fits(next))return tell('Keep the fittings and cable inside the board');
  commit(next);s.view=centre();s.route=first=null;
 }
 wrap.addEventListener('change',e=>{
  if(e.target.closest('dialog'))return;
  if(s.power){
   if(e.target.closest('.pftest')){s.power.test=+e.target.value;s.selected=s.power.tests[s.power.test].id;draw()}
   return;
  }
  if(!s.animation){
   const v=e.target.value;
   if(e.target.closest('.pftop'))resize({landscape:v==='landscape'});
   if(e.target.getAttribute('aria-label')==='Terminal group'){bankIndex=+v;zoomSelection()}
   if(e.target.closest('.pftray')){tasks.stop();tell('');chosen=null;s.selected=Number(v)}
  }
  refresh();
 });
 // Power is a temporary inspection of the saved build. The view and the
 // currently selected cable are restored when returning to the tools.
 // A live board is a temporary copy (e.g. a lifted detector during a
 // test). Commit programming against its saved counterpart only.
 function applyProgram(panel,patch,next,native=false){
  const p=s.power;
  if(p){
   if(p.alarmId!=null)throw Error('Reset the alarm before programming.');
   const saved=programBoard(editState.board,panel.id,patch,
    kit.loop?p.zones.find(z=>z.id===panel.id):null,availableZones(kit,panel,alarm,geo.allPins));
   commit(saved,true);
   // Preserve references held by the fascia and its in-progress menus.
   for(const o of s.board.objects){
    const changed=findItem(next,o.id);
    if(changed!==o)Object.assign(o,changed);
   }
   const previous=p.tests[p.test]?.id;
   const report=inspect(s.board,kit,alarm,geo.allPins);
   Object.assign(p,report,{test:Math.max(0,report.tests.findIndex(t=>t.id===previous)),booting:!native});
   if(native)consoles.sync();
   else{
    consoles.dispose();
    s.selected=panel.id;
    if(hand)hand=panel.id;
    consoles=mountConsoles(p);
    const session=consoles;
    session.ready.then(()=>{
     if(session===consoles&&!disposed){p.booting=false;refresh()}
    });
   }
  }else commit(next);
  refresh();
  if(!native)tell(patch.learn?'Loop learnt · '+patch.devices.length+' saved':'Programming saved');
 }
 function nativeProgram(panel,patch){
  if(!s.power||s.power.booting)return;
  try{
   const circuit=kit.loop?s.power.zones.find(z=>z.id===panel.id):null;
   const next=programBoard(s.board,panel.id,patch,circuit,availableZones(kit,panel,alarm,geo.allPins));
   applyProgram(panel,patch,next,true);
  }catch(error){tell(error.message)}
 }
 function programming(){
  if(s.power?.booting||s.power?.alarmId!=null||s.preview||s.route)return;
  if(s.power?.armed.size||s.power?.walking.size)return tell('Unset the system and finish walk tests before programming.');
  const report=s.power||inspect(s.board,kit,alarm,geo.allPins);
  const active=selected()?.type==='panel'?s.selected:report.zones.find(z=>z.devices.includes(s.selected))?.id
   ??(s.power?currentPanel()?.id:null);
  openProgram(wrap,{board:s.board,kit,alarm,title,pins:geo.allPins,report,active,powered:!!s.power,apply:applyProgram});
 }
 // A detector LED follows its own sensing channels. The panel and siren
 // can stay latched after this short local indication has finished.
 function clearLights(id){
  const lights=s.power?.lights;
  if(!lights)return;
  for(const [key,light] of lights){
   if(id!=null&&key!==id)continue;
   clearTimeout(light.timer);lights.delete(key);
  }
 }
 function illuminate(id,state='zone1',duration=2000){
  const p=s.power;
  clearLights(id);
  const timer=setTimeout(()=>{
   if(!disposed&&p===s.power){p.lights.delete(id);draw()}
  },duration);
  p.lights.set(id,{state,timer});
 }
 function mountConsoles(power){
  clearLights();
  if(alarm)power.lights=new Map();
  // Each fitted keypad controls only its own panel. Keep the drawer in
  // step with real menu actions, without rebuilding the mounted controls.
  const mode=(panels,active,panel)=>{
   if(disposed||power!==s.power)return;
   if(active)panels.add(panel);else panels.delete(panel);
   stimuli?.clear();clearLights();
   refresh();
  };
  power.armed=new Set();power.delays=new Map();
  power.walking=new Set();
  return panelConsole(wrap,{board:s.board,kit,id,alarm,panelItems,power,title,
   command:panelCommand,notice:tell,program:nativeProgram,
   onArmChange:(active,panel)=>{
    if(!active)power.delays.delete(panel);
    else if(consoles.countdown(panel))power.delays.set(panel,consoles.countdown(panel));
    mode(power.armed,active,panel);
   },
   onTimer(panel,text){
    if(power!==s.power)return;
    if(text)power.delays.set(panel,text);else power.delays.delete(panel);
    const label=$('.pftest header b');
    if(text&&label&&!power.alarmId&&!power.faults.length&&power.armed.size===1)label.textContent=text;
    else if(!text)refresh();
   },
   onTimeout(panel,zone){
    const i=power.tests.findIndex(t=>t.panel===panel&&String(t.zone)===String(zone));
    if(power!==s.power||!power.armed.has(panel)||power.alarmId||i<0)return;
    power.test=i;power.alarmId=power.tests[i].id;power.silenced=false;
    power.event='Entry time expired';s.selected=power.alarmId;
    consoles.sync();drawer.expand();refresh();
   },
   onWalkChange:(active,panel)=>mode(power.walking,active,panel)});
 }
 function powerOn(){
  if(s.preview)return tell('Place or cancel the preview first');
  if(s.route)return tell('Finish or cancel the cable first');
  const panel=s.board.objects.find(o=>o.type==='panel');
  if(!panel)return tell('Fit a panel first');
  if(wrap.matches('.lbfull:not(.lbmenus)'))$('[data-surface=controls]')?.click();
  eol=null;drawer.expand();tell('');
  editState={board:s.board,tool:s.tool,selected:s.selected,view:s.view,chosen};
  chosen=null;
  // A training head can be lifted during a test without editing the saved installation.
  s.board={...s.board,objects:s.board.objects.map(o=>({...o}))};
  s.power=inspect(s.board,kit,alarm,geo.allPins);
  s.power.operated=null;
  consoles=mountConsoles(s.power);
  s.tool='test';s.selected=panel.id;s.view=centre();
  el('empty').disabled=true;
  fx.play('clip');refresh();
  const cycle=s.power;
  const lamps=new Promise(resolve=>{bootTimer=setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?120:620)});
  Promise.all([lamps,consoles.ready]).then(()=>{
   if(s.power!==cycle||disposed)return;
   s.power.booting=false;
   if(s.power.faults.length)fx.play('buzzer');
   refresh();
  });
 }
 function powerOff(repair){
  clearTimeout(bootTimer);clearLights();clearTimeout(flashTimer);flashTimer=null;fx.signal();fx.cancel();
  clearTimeout(pendingTap);previousTap=null;hand=null;s.board=editState.board;
  consoles.dispose();consoles=null;s.power=null;stimuli?.reset();
  const {tool,view,selected:previous,chosen:core}=editState;
  s.tool=tool;s.selected=previous;s.view=view;chosen=core;
  editState=null;el('empty').disabled=false;
  if(repair){
   s.tool=repair.code==='head'||repair.code==='panel'?'fit':'wire';
   chosen=null;s.selected=repair.id;s.view=centre();bankIndex=0;
  }
  refresh();
  if(repair&&(selected()||run()))zoomSelection();
 }
 const deviceMenu=alarm?null:testMenu(wrap,kit,deviceAction);
 function showTests(id){
  const p=s.power,o=findItem(s.board,id);
  if(!o||!p||p.booting||s.animation)return;
  s.selected=o.id;
  const index=p.tests.findIndex(t=>t.id===id);
  if(index>=0)p.test=index;
  const t=p.tests[index];
  refresh();
  deviceMenu.open(o,{operated:p.operated===id,disabled:t&&consoles.disabled(t.panel,t.zone,id),
   reason:bare(o)?'':p.alarmId?'Reset the panel before another test.':!t?'Check the wiring before testing this device.':''});
 }
 function deviceAction(action,id){
  const p=s.power,o=findItem(s.board,id);
  if(!p||!o||s.animation)return;
  if(action==='remove'||action==='refit'){
   if(p.alarmId)return tell('Reset the alarm before changing a head.');
   tell('');
   o.head=action==='refit';
   const next=inspect(s.board,kit,alarm,geo.allPins);
   Object.assign(p,next,{booting:false,test:Math.max(0,next.tests.findIndex(t=>t.id===id)),
    index:Math.max(0,next.faults.findIndex(f=>f.id===id))});
   consoles.sync();
   if(!o.head)fx.play('buzzer');
   return animate('head',id,()=>tell(o.head?'Head refitted':'Head removed · Tap the base to refit'));
  }
  if(action==='key'&&p.operated===id){
   return animate('key',id,()=>{p.operated=null;tell('Call point restored · Reset the panel')});
  }
  const index=p.tests.findIndex(t=>t.id===id);
  if(index<0||p.alarmId)return;
  tell('');
  const call=o.type==='mcp',kind=call?'press':action;
  const correct=call?action==='operate':dualSensor(o)||(o.sensor||'smoke')===action;
  animate(kind,id,()=>{
   if(!correct)tell('No response · Try the other test');
  },0,()=>{
   if(correct)testDevice(index);
  });
 }
 function sensorCover(id){
  const p=s.power,o=findItem(s.board,id);
  if(!p||p.booting||!inputDetector(o)||s.animation)return;
  if(p.alarmId&&!(p.alarmId===id&&o.tamper))return tell('Reset the alarm before changing a cover.');
  const target=p.tests.find(t=>t.id===id);
  if(!o.tamper&&!target)return tell('Check the wiring before testing this device.');
  // Only the temporary powered copy is touched. Keep the live keypad
  // session and other faults as the input opens and closes.
  o.tamper=!o.tamper;
  stimuli.clear(id);clearLights(id);
  s.selected=id;
  const report=inspect(s.board,kit,alarm,geo.allPins);
  if(o.tamper&&p.armed.has(target.panel)){
   // Keep the latched input address even though this detector can no
   // longer be tested. Replacing the cover alone must not clear an alarm.
   p.coverTrip=target;p.alarmId=id;p.silenced=false;p.event='Cover tamper';
  }
  report.alarmId=p.alarmId;
  Object.assign(p,report,{booting:false,
   index:Math.max(0,report.faults.findIndex(f=>f.id===id)),
   test:Math.max(0,report.tests.findIndex(t=>t.id===id))});
  consoles.sync();update();
  if(o.tamper&&!p.alarmId)fx.play('buzzer');
  tell(o.tamper?'Tamper · Double-tap to refit the cover':p.alarmId?'Cover refitted · Reset on the keypad':'Cover refitted');
  animate('cover',id);
 }
 function testDevice(index){
  const p=s.power;
  const device=p.tests[index];
  const item=device&&findItem(s.board,device.id);
  const contactAlarm=!!(p.alarmId===device?.id&&item?.type==='contact');
  if(!device||p.booting||p.alarmId&&!contactAlarm)return;
  const contact=alarm&&item?.type==='contact',omitted=consoles.disabled(device.panel,device.zone,device.id);
  if(omitted&&!contact)return tell('Device or zone disabled on the practice panel');
  if(alarm){
   if(consoles.walkRunning(device.panel)&&p.zones.some(z=>z.id===device.panel&&z.devices.some(id=>findItem(s.board,id)?.tamper)))
    return tell('Refit the open cover to resume this walk test.');
   const outside=consoles.canWalk(device.panel,device.zone)===false;
   if(outside&&!contact)return tell('Zone '+device.zone+' is outside this walk test');
   const result=stimuli.try(item.type,device.id,item.contactOpen);
   if(result.state){
    const opened=result.state==='open';
    if(!!item.contactOpen===opened)return tell(opened?'Contact is already open.':'Contact is already closed.');
    item.contactOpen=opened;
   }
   p.test=index;s.selected=device.id;
   if(!result.hit){
    if(result.indication)illuminate(device.id,result.indication,result.duration);
    refresh();tell(result.message);return;
   }
   if(result.state==='closed')clearLights(device.id);else illuminate(device.id);
   p.event=result.display;
   if(result.state&&(omitted||outside)){
    consoles.sync();refresh();return tell(result.message+' · '+(omitted?'Zone omitted.':'Outside the selected walk test.'));
   }
   if(consoles.walkRunning(device.panel)){
    const hit=consoles.pulse(device.panel,device.zone,result.state==='open'?'active':result.state==='closed'?'secure':undefined);
    if(!consoles.walkRunning(device.panel))p.walking.delete(device.panel);
    if(result.state)consoles.sync();
    if(!hit?.accepted){refresh();tell(hit?.message||'Zone not yet confirmed');return}
    refresh();fx.play('clip');tell(hit.message);return;
   }
   if(result.state==='closed'||contactAlarm){consoles.sync();refresh();tell(result.message);return}
   if(p.armed.has(device.panel)&&consoles.delayed(device.panel,device.zone)){
    p.delays.set(device.panel,consoles.countdown(device.panel));
    consoles.sync();refresh();return;
   }
   tell(result.message);
  }
  if(item?.type==='mcp')p.operated=device.id;
  p.test=index;p.alarmId=device.id;p.silenced=false;
  s.selected=p.alarmId;
  consoles.sync();
  if(consoles.sounders(device.panel)===false){p.silenced=true;consoles.sync()}
  else if(!alarm&&!s.power.outputs?.some(c=>c.id===device.panel&&c.ok&&c.devices.length))fx.play('buzzer');
  drawer.expand();refresh();
 }
 function updateOutputs(){
  const p=s.power;
  const active=p.outputs?.filter(c=>c.ok&&c.devices.some(id=>sounding(p,id)))||[];
  const siren=alarm&&!p.booting&&p.alarmId!=null&&!p.silenced;
  fx.signal(siren?'intruder':active.length?'fire':'');
  if(!active.some(c=>c.beacon)||matchMedia('(prefers-reduced-motion: reduce)').matches){
   clearTimeout(flashTimer);flashTimer=null;p.flash=true;return;
  }
  // Only redraw the two edges of the flash. Leave the live panel, test
  // picker, drag position and focus untouched throughout the alarm.
  if(flashTimer==null){
   p.flash=true;
   const flash=()=>{
    if(disposed||s.power!==p)return;
    p.flash=!p.flash;draw();
    flashTimer=setTimeout(flash,p.flash?200:800);
   };
   flashTimer=setTimeout(flash,200);
  }
 }
 function panelCommand(action,panelId,active){
  const p=s.power;
  if(p&&action==='output'){
   const manual=new Set(p.manualOutputs||[]);
   if(active)manual.add(panelId);else manual.delete(panelId);
   p.manualOutputs=[...manual];
   refresh();return;
  }
  if(!p?.alarmId)return;
  fx.cancel();
  if(action==='reset'&&alarm&&p.armed.has((p.coverTrip||p.tests.find(t=>t.id===p.alarmId))?.panel)){
   tell('Unset the system before resetting.');return;
  }
  if(action==='reset'&&alarm&&findItem(s.board,p.alarmId)?.tamper){
   tell('Refit the cover before resetting.');return;
  }
  if(action==='reset'&&alarm&&findItem(s.board,p.alarmId)?.contactOpen){
   tell('Restore the magnetic contact before resetting.');return;
  }
  if(action==='reset'&&p.operated){
   // An operated call point is still an active input. Re-latch after reset.
   p.alarmId=null;consoles.sync();p.alarmId=p.operated;p.silenced=false;
   consoles.sync();refresh();tell('Restore the call point with its key first');return;
  }
  p.silenced=action==='silence';
  if(action==='reset'){stimuli?.clear();clearLights();p.coverTrip=null;p.alarmId=null;s.selected=hand??p.faults[p.index]?.id}
  consoles.sync();refresh();
 }
 function currentPanel(){
  const p=s.power,issue=p.faults[p.index];
  const target=p.coverTrip||p.tests.find(t=>t.id===p.alarmId);
  const area=p.zones.find(z=>z.zone===issue?.zone&&(z.id===issue?.id||z.devices.includes(issue?.id)));
  const focus=selected()?.type==='panel'?s.selected:p.keypads?.[s.selected]??p.tests[p.test]?.panel;
  return findItem(s.board,target?.panel??area?.id??focus)||s.board.objects.find(o=>o.type==='panel');
 }
 function liveAction(k){
  const p=s.power;
  if(p.booting&&k!=='show-panel')return;
  const issue=p.faults[p.index];
  if(k==='controls')return consoles.open(findItem(s.board,hand)||currentPanel());
  if(k==='hand'&&hand){hand=null;s.view=centre();refresh();return}
  if(alarm&&k==='show-panel'){hand=null;return focusPart(currentPanel())}
  if(k==='show-panel'||k==='hand'||k==='operate')return usePanel(currentPanel(),null,k==='hand');
  if(k==='stimulus')return stimuli?.open();
  if(k==='sensor-cover')return sensorCover(p.tests[p.test]?.id);
  if(k==='refit-sensor')return sensorCover(p.coverTrip?.id??issue?.id);
  if(k==='restore-call')return showTests(p.operated);
  if(k==='test'){
   // A remote test from the tray should return to the same keypad or
   // fascia after the test animation. Do not dismiss a running walk test.
   const target=p.tests[p.test];
   if(hand&&target&&target.panel!==hand)usePanel(findItem(s.board,target.panel));
   return alarm?testDevice(p.test):showTests(target?.id);
  }
  hand=null;
  if(k==='repair')return powerOff(issue);
  if(k==='next-fault'){p.index=(p.index+1)%p.faults.length;s.selected=p.faults[p.index].id;s.view=centre()}
  if(k==='locate'){
   s.selected=p.alarmId??issue?.id;
   s.view=centre();refresh();return zoomSelection();
  }
  refresh();
 }

 for(const button of [el('reset'),el('lock'),el('minus'),el('plus'),el('zoom'),placeButton,$('.pflens [data-lens-close]')])fastTap(button);
 const hints={
  fit:'Move the preview, turn the box, then tap Place.',
  cable:'Drag from a blue entry to another. Tap the board to add bends.',
  clip:'Tap a straight section of cable to fit a clip.',
  wire:`Select a cable, strip both ends${alarm?', hold to twist the required pairs':''} and drag each tip to a screw.`,
  orbit:'Drag to spin. Lock the angle to slide. Pinch to zoom.'
 };
 wrap.addEventListener('click',e=>{
  const k=e.target.closest('[data-free]')?.dataset.free;
  if(!k)return;
  clearTimeout(pendingTap);previousTap=null;
  if(k==='close')return leave('menu');
  if(k==='docs')return options.showModal();
  if(k==='shut')return options.close();
  if(k==='example'||k==='quick')return leave(k);
  if(k==='lock'){
   tasks.stop();
   return gestures.toggleLock(owner);
  }
  if(k==='grid'){
   s.grid=!s.grid;s.route?.setGrid(s.grid);if(s.preview)s.preview=placement();refresh();return;
  }
  if(k==='cancel-box')return menu.close();
  tasks.stop();
  if(k==='minus'||k==='plus'){const factor=k==='plus'?1.28:1/1.28;if(!consoles?.zoomBy(factor))gestures.zoomBy(factor);return draw()}
  if(k==='reset'){hand=null;s.view=centre();bankIndex=0;return refresh()}
  if(s.animation)return;
  const o=selected(),r=selectedRun(),b=s.board;
  if(k==='zones'||k==='program')return programming();
  if(k==='power')return s.power?powerOff():powerOn();
  if(s.power&&k!=='zoom')return liveAction(k);
  if(k==='path')return showPath(wrap,guidance());
  if(k==='path-close')return $('.pfpath')?.close();
  if(k==='guide-cable'||k.startsWith('show-core-')){
   $('.pfpath')?.close();
   const h=guidance().ends.get(k.slice(10));
   resetDraft();s.view=centre();tell('');
   if(k==='guide-cable'){
    s.tool='cable';s.selected=null;return refresh();
   }
   if(!h)return refresh();
   s.tool='wire';activeCable=h.run;s.selected=h.stripped?h.owner:h.run;
   draw();
   if(h.stripped){
    chosen=[...geo.loose,...geo.landed].find(c=>c.id===h.id&&h.status!=='correct'&&h.status!=='pending');
    bankIndex=Math.max(0,banks(h.owner).findIndex(set=>set.some(p=>p.id===h.pin)));
   }
   update();draw();return zoomSelection();
  }
  if(k==='zoom'||k==='zoom-item'){tell('');return eol?focusPart(o):zoomSelection()}
  if(k==='head'&&o?.type==='smoke'){
   if(bare(o))commit(fitHead(b,o.id,o.sensor||'smoke',kit));
   else record(o,{head:false,open:false});
   return animate('head',o.id);
  }
  if(k==='eol'){
   if(eol){eol=null;tell('');return refresh()}
   const targets=eolTargets(b);
   const device=targets.find(t=>t.id===(chosen?.owner??o?.id))||
    (run()&&targets.findLast(t=>touches(run(),t.id)))||targets.at(-1);
   if(!device)return;
   resetDraft();drawer.expand();return focusEol(device);
  }
  if(k==='all-eol'&&eol){
   s.view=centre();eol.first=null;refresh();return tell('Tap a base, call point or sounder');
  }
  if(k==='remove-eol'&&eol&&o?.eol){
   record(o,{eol:null});eol=null;refresh();return tell('End of line removed');
  }
  if(k==='front')s.view.yaw=s.view.pitch=0;
  if(k==='empty'){
   options.close();activeCable=null;
   commit({...freshBoard(),size:b.size,landscape:b.landscape});
   s.selected=null;resetDraft();s.view=centre();s.tool='fit';
  }
  if(k==='hints'){s.hints=!s.hints;tell(s.hints&&!['wire','cable'].includes(s.tool)?hints[s.tool]:'')}
  if(Object.hasOwn(hints,k)){
   resetDraft();s.tool=k;
   if(k!=='orbit')s.view.pitch=s.view.yaw=0;
   if(k==='wire'&&findItem(b,s.view.focusLock))return focusPart(findItem(b,s.view.focusLock));
   if(k==='wire'&&!run())s.selected=r?.id;
   if(k==='fit'&&!o)s.selected=null;
   tell(s.hints&&!['wire','cable'].includes(k)?hints[k]:'');
  }
  if(k==='smaller'||k==='bigger')resize({size:b.size+(k==='bigger'?.25:-.25)});
  if(k==='cancel')resetDraft();
  if((k==='end-a'||k==='end-b')&&r){
   const part=endpoint(r,k.at(-1));
   if(part.id!==(chosen?.owner??o?.id))bankIndex=0;
   chosen=null;s.selected=part.id;activeCable=r.id;focusOutput(part,r);
   // Wait for the palette to take up space before measuring the canvas.
   tell('');update();draw();return zoomSelection();
  }
  if(k.startsWith('loosen-')){
   const core=geo.landed.find(c=>c.id===k.slice(7));
   if(core){chosen={...core,inspect:true};s.selected=core.owner;activeCable=core.run;tell(core.label+' · Fitted')}
  }
  if(k==='disconnect'&&chosen?.label!=null&&chosen.owner===o?.id&&chosen.run===r?.id){
   if(commit(releaseCore(b,chosen))){tell(chosen.label+' disconnected');chosen=null}
  }
  if(k.startsWith('tip-')){
   chosen=geo.loose.find(c=>c.id===k.slice(4));
   if(chosen){s.selected=chosen.owner;activeCable=chosen.run}
  }
  if(k==='undo'||k==='redo'){
   if(k==='undo'&&eol?.first){eol.first=null;tell('');return refresh()}
   if(s.route){if(!s.route.undo())resetDraft()}
   else if(s.preview)resetDraft();
   else{
    const [pool,other]=k==='undo'?[history,redo]:[redo,history];
    if(pool.length){
     other.push(b);s.board=pool.pop();resetDraft();tell('');
     if(b.size!==s.board.size||b.landscape!==s.board.landscape)s.view=centre();
     if(s.tool!=='wire'||!selected()&&!run())s.selected=null;
     save();
    }
   }
  }
  if(k==='pick-box')return openBoxes();
  if(k.startsWith('box-')){
   menu.close();
   box=k.slice(4);
   if(s.preview?.type==='box')s.preview={...s.preview,box};
   else pick('box');
   refresh();
   el('pick-box').focus({preventScroll:true});
   return;
  }
  if(k==='pick-beacon'&&!s.preview&&bare(o)){
   if(kit.gent)return fitStrobe(o);
   return tell(o.beacon?'Base fitted · Choose a smoke or heat head':'Lift off the standard base before fitting a beacon base');
  }
  if(['pick-smoke','pick-heat'].includes(k)&&!s.preview&&bare(o)){
   const sensor=k==='pick-heat'?'heat':'smoke';
   if(commit(fitHead(b,o.id,sensor,kit)))return animate('head',o.id);
  }
  if(k.startsWith('pick-'))pick(k.slice(5));
  if(k==='turn'){
   s.preview={...(s.preview||o)};turn=s.preview.turn=(s.preview.turn+1)%4;
  }
  if(k==='place'&&s.preview)return place();
  if(k==='cover'&&o){record(o,{open:!o.open});return animate('cover',o.id)}
  if(k==='lift'&&o&&commit(liftDevice(b,o.id)))tell('Back box and cables kept');
  if(k==='delete'){
   if(o)commit(removeFitting(b,o.id));
   else if(run())commit({...b,runs:b.runs.filter(p=>p!==r)});
   s.selected=null;resetDraft();
  }
  if(k.startsWith('cores-'))cores=Number(k.slice(6));
  if(k==='back')s.route.undo();
  if(k==='strip'&&r){
   resetDraft();s.selected=r.id;
   return animate('strip',r.id,()=>finishStrip(r.id),b.runs.indexOf(r));
  }
  if(k==='release'&&s.tool==='wire'&&r){
   // The two ends share one run. Only release the clamps in view.
   const id=chosen?.owner??o?.id,side=endSide(r,id);
   if(side==null)return;
   const ends=Object.fromEntries(Object.entries(r.ends).filter(([key])=>!key.startsWith(side+':')));
   if(Object.keys(ends).length===Object.keys(r.ends).length)return;
   resetDraft();s.selected=id;commit(changeRun(b,r.id,{ends}));
  }
  if(k==='tidy-run'&&s.tool==='cable'&&run()&&!s.route){
   const next=tidyRun(b,run().id,s.grid);
   if(!next)return tell('No clear route keeping all clips');
   if(next===b)return tell('Cable already tidy');
   tell('Cable tidied');commit(next);
  }
  refresh();
 });
 const watcher=new ResizeObserver(()=>{positionBoxes();draw()});
 watcher.observe(canvas);
 draw();
 if(geo&&!s.board.objects.length)pick('panel',[0,-dims(s.board).height*.23]);
 refresh();
 return ()=>{
  disposed=true;consoles?.dispose();clearTimeout(bootTimer);clearLights();clearTimeout(flashTimer);clearTimeout(notice);cancelAnimationFrame(busyFrame);watcher.disconnect();shelfObserver.disconnect();
  clearTimeout(pendingTap);deviceMenu?.dispose();stimuli?.dispose();twister?.dispose();lens.dispose();drawer.dispose();gestures.dispose();tasks.dispose();fx.dispose();scene.dispose();surface();wrap.remove();
 };
}
