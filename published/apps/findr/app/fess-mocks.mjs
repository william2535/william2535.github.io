import {createCourseLibrary} from './training-catalogue.mjs?findr_release=0.47.87';
import {createTrainingStore} from './training-store.mjs';
import {quizRankIds,quizCompletionIds,perfectQuiz,paperRankIds,paperRankPass,revisionRankCredits,revisionRankXP,fieldRank,fieldRankTitle,renderXpRosette,rotateOffers,rankBucketIds,savedRevisionXP,captureRevisionAwards,nextCreditQuiz,registerRevisionReplay,rankCycle,rankAfter,settleLevelWallet,validOffer,FULL_PAPER_XP} from './training-ranks.mjs?findr_release=foundry-glasshouse';
import {setting,setSetting,compareAndSetSetting} from './db.mjs';
import {validateFessBank,createFessPersistence,createFessRun,answerFessQuestion,advanceFessQuestion,openFessWhy,fessScore,retryFessMissed,markFessUnderstood,confirmFessUnderstanding,fessUnderstanding} from './fess-mock-engine.mjs?findr_release=first-shot';
import {createFessPaper,answerFessPaper,navigateFessPaper,finishFessPaper,paperRemainingMs,paperScore} from './fess-paper-engine.mjs';
import {paperClock,revisionTabs,paperHome,paperQuestion,paperReview} from './fess-papers-view.mjs?findr_release=fire-xp';
import {mountEpaSwitch} from './epa-quiz.mjs?findr_release=0.47.99';
import {createFessAudio} from './fess-audio.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stamp=value=>new Date(value).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
const action=(id,label,extra='',style='secondary')=>`<button type="button" class="${style}" data-fess-action="${id}" ${extra}>${label}</button>`;

