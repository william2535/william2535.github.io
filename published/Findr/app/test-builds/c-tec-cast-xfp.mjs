// Exact CAST XFP502/CA. User guide DFU5020000 and engineer guide DFU5010020. Fictional state only.
const url='https://asset.eezybridge.com/de3fae66-8137-4795-8eb8-80bf777a3c65/30454';
const engineeringUrl='https://c-tec.com/download?wpdmdl=12854';
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const demoZones=[1,2];
const faults=[
  ['Zone 1: Demo reception','Reception call point','Device missing','Loop 1 · Address 023','Demo ID: 000001'],
  ['Zone 2: Demo workshop','Workshop smoke detector','Device fault','Loop 2 · Address 008','Demo ID: 000002'],
];
const fire=[['Zone 4: Demo store','Store smoke detector','Fire!','Loop 1 · Address 017','Demo ID: 000003']];
const history=[
  ['Event 497 at 03/12/26 09:12:08','Panel powered up'],
  ['Event 498 at 03/12/26 10:42:27','Zone 2 device fault'],
  ['Event 499 at 03/12/26 11:16:43','Zone 1 device missing'],
];
const zones=Array.from({length:32},(_,i)=>'Zone '+(i+1));
const options={
  access2:'Enter Access Level 2',access3:'Enter Access Level 3',fire:'Display Fire Events',fault:'Display Fault Events',
  lamps:'Lamp Test',count:'Display Alarm Counter',date:'Set Time/Date',log:'Event Log Functions',disable:'Set/Clear Disablements',
  disableList:'Display Disablements',deviceToggle:'Enable/Disable Devices',testView:'Display Zones in Test',engineer:'Engineer Functions',commission:'Commissioning Functions',
  walkSound:'Walk Test',diagnostic:'Diagnostic Functions',addresses:'Address Functions',fitted:'Show Fitted Devices',
  addLoop:'Replace/Add Device',loopLearn:'Loop Learn',autoAddress:'Auto Address',
  database:'Display Database',version:'Version Numbers',psu:'Show PSU Stats',eeprom:'Show Device EEPROM',
  code:'Change Access Level 2 Code',print:'Print Event History',history:'Display Event History',resetlog:'Reset Event History',
};
const submenuChoices={
  log:['print','history','resetlog'],engineer:['walkSound','database','version','psu','eeprom','disable','diagnostic'],disabledDeviceMenu:['deviceToggle'],
  commission:['loopLearn','addresses','fitted'],addresses:['autoAddress','addLoop'],
};
const menu=s=>submenuChoices[s.screen]||[
  ...(s.level===3?['commission','engineer']:[]),
  s.level===1?'access2':null,s.level<3?'access3':null,s.scene==='normal'?null:s.scene,s.demoDisabled.length?'disableList':null,s.onTest.length?'testView':null,'lamps','count',
  ...(s.level===2?['date','log','disable','code']:[]),
].filter(Boolean);
const deviceReports={
  1:[
    {address:2,type:'Call Point',zone:1,location:'Demo reception'},
    {address:6,type:'I/O Unit',sub:0,zone:2,location:'Demo workshop input'},
    {address:22,type:'I/O Unit',sub:1,zone:3,location:'Demo stair input'},
  ],
  2:[
    {address:1,type:'I/O Unit',sub:0,zone:5,location:'Demo east lobby input'},
    {address:2,type:'Call Point',zone:5,location:'Demo east lobby'},
    {address:6,type:'Call Point',zone:6,location:'Demo store exit'},
  ],
};
const deviceRows=s=>s.reportLoop===1&&s.spare?[...deviceReports[1],{address:24,type:'Heat Detector',zone:1,location:s.spareRevision>1?'Demo spare · replacement '+s.spareRevision:'Demo spare'}]:deviceReports[s.reportLoop||1];
const deviceKey=(loop,address)=>loop+':'+address;
const readLoop=s=>deviceRows({...s,reportLoop:s.pickLoop});
const disableScreens=['toggleLoop','toggleDevice','togglePreview'];
const reportScreens=['deviceLoop','deviceAddress','deviceReport'];
const viewportReports={
  version:[
    ['XFP DEMO-32 · BL:DEMO','2 loops fitted: CAST Protocol'],
    ['Site data = 10021 / 10021  03/12/26','Program checksum = 20502 / 20502'],
  ],
  psu:[
    ['Batt = 25100mV · Earth fault = OK','Mains = OK · Batt = OK · Charge = OK'],
    ['Batt R = OK (DEMO 0.640)','Mains = OK · Batt = OK · Charge = OK'],
  ],
};
const demoClock=Object.freeze({hour:10,minute:59,day:3,month:12,year:2026});
const clockFields=[
  ['hour','Hour',0,23],['minute','Minute',0,59],['day','Day',1,31],['month','Month',1,12],['year','Year',2000,2099],
];
const calendarMonths=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const zeroPad=n=>String(n).padStart(2,'0');
const formatClockTime=c=>zeroPad(c.hour)+':'+zeroPad(c.minute);
const formatClockDate=c=>zeroPad(c.day)+'/'+zeroPad(c.month)+'/'+String(c.year).slice(-2);
const monthDays=c=>new Date(Date.UTC(c.year,c.month,0)).getUTCDate();
const initialState=()=>({demoDisabled:[],role:'al1',onTest:[],tested:[],spare:false,spareRevision:0,zone:1,scene:'normal',screen:'normal',level:1,index:0,detail:0,pick:'',note:'',clock:demoClock,clockDraft:null});
const jump=(s,screen,more={})=>({...s,screen,index:0,detail:0,pick:'',note:'',clockDraft:null,...more});
const list=s=>s.scene==='fault'?faults:s.scene==='fire'?fire:[];
const rolesFor=s=>s.level===3;
const controlAvailable=(s,key)=>key==='demo-fixture'?(s.screen==='walkSet'&&s.onTest.includes(s.zone)):
  key==='demo-fit'?(s.level===3&&s.screen==='addWait'&&!s.spare):
  key==='demo-replace'?(s.level===3&&s.screen==='addWait'&&s.spare):
  key==='demo-reset-spare'?(s.level===3&&s.spare&&['added','addAddress'].includes(s.screen)):
  key==='demo-al2'?s.level<3:true;
