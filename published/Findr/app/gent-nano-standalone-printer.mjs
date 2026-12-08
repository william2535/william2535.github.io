// Manufacturer document 4188-947 Issue 9 (V3.xx), pp19–20 and 27.
// This adds a fictional accessory only to the standalone emulator.
const sources = {fire:19,fault:20,disablement:20,historic:19};
export function withNanoPracticePrinter(raw){
 return {...raw, nodes:raw.nodes.map(node=>{
  if(node.id==='logs-test')return {...node,items:node.items.filter(item=>item.to!=='print-test')};
  const kind=node.id.startsWith('print-')?node.id.slice(6):null;
  const page=Object.hasOwn(sources,kind)?sources[kind]:null;
  if(!page)return node;
  return {...node,kind:'form',confidence:'verified',referenceOnly:false,leftLabel:'Print',rightLabel:'Quit',
   sourceRefs:[{sourceId:'nano-operator-9',pages:[page,27]}],
   note:'Only available with a fictional printer attached under Training controls. No real printer or network connection.'};
 })};
}

export function setNanoPracticePrinter(model,state,fitted){
 const next={...state,printer:{...state.printer,fitted:Boolean(fitted)},menuIndex:0};
 if(!fitted&&next.nodeId.startsWith('print-')){
  next.nodeId=model.nodes[next.nodeId].parentId;
  next.trail=state.trail.slice(0,-1);
  next.form={};next.cursor=0;
 }
 return next;
}
