import {createSimulation,controlsFor,transitionSimulation,prepareTrainingSimulators,simulatorKey,checkSimulation,findSimulationHint} from './training-simulator.mjs?findr_release=0.47.83';

const examples=[
 [/walk|start|closeout|finish|restore/, 'A walk test lets you check one area at a time.', 'You’re practising in the lobby. If the screen says “Lobby • Test”, you’re still in the exercise. Look for the change in status when you finish.'],
 [/history|historic|event|log|chronology|past/, 'The log is a timeline. Read the time and the location together.', 'The store door opened at 09:10 and closed at 09:12. The first entry stays in the log even though the door closed.'],
 [/resistance|readings/, 'Check the unit before you compare readings.', 'A reading of 2 kΩ is 2,000 Ω. The number 2 here is a measurement, not the zone number.'],
 [/identity|software|system-info|serial|identify|controller|card/, 'The model tells you what it is. The version tells you which software it runs.', 'Two panels can have the same model and different versions. If asked for the version, copy all the digits, including the part after the dot.'],
 [/lamp-check/, 'An indicator test shows you which lights can come on.', 'Several lights come on together in the demo. Check which stay lit after the test before describing the display.'],
 [/access|role/, 'The practice role changes which menus you can see.', 'You and a colleague see different choices on the same demo. Compare your training roles before looking for a missing menu.'],
 [/disablement|spare/, 'Read which item the status belongs to and how much of the site it covers.', 'A single detector labelled “Lobby” and a whole zone called “Lobby” can look similar. Check whether the display names a point or a zone.'],
 [/loop|device|point|label|input-report/, 'A zone groups locations. A point is one item in the list.', 'Two detectors might both say “Ground floor”. Use the point number to tell the lobby detector from the one in reception.'],
 [/state|zone|tamper/, 'Read the name first, then the condition beside it.', 'If Zone 04 says “Store • Open” and Zone 05 says “Office • Closed”, only the store is shown open.'],
 [/fault|active|psu|condition/, 'A total tells you how many entries there are. Open one to see what it refers to.', '“2 faults” is a count. It doesn’t mean Zone 2. Look for the location inside each entry.'],
 [/./, 'Pick out what the question asks for, then match it to the label on screen.', 'If asked for a location, “Reception” answers the question. “10:45” tells you when.']
];
export function explain(task){
 const skill=String(task.skill||'').split(':').pop();
 const [,meaning,example]=examples.find(([pattern])=>pattern.test(skill))||examples.at(-1);
 return `<details class="coach-example"><summary>In plain English</summary><p>${meaning}</p><p><strong>Example</strong> · ${example}</p></details>`;
}

const storageKey='findr.practice.v1';
const sharedTrainerUrl='https://william2535.github.io/apps/findr/app/#training/shared';
const openingInstructions='Save the attached .findr.json file. Open '+sharedTrainerUrl+' and choose the saved file. No login is needed.';
const format='findr-practice-v1';
const maxSteps=64;
const exampleCourse={format,title:'C-TEC CAST ZFP • A call from reception',questions:[
 {course:'cast-zfp',task:'cast-zfp-active-point-lesson-do',panel:'c-tec-cast-zfp',
  prompt:'Reception reports two faults. Open the second one and read the location before you call back.',
  steps:[
   {key:'faults',hint:'Start with the count of current faults.'},
   {key:'down',hint:'The first entry is reception. Move to the next row.'},
   {key:'fault-detail',hint:'Open the selected entry to check the location.'}
  ],answer:'The second entry says Demo workshop. The call came from reception, but the second fault is in a different room.'},
 {prompt:'What would you tell the caller about the second entry?',steps:[],answer:'For example, “The second report is a device fault in the workshop at 10:42.” Give the location, message and time. The display alone doesn’t tell us why it happened.'}
]};
const invalid=()=>{throw Error('Choose a valid FINDR trainer file. Course packs open under Manage course packs.');};
function string(value,max,optional=false){
 if(typeof value!=='string'||value.length>max||(!optional&&!value.trim()))invalid();
 return value.trim();
}
export function parseTrainer(value){
 if(value?.format!==format||!Array.isArray(value.questions)||!value.questions.length||value.questions.length>24)invalid();
 return {format,title:string(value.title,90),questions:value.questions.map(q=>{
  if(!q||!Array.isArray(q.steps)||q.steps.length>maxSteps)invalid();
  const base={prompt:string(q.prompt,400),answer:string(q.answer,600,!!q.steps.length)};
  if(!q.steps.length)return {...base,steps:[]};
  return {...base,course:string(q.course,120),task:string(q.task,160),panel:string(q.panel,120),
   steps:q.steps.map(s=>({key:string(s?.key,160),hint:string(s?.hint,160,true)}))};
 })};
}
function advance(task,state,key){
 const item=controlsFor(task,state).find(c=>c.id===key&&!c.disabled);
 if(!item)throw Error('This press is unavailable. Check the panel and recording.');
 return {label:item.label,state:transitionSimulation(task,state,key)};
}
export function replay(task,steps){
 let state=createSimulation(task);
 const labels=steps.map(({key})=>{
  const next=advance(task,state,key);
  state=next.state;
  return next.label;
 });
 return {state,labels};
}

