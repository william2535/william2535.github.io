// Fictional shared two-loop MX/MX2 bench, Tyco 17A-05-O Issue 5 and MX datasheet.
export const minervaBenchLoops=['A','B'];
export const minervaPointLimit=250;
export const minervaBenchId=(loop,address)=>loop+String(address).padStart(3,'0');
export function readMinervaBench(raw,fixture,legacy=false){
 const used=new Set(fixture.map(d=>d.id)),rows=[];
 for(const point of (Array.isArray(raw)?raw:legacy?[{loop:'A',address:4,fitted:true,allocated:true}]:[]).slice(0,500)){
   const {loop,address,fitted,allocated}=point||{},id=minervaBenchId(loop,address);
   if(!minervaBenchLoops.includes(loop)||!Number.isInteger(address)||address<1||address>minervaPointLimit||used.has(id)||(fitted!==true&&allocated!==true))continue;
   used.add(id);rows.push({id,loop,address,fitted:fitted===true,allocated:allocated===true});
 }
 return rows.sort((a,b)=>a.loop.localeCompare(b.loop)||a.address-b.address);
}
export function fitMinervaBench(raw,fixture,loop){
 const rows=readMinervaBench(raw,fixture);if(!minervaBenchLoops.includes(loop))return rows;
 const missing=rows.find(p=>p.loop===loop&&!p.fitted);
 if(missing)return rows.map(p=>p===missing?{...p,fitted:true}:p);
 const used=new Set([...fixture,...rows].filter(p=>p.loop===loop).map(p=>p.address));
 for(let n=1;n<=minervaPointLimit;n++)if(!used.has(n))return readMinervaBench([...rows,{loop,address:n,fitted:true,allocated:false}],fixture);
 return rows;
}
export function applyMinervaBench(raw,fixture){
 return readMinervaBench(raw,fixture).filter(p=>p.fitted).map(p=>({...p,allocated:true}));
}
