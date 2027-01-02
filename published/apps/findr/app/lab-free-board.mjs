import {portsFor} from './lab-galv.mjs';
import {freeRoute} from './lab-free-route.mjs';
import {clipSet} from './lab-fixings.mjs';
import {names as intruderNames,detectors} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {gridStep} from './lab-surface.mjs';

export const boxNames={stop:'Stop end',through:'Through',u:'U box',tee:'T box',corner:'Corner'};
export const names={panel:'Panel',box:'Box',smoke:'Smoke',mcp:'Call point',...intruderNames};
export const inputDetector=o=>detectors.some(d=>d.id===o?.type);
export const direction=[[0,-1],[1,0],[0,1],[-1,0]];
export const dims=({size,landscape})=>{
 const width=Math.round(360*size)*2,height=Math.round(480*size)*2;
 return landscape?{width:height,height:width}:{width,height};
};
export const freshBoard=()=>({size:1,landscape:false,objects:[],runs:[],serial:0});
export const findItem=(b,id)=>b.objects.find(o=>o.id===id);
export const findRun=(b,id)=>b.runs.find(o=>o.id===id);
export const sockets=b=>b.objects.flatMap(outlets);
export const used=(b,key)=>b.runs.some(r=>r.a===key||r.b===key);
export const touches=(r,id)=>[r.a,r.b].some(k=>k.startsWith(id+':'));
export function outlets(o){
 const panel=o.type==='panel';
 const ports=panel?direction.flatMap((_,dir)=>{
  const n=Math.max(1,Math.floor(((dir%2?o.h:o.w)-15)/40));
  return Array.from({length:n},(_,i)=>({dir,offset:(i-(n-1)/2)*40}));
 }):portsFor(o.box,o.turn);
 return ports.map(({dir,offset},i)=>{
  const [dx,dy]=direction[dir],r=panel?(dir%2?o.w:o.h)/2+26:61;
  return {key:o.id+':'+i,owner:o.id,dir,x:o.x+dx*r+(dy?offset:0),y:o.y+dy*r+(dx?offset:0)};
 });
}
export function obstacles(b){
 return {...dims(b),glands:sockets(b),devices:b.objects.map(o=>({x:o.x,y:o.y,w:o.type==='panel'?o.w:Math.min(108,o.w),h:o.type==='panel'?o.h:Math.min(108,o.h)}))};
}
// Hit the full gland, including its projecting body when zoomed in. Measure
// in screen space so a tilt, spin or change of scale doesn't move the target.
export function pickGland(ports,project,x,y,radius=23){
 let hit,best=radius;
 for(const p of ports){
  const [dx,dy]=direction[p.dir];
  const [a,b]=project([p.x-22*dx,p.y-22*dy,p.z??10]);
  const u=a-p.u,v=b-p.v;
  const t=Math.max(0,Math.min(1,((x-p.u)*u+(y-p.v)*v)/(u*u+v*v||1)));
  const distance=Math.hypot(x-p.u-u*t,y-p.v-v*t);
  if(distance<best){best=distance;hit=p}
 }
 return hit;
}
function bounds(o){
 return o.type==='panel'?{w:o.w/2+28,h:o.h/2+28}:{w:Math.max(o.w/2,62),h:Math.max(o.h/2,62)};
}
function clash(o,path){
 const {w,h}=bounds(o);
 for(let j=1;j<path.length;j++){
  const [x,y]=path[j-1],[u,v]=path[j];
  if(Math.max(x,u)>o.x-w-3&&Math.min(x,u)<o.x+w+3&&Math.max(y,v)>o.y-h-3&&Math.min(y,v)<o.y+h+3)return true;
 }
 return false;
}
export function trouble(b,o){
 const {width,height}=dims(b),{w,h}=bounds(o);
 if(Math.abs(o.x)+w+12>width/2||Math.abs(o.y)+h+12>height/2)return 'Outside board';
 for(const p of b.objects){
  if(p.id===o.id)continue;
  const d=bounds(p);
  if(Math.abs(o.x-p.x)<w+d.w+21&&Math.abs(o.y-p.y)<h+d.h+21)return 'Too close';
 }
 for(const r of b.runs)if(!touches(r,o.id)&&clash(o,r.path))return 'Cable in the way';
 return '';
}
export function fits(b){
 const {width,height}=dims(b);
 return b.objects.every(o=>!trouble(b,o))&&b.runs.every(r=>r.path.every(([x,y])=>Math.abs(x)+10<=width/2&&Math.abs(y)+10<=height/2));
}
// Reserve the straight approach and edge clearance for each exposed gland
// (18 + 12). A box with no entry on one side can still sit close to that edge.
function gridLimits(b,o){
 const {width,height}=dims(b),{w,h}=bounds(o);
 const edge=[height/2-h-12,width/2-w-12,height/2-h-12,width/2-w-12];
 for(const {dir,x,y} of outlets({...o,x:0,y:0})){
  const room=dir%2?width/2-Math.abs(x):height/2-Math.abs(y);
  edge[dir]=Math.min(edge[dir],room-30);
 }
 return edge.map(v=>Math.max(0,Math.floor(v/gridStep)));
}
export function vacant(b,o,[x,y],grid=false){
 if(grid){
  // Search all usable grid intersections, even on a zoomed or enlarged
  // sheet. A spiral with a fixed radius can miss a free row near the edge.
  const [top,right,bottom,left]=gridLimits(b,o);
  let best,nearest=Infinity;
  for(let i=-top;i<=bottom;i++)for(let j=-left;j<=right;j++){
   const u=j*gridStep,v=i*gridStep,d=(u-x)**2+(v-y)**2;
   if(d>=nearest)continue;
   const part={...o,x:u,y:v};
   if(!trouble(b,part)){best=part;nearest=d}
  }
  return best||snapped(b,o,[x,y],0,true);
 }
 for(let ring=0;ring<34;ring++){
  for(let i=0;i<=ring*8;i++){
   const t=ring?i*Math.PI/(ring*4):0;
   const p={...o,x:Math.round((x+Math.cos(t)*ring*20)/10)*10,y:Math.round((y+Math.sin(t)*ring*20)/10)*10};
   if(!trouble(b,p))return p;
  }
 }
 return {...o,x,y};
}
export function snapped(b,o,[x,y],tolerance,grid=false){
 if(grid){
  const [top,right,bottom,left]=gridLimits(b,o);
  const snap=(v,lo,hi)=>Math.max(-lo,Math.min(hi,Math.round(v/gridStep)))*gridStep||0;
  return {...o,x:snap(x,left,right),y:snap(y,top,bottom)};
 }
 const snap=(v,k)=>{
  let value=Math.round(v/5)*5,nearest=tolerance;
  for(const p of b.objects){
   if(p.id===o.id)continue;
   const d=Math.abs(p[k]-v);
   if(d<nearest){value=p[k];nearest=d}
  }
  return value;
 };
 return {...o,x:snap(x,'x'),y:snap(y,'y')};
}
const samePath=(a,b)=>a?.length===b.length&&b.every(([x,y],i)=>a[i][0]===x&&a[i][1]===y);

