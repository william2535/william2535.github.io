// Fictional Duonet V3 Dispatch site. Fike 26-0810 Issue 5 pp.14–15, 19.
export const dispatchKey='findr-duonet-dispatch-v1';
export const dispatchPoints=Object.freeze(['Loop 1 · Device 17','Loop 2 · Device 6']);
const point=dispatchKey+'/01/017';
const validAt=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
const validStatus=s=>s==='fault'||s==='normal';
export function dispatchSnapshot(value){
 const seen=new Set(),raw=value?.point===point&&Array.isArray(value.events)?value.events:[];
 const events=raw.slice(0,64).filter(e=>{
   if(!e||!validAt(e.at)||!validStatus(e.status)||!Number.isSafeInteger(e.id)||e.id<1||seen.has(e.id))return false;
   seen.add(e.id);return true;
 }).map(({at,status,id})=>({at,status,id})).sort((a,b)=>b.id-a.id);
 return {point,events,status:events[0]?.status??'normal'};
}
export function changeDispatch(value,status,at=Date.now()){
 const s=dispatchSnapshot(value),id=(s.events[0]?.id??0)+1;
 if(!validStatus(status)||status===s.status||!validAt(at)||!Number.isSafeInteger(id))return s;
 return dispatchSnapshot({...s,events:[{at,status,id},...s.events]});
}
const date=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export function dispatchReport(value){
 const {status,events}=dispatchSnapshot(value);
 const entries=events.map(({id,at,status})=>({
   id,status,lines:[date.format(at),dispatchPoints[0]+' · Loading door detector',status==='fault'?'Simulated detector fault':'Detector restored · demo'],
 }));
 return {fault:status==='fault',entries,active:status==='fault'?[entries[0]]:[]};
}
