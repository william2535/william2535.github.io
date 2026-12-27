import {presentCues} from './academy-pointer.mjs';
import {generalCues} from './academy-illustration-general.mjs';
import {captureStudyScroll,restoreStudyScroll} from './academy-scroll.mjs';
import {recordingSlot} from './academy-recording-route.mjs';
// Short, unscored observation exercises. The drawings and job sheets are
// fictional. No hardware, electrical supply or maintenance record is accessed.
import {tutorVoice,voiceBar} from './academy-voice.mjs';

const offices='https://www.gov.uk/government/publications/fire-safety-risk-assessment-offices-and-shops/fire-safety-risk-assessment-offices-and-shops-accessible';
const scotland='https://www.gov.scot/publications/practical-fire-safety-guidance-existing-non-residential-premises-2/pages/';
const sources={
 eml:[
  [offices,'GOV.UK · England','Offices and shops, sections 5 and 7.1. Escape lighting, testing and records.'],
  [scotland+'7/','Scottish Government · Chapter 7','Paragraphs 287–295. Escape route lighting and operating modes.']
 ],
 extinguishers:[
  [offices,'GOV.UK · England','Offices and shops, sections 3.1 and 7.1. Portable equipment, maintenance and records.'],
  [scotland+'9/','Scottish Government · Chapter 9','Paragraphs 352–355 and table 8. Ratings, classes and accessibility.']
 ],
 both:[scotland+'4/','Scottish Government · Chapter 4','Paragraphs 118–119. Examples of routine checks and maintenance.']
};

