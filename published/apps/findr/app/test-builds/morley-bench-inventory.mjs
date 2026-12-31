// DX1e-20S, one fictional Apollo loop. Product manual 996-147-000 Rev4 §§7.3.6.1–2.
export const morleyApolloLimit=126;
// Untyped rows in prior saved benches are optical detectors.
const typeFields=type=>['MCP','TMP'].includes(type)?{type}:{};
const reserved=new Set([1,12,19]);
export function readMorleyBench(raw,learned=false,fitted=learned){
 const seen=new Set(),rows=[];
 const source=Array.isArray(raw)?raw:learned||fitted?[{address:20,fitted,learned}]:[];
 for(const row of source.slice(0,morleyApolloLimit)){
  const a=row?.address;if(!Number.isInteger(a)||a<1||a>morleyApolloLimit||reserved.has(a)||seen.has(a))continue;
  if(row.fitted!==true&&row.learned!==true)continue;
  seen.add(a);rows.push({address:a,...typeFields(row.type),fitted:row.fitted===true,learned:row.learned===true});
 }
 return rows.sort((a,b)=>a.address-b.address);
}
export function fitMorleyBench(raw,type='OPT'){
 const rows=readMorleyBench(raw),missing=rows.find(p=>!p.fitted&&(p.type||'OPT')===type);
 if(missing)return rows.map(p=>p===missing?{...p,fitted:true}:p);
 const used=new Set([...reserved,...rows.map(p=>p.address)]);
 // Keep the original 020 practice point first; then spare addresses in numeric order.
 for(const a of [20,...Array.from({length:morleyApolloLimit},(_,i)=>i+1)])if(!used.has(a))return readMorleyBench([...rows,{address:a,...typeFields(type),fitted:true,learned:false}]);
 return rows;
}
export function learnMorleyBench(raw){
 const rows=readMorleyBench(raw);
 return {
  added:rows.filter(p=>p.fitted&&!p.learned).length,
  removed:rows.filter(p=>!p.fitted&&p.learned).length,
  rows:rows.filter(p=>p.fitted).map(p=>({...p,learned:true})),
 };
}
