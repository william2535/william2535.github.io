import {voiceBar,tutorVoice} from './academy-voice.mjs';

// The existing question pack, lesson copy, sources, scoring and attempt
// storage stay in the standalone page. The illustrated tutor is optional.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 reader:'<rect x="10" y="4" width="28" height="40" rx="6"/><path d="M18 12h12m-3 10q6 4 0 8m-6-10q10 6 0 12m-6-14q15 8 0 16"/>',
 board:'<rect x="4" y="5" width="40" height="38" rx="4"/><rect x="13" y="14" width="16" height="16" rx="2"/><path d="M17 5v9m8-9v9M4 19h9m-9 6h9m4 5v13m7-13v13m5-24h8v7m-8-1h4v11h6"/>',
 door:'<path d="M7 43V5h31v38M7 5l23 6v35L7 42m18-14v-2M3 43h12m16 0h12"/>',
 person:'<circle cx="24" cy="15" r="9"/><path d="M6 43a18 15 0 0 1 36 0Z"/>',
 badge:'<rect x="5" y="10" width="38" height="31" rx="5"/><circle cx="17" cy="21" r="4"/><path d="M10 33a7 6 0 0 1 14 0m4-12h8m-8 7h8M20 10V4h8v6"/>',
 check:'<path d="M24 3L6 10v12q0 14 18 23 18-9 18-23V10Z"/><path d="M14 23l7 7 14-15"/>',
 note:'<rect x="8" y="7" width="32" height="37" rx="4"/><rect x="16" y="3" width="16" height="9" rx="2"/><path d="M15 20h18m-18 7h18m-18 7h11"/>',
 alert:'<path d="M22 6Q24 2 26 6L45 39Q47 43 43 43H5Q1 43 3 39Z M24 18v11m0 6v1"/>',
 search:'<circle cx="20" cy="20" r="15"/><path d="M31 31l12 12M13 20l5 5 9-10"/>',
 clock:'<circle cx="24" cy="24" r="20"/><path d="M24 12v13l8 5"/>',
 camera:'<path d="M7 7h34v17H7zM7 24l6 6h18l5-6M23 30v9h16m0-5v10M12 13h18m-18 5h4"/>',
 frame:'<path d="M4 15V4h11m18 0h11v11m0 18v11H33m-18 0H4V33"/><circle cx="24" cy="19" r="7"/><path d="M11 37q13-18 26 0"/>',
 disk:'<rect x="6" y="4" width="36" height="40" rx="5"/><circle cx="24" cy="21" r="11"/><path d="M23 21l11 10M12 38h6"/>',
 plane:'<path d="M3 3h42v42H3zM3 23h22m0 22V33m0-30v15m0 5h7m13 0h-4"/><circle cx="14" cy="13" r="4"/>',
 routes:'<circle cx="5" cy="24" r="3"/><circle cx="43" cy="24" r="3"/><path d="M8 24l9-14h14l9 14m-32 0 9 14h14l9-14"/>',
 truck:'<path d="M3 34V10h24v24H15m12 0V17h10l8 10v7h-4m-14 0h5"/> <circle cx="11" cy="36" r="5"/><circle cx="37" cy="36" r="5"/>',
 water:'<path d="M24 4Q10 22 10 30a14 14 0 1 0 28 0Q38 22 24 4Zm-7 25q-1 7 6 9"/>',
 drain:'<path d="M3 17h42v25H3zM8 23h32M8 29h32M8 35h32M12 17v25m12-25v25m12-25v25M24 1v10m-5-5 5 5 5-5"/>',
 box:'<path d="M4 13l20-9 20 9v23l-20 9L4 36Z M4 13l20 9 20-9m-20 9v23M14 8l20 9v9"/>',
 reel:'<circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="8"/><path d="M24 44h21"/>',
 hat:'<path d="M4 31h40v7H4zM8 31q0-17 11-19m10 0q11 2 11 19M19 24V9h10v15"/>',
 mask:'<rect x="4" y="6" width="40" height="36" rx="4"/><path d="M22 6v36m0-25L33 6m-11 22L44 6M22 39l22-22M30 42l14-14m-3 14 3-3"/>'
};
const panels={fire:'advanced-mxpro5',intruder:'honeywell-galaxy-mk7-keypad'};
function symbol(id){
 return panels[id]?`<img alt="" src="./panels/${panels[id]}.webp">`:`<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
}
// Each picture pairs a site observation with two contrasting interpretations.
// These checks never read or write the quiz's scored answers.
const cards={
 access:[
  ['reader Reader|board Controller|door Door','Your fob beeps but the door stays locked. What would tell you if the system granted access?','A reader beep','A controller event',1,'A beep tells you the reader responded. The controller event gives you the access decision.'],
  ['door Exit|alert Emergency|note Design','You’ve seen the normal exit button work. What else would you want to check?','The agreed emergency behaviour','The colour of the fob',0,'The normal request and the emergency release have different jobs. Follow the approved design for each.'],
  ['person Person|badge Credential|check Access','Before choosing a biometric reader, what’s the first question?','How many templates fit?','What purpose needs it?',1,'Start with the purpose and consider a less intrusive option.']
 ],
 cctv:[
  ['camera Camera|door Entrance|frame Detail','The entrance looks clear live. Where would you check whether a face can be made out later?','The exported recording','The lens label',0,'Play back a representative export with the entrance lighting as it will be in use.'],
  ['camera 4 streams|clock 30 days|disk Storage','Double the recording hours at the same bitrate. What happens to the footage size?','It stays the same','It doubles',1,'The recorder saves twice as many seconds. With continuous recording, four streams at 21.6 GB a day for 30 days come to 2,592 GB before overhead.'],
  ['camera View|mask Mask|disk Export','A neighbour’s window is outside the agreed purpose. Where should you verify the mask?','Live view only','Recording and export too',1,'Check what someone could actually retrieve.']
 ],
 env:[
  ['truck Van|water Leak|drain Drain','Which detail makes this leak especially urgent?','A nearby surface drain','The van colour',0,'The drain could carry pollution beyond the work area.'],
  ['note Survey|box Order|truck Delivery','Where can we prevent a surplus before it arrives?','In the skip','At the order stage',1,'An accurate survey helps avoid ordering material that will never be used.'],
  ['box Waste|truck Carrier|note Record','A collector offers to take the old batteries. What needs checking first?','The collection route and records','How soon they can leave',0,'The destination and paperwork have to be appropriate for the actual waste.']
 ],
 fire:[
  ['fire Panel|search Point|plane Zone plan','The display gives an address. What helps a person locate its area in this building?','The firmware version','An accurate zone plan',1,'Check that the location text and plan agree with the actual layout.'],
  ['note Scope|fire Panel|check Handover','You couldn’t test a function. What belongs in the record?','The limitation and its impact','A completed test result',0,'The next person needs to know which checks remain outstanding.']
 ],
 security:[
  ['board Equipment|routes Signalling|note Site brief','Which evidence shows whether the installed system meets the agreed need?','A device label alone','Results against the brief',1,'Equipment markings and the evidence for a finished installation answer different questions.'],
  ['alert Hazard|person People|check Controls','The corridor is now open to visitors. What has changed?','Who could be harmed','The tool model',0,'Check who uses the area before deciding how to protect it.']
 ],
 intruder:[
  ['intruder Alarm|routes Two paths|note Evidence','Does seeing two signalling paths establish that an intrusion was confirmed?','Yes, two paths prove it','No, check the evidence',1,'A second route for a signal and evidence confirming an alarm are separate issues.'],
  ['clock Hours|person Users|note Review','Night staff now occupy a previously empty area. What needs revisiting?','The operating assumptions','Only the logo on the panel',0,'Check the documented assumptions against today’s use of the building.']
 ],
 combined:[
  ['fire Fire|note Scope|intruder Intruder','You’ve switched from fire to intruder revision. What anchors your answer?','A familiar phrase','The system and requirement',1,'Read the scope before carrying across a term from another discipline.'],
  ['alert Risk|check Control|note Evidence','A sample was checked during maintenance. Which statement can you support?','Which sample was checked','Every function was verified',0,'Match your conclusion to the evidence and record the limits.']
 ],
 health:[
  ['alert Hazard|person People|check Controls','A previously empty corridor is now in use. What changes in your assessment?','Who could be affected','Only the date on the form',0,'Consider everyone using the space and review whether your controls still work.'],
  ['search Identify|check Reduce|hat PPE','Where does protective equipment fit in the hierarchy?','Always the first choice','For remaining exposure',1,'Start by considering whether you can remove the hazard altogether.'],
  ['reel Cable reel|search Route|truck Transport','What would you look at before moving a cable drum?','The load and the whole route','Only the last few steps',0,'Consider whether you can avoid the manual lift, then assess the task and suitable aids.']
 ]
};

const quiz=document.querySelector('#quiz'),source=document.querySelector('#public-quiz-data');
const data=JSON.parse(source.textContent);
const subject=data.id==='advanced-fess-health-and-safety'?'health':data.id.replace('fess-revision-','');
const pack=cards[subject],original=document.querySelector('.practice-help');
const lessons=subject==='health'?[
 ['Check the actual workplace',0,'Picture your usual work area with a new delivery route through it. Who is exposed now? Review the controls against that change.'],
 ['Choose controls in order',2,'Consider whether a different method could remove the hazard. Then consider what exposure remains and which protection is suitable.'],
 ['Plan the move',7,'A short trip can still involve awkward handling. Check the route, the load and who will be moving it before deciding how to proceed.']
].map(([title,index,example])=>({title,example,text:data.questions[index].explanation,link:data.questions[index].source})):
 [...original.querySelectorAll('details')].map(el=>({
  title:el.querySelector('summary').textContent,text:el.querySelector('p').textContent,
  example:el.querySelector('.read').textContent.replace(/^On site:\s*/i,''),link:el.querySelector('a')?.href
 }));
const home=document.createElement('section'),quizAudio=document.createElement('div');
home.className='ep-deck';
home.setAttribute('aria-label','Illustrated revision');
let index=0,answer=-1;

function draw(move=false){
 const {title,text,example,link}=lessons[index], [art,question,a,b,correct,why]=pack[index];
 const feedback=answer<0?'':(answer===2?'':answer===correct?'Exactly. ':'Let’s check that. ')+why;
 const speech=answer<0?title+'. '+text+' '+question+' '+a+' or '+b+'?':feedback+' Here’s how that looks on site. '+example;
 const last=index===lessons.length-1;
 const nodes=art.split('|').map(item=>{
  const [icon,...words]=item.split(' ');
  return `<div><i>${symbol(icon)}</i><strong>${esc(words.join(' '))}</strong></div>`;
 }).join('');
 home.innerHTML=`<div class="ep-head"><span>Learn first · ${index+1} / ${lessons.length}</span>
 ${quiz.hidden?'':'<button type="button" data-ep="return">Back to attempt</button>'}</div>
 <h2 tabindex="-1">${esc(title)}</h2>
 <div class="ep-art">${nodes}</div><p>${esc(text)}</p>
 ${voiceBar(speech)}
 <fieldset class="ep-try"><legend>${esc(question)}</legend>
 ${[a,b].map((x,i)=>`<button type="button" data-ep="${i}" aria-pressed="${answer===i}" class="${answer<0?'':i===correct?'ep-yes':i===answer?'ep-no':''}">${esc(x)}</button>`).join('')}
 </fieldset>
 <div role="status">${answer<0?'':`<p class="ep-feedback">${esc(feedback)}</p><strong>On site</strong><p>${esc(example)}</p>`}</div>
 <div class="ep-foot"><button type="button" data-ep="back" ${index?'':'disabled'}>‹ Back</button>
 <button class="primary" type="button" data-ep="${answer<0?'reveal':last?'return':'next'}">${answer<0?'Show example':last?(quiz.hidden?'Start quiz':'Back to attempt'):'Next lesson ›'}</button></div>
 ${link&&link.startsWith('https://')?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Read the guidance ↗</a>`:''}`;
 if(move){home.querySelector('h2').focus({preventScroll:true});home.scrollIntoView({block:'start'});}
 tutorVoice.activate(home);
}
home.addEventListener('click',e=>{
 const key=e.target.closest('[data-ep]')?.dataset.ep;
 if(!key)return;
 if(key==='return'){
  tutorVoice.stop();
  if(quiz.hidden)document.querySelector('#start-quiz').click();
  else{showQuestion();quizAudio.scrollIntoView({block:'start'});}
  return;
 }
 if(key==='next'||key==='back'){
  index=Math.max(0,Math.min(index+(key==='next'?1:-1),lessons.length-1));answer=-1;draw(true);
 }else if(['0','1','reveal'].includes(key)){
  answer=key==='reveal'?2:Number(key);draw();
  home.querySelector('.ep-feedback').scrollIntoView({block:'nearest'});
 }
});

function showQuestion(){
 if(quiz.hidden)return;
 home.hidden=true;quizAudio.hidden=false;
 const question=quiz.querySelector('legend')?.textContent;
 const spoken=question?[question,...[...quiz.querySelectorAll('.choice span')].map(x=>x.textContent)].join('. '):quiz.querySelector('#score')?.textContent;
 quizAudio.innerHTML=`<button type="button" class="ep-review">Review lesson</button>${voiceBar(spoken)}`;
 tutorVoice.activate(quizAudio);
}
quizAudio.addEventListener('click',e=>{
 if(!e.target.closest('.ep-review'))return;
 tutorVoice.stop();home.hidden=false;quizAudio.hidden=true;draw(true);
});
quiz.addEventListener('toggle',e=>{
 const row=e.target;
 if(row.tagName!=='DETAILS'||!row.open)return;
 if(!row.querySelector('.av-bar'))row.insertAdjacentHTML('beforeend',voiceBar([...row.querySelectorAll('summary,p')].map(x=>x.textContent).join('. ')));
 tutorVoice.activate(row);
},true);

if(pack?.length===lessons.length){
 document.querySelector('#starter').before(home);
 quiz.before(quizAudio);
 if(quiz.hidden){quizAudio.hidden=true;draw();}else showQuestion();
 if(original)original.hidden=true;
 new MutationObserver(()=>{showQuestion();}).observe(quiz,{childList:true});
}
