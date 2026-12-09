// Fictional Menvier M800 Loading Bay, on the shared 496966 Issue 5 engineer baseline.
export const menvierLoadingBay=Object.freeze({
 id:'findr-menvier-loading-bay-v1',panel:'loading-bay-m800-1',zone:'0006',
 point:'findr-menvier-loading-bay-v1/loading-bay-m800-1/0006',label:'DELIVERY PIR',
});
export function menvierLoadingBayModel(base){
 if(base.id!=='menvier-mseries')throw Error('Loading Bay requires the Menvier M-Series keypad.');
 const ids=['m-e2','m-e2.1','m-e2.8','m-e2.8.1'];
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('Loading Bay requires the documented M-Series engineer menus.');
   return [id,{...n,children:n.children.filter(child=>ids.includes(child))}];
 }));
 nodes['m-e2.1']={...nodes['m-e2.1'],showResistance:false,
   evidenceNote:'496966 Issue 5 p. 83. This exercise shows the condition of fictional on-board zones only.'};
 nodes['m-e2.8.1']={...nodes['m-e2.8.1'],
   evidenceNote:'496966 Issue 5 pp. 116–117. Browse the fictional log with up/down and use Toggle for the zone label.'};
 const root={...base.rootById['m-engineer'],nodeIds:['m-e2'],commitOnExit:false};
 const profile={...base.profile,events:[],zones:[
   {address:'0001',name:'Entrance',type:'Normal Alm',omitEnabled:false},
   {address:'0005',name:'PACKING PIR',type:'Normal Alm',omitEnabled:false},
   {address:'0006',name:menvierLoadingBay.label,type:'Normal Alm',omitEnabled:false},
 ]};
 return {...base,profile,nodes,valueNodes:{},roots:[root],rootById:{[root.id]:root},defaultRootId:root.id,reachable:ids,
   config:{...base.config,runtime:null,records:{}}};
}

export const loadingBayStorageKey=menvierLoadingBay.id;
const limit=64, states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const validTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function loadingBaySnapshot(value){
 const raw=value?.point===menvierLoadingBay.point&&Array.isArray(value.events)?value.events:[];
 const seen=new Set();
 const events=raw.slice(0,limit).filter(event=>{
   if(!event||!states.includes(event.status)||!validTime(event.at)||!Number.isSafeInteger(event.seq)||event.seq<1||seen.has(event.seq))return false;
   seen.add(event.seq);return true;
 }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
 return {point:menvierLoadingBay.point,events,status:events[0]?.status??'secure'};
}
export function setLoadingBayStatus(value,status,at=Date.now()){
 const snap=loadingBaySnapshot(value),seq=(snap.events[0]?.seq??0)+1;
 if(!states.includes(status)||status===snap.status||!validTime(at)||!Number.isSafeInteger(seq))return snap;
 return loadingBaySnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintLoadingBaySnapshot(state,value){
 const snap=loadingBaySnapshot(value),{zone,label}=menvierLoadingBay;
 const selected=state.events?.[state.eventIndex]?.id;
 const events=snap.events.map(({status,at,seq})=>({
   id:snap.point+'/'+seq,zone,label:status==='tamper'?'Zone tamper':'Zone restored',
   details:label,time:clock.format(at),simulated:true,
 }));
 return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,
   eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
