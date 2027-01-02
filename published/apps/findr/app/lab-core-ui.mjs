import {coreNames} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {seatEnd,undoEnd,assistedPick} from './lab-cores.mjs?findr_release=pair-12';
import {pairId,pointName} from './lab-zone.mjs?findr_release=pair-6';

const at=(x,y)=>'left:'+x+'px;top:'+y+'px;';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const icon='<svg viewBox="0 0 18 18" aria-hidden="true"><rect x="4" y="8" width="10" height="8" rx="2"/><path d="M6 8V5a3 3 0 0 1 6 0v3"/></svg>';
const screwId=p=>p.id??p.run+'-'+p.side+p.i;
export const lens='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5M5 8.5h7M8.5 5v7"/></svg>';

export function busyMark(x,y,r,n,shared=false){
 const label=(shared?'Shared with':'In use by')+' cable '+(n+1);
 return '<span class="lbusy'+(shared?' lshared':'')+'" style="'+at(x,y)+'--r:'+r+'px" role="img" aria-label="'+label+'">'+(shared?'↔':icon)+(n+1)+'</span>';
}
export function usedBy(z,job){
 const busy=new Map();
 z.links.forEach((links,run)=>links.forEach(pair=>pair?.forEach(p=>busy.set(pairId(p),run))));
 for(const [id,p] of job?.ends||[])busy.set(pairId(p),Number(id.split('-')[0]));
 return busy;
}
export function coreControls(stage,s,circuit,geometry,draw,update,message){
 const line=stage.querySelector('.ldrag path');
 const alarm=s.alarm;
 let chosen,hover;
 function closest(candidates,x,y,limit){
  let best;
  for(const q of candidates||[]){
   const d=Math.hypot(x-q.x,y-q.y);
   if(d<limit){best=q;limit=d}
  }
  return best;
 }
 function reset(){
  s.coreDrag=null;chosen=null;
  hover?.classList.remove('lcapture');hover=null;
  line.removeAttribute('d');line.removeAttribute('style');line.classList.remove('lflex');
 }
 function clear(){if(chosen||s.coreDrag)reset()}
 function html(){
  const g=geometry();
  if(!s.wood||s.animation||!g.facing||!g.allPorts?.length){clear();return ''}
  const pins=g.allPorts.map(p=>{
   const d=clamp(p.r*2,4,40),label=alarm?'Terminal '+(p.i+1):pointName(p.p,s.kit,circuit().mcp);
   return '<span class="lscrew" data-screw="'+screwId(p)+'" aria-label="'+label+'" style="'+at(p.x,p.y)+'width:'+d+'px;height:'+d+'px"></span>';
  }).join('');
  const ends=g.loose.map(c=>{
   [c.x,c.y]=g.project(c.tip);
   const d=clamp(g.scale*(alarm?5:6),5,17);
   const title=(alarm?coreNames[c.line]:c.line?'Blue':'Brown')+' core · cable '+(c.run+1)+(c.side?' end':' start');
   return '<button type="button" class="lcore'+(chosen?.id===c.id?' lon':'')+'" data-core="'+c.id+'" aria-label="'+title+'" style="'+at(c.x,c.y)+'--core:'+c.color+';width:'+d+'px;height:'+d+'px"></button>';
  }).join('');
  if(!g.loose.some(c=>c.id===chosen?.id))clear();
  return pins+ends;
 }
 function begin(e,x,y){
  const g=geometry();
  if(!s.wood||s.animation||!g.facing||!g.allPorts?.length)return;
  const target=e.target.closest('[data-core]')?.dataset.core;
  const tip=closest(g.loose,x,y,target?22:13);
  const pin=closest(g.allPorts,x,y,20);
  if(tip&&(target||!pin||Math.hypot(tip.x-x,tip.y-y)<Math.hypot(pin.x-x,pin.y-y)))return {core:tip};
  if(chosen&&pin)return {core:chosen,drop:pin};
  clear();
 }
 function drag(g,x,y){
  if(!g.core)return false;
  const c=g.core;
  if(!s.coreDrag){chosen=s.coreDrag=c;draw()}
  const geo=geometry();
  const [u,v]=geo.project(c.origin);
  const pin=closest(geo.allPorts,x,y,19);
  const a=pin?.x??x,b=pin?.y??y;
  const sag=clamp(Math.hypot(a-u,b-v)*.38,10,65);
  line.classList.add('lflex');line.style.stroke=c.color;
  line.style.strokeWidth=clamp(geo.scale*(alarm?2.1:3),3,11)+'px';
  line.setAttribute('d','M'+u+' '+v+' C'+u+' '+(v+sag)+' '+(a-12)+' '+(b+sag)+' '+a+' '+b);
  hover?.classList.remove('lcapture');
  hover=pin&&stage.querySelector('[data-screw="'+screwId(pin)+'"]');
  hover?.classList.add('lcapture');
  return true;
 }
 function finish(g,x,y){
  if(!g.core)return false;
  if(!g.moved&&!g.drop){
   chosen=chosen?.id===g.core.id?null:g.core;
   draw();return true;
  }
  const geo=geometry(),c=g.core;
  const p=g.drop||closest(geo.allPorts,x,y,22);
  reset();
  if(!p){draw();return true}
  const same=alarm&&p.side==='p'&&geo.allPorts.find(q=>q.run===c.run&&q.side==='p'&&q.x===p.x&&q.y===p.y);
  const device=alarm&&s.job.board.legs[c.run]?.device;
  if(alarm&&s.twistNeeded?.(device,c.line)){
   s.selectedRun=c.run;message(preparePair());update();return true;
  }
  const result=seatEnd(s,circuit(),c,same||p);
  message(result);
  update();return true;
 }
 function cancel(g){if(g.core){reset();draw()}}
 function undo(){
  if(!s.wood||!s.job)return false;
  clear();
  if(!undoEnd(s,circuit()))return false;
  message(null);update();return true;
 }
 function preparePair(){
  const z=circuit();
  if(z.devices?.[z.leg]==='contact')return {ok:false,title:'Twist the signal pair',text:'Hold to twist yellow with blue.'};
  return {ok:false,title:'Twist both pairs',text:'Hold to twist red with black and yellow with blue.'};
 }
 function pick(leg,p){
  const z=circuit();
  // A shared panel COM is ambiguous until the device end is known.
  const device=p.side==='d'?p:z.first?.side==='d'?z.first:null;
  if(alarm&&device&&s.twistNeeded?.(leg,device.i)){
   z.clear();return preparePair();
  }
  return assistedPick(s,z,leg,p);
 }
 return {html,begin,drag,finish,cancel,undo,clear,pick};
}

