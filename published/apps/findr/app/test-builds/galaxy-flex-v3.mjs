// Galaxy Flex V3 • Honeywell 800-11184 A1, pp. 36, 50–52, 56–57 and 159–162.
// Role and scenario changes are FINDR controls. No tokens, access prompts,
// programming or real connections. Display text and site data are fictional.
const source='https://www.ukwatchsecurity.co.uk/folder1/Galaxy%20Flex%20Installer_Manual_800-11184_A1.pdf';
const roles=[
  {id:'engineer',label:'Engineer · Type 7'},
  {id:'tester',label:'User · Type 5'},
  {id:'viewer',label:'User · Type 4'},
];
const zones=[
  {id:'1001',name:'Front door',type:'FINAL',rf:false},
  {id:'1002',name:'Stores PIR',type:'INTRUDER',rf:true},
  {id:'1003',name:'Office PIR',type:'INTRUDER',rf:true},
];
const all=zones.map(z=>z.id);
const radio=zones.filter(z=>z.rf);
const display='20',test='30',engineer='60';
const labels={
  '20':'Display','21':'Display Zones','22':'Display Log','23':'System',
  '30':'Test','31':'Walk Test','31.2':'Activate',
  '31.2.1':'Silent','31.2.1.1':'Test All Zones','31.2.1.2':'Selected Zones',
  '31.2.2':'Audible','31.2.2.1':'Test All Zones','31.2.2.2':'Selected Zones',
  '60':'Engineer 2','61':'Diagnostics','61.1':'Latest',
  '61.1.3':'RIO Comms','61.1.4':'PSU Comms','61.1.7':'Zones','61.1.9':'RF Modules',
  '61.1.12':'RF Strength','61.1.12.1':'RF Zones','61.1.12.2':'RF Users',
  '61.2':'Historical','61.2.1':'View','61.2.1.7':'Zones','61.2.1.9':'RF Modules',
  '61.2.2':'Timeline','61.2.2.2':'Batt RF','61.2.2.5':'Zone Ohms','61.2.2.6':'Communication',
  '61.3':'Warnings','61.3.1':'Low Sig Level','61.3.2':'Noise Level','61.3.3':'Low Battery',
  '61.4':'Diagnostic Log',
};
const parent=id=>id.includes('.')?id.slice(0,id.lastIndexOf('.')):id.endsWith('0')?'':id[0]+'0';
const code=id=>id.split('.').at(-1);
const groups=Object.keys(labels).reduce((a,id)=>{(a[parent(id)]??=[]).push(id);return a;},{});
const permitted=(role,id)=>role==='engineer'||id[0]==='2'||role==='tester'&&id[0]==='3';
const entries=(role,group)=>groups[group].filter(id=>permitted(role,id));
const move=(index,n,dir)=>(index+n+dir)%n;
const at=(seconds)=>new Date(seconds*1000).toISOString().slice(11,19);
const record=(time,event,details)=>({time,event,details});
const initialState=(role='engineer')=>({
  role:roles.some(r=>r.id===role)?role:'engineer',screen:'menu',menu:'',cursor:display,
  digits:'',index:0,detail:0,day:0,notice:'',intermittent:true,seconds:9*3600,
  selected:[],tested:[],held:[],review:false,walk:null,
  events:[record('08:46:32','1002 Intruder','Stores PIR'),record('08:34:02','1001 Closed','Front door')],
  diagnostics:[record('08:46:28','MIF 1002','Missed supervision'),record('08:44:10','SSC 1002','Signal variation'),record('08:40:09','NOL RF 01','Portal noise')],
});
const controls=[
  ...['1','2','3','a','4','5','6','b','7','8','9','ent','star','0','hash','esc'].map(id=>({
    id,label:({star:'*',hash:'#',a:'A ►',b:'B ◄',ent:'ent',esc:'esc'})[id]||id})),
  {id:'demo-restore-rf',label:'Restore fictional radio link',demo:true},
  {id:'demo-weak-rf',label:'Recreate intermittent signal',demo:true},
  ...zones.map(z=>({id:'demo-trip-'+z.id,label:'Trigger '+z.name,demo:true})),
  {id:'demo-idle',label:'Simulate 20 minutes idle',demo:true},
];
function controlAvailable(s,k){
  if(k==='demo-weak-rf'||k==='demo-restore-rf')return !s.walk&&s.screen!=='select'&&s.role==='engineer'&&
    (k==='demo-restore-rf')===s.intermittent;
  if(k.startsWith('demo-trip-'))return !!s.walk&&s.selected.includes(k.slice(10));
  if(k==='demo-idle')return !!s.walk;
  return true;
}
function radioChange(s){
  const intermittent=!s.intermittent,seconds=s.seconds+5;
  const next=record(at(seconds),'SSC 1002',intermittent?'Signal variation':'Signal stable');
  const events=intermittent?[record(at(seconds+2),'MIF 1002','Missed supervision'),next]:[next];
  return {...s,intermittent,seconds:seconds+2,diagnostics:[...events,...s.diagnostics].slice(0,100),
    index:s.screen==='diagnostics-log'?0:s.index,detail:0,notice:intermittent?'The fictional stores signal is intermittent again.':'Demo link restored. Compare readings with the earlier log and retest the stores PIR.'};
}
const newPage=(s,screen,fields={})=>({...s,screen,digits:'',index:0,detail:0,day:0,notice:'',...fields});
const toMenu=(s,menu,cursor=entries(s.role,menu)[0])=>newPage(s,'menu',{menu,cursor});
function log(s,event,details){
  const seconds=s.seconds+1;
  return {...s,seconds,events:[record(at(seconds),event,details),...s.events].slice(0,1000)};
}
function startWalk(s,selected){
  const mode=s.cursor.startsWith('31.2.1.')?'Silent':'Audible';
  const state=newPage(s,'walk',{selected,tested:[],review:false,walk:{mode,idle:0,last:null,openIndex:null}});
  const start=log(state,'Walk Test +',mode+' · '+selected.length+' zones');
  // An included zone already open at the start also counts (installer p. 57).
  return openZones(start).reduce(trip,start);
}
function endWalk(s,idle=false){
  const result=s.tested.length+'/'+s.selected.length+' tested';
  const after=log(s,'Walk Test −',result);
  return {...toMenu(after,'',test),walk:null,selected:[],tested:[],review:false,
    notice:(idle?'20 minutes idle. ':'')+result+'. Review the session in 22 Display Log.'};
}
function tick(s){
  if(!s.walk)return s;
  const next={...s,seconds:s.seconds+1,walk:{...s.walk,idle:s.walk.idle+1,last:null}};
  return next.walk.idle>=1200?endWalk(next,true):next;
}
const strength=(s,z)=>z.id==='1002'?(s.intermittent?3:8):9;
const openZones=s=>s.selected.filter(id=>s.held.includes(id));
const zoneStatus=(s,z)=>s.held.includes(z.id)?'Open':'Closed';
// The room controls model a sustained input, separate from the short
// demonstration pulse. Neither action changes menu position or test scope.
function detector(s,id){
  const held=s.held.includes(id);
  const next={...s,held:held?s.held.filter(x=>x!==id):[...s.held,id]};
  if(!s.walk||!s.selected.includes(id))return next;
  if(!held)return trip(next,id);
  return {...next,walk:{...s.walk,last:null,openIndex:null},notice:''};
}
function trip(s,id){
  const z=zones.find(zone=>zone.id===id);
  const first=!s.tested.includes(id);
  const reading=z.rf?'RF '+(strength(s,z)-1)+' · Reduced gain':z.name;
  const next=first?log(s,z.id+' Walk Test',reading):s;
  return {...next,walk:{...s.walk,idle:0,last:s.held.includes(id)?null:id,openIndex:null},tested:first?[...s.tested,id]:s.tested,
    review:false,index:0,notice:first?'':'Already recorded once in this test.'};
}
const endScreen=id=>groups[id]?'menu':({'21':'zones','22':'events','61.4':'diagnostics-log'})[id]||
  (id.startsWith('31.2.')?(id.endsWith('.2')?'select':'walk'):'readings');
