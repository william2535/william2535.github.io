import {mxproFascia,sentriFascia,sentriScreen} from './test-builds/panel-faces.mjs';
import {withNativePracticeAccess,nativeAccessLines} from './test-builds/native-practice-access.mjs';
import {names,findItem} from './lab-free-board.mjs?findr_release=pair-10';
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

export async function benchSession({id,board,signal,emit=()=>{},panel=board.objects.find(o=>o.type==='panel'&&(!signal.zones[0]?.id||o.id===signal.zones[0].id))}){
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
 // Only expose the panel's own circuit. A board id need not match the
 // programmed loop address, particularly after a point has been replaced.
 const ids=[...new Set([...signal.zones.flatMap(z=>z.devices),...signal.tests.map(t=>t.id)])];
 const points=ids.map(n=>findItem(board,n)).filter(o=>['smoke','mcp'].includes(o?.type));
 const zoneNames=panel?.zoneNames||{};
 const zone=o=>Number(o?.zone)||1;
 const zones=[...new Set([...Object.keys(zoneNames).map(Number),...points.map(zone)])].filter(n=>n>0).sort((a,b)=>a-b);
 const pointKey=o=>'device:1:'+o.address;
 let manual=false;
 const pointName=o=>state.labels?.[pointKey(o)]||o.label||(o.head===false?'Base':o.sensor==='multi'?'Optical heat strobe':o.sensor==='heat'?'Heat':names[o.type])+' '+o.id;
 const zoneName=z=>state.labels?.['zone:'+z]||zoneNames[z]||'';
 const zoneText=z=>'Zone '+z+(zoneName(z)?' · '+zoneName(z):'');
 const code=o=>'L1 D'+(o.address||'?')+' · Z'+zone(o);
 const device=n=>{
  const o=findItem(board,n);
  return o?(['mcp','smoke'].includes(o.type)?code(o)+' · ':'')+pointName(o):'Practice board';
 };
 if(sentri&&zones.length)state.zone=zones[0];
 const testZones=()=>state.onTest||state.zoneTests||[];
 const disabled=(z,n)=>plus&&state.loops[1]!=='complete'||!!state.disabled?.some(e=>e.device?e.device.id===n:e.zone===Number(z));
 const canLearn=()=>!signal.alarmId&&!!points.length&&!!(signal.zones[0]?.connected??signal.zones[0]?.ok);
 let learned=false,cycle=0,allocationMs=0;
 // The Plus training engine has separate Started and Complete events.
 // Advance only an authorised, confirmed allocation on this board.
 function advanceLoop(ms){
  if(!plus||!['starting','started'].includes(state.loops[1]))return false;
  if(!canLearn()||state.onTest.length||state.disabled.length){
   state={...state,loops:{...state.loops,1:'stopped'},note:'Loop 1 stopped. Check the circuit and allocate again.'};
   return true;
  }
  allocationMs+=ms;
  let changed=false;
  if(state.loops[1]==='starting'&&allocationMs>=1000){
   state=t.press(state,'demo-loop-started:1');
   changed=true;
  }
  if(state.loops[1]==='started'&&allocationMs>=3000){
   state=t.press(state,'demo-loop-complete:1');
   if(state.loops[1]==='complete'){
    state={...state,scenario:'healthy',approved:false,note:'Loop 1 complete · '+points.length+' devices learnt.'};
    history.unshift(state.note);
    emit('program',{devices:[],learn:true});
    changed=true;
   }
  }
  return changed;
 }
 function sync(next){
  if(next.alarmId!=null&&manual){manual=false;emit('output',false)}
  if(next.alarmId!=null&&signal?.alarmId!==next.alarmId){
   const z=Number(next.alarmZone)||zone(findItem(board,next.alarmId)),test=testZones().includes(z);
   history.unshift((test?'Test':'Fire')+' · '+device(next.alarmId));
   if(test&&findItem(board,next.alarmId)?.type!=='mcp'){
    cycle=5000;
    if(plus||sentri)state.tested=[...new Set([...state.tested,z])];
   }else count++;
  }else if(next.alarmId==null&&signal?.alarmId!=null){
   history.unshift('Reset · Fire cleared');cycle=0;
  }
  history.length=Math.min(history.length,48);
  signal=next;index=0;
  advanceLoop(0);
 }
 function tick(ms){
  if(cycle){
   cycle=Math.max(0,cycle-ms);
   if(!cycle)emit('reset');
  }
  return advanceLoop(ms);
 }
 const first=signal;signal=null;sync(first);
 const locked=()=>!!(gate||state.findrNativeAccess||state.role==='al1');
 const login=()=>{
  if(plus)gate=mod.plusAccess.open(state,'demo-door');
  else state=t.beginNativeAccess(state);
 };
 // The Plus trainer's directory otherwise belongs to its own demo site.
 // Keep its existing menu navigation and handle the target/confirmation keys
 // against this board instead.
 function plusEntry(k){
  const {screen,args,field}=state,n=Number(field);
  if((screen==='loop-stop'||screen==='loop-allocate')&&k==='f2'){
   const stop=screen==='loop-stop';
   if(state.role!=='al3'||n!==1){notice='Choose Loop 1 at engineering level.';return true}
   if(state.onTest.length||state.disabled.length||signal.alarmId!=null){
    notice='End tests, restore disablements and reset the alarm first.';return true;
   }
   if(!canLearn()){notice='Check the loop return, heads and addresses.';return true}
   if(state.loops[1]!== (stop?'complete':'stopped')){
    notice=state.loops[1]==='complete'?'Stop Loop 1 before allocating.':'Check Loop 1 status.';return true;
   }
   // F2 acknowledges the training-only scope shown on the Stop screen.
   if(stop)state=t.press({...state,scenario:'service'},'demo-authorise-service');
   state=t.press(state,k);
   allocationMs=0;
   state.note=stop?'Loop 1 stopped. Allocate to restart.':'Starting Loop 1…';
   return true;
  }
  if(screen==='test-zone'&&state.loops[1]!=='complete'&&k==='f2'){
   notice='Finish allocating Loop 1 first.';return true;
  }
  if(screen==='loop-map'&&k==='f3'){
   if(n!==1||!points.length)notice='No devices found on that loop.';
   else state={...state,screen:'map-report',reportTitle:'Loop 1 · '+points.length+' devices',index:0,note:'',
    report:points.map(o=>({address:o.address,zone:zone(o),name:pointName(o),kind:o.type==='mcp'?'MCP':'Sensor'}))};
   return true;
  }
  if(screen==='save-confirm'&&k==='f2'){
   if(signal.alarmId!=null){notice='Reset the active fire before saving.';return true}
   const before=state.savedLabels;
   state=t.press(state,k);
   const devices=[],zoneNames={};
   for(const o of points)if(state.savedLabels[pointKey(o)]!==before[pointKey(o)])
    devices.push({id:o.id,label:state.savedLabels[pointKey(o)]});
   for(const z of zones)if(state.savedLabels['zone:'+z]!==before['zone:'+z])zoneNames[z]=state.savedLabels['zone:'+z];
   if(devices.length||Object.keys(zoneNames).length)emit('program',{devices,zoneNames});
   return true;
  }
  if(screen==='test-zone'&&k==='f1'){notice='Enter a zone on this practice board.';return true}
  if(k!=='f2')return false;
  const byDevice=['control-loop','edit-device-loop','device-loop'].includes(screen);
  if(!byDevice&&!['zone-entry','edit-zone','control-zone','test-zone'].includes(screen))return false;
  const o=byDevice&&n===1&&points.find(o=>o.address===args.device);
  const z=byDevice?zone(o):n;
  if(byDevice&&!o||!zones.includes(z)){notice='Choose a fitted point or zone.';return true}
  const key=o?pointKey(o):'zone:'+z;
  const title=o?'Device '+o.address:'Zone '+z;
  const label=o?pointName(o):zoneName(z);
  if(screen.startsWith('edit-')){
   state={...state,screen:'label-edit',labelKey:key,labelDraft:label,labelCursor:0,note:''};
  }else if(screen.startsWith('control-')){
   if(state.onTest.includes(z)){notice='End this zone test first.';return true}
   const changes=state.disabled.filter(e=>e.target!==key);
   notice=title+(args.enable?' enabled':' disabled');
   if(!args.enable)changes.push({target:key,zone:z,device:o?{id:o.id,address:o.address,loop:1}:null,card:1,kind:'DISABLEMENT',message:notice});
   state={...state,screen:'control-menu',disabled:changes,index:0,note:notice,args:{},field:''};
   history.unshift(notice);history.length=Math.min(history.length,48);
  }else if(screen==='test-zone'){
   if(args.on&&state.disabled.some(e=>e.zone===z)){notice='Enable this zone and its points first.';return true}
   state={...state,screen:'test-mode',field:'',tested:state.tested.filter(v=>v!==z),note:'',
    onTest:args.on?[...new Set([...state.onTest,z])]:state.onTest.filter(v=>v!==z)};
  }else state={...state,screen:'report',reportTitle:title,report:o?[code(o),label,zoneText(z)]:[zoneText(z)],note:''};
  return true;
 }
 function fieldKey(k){
  if(plus)return plusEntry(k);
  if(sentri){
   if(state.screen!=='zone-form')return false;
   if(!zones.length&&k==='menu-select'){notice='No zones on this panel.';return true}
   if(state.field!==0||!zones.length||!['plus','minus'].includes(k))return false;
   const zone=zones[(zones.indexOf(state.zone)+(k==='plus'?1:-1)+zones.length)%zones.length];
   state={...state,zone,testDraft:state.zoneTests.includes(zone)};return true;
  }
  if(state.screen==='learnSummary'&&k==='enter'&&state.role==='al3'){
   if(!canLearn())notice='Check the loop return, heads and addresses first.';
   else if(!learned){
    learned=true;
    emit('program',{devices:[],learn:true});
    history.unshift('Loop 1 learnt · '+points.length+' devices');
   }
   return true;
  }
  if(state.screen==='testZones'&&['up','down','enter'].includes(k)){
   if(!zones.length){notice='No zones on this panel.';return true}
   if(k==='enter'){
    const z=zones[index];
    state.onTest=state.onTest.includes(z)?state.onTest.filter(n=>n!==z):[...state.onTest,z];
   }else index=Math.min(zones.length-1,Math.max(0,index+(k==='up'?-1:1)));
   return true;
  }
  return false;
 }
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
   }else if(!signal.alarmId&&signal.outputs?.some(c=>c.beacon&&c.ok)&&
     (k==='board-resound'||k==='board-silence'&&(manual||!plus&&!sentri))){
    manual=k==='board-resound'||!manual;
    emit('output',manual);
    notice=manual?'Sounders active':'Sounders silenced';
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
  }else if(!locked()&&fieldKey(k))return;
  else if(!state.findrNativeAccess&&['home','status','faultZones','loopList','events','historic-log','fault-log','browseZones','browsePoint'].includes(state.screen)&&
   ['up','down','previous','next','plus','minus'].includes(k)){
   const length=['loopList','browseZones','browsePoint'].includes(state.screen)?points.length:
    ['events','historic-log'].includes(state.screen)?history.length:signal.faults.length;
   index=Math.max(0,Math.min(length-1,index+(['up','previous','minus'].includes(k)?-1:1)));
  }else if(!k.startsWith('practice-role:')&&(!k.startsWith('demo-')||k==='demo-door')){
   const from=state.screen;
   state=t.press(state,k);
   if(state.screen==='learnSummary'&&from!==state.screen)learned=false;
   if(!['faultInputs','faultDetail','browsePoint','browseZones'].includes(state.screen))index=0;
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
   const point=fire&&findItem(board,signal.alarmId),z=Number(signal.alarmZone)||zone(point);
   const rows=fire?[zoneText(z),device(signal.alarmId),signal.silenced?'Sounders silenced':'Sounders active']:[];
   if(faults.length){
    const offset=Math.min(index,faults.length-1),issue=faults[offset];
    rows.push((offset+1)+'/'+faults.length+' · '+device(issue.id),issue.message);
   }
   if(plus&&state.loops[1]!=='complete')rows.push('Loop 1 · '+state.loops[1]);
   if(state.disabled?.length)rows.push('Disabled · '+state.disabled.map(d=>d.device?'D'+d.device.address:'Z'+d.zone).join(', '));
   if(testZones().length)rows.push('Zones in test · '+testZones().join(', '));
   if(!rows.length)rows.push('Practice board',signal.tests.length+' devices available');
   lines(fire?(cycle?'TEST':'FIRE')+' · Zone '+z:faults.length?'Common fault':
    plus&&state.loops[1]!=='complete'?'Loop service':state.disabled?.length?'Disablements':testZones().length?'Zone test':'System normal',rows);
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
   if(state.screen==='loopList'||state.browse==='INPUTS'&&['browseZones','browsePoint'].includes(state.screen)){
    const item=points[index];
    lines('Loop 1 · '+points.length+' devices',item?[
     (index+1)+'/'+points.length+' · '+code(item),pointName(item),zoneText(zone(item)),
     signal.tests.some(t=>t.id===item.id)?'Available':'Check point'
    ]:['No devices found']);
   }
   if(state.screen==='learnSummary'){
    lines('Auto Learn · Loop 1',[points.length+' devices found',zones.length+' zones',
     learned?'Loop saved':canLearn()?'✓ Save loop · Esc cancel':'Check circuit before learning']);
   }
   if(state.screen==='testZones'){
    const start=Math.max(0,index-2);
    lines('Zone test · '+state.onTest.length+' active',zones.length?zones.slice(start,start+4).map((z,i)=>
     (i+start===index?'▶ ':'')+(state.onTest.includes(z)?'Test · ':'')+zoneText(z)):['No zones fitted']);
   }
   if(state.screen==='zone-form'){
    v.lines[0]='Zone [ '+state.zone+' ] '+zoneName(state.zone);
    v.note='Cycle to Test, choose + or −, then Save.';
   }
   if(plus){
    if(state.screen==='control-zone')v.lines[1]='Zones '+(zones.join(', ')||'none');
    if(state.screen==='control-loop'){
     const o=points.find(o=>o.address===state.args.device);
     v.lines=[v.lines[0],v.lines[1],o?pointName(o):'Check address','Loop 1 · F2 confirms'];
    }
    if(state.screen==='eng-loop')v.lines=['Loop 1 · '+state.loops[1],points.length+' devices',
     state.loops[1]==='complete'?'Stop before allocating':state.loops[1]==='stopped'?'Allocate to learn and restart':'Allocation in progress…'];
    if(['loop-stop','loop-allocate'].includes(state.screen)){
     v.lines=[v.lines[0],'Practice board · Loop 1 only',state.screen==='loop-stop'?
      'F2 confirms simulated loop stop':'F2 learns devices and restarts'];
    }
    if(state.screen==='active-report'){
     const rows=[...(fire?[device(signal.alarmId)]:[]),...faults.map(f=>f.message),...state.disabled.map(d=>d.message)];
     v.lines=rows.length?rows:['No active events'];
    }
    if(state.screen==='history-report')v.lines=history.length?history.slice(state.index,state.index+4):['No events yet'];
   }
  }
  if(plus&&state.screen!=='display-test')v.fireZones=fire?[Number(signal.alarmZone)||zone(findItem(board,signal.alarmId))]:[];
  for(const lamp of v.indicators||[]){
   if(plus&&state.screen==='display-test')continue;
   if(/^(Common )?Fire$/.test(lamp.label))lamp.active=fire;
   if(/^(Common )?Fault$/.test(lamp.label))lamp.active=!!faults.length;
   if(lamp.label==='Sounder silenced')lamp.active=!!signal.silenced;
   if(lamp.label==='Sounder')lamp.active=manual||fire&&!signal.silenced;
  }
  return {raw,v,plus,sentri,locked:locked(),note:notice||v.note||'',mod};
 }
 return {guide,level,press,screen,sync,disabled,tick,get signal(){return signal},get autoReset(){return cycle>0},accessCode:choices.find(c=>c.id==='al2')?.code,sounders:()=>!cycle&&!signal.silenced};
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
   for(const strip of root.querySelectorAll('[data-plus-zone]'))strip.dataset.active=String(v.fireZones.includes(+strip.dataset.plusZone));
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
  args.onRender?.(session,root);
  if(focus)Array.from(root.querySelectorAll('button')).find(b=>b.dataset.key===focus)?.focus({preventScroll:true});
 }
 root.onclick=e=>{
  const key=e.target.closest('button[data-key]');
  if(!key||key.disabled)return;
  session.press(key.dataset.key);render();
 };
 render();
 const timer=setInterval(()=>{if(session.tick(1000))render()},1000);
 return {level:session.level,guide:session.guide,disabled:session.disabled,sounders:session.sounders,
  sync(s){session.sync(s);render()},
  dispose(){clearInterval(timer);root.onclick=null;root.replaceChildren()}};
}
