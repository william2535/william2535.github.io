// Menvier's source-reviewed node adapters live beside the factual menu map.
// These record lists and initial values are FINDR fixtures, never panel defaults.
const copy = value => JSON.parse(JSON.stringify(value));
const numbered = (count, label, width = 1) => Array.from({length:count}, (_, i) => ({id:String(i + 1).padStart(width, '0'), label:`${label} ${i + 1}`}));

// M750/M800 496966 Issue 5 pp103–106,109. The separate M800 Manager
// examples use 11821957 pp3,5–6. No inputs or outputs leave this object.
const panelTest='m-e2.7.2.1', remoteTest='m-e2.7.2.4', devices='m-e2.7.3.5',errors='m-e2.7.3.6';
const zoneViews=['m-e2.1','m-e2.7.3.4','m-u2.1'];
const banks=['m-e2.7.2.2','m-e2.7.2.3'];
const bellTest='m-u1.1.1',batteries='m-u1.1.3',radioTest='m-u1.1.4';
const soundSteps=[
  ['Bell/Strobe OFF',false,false,false],
  ['Bell Only',true,false,false],
  ['Bell & Strobe ON',true,true,false],
  ['Strobe Only',false,true,false],
  ['Alarm Sounder On',false,false,true],
];
const handsets=[
  {id:'2:03:1',name:'Demo office',signal:9,minimum:5,battery:'H'},
  {id:'2:03:2',name:'Demo stores',signal:7,minimum:4,battery:'L'},
];
// Manager 11821957 pp10,17,31. The fictional keypad and zones use ward 1.
// Engineer 496966 issue 5 p84 has a separate clock example.
const chimeWards='m-u1.5',chimeZones='m-u2.5';
const zoneChime=(state,id)=>state.values[chimeZones+'|zone|'+id+'|']||'Disabled';
// 496966 issue 5 pp116–118, Manager 11821957 pp36–38.
// Positions count within the selected log, with the newest event at 0001.
const eventTypes=[
  ['Alarms',/^(alarm \d|zone \d+ alarm)/i],
  ['24 hour alarms',/^24 (hour|hr) alarm/i],
  ['Fire alarms',/^fire alarm/i],
  ['PA alarms',/^pa alarm/i],
  ['Zone tampers',/^(zone \d+ tamper|tamper \d|zone tamper)/i],
  ['User codes',/^user code/i],
  ['Set wards',/^(set wards|full set|part set)/i],
  ['Unset wards',/^unset/i],
  ['Entry',/^entry/i],
];
const four=n=>String(n).padStart(4,'0');
function logControls(node,state,f,key,events){
  if(key==='back'){
    if(!f.jump)return false;
    delete f.jump;delete f.entry;
    return true;
  }
  if(!events.length){state.feedback='The selected practice log is empty.';return true;}
  if(!node.logPrint&&!f.jump){
    if(!/^\d$/.test(key))return false;
    if(key==='0'){f.jump=true;f.entry=four(state.eventIndex+1);return true;}
    const [name,match]=eventTypes[Number(key)-1];
    const hit=events.findIndex((e,i)=>i>state.eventIndex&&match.test(e.label));
    if(hit<0)state.feedback='No earlier match for '+name.toLowerCase()+'.';
    else{state.eventIndex=hit;state.details=false;state.feedback=name+' · '+four(hit+1);}
    return true;
  }
  const offset=f.jump||!!f.quantity;
  const limit=events.length-(f.quantity||1)+1;
  const number=Number(f.entry||1);
  if(/^\d$/.test(key))f.entry=(!f.entry||f.entry.length===4?'':f.entry)+key;
  else if(key==='next'||key==='previous'){
    f.entry=four(Math.min(limit,Math.max(offset?1:0,number+(key==='previous'?1:-1))));
  }else if(key==='enter'){
    if(number>limit||(!number&&offset)){
      f.entry='0001';state.feedback='Choose '+(offset?'1':'0')+' to '+limit+' for this sample.';
    }else if(f.jump){
      state.eventIndex=number-1;state.details=false;delete f.jump;delete f.entry;
    }else if(number===0){
      state.feedback='Local report request cancelled.';f.entry='0001';
    }else if(!offset){
      f.quantity=number;f.entry='0001';
    }else{
      const rows=events.slice(number-1,number-1+f.quantity);
      state.lastReport={title:node.label,text:[
        'FINDR · fictional Menvier M800 · '+node.label,
        'Training only · events '+number+'–'+(number+rows.length-1),'',
        ...rows.map((event,i)=>[four(number+i),event.time,event.label,event.details].filter(Boolean).join(' | ')),
      ].join('\n')};
      state.feedback='Local log extract ready below the keypad.';
      delete f.quantity;delete f.entry;
    }
  }
  return true;
}
function logDisplay(node,state,f,events){
  if(!events.length)return {lines:['No demo events',node.label],note:'ESC returns to the log options.'};
  if(node.logPrint||f.jump){
    const offset=f.jump||!!f.quantity;
    const limit=events.length-(f.quantity||1)+1;
    return {lines:[offset?'With offset of:-':'How many events?',(f.entry||'0001').padEnd(4,'_')],
      note:(offset?'1':'0')+'–'+limit+' · Digits or ▲ / ▼ · ENT confirms · ESC cancels'};
  }
  const event=events[state.eventIndex];
  return {lines:[event.label,state.details?event.details||state.zoneNames[event.zone]||'No detail':event.time],
    note:four(state.eventIndex+1)+' · ▲ older · ▼ newer · Toggle text · 1–9 type · 0 offset'};
}
const menvierRuntime={
  onZone({state,address,status,old}){
    if(state.armed||state.walk.running||old!=='secure'||status!=='active')return;
    const enabled=state.values[chimeWards+'|system||'];
    const count=Number(zoneChime(state,address).match(/^Chime ([123])$/)?.[1]);
    if(enabled?.ward1&&count){
      state.chimeCount=count;
      state.feedback='Demo ward 1 · Chime '+count+' · '+state.zoneNames[address];
    }
  },
  onKey({node,state,frame:f,key,helpers}){
    const id=node.id;
    if(node.logPrint||node.logSeek)return logControls(node,state,f,key,helpers.logEntries());
    if(node.demoClock&&state.editor){
      if(key==='back'){helpers.back();return true;}
      if(key==='enter'){
        if(!helpers.saveEditor())state.editor.dirty=false;
        return true;
      }
    }
    if(id===chimeWards&&state.editor){
      if(key==='back')helpers.back();
      else if(key==='enter'){
        const enabled=Object.values(state.editor.draft).some(Boolean);
        if(helpers.saveEditor())state.chime=enabled;
      }else if(/^[1-4]$/.test(key))return false;
      else state.feedback='Only wards 1 to 4 are available in this sample.';
      return true;
    }
    if(id===chimeZones&&state.editor){
      const editor=state.editor;
      if(key==='enter'||key==='back'){
        if(key==='enter'&&!helpers.storeValue(node,editor.draft))return true;
        state.editor=null;state.digits='';
        f.selectorPending='zone';f.selectorDone=false;
        f.cursor=Math.max(0,state.records.zone.findIndex(z=>z.id===f.context.zone));
      }else if(/^[0-3]$/.test(key)){
        editor.choiceIndex=Number(key);
        editor.draft=node.choices[editor.choiceIndex].value;
        editor.dirty=true;
      }else if(key==='next'||key==='previous')return false;
      else state.feedback='Choose 0 to 3 for this fictional zone.';
      return true;
    }
    if(key==='back')return false;
    if(zoneViews.includes(id)&&key==='change'){
      const zones=state.records.zone.filter(z=>/^\d{4}$/.test(z.id)).sort((a,b)=>a.id.localeCompare(b.id));
      const groups=[...new Set(zones.map(z=>z.id[0]))];const current=f.context.zone?.[0];
      if(groups.length<2){state.feedback='No other fitted fictional network in this sample.';return true;}
      const target=groups[(groups.indexOf(current)+1)%groups.length];f.context.zone=zones.find(z=>z.id[0]===target).id;state.digits='';return true;
    }
    if(id===errors){
      if(key==='1'||key==='2')f.cursor=Number(key)-1;
      else if(key==='next'||key==='previous')f.cursor=1-(f.cursor||0);
      else state.feedback='Read-only fictional report; the error count is not reset.';
      return true;
    }
    if(id===bellTest){
      if(f.phase==null&&/^[1-4]$/.test(key)){
        f.wards=(f.wards??1)^(1<<(Number(key)-1));return true;
      }
      if(key==='enter'){
        if(!((f.wards??1)&15)){state.feedback='Choose a fictional ward first.';return true;}
        f.phase=((f.phase||0)+1)%soundSteps.length;
        const [,bell,flash,inside]=soundSteps[f.phase];
        state.outputStates={Bell:bell,Strobe:flash,'Internal sounder':inside};
      }
      return true;
    }
    if(id===batteries&&key==='enter'){
      f.rechecks=(f.rechecks||0)+1;state.feedback='Rechecked the fictional handsets.';return true;
    }
    if(id===radioTest){
      if(key==='enter'){
        if(!f.reading)f.reading=true;
        else{
          const item=handsets[f.cursor];
          (state.runtimeState.radioMinimum??={})[item.id]=item.signal;
          helpers.back();
        }
      }else if(!f.reading&&['next','previous'].includes(key))f.cursor=(f.cursor+1)%handsets.length;
      return true;
    }
    if(banks.includes(id)){
      if(key==='change')f.second=!f.second;
      if(/^[1-8]$/.test(key)){
        const name='Channel '+(Number(key)+(f.second?8:0));
        state.outputStates[name]=!state.outputStates[name];
      }
      return true;
    }
    if(id===devices||id===remoteTest){
      const ids=id===devices?node.statusRows.map(r=>r.label.slice(0,4).replace(',','')):node.outputs.map(r=>r.slice(0,4));
      if(/^\d$/.test(key)){
        f.partial=(f.partial||'')+key;f.invalid=false;
        if(f.partial.length===ids[0]?.length){
          const index=ids.indexOf(f.partial);
          f.partial='';f.zoneView=false;
          if(index<0){f.invalid=true;state.feedback='Address not fitted to this example.';}
          else f.cursor=index;
        }
        return true;
      }
      if(key==='next'||key==='previous'){
        f.partial='';f.invalid=false;f.zoneView=false;
        f.cursor=(f.cursor+(key==='next'?1:-1)+ids.length)%ids.length;
      }
      if(key==='change'&&!f.partial&&!f.invalid){
        if(id===devices&&node.statusRows[f.cursor].zones)f.zoneView=!f.zoneView;
        if(id===remoteTest){
          const output=node.outputs[f.cursor];state.outputStates[output]=!state.outputStates[output];
        }
      }
      return true;
    }
    return false;
  },
  screen({node,state,frame:f,logEntries}){
    if(node.logPrint||node.logSeek)return logDisplay(node,state,f,logEntries());
    const id=node.id,on=state.outputStates;
    if(node.demoClock&&state.editor){
      const time=node.format==='time',text=String(state.editor.draft).padEnd(time?4:6,'-');
      return {lines:[time?'Enter new time:-':'Current Date :-',text.match(/../g).join(time?':':'/')],
        note:'Fictional clock · ENT accepts · ESC cancels. Automatic daylight changes are excluded.'};
    }
    if(id===chimeWards&&state.editor){
      const mask=node.choices.map(c=>state.editor.draft[c.id]?c.code:'*').join('');
      return {lines:['Chime on wards:','Ward > '+mask.padEnd(8,'.')],note:'Four demo wards. The sample keypad and its zones belong to ward 1.'};
    }
    if(id===chimeZones&&state.editor)
      return {lines:['Chime Zone:',f.context.zone+' >'+state.editor.draft],note:'0 to 3 selects a fictional sound. ENT saves this zone. ESC cancels.'};
    const show=(...lines)=>({lines,note:'Fictional M Series sample. No live connection.'});
    if(id===bellTest){
      if(f.phase==null)return show('Bell test wards:','Ward  > '+[1,2,3,4].map(i=>(f.wards??1)&(1<<(i-1))?i:'*').join('')+'....');
      return show('Bell Test      '+f.phase,soundSteps[f.phase][0]);
    }
    if(id===batteries){
      const low=handsets.find(item=>item.battery==='L');
      return low?show(low.id.slice(0,-1)+'0'+low.id.slice(-1)+' Batt Low',low.name):show('No batteries low','');
    }
    if(id===radioTest){
      const item=handsets[f.cursor],min=state.runtimeState.radioMinimum?.[item.id]??item.minimum;
      return show(item.id+'  RNode',f.reading?item.signal+'('+min+') Bat-'+item.battery:item.name);
    }
    if(id===errors){const second=f.cursor===1;return {lines:['Network '+(second?'2':'1')+' '+(second?'0003':'0000'),second?'Last error 2,01':'No demo errors'],note:'Synthetic historical snapshot. Select a fictional network with scroll or number; no counters are reset and no live connection exists.'};}
    if(id===panelTest)return show('Panel Outputs On',[1,2,3,4,5].map(i=>on['Output '+i]?i:'*').join(''));
    if(banks.includes(id)){
      const bits=Array.from({length:8},(_,i)=>on['Channel '+(i+(f.second?9:1))]?i+1:'*').join('');
      return show(id===banks[0]?'Digi outputs on':'Channels',(f.second?'9-16: ':'1-8: ')+bits);
    }
    if(id===remoteTest||id===devices){
      if(f.invalid)return show('Not fitted','FINDR example');
      const label=id===devices?node.statusRows[f.cursor].label:node.outputs[f.cursor];
      if(f.partial)return show(label,f.partial.padEnd(id===devices?3:4,'_'));
      if(id===remoteTest)return show(label,'Is Turned '+(on[label]?'ON':'OFF'));
      const row=node.statusRows[f.cursor];
      return show(label,f.zoneView?row.zones:row.value);
    }
  },
  stop({state,node}){
    if(!node&&state.trail.at(-1)?.id===bellTest)delete state.trail.at(-1).phase;
  },
  restore({state,saved}){
    for(const item of handsets)if(saved.runtimeState?.radioMinimum?.[item.id]===item.signal)
      (state.runtimeState.radioMinimum??={})[item.id]=item.signal;
  },
};

