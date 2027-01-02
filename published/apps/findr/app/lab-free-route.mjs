import {cableStroke,bendLimit} from './lab-draw.mjs';
import {clear,snap,trace} from './lab-first-fix.mjs';
import {gridStep} from './lab-surface.mjs';

const axes=[[0,-1],[1,0],[0,1],[-1,0]];
const xy=({x,y})=>[x,y];
const same=([x,y],[u,v])=>x===u&&y===v;
const distance=([x,y],[u,v])=>Math.abs(x-u)+Math.abs(y-v);
const length=path=>path.slice(1).reduce((s,p,i)=>s+distance(path[i],p),0);
const finite=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const inside=(board,[x,y])=>Math.abs(x)<=board.width/2-4&&Math.abs(y)<=board.height/2-4;
function faces([x,y],[a,b],dir){
 const [u,v]=axes[dir];
 return (a-x)*u+(b-y)*v>0&&(a-x)*v===(b-y)*u;
}
function approach(board,p,dir){
 const [x,y]=axes[dir];
 // The first-fix planner uses 18–24 mm of straight out of a fitted hub.
 for(let n=18;n<=24;n++){
  const q=[p[0]+n*x,p[1]+n*y];
  if(clear(board,q))return q;
 }
 return null;
}

// The board supplies sockets grouped in the same order as its devices.
// Include protruding side glands on panels and the space for the base
// that will eventually cover a bare box. A cable must still fit when
// that device becomes the neighbour of a newly routed run.
function envelopes(board){
 const groups=new Map();
 for(const p of board.glands||[]){
  if(p.owner==null)continue;
  if(!groups.has(p.owner))groups.set(p.owner,[]);
  groups.get(p.owner).push(p);
 }
 const ordered=groups.size===board.devices.length?[...groups.values()]:[];
 return board.devices.map(({x,y,w,h},i)=>{
  const ports=ordered[i];
  if(!ports)return {x,y,w:w/2+16,h:h/2+16};
  return {x,y,owner:ports[0].owner,
   w:Math.max(69,w/2+20,...ports.map(p=>Math.abs(x-p.x)+8)),
   h:Math.max(69,h/2+12,...ports.map(p=>Math.abs(y-p.y)+8))};
 });
}

// A straight between opposed glands needs no room for elbows. These
// entries can be closer together than two normal approach stubs.
function straight(boxes,a,b){
 const loX=Math.min(a[0],b[0]),hiX=Math.max(a[0],b[0]);
 const loY=Math.min(a[1],b[1]),hiY=Math.max(a[1],b[1]);
 return boxes.every(({x,y,w,h,owner})=>{
  const contains=([u,v])=>Math.abs(x-u)<w&&Math.abs(y-v)<h;
  // Only the two end housings can contain one end of the segment.
  if(contains(a)||contains(b)){
   if(owner!=null)return true;
   w-=12;h-=12;
  }
  return x-w>=hiX||x+w<=loX||y-h>=hiY||y+h<=loY;
 });
}

// Give the route planner the same lines drawn on the board. Round margins
// outwards, never through an enclosure. Gland axes can be between lines.
const lower=n=>Math.floor(n/gridStep)*gridStep||0;
const upper=n=>Math.ceil(n/gridStep)*gridStep||0;
function onGrid(work){
 const extent=n=>2*(lower(n/2-12)+12);
 const devices=work.devices.map(({x,y,w,h})=>{
  const left=lower(x-w/2-24),right=upper(x+w/2+24);
  const top=lower(y-h/2-24),bottom=upper(y+h/2+24);
  return {x:(left+right)/2,y:(top+bottom)/2,w:right-left-48,h:bottom-top-48};
 });
 return {width:extent(work.width),height:extent(work.height),devices};
}
function gridStub(point,dir){
 return point.map((v,k)=>axes[dir][k]>0?upper(v):axes[dir][k]<0?lower(v):v);
}
function gridBend(work,point){
 if(!inside(work,point))return null;
 let best=null,nearest=gridStep;
 for(const x of [lower(point[0]),upper(point[0])])for(const y of [lower(point[1]),upper(point[1])]){
  const dist=Math.hypot(point[0]-x,point[1]-y);
  if(dist<nearest&&clear(work,[x,y])){nearest=dist;best=[x,y]}
 }
 return best;
}

