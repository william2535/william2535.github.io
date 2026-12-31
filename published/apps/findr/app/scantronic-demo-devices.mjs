// Main-emulator-only bench based on Eaton Config Guide Issue 1 (6.0.xx),
// pp.18, 37, 42–43 and 116–118. No RF enrolment, codes, or live commands.
export const SCANTRONIC_DEMO_PROFILE='scantronic-ion';
const RF_ZONE='010';
export const scantronicRows=Object.freeze([
  ['keypad','KEY-KP01 wired keypad','Additional LCD keypad · wired bus'],
  ['radioKeypad','i-RK01 wireless keypad','One-way radio · no display'],
  ['radioArming','KEY-RAS wireless keypad','Radio arming station · no LCD'],
  ['battery2','Second monitored battery','EXP-PSU 2 · enabled with a low sample reading'],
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
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records,ionDevices:inv}};
}

// 13368866 pp108–113, 139. One wired ten-zone unit and one EXP-PSU.
// Each has one editable wired input. All other inputs are unused.
const wired='i-test-expanders-radio-wired-expander',psu='i-test-expanders-exp-psu';
const strength='i-test-signal-strengths-';
const samples={
  [wired+'-spare-zones']:['W1 spare zones','002'],
  [wired+'-12v-input-voltage']:['W1 bus input','13.2 V'],
  [wired+'-load-current']:['W1 AUX load','124 mA'],
  [psu+'-spare-zones']:['E2 spare zones','003'],
  [psu+'-system-voltage']:['E2 system','13.6 V'],
  [psu+'-aux-1-voltage']:['E2 AUX 1','13.4 V'],
  [psu+'-aux-2-voltage']:['E2 AUX 2','13.3 V'],
  [psu+'-comms-o-p-voltage']:['E2 Comms O/P','13.3 V'],
  [psu+'-bus-voltage']:['E2 bus out','13.2 V'],
  [psu+'-load-current']:['E2 total load','418 mA'],
  [psu+'-mains-condition']:['E2 mains','Healthy'],
  [psu+'-battery-1-status']:['E2 battery 1','Healthy'],
  [psu+'-battery-2-status']:['E2 battery 2','Low','battery2'],
  'i-test-psu-current-panel':['Panel PSU','561 mA'],
  'i-test-psu-current-external-psu':['External PSU 2','418 mA'],
  [strength+'detectors']:['Detector','7 (4)','radio'],
  [strength+'radio-keypads-i-rk01']:['i-RK01','6 (3)','radioKeypad'],
  [strength+'radio-keypads-key-ras']:['KEY-RAS','5 (2)','radioArming'],
};
export const ionReportIds=Object.freeze(Object.keys(samples));
export function configureIonReports(put,records){
  records.module=[{id:'1',label:'Wired expander 1'},{id:'2',label:'EXP-PSU 2'}];
  put(wired,{selectorRecordIds:['1']});put(psu,{selectorRecordIds:['2']});
  for(const id of ionReportIds){
    const radio=id.startsWith(strength);
    put(id,{mode:'status',ionSample:true,keypadNote:true,
      sourceRefs:radio?[110,111].map(pdfPage=>({sourceId:'cfg6',pdfPage,printedPage:String(pdfPage)})):[],
      evidenceNote:radio?'Latest received signal with minimum in brackets. Add the matching training device first. All readings are fictional.':
        'Sample i-on40H+ readings. Expander 1 is wired and expander 2 is an EXP-PSU. Each has ten inputs. Fit the second monitored demo battery to see its sample state.'});
  }
  put('i-test-zone-resistances',{recordIds:['001','002','003']});
  for(const part of ['system','partitions','expanders','zones'])put('i-walk-'+part,{ionWalk:true,keypadNote:true});
}
function walkList(state){
  return state.walk.view?state.walk.allowed.filter(id=>!state.walk.hits.includes(id)):state.walk.allowed;
}
export function ionSampleKey(state,node,f,key){
  if(node.id===strength+'detectors'&&['left','right'].includes(key)){
    f.number=!f.number;return true;
  }
  if(node.ionWalk&&node.selectedOnly&&!state.walk.running&&key==='right'&&state.zoneTypes[state.records.zone[f.cursor]?.id]==='Not Used'){
    state.feedback='This demo input is not in use.';return true;
  }
  if(!node.ionWalk||!state.walk.running)return false;
  if(key==='area'){state.walk.view=state.walk.view?0:1;f.row=0;}
  else if(key==='left'||key==='right')f.number=!f.number;
  else if(key==='next'||key==='previous'){
    const count=walkList(state).length;
    f.row=count?((f.row||0)+(key==='next'?1:count-1))%count:0;
  }else return false;
  return true;
}
export function ionSampleZone({state,address,status,previous,old}){
  if(!state.walk.running||!state.walk.allowed.includes(address)||status===old)return;
  const f=state.trail.at(-1);
  if(!f.id.startsWith('i-walk-'))return;
  if(status==='tamper')(f.tampered??={})[address]=true;
  if(status==='active'||status==='tamper'){
    const hit=walkList(state).indexOf(address);
    f.row=hit<0?0:hit;
  }
  const tone=state.values['i-walk-chime|system||']||'Once';
  if(status==='active'&&(tone==='On'||(tone==='Once'&&!previous.walk.hits.includes(address)))){
    state.chimeCount=1;state.feedback+=' · Chime';
  }
}
export function ionSampleScreen(model,state,node,f){
  if(node.ionSample){
    const [title,value,required]=samples[node.id];
    if(required&&!model.config.ionDevices?.[required]){
      const battery=required==='battery2';
      return {lines:[title,battery?'Not enabled':'Not fitted'],note:battery?'Fit the second monitored demo battery.':'Add the matching radio device on the demo bench.'};
    }
    if(node.id===strength+'detectors')return {lines:['Signal '+value,f.number?'Zone 010':state.zoneNames['010']],note:'Latest (minimum) · ◀ / ▶ name or number'};
    const spare=node.id.endsWith('-spare-zones');
    return {lines:[title,spare?(state.zoneTypes[value]==='Not Used'?'10':'9')+' of 10 unused':value],
      note:spare?'Zone '+value+' is the only editable input on this expander.':node.id.startsWith(strength)?'Latest (minimum) · ✕ returns':'Demo reading · ✕ returns'};
  }
  if(!node.ionWalk||!state.walk.running)return;
  const rows=walkList(state),id=rows[(f.row||0)%rows.length],left=state.walk.allowed.length-state.walk.hits.length;
  const flags=(state.walk.hits.includes(id)?'A':'')+(f.tampered?.[id]?'T':'');
  return {lines:[left+(state.walk.view?' untested':' left to test'),id?(f.number?'Zone '+id:state.zoneNames[id])+(flags?' '+flags:''):'All tested'],
    note:'▲ / ▼ browse · ◀ / ▶ name or number · ≡ remaining · ✓ finish'};
}