export function createCoach({board,esc,paint,fetcher,downloadJSON,app}){
 let page='',courses=[],saved=[],draft,q,index,task,state,labels=[],step=0,tip=false,helped=false,assists=0;
 let message='',busy=false,serial=0,editing=-1,storageError=false,starter=false,starterFocus=false,challengeRead=null,challengeHint=null,challengeChoice=null,incoming=false,handoff=false,directPractice=false;
 const btn=(action,label,primary=false,i='')=>`<button type="button" class="${primary?'primary':'secondary'}" data-coach="${action}" data-i="${i}" ${busy?'disabled':''}>${label}</button>`;
 const field=(name,label,value,max,placeholder='')=>`<label>${label}<textarea rows="${name==='title'?1:2}" data-field="${name}" maxlength="${max}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
 const row=html=>`<div class="coach-row">${html}</div>`;
 const current=()=>courses.find(c=>c.id===q.course);
 const scenarios=c=>c.lessons.flatMap(l=>l.tasks.filter(t=>t.kind==='practical'));
 const select=(name,label,values,id)=>`<label>${label}<select data-pick="${name}">${values.map(([key,text])=>`<option value="${esc(key)}" ${key===id?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
 function read(){
  try{saved=JSON.parse(localStorage.getItem(storageKey)||'[]').map(parseTrainer);storageError=false;}
  catch{storageError=true;saved=[];}
 }
 function reset(){serial++;busy=false;page='';message='';task=null;starter=false;starterFocus=false;challengeRead=null;challengeHint=null;challengeChoice=null;incoming=false;handoff=false;directPractice=false;read();}
 const taktisCaseLink='<a class="secondary" href="./test-builds/index.html#practice/taktis-then-now">Try Kentec Taktis · Then and now</a>';
 const canStart=list=>list.some(c=>c.id==='cast-zfp'&&!c.authorSupplied&&scenarios(c).some(t=>t.id===exampleCourse.questions[0].task&&t.simulator.id===exampleCourse.questions[0].panel));
 function starterChallenge(list=courses){
  const source=list.find(c=>c.id==='cast-zfp'&&!c.authorSupplied),all=source?.followUps||[];
  const practical=all.find(t=>t.id==='cast-zfp-active-point-follow-up-do'&&t.kind==='practical'&&t.simulator?.id===exampleCourse.questions[0].panel);
  const reading=all.find(t=>t.id==='cast-zfp-active-point-follow-up-read'&&t.kind==='question'&&t.contextTaskId===practical?.id);
  return practical&&reading?{practical,reading}:null;
 }
 function tryAgain(){
  const item=starterChallenge();if(!item)return;
  task=item.practical;state=createSimulation(task);challengeRead=item.reading;challengeChoice=null;challengeHint=null;starterFocus=false;page='try-panel';
 }
 function viewPrompt(title,description){
  return `<h1 id="training-starter-title" tabindex="-1">${esc(title)}</h1><p>${esc(description)}</p>`;
 }
 function savedCards(){
  return saved.map((d,i)=>`<article><strong>${esc(d.title)}</strong>${row(btn('run','Practise',true,i)+btn('edit','Edit',false,i)+btn('send','Share',false,i)+btn('download','Download',false,i)+btn('remove','Delete',false,i))}</article>`).join('');
 }
 function handoffBox(){
  return handoff?`<div class="coach-handoff"><label>Opening instructions<textarea data-coach-instructions rows="3" readonly>${esc(openingInstructions)}</textarea></label>${btn('copy-directions','Copy opening instructions')}</div>`:'';
 }
 function entry(list,{shared=false}={}){
  courses=list.filter(c=>!c.authorSupplied&&scenarios(c).length);
  read();incoming=shared;
  const picker='<input hidden type="file" accept=".json,application/json" id="coach-file">';
  const status=`<p role="status" data-coach-share-status>${esc(message)}</p>`;
  if(shared)return `<a class="training-back" href="#training">All courses</a><section class="coach coach-receive">
   <span class="training-kicker">FINDR / SHARED PRACTICE</span><h1>Open a shared trainer</h1>
   <p>Save the .findr.json attachment from the person who sent it. Choose that file here to preview the trainer before saving it.</p>
   ${row(btn('open','Choose trainer file',true))}${picker}
   <p>No login or upload. The file is read on this device; opening this link does not import anything.</p>
   ${status}${handoffBox()}${saved.length?`<h2>Trainers on this device</h2>${savedCards()}`:''}</section>`;
  return `<details class="training-continue coach coach-library"${saved.length||message||storageError?' open':''}><summary>My trainers <small>Create a practice run or open a file</small></summary><p>Write a question, record the panel keys and share a practice run.</p>
  ${row(btn('new','Create course',true)+btn('open','Open trainer file')+(courses.some(c=>c.id==='cast-zfp')?btn('example','Use example course'):''))}${picker}
  ${status}${handoffBox()}${storageError?'<p>Saved trainers can’t be read. You can still practise or download a copy.</p>':''}
  ${savedCards()}</details>`;
 }
 function view(){
  const back=btn('home','All courses');
  const heading=`<div class="coach">${row(back+'<span class="training-kicker">'+(directPractice?'QUICK PRACTICE · NO SCORE':starter?'GUIDED START · NO SCORE':'FINDR / PRACTICE')+'</span>')}<p role="status" data-coach-share-status>${busy?'Preparing demo…':esc(message)}</p>${handoffBox()}`;
  let body='';
  if(page==='start-error'){
   body='<h1>Couldn’t open the practice panel</h1><p>Return to Training and try again after FINDR has finished preparing offline files.</p>';
  }else if(page==='edit'||page==='review'){
   const review=page==='review';
   body=`${review?'<h1>'+esc(draft.title)+'</h1>':field('title','Course title',draft.title,90,'First visit • Reception')}
   <p>${review?'Shared practice · Check the questions before saving to this device.':'Use made-up details only. Every press and hint goes in the shared file. Never include real codes or customer details.'}</p>
   ${draft.questions.map((item,i)=>`<article><strong>${i+1}. ${esc(item.prompt)}</strong><p>${item.steps.length?esc(courses.find(c=>c.id===item.course)?.model)+' · '+item.steps.length+' presses':'Self-check'}</p>
   ${review?'':row(btn('change','Edit question',false,i)+btn('drop','Remove',false,i))}</article>`).join('')}
   ${row((!review&&draft.questions.length<24?btn('add','Add question'):'')+(draft.questions.length?btn('save',review?'Save trainer':'Save course',true)+btn('preview','Practise')+btn('export','Download'):'') )}`;
  }else if(page==='question'){
   body=btn('cancel','Back to draft')+field('prompt','Question',q.prompt,400,'Can you find the second fault and show its location?')+
    row(btn('demo',q.course?'Remove demo':'Use demo',!q.course));
   if(q.course){
    body+=select('course','Panel',courses.map(c=>[c.id,c.manufacturer+' · '+c.model+' — '+c.title]),q.course)+
     select('task','Starting scenario',scenarios(current()).map(t=>[t.id,t.prompt]),q.task)+
     '<p>Choose a starting screen. Your own question replaces the original task.</p>'+
     row(btn('record',q.steps.length?'Review recording':'Record presses',true)+(q.steps.length?'<strong>'+q.steps.length+' presses recorded</strong>':''));
   }
   body+=field('answer',q.course?'Why it matters (optional)':'Answer and example',q.answer,600,'Two entries means two reports. Read the location on each one.')+btn('keep','Keep question',true);
  }else if(page==='record'){
   const last=q.steps.at(-1);
   body=`<h2>${esc(q.prompt)}</h2><p>Recording · ${step} / ${maxSteps} presses. Tap the demo keys in order. Only use fictional inputs.</p>
   ${last?field('hint','Hint before press '+step+' · '+labels.at(-1),last.hint,160,'What should they look for?'):'<p>After each press you can add a clue. FINDR also remembers which key to highlight.</p>'}
   ${row(btn('stop','Done recording',true)+btn('undo','Undo press')+btn('clear','Start again'))}
   <p>${labels.map(esc).join(' → ')}</p>`;
  }else if(page==='play'){
   const complete=step>0&&step>=q.steps.length;
   body=starter?`<h1 id="training-starter-title" tabindex="-1">${index===0?'Find a fault on the demo panel':'Read the result'}</h1><p>${esc(q.prompt)}</p>`:`<span class="training-kicker">QUESTION ${index+1} OF ${draft.questions.length} · ${esc(draft.title)}</span><h2>${esc(q.prompt)}</h2>`;
   if(complete)body+=`<strong>${q.steps.length?(starter?'You found the second fault.':helped?'Sequence complete with help':'Sequence complete without hints'):'Compare your answer'}</strong><p>${esc(q.answer)}</p>${row(btn('next',index+1===draft.questions.length?'Finish':'Next question',true)+btn('again','Try again'))}`;
   else if(!q.steps.length)body+='<p>Say your answer out loud, then check it.</p>'+btn('reveal','Show answer',true);
   else if(starter)body+=`<progress aria-label="Guided panel steps completed" value="${step}" max="${q.steps.length}"></progress><div class="training-hint" role="status"><strong>Step ${step+1} of ${q.steps.length} · ${esc(labels[step])}</strong><p>${esc(q.steps[step].hint)} Tap the highlighted control yourself.</p></div>${row(btn('show-starter-key','Go to highlighted key',true)+btn('again','Restart'))}`;
   else body+=`<progress value="${step}" max="${q.steps.length}"></progress>${row('<strong>Press '+(step+1)+' of '+q.steps.length+'</strong>'+btn('hint','Show hint')+btn('again','Restart'))}
    <div role="status">${tip?'<p class="training-hint">'+esc(q.steps[step].hint)+' <strong>Press '+esc(labels[step])+'</strong></p>':'Follow the recorded route. Ask for a clue whenever you need one.'}</div>`;
  }else if(page==='try-panel'){
   body=viewPrompt(directPractice?'Find the reception fault':'Try a different fault',directPractice?'A colleague needs the device address for Demo reception. Open that fault on the panel below, then read what it says.':'Open the fault details for Demo reception. Leave the workshop record behind this time.')+
     row(btn('try-hint','Show the next key')+btn('try-restart','Restart')+btn('try-skip','Skip this case'))+
     (challengeHint?`<p class="training-hint" role="status">Next: choose <strong>${esc(challengeHint.label)}</strong>.</p>`:'');
  }else if(page==='try-read'){
   body=viewPrompt('What does the reception record say?',challengeRead.prompt)+
    `<div class="training-context" aria-label="Fictional reception panel reading"><strong>Panel reading</strong>${challengeRead.contextLines.map(l=>`<p>${esc(l)}</p>`).join('')}</div>
    <div class="training-answer-options">${challengeRead.options.map((choice,i)=>btn('try-answer',esc(choice.text),false,i)).join('')}</div>`+
    row(btn('try-skip','Skip this case'));
  }else if(page==='try-done'){
   body=viewPrompt('You read a different fault','You found the reception record and matched its wording to the address. This was practice, not a course score.')+
    `<p>${esc(challengeRead.explanation)}</p><div class="coach-row"><a class="primary" href="#training/cast-zfp">Open the C-TEC course</a>${btn('try-restart','Try again')}${btn(directPractice?'starter':'preview',directPractice?'Try the guided start':'Replay guided start')}${taktisCaseLink}</div>`;
  }else if(page==='done'){
   const n=draft.questions.filter(item=>item.steps.length).length;
   body=starter?`<h1 id="training-starter-title" tabindex="-1">You’ve finished the guided start</h1><p>You found a fault, opened its details and read the location. This practice hasn’t changed your course score.</p><div class="coach-row">${starterChallenge()?btn('try-restart','Try a different fault',true):''}<a class="secondary" href="#training/cast-zfp">Open the C-TEC course</a>${btn('preview','Practise again')}${taktisCaseLink}</div>`:`<h1>Practice complete</h1><p>${n} ${n===1?'demo':'demos'} completed · ${assists} with hints · ${draft.questions.length-n} self-checks</p><p>Try explaining what changed on the display to a colleague.</p>${row(btn('preview','Practise again',true)+btn('return','Back to trainer'))}`;
  }
  return heading+body+'</div>'+(!busy&&task&&['record','play','try-panel'].includes(page)?board(task,state,{locked:page==='play'&&step===q.steps.length}):'');
 }
 function decorate(){
  if(!task||!['play','record','try-panel'].includes(page))return;
  const panel=app.querySelector('.training-panel');
  if(!panel)return;
  const key=page==='try-panel'?challengeHint?.key:page==='play'&&(tip||starter)?q.steps[step]?.key:null;
  const target=key?.startsWith('value:')?panel.querySelector('[data-training-select]'):[...panel.querySelectorAll('[data-training-key]')].find(el=>el.dataset.trainingKey===key);
  if(target){
   const details=target.closest('details');
   if(details)details.open=true;
   target.classList.add('coach-key');
   if(!starter||starterFocus){target.scrollIntoView({block:'nearest',inline:'center'});if(starter)target.focus({preventScroll:true});}
   starterFocus=false;
  }
 }
 function locate(item){
  const t=scenarios(courses.find(c=>c.id===item.course)||{lessons:[]}).find(t=>t.id===item.task&&t.simulator.id===item.panel);
  if(!t)throw Error('This demo needs another course version. Update FINDR and ask the author to check the recording.');
  return t;
 }
 async function check(d){
  for(const item of d.questions)if(item.steps.length){
   const t=locate(item);
   await prepareTrainingSimulators([t],fetcher);
   replay(t,item.steps);
  }
 }
 function begin(i){
  index=i;q=draft.questions[i];step=0;tip=false;helped=false;task=null;
  if(q.steps.length){task=locate(q);({state,labels}=replay(task,q.steps));state=createSimulation(task);}
  page='play';
 }
 function persist(next){
  if(storageError)throw Error('Storage unavailable. Use Download to keep this trainer.');
  try{localStorage.setItem(storageKey,JSON.stringify(next));saved=next;}
  catch{throw Error('Could not save on this device. Download the trainer to keep your work.');}
 }
 async function send(d,share,token){
  const filename=d.title.replace(/[^a-z0-9-]+/ig,'-')+'.findr.json';
  const file=new File([JSON.stringify(d)],filename,{type:'application/json'});
  if(share&&navigator.share&&navigator.canShare){
   const complete={title:d.title,text:'Save the attached .findr.json and choose it in FINDR. No login needed.',url:sharedTrainerUrl,files:[file]};
   const fileWithDirections={title:d.title,text:openingInstructions,files:[file]};
   try{
    const payload=navigator.canShare(complete)?complete:navigator.canShare({files:[file]})?fileWithDirections:null;
    if(payload){await navigator.share(payload);return;}
   }catch(e){if(e.name==='AbortError')return;}
  }
  if(token!==serial)return;
  downloadJSON(d,filename);
  handoff=true;
  message='Download started. Send the file with these opening instructions.';
 }
 async function copyDirections(){
  const field=app.querySelector('[data-coach-instructions]'),status=app.querySelector('[data-coach-share-status]');
  if(!field||!status)return;
  try{
   if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
   await navigator.clipboard.writeText(openingInstructions);
   status.textContent='Opening instructions copied.';
  }catch{
   field.focus();field.select();status.textContent='Copy the selected instructions and send them with the trainer file.';
  }
 }
 let origin='edit';
 async function action(a,i,file){
  if(busy)return;
  if(a==='copy-directions'){await copyDirections();return;}
  if(a==='show-starter-key'){starterFocus=true;decorate();return;}
  const token=serial;
  message='';
  try{
   if(a==='start-reception'){
    const item=starterChallenge();if(!item)return;
    directPractice=true;starter=true;origin='starter';busy=true;page='loading-starter';paint();
    await prepareTrainingSimulators([item.practical],fetcher);
    if(token!==serial)return;
    tryAgain();
   }
   if(a==='starter'&&canStart(courses)){
    directPractice=false;
    starter=true;origin='starter';editing=-1;busy=true;page='loading-starter';paint();
    draft=structuredClone(exampleCourse);await check(draft);if(token!==serial)return;
    assists=0;begin(0);
   }
   if(a==='open'){app.querySelector('#coach-file').click();return;}
   if(a==='home'){if((['edit','record','question'].includes(page)||(['play','done'].includes(page)&&origin==='edit'&&editing<0))&&!confirm('Leave without saving this draft?'))return;if(incoming){location.hash='#training';return;}reset();paint();app.querySelector('[data-coach=starter]')?.focus({preventScroll:true});return;}
   if(a==='try-restart'&&starter&&['done','try-panel','try-done'].includes(page))tryAgain();
   if(a==='try-skip'&&starter&&['try-panel','try-read'].includes(page)){if(directPractice){reset();paint();app.querySelector('[data-coach=start-reception]')?.focus();return;}page='done';task=null;challengeChoice=null;challengeHint=null;}
   if(a==='try-hint'&&starter&&page==='try-panel'){
    busy=true;
    const next=await findSimulationHint(task,state);
    if(token!==serial)return;
    challengeHint=next;starterFocus=!!next;
    if(!next)message='Look for the reception record in Faults, or restart this case.';
   }
   if(a==='try-answer'&&starter&&page==='try-read'){
    const choice=challengeRead.options[i];if(!choice)return;
    if(choice.id===challengeRead.correctOptionId){page='try-done';task=null;challengeChoice=null;}
    else{challengeChoice=i;message=challengeRead.wrongFeedback;}
   }
   if(a==='example'){starter=false;draft=structuredClone(exampleCourse);editing=-1;page='edit';}
   if(a==='new'){draft={format,title:'',questions:[]};editing=-1;page='edit';}
   if(a==='edit'){editing=i;draft=structuredClone(saved[i]);page='edit';}
   if(a==='remove'&&confirm('Delete this trainer from this device?'))persist(saved.filter((_,j)=>j!==i));
   if(a==='send'||a==='download'){handoff=false;await send(saved[i],a==='send',token);}
   if(a==='export'){handoff=false;await send(parseTrainer(draft),false,token);}
   if(a==='import'||a==='run'||a==='preview'||a==='save'){
    handoff=false;
    if(a==='import'&&file.size>512*1024)invalid();
    if(a!=='import'&&a!=='run'&&!draft.title.trim())throw Error('Give your course a title first.');
    busy=true;paint();
    const d=a==='import'?parseTrainer(JSON.parse(await file.text())):a==='run'?saved[i]:parseTrainer(draft);
    await check(d);
    if(token!==serial)return;
    if(a==='import'){draft=d;editing=-1;page='review';}
    else if(a==='save'){
     const next=saved.slice();
     if(editing<0)next.unshift(d);else next[editing]=d;
     persist(next);page='';message='Saved on this device. Practise it or share the file with a colleague.';
    }else{
     if(page!=='done'&&page!=='try-done')origin=page;
     if(a==='run'){editing=i;origin='edit';}
     draft=d;assists=0;begin(0);
    }
   }
   if(a==='return')page=origin;
   if(a==='drop')draft.questions.splice(i,1);
   if(a==='add'||a==='change'){
    index=a==='add'?draft.questions.length:i;
    q=structuredClone(draft.questions[index]||{prompt:'',answer:'',steps:[]});page='question';
   }
   if(a==='cancel')page='edit';
   if(a==='demo'||a==='course'||a==='task'){
    if(q.steps.length&&!confirm('Replace the recorded presses and hints?')){paint();return;}
    if(a==='demo'&&q.course)q={prompt:q.prompt,answer:q.answer,steps:[]};
    else{
     const c=a==='course'?courses.find(c=>c.id===i):a==='task'?current():courses[0];
     const t=a==='task'?scenarios(c).find(t=>t.id===i):scenarios(c)[0];
     Object.assign(q,{course:c.id,task:t.id,panel:t.simulator.id,steps:[]});
    }
   }
   if(a==='keep'||a==='record'){
    if(!q.prompt.trim())throw Error('Write your question first.');
    if(a==='record'){
     busy=true;paint();const t=locate(q);await prepareTrainingSimulators([t],fetcher);
     if(token!==serial)return;
     task=t;({state,labels}=replay(t,q.steps));step=q.steps.length;page='record';
    }else{
     if(q.course&&!q.steps.length)throw Error('Record at least one press or remove the demo.');
     if(!q.course&&!q.answer.trim())throw Error('Add an answer for the learner to compare.');
     draft.questions[index]=q;page='edit';
    }
   }
   if(a==='stop'){page='question';task=null;}
   if(a==='undo'||a==='clear'){
    if(a==='clear')q.steps=[];else q.steps.pop();
    ({state,labels}=replay(task,q.steps));step=q.steps.length;
   }
   if(a==='hint')tip=helped=true;
   if(a==='again')begin(index);
   if(a==='reveal')step=1;
   if(a==='next'){
    if(helped)assists++;
    if(index+1===draft.questions.length){page='done';task=null;}else begin(index+1);
   }
  }catch(e){if(page==='loading-starter'){directPractice=false;starter=false;page='start-error';}message=e instanceof SyntaxError?'This file is not valid JSON.':e.message;}
  finally{if(token===serial&&a!=='open'){busy=false;paint();
   if(!['hint','undo','clear','send','download','open','export','show-starter-key','try-hint','try-answer'].includes(a))app.querySelector('.coach')?.scrollIntoView({block:'start'});
   if(starter&&(['starter','start-reception','next','preview','try-restart','try-skip'].includes(a)||a==='try-answer'&&page==='try-done'))app.querySelector('#training-starter-title')?.focus({preventScroll:true});
   if(a==='try-answer'&&page==='try-read')app.querySelector('[data-coach="try-answer"][data-i="'+challengeChoice+'"]')?.focus({preventScroll:true});
  }}
 }
 function press(key){
  if(!task||busy||!['record','play','try-panel'].includes(page))return;
  message='';
  if(page==='try-panel'){
   const next=transitionSimulation(task,state,key);
   if(JSON.stringify(next)===JSON.stringify(state))return;
   state=next;challengeHint=null;starterFocus=false;
   if(checkSimulation(task,state)){
    page='try-read';paint();const h=app.querySelector('#training-starter-title');h?.focus({preventScroll:true});h?.scrollIntoView({block:'start'});
   }else{
    if(state.screen==='fault-detail')message='That’s the workshop record. Go back and look for Demo reception.';
    paint();const panel=app.querySelector('.training-panel');
    const keep=[...(panel?.querySelectorAll('[data-training-key]:not([disabled])')||[])].find(n=>n.dataset.trainingKey===key);
    (keep||panel)?.focus({preventScroll:true});
   }
   return;
  }
  if(page==='record'){
   if(step>=maxSteps)message='Recording full. Continue in another question.';
   else{
    const next=advance(task,state,key);
    state=next.state;labels.push(next.label);q.steps.push({key,hint:''});step++;
   }
  }else if(step<q.steps.length){
   if(key!==q.steps[step].key){message='Still on the same step. Try the highlighted key.';tip=helped=true;}
   else{state=advance(task,state,key).state;step++;tip=false;}
  }
  if(starter&&step<q.steps.length)starterFocus=true;
  paint();
  if(page==='play'&&step===q.steps.length){
   app.querySelector('.coach')?.scrollIntoView({block:'start'});
   if(starter)app.querySelector('[data-coach=next]')?.focus({preventScroll:true});
  }
 }
 app.addEventListener('input',e=>{
  const name=e.target.dataset.field;
  if(!e.target.closest('.coach'))return;
  if(name==='title')draft.title=e.target.value;
  if(name==='prompt'||name==='answer')q[name]=e.target.value;
  if(name==='hint')q.steps.at(-1).hint=e.target.value;
 });
 app.addEventListener('change',e=>{
  if(e.target.id==='coach-file'&&e.target.files[0])void action('import',0,e.target.files[0]);
  if(e.target.closest('.coach')&&e.target.dataset.pick)void action(e.target.dataset.pick,e.target.value);
 });
 app.addEventListener('click',e=>{
  const el=e.target.closest('[data-coach]');
  if(el&&!el.disabled)void action(el.dataset.coach,Number(el.dataset.i));
 });
 return {entry,view,reset,decorate,press,canStart,canTry:list=>!!starterChallenge(list),active:()=>!!page,keyboard:key=>task&&simulatorKey(task,key)};
}
