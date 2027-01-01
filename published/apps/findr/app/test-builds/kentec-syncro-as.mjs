// Syncro AS Man-1096 issue 15, pp. 12–14, 36–37. All loops and faults are fictional.
// Man-1100 issue 03 §§3–5. Selectors, analogue values and scenarios are illustrative.
// Heads have identities distinct from addresses so two can actually conflict.
const url='https://kentec.co.uk/wp-content/uploads/2024/05/Man-1096_SyncroAS_15.pdf';
const pad=n=>String(n).padStart(3,'0');
const places=['Lobby','Reception','Office','Landing','Workshop','Store'];
const schedule=Array.from({length:24},(_,i)=>({id:i+1,text:places[i>>2]+' '+(i%4+1),zone:(i>>2)+1,type:i%4===3?'Heat':i%4===2?'MCP':'Optical'}));
const roles=[{id:'engineer',label:'Engineer · Levels 2 + 3'},{id:'user',label:'User · Level 2'}];
const create=(role='engineer',clash=16,second=0)=>({
 role,screen:'status',fires:[],causes:[],muted:false,quiet:false,lamps:0,fireIndex:0,
 tests:{},disabled:[],pulse:null,visited:[],area:1,zone:1,cursor:0,trail:[],help:false,choice:1,notice:'',clash,
 heads:schedule.map(p=>({...p,address:p.id===clash?7:p.id===second?3:p.id})),dirty:true,
 running:false,good:0,bad:0,seconds:0,started:null,interference:true,
 dataFault:false,history:['09:00  Double address L1','08:58  Panel started'],checked:false,verified:false
});
const replies=s=>[...new Map([...s.heads].reverse().map(h=>[h.address,h])).values()].sort((a,b)=>a.address-b.address);
const time=(n,offset=0)=>new Date((32400+n+offset)*1000).toISOString().slice(11,19);
const issues=s=>[...(s.clash?['Double address · Loop 1']:[]),...(s.dataFault?['Bad data · L1 A005']:[])];
const log=(s,event)=>[time(s.seconds,s.clockOffset)+'  '+event,...s.history].slice(0,32);
const testLimit=9999999;
const root=[['Disablements','isolate'],['View devices','view'],['Test Zones','testing'],['Set system time','setTime'],['Contamination Status','dirty'],['Access level 3','level3']];
const eng=[['Edit configuration'],['Set times'],['View/print event log','log'],['Print configuration','printConfig'],['Engineering disablements','isolate'],['Loop Data Test','tests']];
const areas=places.map((label,i)=>'Z'+(i+1)+' '+label);
const group=(s,z)=>s.heads.filter(p=>p.zone===z);
const isBlocked=(s,p)=>s.disabled.includes('Z'+p.zone)||s.disabled.includes('A'+pad(p.address));
const blockedLabel=k=>k[0]==='Z'?areas[Number(k.slice(1))-1]:'Loop 1 · '+k;
const testZones=s=>Object.keys(s.tests).map(Number);
const present=(s,id)=>s.causes.includes(id)||s.pulse?.id===id;
const detail=p=>'Z'+p.zone+' · A'+pad(p.address)+' '+p.type;
const sounders=s=>!!((s.fires.length&&!s.quiet)||(!s.fires.length&&s.pulse?.sound));
const events=s=>[...issues(s),...s.disabled.map(k=>'Disabled · '+blockedLabel(k)),...testZones(s).map(z=>'On test · '+areas[z-1])];
const top=s=>({...s,screen:'status',cursor:0,trail:[],help:false,notice:''});
const choices=s=>({
 testing:[['Test Zones','chooseTest'],['View / Restore Tests','restoreTest']],
 chooseTest:areas.map((name,i)=>[name+(Object.hasOwn(s.tests,i+1)?' · Test':''),'armTest']),
 confirmTest:[['Sounders OFF','commitTest'],['Sounders ON','commitTest']],
 restoreTest:testZones(s).map(z=>[areas[z-1]+(s.tests[z]?' · On':' · Off'),'removeTest']),
 isolate:[['Disable Zones','isoZone'],['Disable Addresses','isoPoint'],['View / Restore','restoreIso']],
 isoZone:areas.map((name,i)=>[name+(s.disabled.includes('Z'+(i+1))?' · Off':''),'pickIso']),
 isoPoint:replies(s).map(h=>['A'+pad(h.address)+' '+h.text+(isBlocked(s,h)?' · Off':''),'pickIso']),
 restoreIso:s.disabled.map(k=>[blockedLabel(k),'removeIso']),
 eventList:events(s).map(x=>[x]),
 level2:root,level3:eng,view:[['View devices by loop','loops']],loops:[['Loop 1','devices']],
 tests:[['Loop 1','actions']],actions:[[s.running?'View counters':'Start test',s.running?'counts':'start'],...(s.running?[['Cancel test','cancel']]:s.started!==null?[['Last counters','counts']]:[])]
})[s.screen];
const enter=(s,screen)=>({...s,screen,trail:[...s.trail,{screen:s.screen,cursor:s.cursor}],cursor:0,notice:'',help:false});
const back=s=>!s.trail.length?s:{...s,...s.trail.at(-1),trail:s.trail.slice(0,-1),help:false,notice:''};
const lists=s=>s.screen==='devices'?replies(s):s.screen==='log'?s.history:s.screen==='status'?issues(s):choices(s);
const tickActive=s=>!!(s.running||s.lamps||s.pulse);
const tick=s=>{
 if(!tickActive(s))return s;
 if(s.lamps)s={...s,lamps:s.lamps-1};
 if(s.pulse)s={...s,pulse:s.pulse.left>1?{...s.pulse,left:s.pulse.left-1}:null};
 if(!s.running)return {...s,seconds:s.seconds+1};
 // Eight illustrative polls per second. Each burst concerns one point.
 const seconds=s.seconds+1,burst=s.interference&&seconds%6===3;
 const missed=burst?(seconds%12===3?3:4):0;
 const good=Math.min(testLimit,s.good+8-missed),bad=Math.min(testLimit,s.bad+missed);
 const newlyBad=missed===4&&!s.dataFault;
 return {...s,seconds,good,bad,running:Math.max(good,bad)<testLimit,
   muted:newlyBad?false:s.muted,dataFault:s.dataFault||newlyBad,history:newlyBad?log({...s,seconds},'Bad data L1 A005'):s.history};
};
// A latched fire, a physical cause and the outputs are different things.
function raise(s,p){
 if(isBlocked(s,p))return {...s,notice:'Disabled input. Restore the point or its zone to include it again.'};
 if(Object.hasOwn(s.tests,p.zone)&&!s.fires.length){
  return {...top(s),pulse:{id:p.id,left:3,sound:s.tests[p.zone]},muted:false,
   visited:[...new Set([...s.visited,p.id])],history:log(s,'Test '+detail(p))};
 }
 if(s.causes.includes(p.id))return s;
 const fires=[...new Set([...s.fires,p.id])];
 return {...top(s),fires,fireIndex:fires.indexOf(p.id),causes:[...s.causes,p.id],
  pulse:null,muted:false,quiet:false,history:log(s,'Fire '+detail(p))};
}
function restore(s,z){
 const tests={...s.tests};delete tests[z];
 return {...s,cursor:0,tests,pulse:s.heads.find(p=>p.id===s.pulse?.id)?.zone===z?null:s.pulse,
  history:log(s,'Z'+z+' test ended'),notice:'Zone '+z+' restored. Review any other zones in test.'};
}
function operate(s,dest){
 const z=s.cursor+1;
 if(dest==='armTest'){
  if(Object.hasOwn(s.tests,z))return restore(s,z);
  if(s.fires.length||s.disabled.includes('Z'+z))return {...s,notice:'Clear the fire or restore this zone before starting this exercise.'};
  return enter({...s,zone:z},'confirmTest');
 }
 if(dest==='commitTest'){
  const sound=!!s.cursor;
  return {...top(s),area:s.zone,tests:{...s.tests,[s.zone]:sound},visited:s.visited.filter(id=>s.heads[id-1].zone!==s.zone),
   notice:'Select a device on the demo site. A test fire resets in three seconds.',history:log(s,'Z'+s.zone+' test '+(sound?'audible':'silent'))};
 }
 if(dest==='removeTest')return restore(s,testZones(s)[s.cursor]);
 if(dest==='pickIso'||dest==='removeIso'){
  const item=dest==='removeIso'?s.disabled[s.cursor]:s.screen==='isoZone'?'Z'+z:'A'+pad(replies(s)[s.cursor].address);
  const on=s.disabled.includes(item);
  if(!on&&(s.fires.length||s.pulse||s.screen==='isoZone'&&Object.hasOwn(s.tests,z)))return {...s,notice:'Finish the active exercise before disabling this input.'};
  const disabled=on?s.disabled.filter(x=>x!==item):[...s.disabled,item];
  const label=(on?'Restored ':'Disabled ')+item;
  return {...s,disabled,notice:label,cursor:dest==='removeIso'?0:s.cursor,history:log(s,label)};
 }
}
function press(s,k){
 if(k==='lamp')return {...s,lamps:3};
 if(k==='mute')return {...s,muted:!!(s.fires.length||issues(s).length||s.pulse),notice:'Only the internal buzzer is muted.'};
 if(k==='silence'&&s.fires.length)return {...s,quiet:true,history:log(s,'Alarm silenced')};
 if(k==='resound'&&s.fires.length&&s.quiet)return {...s,quiet:false,history:log(s,'Alarm re-sounded')};
 if(k==='reset'){
  const fires=s.causes.slice();
  return {...top(s),fires,fireIndex:0,quiet:false,muted:false,pulse:null,
   history:log(s,fires.length?'Reset · fire remains':'Panel reset'),
   notice:fires.length?'The cause is still present. Clear the active demo input before resetting.':'Latches cleared. Faults, tests and disablements require a separate check.'};
 }
 if(k==='fires'&&s.fires.length)return {...top(s),fireIndex:s.screen==='status'?(s.fireIndex+1)%s.fires.length:s.fireIndex};
 if(k==='more')return s.screen!=='eventList'?enter(top(s),'eventList'):{...s,cursor:(s.cursor+1)%Math.max(1,events(s).length)};
 if(/^demo-room-[1-6]$/.test(k))return {...s,area:Number(k.at(-1))};
 if(/^demo-trip-([1-9]|1[0-9]|2[0-4])$/.test(k)){
  const p=s.heads[Number(k.slice(10))-1];
  if(s.causes.includes(p.id))return {...s,causes:s.causes.filter(id=>id!==p.id),notice:'Input clear. The fire stays latched until reset.',history:log(s,'Input clear '+detail(p))};
  if(s.fires.length&&Object.hasOwn(s.tests,p.zone))return {...s,notice:'Deal with the fire outside the test zone first.'};
  return raise(s,p);
 }
 if(k.startsWith('practice-role:')){
  const role=k.slice(14);if(!roles.some(r=>r.id===role))return s;
  return {...s,role,screen:'status',cursor:0,trail:[],help:false,notice:''};
 }
 if(k==='demo-new')return create(s.role,s.clash===16?10:16);
 if(k==='demo-pair')return create(s.role,16,22);
 if(/^demo-head-(?:[1-9]|1[0-9]|2[0-4])$/.test(k)&&s.clash)return {...s,choice:Number(k.slice(10)),notice:''};
 if(k==='demo-next'||k==='demo-prev')return {...s,choice:(s.choice-1+(k==='demo-next'?1:23))%24+1,notice:''};
 if(k==='demo-readdress'&&s.clash){
  if(!s.checked)return {...s,notice:'Compare the Loop 1 device list with the schedule first.'};
  const head=s.heads[s.choice-1];
  if(head.address===head.id)return {...s,notice:'That address appears on the loop. Check the missing entry.'};
  const heads=s.heads.map(p=>p.id===s.choice?{...p,address:p.id}:p);
  const clash=heads.find(p=>p.id!==p.address)?.id||0;
  return {...s,clash,heads,cursor:0,checked:false,
   history:log(s,clash?'Head '+pad(head.id)+' corrected':'Double address restored'),
   notice:clash?'A double address remains. Reopen the list and compare the schedule again.':'Head corrected. Reopen Loop 1 and check the count.'};
 }
 if(k==='demo-clean'&&s.screen==='dirty'&&s.dirty)return {...s,dirty:false,history:log(s,'Demo head 021 replaced'),notice:'New head fitted. Other faults are unchanged.'};
 if(k==='demo-stable'&&s.interference&&s.bad>0)return {...s,interference:false,dataFault:false,history:log(s,'Demo data link restored'),notice:'Link repaired. Compare counts over a new test interval.'};
 if(k==='help')return {...s,help:!s.help};
 if(s.help)return {...s,help:false};
 if(s.screen==='setTime'){
  if(k==='up'||k==='down'){
   const draft=[...s.draft],limit=s.cursor===0?24:60;
   draft[s.cursor]=(draft[s.cursor]+limit+(k==='up'?1:-1))%limit;
   return {...s,draft};
  }
  if(k==='left'&&s.cursor)return {...s,cursor:s.cursor-1};
  if(k==='right'||k==='enter'){
   if(s.cursor<2)return {...s,cursor:s.cursor+1};
   const [h,m,sec]=s.draft,clockOffset=h*3600+m*60+sec-32400-s.seconds;
   const updated=back({...s,clockOffset});
   return {...updated,history:log(updated,'Time changed'),notice:'Practice clock saved · '+time(s.seconds,clockOffset)};
  }
 }
 if(k==='left'||k==='exit')return back(s);
 if(k==='enter')k='right';
 if(k==='menu')return enter({...s,screen:'status',cursor:0,trail:[]},'level2');
 const items=lists(s);
 if((k==='up'||k==='down'||k==='more')&&items?.length>1)
   return {...s,cursor:(s.cursor+(k==='up'?-1:1)+items.length)%items.length,notice:''};
 if(k!=='right')return s;
 if(s.screen==='status')return enter(s,'level2');
 if(s.screen==='devices')return enter({...s,selected:items[s.cursor].address},'point');
 const row=choices(s)?.[s.cursor];if(!row)return s;
 const dest=row[1];
 const change=operate(s,dest);if(change)return change;
 if(!dest)return {...s,notice:'That branch is outside this diagnostic exercise.'};
 if(dest==='level3'&&s.role!=='engineer')return {...s,notice:'Engineer practice role required.'};
 if(dest==='setTime')return {...enter(s,'setTime'),draft:time(s.seconds,s.clockOffset).split(':').map(Number)};
 if(dest==='devices')return {...enter(s,dest),checked:true,verified:s.clash===0};
 if(dest==='start')return {...enter(s,'counts'),running:true,good:0,bad:0,started:s.seconds};
 if(dest==='cancel')return {...s,cursor:0,running:false,notice:'Test stopped. Last counts retained in this exercise.'};
 return enter(s,dest);
}
const labels={testing:'Test Zones',chooseTest:'Select test zone',restoreTest:'Restore test · Enter',isolate:'Disablements',isoZone:'Disable Zones',isoPoint:'Disable Addresses',restoreIso:'Restore · Enter',eventList:'More Events',level2:'Access level 2',level3:'Access level 3',view:'View devices',loops:'View by loop',actions:'Loop 1',tests:'Loop Data Test'};
function view(s){
 const issue=issues(s),rows=choices(s),visible=replies(s);
 let title=labels[s.screen]||'Syncro AS',lines=[],selectedRow=-1;
 const hints={status:'Menu opens Level 2. A double address does not identify both physical heads.',devices:'Compare the responding addresses with the schedule below. Select a point with →.',counts:'Totals for this loop. Poll timings are illustrative. ← returns to test controls.',dirty:'An early warning, separate from a calibration fault.'};
 if(s.screen==='confirmTest')title='Test · '+areas[s.zone-1];
 if(rows){
  if(!rows.length){lines=['No current entries','Exit to return'];selectedRow=-1;}else {
  const start=Math.max(0,Math.min(rows.length-4,s.cursor-1));selectedRow=s.cursor-start;
  lines=rows.slice(start,start+4).map(([label])=>label);}
 }else switch(s.screen){
  case 'status':{
   if(s.fires.length){
    const p=s.heads[s.fires[s.fireIndex]-1];title='FIRE · '+(s.fireIndex+1)+'/'+s.fires.length;
    lines=[detail(p),p.text,s.causes.includes(p.id)?'Input active':'Input clear · latched',s.quiet?'Alarms silenced':'Alarms ON'];break;
   }
   if(s.pulse){
    const p=s.heads[s.pulse.id-1];title='TEST FIRE · '+s.pulse.left+' s';lines=[detail(p),p.text,s.pulse.sound?'Sounders ON':'Silent test'];break;
   }
   title=issue.length?'FAULT · '+issue.length+' active':'System normal';lines=[issue[Math.min(issue.length-1,s.cursor)]||'No active faults','Panel 01 · '+time(s.seconds,s.clockOffset),s.running?'Loop Data Test running':'Menu → Access level 2'];
   if(s.disabled.length||testZones(s).length){
    if(!issue.length)title='Panel 01 · Active events';
    lines=[...(issue.length?[lines[0]]:[]),'On test · '+testZones(s).length,'Disabled · '+s.disabled.length,'More events to review'];
   }
   break;}
  case 'devices':{title='Loop 1 · '+visible.length+' addresses';const start=Math.min(s.cursor,visible.length-4);lines=visible.slice(start,start+4).map(x=>pad(x.address)+'  '+x.text);selectedRow=s.cursor-start;break;}
  case 'point':{const p=visible.find(x=>x.address===s.selected);title='L1 · A'+pad(p.address);lines=[p.text,'Z'+p.zone+' · '+p.type,p.type==='MCP'?(present(s,p.id)?'Activated':'Normal'):'Analogue · '+(present(s,p.id)?67:19+p.id%6),p.id===5&&s.dataFault?'Bad data':isBlocked(s,p)?'Disabled':'Responding'];break;}
  case 'setTime':title='Set system time';lines=[s.draft.map((n,i)=>i===s.cursor?'['+pad(n).slice(1)+']':pad(n).slice(1)).join(':'),'↑ ↓ adjust · → '+(s.cursor===2?'save':'next'),'Exit cancels'];break;
  case 'printConfig':title='Print configuration';lines=['Local preview · Panel 01','Loop 1 · '+s.heads.length+' expected',visible.length+' responding · '+areas.length+' zones',s.disabled.length+' disabled · '+testZones(s).length+' on test'];break;
  case 'dirty':title='Contamination Status';lines=s.dirty?['L1 A021 · Store 1','Optical · 89% of limit','Service advisory']:['No entries'];break;
  case 'log':title='Event log · '+(s.cursor+1)+'/'+s.history.length;lines=[s.history[s.cursor],'↑ Previous / ↓ Older'];break;
  case 'counts':title='Loop 1 · '+(s.running?'Running':'Stopped');lines=['Start  '+time(s.started),'Good   '+s.good,'Bad    '+s.bad,'← Test controls'];break;
 }
 if(s.help){lines=[hints[s.screen]||'Use ↑ ↓ to move, → to select and ← to go back. Menu opens the Level 2 list.'];title='Help · ? to close';selectedRow=-1;}
 const target=schedule[s.choice-1];
 const indicators=[{label:'Power',color:'green',active:true},{label:'Fault',color:'amber',active:!!issue.length},{label:'Data test',color:'yellow',active:s.running},
  {label:'Fire',color:'red',active:!!(s.fires.length||s.pulse)},
  {label:'On test',color:'amber',active:!!testZones(s).length},
  {label:'Disabled',color:'amber',active:!!s.disabled.length},
  {label:'Buzzer silenced',color:'amber',active:s.muted&&!!(s.fires.length||s.pulse||issue.length)},
  ...Array.from({length:16},(_,i)=>({label:'Zone '+(i+1),color:'red',active:s.lamps>0||[...s.fires,s.pulse?.id].some(id=>s.heads[id-1]?.zone===i+1),zone:true}))];
 if(s.lamps)for(const l of indicators)l.active=true;
 return {title,lines,selectedRow,indicators,soundersActive:sounders(s),buzzerActive:!s.muted&&!!(s.fires.length||issue.length||s.pulse),
 note:s.notice||hints[s.screen]||'Use ↑ ↓ to browse, → to select and ← to go back.',
 plan:s.clash?places.map((label,i)=>({label,heads:schedule.slice(i*4,i*4+4).map(p=>({id:p.id,label:pad(p.id),selected:p.id===s.choice}))})):null,
 benchTitle:s.clash?'Expected schedule · L1 001–024':s.verified?'Schedule verified · 24/24':'Recheck the Loop 1 device list',
 benchLines:s.clash?['Check A'+pad(s.choice)+' · '+target.text+' · '+target.type,'Compare the panel list with the schedule. Select a missing head below.']:['Check contamination or run a loop data test for 10 seconds.']};
}
function benchHTML(s){
 const rooms=places.map((name,i)=>`<button type="button" aria-pressed="${s.area===i+1}" data-key="demo-room-${i+1}">Z${i+1} · ${name}</button>`).join('');
 const cards=group(s,s.area).map(p=>{
  const active=present(s,p.id),latched=s.fires.includes(p.id);
  const img=p.type==='Heat'?'apollo-xp95-heat-a2s-55000-420':p.type==='MCP'?'apollo-intelligent-mcp-sa5900-908':'apollo-xp95-optical-55000-620';
  const action=s.causes.includes(p.id)?'Clear input':p.type==='MCP'?'Operate':'Trigger';
  const status=isBlocked(s,p)?'Disabled':active?'Active':latched?'Latched':s.visited.includes(p.id)?'Tested':'Normal';
  return `<button type="button" data-key="demo-trip-${p.id}" data-live="${active||latched}"><img alt="" src="../devices/${img}.webp"><span>A${pad(p.id)} · ${p.type}<small>${action} · ${status}</small></span></button>`;
 }).join('');
 return `<section class="site102"><strong>Mill Lane · Loop 1</strong><p>Fictional inputs · ${s.fires.length} latched · Sounders ${sounders(s)?'on':'off'}</p>
 <div class="site102-rooms">${rooms}</div><div class="site102-heads">${cards}</div>
 <p>${s.notice||'Use the panel to select Test Zones or Disablements. Check which inputs still report a fire.'}</p></section>`;
}
const routes=[
 ['Compare the Loop 1 device list','menu down right right right','double address missing detector','devices'],
 ['View contamination','menu up up right','dirty head service','dirty'],
 ['View events in history','menu up right down down right','event log','log'],
 ['Start a loop data test','menu up right up right right right','bad data diagnostics','counts'],
 ['Start a silent lobby test','menu down down right right right enter','walk test zone sounder','status'],
 ['Review zones in test','menu down down right down right','restore cancel test','restoreTest'],
 ['Select a zone for disablement','menu right right','disable zone','isoZone'],
 ['Review disabled inputs','menu right up right','restore enable inputs','restoreIso'],
 ['Select a loop address','menu right down right','disable device address','isoPoint']
];
export const trainer={id:'kentec-syncro-as',menuMapId:'kentec-syncro-as',title:'Kentec Syncro AS',category:'Fire',packId:'kentec-fire',image:'kentec-syncro-as.webp',
 fascia:'syncro-as',roles,initialState:create,view,press,tick,tickActive,benchHTML,
 scope:'Investigate alarms, tests and duplicate addresses. Standalone practice starts at Level 1. Menu opens the training prompt. Exit from status locks controls. Timings and repairs are simulated.',
 standalone(){
  const digits={up:'1',right:'2',down:'3',left:'4'};
  const lock=s=>({...top(s),role:'observer',prompt:0,entry:''});
  const ask=(s,prompt)=>({...s,prompt,entry:'',notice:''});
  function key(s,k){
   if(k.startsWith('practice-role:'))return s;
   if(['demo-new','demo-pair'].includes(k))return lock(press(s,k));
   if(['lamp','mute','tick','fires','more'].includes(k)||k.startsWith('demo-')){
    const next=press(s,k);
    return s.prompt&&(next.screen!==s.screen||next.fires.length!==s.fires.length)?ask(next,0):next;
   }
   if(s.prompt){
    if(k==='exit')return ask(s,0);
    if(digits[k]&&s.entry.length<4)return {...s,entry:s.entry+digits[k],notice:''};
    if(k!=='enter')return s;
    if(s.entry!==(s.prompt===2?'1432':'3241'))return {...s,entry:'',notice:'Incorrect practice code'};
    const ready={...ask(s,0),role:s.prompt===2?'user':'engineer'};
    return press(ready,s.prompt===2?'menu':'right');
   }
   if(k==='exit'&&s.screen==='status')return lock(s);
   if(s.role==='observer'){
    if(s.screen==='eventList'&&['up','down','left','exit'].includes(k))return press(s,k);
    return digits[k]||['enter','menu','silence','resound','reset'].includes(k)?ask(top(s),2):s;
   }
   if(s.screen==='level2'&&s.cursor===5&&!s.help&&s.role==='user'&&['enter','right'].includes(k))return ask(s,3);
   return press(s,k);
  }
  return {...this,roles:undefined,initialState:()=>lock(create()),press:key,
   guideRoutes:s=>s.prompt||s.role==='observer'?[]:trainer.guideRoutes(s),
   view(s){
    const v=view(s);
    if(s.prompt)return {...v,title:'Level '+s.prompt+' · Practice',selectedRow:-1,
     lines:['↑1  →2  ↓3  ←4','Training only '+(s.prompt===2?'1432':'3241'),s.entry.padEnd(4,'_'),'Enter OK · Exit cancel'],note:s.notice||'Use the four arrow keys.'};
    return s.role==='observer'?{...v,note:'Level 1 · Press Menu for Level 2 practice.'}:v;
   }};
 },
 source:{title:'Kentec Man-1096 Issue 15 · May 2024',url},
 controls:[['resound','Re-sound alarm'],['silence','Silence alarm'],['mute','Silence buzzer'],['lamp','Lamp test'],['reset','Reset'],['fires','More fires'],['menu','Menu'],['up','↑'],['help','?'],['left','←'],['down','↓'],['right','→'],['exit','Exit'],['enter','Enter'],['more','More events'],['demo-prev','Previous head'],['demo-next','Next head'],['demo-readdress','Correct selected head'],['demo-clean','Replace dirty head'],['demo-stable','Repair data link'],['demo-new','Another clash'],['demo-pair','Two address clashes']].map(([id,label])=>({id,label,demo:id.startsWith('demo-')})),
 controlAvailable:(s,k)=>['demo-new','demo-pair'].includes(k)?true:k==='demo-clean'?s.screen==='dirty'&&s.dirty:k==='demo-stable'?s.interference&&s.bad>0:!k.startsWith('demo-')||!!s.clash,
 guideRoutes:s=>s.fires.length||s.pulse?[]:routes.filter((r,i)=>(s.role==='engineer'||i<2||i>3)&&(i!==4||(!Object.hasOwn(s.tests,1)&&!s.disabled.includes('Z1')))),guideInitialState:s=>({...s,screen:'status',cursor:0,trail:[],help:false}),
 workflows:routes.slice(0,4).map(([label],i)=>({label,description:['Compare the expected addresses with the device list. Check a missing head before correcting it.','Find the head above the contamination threshold and replace it on the practice site.','Review earlier and restored faults independently of the current display.','Watch three bad replies followed by a good reply, then four successive bad replies. Compare fresh counts after the repair.'][i],pdfPage:[13,37,14,36][i],mapNode:['by-loop','contamination','event-log','loop-data-test'][i]}))
};
