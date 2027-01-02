import {beginBoxes} from './lab-boxes.mjs';
import {sizeBoard} from './lab-gestures.mjs';
import {alarmFix} from './lab-alarm-layout.mjs';
import {names,addr} from './lab-intruder-circuit.mjs?findr_release=pair-11';
import {buildController,workModes} from './lab-install.mjs';

// The same route, clip, strip and section controls as the fire exercise.
// A run refers to one wired device. Radio enrolment stays in the circuit.
export function alarmInstaller(kit,circuit,geometry,refresh,move,animate){
 const device=i=>state.job.board.legs[i].device;
 const pins=i=>kit.pins[device(i)];
 const state={
  alarm:true,kit,panel:false,keypad:false,wood:false,mode:'',job:null,mounts:null,
  guides:false,cursor:null,selectedRun:-1,feedback:null,animation:null,paused:null,
  get active(){return this.wood&&workModes.includes(this.mode)},
  get zone(){
   const z=circuit(),links=this.job.board.legs.map(l=>z.links[l.device]);
   return {links,done:i=>z.wired(device(i)),linked:links.reduce((n,l)=>n+l.length,0)};
  },
  get total(){return this.job.board.legs.reduce((n,l)=>n+circuit().required(l.device).length,0)},
  device:i=>names[circuit().devices[device(i)]],
  cores:i=>pins(i).length,
  label(i){
   const d=device(i);
   return 'Panel → '+(d===2?'Keypad':this.device(i)+' · Zone '+addr(kit,d));
  }
 };
 function mode(key,leg){
  const z=circuit();
  if(key==='place'){
   if(z.stage==='wire'){z.selectWire(0);z.back()}
   key='';
  }
  if(key==='terminate'&&z.stage==='setup')z.next();
  if(key==='wire'){z.selectWire(device(leg));key=''}
  state.mode=key;state.feedback=null;state.cursor=null;
  move(key);
 }
 const controller=buildController(state,geometry,mode,refresh,animate);
 function start(){
  if(!state.job){
   state.job=alarmFix(kit,!state.landscape);
   sizeBoard(state.job,state);
  }
  const boxes=beginBoxes(state.job)&&state.job.boxes.list.some(p=>!p.fixed);
  controller.stage(boxes?'boxes':'fix');
 }
 function material(wood){
  const z=circuit();
  if(state.active&&!wood){
   state.paused={mode:state.mode,run:state.selectedRun,links:JSON.stringify(z.links)};
   state.mode='';state.cursor=null;
   if(z.stage==='setup')z.next();
  }
  state.wood=wood;
  if(!wood&&z.stage==='wire'){
   // The 3D circuit works in zone order. A board user can open the
   // keypad first, so return to the earliest unfinished zone if needed.
   const missing=z.links.findIndex((_,i)=>!z.wired(i));
   if(missing>=0&&missing<z.leg)z.selectWire(missing);
  }
  if(wood&&z.stage!=='setup'){
   state.panel=state.keypad=true;
   // Only resume first fix if the same unfinished job was paused.
   // Changing display surfaces never creates a new installation.
   const paused=state.paused;
   state.paused=null;
   if(z.stage==='wire'&&paused&&paused.links===JSON.stringify(z.links)){
    controller.stage(paused.mode);
    state.selectedRun=paused.run;
   }
  }
 }
 function next(){
  const z=circuit();
  if(!state.wood)return z.next();
  if(z.stage==='setup'){
   if(!state.panel||!state.keypad||!z.devices.every(Boolean))return false;
   state.paused=null;start();return true;
  }
  if(z.stage!=='wire'||!state.job?.ready)return z.next();
  if(!z.wired(z.leg))return false;
  if(state.job.board.legs.some(l=>!z.wired(l.device))){
   controller.stage('terminate');return true;
  }
  const waiting=z.devices.findIndex((_,i)=>!z.wired(i));
  if(waiting>=0)return z.selectWire(waiting);
  z.selectWire(2);
  return z.next();
 }
 function reset(){
  Object.assign(state,{panel:false,keypad:false,mode:'',job:null,mounts:null,paused:null,
   selectedRun:-1,feedback:null,animation:null,cursor:null,guides:false});
 }
 return {state,controller,material,start,next,reset};
}
