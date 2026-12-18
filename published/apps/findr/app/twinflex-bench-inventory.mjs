// Fictional TWINFLEXpro² circuits only: Fike 26-0959 Rev 18 pp. 14, 71.
// Smoke and heat practice points use the same no-sounder ASD (26-0947 Rev 13 p. 4).
export const twinflexZoneCapacity=32;
export const validTwinflexZone=z=>Number.isInteger(z)&&z>=1&&z<=8;
export function readTwinflexBench(raw,legacy=[]){
  const first=Array.isArray(raw)?raw:(Array.isArray(legacy)?legacy:[]).map(zone=>({zone,number:1,type:'smoke'}));
  const seen=new Set(),rows=[];
  for(const entry of first.slice(0,8*twinflexZoneCapacity)){
    const {zone,number,type}=entry||{},key=zone+':'+number;
    if(!validTwinflexZone(zone)||!Number.isInteger(number)||number<1||number>twinflexZoneCapacity||seen.has(key))continue;
    seen.add(key);rows.push({zone,number,type:type==='heat'?'heat':'smoke'});
  }
  return rows.sort((a,b)=>a.zone-b.zone||a.number-b.number);
}
export function fitTwinflexBench(rows,zone,type){
  const all=readTwinflexBench(rows);
  if(!validTwinflexZone(zone))return all;
  const taken=new Set(all.filter(d=>d.zone===zone).map(d=>d.number));
  const number=Array.from({length:twinflexZoneCapacity},(_,i)=>i+1).find(n=>!taken.has(n));
  return number?readTwinflexBench([...all,{zone,number,type}]):all;
}
