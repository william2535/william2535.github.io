/* Work together. The visit/project store owns edits, this journal holds peer receipts. */
(function(){
'use strict';
let app,sheet,session,savedRef='',message='',phase='home',camera,scanFrame,noticeId,storageError=false;
// Each verified channel has its own receipts and delivery queue. Only
// the host forwards merged updates. Incoming writes run one at a time.
const links=new Set();
let writes=Promise.resolve();
const attached=s=>links.has(s);
const peers=()=>Array.from(links).filter(live);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const people=svg('M2 20v-1a6 5 0 0 1 12 0v1M12 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M16 4a3.6 3.6 0 0 1 0 7m1 3q5 1 5 6');
const qrIcon=svg('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4M14 21v-3M21 14h.1');
const closeIcon=svg('M6 6l12 12M6 18L18 6');
const info=()=>{try{return app?.get()||{}}catch{return {}}};
const safeRef=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=64&&!/[\x00-\x1f\x7f]/.test(v);
const stamp=v=>String(v.rev??'0'), token=v=>String(v.versionToken??v.rev??'0');
// Compact equality hint only. Full record identity and version checks are
// always performed by the receiving application.
function version(v){
 const input=token(v);
 let a=5381,b=2166136261;
 for(let i=0;i<input.length;i++){a=Math.imul(a,33)^input.charCodeAt(i);b=Math.imul(b^input.charCodeAt(i),16777619)}
 return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
const acknowledged=(v,p)=>p.sentRev===stamp(v)&&p.sentVersion===version(v);
const validId=k=>typeof k==='string'&&/^[a-z0-9_-]{4,160}$/i.test(k);
const time=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const key=v=>'site-together.v1.'+app.kind+'.'+v.id+'.'+v.actor;
const empty=()=>({peers:[],dirty:false});
function journal(v=info()){
 if(!v.id||!v.actor)return empty();
 try{
  const j=JSON.parse(app.getReceipt?app.getReceipt(key(v)):localStorage.getItem(key(v)));
  if(j&&Array.isArray(j.peers)&&j.peers.every(p=>p&&validId(p.actor)&&safeRef(p.ref)))return j;
 }catch{storageError=true}
 return empty();
}
function save(v,j){
 if(!v.id||!v.actor)return;
 try{if(app.setReceipt)app.setReceipt(key(v),JSON.stringify(j));else localStorage.setItem(key(v),JSON.stringify(j))}catch{storageError=true}
}
function notePeer(v,p,values){
 const j=journal(v);
 let row=j.peers.find(q=>q.actor===p.actor);
 if(!row)j.peers.push(row={actor:p.actor});
 if(!values.waiting)j.peers=j.peers.filter(q=>!q.waiting||q.ref!==p.ref);
 Object.assign(row,{ref:p.ref},values);
 if(acknowledged(v,row))j.dirty=false;
 save(v,j);
}
function unsent(v,j=journal(v)){
 if(!v.id)return false;
 if(j.dirty||storageError)return true;
 return !j.peers.length?stamp(v)!=='0':j.peers.some(p=>!acknowledged(v,p));
}
function status(){
 const v=info(),j=journal(v),list=[];
 if(!v.id)return 'Local copy';
 if(storageError)list.push('Receipt storage unavailable');
 if(unsent(v,j))list.push('Changes without a receipt');
 if(v.conflicts)list.push(v.conflicts+' to review');
 for(const p of j.peers)list.push(p.ref+' · '+(p.received?'Received '+time(p.received):'No update received')+(v.host?(p.final?' · Final return received':' · Final return unconfirmed'):(p.returned?' · Your final update was received':' · Send your final update')));
 if(!j.peers.length)list.push('No live receipts. Confirm file returns separately.');
 return list.join(' · ');
}
function outstanding(){
 const v=info(),j=journal(v);
 return !!(v.id&&(v.conflicts||unsent(v,j)||!j.peers.length||j.peers.some(p=>v.host?!p.final:!p.returned)));
}
const live=s=>s&&attached(s)&&s.link?.state==='connected'&&s.ready;
const errorText=e=>String(e?.message||e||'The transfer stopped. Try again or share a file.').slice(0,300);
const assert=(ok,reason='This update is incompatible. Use matching app versions.')=>{if(!ok)throw Error(reason)};
function announce(text){
 let toast=document.getElementById('st-announcement');
 if(!toast){toast=document.createElement('div');toast.id='st-announcement';toast.setAttribute('role','status')}
 const parent=Array.from(document.querySelectorAll('dialog[open]')).at(-1)||document.body;
 parent.append(toast);toast.textContent=text;
 clearTimeout(noticeId);noticeId=setTimeout(()=>toast.remove(),3600);
}
function report(e,s){
 if(s&&!attached(s))return;
 if(s&&s!==session){announce(s.peer.ref+' · '+errorText(e));return}
 message=errorText(e);
 if(sheet?.open)render();else announce(message);
 refresh();
}
function refresh(){
 if(!app)return;
 const v=info(),s=session;
 if(peers().some(p=>p.started&&!p.receiving&&v.id!==p.id)){disconnect('Site changed. Pair again to share this copy.');return}
 const connected=peers(),active=connected.length>0,j=journal(v);
 const n=(+v.conflicts||0)+(+v.pending||0)+(unsent(v,j)?Math.max(1,j.peers.filter(p=>!acknowledged(v,p)).length):0);
 const who=connected.length>1?connected[0].peer.ref+' +'+(connected.length-1):active?connected[0].peer.ref:v.ref;
 const friendly=active?(who||'Joined'):s?'Pairing':v.id?'Offline':'Work together';
 const label='Work together'+(active?' · Connected to '+who:s?' · Pairing':v.id?' · Disconnected':'')+(n?' · '+n+' pending':'');
 for(const el of document.querySelectorAll('[data-together]')){
  el.classList.add('st-pill');el.classList.toggle('is-live',!!active);
  if(el.getAttribute('aria-label')===label&&el.firstElementChild?.tagName.toLowerCase()==='svg')continue;
  el.setAttribute('aria-label',label);el.title=label;
  el.innerHTML=people+(s||v.id?'<i class="st-light"></i>':'')+'<span class="st-word">'+esc(friendly.slice(0,16))+'</span>'+(n?'<b class="st-num">'+n+'</b>':'');
 }
 if(sheet?.open&&phase==='live')render();
}
function changed(){
 const v=info();
 if(!v.id)return;
 const j=journal(v);j.dirty=true;
 for(const p of j.peers)p.returned=false;
 save(v,j);refresh();schedule();
}
function schedule(force=false,final=false){
 for(const s of peers())queueSend(s,force,final);
}
function queueSend(s,force=false,final=false){
 if(!live(s)||!s.started)return;
 s.force ||=force;s.final ||=final;
 clearTimeout(s.timer);s.timer=setTimeout(()=>flush(s),force?10:420);
}
function send(s,type,data={}){
 assert(attached(s),'The connection closed.');
 return s.link.send({together:1,app:app.kind,type,...data});
}
function post(s,type,data){if(attached(s))send(s,type,data).catch(e=>report(e,s))}
function retry(){for(const s of peers()){post(s,'retry');queueSend(s,true)}}
function release(s){
 links.delete(s);clearTimeout(s.timer);s.link?.close();
}
function drop(s,reason=''){
 if(!attached(s))return;
 const foreground=s===session;
 release(s);
 if(!links.size){disconnect(reason);return}
 if(foreground){
  session=Array.from(links).at(-1);
  phase='live';message=reason;stopScan();
  if(reason&&!sheet?.open)announce(reason);
 }else if(reason)announce(reason);
 refresh();
}
function disconnect(reason=''){
 session=null;
 for(const s of links)release(s);
 app?.cancelJoin?.();app?.cancel?.();
 stopScan();phase='home';message=reason;
 if(sheet?.open)render();else if(reason)announce(reason);
 refresh();
}
function current(s){
 const v=info();
 assert(v.id===s.id&&validId(v.actor)&&v.ref===s.ref,'Working copy or reference changed. Reconnect to share it.');
 return v;
}
async function flush(s){
 if(!live(s)||!s.started)return;
 if(s.busy||s.receiving){s.again=true;return}
 s.busy=true;
 const final=!!s.final,force=s.force;s.force=s.final=false;
 try{
  const before=current(s);
  if(!force&&s.lastSent===stamp(before)&&s.lastVersion===version(before))return;
  if(s===session)message='';refresh();
  const packet=await app.packet();
  const v=current(s),rev=stamp(v),seen=version(v);
  if(rev!==stamp(before)||seen!==version(before)){s.again=true;s.force=true;s.final=final;return}
  assert(!final||!v.conflicts,'Resolve outstanding conflicts before your final return.');
  await send(s,'update',{id:s.id,actor:v.actor,ref:s.ref,host:!!v.host,packet,final,seen});
  if(!attached(s))return;
  s.lastSent=rev;s.lastVersion=seen;s.sentAt=Date.now();
  if(s.peer.actor)notePeer(current(s),s.peer,{sentRev:rev,sentVersion:seen,sent:s.sentAt,
    ...(final?{returned:stamp(info())===rev}:{})});
  if(final)announce('Final update received by '+s.peer.ref);
 }catch(e){report(e,s)}
 finally{
  s.busy=false;
  if(live(s)){refresh();if(s.again){s.again=false;queueSend(s)}}
 }
}
function introduce(s){
 if(!s.checked||!s.otherChecked||s.introduced)return;
 s.introduced=true;
 const v=info();
 if(s.invite)current(s);
 post(s,'hello',{invite:s.invite,ref:s.ref,...(s.invite?{id:s.id,actor:v.actor,title:String(v.title||'Shared work').slice(0,140),host:!!v.host}:{})});
 phase='waiting';render();
}
async function incoming(s,m){
 assert(attached(s)&&m.together===1&&m.app===app.kind,'Open the same app and release on both devices.');
 if(m.type==='verify'){
  s.otherChecked=true;introduce(s);return;
 }
 assert(s.checked&&s.otherChecked&&s.introduced,'Compare both check codes before sharing.');
 if(m.type==='hello'){
  assert(!s.peer&&safeRef(m.ref)&&m.invite===!s.invite);
  assert(m.ref.toUpperCase()!==s.ref.toUpperCase()&&![...links].some(q=>q!==s&&q.peer?.ref.toUpperCase()===m.ref.toUpperCase()),'Use distinct engineer references. Close and pair again.');
  if(!s.invite){
   assert(validId(m.id)&&validId(m.actor)&&m.host===true&&typeof m.title==='string');
   s.id=m.id;s.title=m.title.slice(0,140);
  }
  s.peer={ref:m.ref,actor:s.invite?'':m.actor,id:s.id,host:!s.invite};
  phase=s.invite?'waiting':'accept';render();return;
 }
 assert(s.peer&&s.id);
 if(m.type==='accept'){
  assert(s.invite&&!s.ready&&m.id===s.id);
  const v=current(s);
  // An accepted invitation is outstanding even if a connection drops before
  // that engineer sends their first update back to the original device.
  const row=journal(v).peers.find(p=>p.ref===s.peer.ref);
  if(!row)notePeer(v,{actor:'waiting-'+crypto.randomUUID(),ref:s.peer.ref},{waiting:true,final:false});
  else notePeer(v,row,{waiting:row.waiting,final:false});
  s.ready=s.started=true;phase='live';queueSend(s,true);refresh();return;
 }
 assert(s.ready,'The other engineer has not accepted yet.');
 if(m.type==='retry'){queueSend(s,true);return}
 assert(m.type==='update'&&m.id===s.id&&s.peer.ref===m.ref&&s.peer.host===m.host&&validId(m.actor)&&typeof m.final==='boolean');
 assert(!s.peer.actor||s.peer.actor===m.actor,'The sender changed. Reconnect before continuing.');
 assert(![...links].some(q=>q!==s&&q.peer?.actor===m.actor),'This engineer is already connected.');
 const first=!s.started,prior=info();
 if(!first)current(s);
 assert(prior.actor!==m.actor,'Two copies of the same engineer record cannot pair.');
 s.receiving=true;
 try{
  const peer={...s.peer,actor:m.actor};
  await app.receive(m.packet,peer);
  assert(attached(s),'Connection closed during save. Pair again.');
  const v=current(s);
  assert(v.actor!==peer.actor&&!!v.host!==peer.host,'Check the original and working copy.');
  const delta=token(prior)!==token(v);
  s.peer=peer;s.started=true;
  const previous=journal(v).peers.find(p=>p.actor===peer.actor);
  const seen=version(v);
  // A colleague's copy may already contain the same merged state. Return
  // concurrent changes to them and forward changes to the other engineers.
  if(m.seen===seen&&s.lastSent!==undefined)s.lastVersion=seen;
  notePeer(v,peer,{received:Date.now(),final:m.final||(!delta&&!!previous?.final),
    ...(first?{returned:false}:{}),
    ...(s.lastSent!==undefined?{sentRev:s.lastSent,sentVersion:s.lastVersion,sent:s.sentAt}:{})});
  if(session===s){message='';phase='live'}
  if(v.host&&delta)for(const other of peers()){
   if(other!==s||m.seen!==seen)queueSend(other);
  }
  if(first||delta||m.final){
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(12);
   if(!sheet.open)announce(m.ref+(v.conflicts?' · Review conflicting changes':m.final?' · Final update received':' · Changes received'));
  }
  if(first)queueSend(s,true);
 }finally{
  s.receiving=false;
  if(attached(s)&&s.again){s.again=false;queueSend(s)}
  refresh();
 }
}
function createSession(invite,ref){
 const s={invite,ref,id:invite?info().id:'',started:false,lastSent:undefined};
 session=s;links.add(s);
 s.link=window.SiteLink.create({
  onMessage:m=>{
   const task=writes.then(()=>incoming(s,m));
   writes=task.catch(e=>report(e,s));
   return task;
  },
  onError:text=>{if(attached(s))report(text,s);else if(!session)report(text)},
  onState:async state=>{
   if(!attached(s))return;
   if(state==='disconnected'){drop(s,(s.peer?.ref?s.peer.ref+' disconnected. ':'Disconnected. ')+'Changes stay on this device. Reconnect to exchange updates.');return}
   if(state==='connected'){
    try{
     const code=await s.link.checkCode();if(s!==session)return;
     s.code=code;phase='verify';stopScan();render();refresh();
    }catch(e){report(e,s)}
   }
  }
 });
 return s;
}
const btn=(id,text,cls='',icon='')=>'<button type="button" class="'+cls+'" data-st="'+id+'">'+icon+esc(text)+'</button>';
const primary=(id,text,icon)=>btn(id,text,'st-primary',icon);
const p=t=>'<p>'+esc(t)+'</p>';
function stateLabel(){
 const s=session,v=info();
 if(live(s)&&peers().length>1)return 'Connected to '+peers().map(p=>p.peer.ref).join(', ');
 if(live(s))return (s.busy?'Sending to ':s.receiving?'Receiving from ':'Connected to ')+s.peer.ref;
 if(s)return s.checked?'Checking connection':'Pairing nearby';
 return v.id?'Disconnected · saved locally':'On this device';
}
function codePanel(value){
 const svg=window.SiteLink.qr(value);
 return (svg?'<div class="st-qr" aria-label="Pairing QR code">'+svg+'</div>':'')+
 '<details '+(svg?'':'open')+'><summary>Copy pairing text instead</summary><textarea readonly data-st-code aria-label="Pairing text">'+esc(value)+'</textarea>'+btn('copy','Copy pairing text')+'</details>';
}
function render(){
 if(!sheet?.open)return;
 const s=session,v=info(),jobs=app.kind==='jobs',noun=jobs?'visit':'project',j=journal(v);
 let title='Work together',body='';
 const contents=jobs?'Includes the plan, asset locations, checks, readings, notes, defects and supported photos.':'Includes the building, floors, asset positions, installation records and opening evidence.';
 const files=btn('files',jobs?'Exchange a checks file':'Exchange a project file','st-flat');
 const review=v.conflicts?primary('review','Review '+v.conflicts+(v.conflicts===1?' conflict':' conflicts')):'';
 const card=(a,b)=>'<div class="st-card"><strong>'+esc(a)+'</strong><small>'+esc(b)+'</small></div>';
 const history=j.peers.map(q=>card(q.ref+(peers().some(p=>p.peer.actor===q.actor)?' · Connected':' · Offline')+
  (v.host?(q.final?' · Final return received':' · Final return unknown'):''),
  (acknowledged(v,q)&&q.sent?'Saved on their device '+time(q.sent):'Latest changes unconfirmed')+' · '+(q.received?'Received '+time(q.received):'Waiting for their first update')+
  (q.returned?' · Your final update was received':''))).join('');
 if(phase==='home'){
  const canInvite=(jobs?v.host:!!v.title)&&(!v.id||v.host);
  const capable=window.RTCPeerConnection&&window.SiteLink&&window.isSecureContext&&crypto.subtle;
  body=review+(v.id&&unsent(v,j)?card('Waiting for a receipt','Your latest edits are saved here. Reconnect or exchange a file.'):'')+
   (canInvite?p(v.title):p('Join a colleague’s '+noun+' or open a saved '+noun+' to invite someone.'))+
   '<label for="st-ref">Your engineer reference</label><input id="st-ref" name="engineer" maxlength="64" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="e.g. WF-01" value="'+esc(v.ref||savedRef)+'">'+
   (capable?(canInvite?primary('invite','Connect a colleague',people)+btn('join','Join a colleague','',qrIcon):primary('join','Join a colleague',qrIcon))+
     '<small>Use the same Wi-Fi or hotspot. Keep both apps open. The host shares saved updates with all connected colleagues. '+esc(contents)+'</small>':
     p('This browser can’t pair directly here. Share a file to work offline.'))+
   files+(jobs?'<small>Files share checks and evidence only. Connect directly for the plan.</small>':'')+
   history+(v.id?btn('review','Review work and handover','st-flat'):'');
 }else if(phase==='busy'){
  title='Getting ready';body=p('Preparing a private connection on this network…');
 }else if(phase==='offer'||phase==='answer'){
  const invite=phase==='offer';
  title=invite?'Scan to join':'Show your reply';
  body=p(invite?'On the other device, open Work together and tap Join a colleague. Scan this code there.':'Have the inviting engineer scan this reply on their device. Keep this screen open.')+
   codePanel(s.signal)+(invite?primary('reply','Scan their reply',qrIcon):'')+p('The code contains temporary connection details only.');
 }else if(phase==='scan'){
  title=s.invite?'Scan their reply':'Scan the invitation';
  body='<video muted playsinline autoplay hidden></video>'+p('Point the camera at the code on the other screen. You can also paste the pairing text.')+
   primary('camera','Use camera',qrIcon)+'<label for="st-paste">Pairing text</label><textarea id="st-paste" autocomplete="off" spellcheck="false" placeholder="Paste here"></textarea>'+btn('apply','Use pairing text')+
   (s.invite?btn('show','Show my code','st-flat'):'');
 }else if(phase==='verify'){
  title='Do the codes match?';
  body=p('Check the six digits on both screens before sharing anything.')+
   '<div class="st-code st-card">'+s.code.slice(0,3)+' '+s.code.slice(3)+'</div>'+primary('verify','Codes match')+btn('stop','Different codes · cancel','st-flat');
 }else if(phase==='accept'){
  title='Join this '+noun+'?';
  body=card(s.title||'Shared '+noun,s.peer.ref+' invited you')+p(contents)+p('This creates a local working copy or merges with the matching one. The host shares saved changes with all connected colleagues.')+primary('accept','Join '+noun);
 }else if(phase==='live'){
  body=review+card(v.title||s.title||'Shared '+noun,s.busy?'Sending saved changes…':s.receiving?'Saving the incoming update…':!s.peer.actor||!s.started?'Waiting for the first exchange…':unsent(v,j)?'Changes waiting for a receipt':'Latest local changes acknowledged')+
   history+p('Only saved edits are shared. Each device keeps a copy. Confirm any work done after the last return.')+
   primary('done',jobs?'Back to the visit':'Back to the plan')+btn('sync','Sync now')+
   (s.started&&!v.host?btn('final','Send final update'):'')+(v.host?btn('review','Review work and handover'):'')+
   (v.host&&s.peer.actor?btn('add','Connect another colleague','',people):'');
 }else{
  title='Connecting';body=p(s.checked?'Waiting for the other engineer to confirm.':'Keep both devices open on the same network.');
 }
 if(s&&phase!=='verify')body+=btn('stop',phase==='live'?(links.size>1?'Disconnect everyone':'Disconnect'):'Cancel pairing','st-flat');
 if(s&&message&&links.size===1)body+=files;
 const scroll=sheet.scrollTop;
 sheet.innerHTML='<div class="st-wrap"><div class="st-handle"></div><header><h2 id="st-title">'+title+'</h2><button class="st-icon" type="button" data-st="close" aria-label="Close">'+closeIcon+'</button></header><div role="status" class="st-state '+(live(s)?'is-live':'')+'">'+esc(stateLabel())+'</div><div role="alert">'+esc(message)+'</div>'+body+'</div>';
 sheet.scrollTop=phase==='live'?scroll:0;
}
let cameraRun=0,operation=0;
function stopScan(){
 cameraRun++;cancelAnimationFrame(scanFrame);
 camera?.getTracks().forEach(t=>t.stop());camera=null;
}
async function scan(){
 stopScan();
 const run=cameraRun,s=session;
 try{
  assert(navigator.mediaDevices?.getUserMedia);
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
  if(run!==cameraRun){stream.getTracks().forEach(t=>t.stop());return}
  camera=stream;
  const video=sheet.querySelector('video');
  video.hidden=false;video.srcObject=stream;video.muted=true;
  await video.play();
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
  let last=0;
  function tick(t){
   if(run!==cameraRun)return;
   if(t-last>175&&video.videoWidth){
    last=t;
    const size=Math.min(video.videoWidth,video.videoHeight);
    c.width=c.height=Math.min(size,780);
    ctx.drawImage(video,(video.videoWidth-size)/2,(video.videoHeight-size)/2,size,size,0,0,c.width,c.height);
    const code=window.SiteLink.scan(c);
    if(code){apply(s,code).catch(e=>report(e,s));return}
   }
   scanFrame=requestAnimationFrame(tick);
  }
  scanFrame=requestAnimationFrame(tick);
 }catch{
  if(run===cameraRun){stopScan();report('Camera unavailable. Paste the pairing text or use a file.',s)}
 }
}
async function apply(s,value){
 stopScan();message='';
 const code=String(value).trim();
 assert(code,'Scan or paste the pairing text first.');
 phase='waiting';render();
 try{
  if(s.invite)await s.link.accept(code);
  else{
   s.signal=await s.link.answer(code);
   if(s===session&&!s.code){phase='answer';render()}
  }
 }catch(e){
  if(session===s)phase='scan';
  throw e;
 }
}
async function act(id){
 const s=session;
 if(id==='close'||id==='done')return close();
 if(id==='stop')return phase==='live'?disconnect():drop(s);
 if(id==='add'){
  const v=current(s);
  assert(v.host&&s.peer.actor&&live(s));
  message='';phase='busy';render();
  const next=createSession(true,v.ref);
  try{
   next.signal=await next.link.offer();
   if(next===session){phase='offer';render();refresh()}
  }catch(e){drop(next,errorText(e))}
  return;
 }
 if(id==='sync'){message='';retry();return}
 if(id==='final'){schedule(true,true);return}
 if(id==='review'||id==='files'){
  const ref=sheet.querySelector('#st-ref')?.value.trim()||savedRef;
  close();if(id==='files'){disconnect();app.files(ref)}else app.review();
  return;
 }
 if(id==='camera')return scan();
 if(id==='copy'){
  try{await navigator.clipboard.writeText(s.signal);sheet.querySelector('[data-st=copy]').textContent='Copied'}
  catch{sheet.querySelector('[data-st-code]').select()}
  return;
 }
 if(id==='reply'){phase='scan';render();return}
 if(id==='show'){stopScan();phase='offer';render();return}
 if(id==='apply')return apply(s,sheet.querySelector('#st-paste').value);
 if(id==='verify'){
  assert(s.code&&!s.checked);
  s.checked=true;phase='waiting';render();
  post(s,'verify');introduce(s);return;
 }
 if(id==='accept'){
  assert(s.peer&&!s.invite&&!s.ready);
  s.ready=true;phase='live';refresh();post(s,'accept',{id:s.id});return;
 }
 if(id!=='invite'&&id!=='join')return;
 const invite=id==='invite',ref=sheet.querySelector('#st-ref').value.trim();
 assert(safeRef(ref),'Enter your engineer reference, for example WF-01.');
 savedRef=ref;message='';phase='busy';render();
 const op=++operation;
 try{
  await app.prepare(ref,invite?'host':'join');
  if(op!==operation||!sheet.open)return;
  const v=info();
  if(invite)assert(v.host&&validId(v.id)&&validId(v.actor),'Invite a colleague from the original saved copy.');
  const next=createSession(invite,ref);
  if(invite)next.signal=await next.link.offer();
  if(next!==session)return;
  phase=invite?'offer':'scan';render();refresh();
 }catch(e){if(op===operation)disconnect(errorText(e))}
}
function close(){
 operation++;stopScan();sheet?.close();
 if(phase!=='live'&&phase!=='home'){if(session)drop(session);else disconnect()}
}
function open(){
 if(!app)return;
 if(!sheet){
  sheet=document.createElement('dialog');sheet.id='site-together';sheet.setAttribute('aria-labelledby','st-title');
  document.body.append(sheet);
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
  sheet.addEventListener('click',e=>{
   const button=e.target.closest('[data-st]');
   if(button){e.preventDefault();act(button.dataset.st).catch(e=>report(e))}
   else if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)close();
  });
  let start;
  sheet.onpointerdown=e=>{
   if(e.target.closest('.st-handle')){start=e.clientY;sheet.setPointerCapture(e.pointerId)}
  };
  sheet.onpointermove=e=>{if(start!=null)sheet.style.transform='translateY('+Math.max(0,e.clientY-start)+'px)'};
  sheet.onpointerup=e=>{if(start!=null&&e.clientY-start>78)close();start=null;sheet.style.transform=''};
  sheet.onpointercancel=()=>{start=null;sheet.style.transform=''};
 }
 if(sheet.open)return;
 sheet.showModal();render();sheet.querySelector('[data-st=close]')?.focus({preventScroll:true});
}
function bind(adapter){
 app=adapter;document.documentElement.dataset.stApp=app.kind;
 document.addEventListener('click',e=>{
  if(!e.target.closest?.('[data-together]'))return;
  e.preventDefault();e.stopPropagation();open();
 },true);
 let queued=false;
 const watch=new MutationObserver(records=>{
  if(queued||!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('[data-together]')||n.querySelector('[data-together]')))))return;
  queued=true;requestAnimationFrame(()=>{queued=false;refresh()});
 });
 watch.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopScan();else{refresh();if(peers().length)retry()}
 });
 window.addEventListener('pagehide',()=>{if(session)disconnect()});
 queueMicrotask(refresh);
}
window.SiteTogether=Object.freeze({bind,open,refresh,changed,retry,disconnect,status,outstanding});
})();
