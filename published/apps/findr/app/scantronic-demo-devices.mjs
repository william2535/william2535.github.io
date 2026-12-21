// Main-emulator-only bench based on Eaton Config Guide Issue 1 (6.0.xx),
// pp.18, 37, 42–43 and 116–118. No RF enrolment, codes, or live commands.
export const SCANTRONIC_DEMO_PROFILE='scantronic-ion';
const RF_ZONE='010';
export const scantronicRows=Object.freeze([
  ['keypad','KEY-KP01 wired keypad','Additional LCD keypad · wired bus'],
  ['radioKeypad','i-RK01 wireless keypad','One-way radio · no display'],
  ['radioArming','KEY-RAS wireless keypad','Radio arming station · no LCD'],
  ['radio','Wireless PIR','Built-in panel radio · demo zone 010'],
]);
export function scantronicDemoInventory(value){
  return Object.fromEntries(scantronicRows.map(([id])=>[id,value?.[id]===true]));
}
export function changeScantronicDemoInventory(previous,device,add){
  const inventory=scantronicDemoInventory(previous);
  if(typeof add==='boolean'&&Object.hasOwn(inventory,device))inventory[device]=add;
  return inventory;
}
export function scantronicDemoModel(model,saved){
  const inv=scantronicDemoInventory(saved),zones=model.profile.zones.filter(z=>!(z.address===RF_ZONE&&z.findrScanDemo));
  if(inv.radio&&!zones.some(z=>z.address===RF_ZONE))
    zones.push({address:RF_ZONE,name:'DEMO WIRELESS PIR',type:'Normal Alarm',omitEnabled:true,wireless:true,findrScanDemo:true});
  const records={...model.config.records,keypad:[
    {id:'1',label:'KEY-KP01 (main demo)'},
    {id:'2',label:'Bus keypad 2'},
    ...(inv.keypad?[{id:'3',label:'KEY-KP01 (extra demo)'}]:[]),
    ...(inv.radioKeypad?[{id:'r1',label:'i-RK01 (radio demo)'}]:[]),
    ...(inv.radioArming?[{id:'r2',label:'KEY-RAS (radio demo)'}]:[]),
  ]};
  const nodes={...model.nodes};
  for(const [suffix,outputs] of [
    ['key-ras',inv.radioArming?['KEY-RAS']:[]],
    ['wired-keypads',records.keypad.filter(r=>!r.id.startsWith('r')).map(r=>'Keypad '+r.id)],
  ]){
    const id='i-test-sirens-sounders-'+suffix;
    if(nodes[id])nodes[id]={...nodes[id],outputs,outputGroups:outputs.length?[outputs]:[]};
  }
  for(const id of ['i-about-keypads','u-about-keypads'])if(nodes[id]){
    nodes[id]={...nodes[id],mode:'status',statusRows:records.keypad.filter(r=>!r.id.startsWith('r')).map(r=>({
      label:r.id+' '+r.label,value:'Demo · no firmware read',
    })), evidenceNote:'Browse the fictional bus LCD keypads. Exact firmware values and firmware retrieval are not simulated.'};
  }
  const membership=nodes['i-walk-expanders']?.walkMembers||{};
  for(const id of ['i-about-zone-mapping-zone-numbers','i-about-zone-mapping-zone-addresses'])if(nodes[id]){
    const addressesFirst=id.endsWith('addresses');
    nodes[id]={...nodes[id],mode:'status',statusRows:zones.map(z=>{
      const expander=Object.keys(membership).find(id=>membership[id].includes(z.address));
      const address=expander?'Demo expander '+expander:'PAN<'+z.address.slice(-2)+(z.wireless?' R':' W');
      return {label:addressesFirst?address+' · Z'+z.address:'Z'+z.address+' · '+address,value:z.name,zoneId:z.address};
    }),evidenceNote:'Illustrative Zone Mapping for the fictional i-on40H+ bench: on-board radio (R) and wired (W) zones are distinguished. Names are the demo defaults.'};
  }
  for(const [prefix,ids] of [['i-wired-keypads-edit-keypad-keypad-kn-nn',['1','2',...(inv.keypad?['3']:[])]],
    ['i-devices-radio-keypads-i-rk01-edit-keypads-radio-kpd-nn',inv.radioKeypad?['r1']:[]],
    ['i-devices-radio-keypads-key-ras-edit-keypads-radio-kpd-nn',inv.radioArming?['r2']:[]],
    ['i-devices-radio-keypads-key-rkpz-edit-keypad-keypad-kn-nn',[]]]){
    if(nodes[prefix])nodes[prefix]={...nodes[prefix],selectorRecordIds:ids};
  }
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