// The example choices describe observations. Each selection gets its own
// explanation, including partial answers that stop short of the evidence.
const courses={
 eml:{
  title:'Emergency lighting',site:'Riverside Books',
  scope:'Follow an escape route and read the lighting records. Use the drawings only. Leave real switches and supplies alone.',
  steps:[
   {
    tab:'Route',title:'Can you see the next step?',
    tutor:'Imagine leaving the bookshop after dark. You can see the final exit, but there’s a step on the way. Emergency escape lighting helps people find their way out if the ordinary lights fail.',
    picture:'route',views:['Usual lighting','Power cut'],
    captions:['The doorway and the edge of the step are easy to see. Compare the power cut picture.','The sign stays visible. The step disappears into shadow. We need to flag that change of level.'],
    ask:'The sign is still lit. What else needs attention in the power cut picture?',
    answers:[
     ['The exit sign only','Look down from the sign towards the floor. Someone following the route still needs to see the step.'],
     ['The step before the door','Yes. The sign gives the direction, but you can lose sight of the change in level. Flag the exact spot for review.'],
     ['The number of ceiling fittings','Counting fittings can’t tell us whether the step is visible. Follow the path a person would take.']
    ],correct:1,
    tip:'Trace the route past turns, stairs and changes of level, right through the final exit.'
   },
   {
    tab:'Modes',title:'Why is one lamp dark?',
    tutor:'Back upstairs, the shop has two different fittings. The maintained lamp in this example stays lit in normal use and during a power cut. The non-maintained lamp comes on when the ordinary lighting fails.',
    picture:'modes',views:['Usual lighting','Power cut'],
    captions:['Lamp A is lit. Lamp B is dark. Switch the drawing to Power cut to compare them.','Both lamps are lit. Only B has changed from dark to lit.'],
    ask:'Which lamp shows the non-maintained pattern?',
    answers:[
     ['Lamp B','Spot on. It was dark in normal use and lit in the power cut picture. You needed both views to tell.'],
     ['Lamp A','A was already lit and stayed lit. Compare B across the same two pictures.']
    ],correct:0,
    tip:'Check the expected mode before treating a dark lamp as faulty. A single photograph can mislead.'
   },
   {
    tab:'Log',title:'How long did it stay on?',
    tutor:'Now we’ve seen a lamp light up. A short function test checks that response. A duration test looks at how long the lamp stays on. Typical records include monthly function checks and an annual full-duration test.',
    picture:'duration',views:['Function record','Duration record'],
    captions:['EL14 lit during a brief check. The record gives no evidence beyond that check.','The record for EL14 says it stayed lit for the full three hours specified on this fictional site.'],
    ask:'The manager wants evidence for the whole three hours. Which sheet answers that?',
    answers:[
     ['The short function check','We know the lamp came on. We can’t tell from this entry how long it kept going.'],
     ['A photograph of the lit lamp','That catches a moment. The request is about the whole period, so look for a timed result.'],
     ['The duration record for EL14','Exactly. You have the right fitting, the expected duration and the recorded outcome. Other sites may specify a different duration.']
    ],correct:2,
    tip:'Check the fitting ID, the kind of test and the recorded result. Use the site’s specified duration.'
   },
   {
    tab:'Handover',title:'Give the duty manager an update',
    tutor:'A different fitting, EL15, is above the rear step. The visit sheet says it lit during a short check. The step was hard to see on the practice recording. There’s no duration result for EL15.',
    picture:'emlNote',views:['Visit sheet','File on hand'],
    captions:['EL15 at the rear step lit in a short check. The step edge was difficult to see.','This three-hour record belongs to EL14 upstairs. Compare the last digit of the reference.'],
    ask:'Which note would you hand over now?',
    answers:[
     ['EL15 ran for three hours','The duration record is for EL14. A similar reference can easily put a result against the wrong fitting.'],
     ['EL15 lit in a short check. Flag the dark step and missing duration evidence.','You kept the short check, the visibility concern and the missing record separate. Report the concern promptly to the person managing the site.'],
     ['EL15 needs a new battery','We haven’t established a cause. Describe what was hard to see and which evidence is missing.']
    ],correct:1,
    tip:'A useful note names the fitting and location, describes the concern and makes clear what still needs checking.'
   }
  ]
 },
 extinguishers:{
  title:'Portable fire extinguishers',site:'Hawthorn Stationers',
  scope:'Read labels, spot access problems and check site notes. This exercise covers observation only. Follow the site emergency plan in a fire.',
  steps:[
   {
    tab:'Label',title:'What does 13A mean?',
    tutor:'The shop has a red extinguisher by the paper store. You can see 6 litres and 13A on its label. The letter A refers to solid materials such as paper and wood. The number before it describes the size of test fire the rating covers.',
    picture:'rating',views:['Read the label','Look closer'],
    captions:['The extinguisher has a site tag, a contents marking and a fire rating. Each serves a different purpose.','13A is a fire rating. The separate 6 L describes the amount of agent inside.'],
    ask:'Which entry belongs in the fire rating box?',
    answers:[
     ['6 litres','That’s the stated contents. Look for the number paired with the fire class letter.'],
     ['EX08','That’s the shop’s asset tag. It helps us find this cylinder again, but gives no fire rating.'],
     ['13A','Yes. Keep the number and letter together. The rating alone cannot tell you whether the overall provision suits this shop.']
    ],correct:2,
    tip:'Read the printed rating separately from the contents and site ID. A red body alone tells you very little.'
   },
   {
    tab:'Access',title:'What changed after delivery?',
    tutor:'We’ve identified EX08. It’s still on its stand, and you can see the sign beside it. Now look at the space in front. An extinguisher needs to be easy to reach.',
    picture:'boxes',views:['Before delivery','After delivery'],
    captions:['The space in front of EX08 is clear in the first picture. Compare it with the delivery picture.','Two cartons now block access to the stand. You can still see the top of the extinguisher.'],
    ask:'What would you raise with the shop manager after the delivery?',
    answers:[
     ['EX08 is present but cartons block access','Exactly. You can identify the unit and describe the obstruction. Raise it promptly so the site can address it.'],
     ['EX08 has gone missing','Look above the cartons. The extinguisher is still there. The problem is getting to it.'],
     ['Access is fine because the sign is visible','The sign helps you find the equipment. It doesn’t remove the obstruction in front of it.']
    ],correct:0,
    tip:'Look at the approach as well as the equipment. A visible sign and a clear approach are separate observations.'
   },
   {
    tab:'Records',title:'Which visit was a service?',
    tutor:'The shop keeps two kinds of records. A routine visual check picks up obvious problems. A competent person carries out maintenance. A common schedule is a monthly visual check and annual maintenance. Local arrangements can vary.',
    picture:'service',views:['Visual check','Service record'],
    captions:['The May entry records a visual check of EX08 at the paper store. Access was clear that day.','The April entry identifies EX08 and records annual maintenance by the service technician.'],
    ask:'Which entry supports a statement about the last recorded maintenance visit?',
    answers:[
     ['May, because it’s the newer entry','The date is later, but the entry only describes a visual check. Read what the visit actually covered.'],
     ['April, because it records maintenance on EX08','That’s the right evidence for this unit. Keep the later observation separately so the manager has both records.']
    ],correct:1,
    tip:'A recent visual check and a maintenance record can sit side by side. Match the asset, date and work described.'
   },
   {
    tab:'Handover',title:'Take over at the stockroom',
    tutor:'One more job before we leave. At the stockroom, EX09 is behind a delivery trolley. The only service sheet you’ve been given belongs to EX08 in the paper store.',
    picture:'extNote',views:['Stockroom','Service file'],
    captions:['The trolley is in front of EX09. Its location and the obstruction both matter.','The available sheet says EX08, paper store. We still need the record for the stockroom unit.'],
    ask:'Which handover would help the manager act?',
    answers:[
     ['Report the trolley at EX09 and ask for its own service record.','That identifies the immediate access concern and the missing evidence. A missing sheet here doesn’t establish that a service never happened.'],
     ['Record EX09 as serviced using the April sheet.','That sheet belongs to EX08. The short distance between rooms can’t make the records interchangeable.'],
     ['Report that EX09 has never been serviced.','We only know its record hasn’t been supplied. We also need to tell the manager about the trolley.']
    ],correct:0,
    tip:'Report access concerns promptly. Give the location and asset ID, then identify any record that still needs checking.'
   }
  ]
 }
};

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pill=(x,y,w,label,fill='#b0ffe1',ink='#082a28')=>
 `<rect x="${x}" y="${y}" width="${w}" height="24" rx="7" fill="${fill}"/><text x="${x+w/2}" y="${y+16}" text-anchor="middle" fill="${ink}" font-size="13" font-weight="780">${escape(label)}</text>`;
