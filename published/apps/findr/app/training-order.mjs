// The order printed in a course is a suggestion. Show unfinished work first
// after a lesson, even if the learner started with the final check.
export function nextUnfinished(stages,currentId,complete){
 const at=stages.findIndex(l=>l.id===currentId);
 if(at<0)return null;
 return [...stages.slice(at+1),...stages.slice(0,at)].find(l=>!complete(l.id))||null;
}

// A saved legacy retake has only a step count. Its first N lessons were
// finished in order. New runs remember exactly which lessons were completed.
export function retakeDone(stages,run){
 if(!run)return new Set();
 const ids=stages.map(l=>l.id);
 if(!Array.isArray(run.done))return new Set(ids.slice(0,run.step));
 return new Set(run.done.filter(id=>ids.includes(id)));
}

export function recordRetakeStage(row,stages){
 const run=row?.retake,session=row?.session;
 if(!run||session?.phase!=='complete'||session.retakeToken!==run.token||
    !stages.some(l=>l.id===session.lessonId))return;
 const done=retakeDone(stages,run);
 done.add(session.lessonId);
 if(done.size===stages.length){
  row.retakes=Math.min(8,(row.retakes??0)+1);
  delete row.retake;
 }else{
  run.step=done.size;
  run.done=[...done];
 }
}
