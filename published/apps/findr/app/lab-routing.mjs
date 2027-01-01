// Cable runs lie in the mounting plane. The pair enters each back box
// from behind. Only the short dressed ends rise to the terminal clamps.
const plane=.08;
const pt=(x,y)=>[x,y,plane];
export function curve([a,b,c,d],steps=16){
 return Array.from({length:steps+1},(_,j)=>{
  const t=j/steps,s=1-t;
  return a.map((x,k)=>x*s*s*s+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);
 });
}

// Round the two turns of a shared service route. Offset the radii as
// well as the straights so the conductors remain parallel on each bend.
function bends(a,b,c,d,r,endRadius=r){
 const near=(p,q,r)=>{
  const t=r/Math.hypot(q[0]-p[0],q[1]-p[1]);
  return pt(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]));
 };
 const turn=(p,q,e,r)=>{
  const u=near(q,p,r),v=near(q,e,r);
  const handle=w=>w.map((x,i)=>x+.55228475*(q[i]-x));
  return curve([u,handle(u),handle(v),v],10);
 };
 return [a,...turn(a,b,c,r),...turn(b,c,d,endRadius),d];
}

export function run(a,b,line,{vertical,full,first,back,count}){
 const gap=line?2.85:-2.85;
 if(full&&back){
  // Close the loop outside the rack, away from the optical heads.
  if(vertical){
   const x=Math.max(124,count*63+21)+gap;
   return bends(pt(a.x+41,a.y+gap),pt(x,a.y+gap),pt(x,b.y-gap),pt(b.x+38,b.y-gap),23+gap);
  }
  const y=a.y+96+gap,x=b.x-23-gap;
  return bends(pt(a.x+gap,a.y+41),pt(a.x+gap,y),pt(x,y),pt(x,b.y+46),21+gap);
 }
 if(full&&first&&vertical&&count>1){
  // In portrait the rack is centred below the cabinet. Leave the
  // cabinet on its left, then turn down into the first detector.
  const x=a.x-40+gap,y=b.y-62+gap,u=b.x+gap;
  return bends(pt(x,a.y+45),pt(x,y),pt(u,y),pt(u,b.y-39),10+gap,10-gap);
 }
 if(vertical&&(!full||first)){
  const d=Math.sign(b.y-a.y);
  return [pt(a.x+gap,a.y+(first?45:d*40)),pt(b.x+gap,b.y-d*40)];
 }
 const d=Math.sign(b.x-a.x);
 return [pt(a.x+(first?38:d*40),a.y+gap),pt(b.x-d*40,b.y+gap)];
}
export function tail(p,o,panel,top,full){
 const [x,y,z]=p;
 if(panel){
  const dir=top?-1:1,h=full?18:19;
  return curve([p,[x,y+dir*h*.7,z],[x,y+dir*h,3+z*.34],[x,y+dir*h,1]]);
 }
 // Approach each screw along its radial axis, leaving adjacent markings
 // accessible. Splay the two closely spaced common terminals at the root.
 const a=Math.atan2(y-o.y,x-o.x),c=Math.cos(a),s=Math.sin(a);
 const point=(r,h)=>[o.x+c*r,o.y+s*r,h];
 return curve([p,point(28,z),point(10,z+2),point(6,1)]);
}

export function panelLead(a,b,left,vertical,top){
 const [x,y,z]=a,dx=left?-2.65:2.65,dir=top?-1:1;
 if(vertical&&!top){
  const end=pt(b.x+dx,b.y-60);
  return [...curve([a,[x,y+21,z],[end[0],end[1]-17,3],end],26),pt(end[0],b.y-40)];
 }
 if(vertical){
  const u=-56-dx,v=y-(left?13:21.5),end=pt(b.x-dx,b.y-40);
  const side=[u,y+8,14];
  return [...curve([a,[x,v-9,z],[u,v-9,18],side]),
   // Ease the outside bend lower to keep clearance across the diagonal.
   ...curve([side,[u,end[1]-9+dx,10],[end[0],end[1]-36+dx,4],end]).slice(1)];
 }
 const r=left?19:12.5;
 const elbow=[x+r,y+dir*r,z-1],exit=[b.x-86,elbow[1],z-1];
 const end=pt(b.x-49,b.y-dx*dir);
 return [...curve([a,[x,y+dir*r*.56,z],[x+r*.44,elbow[1],z],elbow],10),
  ...curve([exit,[exit[0]+16,exit[1],z-1],[end[0]-15,end[1],plane],end],22),
  pt(b.x-39,end[1])];
}
