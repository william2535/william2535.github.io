// Fictional Duonet V3 bench, Fike 26-0809 pp.15, 42, 53–55.
// 205-0003 detector-only demo points. The existing scripted walk-test points are reserved.
export const duonetMaxAddress=200;
export const duonetLoops=[1,2];
const prefix={1:9,2:4};
export const duonetBaseCount=(loop,spare)=>loop===1?9:loop===2?3+Number(Boolean(spare)):0;
export function readDuonetBench(raw){
  const used=new Set(),addresses=new Set(),rows=[];
  for(const entry of (Array.isArray(raw)?raw:[]).slice(0,400)){
    const {loop,slot,fitted,address}=entry||{},id=String(loop)+'-'+String(slot);
    if(!duonetLoops.includes(loop)||!Number.isInteger(slot)||slot<=prefix[loop]||slot>duonetMaxAddress||used.has(id))continue;
    const addressId=loop+'-'+address;
    const valid=Number.isInteger(address)&&address>prefix[loop]&&address<=duonetMaxAddress&&!addresses.has(addressId);
    if(fitted!==true&&!valid)continue;
    used.add(id);if(valid)addresses.add(addressId);
    rows.push({loop,slot,fitted:fitted===true,address:valid?address:null});
  }
  return rows.sort((a,b)=>a.loop-b.loop||a.slot-b.slot);
}
export function fitDuonetBench(raw,loop){
  const rows=readDuonetBench(raw);if(!duonetLoops.includes(loop))return rows;
  const missing=rows.find(r=>r.loop===loop&&!r.fitted);
  if(missing)return rows.map(r=>r===missing?{...r,fitted:true}:r);
  const used=new Set(rows.filter(r=>r.loop===loop).map(r=>r.slot));
  let slot=prefix[loop]+1;
  while(slot<=duonetMaxAddress&&used.has(slot))slot++;
  return slot<=duonetMaxAddress?readDuonetBench([...rows,{loop,slot,fitted:true,address:null}]):rows;
}
export function stdInitDuonetBench(raw,loop){
  let address=prefix[loop]||0;
  return readDuonetBench(raw).flatMap(r=>r.loop!==loop?[r]:r.fitted?[{...r,address:++address}]:[]);
}
export const numbersForDuonet=(rows,loop,spare)=>({
  fitted:duonetBaseCount(loop,spare)+rows.filter(r=>r.loop===loop&&r.fitted).length,
  mapped:duonetBaseCount(loop,spare)+rows.filter(r=>r.loop===loop&&r.address!==null).length,
  programmed:duonetBaseCount(loop,spare),
});
