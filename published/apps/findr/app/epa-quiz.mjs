import {createFessAudio} from './fess-audio.mjs';
import {createFessPersistence} from './fess-mock-engine.mjs?findr_release=first-shot';
import {setting,setSetting,compareAndSetSetting} from './db.mjs';

const preference='findr.epa.retry.v1';
const persistence=createFessPersistence({read:setting,write:setSetting,compareAndSet:compareAndSetSetting});
const reward=retry=>retry?25:50;
const profileKey=meta=>JSON.stringify([meta?.restoreEpoch??'',meta?.season??'',meta?.rank??0]);
const today=()=>new Date().toISOString().slice(0,10);
const $=id=>document.getElementById(id);
function node(tag,text,cls){
 const el=document.createElement(tag);
 if(text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
function button(text,click,primary=false){
 const b=node('button',text,primary?'primary':'');
 b.type='button';
 b.addEventListener('click',click);
 return b;
}
function savedMode(){
 try{return localStorage.getItem(preference)==='1';}catch{return false;}
}

// Both lists and direct lesson links share the default. A saved attempt owns
// its mode, so changing the default cannot upgrade an assisted score.
export function mountEpaSwitch(root,{retry=savedMode(),sound=true,change=()=>true}={}){
 if(!root)return;
 root.innerHTML=`<label>
  <span><strong id="epa-label">Retry until correct</strong><small id="epa-hint"></small></span>
  <input id="epa-retry" type="checkbox" role="switch" aria-labelledby="epa-label" aria-describedby="epa-hint">
 </label>`;
 const input=root.querySelector('input'),hint=root.querySelector('small');
 function refresh(){
  input.checked=retry;
  const ding=sound?'Correct answers ding.':'Quiz sound is off.';
  hint.innerHTML=retry?`${ding} <b>${reward(true)} XP</b> (half XP) for finishing.`:
   `<b>${reward(false)} XP</b> for a perfect score. Switch on for retries at half XP.`;
  hint.append(' One reward per quiz per day.');
 }
 input.addEventListener('change',()=>{
  const next=input.checked;
  if(change(next)!==false){
   retry=next;
   try{localStorage.setItem(preference,retry?'1':'0');}catch{
    refresh();hint.append(' This setting could not be saved.');return;
   }
  }
  refresh();
 });
 refresh();
 return {
  get retry(){return retry;},
  setSound(value){sound=value;refresh();},
  sync(){retry=savedMode();refresh();},
  forNext(value){root.querySelector('strong').textContent=value?'Retry until correct on the next attempt':'Retry until correct';}
 };
}

// The standalone EPA packs have no mock run IDs. Use a separate quiz key
// in the existing daily ledger without counting them as Prestige sections.
async function award(attempt){
 const {rankCycle,validRankCycle,revisionRankCredits,fieldRank,rankAfter,settleLevelWallet}=
  await import('./training-ranks.mjs?findr_release=foundry-glasshouse');
 const [initial,{createCourseLibrary},{createTrainingStore}]=await Promise.all([
  persistence.load(),import('./training-catalogue.mjs?findr_release=0.47.87'),import('./training-store.mjs')
 ]);
 const key='quiz:epa:'+attempt.pack.id,day=attempt.completedDay,cycle=rankCycle(initial);
 if(attempt.profile&&attempt.profile!==profileKey(cycle))return 'changed';
 if(cycle.replayDays?.[key]===day)return 'claimed';
 const [bank,{courses},progress]=await Promise.all([
  fetch('./data/fess-mocks.json').then(r=>{if(!r.ok)throw Error('Quiz bank unavailable');return r.json();}),
  createCourseLibrary().load(),createTrainingStore().load()
 ]);
 const result=await persistence.update(latest=>{
  const meta=rankCycle(latest);
  if(profileKey(meta)!==profileKey(cycle))return null;
  if(meta.replayDays?.[key]===day||day!==today())return null;
  const days=Object.fromEntries(Object.entries(meta.replayDays??{}).filter(([,date])=>date===day));
  const next={...latest,rankMeta:{...meta,replayDays:{...days,[key]:day},
   replayXP:(meta.replayXP??0)+reward(attempt.retry),arcadeSeq:meta.arcadeSeq+1}};
  const before=fieldRank(progress,courses,revisionRankCredits(latest,bank));
  const after=rankAfter(progress,courses,revisionRankCredits(next,bank),next.rankMeta,before);
  next.rankMeta=settleLevelWallet(next.rankMeta,before,after);
  if(!validRankCycle(next.rankMeta))throw Error('Could not verify XP');
  return next;
 });
 if(!result.conflict)return 'earned';
 if(profileKey(rankCycle(result.previous))!==profileKey(cycle))return 'changed';
 return day===today()?'claimed':'expired';
}

const validText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const allowedSource=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&s.length<=1000?u.href:null;}catch{return null;}};
function validate(p){
 if(!p||p.format!=='findr-private-quiz'||p.version!==1||typeof p.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,69}$/.test(p.id)||!validText(p.title,180)||!Array.isArray(p.questions)||p.questions.length<1||p.questions.length>100)throw Error('Choose a valid FINDR private quiz file with 1 to 100 questions.');
 const ids=new Set(),questions=p.questions.map(q=>{
  if(!q||!Number.isSafeInteger(q.number)||q.number<1||q.number>9999||ids.has(q.number)||!validText(q.question,1300)||!Array.isArray(q.options)||q.options.length<2||q.options.length>8||q.options.some(o=>!validText(o,600))||q.answer!==null&&(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)||!validText(q.explanation,1800))throw Error('The quiz has an invalid question, duplicate number or answer.');
  ids.add(q.number);
  const source=allowedSource(q.source);if(q.source&&!source)throw Error('Quiz sources must be safe HTTPS links.');
  return {number:q.number,question:q.question,options:q.options,answer:q.answer,explanation:q.explanation,source};
 });
 if(!questions.some(q=>q.answer!==null))throw Error('The quiz must contain at least one scored question.');
 return {format:p.format,version:1,id:p.id,title:p.title,description:validText(p.description,1000)?p.description:'',questions};
}

