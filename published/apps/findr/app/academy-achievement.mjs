import {courseSummary,courseBadgeUnlockedAt} from './training-engine.mjs';
// A completion badge is encouragement, not evidence of qualification.
// The independent assessment record is earned only from a single complete
// final session in the current content revision, not imported XP or scores.
export function assessmentRecord(progress,course){
 if(!course?.finalCheck||course.authorSupplied||course.libraryPackId)return null;
 const summary=courseSummary(progress,course),state=progress.courses?.[course.id],revision=course.contentRevision||1;
 const required=course.finalCheck.tasks.filter(t=>t.required!==false&&!(course.academy&&t.simulator?.goal?.part==='guided'));
 const practical=required.filter(t=>t.kind==='practical'),knowledge=required.filter(t=>t.kind==='question');
 const runs=[...(state?.history||[]),state?.session].filter(x=>x?.mode==='final'&&x.lessonId===course.finalCheck.id&&x.contentRevision===revision&&x.phase==='complete'&&x.completedAt);
 const evaluated=runs.map(run=>{
  const ready=required.every(t=>run.queue.some(q=>q.taskId===t.id&&!q.review&&q.passed&&q.attempts.some(a=>a.assessmentEvidence==='findr-final-v1'&&a.contentRevision===revision)));
  const first=t=>{const item=run.queue.find(q=>q.taskId===t.id&&!q.review),a=item?.attempts[0];return !!(a?.assessmentEvidence==='findr-final-v1'&&a.contentRevision===revision&&a.correct&&a.independent&&a.helpLevel===0&&(t.kind==='question'?a.answer===t.correctOptionId:!!item.simulatorState));};
  return {date:run.completedAt,ready,knowledge:knowledge.filter(first).length,practical:practical.filter(first).length};
 }).filter(r=>r.ready);
 const pass=evaluated.find(r=>r.practical===practical.length&&r.knowledge===knowledge.length);
 const latest=evaluated.at(-1)||null;
 const valid=summary.complete&&required.length>0&&practical.length>0&&knowledge.length>0&&!!pass;
 // An early assessment does not backdate an award to before course completion.
 const unlocked=valid?courseBadgeUnlockedAt(progress,course):null;
 const result=valid&&unlocked>new Date(pass.date).getTime()?{...pass,date:new Date(unlocked).toISOString()}:valid?pass:latest;
 return {title:course.title||course.model||course.id,courseId:course.id,version:course.version,revision,complete:summary.complete,passed:summary.passed,total:summary.required,knowledgeTotal:knowledge.length,practicalTotal:practical.length,verified:valid,result,status:valid?'independent':summary.complete?'completed':'in-progress'};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=d=>{try{return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d));}catch{return 'Date unavailable';}};
export function assessmentCard(progress,course){
 const r=assessmentRecord(progress,course);if(!r)return '';
 const possible=r.practicalTotal>0&&r.knowledgeTotal>0;
 const title=r.verified?'Independent simulated assessment passed':r.complete?'Course completed':'Working towards your achievement';
 const detail=!possible?'This course currently provides a learning record. A combined practical and knowledge final assessment is needed before an independent achievement can be offered.':r.verified?'Every scored final objective succeeded independently on the first attempt in one completed assessment.':r.complete?'Your learning badge is earned. Complete a fresh final assessment without hints, with every scored objective correct first time, to earn the independent simulation record.':'Finish the required lessons in any order and pass the simulated assessment without hints or incorrect scored attempts.';
 return `<section class="findr-achievement ${r.verified?'findr-achievement-earned':''}" aria-label="FINDR achievement"><div class="findr-achievement-mark" aria-hidden="true">${r.verified?'✓':'◇'}</div><div><small>FINDR ACADEMY · SIMULATION</small><h3>${title}</h3><p>${esc(detail)}</p><p>${r.passed} / ${r.total} course objectives · Final: ${r.practicalTotal} practical, ${r.knowledgeTotal} knowledge</p>${r.result?`<p>Recorded final attempt: ${r.result.practical}/${r.practicalTotal} practical and ${r.result.knowledge}/${r.knowledgeTotal} knowledge independently first time.</p>`:''}${r.verified?`<p>Earned ${esc(date(r.result.date))} · Course revision ${r.revision}</p><a class="findr-achievement-download" download="FINDR-${esc(r.courseId)}-achievement.html" href="${certificateLink(r)}">Save printable achievement record ↓</a>`:''}<small>Personal, locally generated training evidence. Not accredited, manufacturer-approved, independently verified or authority to operate a live system.</small></div></section>`;
}
function certificateLink(r){
 const name=esc(r.title),day=esc(date(r.result.date));const document=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>FINDR Academy achievement</title><style>body{background:#fafaf6;color:#191919;font:16px system-ui;padding:4vw}main{border:5px double #a88200;max-width:820px;margin:auto;padding:40px;text-align:center;background:white}h1{font-size:clamp(28px,5vw,52px)}h2{font-size:24px}input{font:inherit;text-align:center;border:0;border-bottom:1px solid #777;width:90%;padding:8px}small{display:block;margin-top:35px}button{margin:20px;padding:10px}@media print{button{display:none}body{padding:0}main{margin:0;max-width:none}}</style><main><p>FINDR ACADEMY</p><h1>Independent simulated assessment</h1><h2>${name}</h2><label>Presented to <input placeholder="Your name (optional)"></label><p>Earned ${day} · Course version ${r.version}, content revision ${r.revision}</p><p>All ${r.practicalTotal} practical objectives and ${r.knowledgeTotal} knowledge objectives passed independently, first attempt, in one final simulated assessment.</p><p>Course completion: ${r.passed} / ${r.total} required objectives.</p><small>Personal, locally generated and editable record. Unaccredited and not independently verified; does not establish workplace competence, manufacturer approval or permission to operate real equipment.</small><button onclick="print()">Print / save PDF</button></main></html>`;return 'data:text/html;charset=utf-8,'+encodeURIComponent(document);
}
