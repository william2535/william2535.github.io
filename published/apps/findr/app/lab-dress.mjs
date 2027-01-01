import {curve} from './lab-routing.mjs';

const offset=line=>line?4.3:-4.3;
const outlet=([x,y],u,v,lane)=>[x-v*lane,y+u*lane,4];

// On the black board both exposed conductors follow the same centreline.
// Concentric quarter-circles keep the gap constant through each elbow.
export function pairPath(path,line){
 const runs=[];
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i],dx=x-path[i-1][0],dy=y-path[i-1][1];
  const length=Math.hypot(dx,dy);
  if(!length)continue;
  const u=dx/length,v=dy/length,prev=runs.at(-1);
  if(prev&&prev.u===u&&prev.v===v)prev.length+=length;
  else runs.push({start:path[i-1],u,v,length});
 }
 if(!runs.length)return [];
 const lane=offset(line),first=runs[0],last=runs.at(-1);
 const points=[outlet(first.start,first.u,first.v,lane)];
 for(let i=1;i<runs.length;i++){
  const a=runs[i-1],b=runs[i],[x,y]=b.start;
  const r=Math.min(18,.45*a.length,.45*b.length);
  const cx=x+r*(b.u-a.u),cy=y+r*(b.v-a.v);
  const turn=a.u*b.v-a.v*b.u;
  const radius=r-turn*Math.sign(lane)*Math.min(Math.abs(lane),.72*r);
  for(let j=0;j<=10;j++){
   const angle=j*Math.PI/20,s=radius*Math.sin(angle),c=radius*Math.cos(angle);
   points.push([cx+a.u*s-b.u*c,cy+a.v*s-b.v*c,4]);
  }
 }
 points.push(outlet(path.at(-1),last.u,last.v,lane));
 return points;
}

// Keep a straight copper tip at the clamp. Ease each bend into both
// neighbouring spans, including the climb out of the sheath.
function around(points,tip){
 const path=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const p=points[i];
  const tangent=q=>{
   const d=Math.hypot(...q.map((v,j)=>v-p[j]));
   return p.map((v,j)=>v+(q[j]-v)*Math.min(.48,16/d));
  };
  const a=tangent(points[i-1]),b=tangent(points[i+1]);
  const control=q=>q.map((v,j)=>v+.55*(p[j]-v));
  path.push(...curve([a,control(a),control(b),b],8));
 }
 return [...path,points.at(-1),tip];
}

// Route the exposed cores over the rim. The centre of each screw remains
// free so the next connection can still be tapped in the terminal view.
export function frontLead({pin,box,entry,line,panel,call,top,full,reverse,wide}){
 const [x,y,z]=pin;
 const [a,b]=entry;
 // The offset bottom entries on wider cabinets can sit further from
 // the centre in X than Y. The upper side return is only 38 units up.
 const vert=panel&&full?Math.abs(b-box.y)>38:Math.abs(a-box.x)<Math.abs(b-box.y);
 const u=vert?0:Math.sign(a-box.x),v=vert?Math.sign(b-box.y):0;
 const lane=offset(line)*(reverse?-1:1);
 const scale=panel&&full?(box.scale??.5)*2:1;
 const h=(panel?(full?24*scale:45):call?23:22)+line*1.7;
 const start=outlet(entry,u,v,lane);
 if(panel&&full){
  // In the cabinet keep long runs parallel to the terminal bank. The
  // loop return uses the upper lane and the outgoing pair runs below it.
  const sign=top?-1:1;
  const row=y+sign*(top?18:reverse?13:26)+lane*.72;
  const aim=[x,y+sign*6,z+1];
  if(!vert){
   const edge=a-10+lane*.7;
   return around([start,[edge,start[1],h],[edge,row,h],[x,row,h],aim],pin);
  }
  if(top||Math.abs(start[0]-x)>18){
   const edge=top?box.x-84*scale-lane:start[0];
   return around([start,[edge,b-13,h],[edge,row,h],[x,row,h],aim],pin);
  }
 }
 if(panel&&!full&&(!vert||top)){
  // The Sigma's clamps face up. Wrap around the outside of the strip
  // in both views, avoiding the markings and screws of the spare zone.
  const sign=top?-1:1;
  const edge=vert?box.x-48-lane:a-sign*lane+5;
  const row=y+sign*20-lane;
  const route=vert?[[start[0],b+9+lane,h],[edge,b+9+lane,h]]:[[edge,start[1]+12*sign,h]];
  return around([start,...route,[edge,row,h],[x,row,z+2],[x,y+sign*8,z+1]],pin);
 }
 if(call&&v<0){
  // The top entry of the call point is behind the terminal strip.
  const edge=box.x+Math.sign(x-box.x)*(line?40:34);
  const row=y+(line?22:15);
  const rim=b+(line?8:13);
  return around([start,[start[0],rim,h],[edge,rim,h],[edge,row,h],
   [x,row,h],[x,y+7,z+1]],pin);
 }
 const lip=[start[0]-u*8,start[1]-v*8,h];
 const rise=curve([start,[start[0]+u*2,start[1]+v*2,9],[start[0],start[1],h],lip],10);
 let aim;
 if(panel||call)aim=[x,y+(top&&panel?-1:1)*(full&&panel?8:11),z+1];
 else{
  const dx=box.x-x,dy=box.y-y,r=Math.hypot(dx,dy);
  aim=[x+9*dx/r,y+9*dy/r,z+1.5];
  // On S4 bases the auxiliary clamps sit directly at the side entry.
  // Take the cores around their outside before crossing the open centre.
  if(!vert&&(wide??Math.abs(a-box.x)>55)){
   const side=b+u*(line?18:12);
   return around([start,[a+2*u,side,h],[a-29*u,side,h],aim],pin);
  }
 }
 const reach=Math.min(full?27:20,Math.hypot(aim[0]-lip[0],aim[1]-lip[1])*.44);
 const arc=curve([lip,[lip[0]-u*reach,lip[1]-v*reach,h],[aim[0],aim[1],h],aim]);
 return [...rise,...arc.slice(1),pin];
}
