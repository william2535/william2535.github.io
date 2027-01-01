// Additional Galaxy Dimension interactions, checked against IE1-0063 Rev 1.0.
// PDF pages are one-based; body page 6-n is PDF n+74. Fixtures are not defaults.
export function applyGalaxyExtras(map, overrides) {
  if (map.profileId !== 'galaxy-dimension') return;
  const byId = new Map(map.nodes.map(n => [n.id, n]));
  const children = id => map.nodes.filter(n => n.parentId === id).sort((a,b) => a.order-b.order);
  const refs = pdfPage => [{sourceId:'installer',printedPage:'6-'+(pdfPage-74),pdfPage}];
  const put = (id, props, page) => {
    if (!byId.has(id)) throw new Error('Unknown Galaxy interaction '+id);
    overrides[id] = {...overrides[id],...props,...(page ? {sourceRefs:refs(page)} : {})};
  };
  const numeric = (id,min,max,units,page,extra={}) => put(id,{mode:'number',min,max,units,...extra},page);
  const text = (id,maxLength,page,extra={}) => put(id,{mode:'text',maxLength,...extra},page);
  const toggle = (id,page,extra={}) => put(id,{mode:'choice',choices:[
    {id:id+'.off',code:'0',label:'Off',value:false},
    {id:id+'.on',code:'1',label:'On',value:true},
  ],...extra},page);
  const groupFlags = (id,page,extra={}) => put(id,{mode:'flags',choices:[1,2,3,4].map(n=>({id:'group-'+n,code:String(n),label:'Group '+n,value:n})),evidenceNote:'The fictional site uses four groups. Larger Dimension panels use additional blocks. Group choice and conditional set-status modifiers are separate from this membership editor.',...extra},page);
  const clock = (id,page) => text(id,4,page,{format:'time',textMode:'digits'});

  put('galaxy-21',{keypadNote:true,evidenceNote:'Wired zones only. Press # for resistance and RIO voltage, then # for a fortnight of fictional maximum and minimum readings.'});
  put('galaxy-22',{evidenceNote:'B moves backwards and A forwards. The log wraps at either end. FINDR displays the boundary in the feedback line.'});
  // IE1-0063 pp6-19–20. The access history is a separate ring from 22.
  for(const [i,scope] of ['','user','reader',''].entries()){
    put('galaxy-25.'+(i+1),{
      mode:'status',doorHistory:true,keypadNote:true,...(scope?{scope,selector:scope,returnToSelector:true}:{}),
      aliases:['access log','door events','rejected card',['all readers','by user','by reader','by date'][i]],
      evidenceNote:'Fictional GD-48 with access enabled and two readers. The user and reader selectors and date confirmation use FINDR practice controls. No reader hardware or card data.',
    },94);
  }

  // 23 is a scrolling information display, not fourteen successive submenus.
  const systemValues = ['4 demo groups','A1–A4 Unset · demo','GD-48 demo','FINDR simulation','1 demo RIO','4 demo users','2 demo keypads','1 demo module','Virtual printer','2 demo readers','2 demo DCMs','None','FINDR TRAINING','Manual baseline'];
  const systemFields = children('galaxy-23');
  put('galaxy-23',{mode:'status',statusRows:systemFields.map((n,i)=>({nodeId:n.id,label:n.label,value:systemValues[i]||'FINDR DEMO'})),evidenceNote:'A/B scrolls the documented information fields. Model, counts and identity strings are fictional; FINDR is not running Honeywell firmware.'},91);
  for (const [i,n] of systemFields.entries()) put(n.id,{mode:'status',displayLines:[n.label,systemValues[i]||'FINDR DEMO'],evidenceNote:'Fictional system-information value. These are fields in option23, not numbered submenus.'},91);

  // IE1-0063 6-156–158. The seven PSU displays share one cursor.
  // Readings and instant load checks belong to a fictional on-board RIO 100.
  const sample=(label,value)=>({label,value});
  const psu=supplyRows(defaultSupply()).map(({label:title,value},i)=>{
    const field=byId.get('galaxy-61.1.4.display'+(i+1));
    return {label:field.label,title,value,nodeId:field.id};
  });
  const reports={
    2:[sample('Keypad 1','100%'),sample('Keypad 2','98%')],
    3:[sample('RIO 100','100% 13.6V V1'),sample('RIO 101','99% 13.5V V1')],
    4:psu,
    5:[sample('DCM A','100%'),sample('DCM B','97%')],
    6:[sample('Int Telecoms','100%'),sample('Int RS232','99%'),sample('Audio Module','100% CM08 V1.0')],
    8:[sample('Demo door A','Closed'),sample('Demo door B','Open')],
  };
  for(const [number,rows] of Object.entries(reports)){
    const id='galaxy-61.1.'+number;
    put(id,{mode:'status',statusRows:rows,evidenceNote:'Fictional module readings. The display names and data are examples.'});
    put('galaxy-61.2.1.'+number,{mode:'status',statusRows:rows.map(({title,label,value})=>({label:title||label,value})),
      evidenceNote:'Stored fictional snapshot. A/B browses the sample readings.'});
  }
  put('galaxy-61.1.4',{choiceNextKey:'details',choicePreviousKey:'details',keypadNote:true,evidenceNote:'IE1-0063 pp6-62 and 6-157. Fictional RIO 100. The standby estimate uses configured capacity, simulated current and a 10% allowance. Charge time, voltages and instant load-test outcomes are examples.'});
  put('galaxy-61.1.6',{statusRows:[...reports[6],
    {label:byId.get('galaxy-61.1.6.mux').label,nodeId:'galaxy-61.1.6.mux',title:'MUX 1',value:'100%',viaIndex:2,viaKey:'star'},
    {title:'MUX 2',value:'99%'}]});
  put('galaxy-61.1.7',{mode:'zones',numericSelection:true,showResistance:false});
  put('galaxy-61.2.1.7',{mode:'status',evidenceNote:'Stored fictional snapshot. Printing is unavailable.'});
  put('galaxy-61.2.3',{mode:'status',evidenceNote:'Local demo baseline for checks 1–7. Checks 8 and 9 keep the previous time. * confirms, esc exits.'});
  for(const n of children('galaxy-61.2.2'))put(n.id,{mode:'status',evidenceNote:'Last check on the fictional panel clock.'});

  put('galaxy-51.36',{defaultValue:7,evidenceNote:'The demo starts with 7 Ah. Confirm a value to update the estimate in Diagnostics, Latest, PSU Comms.'},136);
  put('galaxy-51.37',{defaultValue:12,evidenceNote:'The demo starts with a 12 hour target. A shortfall shows ! in PSU Comms and prevents the fictional engineer handover.'},136);

  // User-record fields are stored separately for each selected fictional user.
  text('galaxy-42.1.3',6,107,{saveKey:'back',cancelKey:'none',textEntry:'galaxy',evidenceNote:'A/B chooses characters, ent appends, * erases and esc saves. FINDR also offers a typing aid; the library-word dictionary is not replicated.'});
  numeric('galaxy-42.1.4',0,67,'schedule',107,{evidenceNote:'00 means no schedule. Schedule capacity depends on the panel variant; the emulator stores this assignment without enforcing timed login restrictions.'});
  numeric('galaxy-42.1.5',0,99,'days',108,{evidenceNote:'0 is permanent. The separate * PIN-change mode and midnight expiry process are not reproduced by this duration field.'});
  groupFlags('galaxy-42.1.6',109);
  text('galaxy-42.1.7',10,110,{textMode:'digits',minLength:10,evidenceNote:'A fictional10-digit card identity can be stored. Reader enrolment, dual-focus modifiers and access hardware are not connected.'});
  const menuFunctions = map.nodes.filter(n=>/^\d{2}$/.test(n.address||'')&&Number(n.address)>=11&&Number(n.address)<=71);
  put('galaxy-42.1.8',{mode:'choice',choices:[{id:'none',label:'Not Used',value:null},...menuFunctions.map(n=>({id:'function-'+n.code,label:n.label,code:n.code,value:n.code}))],evidenceNote:'Stores the selected user’s card-held menu assignment. A physical card-held action is not generated in FINDR.'},110);
  numeric('galaxy-42.2',1,28,'days',111);

  // Menu access uses a four-bit user-level mask. These are flags3–6, not menu IDs.
  for (const n of children('galaxy-68').filter(n=>n.kind==='setting')) {
    put(n.id,{mode:'flags',choices:[['3','2.3 User'],['4','2.4 User'],['5','2.5 User'],['6','3.6 Manager']].map(([code,label])=>({id:'level-'+code,code,label,value:code})),evidenceNote:'Digits3–6 toggle the documented access flags; ent saves. The training access-menu selector remains authorised independently of these stored masks.'},251);
  }

  // Scalar/flag parameters for which the manual states an explicit domain.
  toggle('galaxy-51.24',133,{selector:'group',scope:'group'});
  toggle('galaxy-51.26',134);
  toggle('galaxy-51.32',135);
  numeric('galaxy-51.30',1,9,'activations',135,{selector:'group',scope:'group'});

  // Internal Telecom fields. * and # are dial-control characters, not live calls.
  for (const id of ['galaxy-56.1.02','galaxy-56.1.05']) text(id,22,190,{textMode:'telephone',deleteKey:'previous',evidenceNote:'B erases a digit; * is a pause and # requests dial-tone detection on the real module. FINDR stores a fictional dial string and never dials it.'});
  text('galaxy-56.1.03',6,190,{textMode:'digits',deleteKey:'previous',evidenceNote:'The fictional account field stores up to6digits. Automatic propagation into all per-channel accounts is not simulated.'});
  clock('galaxy-56.1.07.1',191);
  numeric('galaxy-56.1.07.2',0,99,'hours',191);
  toggle('galaxy-56.1.07.3',191);
  numeric('galaxy-56.1.09',1,20,'rings',192);
  put('galaxy-56.1.16',{mode:'status',displayLines:['Force V.21','Not available'],evidenceNote:'The installer manual explicitly marks this option as not available. FINDR does not offer a setting editor for it.'},195);
  put('galaxy-56.5.16',{mode:'status',displayLines:['Force V.21','Not available'],evidenceNote:'External Telecom shares the internal structure except for Fail to Comm and Backup Module. Force V.21 is not available in this manual baseline.'},218);

  // The common format branches reuse the documented Status/Groups structure.
  // Codes remain in the current trigger context, not concatenated addresses.
  for (const n of map.nodes.filter(n=>n.id.startsWith('galaxy-56.')&&n.label==='Trigger Events'&&children(n.id).some(c=>['Status','Groups'].includes(c.label)))) {
    put(n.id,{mode:'menu',selector:'trigger',scope:'trigger',evidenceNote:'Choose a signalling trigger before editing its Status or Groups. Trigger values are fictional and no signalling transport is connected.'},188);
  }
  for (const n of map.nodes.filter(n=>n.id.startsWith('galaxy-56.1.01.')&&n.label==='Group Settings')) {
    put(n.id,{mode:'menu',selector:'group',scope:'group'},189);
  }
  for (const n of map.nodes) {
    if (!n.id.startsWith('galaxy-56.') || n.kind !== 'setting') continue;
    const parent = byId.get(n.parentId);
    if (parent?.label === 'Trigger Events' && n.label === 'Status') {
      toggle(n.id,188,{scope:'trigger',evidenceNote:'Edits the selected signalling trigger’s0/1status. This trains configuration only; there is no signalling transport.'});
    }
    if (parent?.label === 'Trigger Events' && n.label === 'Groups') {
      groupFlags(n.id,189,{scope:'trigger'});
    }
    if (n.id.startsWith('galaxy-56.1.01.') && parent?.label === 'Group Settings') {
      if (n.label === 'Telephone No.') text(n.id,22,189,{scope:'group',textMode:'telephone',deleteKey:'previous'});
      if (n.label === 'Account No.') text(n.id,6,189,{scope:'group',textMode:'digits',deleteKey:'previous'});
    }
  }

  // External Telecom uses the same basic scalar definitions, but a distinct store.
  for (const n of children('galaxy-56.5')) {
    // These are the two explicit exceptions on printed page 6-144.
    if (['11','15'].includes(String(n.code))) continue;
    const counterpart = 'galaxy-56.1.'+String(n.code).padStart(2,'0');
    const definition = overrides[counterpart];
    if (definition && ['number','text','choice'].includes(definition.mode) && !children(counterpart).some(c=>children(c.id).length)) {
      put(n.id,{...definition,evidenceNote:'External Telecom scalar field, documented as matching Internal Telecom. Values are stored independently. '+(definition.evidenceNote||'')});
    }
  }

  // Timing assignments: stored programming values, not a real-time scheduler.
  text('galaxy-65.1.1',12,243,{saveKey:'back',cancelKey:'none',textMode:'galaxy-picker'});
  numeric('galaxy-65.1.5',1,67,'schedule',244);
  numeric('galaxy-65.3.2.1',0,50,'minutes',246);
  numeric('galaxy-65.3.3',0,400,'minutes',246);
  toggle('galaxy-65.3.2.2',246);
  toggle('galaxy-65.3.4',246);
  toggle('galaxy-65.3.6',248);
  for (const id of ['galaxy-65.3.5','galaxy-65.3.7']) numeric(id,1,67,'schedule',id.endsWith('.5')?247:248);
  for (const id of ['galaxy-65.2.1.1','galaxy-65.2.2.1']) if(byId.has(id)) toggle(id,242);
  for (const id of ['galaxy-65.2.1.2','galaxy-65.2.2.2']) if(byId.has(id)) numeric(id,1,67,'schedule',242);

  // A virtual print preview makes print actions useful without a printer/module.
  for (const n of map.nodes.filter(n=>n.kind==='command'&&/^(galaxy-24\.|galaxy-57\.)/.test(n.id))) {
    put(n.id,{mode:'action',action:'print',reportTitle:n.label+' · fictional panel',evidenceNote:'Produces a FINDR text preview from the fictional panel. Real printer formatting, serial handshakes and ambiguous System Print10–13 ordering remain outside this simulation.'});
  }
}

