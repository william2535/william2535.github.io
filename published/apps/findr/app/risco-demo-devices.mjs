// Standalone LightSYS2 UK practice bench. RISCO 5IN2048 G, pp. 69, 223,
// 228–229; RISCO Wireless Products compatibility table, pp. 1–2.
// No hardware discovery, real identifiers, or radio communication.
export const RISCO_DEMO_PROFILE='risco-lightsys2';
const radioZone='09';
export const riscoRows=Object.freeze([
  ['gsm','GSM module · offline','Fictional signal and software only'],
  ['ip','IP module · offline','Fictional address readout only'],
  ['keypad','RP432KPP wired LCD keypad','Extra bus keypad · not a detector'],
  ['receiver','RP432EWS 868 MHz receiver','Provides the radio link for this practice bench'],
  ['radio','RWX95 iWAVE wireless PIR','Fictional radio zone 09'],
  ['radioKeypad','RW432KPP8 Panda wireless keypad','LightSYS2 variant · not a detector'],
]);

export function riscoInventory(value){
  const receiver=value?.receiver===true;
  return {gsm:value?.gsm===true,ip:value?.ip!==false,keypad:value?.keypad===true,receiver,radio:receiver&&value?.radio===true,radioKeypad:receiver&&value?.radioKeypad===true};
}
export function riscoBlocked(inventory,id){
  return ((id==='radio'||id==='radioKeypad')&&!inventory.receiver)||(id==='receiver'&&(inventory.radio||inventory.radioKeypad));
}
export function riscoChange(previous,id,add){
  const inv=riscoInventory(previous);
  return Object.hasOwn(inv,id)&&typeof add==='boolean'&&!riscoBlocked(inv,id)?riscoInventory({...inv,[id]:add}):inv;
}
export function riscoDemoModel(model,saved){
  const inv=riscoInventory(saved),zones=model.profile.zones.filter(zone=>!zone.findrRiscoDemo);
  const canUseRadioZone=inv.radio&&!zones.some(zone=>zone.address===radioZone);
  if(canUseRadioZone)zones.push({address:radioZone,name:'DEMO IWAVE PIR',type:'Intruder',areas:['1'],omitEnabled:true,wireless:true,findrRiscoDemo:true});
  const nodes={...model.nodes};
  function adapt(id,fields){const raw=nodes[id]||model.rawById.get(id);if(raw)nodes[id]={choices:[],children:[],...raw,...fields};}
  for(const id of ['r-u-ip','r-s-ip'])adapt(id,{ipFitted:inv.ip});
  const radioNote='FINDR demonstration of the last received reading, not a live RF or battery test. RISCO installer G, p. 223.';
  const noRadio={label:'Wireless detector',value:inv.receiver?'No demo radio detector fitted':'No demo receiver fitted'};
  adapt('r-s-diag-wireless',{mode:'menu',children:['r-s-diag-wireless-1142','r-s-diag-wireless-1143'],evidenceNote:'Demo wireless diagnostics; choose a report using the arrow keys and OK.'});
  for(const suffix of ['1142','1143']){
    const signal=suffix==='1142',rows=[];
    if(canUseRadioZone)rows.push({device:'09',label:'Zone 09 · iWAVE',value:signal?'Last demo signal above threshold':'Last demo battery test: OK'});
    if(inv.radioKeypad)rows.push({device:'panda',label:'Panda keypad',value:signal?'Signal 6 > 4':'Battery OK'});
    adapt('r-s-diag-wireless-'+suffix,{mode:'status',statusRows:rows.length?rows:[noRadio],keypadNote:true,evidenceNote:radioNote});
  }
  adapt('r-s-diag-keypad',{mode:'status',keypadNote:true,statusRows:[
    {label:'Keypad 01 · RP432KP',value:'Wired LCD · demo unit'},
    ...(inv.keypad?[{label:'Keypad 02 · RP432KPP',value:'Wired LCD · demo unit'}]:[]),
  ],evidenceNote:'RISCO installer G, p. 223. This report models the wired RP432 LCD inventory only. Indicator timing and version are examples. The Panda is a separate radio accessory.'});
  adapt('r-s-resistance',{recordIds:zones.filter(zone=>!zone.wireless).map(zone=>zone.address)});
  const reachable=[...new Set([...model.reachable,'r-s-diag-wireless-1142','r-s-diag-wireless-1143'].filter(id=>nodes[id]))];
  return {...model,nodes,reachable,config:{...model.config,riscoDevices:inv},profile:{...model.profile,zones}};
}