// Fit the shortest connection first. The standard 18-unit leads can
// overlap in a narrow channel. Asking the search to pass through both
// crossed leads forces a loop around one of the two housings.
function direct(work,boxes,a,b,start,end,grid){
 const k=start%2,j=1-k;
 if(k!==end%2){
  const corner=a.slice();corner[j]=b[j];
  if(faces(a,corner,start)&&faces(b,corner,end)&&clear(work,corner)&&
   distance(a,corner)>=10&&distance(b,corner)>=10&&
   straight(boxes,a,corner)&&straight(boxes,b,corner))return [a,corner,b];
  return null;
 }
 const gap=(b[j]-a[j])*axes[start][j],offset=Math.abs(b[k]-a[k]);
 if(start===end||gap<=0||!straight(boxes,a,b))return null;
 if(!offset)return [a,b];
 const p=a.slice(),q=b.slice();
 if(offset<18){
  // Let the jacket ease across a small mismatch instead of building
  // two elbows closer together than their normal bend radius.
  const lead=Math.min(18,Math.max(9,gap*.3));
  if(2*lead>=gap)return null;
  p[j]+=axes[start][j]*lead;q[j]+=axes[end][j]*lead;
 }else{
  // A single transverse leg, centred identically from either end.
  // Prefer a grid line whenever both gland approaches still fit.
  const centre=(a[j]+b[j])/2,line=Math.round(centre/gridStep)*gridStep||0;
  p[j]=q[j]=grid&&Math.abs(centre-line)+18<=gap/2?line:centre;
 }
 return clear(work,p)&&clear(work,q)?[a,p,q,b]:null;
}

