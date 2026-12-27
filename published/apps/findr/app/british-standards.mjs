import {recordingSlot} from './academy-recording-route.mjs';
import {mountRevision} from './academy-revision.mjs';
import {caseEntry,renderCase} from './revision-casework.mjs?findr_release=case-note-export';
import {checked,references,units,workbook,finalQuestions,revision,recall} from './british-standards-data.mjs?findr_release=standards-revision';
export const standardsRoute='#training/@standards';
const key='findr:standards:2026-12:v1',examKey=key+':assessment';
const revisionKey=key+':targeted',passMark=10;
const count=units.reduce((n,u)=>n+u.questions.length,0);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sources=(ids)=>'<ul class="bs-sources">'+ids.map(id=>{const [title,url,status]=references[id];return '<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a><small>'+esc(status)+'</small></li>';}).join('')+'</ul>';
export const standardsCard=()=>'<section class="training-continue bs-entry"><span class="training-kicker">FIELD KNOWLEDGE · UK</span><h2>British Standards Revision: Fire &amp; Security</h2><p>Learn which document to reach for, what has changed and what you can sign off. '+units.length+' modules with closed-book recall, '+count+' site scenarios and a mock with targeted follow-up.</p><a class="primary" href="'+standardsRoute+'">Open British Standards course</a></section>';
function read(){
 try{const raw=JSON.parse(localStorage.getItem(key)??'{}'),clean={};
 for(const u of units)if(raw?.[u.id]&&typeof raw[u.id]==='object'){
  clean[u.id]={};u.questions.forEach((_,i)=>{const v=raw[u.id][i];if(Number.isInteger(v)&&v>=0&&v<=2)clean[u.id][i]=v;});
 }return clean;
 }catch{return {};}
}
export function createStandardsCourse(app){
 let answers=read(),page='',pending=null,warning=false;
 function readExam(storageKey){
  try{const raw=JSON.parse(localStorage.getItem(storageKey)??'{}'),marks={};
   finalQuestions.forEach((_,i)=>{const n=raw?.marks?.[i];if(Number.isInteger(n)&&n>=0&&n<3)marks[i]=n;});
   return {marks,submitted:raw?.submitted===true&&Object.keys(marks).length===finalQuestions.length};
  }catch{return {marks:{},submitted:false};}
 }
 function readFollow(storageKey){
  try{const raw=JSON.parse(localStorage.getItem(storageKey)??'{}'),clean={};
   revision.forEach((_,i)=>{const v=raw?.[i];if(Number.isInteger(v)&&v>=0&&v<3)clean[i]=v;});return clean;
  }catch{return {};}
 }
 // Early practice and the final keep separate drafts, scores and targeted
 // revision. Existing final attempts stay on their original storage keys.
 const record=suffix=>({
  exam:readExam(examKey+suffix),follow:readFollow(revisionKey+suffix),
  examKey:examKey+suffix,revisionKey:revisionKey+suffix
 });
 const mock=record(':practice'),final=record('');
 let active,exam,follow,reviewPractice=false;
 const missed=()=>exam.submitted?revision.map((_,i)=>i).filter(i=>!rightFinal(i)):[];
 const drillOptions=i=>{const opts=revision[i][2].options,n=[2,0,1,2,1,0,0,2,1,0,2,1][i];return opts.slice(n).concat(opts.slice(0,n));};
 const drillResolved=i=>drillOptions(i)[follow[i]]===revision[i][2].correct;
 const practiceCount=()=>missed().filter(drillResolved).length;
 function drillLink(){
  const m=missed();return m.length?'<a class="primary" href="'+standardsRoute+'/revision">Revise missed topics</a>':'';
 }
 function topicResults(){
  const rows=units.map(u=>{
   const group=revision.map((a,i)=>a[0]===u.id?i:-1).filter(i=>i!==-1);
   if(!group.length)return '';
   const right=group.filter(rightFinal).length;
   return '<li><a href="'+href(u)+'">'+esc(u.title)+'</a><strong aria-label="'+right+' of '+group.length+' correct">'+right+'/'+group.length+'</strong></li>';
  }).join('');
  return '<section class="bs-panel"><h2>Mock breakdown by topic</h2><p>Use the missed topics to choose what to revise. These are FINDR practice scores, not predicted exam grades.</p><ul class="bs-topic-results">'+rows+'</ul></section>';
 }
 function targeted(practice){
  const indices=missed();
  if(!exam.submitted)return '<section class="bs-panel"><p>Finish the mock first to see a targeted revision set.</p><a class="primary" href="'+standardsRoute+'/assessment">'+(practice?'Open practice mock':'Open final assessment')+'</a></section>';
  if(!indices.length)return '<section class="bs-panel"><p>You got every mock question right. Pick a module for another closed-book recall or worked example.</p><a class="primary" href="'+standardsRoute+'">All modules</a></section>';
  return '<p class="bs-brief">Fresh scenarios on the skills you missed, not a replay of the mock. Your mock result does not change.</p><p class="bs-complete" role="status">'+practiceCount()+' / '+indices.length+' missed topics practised</p>'+indices.map(i=>{
   const [id,name,q]=revision[i],u=units.find(u=>u.id===id),chosen=follow[i],locked=Number.isInteger(chosen),right=drillResolved(i);
   return '<section class="bs-panel bs-question" aria-labelledby="bs-drill-'+i+'"><span class="training-kicker">'+esc(name)+'</span><h2 id="bs-drill-'+i+'">'+esc(q.prompt)+'</h2><div class="bs-options">'+drillOptions(i).map((a,j)=>'<button type="button" class="secondary bs-answer" data-bs-drill="'+i+':'+j+'" '+(locked?'disabled':'')+' '+(chosen===j?'data-selected="true"':'')+'>'+esc(a)+'</button>').join('')+'</div>'+(locked?'<div class="bs-feedback '+(right?'is-correct':'')+'" tabindex="-1" id="bs-drill-result-'+i+'"><strong>'+(right?'Correct':'Not quite')+'</strong><p>'+esc(q.why)+'</p><details class="bs-details"><summary>References for this decision</summary>'+sources(q.refs)+'</details><a class="secondary" href="'+href(u)+'">Revisit this module</a>'+(!right?' <button type="button" class="secondary" data-bs-drill-retry="'+i+'">Try a different answer</button>':'')+'</div>':'')+'</section>';
  }).join('')+'<a class="secondary" href="'+standardsRoute+'/assessment">Back to mock result</a>';
 }
 function recallCard(u){
  const [prompt,answer]=recall[u.id];
  return '<section class="bs-panel bs-recall"><span class="training-kicker">CLOSED-BOOK RECALL · 60 SECONDS</span><h2>Before you read</h2><p>'+esc(prompt)+'</p><p>Say it out loud or jot it down, then compare.</p><details class="bs-details"><summary>Reveal key points</summary><p>'+esc(answer)+'</p>'+sources(workbook[u.id].refs)+'</details></section>';
 }
 const finalOptions=i=>{const opts=finalQuestions[i].options,n=[1,2,0,2,1,0,1,0,2,1,2,0][i];return opts.slice(n).concat(opts.slice(0,n));};
 const rightFinal=i=>finalOptions(i)[exam.marks[i]]===finalQuestions[i].correct;
 const finalScore=()=>finalQuestions.filter((_,i)=>rightFinal(i)).length;
 const options=(u,i)=>{const opts=u.questions[i].options,j=(units.indexOf(u)+i)%3;return opts.slice(j).concat(opts.slice(0,j));};
 const complete=u=>u.questions.every((_,i)=>options(u,i)[answers[u.id]?.[i]]===u.questions[i].correct);
 function exercise(u){
  const w=workbook[u.id];
  return '<section class="bs-panel bs-workbook"><span class="training-kicker">LEARNING OUTCOME</span><p><strong>'+esc(w.goal)+'</strong></p>'+w.teaching.map(([name,note])=>'<h3>'+esc(name)+'</h3><p>'+esc(note)+'</p>').join('')+'<details class="bs-details"><summary>References for this teaching</summary>'+sources(w.refs)+'</details></section><section class="bs-panel bs-workbook"><span class="training-kicker">WORKED SITE EXERCISE</span><h2>Try it on a job</h2><p>'+esc(w.case)+'</p><p><strong>Your task:</strong> '+esc(w.task)+'</p><details class="bs-details"><summary>Compare with a worked answer</summary><p>'+esc(w.model)+'</p>'+sources(w.refs)+'</details></section>';
 }
 function assessment(practice){
  const notice=practice?'<p class="bs-brief">Use this mock to choose what to revise. Your practice score stays separate. Pass every lesson and then take the final assessment to complete the course.</p>':'';
  const reset=practice?'Retake practice mock':'Retake assessment';
  if(exam.submitted){
   const score=finalScore(),passed=score>=passMark;
   return notice+'<div id="bs-exam-result" class="bs-panel" tabindex="-1" role="status"><h2>'+(practice?'Practice mock result':passed?'Assessment passed':'Assessment not yet passed')+'</h2><p><strong>'+score+' / '+finalQuestions.length+'</strong> · '+(practice?'practice target':'pass mark')+' '+passMark+' / '+finalQuestions.length+'</p><p>Review why each answer is right and practise a new case on anything you missed.</p><div class="bs-next">'+drillLink()+' <button type="button" class="secondary" data-bs-exam-reset>'+reset+'</button></div></div>'+topicResults()+finalQuestions.map((answer,i)=>'<section class="bs-panel bs-feedback '+(rightFinal(i)?'is-correct':'')+'"><h3>'+(i+1)+'. '+esc(answer.prompt)+'</h3><p><strong>Your answer:</strong> '+esc(finalOptions(i)[exam.marks[i]])+'</p><p><strong>Best answer:</strong> '+esc(answer.correct)+'</p><p>'+esc(answer.why)+'</p>'+sources(answer.refs)+'</section>').join('');
  }
  const seen=Object.keys(exam.marks).length;
  return notice+'<p class="bs-brief">'+finalQuestions.length+' questions · '+(practice?'aim for ':'pass with ')+passMark+' right · no timer. Change any answer before submitting. Explanations and references appear after you submit.</p>'+finalQuestions.map((question,i)=>'<fieldset class="bs-panel bs-exam-question"><legend>'+(i+1)+'. '+esc(question.prompt)+'</legend><div class="bs-options">'+finalOptions(i).map((answer,j)=>'<label><input type="radio" name="bs-exam-'+i+'" value="'+j+'" data-bs-exam="'+i+'" '+(exam.marks[i]===j?'checked':'')+'> '+esc(answer)+'</label>').join('')+'</div></fieldset>').join('')+'<p id="bs-exam-count" role="status">'+seen+' / '+finalQuestions.length+' answered</p><button type="button" class="primary" data-bs-exam-submit '+(seen===finalQuestions.length?'':'disabled')+'>'+(practice?'Submit practice mock':'Submit assessment')+'</button>';
 }
 const safe=u=>u?.id??'';
 const href=u=>standardsRoute+'/'+safe(u);
 function redraw(focus){
  const u=units.find(u=>u.id===page);
  const passed=units.filter(complete).length;
  const allDone=passed===units.length;
  const practice=!allDone||reviewPractice;
  active=practice?mock:final;
  ({exam,follow}=active);
  const stageTitle=u?u.title:page==='sources'?'Source register':page==='assessment'?(practice?'Practice mock':'Final assessment'):page==='revision'?'Targeted revision':page==='casework'?'Extended standards case file':'British Standards Revision: Fire & Security';
  let body='';
  if(u){
   const index=units.indexOf(u),next=units.slice(index+1).find(v=>!complete(v))||units.find(v=>v!==u&&!complete(v));
   body='<p class="bs-brief">'+esc(u.brief)+'</p>'+recallCard(u)+'<section class="bs-panel" aria-labelledby="bs-learn"><h2 id="bs-learn">What to know</h2>'+u.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'<details class="bs-details"><summary>Lesson references</summary>'+sources(u.refs)+'</details></section>'+exercise(u)+'<h2 class="bs-section">Site scenarios</h2><p class="bs-brief">Pick the best action or reference. Every answer has an explanation.</p>'+u.questions.map((q,i)=>{
    const chosen=answers[u.id]?.[i],opts=options(u,i),right=opts[chosen]===q.correct,locked=Number.isInteger(chosen);
    return '<section class="bs-panel bs-question" aria-labelledby="bs-q-'+i+'"><span class="training-kicker">SCENARIO '+(i+1)+' OF '+u.questions.length+'</span><h3 id="bs-q-'+i+'">'+esc(q.prompt)+'</h3><div class="bs-options">'+opts.map((opt,j)=>'<button type="button" class="secondary bs-answer" data-bs-choice="'+i+':'+j+'" '+(locked?'disabled':'')+' '+(chosen===j?'data-selected="true"':'')+'>'+esc(opt)+'</button>').join('')+'</div>'+(locked?'<div class="bs-feedback '+(right?'is-correct':'')+'" id="bs-result-'+i+'" tabindex="-1"><strong>'+(right?'Correct':'Not quite')+'</strong><p>'+esc(q.why)+'</p><details class="bs-details"><summary>Sources for this answer</summary>'+sources(q.refs)+'</details>'+(!right?'<button type="button" class="secondary" data-bs-retry="'+i+'">Try this scenario again</button>':'')+'</div>':'')+'</section>';
   }).join('')+'<footer class="bs-next">'+(complete(u)?'<p role="status"><strong>Lesson complete.</strong></p>':'')+'<a class="secondary" href="'+standardsRoute+'">All lessons</a>'+(next?'<a class="primary" href="'+href(next)+'">Next lesson</a>':allDone?'<a class="primary" href="'+standardsRoute+'/assessment">Final assessment</a>':'')+'</footer>';
  }else if(page==='casework'){
   body=renderCase('standards',sources);
  }else if(page==='revision'){
   body=targeted(practice);
  }else if(page==='assessment'){
   const switcher=allDone&&Object.keys(mock.exam.marks).length?'<button type="button" class="secondary" data-bs-switch>'+(
    practice?'Return to final assessment':mock.exam.submitted?'Review practice mock':'Resume practice mock')+'</button>':'';
   body=switcher+assessment(practice);
  }else if(page==='sources'){
   const ids=Object.keys(references),drafts=ids.filter(id=>id==='draft'||id==='draftFia');
   body='<section class="bs-panel"><h2>Published references and regulator guidance</h2><p>Linked pages are publisher records, official guidance or links to authorised previews. Some full standards require paid access.</p>'+sources(ids.filter(id=>!drafts.includes(id)))+'</section><section class="bs-panel"><h2>Draft watch list</h2><p>Consultations are not published requirements.</p>'+sources(drafts)+'</section>';
  }else{
   const next=units.find(u=>!complete(u));
   body='<p class="bs-brief">Revise by doing: recall the rule, try the job scenario, then explain why. Finish with a scored mock and fresh scenarios for anything you missed. Allow about 60–90 minutes, or do a module at a time. Progress stays on this device.</p>'+(!allDone?'<a class="primary" href="'+href(next)+'">'+(passed?'Continue course':'Start course')+'</a> <a class="secondary" href="'+standardsRoute+'/assessment">'+(exam.submitted?'See practice result':Object.keys(exam.marks).length?'Resume practice mock':'Try the practice mock')+'</a>':'<p class="bs-complete" role="status">'+(exam.submitted&&finalScore()>=passMark?'Course complete · final assessment passed':'All lessons passed · final assessment ready')+'</p><a class="primary" href="'+standardsRoute+'/assessment">'+(exam.submitted?'See assessment result':'Open final assessment')+'</a>')+(missed().length?' '+drillLink():'')+' <a class="secondary" href="'+standardsRoute+'/sources">Source register</a>'+recordingSlot('standards')+caseEntry(standardsRoute+'/casework','standards')+'<div class="training-path bs-path">'+units.map((v,i)=>'<article class="training-stage"><span class="training-stage-marker" aria-hidden="true">'+(complete(v)?'✓':i+1)+'</span><div><h2>'+esc(v.title)+'</h2><p>'+esc(v.brief)+'</p></div><a class="secondary" href="'+href(v)+'" aria-label="'+(complete(v)?'Review ':'Open ')+esc(v.title)+'">'+(complete(v)?'Review':'Open')+'</a></article>').join('')+'</div>';
  }
  app.innerHTML='<section class="training-page bs-course"><a class="training-back" href="'+(u||['sources','assessment','revision','casework'].includes(page)?standardsRoute:'#training')+'">'+(u||['sources','assessment','revision','casework'].includes(page)?'British Standards course':'Training courses')+'</a><header class="training-hero"><div class="eyebrow">FINDR / BRITISH STANDARDS</div><h1 id="bs-title" tabindex="-1">'+esc(stageTitle)+'</h1><p>Independent UK revision · sources checked '+esc(checked)+'</p><progress max="'+units.length+'" value="'+passed+'" aria-label="Lessons passed"></progress><p>'+passed+' / '+units.length+' lessons passed</p></header>'+body+(warning?'<p role="status">This browser could not save progress. Your answers work for this visit.</p>':'')+'<p class="training-disclaimer">Independent revision, not BSI-endorsed training, an official EPA paper or a compliance certificate. Check the full reference and agreed project scope before live work.</p></section>';
  if(u)mountRevision(app,u,'standards',recall[u.id],workbook[u.id],focus);
  if(focus)app.querySelector(focus)?.focus({preventScroll:focus==='#bs-title'});
 }
 function saveExam(){
  try{localStorage.setItem(active.examKey,JSON.stringify(exam));warning=false;}catch{warning=true;}
 }
 function change(event){
  const t=event.target.closest('input[data-bs-exam]');
  if(!t||page!=='assessment'||exam.submitted)return;
  const i=Number(t.dataset.bsExam),j=Number(t.value);
  if(!finalQuestions[i]||![0,1,2].includes(j))return;
  exam.marks[i]=j;saveExam();
  const seen=Object.keys(exam.marks).length;
  app.querySelector('#bs-exam-count').textContent=seen+' / '+finalQuestions.length+' answered'+(warning?' · this browser could not save progress':'');
  app.querySelector('[data-bs-exam-submit]').disabled=seen!==finalQuestions.length;
 }
 function render(view){
  if(view!=='assessment'&&view!=='revision')reviewPractice=false;
  page=view;pending=null;redraw('#bs-title');
 }
 function click(event){
  if(!location.hash.startsWith(standardsRoute)||!app.querySelector('.bs-course'))return;
  if(page==='assessment'&&event.target.closest('[data-bs-switch]')&&units.every(complete)){
   reviewPractice=!reviewPractice;redraw('#bs-title');return;
  }
  const drill=event.target.closest('[data-bs-drill],[data-bs-drill-retry]');
  if(drill&&page==='revision'){
   const retry=drill.hasAttribute('data-bs-drill-retry'),[i,j]=(retry?drill.dataset.bsDrillRetry:drill.dataset.bsDrill).split(':').map(Number);
   if(!missed().includes(i))return;
   if(retry&&!drillResolved(i))delete follow[i];
   else if(!retry&&[0,1,2].includes(j)&&follow[i]===undefined)follow[i]=j;
   try{localStorage.setItem(active.revisionKey,JSON.stringify(follow));warning=false;}catch{warning=true;}
   redraw(retry?'[data-bs-drill="'+i+':0"]':'#bs-drill-result-'+i);
   return;
  }
  const examAction=event.target.closest('[data-bs-exam-submit],[data-bs-exam-reset]');
  if(examAction&&page==='assessment'){
   if(examAction.hasAttribute('data-bs-exam-reset')&&exam.submitted){active.exam=exam={marks:{},submitted:false};saveExam();redraw('#bs-title');}
   else if(!exam.submitted&&Object.keys(exam.marks).length===finalQuestions.length){exam.submitted=true;active.follow=follow={};try{localStorage.removeItem(active.revisionKey);}catch{}saveExam();redraw('#bs-exam-result');}
   return;
  }
  const t=event.target.closest('[data-bs-choice],[data-bs-retry]'),u=units.find(u=>u.id===page);
  if(!t||!u||pending)return;
  event.preventDefault();
  const retry=t.hasAttribute('data-bs-retry');
  const [i,j]=(retry?t.dataset.bsRetry:t.dataset.bsChoice).split(':').map(Number);
  if(!u.questions[i]||(!retry&&![0,1,2].includes(j)))return;
  pending=true;
  try{
   answers[u.id]??={};
   if(retry)delete answers[u.id][i];else if(answers[u.id][i]===undefined)answers[u.id][i]=j;
   try{localStorage.setItem(key,JSON.stringify(answers));warning=false;}catch{warning=true;}
   redraw(retry?'[data-bs-choice="'+i+':0"]':'#bs-result-'+i);
  }finally{pending=null;}
 }
 return {render,click,change};
}