// IE1-0063 pp6-25, 6-156–158. Only the two fitted visual indicators
// participate in option 32. An invalid selection must never toggle the last one.
const historyZones='galaxy-61.2.1.7',record='galaxy-61.2.3',comms='galaxy-61.1.6';
const sampleTime=minute=>new Date(Date.UTC(2020,0,1,7,30+minute)).toISOString().slice(2,16).replace('T',' ');
// IE1-0063 §51.36–37 and §61.1.4. Keep historical measurements
// separate from the current controls and retain the last test until a retest.
const defaultSupply=()=>({extra:false,weak:false,lastLow:121,previousLow:null,size:7,target:12});
function validatedSupply(input){
  const data=defaultSupply();
  for(const key of ['extra','weak'])data[key]=input?.[key]===true;
  for(const key of ['lastLow','previousLow'])if([121,118,101,98].includes(input?.[key]))data[key]=input[key];
  for(const key of ['size','target'])if(Number.isInteger(input?.[key])&&input[key]>=0&&input[key]<=99)data[key]=input[key];
  return data;
}
export function galaxySupply(state){
  const power=validatedSupply(state.runtimeState.supply);
  power.size=Number(state.values['galaxy-51.36|system||']??7);
  power.target=Number(state.values['galaxy-51.37|system||']??12);
  return power;
}
export function changeGalaxySupply(previous,action){
  if(previous.profileId!=='galaxy-dimension'||!['load','unload','weak','replace'].includes(action))return previous;
  const state=structuredClone(previous),power=galaxySupply(state);
  if(action==='load'||action==='unload'){
    power.extra=action==='load';
    state.feedback=power.extra?'Added 400 mA of demo load. Check standby time.':'Additional load removed. Review the estimate again.';
  }else{
    power.weak=action==='weak';
    state.feedback=power.weak?'Weak demo battery fitted. Run a load test.':'Replacement fitted. Retest to update the recorded minimum.';
  }
  state.runtimeState.supply=power;
  return state;
}
const minimum=tenths=>(tenths/10).toFixed(1)+'V';
const draw=p=>p.extra?920:520;
const shortfall=p=>p.size*900<p.target*draw(p);
function supplyRows(p){
  const runtime=Math.floor(p.size*900/draw(p));
  const auxiliary=p.extra?'0.81A':'0.41A';
  return [
    ['System','13.6V '+(draw(p)/1000).toFixed(2)+'A'],
    ['Standby Time '+runtime+'h'+(shortfall(p)?'!':''),'Charge Time 4h'],
    [[101,98].includes(p.lastLow)?'AC OK Batt Low':'AC OK Battery OK','Low '+minimum(p.lastLow)],
    ['Charging','13.6V 0.11A'],
    ['Load test','Last '+minimum(p.lastLow)],
    ['AUX1','13.6V '+auxiliary],['AUX2','13.6V '+auxiliary],
  ].map(([label,value])=>({label,value}));
}
function supplyScreen(state,idx){
  const p=galaxySupply(state),row=supplyRows(p)[idx];
  let note='# cycles the seven power readings · RIO 100 demo';
  if(idx===1)note=p.size+' Ah · '+draw(p)+' mA · '+p.target+' h target · '+(shortfall(p)?'! Standby time low':'Target met')+' · # next';
  if(idx===4)note='ent runs a simulated load test'+(p.previousLow===null?'':' · Previous '+minimum(p.previousLow))+' · # next';
  if(idx>4)note='Both AUX views show the combined current · # next';
  return {lines:[row.label,row.value],note};
}
const historyRows=(model,state,node)=>{
  const saved=state.runtimeState.baseline;
  if(node.id==='galaxy-61.2.1.4')return supplyRows(validatedSupply(saved?.supply));
  if(node.id===historyZones){
    const zones=saved?.zones||Object.fromEntries(model.profile.zones.filter(z=>!z.wireless).map(z=>[z.address,'secure']));
    return Object.entries(zones).map(([address,status])=>({label:address+' '+model.profile.statusLabels[status],value:state.zoneNames[address]||'Sample zone'}));
  }
  const rows=node.statusRows;
  if(node.id==='galaxy-61.2.1.2'&&saved?.keypad)return [...rows,extraKeypad];
  if(node.id==='galaxy-61.2.1.3'&&saved?.receiver)return [...rows,extraReceiver];
  return rows;
};
export const extraKeypad={label:'Keypad 3',value:'97%'},extraReceiver={label:'RF RIO 102',value:'98% 13.6V V1'};

