// Accenta G4 with 8EP417A LCD only. Fictional wired loops and prerecorded log.
// IE1-0040 Rev 1.1, printed pp. 18 and 30; PDF pp. 46 and 58.
export const accentaDepot=Object.freeze({id:'findr-accenta-g4-depot-v1', healthy:'5', repaired:'6'});
const names=['Front Door','Hall','Lounge','Kitchen','Store Contact','Packing PIR','Back Door','Utility Room'];
export function accentaDepotModel(base){
 if(base.id!=='ade-accenta-optima')throw Error('The Depot requires the Accenta G4 LCD fixture.');
 const ids=['a-e0','a-eC','a-eC-lcd'], allow=new Set(ids);
 const nodes=Object.fromEntries(ids.map(id=>{
   const n=base.nodes[id];if(!n)throw Error('The Depot requires the G4 Walk Test and LCD Event Log.');
   return [id,{...n,children:n.children.filter(k=>allow.has(k))}];
 }));
 const root={...base.rootById['a-engineer'],nodeIds:['a-e0','a-eC'],shortcutKeys:{chime:'a-eC'}};
 const zones=names.map((name,i)=>({address:String(i+1),name,type:'Intruder',omitEnabled:false}));
 const events=[
   {id:accentaDepot.id+'/250',number:250,label:'ENG ACCESS',details:'FINDR fictional engineer session',time:'14:12 09-Dec',simulated:true},
   {id:accentaDepot.id+'/249',number:249,label:'ALARM',zone:'6',details:'6 · Packing PIR',time:'14:09 09-Dec',simulated:true},
   {id:accentaDepot.id+'/248',number:248,label:'ALARM',zone:'5',details:'5 · Store Contact',time:'13:55 09-Dec',simulated:true},
 ];
 return {...base,nodes,valueNodes:{},profile:{...base.profile,zones,events},roots:[root],rootById:{[root.id]:root},
   defaultRootId:root.id,reachable:ids,config:{...base.config,records:{}}};
}
// Use the existing keypad engine for genuine walk-test state. Bench controls in
// FINDR simulate a sensor response; this scenario never touches a panel or app data.
export function testDepotDetector(model,state,zone,repaired,setZone){
 if(!state.walk?.running||![accentaDepot.healthy,accentaDepot.repaired].includes(zone))return state;
 if(zone===accentaDepot.repaired&&!repaired)return {...state,feedback:'Packing PIR did not register. The fictional input is not responding.'};
 const next=setZone(model,setZone(model,state,zone,'active'),zone,'secure');
 return {...next,events:state.events,eventIndex:state.eventIndex,feedback:state.zoneNames[zone]+' registered in the fictional walk test.'};
}

export const depotStorageKey=accentaDepot.id;
export function depotSnapshot(value){
 return {site:accentaDepot.id,status:value?.site===accentaDepot.id&&value.status==='secure'?'secure':'tamper'};
}
export function setDepotStatus(value,status){
 return ['tamper','secure'].includes(status)?depotSnapshot({site:accentaDepot.id,status}):depotSnapshot(value);
}
export function paintDepotSnapshot(state,value){
 const fixed=depotSnapshot(value).status==='secure';
 // A reset to the fault scenario invalidates only the affected point's result.
 const walk=fixed?state.walk:{...state.walk,hits:state.walk.hits.filter(id=>id!==accentaDepot.repaired)};
 return {...state,walk};
}
