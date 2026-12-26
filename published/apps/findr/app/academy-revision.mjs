import {voiceBar,tutorVoice} from './academy-voice.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Each diagram describes evidence in the supplied fictional exercise. These
// are reading aids. They never change a question or an assessment decision.
const cases={
 basics:['drawing','Original 2017','Extension 2026','Which edition does the extension drawing actually specify?'],
 fire:['map','West wing','East wing','Follow one loop across the two zones. Which label needs checking?'],
 evacuation:['call','Speaker test','Refuge panel','Which two records would help you identify the locations?'],
 lighting:['light','Light on','Duration ?','Can a quick glance tell you how long the light stayed on?'],
 intruder:['signal','Local log','ARC receipt ?','Which end of the journey does the panel log describe?'],
 video:['camera','Daytime test','After dark ?','The depot needs a recording at night. What would you ask to see?'],
 doors:['door','Output seen','Door ajar','Look at the gap. Which part of the sequence is missing?'],
 suppression:['signal','Waterflow','Sprinkler East','Which side of this interface does the log describe?'],
 handover:['map','Panel label','Plan label','Start by comparing the two names for the same spot.'],
 certification:['paper','Website name','Quote name','Which organisation is actually quoting for the job?'],
 modules:['drawing','Maintenance','New wing','Would you expect to find the new work listed separately?'],
 evidence:['door','Input logged','Door action ?','How would someone reading the job sheet know what happened at the door?'],
 'job-certificates':['paper','Installer','Whole project','Who else worked on this project?'],
 boundaries:['light','Alarm service','Lighting ?','Look closely at what the contractor offered to cover.'],
 scope:['camera','Intruder','Cameras ?','Which part of the quote still needs evidence?'],
 'ssaib-intruder':['signal','App message','ARC record ?','Can you spot the missing record?'],
 'video-access':['camera','Midday clip','Night clip ?','What did the client ask to see at night?'],
 monitoring:['call','Alarm received','Response ?','Read the wording carefully. What was actually confirmed?'],
 'fire-crossovers':['drawing','Maintenance','Design ?','Compare the scope you’ve seen with the work on the quote.']
};
const drawings={
 paper:'<path d="M58 22h71l16 16v63H58zM128 22v17h17M73 46h38m-38 14h55M73 74h42"/><path d="M192 26h76v75h-76zM207 48h44m-44 14h29m-29 14h44"/>',
 drawing:'<path d="M27 99V42l55-24 55 24v57zm19-36h20v15H46zm50 36V65h21v34M192 99V38h96v61zM217 38v61m0-32h71"/><path stroke-dasharray="6 6" d="M137 75h55M166 52v47"/>',
 map:'<path d="M22 17h276v87H22zm138 0v46m0 25v16M22 68h54v36m217-43h-45V17"/><path stroke="#ffda38" d="M44 45h180v40H100V45"/><circle cx="100" cy="45" r="7"/><circle cx="224" cy="85" r="7"/>',
 signal:'<rect x="26" y="25" width="85" height="72" rx="6"/><path d="M39 40h58v21H39zm0 37h9m13 0h9m13 0h9M211 89h78V31h-78zm39 0v13m-19 0h38"/><path stroke="#ffda38" stroke-dasharray="6 8" d="M119 60h78"/>',
 door:'<path d="M26 98V25h104v73zm18-57h67v20H44zm0 37h6m14 0h6M197 100V16h79v84m-78-83 55 14v77l-55-9zM238 68h4"/><path stroke="#ffda38" d="M262 85h6m-6-22h6"/>',
 light:'<path d="M22 27h110v27H22zM27 54 5 96m121-42 21 42M76 59v37"/><circle cx="242" cy="64" r="39"/><path d="M242 36v28l18 9M230 15h24m-12 0v8" />',
 call:'<path d="M26 48h31l32-25v76L57 74H26zm80-7q16 21 0 40m10-53q30 32 0 66M203 23h65v79h-65zM220 39h29m-29 10h29m-29 10h29"/><circle cx="234" cy="80" r="7"/>',
 camera:'<path d="M28 26h83v41H28zm83 12 24-10v38l-24-10M69 67v24H41v-8M275 82a39 39 0 0 1-45-60 39 39 0 1 0 45 60zM272 23v20m-10-10h20M244 50h11m-5-5v10"/>'
};
export function evidence(id){
 const [kind,left,right,question]=cases[id];
 return `<figure class="ar-evidence"><svg viewBox="0 0 320 120" aria-hidden="true" fill="none" stroke="#8cefd8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${drawings[kind]}</svg>
 <div><b>${left}</b><b>${right}</b></div><figcaption>${question}</figcaption></figure>`;
}
export function revisionSlides(unit,scheme,recall,w){
 const id=scheme==='ssaib'&&unit.id==='intruder'?'ssaib-intruder':unit.id;
 return [
  ['Start from memory',recall[0]],['Compare your answer',recall[1]],
  ...unit.notes.map((note,i)=>[i===0?'What to look for':'A closer look',note]),
  ...(w?.teaching||[]),
  ['On this visit',w?[w.case,w.task].join(' '):unit.case[0]],
  ['How I’d explain it',w?w.model:unit.case[1]]
 ].map(([title,text],i,all)=>({title,text,picture:i===all.length-2||i===2?evidence(id):'',number:i+1}));
}
export function mountRevision(app,unit,scheme,recall,w,focus){
 const intro=app.querySelector('.bs-brief,.bs-recall'),practice=app.querySelector('.bs-section');
 if(!intro||!practice)return;
 const notes=document.createElement('details');notes.className='bs-details ar-notes';
 notes.innerHTML='<summary>Full lesson and references</summary>';
 const root=document.createElement('section');root.className='at-deck';
 intro.before(root,notes);
 while(notes.nextElementSibling&&notes.nextElementSibling!==practice)notes.append(notes.nextElementSibling);
 const slides=revisionSlides(unit,scheme,recall,w),key='findr.academy.revision.'+scheme+'.'+unit.id;
 let index=0;
 try{const n=Number(localStorage.getItem(key));if(Number.isInteger(n)&&n>0&&n<slides.length)index=n;}catch{}
 function show(read=true){
  const {title,text,picture}=slides[index],last=index===slides.length-1;
  root.innerHTML=`<div class="at-nav"><span class="training-kicker">Tutor · ${index+1} of ${slides.length}</span><button type="button" class="secondary" data-rev="practice">To questions ↓</button></div>
   <progress value="${index+1}" max="${slides.length}" aria-label="Teaching slides"></progress>
   <h2 tabindex="-1">${esc(title)}</h2><p>${esc(text)}</p>${picture}${voiceBar([title,text,picture?rootQuestion(picture):''].join('. '))}
   <div class="at-actions"><button type="button" class="secondary" data-rev="back" ${!index?'disabled':''}>‹ Back</button>
   <button type="button" class="primary" data-rev="${last?'practice':'next'}">${last?'Your turn':index===0?'Compare answers':index===slides.length-2?'Show worked answer':'Next'} →</button></div>`;
  if(read)tutorVoice.activate(root);
 }
 function rootQuestion(html){const el=document.createElement('div');el.innerHTML=html;return el.querySelector('figcaption').textContent;}
 root.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-rev]')?.dataset.rev;if(!cmd)return;
  if(cmd==='practice'){tutorVoice.stop();practice.tabIndex=-1;practice.focus({preventScroll:true});practice.scrollIntoView({block:'start'});return;}
  index=Math.min(slides.length-1,Math.max(0,index+(cmd==='next'?1:-1)));
  try{localStorage.setItem(key,index);}catch{}
  show();root.querySelector('h2').focus({preventScroll:true});root.scrollIntoView({block:'start'});
 });
 const target=focus&&app.querySelector(focus);
 show(!target?.closest('.bs-question'));
 for(const item of app.querySelectorAll('.bs-question')){
  const feedback=item.querySelector('.bs-feedback');
  const text=feedback?.innerText||[item.querySelector('h3')?.innerText,...Array.from(item.querySelectorAll('.bs-options button'),b=>b.innerText)].join('. ');
  item.insertAdjacentHTML('beforeend',voiceBar(text));
  if(target&&item.contains(target))tutorVoice.activate(item);
 }
}
