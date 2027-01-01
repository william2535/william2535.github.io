// A small synthesised cabinet. Bake each cue once, including its stereo field,
// so even the full fanfare needs just one source and no timers or downloads.
const RATE=24000, TAU=2*Math.PI;
function synth(context,event,index){
 const notes=[];
 // Start and length in ms, semitones from D4, level, pan and pitch drop.
 const note=(at,key,ms,level=.1,pan=0,drop=0)=>notes.push({at,key,ms,level,pan,drop});
 const phrase=(keys,step,tail)=>{
  keys.forEach((key,i)=>note(i*step,key,i===keys.length-1?tail:260,.107-i*.003,i%2?.26:-.26));
 };
 switch(event){
  case 'toast': note(0,9,86,.084,-.2,-.4);note(75,16,105,.081,.2,-.2);break;
  case 'night': note(0,-8,60,.09,-.35,1.25);note(67,17,80,.072,.35,.45);break;
  case 'loop': note(0,-4,63,.082,-.2,1);note(40,9,85,.07,.2,.9);break;
  case 'missed': note(0,3,110,.067,0,.24);note(110,-4,175,.064,0,.35);break;
  case 'key': note(0,7,85,.066,0,.58);break;
  case 'spin':
   note(0,-15,240,.14,0,2);
   [0,77,136,181,215].forEach((t,i)=>note(t,4+i,54,.079,i*.14-.28,1.6));
   break;
  case 'land':
   note(0,-10,115,.12,.2*index-.4,1.5);
   note(7,[0,2,4,7,9][index],92,.06,.2*index-.4,.13);
   break;
  case 'call':
   note(0,-5,380,.115);
   phrase([7,14,11,16],115,375);
   break;
  case 'win':
   note(0,-12,380,.126);
   phrase([[],[4,7,12],[4,7,14,16,19],[0,7,12,16,14,19,24]][index],95,300+80*index);
   if(index===3)note(570,4,480,.091);
   break;
  case 'solved':
   note(0,-5,490,.119);note(570,-12,710,.13);
   phrase([7,11,14,19,16,21,24],95,760);
   note(575,16,610,.073,.33);note(805,28,414,.041,-.4);
   break;
  case 'complete':
   note(0,-12,720,.107);
   phrase([14,7,4,0],105,490);
   break;
  default:return null;
 }
 const length=Math.max(...notes.map(n=>n.at+n.ms))*24;
 const buffer=context.createBuffer(2,length,RATE);
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
 for(const {at,key,ms,level,pan,drop} of notes){
  const hz=293.665*2**(key/12),l=Math.sqrt((1-pan)/2),r=Math.sqrt((1+pan)/2);
  for(let i=0;i<ms*24;i++){
   const t=i/RATE,k=i+at*24;
   const phase=TAU*hz*(t+drop*.013*(1-Math.exp(-t/.013)));
   const envelope=Math.min(1,i/72,(ms*24-i)/144)*Math.exp(-5*t*1000/ms);
   const glass=.31*Math.sin(2.01*phase)+.13*Math.sin(3.05*phase);
   const v=level*envelope*(Math.sin(phase)+glass*Math.exp(-21*t));
   left[k]+=l*v;right[k]+=r*v;
  }
 }
 return buffer;
}

export function createRelaySound(muted=()=>false){
 let context,waking;
 const buffers=new Map(),playing=new Set();
 function stop(){
  waking=null;
  for(const source of playing){
   source.onended=null;
   try{source.stop();source.disconnect();}catch{}
  }
  playing.clear();
 }
 function quiet(){
  if(muted()||globalThis.document?.hidden){stop();return true;}
  return false;
 }
 function dispose(){
  stop();buffers.clear();
  globalThis.document?.removeEventListener('visibilitychange',quiet);
  globalThis.removeEventListener?.('pagehide',stop);
  globalThis.removeEventListener?.('storage',quiet);
  if(!context)return;
  context.onstatechange=null;
  try{void context.close()?.catch(()=>{});}catch{}
  context=null;
 }
 // Run on the touch/click stack, before awaiting the saved result on iOS.
 function unlock(){
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Audio||quiet())return;
  try{
   if(!context||context.state==='closed'){
    dispose();
    context=new Audio();
    context.onstatechange=()=>{if(context?.state!=='running')stop();};
    globalThis.document?.addEventListener('visibilitychange',quiet);
    globalThis.addEventListener?.('pagehide',stop);
    globalThis.addEventListener?.('storage',quiet);
   }
   if(context.state!=='running')waking=context.resume()?.catch(()=>{});
  }catch{}
 }
 function play(event,index=0){
  if(!context||quiet())return;
  if(context.state!=='running'){
   const pending=waking,now=performance.now();
   // Drop any cue held back by interruption, mute, navigation or a slow resume.
   pending?.then(()=>{
    if(waking===pending&&context?.state==='running'&&performance.now()-now<180)play(event,index);
   });
   return;
  }
  try{
   if(event==='land'&&(!Number.isInteger(index)||index<0||index>4))return;
   if(event==='win'&&![1,2,3].includes(index))return;
   if(event!=='land'&&event!=='win')index=0;
   if(event==='spin'||playing.size>=5)stop();
   const key=event+':'+index;
   const buffer=buffers.get(key)||synth(context,event,index);
   if(!buffer)return;
   buffers.set(key,buffer);
   const source=context.createBufferSource();
   source.buffer=buffer;
   source.connect(context.destination);
   source.onended=()=>{playing.delete(source);source.disconnect();};
   source.start();playing.add(source);
  }catch{} // An unavailable output must never block the cabinet.
 }
 return {unlock,play,stop,dispose};
}