function lamp(x,on){
 return `<g transform="translate(${x},22)">
 ${on?'<path d="M-17 5H17L53 73H-53Z" fill="#fff089" opacity=".12"/><ellipse cy="73" rx="53" ry="5" fill="#fff2a2" opacity=".6"/>':''}
 <rect x="-32" y="-6" width="64" height="16" rx="5" fill="#97afbf"/>
 <rect x="-27" y="-2" width="54" height="10" rx="3" fill="${on?'#fff4bb':'#3d5060'}"/>
 </g>`;
}
function cylinder(x,y,tag){
 return `<g transform="translate(${x},${y})">
 <path d="M3 16Q-14 17 -12 42L-9 63" fill="none" stroke="#05090e" stroke-width="5"/>
 <path d="M20 17V5h23M20 5l21-4" stroke="#c7d6e3" stroke-width="5" fill="none" stroke-linecap="round"/>
 <rect x="1" y="15" width="41" height="83" rx="15" fill="#d73039"/><path d="M7 33V85" stroke="#ff7777" stroke-width="4" stroke-linecap="round"/>
 <rect x="7" y="37" width="29" height="33" rx="2" fill="#fff3df"/><path d="M12 46h19m-19 6h19m-19 6h14" stroke="#24282a" stroke-width="2"/>
 <path d="M-5 94h53v8H-5z" fill="#8fa6b9"/>${pill(-8,105,58,tag)}
 </g>`;
}
const logRows={
 duration:[['EL14','Function check','Lit during check'],['EL14','Duration test','3 hours observed']],
 service:[['EX08','12 May · Visual check','Access clear'],['EX08','14 April · Maintenance','Service recorded']],
 emlNote:[['EL15','Rear step · Short check','Lit · Step edge unclear'],['EL14','Upstairs · Duration test','3 hours observed']],
 extNote:[null,['EX08','Paper store · 14 April','Service recorded']]
};
const part=(name,value)=>`<tspan data-ag-part="${name}">${escape(value)}</tspan>`;
function logLine(text,start,end){
 const [a,b]=text.split(' · ');
 return b?part(start,a)+' · '+part(end,b):escape(a);
}
function diagram(kind,second){
 const on=second===1;
 let art='';
 if(kind==='route'){
  art=`<path fill="${on?'#101a28':'#31465a'}" d="M0 0h320v148H0z"/>
   <rect x="239" y="39" width="49" height="76" rx="3" fill="#17293c" stroke="#77889b" stroke-width="2"/>
   <circle cx="279" cy="78" r="3" fill="#f7e598"/>
   ${lamp(68,!on)}${lamp(216,true)}
   ${pill(253,8,57,'EXIT','#92ffbb')}
   <path d="M0 95H156V115H320V148H0Z" fill="${on?'#0d1420':'#121f31'}"/>
   <path d="M0 95H156V115H320" stroke="${on?'#172230':'#fef0af'}" stroke-width="4" fill="none"/>
   ${on?pill(96,116,103,'In shadow','#f7cb86'):pill(99,116,89,'One step','#ffeb9c')}`;
 }else if(kind==='modes'){
  art=`<path d="M160 12v116" stroke="#fff3" stroke-dasharray="4 6"/>${lamp(80,true)}${lamp(240,on)}
   ${pill(29,108,102,'A · Lit','#ffed97')}${pill(189,108,102,on?'B · Lit':'B · Dark',on?'#ffed97':'#c4d4e4')}`;
 }else if(kind==='rating'){
  art=`${cylinder(47,8,'EX08')}<path d="M85 45L128 22M85 77L128 125" stroke="#a1d4da" stroke-dasharray="3 4"/>
   <rect x="128" y="16" width="167" height="115" rx="11" fill="#f6f1dd"/>
   <g fill="#182c39"><text x="144" y="41" font-size="14" font-weight="700">WATER · ${part('contents','6 L')}</text>
   <path d="M144 51h135" stroke="#71838e"/><text x="144" y="91" font-size="37" font-weight="820" data-ag-part="rating">${part('number','13')}${part('letter','A')}</text></g>
   ${on?'<rect x="139" y="58" width="88" height="42" rx="7" fill="none" stroke="#027c68" stroke-width="3"/><text x="144" y="119" fill="#006f58" font-size="14" font-weight="720" data-ag-part="definition">Fire rating</text>':'<path d="M144 107h129m-129 7h95" stroke="#9eaaa3" stroke-width="3"/>'}`;
 }else if(kind==='boxes'||(kind==='extNote'&&!on)){
  art=`<path d="M0 109H320V148H0Z" fill="#34475e"/>
   ${pill(8,8,82,'Fire point','#be2a31','#ffffff')}${cylinder(100,8,kind==='extNote'?'EX09':'EX08')}
   ${kind==='extNote'?'<path d="M75 50H60V115H202" stroke="#e9e3c4" stroke-width="6" fill="none"/><rect x="69" y="65" width="133" height="45" rx="4" fill="#b7c7da"/><circle cx="82" cy="125" r="8" fill="#141b22"/><circle cx="190" cy="125" r="8" fill="#141b22"/>':
    on?'<path d="M67 48h79v64H67zM151 68h63v44h-63z" stroke="#ffe4ae" stroke-width="2" fill="#bd8b5a"/><path d="M100 48h15v64h-15zM176 68h12v44h-12z" fill="#e8c09c"/>':'<path d="M12 78h62m-14-14 14 14-14 14" stroke="#a4fad7" stroke-width="4" stroke-linecap="round" fill="none"/>'}
   ${pill(198,16,110,kind==='extNote'?'Trolley':on?'Cartons':'Clear space',on||kind==='extNote'?'#ffd095':'#a4fad7')}`;
 }else{
  const [asset,heading,note]=logRows[kind][second];
  art=`<rect x="25" y="12" width="270" height="124" rx="12" fill="#f6f3e7"/>
   <rect x="42" y="26" width="66" height="24" rx="7" fill="#123949"/>
   <text data-ag-part="asset" x="75" y="42" text-anchor="middle" fill="#c0ffe6" font-size="13" font-weight="780">${escape(asset.slice(0,-1))}${part('digit',asset.at(-1))}</text>
   <path d="M123 31h111m-111 10h76" stroke="#ced7d8" stroke-width="4"/>
   <text x="42" y="77" font-size="16" font-weight="780" fill="#212e44" data-ag-part="heading">${logLine(heading,kind==='service'?'date':'location','work')}</text>
   <text x="42" y="108" font-size="16" font-weight="620" fill="#006354" data-ag-part="result">${logLine(note,'lit','edge')}</text>`;
 }
 return `<svg aria-hidden="true" focusable="false" viewBox="0 0 320 148" width="320" height="148" font-family="system-ui, sans-serif">${art}</svg>`;
}

