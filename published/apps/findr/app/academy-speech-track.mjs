import {stretchVoice} from './academy-stretch.mjs';

// The playhead is always in seconds of the original speech. Native-rate
// samples go to the speakers even at 2×. Only the spacing of speech windows
// and the mapping between the two clocks change.
export function speechTrack(context,rate,drained){
 const queue=[],tails=new Set();
 let duration=0,closed=false;
 function position(now=context.currentTime){
  for(let i=queue.length-1;i>=0;i--){
   const part=queue[i];
   if(now>=part.when||i===0){
    return Math.min(part.end,part.start+Math.max(0,now-part.when)*rate);
   }
  }
  return duration;
 }
 function render(part,value){
  if(value===1)return part.raw;
  // Keep only one alternative speed per outstanding phrase.
  if(part.alternate?.rate!==value){
   part.alternate={rate:value,buffer:stretchVoice(context,part.raw,value)};
  }
  return part.alternate.buffer;
 }
 function disconnect(part){
  part.node.disconnect?.();part.gain?.disconnect();
 }
 function retire(part,now,fade){
  const {node,gain}=part;
  node.onended=null;
  if(fade&&gain&&part.when<=now){
   gain.gain.cancelScheduledValues(now);
   gain.gain.setValueAtTime(gain.gain.value,now);
   gain.gain.linearRampToValueAtTime(0,now+fade);
   tails.add(part);
   node.onended=()=>{tails.delete(part);disconnect(part);};
   node.stop(now+fade);
  }else{
   try{node.stop();}catch{}
   disconnect(part);
  }
 }
 function schedule(part,when,start,fade){
  const buffer=render(part,rate);
  const node=context.createBufferSource(),gain=context.createGain?.();
  node.buffer=buffer;
  if(gain){
   node.connect(gain);gain.connect(context.destination);
   if(fade){
    gain.gain.setValueAtTime(0,when);
    gain.gain.linearRampToValueAtTime(1,when+fade);
   }
  }else node.connect(context.destination);
  const entry={...part,node,gain,when,start,until:when+(part.end-start)/rate};
  node.onended=()=>{
   const index=queue.indexOf(entry);
   if(closed||index<0)return;
   queue.splice(index,1);disconnect(entry);
   if(!queue.length)drained();
  };
  node.start(when,(start-part.origin)/rate);
  queue.push(entry);
 }
 function append(raw,offset=0,lead=0){
  if(closed)return;
  const part={raw,origin:duration,end:duration+raw.duration};
  render(part,rate);
  const when=Math.max(context.currentTime+lead,queue.at(-1)?.until||0);
  schedule(part,when,duration+offset,0);
  duration=part.end;
 }
 function setRate(value){
  if(closed||rate===value||!(value>0&&Number.isFinite(value)))return;
  // The old audio continues during preparation. Read the clock afterwards
  // so a slower phone never repeats a word while switching.
  for(const part of queue)render(part,value);
  const now=context.currentTime,at=position(now);
  const parts=queue.splice(0);
  const fade=Math.max(0,Math.min(.008,(duration-at)/Math.max(rate,value)));
  rate=value;
  for(const part of parts)retire(part,now,fade);
  for(const part of parts){
   if(part.end<=at)continue;
   const prev=queue.at(-1);
   schedule(part,prev?.until??now,Math.max(at,part.origin),prev?0:fade);
  }
  if(parts.length&&!queue.length)drained();
 }
 function close(){
  closed=true;
  for(const part of [...queue,...tails])retire(part,context.currentTime,0);
  queue.length=0;tails.clear();
 }
 return {append,close,setRate,get position(){return position();},get duration(){return duration;},get active(){return !!queue.length;}};
}