// Newest first. Dates and outcomes belong only to this training site.
const doorEvents=[
  ['291026','10:00','002','11','Reject Grp Set'],
  ['291026','09:25','001','12',''],
  ['281026','16:12','003','11','Illegal Time'],
  ['281026','12:10','002','12',''],
  ['271026','08:55','001','11',''],
].map(([day,time,user,reader,reason])=>({day,time,user,reader,reason}));
const doorsFor=f=>doorEvents.filter(e=>
  (!f.context.user||e.user===f.context.user)&&(!f.context.reader||e.reader===f.context.reader));
const dateText=d=>d.padEnd(6,'_').match(/../g).join('/');
function doorKey(state,f,key){
  if(key==='back')return false;
  const rows=doorsFor(f);
  if(f.id==='galaxy-25.4'&&!f.dateFound){
    if(/^\d$/.test(key))f.dateDigits=((f.dateDigits||'')+key).slice(0,6);
    if(key==='backspace')f.dateDigits=(f.dateDigits||'').slice(0,-1);
    if(key==='enter'){
      const value=f.dateDigits||'';
      const d=Number(value.slice(0,2)),m=Number(value.slice(2,4)),y=2000+Number(value.slice(4));
      const valid=value.length===6&&m>=1&&m<=12&&d>=1&&d<=new Date(Date.UTC(y,m,0)).getUTCDate();
      const index=rows.findIndex(e=>e.day===value);
      if(index<0){
        state.feedback=valid?'No entries for this date. Try 27–29 October 2026.':'Enter a valid six-digit date, DDMMYY.';
        f.dateDigits='';
      }else{f.cursor=index;f.dateFound=true;}
    }
    return true;
  }
  if(key==='details'&&rows[f.cursor])state.details=!state.details;
  if(key==='next'||key==='previous'){
    state.details=false;
    f.cursor=Math.max(0,Math.min(rows.length-1,f.cursor+(key==='previous'?1:-1)));
  }
  return true;
}
function doorScreen(state,f){
  if(f.id==='galaxy-25.4'&&!f.dateFound)return {lines:['Date DD/MM/YY',dateText(f.dateDigits||'')],note:'Try 27–29 October 2026. Press ent to jump to that day in the demo log.'};
  const rows=doorsFor(f),event=rows[f.cursor];
  if(!event)return {lines:['Access Doors','No Entries'],note:'No matching demo events. Press esc to return to selection.'};
  const reader=state.records.reader.find(r=>r.id===event.reader);
  const summary=[event.time+' '+dateText(event.day),'USER '+event.user+(event.reason?' Rejct':' Valid')];
  return {lines:state.details?['M'+event.reader+' Grp A1',event.reason||reader.label]:summary,
    note:'Demo '+(f.cursor+1)+'/'+rows.length+' · M'+event.reader+' '+reader.label+' · B older · A newer · # details · esc returns.'};
}

