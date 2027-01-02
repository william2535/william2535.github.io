// Guidance only. checkNetwork decides what the trainer can actually test.
import {inputBank} from './lab-free-network.mjs?findr_release=pair-12';
import {deviceLabels,names} from './lab-intruder-circuit.mjs?findr_release=pair-12';

import {inputDetector as detector} from './lab-free-board.mjs?findr_release=pair-12';
const title=o=>names[o.type]+' '+o.id;
const pin=(r,s,i)=>r.stripped===false?null:r.ends?.[s+':'+i];
const prefer=(keys,chosen)=>[...new Set(keys.includes(chosen)?[chosen,...keys]:keys)];
const lines=(run,side)=>Array.from({length:run.count},(_,line)=>({
 run,side,line,source:pin(run,side,line),field:pin(run,1-side,line)
}));

// Match the four to six roles once each, even if colours were swapped or
// the installer started with the last core. A correct pair outranks all
// partial matches, then preserve the panel screw in a conflict.
function assign(cores,targets,offset){
 const size=1<<targets.length,plans=Array(size);
 plans[0]={score:0};
 for(const c of cores){
  for(let mask=size-1;mask>=0;mask--){
   const prior=plans[mask];
   if(!prior)continue;
   for(let i=0;i<targets.length;i++){
    const bit=1<<i;
    if(mask&bit)continue;
    const a=targets[i].includes(c.source),b=c.field==='d'+(i+offset);
    const score=prior.score+(a&&b?200:a?20:b?16:0)+(i+offset===c.line?1:0);
    if(score>(plans[mask|bit]?.score??-1))plans[mask|bit]={score,prior,c,i};
   }
  }
 }
 const selected=new Map();
 for(let plan=plans[size-1];plan?.c;plan=plan.prior)selected.set(plan.c,plan.i);
 return selected;
}

function recommend(job,targets,roles,advise,checked=false,offset=0){
 const selected=assign(job.cores,targets,offset);
 for(const c of job.cores){
  const {run,side,line,source,field}=c;
  let i=selected.get(c);
  // Parallel paths and shared returns can legitimately serve a screw twice.
  if(i==null&&field)i=targets.findIndex((keys,n)=>field==='d'+(n+offset)&&keys.includes(source));
  // A verified path can share supply or return screws with another
  // cable. Never tell the user to land empty spares on that path.
  if(i==null||i<0||checked&&(!source||!field)){
   advise(run,side,line,[],'Spare');
   advise(run,1-side,line,[],'Spare');
   continue;
  }
  const role=roles[i];
  advise(run,side,line,prefer(targets[i],source),role);
  advise(run,1-side,line,['d'+(i+offset)],role);
 }
}

function preferences(job,bank,report){
 const {device,cores}=job;
 const known=report.zones.find(z=>z.id===job.panel.id&&z.devices.includes(device.id));
 // Honour a wired input before a named but empty one. A common alone can
 // belong to two zones, so rank it below a numbered input screw.
 return [...bank.inputs].map(([zone,[signal,common]])=>{
  let score=known?.zone===zone?(known.devices[0]===device.id?100:80):0;
  if(cores.some(c=>c.source===signal))score+=20;
  if(cores.some(c=>c.source===signal&&c.field==='d2'))score+=10;
  if(cores.some(c=>c.source===common&&(!c.field||c.field==='d3')))score+=4;
  if(Object.hasOwn(job.panel.zoneNames||{},zone))score++;
  return {zone,score};
 }).sort((a,b)=>b.score-a.score||Number(a.zone)-Number(b.zone));
}

