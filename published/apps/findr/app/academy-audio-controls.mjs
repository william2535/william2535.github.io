// Adjacent clips in a recorded passage end at sentence boundaries. The
// encoder's padding varies per take. Top up short pauses, retaining all
// samples, including any very soft consonants either side of the join.
function sentencePause(left,right){
 const target=Math.round(left.sampleRate*.28);
 if(Math.min(left.length,right.length)<left.sampleRate*.1)return 0;
 function quiet(clip,fromStart){
  let frames=Math.min(clip.length,target);
  for(let c=0;c<clip.numberOfChannels;c++){
   const pcm=clip.getChannelData(c);
   for(let i=0;i<frames;i++){
    if(Math.abs(pcm[fromStart?i:pcm.length-1-i])>.002){frames=i;break;}
   }
  }
  return frames;
 }
 return Math.max(0,target-quiet(left,false)-quiet(right,true));
}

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
 const gaps=decoded.map((b,i)=>i?sentencePause(decoded[i-1],b):0);
 const joined=context.createBuffer(channels,decoded.reduce((n,b,i)=>n+b.length+gaps[i],0),rate);
 for(let c=0;c<channels;c++){
  let offset=0;
  for(const [i,clip] of decoded.entries()){
   offset+=gaps[i];
   joined.copyToChannel(clip.getChannelData(c),c,offset);
   offset+=clip.length;
  }
 }
 return joined;
}

// AudioBufferSourceNode changes the pitch as well as the speed. For a
// non-standard rate, let a local media element preserve the narrator's pitch.
// A single WAV keeps the same decoded samples and pauses in the same order.
function localWave(buffer){
 const count=buffer.length,rate=buffer.sampleRate,channels=buffer.numberOfChannels;
 const size=count*channels*2,bytes=new ArrayBuffer(44+size),data=new DataView(bytes);
 const label=(at,text)=>{for(let i=0;i<text.length;i++)data.setUint8(at+i,text.charCodeAt(i));};
 const u16=(at,n)=>data.setUint16(at,n,true),u32=(at,n)=>data.setUint32(at,n,true);
 label(0,'RIFF');u32(4,36+size);label(8,'WAVEfmt ');u32(16,16);
 u16(20,1);u16(22,channels);u32(24,rate);u32(28,rate*channels*2);
 u16(32,channels*2);u16(34,16);label(36,'data');u32(40,size);
 for(let c=0;c<channels;c++){
  const samples=buffer.getChannelData(c);
  for(let i=0;i<count;i++){
   const value=Math.max(-1,Math.min(1,samples[i]));
   data.setInt16(44+2*(i*channels+c),Math.round(value*(value<0?32768:32767)),true);
  }
 }
 return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
}

// One decoded passage, one source at a time. Always use the active audio
// clock for position, including after a pause or a change in speed.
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
 let wave='',nativeBlocked=false;
 const at=()=>Math.min(duration,source?.pause?Math.max(offset,source.currentTime):offset+(source?(context.currentTime-began)*rate:0));
 const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function refresh(){
  const position=at(),label=format(position)+' / '+format(duration);
  if(clock.textContent!==label)clock.textContent=label;
  progress.value=position;
  pause.textContent=wantsPlay?'Pause':offset>=duration?'Play again':'Resume';
 }
 function halt(){
  ++epoch;
  clearInterval(pulse);clearTimeout(guard);
  const old=source;source=null;speaking(false);
  if(!old)return;
  old.onended=null;
  if(old.pause){
   old.onplaying=old.onerror=old.onloadedmetadata=null;
   old.pause();old.removeAttribute('src');old.load();
  }else{try{old.stop();}catch{}try{old.disconnect();}catch{}}
 }
 function finish(){
  offset=duration;halt();wantsPlay=false;activity(false);refresh();
 }
 function start(){
  if(closed||source)return;
  if(offset>=duration){finish();return;}
  wantsPlay=true;
  let media;
  if(rate!==1&&!nativeBlocked&&globalThis.Audio&&URL.createObjectURL){
   try{
    const audio=new Audio();
    if('preservesPitch' in audio||'webkitPreservesPitch' in audio){
     wave||=localWave(buffer);
     media=audio;
    }
   }catch{nativeBlocked=true;}
  }
  const next=source=media||context.createBufferSource();
  const live=()=>!closed&&source===next;
  next.onended=()=>{if(live())finish();};
  began=context.currentTime;activity(true);refresh();pulse=setInterval(refresh,250);
  const watch=()=>{
   clearTimeout(guard);
   guard=setTimeout(()=>{if(live())failed();},5000+(duration-offset)*1000/rate);
  };
  if(!media){
   next.buffer=buffer;next.playbackRate.value=rate;next.connect(context.destination);
   next.start(0,offset);speaking(true);watch();
   return;
  }
  // Some mobile browsers permit unlocked Web Audio but decline media
  // playback outside a tap. Continue from exactly the same point there.
  const blocked=()=>{
   if(!live())return;
   offset=at();nativeBlocked=true;halt();
   try{start();}catch{failed();}
  };
  guard=setTimeout(blocked,3500);
  media.onerror=blocked;
  media.onplaying=()=>{if(live()){watch();speaking(true);}};
  const play=()=>{
   if(!live())return;
   try{
    if(offset)media.currentTime=offset;
    if('preservesPitch' in media)media.preservesPitch=true;
    else media.webkitPreservesPitch=true;
    media.playbackRate=rate;
    media.play().catch(blocked);
   }catch{blocked();}
  };
  if(offset)media.onloadedmetadata=play;
  media.preload='auto';media.src=wave;
  if(!offset)play();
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
  if(offset>=duration)finish();else if(running)void resume();else refresh();
 }
 function attach(target){
  if(!closed&&target&&target!==root.parentElement)target.append(root);
 }
 return {attach,start,setRate,get position(){return at();},get duration(){return duration;},close(){closed=true;wantsPlay=false;halt();if(wave)URL.revokeObjectURL(wave);wave='';root.remove();}};
}