// Separate, synthetic archived days. Do not present these as readings from
// a wireless detector or as a measurement of a circuit under test now.
const historyDay=i=>String(28-i).padStart(2,'0')+' OCT';
const dailyRange=(address,day)=>{
  const delta=(Number(address)+day*3)%11;
  return '+'+(1010+delta)+'Ω  -'+(990-delta)+'Ω';
};
export const galaxyReports={
  onKey({model,state,node,key,frame:f,helpers}){
    const id=node.behaviorId||node.id;
    if(state.rootId==='galaxy-engineer-full'&&state.trail.length===1&&!state.digits){
      if(f.standbyWarning){delete f.standbyWarning;if(key==='back'||key==='enter')return true;}
      if(key==='back'&&shortfall(galaxySupply(state))){
        f.standbyWarning=true;
        state.feedback='Check demo load at 61.1.4, battery size at 51.36 and the target at 51.37 before handover.';
        return true;
      }
    }
    if(id==='galaxy-61.1.4'&&f.cursor===4&&key==='enter'){
      const p=galaxySupply(state);
      p.previousLow=p.lastLow;
      p.lastLow=(p.weak?101:121)-(p.extra?3:0);
      state.runtimeState.supply=p;
      state.feedback='Demo load test · '+minimum(p.previousLow)+' → '+minimum(p.lastLow)+(p.weak?' · weak battery':' · healthy battery');
      helpers.addEvent('Demo load test','RIO 100 · '+minimum(p.lastLow));
      return true;
    }
    if(node.doorHistory)return doorKey(state,f,key);
    if(id==='galaxy-22'&&(key==='previous'||key==='next')){
      const size=state.events.length;
      if(!size)return true;
      const target=state.eventIndex+(key==='previous'?1:-1);
      state.eventIndex=(target+size)%size;
      state.details=false;
      if(target<0||target>=size)state.feedback=target<0?'END · wrapped to oldest event.':'START · wrapped to newest event.';
      return true;
    }
    if(id==='galaxy-21'){
      if(f.historyDay!=null){
        if(key==='details'){delete f.historyDay;state.details=false;}
        if(key==='next'||key==='previous')f.historyDay=Math.max(0,Math.min(13,f.historyDay+(key==='previous'?1:-1)));
        return key!=='back';
      }
      if(key==='details'&&state.details&&!state.digits&&model.profile.zones.some(z=>z.address===f.context.zone&&!z.wireless)){
        f.historyDay=0;state.details=false;return true;
      }
    }
    if(id===comms){
      const mux=f.cursor>=3;
      if(key==='back'){
        if(!mux)return false;
        f.cursor=2;f.volts=false;
      }else if(key==='star'&&f.cursor===2)f.cursor=3;
      else if(key==='details'&&f.cursor===2)f.volts=!f.volts;
      else if(key==='next'||key==='previous'){
        f.cursor=mux?(f.cursor===3?4:3):(f.cursor+(key==='next'?1:2))%3;
        f.volts=false;
      }
      return true;
    }
    if(key==='back')return false;
    if(id==='galaxy-32'){
      if(/^\d$/.test(key)){
        f.partial=(f.partial||'')+key;
        f.invalid=false;
        if(f.partial.length===2){
          const position=['01','02'].indexOf(f.partial);
          f.invalid=position<0;
          if(!f.invalid)f.cursor=position;
          f.partial='';
        }
        return true;
      }
      if(key==='next'||key==='previous'){f.partial='';f.invalid=false;}
      return Boolean(f.partial||f.invalid);
    }
    if(id===record){
      if(key==='star'&&!f.recorded){
        // p6-158 Record explicitly names areas 1–7. Leave 8 and 9 alone.
        state.runtimeState.baseline={
          minute:Math.min(525599,(state.runtimeState.baseline?.minute||0)+1),
          zones:{...state.zoneStates},supply:galaxySupply(state),
          keypad:model.nodes['galaxy-61.1.2'].statusRows.length>2,
          receiver:model.nodes['galaxy-61.1.3'].statusRows.length>2,
        };
        f.recorded=true;
      }
      return true;
    }
    if(/^galaxy-61\.2\.1\.[2-8]$/.test(id)){
      const count=historyRows(model,state,node).length;
      if(count&&(key==='next'||key==='previous'))f.cursor=(f.cursor+(key==='next'?1:-1)+count)%count;
      return true;
    }
    return false;
  },
  screen({model,state,node,frame:f}){
    const id=node.behaviorId||node.id,show=(...lines)=>({lines,note:node.evidenceNote});
    if(f.standbyWarning&&shortfall(galaxySupply(state)))return show('STANDBY TIME LOW','esc to review');
    if(node.doorHistory)return doorScreen(state,f);
    if(id==='galaxy-21'&&f.historyDay!=null)return {
      lines:[f.context.zone+' '+historyDay(f.historyDay),dailyRange(f.context.zone,f.historyDay)],
      note:'Fictional daily high (+) and low (−) · B older · A newer · # returns to zone state.',
    };
    if(id==='galaxy-21'&&model.profile.zones.some(z=>z.address===f.context.zone&&!z.wireless))
      return {note:state.details?'Fictional resistance and RIO supply. Press # for daily highs and lows.':'A / B zones · # resistance · # again for daily highs and lows.'};
    if(id==='galaxy-32'){
      const output=node.outputs[f.cursor];
      return show(node.label,f.invalid?'Not fitted':f.partial?f.partial+'_':'0'+(f.cursor+1)+' '+output+(state.outputStates[output]?' ON':' OFF'));
    }
    if(id==='galaxy-61.1.4')return supplyScreen(state,f.cursor);
    if(id===comms){
      const row=node.statusRows[f.cursor];
      return show(row.title||row.label,id===comms&&f.cursor===2&&f.volts?'100% CM08 13.72V':row.value);
    }
    if(id===record)return show('Record baseline',f.recorded?'Recorded (demo)':'* to continue');
    if(id.startsWith('galaxy-61.2.2.'))return show(node.label,sampleTime(Number(node.code)<=7?state.runtimeState.baseline?.minute||0:0));
    if(/^galaxy-61\.2\.1\.[2-8]$/.test(id)){
      const row=historyRows(model,state,node)[f.cursor];
      return row?show(row.label,row.value):show(node.label,'No saved data');
    }
  },
  restore({state,saved}){
    if(saved.runtimeState?.supply)state.runtimeState.supply=validatedSupply(saved.runtimeState.supply);
    const b=saved.runtimeState?.baseline;
    if(!Number.isInteger(b?.minute)||b.minute<1||b.minute>525599)return;
    const zones={};
    for(const id of Object.keys(state.zoneStates))if(['active','tamper','secure'].includes(b.zones?.[id]))zones[id]=b.zones[id];
    state.runtimeState.baseline={minute:b.minute,zones,supply:validatedSupply(b.supply),keypad:b.keypad===true,receiver:b.receiver===true};
  },
};

