// Conventional fire exercise only. Use clamp IDs from the trainer meshes,
// independently of cable direction, colour, screen position and open covers.
import {sounderCircuits,sounderPair} from './lab-sounder.mjs';
const zones=new Map();
for(let n=1;n<=8;n++){
 const prefix=n===2?'two':'z'+n;
 const pair=n===1?['plus','minus']:[prefix+'Plus',prefix+'Minus'];
 pair.forEach((pin,i)=>zones.set(pin,{zone:n,sign:i?-1:1}));
}
const field=o=>o?.type==='smoke'||o?.type==='mcp'||o?.type==='sounder';
function contact(o,pin,pairs){
 if(!o||typeof pin!=='string'||!pin)return null;
 if(o.type==='panel'){
  const p=pairs.get(pin);
  return p?{...p,net:o.id+':'+p.zone+':'+p.sign}:null;
 }
 if(!field(o))return null;
 const base=o.type==='smoke',key=base?pin.replace(/2$/,''):pin;
 const sign=key==='in'||key==='out'?1:key==='com'||(!base&&key==='com2')?-1:0;
 // Two rails feed the loads in parallel. Keep the IN / OUT roles as
 // well, so a conducting but unsupervised path can still be identified.
 const role=base&&key==='com'?'both':key==='in'||key==='com'?'in':'out';
 return {sign,role,net:o.id+':'+(sign||key)};
}

