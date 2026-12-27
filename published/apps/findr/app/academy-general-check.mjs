import {certificatePDF} from './academy-general-certificate.mjs';
import {examReading,endReading,orders} from './academy-general-content.mjs';

// Attempts stay in memory. Save only a complete result, bound to this
// course revision. The name supplied for the PDF never enters storage.
const edition='2026-12-27.1';
const stamp=r=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(r.time);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,text,primary=false)=>`<button type="button" data-ag="${id}" class="${primary?'ag-primary':''}">${text}</button>`;
const randomIndex=n=>Math.floor(Math.random()*n);
const scope='FINDR records self-study on this device. Completion gives no professional accreditation, competence award or authority to certify a system.';
export function checkPass(course,record,topic){
 return !!(record&&record.edition===edition&&record.topic===topic&&Number.isSafeInteger(record.time)&&record.time>0&&record.time<=8640000000000000&&
  typeof record.serial==='string'&&/^[A-F0-9]{8}$/.test(record.serial)&&
  Array.isArray(record.picks)&&record.picks.length===5&&
  (course.exam.length===5?course.exam.every((q,i)=>q.correct===record.picks[i]):
    course.exam.length===5*course.questionsPerSkill&&[0,1,2,3,4].every(i=>{
     const answer=record.picks[i];
     return Number.isInteger(answer?.id)&&Math.floor(answer.id/course.questionsPerSkill)===i&&course.exam[answer.id].correct===answer.value;
    })));
}
export function createGeneralCheck(course,topic){
 const key='findr.general.pass.'+topic;
 let pass=null,run=null,stored=true;
 try{const r=JSON.parse(localStorage.getItem(key));if(checkPass(course,r,topic))pass=r;}catch{}
 function start({practice=false}={}){
  // Longer courses offer several new scenarios per skill. Sample every skill on each attempt.
  const list=Array.from({length:5},(_,i)=>{
   const id=course.questionsPerSkill?course.questionsPerSkill*i+randomIndex(course.questionsPerSkill):i;
   return {q:course.exam[id],id,i,order:orders[randomIndex(orders.length)]};
  });
  for(let i=list.length-1;i>0;i--){const j=randomIndex(i+1);[list[i],list[j]]=[list[j],list[i]];}
  run={list,at:0,picks:[],score:0,practice};
 }
 function answer(value){
  if(!run||!Number.isInteger(value)||value<0||value>2)return false;
  const item=run.list[run.at];
  if(!item)return false;
  run.picks[item.i]=item.order[value];
  if(run.picks[item.i]===item.q.correct)run.score++;
  if(++run.at===run.list.length&&run.score===run.list.length&&!run.practice&&!pass){
   const serial=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
   const picks=[...run.picks];
   if(course.questionsPerSkill)for(const {i,id} of run.list)picks[i]={id,value:run.picks[i]};
   const r={edition,topic,serial,time:Date.now(),picks};
   if(checkPass(course,r,topic)){
    pass=r;
    try{localStorage.setItem(key,JSON.stringify(r));}catch{stored=false;}
   }
  }
  return true;
 }
 function certificate(){
  if(!pass)return '';
  return `<section class="ag-award" aria-label="Certificate of completion">
   <b>✓ FINDR certificate of completion</b><small>${esc(course.title)} · 5 / 5 · ${stamp(pass)}</small>
   <label>Learner name<input type="text" data-award-name maxlength="54" autocomplete="name" placeholder="Name for your PDF" required></label>
   ${btn('pdf','Save certificate PDF',true)}<small role="status" data-award-status>${stored?'Your name appears only on the PDF.':'Storage is unavailable. Save the PDF before leaving.'}</small>
   <small>${scope}</small></section>`;
 }
 function savePDF(root){
  if(!checkPass(course,pass,topic))return;
  const input=root.querySelector('[data-award-name]'),status=root.querySelector('[data-award-status]');
  if(!input||!status)return;
  const name=input.value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
  if(!name||name.length>54){status.textContent='Enter your name, up to 54 characters.';input.focus();return;}
  try{
   const reference='FDR-'+topic.slice(0,4).toUpperCase()+'-'+pass.serial;
   const standards=topic==='network'?[...new Set(course.refs.map(r=>r[1].split(' · ')[0]))].slice(0,6):course.refs.map(r=>r[1].split(' · ')[0]).filter(s=>/^(?:BS|PD) /.test(s)).slice(0,6);
   const blob=certificatePDF({title:course.title,site:course.site,name,reference,day:stamp(pass),standards,practical:topic==='network'?course.steps.length:0});
   const a=document.createElement('a'),url=URL.createObjectURL(blob);
   a.href=url;a.download='FINDR-'+topic+'-certificate.pdf';a.rel='noopener';a.target='_blank';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   status.textContent='PDF ready. If it opens in a preview, use Share to save a copy.';
  }catch{status.textContent='Could not make the PDF. Please try again on this device.';}
 }
 function page(){
  const current=run.list[run.at],label=run.practice?'Practice check':'Knowledge check';
  if(current){
   const {q,order}=current;
   return {speech:examReading(q,order),html:`<article class="ag-step ag-exam">
    <span class="ag-kicker">${label} · ${run.at+1} of 5</span>
    <h1 tabindex="-1">${esc(q.ask)}</h1>
    <fieldset class="ag-choice" aria-label="Choose one answer">${order.map((v,i)=>btn('answer-'+run.at+'-'+i,'<i>'+(i+1)+'</i><span>'+esc(q.choices[v])+'</span>')).join('')}</fieldset>
    <small>Each choice counts. Feedback follows the last question.</small>
    <div class="ag-actions">${btn('exit','End check and review')}</div>
   </article>`};
  }
  const passed=run.score===5;
  const answers=run.list.map(({q,i})=>{
   const correct=q.correct===run.picks[i];
   return `<section class="ag-item"><b>${correct?'✓':'Review'} · ${esc(course.steps[q.step].tab)}</b><p>${esc(q.ask)}</p>
    ${correct?'':'<small>You chose '+esc(q.choices[run.picks[i]])+'</small>'}
    <strong>${esc(q.choices[q.correct])}</strong><p>${esc(q.why)}</p>
    <small>${esc(course.steps[q.step].reference)}</small>
    ${correct?'':btn('page-'+q.step,'Revisit this lesson')}</section>`;
  }).join('');
  const message='This was a practice check. Finish the course tasks and score five out of five in the knowledge check to earn your certificate.';
  return {speech:run.practice?`${run.score} out of five. ${message}`:endReading[+passed],html:`<article class="ag-step ag-exam">
   <span class="ag-kicker">${label} · ${run.score} / 5</span>
   <h1 tabindex="-1">${run.practice?'Practice results':passed?'You’ve completed the course':'What would you change?'}</h1>
   ${run.practice?'<p>'+message+'</p>':passed?certificate():'<p>Review the points you missed. Aim for 5 out of 5 in one check.</p>'}
   <div class="ag-actions">${btn('exit','Visit review')}${btn(run.practice?'practice':'check','Try a fresh check',!passed)}</div>
   ${answers}<div class="ag-actions">${btn('exit','Visit review')}<a href="#training">All training</a></div></article>`};
 }
 return {start,answer,page,savePDF,certificate,close(){run=null;},get active(){return !!run;},get index(){return run?.at;},get earned(){return !!pass;}};
}