// GD-48 Mk7, IE1-0063 Rev 1.0 p6-72 and Appendix A pp A-1–A-3.
// A practice subset with the original three-digit references. Never remap an
// unsupported reference to its position in this shorter list.
const descriptorWords=[
  ['001','ABOVE'],['002','ACCESS'],['023','BACK'],['037','BEDROOM'],
  ['095','CONTACT'],['098','CORRIDOR'],['113','DETECTOR'],['122','DOOR'],
  ['147','ENTRY'],['151','EXIT'],['182','FRONT'],['184','GARAGE'],
  ['204','HALL'],['238','KITCHEN'],['258','LOBBY'],['304','OFFICE'],
  ['338','PIR'],['369','REAR'],['370','RECEPTION'],['387','ROOM'],
  ['439','STAIRS'],['446','STORE'],['524','WINDOW'],['538','ZOO'],
];
const wordHelp='A / B browse '+descriptorWords.length+' practice words or enter a 3-digit reference · ent adds · * erases · # changes mode · esc saves';

export function galaxyWordScreen(editor){
  const ref=editor.wordDigits;
  const row=ref?(ref.length<3?ref.padEnd(3,'_')+' Reference':ref+' Unavailable'):descriptorWords[editor.charIndex].join(' ');
  return {lines:[editor.draft||'_',row],note:wordHelp};
}

