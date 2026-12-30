import {academy,legacyId} from './academy-plus.mjs?findr_release=0.47.84';
import * as db from './db.mjs';
import {validateCourse,getQuizRounds} from './training-engine.mjs';
import {trainingSimulatorIds,prepareTrainingSimulators,createSimulation,checkSimulation,findSimulationHint} from './training-simulator.mjs?findr_release=0.47.84';

export const COURSE_LIBRARY_KEY='findr-training-course-library:v1';
export const COURSE_PACK_MAX_BYTES=2*1024*1024;
export const BUILTIN_COURSE_PACKS=['training-courses','training-intruder-courses','training-fire-courses'];
// Published, reviewed packs appear alongside core courses. Keep their original
// course IDs and versions so a previously imported copy retains its progress.
export const BUNDLED_COURSE_PACKS=Object.freeze({
 'cast-zfp-diagnostics':'findr-field-practice',
 'cast-zfp-service':'findr-cast-service',
 'gent-vigilon-service':'findr-gent-vigilon-service',
 'gent-vigilon-plus-service':'findr-gent-vigilon-plus-service',
 'simplex-system-info':'findr-simplex-color-es',
});
const clone=value=>structuredClone(value);
const idOK=value=>typeof value==='string'&&/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(value)&&!['constructor','prototype','__proto__'].includes(value);
const tasks=course=>[...course.lessons.flatMap(l=>l.tasks),...(course.finalCheck?.tasks||[]),...(course.followUps||[]),...(course.quizRounds||[]).flatMap(r=>r.tasks)];
// Reviewed bindings are application code, never an author-supplied permission
// to mix models. Each service adapter reuses this exact standalone panel engine.
const simulatorFamilies=[
 ['mxpro5','mxpro5-service'],
 ['gent-sentri-one','gent-sentri-one-service'],
 ['c-tec-cast-zfp','c-tec-cast-zfp-service'],
 ['main:gent-vigilon','gent-vigilon-service'],
 ['main:minerva-mx','main:minerva-mx-service'],
 ['main:gent-nano','main:gent-nano-service'],
 ['main:fike-twinflex','twinflex-service'],
 ['main:ctec-xfp','xfp-service'],
 ['main:ctec-cfp','c-tec-cfp-standard-service'],
 ['main:galaxy-dimension','main:galaxy-dimension-service'],
 ['main:scantronic-ion','main:scantronic-ion-service'],
 ['main:pyronix-enforcer','main:pyronix-enforcer-service'],
 ['eaton-cf3000','eaton-cf3000-service'],
];
const contentRevision=course=>course.contentRevision||1;
const withoutPrevious=course=>{const value=clone(course);delete value.previousRevisions;return value;};
const samePanel=(a,b)=>a===b||simulatorFamilies.some(family=>family.includes(a)&&family.includes(b));
/** Every adapter to prepare, including the exact stored previous course edition. */
export function courseSimulatorIds(course){return [...new Set([course.trainerId,...tasks(course).filter(t=>t.kind==='practical').map(t=>t.simulator.id),...(course.previousRevisions||[]).flatMap(entry=>courseSimulatorIds(entry.course))])];}

