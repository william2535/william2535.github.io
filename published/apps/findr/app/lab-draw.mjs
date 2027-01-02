import {clear,snap,snapTurn} from './lab-first-fix.mjs';

const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const length=path=>path.slice(1).reduce((d,q,i)=>d+distance(path[i],q),0);
export const bendLimit=14;

// Split the most pronounced turn first. A point budget bounds both the
// live mesh and the number of bends sent to the route planner at release.
function turns(points,tolerance,budget){
 const sections=[],kept=[];
 function split(first,last){
  const [x,y]=points[first],[u,v]=points[last],dx=u-x,dy=v-y;
  const span=dx*dx+dy*dy||1;
  let peak=tolerance,index;
  for(let i=first+1;i<last;i++){
   const a=points[i][0]-x,b=points[i][1]-y;
   const t=Math.max(0,Math.min(1,(a*dx+b*dy)/span));
   const error=Math.hypot(a-t*dx,b-t*dy);
   if(error>peak){peak=error;index=i}
  }
  if(index!==undefined)sections.push({first,last,index,peak});
 }
 split(0,points.length-1);
 while(sections.length&&kept.length<budget){
  sections.sort((a,b)=>a.peak-b.peak);
  const {first,last,index}=sections.pop();
  kept.push(index);
  split(first,index);split(index,last);
 }
 return kept;
}

const inOrder=indices=>[...indices].sort((a,b)=>a-b);
function align(board,prev,p,end,canMove){
 const q=[...p];
 for(const k of [0,1]){
  if(Math.abs(p[k]-prev[k])<10){
   q[k]=prev[k];
   if(!clear(board,q)){
    q[k]=p[k];
    const prior=[...prev];
    prior[k]=p[k];
    if(canMove&&clear(board,prior))prev[k]=p[k];
   }
  }else if(Math.abs(p[k]-end[k])<10){
   q[k]=end[k];
   if(!clear(board,q))q[k]=p[k];
  }
 }
 return q;
}

// A stroke is provisional. The live line follows the pointer without a
// grid or a route search. A pinch can throw it away in one operation.
export function cableStroke(board,prefix,leg){
 const origin=prefix.at(-1);
 let samples=[origin],tip=origin;
 function follow(point){
  if(!point?.every(Number.isFinite))return;
  tip=point.map((n,k)=>{
   const edge=(k?board.height:board.width)/2-4;
   return Math.max(-edge,Math.min(edge,n));
  });
  if(distance(tip,samples.at(-1))<3)return;
  samples.push(tip);
  if(samples.length>128){
   samples=[origin,...inOrder(turns(samples,1.5,60)).map(i=>samples[i]),tip];
  }
 }
 function preview(){
  const raw=[...samples,tip];
  const bends=inOrder(turns(raw,3,18)).map(i=>raw[i]);
  return [...prefix,...bends,tip];
 }
 function within(end,margin){
  return samples.every(p=>p.every((v,k)=>v>=Math.min(origin[k],end[k])-margin&&
   v<=Math.max(origin[k],end[k])+margin));
 }
 function release(target,destination,complete,slots,route,gridSnap){
  const end=complete?destination:gridSnap?gridSnap(target):snap(board,target);
  if(!end||!complete&&(!slots||distance(origin,end)<1))return null;
  const raw=[...samples,end];
  const candidates=turns(raw,gridSnap?18:10,slots-(complete?0:1));
  const turnsByIndex=new Map(candidates.map(i=>[i,gridSnap?gridSnap(raw[i]):snapTurn(board,raw[i],leg)]));
  // The original tap points are part of the prefix. Only discard turns
  // from this stroke, least significant first, if a bend would fold back
  // or send the cable on a long detour to miss a device.
  const limit=length(prefix)+(length(raw)+distance(end,destination))*1.65+24;
  for(;;){
   const bends=[];
   for(const i of inOrder(candidates)){
    const p=turnsByIndex.get(i);
    if(!p)continue;
    const prev=bends.at(-1)||origin;
    const q=gridSnap?p:align(board,prev,p,end,bends.length>0);
    if(distance(prev,q)>=12&&distance(end,q)>=12)bends.push(q);
   }
   if(!complete)bends.push(end);
   const path=route(bends);
   if(path&&(!candidates.length||length(path)<=limit)){
    return {path,bends};
   }
   if(!candidates.length)return null;
   candidates.pop();
  }
 }
 return {follow,preview,release,within};
}
