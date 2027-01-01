// An independent emulator per fitted panel, for this power cycle only.
// No navigation to the standalone app, saved practice log or demo site.
export function panelSignal(board,power,panel){
 const panels=board.objects.filter(o=>o.type==='panel');
 const zones=power.zones.filter(z=>z.id===panel.id);
 const tests=power.tests.filter(t=>t.panel===panel.id);
 const alarm=tests.find(t=>t.id===power.alarmId);
 // Follow unfinished runs too. The zone checker may not have found the
 // circuit yet, e.g. with one end of the first cable still loose.
 const reachable=new Set([panel.id]);
 const net=new Map();
 function link(a,b){
  if(!net.has(a))net.set(a,[]);
  net.get(a).push(b);
 }
 for(const run of board.runs){
  const a=Number(run.a.split(':')[0]),b=Number(run.b.split(':')[0]);
  link(a,b);link(b,a);
 }
 for(const id of reachable)for(const to of net.get(id)||[])if(!panels.some(o=>o.id===to))reachable.add(to);
 const faults=power.faults.filter(f=>panels.length===1||reachable.has(f.id)||zones.some(z=>z.devices.includes(f.id)));
 return {zones,tests,faults,alarmId:alarm?.id??null,alarmZone:alarm?.zone??null,silenced:!!alarm&&power.silenced};
}

async function engine(id,alarm){
 if(alarm)return import('./lab-console-intruder.mjs');
 if(id==='c-tec-cfp-standard'||id==='kentec-sigma-cp')return import('./lab-console-conventional.mjs');
 if(['gent-vigilon','gent-nano','xfp16','xfp32'].includes(id))return import('./lab-console-addressable.mjs');
 return import('./lab-console-bench.mjs');
}
function face(mount){
 const host=document.createElement('div');
 mount.append(host);
 const shadow=host.attachShadow({mode:'open'});
 const style=document.createElement('style');
 style.textContent=`
  :host{display:block;isolation:isolate;color-scheme:dark;font:500 15px/1.4 system-ui,sans-serif;
   --ink:#f5f6fa;--text:#f6f7fa;--muted:#b8c3d1;--dark:#080b0f;--line:#36424d;--yellow:#ffdc36;
   --surface:#111820;--accent:#ffdc36;--border:#384454;--bg:#080b0f;--card:#111820;--sub:#c4ccda}
  *,*:before,*:after{box-sizing:border-box}
  button{cursor:pointer;touch-action:manipulation;font:inherit;color:inherit}
  button:disabled{cursor:default}
  button,svg,span,div{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
  [hidden]{display:none!important}
 `;
 const root=document.createElement('div');
 shadow.append(style,root);
 const loaders=new Map();
 function css(file){
  if(!loaders.has(file))loaders.set(file,new Promise((resolve,reject)=>{
   const link=document.createElement('link');
   link.rel='stylesheet';link.href=new URL(file,import.meta.url).href;
   link.onload=resolve;link.onerror=()=>reject(Error('Missing panel style '+file));
   shadow.insertBefore(link,root);
  }));
  return loaders.get(file);
 }
 return {host,root,css};
}

export function panelConsole(wrap,{board,kit,id,alarm,power,title,command}){
 const dialog=document.createElement('dialog');
 dialog.className='pfconsole';dialog.setAttribute('aria-label','Panel controls');
 dialog.innerHTML=`<div class="pcbar">
  <b></b><span class="pclevel"></span>
  <button type="button" class="lsub" data-console-back aria-label="Back to practice board">Done</button></div>
  <div class="pcbody">
   <div class="pcline" role="status"><i></i><strong></strong><small></small></div>
   <details class="pcguide"><summary>Practice access</summary><p></p></details>
   <div class="pcwait" role="status">Opening controls…</div>
   <div class="pcfaces"></div>
  </div>`;
 wrap.append(dialog);
 const $=q=>dialog.querySelector(q);
 const sessions=new Map();
 let current=null,disposed=false;
 const status=()=>{
  if(!current||disposed)return;
  const {api,panel}=current,s=panelSignal(board,power,panel);
  $('.pcbar b').textContent=title+(board.objects.filter(o=>o.type==='panel').length>1?' · '+panel.id:'');
  $('.pclevel').textContent=api?.level()||'';
  $('.pcguide').hidden=!api?.guide;
  $('.pcguide p').textContent=api?.guide||'';
  dialog.dataset.state=s.alarmId?'alarm':s.faults.length?'fault':'normal';
  const zone=typeof s.alarmZone==='number'?'Zone '+s.alarmZone:s.alarmZone;
  $('.pcline strong').textContent=s.alarmId?(alarm?'Alarm':'Fire')+' · '+zone:
   s.faults.length?s.faults.length+(s.faults.length===1?' fault':' faults'):s.tests.length?'System normal':'Supply present';
  $('.pcline small').textContent=s.alarmId?(s.silenced?'Silenced':'Active'):'Practice board';
 };
 function sync(){
  for(const {api,panel} of sessions.values())api?.sync(panelSignal(board,power,panel));
  status();
 }
 async function open(panel){
  if(!panel||disposed)return;
  if(!dialog.open)dialog.showModal();
  if(current)current.host.hidden=true;
  $('.pcbody').scrollTop=0;
  $('.pcguide').open=false;
  let entry=sessions.get(panel.id);
  if(entry){
   current=entry;entry.host.hidden=false;
   $('.pcwait').hidden=!!entry.api;status();return;
  }
  const {host,root,css}=face($('.pcfaces'));
  entry={host,panel};sessions.set(panel.id,entry);current=entry;
  $('.pcwait').hidden=false;$('.pcwait').textContent='Opening controls…';status();
  const emit=action=>{
   if(disposed||entry!==current)return;
   if(action==='level')return status();
   if(!dialog.open||!entry.api||!panelSignal(board,power,panel).alarmId)return;
   if(['silence','resound','reset'].includes(action))command(action);
  };
  try{
   const {createConsole}=await engine(id,alarm);
   if(disposed)return;
   const initial=panelSignal(board,power,panel);
   const api=await createConsole({root,id,kit,board,panel,signal:initial,emit,css});
   if(disposed){api.dispose();return}
   entry.api=api;
   if(initial.alarmId!==panelSignal(board,power,panel).alarmId)api.sync(panelSignal(board,power,panel));
   if(entry===current){$('.pcwait').hidden=true;status()}
  }catch(error){
   if(disposed)return;
   console.error('Panel controls could not load',error);
   entry.api?.dispose();sessions.delete(panel.id);host.remove();
   if(current===entry){$('.pcwait').hidden=false;$('.pcwait').textContent='Controls unavailable. Reopen the panel to retry or update FINDR online.'}
  }
 }
 $('[data-console-back]').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>e.stopPropagation());
 return {open,sync,disabled:(panel,zone,id)=>sessions.get(panel)?.api?.disabled?.(zone,id),
  sounders:panel=>sessions.get(panel)?.api?.sounders?.(),
  dispose(){
   disposed=true;
   for(const {api} of sessions.values())api?.dispose();
   if(dialog.open)dialog.close();
   dialog.remove();sessions.clear();current=null;
  }};
}
