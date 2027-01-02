// Isolated practice only. The physical board profiles select which inputs,
// returns and network conductors are actually present in each exercise.
export const detectors=[
 {id:'pir',label:'PIR',detail:'Passive infrared'},
 {id:'dt',label:'DT',detail:'Dual technology'}
];
export const names={pir:'PIR',dt:'DT',keypad:'Keypad'};
// Each row is one physical core in cable order. Keep its insulation,
// brighter trace and spoken name together. Terminal IDs stay unchanged.
const cores=[
 {name:'Red',lead:'#d93033',trace:'#ed5953'},
 {name:'Black',lead:'#262838',trace:'#909eaf'},
 {name:'Yellow',lead:'#f5c423',trace:'#ffe155'},
 {name:'Blue',lead:'#268ee0',trace:'#64bfff'},
 {name:'Green',lead:'#17b677',trace:'#54d5a9'},
 {name:'White',lead:'#edeee2',trace:'#eff1fa'}
];
export const coreNames=cores.map(c=>c.name);
export const colours=cores.map(c=>c.trace);
export const leads=cores.map(c=>c.lead);
export const addr=(kit,i)=>kit.zones?.[i]??String(i+1);
export function deviceLabels(kit,i){
 if(i===2)return kit.pins[i].map(p=>p.to||p.label);
 return kit.nc?['+','−','NC','C']:['+','−','EOL','COM'];
}
export function circuit(kit){
 const devices=[null,null,'keypad'];
 const links=[[],[],[]],twists=[0,0,0];
 const walked=new Set(),checked=new Set();
 let alarmMode=false,alarm=null,silenced=false;
 let first=null,stage='setup',leg=0,open=null,last=null;
 const wired=i=>links[i].length===(kit.pins[i].length||1);
 function endAlarm(){
  alarm=null;alarmMode=silenced=false;
 }
 const reset=()=>{first=open=last=null;walked.clear();checked.clear();endAlarm()};
 const result=(ok,text)=>({ok,text});
 const pinName=p=>p.side==='p'?kit.pins[leg][p.i].label:deviceLabels(kit,leg)[p.i];
 function fit(i,type){
  if(stage!=='setup'||![0,1].includes(i)||!detectors.some(d=>d.id===type))return false;
  if(devices[i]!==type){
   devices[i]=type;
   links[i].length=0;twists[i]=0;
  }
  return true;
 }
 function pick(side,i){
  const pins=kit.pins[leg];
  if(stage!=='wire'||!['p','d'].includes(side)||!Number.isInteger(i)||!pins[i])return null;
  // A physical common may accept two leads. The device endpoint owns
  // the connection, so either order works without duplicating the screw.
  if(side==='p'){
   const free=pins.findIndex((pin,k)=>pin===pins[i]&&!links[leg].includes(k));
   if(free>=0)i=free;
  }
  if(links[leg].includes(i))return result(false,'Already connected. Undo to move a lead.');
  const p={side,i};
  if(!first){first=p;return result(null,pinName(p)+' selected. Tap the other end.')}
  const from=first;first=null;
  if(side===from.side){
   if(from.i===i)return null;
   return result(false,'Choose one screw on each board.');
  }
  if(pins[from.i]!==pins[i])return result(false,pinName(from)+' to '+pinName(p)+' won’t complete that path. Try again.');
  if(side==='p')i=from.i;
  links[leg].push(i);
  return result(true,wired(leg)?'All connections checked.':pins[i].label+' to '+deviceLabels(kit,leg)[i]+' connected.');
 }
 function enrol(){
  if(stage!=='wire'||kit.pins[leg].length||wired(leg))return false;
  links[leg].push('rf');return true;
 }
 function next(){
  if(stage==='setup'&&devices.every(Boolean)){stage='wire';leg=0}
  else if(stage==='wire'&&wired(leg)){
   if(leg<2)leg++;
   else if(links.every((_,i)=>wired(i)))stage='ready';
   else return false;
  }else if(stage==='ready'&&alarm===null){alarmMode=false;stage='walk'}
  else if(stage==='walk'&&open===null&&walked.size===2){stage='tamper';last=null}
  else return false;
  first=null;return true;
 }
 // Keep a practice alarm separate from a silent walk. Keypad commands
 // acknowledge the alarm on the same circuit the trainee just wired.
 function alarmCommand(action,i){
  if(stage!=='ready')return false;
  if(action==='choose'&&alarm===null)alarmMode=!alarmMode;
  else if(action==='activate'&&alarmMode&&alarm===null&&[0,1].includes(i))alarm=i;
  else if(action==='silence'&&alarm!==null)silenced=true;
  else if(action==='reset'&&silenced)endAlarm();
  else return false;
  return true;
 }
 function keypadWalk(running){
  if(open!==null||alarm!==null||!['ready','walk','tamper','pass'].includes(stage))return false;
  if(running){reset();stage='walk';return true}
  // Exiting the panel menu after both hits must keep Check tampers available.
  if(stage!=='walk'||walked.size===2)return false;
  reset();stage='ready';return true;
 }
 // In the board overview, any section can be wired first.
 function selectWire(index){
  if(stage!=='wire'||!Number.isInteger(index)||index<0||index>=devices.length)return false;
  first=null;leg=index;return true;
 }
 function back(){
  if(stage==='wire'){if(leg)leg--;else stage='setup'}
  else if(stage!=='setup'){stage='wire';leg=2}
  reset();
 }
 // An inspection in walk mode is a real fault, but only the tamper
 // exercise scores a refit. A completed circuit must stay closed to pass.
 function toggleCover(i){
  if(![0,1].includes(i)||!['walk','tamper','pass'].includes(stage)||open!==null&&open!==i)return false;
  if(stage==='pass')stage='tamper';
  open=open===null?i:null;
  last=stage==='tamper'?open:null;
  if(stage==='tamper'){
   if(open===null)checked.add(i);else checked.delete(i);
   if(checked.size===2)stage='pass';
  }
  return true;
 }
 function test(i){
  if(stage==='tamper')return toggleCover(i);
  if(stage!=='walk'||open!==null||![0,1].includes(i))return false;
  walked.add(i);last=i;return true;
 }
 return {devices,links,twists,walked,checked,keypadWalk,alarmCommand,
  get alarmMode(){return alarmMode},get alarm(){return alarm},get silenced(){return silenced},
  fit,pick,enrol,next,selectWire,back,test,toggleCover,wired,
  get stage(){return stage},get leg(){return leg},get first(){return first},
  get open(){return open},get last(){return last},
  get lcd(){
   if(open!==null)return 'tamper'+(open+1);
   if(stage==='ready')return alarm===null?'normal':'zone'+(alarm+1);
   if(stage==='walk')return last===null?'walk':'zone'+(last+1);
   if(stage==='tamper')return 'tamper';
   return stage==='pass'?'pass':'off';
  },
  clear(){first=null},
  undo(){if(stage==='wire'){if(first)first=null;else links[leg].pop()}},
  repeat(){if(stage==='pass'){reset();stage='ready'}}
 };
}
