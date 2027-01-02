// Commissioning data lives on the installation, separate from the volatile
// sessions. These limits are for the training meshes and menus.
export const addressable=o=>o?.type==='smoke'||o?.type==='mcp';
export const zoneCount=kit=>!kit.loop?8:['xfp16','gent-nano'].includes(kit.id)?16:32;
export const addressLimit=126;
export const zoneNumber=o=>Number(o?.zone)||1;
export const cleanText=s=>String(s??'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,32);
// XP95 uses an independently addressed sounder beacon base. In S-Quad
// and SenTRI the sounder and strobe are part of the multi-sensor head.
export const beaconModel=kit=>!kit.loop?null:kit.sen?'SEN-770-ST':kit.gent?'S4-711-ST-VO':'45681-330';
export const dualSensor=o=>!!o?.beacon&&o.beacon!=='45681-330';
export const addresses=o=>o.beacon==='45681-330'?[+o.address,+o.beaconAddress]:[+o.address];
export const deviceKind=o=>dualSensor(o)?o.beacon:o.type==='mcp'?'Call point':o.sensor==='heat'?'Heat':'Smoke';
export function nextAddress(objects){
 const used=new Set(objects.filter(addressable).flatMap(addresses));
 let n=1;
 while(used.has(n))n++;
 return n;
}
function snapshot(o){
 return {id:o.id,address:Number(o.address),type:o.type,sensor:o.sensor||'',zone:zoneNumber(o),label:cleanText(o.label),
  ...(o.beacon?{beacon:o.beacon,beaconAddress:o.beaconAddress}:{})};
}
const same=(a,b)=>a.id===b.id&&+a.address===+b.address;
export function compareLoop(panel,fields){
 const known=panel.learned||[];
 const missing=known.filter(a=>!fields.some(b=>same(a,b)));
 const added=fields.filter(a=>!known.some(b=>same(a,b)));
 const changed=fields.filter(a=>known.some(b=>same(a,b)&&(deviceKind(a)!==deviceKind(b)||a.beacon!==b.beacon||a.beaconAddress!==b.beaconAddress)));
 return {missing,added,changed};
}
// A newly added or changed point needs learning. Other healthy points
// continue reporting independently on a previously commissioned loop.
export function supervisedLoop(panel,fields,ok,fitted,fault){
 const connected=ok&&fitted.length===fields.length;
 const testable=ok?fitted:[];
 const result={id:panel.id,zone:'Loop 1',devices:fields.map(o=>o.id),connected,ok:connected,testable};
 if(!Array.isArray(panel.learned))return result;
 const {added,changed,missing}=compareLoop(panel,fields);
 const deny=new Set();
 for(const o of [...added,...changed]){
  const change=changed.includes(o);
  fault(o.id,result.zone,change?'changed':'new','Address '+o.address+(change?' · Device type changed':' · New device')+' · Auto-learn required');
  deny.add(o.id);
 }
 for(const o of missing){
  fault(panel.id,result.zone,'lost','Address '+o.address+' · '+(o.label||deviceKind(o))+' missing',{deviceId:o.id,address:o.address});
 }
 return {...result,ok:connected&&!deny.size&&!missing.length,testable:testable.filter(id=>!deny.has(id))};
}

// Both the board sheet and the fascia's native Save use this transaction.
// Circuit comes from the physical trace, never from the editor.
export function programBoard(board,panelId,patch,circuit,allowed){
 const panel=board.objects.find(o=>o.id===panelId&&o.type==='panel');
 if(!panel||circuit&&circuit.id!==panelId)throw Error('Select a panel on the board.');
 const zones=new Set(allowed.map(String));
 const names={...panel.zoneNames};
 for(const [z,value] of Object.entries(patch.zoneNames||{})){
  if(!zones.has(z))throw Error('Choose a zone available on this panel.');
  if(value==null)delete names[z];
  else names[z]=cleanText(value);
 }
 const edits=new Map((patch.devices||[]).map(p=>[p.id,p]));
 const ids=circuit?.devices||[];
 if([...edits.keys()].some(id=>!ids.includes(id)))throw Error('Check which panel this device belongs to.');
 const fields=ids.map(id=>{
  const old=board.objects.find(o=>o.id===id),p=edits.get(id);
  if(!addressable(old))throw Error('Check the loop devices.');
  if(!p)return old;
  const zone=Number(p.zone??zoneNumber(old)),address=Number(p.address??old.address);
  if(!zones.has(String(zone)))throw Error('Choose a zone available on this panel.');
  if(!Number.isInteger(address)||address<1||address>addressLimit)throw Error('Use addresses 1–'+addressLimit+'.');
  return {...old,zone,address,label:cleanText(p.label??old.label)};
 });
 const seen=new Set();
 if(patch.learn||edits.size)for(const o of fields)for(const address of addresses(o)){
  if(!Number.isInteger(address)||address<1||address>addressLimit)throw Error('Use addresses 1–'+addressLimit+'.');
  if(seen.has(address))throw Error('Address '+address+' is used twice. Choose another address.');
  seen.add(address);
 }
 const updated={...panel,zoneNames:names};
 if(patch.inputConfig||panel.inputConfig){
  const config={...panel.inputConfig};
  for(const [z,value] of Object.entries(patch.inputConfig||{})){
   if(!zones.has(z))throw Error('Choose a wired input on this panel.');
   config[z]={type:cleanText(value.type),omitEnabled:!!value.omitEnabled,areas:value.areas.map(cleanText)};
  }
  for(const [z,name] of Object.entries(patch.zoneNames||{}))if(name==null)delete config[z];
  updated.inputConfig=config;
 }
 if(patch.learn){
  if(!fields.length||!circuit.connected||fields.some(o=>o.head===false))throw Error('Check the loop return, heads and addresses before learning.');
  updated.learned=fields.map(snapshot);
 }else if(Array.isArray(panel.learned)){
  updated.learned=panel.learned.map(old=>{
   const point=fields.find(o=>same(o,old));
   return point?{...old,label:cleanText(point.label),zone:zoneNumber(point)}:old;
  });
 }
 const replacements=new Map([updated,...fields].map(o=>[o.id,o]));
 return {...board,objects:board.objects.map(o=>replacements.get(o.id)||o)};
}
