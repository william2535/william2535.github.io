import {seatEnd,undoEnd,assistedPick} from './lab-cores.mjs';
import {pairId,pointName} from './lab-zone.mjs';

const at=(x,y)=>'left:'+x+'px;top:'+y+'px;';
const names=['Red','Black','Yellow','Green','Blue','White'];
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
   const title=(alarm?names[c.line]:c.line?'Blue':'Brown')+' core · cable '+(c.run+1)+(c.side?' end':' start');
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
 const pick=(leg,p)=>assistedPick(s,circuit(),leg,p);
 return {html,begin,drag,finish,cancel,undo,clear,pick};
}
