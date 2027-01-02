// Practice CFP / Sigma only. Trace the cable route even before the ends
// have been stripped. checkPower remains the authority for a powered test.
import {changeRun} from './lab-free-board.mjs?findr_release=pair-12';
import {sounderCircuits,sounderPair} from './lab-sounder.mjs';
const zones=Array.from({length:8},(_,i)=>i+1);
const panelPair=n=>typeof n==='string'?sounderPair(n):n===1?['plus','minus']:n===2?['twoPlus','twoMinus']:['z'+n+'Plus','z'+n+'Minus'];
const title=n=>typeof n==='string'?n:'Zone '+n;
const field=o=>o?.type==='smoke'||o?.type==='mcp'||o?.type==='sounder';
const name=o=>(o.type==='sounder'?'Sounder ':o.type==='mcp'?'Call point ':o.type==='box'?'Box ':o.head===false?'Base ':o.sensor==='heat'?'Heat ':'Smoke ')+o.id;
const pin=(edge,i)=>edge.run.stripped===false?null:edge.run.ends?.[edge.side+':'+i];
const chosen=edge=>[pin(edge,0),pin(edge,1)];
const preferred=(targets,used)=>targets.includes(used)&&used!==targets[0]?[used,...targets.filter(k=>k!==used)]:targets;

function contacts(o,zone,out){
 if(o.type==='panel')return panelPair(zone).map(k=>[k]);
 const feed=out?'out':'in',common=out?'com2':'com';
 // Both L2 screws on the base share a rail. A call point has distinct
 // incoming and outgoing negatives, even though their signs are the same.
 return o.type==='smoke'?[[feed,feed+'2'],[common,out?'com':'com2']]:[[feed],[common]];
}

function orientation(edge,zone){
 const sides=[edge,edge.other];
 const pairs=sides.map((e,i)=>contacts(e.owner,zone,i===0));
 // Preserve a correctly wired pair in either colour order. If one end is
 // reversed, prefer the source end. A fresh cable starts brown + and blue −.
 const score=flip=>pairs.reduce((sum,pair,s)=>sum+(s?2:3)*
  pair.filter((keys,i)=>keys.includes(pin(sides[s],i^flip))).length,0);
 return {sides,pairs,flip:score(1)>score(0)?1:0};
}
function recommend(edge,zone,advice){
 const {sides,pairs,flip}=orientation(edge,zone);
 let done=true;
 for(const line of [0,1]){
  const i=line^flip;
  for(const [s,e] of sides.entries()){
   const actual=pin(e,line),targets=preferred(pairs[s][i],actual);
   if(!targets.includes(actual))done=false;
   advice.push({e,line,actual,targets,sounder:typeof zone==='string',role:title(zone)+' · '+(i?'Common −':'Feed +')});
  }
 }
 return done;
}

// Trace the whole radial before offering any targets. A sounder at the
// first gland alone cannot distinguish a sounder circuit from a mixed run.
function traceRadials(board,kit){
 const outputs=sounderCircuits(kit);
 const circuits=[...zones,...outputs];
 const zoneOf=k=>circuits.find(n=>panelPair(n).includes(k));
 const panels=board.objects.filter(o=>o.type==='panel');
 const objects=new Map(board.objects.map(o=>[String(o.id),o]));
 const at=new Map(board.objects.map(o=>[o,[]]));
 const advised=new Set(),number=new Map(),paths=[];
 let topology=panels.length?'':'Place a panel to start a zone.';
 for(const [index,run] of board.runs.entries()){
  number.set(run,index+1);
  const ends=[run.a,run.b].map((key,side)=>({run,side,owner:objects.get(String(key).split(':')[0])}));
  for(const e of ends){
   e.other=ends[1-e.side];
   at.get(e.owner)?.push(e);
   if(!e.owner)topology||='Replace cable '+(index+1)+' to reach a fitted device.';
   if(e.owner?.type==='box')topology||='Fit a base, call point or sounder on '+name(e.owner)+'.';
  }
 }
 if(panels.length&&!board.objects.some(field))topology||='Fit a detector, call point or sounder to start a circuit.';
 const reached=new Set();
 for(const panel of panels){
  const used=new Set(),spares=new Set();
  for(const e of [...(panel.eols||[]),panel.eol].filter(Boolean)){
   spares.add(zoneOf(e.a));spares.add(zoneOf(e.b));
  }
  // Keep both screws of a partly used output free of other cables, even
  // when the other route is incomplete or incorrectly feeds a detector.
  const occupied=new Set(at.get(panel).flatMap(chosen).map(zoneOf).filter(n=>outputs.includes(n)));
  const available=outputs.filter(n=>!spares.has(n)&&!occupied.has(n));
  // Reserve complete pairs before partial or empty cables. A second
  // radial sharing those screws needs a separate free pair on this panel.
  const starts=at.get(panel).map(edge=>{
   const output=edge.other.owner?.type==='sounder',options=output?outputs:zones;
   const keys=chosen(edge),selected=keys.map(zoneOf).filter(n=>options.includes(n));
   const complete=selected.length===2&&selected[0]===selected[1]&&keys[0]!==keys[1];
   return {edge,selected,options,output,priority:complete?3:selected.length===1?2:selected.length?1:0};
  }).sort((a,b)=>b.priority-a.priority||a.edge.run.id-b.edge.run.id);
  for(const {edge,selected,options,output} of starts){
   const path=[];
   let current=edge,issue='';
   while(current){
    const o=current.other.owner;
    if(!field(o)){
     if(o?.type==='panel')issue='Remove cable '+number.get(current.run)+' to the panel. End the radial at the last device.';
     else issue='Complete the device at cable '+number.get(current.run)+'.';
     break;
    }
    if(output!==(o.type==='sounder')){issue='Separate sounders from detectors and call points at cable '+number.get(current.run)+'.';break}
    if(reached.has(o)){issue='Remove the extra path to '+name(o)+'.';break}
    reached.add(o);path.push(current);
    const onward=at.get(o).filter(e=>e.run!==current.run);
    if(onward.length>1){issue='Keep one onward cable at '+name(o)+'. Move the branch to the end or a spare circuit.';break}
    current=onward[0];
   }
   if(issue){topology||=issue;continue}
   const zone=selected.find(n=>!used.has(n))||(output?available.find(n=>!used.has(n)):
    options.find(n=>!used.has(n)&&!spares.has(n))||options.find(n=>!used.has(n)));
   // Other sheathed cables may have provisional hints, never physical claims.
   paths.push({path,zone,output,free:available[0]});
   if(!zone){topology||=output?'All sounder pairs are used on panel '+panel.id+'. Extend a sounder circuit.':'All eight pairs on panel '+panel.id+' are used. Extend an existing radial.';continue}
   used.add(zone);
   for(const e of path)advised.add(e.run);
   if(spares.has(zone))topology||='Remove the panel EOL bypassing '+title(zone)+'.';
  }
 }
 const detached=board.objects.find(o=>field(o)&&!reached.has(o)&&at.get(o).length<2);
 if(detached)topology||='Cable '+name(detached)+(detached.type==='sounder'?
  ' to a sounder output or the last sounder.':' to a free panel zone or the end of a radial.');
 if(board.runs.some(r=>!advised.has(r)))topology||='Break the disconnected ring and cable one end to the panel.';
 return {panels,paths,advised,topology};
}

