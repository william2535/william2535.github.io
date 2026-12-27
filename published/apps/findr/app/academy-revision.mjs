import {presentCues} from './academy-pointer.mjs';
import {markers,deckStops,scenarioStops} from './academy-evidence-pointer.mjs';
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
 handover:['labels','Panel label','Plan label','Start by comparing the two names for the same spot.'],
 certification:['paper','Website name','Quote name','Which organisation is actually quoting for the job?'],
 modules:['drawing','Maintenance','New wing','Would you expect to find the new work listed separately?'],
 evidence:['door','Input logged','Door action ?','How would someone reading the job sheet know what happened at the door?'],
 'job-certificates':['paper','Installer','Whole project','Who else worked on this project?'],
 boundaries:['alarmLight','Alarm service','Lighting ?','Look closely at what the contractor offered to cover.'],
 scope:['alarmCamera','Intruder','Cameras ?','Which part of the quote still needs evidence?'],
 'ssaib-intruder':['signal','App message','ARC record ?','Can you spot the missing record?'],
 'video-access':['camera','Midday clip','Night clip ?','What did the client ask to see at night?'],
 monitoring:['call','Alarm received','Response ?','Read the wording carefully. What was actually confirmed?'],
 'fire-crossovers':['drawing','Maintenance','Design ?','Compare the scope you’ve seen with the work on the quote.']
};
const panel='<rect x="26" y="25" width="85" height="72" rx="6"/><path d="M39 40h58v21H39zm0 37h9m13 0h9m13 0h9"/>';
const camera='<path d="M28 26h83v41H28zm83 12 24-10v38l-24-10M69 67v24H41v-8"/>';
const lamp='<path d="M22 27h110v27H22zM27 54 5 96m121-42 21 42M76 59v37"/>';
const drawings={
 labels:panel+'<path d="M184 17h116v87H184zM240 17v46m0 25v16M184 68h36v36"/><path stroke="#ffda38" d="M49 50h37m121-4h16"/>',
 alarmCamera:panel+'<g transform="translate(160 0)">'+camera+'</g>',
 alarmLight:panel+'<g transform="translate(160 0)">'+lamp+'</g>',
 paper:'<path d="M58 22h71l16 16v63H58zM128 22v17h17M73 46h38m-38 14h55M73 74h42"/><path d="M192 26h76v75h-76zM207 48h44m-44 14h29m-29 14h44"/>',
 drawing:'<path d="M27 99V42l55-24 55 24v57zm19-36h20v15H46zm50 36V65h21v34M192 99V38h96v61zM217 38v61m0-32h71"/><path stroke-dasharray="6 6" d="M137 75h55M166 52v47"/>',
 map:'<path d="M22 17h276v87H22zm138 0v46m0 25v16M22 68h54v36m217-43h-45V17"/><path stroke="#ffda38" d="M44 45h180v40H100V45"/><circle cx="100" cy="45" r="7"/><circle cx="224" cy="85" r="7"/>',
 signal:panel+'<path d="M211 89h78V31h-78zm39 0v13m-19 0h38"/><path stroke="#ffda38" stroke-dasharray="6 8" d="M119 60h78"/>',
 door:'<path d="M26 98V25h104v73zm18-57h67v20H44zm0 37h6m14 0h6M197 100V16h79v84m-78-83 55 14v77l-55-9zM238 68h4"/><path stroke="#ffda38" d="M262 85h6m-6-22h6"/>',
 light:lamp+'<circle cx="242" cy="64" r="39"/><path d="M242 36v28l18 9M230 15h24m-12 0v8" />',
 call:'<path d="M26 48h31l32-25v76L57 74H26zm80-7q16 21 0 40m10-53q30 32 0 66M203 23h65v79h-65zM220 39h29m-29 10h29m-29 10h29"/><circle cx="234" cy="80" r="7"/>',
 camera:camera+'<path d="M275 82a39 39 0 0 1-45-60 39 39 0 1 0 45 60zM272 23v20m-10-10h20M244 50h11m-5-5v10"/>'
};
export function evidence(id){
 const [kind,left,right,question]=cases[id];
 return `<figure class="ar-evidence"><svg viewBox="0 0 320 120" aria-hidden="true" fill="none" stroke="#8cefd8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${drawings[kind]}${markers(kind)}</svg>
 <div><b>${left}</b><b>${right}</b></div><figcaption>${question}</figcaption></figure>`;
}
export function revisionSlides(unit,scheme,recall,w){
 const id=fileId(unit,scheme);
 return [
  ['Start from memory',recall[0]],['Compare your answer',recall[1]],
  ...unit.notes.map((note,i)=>[i===0?'What to look for':'A closer look',note]),
  ...(w?.teaching||[]),
  ['On this visit',w?[w.case,w.task].join(' '):unit.case[0]],
  ['How I’d explain it',w?w.model:unit.case[1]]
 ].map(([title,text],i,all)=>({title,text,picture:i===all.length-2||i===2?evidence(id):'',number:i+1}));
}
// Each line is a proposed entry in the visit record. Only the fictional case
// above it counts as evidence. 0 = supported, 1 = needs evidence, 2 = contradicted.
const checks={
 basics:[
  [0,'The certificate describes the earlier installation.','The year on the certificate ties it to the earlier work. Keep it with that part of the job.'],
  [2,'The extension drawing has already updated the edition.','Read the second sentence again. The newer drawing repeats the old edition.'],
  [1,'The design lead has agreed which edition applies to the extension.','No decision from the design lead is in the file. A contract clause and a recorded decision are different pieces of evidence.']
 ],
 fire:[
  [1,'The east label is the one we should keep.','The drawing and location disagree. Nobody has established which source is correct.'],
  [0,'The two detection zones share a loop.','The case gives one physical loop and two detection zones. Trace the yellow route across both areas.'],
  [2,'The engineer has verified the correct wing on site.','The file explicitly says that verification has yet to happen. Keep the discrepancy visible.']
 ],
 evacuation:[
  [2,'The handover sheets list the tested locations.','Both entries lack locations. A general statement cannot tell you which area was covered.'],
  [1,'The caller and the person at the refuge panel could hear each other.','A lit panel is a visual observation. There is no account of a conversation in either direction.'],
  [0,'Someone recorded that the refuge panel lit up.','That is the exact limit of the second entry. Preserve the wording without inferring a successful call.']
 ],
 lighting:[
  [0,'The fitting came on during the test.','The case gives a direct observation of operation. That part can go in your record.'],
  [1,'The fitting ran for the full required time.','A duration result is missing. A light coming on tells you nothing about when it went out.'],
  [2,'The file contains the lighting measurement.','The project asks for a measurement, but the case says neither record is available.']
 ],
 intruder:[
  [1,'The replacement is suitable for the conditions in the outbuilding.','You have heard a claim about grade. There is no evidence about the actual environment.'],
  [2,'The receiving centre record is available to compare.','The file specifically says the ARC record is unavailable.'],
  [0,'A local event appeared in the panel log.','The local panel recorded the test. Keep that finding separate from anything at the receiving centre.']
 ],
 video:[
  [2,'The agreed task is limited to a daytime live view.','The brief asks for useful recordings at the gate after dark. That changes both the time and the evidence needed.'],
  [0,'The client asked for a copy on a personal messaging account.','This records the request only. It gives no evidence of an approved transfer route.'],
  [1,'The recording gives useful detail at night.','The handover took place during the day. There is no representative night playback result.']
 ],
 doors:[
  [0,'The leaf moved after the output operated.','The record describes two observations. You can include the output and movement separately.'],
  [2,'FD12 reached the fully closed position.','The leaf stopped short. That is an observed failure of the requested end state.'],
  [1,'A later retest showed that the defect had been fixed.','The case ends with the door short of its closed position. No later result appears in the evidence.']
 ],
 suppression:[
  [1,'The sprinkler contractor has completed all maintenance.','Witnessing this event does not establish maintenance of the whole system. That evidence belongs in a separate record.'],
  [0,'The panel displayed the expected East indication.','The panel log identifies the interface signal. Record exactly what appeared.'],
  [2,'A suppression maintenance record was supplied for review.','The case explicitly states that this record has not been supplied.']
 ],
 handover:[
  [2,'The held-open door completed its closing action.','The door was observed failing to close. That is a definite result.'],
  [1,'The receiving centre would receive the second signal.','Nobody tested the second signal. Keep its outcome open even though the first one arrived.'],
  [0,'The call point showed its intended zone.','Record that indication separately from the plan discrepancy. One observation cannot resolve the other.']
 ],
 certification:[
  [2,'The quote and website name the same legal entity.','The case gives different organisations. A similar trading name would not resolve this.'],
  [0,'The quote includes design and installation.','Both activities are on the quote. Keep them separate when you check the provider.'],
  [1,'The bidder is registered for both activities.','Nothing here shows the bidder’s current register entry for either activity.']
 ],
 modules:[
  [0,'The contractor has a maintenance entry on the register.','That entry is present. Use its exact scope when describing the contractor.'],
  [1,'An appropriate organisation has agreed to commission the new wing.','The offer to extend the system names no verified commissioning arrangement.'],
  [2,'The entry shown includes the design module.','The entry shown lists maintenance only. That contradicts this description of the entry.']
 ],
 evidence:[
  [1,'The door responded correctly to the alarm.','The panel input tells you what arrived at the panel. Nobody checked the linked action.'],
  [2,'The drawing agrees with the existing records.','The discrepancy is in the first sentence. Keep it visible in the handover.'],
  [0,'The panel displayed an alarm input.','That observation is the one result available from the panel. Remote receipt is a separate question.']
 ],
 'job-certificates':[
  [0,'Three providers share the project.','The record identifies different parties for design, installation and commissioning.'],
  [2,'The installer alone carried out all three activities.','The case explicitly assigns the work to three providers.'],
  [1,'The certification body has agreed to the proposed paperwork.','The suggestion came from someone on the project. The file gives no decision from the certification body.']
 ],
 boundaries:[
  [2,'The enquiry covers only the communal alarm.','The brief also names emergency lighting, evacuation alert and a risk assessment.'],
  [1,'The bidder has suitable scope for the emergency lighting work.','The only evidence presented concerns alarm maintenance. Check lighting separately.'],
  [0,'The bidder presented an SP203-1 Maintenance entry.','You can name that specific activity. The other services still need their own evidence.']
 ],
 scope:[
  [1,'A suitably scoped provider has been allocated to the cameras.','The quote names camera work. It gives you no matching provider schedule for it.'],
  [0,'The schedule shows intruder work.','You can record this discipline against the schedule shown.'],
  [2,'The schedule lists access control alongside intruder.','The schedule covers intruder only. The extra discipline appears in the quote.']
 ],
 'ssaib-intruder':[
  [0,'A client notification and a local event are available.','These are the two records the engineer has actually seen.'],
  [2,'An ARC record was available for comparison.','The case explicitly says that record is missing.'],
  [1,'The contracted monitoring service handled this event.','A message to the client cannot tell you what the monitoring service received or did.']
 ],
 'video-access':[
  [1,'The door moved as the design intended.','The observed light gives an output indication. The physical movement is still unknown.'],
  [2,'The client only needs a clear midday picture.','The requirement is an overnight recording. A midday image answers a different question.'],
  [0,'The test record includes an output light.','That observation can be retained even while the physical outcome remains open.']
 ],
 monitoring:[
  [2,'Current response status is confirmed in the file.','The file specifically lacks current status confirmation. Read what the quote claims separately.'],
  [0,'The monitoring record shows one alarm receipt.','You have direct evidence for one received event. Keep that finding.'],
  [1,'The site currently has the quoted response arrangement.','The record proves receipt only. The current arrangements still need checking with the authorised provider.']
 ],
 'fire-crossovers':[
  [0,'The contractor has fire alarm maintenance scope.','The entry names SP203-1 Maintenance. Record that activity as shown.'],
  [1,'The provider for emergency lighting installation is suitably certified.','The quoted work extends beyond the maintenance evidence. Nothing here establishes the lighting scope.'],
  [2,'The quote is solely for routine alarm maintenance.','The quote asks for new design and lighting installation. Compare the activities before comparing the names.']
 ]
};

