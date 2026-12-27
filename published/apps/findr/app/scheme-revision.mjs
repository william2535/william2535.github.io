import {recordingSlot} from './academy-recording-route.mjs';
import {mountRevision} from './academy-revision.mjs';
import {caseEntry,renderCase} from './revision-casework.mjs?findr_release=case-note-export';
import bafe from './bafe-content.mjs';
import ssaib from './ssaib-content.mjs?findr_release=revision-depth';
export const courses=[bafe,ssaib];
const base='#training/@schemes/',key='findr:scheme-revision:2026-12:v1:';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=(c,leaf)=>base+c.id+(leaf?'--'+leaf:'');
const cards=()=>courses.map(c=>'<section class="training-continue bs-entry"><span class="training-kicker">FIELD KNOWLEDGE · UK</span><h2>'+esc(c.title)+'</h2><p>'+esc(c.summary)+'</p><a class="primary" href="'+route(c)+'">Open '+c.id.toUpperCase()+' revision</a></section>').join('');
export const schemeCards=()=>'<div class="training-entry-grid scheme-entry">'+cards()+'</div>';
function get(c){
 const data={practice:{},mock:{},submitted:false};
 try {
  const raw=JSON.parse(localStorage.getItem(key+c.id)||'{}');
  for(const mod of c.modules){
   const answers={};
   mod.questions.forEach((_,i)=>{const v=raw?.practice?.[mod.id]?.[i];if(Number.isInteger(v)&&v>=0&&v<3)answers[i]=v;});
   data.practice[mod.id]=answers;
  }
  c.mock.forEach((_,i)=>{const v=raw?.mock?.[i];if(Number.isInteger(v)&&v>=0&&v<3)data.mock[i]=v;});
  data.submitted=raw?.submitted===true&&Object.keys(data.mock).length===c.mock.length;
 }catch{}
 return data;
}
export function createSchemeRevision(app){
 let c,mode,data,warning=false;
 const refs=ids=>'<ul class="bs-sources">'+ids.map(id=>{const [name,url,status]=c.sources[id];return '<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a><small>'+esc(status)+'</small></li>';}).join('')+'</ul>';
 const links=ids=>'<details class="bs-details"><summary>Check the references</summary>'+refs(ids)+'</details>';
 const passed=mod=>mod.questions.every((q,i)=>data.practice[mod.id]?.[i]===q.correct);
 const save=()=>{try{localStorage.setItem(key+c.id,JSON.stringify(data));warning=false;}catch{warning=true;}};
 const show=(q,i,mod)=>{
  const val=data.practice[mod.id]?.[i],seen=Number.isInteger(val),right=val===q.correct;
  return '<section class="bs-panel bs-question"><span class="training-kicker">PRACTICE '+(i+1)+'</span><h3>'+esc(q.prompt)+'</h3><div class="bs-options">'+q.options.map((a,j)=>'<button type="button" class="secondary bs-answer" data-scheme-answer="'+i+':'+j+'" '+(seen?'disabled':'')+' '+(val===j?'data-selected="true"':'')+'>'+esc(a)+'</button>').join('')+'</div>'+(seen?'<div id="scheme-feedback-'+i+'" class="bs-feedback '+(right?'is-correct':'')+'" tabindex="-1"><strong>'+(right?'Correct':'Not quite')+'</strong><p>'+esc(q.why)+'</p>'+links(q.refs)+(!right?'<button type="button" class="secondary" data-scheme-retry="'+i+'">Try again</button>':'')+'</div>':'')+'</section>';
 };
 function lesson(mod){
  const idx=c.modules.indexOf(mod),next=c.modules[idx+1];
  const go=next?'<a class="primary" href="'+route(c,next.id)+'">Next module</a>':'<a class="primary" href="'+route(c,'assessment')+'">Open the mock</a>';
  return '<section class="bs-panel bs-recall"><span class="training-kicker">START FROM MEMORY</span><h2>Closed-book recall</h2><p>'+esc(mod.recall[0])+'</p><details class="bs-details"><summary>Reveal key points</summary><p>'+esc(mod.recall[1])+'</p>'+refs(mod.refs)+'</details></section><section class="bs-panel"><h2>What you’ll learn</h2><p><strong>'+esc(mod.goal)+'</strong></p>'+mod.notes.map(a=>'<p>'+esc(a)+'</p>').join('')+links(mod.refs)+'</section><section class="bs-panel"><span class="training-kicker">WORKED SITE CASE</span><h2>Make the call</h2><p>'+esc(mod.case[0])+'</p><details class="bs-details"><summary>Compare with a worked answer</summary><p>'+esc(mod.case[1])+'</p>'+refs(mod.refs)+'</details></section><h2 class="bs-section">Practise this topic</h2>'+mod.questions.map((q,i)=>show(q,i,mod)).join('')+'<footer class="bs-next"><a class="secondary" href="'+route(c)+'">All modules</a>'+go+'</footer>';
 }
 function assess(){
  const len=c.mock.length,goal=Math.ceil(len*.75),seen=Object.keys(data.mock).length;
  if(!data.submitted)return '<p class="bs-brief">'+len+' original scenarios · '+goal+' correct is the FINDR practice target · no timer. Explanations and references appear after you submit.</p>'+c.mock.map((q,i)=>'<fieldset class="bs-panel bs-exam-question"><legend>'+(i+1)+'. '+esc(q.prompt)+'</legend><div class="bs-options">'+q.options.map((a,j)=>'<label><input type="radio" name="scheme-mock-'+i+'" value="'+j+'" data-scheme-mock="'+i+'" '+(data.mock[i]===j?'checked':'')+'> '+esc(a)+'</label>').join('')+'</div></fieldset>').join('')+'<p role="status" id="scheme-count">'+seen+' / '+len+' answered</p><button type="button" class="primary" data-scheme-submit '+(seen===len?'':'disabled')+'>Submit mock</button>';
  const right=i=>c.mock[i].correct===data.mock[i],score=c.mock.filter((_,i)=>right(i)).length;
  return '<section class="bs-panel" id="scheme-score" tabindex="-1"><h2>'+(score>=goal?'Practice target met':'Keep practising')+'</h2><p><strong>'+score+' / '+len+'</strong> · target '+goal+' / '+len+'</p><button class="secondary" data-scheme-reset type="button">Retake mock</button></section><section class="bs-panel"><h2>Where to revise next</h2><ul class="bs-topic-results">'+c.modules.map(mod=>{
   const group=c.mock.flatMap((q,i)=>q.module===mod.id?[i]:[]);
   return group.length?'<li><a href="'+route(c,mod.id)+'">'+esc(mod.title)+'</a><strong>'+group.filter(right).length+'/'+group.length+'</strong></li>':'';
  }).join('')+'</ul></section>'+c.mock.map((q,i)=>'<section class="bs-panel bs-feedback '+(right(i)?'is-correct':'')+'"><h3>'+(i+1)+'. '+esc(q.prompt)+'</h3><p><strong>Your answer:</strong> '+esc(q.options[data.mock[i]])+'</p><p><strong>Best answer:</strong> '+esc(q.options[q.correct])+'</p><p>'+esc(q.why)+'</p>'+links(q.refs)+'</section>').join('');
 }
 function draw(focus='#scheme-title'){
  if(!c){
   app.innerHTML='<section class="training-page bs-course"><a class="training-back" href="#training">Training courses</a><h1 id="scheme-title" tabindex="-1">Scheme revision</h1>'+cards()+'</section>';
   app.querySelector(focus)?.focus({preventScroll:true});return;
  }
  const m=c.modules.find(m=>m.id===mode),count=c.modules.filter(passed).length,sub=!!m||['assessment','sources','casework'].includes(mode),next=c.modules.find(m=>!passed(m));
  let html;
  if(m)html=lesson(m);
  else if(mode==='assessment')html=assess();
  else if(mode==='casework')html=renderCase(c.id,refs);
  else if(mode==='sources')html='<section class="bs-panel"><h2>Source register</h2><p>Use the live scheme documents to confirm requirements on a real job. This revision course does not replace the official scheme or assessment.</p>'+refs(Object.keys(c.sources))+'</section>';
  else html='<p class="bs-brief">'+esc(c.summary)+' Each module has closed-book recall, a fictional site case, practice questions and official sources. Your progress is saved on this device.</p><div class="bs-next">'+(next?'<a class="primary" href="'+route(c,next.id)+'">'+(count?'Continue revision':'Start revision')+'</a>':'')+' <a class="secondary" href="'+route(c,'assessment')+'">'+(data.submitted?'See mock result':'Take the mock')+'</a> <a class="secondary" href="'+route(c,'sources')+'">Source register</a></div>'+recordingSlot(c.id)+caseEntry(route(c,'casework'),c.id)+'<div class="training-path bs-path">'+c.modules.map((mod,i)=>'<article class="training-stage"><span class="training-stage-marker" aria-hidden="true">'+(passed(mod)?'✓':i+1)+'</span><div><h2>'+esc(mod.title)+'</h2><p>'+esc(mod.goal)+'</p></div><a class="secondary" href="'+route(c,mod.id)+'" aria-label="Open '+esc(mod.title)+'">Open</a></article>').join('')+'</div>';
  const title=m?.title??(mode==='assessment'?c.id.toUpperCase()+' practice mock':mode==='sources'?c.id.toUpperCase()+' source register':mode==='casework'?c.id.toUpperCase()+' extended case file':c.title);
  app.innerHTML='<section class="training-page bs-course"><a class="training-back" href="'+(sub?route(c):'#training')+'">'+(sub?c.id.toUpperCase()+' revision':'Training courses')+'</a><header class="training-hero"><div class="eyebrow">FINDR / '+c.id.toUpperCase()+' REVISION</div><h1 id="scheme-title" tabindex="-1">'+esc(title)+'</h1><p>Independent UK revision · sources checked 19 December 2026</p><progress max="'+c.modules.length+'" value="'+count+'" aria-label="Modules completed"></progress><p>'+count+' / '+c.modules.length+' modules passed</p></header>'+html+(warning?'<p role="status">Progress could not be saved on this device. You can still practise in this visit.</p>':'')+'<p class="training-disclaimer">Independent learning. Not endorsed by BAFE or SSAIB, not an official exam and not a qualification or certification. No XP is awarded.</p></section>';
  if(m)mountRevision(app,m,c.id,m.recall,null,focus);
  app.querySelector(focus)?.focus({preventScroll:focus==='#scheme-title'});
 }
 function render(view){
  const [id,leaf]=String(view??'').split('--');c=courses.find(x=>x.id===id);mode=leaf??'';warning=false;data=c?get(c):null;draw();
 }
 const active=()=>c&&location.hash.startsWith(base)&&app.querySelector('#scheme-title');
 function change(e){
  const t=e.target.closest('[data-scheme-mock]');
  if(!active()||mode!=='assessment'||!t||data.submitted)return;
  const i=Number(t.dataset.schemeMock),j=Number(t.value);
  if(!c.mock[i]||![0,1,2].includes(j))return;
  data.mock[i]=j;save();
  const seen=Object.keys(data.mock).length;
  app.querySelector('#scheme-count').textContent=seen+' / '+c.mock.length+' answered'+(warning?' · browser could not save':'');
  app.querySelector('[data-scheme-submit]').disabled=seen!==c.mock.length;
 }
 function click(e){
  if(!active())return;
  const special=e.target.closest('[data-scheme-submit],[data-scheme-reset]');
  if(special&&mode==='assessment'){
   if(special.hasAttribute('data-scheme-reset')&&data.submitted){data.mock={};data.submitted=false;save();draw();}
   else if(!data.submitted&&Object.keys(data.mock).length===c.mock.length){data.submitted=true;save();draw('#scheme-score');}
   return;
  }
  const btn=e.target.closest('[data-scheme-answer],[data-scheme-retry]'),mod=c.modules.find(m=>m.id===mode);
  if(!mod||!btn)return;
  const retry=btn.hasAttribute('data-scheme-retry'),[i,j]=(retry?btn.dataset.schemeRetry:btn.dataset.schemeAnswer).split(':').map(Number);
  if(!mod.questions[i])return;
  const values=data.practice[mod.id]??(data.practice[mod.id]={});
  if(retry&&values[i]!==mod.questions[i].correct)delete values[i];
  else if(!retry&&[0,1,2].includes(j)&&values[i]===undefined)values[i]=j;
  else return;
  save();draw(retry?'[data-scheme-answer="'+i+':0"]':'#scheme-feedback-'+i);
 }
 return {render,click,change};
}
