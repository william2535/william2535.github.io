// Standalone Quantum70 V4.0+ demo. HKC 310118_1: RF-PIR (pp. 10–12),
// one RF-RKP (pp. 39–41), fixed wired zone input (p. 43).
export const HKC_DEMO_PROFILE='hkc-quantum70';
export const HKC_RADIO_ZONE='009';
export const hkcZoneByDevice={wired:'001',radio:HKC_RADIO_ZONE};
export const hkcRows=Object.freeze([
  ['wired','Wired detector','Uses the existing hardwired zone 001'],
  ['radio','RF-PIR wireless detector','Uses the panel radio · fictional zone 009'],
  ['keypad','Wired keypad','Panel accessory · not a detector'],
  ['radioKeypad','RF-RKP wireless keypad','Single RK1 position · fitted in the example by default'],
]);

export function hkcInventory(value){
  return {wired:value?.wired===true,radio:value?.radio===true,keypad:value?.keypad===true,radioKeypad:value?.radioKeypad!==false};
}
export function hkcChange(previous,id,add){
  const inv=hkcInventory(previous);
  return Object.hasOwn(inv,id)&&typeof add==='boolean'?hkcInventory({...inv,[id]:add}):inv;
}
export function hkcDemoModel(model,saved){
  const inv=hkcInventory(saved);
  const zones=model.profile.zones.filter(z=>!z.findrHkcDemo).map(zone=>zone.address==='001'
    ?{...zone,demoDeviceLabel:inv.wired?'Demo wired detector':undefined}
    :{...zone,wireless:true});
  if(inv.radio&&!zones.some(zone=>zone.address===HKC_RADIO_ZONE))
    zones.push({address:HKC_RADIO_ZONE,name:'DEMO RF-PIR',type:'Alarm',areas:['B1'],omitEnabled:true,wireless:true,findrHkcDemo:true});
  const records={...model.config.records,rfKeypad:inv.radioKeypad?[{id:'1',label:'RK1 · RF-RKP demo'}]:[]};
  const nodes={...model.nodes};
  const zoneStatus=nodes['h-e1.3.1.1'];
  if(zoneStatus){
    nodes[zoneStatus.id]={...zoneStatus,selectorRecordIds:zones.filter(z=>z.wireless===true).map(z=>z.address),
      evidenceNote:'Only radio inputs are listed. Signal, battery and supervision readings here are not live.'};
  }
  const keypadStatus=nodes['h-e1.3.1.6'];
  if(keypadStatus)nodes[keypadStatus.id]={...keypadStatus,selector:inv.radioKeypad?'rfKeypad':null};
  const original=model.hkcBaseRuntime??model.config.runtime;
  const runtime={...original,screen(ctx){
    const {state,node,frame}=ctx;
    if(!state.editor&&!frame.selectorPending){
      if(node.id==='h-e1.3.1.1'){
        const id=frame.context?.zone;
        const zone=zones.find(z=>z.address===id&&z.wireless===true);
        if(zone){
          const rows=[['RF zone '+id,state.zoneNames[id]||zone.name],['Detector state',model.profile.statusLabels?.[state.zoneStates[id]]||state.zoneStates[id]],['Battery / signal','No live measurement']];
          return {heading:node.label,lines:rows[frame.cursor]||rows[0],note:node.evidenceNote};
        }
        if(!zones.some(z=>z.wireless===true))return {heading:node.label,lines:['No demo RF detectors',''],note:node.evidenceNote};
      }
      if(['h-e1.3.1.2','h-e1.3.1.3','h-e1.3.1.4'].includes(node.id)){
        const device=ctx.view.record;
        const rows=[[node.label,device?.label||'Not fitted in this demo'],['Identified',device?'YES · fictional':'NO'],['Battery / signal','No live measurement']];
        return {lines:rows[frame.cursor]||rows[0],note:'Quantum 70 V4.0+ · simulated inventory only.'};
      }
      if(node.id==='h-e1.3.1.6')return {heading:node.label,lines:inv.radioKeypad?[['RK1 · RF-RKP','Fitted in this demo'],['Identified','YES · fictional'],['Battery / signal','No live measurement']][frame.cursor]:['RK1','Not fitted in this demo'],note:'Only one RF keypad fits this model. This is simulated inventory, not a live diagnostic reading.'};
    }
    return original?.screen?.(ctx)??null;
  }};
  return {...model,hkcBaseRuntime:original,nodes,profile:{...model.profile,zones},config:{...model.config,records,runtime}};
}
