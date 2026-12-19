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
    if(task.kind!=='practical'||!prompts.has(task.id)||!liveModels.has(task.simulator.id)||task.simulator.continueFromTaskId)continue;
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
 if(!/^[a-f0-9-]{36}$/.test(course?.surpriseRound??'')||course?.id!==(course.surpriseStrict?STRICT_SURPRISE_ID:SURPRISE_ID)||!Array.isArray(tasks)||session?.phase!=='complete'||session.queue.length!==tasks.length)return false;
 if(course.surpriseStrict){
  if(course.surpriseFailed||!Object.hasOwn(SURPRISE_PRIZES,tasks.length)||new Set(tasks.map(t=>t.id)).size!==tasks.length)return false;
  return tasks.every((t,i)=>reads.has(t.id)&&challengeModels.has(t.simulator?.id)&&t.kind==='practical'&&session.queue[i].taskId===t.id&&session.queue[i].passed&&session.queue[i].independent&&check(t,session.queue[i].simulatorState));
 }
 return tasks.length===3&&new Set(tasks.map(t=>t.simulator?.id)).size===3&&tasks.every((t,i)=>prompts.has(t.id)&&t.kind==='practical'&&session.queue[i].taskId===t.id&&session.queue[i].passed&&check(t,session.queue[i].simulatorState));
}
export const STRICT_SURPRISE_ID='findr-surprise-challenge';
export const savedStrictSurprise=progress=>progress?.courses?.[STRICT_SURPRISE_ID]?.courseRevisions?.['1']??null;
export const SURPRISE_STAKE=100;
export const SURPRISE_PRIZES=Object.freeze({5:50,10:150,15:300});
export const surprisePrize=course=>course?.surpriseStrict?SURPRISE_PRIZES[course.lessons?.[0]?.tasks?.length]??0:SURPRISE_XP;
const liveModels=new Set([
 'main:gent-nano','main:ctec-xfp','main:fike-twinflex','main:minerva-mx','main:gent-vigilon',
 'main:galaxy-dimension','main:texecom-premier-elite','main:scantronic-ion','main:orisec-cp','main:menvier-mseries','main:pyronix-enforcer','main:ade-accenta-optima','main:risco-lightsys2','main:hkc-quantum70',
]);
const challengeModels=new Set([...liveModels,'c-tec-cast-zfp','eaton-cf3000','simplex-4100es','kentec-taktis-view-devices','mxpro5','gent-sentri-one']);
const reads=new Set([
 ...prompts,
 'main-galaxy-dimension-zone-state-practice-do',
 'main-galaxy-dimension-log-context-practice-do',
 'main-texecom-premier-elite-zone-state-practice-do',
 'main-texecom-premier-elite-event-log-practice-do',
 'main-scantronic-ion-zone-state-practice-do',
 'main-scantronic-ion-log-context-practice-do',
 'main-orisec-cp-zone-state-practice-do',
 'main-orisec-cp-log-context-practice-do',
 'main-menvier-mseries-zone-state-practice-do',
 'main-menvier-mseries-log-context-practice-do',
 'main-pyronix-enforcer-wireless-state-practice-do',
 'main-pyronix-enforcer-log-context-practice-do',
 'main-ade-accenta-optima-event-details-practice-do',
 'main-risco-lightsys2-zone-state-practice-do',
 'main-risco-lightsys2-log-context-practice-do',
 'main-hkc-quantum70-open-zone-practice-do',
 'main-hkc-quantum70-log-context-practice-do',
 'mxpro5-mx5404-fault-point-lesson-do','mxpro5-mx5404-history-lesson-do',
 'sentri-one-active-faults-lesson-do','sentri-one-historic-pair-lesson-do',
 'main-gent-nano-loop-report-lesson-do','main-ctec-xfp-alarm-counter-lesson-do',
 'main-fike-twinflex-software-report-lesson-do','main-minerva-mx-point-status-lesson-do','main-gent-vigilon-label-report-lesson-do',
]);
export function strictPool(courses){
 const groups=new Map();
 for(const course of courses){
  if(course.authorSupplied||course.libraryPackId)continue;
  for(const {tasks} of course.lessons)for(const task of tasks){
   if(task.kind!=='practical'||!challengeModels.has(task.simulator?.id)||!reads.has(task.id)||!Object.hasOwn(verifiedRoutes,task.id)||task.simulator.continueFromTaskId)continue;
   const list=groups.get(task.simulator.id)||[];if(list.some(x=>x.task.id===task.id))continue;
   list.push({task,model:course.model});groups.set(task.simulator.id,list);
  }
 }
 return [...groups.values()];
}
export function createStrictSurprise(groups,count,draw,id=()=>globalThis.crypto.randomUUID()){
 if(!Object.hasOwn(SURPRISE_PRIZES,count)||groups.flat().length<count)throw Error('Not enough installed practicals for this run. Refresh FINDR and try again.');
 const byModel=groups.map(g=>g.slice());const tasks=[];
 while(tasks.length<count){
  const round=byModel.filter(g=>g.length);
  while(round.length&&tasks.length<count){
   const group=round.splice(draw(round.length),1)[0];
   const {task,model}=group.splice(draw(group.length),1)[0];
   const picked=structuredClone(task);delete picked.followUpId;delete picked.derivedFromTaskId;
   tasks.push({...picked,required:true,surpriseModel:model});
  }
 }
 return {id:STRICT_SURPRISE_ID,version:1,contentRevision:1,surpriseRound:id(),surpriseStrict:true,manufacturer:'FINDR',model:'Surprise Me',title:'Surprise Me',scope:'Read-only practical challenges on FINDR and Test Lab emulators.',trainerId:tasks[0].simulator.id,sourceIds:[...new Set(tasks.flatMap(t=>t.sourceIds||[]))],lessons:[{id:SURPRISE_LESSON,title:'Surprise Me',tasks}]};
}
// Shipped read-only menu fixtures, replayed against the real reducer before the run.
const verifiedRoutes=Object.freeze({"cast-zfp-active-point-lesson-do":["faults","down","fault-detail"],"cast-zfp-event-history-lesson-do":["menu","display-log","alarm-log","down"],"mxpro5-mx5404-fault-point-lesson-do":["right","down","right","right"],"mxpro5-mx5404-history-lesson-do":["menu","menu:0:0","menu:2:1","menu:1:1","menu:1:0","down"],"cf3000-active-faults-lesson-do":["faults-tab","row-store"],"cf3000-log-order-lesson-do":["others-tab","view-log","oldest","fault"],"simplex-4100es-colour-card-report-lesson-do":["menu","system-info","card-status"],"simplex-4100es-colour-software-report-lesson-do":["menu","system-info","software-revisions"],"taktis-controller-report-lesson-do":["system-info"],"taktis-event-detail-lesson-do":["event-log","event-detail:e1"],"sentri-one-active-faults-lesson-do":["menu-select","menu-select","menu-select","cycle","menu-select","menu-select","plus"],"sentri-one-historic-pair-lesson-do":["menu-select","menu-select","cycle","menu-select","menu-select","plus","plus"],"main-galaxy-dimension-zone-state-practice-do":["select:galaxy-20","select:galaxy-21"],"main-galaxy-dimension-log-context-practice-do":["select:galaxy-20","select:galaxy-22","previous"],"main-texecom-premier-elite-zone-state-practice-do":["select:utils","select:util-zone-status"],"main-texecom-premier-elite-event-log-practice-do":["select:utils","select:util-log","select:util-log-2"],"main-scantronic-ion-zone-state-practice-do":["select:i-test","select:i-test-zone-resistances"],"main-scantronic-ion-log-context-practice-do":["select:i-log","select:i-log-all-events","next"],"main-orisec-cp-zone-state-practice-do":["select:user-tests","select:user-tests-view-zone-status"],"main-orisec-cp-log-context-practice-do":["select:user-logs","select:user-logs-view-event-log","next"],"main-menvier-mseries-zone-state-practice-do":["select:m-e2","select:m-e2.1"],"main-menvier-mseries-log-context-practice-do":["select:m-e2","select:m-e2.8","select:m-e2.8.1","previous","previous"],"main-pyronix-enforcer-wireless-state-practice-do":["select:py-diagnostics","select:py-diag-wireless","select:py-diag-wireless-inputs","enter"],"main-pyronix-enforcer-log-context-practice-do":["select:py-logs","select:py-log-panel","area-d"],"main-ade-accenta-optima-event-details-practice-do":["select:a-eC","select:a-eC-lcd","next","next","enter"],"main-risco-lightsys2-zone-state-practice-do":["select:r-u-view","select:r-u-zone-status"],"main-risco-lightsys2-log-context-practice-do":["select:r-u-log","next","next"],"main-hkc-quantum70-open-zone-practice-do":["select:h-e1","select:h-e1.3","select:h-e1.3.2","select:h-open-zones"],"main-hkc-quantum70-log-context-practice-do":["select:h-e1","select:h-e1.2","select:h-e1.2.1","next"],"main-gent-nano-current-fault-lesson-do":["LEFT_SOFT","LEFT_SOFT","LEFT_SOFT","NEXT","LEFT_SOFT","LEFT_SOFT"],"main-gent-nano-historic-event-lesson-do":["LEFT_SOFT","LEFT_SOFT","NEXT","LEFT_SOFT","LEFT_SOFT","MINUS"],"main-gent-nano-loop-report-lesson-do":["LEFT_SOFT","NEXT","LEFT_SOFT","NEXT","NEXT","NEXT","LEFT_SOFT","NEXT","NEXT","LEFT_SOFT"],"main-ctec-xfp-fault-point-lesson-do":["MENU","DOWN","ACCEPT"],"main-ctec-xfp-stored-history-lesson-do":["MENU","UP","UP","UP","ACCEPT","DOWN","ACCEPT"],"main-ctec-xfp-alarm-counter-lesson-do":["MENU","DOWN","DOWN","DOWN","ACCEPT"],"main-fike-twinflex-current-zone-lesson-do":["ENTER","ENTER","DOWN","ENTER"],"main-fike-twinflex-event-filter-lesson-do":["ENTER","DOWN","DOWN","DOWN","DOWN","ENTER","ENTER","DOWN"],"main-fike-twinflex-software-report-lesson-do":["ENTER","UP","UP","UP","UP","ENTER","DOWN","DOWN","ENTER"],"main-minerva-mx-current-point-fault-lesson-do":["F1","6","4"],"main-minerva-mx-event-position-lesson-do":["F1","5","1","F2"],"main-minerva-mx-point-status-lesson-do":["F1","2","1","1","F5"],"main-gent-vigilon-active-condition-lesson-do":["MENU_ON_OFF","F3","F1","F2"],"main-gent-vigilon-historic-selection-lesson-do":["MENU_ON_OFF","F3","F2","event:2","F2"],"main-gent-vigilon-label-report-lesson-do":["MENU_ON_OFF","F3","F4","F2","F4","F2","F2"]});
const pane=v=>JSON.stringify([v.nodeId??v.menuId??v.screen??v.screenId,v.menuOpen,v.mode,v.phase,v.path,v.viewMode,v.stage,v.panel?.menuId,v.panel?.menuIndex===undefined?v.panel?.mode:undefined]);
const scrolling=/^(up|down|left|right|minus|plus|prev|previous|next|scroll[-_:]?(up|down|left|right))$/i;
const quietNav=/^(up|down|next|previous|prev|scroll|more|less|select (loop|event|device))(?:[ .…↕↑↓+-].*)?$/i;
const plans=new Map();
// Find the correct menu path before starting the run. Checking each key does
// not search the wrong branch or wait for a slow graph walk during the game.
export async function strictPlan(task,api){
 const cache=JSON.stringify([task.id,task.simulator]);
 if(!plans.has(cache)){
  const promise=(async()=>{
   const edges=new Map();let s=api.createSimulation(task);
   if(api.checkSimulation(task,s))throw Error('This task starts already complete.');
   for(let i=0;i<60;i++){
    const key=verifiedRoutes[task.id]?.[i];
    if(!key)break;
    const next=api.transitionSimulation(task,s,key),from=pane(s),to=pane(next);
    if(JSON.stringify(next)===JSON.stringify(s))break;
    const set=edges.get(from)||new Set();
    set.add(JSON.stringify([key,to]));edges.set(from,set);
    if(api.checkSimulation(task,next))return edges;
    s=next;
   }
   throw Error('No verified route is available for this task.');
  })();
  plans.set(cache,promise);promise.catch(()=>plans.delete(cache));
 }
 return plans.get(cache);
}
export async function strictMove(task,before,after,key,api){
 if(api.checkSimulation(task,after))return true;
 const plan=await strictPlan(task,api),from=pane(before),to=pane(after);
 const edges=plan.get(from);
 if(edges?.has(JSON.stringify([key,to])))return true;
 if(from!==to||!edges)return false;
 const action=api.controlsFor(task,before).find(a=>a.id===key);
 return scrolling.test(key)||quietNav.test(action?.label??'')||action?.kind==='number';
}

export function strictFeedback(){
 let context,muted=false;
 const prime=()=>{if(muted)return;try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(Audio){context??=new Audio();void context.resume().catch(()=>{});}}catch{}};
 return {prime,get muted(){return muted;},toggle(){muted=!muted;if(muted)this.stop();else prime();},
  stop(){void context?.suspend?.().catch(()=>{});},
  play(kind){
   if(muted||document.hidden||context?.state!=='running')return;
   try{
    const pitches=kind==='tick'?[900]:kind==='pass'?[660,880,1175]:[300,220],start=context.currentTime;
    pitches.forEach((hz,i)=>{const osc=context.createOscillator(),gain=context.createGain(),at=start+i*.063;
     osc.frequency.value=hz;gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(.065,at+.014);gain.gain.exponentialRampToValueAtTime(.001,at+.095);osc.connect(gain);gain.connect(context.destination);osc.start(at);osc.stop(at+.1);osc.onended=()=>{osc.disconnect();gain.disconnect();};});
   }catch{}
  },
 };
}
