export const SURPRISE_ID='findr-surprise-practice';
export const SURPRISE_LESSON='three-panel-challenge';
export const SURPRISE_XP=200;
// Reviewed, self-contained diagnostics from shipped courses. These are
// read-only simulator checks, never imported author packs or live commands.
const prompts=new Set([
 'cast-zfp-active-point-lesson-do','cast-zfp-event-history-lesson-do',
 'cf3000-active-faults-lesson-do','cf3000-log-order-lesson-do',
 'simplex-4100es-colour-card-report-lesson-do','simplex-4100es-colour-software-report-lesson-do',
 'taktis-controller-report-lesson-do','taktis-event-detail-lesson-do',
 'main-gent-nano-current-fault-lesson-do','main-gent-nano-historic-event-lesson-do',
 'main-ctec-xfp-fault-point-lesson-do','main-ctec-xfp-stored-history-lesson-do',
 'main-fike-twinflex-current-zone-lesson-do','main-fike-twinflex-event-filter-lesson-do',
 'main-minerva-mx-current-point-fault-lesson-do','main-minerva-mx-event-position-lesson-do',
 'main-gent-vigilon-active-condition-lesson-do','main-gent-vigilon-historic-selection-lesson-do',
]);
export function surprisePool(courses){
 const groups=new Map();
 for(const course of courses){
  if(course.authorSupplied||course.libraryPackId)continue;
  for(const {tasks} of course.lessons){
   for(const task of tasks){
    if(task.kind!=='practical'||!prompts.has(task.id)||task.simulator.continueFromTaskId)continue;
    const group=groups.get(task.simulator.id)||[];
    group.push({task,model:course.model});groups.set(task.simulator.id,group);
   }
  }
 }
 return [...groups.values()];
}
export const savedSurprise=progress=>progress?.courses?.[SURPRISE_ID]?.courseRevisions?.['1']??null;
export function createSurprise(courses,prior,draw,maxId=()=>globalThis.crypto.randomUUID()){
 const groups=surprisePool(courses);
 if(groups.length<3)throw Error('At least three of the included panel packs are needed. Refresh FINDR, then try again.');
 const previous=new Set(prior?.lessons?.[0]?.tasks.map(t=>t.simulator.id)??[]);
 const fresh=groups.filter(g=>!previous.has(g[0].task.simulator.id));
 const pool=fresh.length>=3?fresh:groups;
 const tasks=Array.from({length:3},()=>{
  const group=pool.splice(draw(pool.length),1)[0],{task,model}=group[draw(group.length)];
  const picked=structuredClone(task);
  delete picked.followUpId;delete picked.derivedFromTaskId;
  return {...picked,required:true,surpriseModel:model};
 });
 return {id:SURPRISE_ID,version:1,contentRevision:1,surpriseRound:maxId(),manufacturer:'FINDR',model:'Surprise Me',title:'Surprise Me',scope:'Three practical tasks on real panel models in simulation. No live connection.',trainerId:tasks[0].simulator.id,sourceIds:[...new Set(tasks.flatMap(t=>t.sourceIds))],lessons:[{id:SURPRISE_LESSON,title:'Surprise Me',tasks}]};
}
export function eligibleSurprise(course,session,check){
 const tasks=course?.lessons?.[0]?.tasks;
 if(!/^[a-f0-9-]{36}$/.test(course?.surpriseRound??'')||course?.id!==SURPRISE_ID||!Array.isArray(tasks)||tasks.length!==3||session?.phase!=='complete'||session.queue.length!==3)return false;
 return new Set(tasks.map(t=>t.simulator?.id)).size===3&&tasks.every((t,i)=>prompts.has(t.id)&&t.kind==='practical'&&session.queue[i].taskId===t.id&&session.queue[i].passed&&check(t,session.queue[i].simulatorState));
}
