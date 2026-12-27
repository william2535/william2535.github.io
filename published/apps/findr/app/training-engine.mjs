/** FINDR panel courses. Pure, serialisable state; never writes quiz or simulator storage. */
export const TRAINING_SCHEMA_VERSION = 1;
const copy = value => JSON.parse(JSON.stringify(value));
const timestamp = now => typeof now === 'function' ? now() : now || new Date().toISOString();
const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9._:-]{0,159}$/i.test(id) && !['constructor','prototype','__proto__'].includes(id);
const requireId = id => { if (!validId(id)) throw new Error('Training content has an invalid stable ID.'); return id; };
const helpLevels = {hint:1,guide:2,solution:3};
const coreLessons = course => [...(course.lessons || []), ...(course.finalCheck ? [course.finalCheck] : [])];
const allLessons = course => [...coreLessons(course),...getQuizRounds(course)];
const requiredTasks = course => coreLessons(course).flatMap(lesson => lesson.tasks).filter(task => task.required !== false);
const revision = course => course.contentRevision || 1;
const snapshotCourse = course => {const value=copy(course);delete value.previousRevisions;return value;};
const taskMap = course => new Map([...allLessons(course).flatMap(lesson => lesson.tasks), ...(course.followUps || [])].map(task => [task.id,task]));

export function validateCourse(course) {
  requireId(course?.id);
  if (!Number.isInteger(course.version) || course.version < 1 || !Array.isArray(course.lessons) || !course.lessons.length) throw new Error('Training course version or lessons are missing.');
  if(course.contentRevision!==undefined&&(!Number.isInteger(course.contentRevision)||course.contentRevision<1))throw new Error('Course content revision must be a positive integer.');
  if(course.previousRevisions!==undefined){
    if(!Array.isArray(course.previousRevisions)||course.previousRevisions.length>20)throw new Error('Invalid previous course revisions.');
    const revisions=new Set();for(const entry of course.previousRevisions){if(!Number.isInteger(entry.contentRevision)||entry.contentRevision<1||entry.contentRevision>=revision(course)||revisions.has(entry.contentRevision)||!entry.course||entry.course.id!==course.id||entry.course.version!==course.version||revision(entry.course)!==entry.contentRevision||entry.course.previousRevisions?.length)throw new Error('Previous course content must retain its exact identity and revision.');revisions.add(entry.contentRevision);validateCourse(entry.course);}
  }
  if(course.quizRounds!==undefined){if(!Array.isArray(course.quizRounds)||course.quizRounds.length>20)throw new Error('Invalid course quiz rounds.');for(const round of course.quizRounds){if(round.optional!==true||!course.lessons.some(l=>l.id===round.afterLessonId)||!Array.isArray(round.tasks)||round.tasks.length<3||round.tasks.some(t=>t.kind!=='question')||(round.suggestedSeconds!==undefined&&(!Number.isInteger(round.suggestedSeconds)||round.suggestedSeconds<15||round.suggestedSeconds>3600)))throw new Error('A quiz round needs at least three questions, a matching lesson and optional timing.');}}
  const ids = new Set(), lessonIds = new Set();
  for (const lesson of allLessons(course)) {
    requireId(lesson.id); if (lessonIds.has(lesson.id) || !Array.isArray(lesson.tasks) || !lesson.tasks.length) throw new Error('Training lessons need unique IDs and at least one task.');
    lessonIds.add(lesson.id);
  }
  for (const task of [...allLessons(course).flatMap(lesson => lesson.tasks), ...(course.followUps || [])]) {
    requireId(task.id); requireId(task.skill);
    if (ids.has(task.id)) throw new Error('Training task IDs must be unique within a course.');
    ids.add(task.id);
    if (!['question','practical'].includes(task.kind)) throw new Error('Training task type is unsupported.');
    if (task.kind === 'question' && (!Array.isArray(task.options) || task.options.length < 2 || !task.options.some(option => option.id === task.correctOptionId))) throw new Error('Training question has no valid answer.');
    if (task.kind === 'question') { task.options.forEach(option=>requireId(option.id)); if (new Set(task.options.map(option=>option.id)).size !== task.options.length) throw new Error('Training answer IDs must be unique.'); }
    if (task.kind === 'practical' && (!task.simulator || !task.simulator.goal)) throw new Error('Practical training needs a simulator goal.');
  }
  const tasks = taskMap(course);
  for (const task of tasks.values()) {
    if (task.followUpId) {
      const follow = tasks.get(task.followUpId);
      if (!follow || follow.id === task.id || follow.skill !== task.skill || follow.kind !== task.kind) throw new Error('A follow-up must be a different task for the same skill and task type.');
    }
    if(task.simulator?.continueFromTaskId){
      const earlier=tasks.get(task.simulator.continueFromTaskId);const comparable=value=>{const c=copy(value);delete c.goal;delete c.continueFromTaskId;return JSON.stringify(c);};
      if(task.kind!=='practical'||!earlier||earlier.kind!=='practical'||earlier.id===task.id||comparable(earlier.simulator)!==comparable(task.simulator))throw new Error('A continuing panel task must use the same simulator and fictional scenario.');
    }
    if (task.contextTaskId) {
      const context=tasks.get(task.contextTaskId);
      if (task.kind!=='question'||!context||context.kind!=='practical'||context.skill!==task.skill) throw new Error('Question context must name a practical task for this exact panel skill.');
    }
  }
  return course;
}

