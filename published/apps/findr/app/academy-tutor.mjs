import {cuePanelLesson,cuePanelRecap,cuePanelReading,cuePanelTask} from './academy-panel-cues.mjs';
import {pointerOn,savePointer,tutorIcon} from './academy-pointer.mjs';
import {courseAccess,createAccessPractice,accessReadout} from './academy-access.mjs?findr_release=0.47.80';
import {canAsk,misses,hintDock,threshold} from './academy-practice.mjs';
import {tourButton} from './academy-photo.mjs';
import {caseFor} from './academy-cases.mjs';
import {bridgeFor} from './academy-bridges.mjs';
import {visitLaunch} from './academy-visit.mjs?findr_release=0.47.80';
import {storyFor} from './academy-stories.mjs';
import {createDemo,demoHint} from './academy-demo.mjs?findr_release=0.47.80';
import {createSimulation,checkSimulation,simulationView,transitionSimulation} from './training-simulator.mjs?findr_release=0.47.80';
import {tutorVoice as voice,voiceBar} from './academy-voice.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,text,main=false)=>`<button type="button" data-tutor="${id}" class="fa-btn ${main?'fa-main':''}">${text}</button>`;
const focusButton=focus=>btn('focus',focus?'Exit focus':'Focus');
const resource=(c,story)=>story.photo?`<figure class="at-photo"><button type="button" class="at-zoom" data-tutor="zoom" aria-label="Enlarge panel image"><b class="apt-plate"><img src="${esc(story.photo)}" alt="${esc(c.model)} training reference"></b><span>⊕ Enlarge</span></button><figcaption>${esc(story.focus)}</figcaption>${tourButton(story.photo,c.model,'Take a closer look')}</figure>`:'';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const labels=['Brief','Learn','Decide','Watch','Guided','Solo','Check','Recap'];
const join=(...p)=>p.filter(Boolean).join(' ');
function track(i,hasCase=true){
 return `<div class="fa-track fa-stages">${labels.map((label,j)=>!hasCase&&j===2?'':`<div ${i===j?'aria-current="step"':''}><i><span style="width:${i>=j?100:0}%"></span></i>${label}</div>`).join('')}</div>`;
}
export function lessonRecap(c,s){
 const lesson=[...c.lessons,c.finalCheck].find(l=>l?.id===s.lessonId);
 if(!lesson)return '';
 const story=storyFor(c,lesson),bridge=bridgeFor(c,lesson),scene=caseFor(c,lesson);
 const independent=s.queue.filter(item=>item.passed&&item.independent&&!item.review).length;
 const assisted=s.queue.filter(item=>item.passed&&!item.independent&&!item.review).length;
 const review=s.queue.filter(item=>item.review&&item.passed).length;
 const coaching=review?'You came back to '+(review===1?'a tricky task':review+' tricky tasks')+' and finished. Try the next job from memory.':
  assisted?'You used some help. On your next run, pause before the first key and picture where you want to finish.':
  independent?'You worked through this on your own. How would you explain the result to the next engineer?':'';
 const prompts=lesson.tasks.filter(t=>t.kind==='question'&&s.queue.some(i=>i.taskId===t.id&&i.attempts.some(a=>!a.correct||a.helpLevel)));
 return `<section class="at-recap">${s.mode==='lesson'?track(7,!!scene):''}<strong>Take this on your next visit</strong><p>${esc(story.takeaway)}</p>
 ${prompts.length?`<details><summary>Revisit ${prompts.length===1?'one tricky question':prompts.length+' tricky questions'}</summary>${prompts.map(t=>`<p><b>${esc(t.prompt)}</b><br>${esc(t.explanation)}</p>`).join('')}</details>`:''}
 ${coaching?`<p class="aj-reflect">${esc(coaching)}</p>`:''}
 ${bridge.next?`<p class="aj-bridge">${esc(bridge.next)}</p>`:''}
 ${voiceBar(join(story.takeaway,coaching,bridge.next))}${s.mode==='lesson'?visitLaunch(c,lesson):''}</section>`;
}

