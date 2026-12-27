import {recordings} from './academy-recordings.mjs';

// Mount one recording at a time. Closing the view only removes its listeners.
// The download belongs to the recording store and can finish across slides.
const wave='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 10v4m4.5-9v14M12 2v20m4.5-15v10m4.5-8v6"/></svg>';
const arrow='<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';
const size=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1e3)+' kB';
const bytes=n=>Number.isFinite(n)&&n>0?n:0;
const online=()=>globalThis.navigator?.onLine!==false;
const message=err=>String(err?.message||err||'').trim();
const button=(key,label,attrs='')=>`<button type="button" data-rec="${key}" ${attrs} hidden>${label}</button>`;

// Narrator previews may redraw the same dialog. Keep its place in the picker.
const pickerChoices=new WeakMap();
function mount(root,start,onChange,library,audition){
 const view=document.createElement('div');
 view.className='acr-course';
 view.setAttribute('role','group');
 view.setAttribute('aria-label','Course audio');
 view.innerHTML=`<div class="acr-top">${wave}<b>Course audio</b><span data-rec="size"></span></div>
  ${library?`<div class="acr-picker">
    <div data-rec="title" aria-hidden="true"></div>
    <select data-rec="course" aria-label="Choose a course for narration"></select>
   </div>`:'<div data-rec="title"></div>'}
  <div data-rec="status" role="status" aria-live="polite"></div>
  <div data-rec="transfer" hidden>
   <progress aria-label="Course narration download"></progress><span data-rec="percent"></span>
  </div>
  <div class="acr-actions">
   ${button('retry','Try again')}
   <button type="button" data-rec="preview" data-av="preview-course" hidden>Preview</button>
   ${button('download',arrow+'Download narration')}
   ${button('cancel','Cancel download')}
   ${button('toggle','Play saved narration<span aria-hidden="true"></span>','role="switch" aria-checked="false"')}
   ${button('remove','Remove','aria-label="Remove this course audio"')}
   ${button('keep','Keep audio')}
   ${button('confirm','Remove audio')}
  </div>
  ${library?'<details class="acr-shelf" hidden><summary></summary><div></div></details>':''}`;
 root.replaceChildren(view);
 const ui=Object.fromEntries([...view.querySelectorAll('[data-rec]')].map(el=>[el.dataset.rec,el]));
 const meter=ui.transfer.querySelector('progress');
 const items=recordings.courses||[];
 let id='',entry=null,info=null,unsubscribe,closed=false,confirm=false,error='',operation='',sequence=0;
 let endSample,leaveShelf;
 let notice='',loading=false;
 if(library){
  const groups=new Map();
  for(const course of items.filter(c=>!c.id.includes('--'))){
   const name=course.group||'Courses';
   if(!groups.has(name)){
    const group=document.createElement('optgroup');
    group.label=name;groups.set(name,group);ui.course.append(group);
   }
   const option=document.createElement('option');
   option.value=course.id;option.textContent=course.title;groups.get(name).append(option);
  }
  ui.course.parentElement.hidden=!items.length;
  const shelf=view.querySelector('.acr-shelf'),list=shelf.querySelector('div');
  let revision=0;
  async function refreshShelf(){
   const ticket=++revision;
   let saved;
   try{saved=await recordings.savedCourses();}catch{return;}
   if(closed||ticket!==revision)return;
   shelf.hidden=!saved.length;
   if(!saved.length)shelf.open=false;
   shelf.querySelector('summary').textContent='Saved on this device · '+saved.length+' · '+size(saved.reduce((n,r)=>n+r.bytes,0));
   list.replaceChildren();
   for(const item of saved){
    const row=document.createElement('button');
    row.type='button';row.textContent=item.title;
    const detail=document.createElement('small');detail.textContent=(item.outdated?'Update available · ':'')+(item.bytes?size(item.bytes):'Previous copy');
    row.append(detail);
    row.addEventListener('click',()=>{
     pickerChoices.set(library,item.id);open(item.id);shelf.open=false;
     ui.course.focus({preventScroll:true});
    });
    list.append(row);
   }
  }
  void refreshShelf();
  leaveShelf=recordings.subscribe('*',refreshShelf);
  ui.course.addEventListener('change',()=>{
   pickerChoices.set(library,ui.course.value);open(ui.course.value);
  });
 }
 function status(text,kind=''){
  if(ui.status.textContent!==text)ui.status.textContent=text;
  ui.status.dataset.kind=kind;
 }
 function draw(){
  if(closed)return;
  const saved=!!info?.saved,outdated=!!info?.outdated,working=!!info?.downloading||operation==='download';
  const total=bytes(info?.bytes),got=bytes(info?.received);
  const reason=error||message(info?.error);
  const title=info?.title||entry?.title||'';
  const active=document.activeElement;
  const actions=[];
  if(ui.title.textContent!==title)ui.title.textContent=title;
  ui.title.hidden=!title;
  ui.size.textContent=total?size(total):'';
  ui.transfer.hidden=!working;
  if((!saved&&!outdated)||working)confirm=false;
  if(!id){
   status('No recordings available.');
  }else if(working){
   if(total){
    const ratio=Math.min(1,got/total);
    meter.max=total;meter.value=Math.min(got,total);
    ui.percent.textContent=Math.floor(ratio*100)+'%';
    ui.size.textContent=size(got)+' / '+size(total);
   }else{
    meter.removeAttribute('value');ui.percent.textContent='';
   }
   status(operation==='cancel'?'Cancelling…':!online()?'Connection lost. Check your network.':
    total&&got>=total?'Checking the recording…':got?'Downloading course audio…':'Starting the download…');
   actions.push('cancel');
  }else if(operation==='remove'){
   status('Removing this recording…');
  }else if(confirm){
   status(id.includes('--')?'Remove this lesson’s audio? Your progress won’t change.':'Remove this course’s audio from this device? Your progress won’t change.');
   actions.push('keep','confirm');
  }else if(saved){
   ui.toggle.setAttribute('aria-checked',String(!!info.selected));
   if(reason)status(reason,'error');
   else status(info.selected?'Saved offline · Read aloud uses this recording.':'Saved offline · Recording switched off.','saved');
   actions.push('toggle','remove');
  }else if(outdated){
   ui.download.textContent='Update recording';
   if(info.playablePrevious){
    ui.toggle.setAttribute('aria-checked',String(!!info.selected));
    const state=info.selected?'Saved audio plays on matching slides.':'Saved audio is switched off.';
    status(reason||state+(online()?' Update for the latest narration.':' Connect to update.'),reason?'error':'saved');
    actions.push('toggle');
   }else status(reason||(!online()?'A revised recording is available. Connect to update your previous download.':'A revised recording is available. Update for the latest audio.'),reason?'error':'');
   actions.push(online()?'download':'retry','remove');
  }else if(loading&&!info){
   status('Checking course audio…');
  }else if(!info){
   status(!online()?'Connect to check for this recording.':error||'Couldn’t load the audio catalogue. Try again.','error');
   actions.push('retry');
  }else if(!online()){
   status(info.automatic?'Keep this course open. Audio will download when you reconnect.':'Connect to download this recording. You can play it offline once saved.');
   actions.push('retry');
  }else{
   status(reason||notice||(id.includes('--')?'Save just this lesson for instant offline playback.':'Save the whole course for instant, offline playback.'),reason?'error':'');
   actions.push('download');
  }
  if(!outdated)ui.download.innerHTML=arrow+'Download narration';
  if(entry&&!id.includes('--')&&audition&&!working&&!confirm&&operation!=='remove'){
   actions.push('preview');
   ui.preview.setAttribute('aria-label',(ui.preview.getAttribute('aria-pressed')==='true'?'Stop preview of ':'Preview ')+title);
  }
  for(const el of view.querySelectorAll('.acr-actions button')){
   el.hidden=!actions.includes(el.dataset.rec);
   el.disabled=!!operation&&!(operation==='download'&&el===ui.cancel);
  }
  if(active?.matches?.('button[data-rec]')&&view.contains(active)&&active.hidden){
   ui[actions[0]]?.focus({preventScroll:true});
  }
 }
 function open(next){
  endSample?.();endSample=null;unsubscribe?.();
  id=next||'';entry=items.find(c=>c.id===id);info=null;view.querySelector('.acr-top b').textContent=id.includes('--')?'Lesson audio':'Course audio';
  confirm=false;error='';notice='';operation='';sequence++;
  if(library)ui.course.value=id;
  if(!id){draw();return;}
  const current=id;
  // Collapse progress bursts. A late read from a previous course never wins.
  let alive=true,busy=false,again=false;
  async function refresh(){
   if(!alive)return;
   if(busy){again=true;return;}
   busy=true;
   if(!info){loading=true;draw();}
   try{
    const result=await recordings.info(current);
    if(alive)info=result;
   }catch(err){
    if(alive)error=message(err)||'Couldn’t check this recording.';
   }finally{
    if(alive){
     busy=false;loading=false;draw();
     if(again){again=false;void refresh();}
    }
   }
  }
  function reconnect(){error='';void refresh();}
  const unsubscribeInfo=recordings.subscribe(id,refresh);
  window.addEventListener('online',reconnect);
  window.addEventListener('offline',draw);
  unsubscribe=()=>{
   alive=false;unsubscribeInfo();
   window.removeEventListener('online',reconnect);
   window.removeEventListener('offline',draw);
  };
  request=refresh;void refresh();
 }
 let request;
 async function act(cmd){
  if(closed||!id)return;
  if(cmd==='preview'){
   if(endSample){endSample();return;}
   error='';draw();
   ui.preview.textContent='Stop';ui.preview.setAttribute('aria-pressed','true');
   const key=id;
   endSample=audition(id,err=>{
    endSample=null;
    if(closed||id!==key)return;
    ui.preview.textContent='Preview';ui.preview.setAttribute('aria-pressed','false');
    if(err)status('Preview unavailable. Reconnect and try again.','error');
    else draw();
   });
   draw();return;
  }
  endSample?.();
  if(cmd==='retry'){error='';notice='';void request();return;}
  if(cmd==='keep'||cmd==='remove'){confirm=cmd==='remove';draw();return;}
  const ticket=++sequence,key=id,enable=!info?.selected;
  error='';notice='';confirm=false;operation=cmd==='confirm'?'remove':cmd;
  draw();
  let change;
  try{
   if(cmd==='download'){await recordings.download(key);change=true;}
   else if(cmd==='toggle'){await recordings.select(key,enable,info?.playablePrevious);change=enable;}
   else if(cmd==='confirm'){await recordings.remove(key);change=false;}
   else if(cmd==='cancel'){await recordings.cancel(key);if(ticket===sequence)notice='Download cancelled.';}
  }catch(err){
   if(ticket===sequence)error=err?.name==='AbortError'?'Download cancelled.':message(err)||'Couldn’t update this recording. Try again.';
  }finally{
   if(ticket===sequence&&!closed){
    operation='';await request();
    if(ticket===sequence&&!closed&&change!==undefined)onChange?.(key,change);
   }
  }
 }
 view.addEventListener('click',e=>{
  const b=e.target.closest('button[data-rec]');
  if(b&&!b.disabled&&!b.hidden)void act(b.dataset.rec);
 });
 view.addEventListener('keydown',e=>{
  if(confirm&&e.key==='Escape'){e.preventDefault();e.stopPropagation();void act('keep');}
 });
 open(start);
 return ()=>{closed=true;sequence++;leaveShelf?.();endSample?.();unsubscribe?.();view.remove();};
}
export function mountRecording(root,id,onChange,audition){
 return mount(root,id,onChange,false,audition);
}
export function mountRecordingLibrary(root,onChange,audition){
 const owner=root.closest('dialog')||root;
 return mount(root,pickerChoices.get(owner)||recordings.courses?.[0]?.id,onChange,owner,audition);
}

