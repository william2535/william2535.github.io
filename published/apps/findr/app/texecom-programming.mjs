// Premier Elite 48 training overlay. Timer records, speaker levels and zone
// choices use the same stored fields across the engineer and user menus.
// No clock runs in the background. A date preview never changes panel state.
const days=['Su','Mo','Tu','We','Th','Fr','Sa','HO'];
const wrap=(i,n)=>(i+n)%n;
const step=k=>k==='next'?1:k==='previous'?-1:0;
const two=n=>String(n).padStart(2,'0');
const clock=v=>v.slice(0,2)+':'+v.slice(2);
const dateText=v=>v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);
const keyOf=(field,scope='system',id='')=>[field,scope,id,''].join('|');
const control=(state,field,id)=>state.values[keyOf('control-'+field,'schedule',id)];
const areaNames=['A','B','C','D'];
const audible=['Silent','Chime 1','Chime 2','Chime 3'];
const timerChoices=Array.from({length:4},(_,i)=>({id:String(i+1),label:'Timer '+(i+1),code:String(i+1)}));
const show=(title,line,note)=>({lines:[title,line],note});
const note='Local exercise. Review the date preview before leaving this menu.';

export function configureEliteProgramming({put,children,records}){
  const guideSteps={
    'global-control-timers':'Choose a timer with ▲ ▼. Enter HHMM, then Yes for the days. Chime marks a reminder.',
    'um-timers':'Use ▲ ▼ to choose the timer. Yes steps through both daily periods.',
    'global-holidays':'Select a slot, press Yes and enter DDMMYY. Test the date in the saved schedule.',
    'um-holidays':'Select a slot, press No and enter DDMMYY. Yes stores the date.',
    'um-override':'Toggle 1–4 and press Yes. Check Manual On in the saved schedule.',
    'area-time-arm':'Choose an area with ▲ ▼. Select timer 1–4, then Yes twice for disarming.',
    'um-chime':'Choose a zone and press No to cycle tones. Enable its area in Set Chime Areas.',
    'arm-chime':'Choose a starred area with 1–4. Yes saves. Try opening the contact in Zone Status.',
    'zone-attrib2':'Use No to edit. 3 marks On Test and 4 enables Activity. Yes saves.',
    'util-soak':'Choose areas with zones marked On Test. Timer 18 controls the number of days.',
    'arm-counts':'Activate a zone marked Activity. Choose 1–4 to compare area totals.',
    'arm-activity':'Scroll through monitored zones still waiting for activity in this exercise.',
    'util-location':'Check the saved Location Text from Global Options.',
    'util-print':'Try 0005 and Yes to preview the latest five events.',
    'um-print':'Enter a four-digit count and press Yes for the local event report.'
  };
  for(const id of ['um-volumes','util-volumes'])guideSteps[id]='Choose a speaker, press No and select 1–8. Chime previews the level before Yes saves it.';
  for(const [id,guideStep] of Object.entries(guideSteps))put(id,{guideStep});
  records.holiday=Array.from({length:24},(_,i)=>({id:String(i+1),label:'Holiday '+(i+1)}));
  records.schedule=timerChoices.map(({id,label})=>({id,label}));
  // INS176-9 p68 and INS177-9 p44. The selected timer is already on
  // screen. Yes walks the eight fields rather than opening a record prompt.
  for(const group of ['global-control-timers','um-timers']){
    const engineer=group==='global-control-timers';
    put(group,{mode:'menu',sequentialFields:true,scope:'schedule',initialContext:{schedule:'1'}});
    for(const n of children(group)){
      const field=n.id.replace(/^(control|um-timer)-/,'');
      const guideStep=field.endsWith('days')?'1 Sunday through 7 Saturday'+(engineer?' · 8 enables holiday dates.':' · Yes accepts.'):
        'Enter four digits for the 24-hour time. Yes opens the matching day flags.';
      const settings={guideStep,scope:'schedule',valueKey:'control-'+field,txTimer:field,changeKey:'digits',evidenceNote:note};
      if(field.endsWith('time'))put(n.id,{...settings,mode:'text',textMode:'digits',maxLength:4,format:'time',defaultValue:'0000'});
      else put(n.id,{...settings,mode:'flags',defaultValue:{},choices:days.slice(0,engineer?8:7).map((label,i)=>({id:String(i+1),label,code:String(i+1)}))});
    }
  }
  // The holiday capacities disagree. Preserve the two documented views
  // and share their overlapping records only (INS176 p70, INS177 p57).
  for(const prefix of ['global','um']){
    // Edit the existing holiday screen directly. Both views share the same
    // stored date key without needing a separate reference entry per field.
    put(prefix+'-holidays',{mode:'text',textMode:'digits',maxLength:6,format:'date-short',initialContext:{holiday:'1'},
      changeKey:prefix==='um'?'change':'enter',
      valueKey:'global-holiday-date',scope:'holiday',txHoliday:prefix==='um'?24:8,evidenceNote:note});
  }
  put('area-time-arm',{mode:'menu',sequentialFields:true,scope:'area',initialContext:{area:'A'}});
  for(const id of ['area-time-arm-1','area-time-arm-2'])put(id,{mode:'choice',scope:'area',txAssignment:true,
    changeKey:'digits',choices:timerChoices.map(o=>({...o,value:o.id})),evidenceNote:note});
  for(const id of ['users-7','um-users-7'])put(id,{mode:'flags',scope:'user',valueKey:'users-7',txLock:true,
    choices:timerChoices,changeKey:'digits',defaultValue:{},evidenceNote:'User time lock is a schedule preview. The fictional practice roles remain accessible.'});
  put('um-override',{mode:'flags',choices:timerChoices,changeKey:'digits',defaultValue:{},evidenceNote:note});
  // INS176 pp73, 76, 119 and INS177 p58. The equipment lists are rebuilt
  // from the current inventory, so each physical address owns one level.
  for(const prefix of ['util','um']){
    put(prefix+'-volumes',{mode:'menu',sequentialFields:true,scrollFields:true,txSpeakers:true,initialContext:{keypad:'1',module:'1'}});
    for(const [i,scope] of ['system','keypad','module'].entries()){
      const valueKey=['util-volumes-1','keypad-volume','expander-volume'][i];
      const config={mode:'number',scope,changeKey:'change',txSpeaker:scope,valueKey,min:1,max:8,defaultValue:i?4:6,evidenceNote:'Chime auditions a short local cue. This level is the fictional speaker setting.'};
      put(prefix+'-volumes-'+(i+1),config);
      if(i)put(valueKey,config);
    }
  }
  put('util-location',{mode:'status',evidenceNote:'Read the stored System Text location. The exercise waits for Yes instead of timing out.'});
  put('um-chime',{mode:'choice',scope:'zone',initialContext:{zone:'001'},valueKey:'zone-chime',defaultValue:'Silent',
    changeKey:'change',choices:audible.map((label,i)=>({id:'um-chime-'+(i+1),label,value:label}))});
  put('zone-chime',{defaultValue:'Silent'});
  put('zone-areas',{bind:'zoneAreas'});
  put('global-timers-18',{units:'days',defaultValue:7});
  put('util-soak',{mode:'flags',changeKey:'digits',choices:areaNames.map((label,i)=>({id:label,label,code:String(i+1)})),
    evidenceNote:'Fictional soak runs use the programmed date and System Timer 18. Change the demo date to rehearse expiry.'});
  for(const id of ['arm-activity','arm-counts'])put(id,{mode:'status',txActivity:true,evidenceNote:'The activity delay is condensed to the current training day.'});
  for(const id of ['util-print','um-print'])put(id,{mode:'status',txPrint:true,evidenceNote:'The requested events form a local training report.'});
  put('arm-chime',{mode:'flags',action:null,changeKey:'digits',choices:areaNames.map((label,i)=>({id:label,label,code:String(i+1)}))});
  for(const field of ['time','date'])put('um-'+field,{valueKey:'util-'+field});
}