export function createProgress() {
  return {schemaVersion:TRAINING_SCHEMA_VERSION,activeCourseId:null,updatedAt:null,courses:{}};
}

export function validateProgress(progress) {
  if (!progress || progress.schemaVersion !== TRAINING_SCHEMA_VERSION || !progress.courses || Array.isArray(progress.courses) || typeof progress.courses !== 'object') throw new Error('Saved training progress uses an unsupported or unreadable format. It has been kept unchanged.');
  if (progress.activeCourseId !== null && !validId(progress.activeCourseId)) throw new Error('Saved training progress has an invalid course reference.');
  if (progress.activeCourseId !== null && !Object.hasOwn(progress.courses,progress.activeCourseId)) throw new Error('The saved active training course is missing.');
  const validAttempt=attempt=>attempt&&typeof attempt.correct==='boolean'&&typeof attempt.independent==='boolean'&&Number.isInteger(attempt.helpLevel)&&attempt.helpLevel>=0&&attempt.helpLevel<=3&&attempt.independent===(attempt.correct&&attempt.helpLevel===0);
  for (const [id,state] of Object.entries(progress.courses)) {
    if (!validId(id) || !state || state.id !== id || !Number.isInteger(state.version) || state.version < 1 || !state.results || !Array.isArray(state.pendingReviews) || !state.helpSeen || !Array.isArray(state.history) || !Array.isArray(state.archivedVersions) || !Number.isInteger(state.completedCount) || state.completedCount < 0) throw new Error('Saved training progress is incomplete. It has been kept unchanged.');
    if (Array.isArray(state.results) || Array.isArray(state.helpSeen)) throw new Error('Saved training result maps are unreadable.');
    for (const [taskId,result] of Object.entries(state.results)) if (!validId(taskId) || !result || !validId(result.skill) || !['question','practical'].includes(result.kind) || !Array.isArray(result.attempts) || !result.attempts.every(validAttempt) || result.passed!==result.attempts.some(attempt=>attempt.correct) || result.independent!==result.attempts.some(attempt=>attempt.independent) || result.helped!==result.attempts.some(attempt=>attempt.correct&&!attempt.independent)) throw new Error('Saved training results are unreadable.');
    for (const [taskId,level] of Object.entries(state.helpSeen)) if (!validId(taskId)||!Number.isInteger(level)||level<1||level>3) throw new Error('Saved training help history is unreadable.');
    if (state.pendingReviews.some(review=>!validId(review.taskId)||!validId(review.fromTaskId)||!validId(review.skill)||!Number.isInteger(review.dueAfter)||review.dueAfter<0)) throw new Error('Saved training review queue is unreadable.');
    if(state.retakes!==undefined&&(!Number.isInteger(state.retakes)||state.retakes<0||state.retakes>8))throw new Error('The saved course repeat count is invalid.');
    if(state.retake!==undefined&&(!validId(state.retake?.token)||!Number.isInteger(state.retake.step)||state.retake.step<0||state.retake.step>3))throw new Error('The saved course retake is invalid.');
    if(state.courseRevisions!==undefined){if(!state.courseRevisions||typeof state.courseRevisions!=='object'||Array.isArray(state.courseRevisions))throw new Error('Saved course editions are unreadable.');for(const [rev,content]of Object.entries(state.courseRevisions)){if(!/^[1-9]\d*$/.test(rev)||content.id!==id||content.version!==state.version||revision(content)!==Number(rev)||content.previousRevisions?.length)throw new Error('Saved course edition identity is invalid.');validateCourse(content);}}
    if(state.lessonSessions!==undefined&&(!state.lessonSessions||typeof state.lessonSessions!=='object'||Array.isArray(state.lessonSessions)||Object.entries(state.lessonSessions).some(([key,session])=>!validId(key)||session?.lessonId!==key)))throw new Error('Saved suspended lessons are unreadable.');
    for(const session of [state.session,...Object.values(state.lessonSessions||{})]){
      if(session?.contentRevision!==undefined&&(!Number.isInteger(session.contentRevision)||session.contentRevision<1||!state.courseRevisions?.[session.contentRevision]))throw new Error('The saved lesson edition is missing.');
      if(session?.clock!==undefined)validateClock(session.clock);
      if (session && (!Array.isArray(session.queue) || !session.queue.length || !Number.isInteger(session.index) || session.index < 0 || session.index >= session.queue.length || !['task','feedback','complete'].includes(session.phase) || session.queue.some(item=>!validId(item.taskId)||!Array.isArray(item.attempts)||!item.attempts.every(validAttempt)||!Number.isInteger(item.helpLevel)||item.helpLevel<0||item.helpLevel>3||item.passed!==item.attempts.some(attempt=>attempt.correct)||item.independent!==item.attempts.some(attempt=>attempt.independent)))) throw new Error('Saved lesson position is unreadable. It has been kept unchanged.');
    }
  }
  // Cloning also checks that saved simulator snapshots can be represented without live objects.
  try { copy(progress); } catch { throw new Error('Training progress could not be serialised.'); }
  return progress;
}

