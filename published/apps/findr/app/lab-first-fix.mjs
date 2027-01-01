// Keep the legacy first-fix mounting dimensions separate from Quick Wire.
// The guided timber exercise uses these half-size gland positions.
const margin=48, inset=12, lead=24,minRun=18;
const same=([x,y],[u,v])=>x===u&&y===v;
const distance=([x,y],[u,v])=>Math.abs(x-u)+Math.abs(y-v);
const axis=(a,b)=>a[0]===b[0]?1:0;
const direction=(a,b)=>a[0]<b[0]?0:a[1]<b[1]?1:a[0]>b[0]?2:3;
const elbow=(a,b,y)=>a[0]===b[0]?[a,b]:[a,[a[0],y],[b[0],y],b];
const side=(o,s)=>[o.x+s*o.w/2,o.y];
const top=(o,offset=0)=>[o.x+offset,o.y-o.h/2];
const bottom=(o,offset=0)=>[o.x+offset,o.y+o.h/2];

export function layout(kit,count,vertical,mcp=0,diagram=false){
 if(!Number.isInteger(count)||count<1||count>4)throw new RangeError('Select 1–4 devices');
 const panelWidth=kit.activeEol?194:!kit.loop||kit.xfp?190:kit.gent?96:112;
 const panelHeight=kit.activeEol?156:118;
 const size=kit.gent?118:100;
 const pitch=size+(diagram?48:80),rack=size+pitch*(count-1);
 // In Quick Wire the cabinet, its terminals and emulator share one scale.
 // Keep it at least three detector widths across, even for a single head.
 // Adding a device changes the framing, never the size of the cabinet.
 const ratio=diagram?Math.max(1.85,3*size/panelWidth):1;
 const w=panelWidth*ratio,h=panelHeight*ratio;
 // Run the landscape loop return above the row, leaving the captions below
 // each device unobstructed. In portrait the two feeds share a clear lane
 // between the panel and the heads, each on its own side of the centreline.
 const extra=kit.loop&&!vertical?80:0;
 const pad=diagram&&!vertical?36:margin;
 // Reserve space alongside the mounted controls for the magnifier.
 const width=diagram&&vertical?Math.max(w+120,rack+24):
  2*pad+(vertical?Math.max(w,rack):w+96+rack);
 const height=2*pad+h+(vertical?size+(diagram?68:144):extra);
 const cabinet={x:vertical?0:pad+(w-width)/2,y:vertical?pad+(h-height)/2:extra/2,w,h,scale:ratio*.5};
 const devices=[cabinet],legs=[];
 for(let i=1;i<=count;i++){
  const d=i===mcp?96:size;
  const x=(i-(count+1)/2)*pitch+(vertical?0:(w+96)/2);
  const y=vertical?(height-size)/2-pad:cabinet.y;
  devices.push({x,y,w:d,h:d});
 }
 function add(path){
  legs.push({from:path[0],to:path.at(-1),path});
 }
 // The XPERT card sticks out from the top of the base. Leave room either
 // side of it and give a single-device loop a distinct pair of entries.
 const offset=i=>kit.loop&&(count===1||(!kit.gent&&i!==mcp))?20:0;
 const first=devices[1],last=devices[count];
 if(vertical){
  const lane=(bottom(cabinet)[1]+top(first)[1])/2;
  const exit=count===1?offset(1):diagram?Math.min(w*.34,pitch*(count-1)/2-38):w>=140?64:30;
  add(elbow(bottom(cabinet,-exit),top(first,-offset(1)),lane));
  for(let i=1;i<count;i++)add([side(devices[i],1),side(devices[i+1],-1)]);
  if(kit.loop)add(elbow(top(last,offset(count)),bottom(cabinet,exit),lane));
 }else{
  for(let i=0;i<count;i++)add([side(devices[i],1),side(devices[i+1],-1)]);
  if(kit.loop){
   // Keep the cabinet name above the cover legible. The return drops
   // between the panel and point one to a second side entry.
   const a=top(last,offset(count)),b=[cabinet.x+w/2,cabinet.y-38];
   const y=margin-height/2,x=b[0]+54;
   add([a,[a[0],y],[x,y],[x,b[1]],b]);
  }
 }
 return {width,height,devices,legs};
}

