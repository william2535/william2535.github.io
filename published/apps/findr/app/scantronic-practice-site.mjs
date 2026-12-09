// Fictional i-on40H+ workshop. No equipment or panel downloads.
export const scantronicWorkshop=Object.freeze({
  id:'findr-scantronic-workshop-v1',
  panel:'workshop-ion40hplus-1',
  zone:'006',
  point:'findr-scantronic-workshop-v1/workshop-ion40hplus-1/006',
  label:'Stock room PIR',
});
export function scantronicWorkshopModel(base){
  if(base.id!=='scantronic-ion')throw Error('The Workshop requires the Scantronic i-on keypad.');
  // Eaton 13368866 Issue 1 (v6.0.xx), pp. 110 and 114.
  const ids=['i-test','i-test-zone-resistances','i-log','i-log-all-events'];
  const nodes=Object.fromEntries(ids.map(id=>{
    const n=base.nodes[id];
    if(!n)throw Error('The Workshop requires the documented Scantronic diagnostic menus.');
    return [id,{...n,children:n.children.filter(child=>ids.includes(child))}];
  }));
  nodes['i-test-zone-resistances']={...nodes['i-test-zone-resistances'],resistanceAlways:true,resistanceIdentity:true,
    evidenceNote:'Fictional wired circuits only. O/C indicates an open simulated circuit; no real resistance is measured.'};
  const root={...base.rootById['installer-v6'],nodeIds:['i-test','i-log']};
  const profile={...base.profile,events:[],zones:[
    {address:'001',name:'Entrance',type:'Normal Alarm',omitEnabled:false},
    {address:'005',name:'Workshop PIR',type:'Normal Alarm',omitEnabled:false},
    {address:scantronicWorkshop.zone,name:scantronicWorkshop.label,type:'Normal Alarm',omitEnabled:false}
  ]};
  return {...base,profile,nodes,valueNodes:{},roots:[root],rootById:{[root.id]:root},defaultRootId:root.id,reachable:ids,
    config:{...base.config,runtime:null,records:{}}};
}

export const workshopStorageKey=scantronicWorkshop.id;
const limit=64;
const states=['tamper','secure'];
const clock=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const validTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function workshopSnapshot(value){
  const raw=value?.point===scantronicWorkshop.point&&Array.isArray(value.events)?value.events:[];
  const seen=new Set();
  const events=raw.slice(0,limit).filter(event=>{
    if(!event||!states.includes(event.status)||!validTime(event.at)||!Number.isSafeInteger(event.seq)||event.seq<1||seen.has(event.seq))return false;
    seen.add(event.seq);return true;
  }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
  return {point:scantronicWorkshop.point,events,status:events[0]?.status??'secure'};
}
export function setWorkshopStatus(value,status,at=Date.now()){
  const snap=workshopSnapshot(value),seq=(snap.events[0]?.seq??0)+1;
  if(!states.includes(status)||status===snap.status||!validTime(at)||!Number.isSafeInteger(seq))return snap;
  return workshopSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintWorkshopSnapshot(state,value){
  const snap=workshopSnapshot(value),zone=scantronicWorkshop.zone;
  const selected=state.events?.[state.eventIndex]?.id;
  const events=snap.events.map(({status,at,seq})=>({
    id:snap.point+'/'+seq, zone, label:status==='tamper'?'Zone tamper':'Zone restored',
    details:scantronicWorkshop.label, simulated:true,time:clock.format(at),
  }));
  return {...state,zoneStates:{...state.zoneStates,[zone]:snap.status},events,
    eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
