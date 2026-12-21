// Orisec CP-50 fictional hybrid bench. INS008 (2018): model/accessories,
// wireless zone type, Wireless Status and Setup Wireless Zones. Hardware
// enrolment, real identifiers and readings are intentionally not reproduced.
export const ORISEC_DEMO_PROFILE='orisec-cp';
export const orisecRows=Object.freeze([
  ['keypad','MK-700 wired keypad','Additional keypad · panel bus'],
  ['receiver','W-XP wireless expander','Adds the radio link to this demo'],
  ['radio','Wireless PIR','Fictional radio zone 11'],
  ['radioKeypad','W-RK-700 wireless keypad','Fictional accessory slot 50 · not a detector'],
]);
export function orisecDemoInventory(value){
  const receiver=value?.receiver===true;
  return {keypad:value?.keypad===true,receiver,radio:receiver&&value?.radio===true,radioKeypad:receiver&&value?.radioKeypad===true};
}
export function orisecBlocked(inv,id){
  return ((id==='radio'||id==='radioKeypad')&&!inv.receiver)||(id==='receiver'&&(inv.radio||inv.radioKeypad));
}
export function changeOrisecDemoInventory(previous,id,add){
  const inv=orisecDemoInventory(previous);
  return Object.hasOwn(inv,id)&&typeof add==='boolean'&&!orisecBlocked(inv,id)?orisecDemoInventory({...inv,[id]:add}):inv;
}
export function orisecDemoModel(model,saved){
  const inv=orisecDemoInventory(saved),zones=model.profile.zones.filter(z=>!z.findrOrisecDemo);
  if(inv.radio&&!zones.some(z=>z.address==='11'))
    zones.push({address:'11',name:'DEMO WIRELESS PIR',type:'Intruder',areas:['1'],omitEnabled:true,wireless:true,findrOrisecDemo:true});
  const records={...model.config.records};
  records.keypad=[{id:'1',label:'MK-700 main demo'},{id:'2',label:'Wired keypad 2'},...(inv.keypad?[{id:'3',label:'MK-700 extra demo'}]:[])];
  records.module=[{id:'1',label:'Wired expander 1'},{id:'2',label:'Demo module 2'},...(inv.receiver?[{id:'3',label:'W-XP demo expander'}]:[])];
  const nodes={...model.nodes};
  const status=nodes['tests-wireless-status'];
  if(status){
    nodes[status.id]={...status,statusRows:[
      ...(inv.radio?[
        {label:'Zone 11',value:'Demo wireless PIR'},
        {label:'Battery voltage',value:'2.9 V · demo'},
        {label:'Temperature',value:'21 °C · demo'},
        {label:'Signal strength',value:'Good · demo'},
        {label:'Time since last poll',value:'48 s · demo'},
      ]:[]),
      ...(inv.radioKeypad?[{label:'Accessory slot 50',value:'W-RK-700 demo'}]:[]),
      ...(!inv.radio&&!inv.radioKeypad?[{label:'Wireless Status',value:inv.receiver?'No radio devices fitted':'No radio expander fitted'}]:[]),
    ],evidenceNote:'Inventory from this fictional CP-50. Values are fixed examples from the demo. No live measurements or battery percentages.'};
  }
  const about=nodes.about;
  if(about?.statusRows){
    const counts={'Connected keypads':String(2+Number(inv.keypad)+Number(inv.radioKeypad)),'Zone expanders':String(1+Number(inv.receiver)),'Zones in use':zones.length+' demo inputs'};
    nodes.about={...about,statusRows:about.statusRows.map(r=>Object.hasOwn(counts,r.label)?{...r,value:counts[r.label]}:r)};
  }
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
