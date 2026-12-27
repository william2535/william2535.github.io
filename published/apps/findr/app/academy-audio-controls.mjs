// One decoded passage, one source at a time. The AudioContext clock accounts
// for playback speed and pauses without accumulating timer drift.
export function recordedPlayer({context,buffer,rate,unlock,activity,failed}){
 const root=document.createElement('div');
 root.className='av-playback';
 root.setAttribute('role','group');root.setAttribute('aria-label','Recorded tutor controls');
 root.innerHTML=`<button type="button" data-audio="pause">Pause</button>
  <button type="button" data-audio="rewind" aria-label="Back 10 seconds">↶ 10s</button>
  <div><time></time><progress aria-label="Passage playback"></progress></div>`;
 const pause=root.querySelector('[data-audio=pause]'),clock=root.querySelector('time'),progress=root.querySelector('progress');
 const duration=buffer.duration;
 progress.max=duration;
 let source=null,offset=0,began=0,closed=false,epoch=0,pulse,guard;
 const at=()=>Math.min(duration,offset+(source?(context.currentTime-began)*rate:0));
 const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function refresh(){
  const position=at(),label=format(position)+' / '+format(duration);
  if(clock.textContent!==label)clock.textContent=label;
  progress.value=position;
  pause.textContent=source?'Pause':offset>=duration?'Play again':'Resume';
 }
 function halt(){
  ++epoch;
  clearInterval(pulse);clearTimeout(guard);
  const old=source;source=null;
  if(old){old.onended=null;try{old.stop();}catch{}old.disconnect();}
 }
 function start(){
  const next=context.createBufferSource();
  next.buffer=buffer;next.playbackRate.value=rate;next.connect(context.destination);
  next.onended=()=>{
   if(closed||source!==next)return;
   halt();offset=duration;activity(false);refresh();
  };
  source=next;began=context.currentTime;
  next.start(0,offset);activity(true);refresh();
  pulse=setInterval(refresh,250);
  guard=setTimeout(()=>{if(source===next&&!closed)failed();},5000+(duration-offset)*1000/rate);
 }
 async function resume(){
  const token=++epoch;
  try{await unlock();if(!closed&&epoch===token)start();}
  catch{if(!closed&&epoch===token)failed();}
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.audio;
  if(closed||!key)return;
  const running=!!source;
  offset=at();halt();
  if(key==='rewind'){
   offset=Math.max(0,offset-10);
   if(running)void resume();
  }else if(!running){
   if(offset>=duration)offset=0;
   void resume();
  }
  refresh();
 });
 function attach(target){
  if(!closed&&target&&target!==root.parentElement)target.append(root);
 }
 return {attach,start,close(){closed=true;halt();root.remove();}};
}
