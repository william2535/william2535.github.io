import {addSheath,saddle,smooth,stripJaw} from './lab-sheath.mjs';
import {leads} from './lab-intruder-circuit.mjs?findr_release=pair-12';

const standard=leads.slice(0,4);
const white='#f1f2ef',silver='#b3c1cb',ink='#344654',dark='#1f2b39',copper='#e17d32';
const profile={colour:white,dim:'#d6dad8',selected:'#ffffff',preview:'#d9edff',cutback:22};
const lane=(i,n)=>i-(n-1)/2;
const side=(i,n,reverse)=>lane(i,n)*(reverse?4.4:-4.4);
const tube=(m,x,y,z,length,r,colour,segments=16)=>
 m.tube([[x,y,z],[x+length,y,z]],r,colour,segments);

// Preserve conductor order from the cabinet to the device even though the
// moulded ends face in opposite directions. RF legs have no physical cable.
export function alarmOutlet(path,line,colors=standard,reverse=false){
 if(!colors[line]||!path?.length)return null;
 const [x,y]=path.at(reverse?-1:0);
 for(let i=1;i<path.length;i++){
  const [u,v]=path.at(reverse?-1-i:i);
  const d=Math.hypot(u-x,v-y);
  if(!d)continue;
  const k=side(line,colors.length,reverse)/d;
  return [x-(v-y)*k,y+(u-x)*k,4];
 }
 return null;
}

function tails(m,colors,reverse,length){
 for(const [i,colour] of colors.entries()){
  const outer=side(i,colors.length,reverse);
  // Two staggered rows under the jacket open into a single flat fan.
  const path=[.16,.26,.38,.5,.62,.74,.86,1.04].map(u=>{
   const f=smooth(u,.25,.92);
   return [length*u,outer*(1-.79*f),(i%2?-.96:.96)*f];
  });
  m.tube(path,1,colour,10);
  tube(m,0,outer,0,length*.17,.69,copper,8);
 }
}

export function addAlarmCable(gl,put,path,{colors=standard,...options}={}){
 if(!colors.length||!path?.length)return;
 addSheath(gl,put,path,options,{...profile,key:'alarm/'+colors.join(''),
  outlet:(m,reverse,length)=>tails(m,colors,reverse,length)});
}

// Magnified cutaway. The sleeve travels off the still-packed bundle, then
// the comb grips all the insulation ends in their individual grooves.
const split=-21,cut=35,tip=49,axis=10.6,pitch=11;
function jacket(m,length,label,at){
 tube(m,0,0,0,length,10.2,white,48);
 for(const sign of [-1,1]){
  tube(m,0,sign*7.5,6.87,length,.14,sign<0?'#cad3d3':'#fafcfb',6);
  m.box(at+sign*18,0,10.17,.76,3.6,.17,'#85939b');
 }
 m.text(label,at,0,10.29,4.8,ink,0,31);
}
function fan(m,colors,spread){
 for(const [i,colour] of colors.entries()){
  const row=lane(i,colors.length);
  const path=Array.from({length:17},(_,j)=>{
   const u=j/16,f=spread*smooth(u,.02,.91);
   return [split-1+(cut-split+1)*u,row*(2.4+(pitch-2.4)*f),(i%2?-2.3:2.3)*(1-f)];
  });
  m.tube(path,2.26,colour,16);
 }
}
function strands(m){
 tube(m,0,0,0,tip-cut,.5,copper,10);
 for(let j=0;j<6;j++){
  const path=Array.from({length:9},(_,k)=>{
   const a=j*Math.PI/3+k*.23;
   return [(tip-cut)*k/8,.91*Math.cos(a),.91*Math.sin(a)];
  });
  m.tube(path,.5,j%2?'#ffaf58':'#a6471d',8);
 }
}
function comb(m,count){
 const width=pitch*count;
 m.box(7,0,13.1,14,width,3.9,dark);
 m.box(7,0,17,14,width-1,1,silver);
 m.box(.45,0,9,.9,width,9.4,'#e1e6e9');
 m.box(2,0,17.8,1.4,width,.6,'#70828d');
 for(let i=0;i<count;i++){
  const y=lane(i,count)*pitch;
  m.box(8.5,y,18,9,5.2,.65,ink);
  for(let k=0;k<4;k++)m.box(5.6+k*2,y,18.6,.7,4,.35,dark);
  if(i){
   m.box(7,y-pitch/2,7,14,3,6.1,dark);
   m.screw(9,y-pitch/2,18.9,1.63,i*.41);
  }
 }
}