// Only triggered by stripping the feed or fitting the missing sounder.
// Never run on general edits, so releasing either panel core is permanent.
function landSounder(board,kit,matches){
 if(!board||kit?.loop||typeof kit?.activeEol!=='boolean')return board;
 const route=traceRadials(board,kit).paths.find(r=>r.output&&matches(r.path));
 if(!route?.free)return board;
 const edge=route.path[0],{run,side}=edge;
 if(!run.stripped||route.path.some(e=>e.run.count!==2)||chosen(edge).some(Boolean))return board;
 const zone=route.zone||route.free;
 const {pairs,flip}=orientation(edge,zone);
 // A correctly seated field core fixes the colour order. Leave shorts
 // and wrong input terminals for the learner to correct.
 if(chosen(edge.other).some((key,i)=>key&&!pairs[1][i^flip].includes(key)))return board;
 const ends={...run.ends,[side+':0']:pairs[0][flip][0],[side+':1']:pairs[0][1^flip][0]};
 return changeRun(board,run.id,{ends});
}
export function autoSounder(board,kit,runId){
 return landSounder(board,kit,path=>path[0].run.id===runId);
}
export function autoSounderFitted(board,kit,fittingId){
 return landSounder(board,kit,path=>path.some(e=>e.other.owner.id===fittingId));
}

export function radialPath(board,kit,report,advise){
 const {panels,paths,advised,topology}=traceRadials(board,kit);
 const advice=[];
 let finish='';
 for(const {path,zone,output} of paths){
  if(!zone)continue;
  let wired=true;
  for(const e of path)if(!recommend(e,zone,advice))wired=false;
  if(!wired)continue;
  const last=path.at(-1).other.owner;
  const early=path.slice(0,-1).map(e=>e.other.owner).find(o=>o.eol);
  const bad=report.faults.some(f=>f.id===last.id&&f.zone===zone&&f.code.startsWith('eol'));
  if(early)finish||='Move the EOL from '+name(early)+' to '+name(last)+'.';
  else if(!last.eol||bad){
   const pins=last.type!=='smoke'?['+ OUT','− OUT']:['L1 OUT','L2'];
   finish||=title(zone)+' · '+name(last)+(output?
    ' · Fit the EOL resistor across + OUT and − OUT.':kit.activeEol?
    ' · LCMU pink to '+pins[0]+', black to '+pins[1]+'.':' · Fit the capacitor across '+pins.join(' and ')+'.');
  }else{
   const bare=path.find(e=>e.other.owner.head===false);
   if(bare)finish||='Fit a detector head to '+name(bare.other.owner)+'.';
  }
 }
 // Reserve seated clamps before suggesting an equivalent spare L2. In
 // particular, the onward core may already occupy the first L2 screw.
 const taken=new Map();
 for(const {e:{owner}} of advice){
  if(owner.eol)for(const key of [owner.eol.a,owner.eol.b])taken.set(owner.id+':'+key,owner.eol);
 }
 for(const {e,actual,targets} of advice){
  const key=e.owner.id+':'+actual;
  if(targets.includes(actual)&&!taken.has(key))taken.set(key,e);
 }
 for(const {e,line,targets,role,sounder} of advice){
  const options=targets.filter(k=>{
   const occupant=taken.get(e.owner.id+':'+k);
   return !occupant||occupant===e;
  });
  if(options.length)taken.set(e.owner.id+':'+options[0],e);
  advise(e.run,e.side,line,options,role,sounder);
 }
 // Never offer a plausible-looking screw on an ambiguous or floating run.
 for(const r of board.runs)if(!advised.has(r)){
  for(const side of [0,1])for(const line of [0,1])advise(r,side,line,[],'Check cable route');
 }
 const panelEol=report.faults.find(f=>panels.some(p=>p.id===f.id&&(p.eols?.length||p.eol))&&
  (f.code.startsWith('eol')||f.code==='bypass'||f.code==='cross'));
 return topology||finish||panelEol?.message||'';
}
