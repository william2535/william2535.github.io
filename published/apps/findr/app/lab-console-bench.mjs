import {mxproFascia,sentriFascia,sentriScreen} from './test-builds/panel-faces.mjs';
import {withNativePracticeAccess,nativeAccessLines} from './test-builds/native-practice-access.mjs';
import {names,findItem} from './lab-free-board.mjs';
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(id,label,title=label)=>'<button type="button" data-key="'+esc(id)+'" aria-label="'+esc(title)+'">'+esc(label)+'</button>';

function mx4Fascia(){
  const key=(id,symbol,label)=>`<button type="button" data-key="${id}" aria-label="${label}">${symbol}</button>`;
  const inert=caption=>`<span title="${caption} (not simulated)">${caption}</span>`;
  return `<div class="mx4-cabinet" aria-label="Interactive Advanced Mx-4200 front">
    <div class="mx4-bezel">
      <div class="mx4-plate" aria-hidden="true"><b>Advanced</b><span>FIRE ALARM CONTROL PANEL</span><small>MxPro 4 · Mx-4200</small></div>
      <div class="lcd mx4-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="mx4-indicators">
        <ul class="leds mx4-leds" role="list" aria-label="Simulated panel lamps"></ul>
        <div class="mx4-operations" aria-label="Recognition only">${['Reset','Mute','Silence / Resound','Evacuate'].map(inert).join('')}</div>
      </div>
      <div class="mx4-keys">
        <div class="mx4-arrows" role="group" aria-label="Navigation keys">
          ${key('up','↑','Up')}${key('left','←','Left')}${key('enter','✓','Select')}${key('right','→','Right')}${key('down','↓','Down')}
        </div>
        <div class="mx4-numberpad" role="group" aria-label="Numeric keypad">
          ${Array.from({length:9},(_,i)=>key('digit-'+(i+1),String(i+1),String(i+1))).join('')}${key('esc','Esc','Escape')}${key('digit-0','0','0')}${key('menu','▤','Menu')}
        </div>
      </div>
    </div>
    <span class="mx4-lock" aria-hidden="true"></span>
  </div>`;
}
function mx4Display(screen){
  const selection=' class="mx4-highlight" aria-current="true"';
  const rows=screen.matrix
    ? `<div class="mx4-matrix"${screen.title==='Print Menu'?' data-mx-print-grid':''} style="--mx4-cols:${screen.matrix[0].length}">${screen.matrix.flatMap((row,r)=>row.map((cell,c)=>
        `<span${r===screen.selected[0]&&c===screen.selected[1]?selection:''}>${esc(cell||'')}</span>`)).join('')}</div>`
    : screen.lines.map(line=>{
      const selected=line.startsWith('[')&&line.endsWith(']');
      return `<p${selected?selection:''}>${esc(selected?line.slice(1,-1):line)}</p>`;
    }).join('');
  return `<div class="mx4-lcd-heading"><strong>${esc(screen.title)}</strong>${screen.meta?`<span>${esc(screen.meta)}</span>`:''}</div>${rows}`;
}

const trainers={
 mxpro4:()=>import('./test-builds/mxpro4.mjs'),
 mxpro5:()=>import('./test-builds/mxpro5.mjs'),
 'gent-vigilon-plus':()=>import('./test-builds/gent-vigilon-plus.mjs'),
 'gent-sentri-one':()=>import('./test-builds/gent-sentri-one.mjs')
};

