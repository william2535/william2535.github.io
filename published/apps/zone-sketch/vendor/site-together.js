/* Work together. The visit/project store owns edits, this journal holds peer receipts. */
(function(){
'use strict';
let app,sheet,session,savedRef='',message='',phase='home',camera,scanFrame,noticeId,storageError=false;
// Helpers relay merged updates to their own peers. Serialise incoming writes.
const Team=globalThis.SiteTeam;
let panel=null;
const links=new Set();
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const recovering=s=>s?.link?.state==='reconnecting';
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
const stamp=v=>String(v.rev??'0'), token=v=>String(v.versionToken??v.rev??'0')+JSON.stringify(v.assignees||[]);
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
 if([...links].some(p=>p.started&&!p.receiving&&v.id!==p.id)){disconnect('Site changed. Pair again to share this copy.');return}
 const connected=peers(),active=connected.length>0,j=journal(v);
 const n=(+v.conflicts||0)+(+v.pending||0)+(unsent(v,j)?Math.max(1,j.peers.filter(p=>!acknowledged(v,p)).length):0);
 const who=connected.length>1?connected[0].peer.ref+' +'+(connected.length-1):active?connected[0].peer.ref:v.ref;
 const friendly=active?(who||'Joined'):recovering(s)?'Reconnecting':s?'Pairing':v.id?'Offline':'Work together';
 const label='Work together'+(active?' · Connected to '+who:recovering(s)?' · Reconnecting':s?' · Pairing':v.id?' · Disconnected':'')+(n?' · '+n+' pending':'');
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
 panel=null;session=null;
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
  const packet=await app.packet(s.peer);
  const v=current(s),rev=stamp(v),seen=version(v);
  if(rev!==stamp(before)||seen!==version(before)){s.again=true;s.force=true;s.final=final;return}
  assert(!final||!v.conflicts,'Resolve outstanding conflicts before your final return.');
  await send(s,'update',{id:s.id,actor:v.actor,ref:s.ref,host:!!v.host,packet,final,seen});
  if(!attached(s))return;
  s.lastSent=rev;s.lastVersion=seen;s.sentAt=Date.now();
  // A slower receipt can arrive after a concurrent merged update. Send
  // that newer version too instead of leaving the journal stale.
  const after=current(s);
  if(stamp(after)!==rev||version(after)!==seen)s.again=true;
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
   assert(validId(m.id)&&validId(m.actor)&&typeof m.host==='boolean'&&typeof m.title==='string');
   s.id=m.id;s.title=m.title.slice(0,140);
  }
  s.peer={ref:m.ref,actor:s.invite?'':m.actor,id:s.id,host:s.invite?false:m.host};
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
 // A helper can invite the original device back. Only its previously
 // pinned identity can answer as host, on the first response.
 const returningHost=s.invite&&!s.peer.actor&&m.host===true&&info().hostActor===m.actor;
 assert(m.type==='update'&&m.id===s.id&&s.peer.ref===m.ref&&(s.peer.host===m.host||returningHost)&&validId(m.actor)&&typeof m.final==='boolean');
 assert(!s.peer.actor||s.peer.actor===m.actor,'The sender changed. Reconnect before continuing.');
 assert(![...links].some(q=>q!==s&&q.peer?.actor===m.actor),'This engineer is already connected.');
 const first=!s.started,prior=info();
 if(!first)current(s);
 assert(prior.actor!==m.actor,'Two copies of the same engineer record cannot pair.');
 s.receiving=true;
 try{
  const peer={...s.peer,actor:m.actor,host:m.host,invited:!s.invite};
  await app.receive(m.packet,peer);
  assert(attached(s),'Connection closed during save. Pair again.');
  const v=current(s);
  assert(v.actor!==peer.actor&&!(v.host&&peer.host),'Check the original and working copy.');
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
  if(delta)for(const other of peers()){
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
   if(state==='disconnected'&&s.negotiating)return;
   if(state==='reconnecting'){if(s===session&&phase!=='live')render();refresh();return}
   if(state==='disconnected'){drop(s,(s.peer?.ref?s.peer.ref+' disconnected. ':'Disconnected. ')+'Changes stay on this device. Reconnect to exchange updates.');return}
   if(state==='connected'){
    if(s.code){
     if(s.started){post(s,'retry');queueSend(s,true)}
     if(s===session&&phase!=='live')render();
     refresh();return;
    }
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
 if(recovering(s))return 'Reconnecting · changes saved here';
 if(live(s)&&peers().length>1)return 'Connected to '+peers().map(p=>p.peer.ref).join(', ');
 if(live(s))return (s.busy?'Sending to ':s.receiving?'Receiving from ':'Connected to ')+s.peer.ref;
 if(s)return s.checked?'Checking connection':'Pairing nearby';
 return v.id?'Disconnected · saved locally':'On this device';
}
function codePanel(value){
 const svg=window.SiteLink.qr(value);
 return (svg?'<div class="st-qr" aria-label="Pairing QR code">'+svg+'</div>':'')+
 '<details '+(svg?'':'open')+'><summary>Copy pairing text instead</summary><textarea readonly data-st-code aria-label="Pairing text">'+esc(value)+'</textarea>'+btn('copy','Copy pairing text')+(navigator.share?btn('share-code','Share pairing text'):'')+'</details>';
}
function render(){
 if(!sheet?.open)return;
 if(panel)return; // Keep the draft and keyboard intact when a peer saves.
 const s=session,v=info(),jobs=app.kind==='jobs',noun=jobs?'visit':'project',j=journal(v);
 let title='Work together',body='';
 const contents=jobs?'Includes the plan, asset locations, checks, readings, check notes, defects and supported photos.':'Includes the building, floors, asset positions, installation records and opening evidence.';
 const files=btn('files',jobs?'Exchange a checks file':'Exchange a project file','st-flat');
 const review=v.conflicts?primary('review','Review '+v.conflicts+(v.conflicts===1?' conflict':' conflicts')):'';
 const card=(a,b)=>'<div class="st-card"><strong>'+esc(a)+'</strong><small>'+esc(b)+'</small></div>';
 const history=j.peers.map(q=>card(q.ref+(peers().some(p=>p.peer.actor===q.actor)?' · Connected':[...links].some(p=>recovering(p)&&p.peer?.actor===q.actor)?' · Reconnecting':' · Offline')+
  (v.host?(q.final?' · Final return received':' · Final return unknown'):''),
  (acknowledged(v,q)&&q.sent?'Saved on their device '+time(q.sent):'Latest changes unconfirmed')+' · '+(q.received?'Received '+time(q.received):'Waiting for their first update')+
  (q.returned?' · Your final update was received':''))).join('');
 const cameraNote='<small>On iPhone, Connect briefly uses the camera. No video is sent.</small>';
 if(phase==='home'){
  const canInvite=v.canInvite??(jobs?v.host||!!v.id:!!v.title);
  const capable=window.RTCPeerConnection&&window.SiteLink&&window.isSecureContext&&crypto.subtle;
  body=review+(v.id&&unsent(v,j)?card('Waiting for a receipt','Your latest edits are saved here. Reconnect or exchange a file.'):'')+
   (v.followUp?card('Share a linked visit','Your original report and hours stay unchanged. New checks go on the working visit.'):'' )+
   (canInvite?p(v.title):p('Join a colleague’s '+noun+' or open a saved '+noun+' to invite someone.'))+
   '<label for="st-ref">Your engineer reference</label><input id="st-ref" name="engineer" maxlength="64" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="e.g. WF-01" value="'+esc(v.ref||savedRef)+'">'+
   emailField(v)+(canInvite?teamEntry(v):'')+
   (capable?(canInvite?primary('invite','Connect a colleague',people)+(appleMobile?cameraNote+btn('manual-invite','Connect without camera','st-flat'):'')+btn('join','Join a colleague','',qrIcon):primary('join','Join a colleague',qrIcon))+
     '<small>Same Wi-Fi or hotspot · Keep both apps open.</small>':
     p('This browser can’t pair directly here. Share a file to work offline.'))+
   protectedButtons(canInvite)+
   '<details><summary>What gets shared?</summary>'+p('Title, reference, assignees and optional work emails. '+contents)+(jobs?p('Timesheets, pay and your private notebook stay on this device.'):'')+'</details>'+
   files+'<small>Plain JSON · '+(jobs?'Checks and evidence only. ':'')+'No work emails. Use a trusted route.</small>'+
   history+(v.id?btn('review','Review work and handover','st-flat'):'');
 }else if(phase==='network'){
  title='Check the connection';
  body=p('Keep both phones in this app on the same Wi-Fi. Guest networks can block nearby devices. Try a hotspot if needed.')+
   p('Safari can use the camera briefly to find a local address. Video stays on this phone.')+
   primary('retry-camera','Retry with camera',qrIcon)+btn('retry-network','Retry without camera')+
   (!s.invite?btn('rescan','Scan a new invitation','st-flat'):'');
 }else if(phase==='busy'){
  title='Getting ready';body=p('Preparing a private connection on this network…');
 }else if(phase==='offer'||phase==='answer'){
  const invite=phase==='offer';
  title=invite?'Scan to join':'Show your reply';
  body=p(invite?'On the other device, open Work together and tap Join a colleague. Scan this code there.':'Have the inviting engineer scan this reply on their device. Keep this screen open.')+
   codePanel(s.signal)+(invite?primary('reply','Scan their reply',qrIcon):'')+p('Private pairing code · valid for up to 3 minutes. Keep both apps open.');
 }else if(phase==='scan'){
  title=s.invite?'Scan their reply':'Scan the invitation';
  body='<video muted playsinline autoplay hidden></video>'+p('Scan inside this app. Centre the whole code from the other screen in the camera view.')+
   primary('camera','Use camera',qrIcon)+btn('photo','Choose a QR photo')+'<input type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif" hidden data-st-photo aria-label="QR photo"><label for="st-paste">Pairing text</label><textarea id="st-paste" autocomplete="off" spellcheck="false" placeholder="Paste here"></textarea>'+btn('apply','Use pairing text')+
   (s.invite?btn('show','Show my code','st-flat'):'');
 }else if(phase==='verify'){
  title='Do the codes match?';
  body=p('Check the six digits on both screens before sharing anything.')+
   '<div class="st-code st-card">'+s.code.slice(0,3)+' '+s.code.slice(3)+'</div>'+primary('verify','Codes match')+btn('stop','Different codes · cancel','st-flat');
 }else if(phase==='accept'){
  title='Join this '+noun+'?';
  body=card(s.title||'Shared '+noun,s.peer.ref+' invited you')+p(contents)+p('This creates a local working copy or merges with the matching one. Saved changes and optional work emails can reach the whole team.')+primary('accept','Join '+noun);
 }else if(phase==='live'){
  body=review+card(v.title||s.title||'Shared '+noun,s.busy?'Sending saved changes…':s.receiving?'Saving the incoming update…':!s.peer.actor||!s.started?'Waiting for the first exchange…':unsent(v,j)?'Changes waiting for a receipt':'Latest local changes acknowledged')+
   teamEntry(v)+history+p('Only saved edits are shared. Each device keeps a copy. Confirm any work done after the last return.')+
   primary('done',jobs?'Back to the visit':'Back to the plan')+btn('sync','Sync now')+
   (s.started&&!v.host?btn('final','Send final update'):'')+(v.host?btn('review','Review work and handover'):'')+
   (s.peer.actor?btn('add','Connect another colleague','',people)+(appleMobile?cameraNote+btn('manual-add','Connect without camera','st-flat'):''):'')+btn('protect','Share with passcode');
 }else{
  title='Connecting';body=p(s.checked?'Waiting for the other engineer to confirm.':'Keep both devices open on the same network.');
 }
 if(recovering(s)){
  title='Reconnecting';
  body=p('Keep both apps open on the same Wi-Fi. Changes stay on this device while we try to reconnect.')+
   (phase==='live'?primary('done',jobs?'Back to the visit':'Back to the plan'):'');
 }
 if(s&&(phase!=='verify'||recovering(s)))body+=btn('stop',phase==='live'?(links.size>1?'Disconnect everyone':'Disconnect'):'Cancel pairing','st-flat');
 if(s&&message&&links.size===1)body+=files;
 const scroll=sheet.scrollTop;
 sheet.innerHTML='<div class="st-wrap"><div class="st-handle"></div><header><h2 id="st-title">'+title+'</h2><button class="st-icon" type="button" data-st="close" aria-label="Close">'+closeIcon+'</button></header><div role="status" class="st-state '+(live(s)?'is-live':'')+'">'+esc(stateLabel())+'</div><div role="alert">'+esc(message)+'</div>'+body+'</div>';
 sheet.scrollTop=phase==='live'?scroll:0;
}
// Keep passcodes, attachments and unsent drafts in this dialog only.
const ownEmail=v=>v.assignees?.find(r=>r.actor===v.actor&&r.ref===v.ref)?.email||'';
const fieldValue=id=>sheet.querySelector('#st-'+id)?.value.trim();
const input=(id,label,value='',type='text',max=64)=>'<label for="st-'+id+'">'+esc(label)+'</label><input id="st-'+id+'" maxlength="'+max+'" type="'+type+'" autocomplete="off" spellcheck="false" autocapitalize="none" value="'+esc(value)+'">';
function emailField(v){
 const address=ownEmail(v);
 return '<details class="st-email"><summary>'+(address?'Work email · '+esc(address):'Add work email · optional')+'</summary>'+
  input('email','Your work email',address,'email',254)+
  '<small>Add this if you want updates. Colleagues can see it and pass it on with the work. No account needed.</small></details>';
}
function credentials(v){
 const ref=fieldValue('ref')??v.ref??'';
 let email=fieldValue('email');
 if(!email&&!ownEmail(v)||ref!==v.ref&&email===ownEmail(v))email=undefined;
 if(email)assert(Team.validEmail(email),'Check your work email or leave it empty.');
 return {ref,email};
}
function teamEntry(v){
 const rows=Team.merge(v.assignees),n=rows.length;
 return '<button type="button" class="st-crew" data-st="crew">'+people+'<span>Assignees'+(n?' · '+n:'')+
  '<small>'+esc(n?rows.slice(0,3).map(r=>r.ref).join(' · ')+(n>3?' +'+(n-3):''):'Add a colleague or email an update')+'</small></span><b aria-hidden="true">›</b></button>';
}
const protectedButtons=invite=>'<div class="st-pair st-files">'+(invite?btn('protect','Share with passcode'):'')+btn('unlock','Open protected file')+'</div>';
function roster(v){
 return Team.merge(v.assignees,Team.seed(journal(v).peers.filter(p=>!p.waiting).map(p=>p.ref)));
}
function drawPanel(){
 const v=info(),d=panel,rows=roster(v),mine=rows.find(r=>r.actor===v.actor);
 const {addresses,missing}=Team.recipients(rows,v.actor);
 let title='Assignees',body='',back='back';
 const warn='<small>Send the passcode separately. Anyone with the file and passcode can open the working copy and share it again.</small>';
 const pass=input('pass','File passcode · 10 or more characters','','password',160)+btn('reveal','Show passcode','st-flat');
 const file='a protected '+(app.kind==='jobs'?'Jobs':'Zone Sketch')+' file';
 if(d.page==='crew'){
  body='<strong>'+esc(v.title)+'</strong>'+
   (addresses.length?primary('all','Email all · '+addresses.length):'')+
   (missing.length?'<small>No work email for '+esc(missing.join(', '))+'.</small>':'')+
   '<div class="st-list">'+rows.map((row,i)=>{
    const me=row.actor===v.actor,manual=row.actor.startsWith('desk-');
    return '<div class="st-person"><span class="st-avatar">'+esc(row.ref.slice(0,2).toUpperCase())+'</span><div><strong>'+esc(row.ref)+(me?' · You':'')+'</strong><small>'+esc(row.email||'No work email')+'</small></div>'+
     (me?btn('me','Edit'):row.email?btn('person-'+i,'Email')+(manual?btn('edit-'+i,'Edit','st-flat'):''):manual?btn('edit-'+i,'Add email'):'')+'</div>';
   }).join('')+'</div>'+
   (!mine?btn('me','Set up my reference'):'')+
   btn('new','Add assignee','',people)+(v.canInvite?btn('protect','Share with passcode'):'')+
   '<small>Work emails are optional. Remove yours under Edit. Changes reach colleagues on the next sync. Older copies may retain earlier details.</small>';
  d.rows=rows;
 }else if(['me','new','edit'].includes(d.page)){
  title=d.page==='me'?'My details':d.page==='new'?'Add assignee':'Assignee details';
  back='crew';
  const me=d.page==='me',row=me?d.fields:d.row||{};
  body=input('who',me?'Your engineer reference':'Engineer reference',row.ref)+
   input('address','Work email · optional',row.email??(me?ownEmail(v):''),'email',254)+
   '<small>'+(me?'Leave blank to participate without email.':'Only enter a work email your colleague agreed to share.')+' These details are visible to everyone sharing this work.</small>'+
   primary('save-person','Save details');
  if(d.page==='edit')body=body.replace('id="st-who"','id="st-who" readonly');
  if(!me&&!d.fields.ref)body=input('owner','Your engineer reference')+body;
 }else if(d.page==='draft'){
  title='Email update';back='crew';
  body='<strong>'+(d.to.length>1?'Bcc · ':'To · ')+esc(d.to.join(', '))+'</strong>'+
   (d.missing.length?'<small>Skipped without email · '+esc(d.missing.join(', '))+'</small>':'')+
   input('subject','Subject',d.subject,'text',160)+
   '<label for="st-body">Your update</label><textarea id="st-body" rows="7" maxlength="6000">'+esc(d.body)+'</textarea>'+
   '<small>Review the summary before sending in your email app. It contains plain text only. For an editable copy, save '+file+' below and attach it in Mail.</small>'+
   primary('mail','Open email app')+btn('copy-update','Copy update')+
   (v.canInvite?btn('protect','Prepare attachment'):'');
 }else if(d.page==='protect'){
  title='Share with passcode';back=d.to?'draft':'back';
  body='<strong>'+esc(v.title)+'</strong>'+p(app.kind==='jobs'?'Share the visit, available inspection plan, checks, photos and assignees. Timesheets stay private.':'Share the working drawing, survey records, evidence and assignees.')+
   (!d.fields.ref?input('owner','Your engineer reference'):'')+pass+warn+primary('encrypt','Create protected file');
 }else if(d.page==='ready'){
  title='Protected file ready';back=d.to?'draft':'back';
  body=p(d.file.name+' · '+Math.max(1,Math.ceil(d.file.size/1024))+' KB')+warn+
   (navigator.canShare?.({files:[d.file]})?primary('native','Share file'):'')+
   btn('download','Save file')+p('Your colleague can open it under Work together → Open protected file.');
 }else if(d.page==='unlock'){
  title='Open protected file';
  body='<label for="st-file">Choose '+file+'</label><input id="st-file" type="file">'+pass+primary('decrypt','Unlock and review');
 }else if(d.page==='confirm'){
  title='Review shared work';
  body=p(d.data.title)+p('From '+d.data.ref+' · This saves a working copy or merges changes into the matching copy.')+
   input('owner','Your engineer reference',d.fields.ref)+input('address','Your work email · optional',d.fields.email??'','email',254)+
   '<small>Your work email is shared with this team only if you add one. Check the sender before joining.</small>'+primary('import','Accept and save');
 }
 sheet.innerHTML='<div class="st-wrap"><div class="st-handle"></div><header><h2 id="st-title">'+title+'</h2><button type="button" class="st-icon" data-st="close" aria-label="Close">'+closeIcon+'</button></header><div role="alert"></div>'+body+btn(back,back==='draft'?'Back to email':'Back','st-flat')+'</div>';
 sheet.scrollTop=0;
}
function teamMessage(text){
 const el=sheet.querySelector('[role=alert]');
 if(el){el.textContent=text;sheet.scrollTop=0}
}
function resetPanel(){
 const fields=panel.fields,v=info();
 panel=null;message='';render();sheet.scrollTop=0;
 if(!v.id&&phase==='home'){
  sheet.querySelector('#st-ref').value=fields.ref;
  sheet.querySelector('#st-email').value=fields.email??ownEmail(v);
 }
}
async function teamAction(id){
 const d=panel,v=info();
 if(d.busy)return;
 const show=page=>{d.page=page;drawPanel()};
 if(id==='back')return resetPanel();
 if(id==='reveal'){
  const el=sheet.querySelector('#st-pass');
  el.type=el.type==='password'?'text':'password';
  sheet.querySelector('[data-st=reveal]').textContent=el.type==='password'?'Show passcode':'Hide passcode';return;
 }
 const verified=ref=>{assert(safeRef(ref),'Enter a short engineer reference.');return ref};
 const address=()=>{
  const email=fieldValue('address')||'';
  assert(!email||Team.validEmail(email),'Check the work email or leave it blank.');return email;
 };
 function guard(){assert(panel===d&&sheet.open,'Reopen Work together.')}
 try{
  d.busy=true;
  assert(d.id===v.id&&d.actor===v.actor,'The open work changed. Close and reopen Work together.');
  if(id==='draft'||id==='crew'||id==='new'||id==='me'){
   if(id==='crew'){delete d.to;delete d.file}
   if(id==='new')delete d.row;
   return show(id);
  }
  if(id.startsWith('edit-')){d.row=d.rows[Number(id.slice(5))];return show('edit')}
  if(id==='save-person'){
   const owner=d.page==='me',ref=verified(fieldValue('who')),email=address();
   let details=d.fields;
   if(owner){
    assert(!roster(v).some(r=>!r.actor.startsWith('desk-')&&r.actor!==v.actor&&r.ref.toUpperCase()===ref.toUpperCase()),'Another engineer already uses that reference.');
    if(links.size&&ref!==v.ref)throw Error('Disconnect before changing your reference. You can still update your email.');
    details={ref,email};
   }else{
    details={...details,ref:verified(fieldValue('owner')||details.ref)};
    const existing=roster(v).find(r=>r.ref.toUpperCase()===ref.toUpperCase());
    assert((!existing||existing.actor===d.row?.actor)&&ref.toUpperCase()!==details.ref.toUpperCase(),'That reference is already assigned.');
   }
   if(!v.id||v.followUp){await app.prepare(details.ref,app.kind==='jobs'?'crew':'host',details.email);guard()}
   const now=info();
   d.id=now.id;d.actor=now.actor;
   let rows=Team.self(roster(now),now.actor,details.ref,details.email);
   if(!owner){
    const actor=d.row?.actor||Team.seed([ref])[0].actor;
    rows=Team.self(rows,actor,ref,email);
   }
   await app.setAssignees(rows);guard();
   d.fields=details;changed();return show('crew');
  }
  if(id==='all'||id.startsWith('person-')){
   const all=id==='all',r=all?null:d.rows[Number(id.slice(7))],list=roster(v);
   const group=Team.recipients(list,v.actor);
   if(!all)assert(list.some(x=>x.actor===r.actor&&x.email===r.email),'Details changed. Check the assignee list again.');
   d.to=all?group.addresses:[r.email];d.missing=all?group.missing:[];
   assert(d.to.length,'No work emails available yet.');
   d.subject=(v.title||'Site')+' · '+(app.kind==='jobs'?'Job update':'Drawing update');
   const lines=(app.summary?.()||[]).filter(Boolean);
   d.body=[(all?'Hi everyone,':'Hi '+r.ref+','),'',v.title+' · '+new Date().toLocaleDateString('en-GB'),...lines.slice(0,10),
    ...(lines.length>10?['+ '+(lines.length-10)+' more changes']:[]),'',d.fields.ref||v.ref||''].join('\n');
   return show('draft');
  }
  if(['mail','copy-update','protect'].includes(id)&&d.page==='draft'){
   d.subject=fieldValue('subject');d.body=sheet.querySelector('#st-body').value;
   if(id==='copy-update'){
    try{await navigator.clipboard.writeText(d.body);teamMessage('Update copied.')}
    catch{sheet.querySelector('#st-body').select();teamMessage('Select Copy to use the update elsewhere.')}
    return;
   }
   if(id==='mail'){
    const url=Team.mailto(d.to,d.subject,d.body);
    assert(url.length<8000,'Shorten the draft or copy it into your email app.');
    window.location.href=url;return;
   }
  }
  if(id==='protect')return show('protect');
  if(id==='encrypt'||id==='decrypt'){
   const code=sheet.querySelector('#st-pass').value;
   assert(code.trim().length>=10,'Use a separate passcode of at least 10 characters.');
   if(id==='encrypt'){
    const ref=verified(fieldValue('owner')||d.fields.ref);
    if(!session){await app.prepare(ref,'host',d.fields.email);guard()}
    const now=info();
    d.id=now.id;d.actor=now.actor;
    const packet=await app.packet({host:false,file:true});guard();
    const data={id:now.id,actor:now.actor,host:!!now.host,ref:now.ref,title:now.title,packet};
    const blob=await Team.protect(app.kind,data,code);guard();
    d.file=new File([blob],(app.kind==='jobs'?'Jobs':'Zone-Sketch')+'-'+new Date().toISOString().slice(0,10)+'.work',{type:blob.type});
    return show('ready');
   }
   const data=await Team.unlock(app.kind,sheet.querySelector('#st-file').files[0],code);guard();
   assert(data&&validId(data.id)&&validId(data.actor)&&safeRef(data.ref)&&typeof data.host==='boolean'&&typeof data.title==='string'&&data.packet,'Invalid shared work file.');
   d.data=data;return show('confirm');
  }
  if(id==='import'){
   const ref=verified(fieldValue('owner')),email=address();
   const {actor,ref:sender,id:workId,host,packet}=d.data;
   assert(ref.toUpperCase()!==sender.toUpperCase(),'Use a different reference from the sender.');
   await app.prepare(ref,'join',email||undefined);guard();
   await app.receive(packet,{actor,ref:sender,id:workId,host,file:true});guard();
   savedRef=ref;panel=null;phase='home';message='Saved here. Send a protected file back to return your changes.';render();refresh();return;
  }
  if(id==='native')return await navigator.share({files:[d.file]});
  if(id==='download'){
   const anchor=document.createElement('a'),url=URL.createObjectURL(d.file);
   anchor.href=url;anchor.download=d.file.name;sheet.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return;
  }
 }catch(e){
  if(panel===d&&e.name!=='AbortError'){
   if(id==='import'){app.cancelJoin?.();app.cancel?.()}
   teamMessage(errorText(e));
  }
 }finally{d.busy=false}
}

let cameraRun=0,operation=0,frameDeadline;
function pauseScan(){
 cameraRun++;cancelAnimationFrame(scanFrame);clearTimeout(frameDeadline);
 const video=sheet?.querySelector('video');
 if(video){video.pause();video.srcObject=null;video.hidden=true}
}
function stopScan(){
 pauseScan();
 camera?.getTracks().forEach(t=>t.stop());camera=null;
}
async function startCamera(){
 stopScan();
 const run=cameraRun;
 const stream=await navigator.mediaDevices.getUserMedia({
  video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false
 });
 if(run!==cameraRun){stream.getTracks().forEach(t=>t.stop());return}
 camera=stream;
 return stream;
}
const cameraHelp='Camera unavailable. Allow camera access in browser settings or choose a QR photo, paste the pairing text or exchange a file.';
async function scan(){
 const pending=startCamera(),run=cameraRun,s=session;
 try{
  const stream=await pending;
  if(!stream||run!==cameraRun)return;
  const video=sheet.querySelector('video');
  video.muted=true;video.playsInline=true;video.hidden=false;video.srcObject=stream;
  const button=sheet.querySelector('[data-st=camera]');
  button.textContent='Stop camera';button.dataset.st='stop-camera';
  const fail=()=>{if(run===cameraRun){stopScan();report(cameraHelp,s)}};
  frameDeadline=setTimeout(fail,8000);
  stream.getVideoTracks()[0]?.addEventListener('ended',fail,{once:true});
  await video.play();
  if(run!==cameraRun)return;
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
  let last=0;
  function tick(t){
   if(run!==cameraRun)return;
   if(t-last>175&&video.readyState>=2&&video.videoWidth&&video.videoHeight){
    clearTimeout(frameDeadline);
    last=t;
    const size=Math.min(video.videoWidth,video.videoHeight);
    c.width=c.height=Math.min(size,1000);
    try{
     ctx.drawImage(video,(video.videoWidth-size)/2,(video.videoHeight-size)/2,size,size,0,0,c.width,c.height);
    }catch{fail();return}
    const code=window.SiteLink.scan(c);
    if(code){apply(s,code).catch(e=>report(e,s));return}
   }
   scanFrame=requestAnimationFrame(tick);
  }
  scanFrame=requestAnimationFrame(tick);
 }catch{
  if(run===cameraRun){stopScan();report(cameraHelp,s)}
 }
}
async function photo(file){
 stopScan();
 const s=session,run=cameraRun;
 assert(file.size<=16*1024*1024&&/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type),'Choose a photo or screenshot up to 16 MB.');
 const image=new Image(),url=URL.createObjectURL(file);
 try{
  image.src=url;
  try{await image.decode()}catch{throw Error('Could not open this photo. Try a PNG screenshot.')}
  if(run!==cameraRun||s!==session||phase!=='scan')return;
  const w=image.naturalWidth,h=image.naturalHeight;
  assert(w&&h&&w*h<=50000000,'Try a smaller screenshot of the code.');
  const scale=Math.min(1,1600/Math.max(w,h));
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  canvas.getContext('2d',{willReadFrequently:true}).drawImage(image,0,0,canvas.width,canvas.height);
  const code=window.SiteLink.scan(canvas);
  canvas.width=canvas.height=0;
  assert(code,'No code found. Crop the photo around the whole QR code and try again.');
  await apply(s,code);
 }finally{URL.revokeObjectURL(url)}
}
// Keep a camera the user selected active during local discovery on Safari.
// This is never added to the peer. Release it before showing either QR.
async function prepareCode(s,value='',withCamera=false){
 s.negotiating=true;
 s.retryValue=value;
 phase='busy';message='';render();
 try{
  if(withCamera){
   const request=startCamera(),run=cameraRun;
   try{await request}catch{/* Camera denied. Try private discovery without it. */}
   if(s!==session)return;
   if(run!==cameraRun)throw Error('Pairing interrupted. Try again.');
  }
  s.signal=await (s.invite?s.link.offer():s.link.answer(value));
  if(s!==session||s.code)return;
  phase=s.invite?'offer':'answer';
  s.retryValue='';
 }catch(e){
  if(s!==session)return;
  if(e.code==='NO_LOCAL_ADDRESS'){
   phase='network';
   message=errorText(e);
  }else if(!s.invite){
   phase='scan';message=errorText(e);
  }else{drop(s,errorText(e));return}
 }finally{
  s.negotiating=false;
  if(s===session){stopScan();render();refresh()}
 }
}
async function apply(s,value){
 const code=String(value).trim();
 if(!code){stopScan();throw Error('Scan or paste the pairing text first.')}
 message='';
 if(!s.invite){pauseScan();return prepareCode(s,code)}
 stopScan();phase='waiting';render();
 try{await s.link.accept(code)}
 catch(e){if(session===s){phase='scan';report(e,s)}}
}
async function act(id){
 const s=session;
 if(panel&&id!=='close')return teamAction(id);
 if(id==='close'||id==='done')return close();
 if(['crew','protect','unlock'].includes(id)){
  const v=info(),fields=credentials(v);
  panel={page:id,fields,id:v.id,actor:v.actor,title:v.title};
  return drawPanel();
 }
 if(id==='stop')return phase==='live'?disconnect():drop(s);
 if(id==='add'||id==='manual-add'){
  const v=current(s);
  assert(s.peer.actor&&live(s));
  return prepareCode(createSession(true,v.ref),'',appleMobile&&id==='add');
 }
 if(id==='retry-camera'||id==='retry-network')return prepareCode(s,s.retryValue,id==='retry-camera');
 if(id==='rescan'){message='';phase='scan';render();return}
 if(id==='stop-camera'){stopScan();render();return}
 if(id==='photo'){stopScan();render();sheet.querySelector('[data-st-photo]').click();return}
 if(id==='share-code'){
  try{await navigator.share({text:s.signal})}
  catch(e){if(e.name!=='AbortError')report('Copy the pairing text and send it privately.',s)}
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
 if(!['invite','manual-invite','join'].includes(id))return;
 const invite=id!=='join',{ref,email}=credentials(info());
 assert(safeRef(ref),'Enter your engineer reference, for example WF-01.');
 savedRef=ref;message='';phase='busy';render();
 const op=++operation;
 try{
  await app.prepare(ref,invite?'host':'join',email);
  if(op!==operation||!sheet.open)return;
  const v=info();
  if(invite)assert(validId(v.id)&&validId(v.actor),'Open a saved working copy to invite a colleague.');
  const next=createSession(invite,ref);
  if(invite)return prepareCode(next,'',appleMobile&&id==='invite');
  phase='scan';render();refresh();
 }catch(e){if(op===operation)disconnect(errorText(e))}
}
function close(){
 panel=null;operation++;stopScan();sheet?.close();sheet?.replaceChildren();
 if(phase!=='live'&&phase!=='home'){if(session)drop(session);else disconnect()}
}
function open(){
 if(!app)return;
 if(!sheet){
  sheet=document.createElement('dialog');sheet.id='site-together';sheet.setAttribute('aria-labelledby','st-title');
  document.body.append(sheet);
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
  sheet.addEventListener('change',e=>{
   if(e.target.matches('[data-st-photo]')&&e.target.files[0])photo(e.target.files[0]).catch(e=>report(e));
  });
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
 window.addEventListener('jobs-lock',()=>{savedRef='';close()});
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
  if(document.hidden){
   stopScan();
   if(phase==='scan'&&sheet?.querySelector('[data-st=stop-camera]'))render();
  }else{refresh();if(peers().length)retry()}
 });
 window.addEventListener('pagehide',()=>{if(session)disconnect()});
 queueMicrotask(refresh);
}
window.SiteTogether=Object.freeze({bind,open,refresh,changed,retry,disconnect,status,outstanding});
})();
