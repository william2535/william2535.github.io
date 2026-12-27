// The shell carries the small index only. A course is installed as one checked
// response in a separate cache so a shell update never removes saved audio.
import catalog from './academy-recording-catalog.mjs';
import previous from './academy-recording-previous.mjs';
import lessons from './academy-lesson-catalog.mjs';
import {makeLessonFetcher,recordingParts} from './academy-lesson-ranges.mjs';
import {repairedRecordingClip} from './academy-recording-repairs.mjs';

const cacheName='findr-course-speech-v1';
const pref='findr.academy.recording.';
const encoder=new TextEncoder();
const normalise=s=>String(s).normalize('NFC').replace(/\s+/gu,' ').trim();
async function digest(bytes){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');
}
export async function passageKey(text){return (await digest(encoder.encode(normalise(text)))).slice(0,32);}
const aborted=()=>new DOMException('Download cancelled.','AbortError');
function check(signal){if(signal.aborted)throw aborted();}
const invalid=()=>Error('The recording is incomplete. Reconnect and download it again.');
function parse(bytes,id,entry){
 if(bytes.byteLength!==entry.bytes||bytes.byteLength<10)throw invalid();
 const base=4+new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true);
 if(base>bytes.length||base>3000000)throw invalid();
 let header;
 try{header=JSON.parse(new TextDecoder().decode(bytes.subarray(4,base)));}catch{throw invalid();}
 const {index,offsets}=header;
 if(header.id!==id||!Array.isArray(offsets)||offsets[0]!==0||offsets.at(-1)!==bytes.length-base||
  !index||Object.keys(index).length!==entry.lines||
  offsets.some((at,i)=>!Number.isSafeInteger(at)||i&&at<=offsets[i-1])||
  Object.values(index).some(parts=>!Array.isArray(parts)||!parts.length||parts.some(i=>!Number.isInteger(i)||i<0||i>=offsets.length-1)))throw invalid();
 return {id,index,offsets,bytes,base};
}
const group=id=>id.startsWith('epa-')?'EPA practice':id.startsWith('general-')?'General courses':
 ['standards','bafe','ssaib'].includes(id)?'Standards and schemes':'Panel courses';
const order=['Panel courses','General courses','Standards and schemes','EPA practice'];

