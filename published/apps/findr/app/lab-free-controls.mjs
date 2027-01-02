import {zoneNumber} from './lab-program.mjs';
import {findItem,names} from './lab-free-board.mjs';
import {sounding} from './lab-sounder.mjs';
export {sounding};
import {checkPower} from './lab-free-power.mjs';
import {checkNetwork} from './lab-free-network.mjs';

export const bare=o=>o?.type==='smoke'&&o.head===false;
export const partName=o=>o.type==='sounder'?'Sounder':bare(o)?'Base':o.type==='smoke'&&o.sensor==='heat'?'Heat':names[o.type];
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
export function powerPanel(p,board,alarm,button){
 const {faults,tests,booting,index,alarmId}=p,issue=faults[index],tripped=tests.find(t=>t.id===alarmId);
 const manual=p.manualOutputs?.length>0;
 const section=issue&&p.zones.find(z=>z.zone===issue.zone&&(z.id===issue.id||z.devices.includes(issue.id)));
 const faultText=section?description(board,{panel:section.id,zone:section.zone}):zoneName(issue?.zone);
 const status=booting?'Starting up…':tripped?(alarm?'Intruder alarm':'Fire')+' · '+description(board,tripped):
  issue?faultText+' fault':manual?'Sounders active':tests.length||p.outputs?.some(c=>c.ok&&c.devices.length)?'System normal':'Supply present';
 const mode=booting?'starting':tripped?'alarm':issue?'fault':'normal';
 const tag=booting?'Lamp test':tripped?(p.silenced?'Silenced':'Alarm latched'):issue?(index+1)+' of '+faults.length:manual?'Manual':tests.length?tests.length+' available':p.outputs?.length?'Outputs':'0 available';
 let html='<header><i></i><b>'+escape(status)+'</b><span>'+tag+'</span></header>';
 if(booting)return {mode,html:html+'<div class="pfboot"><i></i></div>'};
 if(tripped){
  html+='<section><span>'+escape(part(findItem(board,tripped.id)))+' · Test activated</span>'+(p.operated?button('restore-call','Reset key','','pfgo'):button('locate','Show device'))+'</section>';
 }else{
  if(issue){
   const obj=findItem(board,issue.id);
   html+='<p><b>Trainer</b> '+escape(issue.message)+'</p><section>';
   if(obj)html+=button('locate','Show '+partName(obj).toLowerCase());
   html+=button('repair','Edit board');
   if(faults.length>1)html+=button('next-fault','Next fault');
   html+='</section>';
  }else if(!tests.length&&!p.outputs?.length)html+='<p>Panel on · No devices to test</p>';
  if(tests.length){
   html+='<section><select aria-label="Device to test">'+tests.map((t,i)=>{
    const obj=findItem(board,t.id);
    return option(i,description(board,t)+(p.zones.some(z=>z.zone==='Loop 1')?' · D'+obj.address:'')+' · '+part(obj),i===p.test);
   }).join('')+'</select>'+button('test','Test device','','pfgo')+'</section>';
  }
 }
 if(p.outputs?.length){
  const ids=board.objects.filter(o=>o.type==='sounder').map(o=>o.id);
  const active=ids.filter(id=>sounding(p,id)).length;
  const ready=p.outputs.filter(c=>c.ok).reduce((n,c)=>n+c.devices.length,0);
  if(ids.length)html+='<p>Sounders · '+(active?active+' of '+ids.length+' sounding':ready+' of '+ids.length+' connected')+'</p>';
 }
 html+='<section class="pcopen">'+(tripped?button('operate',alarm?'Use keypad':'Use panel'):button('program','Zones &amp; programming'))+
  button('controls',alarm?'Full keypad':'Full controls')+'</section>';
 return {mode,html};
}
export const eolTargets=b=>b.objects.filter(o=>['smoke','mcp','sounder'].includes(o.type));
export function eolMenu(dialog,board,kit,focus,button){
 const choices=eolTargets(board),target=choices.find(o=>o.id===focus)||choices.at(-1);
 dialog.innerHTML='<header><b>End of line</b>'+button('cancel-eol','×','Cancel end of line','pfkey')+'</header>'+
  '<label>Device<select name="device">'+choices.map(o=>option(o.id,part(o)+(o.eol?' · EOL':''),o===target)).join('')+'</select></label>'+
  '<label>Component<select name="kind"></select></label>'+
  '<div class="pfleads"></div><p></p><footer>'+button('remove-eol','Remove')+button('fit-eol','Fit EOL','','pfgo')+'</footer>';
 const field=k=>dialog.querySelector('[name="'+k+'"]');
 const current=()=>findItem(board,+field('device').value);
 function show(reset){
  const device=current(),old=device.eol;
  const output=device.type==='sounder';
  if(reset){
   field('kind').innerHTML=output?option('resistor','Sounder · EOL resistor'):
    option('capacitor','Capacitor')+option('active','LCMU · Active');
   field('kind').value=output?'resistor':old?.kind||(kit.activeEol?'active':'capacitor');
  }
  const active=field('kind').value==='active';
  const pins=device.type!=='smoke'?{in:'+ IN',com:'− IN',out:'+ OUT',com2:'− OUT'}:
   {in:'L1 IN',in2:'L1 IN · 2',out:'L1 OUT',out2:'L1 OUT · 2',com:'L2',com2:'L2 · 2'};
  const lead=(name,title,defaultPin)=>'<label>'+title+'<select name="'+name+'">'+
   Object.entries(pins).map(([key,label])=>option(key,label,key===(old?.[name]||defaultPin))).join('')+'</select></label>';
  dialog.querySelector('.pfleads').innerHTML=lead('a',active?'Pink +':'Lead 1','out')+lead('b',active?'Black −':'Lead 2','com2');
  dialog.querySelector('p').textContent=output?'Fit one EOL resistor on the final sounder in this exercise.':(kit.activeEol?'Sigma CP · LCMU':'CFP · Capacitor')+' on the final device in this exercise.';
  dialog.querySelector('[data-free=remove-eol]').hidden=!old;
  dialog.querySelector('[data-free=fit-eol]').textContent=old?'Update EOL':'Fit EOL';
 }
 dialog.onchange=e=>{
  if(e.target.name==='kind'||e.target.name==='device')show(e.target.name==='device');
  dialog.querySelector('[data-free=fit-eol]').disabled=field('a').value===field('b').value;
 };
 show(true);
 dialog.showModal();
 return ()=>({device:current(),eol:{kind:field('kind').value,a:field('a').value,b:field('b').value}});
}