export function getMenvierConfig(map, profile) {
  const children = id => map.nodes.filter(node => node.parentId === id).sort((a, b) => a.order - b.order);
  const overrides = {};
  for (const node of map.nodes) {
    const adapter = copy(node.simulation || {});
    // Engineering 496966 issue 5 p119, Manager 11821957 p40.
    if (['m-e2.8.3','m-u2.9.3'].includes(node.id)) adapter.filter = 'access';
    if (['m-e2.8.1','m-u2.9.1'].includes(node.id)) adapter.filter = 'system';
    const values = children(node.id).filter(child => child.kind === 'selection');
    if (['choice', 'flags'].includes(adapter.mode) && !adapter.choices) {
      const duplicateLabels = new Set(values.filter((value, i) => values.findIndex(other => other.label === value.label) !== i).map(value => value.label));
      adapter.choices = values.map(value => ({id:value.id, label:value.label, code:value.code,
        value:adapter.mode === 'flags' ? value.id : duplicateLabels.size ? String(value.code ?? value.id) : value.label}));
      if (duplicateLabels.size && adapter.mode === 'choice') {
        adapter.defaultValue = adapter.choices.find(value => value.label === adapter.defaultValue)?.value ?? adapter.choices[0]?.value;
      }
    }
    if (node.id === 'm-zone-attributes') adapter.choices = adapter.choices.map(value => value.id === 'm-zone-attributes-v3' ? {...value, bind:'zoneOmitEnabled'} : value);
    if (Object.keys(adapter).length) overrides[node.id] = adapter;
  }
  const put = (id, adapter) => { if (map.nodes.some(node => node.id === id)) overrides[id] = {...overrides[id], ...adapter}; };

  for(const part of ['m-e2.2','m-u2.2'])for(const field of [1,2])
    put(part+'.'+field,{demoClock:true,returnOnSave:true});
  put(chimeWards,{returnOnSave:true});
  put(chimeZones,{defaultValue:'Disabled',selectorDigits:4,
    selectorDisplay:(state,record)=>['Chime Zone:',state.digits||record.id+' '+zoneChime(state,record.id)],
    evidenceNote:'Fictional ward 1. Zone and ward chimes are separate. Network jumping is unavailable.'});
  put('m-e2.7.3.1',{displayLines:['M800 Software','V1.00 · DEMO'],evidenceNote:'Fictional version for this readout. The manual issue is not a firmware number.'});
  for(const id of zoneViews)put(id,{evidenceNote:'Manufacturer-backed zone browsing within the fictional fitted inventory. Scroll or change network; an unfitted network is not invented. Wireless inputs do not show wired resistance.'});
  put(errors,{evidenceNote:'Read-only fictional network count and last-event example; no counter reset or actual network access.'});
  put(devices,{statusRows:[
    {label:'1,01 Remote',value:'A-H B-H T-H'},
    {label:'1,02 Remote',value:'A-A B-H T-H'},
    {label:'2,01 XNode',value:'13.75 FH TH HH**',zones:'H H A H H H H H'},
  ]});
  put(panelTest,{evidenceNote:'Visual test only. The M750 and M800 fixture has three fitted outputs.'});
  put(remoteTest,{evidenceNote:'Select a fictional remote output by address or arrows.'});
  for(const id of banks)put(id,{outputs:numbered(16,'Channel').map(r=>r.label),evidenceNote:'Two simulated eight-channel banks. Nothing is transmitted.'});
  for(const id of [bellTest,batteries,radioTest])put(id,{evidenceNote:'M800 Manager 11821957. Fictional wards and demo telecommands only.'});

  // The M750/M800 have physical outputs 1, 3 and 4 (Engineer p103).
  // Other banks use their own namespace; editing one bank must not edit another.
  put('m-e1.4.1', {recordIds:['1', '3', '4']});
  put('m-e1.4.2', {recordIds: numbered(8, 'Digi').map(record => record.id), evidenceNote:'Eight fictional hard-wired digital output records. The shared output-field chooser simplifies the conditional physical wizard.'});
  put('m-e1.4.3', {recordIds: numbered(16, 'Digi').map(record => record.id), conditions:['M800 only; the M750 has no on-board modem.'], evidenceNote:'Sixteen fictional M800 Fast Format outputs. Field editing does not send a report.'});
  put('m-e1.4.4', {recordIds:['1011', '1012'], evidenceNote:'Two fictional remote-device output records. Installed-device discovery is not simulated.'});
  put('m-e1.4.5', {recordIds:['1', '2', '3', '4'], evidenceNote:'Four fictional output-module records; attached hardware capacity is not inferred.'});
  put('m-e1.4.6', {selector:'customOutput', scope:'customOutput'});

  for (const id of ['m-e2.5.1.4', 'm-e2.5.1.5', 'm-e2.5.2', 'm-e2.5.3', 'm-e2.7.2.3']) {
    put(id, {conditions:['M800 only; this on-board modem feature is not available on M750.']});
  }
  for (const id of ['m-engineer-code', 'm-user-change-code']) put(id, {minLength:4, maxLength:4, textMode:'digits', evidenceNote:'The fictional site uses four-digit codes. No authentication is attempted and no factory credentials are supplied.'});
  for (const gap of map.gaps || []) for (const id of gap.affectedNodeIds || []) {
    put(id, {evidenceNote:[overrides[id]?.evidenceNote, gap.reason].filter(Boolean).join(' ')});
  }

  for(const prefix of ['m-e2.8','m-u2.9']){
    const engineer=prefix==='m-e2.8';
    put(prefix+'.1',{keypadNote:true,logSeek:true,
      sourceRefs:engineer?[{sourceId:'eng5',printedPage:'117',pdfPage:119}]:[],
      evidenceNote:'Seek an older example. '+eventTypes.map(([name],i)=>(i+1)+' '+name).join(' · ')+'. For offset 0, use ENT to confirm a position counted from the newest event.'});
    put(prefix+'.3',{evidenceNote:'Access events only. The starting bench has no access entries.'});
    for(const digit of [2,4])put(prefix+'.'+digit,{mode:'status',filter:digit===2?'system':'access',keypadNote:true,logPrint:true,
      evidenceNote:'Choose the count and first position for a local extract of the selected log. Position 1 is the newest. Zero events cancels the request. Online printing and printer hardware are outside the demo.'});
  }
  const roots = [
    {id:'m-engineer', label:'M750 / M800 engineer · 2006', role:'Engineer', edition:'496966 Issue 5 (2006)', commitOnExit:true, nodeIds:['m-e1', 'm-e2']},
    {id:'m-manager', label:'M800 manager · 2010', role:'Manager', edition:'11821957 (2010) · M800 only', commitOnExit:false, nodeIds:['m-u1', 'm-u2']},
  ];
  const records = {
    ward:numbered(4, 'Ward'), group:numbered(4, 'Group'),
    output:[...numbered(16, 'Output'), {id:'1011', label:'Remote 1 output 1'}, {id:'1012', label:'Remote 1 output 2'}],
    equipment:[{id:'101', label:'Remote keypad 1'}, {id:'102', label:'Remote keypad 2'}, {id:'201', label:'Fictional XNode'}],
    customOutput:numbered(8, 'Custom output'),
    shunt:numbered(4, 'Shunt group'), timeSwitch:numbered(3, 'Time switch'), autoSet:numbered(3, 'Auto-set'), codeLock:numbered(3, 'Code lock'),
    timeSwitchLater:numbered(5, 'Time switch', 2), autoSetLater:numbered(8, 'Auto-set', 2), codeLockLater:numbered(8, 'Code lock'), exception:numbered(30, 'Exception', 2),
    phone:numbered(4, 'Call-back number'), arc:numbered(3, 'ARC number'), account:numbered(8, 'Account'),
    telecommand:numbered(2, 'Demo telecommand'), tamper:numbered(2, 'Auxiliary tamper'),
  };
  const fixtureNotice = 'All names, devices, events, times, electrical readings and stored settings are fictional FINDR practice data. No connection to an alarm, radio, modem, ARC or downloader exists.';
  return {
    runtime:menvierRuntime,profileId:map.profileId, roots, defaultRootId:'m-engineer', demoModel:'Menvier M800 · classic M Series LCD', records, overrides,
    navigation:{menuNextKey:'next', menuPreviousKey:'previous', recordNextKey:'next', recordPreviousKey:'previous'},
    notes:[fixtureNotice,
      'The 2006 Engineer session covers M750/M800. The separate 2010 Manager session represents M800 only; it is not a matching M750 firmware claim.',
      'Use a local hotkey followed by ENT at each menu level. A path such as 2.7.3.4 is not one root-level four-digit shortcut.',
      'Free-text fields use a FINDR helper. Output source conditions, some calendar allocations, radio tests and hardware-dependent procedures are explicitly simplified at their screens.'],
    fixtureNotice,
  };
}
