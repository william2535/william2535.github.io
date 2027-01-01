import {layout,snap,trace} from './lab-first-fix.mjs';

// Freeze the board's world coordinates at first fix. A screen rotation,
// camera spin or full-screen change must not reroute the user's work.
export function firstFix(kit,zone,vertical){
 return planRuns(layout(kit,zone.count,vertical,zone.mcp));
}

export function planRuns(board){
 const paths=board.legs.map(()=>null),stripped=paths.map(()=>false);
 const history=[];
 let draft=null;
 function route(index,reverse,points){
  return trace(board,index,reverse?[...points].reverse():points);
 }
 function finish(index,points){
  const path=route(index,!!draft?.reverse,points);
  if(!path)return false;
  history.push({index,prior:paths[index]});
  paths[index]=path;
  draft=null;
  return true;
 }
 function next(){
  const empty=paths.indexOf(null);
  return empty===-1?0:empty;
 }
 function preview(point=null){
  if(!draft)return null;
  const {index,reverse,points}=draft;
  const snapped=point&&snap(board,point);
  let waypoint=snapped||points.at(-1);
  if(!waypoint)return null;
  const steps=snapped?[...points,snapped]:points;
  const path=route(index,reverse,steps);
  if(!path)return null;
  // End the live cable at the last chosen bend, never beyond the cursor.
  const chain=reverse?[...path].reverse():path;
  for(let j=chain.length-1;j>0;j--){
   const [x,y]=waypoint,[a,b]=chain[j-1],[c,d]=chain[j];
   if(Math.abs((x-a)*(d-b)-(y-b)*(c-a))<.01&&
      (x-a)*(x-c)+(y-b)*(y-d)<=.01){
    const head=chain.slice(0,j);
    if(x!==a||y!==b)head.push(waypoint);
    return head.length>=2?head:null;
   }
  }
  return null;
 }
 return {
  board,paths,stripped,next,preview,
  get draft(){return draft},
  get canUndo(){return !!draft||!!history.length},
  get routed(){return paths.filter(Boolean).length},
  get prepared(){return stripped.filter(Boolean).length},
  get complete(){return paths.every(Boolean)},
  get ready(){return stripped.every(Boolean)},
  socket(index,reverse){
   if(!board.legs[index]||paths[index])return false;
   if(!draft){draft={index,reverse,points:[]};return true}
   if(index!==draft.index||reverse===draft.reverse)return false;
   return finish(index,draft.points);
  },
  bend(point){
   if(!draft||draft.points.length>=14)return false;
   const q=snap(board,point),last=draft.points.at(-1);
   if(!q||last&&q[0]===last[0]&&q[1]===last[1])return false;
   if(!route(draft.index,draft.reverse,[...draft.points,q]))return false;
   draft.points.push(q);return true;
  },
  cancel(){draft=null},
  undo(){
   if(draft){
    if(draft.points.length)draft.points.pop();
    else draft=null;
    return;
   }
   const item=history.pop();
   if(item){paths[item.index]=item.prior;stripped[item.index]=false;return item.index}
  },
  remove(index){
   if(!paths[index])return;
   history.push({index,prior:paths[index]});
   paths[index]=null;stripped[index]=false;draft=null;
  },
  strip(index){
   if(!paths.every(Boolean)||!paths[index]||stripped[index])return false;
   stripped[index]=true;return true;
  }
 };
}

// Pick a visible straight for the section control rather than putting
// all the buttons on the devices or in a separate, detached diagram.
export function halfway(path){
 let best=-1,mid=path[0];
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],[u,v]=path[i],d=Math.hypot(x-u,y-v);
  if(d>best){best=d;mid=[(x+u)/2,(y+v)/2]}
 }
 return mid;
}
export function unproject(x,y,project,z=0){
 const [a,b]=project([0,0,z]);
 const [c,d]=project([1,0,z]),[e,f]=project([0,1,z]);
 const det=(c-a)*(f-b)-(d-b)*(e-a);
 if(Math.abs(det)<1e-6)return null;
 return [((x-a)*(f-b)-(y-b)*(e-a))/det,((y-b)*(c-a)-(x-a)*(d-b))/det];
}
export function nearRun(runs,x,y,tolerance=14){
 let index=-1,best=tolerance;
 runs.forEach((path,i)=>{
  if(!path)return;
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],dx=path[j][0]-a,dy=path[j][1]-b;
   const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
   const dist=Math.hypot(x-a-t*dx,y-b-t*dy);
   if(dist<best){best=dist;index=i}
  }
 });
 return index;
}
