// NOTIFIER Pearl OPAL, datasheet 990-162 + configuration 997-671-007-3 §4.1.
export const pearlLimit=159;
export const pearlLoops=[1,2],pearlTypes=['Sensor','Module'];
const key=(loop,type,address)=>loop+'-'+(type==='Sensor'?'S':'M')+address;
const reserved=new Set([key(2,'Sensor',20),key(1,'Module',52)]);
export function readPearlBench(raw,spare=false){
 const used=new Set(reserved),rows=[];
 for(const point of (Array.isArray(raw)?raw:spare?[{loop:2,type:'Sensor',address:21,fitted:true,learned:true}]:[]).slice(0,636)){
  const {loop,type,address,fitted,learned}=point||{},id=key(loop,type,address);
  if(!pearlLoops.includes(loop)||!pearlTypes.includes(type)||!Number.isInteger(address)||address<1||address>pearlLimit||used.has(id)||(fitted!==true&&learned!==true))continue;
  used.add(id);rows.push({id,loop,type,address,fitted:fitted===true,learned:learned===true});
 }
 return rows.sort((a,b)=>a.loop-b.loop||a.type.localeCompare(b.type)||a.address-b.address);
}
export function fitPearlBench(raw,loop,type){
 const rows=readPearlBench(raw);
 if(!pearlLoops.includes(loop)||!pearlTypes.includes(type))return rows;
 const missing=rows.find(p=>p.loop===loop&&p.type===type&&!p.fitted);
 if(missing)return rows.map(p=>p===missing?{...p,fitted:true}:p);
 const used=new Set([...reserved,...rows.map(p=>p.id)]);
 const candidates=Array.from({length:pearlLimit},(_,i)=>i+1);
 if(loop===2&&type==='Sensor')candidates.unshift(21);
 const address=candidates.find(n=>!used.has(key(loop,type,n)));
 return address?readPearlBench([...rows,{loop,type,address,fitted:true,learned:false}]):rows;
}
export function learnPearlBench(raw,loops,addOnly=false){
 const report=Object.fromEntries(pearlLoops.map(loop=>[loop,{added:0,removed:0}]));
 const rows=readPearlBench(raw).flatMap(p=>{
  if(!loops.includes(p.loop))return [p];
  if(p.fitted){if(!p.learned)report[p.loop].added++;return [{...p,learned:true}];}
  if(addOnly)return [p];
  if(p.learned)report[p.loop].removed++;
  return [];
 });
 return {rows,report};
}
