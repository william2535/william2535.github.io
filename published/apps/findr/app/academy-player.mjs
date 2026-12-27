import {assessmentCard} from './academy-achievement.mjs';
import {teachingCadence} from './academy-cadence.mjs';
import {teachPointer,pointerOn,savePointer,lessonStops,lessonTiming,tutorIcon as tutor} from './academy-pointer.mjs';
import {captureStudyScroll,restoreStudyScroll} from './academy-scroll.mjs';
import {panelRecordingId,recordingSlot} from './academy-recording-route.mjs';
import {tourButton} from './academy-photo.mjs';
import {skills,refresherMenu,refresherSummary,decisionAt,turnPage,predict,retryPrediction,renderPrediction,debrief,recovery,
 helpThreshold,hintReady,trackSetback,practiceHint,hintControl} from './academy-plus-studio.mjs';
import {createCurriculum} from './academy-engine.mjs';
import {currentTask,courseSummary,courseBadgeUnlockedAt,recordHelp} from './training-engine.mjs';
import {courseTaskXP,lockCourseOffer,courseOffer} from './training-ranks.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages={intro:'Brief',lesson:'Learn',watch:'Watch',guided:'Together',solo:'Your turn',check:'Check',recap:'Recap'};
const button=(cmd,label,kind='',disabled=false)=>`<button type="button" data-fa="${cmd}" class="fa-btn ${kind}" ${disabled?'disabled':''}>${label}</button>`;
const pad=n=>String(n).padStart(2,'0');
const medal=`<svg class="fa-medal" aria-hidden="true" viewBox="0 0 96 96"><path fill="#ff953b" d="M19 83l12-36 21 9-12 37-8-13zm58 0L65 47l-21 9 12 37 8-13z"/><circle cx="48" cy="38" r="34" fill="#ffda24"/><circle cx="48" cy="38" r="27" stroke="#fff6a6" stroke-width="3" fill="none"/><path d="m34 38 9 9 19-19" stroke="#171001" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
import {tutorVoice as voice} from './academy-voice.mjs';
import {holdButton} from './academy-hold.mjs';
export function mountAcademy({app,course,legacyId,modules,adapter,renderPanel,initial,save,deck,resume}){
 const model=createCurriculum(course,modules,adapter);
 const root=document.createElement('section');
 root.className='fa-academy';root.setAttribute('aria-label',course.title);
 root.setAttribute('data-recording-panel',panelRecordingId(course));
 root.innerHTML='<div class="fa-page"></div><div class="fa-storage" role="alert"></div>';
 app.replaceChildren(root);
 const page=root.firstElementChild;
 let p=structuredClone(initial),session=()=>model.session(p),lesson=()=>session()?.academy;
 let overview=!resume||!lesson(),focus=!overview,playing=false,timer=0,alive=true,previousCaption='',message='',spoken='',lcd='',reward='',audioInfo='',saving=0,problem='';
 let peek=false,compare=1,review=null,refresher=null;
 let hintOpen=false,displayUntil=0,entry=null,watchKey=0;
 let pointerEnabled=pointerOn(),clearPointer=()=>{},cue;
 function updatePointer(){
  clearPointer();
  clearPointer=pointerEnabled&&cue?teachPointer(page.querySelector('.vap-panel'),cue):()=>{};
 }
 function togglePointer(){
  pointerEnabled=!pointerEnabled;
  savePointer(pointerEnabled);
  const button=page.querySelector('[data-fa="pointer"]');if(button){button.setAttribute('aria-pressed',String(pointerEnabled));button.title=pointerEnabled?'Tutor pointer on':'Tutor pointer off';}
  updatePointer();
 }
 function resetView(){peek=false;compare=1;review=null;hintOpen=false;displayUntil=0;entry=null;watchKey=0;}
 function saveProgress(earned=false){
  const n=++saving;
  // No mutation of a snapshot after queuing. A failed compare-and-set never
  // replaces a second tab's progress.
  const snapshot=structuredClone(p);
  status('Saving…');
  save(snapshot,earned).then(()=>{
   if(!alive||n!==saving)return;
   savedThrough=n;problem='';root.lastElementChild.replaceChildren();status('Saved');
  },err=>{
   if(!alive||n!==saving)return;
   stop();problem=err.message||'Progress could not be saved.';
   root.lastElementChild.innerHTML=esc(problem)+' '+button('retry','Retry save')+' '+button('reload','Reopen saved');
   status('Unsaved');
  });
 }
 let savedThrough=0;
 function status(text){const el=page.querySelector('[data-fa-save]');if(el)el.textContent=text;}
 function stop(){clearTimeout(timer);playing=false;voice.stop();previousCaption='';}
 function store(earned=false){if(!refresher)saveProgress(earned);draw();}
 function top(){root.scrollTop=0;if(!focus)root.scrollIntoView({block:'start',behavior:'instant'});}
 function start(i){
  stop();resetView();message=reward='';overview=false;focus=true;
  const fresh=model.open(p,i);
  p=lockCourseOffer(p,fresh,course,deck);
  store();top();
 }
 function move(stage){
  const a=lesson();stop();resetView();message=reward='';a.stage=stage;
  if(stage==='watch'&&a.cursor===model.plans[a.i].guided.steps.length)a.cursor=0;
  store();top();
 }
 function refresh(i){
  if(!skills[i])return;
  stop();resetView();message=reward='';overview=false;focus=true;
  // Never open or write a real course session from a refresher.
  refresher={i,stage:'lesson',predicting:true,slide:0};
  draw();top();
 }
 function goHome(){
  refresher=null;
  stop();resetView();message=reward='';overview=true;focus=false;draw();top();
 }
 function index(){
  const summary=courseSummary(p,course),completed=summary.lessons.filter(l=>l.complete).length;
  const current=lesson(),unfinished=current&&session().phase!=='complete';
  const next=unfinished?current.i:Math.min(completed,modules.length-1);
  const badges=courseBadgeUnlockedAt(p,course)!==null;
  spoken=course.title+'. '+course.scope;
  return `<nav class="fa-tools"><a href="#training">‹ All courses</a>${button('narrator','♫ Narrator','fa-live')}</nav>
   <section class="fa-hero">
    <div><div class="fa-kicker">Gent · Engineer &amp; commissioning</div>
     <h1>Vigilon <em>Plus</em></h1>
     <p>Take the panel one job at a time. Watch me first, try it together, then take the lead on a new visit.</p>
     ${button('open-'+next,badges?'Revisit the assessment':(unfinished?'Resume':'Start')+' module '+(next+1)+' &nbsp; →','fa-main')}
     ${tourButton('./panels/gent-vigilon-plus.webp','Gent Vigilon Plus')}
    </div>
    <div class="fa-art">${badges?medal:'<img alt="Gent Vigilon Plus training panel" src="./panels/gent-vigilon-plus.webp">'}</div>
   </section>
   ${recordingSlot(panelRecordingId(course))}
   ${assessmentCard(p,course)}
   ${refresherMenu()}
   <div class="fa-line"><h2>${completed===modules.length?'Course complete':'Your learning plan'}</h2><b>${completed} / ${modules.length} modules</b></div>
   <div class="fa-track" aria-label="${summary.passed} of ${summary.required} objectives achieved">${summary.lessons.map(l=>`<i><span style="width:${100*l.passed/l.total}%"></span></i>`).join('')}</div>
   <div class="fa-list">${modules.map((m,i)=>{
    const l=summary.lessons[i],available=model.allowed(p,i);
    return `<button type="button" class="fa-row ${l.complete?'fa-passed':available?'fa-ready':''}" data-fa="open-${i}" ${available?'':'disabled'}>
     <span>${l.complete?'✓':pad(i+1)}</span><div><b>${esc(m.title)}</b><small>${esc(m.site)}</small></div>
     <strong>${l.complete?'Review':available?l.passed?l.passed+' / '+l.total+' ›':'Start ›':'<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3"/></svg>'}</strong></button>`;
   }).join('')}</div>
   <p class="fa-note">Complete each module to open the next one. Your place is saved on this device. Fictional exercises only. No real codes, equipment or commissioning sign-off.</p>
   ${p.courses[legacyId]?`<a class="fa-original" href="#training/${legacyId}/original">Open your previous walkthrough and history →</a>`:''}`;
 }
 const ref=m=>`<details class="fa-source"><summary>How this compares with a real panel</summary><p>${esc(m.source)}</p><p>These examples run locally. Always use the authorised site procedure and the instructions for the fitted model. The optional references below open online.</p>${adapter.sources.map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} →</a>`).join('')}</details>`;
 function tools(a){
  return `<nav class="fa-tools">${button('home','‹ Modules','fa-light')}<span class="fa-count">Module ${pad(a.i+1)} / ${pad(modules.length)}</span>
  ${holdButton}<div>${button('narrator','Narrator','fa-live')}${button('voice',voice.on?'Voice on':'Read aloud',voice.on?'fa-live':'fa-light')}
  <select data-fa-rate aria-label="Reading and demonstration speed">${[0.75,1,1.25,1.5].map(v=>`<option ${voice.speed===v?'selected':''} value="${v}">${v}×</option>`).join('')}</select>
  ${button('focus',focus?'Exit focus':'Focus','fa-light')}</div></nav>
  <div class="av-recording-slot" data-voice-dock data-reserved="${voice.on&&voice.recorded}"></div><small class="av-stable-status" data-av-status data-reserved="${voice.on}" data-recorded="${voice.recorded}" role="status"></small>${audioInfo?`<p class="fa-info" role="status">${esc(audioInfo)}</p>`:''}
  ${refresher?'<div class="ps-mode">Quick refresher · Ungraded</div>':`<div class="fa-track fa-stages">${Object.entries(stages).map(([id,label],i)=>`<div ${id===a.stage?'aria-current="step"':''}><i><span style="width:${i<=Object.keys(stages).indexOf(a.stage)?100:0}%"></span></i>${label}</div>`).join('')}</div>`}`;
 }
 function schedule(step){
  if(!playing)return;
  if(!step?.key){playing=false;return;}
  const fresh=step.caption!==previousCaption;previousCaption=step.caption;
  const gate=teachingCadence({text:step.caption,repeated:!fresh,minimum:step.key==='display-finish'?4000:900,speed:voice.speed,narrated:voice.on});let last=performance.now();
  const tick=()=>{
   if(!alive||!playing)return;
   const now=performance.now(),ready=gate({delta:now-last,busy:voice.busy,speaking:voice.speaking,hidden:document.hidden,voiceOn:voice.on});last=now;
   if(!ready){timer=setTimeout(tick,100);return;}
   cursor(1);
  };
  timer=setTimeout(tick,100);
 }
 function cursor(delta){
  const a=lesson(),plan=model.plans[a.i].guided,end=plan.steps.length;
  const next=watchKey+delta;
  if(next>=0&&next<adapter.access.watch(plan,a.cursor).length){
   watchKey=next;draw();return;
  }
  a.cursor=Math.min(end,Math.max(0,a.cursor+delta));
  watchKey=delta<0?adapter.access.watch(plan,a.cursor).length-1:0;
  if(a.cursor===end){playing=false;a.seen=true;}
  store();
 }
 function credit(answer){
  const a=lesson(),task=currentTask(p,course),l=session().lessonId;
  const xp=courseTaskXP(p,course,l,task.id,deck);
  p=model.assessTask(p,answer);
  const earned=!xp.earned&&courseTaskXP(p,course,l,task.id,deck).earned;
  reward=earned?'+'+xp.amount+' XP':'';
  return earned;
 }
 function actPanel(key){
  // A role is an internal replay result of confirming a practice code.
  // Physical controls cannot send it as a standalone command.
  if(key?.startsWith('practice-role:'))return;
  const a=lesson(),part=a.stage;
  if(refresher||peek||!['guided','solo'].includes(part))return;
  const plan=model.plans[a.i][part],trace=a[part],before=plan.assess(trace);
  if(before.done)return;
  hintOpen=false;
  // Practice digits are a local draft. Never save them or advance a checkpoint
  // until the shared simulator keypad has accepted a complete fictional code.
  if(entry){
   const response=adapter.access.press(entry,key);
   entry=response.gate;
   if(entry){
    if(entry.notice&&trackSetback(a,before,before,'rejected'))saveProgress();
    draw();return;
   }
   if(response.role&&response.role!==before.panel.role)key='practice-role:'+response.role;
   else if(key!=='demo-door'||before.panel.role==='al1'){draw();return;}
  }else if(adapter.access){
   entry=adapter.access.open(before.panel,key);
   if(entry){message='';draw();return;}
  }
  const after=plan.assess([...trace,key]),s=after.panel;
  if(adapter.signature(before.panel)===adapter.signature(s)){
   message=s.note||'That control hasn’t changed the panel. Check the prompt above the key.';
   if(trackSetback(a,before,after,'rejected'))store();else draw();
   return;
  }
  if(key!=='display-finish')trackSetback(a,before,after,'press');
  trace.push(key);message='';
  if(!after.done&&part==='guided'&&after.matched<0){
   const expected=plan.frames[plan.targets[after.group]],wanted=adapter.view(expected);
   const current=adapter.view(s);
   if(s.note)message=s.note;
   else if(s.screen===expected.screen&&s.field!==expected.field)message='Check the number on the job sheet. Del takes off the last digit.';
   else if(s.screen==='label-edit')message='Check the cursor and any text left from the old name. You can correct the draft before accepting it.';
   else if(s.screen==='setup'&&expected.screen==='test-eng')message='Set Up is for changes. We only want to check the lamps. Undo that key and read the Test/Eng prompt.';
   else if(s.screen==='control'&&expected.screen!=='control')message='Control is for changing the state of equipment. Check the visit brief before going further.';
   else if(s.screen==='history-report'&&expected.screen==='active-report')message='You’re in the log. An old record can still be here long after a problem has cleared.';
   else if(s.screen===expected.screen)message='The heading matches. Compare the selected record, numbers and lights with the brief.';
   else message='You’re looking at '+current.title+'. For this part we’re heading for '+wanted.title+'. Try Undo or go back to the last checkpoint.';
  }else if(s.note&&after.group===before.group)message=s.note;
  else if(part==='solo'&&before.group===after.group&&s.screen!==before.panel.screen&&s.screen==='home')message='You’re back at status. The job sheet still shows your outstanding check.';
  store();
 }
 function choose(n){
  const a=lesson(),m=modules[a.i],q=session().index-2;
  if(a.answer?.passed||!m.checks[q])return;
  const correct=m.checks[q].correct===n;
  const earned=credit(n);
  lesson().answer={q,n,passed:correct};
  store(earned);
 }
 function action(cmd){
  if(cmd==='pointer'){togglePointer();return;}
  const a=refresher||lesson();
  if(cmd==='retry'){saveProgress(true);return;}
  if(cmd==='reload'){location.reload();return;}
  if(cmd==='narrator'){voice.open(()=>{if(alive)draw();});return;}
  if(cmd==='home'){goHome();return;}
  if((overview||refresher)&&/^refresh-\d+$/.test(cmd)){refresh(Number(cmd.slice(8)));return;}
  if(!refresher&&cmd.startsWith('open-')){start(Number(cmd.slice(5)));return;}
  if(!a||overview)return;
  const m=modules[a.i],part=a.stage,plan=model.plans[a.i];
  if(cmd==='focus'){focus=!focus;draw();top();return;}
  if(cmd==='voice'||cmd==='read-panel'||cmd==='repeat'){
   audioInfo='';
   const available=cmd==='voice'?voice.toggle():voice.available();
   if(!available){audioInfo='Choose a voice to hear the tutor.';voice.open(()=>{if(alive)draw();});return;}
   if(cmd!=='voice'){voice.speak(cmd==='repeat'?spoken:lcd,true);return;}
   draw();return;
  }
  if(cmd==='forecast-0'||cmd==='forecast-1'){
   if(predict(a,m.lesson.length,Number(cmd.at(-1)))){compare=1;store();top();}
   return;
  }
  if(cmd==='predict-again'){
   if(retryPrediction(a,m.lesson.length)){compare=1;store();top();}
   return;
  }
  if(cmd==='compare-0'||cmd==='compare-1'){
   compare=Number(cmd.at(-1));draw(true);
   const el=page.querySelector('.fa-panel');
   if(el&&root.clientWidth<=820)el.scrollIntoView({block:'nearest',behavior:'instant'});
   return;
  }
  if(refresher){
   if(cmd==='refresh-next'&&part==='lesson'){
    const n=decisionAt(a,m.lesson.length);
    if(a.forecasts?.[n]?.last==null)return;
    if(n===0)a.slide=m.lesson.length-2;
    else a.stage='explain';
   }else if(cmd==='refresh-back'&&part==='lesson')a.slide=0;
   else if(cmd==='example'&&part==='explain')a.example=true;
   else return;
   compare=1;draw();top();return;
  }
  if(cmd==='learn'){a.slide=0;a.predicting=false;move('lesson');return;}
  if(cmd==='slide'&&part==='lesson'&&turnPage(a,m.lesson.length,1)){move('lesson');return;}
  if(cmd==='review-example-0'||cmd==='review-example-1'||cmd==='end-review'){
   if(part==='recap'){review=cmd==='end-review'?null:Number(cmd.at(-1));compare=1;draw();top();}
   return;
  }
  if(cmd==='peek'){
   if(part==='guided'){hintOpen=false;peek=!peek;draw();top();}
   return;
  }
  if(cmd==='hint'){
   if(!hintReady(a)||peek||plan[part].assess(a[part]).done)return;
   hintOpen=!hintOpen;
   if(!hintOpen){voice.stop();draw(true);return;}
   if(!session().queue[session().index].helpLevel){
    p=recordHelp(p,course,'hint');store();
   }else draw();
   return;
  }
  if(cmd==='back'){
   if(part==='lesson'&&turnPage(a,m.lesson.length,-1)){move('lesson');}
   else if(part==='watch'&&(a.cursor>0||watchKey>0)){playing=false;cursor(-1);}
   else if(part==='watch')move('lesson');
   else if(part==='lesson')move('intro');
   return;
  }
  if(cmd==='watch'){move('watch');return;}
  if(cmd==='play'){if(playing){stop();draw(true);}else{playing=true;draw();}return;}
  if(cmd==='replay'){stop();a.cursor=0;watchKey=0;playing=true;store();return;}
  if(cmd==='step'){playing=false;cursor(1);return;}
  if(cmd==='practice'){move(session().index===0?'guided':'solo');return;}
  if(cmd==='undo'||cmd==='anchor'){
   peek=false;hintOpen=false;
   if(entry){entry=null;draw();return;}
   const keys=a[part],before=plan[part].assess(keys);
   if(cmd==='undo')keys.pop();
   else keys.length=before.anchor;
   trackSetback(a,before,plan[part].assess(keys),'rewind');
   message='';store();return;
  }
  if(cmd==='submit'){
   if(!a.seen){move('watch');return;}
   stop();const earned=credit();
   lesson().stage=part==='guided'?'solo':'check';message='';store(earned);top();return;
  }
  if(cmd.startsWith('answer-')){choose(Number(cmd.slice(7)));return;}
  if(cmd==='continue'&&a.answer?.passed){
   delete a.answer;move(session().phase==='complete'?'recap':'check');return;
  }
 }
 function draw(silent=false){
  clearTimeout(timer);
  clearPointer();clearPointer=()=>{};cue=null;
  const a=refresher||lesson(),hadDetails=page.querySelector('.fa-source[open]');
  const keepScroll=!overview&&a&&root.dataset.stage===a.stage&&root.classList.contains('fa-focus')===focus?captureStudyScroll(root,{scroller:focus?root:null}):null;
  root.toggleAttribute('data-steady',!!keepScroll);
  root.classList.toggle('fa-focus',focus);document.body.classList.toggle('fa-studying',focus);
  root.classList.toggle('fa-index',overview);
  if(overview){
   root.classList.remove('ps-active');
   delete root.dataset.stage;root.removeAttribute("data-recording-unit");
   page.innerHTML=index();return;
  }
  const m=modules[a.i],plans=model.plans[a.i],stage=a.stage,demo=plans.guided;
  const practice=stage==='guided'||stage==='solo',independent=stage==='solo';
  let title='',body='',buttons='',extra='',hint='',area='',badge='',kicker=m.site,slide=m.lesson[a.slide];
  let panel=demo.initial,highlight='',caption='',result,autoKey,watchFrame;
  const forecast=stage==='lesson'&&a.predicting?decisionAt(a,m.lesson.length):stage==='recap'?review:null;
  let studioSpeech='',viewLabel='',helpHTML='',testHTML='';
  if(forecast!==null){
   const preview=renderPrediction(a.i,forecast,demo,adapter,a.forecasts?.[forecast],compare,stage==='recap');
   ({kicker,title,body,extra,panel,area}=preview);
   studioSpeech=preview.speech;
   viewLabel=preview.answered?preview.show?'After':'Before':'Watch closely';
   buttons=stage==='recap'?button('end-review','‹ Back to recap','fa-main'):
    button('back','‹ Back')+button('slide',preview.answered?'Next →':'Skip prediction',preview.answered?'fa-main':'fa-inline');
   if(refresher){
    kicker=skills[a.i].topic+' · '+(forecast+1)+' / 2';
    buttons=(forecast===0?button('home','‹ Modules'):button('refresh-back','‹ Previous'))+
     (preview.answered?button('refresh-next',forecast===0?'Next example →':'Your handover →','fa-main'):'');
   }
  }else if(stage==='explain'&&refresher){
   const summary=refresherSummary(a);
   kicker=skills[a.i].topic;title='Over to you';body=summary.feedback;
   panel=demo.frames.at(-1);
   extra=`<section class="ps-recall"><strong>Say it in your own words</strong><p>${esc(summary.prompt)}</p>
    ${a.example?`<div role="status"><strong>Here’s how I’d put it</strong><p>${esc(summary.example)}</p></div>`:button('example','Show me your example','fa-live')}</section>`;
   studioSpeech=a.example?'Here’s how I’d put it. '+summary.example:
    body+' Say it in your own words. '+summary.prompt;
   buttons=button('home','Modules')+button('refresh-'+a.i,'Try again')+
     (a.i+1<modules.length?button('refresh-'+(a.i+1),'Next skill →','fa-main'):'');
  }else if(stage==='intro'){
   title=m.title;body=skills[a.i].link+' '+m.intro;caption=m.objective;
   buttons=button('learn','Let’s begin &nbsp; →','fa-main');
  }else if(stage==='lesson'){
   kicker='Lesson '+(a.slide+1)+' of '+m.lesson.length+'  ·  '+m.title;
   title=slide.title;body=slide.body;
   ({panel,caption,area}=adapter.preview(plans,a.i,a.slide));
   buttons=button('back','‹ Back')+(a.slide+1===m.lesson.length?button('watch','Show me →','fa-main'):button('slide',decisionAt(a,m.lesson.length)!==null?'What happens next? →':'Next →','fa-main'));
  }else if(stage==='watch'){
   const n=a.cursor,step=demo.steps[n];
   watchFrame=adapter.access.watch(demo,n)[watchKey];
   panel=watchFrame.panel;highlight=watchFrame.key||'';area='lcd';
   kicker='Demonstration  ·  '+Math.min(n+1,demo.steps.length)+' / '+demo.steps.length;
   title=step?m.title:'Ready to take the controls?';
   body=watchFrame.caption||'You’ve seen the whole sequence. I’ll stay with you while you try it on the same panel.';
   buttons=button('back','‹ Back')+button('replay','↻ Replay')+(step?button('play',playing?'Ⅱ Pause':'Play',playing?'fa-main fa-playing':'fa-main')+button('step','Next ›'):button('practice','Practise →','fa-main'));
   if(step)extra=button('practice',session().index===1?'Return to your job':'Try it yourself','fa-inline');
  }else if(practice){
   result=plans[stage].assess(a[stage]);panel=result.panel;
   autoKey=adapter.autoKey(panel);
   const onTrack=result.matched>=0,done=result.done;
   const count=plans[stage].targets.length;
   const assisted=independent&&!!session().queue[1]?.helpLevel;
   kicker=(independent?assisted?'With help':'Independent':'Guided')+' practical  ·  '+Math.min(result.group+1,count)+' / '+count;
   title=done?(independent?'Job complete':'You’ve got it'):(independent?'Your job sheet':'Let’s do it together');
   const brief=independent?m.solo.brief:m.demo.brief;
   body=done?(a.seen?(independent?'You met every objective on the practice panel. Let’s check what you noticed.':'You’ve done this with me. Now try the same skill on a different job.'):'Finish the demonstration to compare your result before collecting credit.'):
    independent?((a.i===modules.length-1&&!done)?brief:result.goal?.objective):onTrack?result.next?.caption:(message?'':adapter.tip(panel));
   if(!done){
    highlight=independent?'':result.next?.key||'';
    if(!independent&&!onTrack)highlight='';
    if(highlight.startsWith('practice-role:')){
     // A valid customer code may have opened the wrong level. Let the
     // learner close the cabinet, then re-enter through the door.
     highlight='demo-door';
     if(panel.role!=='al1')body=practiceHint({...result,next:{key:highlight}},adapter);
    }
    extra=`<details class="fa-brief" ${independent&&result.group===0?'open':''}><summary>Visit brief</summary><p>${esc(brief)}</p></details>`;
    if(!hintReady(a))extra+=`<small class="ps-tries">A hint appears after ${helpThreshold} unsuccessful tries.</small>`;
    if(autoKey){
     // Voice, focus and hint changes redraw the page. Keep the existing
     // deadline so those actions never restart the four-second check.
     const now=performance.now();
     displayUntil||=now+4000;
     const left=Math.max(0,displayUntil-now);
     testHTML=`<div class="ps-testing" role="status"><strong>Display test · 4 seconds</strong>
      <span>The screen goes blank while the lamps light. It returns automatically.</span>
      <i aria-hidden="true" style="animation-delay:${left-4000}ms"></i></div>`;
     studioSpeech='Watch the lamps. The screen will return automatically.';
     const finishTest=()=>{
      if(!alive||overview||lesson()?.stage!==stage)return;
      if(voice.busy||document.hidden){timer=setTimeout(finishTest,150);return;}
      actPanel(autoKey);
     };
     timer=setTimeout(finishTest,left);
    }
   }else badge=medal;
   buttons=done?button('submit',!a.seen?'Finish watching →':independent?'Quick check →':'Try the next job →','fa-main'):
    button('undo','Undo','',!a[stage].length)+button('anchor','Last checkpoint','',a[stage].length===result.anchor)+
    (independent?'':button('watch','Watch again','fa-light'));
   if(message&&!done)hint=message;
   if(entry){
    const plan=plans[stage];
    const role=independent?null:plan.frames[plan.targets[result.group]]?.role;
    const guide=adapter.access.guide(panel,entry,role);
    panel=guide.panel;
    body=adapter.access.instruction;
    highlight=guide.key;
    buttons=button('undo','Cancel entry');
   }
   const help=!entry&&!autoKey&&recovery(a,plans.guided,adapter,result,peek);
   if(help){
    panel=help.panel;
    extra=help.html+extra;
    if(peek){
     viewLabel='Checkpoint preview';title='Back at the checkpoint';
     body='Check the display here before you decide whether to go back.';hint='';
     buttons=button('anchor','Use checkpoint','fa-main');
    }
    studioSpeech=[body,hint,help.summary].filter(Boolean).join(' ');
   }else peek=false;
   if(!done&&!peek&&hintReady(a)){
    const clue=hintOpen?(entry?adapter.access.hint:practiceHint(result,adapter)):'';
    helpHTML=hintControl(a,clue);
    if(clue)studioSpeech=clue;
   }
  }else if(stage==='check'){
   const answer=a.answer,q=answer?.q??session().index-2,question=m.checks[q];
   panel=plans.solo.assess(a.solo).panel;
   kicker='Quick check  ·  '+(q+1)+' / '+m.checks.length;
   title=question.q;
   body=answer?(answer.passed?'That’s right. ':'Let’s look again. ')+question.why:'';
   extra='<div class="fa-options">'+question.answers.map((opt,i)=>button('answer-'+i,`<span>${String.fromCharCode(65+i)}</span> ${esc(opt)}`,answer?.n===i?answer.passed?'fa-right':'fa-wrong':'',answer?.passed)).join('')+'</div>';
   if(answer?.passed)buttons=button('continue',q+1===m.checks.length?'See recap →':'Next question →','fa-main');
  }else{
   const complete=courseBadgeUnlockedAt(p,course)!==null,last=a.i===modules.length-1;
   const earned=courseOffer(p,course,deck)[session().lessonId];
   kicker=last&&complete?'Panel badge earned':'Module '+pad(a.i+1)+' complete';
   title=last?'You’ve completed the visit':m.title;body=m.recap;badge=medal;
   panel=plans.solo.assess(a.solo).panel;
   caption='✓  '+m.objective;
   const summary=debrief(session(),m);
   extra=`<div class="fa-result">✓ Guided practical &nbsp; ✓ ${session().queue[1]?.independent?'Independent job':'Job with help'} &nbsp; ✓ Knowledge check${earned?' · '+earned+' XP':''}</div>`+summary.html;
   studioSpeech=[body,summary.advice].join(' ');
   buttons=last?button('home','Review modules')+'<a class="fa-btn fa-main" href="#training/@profile">See your badge →</a>':button('home','Modules')+button('open-'+(a.i+1),'Next module →','fa-main');
  }
  const v=adapter.view(panel),lamps=v.indicators.filter(x=>x.active).map(x=>x.label);
  if(!autoKey)displayUntil=0;
  if(v.displayTest&&!autoKey)testHTML=`<div class="ps-testing"><strong>Display test · Example</strong><span>${stage==='watch'?(playing?'Watch the lights while I explain.':'Choose Next to see the normal screen return.'):'This frame shows all lamps lit and the display blank.'}</span></div>`;
  lcd=[v.title,...v.lines,'Lights on. '+lamps.join(', '),...v.softKeys.map((k,i)=>k?'F '+(i+1)+', '+k:'')].filter(Boolean).join('. ');
  const live=stage==='watch'||practice;
  const key=highlight==='display-finish'?'':highlight;
  const panelHTML=renderPanel(panel,{highlight:key,watch:!practice||result?.done||!!autoKey||peek,independent});
  const intro=stage==='intro'||stage==='recap';
  const active=document.activeElement;
  const activeKey=active?.dataset?.ak,activeCmd=active?.dataset?.fa;
  root.dataset.stage=stage;root.setAttribute("data-recording-unit","module-"+a.i);
  root.classList.toggle('ps-active',forecast!==null);
  page.innerHTML=tools(a)+`<div class="fa-layout">
   <article class="fa-teaching">
    <div class="fa-eyeline"><button type="button" data-fa="pointer" class="fa-tutor-toggle" aria-label="Tutor pointer" aria-pressed="${pointerEnabled}" title="${pointerEnabled?'Tutor pointer on':'Tutor pointer off'}">${tutor}</button><div><b>${esc(kicker)}</b><small>${esc(m.site===kicker?'Your visit brief':m.site)}</small></div>
     ${voice.on?button('repeat','↻ Replay tutor','fa-inline ps-repeat'):''}</div>
    <div class="fa-copy">${badge}<h1>${esc(title)}</h1>
    ${body?`<p role="status">${esc(body)}</p>`:''}
    <div class="fa-cue-row${caption?' fa-pointer':''}">
     ${caption?`<span>${intro?'★':'→'} &nbsp;${esc(caption)}</span>`:key?'<span class="fa-pointer" data-fa-target></span>':''}
     ${holdButton}
    </div>
    ${key&&caption?'<div class="fa-pointer" data-fa-target></div>':''}
    ${hint?`<div class="fa-hint" role="status">${esc(hint)}</div>`:''}
    ${reward?`<b class="fa-xp">${esc(reward)}</b>`:''}
    ${extra}</div>
    <div class="fa-controls">${buttons}</div>
   </article>
   <div class="fa-panel" data-area="${area}">${testHTML}${panelHTML}
    <div class="fa-under"><span>Fictional site · ${viewLabel||(live&&!practice?'Watching':practice?'Hands on':'Panel view')}</span>${button('read-panel','Read display','fa-inline')}</div>
   </div>
   </div>
   <div class="fa-foot">${ref(m)}<small data-fa-save>${refresher?'Practice only':problem?'Unsaved':savedThrough===saving?'Saved':'Saving…'}</small></div>${helpHTML}`;
  if(hadDetails)page.querySelector('.fa-source').open=true;
  const mark=page.querySelector('.vap-target'),label=mark?.getAttribute('aria-label');
  // The learner, not the highlighted key, owns the vertical position.
  // Auto-play and key presses never scroll to a new target on every frame.
  // Page/stage navigation is the only place that calls top().
  if(key&&page.querySelector('[data-fa-target]'))page.querySelector('[data-fa-target]').textContent=label?'→  '+label:'';
  if(activeKey||activeCmd){
   const next=[...page.querySelectorAll(activeKey?'[data-ak]':'[data-fa]')].find(el=>activeKey?el.dataset.ak===activeKey:el.dataset.fa===activeCmd);
   next?.focus({preventScroll:true});
  }
  spoken=[title,body,caption,stage==='check'&&!a.answer?m.checks[session().index-2].answers.join('. '):'',hint].filter(Boolean).join('. ');
  if(stage==='watch')spoken=body;
  if(practice&&!result.done)spoken=stage==='solo'&&a.i===modules.length-1?'':[body,hint].filter(Boolean).join('. ');
  if(studioSpeech)spoken=studioSpeech;
  // Never preview a prediction answer, independent task or assessment.
  const teaching=stage==='lesson'&&(forecast===null||viewLabel!=='Watch closely');
  if(teaching||stage==='intro'||stage==='watch'&&watchFrame?.key||stage==='guided'&&!result.done&&!peek){
   const stops=teaching&&forecast===null?lessonStops[a.i]?.[a.slide]:
    stage==='intro'&&a.i===0?['[data-plus-lamp="Power"]']:undefined;
   const breaks=teaching&&forecast===null?lessonTiming[a.i]?.[a.slide]||[]:[];
   cue={area:area||'lcd',caption:[caption,body].join('\n'),stops,breaks,voice,guided:stage==='guided'};
  }
  if(!silent&&!document.hidden)voice.speak(spoken);else voice.reattach?.();
  updatePointer();
  restoreStudyScroll(keepScroll,root);
  if(stage==='watch')schedule(watchFrame);
 }
 function click(e){
  const el=e.target.closest('[data-fa],[data-ak]');
  if(!el||el.disabled)return;
  e.stopPropagation();audioInfo='';reward='';
  if(el.dataset.ak)actPanel(el.dataset.ak);else action(el.dataset.fa);
 }
 function keyboard(e){
  if(document.querySelector('.av-dialog[open]'))return;
  if(e.key==='Escape'&&focus&&!entry){action('focus');return;}
  if(document.querySelector(".av-dialog[open]")||overview||refresher||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('select')||!['guided','solo'].includes(lesson()?.stage))return;
  if(entry&&e.key==='Enter'&&e.target.closest('a,button,summary'))return;
  const k=e.key,cmd=entry?adapter.access.keyboard(k):
   /^[0-9]$/.test(k)?'digit-'+k:/^F[1-4]$/.test(k)?k.toLowerCase():
   /^[a-zA-Z.+:]$/.test(k)?'letter:'+k.toUpperCase():({Backspace:'delete',ArrowLeft:'label-left',ArrowRight:'label-right'})[k];
  const el=cmd&&[...page.querySelectorAll('button[data-ak]')].find(x=>x.dataset.ak===cmd&&!x.disabled);
  if(el){
   e.preventDefault();
   // Once someone types, Enter should confirm the draft. The previously
   // clicked door or digit may otherwise retain focus across all redraws.
   if(entry&&cmd!=='enter'&&root.contains(e.target))e.target.blur?.();
   actPanel(cmd);
  }
 }
 function pause(){if(document.hidden){stop();if(alive)draw();}}
 root.addEventListener('click',click);
 root.addEventListener('change',e=>{if(e.target.matches('[data-fa-rate]')){voice.setSpeed(Number(e.target.value));draw();}});
 document.addEventListener('keydown',keyboard);document.addEventListener('visibilitychange',pause);
 draw();
 return {destroy(){alive=false;clearPointer();stop();voice.leave();document.body.classList.remove('fa-studying');
  document.removeEventListener('visibilitychange',pause);document.removeEventListener('keydown',keyboard);root.remove();}};
}
