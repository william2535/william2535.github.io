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
 const base=routePieces(detail),family=base?exactFamily(base[0]):null,current=list.find(x=>x.id===detail?.replace(/~edit$/,''));
 let draft=null,parent='',cursor=0,editing='',pending='',message='',undo=null,session;
 if(detail==='new'){draft={id:newId(),name:'My practice keypad',base:'',menus:[]};}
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
 const keypads=MENU_MAP_FAMILIES.filter(m=>m.kind==='keypad');
 let preview=false,returnParent='',search='';
 const starter=()=>[
  {id:'n1',name:'Zone status',parent:'',line:'Choose a zone'},
  {id:'n2',name:'Front door',parent:'n1',line:'Zone 01 • Closed'},
  {id:'n3',name:'Office window',parent:'n1',line:'Zone 02 • Open'},
  {id:'n4',name:'Event log',parent:'',line:'09:15 • Front door closed'}
 ];
 function choices(){
  return `<div class="custom-start">
  <section><h2>Editable copy</h2><p>Edit a familiar menu layout. The original stays unchanged.</p>
  ${base?family?btn('copy','Copy menu layout','primary'):'<p>No matching layout yet. Try the example below.</p>':
  `<label class="custom-field">Choose a keypad<select data-custom-family>${keypads.map(k=>`<option value="${esc(k.id)}">${esc(k.title)}</option>`).join('')}</select></label>${btn('copy','Create editable copy','primary')}`}
  <small>Practice layout only. Codes, settings and panel behaviour aren’t copied.</small></section>
  <section><h2>Blank keypad</h2><p>Add your own menus and display messages.</p>
  ${btn('blank','Start blank')}<p>Or try two zones and an event log.</p>${btn('example','Edit example keypad')}</section></div>${error()}`;
 }
 function startEntry(){
  const sequence=[...draft.menus,...(undo||[]).map(([n])=>n)].reduce((max,n)=>Math.max(max,Number(n.id.slice(1))),0)+1;
  editing=idOf(sequence);
  draft.menus.push({id:editing,name:'',parent,line:''});
 }
 function openDraft(menus,source=''){
  draft={id:newId(),name:label(source?source+' • Practice':base?.[1]||'My practice keypad'),base:source,menus};
  parent='';editing='';pending='';undo=null;message='';search='';screen='edit';
  if(!menus.length)startEntry();
  paint();
  body.scrollIntoView({block:'start'});
 }
 function searchMenus(){
  const results=body.querySelector('[data-custom-results]');
  if(!results)return;
  const term=search.trim().toLowerCase();
  const found=term?draft.menus.filter(n=>(n.name+' '+n.line).toLowerCase().includes(term)):[];
  results.innerHTML=term?(found.length?`<p>${found.length} matches · select one to edit</p><ul class="custom-list">${found.slice(0,30).map(n=>`<li data-custom-id="${n.id}"><button type="button" class="custom-open" data-custom-action="find"><strong>${esc(n.name)}</strong><small>${esc(path(draft,n.parent)||'Main menu')}</small></button></li>`).join('')}</ul>${found.length>30?'<p>Showing the first 30. Type more to narrow the list.</p>':''}`:'<p>No matches. Try a shorter name.</p>'):'';
 }
 function paint(){
  if(!root.isConnected)return;
  const back=root.querySelector('a.back');
  back.href=screen==='list'?'#emulator':rootHref;
  back.textContent=screen==='list'?'← All emulators':'← My keypads';
  if(screen==='choose'){
   body.innerHTML=`<h1>${esc(base?.[1]||'Custom emulator')}</h1>${choices()}`;return;
  }
  if(screen==='list'){
   body.innerHTML=`<h1>My keypads</h1><p>Saved in this browser. ${list.length?btn('saved','View saved ('+list.length+')'):''}</p>${choices()}
   ${list.length?`<h2 data-custom-saved>Saved on this device</h2><ul class="custom-list">${list.map(d=>`<li><a href="${routeFor(d.id)}"><strong>${esc(d.name)}</strong><small>${d.menus.length} menus · Tap to practise</small></a><button type="button" class="secondary" data-custom-action="edit-saved" data-saved="${d.id}">Edit</button></li>`).join('')}</ul>`:''}
   ${disclaimer}`;return;
  }
  if(screen==='edit'){
   const rows=children(draft,parent).filter(n=>n.name),branch=path(draft,parent)||'Main menu';
   const row=draft.menus.find(n=>n.id===editing),removing=draft.menus.find(n=>n.id===pending);
   const example=parent?'Front door':'Zone status';
   body.innerHTML=`<h1>${current?'Edit custom emulator':'Build your keypad'}</h1>
   <label class="custom-field">Keypad name<input data-custom-model maxlength="90" value="${esc(draft.name)}" placeholder="My practice keypad"></label>
   ${draft.base?`<p class="emulator-small">Copied from ${esc(draft.base)}. The original is unchanged.</p>`:''}
   ${!row&&draft.menus.length>6?`<label class="custom-field">Find a menu to edit<input type="search" data-custom-search value="${esc(search)}" placeholder="Search all folders"></label><div data-custom-results></div>`:''}
   <section class="custom-section" aria-label="Edit menu layout"><h2>${parent?'Main menu › ':''}${esc(branch)}</h2>
   ${row?`<form data-custom-entry>
   <label class="custom-field">${row.name?'Edit menu name':draft.menus.length===1?'Name your first menu':parent?'New sub-menu name':'New menu name'}<input data-custom-label placeholder="e.g. ${example}" maxlength="90" required value="${esc(row.name)}"></label>
   <label class="custom-field">What should the screen say? (optional)<input data-custom-line placeholder="e.g. Front door closed" maxlength="140" value="${esc(row.line)}"></label>
   <div class="custom-lcd"><small>Display preview</small><strong data-name-preview>${esc(row.name||example)}</strong><p data-line-preview>${esc(row.line)}</p></div>
   <div class="custom-actions"><button class="primary" type="submit">${row.name?'Apply changes':'Add menu'}</button>${btn('cancel-entry','Cancel')}</div></form>`:
   `<p>${rows.length?'Tap a name to add options inside it. Edit changes the name or display text.':'Add a menu here, or return to the level above.'}</p>
   <div class="custom-actions">${parent?btn('up','↑ Up one level')+btn('top','Main menu'):''}${btn('add',parent?'＋ Add sub-menu':'＋ Add menu')}${undo?btn('undo','Undo remove'):''}</div>`}
   ${removing?`<div class="custom-warning"><p>Remove <strong>${esc(removing.name)}</strong>${descendants(draft.menus,removing.id).size>1?' and its sub-menus':''}?</p><div class="custom-actions">${btn('remove','Remove from copy')}${btn('keep','Keep menu')}</div></div>`:''}
   ${error()}
   ${!row&&draft.menus.length?`<div class="custom-actions custom-finish">${btn('preview','Try keypad')}${btn('save',current?'Save changes':'Save & practise','primary')}${current?btn('save-copy','Save as a new copy'):''}</div>`:''}
   ${!row&&rows.length?`<ul class="custom-list">${rows.map(n=>{const count=children(draft,n.id).length;return `<li data-custom-id="${n.id}"><button class="custom-open" type="button" data-custom-action="open-folder"><strong>${esc(n.name)} ›</strong><small>${count?count+' options':esc(n.line||'Add options inside')}</small></button><button type="button" class="secondary" data-custom-action="rename" aria-label="Edit ${esc(n.name)}">Edit</button><button type="button" class="secondary" data-custom-action="remove-prompt" aria-label="Remove ${esc(n.name)}">Remove</button></li>`}).join('')}</ul>`:''}
   </section>${btn('discard','Discard changes')}${disclaimer}`;
   searchMenus();return;
  }
  const d=preview?draft:session||current,rows=children(d,parent),choice=rows[cursor],node=d.menus.find(n=>n.id===parent);
  body.innerHTML=`<h1>${esc(d.name)}</h1><p>${preview?'Preview · Changes are not saved yet.':'Fictional menu practice'} </p>${preview?btn('return-edit','← Back to editing'):''}<p>${rows.length?'Tap an option or use the arrows and Select.':'Press Back to return to the previous menu.'}</p>
  <div class="custom-panel" role="group" aria-label="Custom practice keypad">
   <div class="custom-lcd" aria-live="polite"><small>${esc(path(d,parent)||'Main menu')}</small><strong>${esc(choice?.name||node?.line||'No display text added')}</strong><p>${esc(!choice&&node?.line?'':node?.line||'')}</p></div>
   ${rows.length?`<ul class="custom-choices">${rows.map((n,i)=>`<li><button type="button" data-custom-action="go-menu" data-index="${i}" aria-current="${i===cursor?'true':'false'}">${esc(n.name)}</button></li>`).join('')}</ul>`:''}
   <div class="custom-keypad">${btn('prev','▲ Up')}${btn('next','▼ Down')}${btn('enter','Select','primary')}${btn('back','Back')}</div>
  </div><div class="custom-actions">${preview?btn('save',current?'Save changes':'Save & practise','primary'):btn('edit','Edit menus')}${btn('reset','Restart')}</div>${disclaimer}`;
 }
 function commitCopy(copy){
  const model=body.querySelector('[data-custom-model]');
  if(!label(draft.name)){message='Enter a model name before saving.';body.querySelector('[data-custom-status]').textContent=message;model?.focus();return;}
  if(editing){message='Apply or cancel the open menu edit before saving.';body.querySelector('[data-custom-status]').textContent=message;return;}
  try{
   const value={...draft,id:copy?newId():draft.id,name:label(draft.name)};
   persist(value);preview=false;list=saved();session=value;draft=value;parent='';cursor=0;message='';screen='play';
   if(location.hash===routeFor(value.id))paint();else location.hash=routeFor(value.id);
  }catch(e){message=e.message||'Could not save this emulator on this device.';body.querySelector('[data-custom-status]').textContent=message;}
 }
 root.addEventListener('input',e=>{if(e.target.matches('[data-custom-model]')&&draft)draft.name=e.target.value;if(e.target.matches('[data-custom-label]')){
   e.target.setCustomValidity('');
   body.querySelector('[data-name-preview]').textContent=e.target.value||'Menu name';
  }
  if(e.target.matches('[data-custom-line]'))body.querySelector('[data-line-preview]').textContent=e.target.value;
  if(e.target.matches('[data-custom-search]')){search=e.target.value;searchMenus();}});
 root.addEventListener('submit',e=>{
  const f=e.target;if(!f.matches('[data-custom-entry]'))return;e.preventDefault();
  const row=draft.menus.find(n=>n.id===editing),input=f.querySelector('[data-custom-label]'),name=label(input.value);
  if(!row||!name){input.setCustomValidity('Enter a menu name.');input.reportValidity();input.focus();return;}
  row.name=name;row.line=label(f.querySelector('[data-custom-line]').value,140);editing='';message='';paint();
 });
 root.addEventListener('click',async e=>{
  if(e.target.closest('a.back')&&screen!=='list'){
   if((screen==='edit'||preview)&&!confirm('Leave without saving changes?')){e.preventDefault();return;}
   if(location.hash===rootHref){e.preventDefault();screen='list';preview=false;message='';paint();return;}
  }
  const target=e.target.closest('[data-custom-action]');if(!target||target.disabled)return;
  const op=target.dataset.customAction;
  const id=target.closest('[data-custom-id]')?.dataset.customId;
  if(op==='saved'){body.querySelector('[data-custom-saved]')?.scrollIntoView({block:'center'});return;}
  if(op==='edit-saved'){
   const item=list.find(d=>d.id===target.dataset.saved);
   if(item)location.hash=routeFor(item.id)+'~edit';
   return;
  }
  if(op==='copy'){
   const family=base?exactFamily(base[0]):keypads.find(m=>m.id===body.querySelector('[data-custom-family]')?.value);
   if(!family)return;
   const before=screen;
   const picker=body.querySelector('[data-custom-family]');if(picker)picker.disabled=true;
   target.disabled=true;target.textContent='Copying…';
   try{
    const response=await fetch('./data/menu-maps/'+family.id+'.json');if(!response.ok)throw Error();
    const raw=await response.json(),rows=copyMenuLayout(raw);
    if(raw.profileId!==family.id||!rows.length)throw Error();
    if(target.isConnected&&screen===before)openDraft(rows,family.title);
   }catch{if(target.isConnected&&screen===before){message='The saved menu map could not load. Open the emulator library online once or start blank.';paint();}}return;
  }
  if(op==='example'){openDraft(starter());return;}
  if(op==='preview'){preview=true;returnParent=parent;parent='';cursor=0;screen='play';paint();body.scrollIntoView({block:'start'});return;}
  if(op==='return-edit'){preview=false;parent=returnParent;screen='edit';paint();return;}
  if(op==='discard'){
   if(confirm('Discard your unsaved keypad changes?')){
    if(current){screen='play';parent='';cursor=0;if(location.hash!==routeFor(current.id))location.hash=routeFor(current.id);else paint();}
    else if(location.hash===rootHref){screen='list';message='';paint();}
    else location.hash=rootHref;
   }return;
  }
  if(op==='blank'){openDraft([]);return;}
  if(op==='edit'&&(session||current)){draft=structuredClone(session||current);parent='';editing='';pending='';undo=null;screen='edit';paint();return;}
  if(op==='save'||op==='save-copy'){commitCopy(op==='save-copy');return;}
  if(screen==='edit'){
   if(editing&&!['cancel-entry','keep'].includes(op)){const f=body.querySelector('[data-custom-label]');f?.focus();return;}
   if(op==='add'){
    if(draft.menus.length>=LIMIT){message='This copy has reached its menu limit.';paint();return;}
    startEntry();
   }
   if(op==='top')parent='';
   if(op==='find'&&id){parent=draft.menus.find(n=>n.id===id).parent;editing=id;}
   search='';message='';
   if(op!=='remove'&&op!=='remove-prompt')pending='';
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
   paint();
   if(editing)body.querySelector('[data-custom-label]')?.focus();
   else if(pending)body.querySelector('.custom-warning')?.scrollIntoView({block:'center'});
   else body.querySelector('.custom-section')?.scrollIntoView({block:'start'});
   return;
  }
  if(screen==='play'){
   const d=preview?draft:session||current,rows=children(d,parent);
   if(op==='prev'&&rows.length)cursor=(cursor+rows.length-1)%rows.length;
   if(op==='next'&&rows.length)cursor=(cursor+1)%rows.length;
   if(op==='enter'&&rows[cursor]){parent=rows[cursor].id;cursor=0;}
   if(op==='go-menu'&&rows[Number(target.dataset.index)]){parent=rows[Number(target.dataset.index)].id;cursor=0;}
   if(op==='back'){const old=parent;parent=d.menus.find(n=>n.id===parent)?.parent??'';cursor=Math.max(0,children(d,parent).findIndex(n=>n.id===old));}
   if(op==='reset'){parent='';cursor=0;}
   paint();body.querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'});body.querySelector('[data-custom-action="'+op+'"]')?.focus({preventScroll:true});
  }
 });
 if(detail==='new')startEntry();
 if(current&&detail.endsWith('~edit')){screen='edit';draft=structuredClone(current);}
 paint();
}
