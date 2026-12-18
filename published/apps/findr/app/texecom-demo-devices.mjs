// Synthetic Premier Elite 48 bench: INS176-9 plus a documented compatible
// Ricochet add-on, not a claim about every panel's installed firmware.
export const TEXECOM_DEMO_PROFILE='texecom-premier-elite';
export const texecomRows=Object.freeze([
  ['keypad','LCDLP wired keypad','Keypad address 3 · panel bus'],
  ['receiver','32XP-W expander','Demo firmware 3.1.x or later'],
  ['radio','Wireless PIR','Ricochet · demo zone 009'],
  ['radioKeypad','LCDLP-W wireless keypad','Keypad address 4 · reserves Ricochet zone 010'],
]);
export function texecomDemoInventory(value) {
  const receiver=value?.receiver===true;
  return {receiver,keypad:value?.keypad===true,radio:receiver&&value?.radio===true,radioKeypad:receiver&&value?.radioKeypad===true};
}
export function missingTexecomDependency(inventory,device){
  return ((device==='radio'||device==='radioKeypad')&&!inventory.receiver)||(device==='receiver'&&(inventory.radio||inventory.radioKeypad));
}
export function changeTexecomDemoInventory(previous,device,add) {
  const old=texecomDemoInventory(previous);
  if(typeof add!=='boolean'||!Object.hasOwn(old,device)||missingTexecomDependency(old,device))return old;
  return texecomDemoInventory({...old,[device]:add});
}
export function texecomDemoModel(model,saved) {
  const inv=texecomDemoInventory(saved), zones=model.profile.zones.filter(z=>z.address!=='009');
  if(inv.radio)zones.push({address:'009',name:'DEMO WIRELESS PIR',type:'Guard',areas:['A'],omitEnabled:true,wireless:true});
  const records={...model.config.records};
  const keypads=(records.keypad||['1','2'].map(id=>({id,label:'Keypad '+id}))).filter(r=>!['3','4'].includes(r.id));
  if(inv.keypad)keypads.push({id:'3',label:'LCDLP wired keypad'});
  if(inv.radioKeypad)keypads.push({id:'4',label:'LCDLP-W wireless keypad'});
  records.keypad=keypads;
  const nodes={...model.nodes}, id='util-confirm-1', node=nodes[id];
  if(node){
    const pad='12'+(inv.keypad?'3':'.')+(inv.radioKeypad?'4':'.')+'....';
    nodes[id]={...node,mode:'status',displayLines:['Net RKP>'+pad,'1 Exp>'+(inv.receiver?'1.......':'........')],
      evidenceNote:'Read-only snapshot of Network 1 in this fictional bench. This does not perform device confirmation or reproduce missing-device or fault-clearing procedures.'};
  }
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
