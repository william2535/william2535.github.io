import {presentCues} from './academy-pointer.mjs';
import {epaCues,reviewCues} from './academy-illustration-epa.mjs';
import {recordingSlot,currentRecordingId} from './academy-recording-route.mjs';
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
export const cards={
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

// Each practice report contains two defensible observations and one inference
// that goes further than the brief. It has no connection to marked answers.
export const reports={
 access:[
  ['You hear a beep when a fob is presented. The door stays locked. Nobody has opened the controller log.',1,
   ['The reader responded.','You heard the response. Keep that observation separate from the access decision.'],
   ['The controller granted access.','We have no controller event. You cannot tell whether the system granted or denied access from the beep.'],
   ['The door stayed locked.','You saw the result at the door. That fact alone cannot explain the cause.']],
  ['A visit sheet shows one successful normal request to exit. Emergency release has its own entry in the approved design, but the result box is blank.',0,
   ['Both exit functions passed.','There is only one result. A successful routine exit leaves the separate emergency behaviour unverified.'],
   ['A normal exit request worked.','That matches the one recorded result.'],
   ['The emergency result is missing.','A blank result is a gap in the evidence. Keep that observation in the report.']],
  ['A client asks for biometric entry. Their current staff use cards. The proposal lists template capacity but gives no reason for the change.',2,
   ['Staff currently use cards.','The briefing names the current credential.'],
   ['The proposal states capacity.','Capacity is one detail in the proposal. It tells us nothing about the purpose.'],
   ['Only biometrics can meet the need.','We have no stated need yet. Compare the options against a defined purpose.']]
 ],
 cctv:[
  ['A live entrance view looks sharp. The client wants to identify faces later, with the entrance door open. You have no exported clip.',2,
   ['The live entrance view looked sharp.','That is an observation from the live view.'],
   ['The client needs detail at the entrance.','The brief names the location and the reason for the image.'],
   ['The saved clip shows enough facial detail.','You have not seen an export under the requested conditions. A clear live view cannot answer that question.']],
  ['Four continuous streams each use about 21.6 GB per day. Your colleague has written a first estimate for 30 days, before overhead.',1,
   ['One stream uses about 648 GB.','Multiply 21.6 by 30. That gives 648 GB for one stream.'],
   ['The whole set uses about 648 GB.','That only counts one stream. Four times 648 gives 2,592 GB before overhead.'],
   ['There are four streams to include.','The job brief explicitly asks for four continuous streams.']],
  ['The agreed view stops at the boundary. A mask covers a neighbouring window on the live monitor. Nobody has reviewed an export.',0,
   ['The exported image hides the window.','We have a live view only. The saved and exported pictures still need checking.'],
   ['The window is outside the agreed view.','The boundary in the brief establishes that.'],
   ['A mask is visible on the live image.','That is the part you have actually seen.']]
 ],
 env:[
  ['A van is leaking beside a surface drain. The site sketch shows the drain, but nobody has established how far the liquid has travelled.',2,
   ['A leak is visible by the van.','That observation identifies the source of concern.'],
   ['A nearby drain could carry the liquid.','This describes a potential route. It does not assert that the liquid has already travelled through it.'],
   ['The spill stayed within the work area.','The extent is unknown. Keep the possible route to the drain visible in the account.']],
  ['A survey lists eight replacement units. A draft order lists twelve. There is no request for spare units.',1,
   ['The survey calls for eight units.','Eight is the survey quantity. It is the starting point for checking the draft.'],
   ['The client agreed four additional spares.','The four-unit difference is visible. The draft gives no reason for it and there is no request for spares.'],
   ['The draft exceeds the survey by four.','Twelve minus eight gives four. This is exactly the discrepancy to resolve before ordering.']],
  ['A collector offers to take loose batteries with mixed scrap. The collection time is agreed, but you have seen no carrier, destination or transfer records.',0,
   ['The collection route is verified.','An agreed time is only a booking. The actual waste route and paperwork are still unverified.'],
   ['Batteries are part of the collection offer.','The offer identifies batteries. They still need separate consideration.'],
   ['The transfer records are missing.','You can state which records you have not seen.']]
 ],
 fire:[
  ['A point reports an address and a zone. The plan labels the area as the west wing. The actual room location has not been checked.',1,
   ['The display showed an address and zone.','Both details were observed on the display.'],
   ['The west wing label is confirmed on site.','The plan supplies a name. Nobody has checked that name against the actual location.'],
   ['The plan says west wing.','That records what the drawing says without treating it as verified.']],
  ['The service sheet lists a function that could not be tested because parts were unavailable. There is no later result.',2,
   ['Parts were unavailable.','The record gives that as the reason for the limitation.'],
   ['A function remains untested.','The record specifically identifies an outstanding check.'],
   ['The function passed at the visit.','There is no test result to support a pass. Explain the limitation and its impact.']]
 ],
 security:[
  ['A device bears the expected mark. The brief asks for a complete installed result. There is no commissioning evidence in the file.',0,
   ['The installation meets the operating brief.','The equipment label says nothing about the complete result in this building.'],
   ['The expected device marking was seen.','That is an observation about this item of equipment.'],
   ['Commissioning evidence is missing.','The missing record is the gap between the item and the complete system.']],
  ['The original plan covers an empty corridor. A visitor route now crosses the work area. The plan has not been reviewed since the change.',2,
   ['The original plan assumed an empty route.','That is the assumption in the earlier plan.'],
   ['Visitors now cross the work area.','You can identify the new group of people from the change.'],
   ['The current visitor route has been assessed.','The assessment predates the route change. You have no record of a review for visitors.']]
 ],
 intruder:[
  ['A signalling schedule describes two paths. The event log shows a single alarm and gives no indication of alarm confirmation.',1,
   ['The schedule describes two paths.','This is a statement about how a signal can travel.'],
   ['The two paths establish a confirmed intrusion.','A transmission route is not a second piece of alarm evidence. The log gives no confirmation.'],
   ['The log contains an alarm event.','The event itself is recorded. Its interpretation is the part to check.']],
  ['The assessment assumes the warehouse is empty overnight. The manager says a night shift started last week. No design review is on file.',0,
   ['The new shift is covered by the assessment.','The recorded assumption was an empty building. The new pattern still needs review.'],
   ['The manager reported overnight occupancy.','This records both the new information and who supplied it.'],
   ['The original assumption was an empty warehouse.','That is exactly what the earlier assessment says.']]
 ],
 combined:[
  ['One page gives a fire point address. Another describes an intruder signalling path. You are asked to explain the intruder requirement.',2,
   ['The fire page identifies a point.','An address identifies the point on that system.'],
   ['The intruder page describes a signalling route.','That page is about how an event travels.'],
   ['The fire point address establishes the security grade.','The address belongs to a different system and answers a different question.']],
  ['A maintenance record lists four sample results. The asset schedule contains twelve entries. No results for the remaining eight are supplied.',0,
   ['All twelve entries were verified.','The sheet describes a sample of four. Eight entries have no result here.'],
   ['Four results are recorded.','You can count the supplied sample and report it.'],
   ['Eight entries have no supplied result.','Twelve less four leaves eight. Missing evidence is different from a recorded failure.']]
 ],
 health:[
  ['A delivery route now crosses the work area. The existing assessment describes this area as empty. There is no updated record.',1,
   ['The assessment assumed an empty space.','That accurately describes the old record.'],
   ['The current delivery route has been assessed.','The file gives the earlier assumption only. Who uses the space now is the missing consideration.'],
   ['Deliveries now cross the work area.','This is the reported change to compare with the existing controls.']],
  ['The work plan lists protective equipment. The sections about alternative methods and remaining exposure are blank.',2,
   ['The plan names protective equipment.','You can record what the plan lists.'],
   ['There is no entry on alternative methods.','The empty section is a real gap in the plan.'],
   ['The plan explains why the remaining protection is suitable.','The equipment list gives no assessment of remaining exposure or reason for the selection.']],
  ['A drum needs moving. The destination is close, but the route includes a tight turn. The team has not reviewed handling aids.',0,
   ['The short distance settles the handling method.','The turn, load and available aids still matter. Distance answers only one part of the question.'],
   ['The route includes a tight turn.','This is a feature of the route to consider in planning.'],
   ['Handling aids have yet to be considered.','That is the outstanding part of the review.']]
 ]
};

// A fresh brief combines skills from different lessons in the same subject.
export const bridge={
 access:['On your next visit the controller log says access granted. You find the door still locked. What can you tell me?',1,
  ['The reader must be faulty.','We have no observation of a reader fault. The log gives us a decision.'],
  ['Access was granted but entry was not achieved.','You kept the controller decision and the physical outcome separate. That’s the distinction to carry into the next visit.'],
  ['Emergency release must also have failed.','This visit gives us no emergency release result.']],
 cctv:['A new export clearly shows the entrance, but the neighbour’s window is visible too. What belongs in the review?',2,
  ['Accept it because the entrance is clear.','That misses what else is visible in the export.'],
  ['Check the live mask alone.','You already have an export that shows the window. The saved view matters too.'],
  ['Record the useful detail and the unwanted view separately.','Exactly. You kept the image requirement and the privacy issue visible in one review.']],
 env:['You prevented a surplus by checking the order. A collector now offers to take away the old batteries. What remains to be checked?',0,
  ['The collection route, destination and paperwork.','Good. Preventing waste and tracing what leaves the site are two different skills.'],
  ['Only the order quantity.','The order was checked already. It tells us nothing about the batteries leaving the site.'],
  ['Only the collection time.','A booking tells us when. It leaves the destination and records open.']],
 fire:['The point address agrees with the schedule. The zone plan still shows the wrong room. What would you hand over?',2,
  ['A clean result for the whole system.','An address match cannot resolve the plan discrepancy.'],
  ['A failed test of the point itself.','The evidence describes a plan mismatch. It gives no failed point result.'],
  ['The address match and the unresolved plan discrepancy.','You used both pieces of evidence and kept the limitation visible.']],
 security:['The device marking is correct. The visitor route changed today. What would you check before relying on the old work plan?',0,
  ['Who crosses the area now and whether the controls still fit.','You separated equipment evidence from the conditions people face today.'],
  ['Whether the device label still matches the box.','That checks the item again. The visitor route is the changed condition.'],
  ['Whether the old plan has a signature.','A signature alone cannot tell you who uses the route today.']],
 intruder:['The building now has a night shift. The signalling schedule still shows two paths. What needs another look?',1,
  ['The number of paths alone.','That leaves the changed occupancy out of your review.'],
  ['The operating assumptions and the agreed response.','You recognised the change in how the site is used. Two paths do not settle those questions.'],
  ['Whether a second path proves an intrusion.','The two paths describe signal routes. They cannot explain the effect of the new occupancy.']],
 combined:['You have a fire test sample and a security signalling schedule. The client wants one overall pass. What would you say?',0,
  ['Explain the sample and the stated routes separately.','You named the system and matched each statement to the available evidence.'],
  ['The sample covers both systems.','The sample is from the fire visit. It tells us nothing about security testing.'],
  ['The schedule proves both were tested.','A document describing routes gives no evidence that either system was tested.']],
 health:['A delivery route now crosses your proposed cable drum route. What does the new information change?',2,
  ['Only the protective equipment list.','That misses the new people on the route and the handling method.'],
  ['Only the estimated journey time.','The change affects who could be exposed and how the move is planned.'],
  ['Review the people, route and options for avoiding or reducing the lift.','You brought together the changed workplace and the handling decision.']]
};

export function mountEpa(){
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
home.className='ep-deck';quizAudio.setAttribute('data-recording-unit','quiz');
home.setAttribute('aria-label','Illustrated revision');
const notes=document.createElement('details');
notes.className='panel ep-notes';
notes.innerHTML='<summary>Full lessons and guidance</summary>';
const key='findr.academy.epa.reports.v1.'+subject;
const blank=()=>({checked:[],decision:-1,round:0});
let index=0,records=lessons.map(blank),challenge=-1,briefOnly=false;
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if([0,1,2].includes(saved?.challenge))challenge=saved.challenge;
 if(Number.isInteger(saved?.index)&&lessons[saved.index])index=saved.index;
 records=records.map((empty,i)=>{
  const r=saved?.records?.[i];
  if(!r||!Array.isArray(r.checked)||r.checked.length>3||!r.checked.every(n=>[0,1,2].includes(n))||
     new Set(r.checked).size!==r.checked.length||![-1,0,1].includes(r.decision)||!Number.isSafeInteger(r.round)||r.round<0)return empty;
  if(r.decision>=0&&r.checked.at(-1)!==reports[subject][i][1])return empty;
  return {checked:r.checked,decision:r.decision,round:r.round};
 });
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({records,index,challenge}));}catch{}}
const join=(...pieces)=>pieces.filter(Boolean).map(x=>/[.!?]$/.test(x)?x:x+'.').join(' ');
const button=(cmd,label,kind='',attrs='')=>`<button type="button" class="${kind}" data-ep="${cmd}" ${attrs}>${esc(label)}</button>`;
const guidance=link=>link?.startsWith('https://')?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Read the guidance ↗</a>`:'';
const complete=(rec,i)=>rec.checked.at(-1)===reports[subject][i][1]&&rec.decision===pack[i][4];

let clearCues=()=>{};
function draw(where=''){
 clearCues();
 home.setAttribute('data-recording-unit','report-'+(briefOnly?lessons.length-1:index));
 const {title,text,example,link}=lessons[index], [art,question,a,b,correct,why]=pack[index];
 const [brief,bad,...entries]=reports[subject][index],rec=records[index];
 const {checked,decision,round}=rec,choice=checked.at(-1),found=choice===bad;
 const touched=choice!==undefined,decided=decision!==-1,solved=complete(rec,index);
 const total=records.filter(complete).length;
 const last=index===lessons.length-1;
 const order=[0,1,2].map(i=>(i+round)%3);
 const positions=['A','B','C'];
 const feedback=touched?join(found?'That’s the line I’d change.':'I’d keep that line.',entries[choice][1],found?'Now explain the correction.':'Try another line.'):'';
 const conclusion=decided?join(solved?'That fits the evidence.':'Look again.',why,solved?'Here’s how that looks on site. '+example:'Try the other explanation.'):'';
 const prompt='Which line goes beyond the evidence?';
 const path=art.split('|').map(item=>item.slice(item.indexOf(' ')+1));
 let speech=decided?conclusion:found?join(feedback,question,a,'or '+b+'?'):touched?join(feedback,...order.map((id,i)=>checked.includes(id)?'':positions[i]+'. '+entries[id][0])):
  join(index?'Let’s build on that.':'Imagine we’re checking this job together.',title,text,'Follow the picture.',...path,'Now listen to the job notes.',brief,prompt,...order.map((id,i)=>positions[i]+'. '+entries[id][0]));
 const nodes=art.split('|').map((item,i)=>`<div><i>${symbol(item.split(' ')[0])}</i><strong>${esc(path[i])}</strong></div>`).join('');
 const lines=order.map((id,i)=>{
  const seen=checked.includes(id),type=seen?(id===bad?'ep-yes':'ep-keep'):'';
  const status=seen?(id===bad?'Correction needed':'Supported'):positions[i];
  return `<button data-ep="${id}" type="button" class="${type}" ${seen||found?'disabled':''}><b>${status}</b> ${esc(entries[id][0])}</button>`;
 }).join('');
 const gaps=records.flatMap((r,i)=>complete(r,i)?[]:[i]);
 const [transfer,answer,...options]=bridge[subject];
 const reveal=challenge!==-1,feedbackText=reveal?join(challenge===answer?'You’ve got it.':'Let’s compare.',options[challenge][1],challenge===answer?'':options[answer][1]):'';
 const stretch=briefOnly||(last&&solved&&!gaps.length);
 if(stretch)speech=where==='.ep-transfer-result'?feedbackText:join(briefOnly?'':speech,'Try this without the notes.',transfer,...options.map(x=>x[0]),feedbackText);
 const finalCase=stretch?`<section class="ep-job ep-transfer" tabindex="-1"><strong>Fresh brief · Your turn</strong><p>${esc(transfer)}</p>
 ${options.map(([label],i)=>button('stretch-'+i,label,reveal&&i===answer?'ep-yes':challenge===i?'ep-no':'',`aria-pressed="${challenge===i}" ${reveal?'disabled':''}`)).join('')}
 ${reveal?`<div role="status" class="ep-transfer-result" tabindex="-1">${esc(feedbackText)}</div>${button('repeat','Revisit this brief')}`:''}</section>`:'';
 const recap=last&&solved?`<div class="ep-recap"><strong>${gaps.length?'Finish your review':'✓ Every report checked'}</strong>
   <p>${gaps.length?'Come back to these reports when you’re ready.':'Can you explain each correction without looking at the example?'}</p>
   ${records.map((r,i)=>button('open-'+i,(complete(r,i)?'✓ ':'Review · ')+lessons[i].title)).join('')}</div>`:'';
 const menu=`<div class="ep-head"><span>${briefOnly?'Practice':'Lesson '+(index+1)+' / '+lessons.length}</span>
 ${button('return',quiz.hidden?'Start quiz':'Back to attempt')}</div>
 <details><summary>Choose a lesson</summary><nav class="ep-recap" aria-label="Revision activities">
 ${lessons.map((lesson,i)=>button('open-'+i,(complete(records[i],i)?'✓ ':'')+(i+1)+' · '+lesson.title,'',!briefOnly&&index===i?'aria-current="step"':'')).join('')}
 ${button('brief','Fresh brief · Your turn','',briefOnly?'aria-current="step"':'')}</nav></details>`;
 home.innerHTML=menu+(briefOnly?`<h2 tabindex="-1">Fresh brief</h2>${voiceBar(speech)}${finalCase}
  <div class="ep-foot">${button('open-'+index,'Back to lesson '+(index+1))}</div>`:`
 <h2 tabindex="-1">${esc(title)}</h2>
 <div class="ep-art">${nodes}</div><p>${esc(text)}</p>
 ${voiceBar(speech)}
 ${index===0?recordingSlot(currentRecordingId()):''}
 <div class="ep-job"><strong>Visit notes · Fictional site</strong><p>${esc(brief)}</p></div>
 <fieldset class="ep-try"><legend>${prompt}</legend>${lines}</fieldset>
 ${touched?`<div tabindex="-1" role="status" class="ep-feedback ${found?'ep-confirm':''}">${esc(feedback)}</div>`:''}
 ${found?`<fieldset class="ep-correct"><legend>${esc(question)}</legend>
 ${[a,b].map((x,i)=>button('fix-'+i,x,decision===i?(solved?'ep-yes':'ep-no'):'',`aria-pressed="${decision===i}" ${solved?'disabled':''}`)).join('')}
 </fieldset>`:''}
 ${decided?`<div class="ep-outcome ${solved?'ep-confirm':''}" tabindex="-1" role="status">
 <strong>${solved?'✓ Report checked':'One more look'}</strong><p>${esc(why)}</p>
 ${solved?`<strong>On site</strong><p>${esc(example)}</p>`:''}</div>`:''}
 ${finalCase}${recap}
 <div class="ep-meter"><span>${total} / ${lessons.length} reports checked</span><progress value="${total}" max="${lessons.length}" aria-label="Practice reports checked"></progress></div>
 <div class="ep-foot">${button('back','‹ Back','',index?'':'disabled')}
 ${touched?button('reset','Try again'):''}
 ${last?(quiz.hidden?button('return','Start quiz',solved?'primary':''):''):button('next',solved?'Next lesson ›':'Skip to next ›',solved?'primary':'')}</div>
 ${guidance(link)}`);
 if(home.isConnected){
  const feedbackOnly=where==='.ep-transfer-result';
  let stops;
  if(briefOnly){
   // The brief stands on its own. Point to the prompt, never a possible answer.
   stops=feedbackOnly?[]:[[home.querySelector('.ep-transfer strong'),0],[home.querySelector('.ep-transfer p'),speech.indexOf(transfer)],[null,speech.indexOf(transfer)+transfer.length]];
   if(reveal)stops.push([home.querySelector('.ep-transfer-result'),speech.lastIndexOf(feedbackText)]);
  }else stops=epaCues(home,speech,{subject,index,path,touched,decided,found,solved,stretch,reveal,feedbackOnly});
  home.querySelectorAll('h2,p,legend,.ep-head,summary,.ep-art,.ep-job strong,.ep-feedback,.ep-outcome strong,.ep-transfer-result,.ep-meter,.ep-recap,.av-bar,[data-recording-course]').forEach(el=>el.setAttribute('data-tutor-obstacle',''));
  clearCues=presentCues(home,home,tutorVoice,speech,stops,{toggle:true});
 }
 if(where){
  const element=home.querySelector(where);
  element.focus({preventScroll:true});
  if(where==='h2')home.scrollIntoView({block:'start'});
  else element.scrollIntoView({block:'nearest'});
 }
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
 const rec=records[index],bad=reports[subject][index][1];
 let focus='h2';
 if(key==='next'||key==='back')index=Math.max(0,Math.min(index+(key==='next'?1:-1),lessons.length-1));
 else if(/^open-\d+$/.test(key)&&lessons[Number(key.slice(5))]){briefOnly=false;index=Number(key.slice(5));}
 else if(key==='brief')briefOnly=true;
 else if(key==='reset'){records[index]={...blank(),round:rec.round+1};challenge=-1;}
 else if(/^stretch-[012]$/.test(key)&&challenge===-1&&(briefOnly||records.every(complete))){challenge=Number(key.at(-1));focus='.ep-transfer-result';}
 else if(key==='repeat'){challenge=-1;focus='.ep-transfer';}
 else if(/^[012]$/.test(key)&&!rec.checked.includes(Number(key))&&!rec.checked.includes(bad)){
  rec.checked.push(Number(key));focus='.ep-feedback';
 }else if(/^fix-[01]$/.test(key)&&rec.checked.at(-1)===bad&&!complete(rec,index)){
  rec.decision=Number(key.slice(-1));focus='.ep-outcome';
 }else return;
 save();draw(focus);
});

function showQuestion(){
 if(quiz.hidden)return;
 clearCues();
 home.hidden=true;notes.hidden=true;quizAudio.hidden=false;
 const question=quiz.querySelector('legend')?.textContent;
 const spoken=question?[question,...[...quiz.querySelectorAll('.choice span')].map(x=>x.textContent)].join('. '):quiz.querySelector('#score')?.textContent;
 quizAudio.innerHTML=`<button type="button" class="ep-review">Review lesson</button>${voiceBar(spoken)}`;
 tutorVoice.activate(quizAudio);
}
quizAudio.addEventListener('click',e=>{
 if(!e.target.closest('.ep-review'))return;
 tutorVoice.stop();home.hidden=false;notes.hidden=false;quizAudio.hidden=true;draw('h2');
});
// Only a completed attempt has answer explanations. During a live quiz,
// the original independent questions and controls are left untouched.
const reviewPointers=new WeakMap();
quiz.addEventListener('toggle',e=>{
 const row=e.target;
 if(row.tagName!=='DETAILS')return;
 reviewPointers.get(row)?.();
 reviewPointers.delete(row);
 if(!row.open)return;
 const {speech,stops}=reviewCues(row);
 if(!row.querySelector('.av-bar'))row.insertAdjacentHTML('beforeend',voiceBar(speech));
 row.querySelectorAll('p,.av-bar').forEach(el=>el.setAttribute('data-tutor-obstacle',''));
 reviewPointers.set(row,presentCues(row,row,tutorVoice,speech,stops,{toggle:true}));
 tutorVoice.activate(row);
},true);

if(pack?.length===lessons.length){
 document.querySelector('#starter').before(home);
 quiz.before(quizAudio);
 if(quiz.hidden){quizAudio.hidden=true;draw();}else showQuestion();
 home.after(notes);
 if(original)notes.append(original);
 else for(const {title,text,example,link} of lessons)notes.insertAdjacentHTML('beforeend',`<h2>${esc(title)}</h2><p>${esc(text)}</p><p>${esc(example)}</p>${guidance(link)}`);
 new MutationObserver(()=>{showQuestion();}).observe(quiz,{childList:true});
}
}
if(typeof document!=='undefined'&&document.querySelector('#public-quiz-data'))mountEpa();
