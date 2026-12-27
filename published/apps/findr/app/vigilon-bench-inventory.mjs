import {benchName} from "./practice-labels.mjs";
// Saved fictional additions for the classic EN Vigilon 4/6-loop practice fixture.
// 4188-1024: up to 200 devices per loop; this site has two fitted cards.
export const vigilonAllocationRefs=[{sourceId:'gent-vigilon-4188-856-2015',pages:[56,106]}];
const key=(loop,address)=>`L${loop}D${address}`;
const maxPerCard=200;
const maxAddress=207;
const cards=data=>new Set(data.fixture.loops.map(l=>Number(l.id??l.number)));

export function readVigilonBench(data,rows,legacy=false){
  const goodCards=cards(data),used=new Set(data.fixture.devices.map(d=>d.id));
  const counts=new Map([...goodCards].map(loop=>[loop,data.fixture.devices.filter(d=>Number(d.loop)===loop).length]));
  return (Array.isArray(rows)?rows:legacy?[{loop:2,address:3,fitted:true,allocated:true}]:[]).slice(0,goodCards.size*maxPerCard)
    .flatMap(r=>{
      const {loop,address}=r||{},id=key(loop,address);
      if(!goodCards.has(loop)||!Number.isInteger(address)||address<1||address>maxAddress||used.has(id)||counts.get(loop)>=maxPerCard)return [];
      const fitted=r.fitted===true,allocated=r.allocated===true;
      if(!fitted&&!allocated)return [];
      used.add(id);counts.set(loop,counts.get(loop)+1);
      return [{id,loop,address,fitted,allocated}];
    }).sort((a,b)=>a.loop-b.loop||a.address-b.address);
}
export function fitVigilonBench(data,rows,loop){
  const valid=readVigilonBench(data,rows),missing=valid.find(r=>r.loop===loop&&!r.fitted);
  if(missing)return valid.map(r=>r.id===missing.id?{...r,fitted:true}:r);
  if(!cards(data).has(loop))return valid;
  const taken=new Set([...data.fixture.devices.filter(d=>Number(d.loop)===loop).map(d=>Number(d.address)),...valid.filter(r=>r.loop===loop).map(r=>r.address)]);
  if(taken.size>=maxPerCard)return valid;
  const address=Array.from({length:maxAddress},(_,i)=>i+1).find(a=>!taken.has(a));
  return readVigilonBench(data,[...valid,{loop,address,fitted:true,allocated:false}]);
}
export function allocateVigilonBench(data,rows,loop){
  return readVigilonBench(data,rows.flatMap(r=>r.loop===loop?(r.fitted?[{...r,allocated:true}]:[]):[r]));
}
export function vigilonBenchSource(data,rows){
  const additions=readVigilonBench(data,rows).filter(r=>r.allocated).map(r=>({
    id:r.id,loop:r.loop,address:r.address,zone:'Z3',label:benchName(r.loop,r.address,'First floor optical',32),type:'sensor',
  }));
  return {...data,fixture:{...data.fixture,devices:[...data.fixture.devices,...additions].sort((a,b)=>a.loop-b.loop||a.address-b.address)}};
}

// Apply only to standalone fictional practice, not to the shared course model.
export function withVigilonBenchAllocation(data){
  const target='vigilon-bench-allocate',group='vigilon-bench-engineer-loop';
  const base={lines:[],confidence:'verified',sourceRefs:vigilonAllocationRefs,accessLevel:3};
  const nodes=data.nodes.map(n=>n.id==='test-engineer'?{...n,softKeys:n.softKeys.map(k=>k.key==='F1'?{key:'F1',label:'Loop',to:group}:k)}:n);
  nodes.push({...base,id:group,title:'Loop',softKeys:[
    {key:'F1',label:'Allocate',to:target,set:{allocationCard:''}},
    {key:'F2',label:'Stop',action:'reference',args:{note:'Stopping a loop is not needed for this FINDR exercise.'}},
    {key:'F3',label:'FindDev',action:'reference',args:{note:'FindDev remains reference only in this exercise.'}},
  ]},{...base,id:target,title:'Allocate',field:{name:'allocationCard',label:'Card',kind:'number',min:1,max:8,maxLength:1},softKeys:[],enter:{action:'vigilon-bench-allocate'},
    note:'FINDR-only allocation of fitted practice devices on the selected card.'});
  return {...data,nodes};
}
