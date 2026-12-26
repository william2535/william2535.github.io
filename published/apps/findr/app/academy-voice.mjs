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
 function save(){try{localStorage.setItem(pref,JSON.stringify({id:chosen,rate}));}catch{}}
 function refresh(){
  const voices=(synth?.getVoices?.()||[]).filter(v=>v.localService===true&&/^en([-_]|$)/i.test(v.lang));
  fallback=voices.find(v=>/^en[-_]gb/i.test(v.lang)&&/enhanced|premium|natural/i.test(v.name))
    ||voices.find(v=>/^en[-_]gb/i.test(v.lang))||voices[0];
 }
 function available(){refresh();return !!(chosen!=='device'&&ready||fallback);}
 function report(text=''){
  status=text;
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-av-status]').forEach(el=>{el.textContent=status;});
 }
 function update(){
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-voice=toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(enabled));b.textContent=enabled?'Voice on':'Read aloud';});
  report(status);
 }
 function stop(){
  serial++;last='';active=false;
  if(utterance){synth?.cancel();utterance=null;}
  if(sample){sample.pause();sample=null;}previewing='';
  for(const node of sources){node.onended=null;try{node.stop();}catch{}}
  sources.clear();engine.stop();report();
 }
 function unlock(){
  if(!ready||chosen==='device')return;
  const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!AudioContext)throw Error('This browser cannot play the voice pack.');
  context??=new AudioContext();
  return context.resume();
 }
 function device(text,ticket){
  refresh();
  if(!fallback){enabled=false;active=false;report('Choose a narrator or install an English device voice.');update();return;}
  const u=utterance=new SpeechSynthesisUtterance(text);
  u.voice=fallback;u.lang=fallback.lang;u.rate=rate;
  u.onend=u.onerror=e=>{if(ticket===serial){utterance=null;active=false;if(e?.error)report('Voice unavailable. Choose another narrator.');}};
  synth.speak(u);
 }
 async function speak(text,once=false){
  if(!once)current=text;
  if(!text){if(!once&&active)stop();return;}
  if(!once&&(!enabled||last===text||dialog?.open||globalThis.document?.hidden))return;
  stop();last=text;active=true;
  const ticket=serial,words=speechText(text);
  try{
   if(chosen==='device'||!ready){device(words,ticket);return;}
   report('Preparing voice…');
   await unlock();
   if(ticket!==serial)return;
   let next=0,done=false;
   await engine.speak(words,chosen,rate,(samples,hz)=>{
    if(ticket!==serial)return;
    report();
    const buf=context.createBuffer(1,samples.length,hz);
    buf.copyToChannel(samples,0);
    const source=context.createBufferSource();source.buffer=buf;source.connect(context.destination);sources.add(source);
    source.onended=()=>{sources.delete(source);if(ticket===serial&&!sources.size){if(done)active=false;else report("Preparing next sentence…");}};
    next=Math.max(context.currentTime+.025,next);source.start(next);next+=buf.duration;
   });
   done=true;
   if(ticket===serial&&!sources.size){active=false;report();}
  }catch(e){
   if(ticket!==serial)return;
   stop();
   if(fallback&&chosen!=='device'){report('Pack unavailable. Using the device voice.');device(words,serial);active=!!utterance;}
   else{enabled=false;update();report('Voice unavailable. Check Narrator settings.');}
  }
 }
 function toggle(){
  stop();enabled=!enabled&&available();update();return available();
 }
 function setSpeed(value){if(speeds.includes(value)){rate=value;save();stop();}}
 function renderDialog(){
  if(!dialog?.open)return;
  const restore=document.activeElement?.dataset?.av;
  const option=(id,name,description,canUse)=>`<div class="av-option ${chosen===id?'selected':''}"><div><strong>${esc(name)}</strong><small>${esc(description)}</small></div>
    <button type="button" data-av="preview-${id}">${previewing===id?'Stop':'▶ Preview'}</button>
    <button type="button" data-av="use-${id}" aria-pressed="${chosen===id}" ${!canUse?'disabled':''}>${chosen===id?'Selected':'Use'}</button></div>`;
  dialog.innerHTML=`<header><div><small>FINDR ACADEMY</small><h2 id="av-title">Choose a narrator</h2></div><button type="button" aria-label="Close narrator settings" data-av="close">✕</button></header>
   <p>Hear a sample before you download. Both British voices work on this device after installation.</p>
   ${NEURAL_VOICES.map(v=>option(v.id,v.name,'British English',ready)).join('')}
   ${ready?'<div class="av-download"><strong>✓ Available offline</strong><button type="button" data-av="remove">Remove pack</button></div>':
    downloading?`<div class="av-download"><strong id="av-percent">Downloading ${progress}%</strong><button type="button" data-av="cancel">Cancel</button></div><progress max="100" value="${progress}" aria-label="Narrator download"></progress>`:
    `<button type="button" data-av="install" ${loaded?'':'disabled'}>${loaded?'Download both voices · '+Math.round(NEURAL_BYTES/1e6)+' MB':'Checking device…'}</button>`}
   <p class="av-message" role="status">${esc(message)}</p>
   ${fallback?option('device','Device voice',fallback.name,true):''}
   <label>Reading speed <select data-av="speed">${speeds.map(x=>`<option value="${x}" ${rate===x?'selected':''}>${x}×</option>`).join('')}</select></label>
   <small>Speech is generated locally. The pack downloads from Hugging Face and jsDelivr. The first sentence can take a few seconds to start, especially on older phones. Clearing browser data removes the pack.</small>
   <details><summary>Voice technology</summary>Kokoro 82M · ONNX Runtime Web · phonemizer</details>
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
   ready=true;chosen=NEURAL_VOICES[0].id;save();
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
   try{await engine.remove();ready=false;chosen='device';enabled=enabled&&!!fallback;save();message='Voice pack removed.';}
   catch{message='Could not remove the pack. Try again.';}
  }else if(cmd.startsWith('use-')&&(id==='device'||(valid(id)&&ready))){
   chosen=id;save();
  }else if(cmd.startsWith('preview-')&&!same){
   if(id==='device'){const job=speak(preview,true);previewing=id;await job;if(utterance){const old=utterance.onend;utterance.onend=utterance.onerror=e=>{old(e);if(previewing===id){previewing='';renderDialog();}};}}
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
  stop();refresh();redraw=callback;
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='av-dialog';dialog.setAttribute('aria-labelledby','av-title');
   document.body.append(dialog);
   dialog.addEventListener('click',e=>{const b=e.target.closest('button[data-av]');if(b&&!b.disabled)void choose(b.dataset.av);});
   dialog.addEventListener('change',e=>{if(e.target.dataset.av==='speed'){setSpeed(Number(e.target.value));renderDialog();}});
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();renderDialog();}});
  window.addEventListener('pagehide',leave);
  document.addEventListener('click',e=>{
   const cmd=e.target.closest('[data-voice]')?.dataset.voice;
   if(!cmd)return;
   if(cmd==='settings'){open();return;}
   const text=e.target.closest('[data-voice-text]')?.dataset.voiceText||current;
   if(cmd==='toggle'){if(!toggle()){open();return;}if(enabled)speak(text);}
   if(cmd==='replay'){if(available())speak(text,true);else open();}
  });
 }
 return {stop,leave,speak,toggle,setSpeed,available,activate,open,get on(){return enabled;},get busy(){return active||!!dialog?.open;},get speed(){return rate;}};
}
export const tutorVoice=createVoice();