const bellId=f=>f.context.schedule+(f.fieldIndex===4?'b':'a');
function timerKey({state,node,base,frame:f,key,helpers}){
  const field=node.txTimer,day=field.endsWith('days'),installer=base.id==='global-control-timers';
  if(step(key)){
    if(f.input!==undefined||f.bits||f.bell!==undefined){state.feedback='Confirm this field with Yes or leave with Menu.';return true;}
    f.context.schedule=String(1+wrap(Number(f.context.schedule)-1+step(key),4));
    return true;
  }
  if(/^\d$/.test(key)){
    if(day){
      if(key==='0'||key==='9'||key==='8'&&!installer){state.feedback=installer?'Select 1–7 or 8 for holidays.':'Select a day from 1–7.';return true;}
      f.bits??={...helpers.valueFor(node)};
      f.bits[key]=!f.bits[key];
    }else f.input=(f.input?.length===4?'':f.input||'')+key;
    return true;
  }
  if(key==='chime'&&installer&&field.endsWith('on-time')){
    f.bell=!(f.bell??state.runtimeState.timerChimes?.[bellId(f)]);return true;
  }
  if(key==='enter'){
    if(f.input!==undefined&&!helpers.storeValue(node,f.input)){
      f.input='';return true;
    }
    if(f.bits)helpers.storeValue(node,f.bits);
    if(f.bell!==undefined){
      (state.runtimeState.timerChimes??={})[bellId(f)]=f.bell;
      helpers.addEvent('Timer chime '+(f.bell?'on':'off'),'Timer '+bellId(f));
      state.changed=true;
    }
    delete f.bits;delete f.input;delete f.bell;
    f.fieldIndex=((f.fieldIndex||0)+1)%base.children.length;
    return true;
  }
  return true;
}
function holidayKey({node,state,key,frame:f,helpers}){
  if(f.input===undefined){
    if(step(key))f.context.holiday=String(1+wrap(Number(f.context.holiday)-1+step(key),node.txHoliday));
    else if(key===(node.txHoliday===8?'enter':'change'))f.input='';
    else state.feedback=node.txHoliday===8?'Press Yes before entering a date.':'Press No before entering a date.';
  }else if(/^\d$/.test(key))f.input=(f.input.length===6?'':f.input)+key;
  else if(key==='enter'){
    if(helpers.storeValue(node,f.input))delete f.input;
    else f.input='';
  }
  return true;
}
function assignmentKey({node,state,key,frame:f,helpers}){
  if(step(key)){
    if(f.pick)state.feedback='Confirm with Yes before changing areas.';
    else f.context.area=areaNames[wrap(areaNames.indexOf(f.context.area)+step(key),4)];
  }else if(/^[1-4]$/.test(key))f.pick=key;
  else if(key==='enter'){
    if(f.pick){helpers.storeValue(node,f.pick);delete f.pick;}
    else f.fieldIndex=f.fieldIndex?0:1;
  }else state.feedback='Select a timer from 1–4.';
  return true;
}
function flagKey({state,node,key,helpers,frame:f}){
  if(node.txLock&&step(key)&&!f.bits)return false;
  const areas=node.id==='arm-chime',allowed=areas?eligibleChimeAreas(state):[];
  if(areas&&key==='0'){
    const all=allowed.every(a=>(f.bits??helpers.valueFor(node))?.[a]);
    f.bits=Object.fromEntries(allowed.map(a=>[a,!all]));
  }else if(/^[1-4]$/.test(key)){
    const id=areas?areaNames[Number(key)-1]:key;
    if(areas&&!allowed.includes(id)){state.feedback='No chime zone is assigned to area '+id+'.';return true;}
    f.bits??={...helpers.valueFor(node)};
    f.bits[id]=!f.bits[id];
  }else if(key==='enter'){
    if(f.bits){
      helpers.storeValue(node,f.bits);
      if(areas)state.chime=allowed.some(a=>f.bits[a]);
      delete f.bits;
    }
    if(node.txLock)return false; // Normal user-record sequence advances to name.
    helpers.back();
  }else state.feedback=areas?'Use 1–4 or 0 for all eligible areas.':'Select a timer from 1–4.';
  return true;
}
function speakerKey({state,node,base,frame:f,key,helpers}){
  if(f.level===undefined&&step(key)){
    if(!base.txSpeakers)return false;
    const list=[[0,'system',''],...state.records.keypad.map(r=>[1,'keypad',r.id]),...state.records.module.map(r=>[2,'module',r.id])];
    const at=list.findIndex(([index,scope,id])=>index===(f.fieldIndex||0)&&(!id||id===f.context[scope]));
    const [index,scope,id]=list[wrap(at+step(key),list.length)];
    f.fieldIndex=index;
    if(id)f.context[scope]=id;
    return true;
  }
  if(key==='change')f.level=helpers.valueFor(node);
  else if(key==='chime'){
    if(node.txSpeaker==='keypad'&&f.context.keypad==='2'&&state.runtimeState.network?.lost){
      state.feedback='Keypad 2 is offline. Restore the network link to audition its speaker.';
    }else{
      f.audition=f.level??helpers.valueFor(node);
      state.feedback='Short local preview at level '+f.audition+' of 8.';
    }
  }else if(key==='enter'){
    if(f.level===undefined)return base.txSpeakers===true;
    helpers.storeValue(node,f.level);delete f.level;
  }else if(f.level!==undefined&&step(key))f.level=Math.min(8,Math.max(1,f.level-step(key)));
  else if(f.level!==undefined&&/^[1-8]$/.test(key))f.level=Number(key);
  else state.feedback=f.level===undefined?'Press No to change this speaker.':'Use a volume from 1–8.';
  return true;
}
function zoneTone({state,node,key,helpers,frame:f}){
  const zones=state.records.zone;
  if(step(key)){
    const i=zones.findIndex(r=>r.id===f.context.zone);
    f.context.zone=zones[wrap(i+step(key),zones.length)].id;
    delete f.lookup;
  }else if(/^\d$/.test(key)){
    f.lookup=(f.lookup||'')+key;
    if(f.lookup.length===3){
      if(zones.some(r=>r.id===f.lookup))f.context.zone=f.lookup;
      else state.feedback='No demo zone at '+f.lookup+'.';
      delete f.lookup;
    }
  }else if(key==='change'&&!f.lookup){
    const current=audible.indexOf(helpers.valueFor(node));
    helpers.storeValue(node,audible[(current+1)%audible.length]);
  }
  return true;
}
export function eliteKey(args){
  const {node,state,key,frame:f,helpers}=args;
  delete f.audition;
  if(state.editor)return false;
  if(node.id==='@user-menu'&&key==='chime'){
    f.cursor=node.children.indexOf('um-chime');state.digits='';return true;
  }
  if(node.id==='@arming'&&key==='chime'){helpers.push('arm-chime');return true;}
  if(key==='back')return false;
  if(node.txPrint)return printKey(args);
  if(node.txActivity)return activityKey(args);
  if(node.id==='util-soak')return soakKey(args);
  if(node.txTimer)return timerKey(args);
  if(node.txHoliday)return holidayKey(args);
  if(node.txAssignment)return assignmentKey(args);
  if(node.txLock||node.id==='um-override'||node.id==='arm-chime')return flagKey(args);
  if(node.txSpeaker)return speakerKey(args);
  if(node.id==='um-chime')return zoneTone(args);
  if(node.id==='util-location'&&key==='enter'){helpers.back();return true;}
  return false;
}

