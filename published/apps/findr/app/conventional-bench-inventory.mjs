// Device labels and counts for fictional conventional-zone practice, not panel addresses.
export const cfpBenchPolicy={maxTotal:32,maxDetectors:25};
// Kentec MAN-1078 Issue 25 pp.5–6: Apollo Series 65 optical/heat, 32 devices per circuit.
export const sigmaBenchPolicy={maxTotal:32,maxDetectors:32};
const types=new Set(['smoke','heat','call-point']);
export function readConventionalBench(raw,zones,policy,legacy=[]){
 const valid=new Set(zones),seen=new Set(),counts=new Map(),rows=[];
 const source=Array.isArray(raw)?raw:(Array.isArray(legacy)?legacy:[]).map(zone=>({zone,number:1,type:'smoke'}));
 for(const point of source.slice(0,zones.length*policy.maxTotal)){
  const {zone,number,type}=point||{},id=zone+'-'+number,detector=type!=='call-point';
  if(!valid.has(zone)||!types.has(type)||!Number.isInteger(number)||number<1||number>policy.maxTotal||seen.has(id))continue;
  const count=counts.get(zone)||{total:0,detectors:0};
  if(count.total>=policy.maxTotal||(detector&&count.detectors>=policy.maxDetectors))continue;
  counts.set(zone,{total:count.total+1,detectors:count.detectors+Number(detector)});seen.add(id);rows.push({id,zone,number,type});
 }
 return rows.sort((a,b)=>zones.indexOf(a.zone)-zones.indexOf(b.zone)||a.number-b.number);
}
export function fitConventionalBench(raw,zones,policy,zone,type){
 const rows=readConventionalBench(raw,zones,policy);
 if(!zones.includes(zone)||!types.has(type))return rows;
 const inZone=rows.filter(d=>d.zone===zone);
 if(inZone.length>=policy.maxTotal||type!=='call-point'&&inZone.filter(d=>d.type!=='call-point').length>=policy.maxDetectors)return rows;
 const taken=new Set(inZone.map(d=>d.number));
 const number=Array.from({length:policy.maxTotal},(_,i)=>i+1).find(n=>!taken.has(n));
 return readConventionalBench([...rows,{zone,number,type}],zones,policy);
}