function press(s,key){
  const level=roles.findIndex(r=>key==='practice-role:'+r.id)+1;
  if(level)return level===s.level?s:jump(s,'menu',{level,role:'al'+level});
  if(!controlAvailable(s,key))return s;
  if(['demo-normal','demo-fault','demo-fire'].includes(key)){
    const scene=key.slice(5);
    return jump(s,scene==='normal'?'normal':'active',{scene});
  }
  if(key==='demo-al2')return jump(s,'menu',{level:2,role:'al2'});
  if(key==='menu')return jump(s,'menu');
  if(s.screen==='date'){
    if(s.level!==2)return jump(s,'menu');
    if(key==='back')return jump(s,'menu',{pick:'date',note:'Demo clock unchanged; edit cancelled.'});
    if(key==='up'||key==='down'){
      const [field,,min,max]=clockFields[s.index];
      const delta=key==='up'?1:-1,range=max-min+1;
      const value=min+(s.clockDraft[field]-min+delta+range)%range;
      return {...s,clockDraft:{...s.clockDraft,[field]:value},note:''};
    }
    if(key==='accept'){
      if(s.index<clockFields.length-1)return {...s,index:s.index+1,note:''};
      if(s.clockDraft.day>monthDays(s.clockDraft))return {...s,index:2,note:'Invalid date. Choose a day that exists in the selected month, then confirm again.'};
      return jump(s,'menu',{pick:'date',clock:s.clockDraft,note:'Demo date and time saved for this session.'});
    }
    return s;
  }
  if(key==='back'){
    if(s.screen==='disableList')return jump(s,'menu',{pick:'disableList'});
    if(s.screen==='disabledDeviceMenu')return jump(s,'engineer',{pick:'disable'});
    if(s.screen==='toggleLoop')return jump(s,'disabledDeviceMenu',{pick:'deviceToggle'});
    if(s.screen==='toggleDevice')return jump(s,'toggleLoop',{index:s.pickLoop-1});
    if(s.screen==='togglePreview')return jump(s,'toggleDevice',{index:s.index});
    const parent={testView:'menu',engineer:'menu',commission:'menu',addresses:'commission',fittedLoop:'commission',fitted:'fittedLoop',walkSound:'engineer',walkZone:'walkSound',walkSet:'walkZone',addLoop:'addresses',addAddress:'addLoop',addWait:'addAddress',added:'addresses'};
    if(parent[s.screen])return jump(s,parent[s.screen],{index:s.screen==='fitted'?(s.loop||1)-1:0,pick:s.screen==='fittedLoop'?'fitted':options[s.screen]?s.screen:''});
    if(reportScreens.includes(s.screen))return jump(s,'engineer',{pick:s.reportType});
    if(Object.hasOwn(viewportReports,s.screen))return jump(s,'engineer',{pick:s.screen});
    if(s.screen==='history')return jump(s,'log',{pick:'history'});
    if(s.screen==='log')return jump(s,'menu',{pick:'log'});
    if(s.screen==='count')return jump(s,'menu',{pick:'count'});
    if(s.screen==='active'&&s.pick)return jump(s,'menu',{pick:s.pick});
    return jump(s,s.scene==='normal'?'normal':'active',{level:s.level,role:s.role});
  }
  if(s.screen==='disableList'){
    if(key!=='up'&&key!=='down')return s;
    const index=Math.max(0,Math.min(s.demoDisabled.length-1,s.index+(key==='down'?1:-1)));
    return index===s.index?s:{...s,index};
  }
  if(disableScreens.includes(s.screen)){
    if(!rolesFor(s))return s;
    const direction=key==='down'?1:key==='up'?-1:0;
    const move=(n,length)=>Math.max(0,Math.min(length-1,n+direction));
    if(s.screen==='toggleLoop'){
      if(key==='accept')return jump(s,'toggleDevice',{pickLoop:s.index+1});
      if(direction&&move(s.index,2)!==s.index)return {...s,index:move(s.index,2)};
      return s;
    }
    const row=readLoop(s)[s.index];
    if(!row)return s;
    const id=deviceKey(s.pickLoop,row.address);
    if(s.screen==='toggleDevice'){
      if(key==='accept')return jump(s,'togglePreview',{index:s.index,pendingDisabled:s.demoDisabled.includes(id)});
      if(direction&&move(s.index,readLoop(s).length)!==s.index)return {...s,index:move(s.index,readLoop(s).length)};
      return s;
    }
    if(direction)return {...s,pendingDisabled:!s.pendingDisabled};
    if(key==='accept'){
      const demoDisabled=s.pendingDisabled?[...new Set([...s.demoDisabled,id])]:s.demoDisabled.filter(x=>x!==id);
      return jump(s,'toggleDevice',{index:s.index,demoDisabled,note:s.pendingDisabled?'Fictional disablement displayed. The alarm and fault scenarios are unchanged.':'Fictional device re-enabled.'});
    }
    return s;
  }
  if(reportScreens.includes(s.screen)){
    if(!rolesFor(s))return s;
    const direction=key==='down'?1:key==='up'?-1:0;
    const move=(index,length)=>Math.max(0,Math.min(length-1,index+direction));
    if(s.screen==='deviceLoop'){
      if(key==='accept')return jump(s,'deviceAddress',{reportLoop:s.index+1});
      if(direction&&move(s.index,2)!==s.index)return {...s,index:move(s.index,2)};
    }else if(s.screen==='deviceAddress'){
      if(key==='accept')return jump(s,'deviceReport',{index:s.index});
      if(direction&&move(s.index,deviceRows(s).length)!==s.index)return {...s,index:move(s.index,deviceRows(s).length)};
    }else if(direction){
      if(s.reportType==='eeprom'&&move(s.detail,2)!==s.detail)return {...s,detail:move(s.detail,2)};
      if(s.reportType==='database'&&move(s.index,deviceRows(s).length)!==s.index)return {...s,index:move(s.index,deviceRows(s).length)};
    }
    return s;
  }
  if(Object.hasOwn(viewportReports,s.screen)){
    if(s.level!==3)return s;
    if(key==='up'||key==='down')return {...s,detail:s.detail===0?1:0};
    return s;
  }
  if(key==='lamp-expire'&&s.screen==='lamps')return jump(s,'menu',{pick:'lamps'});
  if(rolesFor(s)&&s.screen==='walkSound'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept'&&s.index===0)return jump(s,'walkZone');
    if(key==='accept')return {...s,note:'The fictional trainer is silent. Choose With Sounders: Disabled.'};
  }
  if(rolesFor(s)&&s.screen==='walkZone'){
    if(key==='up'||key==='down')return {...s,zone:demoZones[Math.max(0,Math.min(1,demoZones.indexOf(s.zone)+(key==='down'?1:-1)))]};
    if(key==='accept')return jump(s,'walkSet',{index:s.onTest.includes(s.zone)?1:0});
  }
  if(rolesFor(s)&&s.screen==='walkSet'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept')return jump(s,'walkZone',{onTest:s.index?[...new Set([...s.onTest,s.zone])]:s.onTest.filter(z=>z!==s.zone),
      tested:s.index?s.tested:s.tested.filter(z=>z!==s.zone)});
    if(key==='demo-fixture')return {...s,tested:[...new Set([...s.tested,s.zone])],note:'Demo detector activated in Zone '+s.zone+'.'};
  }
  if(rolesFor(s)&&s.screen==='addLoop'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept'&&s.index===0)return jump(s,'addAddress');
    if(key==='accept')return {...s,note:'Only fictional Loop 1 is used in this exercise.'};
  }
  if(rolesFor(s)&&s.screen==='addAddress'&&key==='accept')return jump(s,'addWait');
  if(key==='demo-reset-spare'&&controlAvailable(s,key))return jump(s,'addAddress',{spare:false,spareRevision:0,
    demoDisabled:s.demoDisabled.filter(record=>record!=='1:24'),note:'Fictional spare cleared for another exercise. This is a FINDR bench reset, not a panel command.'});
  if(rolesFor(s)&&s.screen==='addWait'&&key==='demo-fit'&&controlAvailable(s,key))return jump(s,'added',{spare:true,spareRevision:1});
  if(rolesFor(s)&&s.screen==='addWait'&&key==='demo-replace'&&controlAvailable(s,key))return jump(s,'added',{spareRevision:s.spareRevision+1});
  if(s.screen==='fittedLoop'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept')return jump(s,'fitted',{loop:s.index+1});
    return s;
  }
  if(s.screen==='menu'||Object.hasOwn(submenuChoices,s.screen)){
    const ids=menu(s), index=Math.max(0,ids.indexOf(s.pick));
    if(['up','down'].includes(key)){
      const next=Math.max(0,Math.min(ids.length-1,index+(key==='down'?1:-1)));
      return {...s,pick:ids[next],note:''};
    }
    if(key==='accept'){
      const id=ids[index];
      if(id==='fault'||id==='fire')return jump(s,'active',{pick:id});
      if(id==='disableList'&&s.demoDisabled.length)return jump(s,'disableList');
      if(id==='disable'&&s.screen==='engineer'&&rolesFor(s))return jump(s,'disabledDeviceMenu');
      if(id==='deviceToggle'&&s.screen==='disabledDeviceMenu'&&rolesFor(s))return jump(s,'toggleLoop');
      if(id==='fitted'&&rolesFor(s))return jump(s,'fittedLoop',{index:(s.loop||1)-1});
      if(rolesFor(s)&&s.screen==='engineer'&&['database','eeprom'].includes(id))return jump(s,'deviceLoop',{reportType:id});
      if(rolesFor(s)&&Object.hasOwn(viewportReports,id))return jump(s,id);
      if(id==='history')return jump(s,id,{index:history.length-1});
      if(id==='testView'||(rolesFor(s)&&['engineer','commission','addresses','walkSound','addLoop'].includes(id)))return jump(s,id);
      if(id==='date'&&s.level===2)return jump(s,'date',{clockDraft:{...s.clock}});
      if(['count','lamps','log'].includes(id))return jump(s,id);
      return {...s,note:'Documented label, reference only. No setting or access is changed.'};
    }
  }
  if(s.screen==='active'&&key==='info')return {...s,detail:(s.detail+1)%3};
  const count=s.screen==='active'?list(s).length:s.screen==='history'?history.length:0;
  if(count&&['up','down'].includes(key)){
    const index=Math.max(0,Math.min(count-1,s.index+(key==='down'?1:-1)));
    return {...s,index,detail:0};
  }
  return s;
}
function view(s){
  const indicators=[
    ['Supply Present','green',true],['General Fault','yellow',s.scene==='fault'],['Fire','red',s.scene==='fire'],
    ['Accessed','yellow',s.level>1],['Power Supply Fault','yellow'],['System Fault','yellow'],
    ['Test','yellow',s.onTest.length>0],['General Disablement','yellow',s.demoDisabled.length>0],['Phased Evacuation','yellow'],['Delays Running','yellow'],['Sounder Status','yellow'],
    ...zones.map((label,i)=>[label,'red',s.scene==='fire'&&i===3]),
  ].map(([label,color,active])=>({label,color,active:s.screen==='lamps'||Boolean(active),
    ...(s.screen!=='lamps'&&active&&['General Fault','Fire','Zone 4'].includes(label)?{pattern:'flashing'}:{})}));
  const out=(title,lines,extra)=>({title,lines,indicators,screen:s.screen,level:s.level,note:s.note||'Illustrative screen with fictional records. No connection to equipment.',...extra});
  if(s.screen==='date'){
    const field=clockFields[s.index][1], time=s.index<2;
    return out('Set Time/Date',[
      'Set time: '+formatClockTime(s.clockDraft)+(time?' · '+field:''),
      'Set date: '+formatClockDate(s.clockDraft)+(time?'':' · '+field),
    ],{current:'Editing '+field.toLowerCase(),selectedRow:time?0:1,
      note:s.note||'Demo clock only. Up/Down change the named field, Accept advances or saves at Year, and Escape cancels the complete edit.'});
  }
  if(s.screen==='disableList'){
    const key=s.demoDisabled[s.index], [loop,address]=key?.split(':')||[];
    const row=loop?deviceRows({...s,reportLoop:Number(loop)}).find(d=>d.address===Number(address)):null;
    return out('Display Disablements',row?[row.location,`Demo loop ${loop} · Device ${address} · Disabled`]:['No demo disablements'],{note:'Fictional status only. Alarm and fault scenarios are independent.'});
  }
  if(s.screen==='toggleLoop')return out('Enable/Disable Devices',['Demo loop : '+(s.index+1)],{current:'Demo loop '+(s.index+1),selectedRow:0});
  if(['toggleDevice','togglePreview'].includes(s.screen)){
    const row=readLoop(s)[s.index];
    const disabled=s.screen==='togglePreview'?s.pendingDisabled:s.demoDisabled.includes(deviceKey(s.pickLoop,row.address));
    const line=(s.screen==='togglePreview'?'Preview: ':'Demo status: ')+(disabled?'Disabled':'Enabled');
    return out('Enable/Disable Devices',[`Demo L${s.pickLoop} D${row.address} · ${row.location}`,line],{current:s.screen==='togglePreview'?line:undefined,selectedRow:s.screen==='togglePreview'?1:0,note:s.note||'Offline exercise for one fictional device. No wiring, device discovery or real panel control.'});
  }
  if(reportScreens.includes(s.screen)){
    const title=options[s.reportType];
    if(s.screen==='deviceLoop')return out(title,['Loop : '+(s.index+1)],{current:'Loop '+(s.index+1),selectedRow:0});
    const row=deviceRows(s)[s.index], prefix=`Loop : ${s.reportLoop} Dev : ${row.address}`;
    if(s.screen==='deviceAddress')return out(title,[`Loop : ${s.reportLoop} Device : ${row.address}`],{current:'Device '+row.address,selectedRow:0,note:'Select one of the stored fictional addresses. This trainer shows a sample, not the full address range.'});
    if(s.reportType==='database')return out(title,[`${prefix}${row.sub==null?'':'/'+row.sub}: ${row.type}`,`Zone : ${row.zone} ${row.location}`],{note:'Stored fictional record. Scroll to browse this loop. No device is polled or changed.'});
    const eepromPages=[
      [prefix,`Loop ID : DEMO-${s.reportLoop} · Version : DEMO`],
      [prefix,'Flags : DEMO · Data : SAMPLE'],
    ];
    return out(title,eepromPages[s.detail],{note:'Illustrative EEPROM readout with fictional values. The manual lists the fields but does not specify every device’s exact display format.'});
  }
  if(s.screen==='walkSound')return out('Walk Test',['With Sounders: '+(s.index?'Enabled':'Disabled')],{current:'With Sounders',selectedRow:0});
  if(s.screen==='walkZone')return out('Walk Test',['Zone: '+s.zone,s.onTest.includes(s.zone)?'Walk Test Mode':'Normal operation'],{current:'Zone '+s.zone,selectedRow:0});
  if(s.screen==='walkSet')return out('Zone: '+s.zone,[s.index?'Walk Test Mode':'Normal operation',s.tested.includes(s.zone)?'Demo detector tested':''],{current:s.index?'Walk Test Mode':'Normal operation',selectedRow:0});
  if(s.screen==='testView')return out('Display Zones in Test',[s.onTest.map(z=>'Zone '+z).join(' · ')||'None']);
  if(s.screen==='addLoop')return out('Replace/Add Device',['Loop: '+(s.index+1)],{selectedRow:0,current:'Loop '+(s.index+1)});
  if(s.screen==='addAddress')return out('Replace/Add Device',['Loop 1 · Address 024',s.spare?'Fitted · Example '+s.spareRevision:'Vacant fictional slot'],{selectedRow:0,current:'Address 024',note:s.note||'Accept opens practice for the fictional spare only.'});
  if(s.screen==='addWait')return out('Replace/Add Device',[s.spare?'Waiting for fictional replacement':'Waiting for demo device','Loop 1 · Address 024']);
  if(s.screen==='added')return out(s.spareRevision>1?'Demo device replaced':'Demo device added',['Loop 1 · Address 024','Demo heat detector · Example '+s.spareRevision],
    {note:'Check the stored device report to see the current sample. Reset demo spare starts the exercise again; it is not a manufacturer menu.'});
  if(s.screen==='fittedLoop')return out('Show Fitted Devices',['Loop : '+(s.index+1)],{current:'Loop '+(s.index+1),selectedRow:0});
  if(s.screen==='fitted'){
    const l=s.loop||1;
    const types=l===1?['SCCSMCSSMC','CSMSSMSCSC']:['MCSSSCCSCS','SMCSSCSSMC'];
    return out('Show Fitted Devices',[`L:${l} D: 1 ${types[0]} 10`,`L:${l} D: 11 ${types[1]} 20`],{
      note:'First twenty stored demo addresses, ten per row. This is the stored list, not a live scan. '+(l===1&&s.spare?'The separately fitted spare is at address 024, example '+s.spareRevision+'.':'')
    });
  }
  if(s.screen==='menu'||Object.hasOwn(submenuChoices,s.screen)){
    const ids=menu(s), i=Math.max(0,ids.indexOf(s.pick));
    return out(options[s.screen]||'Access Level '+s.level,
      [options[ids[i]],...(ids[i+1]?[options[ids[i+1]]]:[])],{selectedRow:0,current:options[ids[i]]});
  }
  if(Object.hasOwn(viewportReports,s.screen)&&s.level===3){
    const pages=viewportReports[s.screen];
    return out(options[s.screen],pages[s.detail]||pages[0],{
      note:(s.screen==='psu'?'Batt R is battery impedance. ':'')+'Fictional report '+(s.detail+1)+' of 2. On the real panel the pages scroll automatically; in this trainer use either arrow to switch pages. These are examples, not acceptance limits.',
    });
  }
  if(s.screen==='history')return out('Display Event History',history[s.index],{current:history[s.index][0],note:'Newest entry opens first. Up shows an older entry; Down returns towards the latest.'});
  if(s.screen==='count')return out('Display Alarm Counter',['Total Alarms = 12','Alarms since 01/11/26 = 7']);
  if(s.screen==='lamps')return out('Lamp Test',['Testing LCD and indicators'],{note:'Real panel also sounds its buzzer. This trainer is silent.'});
  if(s.screen==='active'){
    const r=list(s)[s.index];
    const lines=s.detail===0?[r[0],s.scene==='fault'?'There are faults on this zone':'Fire!']:
      s.detail===1?[r[1],r[2]]:[r[3],r[4]];
    return out((s.scene==='fault'?'Fault':'Fire')+' · '+(s.index+1)+' / '+list(s).length,lines,{current:r[0]});
  }
  return out('Normal',[formatClockTime(s.clock)+':03   '+zeroPad(s.clock.day)+' '+calendarMonths[s.clock.month-1]+'   : Normal','FINDR TRAINING ANNEX']);
}
export const trainer={
  id:'c-tec-cast-xfp',title:'C-TEC CAST XFP · XFP502/CA',category:'Fire',menuMapId:'c-tec-cast-xfp',fascia:'cast-xfp',image:'c-tec-xfp-cast-32-zone.webp',packId:'c-tec-fire',
  scope:'Two-loop, 32-zone CAST XFP502/CA fascia. Fictional alarm and fault information, a session-only clock, role-specific walk testing and spare-device practice. Not the 16-zone CAST, the Apollo/Hochiki XFP, or the touchscreen ZFP.',
  source:{title:'C-TEC CAST XFP User Manual & Log Book · DFU5020000 Rev 3',url},
  roles,controlAvailable,
  sources:[{title:'C-TEC CAST XFP502/CA engineering manual DFU5010020 Rev 5',url:engineeringUrl}],
  controls:[
    ...['menu','up','down','accept','back','info'].map(id=>({id,label:id})),
    {id:'demo-normal',label:'Show normal state',demo:true},{id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-fixture',label:'Trigger fictional test detector',demo:true},
    {id:'demo-fit',label:'Add fictional spare detector',demo:true},
    {id:'demo-replace',label:'Fit fictional replacement',demo:true},
    {id:'demo-reset-spare',label:'Reset demo spare',demo:true},
    {id:'demo-fire',label:'Load sample fire',demo:true},{id:'demo-al2',label:'Open AL2 demo',demo:true},
  ],
  workflows:[
    {mapNode:'enable-disable-demo-device',label:'Set and clear a fictional device disablement',description:'In Engineer Functions choose Set/Clear Disablements. Try one sample device, check the simulated indicator and the Display Disablements list, then restore it. This exercise does not suppress any alarm or fault scenario.',sourceUrl:engineeringUrl,pdfPage:37},
    {mapNode:'replace-add-demo-device',label:'Add or replace the fictional spare',description:'Use Replace/Add Device in Address Functions for the one demo slot. Add an example detector when the slot is empty, or fit a fictional replacement when occupied. Verify the example number in Display Database. Reset demo spare is a FINDR practice control, not a panel command.',sourceUrl:engineeringUrl,pdfPage:27},
    {mapNode:'database',label:'Browse the stored device database',description:'In fictional Engineer Functions, open Display Database, choose a loop and an address, then scroll through stored device records. I/O units can show a sub-address.',sourceUrl:engineeringUrl,pdfPage:45},
    {mapNode:'eeprom',label:'Read the sample device EEPROM report',description:'Choose a fictional loop and device under Show Device EEPROM and scroll the illustrative fields. Nothing is read from or written to equipment.',sourceUrl:engineeringUrl,pdfPage:46},
    {mapNode:'version',label:'Read firmware and site data',description:'In the fictional Engineer Functions menu, open Version Numbers. Compare the demo firmware/bootloader page and the site data/checksum page using either arrow.',sourceUrl:engineeringUrl,pdfPage:45},
    {mapNode:'psu',label:'Read the power supply report',description:'In fictional Engineer Functions, Show PSU Stats has two read-only pages: the demo battery supply and the battery impedance report. No settings change.',sourceUrl:engineeringUrl,pdfPage:46},
    {mapNode:'fitted',label:'Read the stored devices by loop',description:'Use fictional Level 3, then Commissioning Functions and Show Fitted Devices. Choose a loop and compare the two rows with ten addresses each. These are stored records, not a fresh scan.',sourceUrl:engineeringUrl,pdfPage:31},
    {label:'Identify the 32-zone CAST fascia',description:'Compare physical Menu, More Information, arrows, Escape and Accept. The keyswitch and output buttons are not simulated.',pdfPage:6},
    {mapNode:'faults',label:'Check a fictional fault in detail',description:'Load two sample faults. Use the arrows for a different fault. More Information shows the device, then its fictional address and ID.',pdfPage:11},
    {mapNode:'general',label:'Browse the general-user menu',description:'Menu shows status-dependent entries. Up and Down move the highlight, Accept opens it, and Escape returns.',pdfPage:12},
    {mapNode:'count',label:'Check lamps and alarm counts',description:'Lamp Test briefly lights the bank. Display Alarm Counter shows totals since installation and since last clear.',pdfPage:13},
    {mapNode:'time-date',label:'Set the fictional panel clock',description:'Open Level 2 practice and select Set Time/Date. Up/Down edit hour, minute, day, month and year; Accept advances through the fields and saves at the final field. Escape discards the draft. Calendar validation and grouped save are training behavior; the host clock and existing history are untouched.',pdfPage:16},
    {mapNode:'history',label:'Review event history',description:'Open the AL2 demo → Event Log Functions → Display Event History. Up displays an older record.',pdfPage:16},
  ],
  initialState,press,view,
};
