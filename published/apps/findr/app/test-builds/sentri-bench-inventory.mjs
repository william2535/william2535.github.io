import {benchName} from "../practice-labels.mjs";
// SMS SenTRI ONE V2.xx, 4188-979 Issue 2, page 8: one loop, up to 127 points.
// This roster is a FINDR training aid, not a reconstruction of maintenance-menu allocation.
export const maxSentriPoint=127;
const weeklyCallPoint=24;
export function readSentriBench(raw,base){
  const used=new Set([...base.map(d=>d.address),weeklyCallPoint]);
  const rows=[];
  for(const entry of (Array.isArray(raw)?raw:[]).slice(0,maxSentriPoint)){
    const address=entry?.address;
    if(!Number.isInteger(address)||address<1||address>maxSentriPoint||used.has(address))continue;
    used.add(address);
    rows.push({address,allocated:entry.allocated===true,type:entry.type==='Heat sensor'?'Heat sensor':'Optical sensor'});
  }
  return rows.sort((a,b)=>a.address-b.address);
}
export function nextSentriAddress(rows,base){
  const used=new Set([...base.map(d=>d.address),weeklyCallPoint,...rows.map(d=>d.address)]);
  for(let n=1;n<=maxSentriPoint;n++)if(!used.has(n))return n;
  return null;
}
export function sentriBenchPoints(rows,base){
  return readSentriBench(rows,base).filter(r=>r.allocated).map(r=>({
    address:r.address,type:r.type,label:benchName(1,r.address,r.type),zone:1,
  }));
}
