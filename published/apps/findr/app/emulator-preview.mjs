// Brief, low-level musical cues for the fictional sound selector. Never
// reproduce an alarm or start audio on route entry, resume or an idle timer.
const cues={
 'Chime':[523,659],'Chime Follow':[523,659,784],'Exit':[330,392],
 'Exit Fault':[330,247],'Entry':[392,330],'Tech Fault':[294,220,294],
 'Tamper':[349,294,247],'Alarm':[440,523,587],'PA':[392,494,392],'Fire':[349,440,523],
};
export function createTonePreview(){
 let context;
 const voices=new Map();
 function release(voice){
  const gain=voices.get(voice);
  if(!gain)return;
  voices.delete(voice);voice.onended=null;
  voice.disconnect();gain.disconnect();
 }
 function stop(){
  for(const voice of voices.keys()){
   try{voice.stop();}catch{/* Already ended. */}
   release(voice);
  }
 }
 function play(label,repeat=1,level=8){
  stop();
  if(label==='No Sound')return true;
  if(!Object.hasOwn(cues,label))return false;
  try{
   context??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
   if(context.state==='suspended')void context.resume().catch(()=>{});
   const now=context.currentTime;
   const count=label==='Chime'&&[2,3].includes(repeat)?repeat:1;
   for(const [i,hz] of Array(count).fill(cues[label]).flat().entries()){
    const voice=context.createOscillator(),gain=context.createGain(),t=now+i*0.105;
    voices.set(voice,gain);
    voice.onended=()=>release(voice);
    voice.frequency.value=hz;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(0.035*(Number.isInteger(level)?Math.max(1,Math.min(8,level))/8:1),t+0.009);
    gain.gain.linearRampToValueAtTime(0,t+0.096);
    voice.connect(gain);gain.connect(context.destination);
    voice.start(t);voice.stop(t+0.1);
   }
   return true;
  }catch{stop();return false;}
 }
 return {play,stop};
}
