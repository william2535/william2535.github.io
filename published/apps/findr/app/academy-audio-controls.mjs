// Decode each complete MP3 independently. A passage is assembled in PCM order,
// so a decoder cannot carry its bit reservoir or metadata into the next clip.
// Do not trim measured speech: even quiet consonants are part of the recording.
export async function decodeRecordingClips(context,clips,stillCurrent=()=>true){
 if(!Array.isArray(clips)||!clips.length)throw Error('Recording contains no speech.');
 const decoded=[];
 for(const clip of clips){
  if(!stillCurrent())return null;
  const buffer=await context.decodeAudioData(clip);
  if(!stillCurrent())return null;
  if(!buffer.length||!buffer.numberOfChannels||!Number.isFinite(buffer.sampleRate))throw Error('Recording contains an invalid clip.');
  decoded.push(buffer);
 }
 if(decoded.length===1)return decoded[0];
 const rate=decoded[0].sampleRate,channels=decoded[0].numberOfChannels;
 if(decoded.some(b=>b.sampleRate!==rate||b.numberOfChannels!==channels))throw Error('Recording clips use incompatible audio formats.');
 const joined=context.createBuffer(channels,decoded.reduce((n,b)=>n+b.length,0),rate);
 for(let c=0;c<channels;c++){
  let offset=0;
  for(const clip of decoded){joined.copyToChannel(clip.getChannelData(c),c,offset);offset+=clip.length;}
 }
 return joined;
}

// One decoded passage, one source at a time. The AudioContext clock accounts
// for playback speed and pauses without accumulating timer drift.
export function recordedPlayer({context,buffer,rate,unlock,activity,failed,speaking=()=>{}}){
 const root=document.createElement('div');
 root.className='av-playback';
 root.setAttribute('role','group');root.setAttribute('aria-label','Recorded tutor controls');
 root.innerHTML=`<button type="button" data-audio="pause">Pause</button>
  <button type="button" data-audio="rewind" aria-label="Back 10 seconds">↶ 10s</button>
  <div><time></time><progress aria-label="Passage playback"></progress></div>`;
 const pause=root.querySelector('[data-audio=pause]'),clock=root.querySelector('time'),progress=root.querySelector('progress');
 const duration=buffer.duration;
 progress.max=duration;
 let source=null,offset=0,began=0,closed=false,epoch=0,pulse,guard,wantsPlay=false;
 const at=()=>Math.min(duration,offset+(source?(context.currentTime-began)*rate:0));
 const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function refresh(){
  const position=at(),label=format(position)+' / '+format(duration);
  if(clock.textContent!==label)clock.textContent=label;
  progress.value=position;
  pause.textContent=wantsPlay?'Pause':offset>=duration?'Play again':'Resume';
 }
 function halt(){
  ++epoch;speaking(false);
  clearInterval(pulse);clearTimeout(guard);
  const old=source;source=null;
  if(old){old.onended=null;try{old.stop();}catch{}try{old.disconnect();}catch{}}
 }
 function start(){
  if(closed||source||offset>=duration)return;
  wantsPlay=true;
  const next=context.createBufferSource();
  next.buffer=buffer;next.playbackRate.value=rate;next.connect(context.destination);
  next.onended=()=>{
   if(closed||source!==next)return;
   halt();wantsPlay=false;offset=duration;activity(false);refresh();
  };
  source=next;began=context.currentTime;
  next.start(0,offset);activity(true);speaking(true);refresh();
  pulse=setInterval(refresh,250);
  guard=setTimeout(()=>{if(source===next&&!closed)failed();},5000+(duration-offset)*1000/rate);
 }
 async function resume(){
  if(closed)return;
  wantsPlay=true;const token=++epoch;refresh();
  try{await unlock();if(!closed&&wantsPlay&&epoch===token)start();}
  catch{if(!closed&&epoch===token){wantsPlay=false;failed();}}
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.audio;
  if(closed||!key)return;
  const running=wantsPlay;
  offset=at();halt();wantsPlay=false;
  if(key==='rewind'){
   offset=Math.max(0,offset-10);
   if(running)void resume();
  }else if(!running){
   if(offset>=duration)offset=0;
   void resume();
  }
  refresh();
 });
 // Speed changes preserve the current point rather than restarting the
 // slide. Cancel any pending resume before creating the replacement source.
 function setRate(value){
  if(closed||!Number.isFinite(value)||value<=0||rate===value)return;
  const running=wantsPlay;offset=at();halt();wantsPlay=false;rate=value;
  if(running&&offset<duration)void resume();else refresh();
 }
 function attach(target){
  if(!closed&&target&&target!==root.parentElement)target.append(root);
 }
 return {attach,start,setRate,close(){closed=true;wantsPlay=false;halt();root.remove();}};
}