function newCourseState(course,now) {
  return {id:course.id,version:course.version,startedAt:now,updatedAt:now,lastLessonId:null,completedCount:0,results:{},helpSeen:{},pendingReviews:[],history:[],archivedVersions:[],session:null};
}
function prepare(progress,course,now) {
  validateCourse(course); validateProgress(progress);
  const next=copy(progress), at=timestamp(now);
  let state=next.courses[course.id];
  if (!state) state=next.courses[course.id]=newCourseState(course,at);
  if (state.version !== course.version) {
    const old=state;
    state=next.courses[course.id]=newCourseState(course,at);
    state.archivedVersions=[...old.archivedVersions,{...old,archivedVersions:[],archivedAt:at}];
  }
  // Pin before changing anything. Old records without a revision use the supplied
  // exact previous edition; their queue and simulator snapshots remain untouched.
  if(state.session){const current=sessionCourse(state,course);state.courseRevisions||={};state.courseRevisions[revision(current)]||=snapshotCourse(current);state.session.contentRevision=revision(current);}
  state.updatedAt=at;next.updatedAt=at;next.activeCourseId=course.id;
  return {next,state,at};
}
function sessionItem(state,task,review=false) {
  return {taskId:task.id,review,helpLevel:Math.max(state.helpSeen[task.id]||0,state.helpSeen[task.derivedFromTaskId]||0),attempts:[],passed:false,independent:false,simulatorState:null};
}
function sessionCourse(state,course){
 const rev=state?.session?.contentRevision||1;
 return state?.courseRevisions?.[rev]||(revision(course)===rev?course:course.previousRevisions?.find(entry=>entry.contentRevision===rev)?.course)||course;
}
/** Content used by the current attempt, including its original task definitions. */
export function getSessionCourse(progress,course){const state=progress?.courses?.[course.id];return state?.version===course.version&&state.session?sessionCourse(state,course):course;}
export function getQuizRounds(course,afterLessonId){
 const authored=course.quizRounds;
 const pool=[...coreLessons(course).flatMap(l=>l.tasks),...(course.followUps||[])].filter(t=>t.kind==='question');
 const rounds=authored||((pool.length<3)?[]:course.lessons.map((lesson,lessonIndex)=>{
  const local=lesson.tasks.filter(t=>t.kind==='question'),first=local[0]||pool[lessonIndex%pool.length];
  const next=pool.find(t=>t.id!==first.id&&t.skill!==first.skill)||pool.find(t=>t.id!==first.id);
  const last=pool.find(t=>t.id!==first.id&&t.id!==next?.id&&t.skill===first.skill&&t.prompt!==first.prompt)||pool.find(t=>t.id!==first.id&&t.id!==next?.id);
  const selected=[first,next,last].filter(Boolean),id=`round:${lesson.id}`;
  const questions=selected.map((task,index)=>{const q=copy(task);q.id=`round:${lesson.id}:${task.id}`;if(q.id.length>159)q.id=`round:${lessonIndex+1}:${index+1}:${task.id.slice(-120)}`;q.derivedFromTaskId=task.id;q.required=false;q.theory=true;delete q.contextTaskId;delete q.followUpId;return q;});
  if(questions[2]?.skill===questions[0]?.skill&&questions[2]?.prompt!==questions[0]?.prompt)questions[0].followUpId=questions[2].id;
  return {id,title:`Quick round: ${lesson.title||'panel knowledge'}`,afterLessonId:lesson.id,optional:true,suggestedSeconds:120,derived:true,tasks:questions};
 }));
 return rounds.filter(round=>afterLessonId===undefined||round.afterLessonId===afterLessonId);
}
function resolveSession(progress,course) {
  const state=progress.courses?.[course.id];
  return state?.version===course.version?state.session:null;
}
export function getSession(progress,course) { return resolveSession(progress,course); }
export function currentTask(progress,course) {
  const session=resolveSession(progress,course);
  return session && session.phase!=='complete' ? taskMap(getSessionCourse(progress,course)).get(session.queue[session.index]?.taskId) || null : null;
}
export function currentAttempt(progress,course) {
  const session=resolveSession(progress,course);
  return session && session.phase!=='complete' ? session.queue[session.index] : null;
}
function checkSession(state,course) {
  const session=state.session,item=session?.queue[session.index],task=taskMap(sessionCourse(state,course)).get(item?.taskId);
  if (!session || session.phase==='complete' || !item || !task) throw new Error('Open a lesson before recording training work.');
  return {session,item,task};
}
function archiveSession(state,now) {
  if(!state.session)return;
  if(state.session.clock?.running){state.session.clock=clockValue(state.session.clock,milliseconds(now));state.session.clock.running=false;state.session.clock.lastStartedAt=null;}
  state.history.push(copy(state.session));
  if(state.session.phase!=='complete'&&state.session.mode!=='remediation'){state.lessonSessions||={};delete state.lessonSessions[state.session.lessonId];state.lessonSessions[state.session.lessonId]=copy(state.session);}
}
/** An optional round never displaces the unfinished hands-on lesson. */
export function getResumableLesson(progress,course){
 const state=progress?.courses?.[course.id];if(state?.version!==course.version)return null;
 const session=Object.values(state.lessonSessions||{}).reverse().find(s=>s.phase!=='complete'&&s.mode!=='quiz'&&s.mode!=='remediation');
 return session?{lessonId:session.lessonId,title:session.title,mode:session.mode,contentRevision:session.contentRevision||1}:null;
}