// No circuit order is assumed. Only the first gland is known as the
// user begins a run. Every point lives on the sheet, independent of zoom.
export function freeRoute(board,start,grid=false){
 const from=xy(start),points=[];
 const sockets=[from,...(board.glands||[]).map(xy).filter(finite)];
 // Convert the exclusion zones to dimensions used by the worked
 // example planner, which itself adds a 24 mm margin on each side.
 const boxes=envelopes(board);
 const work={...board,devices:boxes.map(({x,y,w,h})=>({x,y,w:2*(w-24),h:2*(h-24)})),legs:[]};
 const lattice=onGrid(work);
 const bendAt=p=>gridBend(work,p);
 function align(){
  work.legs=[...sockets,...points].map(p=>({from:p,to:p}));
 }
 align();
 const valid=Number.isInteger(start.dir)&&axes[start.dir]&&finite(from)&&inside(board,from);
 const first=valid?approach(work,from,start.dir):null;
 let path=[from],stroke=null,target=null,previewPath=null,cell=null;
 const sameTarget=end=>end&&target&&end.x===target.x&&end.y===target.y&&end.dir===target.dir;
 function plan(to,dir,via,loose=false){
  if(!Number.isInteger(dir)||!axes[dir]||!valid||!inside(board,to)||same(from,to))return null;
  if(!via.length){
   const simple=direct(work,boxes,from,to,start.dir,dir,grid);
   if(simple)return simple;
  }
  if(!first)return null;
  const last=approach(work,to,dir);
  if(!last)return null;
  const leg={from,to,dirs:[start.dir,dir],path:[from,first,last,to]};
  // Start the search at the first stub. With no waypoints trace returns
  // the original example path, which a blank board lacks.
  function search(area,stubs){
   const [a,b]=stubs;
   if(!clear(area,a)||!clear(area,b))return null;
   const result=trace({...area,legs:[{...leg,stubs}]},0,[a,...via]);
   if(!result||!faces(from,result[1],start.dir)||!faces(to,result.at(-2),dir))return null;
   return result;
  }
  if(grid){
   const a=gridStub(first,start.dir),b=gridStub(last,dir);
   // A panel socket may sit halfway between two columns. A provisional
   // bend just one half-cell away can still be reached with one elbow.
   if(loose){
    const k=1-dir%2,offset=(a[k]-to[k])*axes[dir][k];
    if(offset>=18&&offset<gridStep)b[k]=a[k];
   }
   const result=search(lattice,[a,b]);
   if(result)return result;
  }
  // A tight gap can be narrower than a grid cell. Use the usual clear
  // approach there, keeping the chosen bends and both gland entries exact.
  return search(work,[first,last]);
 }
 function partial(via){
  const to=via.at(-1);
  if(!to)return [from];
  const prefix=via.slice(0,-1);
  const last=prefix.at(-1)||from;
  if(same(last,to))return null;
  let best=null,score=Infinity;
  for(let dir=0;dir<4;dir++){
   const route=plan(to,dir,prefix,true);
   if(!route)continue;
   const cost=length(route)+route.length*28;
   if(cost<score){best=route;score=cost}
   if(route.length===2)break;
  }
  return best;
 }
 function follow(point,end=null){
  if(!finite(point))return;
  stroke??=cableStroke(work,path);
  // Once a nearby gland is highlighted its catch area is not a bend.
  // Keep earlier, more distant coalesced samples from the same gesture.
  const atEntry=end&&Math.hypot(point[0]-end.x,point[1]-end.y)<=gridStep;
  stroke.follow(atEntry?xy(end):point);
  const q=grid&&!end?bendAt(point):null;
  if(!sameTarget(end)&&(!q||!cell||!same(q,cell)))previewPath=null;
  target=end;cell=q;
 }
 function cancelStroke(){stroke=null;target=null;previewPath=null;cell=null}
 function bend(point,retain=false){
  cancelStroke();
  if(!finite(point))return false;
  const q=retain&&clear(work,point)?point:grid?bendAt(point):snap(work,point);
  if(!q)return false;
  const next=partial([...points,q]);
  if(!next)return false;
  points.push(q);path=next;align();return true;
 }
 function paused(point){
  return stroke.release(point,point,false,bendLimit,bends=>partial([...points,...bends]),grid?bendAt:null);
 }
 function pause(point){
  if(!stroke)return bend(point);
  const next=finite(point)&&paused(point);
  cancelStroke();
  if(!next)return false;
  points.push(...next.bends);path=next.path;align();return true;
 }
 function undo(){
  if(stroke){cancelStroke();return true}
  if(!points.length)return false;
  points.pop();path=partial(points)||[from];align();return true;
 }
 function destination(end){
  if(!end||!finite(xy(end)))return null;
  const to=xy(end),k=end.dir%2;
  function route(bends){
   const via=[...points,...bends];
   // The destination might have been picked only after a bend was
   // committed. Snap a nearly aligned final approach to the gland axis.
   if(!grid&&via.length&&Math.abs(via.at(-1)[k]-to[k])<10&&via.at(-1)[k]!==to[k]){
    const corrected=via.slice();
    for(let i=via.length-1;i>=0&&via[i][k]===via.at(-1)[k];i--){
     corrected[i]=via[i].slice();corrected[i][k]=to[k];
    }
    const aligned=plan(to,end.dir,corrected);
    if(aligned)return aligned;
   }
   return plan(to,end.dir,via);
  }
  if(!stroke)return route([]);
  // A finger can overshoot an adjacent entry by a large fraction of the
  // gap. Ignore that wobble only for an unobstructed short connection.
  // A deliberate excursion outside the channel or a tapped bend stays.
  if(!points.length&&distance(from,to)<=gridStep*3&&stroke.within(to,18)){
   const simple=route([]);
   if(simple&&simple.length<=4&&length(simple)<=distance(from,to)+1e-6)return simple;
  }
  return stroke.release(to,to,true,bendLimit,route,grid?bendAt:null)?.path??null;
 }
 function finish(end){
  // Holding a finger over a highlighted gland should not add a last
  // accidental dogleg after the preview has already reached that gland.
  const result=sameTarget(end)&&previewPath?previewPath:destination(end);
  cancelStroke();return result;
 }
 function preview(){
  if(!stroke)return path;
  if(previewPath)return previewPath;
  if(target){
   const result=destination(target);
   if(result)return previewPath=result;
   target=null;
  }
  if(!grid)return stroke.preview();
  // Only search again when the pointer changes grid cells. Use the same
  // bend recognition and collision tests that will run on release.
  return previewPath=cell?paused(stroke.preview().at(-1))?.path||path:path;
 }
 return {points,follow,bend,pause,finish,undo,cancelStroke,preview,
  setGrid(enabled){grid=enabled;previewPath=null;cell=null},
  get target(){return target}};
}