export async function benchSession({id,board,signal,emit}){
 const mod=await trainers[id]();
 const plus=!!mod.plusAccess,sentri=id==='gent-sentri-one';
 const t=plus?mod.trainer:withNativePracticeAccess(mod.trainer);
 let state=t.initialState('al1'),gate=null,notice='',index=0,history=[],count=0;
 const level=()=>gate||state.findrNativeAccess?'Locked':'Level '+state.role.slice(2);
 const choices=plus?mod.plusAccess.choices:t.nativeAccessChoices;
 const guide=[plus?'Open the door with the round key. Enter the code and press Enter. Close the door to lock.':
  sentri?'Press Back at the status screen. Use + or − for each digit, Cycle to move and Menu to confirm.':
  'Press Esc at the status screen. Type the code and press ✓. Use Menu to browse.',
  'FINDR practice codes only',...choices.map(c=>c.label+' · '+c.code),
  'Silence and reset are available after sign-in. The board supplies the active events. Wider menu exercises use training data.'].join('\n');
 function device(n){
  const o=findItem(board,n);
  return o?(o.head===false?'Base':o.sensor==='heat'?'Heat':names[o.type])+' '+o.id:'Practice board';
 }
 function sync(next){
  if(next.alarmId!=null&&signal?.alarmId!==next.alarmId){
   history.unshift('Fire · '+device(next.alarmId));count++;
  }else if(next.alarmId==null&&signal?.alarmId!=null)history.unshift('Reset · Fire cleared');
  history.length=Math.min(history.length,48);
  signal=next;index=0;
 }
 const first=signal;signal=null;sync(first);
 const locked=()=>!!(gate||state.findrNativeAccess||state.role==='al1');
 const login=()=>{
  if(plus)gate=mod.plusAccess.open(state,'demo-door');
  else state=t.beginNativeAccess(state);
 };
 function press(k){
  const before=level();
  notice='';
  if(plus&&gate){
   const r=mod.plusAccess.press(gate,k);gate=r.gate;
   if(r.role)state=t.press(state,'practice-role:'+r.role);
  }else if(k.startsWith('board-')){
   if(locked()){
    if(!state.findrNativeAccess)login();
    notice='Enter a FINDR practice code to enable the controls.';
   }else if(!signal.alarmId)notice='No test alarm is active.';
   else if(k==='board-reset'){
    if(!signal.silenced)notice='Silence the test alarm before resetting.';
    else emit('reset');
   }else if(k==='board-silence')emit(!plus&&!sentri&&signal.silenced?'resound':'silence');
   else if(k==='board-resound')emit('resound');
   else if(k==='board-mute')notice='Panel buzzer acknowledged. Sounders are separate.';
  }else if(plus&&k==='demo-door'&&state.role==='al1')login();
  else if(!plus&&!state.findrNativeAccess&&k===t.nativeAccessSpec.back&&['home','status','reference'].includes(state.screen)){
   login();
  }else if(!state.findrNativeAccess&&['home','status','faultZones','loopList','events','historic-log'].includes(state.screen)&&
   ['up','down','previous','next','plus','minus'].includes(k)){
   index=Math.max(0,index+(['up','previous','minus'].includes(k)?-1:1));
  }else if(!k.startsWith('practice-role:')&&(!k.startsWith('demo-')||k==='demo-door')){
   state=t.press(state,k);index=0;
  }
  if(before!==level())emit('level');
 }
 function screen(){
  const raw=gate?mod.plusAccess.preview(state,gate):state;
  const v={...t.view(raw)};v.indicators=v.indicators?.map(l=>({...l}));
  const faults=signal.faults,fire=signal.alarmId!=null;
  const access=!plus&&nativeAccessLines(state,t.nativeAccessSpec);
  const lines=(title,rows)=>Object.assign(v,{title,lines:rows,selectedRow:null,legend:['',''],matrix:null,note:''});
  const summary=()=>{
   const rows=fire?[device(signal.alarmId),signal.silenced?'Sounders silenced':'Sounders active']:[];
   if(faults.length){
    const offset=Math.min(index,faults.length-1),issue=faults[offset];
    rows.push((offset+1)+'/'+faults.length+' · '+device(issue.id),issue.message);
   }
   if(!rows.length)rows.push('Practice board',signal.tests.length+' devices available');
   lines(fire?'FIRE · '+signal.alarmZone:faults.length?'Common fault':'System normal',rows);
  };
  if(access)lines(access[0],access.slice(1));
  else if(!gate){
   if(['home','status'].includes(state.screen))summary();
   if(['faultZones','faultInputs','faultDetail','fault-log'].includes(state.screen)){
    if(faults.length)summary();else lines('Faults',['No current faults']);
   }
   if(state.screen==='fire-log')lines('Fire events',fire?[device(signal.alarmId)]:['No current fires']);
   if(state.screen==='counter')lines('Alarm counter',[String(count).padStart(10,'0')]);
   if(['events','historic-log'].includes(state.screen)){
    lines('Board events',history.length?history.slice(Math.min(index,history.length-1),index+4):['No events yet']);
   }
   if(state.screen==='loopList'){
    const ids=signal.zones.flatMap(z=>z.devices);
    const start=Math.min(index,Math.max(0,ids.length-1));
    lines('Loop 1 · '+ids.length+' devices',ids.length?ids.slice(start,start+4).map(device):['No devices found']);
   }
  }
  for(const lamp of v.indicators||[]){
   if(/^(Common )?Fire$/.test(lamp.label))lamp.active=fire;
   if(/^(Common )?Fault$/.test(lamp.label))lamp.active=!!faults.length;
   if(lamp.label==='Sounder silenced')lamp.active=!!signal.silenced;
   if(lamp.label==='Sounder')lamp.active=fire&&!signal.silenced;
  }
  return {raw,v,plus,sentri,locked:locked(),note:notice||v.note||'',mod};
 }
 return {guide,level,press,screen,sync};
}

