import {boardControls,dragPans,isWood,panDelta} from './lab-surface.mjs';
import {circuit,addr,deviceLabels,detectors,names,colours} from './lab-intruder-circuit.mjs';
import {makeSecurityScene} from './lab-security-scene.mjs';
import {actionLabel} from './lab-intruder-devices.mjs';
import {panelChooser} from './lab-chooser.mjs';
import {coverMotion} from './lab-cover.mjs';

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
const camera=stage=>({dx:0,dy:0,zoom:1,pitch:stage==='setup'?.37:stage==='wire'?.19:.23,yaw:stage==='setup'?-.12:0});

export function mountIntruder(root,kit,family){
 let z=circuit(kit),selected=0,overview=false,inspection='',hint=-1,feedback=null;
 let view=camera('setup'),geo,frame,animation,gesture,disposed=false;
 let lidOpen=0,lidPhase='setup';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const zone=i=>'Zone '+addr(kit,i);
 const deviceName=i=>i===2?'Keypad':zone(i)+(z.devices[i]?' · '+names[z.devices[i]]:'');
 const radio=i=>!kit.pins[i].length;
 const key=actionLabel(kit.id);
 root.innerHTML=`<section class="wirelab ilab" aria-label="Intruder Wiring Lab">
  <header class="lhead"><a href="#home" aria-label="Back to FINDR">${svg('mark')}FINDR</a><b>Wiring Lab</b>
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
      <div class="icabinet">${button('lid','Remove cover')}${button('panel','Panel view')}</div>
      <div class="lcamera">${tool('minus','Zoom out')}${tool('plus','Zoom in')}${tool('fit','Fit view')}</div>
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
   <p>Pick a detector for each position. Use the labelled screw terminals in the close-up. Tap one end then the other, or drag a lead across. Select any conductor in the list for a hint.</p>
   <p>The PIR senses infrared movement. The DT exercise checks infrared and microwave together. Complete the walk test, then open and refit both covers.</p>
   <p>Isolated practice only. Cabinet detail, detector connections, keypad backplates, cable colours and test displays are illustrative. Resistors and device addresses are preset. Power installation and commissioning are outside this exercise.</p>
   <a href="#wiring-lab/${kit.id}/drawings">Drawings and emulator controls →</a>
  </dialog>
  <dialog class="lref irebuild"><h3>Clear this circuit?</h3><p>This removes both detectors and all your connections.</p><header>${button('cancel','Keep going')}${button('confirm','Clear board','lgo')}</header></dialog>
 </section>`;
 const $=s=>root.querySelector(s),wrap=$('.ilab'),stage=$('.lstage'),targets=$('.ltargets');
 const scene=makeSecurityScene($('canvas'),kit);
 const releaseBoard=boardControls(wrap);
 const lidButton=$('[data-sec=lid]'),panelButton=$('[data-sec=panel]');
 // Free inspection is independent of the scored tamper exercise. A
 // detector stays open while looking at its neighbour or the cabinet.
 const lid=coverMotion(value=>{
  lidOpen=value;
  cabinetControls();
  draw();
 });
 const detectorOpen=[0,0];
 const covers=detectorOpen.map((_,i)=>coverMotion(value=>{
  detectorOpen[i]=value;
  cabinetControls();
  draw();
 }));
 const coverIndex=()=>z.stage==='setup'&&!inspection&&z.devices[selected]?selected:-1;
 function seatCover(i){
  if(covers[i].open||detectorOpen[i])covers[i].set(false);
 }
 function cabinetControls(){
  const detail=inspection==='panel';
  const i=coverIndex(),active=covers[i]||lid;
  const amount=i<0?lidOpen:detectorOpen[i];
  const action=active.open?'Refit':'Remove';
  lidButton.hidden=!(detail||overview||z.stage==='setup'||(z.stage==='wire'&&radio(z.leg)));
  lidButton.textContent=action+(i<0?'':' '+names[z.devices[i]])+' cover';
  lidButton.title=action+' cover · '+(i<0?kit.name:deviceName(i));
  panelButton.textContent=detail?(overview?'Full circuit':z.stage==='setup'?'All devices':'Back'):'Panel view';
  wrap.dataset.coverTarget=i<0?'panel':'slot'+i;
  wrap.dataset.lid=amount===Number(active.open)?(active.open?'open':'closed'):(active.open?'opening':'closing');
 }
 function draw(){
  if(disposed)return;
  geo=scene.render({z,view,overview,inspection,animation,lidOpen,detectorOpen});
  if(!geo)return;
  if(!isWood(wrap)&&Math.cos(view.yaw)*Math.cos(view.pitch)<.1){
   geo.ports=[];geo.spares=[];geo.targets=[];geo.anchors=[];
  }
  const {scale}=geo,active=document.activeElement?.dataset.port;
  const ports=geo.ports.map(({side,i,x,y})=>{
   const pins=kit.pins[z.leg];
   const same=k=>side==='p'?pins[k]===pins[i]:k===i;
   const id=side+i,sel=z.first?.side===side&&same(z.first.i),done=z.links[z.leg].some(same);
   const tag=side==='p'?'Panel '+kit.pins[z.leg][i].label:names[z.devices[z.leg]]+' '+deviceLabels(kit,z.leg)[i];
   const r=clamp(scale*5,10,25),lit=sel||same(hint);
   return '<button type="button" aria-label="'+tag+'" data-port="'+id+'" class="lpin '+(lit?'lhot':'')+'" style="'+pos(x,y,r*2,r*2)+'--lc:'+(sel?'#ffdc36':lit?colours[hint]:done?colours[i]:'#ffffffa3')+'"></button>';
  }).join('');
  const items=geo.targets.map(({i,x,y,tag,size})=>{
   const setup=z.stage==='setup',empty=!z.devices[i],walk=z.stage==='walk';
   const clickable=i<2&&(setup||(!overview&&(walk||z.stage==='tamper'&&(z.open===null||z.open===i))));
   const done=walk?z.walked.has(i):z.checked.has(i);
   const desc=i===2?'Keypad':deviceName(i);
   const id=(setup?'slot':'test')+i;
   const style=pos(x,y,67*size,104*size);
   const tagStyle='left:'+tag.x+'px;top:'+tag.y+'px';
   const choice=setup&&i===selected;
   const tone=z.open===i?'lfault':done?'lok':choice?'ichoice':'';
   const title=(setup?'Select ':walk?'Walk past ':z.open===i?'Refit ':'Open ')+desc;
   const overlay=clickable?button(id,empty?svg('plus'):'','itarget'+(choice?' iselected':'')+(empty?' iempty':''),false,'aria-label="'+title+'" style="'+style+'"'):'';
   return overlay+'<span class="ltag '+tone+'" style="'+tagStyle+'">'+(done?'✓ ':'')+desc+(radio(i)?' · RF':'')+'</span>';
  }).join('');
  const anchors=geo.anchors.map(({action,x,y,r})=>button(action,'','ianchor',false,
    'style="'+pos(x,y,Math.max(30,2*r),Math.max(30,2*r))+'" aria-label="'+(action==='next'?'Press '+key:'Pair '+deviceName(z.leg))+'"')).join('');
  targets.innerHTML=ports+items+anchors;
  if(active)targets.querySelector('[data-port="'+active+'"]')?.focus({preventScroll:true});
 }
 function update(){
  const {leg,stage:s,links}=z;
  const setup=s==='setup',wiring=s==='wire',wireless=radio(leg);
  const phase=setup?'setup':wiring?'wire':'test';
  const k=setup?0:wiring?(leg===2?2:1):3;
  const heading=wiring?(wireless?'Pair ':'Wire ')+deviceName(leg):
   {ready:'Start the walk test',walk:'Walk test',tamper:'Cover tamper test',pass:'Circuit complete'}[s];
  wrap.dataset.step=s;
  $('.lsteps').innerHTML=setup?panelChooser:'<div><small class="llabel">'+kit.name.toUpperCase()+'</small><h1>'+heading+'</h1></div><div class="lpath">'+
   ['Devices','Zones','Keypad','Test'].map((t,i)=>'<span class="'+(k===i?'lcurrent':k>i?'ldone':'')+'"><i>'+(k>i?svg('tick'):i+1)+'</i>'+t+'</span>').join('')+'</div>';
  const tray=$('.itray');
  tray.hidden=!setup;
  tray.innerHTML=setup?detectors.map(t=>button('add-'+t.id,'<img src="./lab-'+t.id+'.webp" alt=""><span><b>'+t.label+'</b><small>'+t.detail+'</small></span>'+svg('plus'),'ipick',false,pressed(z.devices[selected]===t.id))).join(''):'';
  const row=(title,n)=>'<div class="ltitle"><span class="llabel">'+title+'</span><b>'+n+'</b></div>';
  const msg=(t,d='',cls='')=>'<div class="lmessage '+cls+'" role="status"><b>'+t+'</b>'+(d?'<span>'+d+'</span>':'')+'</div>';
  const next=(t,off=false)=>button('next',t+svg('next'),'lgo',off);
  let body='',foot=setup?'':button('back',svg('back')+' Back');
  if(setup){
   const n=z.devices.slice(0,2).filter(Boolean).length;
   body=row('Fit to '+zone(selected),n+' / 2')+'<div class="islots">'+[0,1].map(i=>
    button('slot'+i,zone(i)+' · '+(names[z.devices[i]]||'Empty'),'lsub',false,pressed(i===selected))).join('')+'</div>'+
    msg('Two detectors and a keypad','Choose a PIR or DT for each zone. Select a fitted detector to swap it.')+next('Start wiring',n<2);
   foot='<b class="llabel">'+kit.name+'</b><div class="ipoints" role="group" aria-label="Detector position">Point'+
    button('point-prev',svg('minus'),'lsq',selected===0,'aria-label="Previous detector position"')+
    '<output aria-label="Selected position">'+(selected+1)+'</output>'+
    button('point-next',svg('plus'),'lsq',selected===1,'aria-label="Next detector position"')+'</div>'+
    button('clear','Clear','lsub',!n,'title="Clear detectors"')+
    '<a class="lsub" href="#wiring-lab/'+kit.id+'/drawings">References</a>';
  }else if(wiring){
   const pins=kit.pins[leg],here=links[leg],done=z.wired(leg);
   if(wireless){
    body=row('Radio link',done?'Paired':'Waiting')+
     msg(done?'Device enrolled':leg===1?'Wireless second detector':'RF-RKP remote keypad',
      done?'The panel has learnt this device.':'The Quantum 70 has one wired input. Tap the highlighted device to enrol it by radio.',done?'lok':'')+
     (done?next(leg===1?'Pair keypad':'Fit covers & test'):button('enrol','Pair device','lgo'));
   }else{
    const labels=deviceLabels(kit,leg);
    body=row('Panel → '+names[z.devices[leg]],here.length+' / '+pins.length)+
     '<div class="iwires">'+pins.map(({label},i)=>button('hint'+i,
      '<i style="--wire:'+colours[i]+'"></i>'+label+' → '+labels[i]+(here.includes(i)?svg('tick'):''),
      'lsub',false,pressed(hint===i))).join('')+'</div>'+
     (overview?msg('Your circuit so far','Return to the terminals to continue.'):
      feedback?msg(feedback.text,'',feedback.ok===true?'lok':feedback.ok===false?'lbad':''):
      msg(done?'Connections complete':hint>=0?'Join the highlighted screws':'Tap or drag between screws',done?'':'Select a lead above for a hint.'))+
     (overview?button('overview','Return to terminals','lgo'):next(leg===2?'Fit covers & test':leg===1?'Connect keypad':'Next detector',!done));
   }
   foot+=button('undo',svg('undo')+'Undo','lsub',!here.length&&!z.first);
   if(!wireless&&!overview)foot+=button('overview','Full circuit');
  }else{
   const walk=s==='walk',end=s==='pass',n=walk?z.walked.size:z.checked.size;
   const start=s==='ready';
   const display=start?'Keypad online':end?'Both zones passed':z.open!==null?kit.nc?'Tamper loop open':zone(z.open)+' · Tamper':
     walk&&z.last!==null?zone(z.last)+' · Movement':walk?'Walk test active':'Tamper test active';
   body=row('Panel response',start?'Ready':end?'4 / 4':n+' / 2')+
    '<div class="lpanel '+(z.open!==null?'lfault':'lok')+'" role="status"><i></i>'+display+'</div>';
   if(start)body+=msg('Press '+key+' on the keypad','The highlight marks the key that starts this practice test.')+next('Start walk test');
   else if(end)body+=msg('All covers secure','Both detectors responded to movement and both covers were opened and refitted.')+button('again','Repeat tests','lgo');
   else{
    body+='<div class="ilive">'+[0,1].map(i=>{
     const checked=(walk?z.walked:z.checked).has(i);
     return button('test'+i,(checked?svg('tick'):'')+deviceName(i),'lsub',z.open!==null&&i!==z.open);
    }).join('')+'</div>';
    const detail=walk&&z.last!==null?(z.devices[z.last]==='dt'?'Infrared and microwave detected motion.':'Infrared movement detected.'):'';
    body+=msg(walk?n===2?'Both zones responded':'Tap a detector to walk past it':z.open!==null?'Refit the cover on '+zone(z.open):'Tap a detector to open its cover',detail);
    if(walk&&n===2)body+=next('Check tampers');
   }
   foot+=button('overview',overview?'Test view':'Full circuit');
   if(end)foot+='<a class="lsub lpanelgo" href="'+family.route+'">Emulator</a>';
  }
  if(!setup&&s!=='pass')foot+='<span class="lspacer"></span>';
  if(!setup)foot+=button('reset','Restart');
  $('.lside').innerHTML=body;
  $('.lfoot').innerHTML=foot;
  if(phase!==lidPhase){
   lidPhase=phase;
   seatCover(0);seatCover(1);
   lid.set(wiring);
  }else{
   cabinetControls();
   draw();
  }
 }
 function restore(){
  z.clear();hint=-1;feedback=null;overview=false;inspection='';view=camera(z.stage);
 }
 function animate(kind,i){
  if(reduced.matches)return;
  const start=performance.now(),duration=kind==='mount'?310:390;
  const step=time=>{
   if(disposed)return;
   const t=clamp((time-start)/duration,0,1);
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
  pulse.innerHTML='<svg viewBox="0 0 100 110"><path d="M50 22L5 95Q50 110 95 95Z" fill="#ffe45045" stroke="#ffdf50"/>'+
   (z.devices[i]==='dt'?'<path d="M29 43Q50 61 71 43M20 57Q50 79 80 57M13 71Q50 94 87 71" stroke="#65e4ff" stroke-width="3"/>':'')+
   '<g stroke="white" stroke-width="4"><circle cx="50" cy="61" r="3" fill="white"/><path d="M37 78L50 68L60 77M50 68L48 81L37 94M48 81L58 95"/></g></svg>';
  stage.append(pulse);pulse.onanimationend=()=>pulse.remove();
 }
 function connect(side,i){
  feedback=z.pick(side,i);hint=-1;update();
 }
 function handle(action){
  stage.querySelector('.ipulse')?.remove();
  if(action==='docs')return $('dialog').showModal();
  if(action==='close')return $('dialog').close();
  if(action==='lid'){
   const active=covers[coverIndex()]||lid;
   return active.set(!active.open,true);
  }
  if(action==='point-prev')action='slot0';
  if(action==='point-next')action='slot1';
  // Keep the two kit inputs fixed. Clearing a wired setup needs the same
  // confirmation as Restart, since it also removes the connections.
  if(action==='clear')action=z.links.some(leg=>leg.length)?'reset':'confirm';
  if(animation){cancelAnimationFrame(frame);animation=null}
  if(action==='confirm'){z=circuit(kit);selected=0;seatCover(0);seatCover(1);$('.irebuild').close();restore()}
  if(action==='reset')return $('.irebuild').showModal();
  if(action==='cancel')return $('.irebuild').close();
  if(action==='next'&&z.next())restore();
  if(action==='back'){z.back();restore()}
  if(action==='again'){z.repeat();restore()}
  if(action==='enrol')z.enrol();
  if(action==='undo'){z.undo();restore()}
  if(action==='panel'){inspection=inspection?'':'panel';view=camera(z.stage)}
  if(action==='overview'){inspection='';overview=!overview;view=camera(overview?'setup':z.stage);z.clear();hint=-1;feedback=null}
  if(action.startsWith('slot')){selected=Number(action.at(-1));restore()}
  if(action.startsWith('add-')){
   const i=selected,type=action.slice(4);
   if(z.devices[i]!==type)seatCover(i);
   if(z.fit(i,type)){
    if(!z.devices[1-i])selected=1-i;
    restore();animate('mount',i);
   }
  }
  if(action.startsWith('hint')){
   const i=Number(action.at(-1));
   hint=hint===i?-1:i;feedback=null;z.clear();
   if(overview||inspection){inspection='';overview=false;view=camera('wire')}
  }
  if(action.startsWith('test')){
   const i=Number(action.at(-1));
   if(z.test(i)){
    restore();if(z.stage==='walk'){update();movement(i);return}
    animate('cover',i);
   }
  }
  if(action==='fit')view=camera(overview?'setup':z.stage);
  if(action==='plus'||action==='minus')zoom(view.zoom*(action==='plus'?1.28:1/1.28));
  update();
 }
 function click(e){
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.sec)return handle(b.dataset.sec);
  if(b.dataset.port&&e.detail===0)connect(b.dataset.port[0],Number(b.dataset.port[1]));
 }
 const fingers=new Map(),line=$('.ldrag path');
 function zoom(v){
  view.zoom=clamp(v,1,4);
  if(view.zoom===1)view.dx=view.dy=0;
 }
 const pointer=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const span=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
 function near(x,y){
  let best,dist=clamp(geo.scale*6.5,18,40);
  for(const p of [...geo.ports,...geo.spares]){
   const d=Math.hypot(x-p.x,y-p.y);
   if(d<dist){best=p;dist=d}
  }
  return best;
 }
 function spare(){
  const i=z.first?.side==='d'?z.first.i:kit.pins[z.leg].findIndex((_,k)=>!z.links[z.leg].includes(k));
  z.clear();hint=i;
  feedback={ok:false,text:i<0?'Connections complete.':'That screw is outside this run. Try the highlighted pair.'};
  update();
 }
 stage.onpointerdown=e=>{
  if(!geo||e.target.closest('[data-sec]')||e.button!==0)return;
  const [x,y]=pointer(e);
  fingers.set(e.pointerId,[x,y]);stage.setPointerCapture(e.pointerId);
  line.removeAttribute('d');
  gesture=fingers.size>1?{pinch:span(),zoom:view.zoom}:{x,y,v:{...view},from:near(x,y)};
 };
 stage.onpointermove=e=>{
  if(!gesture||!fingers.has(e.pointerId))return;
  const [x,y]=pointer(e);fingers.set(e.pointerId,[x,y]);
  if(gesture.pinch){
   if(fingers.size===2){zoom(gesture.zoom*span()/gesture.pinch);draw()}
   return;
  }
  const {from,v}=gesture,dx=x-gesture.x,dy=y-gesture.y;
  if(!gesture.moved&&Math.hypot(dx,dy)<6)return;
  gesture.moved=true;
  if(from){
   const dest=near(x,y);line.style.stroke=colours[from.i]||'#ffdc36';
   line.setAttribute('d','M'+from.x+' '+from.y+' Q'+(from.x+x)/2+' '+((from.y+y)/2+20)+' '+(dest?.x??x)+' '+(dest?.y??y));return;
  }
  if(dragPans(wrap)){
   const [u,w]=panDelta(wrap,v,dx,dy,geo.scale);
   const max=Math.max(stage.clientWidth,stage.clientHeight)*v.zoom/(geo.scale*2);
   view.dx=clamp(v.dx-u,-max,max);view.dy=clamp(v.dy-w,-max,max);
  }else{
   view.yaw=v.yaw+dx*.008;
   view.pitch=v.pitch-dy*.008;
  }
  draw();
 };
 stage.onpointerup=e=>{
  if(!fingers.delete(e.pointerId)||!gesture)return;
  const g=gesture;if(!fingers.size)gesture=null;
  line.removeAttribute('d');if(g.pinch||!g.from)return;
  if(!g.from.side)return spare();
  if(g.moved){
   const to=near(...pointer(e));if(!to||to===g.from)return;
   if(!to.side)return spare();
   z.clear();feedback=z.pick(g.from.side,g.from.i);
   if(z.first)connect(to.side,to.i);else update();
  }else connect(g.from.side,g.from.i);
 };
 stage.onpointercancel=()=>{gesture=null;line.removeAttribute('d');fingers.clear()};
 stage.onwheel=e=>{e.preventDefault();zoom(view.zoom*(e.deltaY<0?1.13:1/1.13));draw()};
 const resize=new ResizeObserver(draw);
 wrap.addEventListener('boardchange',draw);
 root.addEventListener('click',click);resize.observe(stage);update();
 return ()=>{disposed=true;wrap.removeEventListener('boardchange',draw);releaseBoard();resize.disconnect();cancelAnimationFrame(frame);lid.dispose();for(const cover of covers)cover.dispose();root.removeEventListener('click',click);scene.dispose()};
}
