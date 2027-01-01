import {cableStroke,bendLimit} from './lab-draw.mjs';
import {clear,snap,trace} from './lab-first-fix.mjs';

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

// No circuit order is assumed. Only the first gland is known as the
// user begins a run. Every point lives on the sheet, independent of zoom.
export function freeRoute(board,start){
 const from=xy(start),points=[];
 const sockets=[from,...(board.glands||[]).map(xy).filter(finite)];
 // Convert the exclusion zones to dimensions used by the worked
 // example planner, which itself adds a 24 mm margin on each side.
 const boxes=envelopes(board);
 const work={...board,devices:boxes.map(({x,y,w,h})=>({x,y,w:2*(w-24),h:2*(h-24)})),legs:[]};
 function align(){
  work.legs=[...sockets,...points].map(p=>({from:p,to:p}));
 }
 align();
 const valid=Number.isInteger(start.dir)&&axes[start.dir]&&finite(from)&&inside(board,from);
 const first=valid?approach(work,from,start.dir):null;
 let path=[from],stroke=null;
 function plan(to,dir,via){
  if(!Number.isInteger(dir)||!axes[dir]||!valid||!inside(board,to)||same(from,to))return null;
  if(!via.length&&faces(from,to,start.dir)&&faces(to,from,dir)&&straight(boxes,from,to))return [from,to];
  if(!first)return null;
  const last=approach(work,to,dir);
  if(!last)return null;
  // Almost aligned opposed outlets would otherwise get an extra loop
  // to satisfy the minimum length for two perpendicular turns. Preserve
  // both straight gland entries and ease the small offset between them.
  if(!via.length&&dir===(start.dir+2)%4){
   const [u,v]=axes[start.dir],dx=last[0]-first[0],dy=last[1]-first[1];
   if(dx*u+dy*v>=18&&Math.abs(dx*v-dy*u)<18&&straight(boxes,from,to))return [from,first,last,to];
  }
  const leg={from,to,dirs:[start.dir,dir],path:[from,first,last,to]};
  // Start the search at the first stub. With no waypoints trace returns
  // the original example path, which a blank board lacks.
  const result=trace({...work,legs:[leg]},0,[first,...via]);
  if(!result||!faces(from,result[1],start.dir)||!faces(to,result.at(-2),dir))return null;
  return result;
 }
 function partial(via){
  const to=via.at(-1);
  if(!to)return [from];
  const prefix=via.slice(0,-1);
  const last=prefix.at(-1)||from;
  if(same(last,to))return null;
  let best=null,score=Infinity;
  for(let dir=0;dir<4;dir++){
   const route=plan(to,dir,prefix);
   if(!route)continue;
   const cost=length(route)+route.length*28;
   if(cost<score){best=route;score=cost}
   if(route.length===2)break;
  }
  return best;
 }
 function follow(point){
  if(!finite(point))return;
  stroke??=cableStroke(work,path);
  stroke.follow(point);
 }
 function bend(point){
  stroke=null;
  if(!finite(point))return false;
  const q=snap(work,point);
  if(!q)return false;
  const next=partial([...points,q]);
  if(!next)return false;
  points.push(q);path=next;align();return true;
 }
 function pause(point){
  if(!stroke)return bend(point);
  const line=stroke;
  stroke=null;
  if(!finite(point))return false;
  const next=line.release(point,point,false,bendLimit,bends=>partial([...points,...bends]));
  if(!next)return false;
  points.push(...next.bends);path=next.path;align();return true;
 }
 function undo(){
  if(stroke){stroke=null;return true}
  if(!points.length)return false;
  points.pop();path=partial(points)||[from];align();return true;
 }
 function finish(end){
  const line=stroke;stroke=null;
  if(!end||!finite(xy(end)))return null;
  const to=xy(end),k=end.dir%2;
  function route(bends){
   const via=[...points,...bends];
   // The destination might have been picked only after a bend was
   // committed. Snap a nearly aligned final approach to the gland axis.
   if(via.length&&Math.abs(via.at(-1)[k]-to[k])<10&&via.at(-1)[k]!==to[k]){
    const corrected=via.slice();
    for(let i=via.length-1;i>=0&&via[i][k]===via.at(-1)[k];i--){
     corrected[i]=via[i].slice();corrected[i][k]=to[k];
    }
    const aligned=plan(to,end.dir,corrected);
    if(aligned)return aligned;
   }
   return plan(to,end.dir,via);
  }
  return line?line.release(to,to,true,bendLimit,route)?.path??null:route([]);
 }
 return {points,follow,bend,pause,finish,undo,cancelStroke(){stroke=null},
  preview(){return stroke?stroke.preview():path}};
}