export function createRecordingStore(entries,baseURL,lessonFetcher=null,legacy={}){
 const courses=Object.entries(entries).map(([id,c])=>({id,title:c.title,group:group(id)})).sort((a,b)=>
  order.indexOf(a.group)-order.indexOf(b.group)||a.title.localeCompare(b.title,'en-GB'));
 const jobs=new Map(),listeners=new Map(),memory=new Map();
 const preparing=new Map(),errors=new Map();
 let last=null;
 const entry=id=>Object.hasOwn(entries,id)?entries[id]:null;
 const history=new Map();
 for(const [id,editions] of Object.entries(legacy)){
  if(entry(id))history.set(id,editions.filter(e=>e.sha!==entry(id).sha));
 }
 const prior=(id,choice)=>history.get(id)?.find(e=>choice==='on:'+e.sha||choice==='off:'+e.sha);
 const url=(id,edition=entry(id))=>new URL(id+'.bin?v='+edition.sha.slice(0,16),baseURL).href;
 const storage=()=>caches.open(cacheName);
 function notify(id){for(const fn of listeners.get(id)||[])fn();}
 function subscribe(id,fn){
  if(!listeners.has(id))listeners.set(id,new Set());
  listeners.get(id).add(fn);
  return ()=>{listeners.get(id)?.delete(fn);if(!listeners.get(id)?.size)listeners.delete(id);};
 }
 function preference(id){
  try{return localStorage.getItem(pref+id)||memory.get(id)||'';}catch{return memory.get(id)||'';}
 }
 function save(id,value){
  memory.set(id,value);
  try{if(value)localStorage.setItem(pref+id,value);else localStorage.removeItem(pref+id);}catch{}
 }
 // When offline after an app update, retain an enabled earlier recording
 // only for an exact digest from a known release. The same
 // passage-key check still applies, so rewritten slides cannot play stale text.
 function selection(id){
  const current=entry(id);if(!current)return null;
  const choice=preference(id);
  if(choice==='on:'+current.sha)return current;
  return choice.startsWith('on:')?prior(id,choice)||null:null;
 }
 function selected(id){return !!selection(id);}
 function current(id){return !!entry(id)&&selection(id)===entry(id);}
 // Explicit choices survive navigation, app upgrades and a cache eviction.
 // A cancelled update can still leave the previous recording selected.
 const automatic=()=>preference('auto')!=='off';
 const allowed=id=>automatic()&&entry(id)&&!id.includes('--')&&
  !preference('paused.'+id)&&!preference(id).startsWith('off:');
 function setAutomatic(on){
  save('auto',on?'':'off');
  if(!on)for(const job of jobs.values())if(job.background)job.controller.abort();
 }
 function select(id,value,previousCopy=false){
  const edition=previousCopy?prior(id,preference(id)):entry(id);
  if(!edition)return;
  if(value)save('paused.'+id,'');
  save(id,(value?'on:':'off:')+edition.sha);
  if(last?.id===id&&(!value||last.edition!==edition))last=null;
  notify(id);
 }
 // Recognise a previous revision of this exact course only. Never touch
 // unrelated cache keys or delete an old pack before its replacement verifies.
 function revisionsFor(id,requests){
  const current=new URL(url(id));
  return requests.filter(r=>{try{
   const u=new URL(r.url);
   return u.origin===current.origin&&u.pathname===current.pathname&&/^\?v=[a-f0-9]{16}$/.test(u.search)&&!u.hash;
  }catch{return false;}});
 }
 async function savedCourses(){
  if(!globalThis.caches)return [];
  const cache=await storage(),keys=await cache.keys(),present=new Set(keys.map(request=>request.url));
  const list=[];
  for(const c of courses){
   if(present.has(url(c.id))){list.push({...c,bytes:entry(c.id).bytes});continue;}
   const old=revisionsFor(c.id,keys);if(!old.length)continue;
   let bytes=0;
   for(const request of old){const response=await cache.match(request.url);bytes+=Number(response?.headers.get('Content-Length'))||0;}
   list.push({...c,bytes,outdated:true});
  }
  return list;
 }
 async function installed(id){
  if(!entry(id)||!globalThis.caches)return false;
  const cache=await storage();
  return (await cache.keys(url(id))).some(request=>request.url===url(id));
 }
 async function info(id){
  const c=entry(id);
  if(!c)return null;
  const job=jobs.get(id);
  let saved=false,outdated=false,playablePrevious=false;
  if(!job){
   const before=preference(id);let old;
   try{
    const cache=await storage(),versions=revisionsFor(id,await cache.keys());
    saved=versions.some(r=>r.url===url(id));outdated=!saved&&versions.length>0;
    // The first matching allowlisted digest is the newest copy actually
    // installed. A recognised preference alone does not prove it is cached.
    if(outdated)old=history.get(id)?.find(e=>versions.some(r=>r.url===url(id,e)));
    playablePrevious=!!old;
   }catch{throw Error('Course storage is unavailable in this browser.');}
   // A download or explicit switch can finish while cache.keys is pending.
   if(!jobs.has(id)&&preference(id)===before){
    const available=saved?c:old;
    if(available){
     const next=(!before||selected(id)?'on:':'off:')+available.sha;
     if(before!==next)save(id,next);
    }else if(selected(id))save(id,'');
   }
  }
  return {title:c.title,bytes:c.bytes,automatic:allowed(id),error:errors.get(id),saved,outdated,playablePrevious,selected:(saved||playablePrevious)&&selected(id),downloading:!!job,received:job?.received||0};
 }
 async function fetchPack(id,job){
  const {signal}=job.controller,c=entry(id);
  if(!globalThis.caches||!globalThis.crypto?.subtle)throw Error('Open FINDR in a secure browser to save course audio.');
  const cache=await storage();
  check(signal);
  if(await installed(id)){check(signal);select(id,true);return;}
  let timer;
  const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>{job.timedOut=true;job.controller.abort();},60000);};
  try{
   check(signal);watch();
   const bytes=new Uint8Array(c.bytes);
   let previous=0;
   const receive=value=>{
    check(signal);
    if(value.length>bytes.length-job.received)throw invalid();
    bytes.set(value,job.received);job.received+=value.length;
    const now=Date.now();
    if(now-previous>=100||job.received===bytes.length){previous=now;notify(id);}
   };
   if(lessonFetcher&&id.includes('--'))await lessonFetcher(id,{signal,receive,watch});
   else for(const part of recordingParts(baseURL,id,c)){
    check(signal);watch();
    const end=job.received+part.length;
    const response=await fetch(part.url.href,{signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('The course recording isn’t available right now. Check your connection and try again.');
    if(response.body?.getReader){
     const reader=response.body.getReader();
     try{while(true){const {value,done}=await reader.read();if(done)break;watch();receive(value);if(job.received>end)throw invalid();}}
     finally{reader.releaseLock();}
    }else receive(new Uint8Array(await response.arrayBuffer()));
    if(job.received!==end)throw invalid();
   }
   clearTimeout(timer);check(signal);
   if(job.received!==c.bytes||await digest(bytes)!==c.sha)throw invalid();
   parse(bytes,id,c);check(signal);
   await cache.put(url(id),new Response(bytes,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(bytes.length)}}));
   if(signal.aborted){await cache.delete(url(id));throw aborted();}
   select(id,true);
   try{for(const old of revisionsFor(id,await cache.keys()))if(old.url!==url(id))await cache.delete(old.url);}catch{}
  }catch(err){
   if(job.timedOut)throw Error('The connection stalled. Reconnect and try the download again.');
   if(signal.aborted)throw aborted();
   if(err.name==='QuotaExceededError')throw Error('There isn’t enough space. Remove a saved recording or free up storage, then try again.');
   if(err instanceof TypeError)throw Error('The connection was interrupted. Reconnect and try again.');
   throw err;
  }finally{clearTimeout(timer);}
 }
 // Only the open course can request an automatic transfer. Never call this
 // from the library, previews, rendering a list or audio playback.
 function ensureCourse(id){
  if(!allowed(id)||globalThis.navigator?.onLine===false)return;
  if(preparing.has(id))return preparing.get(id);
  const task=(async()=>{
   try{
    const state=await info(id);
    if(!state.saved&&allowed(id)&&globalThis.navigator?.onLine!==false)await download(id,true);
    return current(id);
   }catch(err){
    if(err.name!=='AbortError'){
     errors.set(id,err.message||'Couldn’t save the course recording. Try again.');
     notify(id);
    }
    return false;
   }finally{preparing.delete(id);}
  })();
  preparing.set(id,task);
  return task;
 }
 function pending(id){return preparing.get(id)||jobs.get(id)?.promise;}
 function download(id,background=false){
  if(!entry(id))return Promise.reject(Error('Choose a course first.'));
  if(jobs.has(id))return jobs.get(id).promise;
  errors.delete(id);
  const job={controller:new AbortController(),received:0,background};
  jobs.set(id,job);
  const perform=()=>fetchPack(id,job);
  job.promise=(globalThis.navigator?.locks?.request?navigator.locks.request(pref+id,{signal:job.controller.signal},perform):perform())
    .finally(()=>{jobs.delete(id);notify(id);notify('*');});
  notify(id);return job.promise;
 }
 async function cancel(id){
  if(!entry(id))return;
  if(!id.includes('--'))save('paused.'+id,'yes');
  errors.delete(id);
  const job=jobs.get(id);if(!job)return;
  job.controller.abort();
  await job.promise.catch(()=>{});
 }
 async function remove(id){
  if(!entry(id))return;
  await cancel(id);
  const drop=async()=>{
   const cache=await storage();for(const old of revisionsFor(id,await cache.keys()))await cache.delete(old.url);
   if(last?.id===id)last=null;
   save(id,'');notify(id);notify('*');
  };
  if(globalThis.navigator?.locks?.request)await navigator.locks.request(pref+id,drop);else await drop();
 }
 // Hold only the course being used. Never load neighbouring courses or
 // initiate a network request during playback.
 async function load(id){
  const edition=selection(id);
  if(!edition)return null;
  if(last?.id===id&&last.edition===edition)return last.promise;
  const promise=(async()=>{
   const file=url(id,edition),cache=await storage(),response=await cache.match(file);
   const bytes=response&&new Uint8Array(await response.arrayBuffer());
   if(!bytes||await digest(bytes)!==edition.sha){
    if(bytes)await cache.delete(file);
    if(selection(id)===edition){save(id,'');notify(id);notify('*');}
    throw invalid();
   }
   return {...parse(bytes,id,edition),edition};
  })();
  last={id,edition,promise};
  try{return await promise;}catch(err){if(last?.promise===promise)last=null;throw err;}
 }
 // An independently encoded MP3 is a complete stream, not a fragment of a
 // longer stream. Keep exact authored order and repetition (e.g. answers)
 // but do not concatenate separate bitstreams for browser decoding.
 async function passageClips(id,text){
  if(!selected(id))return null;
  const [saved,key]=await Promise.all([load(id),passageKey(text)]);
  const parts=saved?.index[key];
  if(!parts?.length||selection(id)!==saved.edition)return null;
  const {bytes,offsets,base,edition}=saved;
  return parts.map(i=>repairedRecordingClip(id,edition.sha,i)||bytes.slice(base+offsets[i],base+offsets[i+1]).buffer);
 }
 // Compatibility for callers inspecting the encoded stream. Playback uses
 // passageClips and independently decoded PCM instead.
 async function passage(id,text){
  const clips=await passageClips(id,text);
  if(!clips)return null;
  const out=new Uint8Array(clips.reduce((n,b)=>n+b.byteLength,0));
  let p=0;for(const clip of clips){out.set(new Uint8Array(clip),p);p+=clip.byteLength;}
  return out.buffer;
 }
 function prime(id){
  if(!id||id!==last?.id)last=null;
  if(selected(id))void load(id).catch(()=>{});
 }
 return {courses,savedCourses,subscribe,info,automatic,setAutomatic,ensureCourse,pending,select,selected,current,download,cancel,remove,prime,passage,passageClips};
}

const local=/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(import.meta.url);
const baseURL=local?new URL('../narration/v1/',import.meta.url):new URL('https://william2535.github.io/apps/findr/narration/v1/');
const lessonEntries=Object.fromEntries(Object.entries(lessons).flatMap(([course,e])=>Object.entries(e.units).map(([unit,v])=>[v.id,{...v,title:catalog[course].title+' · '+(unit.startsWith('module-')?'Module '+(Number(unit.slice(7))+1):unit.replaceAll('-',' '))}]))); 
export const recordings=createRecordingStore({...catalog,...lessonEntries},baseURL,makeLessonFetcher(lessons,baseURL),previous);

