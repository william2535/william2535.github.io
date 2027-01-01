// Sandbox checks use the same terminal roles as the guided exercises.
// Only the field connections modelled by each kit are in scope.
import {panelContacts} from './lab-free-models.mjs';
import {addr} from './lab-intruder-circuit.mjs';
import {names} from './lab-free-board.mjs';

const end=(r,side)=>Number((side?r.b:r.a).split(':')[0]);
const pin=(r,side,line)=>r.stripped?r.ends[side+':'+line]:undefined;
const label=o=>(names[o.type]||'Device')+' '+o.id;

// A cable may have been drawn in either direction. Each of its two cores
// must join the right pair of contacts irrespective of insulation colour.
function loopPair(o,kit,out){
 if(o.type==='panel')return out?[['plus'],['minus']]:[['backPlus'],['backMinus']];
 const pair=out?[['out'],['com2']]:[['in'],['com']];
 if(o.type!=='smoke')return pair;
 if(kit.gent){
  if(out)pair[0].push('out2');
  pair[1]=['com','com2'];
 }else pair[0]=['in','out'];
 return pair;
}
function loops(board,kit,panels,fault){
 const zone='Loop 1',objects=new Map(board.objects.map(o=>[o.id,o]));
 const next=new Map(),prev=new Map(),seen=new Set(),bad=new Set();
 const fail=(o,code,message)=>{
  bad.add(o.id);
  fault(o.id,zone,code,label(o)+' · '+message);
 };
 for(const r of board.runs){
  const ends=[objects.get(end(r,0)),objects.get(end(r,1))];
  const target=ends.find(o=>o&&o.type!=='panel')||ends[0];
  const pair=ends.map((_,s)=>[pin(r,s,0),pin(r,s,1)]);
  if(!target||!ends.every(o=>o&&['panel','smoke','mcp'].includes(o.type))||pair.flat().some(k=>!k)){
   if(target)fail(target,'open','Cable '+r.id+' incomplete');
   continue;
  }
  if(pair.some(([a,b])=>a===b)){
   fail(target,'short','Loop pair shorted');
   continue;
  }
  const from=ends.findIndex((o,s)=>{
   const left=loopPair(o,kit,true),right=loopPair(ends[1-s],kit,false);
   return [0,1].some(k=>[0,1].every(i=>
    left[i].includes(pair[s][i^k])&&right[i].includes(pair[1-s][i^k])));
  });
  if(from<0){fail(target,'pair','Polarity or direction fault');continue}
  const a=ends[from],b=ends[1-from];
  if(next.has(a.id)||prev.has(b.id)){
   fail(next.has(a.id)?a:b,'branch','Extra loop connection');
   continue;
  }
  next.set(a.id,b);prev.set(b.id,a);
 }
 const zones=panels.map(panel=>{
  const devices=[],fitted=[],addresses=new Set();
  let p=next.get(panel.id),ok=!bad.has(panel.id);
  while(p&&p.type!=='panel'&&!seen.has(p.id)){
   seen.add(p.id);devices.push(p.id);
   if(p.type==='smoke'&&p.head===false)fault(p.id,zone,'head','Base '+p.id+' · Head missing');
   else fitted.push(p.id);
   if(!kit.gent&&p.address){
    if(addresses.has(p.address))fail(p,'address','Duplicate address '+p.address);
    addresses.add(p.address);
   }
   if(bad.has(p.id))ok=false;
   p=next.get(p.id);
  }
  if(p!==panel||!devices.length){
   fail(panel,'return',p&&p!==panel?'Return to another panel':'Loop return open');ok=false;
  }
  return {id:panel.id,zone,devices,ok:ok&&fitted.length===devices.length,testable:ok?fitted:[]};
 });
 for(const o of board.objects){
  if(['smoke','mcp'].includes(o.type)&&!seen.has(o.id)&&!bad.has(o.id))fail(o,'missing','Off loop');
 }
 return zones;
}