const button=(action,text,extra='')=>`<button type="button" data-ag="${action}" ${extra}>${text}</button>`;
const speakable=text=>text.replace(/\b(EL|EX)(\d)(\d)\b/g,(_,prefix,a,b)=>prefix.split('').join(' ')+' '+a+' '+b)
 .replace(/\b13A\b/g,'thirteen A').replace(/\b6 L\b/g,'six litres').replaceAll(' · ','. ');
const empty=()=>({page:0,misses:[0,0,0,0],done:[false,false,false,false],revisit:[false,false,false,false]});
function restore(key){
 try{
  const state=JSON.parse(localStorage.getItem(key));
  const valid=items=>Array.isArray(items)&&items.length===4&&items.every(n=>typeof n==='boolean');
  if(valid(state?.done)&&valid(state?.revisit)&&Number.isInteger(state.page)&&state.page>=0&&state.page<=4&&
    (state.page<4||state.done.every(Boolean))){
   if(!Array.isArray(state.misses)||state.misses.length!==4||!state.misses.every(n=>Number.isInteger(n)&&n>=0&&n<=3))state.misses=empty().misses;
   return state;
  }
 }catch{}
 return empty();
}
function reading(topic){
 const links=[...sources[topic],sources.both];
 return `<details class="ag-sources"><summary>Guidance and course scope</summary>
  <p>This fictional shop is in England. Check local guidance, the site risk assessment and equipment instructions for real work. These lessons give awareness only.</p>
  ${links.map(([url,label,section])=>`<a href="${url}" target="_blank" rel="noopener noreferrer"><b>${label} ↗</b><span>${section}</span></a>`).join('')}
  <small>Sources open online in a new tab. The exercises work offline once FINDR has cached them.</small></details>`;
}
function introduction(step){
 return [step.title,step.tutor,step.captions[0],step.ask,...step.answers.map(([option],i)=>'Option '+(i+1)+'. '+option.replace(/([^.!?])$/,'$1.'))].join(' ');
}
function review(course,state){
 return `<article class="ag-review"><span class="ag-kicker">Visit review</span><h1 tabindex="-1">What you can take away</h1>
  <p>Think back to ${course.site}. Could you describe the visit to someone who wasn’t there?</p>
  ${course.steps.map((step,i)=>button('page-'+i,`<b>${step.tab} · ${state.revisit[i]?'Worth another look':'Review'}</b><span>${step.tip}</span>`)).join('')}
  <div class="ag-actions">${button('replay','↺ Replay course','class="ag-primary"')}<a href="#training">All training</a></div></article>`;
}
function lesson(step,state,view,pick,course,hint){
 const i=state.page;
 const solved=state.done[i];
 const feedback=pick!==null?step.answers[pick][1]:'';
 const remaining=state.done.findIndex(done=>!done);
 const next=remaining===-1?'Review visit':i<3?'Next · '+course.steps[i+1].tab:'Return to first unfinished lesson';
 return `<article class="ag-step">
 <div class="ag-teach">
  <div class="ag-copy"><span class="ag-kicker">${i===3?'Your practical':'Lesson '+(i+1)+' of 3'}</span>
   <h1 tabindex="-1">${step.title}</h1><p>${step.tutor}</p>
  </div>
  <figure>
   <div class="ag-views" role="group" aria-label="Compare two views">${step.views.map((label,n)=>button('view-'+n,label,`aria-pressed="${view===n}"`)).join('')}</div>
   ${diagram(step.picture,view)}
   <figcaption aria-live="polite">${step.captions[view]}</figcaption>
  </figure>
 </div>
 <fieldset class="ag-choice"><legend>${step.ask}</legend>
  ${step.answers.map(([label],n)=>button('pick-'+n,`<i aria-hidden="true">${n===pick?(solved?'✓':'?'):n+1}</i><span>${label}</span>`,
   `aria-pressed="${n===pick}" ${solved?'disabled':''} class="${pick===n?(solved?'ag-right':'ag-miss'):''}"`)).join('')}
 </fieldset>
 ${feedback?`<div role="status" tabindex="-1" class="ag-feedback ${solved?'ag-solved':''}"><b>${solved?'That fits':'Have another look'}</b><p>${feedback}</p>${solved?`<p class="ag-tip">${step.tip}</p>`:'<small>Try another answer when you’re ready.</small>'}</div>`:''}
 ${!solved&&state.misses[i]>=3?`<div class="ag-hint">
  ${button('hint',hint?'Hide hint':'Hint',`aria-expanded="${hint}"`)}
  ${hint?`<p role="status">${step.tip}</p>`:''}</div>`:''}
 ${solved?`<div class="ag-actions">${button('again','Try again')}${button('next',next+' →','class="ag-primary"')}</div>`:''}
 </article>`;
}

