// Trace the physical cable path independently of the terminal checker.
// An unstripped cable, a backwards drawing stroke or a bad termination
// must not make the rest of the route disappear from the hints.
import {loopPair} from './lab-free-network.mjs?findr_release=pair-12';
import {partName} from './lab-free-controls.mjs?findr_release=pair-12';
import {pointTerminal} from './lab-zone.mjs?findr_release=pair-6';

const name=o=>partName(o)+' '+o.id;
const reverse=steps=>steps.slice().reverse().map(({a,b,run,side})=>({a:b,b:a,run,side:1-side}));
const landed=(run,side,i)=>run.stripped?run.ends[side+':'+i]:null;
const terminal=(kit,o,id)=>pointTerminal([o.type==='panel'?0:1,id],kit,o.type==='mcp'?1:0);

// Prefer the orientation and pair assignment that keeps the most existing
// connections. Colour is a tie-breaker, never evidence of continuity.
function score(steps,kit){
 let points=0;
 const legs=steps.map(leg=>{
  const {a,b,run,side}=leg;
  const send=loopPair(a,kit,true),receive=loopPair(b,kit,false);
  const matches=flip=>{
   let n=0;
   for(const i of [0,1]){
    if(send[i^flip].includes(landed(run,side,i)))n++;
    if(receive[i^flip].includes(landed(run,1-side,i)))n++;
   }
   return n;
  };
  const brown=matches(0),blue=matches(1);
  points+=Math.max(brown,blue);
  return {...leg,send,receive,flip:Number(blue>brown)};
 });
 return {legs,points};
}
export function loopPath(board,kit,advise){
 const parts=new Map(board.objects.map(o=>[o.id,o]));
 const adj=new Map(board.objects.map(o=>[o,[]]));
 const panels=board.objects.filter(o=>o.type==='panel');
 const fields=board.objects.filter(o=>['smoke','mcp'].includes(o.type));
 const paths=[];
 const stop=message=>({message,paths,blocked:true});
 if(!panels.length)return stop('Fit a panel to start the loop.');
 for(const run of [...board.runs].sort((a,b)=>a.id-b.id)){
  const [a,b]=[run.a,run.b].map(k=>parts.get(Number(k.split(':')[0])));
  if(!a||!b||a===b)return stop('Check the cable endpoints.');
  const box=[a,b].find(o=>o.type==='box');
  if(box)return stop('Fit a device on '+name(box)+' to continue the loop.');
  adj.get(a).push({a,b,run,side:0});
  adj.get(b).push({a:b,b:a,run,side:1});
 }
 const branch=board.objects.find(o=>adj.get(o).length>2);
 if(branch)return stop(name(branch)+' has a branch. Keep one cable in and one out.');
 if(!fields.length)return stop('Fit a detector or call point on the loop.');
 const reached=new Set(),open=[];
 const taken=new Set();
 function cable(a,b,message){
  return {paths,message,cable:{a:a.id,b:b.id}};
 }
 for(const panel of panels){
  const wires=adj.get(panel);
  const trace=first=>{
   const steps=[];
   for(let step=first;step;){
    steps.push(step);
    if(step.b.type==='panel')break;
    reached.add(step.b);
    step=adj.get(step.b).find(e=>e.run!==step.run);
   }
   return steps;
  };
  if(!wires.length){open.push({a:panel,panel});continue}
  const start=trace(wires[0]),end=start.at(-1).b;
  const closed=end===panel;
  const back=closed||!wires[1]?[]:trace(wires[1]);
  if((end.type==='panel'&&!closed)||back.at(-1)?.b.type==='panel')
   return stop('Return each loop to the same panel it left.');
  const forward=score([...start,...reverse(back)],kit);
  const backward=score([...back,...reverse(start)],kit);
  const backwards=backward.points>forward.points;
  const legs=backwards?backward.legs:forward.legs;
  if(!closed){
   const other=back.at(-1)?.b||panel;
   open.push({a:backwards?other:end,b:backwards?end:other,panel});
  }
  // Assign equivalent free screws consistently even if the onward pair
  // was fitted first. Do not suggest a second core on an occupied clamp.
  const entries=[];
  for(const leg of legs){
   const {a,b,run,side,send,receive,flip}=leg;
   const role=b===panel?'Return':a===panel?'Loop out':'Onward';
   const path={a:name(a),b:name(b),run:run.id,role,side,cores:[]};
   paths.push(path);
   for(const line of [0,1]){
    const row=[{o:a,side,keys:send[line^flip]},{o:b,side:1-side,keys:receive[line^flip]}];
    for(const e of row){
     e.line=line;e.run=run;e.role=role;e.actual=landed(run,e.side,line);
     const id=e.o.id+':'+e.actual;
     if(e.keys.includes(e.actual)&&!taken.has(id)){e.chosen=e.actual;taken.add(id)}
     entries.push(e);
    }
    path.cores.push(row);
   }
  }
  for(const e of entries){
   const free=e.keys.filter(k=>!taken.has(e.o.id+':'+k));
   e.chosen??=free[0];
   if(e.chosen)taken.add(e.o.id+':'+e.chosen);
   e.label=terminal(kit,e.o,e.chosen);
   advise(e.run,e.side,e.line,[e.chosen,...free.filter(k=>k!==e.chosen)],e.role);
  }
 }
 const outside=fields.filter(o=>!reached.has(o));
 const extra=outside.find(o=>adj.get(o).length<2);
 if(outside.length&&!extra)return stop('A device ring has no panel. Open the ring and connect it through the panel.');
 if(extra){
  const first=open[0];
  if(!first)return stop(name(extra)+' is off the loop. Route an existing loop cable through it.');
  return cable(first.a,extra,'Add cable · '+name(first.a)+' → '+name(extra));
 }
 if(open.length){
  const {a,b,panel}=open[0];
  if(!b)return stop('Connect '+name(panel)+' to its own devices.');
  const pair=loopPair(panel,kit,a===panel).map(keys=>terminal(kit,panel,keys[0])).join(' / ');
  return cable(a,b,(b===panel?'Return':a===panel?'Loop out':'Join')+' · '+name(a)+' → '+name(b)+
   (a===panel||b===panel?' · '+pair:''));
 }
 return {paths,message:''};
}
