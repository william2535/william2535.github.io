const key='findr-training-feedback:v1', timerKey='findr-training-timer:v1';
export const formatPracticeTime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

export function createTrainingFocus({storage,clock=()=>Date.now(),audioFactory}={}) {
 let sound=false,timer=null,audio;
 try{sound=storage?.getItem(key)==='on';}catch{}
 const elapsed=()=>timer?timer.ms+(timer.since===null?0:Math.max(0,clock()-timer.since)):0;
 const pause=()=>{
  if(timer?.since==null)return;
  timer.ms=elapsed();timer.since=null;
  try{storage?.setItem(timerKey,JSON.stringify({id:timer.id,ms:timer.ms}));}catch{}
 };
 const unlockAudio=()=>{
  if(!sound)return;
  try{audio??=audioFactory?.();if(audio?.state==='suspended')audio.resume()?.catch(()=>{});}catch{}
 };
 return {
  get sound(){return sound;},
  toggleSound(){
   sound=!sound;
   try{storage?.setItem(key,sound?'on':'off');}catch{}
   unlockAudio();
  },
  unlockAudio,
  playFeedback(){
   if(!sound||audio?.state!=='running')return;
   try{
    const start=audio.currentTime;
    [530,790].forEach((freq,i)=>{
     const tone=audio.createOscillator(),gain=audio.createGain(),at=start+i*.085;
     tone.frequency.value=freq;
     gain.gain.setValueAtTime(.001,at);
     gain.gain.linearRampToValueAtTime(.065,at+.018);
     gain.gain.exponentialRampToValueAtTime(.001,at+.14);
     tone.connect(gain).connect(audio.destination);
     tone.start(at);tone.stop(at+.15);
    });
   }catch{}
  },
  show(id){
   if(!id){pause();return;}
   if(timer?.id===id)return false;
   pause();
   let saved;try{saved=JSON.parse(storage?.getItem(timerKey)||'null');}catch{}
   const restore=saved?.id===id&&Number.isSafeInteger(saved.ms)&&saved.ms>=0;
   timer={id,ms:restore?saved.ms:0,since:null,opened:restore};return true;
  },
  toggleTimer(){
   if(!timer)return;
   timer.opened=true;
   if(timer.since!==null)pause();else timer.since=clock();
  },
  pause,
  get timer(){return {opened:!!timer?.opened,running:timer?.since!=null,seconds:Math.floor(elapsed()/1000)};},
 };
}
