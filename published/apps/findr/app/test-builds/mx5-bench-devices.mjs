import {benchName} from "../practice-labels.mjs";
// Fictional bench inventory, separate from the Library practice site.
// Advanced 680-165 §§3.1.4, 3.3.2.5, 3.3.3.2–.3; 680-166 §§3.10.1, 3.11.1.
const apolloLast=126; // MX-5404 Apollo practice profile.
const reserved={1:new Set([14]),2:new Set([31]),3:new Set([20]),4:new Set()};
const capacity=4*apolloLast-Object.values(reserved).reduce((n,points)=>n+points.size,0);
const validAddress=(loop,address)=>Number.isInteger(loop)&&Object.hasOwn(reserved,loop)&&Number.isInteger(address)&&address>=1&&address<=apolloLast&&!reserved[loop].has(address);
export const mx5DeviceKey=(loop,address)=>'L'+loop+'A'+address;
const normaliseName=v=>typeof v==='string'?v.toUpperCase().replace(/[^A-Z0-9 _.,+()&/-]/g,'').trim().slice(0,26):'';
export function readBenchInventory(raw,legacy=null){
 let rows=Array.isArray(raw?.devices)?raw.devices:[];
 if(!raw?.devices&&(legacy?.[0]||legacy?.[1]))rows=[{id:1,loop:1,address:15,fitted:legacy[0],learned:legacy[1],name:legacy[1]?'DEMO SPARE':''}];
 const keys=new Set(),ids=new Set();
 const devices=rows.slice(0,capacity).filter(r=>{
  if(!r||!Number.isSafeInteger(r.id)||r.id<1||!validAddress(r.loop,r.address)||(!r.fitted&&!r.learned))return false;
  const k=mx5DeviceKey(r.loop,r.address);
  if(keys.has(k)||ids.has(r.id))return false;
  keys.add(k);ids.add(r.id);return true;
 }).map(r=>({id:r.id,loop:r.loop,address:r.address,fitted:r.fitted===true,learned:r.learned===true,
  name:r.learned===true?normaliseName(r.name):'',suggested:r.learned===true&&r.suggested===true,disabled:r.learned===true&&r.disabled===true}))
  .filter(r=>r.fitted||r.learned).sort((a,b)=>a.id-b.id);
 const floor=(devices.at(-1)?.id??0)+1;
 const nextId=Number.isSafeInteger(raw?.nextId)&&raw.nextId>=floor?raw.nextId:floor;
 return {devices,nextId};
}
export function fitBenchDevice(value,loop=1,address=null){
 const s=readBenchInventory(value);
 if(!Object.hasOwn(reserved,loop))return s;
 const occupied=(a)=>s.devices.some(r=>r.loop===loop&&r.address===a);
 if(address===null)address=Array.from({length:apolloLast},(_,i)=>i+1).find(a=>validAddress(loop,a)&&!occupied(a));
 if(!validAddress(loop,address))return s;
 const row=s.devices.find(r=>r.loop===loop&&r.address===address);
 if(row)return row.fitted?s:{...s,devices:s.devices.map(r=>r===row?{...r,fitted:true}:r)};
 if(s.devices.length>=capacity||!Number.isSafeInteger(s.nextId+1))return s;
 const id=s.nextId;
 return {devices:[...s.devices,{id,loop,address,name:'',fitted:true,learned:false,disabled:false}],nextId:id+1};
}
export function removeBenchHardware(value,id){
 const s=readBenchInventory(value);
 return {...s,devices:s.devices.flatMap(r=>r.id!==id?[r]:r.learned?[{...r,fitted:false}]:[])};
}
export const benchDifferences=(value,loop)=>{
 const {devices}=readBenchInventory(value),ordered=devices.filter(r=>r.loop===loop&&r.fitted!==r.learned).sort((a,b)=>a.address-b.address);
 return [...ordered.filter(r=>!r.fitted),...ordered.filter(r=>r.fitted)];
};
export function reconcileBench(value,ids,learned){
 const s=readBenchInventory(value),picked=new Set(ids);
 return {...s,devices:s.devices.flatMap(r=>{
  if(!picked.has(r.id)||r.fitted!==learned||r.fitted===r.learned)return [r];
  return learned?[{...r,learned:true,suggested:true,name:benchName(r.loop,r.address,'Workshop smoke',26)}]:[];
 })};
}
export function renameBenchDevice(value,id,label){
 const s=readBenchInventory(value),name=normaliseName(label);
 return {...s,devices:s.devices.map(r=>r.id===id&&r.learned?{...r,name,suggested:false}:r)};
}
export function disableBenchDevice(value,id,disabled){
 const s=readBenchInventory(value);
 return {...s,devices:s.devices.map(r=>r.id===id&&r.learned?{...r,disabled:disabled===true}:r)};
}
export const benchDeviceStatus=r=>!r.learned?'Unknown Device':!r.fitted?'Device Missing':r.disabled?'Disabled':'Enrolled';
