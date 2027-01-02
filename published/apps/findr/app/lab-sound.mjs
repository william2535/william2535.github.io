// Short, offline mechanical effects. Each sound is rendered to mono PCM
// once per lab, then replayed with a small variation in contact speed.
const key='findr-lab-sound:v1';
function preference(){
 try{
  const saved=localStorage.getItem(key);
  if(saved!==null)return saved==='on';
  if(localStorage.getItem('findr-training-feedback:v1')==='off')return false;
  if(JSON.parse(localStorage.getItem('findr-panel-feedback-v1'))?.sound===false)return false;
 }catch{}
 return true;
}

// Original, low-level training signals. Close the phase at each loop
// boundary and soften the tone changes so a held alarm never clicks.
export function signalBuffer(ctx,kind){
 const sweep=kind==='intruder',duration=sweep?.5:1;
 const data=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate);
 const wave=data.getChannelData(0);
 let phase=0;
 for(let i=0;i<wave.length;i++){
  const u=i/wave.length;
  const hz=sweep?1080-380*Math.cos(u*Math.PI*2):u<.5?800:970;
  const fade=sweep?1:Math.min(1,Math.abs(u-.5)*160,Math.min(u,1-u)*160);
  wave[i]=fade*(.052*Math.sin(phase)+.012*Math.sin(phase*2)+.006*Math.sin(phase*3));
  phase+=2*Math.PI*hz*duration/wave.length;
 }
 return data;
}

function effect(ctx,name){
 const rate=ctx.sampleRate;
 const buffer=ctx.createBuffer(1,Math.ceil(rate*.25),rate);
 const out=buffer.getChannelData(0);
 // A quick strike excites several damped, inharmonic modes. A short
 // band of filtered noise supplies the initial contact and surface rub.
 function strike(at,level,hz,decay,grit=.45){
  const offset=Math.round(at*rate),end=Math.min(out.length-offset,Math.ceil(6*decay*rate));
  const w=2*Math.PI*hz/rate;
  let low=0,high=0;
  for(let i=0;i<end;i++){
   const t=i/rate,phase=w*i;
   const noise=2*Math.random()-1;
   low+=(noise-low)*.56;high+=(low-high)*.17;
   const body=.52*Math.sin(phase)+.31*Math.sin(phase*1.682)+.17*Math.sin(phase*2.736);
   const attack=Math.min(1,t/.0007);
   out[offset+i]+=attack*level*(body*Math.exp(-t/decay)+grit*(low-high)*Math.exp(-t/(.003+decay*.25)));
  }
 }
 function knock(level){
  strike(0,.29*level,163,.031,.7);
  strike(.004,.17*level,354,.017);
  strike(.024,.078*level,225,.022);
 }
 function snap(at,level){
  strike(at,.20*level,1557,.007,1.4);
  strike(at+.004,.14*level,743,.012);
 }
 function turn(lock){
  // Loaded shaft, with uneven friction as the threads bite. The short
  // return stroke clicks through the pawl before the fingers close again.
  for(let j=0;j<14;j++){
   const u=j/13,pressure=Math.sin(Math.PI*u);
   strike(.166*u+.004*Math.random(),.034+.058*pressure,470+pressure*210+Math.random()*148,.005,2.2);
  }
  if(lock){
   snap(.165,.72);strike(.17,.14,232,.016);
  }else{
   for(const [i,t] of [.151,.169,.184,.198].entries())snap(t,.44-.052*i);
  }
 }
 // Two short attacks as the insulated jaws meet the jacket. A sliding
 // noise with a decaying low-frequency rub ends in a light release.
 function shear(level){
  strike(0,.116*level,426,.013,1.95);
  strike(.004,.088*level,2632,.006,1.46);
  strike(.011,.104*level,887,.004,1.83);
  strike(.021,.082*level,212,.016,.81);
 }
 function slide(){
  let warm=0,low=0;
  const n=Math.floor(.242*rate);
  for(let i=0;i<n;i++){
   const u=i/n,p=Math.sin(Math.PI*u);
   const x=2*Math.random()-1;
   warm+=(x-warm)*(.23+.24*p);
   low+=(warm-low)*.11;
   out[i]+=(warm-low)*.146*p*(.86+.14*Math.cos(116*u*u));
  }
  for(const at of [.004,.013,.034,.059,.094,.142,.197]){
   strike(at,.043,295+935*at,.005,2);
  }
 }
 switch(name){
  case 'buzzer':
   for(let i=0;i<out.length;i++){
    const t=i/rate;
    out[i]=.046*Math.sin(2*Math.PI*1680*t)*Math.min(1,i/140,(out.length-i)/290);
   }
   break;
  case 'place':knock(.93);snap(.013,.46);break;
  case 'mount':knock(1);strike(.003,.13,1268,.036);strike(.017,.07,2401,.023);break;
  case 'base':knock(.67);snap(.008,.96);snap(.055,.47);break;
  case 'clip':snap(0,.83);strike(.018,.14,358,.009);snap(.029,.59);break;
  case 'head':strike(0,.14,605,.024,1.6);snap(.028,.61);snap(.078,1);break;
  case 'turn':turn(false);break;
  case 'tighten':turn(true);break;
  case 'bit':strike(0,.102,2221,.018);strike(.005,.083,1146,.017);break;
  case 'nick':shear(.68);break;
  case 'bite':shear(1);break;
  case 'slide':slide();break;
  case 'slip':strike(0,.142,229,.019,1.3);strike(.009,.081,873,.01);break;
 }
 return buffer;
}

