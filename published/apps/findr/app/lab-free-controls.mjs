import {zoneNumber} from './lab-program.mjs?findr_release=pair-6';
import {findItem,names} from './lab-free-board.mjs?findr_release=pair-12';
import {sounding} from './lab-sounder.mjs';
export {sounding};
import {checkPower} from './lab-free-power.mjs?findr_release=pair-13';
import {checkNetwork} from './lab-free-network.mjs?findr_release=pair-12';

export const bare=o=>o?.type==='smoke'&&o.head===false;
export const partName=o=>o.beacon?(bare(o)?'Sounder beacon base':o.sensor==='multi'?'Optical heat + strobe':(o.sensor==='heat'?'Heat':'Smoke')+' + beacon'):o.type==='sounder'?'Sounder':bare(o)?'Base':o.type==='smoke'&&o.sensor==='heat'?'Heat':names[o.type];
// Shallow red shell, slotted baffle and recessed horn match the mounted unit.
export const sounderIcon=`<svg class="pfbase" viewBox="0 0 64 64" aria-hidden="true">
 <defs>
  <linearGradient id="pf-sounder-shell" x2=".24" y2="1"><stop stop-color="#ff765d"/><stop offset=".32" stop-color="#e72b27"/><stop offset="1" stop-color="#8b0811"/></linearGradient>
  <radialGradient id="pf-sounder-cone"><stop stop-color="#3a0610"/><stop offset=".55" stop-color="#6e0d12"/><stop offset=".97" stop-color="#db281e"/><stop offset="1" stop-color="#ff5141"/></radialGradient>
 </defs>
 <ellipse cx="32" cy="36" rx="29" ry="26" fill="#710c12"/>
 <ellipse cx="32" cy="33" rx="29" ry="26" fill="#aa0e16"/>
 <g transform="translate(32 28) scale(1 .89)">
  <circle r="29" fill="url(#pf-sounder-shell)" stroke="#ff5643" stroke-width="1"/>
  <circle r="24" fill="#3e080c" stroke="#9d0c16" stroke-width="2"/>
  <g fill="none" stroke="#f23925" stroke-width="2.8">
   <circle r="19"/><circle r="13"/>
   <path d="M0 -24V24M-20.8 -12L20.8 12M-20.8 12L20.8 -12"/>
  </g>
  <circle r="10" fill="url(#pf-sounder-cone)"/>
  <circle r="4.8" fill="#420810"/>
  <path d="M-24 -10A26 26 0 0 1 12 -23" stroke="#ffb7a0" stroke-width="1.5" fill="none"/>
 </g>
</svg>`;
export const beaconIcon=`<svg class="pfbase" viewBox="0 0 64 64" aria-hidden="true">
 <defs><linearGradient id="pf-beacon-shell"><stop stop-color="#787e87"/><stop offset=".23" stop-color="#fbfcff"/><stop offset=".75" stop-color="#dfdfda"/><stop offset="1" stop-color="#93969b"/></linearGradient>
 <linearGradient id="pf-beacon-glass"><stop stop-color="#7b0b09"/><stop offset=".35" stop-color="#ff8173"/><stop offset=".6" stop-color="#ff3020"/><stop offset="1" stop-color="#810508"/></linearGradient></defs>
 <path d="M3 23h58v19c-3 18-55 18-58 0Z" fill="url(#pf-beacon-shell)"/>
 <path d="M3 28q29 24 58 0v7q-29 25-58 0Z" fill="url(#pf-beacon-glass)"/>
 <path d="M5 39q27 22 54 0" stroke="#777d83" stroke-width="3" stroke-dasharray="2 1.7"/>
 <ellipse cx="32" cy="23" rx="29" ry="14" fill="#f9f8f2"/><ellipse cx="32" cy="23" rx="23" ry="10" fill="#b5b6b4"/>
 <ellipse cx="32" cy="23" rx="10" ry="5" fill="#505356" stroke="#ebece6" stroke-width="3"/>
 <path d="M13 23h6m26 0h6M24 29h16" stroke="#92713d" stroke-width="3"/>
</svg>`;
export const baseIcon='<svg class="pfbase" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#dddeda" stroke="#848c91"/><circle cx="24" cy="24" r="17" fill="#8b9295" stroke="#fcfdfc" stroke-width="3"/><circle cx="24" cy="24" r="9" fill="#656c6f" stroke="#c2c8ca"/><path d="M12 26h9m6-4h9" stroke="#eff0ef" stroke-width="4" stroke-linecap="round"/>'+[32,137,226,314].map(a=>'<g transform="rotate('+a+' 24 24)"><rect x="17" y="3" width="14" height="7" rx="2" fill="#aaaeb0" stroke="#616872"/><path d="M19 6.5h4m-2-2v4m4-2h4m-2-2v4" stroke="#262b2e" stroke-width="1.7"/></g>').join('')+'</svg>';
export function inspect(board,kit,alarm,pins){
 const report=alarm||kit.loop?checkNetwork(board,kit,{alarm,pins}):checkPower(board,kit);
 const tests=report.zones.flatMap(z=>(z.testable??(z.ok?z.devices:[])).filter(id=>{
  const o=findItem(board,id);
  return o&&!bare(o)&&!['panel','box','keypad','sounder'].includes(o.type);
 }).map(id=>({id,zone:kit.loop?zoneNumber(findItem(board,id)):z.zone,panel:z.id})));
 return {...report,tests,booting:true,index:0,test:0,alarmId:null};
}
const escape=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const option=(value,text,active)=>'<option value="'+value+'"'+(active?' selected':'')+'>'+escape(text)+'</option>';
const part=o=>partName(o)+' '+o.id+(o.label?' · '+o.label:'');
function description(board,test){
 const name=findItem(board,test.panel)?.zoneNames?.[test.zone];
 return zoneName(test.zone)+(name?' · '+name:'');
}
const zoneName=z=>z?/^[0-9]+$/.test(z)?'Zone '+z:String(z):'Board';
export function powerPanel(p,board,alarm,button,tools){
 const {faults,tests,booting,index,alarmId}=p,issue=faults[index],tripped=p.coverTrip||tests.find(t=>t.id===alarmId);
 const manual=p.manualOutputs?.length>0;
 const opened=alarm?tests.filter(t=>findItem(board,t.id)?.contactOpen):[];
 const armed=p.armed?.size,walking=p.walking?.size;
 const live=armed||walking;
 const state=live&&board.objects.filter(o=>o.type==='panel').length>1?
  [armed&&armed+' set',walking&&walking+' in walk test'].filter(Boolean).join(' · '):
  armed?(p.delays?.values().next().value||'System set'):walking?'Walk test':'';
 const section=issue&&p.zones.find(z=>z.zone===issue.zone&&(z.id===issue.id||z.devices.includes(issue.id)));
 const faultText=section?description(board,{panel:section.id,zone:section.zone}):zoneName(issue?.zone);
 const status=booting?'Starting up…':tripped?(alarm?(p.coverTrip?'Tamper alarm':'Intruder alarm'):'Fire')+' · '+description(board,tripped):
  issue?faultText+(issue.code==='tamper'?' tamper':' fault'):live?state:opened.length?description(board,opened[0])+' · Contact open'+(opened.length>1?' (+'+(opened.length-1)+')':''):manual?'Sounders active':tests.length||p.outputs?.some(c=>c.ok&&c.devices.length)?'System normal':'Supply present';
 const mode=booting?'starting':tripped?'alarm':issue?'fault':'normal';
 const tag=booting?'Lamp test':tripped?(p.silenced?'Silenced':'Alarm latched'):issue?(index+1)+' of '+faults.length:manual?'Manual':tests.length?tests.length+' available':p.outputs?.length?'Outputs':'0 available';
 let html='<header><i></i><b>'+escape(status)+'</b><span>'+tag+'</span></header>';
 if(booting)return {mode,html:html+'<div class="pfboot"><i></i></div>'};
 if(tripped){
  const obj=findItem(board,tripped.id);
  const action=obj.tamper?button('refit-sensor','Refit cover','','pfgo'):
   p.operated?button('restore-call','Reset key','','pfgo'):button('locate','Show device');
  html+='<section><span>'+escape(part(obj))+' · '+escape(p.event||'Test activated')+'</span>'+action+'</section>';
  // A magnetic contact is restored by separating the magnet and then
  // bringing it back together. Keep the test tray available while its
  // alarm is latched so the learner can perform that physical restore
  // without dismissing the live keypad/panel state.
  if(obj?.type==='contact'&&tools)html+='<section class="pftesttools">'+
   button('stimulus','Test tool · '+escape(tools.label))+
   button('test','Test device','','pfgo')+
   button('sensor-cover','Remove cover')+'</section>';
 }else{
  if(issue){
   const obj=findItem(board,issue.id);
   html+='<p><b>Trainer</b> '+escape(issue.message)+'</p><section>';
   if(obj)html+=button('locate','Show '+partName(obj).toLowerCase());
   html+=issue.code==='tamper'?button('refit-sensor','Refit cover','','pfgo'):button('repair','Edit board');
   if(faults.length>1)html+=button('next-fault','Next fault');
   html+='</section>';
  }else if(!tests.length&&!p.outputs?.length)html+='<p>Panel on · No devices to test</p>';
  if(tests.length){
   html+='<section><select aria-label="Device to test">'+tests.map((t,i)=>{
    const obj=findItem(board,t.id);
    return option(i,description(board,t)+(p.zones.some(z=>z.zone==='Loop 1')?' · D'+obj.address:'')+' · '+part(obj)+(obj.type==='contact'?(obj.contactOpen?' · Open':' · Closed'):''),i===p.test);
   }).join('')+'</select>'+button('test','Test device','','pfgo')+'</section>';
   if(alarm&&tools)html+='<section class="pftesttools">'+
    button('stimulus','Test tool · '+escape(tools.label))+
    button('sensor-cover','Remove cover')+'</section>';
  }
 }
 if(p.outputs?.length){
  const ids=board.objects.filter(o=>o.type==='sounder'||o.beacon).map(o=>o.id);
  const active=ids.filter(id=>sounding(p,id)).length;
  const ready=p.outputs.filter(c=>c.ok).reduce((n,c)=>n+c.devices.length,0);
  if(ids.length)html+='<p>Sounders · '+(active?active+' of '+ids.length+' sounding':ready+' of '+ids.length+' connected')+'</p>';
 }
 html+='<section class="pcopen">'+(tripped||live?button('operate',alarm?'Use keypad':'Use panel'):button('program','Zones &amp; programming'))+
  button('controls',alarm?'Full keypad':'Full controls')+'</section>';
 return {mode,html};
}
export const eolTargets=b=>b.objects.filter(o=>['smoke','mcp','sounder'].includes(o.type));
// Use the screw IDs from the projected model. The two L2 screws share
// a rail on a base, while the call point and sounder have separate IN/OUT.
export function eolPart(board,device,kit){
 const base=device.type==='smoke',output=device.type==='sounder';
 const kind=output?'resistor':kit.activeEol?'active':'capacitor';
 const name=output?'EOL resistor':kit.activeEol?'LCMU':'Capacitor';
 const positive=base?['out','out2']:['out'],negative=base?['com','com2']:['com2'];
 const occupied=new Set();
 for(const run of board.runs){
  if(!run.stripped)continue;
  for(const [key,id] of Object.entries(run.ends)){
   if((key.startsWith('0:')?run.a:run.b).startsWith(device.id+':'))occupied.add(id);
  }
 }
 const pair=base?'L1 OUT and L2':'+ OUT and − OUT';
 function error(id,first){
  if(occupied.has(id))return 'Screw in use · Choose a free screw';
  if(kind==='active'){
   if(!first&&!positive.includes(id))return 'Start with pink (+) on '+(base?'L1 OUT':'+ OUT');
   if(first&&!negative.includes(id))return 'Connect black (−) to '+(base?'L2':'− OUT');
  }
  if(!positive.includes(id)&&!negative.includes(id)||first&&positive.includes(first)===positive.includes(id))
   return 'Use '+pair+' on the last device';
 }
 return {kind,name,pair,error};
}
