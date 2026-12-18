// Quantum70 V4 with fictional hardwired input; HKC 310118_1 p. 47.
export const hkcCaretaker=Object.freeze({id:'findr-hkc-caretaker-v1',zone:'001',label:'SIDE ENTRANCE',point:'findr-hkc-caretaker-v1/quantum70/001'});
export function hkcCaretakerModel(base){
 if(base.id!=='hkc-quantum70')throw Error('Caretaker requires the Quantum70.');
 const ids=['h-e1','h-e1.2','h-e1.2.1','h-e1.3','h-e1.3.2','h-open-zones','h-open-tampers'],allow=new Set(ids);
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('Caretaker requires Quantum70 Open Inputs and Engineer Log.');
   return [id,{...n,children:n.children.filter(k=>allow.has(k))}];
 }));
 const root={...base.rootById['h-engineer'],nodeIds:['h-e1'],shortcutKeys:{},commitOnExit:false};
 const zones=[{address:'001',name:hkcCaretaker.label,type:'Alarm',omitEnabled:false,areas:['B1'],wireless:false},
   {address:'006',name:'STORE ROOM PIR',type:'Alarm',omitEnabled:false,areas:['B1'],wireless:true}];
 return {...base,nodes,profile:{...base.profile,zones,events:[]},valueNodes:{},roots:[root],rootById:{[root.id]:root},
   defaultRootId:root.id,reachable:ids,config:{...base.config,records:{}}};
}
export const caretakerStorageKey=hkcCaretaker.id;
const limit=64, states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const validTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function caretakerSnapshot(value){
 const raw=value?.point===hkcCaretaker.point&&Array.isArray(value.events)?value.events:[];
 const seen=new Set();
 const events=raw.slice(0,limit).filter(event=>{
   if(!event||!states.includes(event.status)||!validTime(event.at)||!Number.isSafeInteger(event.seq)||event.seq<1||seen.has(event.seq))return false;
   seen.add(event.seq);return true;
 }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
 return {point:hkcCaretaker.point,events,status:events[0]?.status??'secure'};
}
export function setCaretakerStatus(value,status,at=Date.now()){
 const snap=caretakerSnapshot(value),seq=(snap.events[0]?.seq??0)+1;
 if(!states.includes(status)||status===snap.status||!validTime(at)||!Number.isSafeInteger(seq))return snap;
 return caretakerSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintCaretakerSnapshot(state,value){
 const snap=caretakerSnapshot(value),{zone,label}=hkcCaretaker;
 const selected=state.events?.[state.eventIndex]?.id;
 const events=snap.events.map(({status,at,seq})=>({
   id:snap.point+'/'+seq,zone,label:status==='tamper'?'Zone tamper':'Zone restored',
   details:label,time:clock.format(at),logs:['engineer'],simulated:true,
 }));
 return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,
   eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