/** Resume by default. restart:true starts a fresh attempt but retains help already seen for the same prompt. */
export function startLesson(progress,course,lessonId,{now,restart=false,onlyRemaining=false}={}) {
  const lesson=allLessons(course).find(item=>item.id===lessonId);
  if (!lesson) throw new Error('This lesson is not part of the selected panel course.');
  const {next,state,at}=prepare(progress,course,now);
  if (!restart && state.session?.lessonId===lessonId && state.session.phase!=='complete') return next;
  const suspended=!restart&&state.lessonSessions?.[lessonId];
  archiveSession(state,now);
  if(suspended&&suspended.phase!=='complete'){state.session=copy(suspended);delete state.lessonSessions[lessonId];state.lastLessonId=lessonId;return next;}
  if(state.lessonSessions)delete state.lessonSessions[lessonId];
  state.lastLessonId=lessonId;
  state.courseRevisions||={};state.courseRevisions[revision(course)]=snapshotCourse(course);
  const remaining=onlyRemaining&&!restart?lesson.tasks.filter(t=>!creditedResults(state,course)[t.id]?.passed):lesson.tasks;
  const chosen=remaining.length?remaining:lesson.tasks;
  state.session={id:`${lessonId}:${state.history.length+1}`,lessonId,title:lesson.title||lessonId,mode:getQuizRounds(course).some(r=>r.id===lessonId)?'quiz':course.finalCheck?.id===lessonId?'final':'lesson',contentRevision:revision(course),startedAt:at,completedAt:null,index:0,phase:'task',feedback:null,queue:chosen.map(task=>sessionItem(state,task))};
  if(state.session.mode==='quiz')state.session.clock={enabled:false,durationSeconds:lesson.suggestedSeconds||120,elapsedMs:0,running:false,lastStartedAt:null};
  return next;
}

export function startQuizRound(progress,course,roundId,options={}){if(!getQuizRounds(course).some(r=>r.id===roundId))throw new Error('This quiz round is not part of the selected panel course.');return startLesson(progress,course,roundId,options);}

export function saveSimulatorState(progress,course,simulatorState,{now}={}) {
  const {next,state}=prepare(progress,course,now),{item,task}=checkSession(state,course);
  if (task.kind!=='practical') throw new Error('This task does not use a panel simulator.');
  item.simulatorState=copy(simulatorState);
  return next;
}

