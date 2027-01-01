// The scaled exercise uses even guides on clear straight runs. These
// are visual aids and do not specify real-world fixing distances.
function straights(path){
 const runs=[];
 if(!path)return runs;
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y;
  const len=Math.hypot(dx,dy);
  if(len<17)continue;
  const pad=Math.min(len*.36,16),angle=Math.atan2(dy,dx);
  const at=s=>({x:x+s*dx/len,y:y+s*dy/len,angle});
  runs.push({len,pad,at,x,y,dx,dy});
 }
 return runs;
}
export function guides(path){
 const runs=straights(path),clips=[];
 let longest;
 for(const r of runs){
  if(!longest||r.len>longest.len)longest=r;
  if(r.len<42)continue;
  const n=Math.max(1,Math.round(r.len/85));
  for(let i=0;i<n;i++)clips.push(r.at(r.len*(i+.5)/n));
 }
 if(!clips.length&&longest)clips.push(longest.at(longest.len*.5));
 return clips;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function clipSet(paths){
 const clips=paths.map(()=>[]),edits=[];
 function commit(i,after){
  edits.push([i,clips[i]]);clips[i]=after;
 }
 function toggle(i,position,snapOn=true,grid=0,remove=true){
  if(!paths[i])return false;
  const current=clips[i];
  const found=remove?current.findIndex(c=>dist(c,position)<11):-1;
  if(found!==-1){
   commit(i,current.filter((_,idx)=>idx!==found));return true;
  }
  let nearest=Infinity,candidate;
  for(const {len,at,pad,x,y,dx,dy} of straights(paths[i])){
   const s=((position.x-x)*dx+(position.y-y)*dy)/len;
   const c=at(Math.max(pad,Math.min(len-pad,s)));
   const d=dist(position,c);
   if(d>=nearest)continue;
   nearest=d;candidate=c;
   if(grid){
    // Pick the straight before snapping, or a neighbouring run can steal
    // a tap near a corner. Keep the clip on the actual cable centreline,
    // including stems that line up with an off-grid gland.
    const horizontal=Math.abs(dx)>=Math.abs(dy),delta=horizontal?dx:dy;
    const origin=horizontal?x:y,a=origin+pad*delta/len,b=origin+delta-pad*delta/len;
    const lo=Math.ceil(Math.min(a,b)/grid),hi=Math.floor(Math.max(a,b)/grid);
    if(lo<=hi){
     const index=Math.round((horizontal?c.x:c.y)/grid);
     const target=Math.max(lo,Math.min(hi,index))*grid;
     candidate=at((target-origin)*len/delta);
    }
   }
  }
  if(!candidate)return false;
  if(snapOn)candidate=guides(paths[i]).find(c=>dist(c,candidate)<12)||candidate;
  if(grid&&remove){
   // A second tap at the same screen location can be almost half a
   // cell away from the attached clip after the first tap snapped.
   const same=current.findIndex(c=>dist(c,candidate)<.01);
   if(same!==-1){commit(i,current.filter((_,idx)=>idx!==same));return true}
  }
  if(current.some(c=>dist(c,candidate)<15))return false;
  commit(i,[...current,candidate]);return true;
 }
 return {
  clips,toggle,
  invalidate(i){
   clips[i]=[];
   for(let j=edits.length-1;j>=0;j--)if(edits[j][0]===i)edits.splice(j,1);
  },
  get canUndo(){return edits.length>0},
  get done(){return clips.every(row=>row.length)},
  get count(){return clips.reduce((n,row)=>n+row.length,0)},
  undo(){if(edits.length){const [i,prior]=edits.pop();clips[i]=prior}},
  remaining(i){return guides(paths[i]).filter(c=>!clips[i].some(p=>dist(c,p)<15))}
 };
}
