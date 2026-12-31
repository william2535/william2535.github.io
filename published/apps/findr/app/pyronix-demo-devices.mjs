// FINDR's Enforcer V11.40f-compatible fictional bench. SAP102028847-02
// pp9,13–14,21,36; Pyronix UK/ROI catalogue and LCDRKP-WE datasheet.
export const PYRONIX_DEMO_PROFILE='pyronix-enforcer';
const RF_ZONE='05';
export const pyronixRows=Object.freeze([
  ['keypad','EURO-LCDPZ wired keypad','Additional bus keypad · demo address 3'],
  ['radio','KX10DP-WE wireless PIR','Onboard radio · demo input 05'],
  ['led','LEDRKP-WE wireless keypad','Radio arming station · demo allocation 2'],
  ['lcd','LCDRKP-WE wireless keypad','Radio LCD · demo allocation 3 · V11.40f'],
  ['single','Single-frequency demo contact','Input 06 · changes SF/DF diagnostics'],
]);
export function pyronixInventory(saved){
  return Object.fromEntries(pyronixRows.map(([key])=>[key,saved?.[key]===true]));
}
export function pyronixChange(previous,key,add){
  const inv=pyronixInventory(previous);
  if(typeof add==='boolean'&&Object.hasOwn(inv,key))inv[key]=add;
  return inv;
}
export function pyronixDemoModel(model,saved){
  const inv=pyronixInventory(saved),zones=model.profile.zones.filter(z=>!z.findrPyDemo);
  if(inv.radio&&!zones.some(z=>z.address===RF_ZONE))
    zones.push({address:RF_ZONE,name:'DEMO KX10DP-WE',type:'Intruder',areas:['A'],omitEnabled:true,wireless:true,findrPyDemo:true});
  if(inv.single)zones.push({address:'06',name:'SF CONTACT',type:'Intruder',areas:['A'],omitEnabled:true,wireless:true,findrPyDemo:true,singleFrequency:true});
  zones.sort((a,b)=>Number(a.address)-Number(b.address));
  const records={...model.config.records};
  // This profile carries an explicit record list which takes precedence over profile.zones.
  records.zone=zones.map(z=>({id:z.address,label:z.name}));
  records.keypad=(records.keypad||[]).filter(r=>r.id!=='3');
  records.station=(records.station||[]).filter(r=>!['2','3'].includes(r.id));
  if(inv.keypad)records.keypad.push({id:'3',label:'EURO-LCDPZ wired demo'});
  if(inv.led)records.station.push({id:'2',label:'LEDRKP-WE demo'});
  if(inv.lcd)records.station.push({id:'3',label:'LCDRKP-WE demo'});
  const nodes={...model.nodes};
  for(const id of ['py-diag-wireless-inputs','py-diag-input-signal','py-diag-input-battery','py-wireless-inputs-learn','py-wireless-inputs-delete-one']){
    const n=nodes[id];if(n){
      const allowed=['01','02','03','04',...(inv.radio?[RF_ZONE]:[]),...(inv.single?['06']:[])];
      nodes[id]={...n,recordIds:allowed,selectorRecordIds:allowed};
    }
  }
  // Keep the normal diagnostic selectors. The demo records are identifiable
  // before selection; any shown diagnostic reading remains an existing fixture.
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