export function galaxyWordKey(state,node,key){
  const e=state.editor,ref=e.wordDigits;
  if(/^\d$/.test(key)){
    e.wordDigits=(ref?.length===3?'':ref||'')+key;
    if(e.wordDigits.length===3){
      const index=descriptorWords.findIndex(([code])=>code===e.wordDigits);
      if(index<0)state.feedback='This reference is outside the practice set. Use A / B to browse or enter another reference.';
      else {e.charIndex=index;e.wordDigits='';}
    }
    return;
  }
  if(key==='next'||key==='previous'){
    const count=descriptorWords.length;
    e.wordDigits='';e.charIndex=(e.charIndex+count+(key==='next'?1:-1))%count;
    return;
  }
  if(key==='star'||key==='backspace'){
    if(ref)e.wordDigits=ref.slice(0,-1);
    else {e.draft=e.draft.slice(0,-1);e.dirty=true;}
    return;
  }
  if(key==='enter'){
    if(ref){state.feedback='Choose a complete practice reference before pressing ent.';return;}
    const word=descriptorWords[e.charIndex][1];
    if(e.draft.length+word.length>node.maxLength){
      state.feedback='The whole word must fit. '+(node.maxLength-e.draft.length)+' characters left.';
      return;
    }
    e.draft+=word;e.dirty=true;
    return;
  }
  state.feedback=wordHelp;
}
