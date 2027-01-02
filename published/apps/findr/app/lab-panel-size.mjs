// Old board saves use positional socket keys. Adding a row of spare glands
// changes the keys of all later rows, even when a screw did not move.
import {boxNames,dims,fits,obstacles,outlets,sockets} from './lab-free-board.mjs?findr_release=pair-11';
import {freeRoute} from './lab-free-route.mjs';
import {clipSet} from './lab-fixings.mjs';
import {bendLimit} from './lab-draw.mjs';

function mapEntries(old,larger,entries){
 const before=outlets(old),after=outlets(larger);
 for(let side=0;side<4;side++){
  const from=before.filter(p=>p.dir===side),to=after.filter(p=>p.dir===side);
  // Keep the order along each edge. When the new pitch is half a slot
  // out, favour the nearer end of the enclosure to avoid crossing runs.
  const extra=(to.length-from.length)/2;
  from.forEach((p,i)=>entries.set(p.key,to[i+(i<from.length/2?Math.floor(extra):Math.ceil(extra))]));
 }
}

function refitClips(clips,path){
 if(!clips.length)return clips;
 function fit(points){
  const fix=clipSet([path]);
  for(const [i,p] of points.entries()){
   // A projected clip near a previous one can toggle it off.
   if(!fix.toggle(0,p,false)||fix.count!==i+1)return null;
  }
  return fix.clips[0].map((c,i)=>({...clips[i],...c}));
 }
 const original=fit(clips);
 if(original)return original;
 // A shorter lead can swallow several old fixing positions. Spread them
 // along the new cable only if the same number of clips can still fit.
 const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
 const step=lengths.reduce((a,b)=>a+b,0)/clips.length;
 return fit(clips.map((_,i)=>{
  let distance=(i+.5)*step,j=0;
  while(distance>lengths[j])distance-=lengths[j++];
  const [x,y]=path[j],[u,v]=path[j+1],t=distance/lengths[j];
  return {x:x+(u-x)*t,y:y+(v-y)*t};
 }));
}

function reroute(plan,run,a,b){
 const bends=run.path.slice(1,-1).map(p=>[...p]);
 if(bends.length>bendLimit)return null;
 // Move the adjacent elbow onto its new gland axis, keeping the remaining
 // bends. The regular planner checks clearances and both entry directions.
 const route=freeRoute(plan,a);
 if(bends.length){
  bends[0][a.dir%2]=a.dir%2?a.y:a.x;
  bends.at(-1)[b.dir%2]=b.dir%2?b.y:b.x;
  for(const p of bends)route.bend(p);
 }
 const path=route.finish(b)||(bends.length&&freeRoute(plan,a).finish(b));
 if(!path)return null;
 const clips=refitClips(run.clips||[],path);
 return clips&&{...run,a:a.key,b:b.key,path,clips};
}

// Pure and atomic. Pass a panel id for a single retry after moving an
// obstruction. Returning the original object always means nothing changed.
export function upgradePanels(board,dimensions,panelId=null){
 if(!Array.isArray(board?.objects)||!Array.isArray(board.runs)||!Number.isFinite(board.size)||board.size<=0)return board;
 if(!board.objects.some(o=>o?.type==='panel'))return board;
 const {w,h}=dimensions('panel');
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return board;
 if(board.objects.some(o=>!o||![o.x,o.y,o.w,o.h].every(Number.isFinite)||o.w<=0||o.h<=0||
  o.type!=='panel'&&(!Object.hasOwn(boxNames,o.box)||!Number.isInteger(o.turn??0))))return board;
 const entries=new Map(),sheet=dims({...board,size:1});
 let size=board.size;
 const objects=board.objects.map(o=>{
  if(o.type!=='panel'||(panelId!=null&&panelId!==o.id)||!(o.w>0&&o.h>0)||
   o.w>w||o.h>h||o.w===w&&o.h===h)return o;
  const larger={...o,w,h};
  mapEntries(o,larger,entries);
  const required=Math.max((2*Math.abs(o.x)+w+80)/sheet.width,(2*Math.abs(o.y)+h+80)/sheet.height);
  if(required>size)size=Math.ceil(required*4)/4;
  return larger;
 });
 if(!entries.size||!Number.isFinite(size))return board;
 if(new Set(objects.map(o=>o.id)).size!==objects.length)return board;
 const ports=new Map(sockets(board).map(p=>[p.key,p])),used=new Set();
 for(const r of board.runs){
  if(!Array.isArray(r?.path)||r.path.length<2||r.path.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||
   (r.clips!=null&&(!Array.isArray(r.clips)||r.clips.some(c=>!Number.isFinite(c?.x)||!Number.isFinite(c?.y)))))return board;
  for(const key of [r.a,r.b]){
   const old=ports.get(key),[x,y]=key===r.a?r.path[0]:r.path.at(-1);
   if(!old||used.has(key)||Math.hypot(old.x-x,old.y-y)>.001)return board;
   used.add(key);
   const port=entries.get(key);
   if(port){
    // Connected entries need room for a straight approach and the edge inset.
    const required=port.dir%2?(Math.abs(port.x)+30)*2/sheet.width:(Math.abs(port.y)+30)*2/sheet.height;
    if(required>size)size=Math.ceil(required*4)/4;
   }
  }
  if(ports.get(r.a).owner===ports.get(r.b).owner)return board;
 }
 const candidate={...board,objects,size};
 // Unrelated objects and cables never move to make room for a cabinet.
 if(!fits(candidate))return board;
 const plan=obstacles(candidate),runs=[];
 for(const r of board.runs){
  if(!entries.has(r.a)&&!entries.has(r.b)){runs.push(r);continue}
  const next=reroute(plan,r,entries.get(r.a)||ports.get(r.a),entries.get(r.b)||ports.get(r.b));
  if(!next)return board;
  runs.push(next);
 }
 const result={...candidate,runs};
 return fits(result)?result:board;
}
