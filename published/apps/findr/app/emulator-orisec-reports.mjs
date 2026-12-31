// INS008 (2018) pp64–67, 73–74; INS023 (2017) pp35,37.
// Read-only snapshots from an invented practice site, not factory values.
// Each short row fits the existing LCD. It is not an exact firmware layout.
const reports = {
  devices: [
    ['Control panel','13.7 V demo supply'],
    ['Panel temperature','26 °C'],
    ['Remote keypad 1','13.2 V demo input'],
    ['Keypad poll errors','2'],
    ['Keypad CRC errors','0'],
    ['Keypad cable delay','Demo: 1 unit'],
    ['Remote expander 1','12.9 V demo input'],
    ['Expander poll errors','0'],
    ['Expander CRC errors','1'],
    ['Expander temperature','24 °C'],
    ['External sounder 1','Demo idle status'],
    ['Sounder poll errors','0'],
  ],
  wireless: [
    ['Zone 03','Demo wireless PIR'],
    ['Battery voltage','2.9 V'],
    ['Temperature','21 °C'],
    ['Signal strength','Demo: good'],
    ['Time since last poll','48 s'],
    ['Device state','Inactive'],
  ],
  modules: [
    ['GSM module','Not fitted'],
    ['Wi-Fi module','Fitted · demo only'],
    ['Wi-Fi signal','Demo: good'],
    ['Ethernet module','Not fitted'],
    ['PSTN module','Not fitted'],
  ],
  about: [
    ['Keypad model','MK-700 style demo'],
    ['Keypad software','Demo build'],
    ['Panel model','CP-50 practice'],
    ['Panel software','Demo build'],
    ['Connected keypads','2'],
    ['Zone expanders','1'],
    ['Zones in use','3 demo zones'],
    ['PSTN module','Not fitted'],
  ],
};
export const ORISEC_REPORT_BINDINGS = Object.freeze({
  'tests-view-inactive-zones':'inactive',
  'user-tests-view-inactive-zones':'inactive',
  'tests-view-system-devices':'devices',
  'tests-wireless-status':'wireless',
  'tests-view-module-status':'modules',
  'user-tests-view-module-status':'modules',
  'about':'about',
});
// INS023 p35. Elapsed values are a deterministic snapshot of the demo
// site, in minutes. A changed detector becomes recent for this session.
const fixtureAge={'01':5,'02':45,'03':1800};
// Local demonstration of the user manual's four module categories and optional details.
const modulePages=[
 {name:'GSM module',lines:['Not fitted','No SIM in demo']},
 {name:'Wi-Fi module',lines:['Fitted · demo only','Signal: demo good','SSID: FINDR PRACTICE'],details:[['IP Address','192.0.2.24'],['IP Mask','255.255.255.0'],['IP Gateway','192.0.2.1']]},
 {name:'Ethernet module',lines:['Not fitted','No local link']},
 {name:'PSTN module',lines:['Not fitted','No phone line']}
];
const pageFor=f=>modulePages[(f.period||0)%modulePages.length];
const countRows=Object.freeze({'01':[2,1,0,0,0,0,0],'02':[1,3,1,0,0,0,0],'03':[0,0,0,0,0,0,0]});
const counting=n=>['tests-view-zone-status','user-tests-view-zone-status'].includes(n.id);
const demoCounts=(s,id)=>s.runtimeState.activity?.[id]?.counts||countRows[id]||[0,0,0,0,0,0,0];
function inactive(state,frame,node) {
  const period=node.inactivePeriods[frame.period||0];
  return state.records.zone.filter(z=>state.zoneStates[z.id]==='secure'&&
    !state.runtimeState.recentZones?.includes(z.id)&&fixtureAge[z.id]>period.minutes);
}
// INS008 p69. The last 50 chimes have their own retention window: heavy
// activity in the general history must not displace them. Older saves only
// have the general history. Use each event's original zone and text.
export function orisecChimes(state){
  return state.runtimeState?.chimeLog ?? state.events.filter(e=>e.logs?.includes('chime')||/\bchimed\b/i.test(e.label)).slice(0,50);
}
function restoreChimes(state,saved){
  if(!Array.isArray(saved.runtimeState?.chimeLog))return orisecChimes(state);
  const text=value=>typeof value==='string'?value.replace(/[\x00-\x1f]/g,'').slice(0,120):'';
  return saved.runtimeState.chimeLog.slice(0,50).filter(e=>e&&typeof e.label==='string')
    .map(e=>({label:text(e.label),zone:text(e.zone),details:text(e.details),time:text(e.time)}));
}
// INS008 pp64–65, INS023 pp34,36. A fixed Monday clock separates
// lifetime activity from weekly counters. Resets affect one zone only.
const attributes='program-zone-programming-zone-attributes';
const recordsActivity=(state,id)=>state.values[attributes+'|zone|'+id+'|']?.[attributes+'-record-activity']!==false;
const modeNames=['Status','Reset count','Reset Day','Reset All'];
const walkModes=['Always chime','New devices chime','Silent','Chime only zone'];
const total=(s,id)=>s.runtimeState.activity?.[id]?.total??demoCounts(s,id).reduce((a,b)=>a+b,0);
function countKey(state,f,key){
  if(key==='left'||key==='right'){
    f.reset=((f.reset||0)+(key==='right'?1:3))%4;return true;
  }
  if(key!=='enter'){if(key==='next'||key==='previous')f.reset=0;return false;}
  const id=f.context.zone;
  if(!id||!f.reset||!recordsActivity(state,id))return true;
  const counts=f.reset===1?[...demoCounts(state,id)]:Array(7).fill(0);
  const keep=f.reset===2?total(state,id):0;
  (state.runtimeState.activity??={})[id]={counts,total:keep,last:state.runtimeState.activity?.[id]?.last||'Demo last activity'};
  state.feedback=modeNames[f.reset]+' · zone '+id+' only.';
  f.reset=0;
  return true;
}
function walkKey(state,f,key){
  if(key==='left'||key==='right'){
    f.sound=((f.sound||0)+(key==='right'?1:3))%4;f.partial='';
  }else if(f.sound===3&&/^\d$/.test(key)){
    f.partial=(f.partial||'')+key;
    if(f.partial.length===2){
      if(state.walk.allowed.includes(f.partial))f.only=f.partial;
      else state.feedback='Choose a fitted two-digit zone. The previous choice is unchanged.';
      f.partial='';
    }
  }else if(key==='next'||key==='previous'){
    const n=state.walk.hits.length;
    if(n)f.cursor=(f.cursor+(key==='next'?1:n-1))%n;
  }else return false;
  return true;
}
function walkScreen(state,f,model){
  const {hits,allowed}=state.walk,id=hits[f.cursor];
  const mode=walkModes[f.sound||0]+(f.sound===3?' '+(f.partial?f.partial+'_':f.only||'__'):'');
  return {lines:[hits.length+' tested · '+(allowed.length-hits.length)+' left',
    id?'Zone '+id+' · '+model.profile.statusLabels[state.zoneStates[id]]:'Waiting for input',
    id?state.zoneNames[id]:'',mode],note:'FINDR ◀ / ▶ chime mode · ▲ / ▼ results'+(f.sound===3?' · Enter zone digits':'')+' · Back ends'};
}
export const orisecReports={
  onZone({state,address,status,old,previous}){
    if(status==='active'&&old!=='active'){
      if(recordsActivity(state,address)){
        const counts=[...demoCounts(state,address)],next=Math.min(99999,total(state,address)+1);
        counts[0]=Math.min(9999,counts[0]+1);
        (state.runtimeState.activity??={})[address]={counts,total:next,last:'Demo Mon · just now'};
      }
      const f=state.trail.at(-1);
      if(state.walk.running&&state.walk.hits.includes(address)){
        f.cursor=state.walk.hits.indexOf(address);
        if(!f.sound||(f.sound===1&&!previous.walk.hits.includes(address))||(f.sound===3&&f.only===address&&!f.partial)){
          state.chimeCount=1;state.feedback+=' · Chime';
        }
      }
    }
    const event=state.events[0];
    if(event?.simulated&&event.zone===address){
      event.category=status==='tamper'?'tampers':status==='secure'?'restore':state.alarm?'alarms':'';
      const area=Object.keys(state.zoneAreas[address]||{}).find(a=>state.zoneAreas[address][a]);
      if(area)event.details+=' · Area '+area;
      // A chime setting change alone is not a zone that chimed (INS008 p69).
      if(state.chime&&!state.armed&&!state.walk.running&&status==='active'&&old!=='active'){
        const chime={label:'Zone '+address+' Chimed',zone:address,details:state.zoneNames[address],time:event.time};
        state.runtimeState.chimeLog=[chime,...orisecChimes(state)].slice(0,50);
        state.events.unshift({...event,...chime,id:'chime-'+event.id,category:'',logs:['chime']});
        state.events.length=Math.min(state.events.length,state.eventCapacity);
      }
    }
    const recent=state.runtimeState.recentZones??=[];
    if(!recent.includes(address))recent.push(address);
  },
  restore({state,saved}){
    const known=new Set(state.records.zone.map(z=>z.id));
    state.runtimeState.chimeLog=restoreChimes(state,saved);
    state.runtimeState.recentZones=[...new Set((Array.isArray(saved.runtimeState?.recentZones)?saved.runtimeState.recentZones:[]).filter(z=>known.has(z)))];
    const activity={};for(const id of known){const item=saved.runtimeState?.activity?.[id];if(item&&Array.isArray(item.counts)&&item.counts.length===7&&item.counts.every(v=>Number.isInteger(v)&&v>=0&&v<=9999))activity[id]={counts:[...item.counts],total:Number.isInteger(item.total)&&item.total>=0&&item.total<=99999?item.total:item.counts.reduce((a,b)=>a+b,0),last:'Demo Mon · earlier session'};}
    state.runtimeState.activity=activity;
  },
  onKey({state,frame,node,key}){
    if(counting(node))return countKey(state,frame,key);
    if(node.mode==='walk'&&state.walk.running)return walkKey(state,frame,key);
    if(node.modulePages){
      if(key==='left'||key==='right'){frame.period=((frame.period||0)+4+(key==='right'?1:-1))%4;frame.cursor=0;return true;}
      if(key==='next'||key==='previous'){const count=(pageFor(frame).details?.length||0)+1;frame.cursor=((frame.cursor||0)+count+(key==='next'?1:-1))%count;return true;}
      return false;
    }
    if(!node.inactivePeriods)return false;
    if(key==='left'||key==='right'){
      const n=node.inactivePeriods.length;
      frame.period=((frame.period||0)+n+(key==='right'?1:-1))%n;
      frame.cursor=0;
      return true;
    }
    if(key!=='next'&&key!=='previous')return false;
    const n=inactive(state,frame,node).length;
    frame.cursor=n?(frame.cursor+n+(key==='next'?1:-1))%n:0;
    return true;
  },
  screen({state,frame,node,view,model}){
    if(node.mode==='walk'&&state.walk.running)return walkScreen(state,frame,model);
    if(counting(node)&&view.zone){
      const z=view.zone,id=z.address,enabled=recordsActivity(state,id);
      const reading=model.profile.zones.find(x=>x.address===id)?.wireless?'Wireless':z.reading||'Demo';
      return {lines:[id+' '+z.name,model.profile.statusLabels?.[z.status]+' · '+reading+(enabled?' · '+total(state,id):''),
        enabled?'M T W T F S S: '+demoCounts(state,id).join(' '):'Record Activity off',
        enabled?(state.runtimeState.activity?.[id]?.last||'Demo last activity')+' · '+modeNames[frame.reset||0]:'Status'],
        note:enabled?'▲ / ▼ zones · ◀ / ▶ mode · Enter resets the displayed zone only':'Activity paused for this zone · ▲ / ▼ browse'};
    }
    if(node.modulePages){const page=pageFor(frame),detail=page.details?.[(frame.cursor||0)-1];return {lines:[...(detail?['Fitted · demo only',...detail]:page.lines),page.name],note:'Fictional module snapshot. Left / right changes module; up / down browses available details. No network connection.'};}
    if(!node.inactivePeriods)return null;
    const zones=inactive(state,frame,node),id=zones[frame.cursor%zones.length]?.id;
    return {lines:['Inactive zones '+zones.length,id?'Zone '+id+' · Secure':'No inactive zones',
      id?state.zoneNames[id]:'',node.inactivePeriods[frame.period||0].label],
      note:'Fictional activity snapshot. Left / right changes period. Up / down browses detectors.'};
  },
};
export function addOrisecReports(put,periods) {
  put(attributes,{defaultValue:{[attributes+'-record-activity']:true}});
  for(const prefix of ['tests-','user-tests-']){
    put(prefix+'view-zone-status',{keypadNote:true,evidenceNote:'This bench records activity on a fixed Monday. Reset All clears both counters on this zone. No alarm or other zone is reset.'});
    put(prefix+'walk-test-zones',{keypadNote:true,evidenceNote:'FINDR uses left and right for the four chime modes. Enter two digits to choose a single zone. Chime feedback is local to this test.'});
  }
  for (const [id, group] of Object.entries(ORISEC_REPORT_BINDINGS)){
    if(group==='inactive'){
      put(id,{mode:'status',inactivePeriods:periods.map(p=>({...p,id:id.startsWith('user-')?'user-'+p.id:p.id}))});
      continue;
    }
    if(group==='modules'){put(id,{mode:'status',modulePages:true,evidenceNote:'INS023 pp37–38: left/right module selection; up/down details where fitted. All readings fictional.'});continue;}
    put(id,{
      mode:'status',
      statusRows:reports[group].map(([label,value])=>({label,value})),
      evidenceNote:'Read-only demo. Use Up / Down to browse sample fields in a simplified layout. Nothing is connected or changed.',
    });
  }
}
