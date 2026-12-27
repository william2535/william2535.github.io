import {benchName} from "./practice-labels.mjs";
// Standalone Apollo training equipment state, distinct from the stored device database.
const maxAddress=126;
const isBench=d=>d?.benchDevice===true;
export function xfpBenchRows(s){
 const rows=new Map();
 for(const p of s.connected.filter(isBench))rows.set(p.id,{...p,fitted:true,learned:false});
 for(const p of s.devices.filter(isBench)){
  const fit=rows.get(p.id);
  rows.set(p.id,{...p,fitted:!!fit,learned:true});
 }
 return [...rows.values()].sort((a,b)=>a.loop-b.loop||a.address-b.address);
}
export function xfpBenchFault(s){
 const rows=xfpBenchRows(s);
 return rows.find(p=>p.learned&&!p.fitted)??rows.find(p=>p.fitted&&!p.learned)??null;
}
export function xfpBenchFaultText(p){
 return p?(p.learned?'Demo device missing':'Unknown Device · demo')+' L'+p.loop+' D'+p.address:'';
}
export function freeXfpAddress(model,s,loop){
 if(!Number.isInteger(loop)||loop<1||loop>model.loopCount)return null;
 const used=new Set([...s.connected,...s.devices].filter(p=>p.loop===loop).map(p=>p.address));
 for(let i=1;i<=maxAddress;i++)if(!used.has(i))return i;
 return null;
}
export function fitXfpBench(model,state,loop){
 const address=freeXfpAddress(model,state,loop);if(!address)return state;
 const d={id:loop+':'+address,loop,address,input:true,type:'Optical detector',zone:1,location:benchName(loop,address),benchDevice:true};
 const connected=[...state.connected,d].sort((a,b)=>a.loop-b.loop||a.address-b.address);
 return {...state,connected,message:'Fitted demo detector L'+loop+' D'+address+'. Use Find New Devices to enrol it.'};
}
export function unfitXfpBench(state,id){
 if(!state.connected.some(p=>p.id===id&&isBench(p)))return state;
 return {...state,connected:state.connected.filter(p=>p.id!==id),
  message:state.devices.some(p=>p.id===id)?'Fictional device removed from the loop; still recorded in panel memory.':'Unlearned demo detector removed from the loop.'};
}
