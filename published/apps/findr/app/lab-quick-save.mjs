// Only committed training actions are durable. Rebuild a fresh circuit
// through the same validators as touch input. Never hydrate a panel session,
// accept a stored pass flag or copy a free Practice Board into Quick Wire.
import {trainingZone} from './lab-zone.mjs?findr_release=pair-13';
import {circuit} from './lab-intruder-circuit.mjs?findr_release=pair-12';

function check(ok){
 if(!ok)throw new Error('Incompatible Quick Wire exercise');
}
const index=(n,length)=>Number.isInteger(n)&&n>=0&&n<length;

export function fireRecord(state,lid){
 const {mode,zone,devices,selected,leg,panel,quick}=state;
 if(mode==='setup'||mode==='study'||mode==='detail')return null;
 if(state.job)return undefined; // separate guided timber installation
 return {devices,panel,selected,mode,leg,quick,lid,actions:zone.actions(),misses:zone.misses,first:zone.first};
}

export function restoreFire(kit,data){
 const {devices,panel,selected,mode,leg,quick,lid,actions,misses,first}=data;
 check(Array.isArray(devices)&&devices.every(d=>['smoke','mcp',''].includes(d)));
 check(devices.filter(d=>d==='mcp').length<=1&&index(selected,devices.length+1));
 check([panel,quick,lid].every(v=>typeof v==='boolean')&&Array.isArray(actions));
 const zone=trainingZone(devices.length,kit,devices.indexOf('mcp')+1,misses);
 check(['place','terminate','wire','eol','heads','test'].includes(mode));
 check(mode==='place'?!actions.length:panel&&devices.every(Boolean));
 check(index(leg,zone.count+1));
 for(const a of actions){
  if(a.head!==undefined){
   check(a.unfit?zone.unfit(a.head):zone.fit(a.head).ok);
  }else{
   const run=a.leg;
   check(index(run,zone.count+1)&&Array.isArray(a.pair)&&a.pair.length===2);
   check(zone.pick(run,a.pair[0]).ok===null&&zone.pick(run,a.pair[1]).ok===true);
  }
 }
 const wired=zone.links.every((_,i)=>zone.done(i));
 if(mode==='wire')check(index(leg,zone.links.length));
 if(mode==='eol')check(!kit.loop&&leg===zone.count&&wired);
 if(mode==='heads'||mode==='test')check(wired&&(kit.loop||zone.eol));
 else check(!zone.heads.size);
 if(mode==='test')check(zone.heads.size===zone.count);
 if(zone.eol)check(['eol','heads','test'].includes(mode));
 if(first!==null){
  check(['wire','eol'].includes(mode)&&zone.pick(leg,first).ok===null);
 }
 return {zone,devices,panel,selected,mode,leg,quick,lid};
}

export function intruderRecord(z,selected,refitting){
 if(z.stage==='setup'&&!z.devices[0]&&!z.devices[1])return null;
 return {devices:z.devices.slice(0,2),links:z.links,twists:z.twists.map(t=>t===1),
  selected,stage:['setup','wire'].includes(z.stage)?z.stage:'ready',leg:z.leg,first:z.first,refitting};
}

export function restoreIntruder(kit,data){
 const {devices,links,twists,selected,stage,leg,first,refitting}=data;
 check(Array.isArray(devices)&&devices.length===2&&index(selected,2));
 check([links,twists].every(a=>Array.isArray(a)&&a.length===3));
 check(['setup','wire','ready'].includes(stage)&&index(leg,3)&&typeof refitting==='boolean');
 check(!refitting||stage==='ready');
 const z=circuit(kit);
 for(const i of [0,1])if(devices[i]!==null)check(z.fit(i,devices[i]));
 // Back to setup can leave connections on the unchanged detector.
 if(stage!=='setup'||links.some(run=>run.length))check(z.next());
 for(const i of [0,1,2]){
  check(typeof twists[i]==='boolean'&&Array.isArray(links[i]));
  z.twists[i]=Number(twists[i]);
  if(!links[i].length)continue;
  check(z.selectWire(i));
  for(const core of links[i]){
   if(core==='rf'){check(z.enrol());continue}
   check(index(core,kit.pins[i].length)&&(kit.pins[i].length<4||twists[i]));
   check(z.pick('d',core)?.ok===null&&z.pick('p',core)?.ok===true);
  }
 }
 if(z.stage==='wire'){
  check(z.selectWire(leg));
  if(stage==='setup'){check(leg===0);z.back()}
  if(stage==='ready')check(leg===2&&z.next());
 }
 if(first!==null)check(stage==='wire'&&z.pick(first.side,first.i)?.ok===null);
 return {z,selected,refitting};
}

// Synchronous writes on changes survive mobile tab eviction without unload.
// If another tab changes the same model, preserve its newer copy.
export function quickProgress(id,decode,getStorage=()=>localStorage){
 const key='findr.wiring.quick.v1.'+id;
 let raw=null,restored,active=false,issue='',status='',notify=()=>{};
 function mark(value,problem=''){
  if(status===value&&issue===problem)return;
  status=value;issue=problem;notify(status,issue);
 }
 function read(){
  try{
   raw=getStorage().getItem(key);
   if(raw===null)return;
   check(raw.length<=200000);
   const saved=JSON.parse(raw);
   check(saved.version===1&&saved.id===id);
   restored=decode(saved.data);
   mark('Saved');
  }catch{
   mark('Unsaved',raw===null?'Storage unavailable. Changes only last in this tab.':'Saved circuit unreadable. Choose New circuit to replace it.');
  }
 }
 function write(data,reset=false){
  if(!active||data===undefined||issue&&!reset)return;
  const next=data===null?null:JSON.stringify({version:1,id,data});
  if(next===raw&&!reset)return;
  try{
   const storage=getStorage();
   if(storage.getItem(key)!==raw)return mark('Unsaved','Another tab changed this circuit. Reopen the lab to use the latest save.');
   if(next===null)storage.removeItem(key);else storage.setItem(key,next);
   raw=next;mark(raw?'Saved':'');
  }catch{mark('Unsaved','Storage unavailable or full. Changes only last in this tab.')}
 }
 read();
 return {
  get active(){return active},
  get exists(){return raw!==null},
  get problem(){return issue},
  get testing(){return restored?.mode==='test'||restored?.z?.stage==='ready'},
  observe(fn){notify=fn;notify(status,issue)},
  begin(){
   if(active)return;
   active=true;
   if(restored)mark('Resumed');
   const record=restored;restored=null;
   return record;
  },
  save(data){write(data)},
  clear(){active=true;restored=null;write(null,true)}
 };
}