// Change one item of evidence and revisit the exact claim that was still open.
// The visit above and the published teaching notes stay unchanged.
export const updates={
 basics:['A signed decision has arrived. The design lead now confirms the edition for the proposed extension and its interfaces.',0,'You can now cite the decision for the new work. Keep the earlier certificate with the original system.'],
 fire:['A reconciled site record confirms the point is in the west wing. The east label was the error.',2,'You have a verified location now. Keeping the east label would conflict with it.'],
 evacuation:['The outstation record says the caller heard the operator, but the operator could not hear the caller.',2,'Only one direction worked. The earlier light still tells you nothing about intelligibility.'],
 lighting:['A timed record for this fitting now shows it ran for the full specified duration.',0,'That closes the duration question. The stair measurement is still a separate gap.'],
 intruder:['The product record and the verified conditions for this outbuilding have been compared. The device is recorded as suitable for that environment.',0,'You have evidence of environmental suitability now. The missing ARC record still matters.'],
 video:['An authorised night playback shows the gate detail cannot be made out.',2,'The condition has finally been checked and the detail was missing. You can now report an observed shortfall.'],
 doors:['A second witnessed test after repair records FD12 reaching the fully closed position.',0,'Keep both results. The retest provides a new outcome without changing what happened on the first visit.'],
 suppression:['A contractor’s service record confirms that maintenance on the west section is still outstanding.',2,'One outstanding section rules out the claim that all maintenance is complete. The East indication still stands.'],
 handover:['The agreed follow-up test now has a matching receiving centre receipt for the second signal.',0,'You have a result for the second signal now. The plan and the door still need separate attention.'],
 certification:['The bidder’s current registration shows installation only. The organisation named on the quote matches that entry.',2,'Matching the organisation resolves one doubt. The entry still excludes the design work in this claim.'],
 modules:['The client supplies a signed commissioning appointment and the relevant scope for the appointed organisation.',0,'That supports the commissioning appointment. Check the design and installation responsibilities separately.'],
 evidence:['A witnessed follow-up records that the door failed to perform its specified action.',2,'A physical result replaces the earlier uncertainty. Keep the panel indication as a separate observation.'],
 'job-certificates':['The certification body has reviewed this exact proposal and rejected it in writing.',2,'You now have a decision on the proposed paperwork. It says the opposite of the draft entry.'],
 boundaries:['The current schedule for this same bidder confirms scope for the requested emergency lighting activity.',0,'You can support that activity now. You still need evidence for the other services in the brief.'],
 scope:['A named provider accepts the camera work. Its current schedule covers the quoted camera activity.',0,'The allocation and scope now match. Access control remains a separate question.'],
 'ssaib-intruder':['A later investigation confirms the notification only reached the app. The monitoring service received nothing.',2,'That is direct evidence about remote handling. Keep the earlier local and app observations.'],
 'video-access':['The specified door action has since been witnessed and recorded exactly as designed.',0,'The physical action is now evidenced. The overnight recording still needs its own result.'],
 monitoring:['The authorised provider confirms that the quoted response arrangement is currently inactive.',2,'Now you can describe the current status. It does not change the fact that the alarm was received.'],
 'fire-crossovers':['The provider supplies a current certificate covering the emergency lighting installation in this quote.',0,'That new evidence covers the lighting activity. It leaves the alarm design question open.']
};