function eligibleChimeAreas(state){
  return areaNames.filter(a=>state.records.zone.some(({id})=>state.zoneAreas[id]?.[a]&&/^Chime [1-3]$/.test(state.values[keyOf('zone-chime','zone',id)])));
}
export function zoneChime(state,address){
  const areas=state.values[keyOf('arm-chime')];
  if(!state.chime||state.armed||state.walk.running||state.diagnosticOmissions[address])return 0;
  if(!areaNames.some(a=>state.zoneAreas[address]?.[a]&&(!areas||areas[a])))return 0;
  const match=/^Chime ([1-3])$/.exec(state.values[keyOf('zone-chime','zone',address)]);
  return Number(match?.[1]||0);
}
export function restoreEliteProgramming(state,saved){
  // Earlier sessions had distinct user and engineer clock keys.
  for(const store of [state.values,state.committedValues])for(const name of ['time','date']){
    const old=keyOf('um-'+name),canonical=keyOf('util-'+name);
    if(Object.hasOwn(store,old)){store[canonical]??=store[old];delete store[old];}
  }
  for(const r of state.records.zone){
    const flags=state.values[keyOf('zone-areas','zone',r.id)];
    if(flags)state.zoneAreas[r.id]=Object.fromEntries(areaNames.map(a=>[a,flags[a]===true]));
  }
  for(const a of areaNames){
    const count=saved.runtimeState?.activity?.[a],run=saved.runtimeState?.soak?.[a];
    if(Number.isInteger(count)&&count>=0&&count<=9999)(state.runtimeState.activity??={})[a]=count;
    if(run&&state.values[keyOf('util-soak')]?.[a]&&Number.isInteger(run.start)&&Number.isInteger(run.days)&&run.days>=1&&run.days<=999)
      (state.runtimeState.soak??={})[a]={start:run.start,days:run.days};
  }
  if(saved.runtimeState?.activityDate===elitePreviewDate(state))state.runtimeState.activityDate=saved.runtimeState.activityDate;
  for(const [key,enabled] of Object.entries(saved.runtimeState?.timerChimes||{}))
    if(/^[1-4][ab]$/.test(key)&&enabled===true)(state.runtimeState.timerChimes??={})[key]=true;
}
export function eliteScreen({node,base,state,frame:f,view}){
  if(state.editor)return;
  const stored=view.setting?.value;
  if(node.txPrint)return show('Number of Events','> '+(f.input??(node.id==='util-print'?'0000':'0050')).padEnd(4,'_'),
    'Enter four digits · Yes prepares a local print preview');
  if(node.txActivity)return activityScreen(node,state,f);
  if(node.id==='util-soak'){
    const flags=areaNames.map(a=>!soakEligible(state,a)?'.':(f.bits?.[a]??soakLive(state,a))?a:'*');
    return show('Soak Test Areas','> '+flags.join('')+' <',flags.every(a=>a==='.')?'Set On Test in Zone Attributes 2 first.':
      '1–4 toggle · Yes accepts · '+(state.values[keyOf('global-timers-18')]??7)+' days from demo date');
  }
  if(node.txTimer){
    const [slot,edge,field]=node.txTimer.split('-'),suffix=f.context.schedule+slot;
    const mode=edge==='on'?'On':'Off',engineer=base.id==='global-control-timers';
    if(field==='days'){
      const bits=f.bits??stored;
      return show('Timer '+suffix+' '+mode+' Days',days.map((day,i)=>bits?.[i+1]?day:'..').join(''),
        '1 Sun – 7 Sat'+(engineer?' · 8 HO holiday':' · HO set in engineer mode')+' · Yes accepts');
    }
    const star=edge==='on'&&(f.bell??state.runtimeState.timerChimes?.[suffix]);
    return show('Control Timer '+suffix,'is '+mode+' at >'+clock((f.input??stored).padEnd(4,'_'))+(star?'*':''),
      '▲ ▼ timer 1–4 · HHMM'+(engineer&&edge==='on'?' · Chime toggles *':'')+' · Yes advances');
  }
  if(node.txHoliday)return show('Holiday Date '+f.context.holiday+'>',dateText((f.input??stored??'000000').padEnd(6,'_')),
    f.input===undefined?'▲ ▼ 1–'+node.txHoliday+' · '+(node.txHoliday===8?'Yes':'No')+' to edit':'DDMMYY · Yes accepts · Menu discards');
  if(node.txAssignment)return show(node.id.endsWith('-1')?'Area '+f.context.area+' Armed by':'and Disarm '+f.context.area+' by',
    'timer '+(f.pick?'>'+f.pick:stored||'–'),'▲ ▼ areas · 1–4 timer · Yes accepts, then Yes advances');
  if(node.id==='um-override'||node.txLock){
    const bits=f.bits??stored;
    return show(node.txLock?'User '+f.context.user+' Locked':'Timer Controls',
      (node.txLock?'by timer ':'On are ')+timerChoices.map(t=>bits?.[t.id]?t.id:'.').join(''),
      '1–4 toggle timers · Yes accepts · Menu discards');
  }
  if(node.txSpeaker){
    const name=node.txSpeaker==='system'?'Panel':(node.txSpeaker==='keypad'?'Keypad ':'Exp ')+two(f.context[node.txSpeaker]);
    return show(name+' Volume','Level ='+(f.level!==undefined?'>'+f.level:' '+stored),
      f.level!==undefined?'1–8 · Chime previews · Yes saves':'▲ ▼ speakers · No edits · Chime previews');
  }
  if(node.id==='um-chime')return show('Zone '+(f.lookup?.padEnd(3,'_')||f.context.zone)+' '+stored,state.zoneNames[f.context.zone],
    '▲ ▼ or three digits · No cycles the tone · Menu finishes');
  if(node.id==='arm-chime'){
    const allowed=eligibleChimeAreas(state),bits=f.bits??stored;
    return show('Enable Chime on','> '+areaNames.map(a=>!allowed.includes(a)?'.':bits?.[a]?a:'*').join('')+' <',
      allowed.length?'1–4 choose areas · 0 all · Yes saves':'First select a tone in Edit Chime Zones');
  }
  if(node.id==='util-location'){
    const text=state.values[keyOf('global-text-4')];
    return show(text?text.slice(0,16):'No Location Text',text?text.slice(16):'Has Been Setup','System Text · Location Text · Yes returns');
  }
}

