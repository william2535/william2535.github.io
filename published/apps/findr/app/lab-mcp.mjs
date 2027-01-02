import {curve} from './lab-routing.mjs';
import {pointTerminal} from './lab-zone.mjs?findr_release=pair-6';

// Simplified four-way training strip. Each lead lands in its own clamp.
const pins=order=>Object.fromEntries(order.map((k,i)=>[k,[(i-1.5)*13.6,-22,19]]));
export const mcpPins=pins(['com','in','out','com2']);
const gentPins=pins(['com','com2','out','in']);
export const mcpPinsFor=kit=>kit.gent?gentPins:mcpPins;

export function mcpTail(o,key,kit){
 const [x,y,z]=mcpPinsFor(kit)[key];
 const p=(u,v,h)=>[o.x+u,o.y+v,h];
 return curve([p(x,y+8,z-2.4),p(x,y+24,z-2.4),p(x*.43,2,9),p(x*.43,11,4)]);
}

const red='#cc222b',scarlet='#df3539',oxblood='#92121e',deep='#611421',silver='#bbc6c9',
 ink='#171e25',ivory='#f7f8f3',gold='#d6a75a',yellow='#ffce24';
const {PI}=Math;
// Both backplate layers stop at the same rounded entry. The moulded
// rim fills the edge of the cutout, leaving a clear 26 × 11 mm slot.
const slotY=12,endX=7.5,outer=7.5,inner=5.5,steps=16;
function plate(m,a,b,z,d,c){
 for(const s of [-1,1]){
  const h=b-s*slotY-outer;
  m.box(0,s*(b-h*.5),z,2*a,h,d,c);
  // Bridge the curved end of the slot to the straight side of the case.
  const arc=i=>{
   const t=PI*(i/steps-s*.5);
   return [s*endX+outer*Math.cos(t),slotY+outer*Math.sin(t)];
  };
  for(let i=0;i<steps;i++){
   const [x,y]=arc(i),[X,Y]=arc(i+1);
   m.quad([x,y,z+d],[s*a,y,z+d],[s*a,Y,z+d],[X,Y,z+d],c);
   m.quad([X,Y,z],[s*a,Y,z],[s*a,y,z],[x,y,z],c);
  }
 }
}
function entryRim(m,z,d,c){
 for(const s of [-1,1]){
  const t=-s*PI/2;
  m.ring(s*endX,slotY,z,inner,outer,d,c,t,t+PI,steps);
  m.box(0,slotY+s*(inner+outer)/2,z,2*endX,outer-inner,d,c);
 }
}
function slab(m,x,y,z,w,h,d,r,c,entry=false){
 const a=w*.5-r,b=h*.5-r;
 if(entry)plate(m,a,h*.5,z,d,c);
 else m.box(x,y,z,2*a,h,d,c);
 for(const s of [-1,1]){
  m.box(x+s*(a+r*.5),y,z,r,2*b,d,c);
  for(const t of [-1,1]){
   const u=(s>0?(t>0?0:3):(t>0?1:2))*PI*.5;
   m.ring(x+s*a,y+t*b,z,.001,r,d,c,u,u+PI/2,6);
  }
 }
}
function line(m,x,y,X,Y,z,w,c){
 m.box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+w*.35,w,.15,c,Math.atan2(Y-y,X-x));
}