function open(s,id){
  if(groups[id])return toMenu(s,id);
  const next=newPage(s,endScreen(id),{cursor:id,menu:parent(id)});
  if(next.screen==='walk')return startWalk(next,all.slice());
  if(next.screen==='select')return {...next,selected:[]};
  return next;
}
function menuPress(s,key,dir){
  const list=entries(s.role,s.menu);
  if(dir)return toMenu(s,s.menu,list[move(list.indexOf(s.cursor),list.length,dir)]);
  if(key==='esc'){
    if(s.digits||s.notice)return toMenu(s,s.menu,s.cursor);
    return s.menu?toMenu(s,parent(s.menu),s.menu):s;
  }
  // The Full Menu supports two-digit jumps to options. Nested choices
  // belong to their current parent and must not cross role boundaries.
  const targets=s.menu?list:Object.keys(labels).filter(id=>!id.includes('.')&&permitted(s.role,id));
  if(/^\d$/.test(key)){
    const digits=s.digits.length===2?key:s.digits+key;
    const id=targets.find(x=>code(x)===digits);
    return {...s,digits,notice:'',cursor:id&&list.includes(id)?id:s.cursor};
  }
  if(key==='ent'){
    const id=s.digits?targets.find(x=>code(x)===s.digits):s.cursor;
    if(!id)return {...s,digits:'',notice:s.menu==='31'&&s.digits==='1'?'31.1 is unused in this edition. Choose Activate.':'Unavailable for this role or outside the practice menu.'};
    return open(s,id);
  }
  if(key==='star')return {...s,notice:'This practice menu covers fault finding and walk tests. Use A or B to browse.'};
  return s;
}
// Details in the event list are snapshots. Later changes affect only the
// current view and newly generated test events.
function readings(s){
  const weak=s.intermittent;
  const snapshots=zones.map(z=>[z.id+' '+z.name,'Saved · Closed']);
  return ({
    '23':[['Version','Flex V3 · DEMO'],['Radio portals','1 fitted'],['RIOs fitted','1 on board'],['Keypads','1 fitted']],
    '61.1.3':[['RIO 00 · 100%','13.7 V · DEMO']],
    '61.1.4':[['PSU 00 · 100%','13.7 V · Batt OK'],['PSU 00','Fuses OK']],
    '61.1.7':zones.map(z=>[z.id+' '+z.name,zoneStatus(s,z)]),
    '61.1.9':[['RF 01 · 100%',s.detail===0?'Version · DEMO':s.detail===1?'V2 noise '+(weak?'HIGH':'LOW'):'Alpha noise LOW']],
    '61.1.12.1':radio.map(z=>[z.id+' '+z.name,'RF signal '+strength(s,z)]),
    '61.1.12.2':[['User 01 · Fob','RF signal 9']],
    '61.2.1.7':snapshots,
    '61.2.1.9':[['RF 01 · Saved','100% · Low noise']],
    '61.2.2.2':[['28 DEC 15:20','RF batteries OK']],
    '61.2.2.5':[['28 DEC 15:21','1001 · 1002 Ω'],['28 DEC 15:21','1002 · RF 8 · 2m'],['28 DEC 15:21','1003 · RF 9 · 1m']],
    '61.2.2.6':[['28 DEC 15:22','RF 01 · 100%'],['28 DEC 15:22','RIO 00 · 100%']],
    '61.3.1':[weak?['1002 Stores PIR','Low RF signal']:['Low Sig Level','No warnings']],
    '61.3.2':[weak?['RF Portal 01','High noise']:['Noise Level','No warnings']],
    '61.3.3':[['Low Battery','No warnings']],
  })[s.cursor];
}
function press(s,key){
  if(!controlAvailable(s,key))return s;
  const input=zones.find(z=>key==='room-'+z.id);
  if(input)return detector(s,input.id);
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return s.walk||s.screen==='select'||role.id===s.role?s:toMenu({...s,role:role.id},'');
  if(key==='demo-weak-rf'||key==='demo-restore-rf')return radioChange(s);
  const dir=key==='a'?1:key==='b'?-1:0;
  if(s.screen==='menu')return menuPress(s,key,dir);
  if(s.walk){
    if(key==='esc')return endWalk(s);
    if(key==='demo-idle')return endWalk({...s,seconds:s.seconds+1200-s.walk.idle},true);
    if(key.startsWith('demo-trip-'))return trip(s,key.slice(10));
    if(key==='hash')return {...s,review:!s.review,index:0,notice:'',walk:{...s.walk,idle:0}};
    if(dir&&s.review&&s.tested.length)return {...s,index:move(s.index,s.tested.length,dir),walk:{...s.walk,idle:0}};
    if(dir&&!s.review&&openZones(s).length>1){
      const count=openZones(s).length;
      return {...s,walk:{...s.walk,openIndex:move(s.walk.openIndex??(dir>0?-1:0),count,dir)},notice:''};
    }
    return s;
  }
  if(key==='esc')return toMenu({...s,selected:[]},parent(s.cursor),s.cursor);
  if(s.screen==='select'){
    const id=zones[s.index].id;
    if(dir)return {...s,index:move(s.index,zones.length,dir),notice:''};
    if(key==='hash')return {...s,selected:s.selected.includes(id)?s.selected.filter(z=>z!==id):[...s.selected,id],notice:''};
    if(key==='ent')return s.selected.length?startWalk(s,s.selected.slice()):{...s,notice:'Mark at least one fictional zone with #.'};
    return s;
  }
  if(s.screen==='zones'){
    const z=zones[s.index];
    if(key==='hash')return {...s,detail:(s.detail+1)%(z.rf?2:3),day:0,digits:'',notice:''};
    if(dir&&s.detail===2)return {...s,day:move(s.day,14,dir)};
    if(dir)return {...s,index:move(s.index,zones.length,dir),detail:0,digits:'',notice:''};
    if(/^\d$/.test(key)){
      const digits=s.digits+key;
      if(digits.length<4)return {...s,digits,notice:''};
      const index=all.indexOf(digits);
      return index<0?{...s,digits:'',notice:'No matching demo zone.'}:{...s,index,digits:'',detail:0,notice:''};
    }
    return s;
  }
  if(s.screen==='events'||s.screen==='diagnostics-log'){
    const rows=s.screen==='events'?s.events:s.diagnostics;
    if(dir)return {...s,index:move(s.index,rows.length,dir),detail:0,notice:''};
    if(key==='hash')return {...s,detail:1-s.detail,notice:''};
    return s;
  }
  if(s.screen==='readings'){
    if(dir)return {...s,index:move(s.index,readings(s).length,dir),notice:''};
    if(s.cursor==='61.1.9'&&key==='hash')return {...s,detail:(s.detail+1)%3,notice:''};
  }
  return s;
}
function view(s){
  const active=s.walk?openZones(s):[];
  const indicators=[{label:'Power',color:'green',active:true},
    {label:'Walk test',color:'yellow',active:!!s.walk},
    {label:'Simulated horn',color:'yellow',active:s.walk?.mode==='Audible'&&!!(active.length||s.walk.last)}];
  function lcd(title,top,bottom,note){
    return {screen:s.screen,title,lines:[top,bottom],lcd:top+'\n'+bottom,current:top,indicators,note:s.notice||note};
  }
  if(s.screen==='menu'){
    const id=s.digits?(s.menu?entries(s.role,s.menu):Object.keys(labels).filter(id=>!id.includes('.')&&permitted(s.role,id))).find(x=>code(x)===s.digits):s.cursor;
    const title=s.menu?labels[s.menu]:'Galaxy Flex V3';
    const first=id?code(id)+'='+labels[id]:s.digits+'…';
    const note=s.menu?'A / B browse • ent opens • esc returns. Only the supported choices appear.':
      s.role==='engineer'?'Stores PIR reported intermittently. Compare 61 Diagnostics, 21 Display Zones and 22 Display Log. Enter an option and press ent, or browse with A / B.':
      s.role==='tester'?'Compare zone status and history or open 31 Walk Test.':'Use 21 for zone status or 22 for the event log. Browse with A / B.';
    return lcd(title,first,id?'[ent] to select':'Choose option',note);
  }
  if(s.screen==='zones'){
    const z=zones[s.index];
    if(s.digits)return lcd('Display Zones','Zone '+s.digits.padEnd(4,'–'),'Enter address','Enter a fictional zone address from 1001 to 1003.');
    if(s.detail===2)return lcd('Daily resistance',z.id+' · Day −'+s.day,'+'+(1008+s.day%4)+' −'+(997-s.day%5)+' Ω','A / B browse 14 fictional days. # returns to the zone.');
    const value=z.rf?'Hi 9 Lo '+(z.id==='1002'?3:8)+' RF01':(s.held.includes(z.id)?'Open':'1002 Ω')+' · 13.7 V';
    return lcd('Display Zones',z.id+' '+zoneStatus(s,z).toUpperCase(),s.detail?value:z.name,
      z.rf?'# toggles recorded extremes and portal. Earlier lows remain after repair.':s.detail?'This voltage is at the RIO. # shows daily resistance extremes.':'A / B change zones. # shows circuit resistance and RIO voltage.');
  }
  if(s.screen==='events'||s.screen==='diagnostics-log'){
    const isEvent=s.screen==='events',list=isEvent?s.events:s.diagnostics,row=list[s.index];
    return lcd((isEvent?'Display Log':'Diagnostic Log')+' · '+(s.index+1)+'/'+list.length,row.time,
      s.detail?row.details:row.event,isEvent?'A / B browse events. # shows the details captured at the time.':
        'MIF marks a missed supervision message, SSC a signal change and NOL a change in portal noise. # shows details.');
  }
  if(s.screen==='select'){
    const z=zones[s.index];
    return lcd('Selected zones',z.id+' '+z.name,(s.selected.includes(z.id)?'TEST':'—')+' · '+s.selected.length+' marked','A / B browse. # marks or removes a zone. Confirm with ent or cancel with esc.');
  }
  if(s.walk){
    const id=s.review?s.tested[s.index]:active[s.walk.openIndex??0]||s.walk.last;
    const z=zones.find(r=>r.id===id);
    const title=s.walk.mode+' · '+s.tested.length+'/'+s.selected.length+' tested';
    if(s.review)return lcd(title,z?z.id+' '+z.name:'None tested',z?'Tested '+(s.index+1)+'/'+s.tested.length:'Yet to trigger','A / B browse tested zones. # returns to the active walk test.');
    if(active.length>1&&s.walk.openIndex===null)return lcd(title,active.length+' ZONES OPEN','A/B to view','Browse open zones with A / B. # reviews all tested zones.');
    return lcd(title,z?z.id+' '+z.type:'WALK TEST ACTIVE',z?z.name:'ESC to abort',
      'Trigger a fictional device below. # reviews the tested zones. esc ends the test and stores the results. No real outputs operate.');
  }
  const list=readings(s),[top,bottom]=list[s.index];
  const info={
    '61.1.9':'# cycles through the version and the two radio noise readings.',
    '61.1.12.1':'A / B compare the two PIRs. These current readings are fictional.',
    '61.2.2.5':'A / B browse the saved wired resistance or radio strength and minutes since supervision.',
    '61.2.1.9':'Earlier check only. Compare the current RF module and warnings separately.',
  }[s.cursor];
  return lcd(labels[s.cursor]+(list.length>1?' · '+(s.index+1)+'/'+list.length:''),top,bottom,info||
    (list.length>1?'A / B browse the fictional readings. esc returns.':'Fictional reading for this exercise. esc returns.'));
}
function roomIcon(z,active){
  const drawing=z.rf?
    '<rect x="15" y="3" width="30" height="39" rx="10" fill="#edece1"></rect><rect x="26" y="10" width="8" height="4" rx="2" fill="'+(active?'#da4324':'#758383')+'"></rect>'+
    '<path d="M19 19Q30 16 41 19L39 35Q30 39 21 35Z" fill="#b5c4cb"></path><path d="M20 24H40M21 29H39M24 19L26 36M30 18V37M36 19L34 36" stroke="#deeaed"></path>'+
    (active?'<path d="M10 12Q2 22 10 32M50 12Q58 22 50 32" stroke="#ffab62" stroke-width="3" fill="none"></path>':''):
    '<path d="M12 43V4H48V43" stroke="#e1ebe9" stroke-width="4" fill="none"></path>'+
    (active?'<path d="M16 7L33 12V44L16 41Z" fill="#e7d3b4"></path><circle cx="29" cy="29" r="2" fill="#544537"></circle>':
      '<path d="M16 7H44V42H16Z" fill="#e7d3b4"></path><circle cx="39" cy="27" r="2" fill="#544537"></circle>');
  return '<svg aria-hidden="true" viewBox="0 0 60 46">'+drawing+'</svg>';
}
function benchHTML(s){
  const tile=z=>{
    const held=s.held.includes(z.id),tested=s.tested.includes(z.id);
    const test=s.walk?(!s.selected.includes(z.id)?'Outside test':tested?'✓ Tested':'To test'):z.rf?'RF 01':'Wired';
    const action=z.rf?(held?'Step away':'Move in view'):(held?'Close door':'Open door');
    return '<button type="button" class="rb-node" data-key="room-'+z.id+'" aria-pressed="'+held+'" data-tone="'+(held?'hold':'ok')+'">'+
      '<small>'+z.id+' · '+test+'</small>'+roomIcon(z,held)+'<b>'+z.name+'</b><strong>'+zoneStatus(s,z)+'</strong><span>'+action+'</span></button>';
  };
  const tip=s.walk?'Hold two zones open and browse them with A / B. Use # for the test record.':
    'Tap a device to hold it open. Check 21 Display Zones, then tap again to restore it.';
  const reference=s.walk?'After esc, check 22 Display Log for each tested zone and its recorded result.':
    s.role==='engineer'?'Compare the two PIRs on 61 → Latest → RF Strength → RF Zones. Earlier lows stay in 21 after a repair.':
    s.role==='tester'?'Start 31 Walk Test with an open zone and check the result in 22 Display Log.':
    'Enter 1001, 1002 or 1003 in Display Zones to find that device.';
  return '<section class="rb-bench" aria-label="Flex training rooms"><div class="rb-head"><b>Detector circuit</b><span>'+s.held.length+' of 3 open</span></div>'+
    '<p>'+tip+'</p><div class="rb-rooms">'+zones.map(tile).join('')+'</div>'+
    '<section class="rb-detail" aria-label="Flex detector checks"><b>'+(s.walk?'Walk test record':'Keypad check')+'</b><p>'+reference+'</p></section></section>';
}
const route=id=>id.split('.').flatMap(n=>[...n,'ent']).join(' ');
const guideTitles={
  '21':'Check a detector and its signal','22':'Review the event log','23':'Check software and modules',
  '31':'Find Walk Test','31.2.1.1':'Start a silent walk test on all zones','31.2.2.1':'Start an audible walk test on all zones',
  '31.2.1.2':'Choose individual zones for a silent test','31.2.2.2':'Choose individual zones for an audible test',
  '61':'Find engineer diagnostics','61.1.9':'Check the RF portal','61.1.12.1':'Read current detector signal strength',
  '61.2.1.9':'Compare the previous RF portal check','61.2.2.5':'Check the last supervision reading',
  '61.3':'Review warnings','61.3.1':'Check weak signals','61.3.2':'Check noise warnings',
  '61.4':'Investigate missed supervision in the diagnostic log',
};
const terms={
  '21':'resistance ohms RF portal high low','22':'event history alarm test results',
  '61.4':'diagnostic history MIF SSC NOL intermittent fault','61.1.9':'radio noise communications',
  '61.2.2.5':'historic resistance snapshot baseline radio','61.1.12.1':'weak radio RF detector signal',
};
const guideRoutes=s=>s.walk||s.screen==='select'?[]:Object.keys(labels).map(id=>permitted(s.role,id)?
  [guideTitles[id]||id+' · '+labels[id],route(id),[id,labels[id],terms[id]||''].join(' '),endScreen(id)]:null);
