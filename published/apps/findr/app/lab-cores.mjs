import {curve} from './lab-routing.mjs';
import {pairId,pointName} from './lab-zone.mjs?findr_release=pair-6';
import {deviceLabels} from './lab-intruder-circuit.mjs?findr_release=pair-10';

export const endId=({run,line,side})=>[run,line,side].join('-');
export const isSeated=(job,run,line,side)=>job?.ends?.get([run,line,side].join('-'));

// Bring each insulated conductor out of the cable mouth. Allow a loop
// of slack in front of the plate and fan out the bared tips below it.
export function looseCore(gl,put,loose,opt){
 const {run,line,side,origin,color,object:o,count,alarm}=opt;
 const [x,y,z]=origin;
 const panel=opt.panel??(alarm&&!side);
 const radius=alarm?1.05:1.49;
 const lane=line-(count-1)*.5;
 const bank=alarm?0:(side?-1:1);
 const u=opt.tipX??(alarm?(panel?x*.8:o.x)+lane*12:o.x+bank*23+lane*15);
 const v=opt.tipY??(alarm?(panel?y+31:o.y+65):o.y+(panel?76:64)+lane*5);
 const h=Math.max(z+12,(o.z||0)+(alarm||panel?44:33))+line*1.4;
 const mouth=[x,y,h-9];
 const start=[x,y,z-1],tip=[u+lane*1.1,v+7,h-4];
 const pin=[u,v,h-3];
 const id=endId(opt);
 loose.push({id,run,line,side,tip,origin,color});
 if(loose.drag?.id===id)return;
 const key='core/'+JSON.stringify([id,start,pin,color,h]);
 gl.mesh(key,m=>{
  const approach=curve([start,[x,y,z+5],[x,y-2,h-13],mouth],7);
  const fall=curve([mouth,[x,y-9,h+5],[u-lane*2,v-26,h+9],pin],16);
  m.tube([...approach,...fall.slice(1)],radius,color,10);
  m.tube([pin,tip],radius*.66,'#e29654',10);
 });
 put(key,0,0,0,1,{finish:.16});
}

const response=(ok,title,detail='')=>({ok,title,detail,text:[title,detail].filter(Boolean).join(' ')});
const occupied=()=>response(false,'Terminal in use','Choose a free screw or undo the previous connection.');
function countLinks(z,alarm){return alarm?z.links.reduce((a,row)=>a+row.length,0):z.linked}
export function seatEnd(s,z,core,pin){
 const {job,alarm,kit}=s,{run,line,side}=core;
 if(!job?.stripped[run]||!pin||![0,1].includes(side))return response(false,'Choose a stripped end');
 const id=endId(core),otherId=endId({...core,side:1-side});
 const ends=job.ends??=new Map(),other=ends.get(otherId);
 const device=job.board.legs[run]?.device;
 if(ends.has(id)||(alarm?z.links[device].includes(line):z.links[run][line]))return occupied();
 let p,name;
 if(alarm){
  if(z.devices?.[device]==='contact'&&line<2)return response(false,'Spare core','Leave both ends free.');
  const pins=kit.pins[device];
  const right=pin.side===(side?'d':'p')&&pin.run===run&&pins[line]&&
   (side?line===pin.i:pins[line]===pins[pin.i]);
  if(!right)return response(false,'Check the core','Use the matching terminal on this cable.');
  name=side?deviceLabels(kit,device)[pin.i]:pins[pin.i].label;
  p={side:pin.side,i:pin.i};
 }else{
  p=pin.p;
  if(z.used(p)||[...ends.values()].some(q=>pairId(q)===pairId(p)))return occupied();
  if(!z.accepts(run,line,side,p))return response(false,'Check the terminal','That screw does not match this core.');
  name=pointName(p,kit,z.mcp);
 }
 z.clear();
 let result=response(true,name+' connected','Carry on with any loose end.');
 if(other){
  const [a,b]=side?[other,p]:[p,other];
  if(alarm){
   if(z.stage==='setup')z.next();
   const before=z.leg;
   z.selectWire(device);
   z.pick('p',a.i);
   const r=z.pick('d',b.i);
   z.selectWire(before);
   if(!r?.ok)return response(false,r?.text||'Check the connection');
   result=response(true,r.text);
  }else{
   result=z.pick(run,a);
   if(result.ok===null)result=z.pick(run,b);
   if(!result.ok){z.clear();return result}
  }
  ends.delete(otherId);
 }else ends.set(id,p);
 (job.endHistory??=[]).push({id,other,otherId,run,line,device,n:countLinks(z,alarm)});
 return result;
}
// The magnifier can be used halfway through a conductor. Keep its
// first screw, and make Undo restore that same half-fitted conductor.
export function assistedPick(s,z,leg,p){
 const job=s.job,alarm=s.alarm;
 const run=alarm?job?.board.legs.findIndex(l=>l.device===leg):leg;
 if(!alarm&&job?.ends?.size){
  for(const [id,screw] of job.ends){
   const [cable,line,side]=id.split('-').map(Number);
   if(cable!==run&&pairId(p)===pairId(screw)){
    z.clear();return occupied();
   }
   if(cable===run&&z.accepts(run,line,side,p)&&pairId(p)!==pairId(screw)){
    z.clear();return response(false,'End already connected','Start at the connected screw or undo the end first.');
   }
  }
 }
 const result=alarm?z.pick(p.side,p.i):z.pick(leg,p);
 if(!result?.ok||!job||run<0)return result;
 const line=alarm?z.links[leg].at(-1):result.line;
 for(const side of [0,1]){
  const otherId=endId({run,line,side}),other=job.ends?.get(otherId);
  if(!other)continue;
  const id=endId({run,line,side:1-side});
  job.ends.delete(otherId);
  job.endHistory.push({id,other,otherId,run,line,device:leg,n:countLinks(z,alarm)});
  return result;
 }
 if(s.wood)(job.endHistory??=[]).push({pair:true,run,line,device:leg,n:countLinks(z,alarm)});
 return result;
}
export function undoEnd(s,z){
 const {job,alarm}=s;
 const last=job?.endHistory?.at(-1);
 if(!last||last.n!==countLinks(z,alarm)||z.first)return false;
 job.endHistory.pop();
 if(last.other||last.pair){
  if(alarm){
   const before=z.leg;z.selectWire(last.device);z.undo();z.selectWire(before);
  }else z.undo();
  if(last.other)job.ends.set(last.otherId,last.other);
 }else job.ends.delete(last.id);
 return true;
}