// The sandbox exposes more inputs than the first two guided examples.
// Build the extra pairs from the repeating banks on the actual kit mesh.
// Use the registered contact positions for AUX, first inputs and keypad.
function inputBank(kit,panel,pins){
 const cached=panelContacts(kit);
 const contacts=cached.length?cached:pins.filter(p=>p.owner===panel.id).map(p=>({
  ...p,point:[(p.x-panel.x)*kit.width/260,(p.y-panel.y)*kit.width/260]
 }));
 const ref=({x,y})=>contacts.find(({point})=>Math.abs(point[0]-x)<.001&&Math.abs(point[1]-y)<.001)?.id;
 const [a,b,keypad]=kit.pins.map(bank=>bank.map(ref));
 const inputs=new Map();
 const add=(zone,left,right)=>{if(left&&right)inputs.set(String(zone),[left,right])};
 add(addr(kit,0),a[2],a[3]);add(addr(kit,1),b[2],b[3]);
 const id=i=>contacts[i]?.id,text=i=>contacts[i]?.label||'';
 let rio=-1;
 for(let i=0;i<contacts.length;i++){
  const n=text(i).replace(/^Z/,'');
  if(kit.id==='texecom-premier-elite'){
   const z=text(i).match(/^ZONE (\d+) · A$/)?.[1];
   if(z&&text(i+3)==='ZONE '+z+' · T')add(z,id(i),id(i+3));
  }else if(kit.id==='menvier-mseries'&&text(i)==='Z'+n&&text(i+3)==='T'+n){
   add(n,id(i),id(i+3));
  }else if(kit.nc&&/^[1-8]$/.test(n)&&text(i+1)===n){
   add(n,id(i),id(i+1));
  }else if(['scantronic-ion','risco-lightsys2','orisec-cp','galaxy-dimension'].includes(kit.id)
   &&/^\d+$/.test(n)&&['C','COM','0V'].includes(text(i+1))&&text(i+2).replace(/^Z/,'')===String(+n+1)){
   if(n==='1')rio++;
   const start=(kit.id==='galaxy-dimension'?1000+10*rio:0)+Number(n);
   add(start,id(i),id(i+1));add(start+1,id(i+2),id(i+1));
  }
 }
 return {inputs,keypad,power:[0,1].map(i=>[a[i],b[i]].filter(Boolean))};
}

// Follow a closed conductor through shared screws. Unused paired spares
// are fine. A core terminated at just one end is unfinished.
function alarmNets(board,fault){
 const wires=new Map();
 const add=(a,b)=>{if(!wires.has(a))wires.set(a,[]);wires.get(a).push(b)};
 for(const r of board.runs){
  const [a,b]=[end(r,0),end(r,1)];
  let complete=false,loose=false;
  for(let i=0;i<r.count;i++){
   const left=pin(r,0,i),right=pin(r,1,i);
   if(!left&&!right)continue;
   if(!left||!right){loose=true;continue}
   const u=a+':'+left,v=b+':'+right;
   add(u,v);add(v,u);complete=true;
  }
  if(!complete||loose)fault(a,'Cable','open','Cable '+r.id+' incomplete');
 }
 const nets=new Map();
 for(const key of wires.keys()){
  if(nets.has(key))continue;
  const contacts=[],queue=[key];
  for(const node of queue){
   if(nets.has(node))continue;
   nets.set(node,contacts);
   if(node.includes(':p'))contacts.push(node);
   for(const other of wires.get(node))if(!nets.has(other))queue.push(other);
  }
 }
 return nets;
}
function alarms(board,kit,panels,pins,fault){
 const nets=alarmNets(board,fault),zones=[];
 const banks=panels.map(o=>({id:o.id,...inputBank(kit,o,pins)}));
 for(const o of board.objects){
  const pad=o.type==='keypad';
  if(!pad&&o.type!=='pir'&&o.type!=='dt')continue;
  if(pad&&!kit.pins[2].length)continue; // RF keypad has no wired exercise.
  const lines=Array.from({length:pad?kit.pins[2].length:4},(_,i)=>nets.get(o.id+':d'+i)||[]);
  const fail=(code,msg,zone=pad?'Keypad':'Input')=>fault(o.id,zone,code,label(o)+' · '+msg);
  if(lines.some(l=>l.length>1)){fail('short','Panel terminals linked');continue}
  if(lines.some(l=>!l.length)){fail('open','Connection open');continue}
  const panel=banks.find(b=>lines.every(([p])=>p.startsWith(b.id+':')));
  if(!panel){fail('mixed','Mixed panel connections');continue}
  const ids=lines.map(([p])=>p.split(':')[1]);
  if(pad){
   if(!ids.every((id,i)=>id===panel.keypad[i]))fail('bus','Keypad connection fault');
   continue;
  }
  const entry=[...panel.inputs].find(([,pair])=>pair[0]===ids[2]&&pair[1]===ids[3]);
  if(!entry){fail('pair','Input pair fault');continue}
  const [zone]=entry;
  const existing=zones.find(z=>z.id===panel.id&&z.zone===zone);
  if(existing){
   existing.devices.push(o.id);existing.ok=false;existing.testable=[];
   fail('shared','Input already in use',zone);continue;
  }
  const ok=panel.power.every((options,i)=>options.includes(ids[i]));
  if(!ok)fail('supply','Detector supply fault',zone);
  zones.push({id:panel.id,zone,devices:[o.id],ok,testable:ok?[o.id]:[]});
 }
 for(const panel of panels)if(!zones.some(z=>z.id===panel.id))
  fault(panel.id,'Inputs','empty',label(panel)+' · No wired inputs');
 return zones;
}
export function checkNetwork(board,kit,{alarm=false,pins=[]}={}){
 const panels=board.objects.filter(o=>o.type==='panel'),faults=[];
 const fault=(id,zone,code,message)=>faults.push({id,zone,code,message});
 if(!panels.length){
  fault(null,'Panel','panel','No panel fitted');
  return {ok:false,faults,zones:[]};
 }
 const zones=alarm?alarms(board,kit,panels,pins,fault):loops(board,kit,panels,fault);
 return {ok:!faults.length,faults,zones};
}
