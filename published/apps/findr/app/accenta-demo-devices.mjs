// Accenta G4 LCD bench. Honeywell IE1-0040 Rev 1.1 pp1,5–6:
// hard-wired zone circuits and remote LCD keypads are separate.
// These fixtures never add panel zones or enrol individually addressed devices.
export const ACCENTA_DEMO_PROFILE='ade-accenta-optima';
export const accentaRows=Object.freeze([
  ['keypad','8EP417A wired LCD keypad','Additional remote keypad · no detector zone'],
  ['pir','Wired PIR','Zone 6 · Landing demo input'],
  ['contact','Wired door contact','Zone 7 · Back Door demo input'],
]);
export const accentaZoneByDevice=Object.freeze({pir:'6',contact:'7'});
export function accentaInventory(saved){
  return Object.fromEntries(accentaRows.map(([key])=>[key,saved?.[key]===true]));
}
export function accentaChange(previous,key,add){
  const inv=accentaInventory(previous);
  if(typeof add==='boolean'&&Object.hasOwn(inv,key))inv[key]=add;
  return inv;
}
export function accentaDemoModel(model,saved){
  const inv=accentaInventory(saved),tags=Object.fromEntries(accentaRows.filter(([key])=>inv[key]&&accentaZoneByDevice[key]).map(([key,label])=>[accentaZoneByDevice[key],label]));
  const zones=model.profile.zones.map(z=>({...z,demoDeviceLabel:tags[z.address]||null}));
  const keypad=[{id:'main',label:'8EP417A main demo LCD'},...(inv.keypad?[{id:'extra',label:'8EP417A extra wired LCD'}]:[])];
  return {...model,profile:{...model.profile,zones},config:{...model.config,records:{...model.config.records,keypad}}};
}