const canonical=value=>JSON.stringify(value);
const cancelled=signal=>{if(signal?.aborted)throw new DOMException('Course check cancelled. Nothing was imported.','AbortError');};
export function coursePackURL(value){
 let url;try{url=new URL(value);}catch{throw new Error('Paste an HTTPS course-pack file link.');}
 if(url.protocol!=='https:'||url.port||url.username||url.password||!(url.hostname==='raw.githubusercontent.com'||url.hostname.endsWith('.github.io')))throw new Error('Use a public raw.githubusercontent.com or GitHub Pages HTTPS JSON link, or choose a file.');
 url.hash='';return url.href;
}
// The production check and write share one IDB transaction, so two tabs cannot
// both replace a library snapshot they previewed before either import finished.
async function databaseCompareAndSet(key,expected,next){
 const database=await db.openDB();
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction(['settings'],'readwrite'),store=transaction.objectStore('settings');let changed=false;
  transaction.oncomplete=()=>resolve(changed);
  transaction.onabort=transaction.onerror=()=>reject(transaction.error||new Error('Device storage is unavailable.'));
  const request=store.get(key);
  request.onsuccess=()=>{if(canonical(request.result)===canonical(expected)){store.put(next,key);changed=true;}};
 });
}
// Injected non-IDB stores can expose their own CAS. The fallback serialises the
// same custom store in this JS context; production always uses the IDB path.
const storageLocks=new WeakMap();
async function compareAndSet(storage,key,expected,next){
 if(typeof storage.compareAndSetSetting==='function')return storage.compareAndSetSetting(key,expected,next);
 if(storage===db)return databaseCompareAndSet(key,expected,next);
 const previous=storageLocks.get(storage)||Promise.resolve();
 const pending=previous.catch(()=>{}).then(async()=>{if(canonical(await storage.setting(key))!==canonical(expected))return false;await storage.setSetting(key,next);return true;});
 storageLocks.set(storage,pending);try{return await pending;}finally{if(storageLocks.get(storage)===pending)storageLocks.delete(storage);}
}
const text=(value,label,max=6000)=>{if(typeof value!=='string'||!value.trim()||value.length>max)throw new Error(`${label} is missing or too long.`);};
function plain(value,depth=0){
 if(depth>30)throw new Error('This course file is too deeply nested.');
 if(value===null||typeof value==='boolean'||typeof value==='number'){if(typeof value==='number'&&!Number.isFinite(value))throw new Error('Course values must be finite.');return;}
 if(typeof value==='string'){if(value.length>12000)throw new Error('A course text field is too long.');return;}
 if(Array.isArray(value)){if(value.length>1500)throw new Error('A course list is too large.');value.forEach(v=>plain(v,depth+1));return;}
 if(!value||typeof value!=='object'||Object.getPrototypeOf(value)!==Object.prototype)throw new Error('Course files must contain plain JSON data.');
 for(const [key,v]of Object.entries(value)){if(['__proto__','constructor','prototype'].includes(key))throw new Error('Unsupported object field in this course file.');plain(v,depth+1);}
}
function goalValid(goal,depth=0){
 if(!goal||typeof goal!=='object'||depth>12)throw new Error('Invalid simulator success check.');
 if(goal.all||goal.any){const entries=goal.all||goal.any;if(!Array.isArray(entries)||!entries.length||entries.length>20)throw new Error('Empty or oversized simulator success check.');entries.forEach(g=>goalValid(g,depth+1));return;}
 if(typeof goal.path!=='string'||goal.path.length>180||goal.path.split('.').some(k=>!k||['constructor','__proto__','prototype'].includes(k)))throw new Error('Invalid simulator state path.');
 if(!Object.hasOwn(goal,'eq')&&!Array.isArray(goal.oneOf))throw new Error('A simulator success check must compare a documented state value.');
}
export function validateTrainingPack(pack,{imported=false,supportedIds=trainingSimulatorIds}={}){
 plain(pack);
 if(new TextEncoder().encode(JSON.stringify(pack)).byteLength>COURSE_PACK_MAX_BYTES)throw new Error('A course pack must be 2 MB or smaller.');
 if(pack.schemaVersion!==1||!Array.isArray(pack.courses)||!pack.courses.length||pack.courses.length>50||!Array.isArray(pack.sources)||pack.sources.length>600)throw new Error('This is not a supported FINDR course pack.');
 if(imported&&(!idOK(pack.packId)||!Number.isInteger(pack.revision)||pack.revision<1))throw new Error('An imported pack needs a stable packId and a positive integer revision.');
 const sourceIds=new Set();for(const source of pack.sources){text(source.id,'Source ID',160);if(sourceIds.has(source.id))throw new Error('Duplicate manual source ID.');sourceIds.add(source.id);text(source.title,'Manual title',500);text(source.revision,'Manual revision',250);text(source.section,'Manual section',500);let url;try{url=new URL(source.url);}catch{throw new Error('A manual source URL is invalid.');}if(url.protocol!=='https:'||url.username||url.password)throw new Error('Manual sources must use HTTPS without credentials.');if(!Number.isInteger(source.pdfPage)||source.pdfPage<1||source.pdfPage>10000)throw new Error('Each manual source needs its supporting PDF page.');}
 const ids=new Set();for(const course of pack.courses){validateCourse(course);if(ids.has(course.id))throw new Error('Duplicate course ID.');ids.add(course.id);if(!supportedIds.includes(course.trainerId))throw new Error(`The simulator for ${course.title||course.id} is not installed. Update FINDR before importing this course.`);for(const k of ['manufacturer','model','title','scope'])text(course[k],`Course ${k}`,k==='scope'?3000:500);if(course.lessons.length!==3||!course.finalCheck)throw new Error('A complete panel course needs three lessons and a final check.');if(tasks(course).length>150)throw new Error('A course contains too many tasks.');
  const refs=value=>{if(!Array.isArray(value)||!value.length||value.some(id=>!sourceIds.has(id)))throw new Error('A course or task cites a missing manual source.');};refs(course.sourceIds);
  for(const lesson of [...course.lessons,course.finalCheck]){text(lesson.title,'Lesson title',500);if(!lesson.tasks.some(t=>t.kind==='practical')||!lesson.tasks.some(t=>t.kind==='question'))throw new Error('Each lesson needs a practical task and an interpretation question.');}
  for(const task of tasks(course)){for(const k of ['prompt','explanation','hint','wrongFeedback'])text(task[k],`Task ${k}`);if(!Array.isArray(task.guide)||!task.guide.length||task.guide.length>30||task.guide.some(s=>typeof s!=='string'||s.length>3000))throw new Error('Each task needs a short documented guide.');refs(task.sourceIds);if(task.sourceIds.some(id=>!course.sourceIds.includes(id)))throw new Error('A task cites a manual source outside its course scope.');if(task.kind==='practical'){if(!supportedIds.includes(task.simulator.id)||!samePanel(task.simulator.id,course.trainerId))throw new Error('A task cannot switch to another panel simulator.');goalValid(task.simulator.goal);}else{if(task.options.length>8||task.options.some(o=>typeof o.text!=='string'||!o.text.trim()))throw new Error('Invalid question choices.');if(!task.contextTaskId&&!(task.theory===true&&(course.quizRounds||[]).some(r=>r.tasks.includes(task))))throw new Error('An interpretation question needs its paired practical task.');}}
  for(const entry of course.previousRevisions||[])validateTrainingPack({...pack,courses:[entry.course]},{imported,supportedIds});
 }
 return clone(pack);
}
export async function verifyTrainingPack(pack,{fetcher=globalThis.fetch,signal,onProgress=()=>{}}={}){
 cancelled(signal);
 await prepareTrainingSimulators(pack.courses.flatMap(courseSimulatorIds),(url,options)=>{cancelled(signal);return fetcher(url,{...options,signal});});
 cancelled(signal);
 const practicals=pack.courses.flatMap(tasks).filter(t=>t.kind==='practical'),seen=new Set();let count=0;
 for(const task of practicals){if(signal?.aborted)throw new DOMException('Course check cancelled. Nothing was imported.','AbortError');const signature=canonical(task.simulator);if(!seen.has(signature)){const state=createSimulation(task);if(checkSimulation(task,state))throw new Error(`“${task.prompt}” is already satisfied before using the panel.`);const route=await findSimulationHint(task,state,{limit:5000,signal});if(signal?.aborted)throw new DOMException('Course check cancelled. Nothing was imported.','AbortError');if(!route)throw new Error(`The success check for “${task.prompt}” could not be reached using the installed safe controls. Ask the author to check it.`);seen.add(signature);}onProgress({completed:++count,total:practicals.length});await new Promise(resolve=>setTimeout(resolve,0));cancelled(signal);}
 return true;
}
export async function readCoursePack(input,{fetcher=globalThis.fetch,signal}={}){
 cancelled(signal);let raw;
 if(typeof input==='string'){
  const url=coursePackURL(input);
  const response=await fetcher(url,{signal,cache:'no-store',credentials:'omit',redirect:'error'});if(!response.ok)throw new Error(`The course file could not be downloaded (${response.status}). Choose a local file or try again online.`);if(Number(response.headers.get('Content-Length'))>COURSE_PACK_MAX_BYTES)throw new Error('A course pack must be 2 MB or smaller.');
  if(response.body?.getReader){const reader=response.body.getReader(),chunks=[];let size=0;try{while(true){cancelled(signal);const {done,value}=await reader.read();cancelled(signal);if(done)break;size+=value.byteLength;if(size>COURSE_PACK_MAX_BYTES)throw new Error('A course pack must be 2 MB or smaller.');chunks.push(value);}raw=await new Blob(chunks).text();}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}}
  else{raw=await response.text();}
 }else{if(!input||typeof input.text!=='function')throw new Error('Choose a FINDR course-pack JSON file.');if(input.size>COURSE_PACK_MAX_BYTES)throw new Error('A course pack must be 2 MB or smaller.');raw=await input.text();}
 cancelled(signal);if(new TextEncoder().encode(raw).byteLength>COURSE_PACK_MAX_BYTES)throw new Error('A course pack must be 2 MB or smaller.');try{return JSON.parse(raw);}catch{throw new Error('This file is not valid course-pack JSON. Ask its author to run the validator.');}
}
function empty(){return{schemaVersion:1,packs:[]};}
function validateLibrary(value){if(!value)return empty();plain(value);if(value.schemaVersion!==1||!Array.isArray(value.packs)||value.packs.some(p=>!idOK(p.packId)||!p.pack||!Array.isArray(p.history)))throw new Error('Your saved course library could not be read. It has been kept unchanged.');for(const entry of value.packs)if(entry.sourceURL)coursePackURL(entry.sourceURL);return value;}
function scoped(pack,packId,bundled=false){
 const prefix=`${bundled?'included':'local'}:${packId}:`;
 const scopeCourse=original=>{const c=clone(original);c.sourceIds=c.sourceIds.map(id=>prefix+id);for(const task of tasks(c))task.sourceIds=task.sourceIds.map(id=>prefix+id);if(c.previousRevisions)c.previousRevisions=c.previousRevisions.map(entry=>({...entry,course:scopeCourse(entry.course)}));return c;};
 return{sources:pack.sources.map(s=>({...s,id:prefix+s.id})),courses:pack.courses.map(original=>{const c=scopeCourse(original);return bundled?{...c,includedCourse:true}:{...c,libraryPackId:packId,authorSupplied:true};})};
}
export function combineTrainingPacks(builtin,local=[]){const sources=[],courses=[],seenSources=new Set(),seenCourses=new Set();for(const p of [...builtin,...local.map(p=>scoped(p.pack,p.packId))]){for(const s of p.sources){if(seenSources.has(s.id))throw new Error('Conflicting manual source IDs in the course library.');seenSources.add(s.id);sources.push(s);}for(const c of p.courses){if(seenCourses.has(c.id))throw new Error('Conflicting course IDs in the course library.');seenCourses.add(c.id);courses.push(c);}}return{schemaVersion:1,sources,courses};}
export function createCourseLibrary({storage=db,fetcher=globalThis.fetch,builtinNames=BUILTIN_COURSE_PACKS,bundledPacks=BUNDLED_COURSE_PACKS,verifier=verifyTrainingPack,supportedIds=trainingSimulatorIds}={}){
 let core=[],bundled=[],missing=0,local=empty(),loaded=false;const plans=new WeakMap();
 const snapshot=async()=>{const raw=await storage.setting(COURSE_LIBRARY_KEY);return{raw,value:validateLibrary(raw)};};
 const read=async()=>(await snapshot()).value;
 const official=()=>[...core,...bundled.map(pack=>scoped(pack,pack.packId,true))];
 const bundledIds=()=>new Set([academy.id,...bundled.flatMap(pack=>pack.courses.map(c=>c.id))]);
 const merge=()=>{
  const included=bundledIds();
  // Never delete/rewrite any stored files. Only filter the catalogue view.
  const additional=local.packs.map(entry=>({...entry,pack:{...entry.pack,courses:entry.pack.courses.filter(c=>!included.has(c.id))}})).filter(entry=>entry.pack.courses.length);
  const library=combineTrainingPacks(official(),additional);
  if(included.has(legacyId))library.courses.push(academy);
  return library;
 };
 return{
  async load(){
   const [base,extra]=await Promise.all([
    Promise.all(builtinNames.map(async name=>{const r=await fetcher(`./data/${name}.json`);if(!r.ok)throw new Error('The training pack is not installed. Finish updating FINDR, then retry.');return validateTrainingPack(await r.json(),{supportedIds});})),
    Promise.allSettled(Object.entries(bundledPacks).map(async ([file,id])=>{
     const r=await fetcher(`./course-packs/${file}.json`);
     if(!r.ok)throw Error('Included course pack unavailable.');
     const pack=validateTrainingPack(await r.json(),{imported:true,supportedIds});
     if(pack.packId!==id)throw Error('Included course pack ID did not match.');
     return pack;
    })),
   ]);
   core=base;bundled=extra.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);missing=extra.length-bundled.length;
   local=await read();for(const entry of local.packs)validateTrainingPack(entry.pack,{imported:true,supportedIds});loaded=true;return merge();
  },
  bundledUnavailable(){return missing;},
  list(){const included=bundledIds();return local.packs.map(p=>({packId:p.packId,title:p.pack.title||p.packId,revision:p.pack.revision,courses:p.pack.courses.length,history:p.history.length,importedAt:p.importedAt,sourceURL:p.sourceURL||null,included:p.pack.courses.every(c=>included.has(c.id))}));},
  async preview(input,{signal,onProgress,sourceURL}={}){cancelled(signal);if(!loaded)throw new Error('Open the course library first.');const pack=validateTrainingPack(input,{imported:true,supportedIds});const latest=await read(),previous=latest.packs.find(p=>p.packId===pack.packId),builtinIds=new Set(official().flatMap(p=>p.courses.map(c=>c.id))),otherIds=new Set(latest.packs.filter(p=>p.packId!==pack.packId).flatMap(p=>p.pack.courses.map(c=>c.id)));
   if(pack.courses.some(c=>c.id===academy.id||builtinIds.has(c.id)||otherIds.has(c.id)))throw new Error('This pack would replace a built-in course or another author’s pack. Give new courses their own stable IDs.');
   const linkedURL=sourceURL===undefined?(previous?.sourceURL||null):coursePackURL(sourceURL);
   const identical=previous&&canonical(previous.pack)===canonical(pack),linkChanged=(previous?.sourceURL||null)!==linkedURL;
   if(previous&&!identical){if(pack.revision<=previous.pack.revision)throw new Error('This pack needs a newer revision. The saved pack has not changed.');const old=new Map(previous.pack.courses.map(c=>[c.id,c]));for(const c of pack.courses){const before=old.get(c.id),oldSources=previous.pack.sources.filter(s=>before?.sourceIds.includes(s.id)),newSources=pack.sources.filter(s=>c.sourceIds.includes(s.id));if(before&&(canonical(before)!==canonical(c)||canonical(oldSources)!==canonical(newSources))&&c.version<=before.version){
 const pinned=c.version===before.version&&contentRevision(c)>contentRevision(before)&&(c.previousRevisions||[]).some(entry=>entry.contentRevision===contentRevision(before)&&canonical(entry.course)===canonical(withoutPrevious(before)));
 const sourceHistoryKept=oldSources.every(source=>newSources.some(next=>next.id===source.id&&canonical(next)===canonical(source)));
 if(!pinned||!sourceHistoryKept)throw new Error(`Increase the course version for ${c.title}, or provide a newer contentRevision with its exact previous edition and unchanged earlier source records.`);
 }}if(previous.pack.courses.some(c=>!pack.courses.some(n=>n.id===c.id)))throw new Error('An update cannot silently remove a saved course. Keep it in this pack.');}
   cancelled(signal);await verifier(pack,{fetcher,signal,onProgress});cancelled(signal);const plan=Object.freeze({packId:pack.packId,title:pack.title||pack.packId,revision:pack.revision,action:identical&&!linkChanged?'skip':previous?'update':'add',sourceURL:linkedURL,courses:pack.courses.map(c=>({id:c.id,title:c.title,manufacturer:c.manufacturer,model:c.model,version:c.version})),warning:'Author-supplied content. Automated checks verify the course format and simulator goals, not the accuracy of its manufacturer claims. Review the cited manuals before relying on it.'});plans.set(plan,{pack,previous,identical,sourceURL:linkedURL,signature:canonical(latest)});return plan;},
  async apply(plan){
   const item=plans.get(plan);if(!item)throw new Error('Preview this course file before adding it.');
   const current=await snapshot(),latest=current.value,conflict=()=>new Error('The course library changed in another tab. Preview this file again before importing.');
   if(canonical(latest)!==item.signature)throw conflict();
   if(plan.action!=='skip'){
    const entry={packId:item.pack.packId,pack:item.pack,sourceURL:item.sourceURL,importedAt:new Date().toISOString(),history:item.previous?[...item.previous.history,...(item.identical?[]:[{pack:item.previous.pack,importedAt:item.previous.importedAt}])]:[]};
    const next={schemaVersion:1,packs:[...latest.packs.filter(p=>p.packId!==entry.packId),entry]};let saved;
    try{saved=await compareAndSet(storage,COURSE_LIBRARY_KEY,current.raw,next);}catch(e){throw new Error(e?.name==='QuotaExceededError'?'Device storage is full. No course pack was replaced. Free space and retry.':'The course pack could not be saved. Existing courses and progress are unchanged.',{cause:e});}
    if(!saved)throw conflict();local=next;
   }else local=latest;
   plans.delete(plan);return merge();
  },
  export(packId){const entry=local.packs.find(p=>p.packId===packId);if(!entry)throw new Error('This imported pack is not saved here.');return clone(entry.pack);},
  template(){if(!loaded)throw new Error('Open the course library first.');const c=clone(core[0].courses[0]);c.id='my-team-cast-course';c.version=1;c.title='Example CAST ZFP course — edit before importing';c.shortDescription='Authoring example. Replace the lesson content and verify its sources.';const sources=core[0].sources.filter(s=>c.sourceIds.includes(s.id)||tasks(c).some(t=>t.sourceIds.includes(s.id)));return{schemaVersion:1,packId:'my-team-panel-courses',revision:1,title:'My team’s panel courses',sources:clone(sources),courses:[c]};},
 };
}