// Project existing fixings onto the new centreline. Two projections can
// crowd the same bend. Try evenly spaced positions before declining the
// whole edit so a tidy or a move can never silently remove fixings.
function refit(path,clips,grid){
 if(!clips.length)return clips;
 function place(points){
  const fix=clipSet([path]);
  for(const p of points)if(!fix.toggle(0,p,false,grid?gridStep:0,false))return null;
  return fix.clips[0].map((c,i)=>({...clips[i],...c}));
 }
 const projected=place(clips);
 if(projected)return projected;
 const spans=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
 const step=spans.reduce((a,b)=>a+b,0)/clips.length;
 return place(clips.map((_,i)=>{
  let offset=step*(i+.5),j=0;
  while(offset>spans[j])offset-=spans[j++];
  const [x,y]=path[j],[u,v]=path[j+1],t=offset/spans[j];
  return {x:x+(u-x)*t,y:y+(v-y)*t};
 }));
}

// Explicit command only. Never rewrite a saved board merely by opening it.
export function tidyRun(board,runId,grid=false){
 const run=findRun(board,runId);
 if(!run)return null;
 const plan=obstacles(board);
 const a=plan.glands.find(p=>p.key===run.a),b=plan.glands.find(p=>p.key===run.b);
 if(!a||!b||a.owner===b.owner)return null;
 const path=freeRoute(plan,a,grid).finish(b);
 if(!path)return null;
 if(samePath(path,run.path))return board;
 const clips=refit(path,run.clips||[],grid);
 return clips&&changeRun(board,runId,{path,clips});
}

