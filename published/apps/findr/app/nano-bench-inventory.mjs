import {benchName} from "./practice-labels.mjs";
// Nano V3.xx single-loop training inventory; 4188-948 Issue 11.
// Allocation here is a FINDR bench simulation, not a replica engineering menu.
const maxAddress=127;

const knownAddresses=data=>new Set(data.fixture.devices.map(d=>Number(d.address)));
export function readNanoBench(data,raw,legacy=false){
 const known=knownAddresses(data),seen=new Set();
 const values=Array.isArray(raw)?raw:legacy?[{address:8,allocated:true}]:[];
 return values.slice(0,maxAddress).filter(row=>{
   const n=row?.address;
   if(!Number.isInteger(n)||n<1||n>maxAddress||known.has(n)||seen.has(n))return false;
   seen.add(n);return true;
 }).map(({address,allocated})=>({address,allocated:allocated===true})).sort((a,b)=>a.address-b.address);
}
export function nextNanoAddress(data,rows){
 const used=knownAddresses(data);
 for(const row of rows)used.add(row.address);
 for(let i=1;i<=maxAddress;i++)if(!used.has(i))return i;
 return null;
}
export function nanoBenchSource(data,rows){
 const additions=readNanoBench(data,rows).filter(row=>row.allocated).map(({address})=>({
  id:'D'+address,loop:1,address,zone:'Z3',sector:'S3',label:benchName(1,address,'First floor optical',24),type:'sensor',model:'S4 Optical',sounder:false,safeAddress:false,
 }));
 return {...data,fixture:{...data.fixture,devices:[...data.fixture.devices,...additions].sort((a,b)=>a.address-b.address)}};
}
