import {storyFor} from './academy-stories.mjs';
import {createDemo,demoHint} from './academy-demo.mjs';
import {createSimulation,checkSimulation,simulationView,transitionSimulation} from './training-simulator.mjs';
import {tutorVoice as voice,voiceBar} from './academy-voice.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,text,main=false)=>`<button type="button" data-tutor="${id}" class="fa-btn ${main?'fa-main':''}">${text}</button>`;
const focusButton=focus=>btn('focus',focus?'Exit focus':'Focus');
const resource=(c,story)=>story.photo?`<figure class="at-photo"><button type="button" class="at-zoom" data-tutor="zoom" aria-label="Enlarge panel image"><img src="${esc(story.photo)}" alt="${esc(c.model)} training reference"><span>⊕ Enlarge</span></button><figcaption>${esc(story.focus)}</figcaption></figure>`:'';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const labels=['Brief','Learn','Watch','Together','Your turn','Check','Recap'];
const join=(...p)=>p.filter(Boolean).join(' ');
function track(i){
 return `<div class="fa-track fa-stages">${labels.map((label,j)=>`<div ${i===j?'aria-current="step"':''}><i><span style="width:${i>=j?100:0}%"></span></i>${label}</div>`).join('')}</div>`;
}
export function lessonRecap(c,s){
 const lesson=[...c.lessons,c.finalCheck].find(l=>l?.id===s.lessonId);
 if(!lesson)return '';
 const story=storyFor(c,lesson);
 const prompts=lesson.tasks.filter(t=>t.kind==='question'&&s.queue.some(i=>i.taskId===t.id&&i.attempts.some(a=>!a.correct||a.helpLevel)));
 return `<section class="at-recap">${s.mode==='lesson'?track(6):''}<strong>Take this on your next visit</strong><p>${esc(story.takeaway)}</p>
 ${prompts.length?`<details><summary>Revisit ${prompts.length===1?'one tricky question':prompts.length+' tricky questions'}</summary>${prompts.map(t=>`<p><b>${esc(t.prompt)}</b><br>${esc(t.explanation)}</p>`).join('')}</details>`:''}
 ${voiceBar(join('Lesson complete.',story.takeaway))}</section>`;
}