export function recordHelp(progress,course,kind='hint',{now}={}) {
  if (!helpLevels[kind]) throw new Error('Unknown training help level.');
  const {next,state}=prepare(progress,course,now),{item,task}=checkSession(state,course);
  item.helpLevel=Math.max(item.helpLevel,helpLevels[kind]);
  state.helpSeen[task.id]=Math.max(state.helpSeen[task.id]||0,item.helpLevel);
  // A copied optional question is still the same prompt. Help follows it in
  // both directions, including suspended attempts, without erasing past passes.
  const origin=task.derivedFromTaskId||task.id;
  state.helpSeen[origin]=Math.max(state.helpSeen[origin]||0,item.helpLevel);
  for(const saved of [state.session,...Object.values(state.lessonSessions||{})]){
    const edition=state.courseRevisions?.[saved.contentRevision||1]||course,map=taskMap(edition);
    for(const queued of saved.queue)if(!queued.passed&&(queued.taskId===origin||map.get(queued.taskId)?.derivedFromTaskId===origin))queued.helpLevel=Math.max(queued.helpLevel,item.helpLevel);
  }
  // A solution viewed after a correct answer cannot retroactively erase that independent attempt;
  // subsequent attempts at this identical prompt are marked helped.
  return next;
}

/** Answers are evaluated here. Practical tasks require a real simulator evaluator; correct:true is never accepted. */
export function recordAttempt(progress,course,{answer,simulatorState,verify,now}={}) {
  const {next,state,at}=prepare(progress,course,now),{session,item,task}=checkSession(state,course);
  if (item.passed) return next;
  let correct=false;
  if (task.kind==='question') {
    if (!task.options.some(option=>option.id===answer)) throw new Error('Choose one of this question’s answers.');
    correct=answer===task.correctOptionId;
  } else {
    if (typeof verify!=='function') throw new Error('A practical pass must be checked against the panel simulator.');
    const snapshot=simulatorState===undefined?item.simulatorState:simulatorState;
    if (!snapshot || typeof snapshot!=='object') throw new Error('The panel simulator has no saved state to check.');
    item.simulatorState=copy(snapshot);
    correct=verify(task,copy(snapshot))===true;
  }
  const independent=correct&&item.helpLevel===0;
  const attempt={at,correct,independent,helpLevel:item.helpLevel,contentRevision:session.contentRevision||1,answer:task.kind==='question'?answer:null,assessmentEvidence:session.mode==='final'?'findr-final-v1':undefined};
  item.attempts.push(attempt);item.passed=correct;item.independent=independent;
  const result=state.results[task.id] ||= {taskId:task.id,skill:task.skill,kind:task.kind,attempts:[],passed:false,independent:false,helped:false};
  result.attempts.push({...attempt,lessonId:session.lessonId,review:item.review});
  result.passed ||= correct; result.independent ||= independent; result.helped ||= correct&&!independent;
  session.feedback={correct,independent,helpLevel:item.helpLevel,attemptNumber:item.attempts.length,firstTry:correct&&item.attempts.length===1,answer:task.kind==='question'?answer:null};
  session.phase='feedback';
  if (!correct && task.followUpId && !item.review && !state.pendingReviews.some(review=>review.fromTaskId===task.id)) {
    state.pendingReviews.push({taskId:task.followUpId,fromTaskId:task.id,skill:task.skill,dueAfter:state.completedCount+2});
  }
  return next;
}

/** Correct work advances; a wrong answer cannot be skipped to complete the lesson. */
export function nextTask(progress,course,{now}={}) {
  const {next,state,at}=prepare(progress,course,now),{session,item}=checkSession(state,course);
  if (!item.passed) throw new Error('Complete this skill correctly before moving on. You can retry or open a hint.');
  state.completedCount++;
  if (item.review) state.pendingReviews=state.pendingReviews.filter(review=>review.taskId!==item.taskId);
  const tasks=taskMap(sessionCourse(state,course));
  const ready=state.pendingReviews.filter(review=>review.dueAfter<=state.completedCount);
  if (ready.length) {
    const upcoming=session.queue.slice(session.index+1);
    for(const review of ready) {
      const task=tasks.get(review.taskId);
      if (!task||upcoming.some(item=>item.taskId===task.id)) continue;
      const question=sessionItem(state,task,true);
      const context=task.contextTaskId&&tasks.get(task.contextTaskId);
      if (!context || (item.taskId===context.id&&item.passed)) upcoming.unshift(question);
      else {
        // A question about a different record must follow its own real panel task.
        // Reuse an already queued matching task rather than duplicating it.
        const existing=upcoming.findIndex(item=>item.taskId===context.id);
        if(existing>=0)upcoming.splice(existing+1,0,question);
        else upcoming.unshift(sessionItem(state,context,true),question);
      }
    }
    session.queue.splice(session.index+1,session.queue.length, ...upcoming);
    state.pendingReviews=state.pendingReviews.filter(review=>!ready.includes(review));
  }
  session.feedback=null;
  if (session.index+1<session.queue.length) {session.index++;session.phase='task';}
  else {session.phase='complete';session.completedAt=at;if(session.clock){session.clock=clockValue(session.clock,milliseconds(now));session.clock.running=false;session.clock.lastStartedAt=null;}}
  return next;
}