/** The router owns the app container and calls this function’s return value on exit. */
export function mountGeneral(app,topic){
 if(!Object.hasOwn(courses,topic)){
  app.innerHTML='<p>Choose a course in <a href="#training">Training</a>.</p>';
  return ()=>{};
 }
 const course=courses[topic],key='findr.academy.general.v1.'+topic;
 const root=document.createElement('section');
 root.className='ag-general';root.setAttribute('aria-label',course.title);
 app.replaceChildren(root);
 let state=restore(key),view=0,pick=null,hint=false,closed=false,memoryOnly=false;
 let clearCues=()=>{};
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state));memoryOnly=false;}catch{memoryOnly=true;}
 }
 function draw(reason=''){
  const keepScroll=reason!=='page'?captureStudyScroll(root):null;
  if(closed)return;
  clearCues();
  if(reason==='hint'&&!hint&&view===1)reason='view';
  const index=state.page,step=course.steps[index],complete=state.done.every(Boolean);
  root.setAttribute("data-recording-unit","page-"+index);
  let speech;
  if(!step)speech=['Your visit review.',...course.steps.map(s=>s.tip)].join(' ');
  else if(reason==='hint'&&hint)speech=step.tip;
  else if(reason==='answer')speech=[step.answers[pick][1],state.done[index]?step.tip:'Try another answer when you’re ready.'].join(' ');
  else if(reason==='view')speech=[step.captions[view],step.ask].join(' ');
  else speech=introduction(step)+(state.done[index]?' '+step.answers[step.correct][1]:'');
  root.innerHTML=`<div class="ag-top"><a href="#training">‹ All training</a><span>Awareness · Unscored</span></div>
    <div class="ag-heading"><b>${course.title}</b><span>${course.site} · Fictional visit</span></div>
    ${index===0?recordingSlot('general-'+topic):''}
    <nav class="ag-tabs" aria-label="Course chapters">
     ${course.steps.map((item,i)=>button('page-'+i,`<small>${state.done[i]?'✓ ':''}${i===3?'Visit':'0'+(i+1)}</small>${item.tab}`,`aria-label="${item.tab}${state.done[i]?', reviewed':''}" ${index===i?'aria-current="step"':''}`)).join('')}
    </nav>
    ${voiceBar(speakable(speech))}
    ${step?lesson(step,state,view,pick,course,hint):review(course,state)}
    ${complete&&step?button('page-4','Open visit review','class="ag-review-link"'):''}
    <p class="ag-fine">${memoryOnly?'Progress stays on this page because device storage is unavailable.':'Your place is saved on this device.'} ${course.scope}</p>
    ${reading(topic)}`;
  if(root.isConnected){
   const host=root.querySelector('.ag-step,.ag-review');
   const stops=generalCues(host,{course,step,view,pick,reason,hint,speech,speakable});
   host.querySelectorAll('h1,p,legend,.ag-kicker,figure>svg,.ag-feedback b,.ag-feedback small').forEach(el=>el.setAttribute('data-tutor-obstacle',''));
   clearCues=presentCues(root,host,tutorVoice,speakable(speech),stops,{toggle:true});
  }
  tutorVoice.activate(root);
  if(keepScroll)restoreStudyScroll(keepScroll,root);
  if(!reason)return;
  const target=root.querySelector(reason==='hint'?'[data-ag="hint"]':reason==='view'?'[data-ag="view-'+view+'"]':reason==='answer'?'.ag-feedback':'h1');
  target?.focus({preventScroll:true});
  if(reason==='page')root.scrollIntoView({behavior:'instant',block:'start'});

 }
 function go(page){
  if(!Number.isInteger(page)||page<0||page>4||page===4&&!state.done.every(Boolean))return;
  state.page=page;hint=false;
  view=0;pick=state.done[page]?course.steps[page].correct:null;
  save();draw('page');
 }
 function act(e){
  const b=e.target.closest('button[data-ag]');
  if(closed||!b||b.disabled||!root.contains(b))return;
  const [cmd,n]=b.dataset.ag.split('-'),v=Number(n),i=state.page,step=course.steps[i];
  if(cmd==='page')return go(v);
  if(cmd==='replay'&&i===4){state=empty();return go(0);}
  if(!step)return;
  if(cmd==='view'&&(v===0||v===1)){view=v;draw('view');return;}
  if(cmd==='hint'&&!state.done[i]&&state.misses[i]>=3){hint=!hint;draw('hint');return;}
  if(cmd==='pick'&&!state.done[i]&&step.answers[v]){
   pick=v;state.done[i]=v===step.correct;
   if(!state.done[i]){state.revisit[i]=true;state.misses[i]=Math.min(3,state.misses[i]+1);}
   save();draw('answer');return;
  }
  if(cmd==='again'){state.misses[i]=0;state.done[i]=false;return go(i);}
  if(cmd==='next'&&state.done[i]){
   if(state.done.every(Boolean))return go(4);
   return go(i<3?i+1:state.done.indexOf(false));
  }
 }
 root.addEventListener('click',act);
 if(state.done[state.page])pick=course.steps[state.page].correct;
 save();draw();
 return ()=>{if(closed)return;closed=true;clearCues();root.removeEventListener('click',act);tutorVoice.leave();root.remove();};
}