// The tutor uses a separate simulation. It cannot mark a pass or modify the
// assessed panel. Only exposure to a route is recorded by the course store.
export function createLessonTutor({app,paint,board,disabled,onHelp}){
 let focus=true,showHelp=false,ctx=null,demo=null,controller=null,taskKey='',mark='',panel=null,trace=[],pending=false,hint=null,notice='',stage='task';
 function dispose(){
  controller?.abort();controller=null;demo?.destroy();demo=null;pending=false;hint=null;notice='';panel=null;trace=[];
 }
 function leave(){document.body.classList.remove('at-studying');app.querySelector('dialog.at-viewer')?.close();dispose();ctx=null;taskKey='';stage='task';voice.leave();}
 function remember(){
  try{localStorage.setItem(mark,JSON.stringify({key:taskKey,stage,trace:trace.slice(0,140)}));}catch{}
 }
 function go(step,reset=true){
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
  if(taskKey!==key){
   dispose();showHelp=false;taskKey=key;
   mark='findr.tutor.v1.'+c.id+'.'+session.lessonId;
   stage='task';
   if(lesson&&session.index===0&&session.phase==='task'&&!attempt.review&&!attempt.attempts.length&&!attempt.helpLevel&&
     (!attempt.simulatorState||task.kind!=='practical'||same(attempt.simulatorState,createSimulation(task))))stage='brief';
   let saved;
   try{saved=JSON.parse(localStorage.getItem(mark));}catch{}
   if(saved?.key===key&&lesson&&!attempt.passed&&session.phase==='task'){
    if(['task','brief','learn'].includes(saved.stage))stage=saved.stage;
    else if(session.mode==='lesson'&&task.kind==='practical'&&attempt.helpLevel>=2&&['watch','guided'].includes(saved.stage)){
     stage=saved.stage;
     if(Array.isArray(saved.trace))trace=saved.trace.filter(k=>typeof k==='string').slice(0,140);
    }
   }
  }
  if(attempt.passed||!lesson||session.phase==='feedback')stage='task';
  ctx={c,session,task,attempt,lesson,story:lesson?storyFor(c,lesson):null};
 }
 function initial(){return structuredClone(ctx.attempt.simulatorState||createSimulation(ctx.task));}
 function startDemo(){
  if(controller||disabled())return;
  controller=new AbortController();const {signal}=controller;
  pending=true;
  const redraw=()=>{if(!signal.aborted&&stage==='watch')paint();};
  createDemo(ctx.task,{signal,state:initial(),redraw,busy:()=>voice.busy||document.hidden,speed:()=>voice.speed})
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
  const line=done?join('That’s it.',task.explanation):join(notice,hint?`Next, choose “${hint.label}”.`:pending||!controller?'':'Try going back one step, or restart the example.');
  const buttons=done?btn('task','Try it on my own →',true):
    btn('undo','‹ Undo')+btn('restart','Start again')+btn('watch','Watch again')+btn('read','Read panel');
  return [line,`<div class="at-coach ${done?'at-good':''}" role="status"><strong>${done?'✓ You found it':esc(task.prompt)}</strong>
   <p>${esc(line||'Finding the next control…')}</p>${done?'<small>Your turn starts from the original display. Try the sequence again without the highlights.</small>':''}
   <div class="at-actions">${buttons}</div></div>${board(task,panel,{locked:done})}`];
 }
 function present(c,session,task,attempt){
  setup(c,session,task,attempt);
  if(stage==='task')return '';
  const {story:t,lesson}=ctx,final=session.mode==='final',hasDemo=!final&&task.kind==='practical'&&!attempt.review;
  let body='',speech='',n=0;
  if(stage==='watch'){
   n=2;startDemo();
   speech=demo?.narration||(pending?'':task.guide.join('. '));
   body=`<div class="at-coach"><strong>${esc(task.prompt)}</strong></div>${demo?.html()||(pending?'<p role="status">Preparing your demonstration…</p>':`<ol>${task.guide.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>`)}
    <div class="at-actions">${btn('learn','‹ Lesson')}${btn('guided','Try it together →',true)}</div>`;
  }else if(stage==='guided'){
   n=3;[speech,body]=guided();
  }else{
   const brief=stage==='brief';n=brief?0:1;
   const title=brief?t.title:'What to look for',copy=brief?t.brief:t.explain;
   const last=brief?t.focus:t.example;
   speech=join(title+'.',copy,last);
   const buttons=brief?btn('learn','Talk me through it →',true):
    btn('brief','‹ Back')+(hasDemo?btn('watch','Show me →',true):btn('task',final?'Begin the check →':'Your turn →',true));
   body=`<div class="at-slide"><div class="fa-teaching fa-copy"><span class="fa-kicker">${brief?'Your brief':final?'Before you start':'Tutor notes'}</span>
     <h1>${esc(title)}</h1><p>${esc(copy)}</p></div>
     ${brief?resource(c,t):`<div class="at-example"><span class="fa-kicker">${final?'Think it through':'Worked example'}</span><p>${esc(t.example)}</p><strong>${esc(t.takeaway)}</strong></div>`}</div>
     <div class="at-actions">${buttons}</div>${!brief&&hasDemo?'<small class="at-fine">Watching this route marks just this task as helped. Choose “Go straight to task” to try it independently.</small>':''}`;
   if(!brief)speech=join(speech,t.takeaway);
  }
  return `<section class="fa-academy at-lesson" data-tutor-page="${stage}"><nav class="at-nav"><a href="#training/${esc(c.id)}">‹ Course</a><span class="fa-kicker">${esc(c.model)}</span>${focusButton(focus)}</nav>
   ${final?'<p class="fa-kicker">Final check · independent practice</p>':track(n)}
   <div class="at-heading">${esc(lesson.title)}</div>${voiceBar(speech)}
   ${body}<footer class="at-nav"><small>Fictional site · Practice only</small>${btn('task','Go straight to task')}</footer></section>`;
 }
 function toolbar(session,task,attempt,feedback,helpText){
  const {c,lesson}=ctx,passed=attempt.passed,wrong=task.answerFeedback?.[attempt.attempts.at(-1)?.answer]||task.wrongFeedback;
  
  const speech=feedback?join(feedback.correct?'Well done.':'Have another look.',feedback.correct?task.explanation:wrong)
   :join(task.prompt,task.kind==='question'?task.options.map(x=>x.text).join('. '):'',attempt.helpLevel&&showHelp?(helpText||task.hint):'');
  return `<section class="at-toolbar"><div class="at-nav"><a class="training-back" href="#training/${esc(c.id)}">‹ ${esc(c.model)}</a>
    ${focusButton(focus)}</div>
    ${lesson&&session.mode==='lesson'?track(task.kind==='practical'?4:5):''}
    ${voiceBar(speech)}</section>`;
 }
 function support(){
  if(!ctx)return '';
  const {lesson,session,attempt,task}=ctx;
  const canDemo=lesson&&session.mode==='lesson'&&!attempt.passed&&!session.feedback&&!attempt.review&&task.kind==='practical';
  if(!canDemo&&task.kind!=='practical'&&!lesson)return '';
  return `<div class="at-links">${canDemo?btn('watch','Watch')+btn('guided','Guide me'):''}
   ${task.kind==='practical'?btn('read','Read panel'):''}${lesson&&!session.feedback?btn('brief','Lesson'):''}
   ${canDemo&&!attempt.helpLevel?'<small>Watch and Guide me count as help for this task.</small>':''}</div>`;
 }
 async function action(cmd){
  if(!ctx||disabled())return;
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
   if(voice.available())voice.speak([...new Set([v.title,...v.lines,v.current].filter(Boolean))].join('. '),true);
   else voice.open();
   return;
  }
  if(cmd==='undo'||cmd==='restart'){
   if(stage!=='guided')return;
   if(cmd==='undo')trace.pop();else trace=[];
   panel=null;controller?.abort();controller=null;pending=false;hint=null;notice='';remember();paint();return;
  }
  if(cmd==='watch'||cmd==='guided'){
   if(ctx.session.mode!=='lesson'||ctx.task.kind!=='practical'||ctx.attempt.passed||ctx.session.phase!=='task')return;
   const key=taskKey;
   if(ctx.attempt.helpLevel<2)await onHelp();
   if(key!==taskKey||disabled()||ctx.attempt.helpLevel<2)return;
  }
  if(['task','brief','learn','watch','guided'].includes(cmd))go(cmd);
 }
 function press(key){
  if(stage!=='guided'||!panel||disabled()||checkSimulation(ctx.task,panel))return;
  const next=transitionSimulation(ctx.task,panel,key);
  if(same(next,panel)){notice='The display hasn’t changed. Check the highlighted control.';paint();return;}
  notice=hint&&hint.key!==key?'You’ve taken a different route. Look at the new display.':'';
  panel=next;trace.push(key);remember();
  if(checkSimulation(ctx.task,panel)){controller?.abort();hint=null;pending=false;paint();top();}
  else{void nextHint();paint();}
 }
 function click(event){
  if(event.target.closest('[data-training-action=hint],[data-training-action=guide],[data-training-action=solution]'))showHelp=true;
  const target=event.target.closest('[data-demo],[data-tutor]');
  if(!target||!ctx||target.disabled)return;
  event.preventDefault();
  if(target.dataset.demo){if(demo){demo.act(target.dataset.demo);paint();}return;}
  void action(target.dataset.tutor);
 }
 app.addEventListener('click',click);
 function afterPaint(){
  const study=app.querySelector('[data-tutor-page],.at-toolbar');
  document.body.classList.toggle('at-studying',!!study&&focus);
  if(disabled())return;
  if(stage==='guided'&&hint){
   const el=[...app.querySelectorAll('[data-training-key]:not([disabled])')].find(e=>e.dataset.trainingKey===hint.key);
   if(el){const d=el.closest('details');if(d)d.open=true;el.classList.add('coach-key');el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}
  }
  voice.activate(app);
 }
 return {present,toolbar,support,leave,afterPaint,press,get showHelp(){return showHelp;},get active(){return stage!=='task';}};
}
