import {misses,threshold,encouragement,hintDock} from './academy-practice.mjs';
import {cuePanelVisit,cuePanelReading} from './academy-panel-cues.mjs';
import {visitReading} from './academy-visit-reading.mjs?findr_release=0.47.79';
import {choices,extras} from './academy-visit-data.mjs';
import {demoHint} from './academy-demo.mjs?findr_release=0.47.79';
import {getSimulator,checkSimulation,controlsFor,createSimulation,simulationView,transitionSimulation} from './training-simulator.mjs?findr_release=0.47.79';
import {tutorVoice as voice,voiceBar} from './academy-voice.mjs';
import {storyFor} from './academy-stories.mjs';
import {tourButton} from './academy-photo.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,main=false)=>`<button type="button" class="fa-btn ${main?'fa-main':''}" data-visit="${id}">${esc(label)}</button>`;
const url=(c,i)=>'#training/'+encodeURIComponent(c.id)+'/visit-'+(i+1);

// Short transfer questions are tied to the evidence in the alternate exercise.
// The course store never receives a simulated key, hint, answer or award here.
const calls={
 'cast-zfp':['Which address would you give me if I called from reception?','How would you make it clear this was an earlier event?','If I asked about the batteries, which part of the report would you quote?'],
 'mxpro5-mx5404':['What did you see during the exercise, and what did you check at the end?','How would I know which workshop point you meant?','Which part of the screen ties this detector to the bench?'],
 'cf3000':['How would you distinguish the lobby fault from the other one?','If I opened the same log, what filter and order would I need?','What tells you when this test took place?'],
 'simplex-4100es-colour':['Which heading tells us we’re looking at the cards?','How would you label these versions in your notes?','Which identifier would let a colleague match this report to a panel?'],
 'taktis':['If you gave support this version, which board would you name?','How would you distinguish this entry from a later event for the same monitor?','What information would let you match a particular alarm to a room?'],
 'sentri-one':['What evidence do you have for both the response and the final state?','How would you identify this particular fault over the phone?','How can the history contain an event when the status looks normal?'],
 'main-ctec-cfp':['What would you need to see once the lamp check ends?','What changed when you let go, and which lights stayed on?','Which indication stayed on after you released the button?'],
 'main-kentec-sigma-cp':['Can you separate what the check lights up from the original indication?','What evidence do you have now that the check has ended?','Which lamps would you describe to a colleague who can’t see the panel?'],
 'main-gent-nano':['Which words tell you this condition is current?','Could you tell when this happened without guessing the current state?','Which two references could I use to find this exact device?'],
 'main-ctec-xfp':['How far can you narrow this down using the displayed message alone?','What would you check separately to see whether the fault is current?','If you quoted this figure tomorrow, what would you call it?'],
 'main-fike-twinflex':['If the list is empty, what can you say about this view at this moment?','Which filter tells me why other event types are missing?','Does the version screen tell you whether the zone fault has cleared?'],
 'main-minerva-mx':['How would you describe a clear fault list without making a wider claim?','Which timestamp would you give me for the most recent event?','What can you say about Zone 2 without assuming the same for the other zones?'],
 'main-gent-vigilon':['How would you describe what’s in the active list right now?','What points to this being an older change?','What loop and address go with the label?'],
 'main-hkc-quantum70':['What does an empty list tell you about open zones right now?','What’s the difference between the door being open and a tamper being shown?','Which timestamp would you pass on with the alarm record?'],
 'main-ade-accenta-optima':['Which event number would help me locate that detail again?','How would you place this record in the sequence using its time?','What wording would you copy alongside the version number?'],
 'field-cast-zfp-diagnostics':['Which value belongs to the supply and which belongs to the batteries?','Where on this report can you check the isolators?','How would you stop someone mixing up the module and bootloader versions?'],
 'field-cast-zfp-service':['How can you tell which practice role is active?','What evidence is there about reception as well as the workshop?','How can you tell which point was there before the search?'],
 'field-gent-vigilon-service':['How would you describe precisely where you stopped this exercise?','What would you want in your notes about the response and the end state?','What does the time of this change tell you, and what would you check to find out how things stand now?'],
 'field-simplex-color-system-info':['How would you link a revision to a specific card?','Which application goes with the version you read?','Can you separate the state of the card from its revision?']
};
const keypad={
 'main-galaxy-dimension':['1002','the engineer entry','reading'],
 'main-texecom-premier-elite':['002','the Zone 003 restore','reading'],
 'main-scantronic-ion':['002','the panel supply restore','reading'],
 'main-orisec-cp':['02','the intruder restore','reading'],
 'main-menvier-mseries':['0002','the reset entry','reading'],
 'main-pyronix-enforcer':['02','the mains restore','version'],
 'main-risco-lightsys2':['02','the Zone 04 restore','version']
};
for(const [id,[zone,event,kind]] of Object.entries(keypad))calls[id]=[
 'What label and state go with zone '+zone+' on this keypad?',
 'If you were telling me about '+event+', how would you place it in time?',
 kind==='reading'?'Which zone and units belong with the figure? What would you still need to investigate?':'Which version would you quote if support asked about the software?'
];
export function visitFor(c,i){
 const lesson=c?.lessons?.[i];
 if(!lesson||c.authorSupplied||c.libraryPackId||!Object.hasOwn(calls,c.id))return null;
 const pair=choices[c.id+'|'+lesson.id];
 if(!pair||!calls[c.id][i])return null;
 const [practical,followup]=pair;
 let task=c.followUps?.find(t=>t.id===practical),question=c.followUps?.find(t=>t.id===followup);
 if(!followup&&Object.hasOwn(extras,lesson.id)){
  const {question:spec,...fields}=extras[lesson.id];
  const [prompt,answers,correct,explanation]=spec;
  task={id:practical,kind:'practical',...fields};
  question={kind:'question',prompt,options:answers.map((text,k)=>({id:'o'+k,text})),correctOptionId:'o'+correct,explanation,contextTaskId:practical};
 }
 if(question?.id==='field-gent-vigilon-service-closeout-retry-q'){
  question={...question,prompt:'If you were reviewing Zone 3 again, which observation would mean the test was still open?',explanation:'You saw the landing sensor return to normal and Zone 3 come out of test. The zone number matters. A clear indication on a different zone wouldn’t answer the question.'};
 }
 if(!task||!question||question.contextTaskId!==task.id||!question.options.some(x=>x.id===question.correctOptionId))return null;
 return {c,i,lesson,task,question,call:calls[c.id][i]};
}
const storageKey=v=>'findr.visit.v1.'+[v.c.id,v.c.version,v.c.contentRevision||1,v.task.id].join('.');
function saved(v){
 try{return JSON.parse(localStorage.getItem(storageKey(v)))||{};}catch{return {};}
}
const status=v=>{const r=saved(v);return r.done?'✓ Review':r.keys?.length?'Resume':'Job '+(v.i+1);};
export function visitLaunch(c,lesson){
 const v=visitFor(c,c.lessons.findIndex(l=>l.id===lesson.id));
 return v?`<a class="av-practice" href="${url(c,v.i)}">Try a different job →<span>${esc(v.task.prompt)}</span></a>`:'';
}
export function refresher(c){
 const jobs=c.lessons.map((l,i)=>visitFor(c,i)).filter(Boolean);
 if(!jobs.length)return '';
 const photo=storyFor(c,c.lessons[0]).photo;
 return `<section class="aj-choose"><details><summary><span>Already know this panel?<b>Pick a refresher job</b></span><i aria-hidden="true">＋</i></summary>
 <p>See what you can do from memory. I’ll ask you to explain what you’ve found. You can get a pointer at any time. Your course and XP stay as they are.</p>
 ${jobs.map(v=>`<a href="${url(c,v.i)}"><b>${status(v)}</b><span>${esc(v.task.prompt)}</span><i>›</i></a>`).join('')}</details>
 ${tourButton(photo,c.model,'Explore the panel photo')}</section>`;
}