// The hand starts each turn at .23 and .56 of that screw's time in
// lab-driver.mjs. Drive timing here covers the two screws together.
const cues=[[.084,'mount']];
const snips=[];
for(const start of [0,.5]){
 cues.push([start+.097,'bit'],[start+.23/2,'turn'],[start+.56/2,'tighten']);
 // Each half of lab-snips.mjs works on one end of the run.
 for(const [t,sound] of [[.269,'nick'],[.46,'bite'],[.549,'slide'],[.714,'slip']]){
  snips.push([start+t*.5,sound]);
 }
}

export function boardSound(wrap){
 const Audio=window.AudioContext||window.webkitAudioContext;
 const voices=new Set(),samples=new Map();
 let requested='',loop,ctx,last=-1,enabled=preference(),disposed=false;
 const wooden=()=>wrap.dataset.board==='wood';
 const canSignal=()=>wooden()||wrap.dataset.quickConsole==='intruder';
 function unlock(event){
  if(!event.isTrusted||!Audio||!enabled||disposed||(!canSignal()&&event.target!==toggle))return;
  try{
   ctx??=new Audio({latencyHint:'interactive'});
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()?.catch(()=>{});
   updateSignal();
  }catch{} // Restrictive browser audio policies must not interrupt fitting.
 }
 function updateSignal(){
  const kind=enabled&&!disposed&&ctx&&canSignal()&&!document.hidden?requested:'';
  if(loop?.kind===kind)return;
  if(loop){
   try{loop.source.stop();loop.source.disconnect()}catch{}
   loop=null;
  }
  if(!kind)return;
  try{
   if(!samples.has(kind))samples.set(kind,signalBuffer(ctx,kind));
   const source=ctx.createBufferSource();
   source.buffer=samples.get(kind);source.loop=true;
   source.connect(ctx.destination);source.start();
   loop={source,kind};
  }catch{}
 }
 function signal(kind=''){
  requested=kind;updateSignal();
 }
 function play(name){
  if(disposed||!ctx||!enabled||!wooden())return;
  try{
   if(!samples.has(name))samples.set(name,effect(ctx,name));
   const source=ctx.createBufferSource();
   source.buffer=samples.get(name);
   source.playbackRate.value=.97+.06*Math.random();
   source.onended=()=>{voices.delete(source);source.disconnect()};
   source.connect(ctx.destination);source.start();voices.add(source);
  }catch{}
 }
 function frame(kind,t){
  if((kind!=='drive'&&kind!=='strip')||!Number.isFinite(t))return;
  if(t<last)last=-1;
  if(kind==='strip'&&last<0&&t===1)play('bite');
  for(const [at,name] of kind==='strip'?snips:cues){
   // A reduced-motion jump to completion gets the mounting impact
   // alone. Never play a backlog of turns after a suspended frame.
   if(last<at&&at<=t&&(name==='mount'||t-at<(kind==='strip'?.055:.09)))play(name);
  }
  last=t;
 }
 function cancel(){
  last=-1;
  for(const source of voices){
   try{source.stop();source.disconnect()}catch{}
  }
  voices.clear();
 }

 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='lsub';
 toggle.setAttribute('aria-label','Wooden board sounds');
 function label(){
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.textContent='Board sounds · '+(enabled?'On':'Off');
  toggle.style.color=enabled?'var(--gold)':'';
 }
 toggle.onclick=event=>{
  event.stopPropagation();
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  label();
  if(enabled){unlock(event);play('clip')}else cancel();
  updateSignal();
 };
 label();
 if(Audio)wrap.querySelector('dialog.lref header')?.after(toggle);
 const events=['pointerdown','touchend','keydown','click'];
 for(const type of events)wrap.addEventListener(type,unlock,true);
 document.addEventListener('visibilitychange',updateSignal);
 function dispose(){
  disposed=true;signal();
  document.removeEventListener('visibilitychange',updateSignal);
  cancel();
  for(const type of events)wrap.removeEventListener(type,unlock,true);
  toggle.remove();
  samples.clear();
  ctx?.close()?.catch(()=>{});
 }
 return {play,frame,cancel,signal,dispose};
}