// Reserve space on both sides of a bend for the jacket, saddles and tails.
// The exclusion also covers the projecting address tab on an XP95.
export const clear=(board,[x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&
 Math.abs(x)<=board.width/2-inset&&Math.abs(y)<=board.height/2-inset&&
 board.devices.every(d=>Math.abs(x-d.x)>=d.w/2+lead||Math.abs(y-d.y)>=d.h/2+lead);

export function snap(board,point){
 if(!Array.isArray(point)||!clear(board,point))return null;
 const sockets=board.legs.flatMap(l=>[l.from,l.to]);
 const result=[0,1].map(k=>{
  const coord=point[k];
  let value=Math.round(coord/8)*8,best=6;
  for(const p of sockets){
   const delta=Math.abs(p[k]-coord);
   if(delta<best){value=p[k];best=delta}
  }
  return value;
 });
 return clear(board,result)?result:null;
}

// A finger rounding the edge of a box can fall just inside its clearance
// margin. Keep the turn on the nearest usable edge instead of discarding
// it. Explicit taps and the final drop still use the strict snap above.
export function snapTurn(board,point,leg){
 const snapped=snap(board,point);
 // A grid line a few units too close to the gland would force the
 // planner to go around the enclosure to make its last turn. Snap these
 // points to the nearest feasible bend axis on that particular run.
 if(leg?.dirs){
  const q=[...(snapped||point)];
  for(const reverse of [false,true]){
   const end=reverse?leg.to:leg.from;
   const edge=stub(board,end,leg.path.at(reverse?-2:1),true);
   const k=edge[0]===end[0]?1:0;
   if(Math.abs(point[k]-edge[k])<8&&(q[k]-edge[k])*(edge[k]-end[k])<0)q[k]=edge[k];
  }
  if(clear(board,q))return q;
 }
 if(snapped)return snapped;
 const [x,y]=point;
 let best=null,limit=lead;
 function consider(p){
  const d=Math.hypot(x-p[0],y-p[1]);
  if(d<=limit&&clear(board,p)){best=p;limit=d}
 }
 consider(point);
 for(const sign of [-1,1]){
  consider([sign*(board.width/2-inset),y]);
  consider([x,sign*(board.height/2-inset)]);
  for(const d of board.devices){
   consider([d.x+sign*(d.w/2+lead),y]);
   consider([x,d.y+sign*(d.h/2+lead)]);
  }
 }
 return best;
}

function stub(board,[x,y],[u,v],fitted){
 // A fitted gland already provides part of the straight run out of the
 // enclosure. Leave space for two bends even between closely spaced boxes.
 const at=n=>[x+Math.sign(u-x)*n,y+Math.sign(v-y)*n];
 if(fitted)for(let n=minRun;n<lead;n++)if(clear(board,at(n)))return at(n);
 return at(lead);
}
function simplify(points){
 const out=[];
 for(const p of points){
  if(out.length>=2&&axis(out.at(-2),out.at(-1))===axis(out.at(-1),p))out.pop();
  out.push(p);
 }
 return out;
}

// Build a small rectilinear visibility grid. Rows and columns only have
// to exist at a corner of an exclusion box, a chosen bend or a cable end.
// Search by distance with a bend penalty so the cable takes clean bends.
export function trace(board,index,waypoints=[]){
 const leg=board.legs[index];
 if(!leg||!Array.isArray(waypoints))return null;
 const {from,to,path}=leg;
 if(!waypoints.length)return path;
 const start=leg.stubs?.[0]||stub(board,from,path[1],leg.dirs);
 const end=leg.stubs?.[1]||stub(board,to,path.at(-2),leg.dirs);
 const stops=[start];
 for(const p of waypoints){
  if(!Array.isArray(p)||!clear(board,p))return null;
  if(!same(stops.at(-1),p))stops.push([p[0],p[1]]);
 }
 if(!same(stops.at(-1),end))stops.push(end);
 const sorted=a=>[...new Set(a)].sort((x,y)=>x-y);
 const xs=sorted([inset-board.width/2,board.width/2-inset,...stops.map(p=>p[0]),...board.devices.flatMap(({x,w})=>[x-w/2-lead,x+w/2+lead])]);
 const ys=sorted([inset-board.height/2,board.height/2-inset,...stops.map(p=>p[1]),...board.devices.flatMap(({y,h})=>[y-h/2-lead,y+h/2+lead])]);
 const cols=xs.length;
 const grid=ys.flatMap(y=>xs.map(x=>clear(board,[x,y])?[x,y]:null));
 const ids=stops.map(([x,y])=>ys.indexOf(y)*cols+xs.indexOf(x));
 if(new Set(ids).size!==ids.length)return null;
 const remaining=[0];
 for(let i=stops.length-2;i>=0;i--)remaining.unshift(remaining[0]+distance(stops[i],stops[i+1]));
 const queue=[],best=new Map(),finish=direction(end,to);
 function enqueue(id,dir,next,cost,parent){
  // Closely spaced waypoints must not fold the sheath back on itself.
  // Track straight-line travel since the last bend, including the invisible
  // grid crossings that don't make it into the final polyline.
  const span=!parent?minRun:Math.min(minRun,(parent.dir===dir?parent.span:0)+distance(grid[parent.id],grid[id]));
  if(next===ids.length&&dir!==finish&&span<minRun)return;
  const key=((next*grid.length+id)*4+dir)+'/'+span;
  if(best.has(key)&&best.get(key)<=cost)return;
  best.set(key,cost);
  const score=cost+(next===ids.length?0:distance(grid[id],stops[next])+remaining[next]);
  let lo=0,hi=queue.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(queue[mid].score>score)lo=mid+1;
   else hi=mid;
  }
  queue.splice(lo,0,{key,id,dir,next,cost,score,parent,span});
 }
 enqueue(ids[0],direction(from,start),1,0,null);
 while(queue.length){
  const p=queue.pop();
  if(best.get(p.key)<p.cost)continue;
  if(p.next===ids.length){
   const points=[to];
   for(let q=p;q;q=q.parent)points.push(grid[q.id]);
   return simplify([...points,from].reverse());
  }
  const a=grid[p.id];
  for(const [dir,delta] of [1,cols,-1,-cols].entries()){
   const id=p.id+delta,b=grid[id];
   if(p.dir!==dir&&p.span<minRun)continue;
   if(!b||dir===(p.dir+2)%4||(!(dir%2)&&a[1]!==b[1]))continue;
   if(!clear(board,[(a[0]+b[0])/2,(a[1]+b[1])/2]))continue;
   // Never double back through a previous run or skip a requested bend.
   if(ids.indexOf(id,p.next+1)!==-1)continue;
   let q=p.parent;
   while(q&&q.id!==id)q=q.parent;
   if(q)continue;
   // When two equally short doglegs are possible, put the corner at
   // the tapped bend rather than continuing straight past the cursor.
   const bend=p.next>1&&p.id===ids[p.next-1]?18:28;
   let cost=p.cost+distance(a,b)+(dir===p.dir?0:bend);
   const next=p.next+Number(id===ids[p.next]);
   if(next===ids.length){
    if(dir===(finish+2)%4)continue;
    if(dir!==finish)cost+=28;
   }
   enqueue(id,dir,next,cost,p);
  }
 }
 return null;
}
