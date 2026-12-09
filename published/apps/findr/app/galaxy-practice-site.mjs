// Fictional GD-48 Outpost fixture. No equipment, downloads or real codes.
export const galaxyOutpost=Object.freeze({id:'findr-galaxy-outpost-v1',panel:'outpost-gd48-1',point:'findr-galaxy-outpost-v1/outpost-gd48-1/1006',zone:'1006',label:'PARTS STORE PIR'});
export const outpostStorageKey=galaxyOutpost.id;
const allowed=['secure','tamper'];
const maxEvents=64;
const time=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const safeTime=at=>Number.isSafeInteger(at)&&at>=0&&at<=8640000000000000;
export function outpostSnapshot(value){
  const raw=value?.point===galaxyOutpost.point&&Array.isArray(value.events)?value.events:[];
  const seen=new Set();
  const events=raw.slice(0,maxEvents).filter(e=>{
    if(!e||!allowed.includes(e.status)||!safeTime(e.at)||!Number.isSafeInteger(e.seq)||e.seq<1||seen.has(e.seq))return false;
    seen.add(e.seq);return true;
  }).map(({status,at,seq})=>({status,at,seq})).sort((a,b)=>b.seq-a.seq);
  return {point:galaxyOutpost.point,events,status:events[0]?.status??'secure'};
}
export function setOutpostStatus(value,status,at=Date.now()){
  const snap=outpostSnapshot(value), seq=(snap.events[0]?.seq??0)+1;
  if(!allowed.includes(status)||status===snap.status||!safeTime(at)||!Number.isSafeInteger(seq))return snap;
  return outpostSnapshot({point:snap.point,events:[{status,at,seq},...snap.events]});
}
export function paintOutpostSnapshot(state,value){
  const snap=outpostSnapshot(value);
  const selected=state.events?.[state.eventIndex]?.id;
  const events=snap.events.map(({status,at,seq})=>({id:snap.point+'/'+seq,zone:galaxyOutpost.zone,
    label:status==='tamper'?'Zone tamper':'Zone restored',details:galaxyOutpost.label,simulated:true,time:time.format(at)}));
  return {...state,zoneStates:{...state.zoneStates,[galaxyOutpost.zone]:snap.status},events,
    eventIndex:state.eventIndex>0?Math.max(0,events.findIndex(e=>e.id===selected)):0};
}
export function galaxyOutpostModel(base){
  // IE1-0063 Rev 1.0, printed pp. 6-15 to 6-16. Keep only the diagnostic routes this fixture supports.
  const ids=['galaxy-20','galaxy-21','galaxy-22'];
  const nodes=Object.fromEntries(ids.map(id=>{
    const n=base.nodes[id];
    if(!n)throw Error('The Outpost requires the documented Galaxy Display menus.');
    return [id,{...n,children:n.children.filter(child=>ids.includes(child))}];
  }));
  nodes['galaxy-21']={...nodes['galaxy-21'],showResistance:false,
    evidenceNote:'Outpost shows fictional zone states only. Wiring resistance is not simulated at this practice site.'};
  const root={...base.rootById['galaxy-engineer-full'],nodeIds:[ids[0]]};
  const profile={...base.profile,events:[],zones:[
    {address:'1001',name:'OUTPOST ENTRANCE',type:'Final',omitEnabled:false},
    {address:'1005',name:'WORKSHOP PIR',type:'Intruder',omitEnabled:false},
    {address:galaxyOutpost.zone,name:galaxyOutpost.label,type:'Intruder',omitEnabled:false}
  ]};
  return {...base,profile,nodes,valueNodes:{},roots:[root],rootById:{[root.id]:root},defaultRootId:root.id,reachable:ids,
    config:{...base.config,runtime:null,records:{}}};
}