function mountQuiz(root,source){
 const key=root.dataset.attemptKey,host=$('quiz'),notice=$('notice');
 const builtin=validate(JSON.parse(source.textContent)),{questions}=builtin;
 const total=questions.filter(q=>q.answer!==null).length;
 const audio=createFessAudio();
 let session=null,saving=null,profileReady;
 function save(){
  try{localStorage.setItem(key,JSON.stringify(session));notice.textContent='Saved on this device.';}
  catch{notice.textContent='This browser could not save progress. Keep this tab open to continue.';}
 }
 function restore(){
  try{
   const raw=localStorage.getItem(key);
   if(!raw)return;
   const x=JSON.parse(raw),pack=validate(x.pack),len=questions.length;
   const validOption=(a,i)=>Number.isInteger(a)&&a>=0&&a<questions[i].options.length;
   if(JSON.stringify(pack)!==JSON.stringify(builtin)||!Array.isArray(x.answers)||x.answers.length!==len||
      x.answers.some((a,i)=>a!==null&&!validOption(a,i))||!Number.isInteger(x.cursor)||x.cursor<0||x.cursor>=len||
      !['quiz','results'].includes(x.screen))throw Error();
   const retry=x.retry===true;
   const misses=retry?x.misses:questions.map(()=>[]);
   if(!Array.isArray(misses)||misses.length!==len||misses.some((row,i)=>
     !Array.isArray(row)||row.length>questions[i].options.length||row.some(a=>!validOption(a,i)||a===questions[i].answer)))throw Error();
   if(retry&&questions.some((q,i)=>q.answer!==null&&x.answers[i]!==q.answer&&
     (x.answers[i]!==null||i<x.cursor||x.screen==='results')))throw Error();
   session={pack,answers:x.answers,cursor:x.cursor,screen:x.screen,reviewMissed:x.reviewMissed===true,
    retry,misses,completedDay:x.completedDay,receipt:x.receipt,profile:x.profile};
  }catch{notice.textContent='The saved attempt could not be read. You can start again.';}
 }
 // Remember which profile began the quiz even if another tab restores a
 // backup before marking. Old saves acquire their profile when resumed.
 function bindProfile(attempt){
  if(!attempt||attempt.profile||attempt.screen!=='quiz')return;
  profileReady=persistence.load().then(state=>{
   if(session!==attempt)return;
   let current=false;
   try{current=localStorage.getItem(key)===JSON.stringify(attempt);}catch{}
   attempt.profile=profileKey(state.rankMeta);
   if(current)save();
  }).catch(()=>{});
 }
 function start(retry){
  session={pack:builtin,answers:questions.map(()=>null),cursor:0,screen:'quiz',reviewMissed:false,
   retry,misses:questions.map(()=>[])};
  bindProfile(session);update();
 }
 restore();bindProfile(session);
 const mode=mountEpaSwitch(root,{
  retry:session?.screen==='quiz'?session.retry:savedMode(),
  change(retry){
   if(session?.screen==='quiz'){
    const started=session.cursor>0||session.answers.some(a=>a!==null)||session.misses.some(row=>row.length);
    if(started&&!confirm('Changing mode starts this quiz again and clears your current answers. Start again?'))return false;
    start(retry);
   }
   return true;
  }
 });
 function syncSound(){
  persistence.load().then(({soundEnabled})=>{audio.setEnabled(soundEnabled);mode.setSound(soundEnabled);}).catch(()=>{});
 }
 syncSound();
 window.addEventListener('pageshow',e=>{
  if(e.persisted){if(session?.screen!=='quiz')mode.sync();syncSound();}
 });
 window.addEventListener('pagehide',()=>audio.pause());
 $('start-quiz').addEventListener('click',()=>{if(!session)start(mode.retry);});
 function update(){save();render(true);}


 // A daily claim is atomic, including retries after an interrupted local save.
 function showReward(attempt){
  const xp=$('epa-xp');
  if(attempt.receipt==='pending'&&attempt.completedDay===today()){
   xp.textContent='Saving XP…';
   if(saving===attempt)return;
   saving=attempt;
   Promise.resolve(profileReady).then(()=>award(attempt)).then(receipt=>{
    if(session!==attempt)return;
    let current=false;
    try{current=localStorage.getItem(key)===JSON.stringify(attempt);}catch{}
    attempt.receipt=receipt;
    if(current)save();
    showReward(attempt);
   }).catch(()=>{
    if(session!==attempt)return;
    const el=$('epa-xp');
    el.textContent='XP could not be saved. ';
    el.append(button('Retry saving XP',()=>showReward(attempt)));
   }).finally(()=>{if(saving===attempt)saving=null;});
   return;
  }
  xp.textContent=attempt.receipt==='earned'?`+${reward(attempt.retry)} XP earned${attempt.retry?' · Half XP for retry mode':''}`:
   attempt.receipt==='claimed'?'XP already earned for this quiz today. Try again after midnight UTC.':
   attempt.receipt==='missed'?'Get every scored question correct for 50 XP, or switch on retries for 25 XP.':
   attempt.receipt==='changed'?'Your profile changed during the quiz. Start a new attempt to earn XP.':
   ['pending','expired'].includes(attempt.receipt)?'This attempt’s daily XP window has closed.':'';
 }
 function results(focus){
  const {answers,misses,retry,reviewMissed}=session;
  const score=questions.filter((q,i)=>q.answer!==null&&q.answer===answers[i]).length;
  const corrected=misses.filter(row=>row.length).length;
  const title=node('h3',`${score} / ${total} correct`);
  title.id='score';title.tabIndex=-1;host.append(title);
  if(retry)host.append(node('p',`${score-corrected} right first time · ${corrected} corrected on retry`));
  const xp=node('p');xp.id='epa-xp';xp.setAttribute('role','status');host.append(xp);
  if(score===total||session.receipt==='missed')showReward(session);
  const reviewCount=questions.length-total;
  host.append(node('p',`${count()} marked answers submitted. ${reviewCount} review-only question${reviewCount===1?'':'s'}.`,'dim'));
  const tools=node('div',undefined,'bar');
  const review=button(reviewMissed?'Show all questions':retry?'Show retried only':'Show missed only',()=>{
   session.reviewMissed=!reviewMissed;update();
  });
  review.setAttribute('aria-pressed',String(reviewMissed));
  if(retry&&!corrected)review.disabled=true;
  tools.append(review,button('Start again',()=>{
   if(confirm('Clear this attempt and start again?'))start(mode.retry);
  },true));
  host.append(tools);

  questions.forEach((q,i)=>{
   const a=answers[i],ok=q.answer===a,scored=q.answer!==null,redone=misses[i].length>0;
   if(reviewMissed&&(retry?!redone:scored&&ok))return;
   const row=node('details');
   const status=!scored?'Review only':redone?'Corrected':ok?'Correct':a===null?'Unanswered':'Incorrect';
   row.append(node('summary',`${q.number}. ${q.question} · ${status}`));
   if(redone)row.append(node('p','First answer: '+q.options[misses[i][0]],'bad'));
   row.append(node('p','Your answer: '+(a===null?'Not answered':q.options[a]),scored&&ok?'good':scored?'bad':''));
   if(scored)row.append(node('p','Best answer: '+q.options[q.answer],'good'));
   row.append(node('p',q.explanation));
   if(q.source){
    const link=node('a','Read the guidance');
    link.href=q.source;link.target='_blank';link.rel='noreferrer noopener';row.append(link);
   }
   host.append(row);
  });
  if(focus)title.focus();
 }
 function count(){return questions.filter((q,i)=>q.answer!==null&&session.answers[i]!==null).length;}
 function render(focus=false){
  host.replaceChildren();host.hidden=!session;$('starter').hidden=!!session;
  if(!session)return;
  const {answers,cursor,screen,retry}=session;
  mode.forNext(screen==='results');
  host.append(node('h2',retry?'Retry until correct':'Practice attempt'));
  if(builtin.description)host.append(node('p',builtin.description,'dim'));
  if(screen==='results'){results(focus);return;}
  const q=questions[cursor],guided=retry&&q.answer!==null,misses=session.misses[cursor];
  const bar=node('div',undefined,'bar'),tally=node('span','','dim');
  bar.append(node('span',`Question ${cursor+1} of ${questions.length}`),tally);
  const progress=node('progress');progress.max=total;progress.setAttribute('aria-label','Marked questions answered');
  const field=node('fieldset'),legend=node('legend',q.number+'. '+q.question);
  legend.tabIndex=-1;field.append(legend);
  if(q.answer===null)field.append(node('p','For review only. This question does not affect your score.','dim'));
  const feedback=node('p');
  feedback.id='epa-feedback';feedback.setAttribute('role','status');
  const last=cursor===questions.length-1;
  const nav=node('div',undefined,'bar'),back=button('Previous',()=>{session.cursor--;update();});
  back.disabled=cursor===0;
  const next=button(last?'Mark attempt':'Next',()=>{
   if(guided&&answers[cursor]!==q.answer)return;
   if(!last){session.cursor++;update();return;}
   const left=total-count();
   if(left&&!confirm(`Mark this attempt with ${left} unanswered scored question${left===1?'':'s'}?`))return;
   session.completedDay=today();
   session.receipt=questions.every((item,i)=>item.answer===null||item.answer===answers[i])?'pending':'missed';
   session.screen='results';update();
  },true);
  nav.append(back,next);

  const choices=q.options.map((option,i)=>{
   const label=node('label',undefined,'choice'),input=node('input');
   input.type='radio';input.name='answer';
   input.addEventListener('change',()=>{
    if(!input.checked||input.disabled)return;
    if(guided&&i!==q.answer)misses.push(i);
    else{
     answers[cursor]=i;
     if(guided){audio.unlock();audio.play('correct');}
    }
    save();refresh();
   });
   label.append(input,node('span',option));field.append(label);
   return {label,input};
  });
  // Update in place so a retry never restarts the narrator or moves the question.
  function refresh(){
   const n=count(),solved=guided&&answers[cursor]===q.answer;
   tally.textContent=`${n} / ${total} ${retry?'correct':'marked answers'}`;
   progress.value=n;
   next.disabled=guided&&!solved;
   choices.forEach(({label,input},i)=>{
    input.checked=answers[cursor]===i;
    input.disabled=solved||misses.includes(i);
    label.classList.toggle('epa-miss',misses.includes(i));
    label.classList.toggle('epa-hit',solved&&input.checked);
   });
   if(guided){
    feedback.className=solved?'good':misses.length?'bad':'dim';
    feedback.textContent=solved?'Correct!':misses.length?'Not quite. Try another answer.':'Choose the correct answer to continue.';
   }
  }
  refresh();
  host.append(bar,progress,field);
  if(guided)host.append(feedback);
  host.append(nav);
  if(focus)legend.focus();
 }
 render();
}

if(typeof document!=='undefined'){
 const root=$('epa-settings');
 if(root?.dataset.attemptKey)mountQuiz(root,$('public-quiz-data'));
 else{
  // Refresh either list after returning from a standalone page via Back.
  const sync=()=>{
   const mode=mountEpaSwitch($('epa-settings'));
   if(mode)persistence.load().then(state=>mode.setSound(state.soundEnabled)).catch(()=>{});
  };
  if(root)sync();
  window.addEventListener('pageshow',e=>{if(e.persisted)sync();});
 }
}
