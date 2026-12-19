import {checked,references,units,workbook,finalQuestions} from './british-standards-data.mjs?findr_release=standards-workbook';
export const standardsRoute='#training/@standards';
const key='findr:standards:2026-12:v1',examKey=key+':assessment';
const passMark=10;
const count=units.reduce((n,u)=>n+u.questions.length,0);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sources=(ids)=>'<ul class="bs-sources">'+ids.map(id=>{const [title,url,status]=references[id];return '<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a><small>'+esc(status)+'</small></li>';}).join('')+'</ul>';
export const standardsCard=()=>'<section class="training-continue bs-entry"><span class="training-kicker">FIELD KNOWLEDGE · UK</span><h2>British Standards: Fire &amp; Security</h2><p>Learn which document to reach for, what has changed and what you can sign off. '+units.length+' taught modules, '+count+' site scenarios and a final assessment.</p><a class="primary" href="'+standardsRoute+'">Open British Standards course</a></section>';
function read(){
 try{const raw=JSON.parse(localStorage.getItem(key)??'{}'),clean={};
 for(const u of units)if(raw?.[u.id]&&typeof raw[u.id]==='object'){
  clean[u.id]={};u.questions.forEach((_,i)=>{const v=raw[u.id][i];if(Number.isInteger(v)&&v>=0&&v<=2)clean[u.id][i]=v;});
 }return clean;
 }catch{return {};}
}
export function createStandardsCourse(app){
 let answers=read(),page='',pending=null,warning=false;
 function readExam(){
  try{const raw=JSON.parse(localStorage.getItem(examKey)??'{}'),marks={};
   finalQuestions.forEach((_,i)=>{const n=raw?.marks?.[i];if(Number.isInteger(n)&&n>=0&&n<3)marks[i]=n;});
   return {marks,submitted:raw?.submitted===true&&Object.keys(marks).length===finalQuestions.length};
  }catch{return {marks:{},submitted:false};}
 }
 let exam=readExam();
 const finalOptions=i=>{const opts=finalQuestions[i].options,n=[1,2,0,2,1,0,1,0,2,1,2,0][i];return opts.slice(n).concat(opts.slice(0,n));};
 const rightFinal=i=>finalOptions(i)[exam.marks[i]]===finalQuestions[i].correct;
 const finalScore=()=>finalQuestions.filter((_,i)=>rightFinal(i)).length;
 const options=(u,i)=>{const opts=u.questions[i].options,j=(units.indexOf(u)+i)%3;return opts.slice(j).concat(opts.slice(0,j));};
 const complete=u=>u.questions.every((_,i)=>options(u,i)[answers[u.id]?.[i]]===u.questions[i].correct);
 function exercise(u){
  const w=workbook[u.id];
  return '<section class="bs-panel bs-workbook"><span class="training-kicker">LEARNING OUTCOME</span><p><strong>'+esc(w.goal)+'</strong></p>'+w.teaching.map(([name,note])=>'<h3>'+esc(name)+'</h3><p>'+esc(note)+'</p>').join('')+'<details class="bs-details"><summary>References for this teaching</summary>'+sources(w.refs)+'</details></section><section class="bs-panel bs-workbook"><span class="training-kicker">WORKED SITE EXERCISE</span><h2>Try it on a job</h2><p>'+esc(w.case)+'</p><p><strong>Your task:</strong> '+esc(w.task)+'</p><details class="bs-details"><summary>Compare with a worked answer</summary><p>'+esc(w.model)+'</p>'+sources(w.refs)+'</details></section>';
 }
 function assessment(allDone){
  if(!allDone)return '<section class="bs-panel"><p>Pass all nine lessons first to open the final assessment.</p><a class="primary" href="'+standardsRoute+'">Return to lessons</a></section>';
  if(exam.submitted){
   const score=finalScore(),passed=score>=passMark;
   return '<div id="bs-exam-result" class="bs-panel" tabindex="-1" role="status"><h2>'+(passed?'Assessment passed':'Assessment not yet passed')+'</h2><p><strong>'+score+' / '+finalQuestions.length+'</strong> · pass mark '+passMark+' / '+finalQuestions.length+'</p><p>Review the explanations below. This is a FINDR practice result, not an accredited qualification.</p><button type="button" class="secondary" data-bs-exam-reset>Retake assessment</button></div>'+finalQuestions.map((answer,i)=>'<section class="bs-panel bs-feedback '+(rightFinal(i)?'is-correct':'')+'"><h3>'+(i+1)+'. '+esc(answer.prompt)+'</h3><p><strong>Your answer:</strong> '+esc(finalOptions(i)[exam.marks[i]])+'</p><p><strong>Best answer:</strong> '+esc(answer.correct)+'</p><p>'+esc(answer.why)+'</p>'+sources(answer.refs)+'</section>').join('');
  }
  const seen=Object.keys(exam.marks).length;
  return '<p class="bs-brief">12 questions · pass with 10 right · no timer. Change any answer before submitting. Explanations and references appear after you submit.</p>'+finalQuestions.map((question,i)=>'<fieldset class="bs-panel bs-exam-question"><legend>'+(i+1)+'. '+esc(question.prompt)+'</legend><div class="bs-options">'+finalOptions(i).map((answer,j)=>'<label><input type="radio" name="bs-exam-'+i+'" value="'+j+'" data-bs-exam="'+i+'" '+(exam.marks[i]===j?'checked':'')+'> '+esc(answer)+'</label>').join('')+'</div></fieldset>').join('')+'<p id="bs-exam-count" role="status">'+seen+' / '+finalQuestions.length+' answered</p><button type="button" class="primary" data-bs-exam-submit '+(seen===finalQuestions.length?'':'disabled')+'>Submit assessment</button>';
 }
 const safe=u=>u?.id??'';
 const href=u=>standardsRoute+'/'+safe(u);
 function redraw(focus){
  const u=units.find(u=>u.id===page);
  const passed=units.filter(complete).length;
  const allDone=passed===units.length;
  const stageTitle=u?u.title:page==='sources'?'Source register':page==='assessment'?'Final assessment':'British Standards: Fire & Security';
  let body='';
  if(u){
   const index=units.indexOf(u),next=units[index+1];
   body='<p class="bs-brief">'+esc(u.brief)+'</p><section class="bs-panel" aria-labelledby="bs-learn"><h2 id="bs-learn">What to know</h2>'+u.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'<details class="bs-details"><summary>Lesson references</summary>'+sources(u.refs)+'</details></section>'+exercise(u)+'<h2 class="bs-section">Site scenarios</h2><p class="bs-brief">Pick the best action or reference. Every answer has an explanation.</p>'+u.questions.map((q,i)=>{
    const chosen=answers[u.id]?.[i],opts=options(u,i),right=opts[chosen]===q.correct,locked=Number.isInteger(chosen);
    return '<section class="bs-panel bs-question" aria-labelledby="bs-q-'+i+'"><span class="training-kicker">SCENARIO '+(i+1)+' OF '+u.questions.length+'</span><h3 id="bs-q-'+i+'">'+esc(q.prompt)+'</h3><div class="bs-options">'+opts.map((opt,j)=>'<button type="button" class="secondary bs-answer" data-bs-choice="'+i+':'+j+'" '+(locked?'disabled':'')+' '+(chosen===j?'data-selected="true"':'')+'>'+esc(opt)+'</button>').join('')+'</div>'+(locked?'<div class="bs-feedback '+(right?'is-correct':'')+'" id="bs-result-'+i+'" tabindex="-1"><strong>'+(right?'Correct':'Not quite')+'</strong><p>'+esc(q.why)+'</p><details class="bs-details"><summary>Sources for this answer</summary>'+sources(q.refs)+'</details>'+(!right?'<button type="button" class="secondary" data-bs-retry="'+i+'">Try this scenario again</button>':'')+'</div>':'')+'</section>';
   }).join('')+'<footer class="bs-next">'+(complete(u)?'<p role="status"><strong>Lesson complete.</strong></p>':'')+'<a class="secondary" href="'+standardsRoute+'">All lessons</a>'+(complete(u)&&next?'<a class="primary" href="'+href(next)+'">Next lesson</a>':complete(u)&&allDone?'<a class="primary" href="'+standardsRoute+'/assessment">Final assessment</a>':'')+'</footer>';
  }else if(page==='assessment'){
   body=assessment(allDone);
  }else if(page==='sources'){
   const ids=Object.keys(references),drafts=ids.filter(id=>id==='draft'||id==='draftFia');
   body='<section class="bs-panel"><h2>Published references and regulator guidance</h2><p>Linked pages are publisher records, official guidance or links to authorised previews. Some full standards require paid access.</p>'+sources(ids.filter(id=>!drafts.includes(id)))+'</section><section class="bs-panel"><h2>Draft watch list</h2><p>Consultations are not published requirements.</p>'+sources(drafts)+'</section>';
  }else{
   const next=units.find(u=>!complete(u));
   body='<p class="bs-brief">Follow nine taught modules, compare your decisions with worked site examples, and finish with a scored assessment. Allow about 60–90 minutes, or take it one module at a time. Progress stays on this device.</p>'+(!allDone?'<a class="primary" href="'+href(next)+'">'+(passed?'Continue course':'Start course')+'</a>':'<p class="bs-complete" role="status">'+(exam.submitted&&finalScore()>=passMark?'Course complete · final assessment passed':'All lessons passed · final assessment ready')+'</p><a class="primary" href="'+standardsRoute+'/assessment">'+(exam.submitted?'See assessment result':'Open final assessment')+'</a>')+' <a class="secondary" href="'+standardsRoute+'/sources">Source register</a><div class="training-path bs-path">'+units.map((v,i)=>'<article class="training-stage"><span class="training-stage-marker" aria-hidden="true">'+(complete(v)?'✓':i+1)+'</span><div><h2>'+esc(v.title)+'</h2><p>'+esc(v.brief)+'</p></div><a class="secondary" href="'+href(v)+'" aria-label="'+(complete(v)?'Review ':'Open ')+esc(v.title)+'">'+(complete(v)?'Review':'Open')+'</a></article>').join('')+'</div>';
  }
  app.innerHTML='<section class="training-page bs-course"><a class="training-back" href="'+(u||['sources','assessment'].includes(page)?standardsRoute:'#training')+'">'+(u||['sources','assessment'].includes(page)?'British Standards course':'Training courses')+'</a><header class="training-hero"><div class="eyebrow">FINDR / BRITISH STANDARDS</div><h1 id="bs-title" tabindex="-1">'+esc(stageTitle)+'</h1><p>UK field training · sources checked '+esc(checked)+'</p><progress max="'+units.length+'" value="'+passed+'" aria-label="Lessons passed"></progress><p>'+passed+' / '+units.length+' lessons passed</p></header>'+body+(warning?'<p role="status">This browser could not save progress. Your answers work for this visit.</p>':'')+'<p class="training-disclaimer">Independent revision, not BSI-endorsed training or a compliance certificate. Check the full current reference and agreed project scope before live work.</p></section>';
  if(focus)app.querySelector(focus)?.focus({preventScroll:focus==='#bs-title'});
 }
 function saveExam(){
  try{localStorage.setItem(examKey,JSON.stringify(exam));warning=false;}catch{warning=true;}
 }
 function change(event){
  const t=event.target.closest('input[data-bs-exam]');
  if(!t||page!=='assessment'||exam.submitted||!units.every(complete))return;
  const i=Number(t.dataset.bsExam),j=Number(t.value);
  if(!finalQuestions[i]||![0,1,2].includes(j))return;
  exam.marks[i]=j;saveExam();
  const seen=Object.keys(exam.marks).length;
  app.querySelector('#bs-exam-count').textContent=seen+' / '+finalQuestions.length+' answered'+(warning?' · this browser could not save progress':'');
  app.querySelector('[data-bs-exam-submit]').disabled=seen!==finalQuestions.length;
 }
 function render(view){
  page=view;pending=null;redraw('#bs-title');
 }
 function click(event){
  if(!location.hash.startsWith(standardsRoute)||!app.querySelector('.bs-course'))return;
  const examAction=event.target.closest('[data-bs-exam-submit],[data-bs-exam-reset]');
  if(examAction&&page==='assessment'&&units.every(complete)){
   if(examAction.hasAttribute('data-bs-exam-reset')&&exam.submitted){exam={marks:{},submitted:false};saveExam();redraw('#bs-title');}
   else if(!exam.submitted&&Object.keys(exam.marks).length===finalQuestions.length){exam.submitted=true;saveExam();redraw('#bs-exam-result');}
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
