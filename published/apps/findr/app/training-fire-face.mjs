import {
 mxproFascia,sentriFascia,sentriScreen,castZfpFascia,castZfpScreen,
 simplex105Fascia,simplex105Screen,cf3000Fascia,cf3000Screen,tak168Fascia,tak168Screen,
} from './test-builds/panel-faces.mjs?findr_release=0.47.83';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mxScreen(v){
 const body=v.matrix?`<div class="mx-menu" style="--mx-columns:${v.matrix[0].length}">${v.matrix.flatMap((row,r)=>row.map((label,c)=>{
  const selected=r===v.selected[0]&&c===v.selected[1];
  return label?`<span${selected?' class="mx-selected" aria-current="true"':''}>${esc(label)}</span>`:'<span></span>';
 })).join('')}</div>`:v.lines.map(line=>{
  const selected=line.startsWith('[')&&line.endsWith(']');
  return `<p${selected?' class="mx-selected mx-selected-row" aria-current="true"':''}>${esc(selected?line.slice(1,-1):line)}</p>`;
 }).join('');
 return `<strong>${esc(v.title)}</strong>${body}`;
}
const testFaces={
 'c-tec-cast-zfp':['cast-zfp-player',castZfpFascia,castZfpScreen],
 'c-tec-cast-zfp-service':['cast-zfp-player',castZfpFascia,castZfpScreen],
 'simplex-4100es':['se105-player',simplex105Fascia,simplex105Screen],
 'simplex-4100es-reports':['se105-player',simplex105Fascia,simplex105Screen],
 'eaton-cf3000':['cf3-player',cf3000Fascia,(v,s)=>cf3000Screen(s,v)],
 'eaton-cf3000-service':['cf3-player',cf3000Fascia,(v,s)=>cf3000Screen(s,v)],
 'mxpro5':['mx-player',mxproFascia,mxScreen],
 'mxpro5-service':['mx-player',mxproFascia,mxScreen],
 'gent-sentri-one':['sentri-player',sentriFascia,sentriScreen],
 'gent-sentri-one-service':['sentri-player',sentriFascia,sentriScreen],
 'kentec-taktis-view-devices':['tak168-player',tak168Fascia,tak168Screen],
};
export const trainingFireFaceIds=Object.freeze(Object.keys(testFaces));
export function sharedTrainingFace(id){return Object.hasOwn(testFaces,id)?testFaces[id][0]:null;}
/** Presentation only: no simulator action or standalone setting is changed. */
export function applyTrainingFaceZoom(face,mode='large'){
 if(!face||!['fit','large'].includes(mode)||!face.querySelector('[data-training-face-action]'))return false;
 face.dataset.trainingFaceZoom=mode;
 for(const button of face.querySelectorAll('[data-training-face-action]')){
  const selected=button.dataset.trainingFaceAction===mode;
  button.setAttribute('aria-pressed',String(selected));
  button.dataset.trainingSelected=String(selected);
 }
 return true;
}

/** Paint the real emulator front end, using only action IDs approved by the
 * active course adapter. Standalone listeners and persistence are not mounted. */
