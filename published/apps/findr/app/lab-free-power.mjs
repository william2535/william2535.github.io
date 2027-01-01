// Conventional fire exercise only. Use clamp IDs from the trainer meshes,
// independently of cable direction, colour, screen position and open covers.
const zones=new Map();
for(let n=1;n<=8;n++){
 const prefix=n===2?'two':'z'+n;
 const pair=n===1?['plus','minus']:[prefix+'Plus',prefix+'Minus'];
 pair.forEach((pin,i)=>zones.set(pin,{zone:n,sign:i?-1:1}));
}
const field=o=>o?.type==='smoke'||o?.type==='mcp';
function contact(o,pin){
 if(!o||typeof pin!=='string'||!pin)return null;
 if(o.type==='panel'){
  const p=zones.get(pin);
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
 const parts=new Map(board.objects.map(o=>[String(o.id),o]));
 const circuits=new Map(),faults=[],seen=new Set(),reached=new Set();
 const edges=new Map(board.objects.map(o=>[o,[]]));
 const kind=kit.activeEol?'active':'capacitor',name=kit.activeEol?'LCMU':'capacitor';
 function fault(c,o,code,message){
  const id=o?.id??c?.id??null,zone=c?.zone??'';
  const key=[c?.id,zone,id,code].join('/');
  if(seen.has(key))return;
  seen.add(key);
  faults.push({id,zone,code,message});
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
  const pins=[0,1].map(i=>run.stripped===false||i>=run.count?null:contact(o,run.ends?.[side+':'+i]));
  return {o,pins};
 }
 function register(from,to,run){
  const edge={from,to,run};
  edges.get(from.o)?.push(edge);
  if(from.o?.type!=='panel')return;
  const used=new Set(from.pins.map(p=>p?.zone).filter(Boolean));
  if(!used.size)fault(null,from.o,'open','A cable has no zone connection at the panel.');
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
   const numbers=new Set([zones.get(e.a)?.zone,zones.get(e.b)?.zone].filter(Boolean));
   if(!numbers.size)fault(null,panel,'eol-position','Check the end-of-line connections at the panel.');
   for(const n of numbers)circuit(panel,n).eols.push(e);
  }
 }
 function termination(c,o,e){
  if(!e)return fault(c,o,'eol','Fit the '+name+' at the end of the zone.');
  if(e.kind!==kind)return fault(c,o,'eol-type','This exercise uses the '+name+'.');
  const a=contact(o,e.a),b=contact(o,e.b);
  if(o.type==='panel'&&a&&b&&a.zone!==b.zone)
   return fault(c,o,'cross','The end-of-line device spans two zones.');
  if(!a?.sign||!b?.sign||a.sign===b.sign||a.role==='in'||b.role==='in')
   return fault(c,o,'eol-position',o.type==='panel'?'Check the two zone terminals.':'Check the outgoing pair on the last device.');
  if(kit.activeEol&&a.sign<0)fault(c,o,'eol-polarity','The LCMU polarity is reversed.');
 }
 function pair(c,{from,to}){
  if(from.pins.some(p=>p?.zone&&p.zone!==c.zone))
   return fault(c,from.o,'cross','The cable uses terminals from two zones.');
  if(!field(to.o)||[...from.pins,...to.pins].some(p=>!p?.sign))
   return fault(c,to.o,'open','Check both cores at each end of this cable.');
  if(c.issues.has('short'))return;
  if(from.pins[0].sign===from.pins[1].sign||to.pins[0].sign===to.pins[1].sign)
   return fault(c,to.o,'open','One side of the zone pair is missing.');
  if(from.pins[0].sign!==to.pins[0].sign)
   return fault(c,to.o,'polarity','The zone pair is reversed at this device.');
  if(from.pins.some(p=>p.role==='in'))fault(c,from.o,'bypass','An onward cable bypasses the outgoing terminals.');
  if(to.pins.some(p=>p.role==='out'))fault(c,to.o,'bypass','The incoming cable bypasses the input terminals.');
 }
 function inspect(c){
  const panel=parts.get(String(c.id)),prefix=c.id+':'+c.zone+':';
  if(root(prefix+1)===root(prefix+'-1'))fault(c,panel,'short','The two zone rails are shorted together.');
  if(c.eols.length>1)fault(c,panel,'bypass','Two end-of-line devices share this panel zone.');
  else if(c.eols.length&&c.starts.length)fault(c,panel,'bypass','The panel termination bypasses the field wiring.');
  for(const e of c.eols)termination(c,panel,e);
  if(c.starts.length>1)fault(c,panel,'branch','More than one cable leaves this zone. Check for an unmonitored branch.');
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
    fault(c,o,'bypass','An extra path bypasses part of this zone.');
    continue;
   }
   visited.add(o);reached.add(o);c.devices.push(o.id);
   if(o.type==='smoke'&&o.head===false)fault(c,o,'head','A detector head is missing.');
   const onward=edges.get(o).filter(e=>e.run!==run);
   if(onward.length>1)fault(c,o,'branch','A branch leaves part of the zone unmonitored.');
   if(!onward.length)termination(c,o,o.eol);
   else if(o.eol)fault(c,o,'eol-position','The end-of-line device is before the last device.');
   queue.push(...onward);
  }
  const {id,zone,devices,issues}=c;
  const available=[...issues].every(code=>code==='head');
  const testable=available?devices.filter(id=>parts.get(String(id)).head!==false):[];
  return {id,zone,devices,testable,ok:!issues.size};
 }
 const checked=[...circuits.values()].sort((a,b)=>a.id-b.id||a.zone-b.zone).map(inspect);
 for(const o of board.objects){
  if(field(o)&&!reached.has(o))fault(null,o,'unmonitored','This device has no monitored path to a panel.');
 }
 return {ok:!faults.length,faults,zones:checked};
}
