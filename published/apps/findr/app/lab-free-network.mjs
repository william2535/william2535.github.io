// Sandbox checks use the same terminal roles as the guided exercises.
// Only the field connections modelled by each kit are in scope.
import {supervisedLoop,addressLimit,cleanText,addresses as loopAddresses,beaconModel,dualSensor} from './lab-program.mjs?findr_release=pair-6';
import {panelContacts} from './lab-free-models.mjs?findr_release=pair-10';
import {addr} from './lab-intruder-circuit.mjs?findr_release=pair-10';
import {names,inputDetector} from './lab-free-board.mjs?findr_release=pair-10';

const end=(r,side)=>Number((side?r.b:r.a).split(':')[0]);
const pin=(r,side,line)=>r.stripped?r.ends[side+':'+line]:undefined;
const label=o=>(names[o.type]||'Device')+' '+o.id;

// A cable may have been drawn in either direction. Each of its two cores
// must join the right pair of contacts irrespective of insulation colour.
export function loopPair(o,kit,out){
 if(o.type==='panel')return out?[['plus'],['minus']]:[['backPlus'],['backMinus']];
 const pair=out?[['out'],['com2']]:[['in'],['com']];
 if(o.type!=='smoke')return pair;
 if(kit.gent){
  if(out)pair[0].push('out2');
  pair[1]=out?['com2','com']:['com','com2'];
 }else pair[0]=out?['out','in']:['in','out'];
 return pair;
}
function loops(board,kit,panels,fault,outputs){
 const zone='Loop 1',objects=new Map(board.objects.map(o=>[o.id,o]));
 const next=new Map(),prev=new Map(),seen=new Set(),bad=new Set();
 const fail=(o,code,message)=>{
  bad.add(o.id);
  fault(o.id,zone,code,label(o)+' · '+message);
 };
 for(const r of board.runs){
  const ends=[objects.get(end(r,0)),objects.get(end(r,1))];
  const target=ends.find(o=>o&&o.type!=='panel')||ends[0];
  const cableFault=(o,code,text)=>{
   // An additional unfinished or shorted spur also affects its origin.
   for(const endpoint of ends)if(endpoint)bad.add(endpoint.id);
   fail(o,code,text);
  };
  const pair=ends.map((_,s)=>[pin(r,s,0),pin(r,s,1)]);
  if(!target||!ends.every(o=>o&&['panel','smoke','mcp'].includes(o.type))||pair.flat().some(k=>!k)){
   if(target)cableFault(target,'open','Cable '+r.id+' incomplete');
   continue;
  }
  if(pair.some(([a,b])=>a===b)){
   cableFault(target,'short','Loop pair shorted');
   continue;
  }
  const from=ends.findIndex((o,s)=>{
   const left=loopPair(o,kit,true),right=loopPair(ends[1-s],kit,false);
   return [0,1].some(k=>[0,1].every(i=>
    left[i].includes(pair[s][i^k])&&right[i].includes(pair[1-s][i^k])));
  });
  if(from<0){cableFault(target,'pair','Polarity or direction fault');continue}
  const a=ends[from],b=ends[1-from];
  if(next.has(a.id)||prev.has(b.id)){
   cableFault(next.has(a.id)?a:b,'branch','Extra loop connection');
   continue;
  }
  next.set(a.id,b);prev.set(b.id,a);
 }
 // As in Quick Wire, two screws on the same terminal strip are
 // equivalent electrically, but each clamp takes one simulated core.
 const clamps=new Set();
 for(const r of board.runs)for(const side of [0,1]){
  const o=objects.get(end(r,side));
  if(o?.type!=='smoke')continue;
  const [a,b]=[pin(r,side,0),pin(r,side,1)];
  if(!a||!b||a===b)continue;
  for(const key of [a,b]){
   const k=o.id+':'+key;
   if(clamps.has(k)&&!bad.has(o.id))fail(o,'clamp','Two cores on the same screw');
   clamps.add(k);
  }
 }
 const zones=panels.map(panel=>{
  const devices=[],fitted=[],addresses=new Set();
  let p=next.get(panel.id),ok=!bad.has(panel.id);
  while(p&&p.type!=='panel'&&!seen.has(p.id)){
   seen.add(p.id);devices.push(p.id);
   if(p.type==='smoke'&&p.head===false)fault(p.id,zone,'head','Base '+p.id+' · Head missing');
   else fitted.push(p.id);
   if(p.beacon&&p.beacon!==beaconModel(kit))fail(p,'model','Incompatible sounder beacon');
   if(p.address!=null||p.beacon)for(const address of loopAddresses(p)){
    if(!Number.isInteger(address)||address<1||address>addressLimit)fail(p,'address','Invalid address');
    else if(addresses.has(address))fail(p,'address','Duplicate address '+address);
    addresses.add(address);
   }
   if(bad.has(p.id))ok=false;
   p=next.get(p.id);
  }
  if(p!==panel||!devices.length){
   fail(panel,'return',p&&p!==panel?'Return to another panel':'Loop return open');ok=false;
  }
  const fields=devices.map(id=>objects.get(id));
  const circuit=supervisedLoop(panel,fields,ok,fitted,fault);
  // A removed S-Quad/SenTRI head takes its sounder with it. Apollo's
  // loop-powered base remains present even with the detector lifted.
  for(const o of fields.filter(o=>o.beacon)){
   const learned=!panel.learned||panel.learned.some(p=>p.id===o.id&&p.beacon===o.beacon&&p.beaconAddress===o.beaconAddress);
   const enabled=dualSensor(o)?circuit.testable.includes(o.id):ok&&learned;
   outputs.push({id:panel.id,zone:'Loop 1',devices:[o.id],beacon:true,ok:enabled});
  }
  return circuit;
 });
 for(const o of board.objects){
  if(['smoke','mcp'].includes(o.type)&&!seen.has(o.id)&&!bad.has(o.id))fail(o,'missing','Off loop');
 }
 return zones;
}

