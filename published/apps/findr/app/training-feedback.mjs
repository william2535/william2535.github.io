import * as db from './db.mjs';
export const TRAINING_FEEDBACK_KEY='findr-training-feedback:v1';
/** Quiet, short feedback tones. No alarm samples; AudioContext is never created on load. */
export function createTrainingFeedback({storage=db,legacyPreference=()=>globalThis.localStorage?.getItem(TRAINING_FEEDBACK_KEY),contextFactory=()=>{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;return Audio?new Audio():null;},now=()=>Date.now(),visible=()=>!globalThis.document?.hidden}={}){
 let muted=true,loaded=false,context=null,lastPlayed=-Infinity;
 return {
  get muted(){return muted;},
  async load(){const saved=await storage.setting(TRAINING_FEEDBACK_KEY);muted=saved?.schemaVersion===1&&saved.muted===false?false:true;if(saved==null){try{muted=legacyPreference()!=='on';}catch{}}loaded=true;return {muted};},
  async setMuted(value){
   if(!loaded)throw new Error('Sound preference is still opening. Try again.');
   const next=!!value;
   if(!next){context=context||contextFactory();if(!context)throw new Error('Sound is unavailable in this browser. Visual feedback is still on.');await context.resume();}
   try{await storage.setSetting(TRAINING_FEEDBACK_KEY,{schemaVersion:1,muted:next});}catch(cause){if(!next)context?.suspend?.();throw new Error('The sound preference could not be saved. It has not changed.',{cause});}
   muted=next;if(muted)await context?.suspend?.();return {muted};
  },
  async play(kind){
   if(!loaded||muted||!visible()||!['success','retry','complete'].includes(kind)||now()-lastPlayed<350)return false;
   try{context=context||contextFactory();if(!context)return false;await context.resume();if(muted||!visible())return false;
    lastPlayed=now();const start=context.currentTime,notes=kind==='retry'?[[330,0,.08]]:kind==='complete'?[[523.25,0,.10],[659.25,.10,.10],[783.99,.20,.14]]:[[659.25,0,.10],[880,.10,.13]];
    for(const [frequency,delay,duration]of notes){const o=context.createOscillator(),g=context.createGain(),at=start+delay;o.type='sine';o.frequency.setValueAtTime(frequency,at);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.045,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(context.destination);o.start(at);o.stop(at+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();};}return true;
   }catch{return false;}
  },
  stop(){void context?.suspend?.().catch(()=>{});},
 };
}