/** Clear only transient feedback, leaving the simulator, attempts and help history intact. */
export function retryTask(progress,course,{now}={}) {
  const {next,state}=prepare(progress,course,now),{session,item}=checkSession(state,course);
  if (item.passed) return next;
  session.phase='task';session.feedback=null;
  return next;
}

function assessment(task){return task?.kind==='practical'?JSON.stringify({kind:task.kind,skill:task.skill,simulator:task.simulator}):JSON.stringify({kind:task?.kind,skill:task?.skill,prompt:task?.prompt,options:task?.options,correctOptionId:task?.correctOptionId,contextTaskId:task?.contextTaskId,contextLines:task?.contextLines});}
function creditedResults(state,course){
 const current=taskMap(course),result={},editions=new Map(),signatures=new Map([...current].map(([id,task])=>[id,assessment(task)]));
 const previousSignature=(rev,id)=>{if(!editions.has(rev)){const edition=state.courseRevisions?.[rev]||(rev===revision(course)?course:course.previousRevisions?.find(r=>r.contentRevision===rev)?.course);editions.set(rev,edition?new Map([...taskMap(edition)].map(([key,task])=>[key,assessment(task)])):new Map());}return editions.get(rev).get(id);};
 for(const [id,record]of Object.entries(state?.results||{})){
  const task=current.get(id);if(!task)continue;
  const attempts=record.attempts.filter(attempt=>previousSignature(attempt.contentRevision||1,id)===signatures.get(id));
  result[id]={...record,attempts,passed:attempts.some(a=>a.correct),independent:attempts.some(a=>a.independent),helped:attempts.some(a=>a.correct&&!a.independent)};
 }
 return result;
}
const milliseconds=now=>{const value=typeof now==='function'?now():now;const n=typeof value==='number'?value:value?Date.parse(value):Date.now();if(!Number.isFinite(n))throw new Error('Training time is invalid.');return n;};
function validateClock(clock){if(!clock||typeof clock.enabled!=='boolean'||typeof clock.running!=='boolean'||!Number.isInteger(clock.durationSeconds)||clock.durationSeconds<15||clock.durationSeconds>3600||!Number.isFinite(clock.elapsedMs)||clock.elapsedMs<0||(clock.lastStartedAt!==null&&!Number.isFinite(clock.lastStartedAt))||(clock.running&&(!clock.enabled||clock.lastStartedAt===null)))throw new Error('Saved training timer is unreadable.');return clock;}
function clockValue(clock,now){validateClock(clock);return {...clock,elapsedMs:clock.elapsedMs+(clock.running?Math.max(0,now-clock.lastStartedAt):0),lastStartedAt:clock.running?now:null};}
/** Persist only the visible course's measured time; never advance another session. */
export function checkpointRunningClocks(progress,{now,courseId=progress?.activeCourseId}={}){
 validateProgress(progress);const next=copy(progress),session=next.courses[courseId]?.session;
 if(session?.clock?.running)session.clock=clockValue(session.clock,milliseconds(now));
 return next;
}
/** Optional challenge timing never changes scores, pass state or lesson order. */
export function clockStatus(progress,course,{now}={}){const clock=getSession(progress,course)?.clock;if(!clock)return {enabled:false,running:false,durationSeconds:120,elapsedMs:0,remainingMs:120000,expired:false};const value=clockValue(clock,milliseconds(now));return {...value,remainingMs:Math.max(0,value.durationSeconds*1000-value.elapsedMs),expired:value.enabled&&value.elapsedMs>=value.durationSeconds*1000};}
export function setSessionClock(progress,course,command,{now,durationSeconds}={}){
 const {next,state}=prepare(progress,course,now);if(!state.session||state.session.phase==='complete')return next;
 const at=milliseconds(now),original=state.session.clock||{enabled:false,durationSeconds:120,elapsedMs:0,running:false,lastStartedAt:null};let clock=clockValue(original,at);
 if(command==='enable'){clock.enabled=true;clock.running=false;clock.lastStartedAt=null;if(durationSeconds!==undefined)clock.durationSeconds=durationSeconds;}
 else if(command==='resume'){if(!clock.enabled)throw new Error('Turn on the optional timer first.');clock.running=true;clock.lastStartedAt=at;}
 else if(command==='pause'){clock.running=false;clock.lastStartedAt=null;}
 else if(command==='off'){clock.enabled=false;clock.running=false;clock.lastStartedAt=null;}
 else if(command==='reset'){clock.elapsedMs=0;clock.running=false;clock.lastStartedAt=null;}
 else if(command!=='checkpoint')throw new Error('Unknown training timer action.');
 state.session.clock=validateClock(clock);return next;
}
/** Reopening a saved lesson is paused. Time away from the app is never a penalty. */
export function pauseRestoredClocks(progress){validateProgress(progress);const next=copy(progress);for(const state of Object.values(next.courses)){for(const session of [state.session,...Object.values(state.lessonSessions||{})])if(session?.clock?.running){session.clock.running=false;session.clock.lastStartedAt=null;}}return next;}

