// Fictional Mx-4200 site. Advanced 680-015-10A §§3.7.2, 3.7.5 and 3.7.8.
// Site identity stays separate from the standalone training bench.
export const mx4SiteKey='findr-mx4200-archive-v1';
export const mx4Archive=Object.freeze({
 point:mx4SiteKey+'/1/1/017',
 detector:Object.freeze({zone:'0012',location:'RECORDS ARCHIVE',device:'Archive aisle detector',type:'SMOKE',loop:'1',address:'017'}),
 neighbour:Object.freeze({zone:'0024',location:'READING ROOM',device:'Reading room detector',type:'HEAT',loop:'2',address:'029',fault:'NORMAL'}),
});
const states=new Set(['missing','normal']);
const validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
export function mx4Snapshot(value){
 const seen=new Set();
 const raw=value?.point===mx4Archive.point&&Array.isArray(value.events)?value.events:[];
 const events=raw.slice(0,64).filter(e=>{
   if(!e||!states.has(e.status)||!validTime(e.at)||!Number.isSafeInteger(e.entry)||e.entry<1||seen.has(e.entry))return false;
   seen.add(e.entry);return true;
 }).map(({status,at,entry})=>({status,at,entry})).sort((a,b)=>b.entry-a.entry);
 return {point:mx4Archive.point,events,status:events[0]?.status??'normal'};
}
export function changeMx4Status(value,status,at=Date.now()){
 const s=mx4Snapshot(value),entry=(s.events[0]?.entry??0)+1;
 if(!states.has(status)||status===s.status||!validTime(at)||!Number.isSafeInteger(entry))return s;
 return mx4Snapshot({...s,events:[{status,entry,at},...s.events]});
}
const date=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'});
const time=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function mx4SiteReport(value){
 const {status,events}=mx4Snapshot(value);
 const a={...mx4Archive.detector,fault:status==='missing'?'DEVICE MISSING':'NORMAL'};
 return {devices:[a,mx4Archive.neighbour],faults:status==='missing'?[a]:[],history:events.map(e=>({
   entry:e.entry,time:time.format(e.at),date:date.format(e.at),location:mx4Archive.detector,
   type:e.status==='missing'?'DEVICE MISSING':'RESTORED · DEMO',
 }))};
}
