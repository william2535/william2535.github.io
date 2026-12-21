// Fictional M800 bench: manufacturer's Installation Instructions pp9,15–16,
// Engineering 496966 I5 pp25,108–109 and Manager 11821957 pp54–55.
export const MENVIER_DEMO_PROFILE='menvier-mseries';
export const menvierRows=Object.freeze([
  ['keypad','MKP3 wired keypad','Additional LCD keypad · network 1'],
  ['wired','Wired PIR','Demo control-unit zone 0005'],
  ['receiver','MRNode radio receiver','Demo network 2 · device 02'],
  ['radio','Wireless PIR','Demo MRNode zone 2021'],
]);
export function menvierInventory(saved){
  const receiver=saved?.receiver===true;
  return {keypad:saved?.keypad===true,wired:saved?.wired===true,receiver,radio:receiver&&saved?.radio===true};
}
export function menvierBlocked(inv,id){
  return (id==='radio'&&!inv.receiver)||(id==='receiver'&&inv.radio);
}
export function menvierChange(old,id,add){
  const inv=menvierInventory(old);
  return Object.hasOwn(inv,id)&&typeof add==='boolean'&&!menvierBlocked(inv,id)?menvierInventory({...inv,[id]:add}):inv;
}
export function menvierDemoModel(model,saved){
  const inv=menvierInventory(saved),zones=model.profile.zones.filter(z=>!z.findrMenvierDemo);
  for(const [kind,address,name] of [['wired','0005','DEMO WIRED PIR'],['radio','2021','DEMO WIRELESS PIR']]){
    if(inv[kind]&&!zones.some(z=>z.address===address))
      zones.push({address,name,type:'Normal Alm',omitEnabled:true,wireless:kind==='radio',findrMenvierDemo:true});
  }
  const records={...model.config.records};
  records.equipment=(records.equipment||[]).filter(r=>!['103','202'].includes(r.id));
  if(inv.keypad)records.equipment.push({id:'103',label:'MKP3 demo keypad'});
  if(inv.receiver)records.equipment.push({id:'202',label:'MRNode demo receiver'});
  const nodes={...model.nodes},confirm=nodes['m-e2.7.3.3'],network=nodes['m-e2.7.3.5'],resistance=nodes['m-e2.7.3.4'];
  if(confirm)nodes[confirm.id]={...confirm,statusRows:[
    {label:'Keypads',value:(inv.keypad?'3':'2')+' fitted (demo)'},
    {label:'Nodes',value:(inv.receiver?'2':'1')+' fitted (demo)'},
  ],evidenceNote:'Fitted equipment in the fictional M800; not a discovery or confirmation procedure.'};
  if(network)nodes[network.id]={...network,statusRows:[
    ...(network.statusRows||[]).filter(r=>!['1,03 MKP3','2,02 MRNode'].includes(r.label)),
    ...(inv.keypad?[{label:'1,03 MKP3',value:'Fitted · demo'}]:[]),
    ...(inv.receiver?[{label:'2,02 MRNode',value:inv.radio?'RF zone 2021':'No demo RF zone'}]:[]),
  ].sort((a,b)=>a.label.localeCompare(b.label)),evidenceNote:'Fictional network inventory. The optional equipment rows show what is fitted, not measured voltage or radio levels.'};
  if(resistance)nodes[resistance.id]={...resistance,evidenceNote:'Scroll the fitted inputs. Wired readings are fictional; radio detectors have no wired resistance.'};
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records}};
}
