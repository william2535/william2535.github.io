import {createProject,replaySimulation} from './cause-effect-engine.mjs';
export const format='findr-zone-sketch-virtual-site-v1';
export const handoffKey='findr.virtual-site.phase.handoff.v1';
export const phases=['immediate','evacuation','none'];
export const sample=Object.freeze({
 format,panel:'mxpro5',layout:'two-area-demo',name:'Office and Warehouse',trigger:'office',delay:12,stuckDoor:false,
 areas:[
  {id:'office',name:'Office',detector:'Office smoke detector',address:'L1 · 001',door:'Office fire door',sounding:'Office sounders',close:'immediate'},
  {id:'warehouse',name:'Warehouse',detector:'Warehouse smoke detector',address:'L1 · 002',door:'Warehouse fire door',sounding:'Warehouse sounders',close:'evacuation'}
 ]
});
const label=(v,max=55)=>typeof v==='string'&&v.trim()&&v.trim().length<=max&&!/[\u0000-\u001f]/.test(v)?v.trim():null;
export function validate(x){
 if(!x||x.format!==format||x.panel!=='mxpro5'||x.layout!=='two-area-demo'||!Array.isArray(x.areas)||x.areas.length!==2)throw Error('Choose a FINDR Virtual Site file for the two-area practice layout.');
 const name=label(x.name,64),delay=x.delay;
 if(!name||!Number.isInteger(delay)||delay<0||delay>120||!['office','warehouse'].includes(x.trigger))throw Error('Give the site a name and a whole practice delay from 0 to 120 seconds.');
 const areas=['office','warehouse'].map(id=>{
  if(x.areas.filter(a=>a?.id===id).length!==1)throw Error('The file needs one Office area and one Warehouse area.');
  const a=x.areas.find(a=>a?.id===id);
  if(!['name','detector','address','door','sounding'].every(k=>label(a[k]))||!phases.includes(a.close))throw Error('Check the names, practice addresses and door rules in both areas.');
  return {id,name:label(a.name),detector:label(a.detector),address:label(a.address),door:label(a.door),sounding:label(a.sounding),close:a.close};
 });
 if(areas[0].address.toLowerCase()===areas[1].address.toLowerCase())throw Error('Give each practice detector a different address.');
 return {format,panel:'mxpro5',layout:'two-area-demo',name,areas,trigger:x.trigger,delay,stuckDoor:x.stuckDoor===true};
}
const rank={trigger:0,door:1,alert:2,evacuate:3};
const order=a=>a.sort((x,y)=>x.t-y.t||rank[x.kind]-rank[y.kind]||x.area.localeCompare(y.area));
export function expected(x){
 const s=validate(x),other=s.areas.find(a=>a.id!==s.trigger),events=[
  {t:0,area:s.trigger,kind:'trigger'},{t:0,area:s.trigger,kind:'evacuate'},
  {t:s.delay,area:other.id,kind:'evacuate'}
 ];
 if(s.delay>0)events.push({t:0,area:other.id,kind:'alert'});
 for(const a of s.areas)if(a.close!=='none')events.push({t:a.close==='immediate'||a.id===s.trigger?0:s.delay,area:a.id,kind:'door'});
 return order(events);
}
// Adapt the existing FINDR matrix engine to the two-area drill. The scene
// receives output transitions, not a copy of the expected test script.
export function matrixFor(x){
 const s=validate(x),base=createProject({name:s.name}),outputs=[],outputMetadata=new Map();
 function add(a,kind,delay,label){
  const id=a.id+'-'+kind;outputMetadata.set(id,{area:a.id,kind});
  outputs.push({id,label,kind:kind==='door'?'relay':'sounder',logic:'any',inputIds:[s.trigger+'-detector'],delaySeconds:delay,latching:false});
 }
 for(const a of s.areas){
  const found=a.id===s.trigger,t=found?0:s.delay;
  if(!found&&s.delay)add(a,'alert',0,a.name+' alert');
  add(a,'evacuate',t,a.sounding);
  if(a.close!=='none')add(a,'door',a.close==='immediate'?0:t,a.door);
 }
 return {project:{...base,inputs:s.areas.map(a=>({id:a.id+'-detector',label:a.detector,kind:'device',notes:''})),outputs},outputMetadata};
}
export function simulate(x){
 const s=validate(x),{project,outputMetadata}=matrixFor(s),commands=[{type:'input',id:s.trigger+'-detector',active:true}];
 if(s.delay)commands.push({type:'advance',seconds:s.delay});
 const state=replaySimulation(project,commands),active=new Set(),events=[{t:0,area:s.trigger,kind:'trigger'}];
 for(const row of state.events)for(const d of row.changes){
  if(!d.active||active.has(d.outputId))continue;
  active.add(d.outputId);
  const event=outputMetadata.get(d.outputId);
  // A virtual obstruction prevents confirmation, not the command.
  if(!(s.stuckDoor&&event.kind==='door'&&event.area===s.trigger))events.push({t:row.time,...event});
 }
 return order(events);
}
export function eventLabel(e,s){
 const a=s.areas.find(a=>a.id===e.area);
 return ({trigger:()=>a.detector+' · '+a.address,door:()=>a.door+' closed',alert:()=>a.name+' on alert',evacuate:()=>a.name+' evacuating · '+a.sounding+' on'})[e.kind]();
}
export const eventKey=e=>[e.t,e.area,e.kind].join(':');