function controls(host,selector){
 for(const node of host.querySelectorAll(selector)){
  const name=node.textContent.trim();
  const k=/^reset/i.test(name)?'reset':/^silence/i.test(name)?'silence':
   /^sound alarms/i.test(name)?'resound':/^(cancel buzzer|mute)/i.test(name)?'mute':null;
  if(k)node.outerHTML=button('board-'+k,name);
 }
}
function display(v){
 const title='<strong>'+esc(v.title)+'</strong>';
 if(v.matrix)return title+'<div class="mx-menu" style="--mx-columns:'+v.matrix[0].length+'">'+v.matrix.flatMap((row,r)=>
  row.map((label,c)=>'<span'+(r===v.selected[0]&&c===v.selected[1]?' class="mx-selected" aria-current="true"':'')+'>'+esc(label)+'</span>')).join('')+'</div>';
 return title+v.lines.map(line=>'<p>'+esc(line)+'</p>').join('');
}
export async function createConsole(args){
 const {root,css,id}=args;
 const [session]=await Promise.all([benchSession(args),css('test-builds/test-builds.css'),css('lab-console-bench.css')]);
 root.className='wbench';
 function render(){
  const {raw,v,plus,sentri,note,mod}=session.screen();
  const focus=root.querySelector('button:focus')?.dataset.key;
  if(plus){
   root.innerHTML=mod.renderPlusFascia(raw,{key:button,single:true});
   root.querySelector('[data-plus-title]').textContent=v.title;
   root.querySelector('[data-plus-lines]').innerHTML=v.lines.map(l=>'<p>'+esc(l)+'</p>').join('');
   for(const lamp of root.querySelectorAll('[data-plus-lamp]')){
    lamp.dataset.active=String(!!v.indicators.find(i=>i.label===lamp.dataset.plusLamp)?.active);
   }
   controls(root,'.vp-operation .vp-inert');
   for(const key of root.querySelectorAll('button[data-key]')){
    if(!key.dataset.key.startsWith('board-'))key.disabled=!mod.plusKeyEnabled(raw,key.dataset.key,v);
    else key.disabled=!!raw.entry;
   }
  }else{
   const mx4=id==='mxpro4';
   root.innerHTML=sentri?sentriFascia():mx4?mx4Fascia():mxproFascia();
   root.querySelector('.lcd').innerHTML=sentri?sentriScreen(v):mx4?mx4Display(v):display(v);
   root.querySelector('.leds').innerHTML=v.indicators.map(l=>'<li data-color="'+esc(l.color)+'" data-active="'+!!l.active+'"><b></b>'+esc(l.label)+'</li>').join('');
   controls(root,'.mx-printed span,.mx4-operations span,.sentri-faux');
   root.querySelector('.mx4-operations')?.setAttribute('aria-label','Panel operations');
  }
  const msg=document.createElement('p');msg.className='wbench-note';
  msg.setAttribute('role','status');msg.textContent=note;root.append(msg);
  if(focus)Array.from(root.querySelectorAll('button')).find(b=>b.dataset.key===focus)?.focus({preventScroll:true});
 }
 root.onclick=e=>{
  const key=e.target.closest('button[data-key]');
  if(!key||key.disabled)return;
  session.press(key.dataset.key);render();
 };
 render();
 return {level:session.level,guide:session.guide,
  sync(s){session.sync(s);render()},
  dispose(){root.onclick=null;root.replaceChildren()}};
}