export function mcpBase(m,kit){
 slab(m,0,0,0,94,94,3.2,3,red,true);
 slab(m,0,0,3.2,89,89,.6,2,oxblood,true);
 entryRim(m,0,3.8,oxblood);
 entryRim(m,3.8,.75,red);
 for(const s of [-1,1]){
  m.box(s*45.3,0,3,3.4,88,19.2,red);
  m.box(0,s*45.3,3,88,3.4,19.2,red);
  for(const t of [-1,1]){
   m.cyl(s*43.9,t*43.9,3,3.1,19.2,red,3.1,20);
   m.cyl(s*40,t*40,3,5,17.9,red,4.6,20);
   m.cyl(s*40,t*40,20.9,2.5,.2,deep,2.5,18);
   m.ring(s*40,t*40,20.9,1.7,2.7,.45,gold,0,2*PI,18);
   m.box(s*41,t*19,4,6,2,11,red);
  }
  slab(m,s*34,6,3.8,11,24,1.4,5,red);
  slab(m,s*34,6,5.2,5.4,18,.2,2.5,deep);
  m.screw(s*34,3,7.1,3.6,s*.3);
 }
 const green=kit.gent?'#187964':'#318c50';
 slab(m,0,-23,4,72,32,2,2,'#145a45');
 for(const s of [-1,1]){
  m.screw(s*32,-25,7.5,2.7,s*.4);
  for(let i=0;i<4;i++)m.box(s*32,-17+i*1.8,6,4,.75,.7,gold);
 }
 m.box(0,-22,6,56,20,9.7,'#124530');
 for(const [k,[x,y,z]] of Object.entries(mcpPinsFor(kit))){
  m.box(x,y,7,13.2,20,9.2,green);
  m.box(x,y-8.6,16.2,13.2,6.3,2.4,ink);
  m.text(pointTerminal([1,k],kit,1),x,y-8.6,18.63,3.7,ivory,0,12.2);
  m.box(x,y+8.2,16.2,7.7,3.5,.6,ink);
  m.box(x,y+7.1,16.8,5.6,1,.3,gold);
  m.ring(x,y,16.2,4.2,5.25,2.25,green,0,2*PI,24);
  m.screw(x,y,z,4.1,x*.08);
 }
 // Switch carrier, sprung lever and locating lugs.
 slab(m,0,30,4,59,17,2,2,'#196046');
 m.box(-5,30,6,23,10,6,ink);
 m.box(-1,24.1,6.8,4,3,4,scarlet);
 m.box(-6,21.5,8,22,1,3,silver,.09);
 m.box(15,30,6,9,4,3,kit.gent?ivory:'#d5ac75');
 for(const s of [-1,1]){
  m.screw(s*25,30,7.6,2.3,s*.24);
  m.box(s*20,40,4,12,3.6,16,red);
  m.box(s*20,39,16,12,4,1.8,scarlet);
 }
}

