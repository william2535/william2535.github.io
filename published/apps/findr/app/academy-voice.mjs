import {bindHold,holdBar,holdButton} from './academy-hold.mjs';
import {speechTrack} from './academy-speech-track.mjs';
import {captureStudyScroll,restoreStudyScroll} from './academy-scroll.mjs';
import {recordedPlayer,decodeRecordingClips} from './academy-audio-controls.mjs';
import {loadClock,syntheticClock} from './academy-cue-clock.mjs';
import {recordings} from './academy-recordings.mjs';
import {currentRecordingId,currentLessonRecordingId} from './academy-recording-route.mjs';
import {mountRecording,mountRecordingLibrary} from './academy-recording-ui.mjs';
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
 return `<div class="av-bar" data-voice-text="${esc(text)}"><button type="button" data-voice="toggle" aria-pressed="${tutorVoice.on}">${tutorVoice.on?'Voice on':'Read aloud'}</button>${voiceButton}<button type="button" aria-label="Replay tutor" data-voice="replay">↺ Replay</button>${holdButton}<div class="av-recording-slot" data-voice-dock data-reserved="${tutorVoice.on&&tutorVoice.recorded}"></div><small class="av-stable-status" data-av-status data-reserved="${tutorVoice.on}" data-recorded="${tutorVoice.recorded}" role="status"></small></div>`;
}
// Bound waiting time on devices that expose no word boundaries. Keep a
// short answer intact and prefer a full stop or a comma to splitting a clause.
function phraseEnd(text,start){
 const words=text.slice(start).matchAll(/\S+/g);
 let n=0,prior=0;
 for(const m of words){
  const end=start+m.index+m[0].length;
  n++;
  if(/[.!?][”’"']?$/.test(m[0])&&m[0].length>2)return end;
  if(n>=5&&/[,;:–—]$/.test(m[0]))prior=end;
  if(n===14&&end<text.length)return prior||end;
 }
 return text.length;
}
function createVoice(){
 const engine=createNeuralNarrator(),synth=globalThis.speechSynthesis;
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(pref))||{};}catch{}
 const valid=id=>NEURAL_VOICES.some(v=>v.id===id);
 let chosen=valid(saved.id)?saved.id:'device',rate=speeds.includes(saved.rate)?saved.rate:1;
 // Keep the explicit reading choice across course routes and reloads. A
 // selected downloaded recording also counts as enabled on the learner's
 // next trusted course tap unless they explicitly muted it. Never start
 // sound just because a course page loaded or auto-download finished.
 let readingChoice=typeof saved.enabled==='boolean'?saved.enabled:null;
 let enabled=readingChoice===true,armed=false,ready=false,loaded=false,downloading=null,progress=0,dialog=null,redraw=null;
 let message='',status='',serial=0,active=false,speaking=false,context=null,neural=null,sample=null;
 let last='',current='',utterance=null,previewing='',fallback=null;
 // 0.47.48 stored quick:true. It must never override a chosen narrator.
 let player,lastSample,origin,clock=null;
 let holding=false,releaseHold=()=>{},retimeNeural;
 const playbackSpeed=()=>holding?Math.min(2,rate+.75):rate;
 function changeHold(pressed,button){
  if(holding===pressed)return;
  holding=pressed;
  if(pressed){
   const bar=holdBar(button);
   const line=bar?.dataset.voiceText||current;
   // A tap on an idle lesson can read it once, without switching on
   // automatic reading. Paused playback must stay paused.
   if(line&&(!active||(bar&&bar!==origin&&last!==line))){
    if(!available()){releaseHold();open();return;}
    void speak(line,true,bar,false,true);
    return;
   }
  }
  // Do not save the temporary rate. Recordings and generated speech
  // retain their own original-sample clocks while held.
  player?.setRate(playbackSpeed());
  retimeNeural?.();
 }
 function positionFor(text){
  if(!last||last!==text)return null;
  if(player){
   const position=player.position;
   return clock?clock(position,player.duration):Math.min(text.length,text.length*position/player.duration);
  }
  return clock?clock():active?0:null;
 }
 let playTimer,interruptResume,fastAction,unmountDialog,alternate='',recordingCourse='';
 // A full download contains each lesson. Prefer it to continually swapping
 // cache entries, but use a newly updated lesson before an older course.
 function recordingOptions(){
  const ids=[currentRecordingId(),currentLessonRecordingId()].filter(recordings.selected);
  return ids.sort((a,b)=>Number(recordings.current(b))-Number(recordings.current(a)));
 }
 const activeRecording=()=>recordingOptions()[0]||'';
 const savedAudio=()=>!!activeRecording();
 const voiceName=()=>NEURAL_VOICES.find(v=>v.id===chosen)?.name||'Narrator';
 function save(){try{localStorage.setItem(pref,JSON.stringify({id:chosen,rate,...(readingChoice===null?{}:{enabled:readingChoice})}));}catch{}}
 function setReading(on){
  enabled=!!on;readingChoice=enabled;save();update();
 }
 // WebKit and in-app browsers require an actual user gesture. Resume the
 // same AudioContext synchronously on the course tap, before a renderer,
 // IndexedDB read, or lesson download awaits. No audio is played here.
 function armReading(){
  armed=true;
  if(!savedAudio()&&!recordings.pending(currentRecordingId())&&chosen==='device')return;
  try{
   const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!AudioContext)return;
   if(!context||context.state==='closed')context=new AudioContext();
   if(context.state!=='running')Promise.resolve(context.resume()).catch(()=>{});
  }catch{}
 }
 function courseGesture(event){
  if(!event.isTrusted||globalThis.document?.hidden)return;
  const button=event.target?.closest?.('button,a,[role=button]');
  if(!button||button.disabled||(button.tagName==='A'&&!button.getAttribute('href')?.startsWith('#training/'))||!button.closest?.('[data-recording-panel],[data-recording-unit],.fa-academy,.training-page,.ag-course,.ar-deck,.ep-deck'))return;
  // The narrator and media controls own their own interaction. In
  // particular don't turn the voice on before the learner taps Read aloud.
  if(button.closest('[data-voice],[data-av],[data-rec],[data-audio],.av-dialog,[data-fa="voice"],[data-fa="narrator"],[data-fa="repeat"],[data-fa="read-panel"],.fa-tutor-toggle,[data-tutor-hold]'))return;
  if(!enabled&&readingChoice===null&&savedAudio())setReading(true);
  if(enabled)armReading();
 }
 function refresh(){
  const voices=(synth?.getVoices?.()||[]).filter(v=>v.localService===true&&/^en([-_]|$)/i.test(v.lang));
  fallback=voices.find(v=>/^en[-_]gb/i.test(v.lang)&&/enhanced|premium|natural/i.test(v.name))
    ||voices.find(v=>/^en[-_]gb/i.test(v.lang))||voices[0];
 }
 function available(){refresh();return savedAudio()||!!recordings.pending(currentRecordingId())||(chosen==='device'?!!fallback:ready);}
 function report(text=''){
  status=text;
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-av-status]').forEach(el=>{
   const fast=fastAction?(alternate||(fallback?'device voice':'')):'';
   if(el.dataset&&el.dataset.avMessage===status&&el.dataset.avFast===fast)return;
   if(el.dataset){el.dataset.avMessage=status;el.dataset.avFast=fast;}
   if(el.style){el.style.removeProperty('block-size');el.style.removeProperty('max-height');}
   el.textContent=status;
   if(fast){
    const button=document.createElement('button');
    button.type='button';button.dataset.voice='fast';
    button.textContent=alternate?'Read once with '+fast:'Use device voice for this passage';
    if(alternate&&el.style){el.style.blockSize='auto';el.style.maxHeight='none';}
    el.append(button);
   }
  });
 }
 function update(){
  if(typeof document==='undefined')return;
  document.querySelectorAll('[data-voice=toggle],[data-fa=voice]').forEach(b=>{
   b.setAttribute('aria-pressed',String(enabled));b.textContent=enabled?'Voice on':'Read aloud';
   if(b.dataset?.fa==='voice'){b.classList?.toggle('fa-live',enabled);b.classList?.toggle('fa-light',!enabled);}
  });
  report(status);
 }
 function setSpeaking(value){
  value=!!value;if(value===speaking)return; speaking=value;
  if(typeof window!=='undefined'&&typeof window.dispatchEvent==='function'&&typeof CustomEvent!=='undefined')window.dispatchEvent(new CustomEvent('findr-tutor-speaking',{detail:{speaking}}));
 }
 function stop(keepHold=false){
  if(keepHold!==true){holding=false;releaseHold();}
  retimeNeural=null;
  serial++;last='';clock=null;active=false;setSpeaking(false);
  player?.close();player=null;
  if(lastSample){const leave=lastSample;lastSample=null;leave();}
  fastAction=null;alternate='';clearTimeout(playTimer);interruptResume?.();
  if(utterance){synth?.cancel();utterance=null;}
  if(sample){sample.pause();sample=null;}previewing='';
  neural?.close();neural=null;engine.stop();report();
 }
 // Only prepare after a narrator action, never from browsing the catalogue.
 function prepare(){
  if(savedAudio()){recordings.prime(activeRecording());return;}
  if(ready&&valid(chosen)&&!globalThis.document?.hidden)void engine.warm(chosen,speechText(current),rate);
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
   stop();update();report('Choose another narrator or install an English device voice.');
   if(dialog?.open){message='Device voice unavailable. Choose another narrator.';renderDialog();}
  }
  if(!fallback||!globalThis.SpeechSynthesisUtterance){failed();return;}
  const raw=last,from=Math.max(0,speechText(raw).length-text.length);
  const offset=syntheticClock(raw,speechText),speaker=fallback;
  // Device voices take their rate at the start of an utterance. Change at
  // a word boundary, never by estimating which words to discard. Engines
  // without word events take the new pace at the next natural phrase.
  function say(start,end){
   if(ticket!==serial)return;
   const part=text.slice(start,end),speed=playbackSpeed();
   const u=utterance=new SpeechSynthesisUtterance(part);
   u.voice=speaker;u.lang=speaker.lang;u.rate=speed;u.pitch=1;
   const live=()=>ticket===serial&&utterance===u;
   const guard=ms=>{
    clearTimeout(playTimer);
    playTimer=setTimeout(()=>{if(live())failed();},ms);
   };
   let boundary=null;
   u.onboundary=e=>{
    const i=e.charIndex;
    if(!live()||e.name==='sentence'||!Number.isInteger(i)||i<0||i>=part.length)return;
    boundary=i;
    if(playbackSpeed()!==speed&&i>0&&/\s/.test(part[i-1])&&/\S/.test(part[i])){
     utterance=null;
     synth.cancel();
     say(start+i,end);
    }
   };
   u.onstart=()=>{
    if(!live())return;
    const began=performance.now();
    clock=()=>offset(from+start+(boundary??Math.min(part.length-1,(performance.now()-began)*speed*.014)));
    setSpeaking(true);guard(Math.max(12000,Math.min(240000,8000+part.length*180/speed)));
   };
   u.onend=u.onerror=e=>{
    if(!live())return;
    if(e?.error){failed();return;}
    clearTimeout(playTimer);utterance=null;
    const next=end+text.slice(end).match(/^\s*/)[0].length;
    if(next<text.length){say(next,phraseEnd(text,next));return;}
    active=false;clock=()=>raw.length;setSpeaking(false);
    if(previewing==='device'){previewing='';previewEnded('device');}
   };
   guard(6000);
   try{synth.speak(u);}catch{if(live())failed();}
  }
  say(0,phraseEnd(text,0));
 }
 // Unlock inside the learner's tap, before the first asynchronous cache
 // read. A slide change invalidates both pending decoding and playing audio.
 function playbackArea(){
  return (origin?.isConnected?origin.querySelector('[data-voice-dock]')||origin:null)||document.querySelector?.('.fa-academy [data-voice-dock]');
 }
 function reattach(){
  player?.attach(playbackArea());
  report(status);
 }
 function recordingFailed(){
  stop();report('Couldn’t play this recording. Tap Replay or check Course audio in Narrator.');
 }
 // A changing display, interrupted download or a new slide in an older pack
 // must never silently change the voice partway through a course.
 function offerAlternative(text,ticket,notice,waiting=false){
  active=waiting;
  alternate=valid(chosen)&&ready?voiceName():fallback?'device voice':'';
  if(alternate)fastAction=()=>{if(ticket===serial)void speak(text,true,origin,true);};
  report(notice);
 }
 async function playSaved(options,text,ticket){
  // The timing table is a tiny per-course shell resource, available offline.
  // Load it alongside the samples. Never delay playback if it is unavailable.
  void loadClock(options[0],text).then(fn=>{if(ticket===serial)clock=fn;});
  async function lookup(){
   let missing=false;
   for(const id of options){
    if(ticket!==serial)break;
    try{
     const clips=await recordings.passageClips(id,text);
     if(clips)return {id,clips};
    }catch{missing=true;}
   }
   return {missing};
  }
  // On a failed storage read or decoder stall, release the demonstration
  // gate and invalidate the ticket before any late samples can arrive.
  playTimer=setTimeout(()=>{if(ticket===serial)recordingFailed();},20000);
  try{
   const [{id,clips,missing}]=await Promise.all([lookup(),unlock()]);
   if(serial!==ticket)return;
   if(!clips){
    offerAlternative(text,ticket,missing?'Saved audio unavailable. Check Narrator.':'This passage isn’t in the saved recording.');
    return;
   }
   const buffer=await decodeRecordingClips(context,clips,()=>ticket===serial);
   if(ticket!==serial||!buffer)return;
   if(!recordingOptions().includes(id)){stop();return;}
   player=recordedPlayer({context,buffer,rate:playbackSpeed(),unlock,
    activity:value=>{if(ticket===serial){active=value;report();}},
    speaking:value=>{if(ticket===serial)setSpeaking(value);},
    failed:()=>{if(ticket===serial)recordingFailed();}
   });
   const area=playbackArea(),lesson=area?.closest('.fa-academy,.training-page,.ag-course');
   const position=lesson?captureStudyScroll(lesson,{scroller:lesson.classList.contains('fa-focus')?lesson:null}):null;
   player.attach(area);player.start();restoreStudyScroll(position,lesson);
  }catch{
   if(ticket===serial)recordingFailed();
  }finally{
   if(ticket===serial)clearTimeout(playTimer);
  }
 }
 async function speak(text,once=false,bar=null,useAlternative=false,fromHold=false){
  if(!once){
   // Replay is available with automatic reading switched off. Leaving the
   // passage must cancel both a playing source and a pending decode.
   if(!enabled&&last&&last!==text)stop();
   current=text;
  }
  origin=bar;
  if(last===text)player?.attach(playbackArea());
  if(!text){if(!once&&(active||player))stop();return;}
  if(!once&&(!enabled||!armed||last===text||dialog?.open||globalThis.document?.hidden)){if(last===text)report(status);return;}
  stop(fromHold);last=text;active=true;
  const ticket=serial,words=speechText(text);
  refresh();
  if(!useAlternative){
   const course=currentRecordingId(),pending=recordings.pending(course);
   // A tap can arrive before the first download finishes. Unlock on that
   // gesture, then play only if the learner is still on the same passage.
   if(pending&&!savedAudio()){
    offerAlternative(text,ticket,'Getting course audio…',true);
    try{await Promise.all([unlock(),pending]);}catch{}
    if(ticket!==serial)return;
    fastAction=null;alternate='';
    if(currentRecordingId()!==course||globalThis.document?.hidden){stop();return;}
    if(!savedAudio()){
     offerAlternative(text,ticket,'Course audio unavailable. Open Narrator to retry.');
     return;
    }
    report();
   }
   const options=recordingOptions();
   if(options.length){
    if(enabled)recordingCourse=course;
    return playSaved(options,text,ticket);
   }
   if(course&&recordingCourse===course){
    offerAlternative(text,ticket,'Save this lesson in Narrator to hear the same voice.');
    return;
   }
  }
  if(chosen==='device'){device(words,ticket);return;}
  if(!ready){
   active=false;last='';
   report(loaded?'Open Narrator to check your voice pack.':'Checking your narrator. Tap Replay when ready.');
   return;
  }
  let remaining=words,done=false,failed=false;
  const offset=syntheticClock(text,speechText),phrases=[];
  clock=()=>{
   const now=neural?.position??0;
   for(let i=phrases.length-1;i>=0;i--){
    const {start,end,from,to}=phrases[i];
    if(now<start)continue;
    return offset(from+Math.min(1,(now-start)/(end-start))*(to-from));
   }
   return 0;
  };
  // Only a direct tap can change the speaker, and only for the unread part.
  // Do not replace the preference or force the next passage onto this voice.
  function readOnceOnDevice(){
   if(ticket!==serial||!remaining)return;
   refresh();
   if(!fallback)return;
   stop();last=text;active=true;
   report('Device voice for this passage. '+voiceName()+' stays selected.');
   device(remaining,serial);
  }
  function wait(first){
   fastAction=remaining?readOnceOnDevice:null;
   report(first?'Preparing '+voiceName()+' on this device…':voiceName()+' is preparing the next phrase…');
  }
  function drained(){
   if(ticket!==serial||neural?.active)return;
   setSpeaking(false);clearTimeout(playTimer);
   if(failed){
    active=false;last='';update();
    fastAction=remaining?readOnceOnDevice:null;
    report(voiceName()+' couldn’t finish. Tap Replay to try again.');
    return;
   }
   if(done||remaining===''){active=false;report();return;}
   wait(false);
  }
  wait(true);
  try{
   await unlock();
   if(ticket!==serial)return;
   // Synthesis already includes the saved pace. Stretch its PCM only
   // by the additional temporary factor. Keep queued phrases in order.
   const track=neural=speechTrack(context,playbackSpeed()/rate,drained);
   function watchdog(){
    clearTimeout(playTimer);
    if(!track.active)return;
    const seconds=(track.duration-track.position)*rate/playbackSpeed();
    playTimer=setTimeout(()=>{
     if(ticket===serial){stop();report('Audio stopped. Tap Replay to try again.');}
    },Math.ceil((seconds+5)*1000));
   }
   retimeNeural=()=>{track.setRate(playbackSpeed()/rate);watchdog();};
   await engine.speak(words,chosen,rate,(samples,hz,rest)=>{
    if(ticket!==serial)return;
    fastAction=null;report();
    const buf=context.createBuffer(1,samples.length,hz);
    buf.copyToChannel(samples,0);
    const start=track.duration;
    track.append(buf,0,.025);
    phrases.push({start,end:track.duration,from:words.length-remaining.length,to:words.length-rest.length});
    remaining=rest;setSpeaking(true);
    watchdog();
   });
   done=true;
   if(ticket===serial){fastAction=null;drained();}
  }catch{
   if(ticket!==serial)return;
   failed=true;fastAction=null;drained();
  }
 }
 function toggle(){
  const wasEnabled=enabled;
  stop();recordingCourse='';
  if(wasEnabled){setReading(false);return true;}
  if(!available()){update();return false;}
  setReading(true);armReading();return true;
 }
 function setSpeed(value){if(speeds.includes(value)&&rate!==value){rate=value;save();if(player){player.setRate(playbackSpeed());return;}stop();prepare();}}
 function renderDialog(){
  if(!dialog?.open)return;
  const restore=document.activeElement?.dataset?.av;
  const course=currentRecordingId();
  const unit=currentLessonRecordingId(),lessonAvailable=recordings.courses.some(c=>c.id===unit);
  const selected=id=>id===chosen&&!savedAudio();
  unmountDialog?.();unmountDialog=null;
  const option=(id,name,description,canUse)=>`<div class="av-option ${selected(id)?'selected':''}"><div><strong>${esc(name)}</strong><small>${esc(description)}</small></div>
    <button type="button" data-av="preview-${id}">${previewing===id?'Stop':'▶ Preview'}</button>
    <button type="button" data-av="use-${id}" aria-pressed="${selected(id)}" ${!canUse?'disabled':''}>${selected(id)?'Selected':'Use'}</button></div>`;
  dialog.innerHTML=`<header><div><small>FINDR ACADEMY</small><h2 id="av-title">Choose a narrator</h2></div><button type="button" aria-label="Close narrator settings" data-av="close">✕</button></header>
   <label class="av-auto">Auto-download course audio <input type="checkbox" role="switch" data-av="auto" ${recordings.automatic()?'checked':''}></label>
   <small>Opening a course saves its audio and can use mobile data. Cancel or remove a recording to stop it downloading again.</small>
   <div data-av-course></div>
   ${lessonAvailable?'<div data-av-unit></div>':''}
   <h3>Other voices</h3>
   ${fallback?option('device','Device voice',fallback.name,true):''}
   <p>Emma and George read offline. Your chosen voice stays selected while it prepares. ${course?'Choosing another voice switches off this course’s recording.':'Saved course recordings take priority when switched on.'}</p>
   ${NEURAL_VOICES.map(v=>option(v.id,v.name,'British English',ready)).join('')}
   ${ready?'<div class="av-download"><strong>✓ Available offline</strong><button type="button" data-av="remove">Remove pack</button></div>':
    downloading?`<div class="av-download"><strong id="av-percent">Downloading ${progress}%</strong><button type="button" data-av="cancel">Cancel</button></div><progress max="100" value="${progress}" aria-label="Narrator download"></progress>`:
    `<button type="button" data-av="install" ${loaded?'':'disabled'}>${loaded?'Download both voices · '+Math.round(NEURAL_BYTES/1e6)+' MB':'Checking device…'}</button>`}
   <p class="av-message" role="status">${esc(message)}</p>
   <label>Reading speed <select data-av="speed">${speeds.map(x=>`<option value="${x}" ${rate===x?'selected':''}>${x}×</option>`).join('')}</select></label>
   <small>Clearing your browser data removes saved recordings and voice packs.</small>
   <details><summary>Voice technology</summary>Course recordings use Supertonic 2, M3. Optional voices use Kokoro 82M · ONNX Runtime Web · phonemizer. Downloaded from Hugging Face and jsDelivr.</details>
   <button type="button" data-av="done">Done</button>`;
  const slot=dialog.querySelector('[data-av-course]');
  const leaveCourse=course?mountRecording(slot,course,audioChanged,audition):mountRecordingLibrary(slot,audioChanged,audition);
  const leaveLesson=lessonAvailable?mountRecording(dialog.querySelector("[data-av-unit]"),unit,audioChanged):null;
  unmountDialog=()=>{leaveCourse();leaveLesson?.();};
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
    if(el){el.textContent='Downloading '+progress+'%';dialog.querySelector('progress[aria-label="Narrator download"]').value=progress;}
   },controller.signal);
   ready=true;chosen=NEURAL_VOICES[0].id;save();prepare();
   message='Ready. Select either voice, then tap Read aloud in a lesson.';
  }catch(e){message=controller.signal.aborted?'Download cancelled.':e.message||'Download failed. Check your connection and free space.';}
  finally{downloading=null;renderDialog();}
 }
 // A sample can end while the learner is choosing a course in the
 // native picker. Keep that element mounted until the selection is made.
 function audition(id,onEnd){
  stop();
  const audio=new Audio(new URL('./academy-samples/'+id+'.mp3',import.meta.url).href);
  const finish=err=>{
   if(lastSample!==release)return;
   lastSample=null;
   audio.onended=audio.onerror=null;audio.pause();onEnd(err);
  };
  const release=()=>{audio.onended=audio.onerror=null;audio.pause();onEnd();};
  lastSample=release;
  audio.playbackRate=rate;
  audio.onended=()=>finish();audio.onerror=()=>finish(true);
  audio.play().catch(()=>finish(true));
  return ()=>finish();
 }
 function previewEnded(id){
  const button=dialog?.querySelector('[data-av="preview-'+id+'"]');
  if(button)button.textContent='▶ Preview';
 }
 async function choose(cmd){
  if(cmd==='done'||cmd==='close'){if(enabled)armReading();dialog.close();return;}
  if(cmd==='cancel'){downloading?.abort();return;}
  if(cmd==='install')return install();
  if(cmd==='speed')return;
  const id=cmd.split('-')[1],same=previewing===id;
  stop();message='';
  if(cmd==='remove'){
   try{await engine.remove();ready=false;chosen='device';enabled=enabled&&!!fallback;save();message='Voice pack removed.';}
   catch{message='Could not remove the pack. Try again.';}
  }else if(cmd.startsWith('use-')&&(id==='device'||(valid(id)&&ready))){
   const course=currentRecordingId();
   void recordings.cancel(course);
   recordings.select(course,false);
   if(recordings.selected(currentLessonRecordingId()))recordings.select(currentLessonRecordingId(),false);
   recordingCourse='';chosen=id;setReading(true);armReading();
   if(id==='device'&&ready)engine.destroy();else prepare();
   const name=id==='device'?'Device voice':voiceName();
   message=name+' selected. Tap Done to continue.';
  }else if(cmd.startsWith('preview-')&&!same){
   if(id==='device'){previewing=id;active=true;device(preview,serial);}
   else if(valid(id)){
    const audio=sample=new Audio(new URL('./academy-'+id+'.mp3',import.meta.url).href);
    previewing=id;audio.playbackRate=rate;
    audio.onended=()=>{if(sample===audio){stop();previewEnded(id);}};
    try{await audio.play();}catch{if(sample===audio){stop();message='Preview unavailable. Try again once the app has updated.';}}
   }
  }
  renderDialog();
 }
 function audioChanged(id,selected){
  if(id!==currentRecordingId()&&id!==currentLessonRecordingId())return;
  stop();
  if(selected){recordings.prime(id);setReading(true);armReading();}
  else if(!savedAudio()){recordingCourse='';setReading(false);}
  if(dialog?.open){message='';renderDialog();}
  else update();
 }
 function open(callback){
  stop();refresh();redraw=callback;if(savedAudio())recordings.prime(activeRecording());
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='av-dialog';dialog.setAttribute('aria-labelledby','av-title');
   document.body.append(dialog);
   dialog.addEventListener('click',e=>{const b=e.target.closest('button[data-av]');if(b&&!b.disabled&&!b.dataset.rec)void choose(b.dataset.av);});
   dialog.addEventListener('change',e=>{
    if(e.target.dataset.av==='auto'){
     recordings.setAutomatic(e.target.checked);
     if(e.target.checked)recordings.ensureCourse(currentRecordingId());
    }
    if(e.target.dataset.av==='speed'){setSpeed(Number(e.target.value));renderDialog();}
   });
   dialog.addEventListener('close',()=>{unmountDialog?.();unmountDialog=null;stop();update();const fn=redraw;redraw=null;if(fn)fn();else if(enabled&&current&&origin?.isConnected)speak(current,false,origin);});
  }
  if(!dialog.open)dialog.showModal();
  renderDialog();
 }
 function activate(root){
  const bar=root.querySelector('[data-voice-text]'),line=bar?.dataset.voiceText||'';
  if(line&&savedAudio())recordings.prime(activeRecording());
  update();if(line)speak(line,false,bar);else if(current){current='';stop();}
 }
 function leave(){
  current='';recordingCourse='';origin=null;redraw=null;if(dialog?.open)dialog.close();stop();
 }
 if(typeof document!=='undefined'){
  releaseHold=bindHold(document,changeHold);
  refresh();
  if(typeof MutationObserver!=='undefined'&&document.body?.querySelectorAll){
   const mounts=new Map();
   const marker='[data-recording-course],[data-recording-panel],[data-recording-unit]';
   let opened='';
   function watchCourse(){
    // Only rendered lessons or overviews qualify. A catalogue, preview
    // picker or imported panel cannot start a transfer from a URL alone.
    const id=currentRecordingId();
    if(!id||!document.querySelector(marker)){opened='';return;}
    if(opened===id)return;
    opened=id;
    recordings.ensureCourse(id);
   }
   function attach(){
    watchCourse();
    for(const [el,leave] of mounts)if(!el.isConnected){leave();mounts.delete(el);}
    for(const el of document.querySelectorAll('[data-recording-course]')){
     if(mounts.has(el))continue;
     const id=el.dataset.recordingCourse;
     if(recordings.selected(id))recordings.prime(id);
     mounts.set(el,mountRecording(el,id,audioChanged,audition));
    }
   }
   const observer=new MutationObserver(events=>{
    if([...mounts.keys()].some(el=>!el.isConnected)||events.some(event=>
     [...event.addedNodes].some(el=>el.nodeType===1&&(el.matches(marker)||el.querySelector(marker)))))attach();
   });
   observer.observe(document.body,{subtree:true,childList:true});attach();
   window.addEventListener('hashchange',()=>{watchCourse();recordings.prime(activeRecording());});
   window.addEventListener('online',async()=>{
    const id=currentRecordingId();
    if(!id||id!==opened)return;
    try{await recordings.pending(id);}catch{}
    if(id===currentRecordingId())recordings.ensureCourse(id);
   });
  }
  engine.installed().then(v=>{ready=v;if(!ready)chosen='device';}).catch(()=>{chosen='device';}).finally(()=>{loaded=true;renderDialog();});
  synth?.addEventListener?.('voiceschanged',()=>{
   const name=fallback?.name;
   refresh();
   if(name!==fallback?.name&&document.activeElement?.tagName!=='SELECT')renderDialog();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(ready)engine.destroy();renderDialog();}});
  window.addEventListener('pagehide',leave);
  document.addEventListener('click',courseGesture,true);
  document.addEventListener('click',e=>{
   const cmd=e.target.closest('[data-voice]')?.dataset.voice;
   if(!cmd)return;
   const bar=e.target.closest('[data-voice-text]');
   if(cmd==='settings'){
    origin=bar;current=bar?.dataset.voiceText||'';open();return;
   }
   if(cmd==='fast'){fastAction?.();return;}
   const text=bar?.dataset.voiceText||current;
   if(cmd==='toggle'){if(!toggle()){open();return;}if(enabled)speak(text,false,bar);}
   if(cmd==='replay'){if(available())speak(text,true,bar);else{origin=bar;current=text;open();}}
  });
 }
 return {stop,leave,speak,positionFor,toggle,setSpeed,available,activate,open,reattach,get on(){return enabled;},get recorded(){return savedAudio();},get speaking(){return speaking;},get busy(){return active||!!dialog?.open;},get speed(){return rate;},get holding(){return holding;},get playbackSpeed(){return playbackSpeed();}};
}
export const tutorVoice=createVoice();
