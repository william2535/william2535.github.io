import {extraKeypad,extraReceiver} from './emulator-galaxy-extra.mjs?findr_release=0.47.101';
// FINDR's fictional GD-48 installation. The switches below change demo fixtures,
// not Honeywell enrolment. Mk7 uses the bus; RF RIO serves radio zones.
export const GALAXY_DEMO_PROFILE = 'galaxy-dimension';
export const GALAXY_DEMO_DEVICES = Object.freeze({
  keypad: Object.freeze({id:'3',label:'Mk7 wired keypad'}),
  radio: Object.freeze({address:'1021',name:'DEMO RF PIR',type:'Intruder',omitEnabled:true,wireless:true}),
});
export function galaxyDemoInventory(value) {
  const receiver = value?.receiver === true;
  return {receiver,keypad:value?.keypad === true,radio:receiver && value?.radio === true};
}
export function canEditGalaxyDemo(state,guide=false) {
  return Boolean(state && !guide && !state.loggedOut && state.trail?.length===1 && state.trail[0].id==='@'+state.rootId && !state.digits && !state.pendingChoice && !state.pendingJump?.length && !state.armed && !state.alarm && !state.walk?.running && !state.testFlow && !state.editor && !state.confirm);
}
export function changeGalaxyDemoInventory(previous,device,add) {
  const old = galaxyDemoInventory(previous);
  if (typeof add !== 'boolean' || !Object.hasOwn(old,device) || (device === 'radio' && !old.receiver) || (device === 'receiver' && !add && old.radio)) return old;
  return galaxyDemoInventory({...old,[device]:add});
}
export function galaxyDemoModel(model, saved) {
  const inv = galaxyDemoInventory(saved), {radio,keypad} = GALAXY_DEMO_DEVICES;
  const zones = model.profile.zones.filter(z=>z.address!==radio.address);
  if (inv.radio) zones.push({...radio});
  const records={...model.config.records};
  if (inv.keypad) records.keypad=[...(records.keypad||['1','2'].map(id=>({id,label:'Keypad '+id}))).filter(r=>r.id!==keypad.id),keypad];
  else if(records.keypad?.some(r=>r.id===keypad.id)) records.keypad=records.keypad.filter(r=>r.id!==keypad.id);
  const nodes={...model.nodes}, system=nodes['galaxy-23'];
  for(const [id,enabled,row] of [['galaxy-61.1.2',inv.keypad,extraKeypad],['galaxy-61.1.3',inv.receiver,extraReceiver]]){
    const report=nodes[id];
    if(!report?.statusRows)continue;
    const rows=report.statusRows.filter(r=>r.label!==row.label);
    if(enabled)rows.push(row);
    nodes[id]={...report,statusRows:rows};
  }
  // The documented System view scrolls through fitted RIO/keypad counts.
  const counts={
    'RIOs fitted':inv.receiver?'2 demo RIOs':'1 demo RIO',
    'Keypads fitted':inv.keypad?'3 demo keypads':'2 demo keypads',
  };
  if(system?.statusRows)nodes[system.id]={...system,statusRows:system.statusRows.map(row=>Object.hasOwn(counts,row.label)?{...row,value:counts[row.label]}:row)};
  for(const id of ['galaxy-23.field4','galaxy-23.field6']) {
    const node=nodes[id];
    if(node&&Object.hasOwn(counts,node.label))nodes[id]={...node,displayLines:[node.label,counts[node.label]]};
  }
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
