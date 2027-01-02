// Isolated practice only. The physical board profiles select which inputs,
// returns and network conductors are actually present in each exercise.
export const detectors=[
 {id:'pir',label:'PIR',detail:'Passive infrared'},
 {id:'dt',label:'DT',detail:'Dual technology'},
 {id:'shock',label:'Shock',detail:'Frame vibration'},
 {id:'glass',label:'Glass break',detail:'Acoustic'},
 {id:'contact',label:'Magnetic contact',detail:'Door / window reed'}
];
export const names={...Object.fromEntries(detectors.map(d=>[d.id,d.label])),keypad:'Keypad'};
export const sensorEvent=(type,state)=>type==='shock'?'Impact':type==='glass'?'Glass break':type==='contact'?(state==='closed'?'Contact restored':'Contact open'):'Movement';
const artwork=new Map();
export function detectorArt(type){
 if(type==='pir'||type==='dt')return './lab-'+type+'.webp';
 if(artwork.has(type))return artwork.get(type);
 const shock=type==='shock',contact=type==='contact';
 const drawing=`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
 <defs><linearGradient id="p"><stop stop-color="#939ca5"/><stop offset=".13" stop-color="#fafaf9"/><stop offset=".44" stop-color="white"/><stop offset=".8" stop-color="#e8ebee"/><stop offset="1" stop-color="#87919a"/></linearGradient></defs>
 <rect x="31" y="10" width="68" height="111" rx="11" fill="#606973"/>
 <rect x="30" y="7" width="68" height="111" rx="11" fill="url(#p)" stroke="#acb6be"/>
 <path stroke="#949ca4" d="M53 19h22M59 22h10" stroke-width="1.75"/>
 ${contact?`<rect x="21" y="26" width="86" height="58" rx="8" fill="url(#p)" stroke="#bbc0c8"/>
 <rect x="31" y="39" width="28" height="22" rx="3" fill="#4b5662"/><rect x="69" y="39" width="28" height="22" rx="3" fill="#4b5662"/>
 <path d="M59 50h10" stroke="#ffdc36" stroke-width="3" stroke-dasharray="3 3"/><circle cx="45" cy="50" r="5" fill="#202934"/><circle cx="83" cy="50" r="5" fill="#202934"/>`:
 shock?`<rect x="43" y="28" width="42" height="79" rx="7" fill="url(#p)" stroke="#bbc0c8"/>
 <g fill="none" stroke="#86929f" stroke-width="2.1"><path d="M52 69v6m4-10v14m4-18v22m4-26v30m4-26v22m4-18v14m4-10v6"/></g>`:
 `<g fill="none" stroke="#58616d" stroke-width="2.8" stroke-dasharray="9 2"><circle cx="64" cy="74" r="20"/><circle cx="64" cy="74" r="15"/><circle cx="64" cy="74" r="10"/></g>
 <circle cx="64" cy="74" r="4.4" fill="#353c44"/>`}
 <rect x="56" y="38" width="16" height="6" rx="3" fill="#3e3940"/><rect x="58" y="39" width="12" height="3" rx="1.5" fill="#ff6262"/>
 <path stroke="#677179" stroke-width="1.5" d="M61 113h6"/></svg>`;
 artwork.set(type,'data:image/svg+xml,'+encodeURIComponent(drawing));
 return artwork.get(type);
}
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
export function deviceLabels(kit,i,type){
 if(type==='contact')return ['SP','SP',...(kit.nc?['NC','C']:['EOL','COM'])];
 if(i===2)return kit.pins[i].map(p=>p.to||p.label);
 return kit.nc?['+','−','NC','C']:['+','−','EOL','COM'];
}
export function circuit(kit){
 const devices=[null,null,'keypad'];
 const links=[[],[],[]],twists=[0,0,0];
 const walked=new Set(),checked=new Set();
 const contacts=new Map();
 let armed=false,alarmMode=false,alarm=null,silenced=false;
 let first=null,stage='setup',leg=0,open=null,last=null;
 const required=i=>kit.pins[i].map((_,k)=>k).filter(k=>devices[i]!=='contact'||k>=2);
 const wired=i=>kit.pins[i].length?required(i).every(k=>links[i].includes(k)):links[i].includes('rf');
 function endAlarm(){
  alarm=null;alarmMode=armed;silenced=false;
 }
 const reset=(clearContacts=false)=>{first=open=last=null;walked.clear();checked.clear();if(clearContacts)contacts.clear();armed=false;endAlarm()};
 const openContacts=()=>[...contacts].filter(([,value])=>value).map(([i])=>i);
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
   const free=pins.findIndex((pin,k)=>required(leg).includes(k)&&pin===pins[i]&&!links[leg].includes(k));
   if(free>=0)i=free;
  }
  if(!required(leg).includes(i))return result(false,'Passive contact · use the yellow and blue signal pair only.');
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
  }else if(stage==='ready'&&!armed&&open===null&&alarm===null){alarmMode=false;stage='walk'}
  else if(stage==='walk'&&open===null&&walked.size===2&&!openContacts().length){stage='tamper';last=null}
  else return false;
  first=null;return true;
 }
 // Keep a practice alarm separate from a silent walk. Keypad commands
 // acknowledge the alarm on the same circuit the trainee just wired.
 function setArmed(value,omitted=[]){
  if(stage!=='ready'||typeof value!=='boolean'||value&&(open!==null||alarm!==null||openContacts().some(i=>!omitted.includes(i))))return false;
  armed=value;
  alarmMode=armed||alarm!==null;
  return true;
 }
 function alarmCommand(action,i){
  if(stage!=='ready')return false;
  if(action==='choose'&&!armed&&alarm===null&&open===null)alarmMode=!alarmMode;
  else if(action==='activate'&&alarmMode&&open===null&&alarm===null&&[0,1].includes(i))alarm=i;
  else if(action==='silence'&&alarm!==null)silenced=true;
  else if(action==='reset'&&silenced&&open===null&&!armed&&!contacts.get(alarm))endAlarm();
  else return false;
  return true;
 }
 function keypadWalk(running){
  if(armed||open!==null||alarm!==null||!['ready','walk','tamper','pass'].includes(stage))return false;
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
  reset(true);
 }
 // An inspection in walk mode is a real fault, but only the tamper
 // exercise scores a refit. A completed circuit must stay closed to pass.
 function toggleCover(i){
  if(![0,1].includes(i)||open!==null&&open!==i)return false;
  // A set system latches a tamper separately from a scored test. Closing
  // the cover restores the contact, but the keypad must still reset it.
  if(stage==='ready'){
   if(open===i)open=null;
   else if(alarm===null){
    open=i;
    if(armed)alarm=i;
   }else return false;
   return true;
  }
  if(!['walk','tamper','pass'].includes(stage))return false;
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
 function setContact(i,state){
  if(devices[i]!=='contact'||!['open','closed'].includes(state))return false;
  const value=state==='open';
  if(!!contacts.get(i)===value)return false;
  contacts.set(i,value);return true;
 }
 return {devices,links,twists,walked,checked,contacts,keypadWalk,alarmCommand,setArmed,setContact,
  get armed(){return armed},
  get alarmMode(){return alarmMode},get alarm(){return alarm},get silenced(){return silenced},
  fit,pick,enrol,next,selectWire,back,test,toggleCover,wired,required,
  get stage(){return stage},get leg(){return leg},get first(){return first},
  get open(){return open},get last(){return last},
  contactOpen:i=>contacts.get(i)===true,
  openContacts,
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