export function creditedTrainingTaskIds(progress,course){
 const state=progress?.courses?.[course.id];
 return state?.version===course.version
  ?new Set(Object.entries(creditedResults(state,course)).filter(([,result])=>result.passed).map(([id])=>id))
  :new Set();
}
export function lessonSummary(progress,course,lessonId) {
  const lesson=allLessons(course).find(item=>item.id===lessonId);
  if (!lesson) return null;
  const state=progress.courses?.[course.id],results=state?.version===course.version?creditedResults(state,course):{};
  const tasks=lesson.tasks.filter(task=>task.required!==false);
  const passed=tasks.filter(task=>results[task.id]?.passed).length;
  const independent=tasks.filter(task=>results[task.id]?.independent).length;
  return {id:lessonId,title:lesson.title||lessonId,total:tasks.length,passed,independent,helped:passed-independent,complete:passed===tasks.length,status:passed===tasks.length?(independent===tasks.length?'independent':'helped'):passed?'in-progress':'not-started'};
}

export function courseSummary(progress,course) {
  const state=progress.courses?.[course.id],results=state?.version===course.version?creditedResults(state,course):{};
  const tasks=requiredTasks(course),skills=[...new Set(tasks.map(task=>task.skill))];
  const required=tasks.length,passed=tasks.filter(task=>results[task.id]?.passed).length,independent=tasks.filter(task=>results[task.id]?.independent).length;
  const skillResults=skills.map(skill=>{
    const requiredForSkill=tasks.filter(task=>task.skill===skill),kinds=[...new Set(requiredForSkill.map(task=>task.kind))];
    const optionalIds=new Set(getQuizRounds(course).flatMap(r=>r.tasks.map(t=>t.id)));
    const evidence=Object.values(results).filter(result=>result.skill===skill&&!optionalIds.has(result.taskId));
    const complete=requiredForSkill.every(task=>results[task.id]?.passed);
    const independentlyDemonstrated=complete&&kinds.every(kind=>evidence.some(result=>result.kind===kind&&result.independent));
    const struggled=evidence.some(result=>result.attempts.some(attempt=>!attempt.correct||attempt.helpLevel>0));
    return {id:skill,complete,independent:independentlyDemonstrated,status:complete?(independentlyDemonstrated?'independent':'helped'):'in-progress',needsPractice:struggled&&!independentlyDemonstrated};
  });
  const lessons=coreLessons(course).map(lesson=>lessonSummary(progress,course,lesson.id)),quizRounds=getQuizRounds(course).map(round=>({...lessonSummary(progress,course,round.id),optional:true}));
  const previousEditionPassed=state?.version===course.version?Object.values(state.results).filter(r=>r.passed&&!results[r.taskId]?.passed).length:0;
  return {id:course.id,version:course.version,required,passed,independent,helped:passed-independent,complete:required>0&&passed===required,status:passed===required?(independent===required?'independent':'helped'):passed?'in-progress':'not-started',skills:skillResults,lessons,quizRounds,previousEditionPassed,pendingReviews:state?.version===course.version?state.pendingReviews.length:0,lastLessonId:state?.version===course.version?state.lastLessonId:null,session:resolveSession(progress,course)};
}