// Printed house and flame mark above the operating element.
function emblem(m,y,z){
 const path=[[-9,-.5],[0,-7],[9,-.5]],walls=[[-7,-1.8],[-7,7],[-2,7],[-2,1],[2,1],[2,7],[7,7],[7,-1.8]];
 for(const p of [path,walls,[[-5,-3],[-5,-6],[-3,-6],[-3,-4]]])
  for(let i=1;i<p.length;i++)line(m,p[i-1][0],p[i-1][1]+y,p[i][0],p[i][1]+y,z,1.12,ivory);
 const pts=[[-.5,3],[.6,0],[4,-4],[4.6,-8.6],[6,-3],[5,-.5],[7,-2.7],[6,2],[4.5,4.6],[2,5]];
 for(let i=0;i<pts.length;i++){
  const v=j=>[pts[j][0],y+pts[j][1],z+.18];
  m.tri([3,y+1,z+.18],v(i),v((i+1)%pts.length),ivory);
 }
 m.tri([2,y+3,z+.21],[4.3,y-1,z+.21],[3.5,y+3.8,z+.21],red);
}
function element(m,kit,active){
 const {gent,loop}=kit,apollo=loop&&!gent;
 const y=gent?6:1,w=gent?51:76,h=gent?50:38;
 const a=active&&apollo?.17:0;
 const drop=active&&!apollo?(gent?4.2:7.8):0;
 const p=(x,v,z)=>[x*Math.cos(a)-v*Math.sin(a),y+drop+x*Math.sin(a)+v*Math.cos(a),z];
 slab(m,0,y,30.7,w+3,h+3,1.1,1.2,deep);
 m.box(0,y,31.82,w,h,.1,ink);
 if(active&&apollo){
  for(const s of [-1,1])for(let j=0;j<3;j++)
   m.box(s*(35-j*10),y-s*14.5,31.94,5,9,.1,yellow,.22);
 }
 if(active&&gent){
  m.box(0,y-22,31.94,19,6,.14,yellow,.09);
 }else if(active&&!loop){
  m.box(0,y-15.1,31.94,w,7.9,.14,yellow);
  m.text('ACTIVATED',0,y-15,32.10,5.3,ink);
 }
 m.box(...p(0,gent?-drop/2:0,32.12),w,h-(gent?drop:0),.58,ivory,a);
 if(!gent)m.ring(...p(0,0,32.71),5.55,6.4,.25,silver);
 m.cyl(...p(0,0,32.72),gent?5.86:5.45,.48,ink);
 for(const s of [-1,1]){
  m.box(...p(s*18,0,32.72),8.4,5.6,.13,ink,a);
  m.tri(p(s*9,0,32.86),p(s*15.6,-s*6.2,32.86),p(s*15.6,s*6.2,32.86),ink);
 }
 if(apollo)m.text('apollo',...p(0,12,32.8),4.5,ink,a,24);
}
export function mcpFront(m,kit,active=false){
 const {gent,loop}=kit;
 slab(m,0,0,21.9,94,94,1.9,3,deep);
 slab(m,0,0,23.8,96,96,6.4,3,red);
 slab(m,0,0,30.2,95,95,.6,2.8,scarlet);
 element(m,kit,active);
 if(gent){
  m.ring(0,2,30.82,44.1,44.76,.12,oxblood,-.25*PI,1.25*PI,72);
  for(const s of [-1,1])line(m,s*31.4,-29.3,s*31.4,-47.4,30.82,.64,oxblood);
  slab(m,0,-32.5,30.82,51,20,1.1,1.4,oxblood);
  slab(m,0,-32.5,31.93,50,19,.42,1.2,'#d64c48');
  emblem(m,-32.5,32.4);
  for(const s of [-1,1]){
   const lit=active&&s>0;
   m.cyl(s*21.5,-37,32.35,2.5,.25,deep);
   m.cyl(s*21.5,-37,32.6,2.2,.76,lit?'#ff4633':s>0?'#782329':'#304f46',1.72);
   if(lit)m.cyl(s*21.5,-37,33.37,1.1,.14,'#ffbe8e');
  }
  // The red shutter travels up over the lower edge of the white element.
  slab(m,0,37.7,30.82,16,16,1.4,1.8,oxblood);
  m.cyl(0,37.7,32.24,5.2,.36,silver);
  m.cyl(0,37.7,32.6,4.45,.25,ink);
  m.cyl(0,37.7,32.85,3.9,.12,'#475258',3.9,3);
  return;
 }
 // Raised rim hides the corners of the pivoting or dropped element.
 for(const s of [-1,1])m.box(s*42.5,1,30.8,9,41,3.6,red);
 slab(m,0,-32.7,30.8,94.2,29.4,4.1,1.4,red);
 m.box(0,-18.3,34.92,92,.7,.08,scarlet);
 slab(m,0,-32.5,34.94,45,21,.3,1.2,oxblood);
 slab(m,0,-32.5,35.25,44.1,20.2,.3,1,'#c2262d');
 emblem(m,-32.5,35.58);
 if(loop){
  slab(m,0,33.65,30.8,94.3,27.3,4.1,1.4,red);
  m.box(0,20.4,34.92,92,.75,.12,scarlet);
  m.cyl(0,31,34.94,5.4,.41,deep);
  m.cyl(0,31,35.36,4.7,.68,active?'#ff3928':'#715256');
  m.ring(0,31,36.04,3,4.55,.25,active?'#ff9966':'#ab8385');
  for(const a of [PI/4,-PI/4])m.box(0,31,36.3,6.6,1.9,.1,deep,a);
 }else{
  m.box(0,36,30.8,91,21,1.5,oxblood);
  m.box(0,47.9,24.8,23,.4,4.6,ink);
 }
}

// Separate sliding mouldings, attached to the face during assembly.
export function mcpTrim(m,kit){
 if(kit.gent){
  slab(m,0,37.7,32.55,16,16,1.7,1.6,red);
  for(const y of [33,34.7,36.4])m.box(0,y,34.27,11,.68,.37,scarlet);
 }else if(!kit.loop){
  slab(m,0,33.65,32.6,94.3,27.3,2.3,1.4,red);
  m.box(0,20.4,34.92,92,.75,.12,scarlet);
  for(const s of [-1,1])m.box(s*27.45,44,30.86,38,6,1.8,red);
 }
}
function ease(t,a,b){
 const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return f*f*(3-2*f);
}
const release=t=>ease(t,.37,.47)-ease(t,.53,.605);
export function placeTrim(put,front,kit,t=0){
 if(!kit.gent&&kit.loop)return;
 const {x,y,z=0,angle=0,tilt=0,scale=1}=front;
 const travel=scale*(kit.gent?-12.5*(ease(t,.1,.27)-ease(t,.79,.9)):6*release(t));
 put('mcp-trim',x-travel*Math.sin(angle),y+travel*Math.cos(angle),z,scale,{angle,tilt});
}

