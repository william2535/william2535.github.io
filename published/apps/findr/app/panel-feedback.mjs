// Optional local feedback. No recording, network calls or connection to hardware.
const sessions=new WeakMap();
const configKey='findr-panel-feedback-v1';
const physical='.board button[data-key], .prx-panel button[data-prx-key], .vp-cabinet button[data-plus-key], [data-emulator-action="key"]';
const field='[data-cast-device-bench]:not(:empty),[data-live-bench]:not(:empty),.prx-device-bench,.prx-walk-info,[data-demo-diagnostics]';
const scenarios='.board .demo:has(button),.prx-trainer .demo:has(button),.vigplus-shell .actions:has(button)';
const display='.board .lcd, .prx-panel .prx-lcd, .vp-cabinet:not([hidden]) .vp-display, .emulator-keypad-stage .practice-lcd-lines';
const visible=(root,selector)=>[...root.querySelectorAll(selector)].find(el=>el.getClientRects().length);
let audio;
function cue(pitches,volume=.023,duration=.066){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume()?.catch(()=>{});
  // Short, low-level training cues only. Never play a continuous alarm.
  for(const [i,hz] of pitches.entries()){
   const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*(duration+.06);
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(volume,start+.005);
   gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   osc.connect(gain);gain.connect(audio.destination);
   osc.start(start);osc.stop(start+duration+.02);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
  return true;
 }catch{return false}
}
export function outputCue(before,now){
 if(now.soundersActive&&!before.soundersActive)return [680,880,680];
 if(now.buzzerActive&&!before.buzzerActive)return [1260,1260];
 return [];
}
const button=(key,label,pressed)=>`<button type="button" data-feel="${key}"${pressed===undefined?'':' aria-pressed="'+pressed+'"'}>${label}</button>`;
function renderBar(s){
 if(!s.bar.isConnected)return;
 const jump=s.bar.querySelector('[data-feel=devices]');
 if(jump){
  const devices=visible(s.root,field);
  const label=devices?'Devices':'Scenarios';
  if(jump.textContent!==label)jump.textContent=label;
  jump.hidden=!(devices||visible(s.root,scenarios));
 }
 const mirror=s.bar.querySelector('.feel-lcd');
 if(!s.pinned)return;
 const lcd=visible(s.root,display);
 if(!lcd||!jump||jump.hidden){unpin(s);return}
 const report=lcd.innerText.replace(/\s*\n+\s*/g,' · ').trim();
 if(mirror.textContent!==report)mirror.textContent=report;
}
function unpin(s){
 s.pinned=false;s.bar.removeAttribute('data-pinned');
 s.bar.querySelector('.feel-lcd').textContent='';
}
function feedback(root,id,main){
 let prefs={};
 try{prefs=JSON.parse(localStorage.getItem(configKey))||{}}catch{}
 const v=!!navigator.vibrate;
 const bar=document.createElement('div');
 bar.className='feel-panel';
 bar.setAttribute('role','group');bar.setAttribute('aria-label','Phone practice controls');
 bar.innerHTML='<div class="feel-tools">'+(main?'':button('focus','Panel view',false))+
  button('devices','Devices')+button('return','↑ Back to panel')+
  button('sound','Sound',!!prefs.sound)+(v?button('vibe','Vibrate',!!prefs.vibe):'')+
  '</div><div class="feel-lcd" aria-hidden="true"></div><span class="feel-note" role="status"></span>';
 const s={root,id,bar,pinned:false,prefs,output:{},abort:new AbortController()};
 const signal=s.abort.signal;
 let noteTimer;
 const note=message=>{
  const label=bar.querySelector('.feel-note');
  label.textContent=message;clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>{label.textContent=''},3800);
 };
 const panel=()=>visible(root,'.board,.vp-cabinet:not([hidden]),.prx-panel,.emulator-keypad-stage');
 const back=()=>{
  unpin(s);
  panel()?.scrollIntoView({block:'start',behavior:'instant'});
 };
 const pulse=()=>{try{return navigator.vibrate(14)}catch{return false}};
 bar.addEventListener('click',event=>{
  const btn=event.target.closest('[data-feel]');
  if(!btn)return;
  const k=btn.dataset.feel;
  if(k==='return')return back();
  if(k==='devices'){
   const target=visible(root,field)||visible(root,scenarios);
   if(!target)return;
   s.pinned=true;bar.setAttribute('data-pinned','');renderBar(s);
   const y=target.getBoundingClientRect().top+window.scrollY-bar.offsetHeight-18;
   window.scrollTo({top:y,behavior:'instant'});return;
  }
  if(k==='focus'){
   const enabled=root.toggleAttribute('data-panel-focus');
   btn.setAttribute('aria-pressed',String(enabled));
   btn.textContent=enabled?'Full view':'Panel view';back();return;
  }
  prefs[k]=!prefs[k];
  if(k==='sound'&&prefs.sound){
   const sample=outputCue({},s.output);
   if(!cue(sample.length?sample:[960])){prefs.sound=false;note('Sound is unavailable in this browser.')}
   else note('Short training tones for keys and supported panel outputs.');
  }
  if(k==='vibe'&&prefs.vibe&&!pulse()){prefs.vibe=false;note('Vibration is unavailable on this device.')}
  btn.setAttribute('aria-pressed',String(prefs[k]));
  try{localStorage.setItem(configKey,JSON.stringify({sound:!!prefs.sound,vibe:!!prefs.vibe}))}catch{}
 });
 root.addEventListener('click',e=>{
  const key=e.target.closest?.(physical);
  if(!key||!s.bar.isConnected||key.disabled||key.getAttribute('aria-disabled')==='true'||
     key.closest('.demo,[data-live-bench],[data-cast-device-bench]')||key.dataset.key?.startsWith('demo-'))return;
  if(prefs.sound)cue([main?905:1035],.018,.047);
  if(v&&prefs.vibe)pulse();
 },{capture:true,signal});
 s.update=output=>{
  if(!bar.isConnected)return;
  const sound=outputCue(s.output,output);
  if(prefs.sound&&sound.length&&!document.hidden&&audio)cue(sound,.032,.135);
  s.output={soundersActive:!!output.soundersActive,buzzerActive:!!output.buzzerActive};
 };
 root.addEventListener('findr:panel-output',e=>s.update(e.detail),{signal});
 const watch=new MutationObserver(changes=>{
  if(changes.some(c=>!bar.contains(c.target)))renderBar(s);
 });
 s.cleanup=()=>{
  clearTimeout(noteTimer);watch.disconnect();s.abort.abort();root.removeAttribute('data-panel-focus');bar.remove();sessions.delete(root);
 };
 window.addEventListener('hashchange',()=>{if(!bar.isConnected||s.hash!==location.hash)s.cleanup()},{signal});
 s.hash=location.hash;
 watch.observe(root,{childList:true,subtree:true,characterData:true});
 return s;
}
export function mountPhonePanel(root,id,main=false){
 if(!root?.ownerDocument?.defaultView)return;
 const target=root.querySelector(main?'.emulator-stage-top':'.player,.prx-panel,.vp-cabinet');
 if(!target)return;
 if(!document.querySelector('[data-feel-styles]')){
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=new URL('./panel-feedback.css?findr_release=0.47.102',import.meta.url).href;
  css.dataset.feelStyles='';document.head.append(css);
 }
 let s=sessions.get(root);
 if(s&&(s.id!==id||!main||s.hash!==location.hash)){s.cleanup();s=null}
 if(!s){s=feedback(root,id,main);sessions.set(root,s)}
 if(main)target.after(s.bar);else target.before(s.bar);
 renderBar(s);
 return s.update;
}
