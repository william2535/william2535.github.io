import {NEURAL_BYTES, NEURAL_VOICES, createNeuralNarrator} from './academy-neural.mjs';

const pref='findr.academy.speech.v1';
const preview='Have a look at the display. Which part tells you where the event happened? Take your time, then try it yourself.';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const speeds=[.75,1,1.25,1.5];
export function speechText(text){
 return String(text).replace(/FINDR/g,'Finder').replace(/VIGPLUS/g,'Vigilon Plus ').replace(/\bF([1-4])\b/g,'F $1')
  .replace(/\b(LCD|CCTV|SSAIB|EVC|RCD|PIR|MCP|XFP|ZFP|LED|DVR|NVR|BS|PSU)\b/g,m=>m.split('').join(' '))
  .replace(/\bkΩ/g,' kilo ohms').replace(/Ω/g,' ohms').replace(/I\/O|IO Line/gi,'input output')
  .replace(/Test\/Eng/g,'Test engineer').replace(/<etc>/g,'next page').replaceAll('→',', then ')
  .replaceAll('·',', ').replace(/([.!?])\.+/g,'$1').replace(/\s+/g,' ').trim();
}
export const voiceButton='<button type="button" class="av-open" data-voice="settings" aria-haspopup="dialog">♫ Narrator</button>';
export function voiceBar(text=''){
 return `<div class="av-bar" data-voice-text="${esc(text)}"><button type="button" data-voice="toggle" aria-pressed="${tutorVoice.on}">${tutorVoice.on?'Voice on':'Read aloud'}</button>${voiceButton}<button type="button" aria-label="Replay tutor" data-voice="replay">↺ Replay</button><small data-av-status role="status"></small></div>`;
}
function createVoice(){
 const engine=createNeuralNarrator(),synth=globalThis.speechSynthesis;
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(pref))||{};}catch{}
 const valid=id=>NEURAL_VOICES.some(v=>v.id===id);
 let chosen=valid(saved.id)?saved.id:'device',rate=speeds.includes(saved.rate)?saved.rate:1;
 let enabled=false,ready=false,loaded=false,downloading=null,progress=0,dialog=null,redraw=null;
 let message='',status='',serial=0,active=false,context=null,sources=new Set(),sample=null;
 let last='',current='',utterance=null,previewing='',fallback=null;
 let quick=saved.quick!==false,usingDevice=false,waitTimer,playTimer,interruptResume,fastAction;
 const voiceName=()=>NEURAL_VOICES.find(v=>v.id===chosen)?.name||'Narrator';
 function save(){try{localStorage.setItem(pref,JSON.stringify({id:chosen,rate,quick}));}catch{}}
 function refresh(){
  const voices=(synth?.getVoices?.()||[]).filter(v=>v.localService===true&&/^en([-_]|$)/i.test(v.lang));
  fallback=voices.find(v=>/^en[-_]gb/i.test(v.lang)&&/enhanced|premium|natural/i.test(v.name))
    ||voices.find(v=>/^en[-_]gb/i.test(v.lang))||voices[0];
 }
 function available(){refresh();return !!(chosen!=='device'&&ready||fallback);}
 function report(text=''){
  status=text;
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-av-status]').forEach(el=>{
   el.textContent=status;
   if(fastAction&&fallback){
    const button=document.createElement('button');
    button.type='button';button.dataset.voice='fast';button.textContent='Use device voice now';
    el.append(button);
   }
  });
 }
 function update(){
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-voice=toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(enabled));b.textContent=enabled?'Voice on':'Read aloud';});
  report(status);
 }
 function clearWait(){
  clearTimeout(waitTimer);fastAction=null;
 }
 function stop(){
  serial++;last='';active=false;
  clearWait();clearTimeout(playTimer);interruptResume?.();
  if(utterance){synth?.cancel();utterance=null;}
  if(sample){sample.pause();sample=null;}previewing='';
  for(const node of sources){node.onended=null;try{node.stop();}catch{}}
  sources.clear();engine.stop();report();
 }
 // Only prepare after a narrator action, never from browsing the catalogue.
 function prepare(){
  if(ready&&valid(chosen)&&!usingDevice&&!globalThis.document?.hidden)void engine.warm(chosen,speechText(current),rate);
 }
 async function unlock(){
  const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!AudioContext)throw Error('This browser cannot play the voice pack.');
  if(!context||context.state==='closed')context=new AudioContext();
  if(context.state==='running')return;
  // An interrupted iOS audio session can leave resume() pending indefinitely.
  const audio=context;
  let timer,cancel;
  const deadline=new Promise((_,reject)=>{
   cancel=()=>reject(Error('The audio session did not start.'));
   interruptResume=cancel;
   timer=setTimeout(cancel,3500);
  });
  try{await Promise.race([audio.resume(),deadline]);}
  finally{
   clearTimeout(timer);
   if(interruptResume===cancel)interruptResume=null;
  }
 }
 function device(text,ticket){
  refresh();
  function failed(){
   stop();enabled=false;update();report('Choose another narrator or install an English device voice.');
   if(dialog?.open){message='Device voice unavailable. Choose another narrator.';renderDialog();}
  }
  if(!fallback||!globalThis.SpeechSynthesisUtterance){failed();return;}
  const u=utterance=new SpeechSynthesisUtterance(text);
  u.voice=fallback;u.lang=fallback.lang;u.rate=rate;
  const live=()=>ticket===serial&&utterance===u;
  const guard=ms=>{
   clearTimeout(playTimer);
   playTimer=setTimeout(()=>{if(live())failed();},ms);
  };
  u.onstart=()=>{if(live())guard(Math.max(12000,Math.min(240000,8000+text.length*180/rate)));};
  u.onend=u.onerror=e=>{
   if(!live())return;
   if(e?.error){failed();return;}
   clearTimeout(playTimer);utterance=null;active=false;
   if(previewing==='device'){previewing='';renderDialog();}
  };
  guard(6000);
  try{synth.speak(u);}catch{failed();}
 }
 async function speak(text,once=false){
  if(!once)current=text;
  if(!text){if(!once&&active)stop();return;}
  if(!once&&(!enabled||last===text||dialog?.open||globalThis.document?.hidden)){if(last===text)report(status);return;}
  stop();last=text;active=true;
  const ticket=serial,words=speechText(text);
  refresh();
  if(chosen==='device'||!ready||usingDevice&&fallback){
   if(usingDevice&&chosen!=='device')report('Using the device voice for this session. Select '+voiceName()+' to retry.');
   device(words,ticket);return;
  }
  let remaining=words,next=0,done=false,failed=false;
  function handOver(){
   if(ticket!==serial)return;
   stop();refresh();
   if(remaining&&fallback&&(quick||!failed)){
    usingDevice=true;last=text;active=true;
    report('Using the device voice for this session. Select '+voiceName()+' to retry.');
    device(remaining,serial);
   }else{
    enabled=false;update();
    report(voiceName()+' could not finish. Check Narrator settings or try replaying.');
   }
  }
  function wait(first){
   clearWait();
   const auto=quick&&fallback&&remaining;
   if(fallback&&remaining)fastAction=handOver;
   if(auto)waitTimer=setTimeout(handOver,2000);
   report((first?'Starting '+voiceName():'Preparing the next phrase')+(auto?' · Device voice after 2 seconds.':' on this device…'));
  }
  function drained(){
   if(ticket!==serial||sources.size)return;
   clearTimeout(playTimer);
   if(failed){handOver();return;}
   if(done||remaining===''){active=false;report();return;}
   wait(false);
  }
  wait(true);
  try{
   await unlock();
   if(ticket!==serial)return;
   await engine.speak(words,chosen,rate,(samples,hz,rest)=>{
    if(ticket!==serial)return;
    clearWait();report();
    const buf=context.createBuffer(1,samples.length,hz);
    buf.copyToChannel(samples,0);
    const source=context.createBufferSource();source.buffer=buf;source.connect(context.destination);
    source.onended=()=>{sources.delete(source);drained();};
    next=Math.max(context.currentTime+.025,next);source.start(next);next+=buf.duration;
    sources.add(source);remaining=rest;
    // Protect automatic slide progression if a browser never emits ended.
    clearTimeout(playTimer);
    playTimer=setTimeout(()=>{
     if(ticket===serial){stop();report('Audio stopped. Tap Replay to try again.');}
    },Math.ceil((next-context.currentTime+5)*1000));
   });
   done=true;
   if(ticket===serial){clearWait();drained();}
  }catch{
   if(ticket!==serial)return;
   failed=true;clearWait();drained();
  }
 }
 function toggle(){
  stop();enabled=!enabled&&available();update();return available();
 }
 function setSpeed(value){if(speeds.includes(value)){rate=value;save();stop();prepare();}}
 function renderDialog(){
  if(!dialog?.open)return;
  const restore=document.activeElement?.dataset?.av;
  const selected=id=>id===(usingDevice&&fallback?'device':chosen);
  const option=(id,name,description,canUse)=>`<div class="av-option ${selected(id)?'selected':''}"><div><strong>${esc(name)}</strong><small>${esc(description)}</small></div>
    <button type="button" data-av="preview-${id}">${previewing===id?'Stop':'▶ Preview'}</button>
    <button type="button" data-av="use-${id}" aria-pressed="${selected(id)}" ${!canUse?'disabled':''}>${selected(id)?'Selected':'Use'}</button></div>`;
  dialog.innerHTML=`<header><div><small>FINDR ACADEMY</small><h2 id="av-title">Choose a narrator</h2></div><button type="button" aria-label="Close narrator settings" data-av="close">✕</button></header>
   ${fallback?option('device','Device voice',fallback.name+' · Fastest start',true):''}
   <p>Emma and George read offline. A faster connection won’t make them start sooner.</p>
   ${NEURAL_VOICES.map(v=>option(v.id,v.name,'British English',ready)).join('')}
   ${ready?'<div class="av-download"><strong>✓ Available offline</strong><button type="button" data-av="remove">Remove pack</button></div>':
    downloading?`<div class="av-download"><strong id="av-percent">Downloading ${progress}%</strong><button type="button" data-av="cancel">Cancel</button></div><progress max="100" value="${progress}" aria-label="Narrator download"></progress>`:
    `<button type="button" data-av="install" ${loaded?'':'disabled'}>${loaded?'Download both voices · '+Math.round(NEURAL_BYTES/1e6)+' MB':'Checking device…'}</button>`}
   <p class="av-message" role="status">${esc(message)}</p>
   ${ready&&fallback?'<label class="av-quick"><input type="checkbox" data-av="quick" '+(quick?'checked':'')+'>Use the device voice after 2 seconds</label><small>Untick to wait for Emma or George.</small>':''}
   ${usingDevice&&fallback?'<p class="av-message">Using the device voice for this session. Choose Emma or George to try again.</p>':''}
   <label>Reading speed <select data-av="speed">${speeds.map(x=>`<option value="${x}" ${rate===x?'selected':''}>${x}×</option>`).join('')}</select></label>
   <small>Speech stays on this device. Clearing browser data removes the pack.</small>
   <details><summary>Voice technology</summary>Kokoro 82M · ONNX Runtime Web · phonemizer. Downloaded from Hugging Face and jsDelivr.</details>
   <button type="button" data-av="done">Done</button>`;
  if(restore)dialog.querySelector(`[data-av="${restore}"]`)?.focus({preventScroll:true});
 }
 async function install(){
  if(downloading||ready||!loaded)return;
  const controller=downloading=new AbortController();
  progress=0;message='You can keep learning while this downloads.';renderDialog();
  try{
   await engine.install((n,total)=>{
    progress=Math.min(99,Math.floor(n*100/total));
    const el=dialog?.querySelector('#av-percent');
    if(el){el.textContent='Downloading '+progress+'%';dialog.querySelector('progress').value=progress;}
   },controller.signal);
   ready=true;chosen=NEURAL_VOICES[0].id;usingDevice=false;save();prepare();
   message='Ready. Select either voice, then tap Read aloud in a lesson.';
  }catch(e){message=controller.signal.aborted?'Download cancelled.':e.message||'Download failed. Check your connection and free space.';}
  finally{downloading=null;renderDialog();}
 }
 async function choose(cmd){
  if(cmd==='done'||cmd==='close'){dialog.close();return;}
  if(cmd==='cancel'){downloading?.abort();return;}
  if(cmd==='install')return install();
  if(cmd==='speed')return;
  const id=cmd.split('-')[1],same=previewing===id;
  stop();message='';
  if(cmd==='remove'){
   try{await engine.remove();ready=false;chosen='device';usingDevice=false;enabled=enabled&&!!fallback;save();message='Voice pack removed.';}
   catch{message='Could not remove the pack. Try again.';}
  }else if(cmd.startsWith('use-')&&(id==='device'||(valid(id)&&ready))){
   chosen=id;usingDevice=false;save();if(id==='device'&&ready)engine.destroy();else prepare();
  }else if(cmd.startsWith('preview-')&&!same){
   if(id==='device'){previewing=id;active=true;device(preview,serial);}
   else if(valid(id)){
    const audio=sample=new Audio(new URL('./academy-'+id+'.mp3',import.meta.url).href);
    previewing=id;audio.playbackRate=rate;
    audio.onended=()=>{if(sample===audio){stop();renderDialog();}};
    try{await audio.play();}catch{if(sample===audio){stop();message='Preview unavailable. Try again once the app has updated.';}}
   }
  }
  renderDialog();
 }
 function open(callback){
  stop();refresh();redraw=callback;prepare();
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='av-dialog';dialog.setAttribute('aria-labelledby','av-title');
   document.body.append(dialog);
   dialog.addEventListener('click',e=>{const b=e.target.closest('button[data-av]');if(b&&!b.disabled)void choose(b.dataset.av);});
   dialog.addEventListener('change',e=>{
    if(e.target.dataset.av==='speed'){setSpeed(Number(e.target.value));renderDialog();}
    if(e.target.dataset.av==='quick'){
     quick=e.target.checked;
     if(!quick){usingDevice=false;prepare();}
     save();renderDialog();
    }
   });
   dialog.addEventListener('close',()=>{stop();update();const fn=redraw;redraw=null;if(fn)fn();else if(enabled&&current)speak(current);});
  }
  if(!dialog.open)dialog.showModal();
  renderDialog();
 }
 function activate(root){
  const line=root.querySelector('[data-voice-text]')?.dataset.voiceText||'';
  update();if(line)speak(line);else if(current){current='';stop();}
 }
 function leave(){
  current='';redraw=null;if(dialog?.open)dialog.close();stop();
 }
 if(typeof document!=='undefined'){
  refresh();
  engine.installed().then(v=>{ready=v;if(!ready)chosen='device';}).catch(()=>{chosen='device';}).finally(()=>{loaded=true;renderDialog();});
  synth?.addEventListener?.('voiceschanged',()=>{refresh();renderDialog();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(ready)engine.destroy();renderDialog();}});
  window.addEventListener('pagehide',leave);
  document.addEventListener('click',e=>{
   const cmd=e.target.closest('[data-voice]')?.dataset.voice;
   if(!cmd)return;
   if(cmd==='settings'){open();return;}
   if(cmd==='fast'){fastAction?.();return;}
   const text=e.target.closest('[data-voice-text]')?.dataset.voiceText||current;
   if(cmd==='toggle'){if(!toggle()){open();return;}if(enabled)speak(text);}
   if(cmd==='replay'){if(available())speak(text,true);else open();}
  });
 }
 return {stop,leave,speak,toggle,setSpeed,available,activate,open,get on(){return enabled;},get busy(){return active||!!dialog?.open;},get speed(){return rate;}};
}
export const tutorVoice=createVoice();