export function renderFireFace(trainer,snapshot,available,readonly){
 const lab=Object.hasOwn(testFaces,trainer.id)?testFaces[trainer.id]:null;
 if(!lab&&!trainer.fireFace)return null;
 const root=document.createElement('div');
 root.className='training-fire-face';
 if(lab){
  const [kind,cabinet,screen]=lab,v=trainer.view(snapshot);
  root.classList.add('is-lab');
  root.innerHTML=`<div class="${kind}"><div class="board">${cabinet()}</div></div>`;
  root.querySelector('.lcd').innerHTML=screen(v,snapshot);
  const indicators=new Map((v.indicators||[]).map(i=>[i.label,i]));
  for(const lamp of root.querySelectorAll('[data-cast-lamp],[data-cf3-lamp],[data-sentri-lamp]')){
   const item=indicators.get(lamp.dataset.castLamp||lamp.dataset.cf3Lamp||lamp.dataset.sentriLamp);
   lamp.dataset.active=String(Boolean(item?.active));
   lamp.dataset.color=item?.color||'';
   lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
  }
  for(const zone of root.querySelectorAll('[data-cf3-zone]'))zone.dataset.mark=String(Boolean(v.active&&['4','7'].includes(zone.dataset.cf3Zone)));
  const leds=root.querySelector('.mx-leds');
  for(const list of root.querySelectorAll('.leds:not(.mx-leds)'))list.remove();
  if(leds)leds.innerHTML=[...indicators.values()].map(x=>`<li class="${x.active?'on':'off'}"><i></i>${esc(x.label)}${x.active&&x.pattern==='flashing'?' (flashing)':''}</li>`).join('');
  if(['gent-sentri-one','gent-sentri-one-service'].includes(trainer.id))for(const [id,label] of [['menu-select',v.legend[0]],['quit',v.legend[1]]])root.querySelector(`[data-key="${id}"]`)?.setAttribute('aria-label',label||id);
  if(trainer.id==='gent-sentri-one-service'){
   const editing=Boolean(snapshot.findrNativeAccess),zone=snapshot.screen==='zone-form';
   const labels=editing?['Minus, decrease digit','Cycle, next digit','Plus, increase digit']:zone?['Minus, change value','Cycle, next field','Plus, change value']:null;
   if(labels)for(const [i,id] of ['minus','cycle','plus'].entries())root.querySelector(`[data-key="${id}"]`)?.setAttribute('aria-label',labels[i]);
  }
  // The simulator's fixture note is separate from its LCD. Show it as
  // feedback when the stimulus button disappears, without adding a key.
  const response=trainer.id==='gent-sentri-one-service'&&snapshot.screen==='zone-form'&&snapshot.tested.includes(snapshot.zone)
   ?'FINDR detector responded in Zone '+snapshot.zone+'.'
   :trainer.id==='mxpro5-service'&&snapshot.screen==='loopMenu'&&snapshot.wireSpare&&!snapshot.storedSpare
   ?'FINDR spare fitted to Loop 1. Check the device list after Auto Learn.':'';
  if(response){
   const note=document.createElement('p');
   note.className='mx-cursor-label';note.setAttribute('role','status');note.textContent=response;
   root.append(note);
  }
  // The CAST lesson's explicitly fictional role choice lives in the same menu
  // slot as the reference-only Access Level 3 button; never show a PIN prompt.
  if(trainer.id==='c-tec-cast-zfp-service'&&available.some(a=>a.id==='practice-role:al3')){
   const role=root.querySelector('[data-key="reference-al3"]');
   if(role){role.dataset.key='practice-role:al3';role.textContent='Access Level 3 · practice role';}
  }
 }else root.innerHTML=trainer.fireFace(snapshot);
 const mounted=new Set(),byKey=new Map(available.map(a=>[a.id,a]));
 for(const control of root.querySelectorAll('button,input,select,textarea,a')){
  if(control.dataset.conventionalAction==='face-zoom'&&['fit','large'].includes(control.dataset.value)){
   control.dataset.trainingFaceAction=control.dataset.value;
   control.removeAttribute('data-conventional-action');control.disabled=false;
   continue;
  }
  let id=control.dataset.key||control.dataset.minervaKey||control.dataset.xfpKey||control.dataset.twinflexKey;
  if(snapshot.panel?.lampTest&&['TOGGLE','LAMP_TEST'].includes(id)&&byKey.has('RELEASE'))id='RELEASE';
  const action=byKey.get(id);
  // Taktis's actual on-screen selector can perform the same course choices.
  if(control.matches('select[data-tak168-value]')){
   control.dataset.trainingSelect='value:';
   control.disabled=readonly;
   for(const option of control.options){const id='value:'+option.value;option.disabled=!byKey.has(id);if(byKey.has(id))mounted.add(id);}
   continue;
  }
  if(control.tagName==='A'){control.removeAttribute('href');continue;}
  control.disabled=!action||readonly||action.disabled;
  if(action){
   control.dataset.trainingKey=id;
   mounted.add(id);
   if(id==='RELEASE')control.setAttribute('aria-label','Release Lamp Test');
   if(action.selected){control.setAttribute('aria-current','true');control.setAttribute('aria-pressed','true');}
   if(control.getAttribute('aria-current')==='true'||control.getAttribute('aria-pressed')==='true'){
    control.dataset.trainingSelected='true';
    const label=control.getAttribute('aria-label')||action.label||control.textContent;
    control.setAttribute('aria-label',label+' · selected');
   }
  }
  if(control.disabled)control.setAttribute('aria-disabled','true');else control.removeAttribute('aria-disabled');
  for(const name of ['data-gent-action','data-nano-action','data-conventional-action','data-minerva-key','data-xfp-key','data-twinflex-key'])control.removeAttribute(name);
 }
 applyTrainingFaceZoom(root,'large');
 return {face:root.outerHTML,mounted};
}