export function createFessMocksController({app,toast=()=>{},read=setting,write=setSetting,compareAndSet=read===setting&&write===setSetting?compareAndSetSetting:undefined,fetcher=globalThis.fetch,audio=createFessAudio(),loadTrainingRank,onRankChange=()=>{},onLevelUp=()=>{}}={}){
 const persistence=createFessPersistence({read,write,compareAndSet});
 const prepareRank=loadTrainingRank??(async()=>{
  const [catalogue,progress]=await Promise.all([createCourseLibrary({fetcher}).load(),createTrainingStore().load()]);
  return {courses:catalogue.courses,progress};
 });
 const rankRoute=()=>/^#(?:quizzes|fess-papers|fess-mocks)(?:\/|$)/.test(location.hash);
 let rankContext=null;
 let deck=rotateOffers('revision');
 const baseXP=kind=>kind==='quiz'?50:kind==='paper'?FULL_PAPER_XP:100;
 function offer(kind,id){
  const base=baseXP(kind);
  return deck.offer(kind+':'+id,base);
 }
 function activeOffer(kind,id){
  const latest=state.runs.filter(r=>r.kind===kind&&!r.parentRunId&&(kind==='paper'?r.paperId:r.mockId)===id&&r.bankVersion===bank.version).at(-1);
  return latest?.status==='active'&&validOffer(latest.rankOffer,baseXP(kind))?latest:null;
 }
 function lockedOrOffered(kind,id){
  if(kind==='quiz'&&quizRankIds(state,bank).includes(id))return {rankOffer:50,rankHot:false};
  const latest=activeOffer(kind,id);
  return {rankOffer:latest?.rankOffer??offer(kind,id),rankHot:latest?latest.rankHot===true:deck.hot.has(kind+':'+id)};
 }
 const onCallouts=()=>location.hash==='#quizzes/callouts';
 const isJob=r=>r?.mockId?.startsWith('callout-');
 function jobRun(job){
  const source={title:'FINDR fictional call-out',url:'https://william2535.github.io/apps/findr/app/#quizzes/callouts'};
  const questions=job.questions.map(q=>({...q,brief:job.description}));
  return createFessRun({...bank,quizzes:[...bank.quizzes,job],questions:[...bank.questions,...questions],sources:{...bank.sources,'findr-job':source}},job.id);
 }
 const latestJob=(s,job)=>s.runs.findLast(r=>r.mockId===job.id&&!r.parentRunId);
 function dispatchJob(){
  const jobs=bank.callouts??[];
  const open=state.runs.findLast(r=>isJob(r)&&r.status==='active'&&!r.parentRunId);
  if(open){location.hash='#quizzes/'+encodeURIComponent(open.id);return;}
  const unseen=jobs.filter(job=>!latestJob(state,job));
  const available=unseen.length?unseen:jobs.filter(job=>nextCreditQuiz(state,bank,[job]));
  const pool=available.length?available:jobs;
  return pool[Math.floor(Math.random()*pool.length)];
 }
 function calloutHome(){
  const s=displayed(),jobs=bank.callouts??[];
  const earned=new Set(quizRankIds(s,bank));
  const cards=jobs.map((job,i)=>{
   const last=latestJob(s,job);
   const open=last?.status==='active';
   return `<article class="fess-mock-card job-ticket">
    <div class="fess-card-progress"><span class="fess-count">JOB ${String(i+1).padStart(2,'0')} · ${esc(job.section)}</span>${reward('quiz',job.id,open?last:null)}</div>
    <h2>${esc(job.title)}</h2><p>${esc(job.description)}</p>
    <div class="job-ticket-actions">${open?`<a class="primary" href="#quizzes/${encodeURIComponent(last.id)}">Continue · ${last.cursor+1}/3</a>`:button('start',last?'Take again':'Take call-out',`data-id="${esc(job.id)}"`,'primary')}
    ${last&&!open?`<a class="secondary" href="#quizzes/${encodeURIComponent(last.id)}">Review · ${fessScore(last).firstCorrect}/3</a>`:''}</div></article>`;
  }).join('');
  return `<div class="eyebrow">FINDR / REVISION</div><h1>Call-out practice</h1>${revisionTabs('callouts')}
   <p class="fess-lead">Take a job, follow the evidence and hand it over. Get all three decisions right first time to earn the XP shown.</p>
   <p class="fess-small">${jobs.filter(j=>earned.has(j.id)).length} of ${jobs.length} jobs mastered · Repeat for 50 XP on a new UTC day. Fictional sites.</p>
   <p>${button('dispatch',s.runs.some(r=>isJob(r)&&r.status==='active'&&!r.parentRunId)?'Resume my call-out':'Send me a job','','primary')}</p>
   <div class="fess-mock-grid">${cards}</div>`;
 }
 function planRound(){
  const kind=location.hash.startsWith('#fess-papers')?'paper':location.hash.startsWith('#quizzes')?'quiz':'mock';
  const rows=onCallouts()?bank.callouts??[]:bank[kind==='paper'?'papers':kind==='quiz'?'quizzes':'mocks']??[];
  const earned=new Set(rankBucketIds(state,bank,kind));
  deck.plan(rows.map(row=>{const attempt=activeOffer(kind,row.id);return {key:kind+':'+row.id,title:row.title,base:baseXP(kind),earned:earned.has(row.id),locked:!!attempt,hot:attempt?.rankHot===true};}));
 }
 function reward(kind,id,current){
  const earned=rankBucketIds(state,bank,kind).includes(id),base=baseXP(kind);
  const locked=current?.status==='active'&&validOffer(current.rankOffer,base)?current:null;
  const today=new Date(Date.now()).toISOString().slice(0,10);
  if(kind==='quiz'&&earned&&current?.status!=='completed')return rankCycle(state).replayDays?.['quiz:'+id]===today?'<small class="fess-small">XP claimed today</small>':renderXpRosette(base,false,kind);
  const amount=earned?savedRevisionXP(state,kind,id):locked?.rankOffer??offer(kind,id);
  const hot=locked?locked.rankHot===true:deck.hot.has(kind+':'+id);
  return renderXpRosette(amount,earned,kind,amount>base,hot);
 }

 let bank=null,state=null,pending=null,pendingChange=null,conflictNotice=false,error='',busy=false,viewId='',renderEpoch=0,deleteId='',soundBlocked=false,mockLimit=6,pendingDestination=null,pendingOrigin='',sectionFilter='',confirmSubmit=false,paperTimer=null,clockOrigin=Date.now(),perfOrigin=performance.now();
 const active=()=>/^#(?:fess-mocks|quizzes|fess-papers)(?:\/|$)/.test(location.hash);
 const routeFor=r=>r.kind==='paper'?'#fess-papers':r.kind==='quiz'?'#quizzes':'#fess-mocks';
 const menuRoute=()=>isJob(run())?'#quizzes/callouts':run()?routeFor(run()):location.hash.startsWith('#fess-papers')?'#fess-papers':location.hash.startsWith('#quizzes')?'#quizzes':'#fess-mocks';
 const paperNow=()=>Math.max(Date.now(),clockOrigin+Math.max(0,performance.now()-perfOrigin));
 function stopPaperTimer(){if(paperTimer!==null)clearInterval(paperTimer);paperTimer=null;}
 async function tickPaper(){const current=run();if(!active()||current?.kind!=='paper'||current.status!=='active'){stopPaperTimer();return;}const now=paperNow(),remaining=paperRemainingMs(current,now),clock=app.querySelector('#fess-paper-clock');if(clock)clock.textContent=paperClock(remaining);if(remaining>0)return;for(const control of app.querySelectorAll('[data-fess-action^="paper-"],[data-fess-action="submit-paper"],[data-fess-action="ask-submit-paper"]'))control.disabled=true;const note=app.querySelector('#fess-paper-time-note');if(note)note.textContent=pending?'Time is up. Retry saving to finish your paper; no more answers can be changed.':'Time is up. Finishing your saved paper…';if(disabled())return;await commit(replaceRun(finishFessPaper(current,{now,reason:'expired'})));}
 function armPaperTimer(){if(run()?.kind==='paper'&&run()?.status==='active'){if(paperTimer===null){paperTimer=setInterval(tickPaper,250);queueMicrotask(tickPaper);}}else stopPaperTimer();}
 const displayed=()=>pending||state;
 const run=()=>displayed()?.runs.find(r=>r.id===viewId);
 const disabled=()=>busy||!!pending;
 const button=(id,label,extra='',style='secondary')=>action(id,label,`${disabled()?'disabled':''} ${extra}`,style);
 function sourceLinks(question,current){return `<ul class="fess-source-list">${question.sourceIds.map(id=>{const source=current.sources[id];const url=new URL(source.url);if(Number.isInteger(source.pdfPage))url.hash='page='+source.pdfPage;return `<li><a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>${source.section?`<span> · ${esc(source.section)}</span>`:''}${Number.isInteger(source.pdfPage)?`<span> · PDF page ${source.pdfPage}</span>`:''}${source.edition?`<span> · ${esc(source.edition)}</span>`:''}</li>`;}).join('')}</ul>`;}
 function info(question,current,open=false){
  if(isJob(current))return `<details ${open?'open':''} class="fess-info" data-question-id="${esc(question.id)}"><summary>Why this decision?</summary><div class="fess-explanation"><strong>${esc(question.options.find(o=>o.id===question.correctOptionId)?.text)}</strong><p>${esc(question.explanation)}</p></div></details>`;
  return `<details ${open?'open':''} class="fess-info" data-question-id="${esc(question.id)}"><summary aria-label="Explain question: ${esc(question.question)}"><span aria-hidden="true">ⓘ</span> Why this answer?</summary><div class="fess-explanation">${question.sourceQuestionNumber?`<p class="fess-small">Revision guide question ${esc(question.sourceQuestionNumber)}${question.sourcePdfPage?` · PDF page ${esc(question.sourcePdfPage)}`:''}</p>`:''}${question.revisionNote?`<p class="fess-revision-note"><strong>Revision note</strong> ${esc(question.revisionNote)}</p>`:''}<p>${esc(question.explanation)}</p><ul>${question.options.map(option=>`<li><strong>${option.id===question.correctOptionId?'✓ Correct: ':''}${esc(option.text)}</strong><p>${esc(option.explanation)}</p></li>`).join('')}</ul>${sourceLinks(question,current)}<p class="fess-small">Explanations are saved in FINDR. External source links need a connection.</p></div></details>`;}
 function toolbar(){const enabled=displayed()?.soundEnabled!==false;return `<div class="fess-toolbar"><a class="back" href="${viewId?menuRoute():'#home'}">← ${viewId?'Quizzes & mocks':'Home'}</a>${action('sound',enabled?'Sound on':'Sound off',`aria-pressed="${enabled}" ${disabled()?'disabled':''}`,'subtle')}</div><p class="fess-audio-status" role="status">${!audio.isAvailable()?'Sound isn’t supported here. Correct and wrong answers still show on screen.':soundBlocked&&enabled?'Your browser hasn’t enabled sound. Tap “Test sound”; visual feedback still works.':''}</p>${soundBlocked&&enabled?action('test-sound','Test sound','','subtle'):''}`;}
 function storageStatus(){return `<div id="fess-save-status" class="fess-save-status${error?' fess-save-error':''}" role="status">${busy?'Saving your progress…':error?`${esc(error)} ${pending?action('retry-save','Retry save','','primary'):conflictNotice?'':action('retry-load','Try again','','primary')}`:'Progress saved on this device.'}</div>`;}
 function disclaimer(){return '<p class="fess-small">FINDR practice based on the supplied revision question set and checked against published sources. Unofficial practice — not a Highfield paper or an exam pass prediction. Five-minute quizzes pay XP only for a perfect first attempt. In quick mocks, corrections still count towards completion.</p>';}
 function resources(){const rows=Array.isArray(bank.resources)?bank.resources:[];if(!rows.length)return '';return `<details class="fess-info fess-resources"><summary>How it works & revision sources</summary><div class="fess-explanation">${disclaimer()}<p>Tap “I understand” as each answer clicks. Review a wrong quiz answer with Why? It stays recorded and you move on. Completing the questions earns a tick; getting all of them right first time earns XP. Confirm the whole section when you’re happy to turn its circle fully green. This records your own confidence, not an exam result.</p><p>Use the resources for your apprenticeship version. Links need a connection; the practice questions and explanations are stored in FINDR.</p><ul>${rows.map(row=>{let url;try{url=new URL(row.url);}catch{return '';}if(url.protocol!=='https:'||url.username||url.password)return '';return `<li><a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(row.title)}</a>${row.edition?` · ${esc(row.edition)}`:''}<p>${esc(row.description||'')}${row.scope?' '+esc(row.scope):''}</p></li>`;}).join('')}</ul></div></details>`;}
 function understandingControl(current,q){const marked=(current.understoodQuestionIds||[]).includes(q.id);return `<div class="fess-understand">${action('understand',marked?'✓ I understand':'I understand',`data-question="${esc(q.id)}" ${disabled()||marked?'disabled':''} aria-pressed="${marked}"`,'secondary')}<span>${marked?'Understanding saved.':'Ready to remember this one?'}</span></div>`;}
 function circle(current,total){const progress=current?fessUnderstanding(current):{understood:0,percent:0,confirmed:false},completed=current?.status==='completed',hue=progress.confirmed?132:48+progress.percent*.5,fill=progress.confirmed?100:Math.min(97,progress.percent);return `<div class="fess-ring${progress.confirmed?' is-understood':''}" style="--ring-hue:${hue}" role="img" aria-label="${progress.understood} of ${total} understood${completed?', questions completed':''}${progress.confirmed?', section confirmed understood':''}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="fess-ring-track" cx="22" cy="22" r="18"/><circle class="fess-ring-fill" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="${fill} 100"/></svg><span>${completed?'✓':progress.understood+'/'+total}</span></div>`;}
 function history(){const saved=displayed();if(!saved.runs.length)return '';return `<section class="fess-history"><h2>Your practice</h2>${[...saved.runs].reverse().map(r=>{const isPaper=r.kind==='paper',score=isPaper?paperScore(r):fessScore(r),label=isPaper?(r.status==='completed'?`Review · ${score.correct}/${score.total} correct · ${score.unanswered} unanswered`:`${paperRemainingMs(r,paperNow())?'Resume':'Time ended — view results'} · ${score.answered}/${score.total} answered`):`${r.status==='completed'?'Review':'Resume'} · ${score.completed}/${score.total} completed · first try ${score.firstCorrect}/${score.answered||score.total}`;return `<article class="fess-history-row"><a href="${routeFor(r)}/${encodeURIComponent(r.id)}"><strong>${esc(r.title)}</strong><span>${label}</span><small>${esc(stamp(r.updatedAt))}</small></a>${button('delete-request','Remove',`data-id="${esc(r.id)}"`,'subtle')}${deleteId===r.id?`<div class="fess-remove-confirm"><p>Remove this practice run? Your manuals and fault logs are kept.</p>${button('delete','Remove this run',`data-id="${esc(r.id)}"`,'danger')}${button('keep','Keep it')}</div>`:''}</article>`;}).join('')}</section>`;}
 function home(){
  if(onCallouts())return calloutHome();
  if(location.hash==='#quizzes/epa')return `<div class="eyebrow">FINDR / REVISION</div><h1>EPA Quizzes</h1>${revisionTabs('epa')}<p class="fess-small">8 practice tests · 344 questions · Unofficial EPA revision</p><div id="epa-settings"></div><div class="fess-mock-grid" id="epa-quiz-list"><article class="fess-mock-card"><span class="fess-count">32 questions</span><h2>Advanced FESS Health &amp; Safety</h2><a class="secondary" href="./advanced-fess-health-safety.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">32 questions</span><h2>Environmental Questions</h2><a class="secondary" href="./fess-practice-env.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">30 questions</span><h2>Video Surveillance Systems</h2><a class="secondary" href="./fess-practice-cctv.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">20 questions</span><h2>Access Control and Door Entry</h2><a class="secondary" href="./fess-practice-access.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">50 questions</span><h2>Intruder and Hold-up Systems</h2><a class="secondary" href="./fess-practice-intruder.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">60 questions</span><h2>BPEC Fire mock</h2><a class="secondary" href="./fess-practice-fire.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">60 questions</span><h2>BPEC Security mock</h2><a class="secondary" href="./fess-practice-security.html">Open practice <span aria-hidden="true">→</span></a></article><article class="fess-mock-card"><span class="fess-count">60 questions</span><h2>BPEC Fire and Security mock</h2><a class="secondary" href="./fess-practice-combined.html">Open practice <span aria-hidden="true">→</span></a></article></div>`;
  if(location.hash.startsWith('#fess-papers'))return paperHome(bank,displayed(),{esc,button,now:paperNow(),reward:(id,current)=>reward('paper',id,current)})+history();
  const s=displayed(),quizzes=location.hash.startsWith('#quizzes'),sets=quizzes?(bank.quizzes||[]).filter(q=>!sectionFilter||q.section===sectionFilter):bank.mocks;
  const suggest=quizzes?nextCreditQuiz(s,bank,sets):null;
  const xpHint=quizzes&&sets.length?(suggest?`<aside class="findr-next-quiz"><strong>${suggest.replay?'Quiz ready to repeat for XP':'Suggested next quiz'}</strong><p>${esc(suggest.title)}</p>${button('suggest-start',suggest.replay?'Repeat for XP':'Start suggested quiz',`data-id="${esc(suggest.id)}"`,'secondary')}</aside>`:`<aside class="findr-next-quiz"><strong>${sectionFilter?'No quiz XP available for this subject today':'Quiz XP claimed for today'}</strong><p>Practice is still open. ${sectionFilter?'Try another subject or wait for the repeat reward to renew.':'Repeat rewards return tomorrow (UTC).'}</p></aside>`):'';
  const cards=sets.slice(0,mockLimit).map(mock=>{const attempts=s.runs.filter(r=>r.mockId===mock.id&&!r.parentRunId&&r.bankVersion===bank.version),latest=attempts.at(-1),best=[...attempts].sort((a,b)=>Number(fessUnderstanding(b).confirmed)-Number(fessUnderstanding(a).confirmed)||fessUnderstanding(b).understood-fessUnderstanding(a).understood||Number(b.status==='completed')-Number(a.status==='completed')||b.updatedAt-a.updatedAt)[0],progress=best?fessUnderstanding(best):null;return `<article class="fess-mock-card">${quizzes?`<div class="fess-card-progress">${circle(best,mock.questionIds.length)}<span class="fess-card-progress__copy">${best?.status==='completed'?'✓ Questions completed':mock.questionIds.length+' questions'}<small>${progress?.confirmed?'You’ve confirmed this section':(progress?.understood||0)+' / '+mock.questionIds.length+' understood'}</small></span>${reward('quiz',mock.id,latest?.status==='active'?latest:null)}</div>`:`<div class="fess-card-reward-head"><span class="fess-count">${mock.questionIds.length} questions</span><div class="fess-card-reward"><span class="fess-best-score"><strong>${attempts.some(r=>r.status==='completed')?Math.max(...attempts.filter(r=>r.status==='completed').map(r=>fessScore(r).firstCorrect)):'—'}/${mock.questionIds.length}</strong><small>Best score</small></span>${reward('mock',mock.id,latest?.status==='active'?latest:null)}</div></div>`}<h2>${esc(mock.title)}</h2><p>${esc(mock.description||'A quick practice round.')}</p>${latest?`<a class="primary" href="${routeFor(latest)}/${encodeURIComponent(latest.id)}">${latest.status==='completed'?(quizzes?'Review section':'Review mock'):(quizzes?'Continue quiz':'Continue mock')}</a>`:button('start',quizzes?'Start quiz':'Start mock',`data-id="${esc(mock.id)}"`,'primary')}${latest?button('start','Try again',`data-id="${esc(mock.id)}"`,'subtle'):''}</article>`;}).join('');
  return `<div class="eyebrow">FINDR / REVISION</div><h1>${quizzes?'Five-minute quizzes':'FESS quick mocks'}</h1>${revisionTabs(quizzes?'quiz':'mock')}${quizzes?'<p><a class="secondary" href="./private-quiz.html">Open a private quiz file</a></p>':''}<p class="fess-lead">${quizzes?'Pick a subject. A few questions, about five minutes. Build your green circle as it clicks.':bank.questions.length+' questions in the original '+bank.mocks.length+' quick mocks. A little ding when you nail it. Miss one? Tap the highlighted answer and keep going.'}</p><p class="fess-small fess-fire-note">🔥 Top three offers get 10% extra XP. The badge shows the full amount.</p>${quizzes?`<label class="fess-subject-filter">Subject<select data-fess-section><option value="">All subjects</option>${[...new Set((bank.quizzes||[]).map(q=>q.section))].map(section=>`<option value="${esc(section)}" ${section===sectionFilter?'selected':''}>${esc(section)}</option>`).join('')}</select></label>`:''}${xpHint}${resources()}<div class="fess-mock-grid">${cards}</div>${mockLimit<sets.length?button('more-mocks',quizzes?'Show more sections':'Show more quick mocks',`aria-label="Show more, ${sets.length-mockLimit} remaining"`):''}${history()}`;
 }
 function questionPage(current){
  const q=current.questions[current.cursor],answer=current.answers[q.id],score=fessScore(current),revealed=!!answer?.attempts.length,first=answer?.attempts[0],last=answer?.attempts.at(-1),waiting=!!(current.firstShot&&first&&!first.correct&&!answer.whyOpened),complete=answer?.completed&&!waiting;
  return `<div class="eyebrow">${esc(current.title)} · ${esc(q.topic||'FESS')}</div>${isJob(current)?`<p class="job-brief">${esc(q.brief)}</p>`:''}<div class="fess-progress-heading"><span>${isJob(current)?'Decision':'Question'} ${current.cursor+1} of ${score.total}</span><strong>${score.completionPercent}% complete</strong></div><progress class="fess-progress" value="${score.completed}" max="${score.total}" aria-label="Questions completed correctly"></progress><p class="fess-first-score">First try: ${score.firstCorrect} / ${score.answered} answered</p><h1 id="fess-question" class="fess-question" tabindex="-1">${esc(q.question)}</h1><div class="fess-options" role="group" aria-labelledby="fess-question">${q.options.map((option,index)=>{const correct=revealed&&!waiting&&option.id===q.correctOptionId,wrong=last?.optionId===option.id&&!last.correct,locked=disabled()||!!answer?.completed||revealed&&!correct;return `<button type="button" data-fess-action="answer" data-option="${esc(option.id)}" class="fess-option${correct?' is-correct':''}${wrong?' is-wrong':''}" ${locked?'disabled':''}><span class="fess-option-letter" aria-hidden="true">${String.fromCharCode(65+index)}</span><span>${esc(option.text)}</span>${correct?'<strong class="fess-answer-mark">✓ Correct answer</strong>':wrong?'<strong class="fess-answer-mark">✕ Not this one</strong>':''}</button>`;}).join('')}</div><div id="fess-feedback" class="fess-feedback${revealed&&!complete?' is-wrong':''}" role="status" aria-live="polite">${!revealed?'Choose the best answer.':complete?first.correct?'Nice one. That’s correct.':current.firstShot?'Wrong answer recorded. Review the explanation, then continue.':'Got it. Corrected — your first attempt is still recorded.':waiting?'Not quite. Your answer is locked. Tap Why? before moving on.':'Not quite. Tap the highlighted correct answer to continue.'}</div> ${waiting?button('why','Why?','','secondary'):revealed?info(q,current,!!(current.firstShot&&!first.correct&&answer.whyOpened)):''}${complete?understandingControl(current,q):''}<div class="fess-next-row">${complete?button('next',current.cursor===score.total-1?'See my review':isJob(current)?'Next decision →':'Next question →','','primary'):waiting?'<span>Read why before continuing.</span>':'<span>Choose an answer to continue.</span>'}<a href="${menuRoute()}" class="subtle">${isJob(current)?'Back to call-outs':'Back to quizzes & mocks'}</a></div>`;
 }
 function quizReceipt(current){
  if(pending&&!current.quizXPReceipt)return '<p data-quiz-xp-receipt>XP result pending. Wait for the save to finish or retry if prompted.</p>';
  const receipt=current.quizXPReceipt;
  if(!perfectQuiz(current)&&current.firstShot)return '<p data-quiz-xp-receipt>No XP this run. Get every question right first time to earn XP.</p>';
  if(receipt?.earned>0&&Number.isSafeInteger(receipt.earned)&&receipt.earned<=73){
   const detail=receipt.levelUp&&Number.isInteger(receipt.level)?' Level '+esc(receipt.level)+' unlocked. Your XP carries over.':receipt.reset?' Saved under the previous XP rules.':' Added to your spendable XP.';
   return '<p data-quiz-xp-receipt><strong>+'+receipt.earned+' XP earned on this run.</strong>'+detail+'</p><p><a class="primary" href="#training/@profile/arcade">Spend my XP</a></p>';
  }
  if(receipt?.reason==='claimed')return '<p data-quiz-xp-receipt>No extra XP. This quiz already paid out today. Its repeat reward resets at midnight UTC.</p>';
  if(receipt?.reason==='ineligible')return '<p data-quiz-xp-receipt>No XP on this run. Try a current five-minute quiz.</p>';
  return '<p data-quiz-xp-receipt>This is a saved review. Older runs don’t have an XP receipt for each attempt.</p>';
 }
 function review(current){const score=fessScore(current),understanding=fessUnderstanding(current);return `<div class="eyebrow">${esc(current.title)} · REVIEW</div><h1>${current.kind==='quiz'&&pending&&!current.quizXPReceipt?'Saving your quiz result…':'All done. '+score.completionPercent+'% complete.'}</h1>${current.kind==='quiz'&&!current.parentRunId?quizReceipt(current):!current.parentRunId&&rankBucketIds(state,bank,current.kind??'mock').includes(current.mockId)?reward(current.kind??'mock',current.mockId,current):''}<div class="fess-results"><div><strong>${score.firstCorrect}/${score.total}</strong><span>Correct first time · ${score.firstAttemptPercent}%</span></div><div><strong>${score.completed}/${score.total}</strong><span>${current.firstShot?'Questions answered':'Completed after corrections'}</span></div></div><p class="fess-lead">${score.missedIds.length?'The corrections are part of learning. Review any question below, or give the missed ones another go.':'You got every question right first time. Open any explanation to check the reasoning.'}</p>${isJob(current)?button('start','Take this call-out again',`data-id="${esc(current.mockId)}"`,'primary'):disclaimer()}<div class="fess-understanding-summary">${circle(current,score.total)}<div><strong>✓ All questions completed</strong><p>${understanding.understood}/${score.total} marked “I understand”. ${understanding.confirmed?"You’ve confirmed your understanding.":"Review each answer below, then confirm when you’re happy."}</p>${action("confirm-understanding",understanding.confirmed?"✓ Section understood":"I understand this section",`${disabled()||understanding.confirmed||understanding.understood!==score.total?"disabled":""}`,"primary")}</div></div><div class="fess-review-actions">${!current.firstShot&&score.missedIds.length?button('retry-missed','Retry missed questions','','primary'):''}<a class="secondary" href="${menuRoute()}">Choose another</a></div><h2>Every question, explained</h2><div class="fess-review-list">${current.questions.map((q,index)=>{const a=current.answers[q.id],first=a.attempts[0],selected=q.options.find(o=>o.id===first.optionId),correct=q.options.find(o=>o.id===q.correctOptionId);return `<article class="fess-review-question"><div class="fess-review-label"><span>Question ${index+1} · ${esc(q.topic||'FESS')}</span><strong>${first.correct?'✓ First time':'↺ Corrected'}</strong></div><h3>${esc(q.question)}</h3><p><span>Your first answer:</span> ${esc(selected.text)}</p>${first.correct?'':`<p class="fess-correct-text"><span>Correct answer:</span> ${esc(correct.text)}</p>`}${info(q,current)}${understandingControl(current,q)}</article>`;}).join('')}</div><p class="fess-small">Question bank ${esc(current.bankVersion)} · completed ${esc(stamp(current.finishedAt))}. This saved review retains the questions and explanations used for this run.</p>`;}
 function paint({focus=false}={}){if(!active()||!bank||!displayed())return;const current=run(),openQuestions=[...app.querySelectorAll('.fess-info[open][data-question-id]')].map(el=>el.dataset.questionId);app.innerHTML=`<section class="fess-page">${toolbar()}${storageStatus()}${viewId&&!current?'<h1>Practice run not found</h1><p>Choose a saved run or start a new mock.</p><a class="primary" href="#fess-mocks">Your mocks</a>':current?(current.kind==='paper'?(current.status==='completed'?paperReview(current,{esc,info,stamp,passed:paperRankPass(current),rank:paperRankPass(current)?reward('paper',current.paperId,current):''}):paperQuestion(current,{esc,button,disabled:disabled(),now:paperNow(),confirmSubmit})):(current.status==='completed'?review(current):questionPage(current))):home()}</section>`;armPaperTimer();
  if(location.hash==='#quizzes/epa')mountEpaSwitch(app.querySelector('#epa-settings'),{sound:displayed().soundEnabled});
  for(const el of app.querySelectorAll('.fess-info[data-question-id]'))if(openQuestions.includes(el.dataset.questionId))el.open=true;if(focus){const heading=app.querySelector('.fess-page h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});}}}
 async function render(id=''){
  stopPaperTimer();confirmSubmit=false;clockOrigin=Date.now();perfOrigin=performance.now();
  try{viewId=onCallouts()||location.hash==='#quizzes/epa'?'':decodeURIComponent(String(id||''));}catch{viewId=String(id||'');}const epoch=++renderEpoch;if(!viewId)deck=rotateOffers('revision');audio.pause();app.innerHTML='<section class="fess-page"><a class="back" href="#home">← Home</a><h1>FESS quick mocks</h1><p role="status">Opening your practice…</p></section>';
  try{if(!bank){const response=await fetcher('./data/fess-mocks.json');if(!response.ok)throw new Error('The question pack isn’t available. Finish downloading the app update, then retry.');bank=validateFessBank(await response.json());}const latest=disabled()?null:await persistence.load();if(epoch===renderEpoch){
  if(latest&&!disabled())state=latest;
  if(!viewId)planRound();
  audio.setEnabled(displayed().soundEnabled);
  paint();
  if(rankRoute())void prepareRank().then(context=>{
   if(epoch!==renderEpoch||!active())return;
   rankContext=context;
  }).catch(()=>{});
 }}
  catch(err){if(epoch!==renderEpoch||!active())return;error=err.message||'Practice could not be opened. Your previous saved data is unchanged.';app.innerHTML=`<section class="fess-page"><a class="back" href="#home">← Home</a><h1>FESS quick mocks</h1><p role="alert">${esc(error)}</p>${action('retry-load','Try again','','primary')}</section>`;}
 }
 // Capture only what the current click changed. Unrelated runs, preference
 // values and earned section credit always come from the latest saved record.
 function changeFrom(before,next,context){
  const oldById=new Map(before.runs.map(r=>[r.id,r]));
  const newById=new Map(next.runs.map(r=>[r.id,r]));
  const edits=new Map();
  for(const [id,old] of oldById){
   const value=newById.get(id);
   if(old!==value)edits.set(id,{old,value});
  }
  for(const [id,value] of newById)if(!oldById.has(id))edits.set(id,{old:undefined,value});
  const soundChanged=before.soundEnabled!==next.soundEnabled;
  return latest=>{
   if(rankCycle(latest).restoreEpoch!==rankCycle(before).restoreEpoch||rankCycle(latest).season!==rankCycle(before).season||(rankCycle(latest).rank??0)!==(rankCycle(before).rank??0))return null;
   const rows=new Map(latest.runs.map(r=>[r.id,r]));
   let activeRunId=latest.activeRunId;
   for(const [id,{old,value}] of edits){
    const stored=rows.get(id);
    if(!stored&&!value)continue; // Already removed. Never resurrect it.
    if(JSON.stringify(stored)!==JSON.stringify(old))return null;
    if(value){rows.set(id,value);if(next.activeRunId===id)activeRunId=id;}
    else{rows.delete(id);if(activeRunId===id)activeRunId=null;}
   }
   const result={...latest,activeRunId,runs:[...rows.values()]};
   if(soundChanged)result.soundEnabled=next.soundEnabled;
   const earned=[...new Set([...quizRankIds(latest,bank),...quizRankIds(result,bank)])];
   if(earned.length)result.rankQuizCredits=earned;
   result.rankQuizDone=quizCompletionIds(result,bank);
   const passed=[...new Set([...paperRankIds(latest,bank),...paperRankIds(result,bank)])];
   if(passed.length)result.rankPaperCredits=passed;
   result.rankMockCredits=rankBucketIds(result,bank,'mock');
   result.rankAwards=captureRevisionAwards(latest,result,bank);
   const finished=[...edits.values()].filter(e=>e.value?.status==='completed'&&e.old?.status!=='completed').map(e=>e.value);
   const now=Date.now();
   const updated=registerRevisionReplay(latest,result,bank,finished,now);
   const beforeCredits=revisionRankCredits(latest,bank),afterCredits=revisionRankCredits(updated,bank);
   let level=null,levelUp=false;
   if(context&&revisionRankXP(afterCredits)!==revisionRankXP(beforeCredits)){
    const beforeRank=fieldRank(context.progress,context.courses,beforeCredits),afterRank=rankAfter(context.progress,context.courses,afterCredits,afterCredits.rankMeta,beforeRank);
    const settled=settleLevelWallet(afterCredits.rankMeta,beforeRank,afterRank);
    updated.rankMeta=settled;level=afterRank.level;levelUp=afterRank.level>beforeRank.level;
   }
   const quiz=finished.find(run=>run.kind==='quiz'&&!run.parentRunId);
   if(quiz){
    const earned=Math.max(0,revisionRankXP(afterCredits)-revisionRankXP(beforeCredits));
    const day=new Date(now).toISOString().slice(0,10);
    const claimed=beforeCredits.rankMeta.replayDays?.['quiz:'+quiz.mockId]===day;
    const reason=earned?'earned':!perfectQuiz(quiz)&&quiz.firstShot?'first-try':claimed?'claimed':'ineligible';
    updated.runs=updated.runs.map(run=>run.id===quiz.id?{...run,quizXPReceipt:{earned,reason,levelUp,level}}:run);
   }
   return updated;
  };
 }
 async function commit(next,{destination}={}){
  if(destination){pendingDestination=destination;pendingOrigin=viewId;}
  if(busy)return false;
  const fresh=!pendingChange;
  if(fresh)pending=structuredClone(next);
  busy=true;error='';conflictNotice=false;paint();
  try{
   if(fresh){
    // Reward and level settlement are one write. Don't race the background rank read.
    const known=new Map(state.runs.map(r=>[r.id,r.status]));
    const finishesQuiz=next.runs.some(r=>['quiz','mock','paper'].includes(r.kind)&&!r.parentRunId&&r.status==='completed'&&known.get(r.id)!=='completed');
    const context=finishesQuiz?await prepareRank().catch(()=>rankContext):rankContext;
    if(context)rankContext=context;
    pendingChange=changeFrom(state,next,context);
   }
   const result=await persistence.update(pendingChange);
   pending=null;pendingChange=null;
   if(result.conflict){
    pendingDestination=null;state=result.previous;audio.setEnabled(state.soundEnabled);
    conflictNotice=true;error='This run changed in another tab. Showing the saved version; your last action wasn’t applied.';
    return false;
   }
   state=result.state;audio.setEnabled(state.soundEnabled);
   const before=revisionRankCredits(result.previous,bank),earned=revisionRankCredits(state,bank);
   const award=revisionRankXP(earned)-revisionRankXP(before);
   if(award!==0)onRankChange();
   if(award>0&&active()){
    const oldRank=rankContext&&fieldRank(rankContext.progress,rankContext.courses,before);
    const newRank=rankContext&&fieldRank(rankContext.progress,rankContext.courses,earned);
    const levelUp=newRank&&newRank.index>oldRank.index;
    toast('+'+award+' FINDR XP'+(levelUp?' · Level '+newRank.level+' unlocked':''));
    if(levelUp)onLevelUp(newRank.level);
   }
   if(pendingDestination){const destination=pendingDestination;pendingDestination=null;if(active()&&viewId===pendingOrigin)location.hash=destination;}
   return true;
  }catch(err){
   error=err?.name==='QuotaExceededError'?'This change isn’t saved: device storage is full. Free space, then retry. Your last saved run is kept.':'This change isn’t saved. Retry saving; your last saved run is kept.';
   return false;
  }finally{busy=false;paint();}
 }
 const replaceRun=updated=>({...displayed(),activeRunId:updated.id,runs:displayed().runs.map(r=>r.id===updated.id?updated:r)});
 function play(kind){if(displayed()?.soundEnabled===false)return;const ready=audio.unlock();audio.play(kind);ready.then(ok=>{if(!ok){soundBlocked=true;const notice=app.querySelector('.fess-audio-status');if(active()&&notice)notice.textContent='Your browser hasn’t enabled sound. Visual answer feedback still works.';}});}
 app.addEventListener('change',event=>{if(active()&&event.target.matches('[data-fess-section]')){sectionFilter=event.target.value;mockLimit=6;paint();app.querySelector('[data-fess-section]')?.focus({preventScroll:true});}});
 app.addEventListener('click',async event=>{
  const target=event.target.closest('[data-fess-action]');if(!target||!active()||target.disabled)return;const kind=target.dataset.fessAction;
  if(kind==='retry-load'){error='';await render(viewId);return;}
  if(kind==='test-sound'){play('correct');return;}
  if(kind==='retry-save'){if(!busy&&pending)await commit(pending);return;}
  if(disabled()||!state||!bank)return;
  if(kind==='sound'){const next={...state,soundEnabled:!state.soundEnabled};audio.setEnabled(next.soundEnabled);if(next.soundEnabled){soundBlocked=false;audio.unlock();}await commit(next);return;}
  if(kind==='more-mocks'){mockLimit+=6;paint();return;}
  if(kind==='start-paper'){const paper=createFessPaper(bank,target.dataset.id);Object.assign(paper,lockedOrOffered('paper',paper.paperId));await commit({...state,activeRunId:paper.id,runs:[...state.runs,paper]},{destination:'#fess-papers/'+encodeURIComponent(paper.id)});return;}
  if(kind==='start'||kind==='suggest-start'||kind==='dispatch'){const job=kind==='dispatch'?dispatchJob():bank.callouts?.find(j=>j.id===target.dataset.id);if(kind==='dispatch'&&!job)return;const current=job?jobRun(job):createFessRun(bank,target.dataset.id);if(current.kind==='quiz')current.firstShot=true;Object.assign(current,lockedOrOffered(current.kind,current.mockId));await commit({...state,activeRunId:current.id,runs:[...state.runs,current]},{destination:(current.kind==='quiz'?'#quizzes/':'#fess-mocks/')+encodeURIComponent(current.id)});return;}
  if(kind==='delete-request'){deleteId=target.dataset.id;paint();return;}
  if(kind==='keep'){deleteId='';paint();return;}
  if(kind==='delete'){const id=target.dataset.id;await commit({...state,activeRunId:state.activeRunId===id?null:state.activeRunId,runs:state.runs.filter(r=>r.id!==id)});deleteId='';paint();return;}
  const current=run();if(!current)return;
  if(current.kind==='paper'){if(current.status!=='active')return;const now=paperNow();if(kind==='paper-answer'){await commit(replaceRun(answerFessPaper(current,current.questions[current.cursor].id,target.dataset.option,{now})));app.querySelector('[data-fess-action="paper-answer"][aria-pressed="true"]')?.focus({preventScroll:true});}else if(kind==='paper-nav'){confirmSubmit=false;if(await commit(replaceRun(navigateFessPaper(current,Number(target.dataset.cursor),{now}))))paint({focus:true});}else if(kind==='ask-submit-paper'){confirmSubmit=true;paint();app.querySelector('.fess-paper-submit')?.scrollIntoView({block:'nearest',behavior:'instant'});}else if(kind==='keep-paper'){confirmSubmit=false;paint();}else if(kind==='submit-paper'){confirmSubmit=false;if(await commit(replaceRun(finishFessPaper(current,{now,reason:'submitted'}))))paint({focus:true});}return;}
  if(kind==='understand'){const next=markFessUnderstood(current,target.dataset.question);if(next!==current)await commit(replaceRun(next));return;}
  if(kind==='confirm-understanding'){await commit(replaceRun(confirmFessUnderstanding(current)));return;}
  if(kind==='why'){const next=openFessWhy(current);if(next!==current&&await commit(replaceRun(next)))app.querySelector('.fess-info[open] summary')?.focus({preventScroll:true});return;}
  if(kind==='answer'){const result=answerFessQuestion(current,target.dataset.option);if(!result.changed)return;play(result.correct?'correct':'wrong');if(await commit(replaceRun(result.run))&&active()&&run()?.id===current.id&&run()?.cursor===current.cursor){app.querySelector(result.correct?'[data-fess-action="next"]':current.firstShot?'[data-fess-action="why"]':'.fess-option.is-correct')?.focus({preventScroll:true});}return;}
  if(kind==='next'){const next=advanceFessQuestion(current);if(next===current)return;if(next.status==='completed')play('complete');if(await commit(replaceRun(next)))paint({focus:true});return;}
  if(kind==='retry-missed'&&!current.firstShot){const next=retryFessMissed(current);await commit({...state,activeRunId:next.id,runs:[...state.runs,next]},{destination:(next.kind==='quiz'?'#quizzes/':'#fess-mocks/')+encodeURIComponent(next.id)});}
 });
 const silence=()=>audio.pause();document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else if(active())tickPaper();});globalThis.addEventListener('pagehide',silence);
 return {render,leave(){rankContext=null;renderEpoch++;audio.pause();stopPaperTimer();},dispose(){renderEpoch++;stopPaperTimer();audio.dispose();globalThis.removeEventListener('pagehide',silence);}};
}
