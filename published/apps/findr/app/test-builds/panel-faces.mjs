// Shared original Test Lab cabinet and screen renderers. No state, routing or storage.
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function mxproFascia() {
  const key = (id,label,name=label) => `<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  return `<div class="mx-enclosure" aria-label="Interactive UK MxPro 5 front panel">
    <div class="mx-face">
      <div class="mx-left">
        <div class="lcd mx-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="mx-status">
          <ul class="leds mx-leds" role="list" aria-label="Simulated indicators"></ul>
          <div class="mx-printed" aria-label="Panel status controls">${key('more-alarms','MORE ALARMS','More alarms')}<span>MUTE</span><span>SILENCE</span><span>RESET</span><span>LED TEST</span></div>
        </div>
      </div>
      <div class="mx-keydeck">
        <div class="mx-arrows" role="group" aria-label="Panel navigation">
          ${key('up','↑','Up')}${key('left','←','Left')}${key('enter','✓','Select')}${key('right','→','Right')}${key('down','↓','Down')}
        </div>
        <div class="mx-digits" role="group" aria-label="Panel number keys">
          ${[1,2,3,4,5,6,7,8,9].map(n=>key('digit-'+n,n,String(n))).join('')}${key('esc','ESC')}${key('digit-0','0')}${key('menu','MENU')}
        </div>
      </div>
      <div class="mx-aux" aria-label="Panel labels, not interactive"><span>FIRE ROUTING</span><span>SOUNDER STATUS</span><span>PRE-ALARM</span><span>SYSTEM FAULT</span><span>RESOUND</span><span>EVACUATE</span></div>
    </div>
    <span class="mx-badge" aria-hidden="true">MxPro⁵</span>
    <span class="mx-lock" aria-hidden="true"></span>
  </div>`;
}

export function sentriFascia(){
  const key=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  const inactive=label=>`<span class="sentri-faux" title="${label} (not simulated)">${label}<i aria-hidden="true"></i></span>`;
  const lamps=['Disablement','Test','Delay','Verify','System Fault','Power Fault','Sounder Fault','Sounder Disablement',
    ...Array.from({length:16},(_,i)=>'Zone '+(i+1))];
  return `<div class="sentri-case" aria-label="Interactive SMS SenTRI ONE control panel">
    <div class="sentri-face">
      <div class="lcd sentri-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="sentri-keys" role="group" aria-label="Front panel controls">
        ${key('menu-select','❘','Menu')}${key('minus','−','Previous record')}${key('cycle','⟳','Next menu option')}
        ${key('plus','+','Next record')}${key('quit','❘','Back')}
      </div>
      <div class="sentri-emergency">${['Cancel Buzzer','Reset','Sound Alarms','Silence Alarms'].map(inactive).join('')}</div>
      <div class="sentri-lamps" aria-label="Status and zone indicators">${lamps.map((label,i)=>
        `<span class="${i>=8?'sentri-zone':''}" data-sentri-lamp="${label}"><i aria-hidden="true"></i>${label}</span>`).join('')}</div>
      <ul class="leds sentri-leds" role="list" aria-label="Simulated common indicators"></ul>
    </div>
    <div class="sentri-badge" aria-hidden="true"><b>SenTRI</b> one</div>
  </div>`;
}

export function sentriScreen(screen){
  if(screen.displayTest)return '<div class="sentri-display-blank" role="img" aria-label="Cleared LCD during the visual check"></div>';
  return `<small class="sentri-clock" aria-hidden="true">${esc(screen.clockLabel||'11:30 Wed 02/12/26')}</small>
    <strong>${esc(screen.title)}</strong><div class="sentri-rows">${screen.lines.map((line,i)=>
    `<p${i===screen.selectedRow?' class="sentri-selected" aria-current="true"':''}>${esc(line)}</p>`).join('')}</div>
    <div class="sentri-legend"><span>${esc(screen.legend[0])}</span><span>${esc(screen.legend[1])}</span></div>`;
}

export function castZfpFascia(){
  const lamp=(label,display=label)=>`<span class="cast-zfp-lamp" data-cast-lamp="${label}"><i></i>${display}</span>`;
  return `<div class="cast-zfp-case" aria-label="CAST ZFP standard cabinet with Z41/CA touchscreen">
    <div class="cast-zfp-door">
      <div class="cast-zfp-blank" aria-hidden="true"></div>
      <div class="cast-zfp-module">
        <div class="cast-zfp-bank" aria-hidden="true">
          ${['Power','Supply Fault','Access','System Fault','Sounder Fault','Network Fault','Delays Running'].map(label=>lamp(label)).join('')}
          ${Array.from({length:5},()=>'<span class="cast-zfp-lamp cast-spare"><i></i></span>').join('')}
        </div>
        <div class="lcd cast-zfp-screen" aria-label="CAST ZFP touchscreen"></div>
        <div class="cast-zfp-bottom" aria-hidden="true"><i class="cast-zfp-keyhole"></i>${['Fire','Fault','Disablement','Test'].map(label=>lamp(label)).join('')}</div>
      </div>
    </div><i class="cast-zfp-lock" aria-hidden="true"></i>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}