export function alarmStripDetail(gl,put,t,colors=standard){
 const count=colors.length;
 if(!count)return;
 function emit(id,make,x,y=0,z=axis,scale=1,props={}){
  const key='alarm/strip/'+id;
  gl.mesh(key,make);
  put(key,x,y,z,scale,props);
 }
 const peel=smooth(t,.16,.44),sheath=split+peel*145;
 const slide=smooth(t,.67,.92),carriage=cut+slide*96;
 // Quantise the bending mesh only. The two sliding cuts move continuously.
 const frame=Math.round(24*smooth(t,.35,.57)),spread=frame/24;
 emit('jacket',m=>jacket(m,140,'ALARM',110),split-140);
 emit('clamp',saddle,-82,0,0,2.56);
 emit('lip',m=>m.ring(0,0,-.25,8.7,10.24,.65,'#d1d5d4',0,2*Math.PI,40),
  split,0,axis,1,{tilt:-Math.PI/2});
 emit('fan/'+colors.join('')+'/'+frame,m=>fan(m,colors,spread),0,0,axis,1,{finish:.08});
 for(const [i,colour] of colors.entries()){
  const y=lane(i,count)*(2.4+(pitch-2.4)*spread);
  const z=axis+(i%2?-2.3:2.3)*(1-spread);
  emit('copper',strands,cut,y,z,1,{finish:.08});
  if(slide<1)emit('sleeve/'+colour,m=>tube(m,0,0,0,tip-cut,2.26,colour),carriage,y,z);
 }
 if(peel<1){
  emit('offcut/'+count,m=>jacket(m,tip-split,count+' CORE',45),sheath);
  if(t>0)for(const s of [-1,1]){
   const gap=7.95+65*(1-smooth(t,.01,.134));
   emit('jaw/'+s,m=>stripJaw(m,s),sheath+8,s*gap,0);
  }
 }
 if(t>.492&&slide<1){
  emit('comb/'+count,m=>comb(m,count),carriage+98*(1-smooth(t,.5,.64)),0,0);
  for(const s of [-1,1]){
   const gap=pitch*count/2+65*(1-smooth(t,.51,.65));
   emit('jaw/'+s,m=>stripJaw(m,s),carriage+5.76,s*gap,3,.72);
  }
 }
}

// Cable order is independent of where the terminals sit on a particular
// keypad. Red/black and yellow/blue each have their own helix. Additional
// conductors on five- and six-core runs are dressed individually.
const mates=[1,0,3,2];
export const alarmPeer=line=>mates[line];

// Sample by distance so the twist pitch is independent of route point
// density. Parallel transport keeps both strands in phase through a bend.
export function twistPath(path,line,amount,radius=1.05,ends){
 if(alarmPeer(line)==null||path.length<2)return path;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 const distances=[0];
 for(let i=1;i<path.length;i++)distances.push(distances[i-1]+Math.hypot(...sub(path[i],path[i-1])));
 const length=distances.at(-1);
 if(length<2*radius)return path;
 const samples=Math.min(512,Math.max(8,Math.ceil(length/(1.65*radius))));
 const target=Math.min(1,Math.max(0,Number(amount)||0))*length;
 let j=1,normal=ends?.[0];
 const frames=Array.from({length:samples+1},(_,i)=>{
  const d=i*length/samples;
  while(j<path.length-1&&distances[j]<d)j++;
  const v=sub(path[j],path[j-1]),axis=unit(v);
  const u=(d-distances[j-1])/(distances[j]-distances[j-1]||1);
  if(!normal||Math.hypot(...cross(axis,normal))<1e-4)
   normal=Math.abs(axis[0])<.8?[1,0,0]:[0,1,0];
  const binormal=unit(cross(axis,normal));
  normal=cross(binormal,axis);
  return {d,point:path[j-1].map((x,k)=>x+v[k]*u),normal,binormal};
 });
 // At a split, turn the winding just enough to face the outgoing wires.
 // Both strands keep their full diameter instead of meeting at the axis.
 let turn=2*Math.PI/(18*radius);
 if(ends&&target>0){
  const last=frames.at(-1);
  const project=a=>a.reduce((sum,x,i)=>sum+x*ends[1][i],0);
  const phase=Math.atan2(project(last.binormal),project(last.normal));
  const turns=Math.round((turn*target-phase)/(2*Math.PI));
  turn=(phase+turns*2*Math.PI)/target;
 }
 return frames.map(({d,point,normal,binormal},i)=>{
  if(!ends&&(!i||i===samples))return i?path.at(-1):path[0];
  const angle=Math.min(d,target)*turn;
  const taper=ends?1:Math.min(1,d/(2*radius),(length-d)/(2*radius));
  const r=radius*1.1*(line%2?-1:1)*taper;
  return point.map((x,k)=>x+r*(Math.cos(angle)*normal[k]+Math.sin(angle)*binormal[k]));
 });
}
