// Isolated practice only. The physical board profiles select which inputs,
// returns and network conductors are actually present in each exercise.
export const detectors=[
 {id:'pir',label:'PIR',detail:'Passive infrared'},
 {id:'dt',label:'DT',detail:'Dual technology'}
];
export const names={pir:'PIR',dt:'DT',keypad:'Keypad'};
export const colours=['#ed5953','#909eaf','#ffe155','#54d5a9','#64bfff','#eff1fa'];
export const leads=['#d93033','#262838','#f5c423','#17b677','#268ee0','#edeee2'];
export const addr=(kit,i)=>kit.zones?.[i]??String(i+1);
export function deviceLabels(kit,i){
 if(i===2)return kit.pins[i].map(p=>p.to||p.label);
 return kit.nc?['+','−','NC','C']:['+','−','EOL','COM'];
}
export function circuit(kit){
 const devices=[null,null,'keypad'];
 const links=[[],[],[]];
 const walked=new Set(),checked=new Set();
 let first=null,stage='setup',leg=0,open=null,last=null;
 const wired=i=>links[i].length===(kit.pins[i].length||1);
 const reset=()=>{first=open=last=null;walked.clear();checked.clear()};
 const result=(ok,text)=>({ok,text});
 const pinName=p=>p.side==='p'?kit.pins[leg][p.i].label:deviceLabels(kit,leg)[p.i];
 function fit(i,type){
  if(stage!=='setup'||![0,1].includes(i)||!detectors.some(d=>d.id===type))return false;
  if(devices[i]!==type){
   devices[i]=type;
   links[i].length=0;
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
  }else if(stage==='ready')stage='walk';
  else if(stage==='walk'&&walked.size===2){stage='tamper';last=null}
  else return false;
  first=null;return true;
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
 function test(i){
  if(![0,1].includes(i))return false;
  if(stage==='walk'){walked.add(i);last=i;return true}
  if(stage!=='tamper'||(open!==null&&i!==open))return false;
  if(open===null){open=i;last=i}
  else{
   checked.add(i);open=last=null;
   if(checked.size===2)stage='pass';
  }
  return true;
 }
 return {devices,links,walked,checked,fit,pick,enrol,next,selectWire,back,test,wired,
  get stage(){return stage},get leg(){return leg},get first(){return first},
  get open(){return open},get last(){return last},
  get lcd(){
   if(stage==='ready')return 'normal';
   if(stage==='walk')return last===null?'walk':'zone'+(last+1);
   if(stage==='tamper')return open===null?'tamper':'tamper'+(open+1);
   return stage==='pass'?'pass':'off';
  },
  clear(){first=null},
  undo(){if(stage==='wire'){if(first)first=null;else links[leg].pop()}},
  repeat(){if(stage==='pass'){reset();stage='ready'}}
 };
}