// Read-only rehearsal of the programmed transitions for a chosen local date.
// Evaluating each edge independently preserves overnight and split shifts.
export function eliteDay(state,iso){
  if(!/^20\d\d-\d\d-\d\d$/.test(iso))return null;
  const day=new Date(iso+'T00:00:00Z');
  if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==iso)return null;
  const date=iso.slice(8)+iso.slice(5,7)+iso.slice(2,4);
  const slots=state.rootId==='user-menu'?24:8;
  const holiday=state.records.holiday.slice(0,slots).some(r=>state.values[keyOf('global-holiday-date','holiday',r.id)]===date);
  const index=day.getUTCDay()+1,rows=[];
  for(const {id} of timerChoices){
    const edges=[];
    for(const slot of ['a','b'])for(const edge of ['on','off']){
      const field=slot+'-'+edge,flags=control(state,field+'-days',id);
      const enabled=!!flags?.[holiday?8:index];
      if(!enabled&&!(holiday&&flags?.[index]))continue;
      edges.push({slot,edge,enabled,time:clock(control(state,field+'-time',id)||'0000'),
        chime:edge==='on'&&!!state.runtimeState.timerChimes?.[id+slot]});
    }
    edges.sort((a,b)=>a.time.localeCompare(b.time));
    const areas=n=>areaNames.filter(a=>state.values[keyOf('area-time-arm-'+n,'area',a)]===id);
    const locks=state.records.user.filter(r=>state.values[keyOf('users-7','user',r.id)]?.[id]).map(r=>r.id);
    rows.push({id,edges,arm:areas(1),disarm:areas(2),locks,on:!!state.values[keyOf('um-override')]?.[id]});
  }
  return {weekday:days[index-1],holiday,rows};
}
export function elitePreviewDate(state){
  const date=state.values[keyOf('util-date')]||'040127';
  return '20'+date.slice(4)+'-'+date.slice(2,4)+'-'+date.slice(0,2);
}

