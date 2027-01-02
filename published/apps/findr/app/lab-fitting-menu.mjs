import {touches,boxNames} from './lab-free-board.mjs?findr_release=pair-12';
import {partName,bare} from './lab-free-controls.mjs?findr_release=pair-13';
import {addressLimit,zoneCount,addressable,beaconModel,dualSensor} from './lab-program.mjs?findr_release=pair-6';

export const safeLabel=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function fittingMenu(wrap,o,{board,kit,alarm,icon,title,act,save,canResize,wireless}){
 const d=document.createElement('dialog');
 d.className='pffitting';
 const count=board.runs.filter(r=>touches(r,o.id)).length;
 const panel=o.type==='panel',box=o.type==='box',detector=o.type==='smoke';
 const head=detector&&!bare(o),loop=kit.loop&&addressable(o);
 const name=partName(o)+' '+o.id;
 const details=[panel?title:boxNames[o.box],wireless?'Wireless':'',o.beacon?beaconModel(kit):'',loop?'D'+o.address+' · Zone '+(o.zone||1):'',count?count+(count===1?' cable':' cables'):''].filter(Boolean);
 d.setAttribute('aria-label',name+' options');
 const key=(k,s,t,cls='')=>'<button type="button" data-fit="'+k+'" class="'+cls+'">'+icon(s)+'<span>'+t+'</span></button>';
 let actions='';
 if(box&&!alarm)actions+=key('base','fit','Fit base','next');
 if(box&&kit.loop)actions+=key('beacon','fit','Fit sounder beacon'+(kit.gent?' kit':' base')+' · '+beaconModel(kit),'next');
 if(bare(o)&&dualSensor(o))actions+=key('beacon','fit','Fit optical heat sounder strobe','next');
 else if(bare(o))actions+=key('smoke','fit','Fit smoke head','next')+key('heat','fit','Fit heat head','next');
 if(bare(o)&&kit.gent&&!o.beacon)actions+=key('beacon','fit','Fit sounder strobe · '+beaconModel(kit),'next');
 if(head)actions+=key('head','minus','Remove head');
 if(!box&&!detector)actions+=key('cover',o.open?'plus':'minus',o.open?'Refit cover':'Take off cover');
 actions+=key('focus','zoom','Zoom in');
 if(canResize)actions+=key('resize','fit','Resize panel');
 if(count&&!box&&!wireless)actions+=key('rewire','wire','Rewire');
 if(!wireless)actions+=key('cable','cable','Add cable');
 if(!kit.loop&&!alarm&&!box&&!panel)actions+=key('eol','clip',o.eol?'Edit EOL':'Fit EOL');
 if(!box&&!panel&&!head)actions+=key('lift','undo',bare(o)?'Remove base':'Lift off');
 if(!box&&board.objects.some(p=>p.type==='panel'))actions+=key('program','program','Programming');
 d.innerHTML='<div class="pfftitle"><div><small>'+safeLabel(details.join(' · '))+'</small><h3>'+name+'</h3></div>'+
  '<button type="button" data-fit="close" aria-label="Close">'+icon('close')+'</button></div>'+
  '<div class="pffactions">'+actions+'</div>'+
  '<form><label>Device name<input name="label" maxlength="32" placeholder="'+name+'" autocomplete="off"></label>'+
  (loop?'<div class="pffnumbers"><label>Address<input inputmode="numeric" type="number" name="address" required min="1" max="'+addressLimit+'"></label>'+
   (o.beacon==='45681-330'?'<label>Base address<input inputmode="numeric" type="number" name="beaconAddress" required min="1" max="'+addressLimit+'"></label>':'')+
   '<label>Zone<input inputmode="numeric" type="number" name="zone" required min="1" max="'+zoneCount(kit)+'"></label></div>':'')+
  '<small role="alert"></small><button type="submit">'+icon('check')+'Save changes</button></form>'+
  '<div class="pffremove">'+key('remove','delete','Remove from board')+'</div>';
 const form=d.querySelector('form');
 form.elements.label.value=o.label||'';
 if(loop){
  form.elements.address.value=o.address||1;
  if(form.elements.beaconAddress)form.elements.beaconAddress.value=o.beaconAddress;
  form.elements.zone.value=o.zone||1;
 }
 form.onsubmit=e=>{
  e.preventDefault();
  try{save(Object.fromEntries(new FormData(form)));d.close()}
  catch(error){form.querySelector('[role=alert]').textContent=error.message}
 };
 d.onclick=e=>{
  const action=e.target.closest('[data-fit]')?.dataset.fit;
  if(action==='remove'&&(count||!box&&!panel)){
   const div=d.querySelector('.pffremove');
   div.innerHTML='<p>Remove '+name+(!panel&&!box?', its back box':'')+
    (count?' and '+count+(count===1?' attached cable':' attached cables'):'')+'?</p>'+key('delete','delete','Confirm removal');
   d.scrollTop=d.scrollHeight;return;
  }
  if(!action&&e.target!==d)return;
  d.close();
  if(action&&action!=='close')act(action==='remove'?'delete':action);
 };
 d.addEventListener('close',()=>d.remove(),{once:true});
 wrap.append(d);d.showModal();
}
