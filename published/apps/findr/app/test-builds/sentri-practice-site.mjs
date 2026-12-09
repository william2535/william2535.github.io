// Fictional SenTRI ONE Youth Centre; Gent 4188-978 Issue 1 pp. 15, 19, 20, 22.
export const sentriSiteKey='findr-sentri-youth-centre-v1';
const point=sentriSiteKey+'/01/032';
const detector=Object.freeze({address:32,label:'Hall Store detector',type:'Optical sensor',zone:6});
const neighbour=Object.freeze({address:38,label:'Reception detector',type:'Optical sensor',zone:1});
const validAt=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
const validStatus=s=>s==='lost'||s==='normal';
export function youthSnapshot(value){
 const seen=new Set(),raw=value?.point===point&&Array.isArray(value.events)?value.events:[];
 const events=raw.slice(0,64).filter(e=>{
   if(!e||!validAt(e.at)||!validStatus(e.status)||!Number.isSafeInteger(e.id)||e.id<1||seen.has(e.id))return false;
   seen.add(e.id);return true;
 }).map(({at,status,id})=>({at,status,id})).sort((a,b)=>b.id-a.id);
 return {point,events,status:events[0]?.status??'normal'};
}
export function changeYouthStatus(value,status,at=Date.now()){
 const s=youthSnapshot(value),id=(s.events[0]?.id??0)+1;
 if(!validStatus(status)||status===s.status||!validAt(at)||!Number.isSafeInteger(id))return s;
 return youthSnapshot({...s,events:[{at,status,id},...s.events]});
}
const time=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const date=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'});
export function youthReport(value){
 const {status,events}=youthSnapshot(value);
 const entries=events.map(({id,at,status})=>({
   id,time:time.format(at),date:date.format(at),event:status==='lost'?'Device lost':'Device restored · demo',
   device:'Device 032 · Loop 01 · Hall Store',zone:'Zone 6 · Main Hall',
 }));
 return {fault:status==='lost',active:status==='lost'?[entries[0]]:[],entries,roster:[detector,neighbour]};
}