// Engineer Utils, INS176-9 pp51, 62 and 120. The exercise advances in
// whole days when the simulated date is changed, never from the host clock.
const attribute=(s,id,key)=>s.values[keyOf('zone-attrib2','zone',id)]?.['zone-a2-'+key]===true;
const soakEligible=(state,area)=>state.records.zone.some(({id})=>attribute(state,id,3)&&state.zoneAreas[id]?.[area]);
const demoDay=state=>Date.parse(elitePreviewDate(state)+'T00:00:00Z')/86400000;
const soakLive=(state,a)=>{
  const run=state.runtimeState.soak?.[a],today=demoDay(state);
  return !!run&&today>=run.start&&today<run.start+run.days;
};
export function eliteSoak(state,address){
  return attribute(state,address,3)&&areaNames.some(a=>state.zoneAreas[address]?.[a]&&soakLive(state,a));
}
function soakKey({state,key,node,frame:f,helpers}){
  if(/^[1-4]$/.test(key)){
    const area=areaNames[Number(key)-1];
    if(!soakEligible(state,area)){state.feedback='Set On Test in Zone Attributes 2 for a device in that area first.';return true;}
    f.bits??=Object.fromEntries(areaNames.map(a=>[a,soakLive(state,a)]));
    f.bits[area]=!f.bits[area];
  }else if(key==='enter'){
    if(f.bits){
      const days=state.values[keyOf('global-timers-18')]??7;
      if(!days&&Object.values(f.bits).some(Boolean)){state.feedback='Choose a positive soak time in System Timers 18.';return true;}
      const runs=state.runtimeState.soak??={};
      for(const a of areaNames){
        if(!f.bits[a])delete runs[a];
        else if(!soakLive(state,a))runs[a]={start:demoDay(state),days};
      }
      helpers.storeValue(node,f.bits);
    }
    helpers.back();
  }
  return true;
}
export function registerActivity(state,address){
  const date=elitePreviewDate(state);
  if(state.runtimeState.activityDate!==date){
    state.runtimeState.today=[];
    state.runtimeState.activityDate=date;
  }
  if(!attribute(state,address,4))return;
  const counts=state.runtimeState.activity??={};
  for(const a of areaNames)if(state.zoneAreas[address]?.[a])counts[a]=Math.min(9999,(counts[a]||0)+1);
}
function faults(state){
  const seen=state.runtimeState.activityDate===elitePreviewDate(state)?state.runtimeState.today:[];
  return state.records.zone.filter(r=>attribute(state,r.id,4)&&!seen?.includes(r.id));
}
const four=n=>String(n).padStart(4,'0');
const countFor=(state,a)=>state.runtimeState.activity?.[a]||0;
function activityKey({state,key,node,frame:f,helpers}){
  if(node.id==='arm-activity'){
    const list=faults(state);
    if(list.length&&step(key))f.cursor=wrap(f.cursor+step(key),list.length);
  }else if(/^[1-4]$/.test(key))f.cursor=Number(key)-1;
  else if(step(key))f.cursor=wrap(f.cursor+step(key),4);
  else if(key==='reset-key'){
    const area=areaNames[f.cursor];
    (state.runtimeState.activity??={})[area]=0;
    helpers.addEvent('Activity count reset','Area '+area);
    state.feedback='Area '+area+' counter cleared. Logged events remain available.';
  }
  return true;
}
function activityScreen(node,state,f){
  if(node.id==='arm-activity'){
    const list=faults(state),zone=list[f.cursor%list.length];
    return show(zone?'Zone '+zone.id+' '+state.zoneStates[zone.id]:'Activity faults',zone?state.zoneNames[zone.id]:'None',
      'Activity zones with no activation in this exercise. Use ▲ ▼ to review. The real delay is condensed.');
  }
  const area=areaNames[f.cursor];
  return show('Activity '+area+'> '+four(countFor(state,area)),'Total Count '+four(areaNames.reduce((n,a)=>n+countFor(state,a),0)),
    '1–4 or ▲ ▼ area · Reset clears this area · Only zones marked Activity count');
}
// INS176-9 p120 / INS177-9 p59. Print locally from the current event store.
// Do not include setting values, typed fields, access codes or raw metadata.
function printKey({node,state,key,frame:f,helpers}){
  if(/^\d$/.test(key))f.input=(f.input?.length===4?'':f.input||'')+key;
  else if(step(key)&&node.id==='util-print')f.input=four(Math.min(9999,Math.max(0,Number(f.input||0)-step(key))));
  else if(key==='enter'){
    const digits=f.input??(node.id==='util-print'?'0000':'0050');
    if(digits.length!==4||!Number(digits)){state.feedback='Use four digits for the number of events, for example 0005.';return true;}
    const entries=state.events.slice(0,Number(digits));
    const title=state.values[keyOf('global-text-7')]||'PE48 event log';
    state.lastReport={title,text:['FINDR · fictional Premier Elite 48',title,entries.length+' events · newest first','',
      ...entries.map(e=>[e.time,e.label,e.zone?'Zone '+e.zone:''].filter(Boolean).join(' · '))].join('\n')};
    helpers.back();
    state.feedback='Prepared '+entries.length+' of '+Number(digits)+' requested demo events below the keypad. No printer connected.';
  }
  return true;
}