export function createVisit({app,paint,board,disabled}){
 let dismissPointer=()=>{};
 let visit=null,panel,keys,picks,failures,help,hint,controller,waiting,note,moveFocus;
 const done=()=>checkSimulation(visit.task,panel);
 const passed=()=>done()&&picks.at(-1)===visit.question.correctOptionId;
 function remember(){
  try{localStorage.setItem(storageKey(visit),JSON.stringify({keys,picks,failures,help,done:passed()}));}catch{}
 }
 function stop(){
  controller?.abort();controller=null;hint=null;waiting=false;note='';
 }
 function leave(){dismissPointer();stop();visit=null;moveFocus=false;}
 function apply(key){
  if(done()||!controlsFor(visit.task,panel).some(x=>!x.disabled&&x.id===key))return false;
  const next=transitionSimulation(visit.task,panel,key);
  if(JSON.stringify(next)===JSON.stringify(panel))return false;
  panel=next;keys.push(key);return true;
 }
 function load(record={}){
  stop();keys=[];picks=[];panel=createSimulation(visit.task);help=record.help===true;failures=misses(record.failures);
  // Only replay actual keys. Never restore a persisted result or a raw state.
  if(Array.isArray(record.keys)){
   let saved=record.keys.slice(0,300);
   const trainer=getSimulator(visit.task.simulator.id);
   if(trainer.expandRoute&&saved.some(k=>typeof k==='string'&&/^(?:select:|practice-role:|menu:)/.test(k))){
    try{saved=trainer.expandRoute(panel,saved);}catch{saved=[];}
   }
   for(const k of saved.slice(0,300)){
    // Pre-0.47.62 matrix taps in a saved visit replay as real arrow presses.
    const match=trainer.id==='mxpro5'&&typeof k==='string'&&/^menu:(\d):(\d)$/.exec(k);
    if(match){
     const r=Number(match[1]),c=Number(match[2]);
     if(!trainer.view(panel).matrix?.[r]?.[c])break;
     for(let i=0;i<12&&(panel.row!==r||panel.column!==c);i++){
      if(!apply(panel.row!==r?(panel.row<r?'down':'up'):(panel.column<c?'right':'left')))break;
     }
     if(panel.row!==r||panel.column!==c||!apply('enter'))break;
    }else if(!apply(k))break;
   }
  }
  if(done()&&Array.isArray(record.picks))for(const id of record.picks.slice(-15)){
   if(passed()||!visit.question.options.some(o=>o.id===id))break;
   picks.push(id);
  }
  moveFocus=true;
 }
 function press(key){
  if(!visit||disabled()||done())return;
  stop();
  if(!apply(key)){
   if(controlsFor(visit.task,panel).some(b=>b.id===key&&!b.disabled))failures=misses(failures+1);
   note='That hasn’t moved the display on. '+encouragement(failures);
  }
  if(done())moveFocus=true;
  remember();paint();
 }
 async function nudge(){
  stop();help=true;remember();
  controller=new AbortController();const {signal}=controller;
  waiting=true;paint();
  try{
   const result=await demoHint(visit.task,panel,{signal});
   if(!signal.aborted)hint=result;
  }catch{}finally{
   if(!signal.aborted){waiting=false;note=hint?'Look for “'+hint.label+'”.':'Try undoing your last step or starting again.';paint();}
  }
 }
 app.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-visit]')?.dataset.visit;
  if(!cmd||!visit||disabled())return;
  if((cmd==='clue'||cmd==='hint')&&failures<threshold)return;
  if(cmd==='check'&&!done()){
   stop();failures=misses(failures+1);note='You haven’t reached the requested screen yet. '+encouragement(failures);
   remember();paint();return;
  }
  if(cmd==='hint'&&!done()&&!waiting){void nudge();return;}
  if(cmd==='restart')load();
  else if(cmd==='undo'&&!done()&&keys.length)load({keys:keys.slice(0,-1),help,failures});
  else if(cmd==='clue'&&!done()){help=true;note=visit.task.hint;moveFocus=true;}
  else if(cmd==='read'){
   const lines=visitReading(visit.task,panel);
   if(voice.available()){
    dismissPointer();voice.speak(lines.join('. '),true);
    dismissPointer=cuePanelReading(app.querySelector('.aj-job .training-panel'),voice,lines);
   }
   else voice.open();
   return;
  }else if(cmd.startsWith('pick-')&&done()&&!passed()){
   const answer=visit.question.options[+cmd.slice(5)];
   if(!answer)return;
   picks.push(answer.id);moveFocus=true;
  }else return;
  remember();paint();
 });
 function render(c,i){
  if(visit?.c!==c||visit.i!==i){
   visit=visitFor(c,i);if(!visit)return '';
   load(saved(visit));
  }
  const {task,question:q,call}=visit,reached=done(),solved=passed(),last=picks.at(-1);
  const reading=visitReading(task,panel);
  const reply=last&&!solved?(q.answerFeedback?.[last]||q.wrongFeedback||'Read the wording and time on the display again. Which statement can you support?'):'';
  const next=[1,2].map(n=>visitFor(c,(i+n)%3)).filter(Boolean);
  const target=next.find(v=>!saved(v).done)||next[0];
  const advice=help?'Try the same route once more with the pointers off.':picks.length>1?'Run it again and read the detail that changed your mind before you pick.':'Try giving someone the key detail in one sentence, without looking back.';
  const praise=help?'You found it with a pointer.':picks.length>1?'You spotted the difference on a second look.':failures?'You stuck with it and worked it out on your own.':'You found it unaided and read it correctly first time.';
  const speech=solved?[praise,q.explanation,call,advice]:reached?[reply||'You’ve found the screen. What would you tell me?',q.prompt,...q.options.map(o=>o.text+'.')]:
   [note||('Here’s your job. '+task.prompt)];
  const snapshot=`<div class="aj-display"><small>What you found</small>${reading.map(s=>'<span>'+esc(s)+'</span>').join('')}</div>`;
  const action=solved?`<div class="aj-finish"><h1>${esc(praise)}</h1><p>${esc(q.explanation)}</p>${snapshot}
    <div class="aj-handover"><small>Talk me through it</small><h2>${esc(call)}</h2><p>${esc(advice)}</p></div>
    <details><summary>Review your route · ${keys.length} controls</summary>${routeLog(task,keys)}</details>
    <div class="at-actions">${button('restart','Try again')}${target?`<a class="primary" href="${url(c,target.i)}">${next.every(v=>saved(v).done)?'Revisit':'Next'} job ${target.i+1} →</a>`:''}</div></div>`:
   reached?`<div class="aj-question"><h1>${esc(q.prompt)}</h1>${snapshot}
   ${reply?`<div role="status" class="aj-tip">${esc(reply)}</div>`:''}
   <div class="aj-options">${q.options.map((o,k)=>`<button type="button" data-visit="pick-${k}" aria-pressed="${last===o.id}">${esc(o.text)}</button>`).join('')}</div></div>
   <details><summary>See the whole panel</summary>${board(task,panel,{locked:true})}</details>`:
   `<div class="aj-job"><h1>${esc(task.prompt)}</h1>
    <div class="at-actions">${help&&failures>=threshold?button('hint',waiting?'Looking…':'Show next key'):''}${keys.length?button('undo','Undo'):''}${button('read','Read panel')}</div>
    <div class="aj-pointer" role="status">${esc(note)}</div>${board(task,panel)}
    <div class="at-actions">${button('check','Check the panel')}${button('restart','Start again')}${tourButton(storyFor(c,visit.lesson).photo,c.model)}</div>
   <p class="aj-check-note" role="status">${encouragement(failures)}</p>
   ${failures>=threshold?hintDock(button('clue','Hint')):''}</div>`;
  return `<section class="fa-academy aj-page"><nav class="at-nav"><a href="#training/${esc(c.id)}">‹ ${esc(c.model)}</a><span>Job ${i+1} of 3</span></nav>
    <div class="aj-steps"><span class="${reached?'ok':'now'}">1 · Find it</span><span class="${solved?'ok':reached?'now':''}">2 · Read it</span><span class="${solved?'now':''}">3 · Handover</span></div>
    ${voiceBar(speech.filter(Boolean).join(' '))}${action}
    <footer class="at-nav"><small>Fictional refresher · No grades or XP</small><a href="#training/${esc(c.id)}">Back to course</a></footer></section>`;
 }
 function afterPaint(){
  dismissPointer();
  document.body.classList.add('at-studying');
  if(moveFocus){
   const heading=app.querySelector('.aj-page h1');
   if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
   app.querySelector('.aj-page')?.scrollIntoView({block:'start',behavior:'instant'});moveFocus=false;
  }
  if(hint){
   const el=[...app.querySelectorAll('[data-training-key]:not(:disabled)')].find(b=>b.dataset.trainingKey===hint.key);
   if(el){const d=el.closest('details');if(d)d.open=true;el.classList.add('coach-key');el.scrollIntoView({block:'nearest',inline:'nearest'});}
  }
  voice.activate(app);
  if(!disabled())dismissPointer=cuePanelVisit(app.querySelector('.aj-page'),voice);
 }
 return {render,afterPaint,leave,press,get active(){return !!visit;},get task(){return visit?.task;}};
}
function routeLog(task,keys){
 let panel=createSimulation(task);
 return '<ol>'+keys.map(key=>{
  const label=controlsFor(task,panel).find(x=>x.id===key)?.label;
  panel=transitionSimulation(task,panel,key);
  const v=simulationView(task,panel);
  return '<li><b>'+esc(label)+'</b> · '+esc(v.current||v.title||v.lines[0])+'</li>';
 }).join('')+'</ol>';
}
