// Presentation and practice share a single route. A route describes examples,
// never a list of permitted keys. Progress depends on observable panel states.
import {startLesson,recordAttempt,recordHelp,nextTask,retryTask,currentTask,courseSummary} from './training-engine.mjs';

export function buildCourse(meta, modules){
 const lessons=modules.map((m,i)=>{
  const id='module-'+(i+1);
  const task=(part,kind,prompt)=>({id:id+'-'+part,skill:id,kind,prompt,required:true});
  return {id,title:m.title,tasks:[
   ...['guided','solo'].map((part,n)=>({...task(part,'practical',n?m.solo.brief:m.demo.brief),
    simulator:{id:meta.trainerId,goal:{module:i,part}}})),
   ...m.checks.map(({q,answers,correct},j)=>({...task('check-'+j,'question',q),
    options:answers.map((text,k)=>({id:'option-'+k,text})),correctOptionId:'option-'+correct}))
  ]};
 });
 return {...meta,version:1,academy:true,includedCourse:true,lessons:lessons.slice(0,-1),finalCheck:lessons.at(-1),quizRounds:[]};
}
const split=seq=>seq.trim().split(/\s+/).filter(Boolean);
export function compileExercise(exercise,adapter){
 const initial=split(exercise.setup||'').reduce(adapter.press,adapter.initial());
 const frames=[initial],steps=[],targets=[];
 for(const [keys,caption,objective] of exercise.steps){
  for(const key of split(keys)){
   steps.push({key,caption,objective:objective||caption,group:targets.length});
   frames.push(adapter.press(frames.at(-1),key));
  }
  targets.push(steps.length);
 }
 // An exercise may treat two access levels as equivalent without changing
 // the identity of either live panel, or the final handback check.
 const signatureOf=adapter.practiceSignature?s=>adapter.practiceSignature(s,exercise):adapter.signature;
 const signatures=frames.map(signatureOf);
 const assess=keys=>{
  let panel=initial,group=0,matched=0,anchor=0;
  for(const [i,key] of keys.entries()){
   if(group===targets.length)break;
   const automatic=adapter.autoKey?.(panel);
   if(automatic&&key!==automatic)continue;
   panel=adapter.press(panel,key);
   const end=targets[group],start=targets[group-1]||0;
   const signature=signatureOf(panel);
   // Accept alternative navigation. Require a fresh action to reach each
   // ordered objective and retain evidence of transient states such as Started.
   if(adapter.reached(panel,frames[end],signature,signatures[end],steps[end-1].key)){
    group++;matched=end;anchor=i+1;
   }else{
    matched=-1;
    for(let j=end-1;j>=start;j--)if(signatures[j]===signature){matched=j;break;}
   }
  }
  const done=group===targets.length&&adapter.finish(panel,frames.at(-1));
  return {panel,group,matched,anchor,done,next:steps[matched],goal:steps[targets[group]-1]};
 };
 return {initial,steps,frames,targets,assess};
}

export function createCurriculum(course,modules,adapter){
 const lessons=[...course.lessons,course.finalCheck];
 const plans=modules.map(m=>({guided:compileExercise(m.demo,adapter),solo:compileExercise(m.solo,adapter)}));
 const row=p=>p.courses[course.id];
 const session=p=>row(p)?.session;
 // Navigation is independent of credit. Each module still has to pass
 // its own demonstration, practicals and questions before it counts.
 const allowed=(_,i)=>Number.isInteger(i)&&i>=0&&i<lessons.length;
 function learningPlan(p){
  const summary=courseSummary(p,course),state=row(p);
  const resume=new Set();
  if(state?.version===course.version){
   // The active attempt comes first, then the most recently parked work.
   for(const attempt of [state.session,...Object.values(state.lessonSessions||{}).reverse()]){
    const i=attempt?.academy?.i;
    if(allowed(p,i)&&attempt.lessonId===lessons[i].id&&attempt.phase!=='complete')resume.add(i);
   }
  }
  const unfinished=summary.lessons.findIndex(l=>!l.complete);
  const paused=[...resume].find(i=>!summary.lessons[i].complete);
  const next=paused??(unfinished<0?lessons.length-1:unfinished);
  return {summary,resume,next};
 }
 const open=(p,i)=>{
  if(!allowed(p,i))throw Error('Choose a module in this course.');
  const next=startLesson(p,course,lessons[i].id);
  session(next).academy??={i,stage:'intro',slide:0,cursor:0,seen:false,guided:[],solo:[]};
  return next;
 };
 function assessTask(p,answer){
  const task=currentTask(p,course),a=session(p).academy;
  if(!task||!a)throw Error('Please reopen the module.');
  let next;
  if(task.kind==='practical'){
   const {module,part}=task.simulator.goal;
   if(a.i!==module||a.stage!==part||!a.seen)throw Error('Watch the demonstration and complete the practical first.');
   const keys=a[part];
   const verify=(_,snapshot)=>plans[module][part].assess(snapshot.keys).done;
   if(!verify(task,{keys}))throw Error('Finish the practical and check the panel first.');
   next=recordAttempt(part==='guided'?recordHelp(p,course,'guide'):p,course,{simulatorState:{keys},verify});
  }else{
   if(a.stage!=='check')throw Error('Complete the practical first.');
   next=recordAttempt(p,course,{answer:'option-'+answer});
   if(!session(next).feedback.correct)return retryTask(next,course);
  }
  return nextTask(next,course);
 }
 return {plans,lessons,allowed,learningPlan,open,session,assessTask};
}