// The sandbox exposes more inputs than the first two guided examples.
// Build the extra pairs from the repeating banks on the actual kit mesh.
// Use the registered contact positions for AUX, first inputs and keypad.
export function inputBank(kit,panel,pins=[]){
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
 // The later RIO and auxiliary banks have their own supply terminals.
 const power=[0,1].map(i=>[a[i],b[i]].filter(Boolean));
 for(const {id,bank,label} of contacts){
  if((kit.id==='galaxy-dimension'&&/^RIO /.test(bank))||(kit.id==='orisec-cp'&&bank==='AUX')){
   if(label==='+12V')power[0].push(id);
   if(label==='0V')power[1].push(id);
  }
 }
 return {inputs,keypad,power};
}

// Physical identifiers stay string-valued, including Z0, 33 and 1011.
// Unfitted inputs may be named in advance without creating test devices.
export function inputZones(kit,panel,pins=[]){
 return [...inputBank(kit,panel,pins).inputs.keys()].sort((a,b)=>Number(a)-Number(b));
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
function alarms(board,kit,panels,pins,fault,keypads){
 const nets=alarmNets(board,fault),zones=[];
 const banks=panels.map(o=>({id:o.id,names:o.zoneNames,...inputBank(kit,o,pins)}));
 for(const o of board.objects){
  const pad=o.type==='keypad';
  if(!pad&&!inputDetector(o))continue;
  if(pad&&!kit.pins[2].length){
   // No enrolment target is modelled for an RF keypad on a multi-panel board.
   if(panels.length===1)keypads[o.id]=panels[0].id;
   else fault(o.id,'Keypad','bus',label(o)+' · No panel selected for RF keypad');
   continue;
  }
  // An enrolled radio input has no cable run or panel screw pair. Practice
  // Board keeps its kit slot on the fitted object so it is still checked as
  // a real input, rather than being reported as an unexplained open circuit.
  // Wired devices continue through the conductor checks below.
  const wirelessSlot=Number.isInteger(o.wirelessSlot)?o.wirelessSlot:-1;
  if(!pad&&o.wireless===true&&wirelessSlot>=0&&wirelessSlot<2&&kit.pins[wirelessSlot]?.length===0){
   const panel=panels.length===1?banks[0]:banks.find(b=>b.id===o.rfPanelId);
   const fail=(code,msg,zone='RF')=>fault(o.id,zone,code,label(o)+' · '+msg);
   if(!panel){fail('rf','No panel selected for RF device');continue}
   const zone=String(o.rfZone??addr(kit,wirelessSlot));
   const name=cleanText(panel.names?.[zone]);
   const existing=zones.find(z=>z.id===panel.id&&z.zone===zone);
   if(existing){
    existing.devices.push(o.id);existing.ok=false;existing.testable=[];
    fail('shared','RF input already in use',zone);continue;
   }
   const ok=!o.tamper;
   if(o.tamper)fail('tamper','Cover open',zone);
   zones.push({id:panel.id,zone,name,devices:[o.id],ok,testable:ok?[o.id]:[],wireless:true});
   continue;
  }
  const lines=Array.from({length:pad?kit.pins[2].length:4},(_,i)=>nets.get(o.id+':d'+i)||[]);
  const fail=(code,msg,zone=pad?'Keypad':'Input')=>fault(o.id,zone,code,label(o)+' · '+msg);
  if(lines.some(l=>l.length>1)){fail('short','Panel terminals linked');continue}
  // Preserve old saved four-core boards, but a passive contact only needs the signal pair.
  const passive=o.type==='contact'&&!lines[0].length&&!lines[1].length;
  const connected=passive?lines.slice(2):lines;
  if(connected.some(l=>!l.length)){fail('open','Connection open');continue}
  const panel=banks.find(b=>connected.every(([p])=>p.startsWith(b.id+':')));
  if(!panel){fail('mixed','Mixed panel connections');continue}
  const ids=lines.map(([p])=>p?.split(':')[1]);
  if(pad){
   if(!ids.every((id,i)=>id===panel.keypad[i]))fail('bus','Keypad connection fault');
   else keypads[o.id]=panel.id;
   continue;
  }
  const entry=[...panel.inputs].find(([,pair])=>pair[0]===ids[2]&&pair[1]===ids[3]);
  if(!entry){fail('pair','Input pair fault');continue}
  const [zone]=entry;
  const name=cleanText(panel.names?.[zone]);
  const existing=zones.find(z=>z.id===panel.id&&z.zone===zone);
  if(existing){
   existing.devices.push(o.id);existing.ok=false;existing.testable=[];
   fail('shared','Input already in use',zone);continue;
  }
  const supplied=passive||panel.power.every((options,i)=>options.includes(ids[i]));
  const ok=supplied&&!o.tamper;
  if(!supplied)fail('supply','Detector supply fault',zone);
  else if(o.tamper)fail('tamper','Cover open',zone);
  zones.push({id:panel.id,zone,name,devices:[o.id],ok,testable:ok?[o.id]:[]});
 }
 for(const panel of panels)if(!zones.some(z=>z.id===panel.id))
  fault(panel.id,'Inputs','empty',label(panel)+' · No wired inputs');
 return zones;
}
export function checkNetwork(board,kit,{alarm=false,pins=[]}={}){
 const panels=board.objects.filter(o=>o.type==='panel'),faults=[];
 const fault=(id,zone,code,message,details)=>faults.push({id,zone,code,message,...details});
 if(!panels.length){
  fault(null,'Panel','panel','No panel fitted');
  return {ok:false,faults,zones:[]};
 }
 const keypads={},outputs=[];
 const zones=alarm?alarms(board,kit,panels,pins,fault,keypads):loops(board,kit,panels,fault,outputs);
 return {ok:!faults.length,faults,zones,...(alarm?{keypads}:outputs.length?{outputs}:{})};
}
