import {MENU_MAP_FAMILIES,MENU_MAP_PUBLISHED} from './menu-map-registry.mjs';

const KEY='findr-custom-emulators-v1';
const LIMIT=1500,MAX_DRAFTS=50;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(value,max=90)=>typeof value==='string'?value.trim().slice(0,max):'';
const menuKinds=new Set(['menu','command','setting','status']);
const idOf=i=>'n'+i;
const newId=()=>globalThis.crypto.randomUUID?.().replaceAll('-','')??(Date.now().toString(36)+Math.random().toString(36).slice(2));
const rootHref='#emulator/custom';
const stateKey=/^[a-z0-9]{12,48}$/;
const btn=(action,title,klass='secondary')=>`<button type="button" class="${klass}" data-custom-action="${action}">${title}</button>`;

export const customSeedLink=(route,title)=>rootHref+'/from~'+encodeURIComponent(route).replaceAll('~','%7E')+'~'+encodeURIComponent(title).replaceAll('~','%7E');
const exactFamily=route=>[...MENU_MAP_FAMILIES,...MENU_MAP_PUBLISHED].find(m=>m.route===route.replace(/\/variant\/[a-zA-Z0-9_-]+$/,''));
export function copyMenuLayout(raw){
 if(!Array.isArray(raw?.nodes))return [];
 const rows=raw.nodes.filter(n=>typeof n?.id==='string'&&label(n.label)&&menuKinds.has(n.kind)&&
  !/^(?:(?:default|factory|engineer|installer|master)\s+)?(?:pin|passcode|password|access code|credentials?)\b|\b(?:default|factory)\s+(?:pin|passcode|password|access code)\b/i.test(n.label)).slice(0,LIMIT);
 const ids=new Map();
 for(const row of rows)if(!ids.has(row.id))ids.set(row.id,idOf(ids.size+1));
 const included=new Set();
 return rows.flatMap(row=>{
  if(included.has(row.id))return [];included.add(row.id);
  return [{id:ids.get(row.id),parent:ids.get(row.parentId)??'',name:label(row.label),line:''}];
 });
}
function verify(d){
 if(!d||!stateKey.test(d.id??'')||!label(d.name)||!Array.isArray(d.menus)||d.menus.length>LIMIT)return false;
 const parents=new Map();
 for(const n of d.menus){
  if(!n||!/^n[0-9]{1,8}$/.test(n.id)||parents.has(n.id)||typeof n.parent!=='string'||!label(n.name)||typeof n.line!=='string'||n.line.length>140)return false;
  parents.set(n.id,n.parent);
 }
 for(const [id,parent] of parents){
  if(!parent)continue;
  const seen=new Set([id]);let current=parent;
  while(current){
   if(seen.has(current)||!parents.has(current))return false;
   seen.add(current);current=parents.get(current);
  }
 }
 return true;
}
const descendants=(rows,id)=>{
 const ids=new Set([id]);let prior=-1;
 while(ids.size!==prior){prior=ids.size;for(const n of rows)if(ids.has(n.parent))ids.add(n.id);}
 return ids;
};
function saved(){
 const text=localStorage.getItem(KEY);
 if(!text)return [];
 const data=JSON.parse(text);
 if(data?.version!==1||!Array.isArray(data.panels)||data.panels.length>MAX_DRAFTS||!data.panels.every(verify)||new Set(data.panels.map(d=>d.id)).size!==data.panels.length)throw Error('The saved customs could not be opened. Existing data was not changed.');
 return data.panels;
}
function persist(draft){
 if(!verify(draft))throw Error('Check the model name and menu labels before saving.');
 const data=saved(),at=data.findIndex(x=>x.id===draft.id);
 if(at<0){if(data.length>=MAX_DRAFTS)throw Error('This browser already has 50 custom emulators.');data.unshift(draft);}
 else data[at]=draft;
 localStorage.setItem(KEY,JSON.stringify({version:1,panels:data}));
}
function routePieces(detail){
 try{const [mode,route,name]=String(detail||'').split('~');return mode==='from'&&route?[decodeURIComponent(route),label(decodeURIComponent(name||''))]:null;}catch{return null;}
}
export function mountCustomEmulators(app,detail){
 let list=[],storageError='';
 try{list=saved();}catch(e){storageError=e.message||'Local storage is unavailable.';}
 const base=routePieces(detail),family=base?exactFamily(base[0]):null,current=list.find(x=>x.id===detail);
 let draft=null,parent='',cursor=0,editing='',pending='',message='',undo=null,session;
 if(detail==='new'){draft={id:newId(),name:'',base:'',menus:[]};}
 let screen=detail==='new'?'edit':base?'choose':current?'play':'list';
 const shell=()=>`<section class="emulator-page custom-emulator" data-custom-emulator>
 <div class="eyebrow">FINDR / EMULATORS / CUSTOM</div>
 <a class="back" href="${screen==='list'?'#emulator':rootHref}">${screen==='list'?'← All emulators':'← My custom emulators'}</a>
 <div data-custom-body></div></section>`;
 app.innerHTML=shell();
 const root=app.querySelector('[data-custom-emulator]'), body=root.querySelector('[data-custom-body]');
 const routeFor=id=>rootHref+'/'+encodeURIComponent(id);
 const children=(d,id)=>d?.menus.filter(n=>n.parent===id)??[];
 const path=(d,id)=>{const a=[];let n=d.menus.find(x=>x.id===id);while(n){a.unshift(n.name);n=d.menus.find(x=>x.id===n.parent);}return a.join(' › ');};
 const error=()=>`<p class="custom-note" role="status" data-custom-status>${esc(message||storageError)}</p>`;
 const disclaimer='<p class="emulator-small">Fictional practice only. Custom menus do not reproduce manufacturer logic or connect to equipment. Do not enter real access codes or site details.</p>';
 function openDraft(menus,source=''){
  draft={id:newId(),name:source?(base?.[1]||''):'',base:source,menus};parent='';editing='';message='';screen='edit';paint();
 }
 function paint(){
  if(!root.isConnected)return;
  if(screen==='choose'){
   body.innerHTML=`<h1>Make it your own</h1><p>${esc(base?.[1]||'Custom emulator')}</p>
   <div class="custom-actions">${family?btn('copy','Copy menu layout','primary'):''}${btn('blank','Start blank',family?'secondary':'primary')}</div>
   <p class="emulator-small">${family?'The original stays unchanged. A copy brings over menu names and folders, not keypad codes, settings or panel behaviour.':'There isn’t an exact menu layout for this build. Start with a blank fictional emulator.'}</p>${error()}`;return;
  }
  if(screen==='list'){
   body.innerHTML=`<h1>My custom emulators</h1><p>Saved in this browser, separate from the built-in panels.</p><div class="custom-actions"><a class="primary" href="${rootHref}/new">Start blank</a></div>
   ${list.length?`<ul class="custom-list">${list.map(d=>`<li><a href="${routeFor(d.id)}"><strong>${esc(d.name)}</strong><small>${d.menus.length} menus · ${d.base?'Custom copy':'Custom build'}</small></a></li>`).join('')}</ul>`:'<p>No custom emulators yet. Tap a pencil on a built-in panel to start with its layout.</p>'}
   ${error()}${disclaimer}`;return;
  }
  if(screen==='edit'){
   const rows=children(draft,parent),branch=path(draft,parent)||'Main menu';
   const row=draft.menus.find(n=>n.id===editing), removing=draft.menus.find(n=>n.id===pending);
   body.innerHTML=`<h1>${current?'Edit custom emulator':'New custom emulator'}</h1>
   <label class="custom-field">Model name<input data-custom-model maxlength="90" value="${esc(draft.name)}" placeholder="Enter your model name"></label>
   ${draft.base?`<p class="emulator-small">Menu layout copied from ${esc(draft.base)}. Built-in emulator unchanged.</p>`:''}
   <div class="custom-actions">${btn('save',current?'Save changes':'Save as custom','primary')}${current?btn('save-copy','Save as a new copy'):''}<a class="secondary" href="${current?routeFor(current.id):rootHref}">Cancel</a></div>
   <section class="custom-section" aria-label="Edit menu layout"><h2>${esc(branch)}</h2>
   <div class="custom-actions">${parent?btn('up','↑ Parent menu'):''}${btn('add','＋ Add menu')}${undo?btn('undo','Undo remove'):''}</div>
   ${row?`<form data-custom-entry><label class="custom-field">Menu name<input data-custom-label placeholder="Enter menu name" maxlength="90" required value="${esc(row.name)}"></label><label class="custom-field">Fictional display text (optional)<input data-custom-line placeholder="Shown on the practice display" maxlength="140" value="${esc(row.line)}"></label><div class="custom-actions"><button class="primary" type="submit">Apply menu</button>${btn('cancel-entry','Cancel')}</div></form>`:''}
   ${removing?`<div class="custom-warning"><p>Remove <strong>${esc(removing.name)}</strong>${descendants(draft.menus,removing.id).size>1?' and its sub-menus':''}?</p><div class="custom-actions">${btn('remove','Remove from copy')}${btn('keep','Keep menu')}</div></div>`:''}
   ${rows.length?`<ul class="custom-list">${rows.map(n=>`<li data-custom-id="${n.id}"><button class="custom-open" type="button" data-custom-action="open-folder"><strong>${esc(n.name||'New menu')}</strong><small>${children(draft,n.id).length} sub-menus · open to add more</small></button><button type="button" class="secondary" data-custom-action="rename" aria-label="Rename ${esc(n.name||'menu')}">Rename</button><button type="button" class="secondary" data-custom-action="remove-prompt" aria-label="Remove ${esc(n.name||'menu')}">Remove</button></li>`).join('')}</ul>`:'<p>No menus here yet. Tap Add menu to make one.</p>'}
   </section>${error()}${disclaimer}`;return;
  }
  const d=session||current,rows=children(d,parent),choice=rows[cursor],node=d.menus.find(n=>n.id===parent);
  body.innerHTML=`<h1>${esc(d.name)}</h1><p>Custom emulator · fictional menu practice</p>
  <div class="custom-panel" role="group" aria-label="Custom practice keypad">
   <div class="custom-lcd" aria-live="polite"><small>${esc(path(d,parent)||'Main menu')}</small><strong>${esc(choice?.name||node?.line||'No more menus')}</strong><p>${esc(!choice&&node?.line?'':node?.line||'')}</p></div>
   ${rows.length?`<ul class="custom-choices">${rows.map((n,i)=>`<li><button type="button" data-custom-action="go-menu" data-index="${i}" aria-current="${i===cursor?'true':'false'}">${esc(n.name)}</button></li>`).join('')}</ul>`:''}
   <div class="custom-keypad">${btn('prev','▲ Up')}${btn('next','▼ Down')}${btn('enter','Select','primary')}${btn('back','Back')}</div>
  </div><div class="custom-actions">${btn('edit','Edit menus')}${btn('reset','Restart')}</div>${disclaimer}`;
 }
 function commitCopy(copy){
  const model=body.querySelector('[data-custom-model]');
  if(!label(draft.name)){message='Enter a model name before saving.';body.querySelector('[data-custom-status]').textContent=message;model?.focus();return;}
  if(editing){message='Apply or cancel the open menu edit before saving.';body.querySelector('[data-custom-status]').textContent=message;return;}
  try{
   const value={...draft,id:copy?newId():draft.id,name:label(draft.name)};
   persist(value);list=saved();session=value;draft=value;parent='';cursor=0;message='';screen='play';
   if(location.hash===routeFor(value.id))paint();else location.hash=routeFor(value.id);
  }catch(e){message=e.message||'Could not save this emulator on this device.';body.querySelector('[data-custom-status]').textContent=message;}
 }
 root.addEventListener('input',e=>{if(e.target.matches('[data-custom-model]')&&draft)draft.name=e.target.value;if(e.target.matches('[data-custom-label]'))e.target.setCustomValidity('');});
 root.addEventListener('submit',e=>{
  const f=e.target;if(!f.matches('[data-custom-entry]'))return;e.preventDefault();
  const row=draft.menus.find(n=>n.id===editing),input=f.querySelector('[data-custom-label]'),name=label(input.value);
  if(!row||!name){input.setCustomValidity('Enter a menu name.');input.reportValidity();input.focus();return;}
  row.name=name;row.line=label(f.querySelector('[data-custom-line]').value,140);editing='';message='';paint();
 });
 root.addEventListener('click',async e=>{
  const target=e.target.closest('[data-custom-action]');if(!target||target.disabled)return;
  const op=target.dataset.customAction;
  const id=target.closest('[data-custom-id]')?.dataset.customId;
  if(op==='copy'&&family){
   target.disabled=true;target.textContent='Copying…';
   try{
    const response=await fetch('./data/menu-maps/'+family.id+'.json');if(!response.ok)throw Error();
    const raw=await response.json(),rows=copyMenuLayout(raw);
    if(raw.profileId!==family.id||!rows.length)throw Error();
    if(root.isConnected&&screen==='choose')openDraft(rows,family.title);
   }catch{if(root.isConnected&&screen==='choose'){message='The saved menu map could not load. Open the emulator library online once or start blank.';paint();}}return;
  }
  if(op==='blank'){openDraft([]);return;}
  if(op==='edit'&&(session||current)){draft=structuredClone(session||current);parent='';editing='';pending='';undo=null;screen='edit';paint();return;}
  if(op==='save'||op==='save-copy'){commitCopy(op==='save-copy');return;}
  if(screen==='edit'){
   if(editing&&!['cancel-entry','keep'].includes(op)){const f=body.querySelector('[data-custom-label]');f?.focus();return;}
   if(op==='add'){
    if(draft.menus.length>=LIMIT){message='This copy has reached its menu limit.';paint();return;}
    const sequence=[...draft.menus,...(undo||[]).map(([n])=>n)].reduce((max,n)=>Math.max(max,Number(n.id.slice(1))),0)+1;
    const n={id:idOf(sequence),name:'',parent,line:''};
    draft.menus.push(n);editing=n.id;
   }
   if(op==='cancel-entry'){draft.menus=draft.menus.filter(n=>n.id!==editing||n.name);editing='';}
   if(op==='rename'&&id)editing=id;
   if(op==='open-folder'&&id){parent=id;pending='';}
   if(op==='up'){parent=draft.menus.find(n=>n.id===parent)?.parent??'';pending='';}
   if(op==='remove-prompt'&&id)pending=id;
   if(op==='keep')pending='';
   if(op==='remove'&&pending){
    const remove=descendants(draft.menus,pending);undo=draft.menus.map((n,i)=>[n,i]).filter(([n])=>remove.has(n.id));
    draft.menus=draft.menus.filter(n=>!remove.has(n.id));pending='';
   }
   if(op==='undo'&&undo){for(const [r,i] of undo)if(!draft.menus.some(n=>n.id===r.id)&&(r.parent===''||draft.menus.some(n=>n.id===r.parent)||undo.some(([n])=>n.id===r.parent)))draft.menus.splice(i,0,r);undo=null;}
   paint();if(editing)body.querySelector('[data-custom-label]')?.focus();return;
  }
  if(screen==='play'){
   const d=session||current,rows=children(d,parent);
   if(op==='prev'&&rows.length)cursor=(cursor+rows.length-1)%rows.length;
   if(op==='next'&&rows.length)cursor=(cursor+1)%rows.length;
   if(op==='enter'&&rows[cursor]){parent=rows[cursor].id;cursor=0;}
   if(op==='go-menu'&&rows[Number(target.dataset.index)]){parent=rows[Number(target.dataset.index)].id;cursor=0;}
   if(op==='back'){parent=d.menus.find(n=>n.id===parent)?.parent??'';cursor=0;}
   if(op==='reset'){parent='';cursor=0;}
   paint();body.querySelector('[data-custom-action="'+op+'"]')?.focus({preventScroll:true});
  }
 });
 paint();
}
