import {inputZones} from './lab-free-network.mjs?findr_release=pair-12';
import {findItem} from './lab-free-board.mjs?findr_release=pair-12';
import {partName} from './lab-free-controls.mjs?findr_release=pair-12';
import {zoneCount,zoneNumber,cleanText,compareLoop,addressLimit,programBoard} from './lab-program.mjs?findr_release=pair-6';

export function availableZones(kit,panel,alarm,pins){
 return alarm?inputZones(kit,panel,pins):Array.from({length:zoneCount(kit)},(_,i)=>String(i+1));
}
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const opt=(value,text,current)=>'<option value="'+esc(value)+'"'+(String(value)===String(current)?' selected':'')+'>'+esc(text)+'</option>';
const key=(action,text,cls='')=>'<button type="button" data-program="'+action+'" class="'+cls+'">'+text+'</button>';
const count=(n,s)=>n+' '+s+(n===1?'':'s');
const nameOf=o=>partName(o)+' '+o.id;
const textField=(attr,name,value,hint)=>'<input '+attr+' aria-label="'+esc(name)+'" maxlength="32" placeholder="'+esc(hint)+'" value="'+esc(value)+'" autocomplete="off" enterkeyhint="done">';

// Each panel has an isolated draft. Navigating the tabs never commits an
// assignment, and a cancelled or unsuccessful scan cannot erase the old loop.
export function openProgram(wrap,{board,kit,alarm,title,pins,report,active,powered,apply}){
 const d=document.createElement('dialog');
 d.className='pfprogram';
 d.setAttribute('aria-label','Zones and programming');
 wrap.append(d);
 const panels=board.objects.filter(o=>o.type==='panel');
 let panel=panels.find(o=>o.id===active)||panels[0];
 const $=q=>d.querySelector(q);
 let allowed,fields,rows,circuit,names,tab,review=false,dirty=false;
 function load(){
  rows=report.zones.filter(z=>z.id===panel.id);
  circuit=kit.loop?rows[0]:null;
  allowed=availableZones(kit,panel,alarm,pins);
  fields=(circuit?.devices||[]).map(id=>{
   const o=findItem(board,id);
   return {...o,zone:zoneNumber(o),label:o.label||''};
  });
  names={...panel.zoneNames};
  if(kit.loop){
   for(const o of fields)names[o.zone]??='';
  }else for(const z of rows)names[z.zone]??='';
  if(!Object.keys(names).length&&allowed.length)names[allowed[0]]='';
  tab=kit.loop?'loop':'zones';
  review=dirty=false;
  render();
 }
 function inZone(z){
  if(kit.loop)return fields.filter(o=>String(o.zone)===z);
  return rows.filter(r=>String(r.zone)===z).flatMap(r=>r.devices.map(id=>findItem(board,id))).filter(Boolean);
 }
 const zones=()=>allowed.filter(z=>names[z]!=null);
 function zoneList(){
  const free=allowed.filter(z=>names[z]==null);
  const cards=zones().map(z=>{
   const assigned=inZone(z);
   const namesList=assigned.map(o=>kit.loop?'D'+o.address+' · '+(o.label||nameOf(o)):nameOf(o)).join('  /  ');
   const config=panel.inputConfig?.[z];
   const status=[namesList||(kit.loop?'No devices assigned':'Not wired'),config?.type,
    config?.areas?.length?'Area '+config.areas.join(', '):''].filter(Boolean).join(' · ');
   const canRemove=!assigned.length&&zones().length>1;
   return '<div class="pgzone"><b>Z'+esc(z)+'</b><div>'+
    textField('data-zone-text="'+esc(z)+'"','Zone '+z+' text',names[z],'Zone '+z+' text')+
    '<small>'+esc(status)+'</small></div>'+(canRemove?key('remove-'+z,'×','pgremove'):'')+'</div>';
  }).join('');
  return '<p>'+(kit.loop?'Name each zone, then assign devices in Loop 1.':
   'Zone text follows the '+(alarm?'input':'circuit')+' you wire. Name spare '+(alarm?'inputs':'zones')+' here before you connect them.')+'</p>'+
    cards+(free.length?'<div class="pgadd"><select aria-label="New zone">'+free.map(z=>opt(z,'Zone '+z)).join('')+'</select>'+
    key('add','＋ Add zone')+'</div>':'<p>All '+count(allowed.length,'zone')+' on this practice panel listed.</p>');
 }
 function loopList(){
  const issue=report.faults.find(f=>(f.id===panel.id||circuit?.devices.includes(f.id))&&!['lost','new','changed'].includes(f.code));
  const scan=circuit?.connected;
  const changes=compareLoop(panel,fields);
  const summary=count(fields.length,'device')+' · '+(scan?'Loop complete':issue?.message||'Check wiring');
  const warnings=changes.missing.map(o=>'<small>D'+esc(o.address)+' · '+esc(o.label||nameOf(o))+' missing</small>').join('');
  const cards=fields.map(o=>{
   const tag=o.head===false?'Head missing':changes.changed.includes(o)?'Changed':changes.added.includes(o)?'New':'Learnt';
   const name=nameOf(o)+(o.beacon?' · '+o.beacon:'')+(o.beaconAddress?' · Base D'+o.beaconAddress:'');
   if(review)return '<div class="pgresult"><b>D'+esc(o.address)+'</b><div>'+esc(o.label||name)+'<small>Zone '+esc(o.zone)+' · '+esc(names[o.zone]||name)+'</small></div><small>'+tag+'</small></div>';
   return '<section data-point="'+o.id+'"><h3>'+esc(name)+'<span>'+tag+'</span></h3>'+
    textField('data-field="label"',name+' text',o.label,'Device text')+
    '<div class="pgpair"><label>Address<input type="number" data-field="address" min="1" max="'+addressLimit+'" inputmode="numeric" aria-label="'+name+' address" value="'+esc(o.address)+'"></label>'+
    '<label>Zone<select data-field="zone" aria-label="'+name+' zone">'+
    allowed.map(z=>opt(z,'Z'+z+(names[z]?' · '+names[z]:''),o.zone)).join('')+'</select></label></div></section>';
  }).join('');
  return '<div class="pgscan" data-good="'+!!scan+'"><b>'+esc(summary)+'</b>'+
   (review?'<p>'+changes.added.length+' new · '+changes.changed.length+' changed · '+changes.missing.length+' missing</p>':
    '<p>'+(scan?(panel.learned?count(panel.learned.length,'device')+' saved. Learn again to accept changes.':'Review the connected devices before saving this loop.'):
    'Complete the return, check addresses and fit the heads to learn this loop.')+'</p>'+key('scan','Auto-learn loop'))+
   warnings+(review&&warnings?'<p>Saving removes these missing addresses from the panel.</p>':'')+'</div>'+cards;
 }
 function render(){
  const heading=review?'Review Loop 1':'Programming';
  d.innerHTML='<header><div><small>'+esc(title)+'</small><strong>'+heading+'</strong></div>'+
   (panels.length>1?'<select aria-label="Panel to program">'+panels.map(o=>opt(o.id,'Panel '+o.id,panel.id)).join('')+'</select>':'')+
   key('close','×')+'</header>'+
   (kit.loop&&!review?'<nav>'+key('loop','Loop 1 · '+fields.length,tab==='loop'?'on':'')+key('zones','Zones · '+zones().length,tab==='zones'?'on':'')+'</nav>':'')+
   '<div class="pgbody">'+(tab==='zones'?zoneList():loopList())+'</div>'+
   '<footer><div role="status">'+(powered?'Saving restarts the practice controls.':'Saved with this practice board.')+'</div>'+
   key(review?'back':'cancel',review?'Back':'Cancel')+key('save',review?'Save &amp; learn':'Save programming','pgsave')+'</footer>';
  $('[data-program=close]').setAttribute('aria-label','Close programming');
  for(const b of d.querySelectorAll('.pgremove'))b.setAttribute('aria-label','Remove zone '+b.dataset.program.slice(7));
  if($('[data-program=scan]'))$('[data-program=scan]').disabled=!circuit?.connected;
  if($('header select'))$('header select').disabled=dirty||review;
 }
 function changed(){
  const msg=$('.pgerror');
  if(msg){
   msg.className='';
   msg.textContent=powered?'Saving restarts the practice controls.':'Saved with this practice board.';
  }
  dirty=true;
  if($('header select'))$('header select').disabled=true;
 }
 function edit(e){
  const input=e.target;
  if(input.hasAttribute('data-zone-text')){
   names[input.dataset.zoneText]=input.value;
  }else if(input.dataset.field){
   const id=Number(input.closest('[data-point]').dataset.point);
   const o=fields.find(o=>o.id===id);
   if(input.dataset.field==='zone'){
    o.zone=Number(input.value);
    names[o.zone]??='';
    $('[data-program=zones]').textContent='Zones · '+zones().length;
   }else o[input.dataset.field]=input.value;
  }else return;
  changed();
 }
 d.oninput=edit;
 d.onchange=e=>{
  if(e.target===$('header select')){
   panel=panels.find(o=>o.id===+e.target.value);load();
  }else edit(e);
 };
 d.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur()}
 };
 d.onclick=e=>{
  e.stopPropagation();
  const action=e.target.closest('button')?.dataset.program;
  if(!action)return;
  if(action==='cancel'||action==='close')return d.close();
  if(action==='back'){review=false;return render()}
  if(action==='loop'||action==='zones'){tab=action;return render()}
  if(action==='add'){
   const z=$('.pgadd select').value;
   names[z]='';changed();render();
   const input=$('[data-zone-text="'+z+'"]');
   input.focus();input.scrollIntoView({block:'nearest'});return;
  }
  if(action.startsWith('remove-')){
   names[action.slice(7)]=null;changed();return render();
  }
  try{
   const patch={zoneNames:names,devices:fields.map(o=>({id:o.id,address:o.address,zone:o.zone,label:cleanText(o.label)})),learn:review||action==='scan'};
   const next=programBoard(board,panel.id,patch,circuit,allowed);
   if(action==='scan'){review=true;return render()}
   if(action==='save'){
    apply(panel,patch,next);
    d.close();
   }
  }catch(error){
   const status=$('footer [role=status]');
   status.textContent=error.message;status.className='pgerror';
  }
 };
 load();d.addEventListener('close',()=>d.remove(),{once:true});
 d.showModal();
}