// The tutor uses a separate simulation. It cannot mark a pass or modify the
// assessed panel. Only exposure to a route is recorded by the course store.
export function createLessonTutor({app,paint,board,disabled,onHelp}){
 let picks=[],position=0,missed=0,showClue=false,access=null,reviewAccess=false;
 let focus=true,showHelp=false,ctx=null,demo=null,controller=null,taskKey='',mark='',panel=null,trace=[],pending=false,hint=null,notice='',stage='task';
 function dispose(){
  access=null;reviewAccess=false;
  controller?.abort();controller=null;demo?.destroy();demo=null;pending=false;hint=null;notice='';panel=null;trace=[];
 }
 let dismissPointer=()=>{};
 function point(){
  dismissPointer();dismissPointer=()=>{};
  if(stage==='task'){
   dismissPointer=cuePanelTask(app,voice);return;
  }
  const study=app.querySelector('[data-tutor-page]');
  if(!study||!pointerOn()||disabled())return;
  dismissPointer=cuePanelLesson(study,voice,{story:ctx.story,access,reviewAccess,task:ctx.task});
 }
 function leave(){dismissPointer();document.body.classList.remove('at-studying');app.querySelector('dialog.at-viewer')?.close();dispose();ctx=null;taskKey='';stage='task';voice.leave();}
 function remember(){
  try{localStorage.setItem(mark,JSON.stringify({key:taskKey,stage,missed,picks:picks.slice(-8),position:demo?.position??position,trace:trace.slice(0,140)}));}catch{}
 }
 function go(step,reset=true){
  if(step==='watch')position=0;
  if(step!=='guided')showClue=false;
  dispose();showHelp=false;stage=step;voice.stop();remember();paint();
  if(reset)top();
 }
 function top(){
  const el=app.querySelector('[data-tutor-page] h1,#training-task,.at-heading');
  if(el){el.tabIndex=-1;el.focus({preventScroll:true});}
  (app.querySelector('[data-tutor-page],.at-toolbar')||el)?.scrollIntoView({block:'start',behavior:'instant'});
 }
 function setup(c,session,task,attempt){
  const lesson=[...c.lessons,c.finalCheck].find(l=>l?.id===session.lessonId);
  const key=[c.id,session.lessonId,session.startedAt,session.index,task.id].join('|');
  const scene=session.mode==='lesson'&&lesson?caseFor(c,lesson):null;
  if(taskKey!==key){
   picks=[];position=0;missed=0;showClue=false;
   dispose();showHelp=false;taskKey=key;
   mark='findr.tutor.v1.'+c.id+'.'+session.lessonId;
   stage='task';
   if(lesson&&session.index===0&&session.phase==='task'&&!attempt.review&&!attempt.attempts.length&&!attempt.helpLevel&&
     (!attempt.simulatorState||task.kind!=='practical'||same(attempt.simulatorState,createSimulation(task))))stage='brief';
   let saved;
   try{saved=JSON.parse(localStorage.getItem(mark));}catch{}
   if(saved?.key===key&&lesson&&!attempt.passed&&session.phase==='task'){
    if(scene&&Array.isArray(saved.picks))picks=saved.picks.filter(i=>Number.isInteger(i)&&scene.options[i]).slice(-8);
    // Never restore a partial code. Re-open this rehearsal from its start.
    if(saved.stage==='access'&&session.mode==='lesson'&&courseAccess(c))stage='access';
    else if(['task','brief','learn'].includes(saved.stage)||(scene&&saved.stage==='case'))stage=saved.stage;
    else if(session.mode==='lesson'&&task.kind==='practical'&&attempt.helpLevel>=2&&['watch','guided'].includes(saved.stage)){
     stage=saved.stage;position=saved.position|0;missed=misses(saved.missed);
     if(Array.isArray(saved.trace))trace=saved.trace.filter(k=>typeof k==='string').slice(0,140);
    }
   }
  }
  if(attempt.passed||!lesson||session.phase==='feedback')stage='task';
  ctx={c,session,task,attempt,lesson,scene,bridge:lesson?bridgeFor(c,lesson):{},story:lesson?storyFor(c,lesson):null};
 }
 function initial(){return structuredClone(ctx.attempt.simulatorState||createSimulation(ctx.task));}
 function startDemo(){
  if(controller||disabled())return;
  controller=new AbortController();const {signal}=controller;
  pending=true;
  const redraw=()=>{if(!signal.aborted&&stage==='watch'){remember();paint();}};
  createDemo(ctx.task,{signal,state:initial(),startAt:position,redraw,busy:()=>voice.busy||document.hidden,speaking:()=>voice.speaking,speed:()=>voice.speed,narrated:()=>voice.on})
   .then(result=>{if(signal.aborted){result?.destroy();return;}demo=result;})
   .catch(()=>{}).finally(()=>{if(!signal.aborted){pending=false;redraw();}});
 }
 async function nextHint(){
  controller?.abort();controller=new AbortController();
  const {signal}=controller;
  pending=true;hint=null;
  try{
   const result=await demoHint(ctx.task,panel,{signal});
   if(!signal.aborted)hint=result;
  }catch{}finally{if(!signal.aborted){pending=false;paint();}}
 }
 function guided(){
  const {task}=ctx;
  if(!panel){
   panel=initial();
   try{for(const key of trace)panel=transitionSimulation(task,panel,key);}
   catch{panel=initial();trace=[];}
   if(!checkSimulation(task,panel))queueMicrotask(()=>{if(panel&&stage==='guided'&&!pending)void nextHint();});
  }
  const done=checkSimulation(task,panel);
  const line=done?join('That’s it.',task.explanation):join(showClue?task.hint:'',notice,hint?(hint.prompt||`Next, choose “${hint.label}”.`):pending||!controller?'':'Try going back one step, or restart the example.');
  const buttons=done?btn('task','Try it on my own →',true):
    btn('undo','‹ Undo')+btn('restart','Start again')+btn('watch','Watch again')+btn('read','Read panel');
  return [pending?'':line,`<div class="at-coach ${done?'at-good':''}" role="status"><strong>${done?'✓ You found it':esc(task.prompt)}</strong>
   <p>${esc(line||'Finding the next control…')}</p>${done?'<small>Your turn starts from the original display. Try the sequence again without the highlights.</small>':''}
   <div class="at-actions">${buttons}</div></div>${board(task,panel,{locked:done})}${!done&&missed>=threshold?hintDock(btn('clue','Hint')):''}`];
 }
 function present(c,session,task,attempt){
  setup(c,session,task,attempt);
  if(stage==='task')return '';
  const {story:t,lesson,scene,bridge}=ctx,final=session.mode==='final',hasDemo=!final&&task.kind==='practical'&&!attempt.review;
  const entry=session.mode==='lesson'&&courseAccess(c);
  let body='',speech='',n=0;
  if(stage==='access'&&entry){
   n=1;
   access??=createAccessPractice(c);
   // Wait for a deliberate read-back so even short routes don't cut off the
   // instruction. A review never advances or saves the assessed session.
   speech=reviewAccess?entry.after:entry.before;
   const buttons=reviewAccess?btn('access','Try again')+btn('learn','Continue lesson →',true):
    (access.step?btn('access-undo','‹ Undo')+btn('access','Start again'):'')+
    (access.done?btn('access-check','Check my display →',true):btn('learn','Skip practice'));
   body=`<div class="at-coach ${reviewAccess?'at-good':''}">
    <span class="fa-kicker">Guided practice · Unscored</span><strong>${esc(entry.title)}</strong>
    <p>${esc(speech)}</p></div>${access.html()}
    <div class="at-actions">${buttons}</div><small class="at-fine">Use the fictional practice card only. The lesson starts with its own panel settings.</small>`;
  }else if(stage==='watch'){
   n=3;startDemo();
   speech=demo?.narration||(pending?'':task.guide.join('. '));
   body=`<div class="at-coach"><strong>${esc(task.prompt)}</strong></div>${demo?.html()||(pending?'<p role="status">Preparing your demonstration…</p>':`<ol>${task.guide.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>`)}
    <div class="at-actions">${btn('learn','‹ Lesson')}${btn('guided','Try it together →',true)}</div>`;
  }else if(stage==='guided'){
   n=4;[speech,body]=guided();
  }else if(stage==='case'&&scene){
   n=2;
   const selected=picks.at(-1),option=scene.options[selected],solved=selected===scene.correct;
   const response=option?join(option.feedback,solved?scene.takeaway:'Which other card fits the brief?'):'';
   speech=response||join(scene.site+'.',scene.brief,scene.question,...scene.options.map((o,i)=>'Card '+(i+1)+'. '+o.label+'. '+o.detail+'.'));
   body=`<div class="aj-case">
    <span class="fa-kicker">${esc(scene.site)} · Practice call</span>
    <p>${esc(scene.brief)}</p><h1>${esc(scene.question)}</h1>
    <div class="aj-options">${scene.options.map((opt,i)=>`<button type="button" data-tutor="card-${i}" aria-pressed="${i===selected}" class="${picks.includes(i)?i===scene.correct?'aj-right':'aj-miss':''}" ${disabled()||solved?'disabled':''}><i aria-hidden="true">${i===selected?(solved?'✓':'?'):i+1}</i><span><b>${esc(opt.label)}</b><small>${esc(opt.detail)}</small></span></button>`).join('')}</div>
    <div class="aj-tip ${solved?'aj-correct':''}" role="status">${option?`<strong>${solved?'✓ That fits.':'Look again.'}</strong> <span class="aj-response">${esc(option.feedback)}</span>${solved?`<p>${esc(scene.takeaway)}</p>`:''}`:''}</div></div>
    <div class="at-actions">${btn('learn','‹ Lesson')}${solved?btn('reset-case','Try again'):''}${hasDemo?btn('watch',solved?'Show me on the panel →':'Skip to demo →',solved):btn('task','Your turn →',true)}</div>
    ${hasDemo?'<small class="at-fine">This decision is unscored. Watching the panel demo counts as help on the next task.</small>':''}`;
  }else{
   const brief=stage==='brief';n=brief?0:1;
   const title=brief?t.title:'What to look for',copy=brief?t.brief:t.explain;
   const last=brief?t.focus:t.example;
   speech=join(brief?bridge.intro:'',title+'.',copy,last);
   const first=entry&&lesson.id===c.lessons[0].id;
   const buttons=brief?(entry?btn('access','Practise access',first):'')+btn('learn','Talk me through it →',!first):
    btn('brief','‹ Back')+(hasDemo?btn('watch',scene?'Go to demo':'Show me →',!scene):btn('task',final?'Begin the check →':'Your turn →',true))+(scene?btn('case','Take the call →',true):'');
   body=`<div class="at-slide"><div class="fa-teaching fa-copy"><span class="fa-kicker">${brief?'Your brief':final?'Before you start':'Tutor notes'}</span>
     <h1>${esc(title)}</h1>${brief&&bridge.intro?`<p class="aj-bridge">${esc(bridge.intro)}</p>`:''}<p>${esc(copy)}</p></div>
     ${brief?resource(c,t):`<div class="at-example"><span class="fa-kicker">${final?'Think it through':'Worked example'}</span><p>${esc(t.example)}</p><strong>${esc(t.takeaway)}</strong></div>`}</div>
     <div class="at-actions">${buttons}</div>${!brief&&hasDemo?'<small class="at-fine">Watching this route marks just this task as helped. Choose “Go straight to task” to try it independently.</small>':''}`;
   if(!brief)speech=join(speech,t.takeaway);
  }
  return `<section class="fa-academy at-lesson" data-tutor-page="${stage}"><nav class="at-nav"><a href="#training/${esc(c.id)}">‹ Course</a><span class="fa-kicker">${esc(c.model)}</span>${focusButton(focus)}</nav>
   ${final?'<p class="fa-kicker">Final check · independent practice</p>':track(n,!!scene)}
   <div class="at-heading">${!final?'<button type="button" class="fa-tutor-toggle" data-tutor="pointer" aria-pressed="'+pointerOn()+'" aria-label="Tutor pointer">'+tutorIcon+'</button>':''}${esc(lesson.title)}</div>${voiceBar(speech)}
   ${body}<footer class="at-nav"><small>Fictional site · Practice only</small>${btn('task','Go straight to task')}</footer></section>`;
 }
 function toolbar(session,task,attempt,feedback,helpText){
  const {c,lesson}=ctx,passed=attempt.passed,wrong=task.answerFeedback?.[attempt.attempts.at(-1)?.answer]||task.wrongFeedback;
  
  const speech=task.kind==='practical'&&showHelp&&attempt.helpLevel&&!attempt.passed&&canAsk(task,attempt)?join(helpText||task.hint):feedback?join(feedback.correct?(attempt.attempts.length>1?'You’ve got it this time.':task.kind==='practical'?'There it is.':'Exactly.'):(task.kind==='practical'?'Let’s check where you are.':'Let’s look at the evidence again.'),feedback.correct?task.explanation:wrong)
   :join(task.prompt,task.kind==='question'?task.options.map(x=>x.text).join('. '):'',attempt.helpLevel&&showHelp?(helpText||task.hint):'');
  return `<section class="at-toolbar"><div class="at-nav"><a class="training-back" href="#training/${esc(c.id)}">‹ ${esc(c.model)}</a>
    ${focusButton(focus)}</div>
    ${lesson&&session.mode==='lesson'?track(task.kind==='practical'?5:6,!!ctx.scene):''}
    ${voiceBar(speech)}</section>`;
 }
 function support(){
  if(!ctx)return '';
  const {lesson,session,attempt,task}=ctx;
  const canDemo=showHelp&&canAsk(task,attempt)&&lesson&&session.mode==='lesson'&&!attempt.passed&&!session.feedback&&!attempt.review&&task.kind==='practical';
  if(!canDemo&&task.kind!=='practical'&&!lesson)return '';
  return `<div class="at-links">${canDemo?btn('watch','Watch')+btn('guided','Guide me'):''}
   ${task.kind==='practical'?btn('read','Read panel'):''}${lesson&&!session.feedback&&(task.kind!=='practical'||canDemo||attempt.passed)?btn('brief','Lesson'):''}
   ${canDemo&&!attempt.helpLevel?'<small>Watch and Guide me count as help for this task.</small>':''}</div>`;
 }
 async function action(cmd){
  if(!ctx||disabled())return;
  if(cmd==='access'&&ctx.session.mode==='lesson'&&courseAccess(ctx.c)&&['brief','access'].includes(stage)){
   go('access');return;
  }
  if(stage==='access'&&access){
   if(cmd==='access-check'&&access.done){
    reviewAccess=true;paint();top();
    app.querySelector('.at-readout')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    return;
   }
   if(cmd==='access-undo'&&!reviewAccess){access.undo();paint();return;}
  }
  if(stage==='case'&&ctx.scene){
   if(cmd==='reset-case'){picks=[];go('case');return;}
   if(/^card-\d+$/.test(cmd)){
    const index=Number(cmd.slice(5));
    if(!ctx.scene.options[index]||picks.at(-1)===ctx.scene.correct)return;
    picks.push(index);remember();paint();
    const tip=app.querySelector('.aj-case .aj-tip');
    if(tip){tip.tabIndex=-1;tip.focus({preventScroll:true});tip.scrollIntoView({block:'nearest',behavior:'instant'});}
    return;
   }
  }
  if(cmd==='case'&&!ctx.scene)return;
  if(cmd==='focus'){focus=!focus;paint();top();return;}
  if(cmd==='zoom'){
   const image=app.querySelector('.at-photo img');if(!image)return;
   const dialog=document.createElement('dialog');dialog.className='at-viewer';
   dialog.setAttribute('aria-label',image.alt);
   dialog.innerHTML='<button type="button">Close ✕</button><div></div>';
   dialog.querySelector('div').append(image.cloneNode());
   dialog.addEventListener('close',()=>dialog.remove());
   dialog.querySelector('button').onclick=()=>dialog.close();
   app.querySelector('.at-photo').append(dialog);dialog.showModal();return;
  }
  if(cmd==='read'){
   const snapshot=panel||ctx.attempt.simulatorState||createSimulation(ctx.task),v=simulationView(ctx.task,snapshot);
   if(voice.available()){
    const lines=[...new Set([v.title,...v.lines,v.current].filter(Boolean))];
    dismissPointer();voice.speak(lines.join('. '),true);
    dismissPointer=cuePanelReading(app.querySelector('.training-panel'),voice,lines);
   }
   else voice.open();
   return;
  }
  if(cmd==='clue'&&stage==='guided'&&missed>=threshold){
   showClue=true;notice='';paint();top();return;
  }
  if(cmd==='undo'||cmd==='restart'){
   if(stage!=='guided')return;
   if(cmd==='undo')trace.pop();else trace=[];
   showClue=false;
   panel=null;controller?.abort();controller=null;pending=false;hint=null;notice='';remember();paint();return;
  }
  if(stage==='task'&&ctx.task.kind==='practical'&&!canAsk(ctx.task,ctx.attempt)&&['brief','learn','case','watch','guided'].includes(cmd))return;
  if(cmd==='watch'||cmd==='guided'){
   if(ctx.session.mode!=='lesson'||ctx.task.kind!=='practical'||ctx.attempt.passed||ctx.session.phase!=='task')return;
   const key=taskKey;
   if(ctx.attempt.helpLevel<2)await onHelp();
   if(key!==taskKey||disabled()||ctx.attempt.helpLevel<2)return;
  }
  if(['task','brief','learn','case','watch','guided'].includes(cmd))go(cmd);
 }
 function press(key){
  if(stage==='access'){
   if(!disabled()&&access?.press(key)){
    paint();
    const el=app.querySelector(access.done?'[data-tutor="access-check"]':'.at-hint-key');
    el?.focus({preventScroll:true});
    el?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   }
   return;
  }
  if(stage!=='guided'||!panel||disabled()||checkSimulation(ctx.task,panel))return;
  const next=transitionSimulation(ctx.task,panel,key);
  showClue=false;
  if(same(next,panel)){missed=misses(missed+1);remember();notice='The display hasn’t changed. Check the highlighted control.';paint();return;}
  if(hint&&hint.key!==key&&!checkSimulation(ctx.task,next))missed=misses(missed+1);
  const before=simulationView(ctx.task,panel),after=simulationView(ctx.task,next);
  const change=after.title!==before.title?after.title:after.current!==before.current?after.current:'';
  notice=hint&&hint.key!==key?'You’ve taken a different route. Look at the new display.':change&&change.length<52?'Now you can see “'+change+'”.':'';
  panel=next;trace.push(key);remember();
  if(checkSimulation(ctx.task,panel)){controller?.abort();hint=null;pending=false;paint();top();}
  else{void nextHint();paint();}
 }
 function click(event){
  if(ctx?.session.mode==='lesson'&&event.target.closest('.at-lesson [data-voice],.at-toolbar [data-voice]'))point();
  if(ctx&&canAsk(ctx.task,ctx.attempt)&&event.target.closest('[data-training-action=hint],[data-training-action=guide],[data-training-action=solution]'))showHelp=true;
  const target=event.target.closest('[data-demo],[data-tutor]');
  if(!target||!ctx||target.disabled)return;
  event.preventDefault();
  if(target.dataset.tutor==='pointer'){
   savePointer(!pointerOn());
   target.setAttribute('aria-pressed',String(pointerOn()));point();return;
  }
  if(target.dataset.demo){if(demo){demo.act(target.dataset.demo);remember();paint();}return;}
  void action(target.dataset.tutor);
 }
 app.addEventListener('click',click);
 function afterPaint(){
  dismissPointer();dismissPointer=()=>{};
  const study=app.querySelector('[data-tutor-page],.at-toolbar');
  document.body.classList.toggle('at-studying',!!study&&focus);
  if(disabled())return;
  if(stage==='access'&&access?.next){
   const el=app.querySelector('[data-tutor-page="access"] [data-training-key]:not(:disabled)');
   if(el)el.classList.add('coach-key','at-hint-key');
  }else if(stage==='access'&&reviewAccess&&study){
   accessReadout(study)?.classList.add('at-readout','at-hint-key');
  }
  if(stage==='guided'&&hint&&!showClue){
   const el=[...app.querySelectorAll('[data-training-key]:not([disabled])')].find(e=>e.dataset.trainingKey===hint.key)||
    [...app.querySelectorAll('[data-training-select]:not([disabled])')].find(e=>e.dataset.trainingSelect&&hint.key.startsWith(e.dataset.trainingSelect));
   if(el){const d=el.closest('details');if(d)d.open=true;el.classList.add('coach-key');}
  }
  voice.activate(app);
  const recap=app.querySelector('.at-recap');
  if(recap)dismissPointer=cuePanelRecap(recap,voice);
  else if(ctx?.session.mode==='lesson')point();
 }
 return {present,toolbar,support,leave,afterPaint,press,get showHelp(){return showHelp;},get active(){return stage!=='task';}};
}