export function mount(b,o,grid=false){
 if(trouble(b,o))return null;
 const old=findItem(b,o.id);
 const next={...b,objects:old?b.objects.map(p=>p===old?o:p):[...b.objects,o],serial:Math.max(b.serial,o.id)};
 if(!old||old.x===o.x&&old.y===o.y&&old.turn===o.turn&&old.box===o.box)return next;
 // Try to retain each original bend. Roll back the entire move if a
 // changed entry would leave the cable disconnected.
 const plan=obstacles(next),prior=obstacles(b);
 const ports=new Map(plan.glands.map(p=>[p.key,p]));
 const oldPorts=new Map(prior.glands.map(p=>[p.key,p]));
 const runs=[];
 for(const r of b.runs){
  if(!touches(r,o.id)){runs.push(r);continue}
  const a=ports.get(r.a),z=ports.get(r.b);
  if(!a||!z)return null;
  const route=freeRoute(plan,a,grid);
  // A previously automatic elbow is not a user waypoint. In particular,
  // retaining both shoulders of a short offset creates a spiral on move.
  const before=oldPorts.get(r.a),after=oldPorts.get(r.b);
  const auto=r.path.length===2||before&&after&&samePath(freeRoute(prior,before,grid).finish(after),r.path);
  // A run may predate switching on the grid. Resnap its old bends on
  // this move, leaving the two gland approaches on their exact axes.
  const bends=auto?[]:r.path.slice(1,-1).map(p=>grid?p.map(v=>Math.round(v/gridStep)*gridStep||0):p.slice());
  if(grid&&bends.length){
   bends[0][a.dir%2]=a.dir%2?a.y:a.x;
   bends.at(-1)[z.dir%2]=z.dir%2?z.y:z.x;
  }
  for(const point of bends)route.bend(point,grid);
  const path=route.finish(z)||freeRoute(plan,a,grid).finish(z);
  if(!path)return null;
  const clips=refit(path,r.clips||[],grid);
  if(!clips)return null;
  runs.push({...r,path,clips});
 }
 return {...next,runs};
}
export function addRun(b,a,z,path,count){
 if(!a||!z||!path||path.length<2||a.owner===z.owner||used(b,a.key)||used(b,z.key))return null;
 const id=b.serial+1;
 return {...b,serial:id,runs:[...b.runs,{id,a:a.key,b:z.key,path,clips:[],stripped:false,count,ends:{}}]};
}
export function changeRun(b,id,patch){
 return {...b,runs:b.runs.map(r=>r.id===id?{...r,...patch}:r)};
}
export function toggleClip(b,id,pos,grid=false){
 const run=findRun(b,id),fix=clipSet([run.path]);
 fix.clips[0]=run.clips;
 return fix.toggle(0,pos,false,grid?gridStep:0)?changeRun(b,id,{clips:fix.clips[0]}):null;
}
export function removeItem(b,id){
 return {...b,objects:b.objects.filter(o=>o.id!==id),runs:b.runs.filter(r=>!touches(r,id))};
}
export function connect(b,core,pin){
 const r=findRun(b,core.run),end=core.side?r?.b:r?.a;
 if(!r?.stripped||!end.startsWith(pin.owner+':')||core.line>=r.count)return null;
 return changeRun(b,r.id,{ends:{...r.ends,[core.side+':'+core.line]:pin.id}});
}
// Keep the first fix when swapping a device. Only the clamps on the
// removed base release their cores, including on a through-wired box.
export function liftDevice(b,id){
 const part=findItem(b,id);
 if(!part||part.type==='panel'||part.type==='box')return null;
 const box={...part,type:'box',w:70,h:70,open:false};
 delete box.eol;delete box.head;delete box.sensor;delete box.beacon;delete box.beaconAddress;
 const runs=b.runs.map(r=>{
  if(!touches(r,id))return r;
  const side=r.a.startsWith(id+':')?'0:':'1:';
  return {...r,ends:Object.fromEntries(Object.entries(r.ends).filter(([k])=>!k.startsWith(side)))};
 });
 return {...b,objects:b.objects.map(p=>p===part?box:p),runs};
}
export function releaseCore(b,{run,line,side}){
 const r=findRun(b,run),key=side+':'+line;
 if(!r||!Object.hasOwn(r.ends,key))return null;
 const ends={...r.ends};
 delete ends[key];
 return changeRun(b,run,{ends});
}
