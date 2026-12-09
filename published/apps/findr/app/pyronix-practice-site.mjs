// Fictional Pyronix Enforcer V11 Studio. No panel downloads, pairing or real codes.
export const pyronixStudio=Object.freeze({
 id:'findr-pyronix-radio-studio-v1',panel:'studio-enforcer-v11-1',zone:'06',
 point:'findr-pyronix-radio-studio-v1/studio-enforcer-v11-1/06',label:'RADIO STORE PIR',
});
export function pyronixStudioModel(base){
 if(base.id!=='pyronix-enforcer')throw Error('Radio Studio requires the Enforcer V11 keypad.');
 const ids=['py-logs','py-log-panel','py-diagnostics','py-diag-wireless','py-diag-wireless-inputs'];
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('Radio Studio requires the documented V11 wireless diagnostics and log.');
   return [id,{...n,children:n.children.filter(child=>ids.includes(child))}];
 }));
 const input='py-diag-wireless-inputs';
 nodes[input]={...nodes[input],recordIds:['01','05','06'],selectorRecordIds:['01','05','06'],
   evidenceNote:'SAP 102028847-02 p34. C and T represent the fictional closed and tamper states. No RF, battery or coverage reading.'};
 const root={...base.rootById['py-engineer'],nodeIds:['py-diagnostics','py-logs'],commitOnExit:false};
 const profile={...base.profile,events:[],zones:[
   {address:'01',name:'STUDIO ENTRY',type:'Final Exit',omitEnabled:false,wireless:true,areas:['A']},
   {address:'05',name:'RADIO HALL PIR',type:'Intruder',omitEnabled:false,wireless:true,areas:['A']},
   {address:'06',name:pyronixStudio.label,type:'Intruder',omitEnabled:false,wireless:true,areas:['A']},
 ]};
 return {...base,profile,nodes,valueNodes:{},roots:[root],rootById:{[root.id]:root},defaultRootId:root.id,reachable:ids,
   config:{...base.config,runtime:null,records:{}}};
}

export const radioStudioStorageKey=pyronixStudio.id;
const limit=64, states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const validTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function radioStudioSnapshot(value){
 const raw=value?.point===pyronixStudio.point&&Array.isArray(value.events)?value.events:[];
 const seen=new Set();
 const events=raw.slice(0,limit).filter(event=>{
   if(!event||!states.includes(event.status)||!validTime(event.at)||!Number.isSafeInteger(event.seq)||event.seq<1||seen.has(event.seq))return false;
   seen.add(event.seq);return true;
 }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
 return {point:pyronixStudio.point,events,status:events[0]?.status??'secure'};
}
export function setRadioStudioStatus(value,status,at=Date.now()){
 const snap=radioStudioSnapshot(value),seq=(snap.events[0]?.seq??0)+1;
 if(!states.includes(status)||status===snap.status||!validTime(at)||!Number.isSafeInteger(seq))return snap;
 return radioStudioSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintRadioStudioSnapshot(state,value){
 const snap=radioStudioSnapshot(value),{zone,label}=pyronixStudio;
 const selected=state.events?.[state.eventIndex]?.id;
 const events=snap.events.map(({status,at,seq})=>({
   id:snap.point+'/'+seq,zone,label:status==='tamper'?'Zone tamper':'Zone restored',
   details:label,time:clock.format(at),logs:['panel'],simulated:true,
 }));
 return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,
   eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
