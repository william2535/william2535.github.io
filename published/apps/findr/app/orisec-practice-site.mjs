// Isolated fictional CP-50 Rehearsal Room, based on Orisec INS008 (2018).
export const orisecRehearsal=Object.freeze({
 id:'findr-orisec-rehearsal-v1',panel:'rehearsal-cp50-1',zone:'06',
 point:'findr-orisec-rehearsal-v1/rehearsal-cp50-1/06',label:'STORE MOTION',
});
export const orisecRehearsalFilters=Object.freeze([
 ['all','All Events'],['alarms','Alarms'],['tampers','Tampers'],['faults','Faults'],
 ['open-close','Open & Close'],['tests','Tests'],['restore','Restore'],
]);
export function orisecRehearsalModel(base){
 if(base.id!=='orisec-cp')throw Error('The Rehearsal Room requires the Orisec CP keypad.');
 const ids=['tests','tests-view-zone-status','event-logs','logs-view-event-log'];
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('The Rehearsal Room requires the documented Orisec diagnostic menus.');
   return [id,{...n,children:n.children.filter(child=>ids.includes(child))}];
 }));
 nodes['tests-view-zone-status']={...nodes['tests-view-zone-status'],showResistance:false,
   evidenceNote:'INS008 p. 64. The exercise shows fictional condition only; counters and wiring resistance are not measured.'};
 nodes['logs-view-event-log']={...nodes['logs-view-event-log'],practiceLogFilters:orisecRehearsalFilters,
   evidenceNote:'INS008 pp. 69–70. This exercise contains fictional tamper and restore events; no custom filter settings.'};
 const root={...base.rootById.engineer,nodeIds:['tests','event-logs']};
 const profile={...base.profile,events:[],zones:[
   {address:'01',name:'ENTRANCE',type:'Final Exit 1',omitEnabled:false},
   {address:'05',name:'REHEARSAL PIR',type:'Intruder',omitEnabled:false},
   {address:'06',name:orisecRehearsal.label,type:'Intruder',omitEnabled:false},
 ]};
 return {...base,profile,nodes,valueNodes:{},roots:[root],rootById:{[root.id]:root},defaultRootId:root.id,reachable:ids,
   config:{...base.config,runtime:null,records:{}}};
}

export const rehearsalStorageKey=orisecRehearsal.id;
const limit=64,states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const valid=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function rehearsalSnapshot(value){
 const raw=value?.point===orisecRehearsal.point&&Array.isArray(value.events)?value.events:[];
 const seen=new Set();
 const events=raw.slice(0,limit).filter(e=>{
   if(!e||!states.includes(e.status)||!valid(e.at)||!Number.isSafeInteger(e.seq)||e.seq<1||seen.has(e.seq))return false;
   seen.add(e.seq);return true;
 }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
 return {point:orisecRehearsal.point,events,status:events[0]?.status??'secure'};
}
export function setRehearsalStatus(value,status,at=Date.now()){
 const snap=rehearsalSnapshot(value),seq=(snap.events[0]?.seq??0)+1;
 if(!states.includes(status)||status===snap.status||!valid(at)||!Number.isSafeInteger(seq))return snap;
 return rehearsalSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintRehearsalSnapshot(state,value){
 const snap=rehearsalSnapshot(value),{zone,label}=orisecRehearsal;
 const events=snap.events.map(({status,at,seq})=>({
  id:snap.point+"/"+seq,seq,zone,details:label,time:clock.format(at),simulated:true,
  label:'Tamper '+zone+(status==='tamper'?' Alarm':' Restore'),category:status==='tamper'?'tampers':'restore',
 }));
 return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,eventIndex:0};
}