/** A separate remediation session. Only tasks tagged to the missed/helped skills are selected. */
export function retryMissed(progress,course,{now,skills}={}) {
  const {next,state,at}=prepare(progress,course,now),tasks=taskMap(course);
  const summary=courseSummary(next,course);
  const requested=skills?new Set(skills):new Set([...summary.skills.filter(skill=>skill.needsPractice).map(skill=>skill.id),...state.pendingReviews.map(review=>review.skill)]);
  const knownSkills=new Set(requiredTasks(course).map(task=>task.skill));
  for(const skill of requested)if(!knownSkills.has(skill))throw new Error('Remediation cannot include another panel’s skill.');
  const picked=new Map();
  for (const task of requiredTasks(course)) {
    if(!requested.has(task.skill))continue;
    const candidate=tasks.get(task.followUpId)||task;
    const context=candidate.contextTaskId&&tasks.get(candidate.contextTaskId);
    if(context&&!picked.has(context.id))picked.set(context.id,context);
    picked.set(candidate.id,candidate);
  }
  if(!picked.size)throw new Error('No missed skills are waiting for practice.');
  archiveSession(state,now);
  state.lastLessonId='skill-practice';
  state.courseRevisions||={};state.courseRevisions[revision(course)]=snapshotCourse(course);
  state.session={id:`skill-practice:${state.history.length+1}`,lessonId:'skill-practice',title:'Practise missed skills',mode:'remediation',contentRevision:revision(course),startedAt:at,completedAt:null,index:0,phase:'task',feedback:null,queue:[...picked.values()].map(task=>sessionItem(state,task,true))};
  return next;
}

// A rank file only carries credited passes, never answers, sessions or panel snapshots.
const backupCourses = courses => new Map(courses.filter(c=>!c.authorSupplied&&!c.libraryPackId).map(c=>[c.id,c]));
// Use the earliest credited pass per task, not the last practice date.
function unlockedAt(state,c,results){
 if(state?.version!==c.version)return null;
 const tasks=requiredTasks(c);
 if(!tasks.length||tasks.some(t=>!results[t.id]?.passed))return null;
 const pin=state.rankBadgeTime;
 if(pin?.revision===revision(c)&&Number.isSafeInteger(pin.at)&&pin.at>=0)return pin.at;
 const time=value=>typeof value==='number'?value:Date.parse(value);
 const firstPass=t=>Math.min(...results[t.id].attempts.filter(a=>a.correct).map(a=>time(a.at)).filter(t=>Number.isSafeInteger(t)&&t>=0));
 const dates=tasks.map(firstPass).filter(Number.isFinite);
 return dates.length?Math.max(...dates):0;
}
export function courseBadgeUnlockedAt(progress,c){
 const state=progress?.courses?.[c.id];
 return state?.version===c.version?unlockedAt(state,c,creditedResults(state,c)):null;
}
export function rankCoursePasses(progress,courses){
 validateProgress(progress);
 return [...backupCourses(courses).values()].flatMap(c=>{
   const state=progress.courses[c.id];
   if(state?.version!==c.version)return [];
   const results=creditedResults(state,c);
   const passes=requiredTasks(c).filter(t=>results[t.id]?.passed).map(t=>({id:t.id,independent:results[t.id].independent}));
   const at=unlockedAt(state,c,results);
   return passes.length?[{id:c.id,version:c.version,revision:revision(c),passes,...(at===null?{}:{unlockedAt:at})}]:[];
 });
}
export function mergeRankCoursePasses(progress,rows,courses,now=Date.now()){
 validateProgress(progress);
 const catalogue=backupCourses(courses);
 let added=0,skipped=0;
 for(const row of rows){
   const c=catalogue.get(row.id);
   if(!c||c.version!==row.version||revision(c)!==row.revision){skipped+=row.passes.length;continue;}
   const existing=progress.courses[c.id];
   if(existing&&existing.version!==c.version){skipped+=row.passes.length;continue;}
   const eligible=new Map(requiredTasks(c).map(t=>[t.id,t]));
   const credited=existing?creditedResults(existing,c):{};
   for(const pass of row.passes){
     const t=eligible.get(pass.id);
     if(!t){skipped++;continue;}
     const prior=credited[t.id];
     if(prior?.independent||prior?.passed&&!pass.independent)continue;
     const state=progress.courses[c.id]??(progress.courses[c.id]=newCourseState(c,now));
     const record=state.results[t.id]??(state.results[t.id]={taskId:t.id,skill:t.skill,kind:t.kind,attempts:[],passed:false,independent:false,helped:false});
     record.attempts.push({at:now,correct:true,independent:pass.independent,helpLevel:pass.independent?0:1,contentRevision:revision(c),answer:null,review:false});
     record.passed=true;record.independent||=pass.independent;record.helped||=!pass.independent;
     state.updatedAt=now;progress.updatedAt=now;added++;
   }
   const state=progress.courses[c.id];
   const supplied=row.unlockedAt;
   if(Number.isSafeInteger(supplied)&&supplied>=0&&supplied<=8640000000000000&&state&&unlockedAt(existing,c,credited)===null&&courseBadgeUnlockedAt(progress,c)!==null){
    state.rankBadgeTime={revision:revision(c),at:supplied};
   }
 }
 validateProgress(progress);
 return {progress,added,skipped};
}
