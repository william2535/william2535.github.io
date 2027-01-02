// The same three pictured keys and matching rule are used by the guided lab.
import {beaconModel} from './lab-program.mjs?findr_release=pair-6';
import {keys,matchingKey,mcpName} from './lab-mcp-info.mjs';

const paths={
 close:'M6 6l12 12M6 18 18 6',
 smoke:'M6 18a4 4 0 0 1-.7-7.9A6 6 0 0 1 17 9a4.5 4.5 0 1 1 1 9H6ZM7 21h10',
 heat:'M14 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0ZM11 9v8m6-12h3m-3 4h2',
 remove:'M3 6h18M5 9h14l-2 4H7ZM12 13v8m-4-4 4 4 4-4',
 refit:'M3 5h18M5 16h14l-2 4H7ZM12 16V8m-4 4 4-4 4 4',
 operate:'M4 4h16v16H4ZM7 12h4m-2-2 2 2-2 2m8-2h-4m2-2-2 2 2 2'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
const action=(id,label,off=false)=>'<button type="button" data-test-action="'+id+'"'+(off?' disabled':'')+'>'+icon(id)+label+'</button>';
const keyCards=()=>keys.map(k=>'<button type="button" data-test-key="'+k.id+'" aria-label="Use '+k.name+' reset key">'+
 '<img src="./lab-key-'+k.id+'.webp" alt="" draggable="false"><b>'+k.name+'</b><small>'+k.key+'</small></button>').join('');

export function testMenu(wrap,kit,onAction){
 const dialog=document.createElement('dialog');
 dialog.className='pftestmenu';
 dialog.setAttribute('aria-label','Device test');
 wrap.append(dialog);
 const expected=matchingKey(kit);
 let current;
 function open(item,{operated=false,disabled=false,reason=''}={}){
  current=item.id;
  const call=item.type==='mcp',bare=!call&&item.head===false,heat=item.sensor==='heat';
  const art=call?'mcp-'+expected.id:kit.sen?'sen':kit.gent?'s4':kit.loop?'xp95':'series65';
  const name=item.sensor==='multi'&&!bare?'Optical heat · sounder strobe':call?'Call point':bare?'Detector base':heat?'Heat detector':'Smoke detector';
  const title=item.beacon?beaconModel(kit)+(bare?' · Head removed':''):call?mcpName(kit):bare?(heat?'Heat head removed':'Smoke head removed'):'Device test';
  const blocked=!!disabled||!!reason;
  const options=call?operated?'<b class="ptcaption">Choose the reset key</b><div class="ptkeys">'+keyCards()+'</div>':
   action('operate','Press call point',blocked):
   bare?action('refit','Refit device'):
   '<div class="ptpair">'+action('smoke','Smoke test',blocked)+action('heat','Heat test',blocked)+'</div>'+action('remove','Remove device');
  dialog.innerHTML='<header>'+(bare?'<div class="ptbase" aria-hidden="true"></div>':heat&&!call?'<div class="ptheat" aria-hidden="true"></div>':'<img src="./lab-'+art+'.webp" alt="" draggable="false">')+
   '<div><b></b><small>'+title+'</small></div><button type="button" aria-label="Close device test" data-test-close>'+icon('close')+'</button></header>'+
   options+'<div role="status" class="ptresult"></div>';
  dialog.querySelector('header b').textContent=name+' '+item.id;
  dialog.querySelector('.ptresult').textContent=call&&operated?'':reason||(disabled&&!bare?'Testing is disabled for this device.':'');
  dialog.showModal();
  dialog.scrollTop=0;
 }
 dialog.onclick=e=>{
  e.stopPropagation();
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
   return;
  }
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  const {testAction,testKey,testClose}=button.dataset;
  if(testClose!=null)return dialog.close();
  if(testKey&&testKey!==expected.id){
   for(const other of dialog.querySelectorAll('[data-test-key]'))other.classList.toggle('ptwrong',button===other);
   dialog.querySelector('.ptresult').textContent='That key doesn’t fit. Try the '+expected.name+' '+expected.key+' key.';
   return;
  }
  if(!testAction&&!testKey)return;
  dialog.close();
  onAction(testKey?'key':testAction,current);
 };
 return {open,dispose(){dialog.onclick=null;if(dialog.open)dialog.close();dialog.remove()}};
}