const guideInitialState=s=>initialState(s.role);
export const trainer={
  id:'galaxy-flex-v3',title:'Honeywell Galaxy Flex V3',category:'Intruder',menuMapId:'galaxy-flex-v3',fascia:'galaxy-flex-v3',
  scope:'FX050 · Full Menu LCD practice. Trace an intermittent wireless detector, compare historical readings and retest. This fictional offline site covers selected user and engineer functions.',
  packId:'honeywell-security',image:'honeywell-galaxy-flex.webp',
  source:{title:'Honeywell Galaxy Flex V3 Installer Manual · 800-11184 A1 archive',url:source},
  sources:[{title:'Honeywell Galaxy Flex V3 User Guide · Rev A1',url:'https://www.integra-systems.co.uk/wp-content/uploads/2022/11/GALAXY-FLEX-USER-GUIDE.pdf'}],
  workflows:[
    {mapNode:'flex-21',label:'Find the stores PIR',description:'Open 21 and scroll to 1002. Compare its signal extremes and portal using #. A second detail screen on wired zone 1001 shows daily resistance history.',pdfPage:50},
    {mapNode:'flex-61.4',label:'Investigate intermittent radio reception',description:'As engineer, compare 61 Diagnostics → Diagnostic Log with Warnings and Latest → RF Strength. Restore the fictional link, then review the same screens. The earlier diagnostic events remain recorded.',pdfPage:162},
    {mapNode:'flex-61.2.2.5',label:'Compare the earlier check',description:'Historical → Timeline → Zone Ohms shows the recorded radio reading and supervision age for a wireless detector.',pdfPage:161},
    {mapNode:'flex-31',label:'Retest a single detector',description:'Choose 31 Walk Test → Activate → Audible or Silent → Selected Zones. Mark the stores PIR with #, confirm with ent, trigger the sample twice and review with #. Press esc to end.',pdfPage:56},
    {mapNode:'flex-22',label:'Confirm test results',description:'In 22 Display Log, find the test start and finish. Each tested zone appears once per session. Use # on the wireless entry to see the signal recorded in reduced gain mode.',pdfPage:57},
  ],
  roles,controls,controlAvailable,initialState,press,view,guideRoutes,guideInitialState,benchHTML,
  roleLocked:s=>!!s.walk||s.screen==='select',tickActive:s=>!!s.walk,tick,
};