export function castZfpScreen(screen){
  if(screen.scanProgress)return `<div class="cast-zfp-content" style="grid-row:1 / -1;text-align:center" role="status"><strong class="cast-zfp-title" tabindex="-1">${esc(screen.title)}</strong><p>${esc(screen.lines[0])}</p><progress value="${screen.scanProgress}" max="100" aria-label="Fictional scan progress"></progress><p>${esc(screen.lines[1])}</p></div>`;
  if(screen.cleanDisplay)return `<div class="cast-zfp-clean-preview" role="status"><strong class="cast-zfp-title" tabindex="-1">Clean the Display</strong><span>Touchscreen locked · fictional preview</span><small>4-second local demonstration</small><span class="cast-zfp-clean-progress" aria-hidden="true"></span></div>`;
  const key=(id,label,classes='',attrs='')=>`<button type="button" data-key="${id}" class="${classes}" ${attrs}>${esc(label)}</button>`;
  const tabs=[['alarm','Alarms'],['faults','Faults'],['disables','Disablements'],['tests','Tests']];
  const currentTab=id=>[id,id==='faults'?'fault-detail':id==='alarm'?'fire-detail':'__',...(id==='tests'?['walk-results','observer-tests']:id==='alarm'?['walk-alarms']:[])].includes(screen.screen);
  const tabBtns=tabs.map(([id,label])=>{
    const total=(screen.scenario===id?screen.count:0)+(id==='tests'?(screen.activeTestCount||0):id==='alarm'?(screen.activeAlarmCount||0):0);
    const style=id==='alarm'?'cast-fire':'cast-warn';
    return key(id,id==='alarm'?label:total+' '+label,'cast-tab'+(total?' '+style:'')+(currentTab(id)?' cast-chosen':''),
      (currentTab(id)?'aria-current="true" ':'')+((!screen.observerMode&&total)||(id==='tests'&&screen.observerMode)?'':'aria-disabled="true"'));
  }).join('');
  const cable=screen.cableOrder?`<div class="cast-zfp-cable" style="display:flex;align-items:center;justify-content:space-evenly;gap:1px;background:#f5f9ff;color:#072c53;font:700 11px monospace;text-align:center;padding:6px 1px;margin-bottom:3px" role="group" aria-label="Fictional cable order">OUT → ${screen.cableOrder.map((address,i)=>{
    const marked=screen.breakPair.includes(address);
    const gap=marked&&screen.breakPair.includes(screen.cableOrder[i+1]);
    const light=marked?'background:#ff1f27;border:1px solid #870511;box-shadow:0 0 5px #ff4444':'background:#bcc8d3;border:1px solid #73869b';
    return `<span role="img" aria-label="Address ${esc(address)} · LED ${marked?'steady red':'off'}" data-cable-address="${esc(address)}" data-led="${marked?'red':'off'}" style="display:grid;justify-items:center;gap:3px;color:${marked?'#a00818':'#072c53'}"><i aria-hidden="true" style="height:11px;width:11px;border-radius:50%;${light}"></i>${esc(address)}</span>`+(gap?' <b style="color:#a00818;font-size:16px">×</b> ':' → ');
  }).join('')} IN</div>`:'';
  const lines=screen.menu?`<div class="cast-zfp-menu cast-zfp-${screen.screen}">${screen.menu.map(o=>key(o.id,o.label,
    o.id===screen.selected?'cast-chosen':'',(o.id===screen.selected?'aria-current="true" ':'')+(o.disabled?'disabled ':'')+(typeof o.pressed==='boolean'?'aria-pressed="'+o.pressed+'"':''))).join('')}</div>`
    :screen.eventCards?`<div class="cast-zfp-event-cards">${screen.eventCards.map(card=>{
      const cls='cast-event-card cast-event-'+card.theme+(card.selected?' cast-chosen':'');
      const content=`<strong>${esc(card.zone)}</strong><span>${esc(card.tag||((card.index+1)+' / '+card.total))}</span><p>${esc(card.point||'Panel 1 · Demo record')}</p><p>${esc(card.kind+(card.time?' · '+card.time:''))}${card.pointCount>1?' · '+card.pointCount+' points':''}</p>`;
      return card.id?`<button type="button" data-key="${esc(card.id)}" class="${cls}" ${card.selected?'aria-current="true"':''}>${content}</button>`:`<div class="${cls}" ${card.selected?'aria-current="true"':''}>${content}</div>`;
    }).join('')}</div>`
    :screen.paperRows?`<div class="cast-zfp-paper" aria-label="Fictional local paper preview"><strong>${esc(screen.paperTitle)} · DEMO ONLY</strong>${screen.paperRows.map(r=>`<p>${esc(r.time)} · ${esc(r.kind)}<br>${esc(r.message)}</p>`).join('')}<small>Nothing was printed</small></div>`
    :screen.records?`<div class="cast-zfp-records">${screen.records.map((r,i)=>{
      const content=`<strong>${esc(r.kind)} · ${esc(r.time)}</strong><span>${screen.position+i+1} / ${screen.total}</span><p>${esc(r.message)}</p>`;
      return screen.logPreviewAvailable?`<button type="button" data-key="paper-row-${screen.position+i}" ${i===0?' class="cast-chosen" aria-current="true"':''}>${content}</button>`:`<div${i===0?' class="cast-chosen" aria-current="true"':''}>${content}</div>`;
    }).join('')}</div>`
    :screen.entryAction?key(screen.entryAction,screen.lines.join(' · '),'cast-zfp-card cast-chosen','aria-current="true"')
    :`<div class="cast-zfp-lines">${screen.lines.map((line,i)=>`<p${i===0&&screen.current?' class="cast-chosen" aria-current="true"':''}>${esc(line)}</p>`).join('')}${screen.reportAction?key(screen.reportAction.id,screen.reportAction.label,screen.reportAction.selected?'cast-chosen':'',screen.reportAction.selected?'aria-current="true"':''):''}</div>`;
  return `<div class="cast-zfp-topline" role="group" aria-label="System event tabs">${tabBtns}${key('up','▲','cast-arrow','aria-label="Scroll up"')}</div>
    <div class="cast-zfp-content"><div class="cast-zfp-title" tabindex="-1" role="status" aria-live="polite">${esc(screen.title)}</div>${screen.headerLines?.length?`<div class="cast-zfp-form-value" role="status">${screen.headerLines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`:''}${screen.loopWarning?'<mark>Loop fault</mark>':''}${cable}${lines}</div>
    <div class="cast-zfp-nav" role="group" aria-label="Touchscreen navigation">
      ${key('menu','Menu')}${screen.canReset?key('reset','Reset'):'<span>Reset</span>'}${screen.canMute?key('mute','Mute'):'<span>Mute</span>'}${screen.canSilence?key('silence','Silence'):screen.canResound?key('resound','Resound'):'<span>Silence</span>'}${key('back','↶','','aria-label="Back"')}${key('down','▼','cast-arrow','aria-label="Scroll down"')}
    </div>`;
}

export function simplex105Fascia(){
  const side='<span class="se105-soft" aria-hidden="true"><i></i><b></b></span>'.repeat(7);
  return `<div class="se105-case" tabindex="0" aria-label="Simplex 4100ES with Color ES Touch Screen Display"><div class="se105-upper">
    <div class="se105-face"><div class="lcd se105-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="se105-indicators" aria-label="Panel indicator positions"><span>FIRE</span><span>PRI2</span><span>SUPV</span><span>TRBL</span><span class="se105-power">● Power</span></div></div>
    <div class="se105-side" aria-label="Site-specific programmable keys, reference only">${side}</div>
  </div><div class="se105-brand"><b>Simplex</b><strong>4100ES</strong></div>
  <div class="se105-lower" aria-hidden="true">Fire Control</div></div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}

export function simplex105Screen(s){
  const k=(id,name,selected=false)=>`<button type="button" data-key="${id}"${selected?' aria-current="true"':''}>${esc(name)}</button>`;
  const main=s.buttons.length?`<div class="se105-menu">${s.buttons.map(([id,label],i)=>k(id,label,i===s.selectedRow)).join('')}</div>`:
    s.report?`<ul class="se105-activity">${s.lines.map(line=>`<li><span style="grid-column:1/-1">${esc(line)}</span></li>`).join('')}</ul>`:
    s.sample?`<ul class="se105-activity">${s.rows.map(r=>`<li><strong>${esc(r.kind)}</strong><span>${esc(r.name)}</span><time>${esc(r.time)}</time></li>`).join('')}</ul>`:
    '<p class="se105-normal">Simplex</p>';
  return `<span class="s98-sr">${esc(s.title)}</span><div class="se105-status">${s.sample?'FICTIONAL ACTIVITY':'SYSTEM IS NORMAL'}</div>
  <div class="se105-main">${s.back?`<strong>${esc(s.title)}</strong>`:''}${main}</div>
  <div class="se105-actions"><div class="se105-counts">${s.counters.map(([label,n])=>`<span>${esc(label)} <b>${n}</b></span>`).join('')}</div><nav aria-label="Read-only display navigation">${s.back?k('back','Back'):''}${k('menu','Menu')}${k('home','Home')}</nav></div>`;
}

export function cf3000Fascia(){
  const zones=Array.from({length:96},(_,i)=>`<i data-cf3-zone="${i+1}">${i+1}</i>`).join('');
  return `<div class="cf3-case" tabindex="0" aria-label="Eaton Cooper CF3000 panel">
    <div class="cf3-inner">
      <div class="cf3-brand">EATON <span>COOPER</span></div>
      <div class="cf3-fascia">
        <div class="cf3-ledbank" aria-hidden="true">
          <div class="cf3-general">${['Power On','Fire','General Fault','System Test'].map(label=>`<span><i data-cf3-lamp="${label}"></i>${label}</span>`).join('')}</div>
          <b>Zones</b><div class="cf3-zones">${zones}</div>
        </div>
        <div class="lcd cf3-lcd" aria-label="CF3000 simulated touchscreen"></div>
      </div>
      <footer>CF3000 <span>INTELLIGENT ADDRESSABLE</span></footer>
    </div>
    <div class="cf3-side" aria-hidden="true"><i></i><span></span></div>
  </div><ul class="leds" role="list" aria-label="Simulated panel indicators"></ul>`;
}

export function cf3000Screen(state,screen,{standalone=false}={}){
  const key=(id,label,selected=false)=>`<button type="button" data-key="${esc(id)}"${selected?' aria-current="true"':''}>${esc(label)}</button>`;
  const status=state.screen==='status', log=state.screen==='log', others=state.screen==='others';
  const supervisor=state.mode==='supervisor';
  const printing=standalone&&state.screen==='print',lamp=standalone&&state.screen==='lamp';
  const disabled=standalone&&state.screen==='disabled';
  if(standalone&&supervisor&&screen.dialogKeys)return `<div class="cf3-header"><span>Supervisor practice</span></div>
    <div class="cf3-main"><strong>${esc(screen.title)}</strong><p role="status">${esc(screen.lines[0])}</p>
    <div class="cf3-filters">${screen.dialogKeys.map(([id,label])=>key(id,label)).join('')}</div></div>`;
  const rows=screen.rows.map(row=>`<li>${key('row-'+row.id,`${row.time||'Sample'} · ${(log||printing)&&row.type?row.type+' · ':''}${row.point}`,screen.selected?.id===row.id)}</li>`).join('');
  return `<div class="cf3-header">
    ${printing||lamp?'<span>Supervisor practice</span>':`
    ${!log?key('supervisor-demo',supervisor?'Return to Public':'Supervisor practice',supervisor):''}
    ${log&&state.logEntry==='view-log'?'<span>Supervisor practice</span>':''}
    ${!log?key('status-tab','Status',status):''}${standalone?(log?`<span>Fires ${screen.fireCount}</span>`:key('fires-tab','Fires '+screen.fireCount,state.screen==='fires')):'<span>Fire 0</span>'}${log?`<span>Pre Alarm ${screen.preCount}</span>`:key('pre-alarm-tab','Pre Alarm '+screen.preCount,state.screen==='pre-alarm')}
    ${log?`<span>Faults ${screen.total}</span>`:key('faults-tab','Faults '+screen.total,state.screen==='faults')}
    ${supervisor&&!log?key('others-tab','Others',others):''}
     ${standalone&&supervisor&&!log?key('disabled-tab','Disabled / Test',disabled):''}`}
  </div>
  <div class="cf3-window"><div class="cf3-main">
    <strong>${esc(screen.title)}</strong>
    ${others?`<div class="cf3-filters">${standalone?key('weekly-menu','Weekly Test')+key('print-menu','Print'):''}${key('view-log','View Log')}${standalone?key('lamp-menu','Lamp Test')+key('config-menu','Check Config.'):''}</div>`:''}
    ${log?`<div class="cf3-filters" role="group" aria-label="Event log order and exit">${key('newest','Newest',state.newest)}${key('oldest','Oldest',!state.newest)}${key('exit-log','Exit')}</div>
      <div class="cf3-filters" role="group" aria-label="Event log filters">${screen.logFilters.map(([id,label])=>key(id,label,state.filter===id)).join('')}</div>`:''}
    ${printing?`<div class="cf3-filters" role="group" aria-label="Sample print report selection">${state.printChoice?key('print-back','Back to reports')+key('exit-print','Exit'):screen.printChoices.map(([id,label])=>key('print-'+id,label)).join('')+key('exit-print','Exit')}</div><p>${esc(screen.lines[0])}</p>${state.printChoice?(rows?`<ul class="cf3-rows">${rows}</ul>`:'<p>No sample records.</p>')+ (screen.selected?`<p>${esc(screen.selected.detail)}</p>`:''):''}`:lamp?`<div role="status"><p>${esc(screen.lines[0])}</p><p>Training illustration only</p></div><div class="cf3-filters">${!screen.lampPreview?key('lamp-preview','Preview lights'):''}${key('lamp-exit','Exit')}</div>`:disabled?`<div class="cf3-filters"  role="group" aria-label="Disabled counts">${screen.disabledCounts.map(({id,label,count})=>key('disabled-'+id,label+': '+count,state.disabledCategory===id)).join('')}</div>
      <div class="cf3-status-lines" role="status">${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>
      ${state.disabledCategory?key('disabled-back','Back to counts'):''}`:status||others?`<div class="cf3-status-lines">${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`:
      `${rows?`<ul class="cf3-rows" aria-label="Read-only event list">${rows}</ul>`:`<p>${esc(screen.lines[0])}</p>`}
       ${screen.selected?`<p class="cf3-detail" role="status">${screen.selected.zone!==null?'Zone '+esc(screen.selected.zone)+' · ':''}${esc(screen.selected.detail)}</p>`:''}`}
  </div>${rows?`<div class="cf3-arrows" role="group" aria-label="Scroll through list">${key('up','▲')}${key('down','▼')}</div>`:''}</div>`;
}

export function tak168Fascia(){
 const bank=(side,labels)=>`<div class="tak168-side ${side}" aria-hidden="true">${labels.map(([id,label])=>`<span data-tak-led="${id}" title="${label}"><i></i></span>`).join('')}</div>`;
 const left=bank('left',[['fire','Fire'],['fault','General Fault'],['system','System Fault'],['disable','General Disablement'],['protect','Fire Protection Activated'],['protect-fault','Fire Protection Fault']]);
 const right=bank('right',[['routing','Fire Routing On'],['routing-fault','Fire Routing Fault / Disabled'],['test','Test Mode On'],['delays','Delays Active'],['sounder','Sounder Fault / Disabled'],['power','Power On']]);
 return `<div class="tak168-case"><div class="tak168-bezel">${left}<div class="lcd" aria-label="Kentec Taktis touchscreen"></div>${right}</div><i class="tak168-lock" aria-hidden="true"></i><div class="tak168-bank" aria-hidden="true"></div><b class="tak168-logo">Kentec Taktis</b><ul class="leds" hidden></ul></div>
 <div class="tak168-scenarios" role="group" aria-label="FINDR scenario controls"><p class="eyebrow">FINDR SCENARIO CONTROLS · SIMULATED</p><div class="tak168-toolbar"><button type="button" data-key="demo-taktis-normal">Load normal sample</button><button type="button" data-key="demo-taktis-fire">Load current fire sample</button></div></div>`;
}

export function tak168Screen(s){
 const k=(id,label,p=null,d=false)=>`<button type="button" data-key="${esc(id)}" aria-disabled="${d}"${p===null?'':` aria-pressed="${p}"`}>${esc(label)}</button>`;
 const select=(i)=>`<button type="button" data-key="sel-${s.rows[i][0]}" aria-pressed="${s.selected===s.rows[i][0]}">${esc(s.rows[i][4])}</button>`;
 const step=(field,direction)=>`<button type="button" data-key="clock:${field}:${direction}" aria-label="${direction==='up'?'Increase':'Decrease'} ${field}">${direction==='up'?'▲':'▼'}</button>`;
 const d=s.detail;
 const e=s.eventDetail;
const menu=(id,label)=>k(id,label,null,s.role==='l1'&&id!=='system-info');
 const fields=pairs=>`<dl>${pairs.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(String(value))}</dd></div>`).join('')}</dl>`;
 return `<div class="tak168-ui" data-condition="${esc(s.scenario||'normal')}" data-visual="${esc(s.visualTest||'none')}"${s.presentationDemo?` style="filter:brightness(${Number(s.effectiveBrightness)}%)"`:''}><div class="tak168-tabs"><span${s.currentFire?' class="tak168-active-fire"':''}>${s.currentFire?'1 Zone in Fire':'Fire'}</span><span>Faults</span><span>Other Events</span><b${s.screen==='controls'?' aria-current="page"':''}>User Controls</b></div>
 <div class="tak168-work"><h3${s.screen!=='controls'?' aria-current="page"':''}>${esc(s.title)}</h3>
 ${s.statusLamps?`<p class="tak168-status" role="status">${esc(s.statusLamps.join(' · '))} · Fictional</p>`:''}
 ${s.screen==='standby'?`<section class="tak168-normal"><p>Demo clock: ${esc(s.clockText)}</p><p>No active alarms or faults in this sample.</p>${k('touch-start','Touch Screen To Start')}</section>`
 :s.screen==='status'?`<p>No active alarms or faults in this sample.</p><div class="tak168-toolbar">${k('user-controls','User Controls')}${k('back','Back')}</div>`
 :s.screen==='active'?`<section class="tak168-active-event"><strong>Fire Zone ${s.currentFire.zone}</strong><p>${esc(s.currentFire.zoneName)}</p><p>${esc(s.currentFire.location)}</p>${k('active-more','More Details · 1 Location')}</section><div class="tak168-toolbar">${k('user-controls','User Controls')}</div><p>Read-only fictional active report; not the stored event log.</p>`
 :s.screen==='active-detail'?`<section class="tak168-active-event" role="status"><strong>${esc(s.currentFire.location)}</strong>${fields([['Zone',s.currentFire.zone],['Location',s.currentFire.zoneName],['Loop',s.currentFire.loop],['Address',s.currentFire.address],['Type',s.currentFire.type],['Status','Fire · sample active']])}</section><div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='controls'?`<div class="tak168-toolbar">${menu('system-info','System Information')}${s.clockFields?menu('set-date-time','Set Date & Time'):''}${menu('event-log','View Event Log')}${menu('view-devices','View Devices')}${s.presentationDemo?k('panel-tests','Panel Tests')+menu('gui-settings','GUI Settings'):''}</div>
 ${s.clockFields?`<p role="status">Demo clock: ${esc(s.clockText)}${s.clockNotice?' · '+esc(s.clockNotice):''}</p>`:''}
 ${s.role==='l1'?'<p>System Information and the local Panel Tests preview are available in No User Group. Other training menus require Level 2.</p>':''}
 ${s.presentationDemo?`<div class="tak168-toolbar">${k('back','Back')}${s.role==='l2'?k('logout','Logout'):''}</div>`:''}`
 :s.screen==='panel-tests'?`<div class="tak168-toolbar">${k('visual:leds','Silent LED preview',s.visualTest==='leds')+k('visual:buzzer','Lamp & buzzer preview',s.visualTest==='buzzer')}${k('visual:lcd','LCD preview',s.visualTest==='lcd')}${k('visual:stop','Stop preview',null,s.visualTest==='none')}</div>
 <div class="tak168-detail" role="status"><strong>Training preview</strong>${s.lampPreview.length?`<p>Demo lamps lit (not live conditions)${s.visualTest==='buzzer'?' · Brief browser tone, if audio is available':''}</p><ul>${s.lampPreview.map(name=>`<li><span aria-hidden="true">●</span> ${esc(name)}</li>`).join('')}</ul>`:s.lcdPreview.length?`<div aria-label="LCD sample characters">${s.lcdPreview.map(row=>`<p><code>${esc(row)}</code></p>`).join('')}</div>`:'<p>Choose a preview. Only the lamp and buzzer option plays sound; nothing connects to a panel.</p>'}</div><div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='gui'?`<div class="tak168-detail"><strong>Screen brightness</strong><div class="tak168-toolbar">${k('keypress-preview',s.keypressPreview?'Demo keypress tone: on':'Demo keypress tone: off',s.keypressPreview)}${k('brightness:auto','Automatic',s.brightnessMode==='auto')}${k('brightness:manual','Manual',s.brightnessMode==='manual')}</div>
 <p role="status">Demo brightness: ${s.effectiveBrightness}% · ${s.brightnessMode==='auto'?'Automatic preview':'Manual preset'}</p>
 ${s.brightnessMode==='manual'?`<div class="tak168-toolbar">${k('brightness:down','Decrease',null,s.brightness===80)}${k('brightness:up','Increase',null,s.brightness===115)}</div>`:'<p>Automatic is illustrative; no ambient sensor is read.</p>'}</div><div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='clock'?`<div class="tak168-toolbar">${k('clock-cancel','Cancel')}${k('clock-apply','Apply')}</div><div class="tak168-detail" aria-label="Temporary demo date and time"><strong>Temporary demo clock</strong><dl>${s.clockFields.map(([field,value])=>`<div><dt>${field[0].toUpperCase()+field.slice(1)}</dt><dd aria-live="polite">${esc(value)}</dd><div class="tak168-toolbar">${step(field,'up')}${step(field,'down')}</div></div>`).join('')}</dl></div>`
 :s.screen==='info'?`<section class="tak168-detail" aria-label="Sample system information"><strong>Page ${s.infoPage+1} of ${s.infoPageCount} · Sample values</strong>${fields(s.information)}</section><div class="tak168-toolbar">${k('back','Back')}${s.infoPage+1<s.infoPageCount?k('more-info','More'):''}</div>`
 :s.screen==='events'?`<div class="tak168-toolbar" aria-label="Event filters">${s.eventKinds.map(kind=>k('event-kind:'+kind,kind+' Events',s.eventKind===kind)).join('')}</div>
 <p class="tak168-count" role="status">${s.eventRows.length} sample events</p>
 <div class="tak168-results">${s.eventRows.map(r=>`<div class="tak168-row tak168-event" data-kind="${esc(r[2])}"><span>${esc(r[1])} · ${esc(r[2])}<br>${esc(r[3])}</span><button type="button" data-key="event-detail:${esc(r[0])}" aria-label="More Details: ${esc(r[3])}" aria-pressed="${s.selectedEvent===r[0]}">More Details</button></div>`).join('')}</div>
 <div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='event-detail'?`<div class="tak168-detail" role="status"><strong>${esc(e[3])}</strong>${fields([['Time',e[1]],['Event',e[2]],['Message',e[4]],['Loop',e[5]],['Zone',e[6]],['Address',e[7]]])}</div><div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='devices'?`<div class="tak168-filters"><div>${k('by-loop','Loop',s.by==='loop')}${k('by-zone','Zone',s.by==='zone')}
 <label>${s.by==='loop'?'Loop number':'Zone number'} <select data-tak168-value>${s.values.map(v=>`<option${v===s.value?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <div>${k('all-types','All types',!s.types.length)}${s.typeOptions.map(type=>k('type:'+type,type,s.types.includes(type))).join('')}</div></div>
 <p class="tak168-count" role="status">${s.rows.length} sample device${s.rows.length===1?'':'s'}</p>
 <div class="tak168-results">${s.rows.map((r,i)=>`<div class="tak168-row">${select(i)}<span>${esc(r[0])} · ${esc(r[3])}</span></div>`).join('')}</div>
 <div class="tak168-toolbar">${k('back','Back')}${k('more','More Details',null,!s.selected)}</div>`
 :`<div class="tak168-detail" role="status"><strong aria-current="true">${esc(d[4])}</strong><dl><div><dt>Address</dt><dd>${esc(d[0])}</dd></div><div><dt>Loop</dt><dd>${d[1]}</dd></div><div><dt>Zone</dt><dd>${d[2]}</dd></div><div><dt>Type</dt><dd>${esc(d[3])}</dd></div><div><dt>Status</dt><dd>${esc(d[5])}</dd></div></dl></div>
 <div class="tak168-toolbar">${k('back','Back')}</div>`}
 </div><div class="tak168-bottom"><span>${s.role==='l2'?'Access Level 2':'No User Group'}</span><label>Practice access <select data-tak168-role><option value="l1"${s.role==='l1'?' selected':''}>Level 1</option><option value="l2"${s.role==='l2'?' selected':''}>Level 2</option></select></label></div></div>`;
}