export function intruderPath(board,kit,pins,report,advise){
 const objects=new Map(board.objects.map(o=>[o.id,o]));
 const panels=board.objects.filter(o=>o.type==='panel');
 const devices=new Map(),keypads=new Map(),links=[],shared=[];
 let note='',spare='';
 const suggest=(r,side,line,targets,role)=>{
  if(role==='Spare'&&pin(r,side,line)){
   spare||='Release unused core '+(line+1)+' on cable '+(board.runs.indexOf(r)+1)+'. Leave both ends free.';
  }
  advise(r,side,line,targets,role);
 };
 const reject=(run,reason)=>{
  note||=reason;
  for(let i=0;i<run.count;i++)for(const side of [0,1])advise(run,side,i,[],'Check cable route');
 };
 if(!panels.length){
  const message='Place a panel to start an input.';
  for(const r of board.runs)reject(r,message);
  return message;
 }
 const bank=inputBank(kit,panels[0],pins);
 for(const [index,r] of board.runs.entries()){
  const ends=[r.a,r.b].map(k=>objects.get(Number(k.split(':')[0])));
  const side=ends.findIndex(o=>o?.type==='panel'),box=ends.find(o=>o?.type==='box');
  if(box){reject(r,'Fit a device on Box '+box.id+'.');continue}
  if(ends.some(o=>!o)||ends.every(o=>o.type==='panel')){
   reject(r,'Route cable '+(index+1)+' from a panel to a device.');continue;
  }
  if(!bank.keypad.length&&ends.some(o=>o.type==='keypad')){
   reject(r,'Remove cable '+(index+1)+'. The keypad is wireless in this exercise.');continue;
  }
  if(side<0){
   (ends.every(o=>o.type==='keypad')?links:shared).push({ends,r});
   continue;
  }
  const panel=ends[side],device=ends[1-side],jobs=detector(device)?devices:keypads;
  const job=jobs.get(device.id)||{panel,device,cores:[]};
  if(job.panel!==panel){
   reject(r,'Choose one panel for '+title(device)+'.');
   continue;
  }
  job.cores.push(...lines(r,side));
  jobs.set(device.id,job);
 }
 const used=new Map(panels.map(o=>[o.id,new Set()]));
 const ordered=[...devices.values()];
 for(const job of ordered)job.choices=preferences(job,bank,report);
 ordered.sort((a,b)=>(b.choices[0]?.score||0)-(a.choices[0]?.score||0)||a.device.id-b.device.id);
 for(const job of ordered){
  const {device,panel,cores}=job,occupied=used.get(panel.id);
  const choice=job.choices.find(c=>!occupied.has(c.zone));
  const skip=device.type==='contact'?2:0;
  if(!choice||cores.length<4-skip){
   const msg=!choice?'No free input on Panel '+panel.id+' for '+title(device)+'.':'Use a 4-core cable for '+title(device)+'.';
   for(const run of new Set(cores.map(c=>c.run)))reject(run,msg);
   continue;
  }
  const zone=choice.zone;
  occupied.add(zone);
  const [signal,common]=bank.inputs.get(zone);
  const slot=[...bank.inputs.keys()].indexOf(zone)%2;
  const supply=bank.power.map(options=>prefer(options,options[slot]));
  const targets=[...supply,[signal],[common]];
  const roles=['Supply +','Supply −',...deviceLabels(kit,0).slice(2)].map(label=>'Zone '+zone+' · '+label);
  recommend(job,targets.slice(skip),roles.slice(skip),suggest,report.zones.some(z=>z.id===panel.id&&z.ok&&z.devices.includes(device.id)),skip);
 }

 // A keypad bus can continue through an already fed keypad. Start at the
 // panel and follow the connection in either drawing direction.
 const labels=deviceLabels(kit,2);
 const bus=bank.keypad.map((_,i)=>['d'+i]);
 const followed=new Set();
 for(const job of keypads.values()){
  if(job.cores.length<bank.keypad.length){
   for(const run of new Set(job.cores.map(c=>c.run)))reject(run,'Use a 6-core cable for '+title(job.device)+'.');
   continue;
  }
  recommend(job,job.peer?bus:bank.keypad.map(id=>[id]),labels.map(label=>title(job.device)+' · '+label),
   suggest,report.keypads?.[job.device.id]===job.panel.id);
  for(const {ends,r} of links){
   const side=ends.indexOf(job.device);
   if(side<0)continue;
   const other=ends[1-side];
   if(keypads.has(other.id))continue;
   followed.add(r);
   keypads.set(other.id,{panel:job.panel,device:other,cores:lines(r,side),peer:true});
  }
 }
 for(const {ends,r} of links){
  if(followed.has(r))continue;
  if(!ends.every(o=>keypads.has(o.id)))reject(r,'Cable a keypad to the panel bus first.');
  else if(keypads.get(ends[0].id).panel!==keypads.get(ends[1].id).panel)reject(r,'Keep keypad buses on separate panels.');
  else recommend({cores:lines(r,0)},bus,labels.map(label=>'Keypad bus · '+label),suggest,report.ok);
 }
 for(const {ends,r} of shared){
  // A detector cannot forward another independent input through its alarm
  // screws. Only keep existing shared paths that pass the actual net check.
  if(ends.every(o=>report.zones.some(z=>z.ok&&z.devices.includes(o.id)))){
   for(const c of lines(r,0)){
    const linked=c.source&&c.field;
    suggest(r,0,c.line,linked?[c.source]:[],linked?'Shared connection':'Spare');
    suggest(r,1,c.line,linked?[c.field]:[],linked?'Shared connection':'Spare');
   }
  }else reject(r,'Run a separate input cable to each detector.');
 }
 for(const o of board.objects){
  if(detector(o)&&!devices.has(o.id)&&!(o.wireless&&kit.pins[o.wirelessSlot]?.length===0))
   note||='Cable '+title(o)+' to a free panel input.';
  if(o.type==='keypad'&&bank.keypad.length&&!keypads.has(o.id))note||='Cable '+title(o)+' to a panel bus.';
 }
 if(!board.objects.some(detector))note||='Fit a detector to start an input.';
 return note||spare;
}
