// Isolated training profiles. The time windows follow SATEL SLIM-DUAL
// section 2 and INDIGO section 3 in normal mode. A panel walk test does
// not put the detector itself into local calibration mode.
import {sensorEvent} from './lab-intruder-circuit.mjs?findr_release=pair-11';

const tools=[
 ['auto','Auto','Match the device','M4 13l5 5L20 6'],
 ['walk','Walk past','Infrared + microwave','M14 3a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5 12l3-4 5-1 3 4 4 1M13 7l-2 7 5 3 1 5M11 14l-3 6-4 1'],
 ['pir','Infrared','PIR channel only','M5 20c-5-6 6-10 1-16M12 20c-5-6 6-10 1-16M19 20c-5-6 6-10 1-16'],
 ['mw','Microwave','Microwave only','M4 10a3 3 0 0 1 0 4M8 6a8 8 0 0 1 0 12M12 2a13 13 0 0 1 0 20'],
 ['tap','Light tap','Weak frame vibration','M2 12h4l2-3 3 6 3-6 3 3h5'],
 ['impact','Impact','Frame shock + thud','M1 12h5l2-7 4 15 3-16 3 8h5'],
 ['shatter','Shatter','High frequency only','M5 3h14v18H5zM12 3l-2 7 5 2-3 9M5 15l5-5M15 12l4-2'],
 ['break','Glass break','Thud then shatter','M3 3h18v18H3zM12 3l-3 8 6 1-3 9M3 16l6-5M15 12l6-3M4 3l5 8M15 12l6 8']
 ,['open','Open contact','Separate the magnet','M4 7h7v10H4zM13 7h7v10h-7zM11 12h2']
 ,['close','Close contact','Bring the magnet back','M4 7h7v10H4zM13 7h7v10h-7zM9 12h6']
];
const defaults={pir:'walk',dt:'walk',shock:'impact',glass:'break',contact:'open'};
const labels=new Map(tools.map(([id,label])=>[id,label]));

// A pulse belongs to one detector in one powered circuit. With a more
// sensitive setting the simulated trigger threshold falls. These are
// relative steps in the exercise and are not calibrated impact forces.
export function sensorBank(clock=()=>performance.now()){
 const pending=new Map();
 function stimulate(type,id,tool='auto',sensitivity=3,impact=5){
  const time=clock(),input=tool==='auto'?defaults[type]:tool;
  const prev=pending.get(id);
  const within=ms=>prev?.type===type&&time>=prev.time&&time-prev.time<ms;
  const response=(hit,message,state)=>({hit,message,state,display:hit?sensorEvent(type,state):'No alarm'});
  function detected(message,state){
   pending.delete(id);
   return response(true,message,state);
  }
  const hold=message=>{
   pending.set(id,{type,time,input});
   const motion=type==='dt';
   return {...response(false,message),indication:motion?input:'zone1',duration:motion?3000:260};
  };
  if(type==='pir'){
   if(input==='walk'||input==='pir')return detected('Infrared movement detected.');
   return response(false,'No change in infrared energy.');
  }
  if(type==='dt'){
   if(input==='walk'||(['pir','mw'].includes(input)&&within(3000)&&prev.input!==input))
    return detected('Infrared and microwave confirmed movement.');
   if(input==='pir'||input==='mw')
    return hold(input==='pir'?'Infrared only · Add microwave within 3 s.':'Microwave only · Add infrared within 3 s.');
   return response(false,'This detector needs infrared and microwave movement.');
  }
  if(type==='shock'){
   if(input==='impact'||input==='tap'){
    const force=tool==='auto'?5:input==='tap'?2:impact;
    if(force>=6-sensitivity)return detected('Frame vibration reached the trigger level.');
    return response(false,'Vibration below the trigger level at sensitivity '+sensitivity+'.');
   }
   return response(false,'No frame vibration. Try an impact.');
  }
  if(type==='glass'){
   if(input==='break'||input==='shatter'&&within(4000)&&prev.input==='impact')
    return detected('Impact followed by the sound of breaking glass.');
   if(input==='impact')return hold('Thud detected · Add shatter within 4 s.');
   if(input==='shatter')return response(false,'Shatter alone · A thud must come first.');
   return response(false,'No glass break. Try a thud followed by a shatter.');
  }
  if(type==='contact'){
   if(input==='open')return detected('Magnet separated · contact open.','open');
   if(input==='close')return detected('Magnet restored · contact closed.','closed');
   return response(false,'No magnet change. Separate or restore the magnet.');
  }
  return response(false,'Choose a connected detector.');
 }
 return {stimulate,clear:id=>id==null?pending.clear():pending.delete(id)};
}

// Shared by Quick Wire and Practice Board. A tool changes only the next
// physical stimulus, never the detector type or the test score.
export function sensorTools(wrap,refresh,hasShock=()=>true){
 let active='auto',level=3,impact=5;
 const bank=sensorBank();
 const panel=document.createElement('dialog');
 panel.className='isensors';
 panel.setAttribute('aria-label','Detector test tools');
 panel.innerHTML='<header><strong>Test tool</strong><button type="button" aria-label="Close test tools" data-tool-close><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></header>'+
  '<p>Choose a test, then tap a detector. Auto sends the right signal in one tap.</p>'+ 
  '<div class="isignals">'+tools.map(([id,label,detail,icon])=>
  '<button type="button" data-signal="'+id+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon+'"/></svg><span>'+label+'<small>'+detail+'</small></span></button>').join('')+'</div>'+
  '<fieldset><legend>Shock sensor</legend>'+
   ['Sensitivity','Impact force'].map((label,i)=>'<div><span>'+label+'</span>'+[1,2,3,4,5].map(n=>
    '<button type="button" aria-label="'+label+' '+n+'" data-'+(i?'force':'vibration')+'="'+n+'">'+n+'</button>').join('')+'</div>').join('')+
   '<small>1 · Low <span>Light tap always uses force 2</span><span>5 · High</span></small></fieldset>'+
  '<p class="inote">Simulated signals. No microphone or phone sensors are used.</p>';
 wrap.append(panel);
 function paint(){
  panel.querySelector('fieldset').hidden=!hasShock();
  for(const b of panel.querySelectorAll('[data-force]'))b.setAttribute('aria-pressed',String(impact===Number(b.dataset.force)));
  for(const b of panel.querySelectorAll('[data-signal]'))b.setAttribute('aria-pressed',String(active===b.dataset.signal));
  for(const b of panel.querySelectorAll('[data-vibration]'))b.setAttribute('aria-pressed',String(level===Number(b.dataset.vibration)));
 }
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  e.stopPropagation();
  if(b.hasAttribute('data-tool-close'))return panel.close();
  if(b.dataset.force){impact=Number(b.dataset.force);paint();return}
  if(b.dataset.vibration){level=Number(b.dataset.vibration);paint();return}
  if(b.dataset.signal){
   active=b.dataset.signal;
   panel.close();refresh();
  }
 });
 return {
  open(){paint();if(!panel.open)panel.showModal()},
  get label(){return labels.get(active)},get id(){return active},
  try:(type,id,contactOpen=false)=>bank.stimulate(type,id,type==='contact'&&active==='auto'?(contactOpen?'close':'open'):active,level,impact),
  clear:bank.clear,
  reset(){active='auto';level=3;impact=5;bank.clear();if(panel.open)panel.close()},
  dispose(){panel.remove();bank.clear()}
 };
}