export function checkPower(board,kit){
 const pairs=new Map(zones);
 for(const zone of sounderCircuits(kit))sounderPair(zone).forEach((pin,i)=>pairs.set(pin,{zone,sign:i?-1:1}));
 const parts=new Map(board.objects.map(o=>[String(o.id),o]));
 const circuits=new Map(),faults=[],seen=new Set(),reached=new Set();
 const edges=new Map(board.objects.map(o=>[o,[]]));
 function fault(c,o,code,message){
  const id=o?.id??c?.id??null,zone=c?.zone??'';
  const key=[c?.id,zone,id,code].join('/');
  if(seen.has(key))return;
  seen.add(key);
  const output=!zone&&o?.type==='sounder';
  faults.push(output?{id,zone,code,message,output}:{id,zone,code,message});
  if(c)c.issues.add(code);
 }
 function circuit(panel,zone){
  const key=panel.id+':'+zone;
  if(!circuits.has(key))circuits.set(key,{id:panel.id,zone,devices:[],issues:new Set(),starts:[],eols:[]});
  return circuits.get(key);
 }
 // A core joins two electrical nets only if both ends are landed. This
 // also catches shorts made several devices away from the panel.
 const parent=new Map();
 function root(net){
  while(parent.has(net))net=parent.get(net);
  return net;
 }
 function end(run,side){
  const o=parts.get(String(side?run.b:run.a).split(':')[0]);
  const pins=[0,1].map(i=>run.stripped===false||i>=run.count?null:contact(o,run.ends?.[side+':'+i],pairs));
  return {o,pins};
 }
 function register(from,to,run){
  const edge={from,to,run};
  edges.get(from.o)?.push(edge);
  if(from.o?.type!=='panel')return;
  const used=new Set(from.pins.map(p=>p?.zone).filter(Boolean));
  if(!used.size){
   if(to.o?.type==='sounder')fault(null,to.o,'open','Connect the sounder cable to a panel output.');
   else fault(null,from.o,'open','A cable has no zone connection at the panel.');
  }
  for(const n of used)circuit(from.o,n).starts.push(edge);
 }
 for(const run of board.runs){
  const a=end(run,0),b=end(run,1);
  register(a,b,run);register(b,a,run);
  for(const [i,p] of a.pins.entries()){
   const q=b.pins[i];
   if(!p||!q)continue;
   const x=root(p.net),y=root(q.net);
   if(x!==y)parent.set(x,y);
  }
 }
 const panels=board.objects.filter(o=>o.type==='panel');
 if(!panels.length)fault(null,null,'panel','Fit a panel before switching on.');
 for(const panel of panels){
  for(const e of [...(panel.eols||[]),panel.eol].filter(Boolean)){
   const numbers=new Set([pairs.get(e.a)?.zone,pairs.get(e.b)?.zone].filter(Boolean));
   if(!numbers.size)fault(null,panel,'eol-position','Check the end-of-line connections at the panel.');
   for(const n of numbers)circuit(panel,n).eols.push(e);
  }
 }
 function termination(c,o,e){
  const output=typeof c.zone==='string';
  const kind=output?'resistor':kit.activeEol?'active':'capacitor';
  const name=output?'EOL resistor':kit.activeEol?'LCMU':'capacitor';
  if(!e)return fault(c,o,'eol','Fit the '+name+' at the end of the '+(output?'sounder circuit.':'zone.'));
  if(e.kind!==kind)return fault(c,o,'eol-type','This exercise uses the '+name+'.');
  const a=contact(o,e.a,pairs),b=contact(o,e.b,pairs);
  if(o.type==='panel'&&a&&b&&a.zone!==b.zone)
   return fault(c,o,'cross','The end-of-line device spans two circuits.');
  if(!a?.sign||!b?.sign||a.sign===b.sign||a.role==='in'||b.role==='in')
   return fault(c,o,'eol-position',o.type==='panel'?'Check the two panel terminals.':'Check the outgoing pair on the last device.');
  if(kind==='active'&&a.sign<0)fault(c,o,'eol-polarity','The LCMU polarity is reversed.');
 }
 function pair(c,{from,to}){
  if(from.pins.some(p=>p?.zone&&p.zone!==c.zone))
   return fault(c,from.o,'cross','The cable uses terminals from two circuits.');
  if(field(to.o)&&(typeof c.zone==='string')!==(to.o.type==='sounder'))
   return fault(c,to.o,'circuit',to.o.type==='sounder'?'Move the sounder to a separate sounder output.':'Move the detector or call point to a detection zone.');
  if(!field(to.o)||[...from.pins,...to.pins].some(p=>!p?.sign))
   return fault(c,to.o,'open','Check both cores at each end of this cable.');
  if(c.issues.has('short'))return;
  if(from.pins[0].sign===from.pins[1].sign||to.pins[0].sign===to.pins[1].sign)
   return fault(c,to.o,'open','One side of the circuit pair is missing.');
  if(from.pins[0].sign!==to.pins[0].sign)
   return fault(c,to.o,'polarity','The circuit pair is reversed at this device.');
  if(from.pins.some(p=>p.role==='in'))fault(c,from.o,'bypass','An onward cable bypasses the outgoing terminals.');
  if(to.pins.some(p=>p.role==='out'))fault(c,to.o,'bypass','The incoming cable bypasses the input terminals.');
 }
 // A base's two L2 screws form one electrical rail, but each simulated
 // clamp takes one conductor, including either lead of the end of line.
 // Count the actual screw IDs before the electrical model groups them.
 function sharedClamp(o){
  const keys=o.eol?[o.eol.a,o.eol.b]:[];
  for(const {run} of edges.get(o)){
   if(run.stripped===false)continue;
   const side=run.a.startsWith(o.id+':')?0:1;
   for(let i=0;i<Math.min(2,run.count);i++){
    const key=run.ends?.[side+':'+i];
    if(!key)continue;
    if(keys.includes(key))return true;
    keys.push(key);
   }
  }
  return false;
 }
 function inspect(c){
  const panel=parts.get(String(c.id)),prefix=c.id+':'+c.zone+':';
  if(root(prefix+1)===root(prefix+'-1'))fault(c,panel,'short','The two circuit rails are shorted together.');
  if(c.eols.length>1)fault(c,panel,'bypass','Two end-of-line devices share this panel circuit.');
  else if(c.eols.length&&c.starts.length)fault(c,panel,'bypass','The panel termination bypasses the field wiring.');
  for(const e of c.eols)termination(c,panel,e);
  if(c.starts.length>1)fault(c,panel,'branch','More than one cable leaves this circuit. Check for an unmonitored branch.');
  // Walk from this panel only. Gland order, drawing order and the run's
  // a/b direction have no bearing on which end is the last device.
  const queue=[...c.starts],visited=new Set();
  for(const edge of queue){
   const {from,to,run}=edge,o=to.o;
   if(o?.type==='panel'){
    const other=o!==panel||to.pins.some(p=>p?.zone&&p.zone!==c.zone);
    if(other)fault(c,from.o,'cross','The wiring joins two panel circuits.');
    else if(!c.issues.has('short'))fault(c,from.o,'bypass','The radial returns to its own panel terminals.');
    continue;
   }
   pair(c,edge);
   if(!field(o)||!from.pins.some((p,i)=>p&&to.pins[i]))continue;
   if(visited.has(o)){
    fault(c,o,'bypass','An extra path bypasses part of this circuit.');
    continue;
   }
   visited.add(o);reached.add(o);c.devices.push(o.id);
   if(o.type==='smoke'&&sharedClamp(o))fault(c,o,'clamp','Two leads share a base screw. Use a free screw.');
   if(o.type==='smoke'&&o.head===false)fault(c,o,'head','A detector head is missing.');
   const onward=edges.get(o).filter(e=>e.run!==run);
   if(onward.length>1)fault(c,o,'branch','A branch leaves part of the circuit unmonitored.');
   if(!onward.length)termination(c,o,o.eol);
   else if(o.eol)fault(c,o,'eol-position','The end-of-line device is before the last device.');
   queue.push(...onward);
  }
  const {id,zone,devices,issues}=c;
  if(typeof zone==='string')return {id,zone,devices,ok:!issues.size};
  const available=[...issues].every(code=>code==='head');
  const testable=available?devices.filter(id=>parts.get(String(id)).head!==false):[];
  return {id,zone,devices,testable,ok:!issues.size};
 }
 const checked=[...circuits.values()].sort((a,b)=>a.id-b.id||String(a.zone).localeCompare(String(b.zone))).map(inspect);
 for(const o of board.objects){
  if(field(o)&&!reached.has(o))fault(null,o,'unmonitored','This device has no monitored path to a panel.');
 }
 const outputs=checked.filter(c=>typeof c.zone==='string');
 const report={ok:!faults.length,faults,zones:checked.filter(c=>typeof c.zone==='number')};
 if(outputs.length||board.objects.some(o=>o.type==='sounder'))report.outputs=outputs;
 return report;
}
