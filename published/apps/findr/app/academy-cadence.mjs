// Guided examples must wait for the actual recording, not a word-count guess.
// A small reading/reaction interval follows each spoken passage. While the
// tab is hidden or a recording is paused, elapsed teaching time is frozen.
export function teachingCadence({text='',repeated=false,minimum=900,settle=650,speed=1,narrated=false}={}){
 const rate=Math.min(2,Math.max(.5,Number(speed)||1));
 const visual=Math.max(minimum,repeated?700:Math.min(30000,String(text).trim().split(/\s+/).filter(Boolean).length*270)/rate);
 let elapsed=0,quiet=0,heard=false;
 return ({delta=0,busy=false,speaking=busy,hidden=false,voiceOn=narrated}={})=>{
  if(hidden)return false;
  const dt=Math.max(0,Math.min(500,delta));
  // Waiting for the first sample or pausing partway through a sentence
  // must not count as hearing the instruction.
  if(busy){
   quiet=0;
   if(speaking){heard=true;elapsed+=dt;}
   return false;
  }
  elapsed+=dt;quiet+=dt;
  // If the voice is enabled but failed to start, allow the learner the
  // ordinary reading interval rather than racing to the next frame.
  return heard&&voiceOn?elapsed>=minimum&&quiet>=settle:elapsed>=visual;
 };
}
