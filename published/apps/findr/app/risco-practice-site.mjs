// RISCO LightSYS2 with fictional zones and RP432 LCD; no connection or programming.
export const riscoAnnexe=Object.freeze({id:'findr-risco-annexe-v1',zone:'03',label:'SIDE DOOR',point:'findr-risco-annexe-v1/lightsys2/03'});
export function riscoAnnexeModel(base){
 if(base.id!=='risco-lightsys2')throw Error('Annexe requires LightSYS2.');
 const ids=['r-s-view','r-s-trouble','r-s-zone-status','r-s-log'],allow=new Set(ids);
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('Annexe needs the LightSYS2 Trouble, Zone Status and Event Log screens.');
   return [id,{...n,children:n.children.filter(k=>allow.has(k))}];
 }));
 const root={...base.rootById['r-service'],nodeIds:['r-s-view','r-s-log'],shortcutKeys:{},commitOnExit:false};
 const z=(address,name)=>({address,name,type:'Intruder',omitEnabled:false,areas:['1']});
 const zones=[z('01','RECEPTION'),z('03',riscoAnnexe.label),z('04','STORE PIR')];
 return {...base,nodes,profile:{...base.profile,zones,events:[]},valueNodes:{},roots:[root],rootById:{[root.id]:root},
   defaultRootId:root.id,reachable:ids,config:{...base.config,records:{}}};
}

export const annexeStorageKey=riscoAnnexe.id;
const limit=64, states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const validTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function annexeSnapshot(value){
 const raw=value?.point===riscoAnnexe.point&&Array.isArray(value.events)?value.events:[];
 const seen=new Set();
 const events=raw.slice(0,limit).filter(event=>{
   if(!event||!states.includes(event.status)||!validTime(event.at)||!Number.isSafeInteger(event.seq)||event.seq<1||seen.has(event.seq))return false;
   seen.add(event.seq);return true;
 }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
 return {point:riscoAnnexe.point,events,status:events[0]?.status??'secure'};
}
export function setAnnexeStatus(value,status,at=Date.now()){
 const snap=annexeSnapshot(value),seq=(snap.events[0]?.seq??0)+1;
 if(!states.includes(status)||status===snap.status||!validTime(at)||!Number.isSafeInteger(seq))return snap;
 return annexeSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintAnnexeSnapshot(state,value){
 const snap=annexeSnapshot(value),{zone,label}=riscoAnnexe;
 const selected=state.events?.[state.eventIndex]?.id;
 const events=snap.events.map(({status,at,seq})=>({
   id:snap.point+'/'+seq,zone,label:status==='tamper'?'Zone tamper':'Zone restored',
   details:label,time:clock.format(at),logs:['panel'],simulated:true,
 }));
 return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,
   eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