const labels=['Supported','Still open','Contradicted'];
const fileId=(unit,scheme)=>scheme==='ssaib'&&unit.id==='intruder'?'ssaib-intruder':unit.id;
export function caseLines(unit,scheme){
 return checks[fileId(unit,scheme)].map(([answer,claim,reason])=>({answer,claim,reason}));
}
const join=(...parts)=>parts.filter(Boolean).map(x=>/[.!?]$/.test(x)?x:x+'.').join(' ');
function readProgress(key,slides){
 const blank={index:0,order:[0,1,2],decisions:[],round:0,change:-1};
 try{
  const index=Number(localStorage.getItem(key)),stored=JSON.parse(localStorage.getItem(key+'.check-v1'));
  if(Number.isInteger(index)&&index>0&&index<slides.length)blank.index=index;
  if(!stored||!Array.isArray(stored.order)||!stored.order.length||stored.order.length>3||
    new Set(stored.order).size!==stored.order.length||!stored.order.every(i=>[0,1,2].includes(i))||
    !Array.isArray(stored.decisions)||stored.decisions.length>stored.order.length||
    !stored.decisions.every(i=>[0,1,2].includes(i))||!Number.isSafeInteger(stored.round)||stored.round<0)return blank;
  return {...blank,order:stored.order,decisions:stored.decisions,round:stored.round,change:[0,1,2].includes(stored.change)?stored.change:-1};
 }catch{return blank;}
}
export function mountRevision(app,unit,scheme,recall,w,focus){
 const intro=app.querySelector('.bs-brief,.bs-recall'),practice=app.querySelector('.bs-section');
 if(!intro||!practice)return;
 const notes=document.createElement('details');notes.className='bs-details ar-notes';
 notes.innerHTML='<summary>Full lesson and references</summary>';
 const root=document.createElement('section');root.className='at-deck ar-deck';root.setAttribute('data-recording-unit',unit.id);
 intro.before(root,notes);
 while(notes.nextElementSibling&&notes.nextElementSibling!==practice)notes.append(notes.nextElementSibling);
 const slides=revisionSlides(unit,scheme,recall,w),key='findr.academy.revision.'+scheme+'.'+unit.id;
 const lines=caseLines(unit,scheme),caseAt=slides.length-2,state=readProgress(key,slides);
 const id=fileId(unit,scheme);
 let step=Math.max(0,state.decisions.length-1);
 let clear=()=>{},active;
 // The lesson and scenario replays share one voice. Release the previous
 // drawing whenever the learner switches between them, including on replay.
 function connect(container,host,text,stops,start){
  if(host?.ownerDocument){
   const present=()=>{
    if(active===host)return;
    clear();
    active=host;
    clear=presentCues(container,host,tutorVoice,text,stops(),{toggle:true});
   };
   container.querySelector('[data-voice-text]').addEventListener('click',e=>{
    if(e.target.closest('[data-voice]'))present();
   });
   if(start)present();
  }
  if(start)tutorVoice.activate(container);
 }
 const btn=(cmd,copy,cls='secondary',attrs='')=>`<button type="button" class="${cls}" data-rev="${cmd}" ${attrs}>${esc(copy)}</button>`;
 const hint='Supported means the file says so. Still open means there is not enough evidence. Contradicted means the file says the opposite.';
 function save(){
  try{localStorage.setItem(key,state.index);localStorage.setItem(key+'.check-v1',JSON.stringify(state));}catch{}
 }
 function show(read=true,comment=false){
  const {order,decisions,index}=state,last=index===caseAt+1,checking=index===caseAt;
  const slide=slides[index],{title,text,picture}=slide;
  const record=cases[fileId(unit,scheme)];
  const prefix=checking?'Job notes':last?'Worked handover':index<2?'Recall':'Learn';
  let speech=join(index===0?'Before we look at the notes, talk me through this one.':index===1?'Let’s compare. Listen for anything you left out.':title,text,...(picture?record.slice(1):[]));
  let content=`<h2 tabindex="-1">${esc(title)}</h2><p>${esc(text)}</p>${picture}`;
  const missed=order.filter((line,i)=>decisions[i]!==lines[line].answer);
  const completed=decisions.length===order.length;
  let nextText=index===0?'Compare answers':last?'Your turn':index===caseAt-1?'Check the file':'Next';
  if(checking){
   const row=lines[order[step]],choice=decisions[step],ready=choice!==undefined,correct=choice===row.answer;
   const feedback=ready?join(correct?'You’ve got it.':'You chose '+labels[choice]+'. I’d mark this one '+labels[row.answer]+'.',row.reason):'';
   const help=step===0&&!state.round;
   const prompt='Which verdict fits this line?';
   speech=comment?feedback:join(step===0?'I’ve got a visit record for you. Let’s check what we can stand behind.':'Here’s the next line.',step===0?text:'',row.claim,prompt,...labels,feedback);
   content=`<h2 tabindex="-1">Check the job notes</h2>
    ${step?`<details class="ar-key"><summary>Check the visit again</summary><div class="ar-job">${picture}<p>${esc(text)}</p></div></details>`:`<div class="ar-job">${picture}<p>${esc(text)}</p></div>`}
    <section class="ar-claim"><span>Draft entry · ${step+1} / ${order.length}</span>
    <strong>“${esc(row.claim)}”</strong></section>
    <details class="ar-key"><summary>How to judge each line</summary><p>${esc(hint)}</p></details>
    <fieldset class="ar-judge"><legend>${prompt}</legend>${labels.map((label,i)=>btn('pick-'+i,label,'secondary '+(ready&&i===row.answer?'ar-right':i===choice?'ar-wrong':''),`aria-pressed="${choice===i}" ${ready?'disabled':''}`)).join('')}</fieldset>
    ${ready?`<div role="status" class="ar-result ${correct?'ar-good':''}" tabindex="-1"><strong>${correct?'✓ Good call':'Your verdict was '+esc(labels[choice])+' · '+esc(labels[row.answer])}</strong><p>${esc(row.reason)}</p></div>`:help?'<small>Try all three. These checks leave your assessment score unchanged.</small>':''}`;
   nextText=step===order.length-1?'Compare handover':'Next line';
  }
  if(last){
   const count=order.length-missed.length;
   const summary=completed?(missed.length?count+' of '+order.length+' right on this round':'✓ You accounted for every line'):'Try the job notes';
   const [incoming,answer,why]=updates[fileId(unit,scheme)],open=lines.find(x=>x.answer===1);
   const reviewed=state.change!==-1;
   const followUp=reviewed?join(state.change===answer?'Exactly.':'I’d put this under '+labels[answer]+'.',why):'';
   const challenge=completed?`<section class="ar-update"><strong>One more call from site</strong><p>${esc(incoming)}</p>
    <p>Would you change your verdict on this line?</p><b>“${esc(open.claim)}”</b>
    <fieldset class="ar-judge"><legend>What can you say now?</legend>${labels.map((label,i)=>btn('change-'+i,label,'secondary '+(reviewed&&i===answer?'ar-right':state.change===i?'ar-wrong':''),`aria-pressed="${state.change===i}" ${reviewed?'disabled':''}`)).join('')}</fieldset>
    ${reviewed?`<div role="status" tabindex="-1" class="ar-result ${state.change===answer?'ar-good':''}"><p>${esc(followUp)}</p></div>`:''}</section>`:'';
   const recap=completed?order.map((line,i)=>{
    const {claim,answer,reason}=lines[line];
    return `<details class="ar-key"><summary>${answer===decisions[i]?'✓':'Review'} · ${esc(claim)}</summary><p><b>${labels[answer]}.</b> ${esc(reason)}</p></details>`;
   }).join(''):'';
   content=`<div class="ar-result ar-good"><strong>${summary}</strong>
    ${recap}<div class="at-actions">${completed&&missed.length?btn('missed','Retry missed lines'):''}${btn('round',completed?'Try all again':'Check the file')}</div></div>${content}
    <small>Say the handover in your own words. Include what you saw and what still needs checking.</small>`;
   content+=challenge;
   speech=comment?followUp:join(summary,'Here’s what I’d tell the client.',text,completed?'Now imagine I ring you back with one extra detail.':'',completed?incoming:'',completed?'Would you change your verdict on this line? '+open.claim:'',followUp);
  }
  root.innerHTML=`<div class="at-nav"><span class="training-kicker">${prefix} · ${index+1}/${slides.length}</span>${btn('practice','Questions ↓')}</div>
   <progress value="${index+1}" max="${slides.length}" aria-label="Teaching slides"></progress>
   <div class="ar-cue-host">${content}</div>${voiceBar(speech)}
   <div class="at-actions">${btn('back','‹ Back','secondary',index?'':'disabled')}
    ${btn(last?'practice':'next',nextText+' →','primary',checking&&decisions[step]===undefined?'disabled':'')}</div>
   ${index<caseAt?`<div class="ar-jump">${btn('case','Know this? Try the site case')}</div>`:last?`<div class="ar-jump">${btn('restart','Review from the start')}</div>`:''}`;
  const host=root.querySelector('.ar-cue-host');
  connect(root,host,speech,()=>deckStops(host,speech,id,index,{
   checking,last,line:order[step],open:lines.findIndex(l=>l.answer===1),first:step===0,comment
  }),read);
 }
 root.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-rev]')?.dataset.rev;if(!cmd)return;
  if(cmd==='practice'){tutorVoice.stop();practice.tabIndex=-1;practice.focus({preventScroll:true});practice.scrollIntoView({block:'start'});return;}
  let focusResult=false;
  if(/^change-[012]$/.test(cmd)&&state.index===caseAt+1&&state.change===-1){
   state.change=Number(cmd.at(-1));focusResult=true;
  }else if(/^pick-[012]$/.test(cmd)){
   if(state.index!==caseAt||step!==state.decisions.length)return;
   state.decisions.push(Number(cmd.at(-1)));focusResult=true;
  }else if(cmd==='round'||cmd==='missed'){
   const retry=state.order.filter((line,i)=>state.decisions[i]!==lines[line].answer);
   state.round++;state.order=cmd==='missed'&&retry.length?retry:[0,1,2].map(i=>(i+state.round)%3);
   state.decisions=[];state.change=-1;step=0;state.index=caseAt;
  }else if(cmd==='restart')state.index=0;
  else if(cmd==='case')state.index=caseAt;
  else if(cmd==='next'&&state.index===caseAt){
   if(state.decisions[step]===undefined)return;
   if(step<state.order.length-1)step++;
   else state.index++;
  }else if(cmd==='back'&&state.index===caseAt&&step>0)step--;
  else state.index=Math.max(0,Math.min(slides.length-1,state.index+(cmd==='next'?1:-1)));
  save();show(true,focusResult);
  const target=root.querySelector(cmd.startsWith('change-')?'.ar-update .ar-result':focusResult?'.ar-result':'h2');
  target.focus({preventScroll:true});
  (focusResult?target:root).scrollIntoView({block:focusResult?'nearest':'start'});
 });
 const target=focus&&app.querySelector(focus);
 show(!target?.closest('.bs-question'));
 let scenario=0;
 for(const item of app.querySelectorAll('.bs-question')){
  const i=scenario++;
  const feedback=item.querySelector('.bs-feedback');
  const text=feedback?join(feedback.querySelector('strong')?.textContent,feedback.querySelector('p')?.textContent):
   join(item.querySelector('h3')?.textContent,...Array.from(item.querySelectorAll('.bs-options button'),b=>b.textContent));
  item.insertAdjacentHTML('beforeend',voiceBar(text));
  connect(item,feedback||item,text,()=>scenarioStops(item,text,id,i),target&&item.contains(target));
 }
}