// KAC MCP1A-R470SF / SC070. The two barbs work together under the
// front edge. Retain the narrow single blade at the back of the tool.
function forkKey(m){
 const nylon='#3d4651',edge='#69727c';
 for(const s of [-1,1]){
  m.box(s*5,10,-1.9,3.1,17,3.8,nylon);
  m.box(s*5.9,4,-1.7,3.2,4,3.4,nylon,s*.4);
  m.box(s*5.4,1.2,-1.5,2.4,2.5,3,nylon);
  m.box(s*5.9,11,1.91,1.2,13,.9,edge);
  m.box(s*3.1,20,-1.85,3.75,9,3.7,nylon,s*.52);
  m.box(s*2.8,28,-1.85,2.7,9,3.7,nylon);
 }
 m.ring(0,28,-2,1.85,4.15,4,nylon,0,2*PI,20);
 m.box(0,37,-1.9,8.2,11,3.8,nylon);
 m.text('KAC',0,37,1.96,3.35,'#a8b1bb',0,7.7);
 m.box(-2.2,48,-1.65,3.7,12.5,3.3,nylon);
 m.box(.4,48,-1.65,5,2.5,3.3,nylon);
 m.box(-2.2,55,-1.2,3.3,3,2.4,edge);
}
// Gent S4-34805 / S4-34899. Rectangular red bow and triangular bit.
function gentKey(m){
 m.tube([[0,0,0],[6,0,0]],3.8,red,3);
 m.tube([[5,0,0],[24,0,0]],3.9,'#e74537',24);
 for(const s of [-1,1]){
  m.box(31.5+s*7.8,0,-2.15,5.4,21,4.3,red);
  m.box(31.5,s*7.8,-2.15,10.25,5.4,4.3,red);
  m.ring(31.5,0,s>0?2.15:-2.55,9.4,10.4,.4,'#ef5444',0,2*PI,32);
 }
}
// Apollo SA5900-908APO / 44251-176APO. Four-lobed white reset tool
// with recessed thumb pad and an open loop at the end.
function apolloKey(m){
 const white='#e1e9ed',grip='#b9ccd5';
 m.tube([[.1,0,0],[9.5,0,0]],2.2,grip,16);
 m.box(3.5,0,-.9,7,6,1.8,white);
 m.box(3.5,0,-3,7,1.8,6,white);
 for(const s of [-1,1]){
  m.box(26,s*5.6,-1.6,13.3,2.2,3.2,white,-s*.2);
  m.box(24,s*2.4,-1.45,10,5,2.9,grip);
 }
 m.ring(33.5,0,-1.6,3.5,5.5,3.2,white,0,2*PI,36);
 m.cyl(15,0,-1.45,8.5,2.9,grip,8.5,32);
 m.ring(15,0,-1.7,6.7,9,3.4,white,.76,2*PI-.76,32);
 m.box(19,-8,-1.6,10,1.9,3.2,white);
}
export function mcpKey(m,kit){
 if(kit.gent)gentKey(m);
 else if(kit.loop)apolloKey(m);
 else forkKey(m);
}

// 0…1 spans approach, insertion, operation and withdrawal. At .60
// the element re-latches. Tool coordinates are relative to its tip.
export function placeKey(put,o,kit,t){
 if(t<=0||t>=1)return;
 const {gent,loop}=kit,{x,y,z=0,scale=1}=o;
 const fly=1-ease(t,.02,.235)+ease(t,.81,1);
 const out=1-ease(t,.23,.365)+ease(t,.69,.81);
 const size=scale*(1-ease(t,.88,1))*ease(t,0,.13);
 if(!loop){
  // Insert the fork under the fascia. Pull the lower section down,
  // then return it to its detent.
  put('mcp-key',x+scale*fly*26,y+scale*(29+22*out+32*fly+6*release(t)),
   z+scale*(27+6*fly),size,{angle:-.34*fly,tilt:-.24*fly});
  return;
 }
 // Both front keys turn about the socket's axis. Gent turns clockwise
 // then back to the stop. Apollo resets on the clockwise turn.
 const rotation=gent?PI*.5*(ease(t,.37,.47)-ease(t,.49,.61)):PI*ease(t,.37,.605);
 const angle=(gent?.44:-PI/4)+rotation;
 const tilt=PI*.5-.93*fly;
 put('mcp-key',x+scale*fly*19,y+scale*((gent?37.7:31)+fly*39),
  z+scale*((gent?27.2:30.5)+15*out+19*fly),size,{angle,tilt});
}