// A single two-finger-width control that also works with a mouse or
// Space/Enter. Keep capture on a stable node outside re-rendered markers.
export function twistControl(host,commit,preview=()=>{}){
 const button=document.createElement('button');
 button.type='button';button.className='ltwist';button.hidden=true;
 button.setAttribute('aria-label','Hold to twist both pairs, red with black and yellow with blue');
 button.innerHTML='<svg viewBox="0 0 54 32" aria-hidden="true"><path stroke="#ff5256"/><path stroke="#8793a7"/><path stroke="#ffcf36"/><path stroke="#35afff"/></svg><span>Hold to twist</span>';
 const strands=button.querySelectorAll('path'),label=button.lastChild;
 let target=null,press,frame,reset,last;
 function paint(value){
  button.style.setProperty('--prepared',Math.round(100*value)+'%');
  for(const [i,wire] of strands.entries()){
   let d='';
   for(let x=1;x<=53;x++){
    const angle=Math.min(x,48*value)*Math.PI/8;
    const y=(i<2?8:24)+(i%2?1:-1)*(x>48?3.7+(x-48)*.4:3.7)*Math.cos(angle);
    d+=(x===1?'M':'L')+x+' '+y.toFixed(1);
   }
   wire.setAttribute('d',d);
  }
 }
 function stop(success=false){
  if(!press)return;
  const {key}=press;press=null;
  cancelAnimationFrame(frame);
  button.classList.remove('ltwisting');
  if(!success){
   preview(key,0);paint(0);
   label.textContent='Keep holding';
   reset=setTimeout(()=>{label.textContent='Hold to twist'},850);
   return;
  }
  paint(1);label.textContent='Pairs ready';
  commit(key);
 }
 function tick(){
  if(!press)return;
  const amount=Math.min(1,(performance.now()-press.start)/1150);
  if(amount>=1)return stop(true);
  const step=Math.floor(amount*20)/20;
  if(step!==last){
   last=step;paint(step);preview(press.key,step);
  }
  frame=requestAnimationFrame(tick);
 }
 function down(e){
  if(press||button.hidden||target==null||e.repeat)return;
  if(e.type==='pointerdown'){
   if(!e.isPrimary||e.button!==0)return;
   button.setPointerCapture(e.pointerId);
  }else if(![' ','Enter'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();clearTimeout(reset);
  press={key:target,pointer:e.pointerId??e.key,start:performance.now()};
  button.classList.add('ltwisting');label.textContent='Twisting…';last=-1;tick();
 }
 function end(e){
  if(!press||press.pointer!==(e.pointerId??e.key))return;
  e.preventDefault();e.stopPropagation();
  stop(['pointerup','keyup'].includes(e.type)&&performance.now()-press.start>=1150);
 }
 const cancel=()=>stop();
 // Finishing hides the button under the finger. Suppress the delayed
 // compatibility tap so it cannot open the panel or select a core below.
 button.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 button.onpointerdown=button.onkeydown=down;
 button.onpointercancel=button.onlostpointercapture=button.onpointerup=button.onkeyup=end;
 button.oncontextmenu=button.onselectstart=button.ondragstart=button.onclick=e=>{e.preventDefault();e.stopPropagation()};
 button.onblur=cancel;
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 host.append(button);
 function show(key,passive=false){
  button.setAttribute('aria-label',passive?'Hold to twist yellow with blue':'Hold to twist both pairs, red with black and yellow with blue');
  for(const [i,wire] of strands.entries()){
   wire.style.display=passive&&i<2?'none':'';
   wire.style.transform=passive?'translateY(-8px)':'';
  }
  if(target===key)return;
  cancel();clearTimeout(reset);target=key;
  button.hidden=key==null;
  button.toggleAttribute('data-twist',key!=null);
  if(key!=null){paint(0);label.textContent='Hold to twist'}
 }
 function dispose(){
  press=null;cancelAnimationFrame(frame);clearTimeout(reset);button.remove();
  window.removeEventListener('blur',cancel);
  document.removeEventListener('visibilitychange',cancel);
 }
 return {show,dispose};
}
