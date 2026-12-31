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
export const orisecReports={
  onZone({state,address,status,old}){
    if(status==='active'&&old!=='active'){const counts=[...demoCounts(state,address)];counts[0]=Math.min(9999,counts[0]+1);(state.runtimeState.activity??={})[address]={counts,last:'Demo Mon · just now'};}
    const event=state.events[0];
    if(event?.simulated&&event.zone===address){
      event.category=status==='tamper'?'tampers':status==='secure'?'restore':state.alarm?'alarms':'';
      const area=Object.keys(state.zoneAreas[address]||{}).find(a=>state.zoneAreas[address][a]);
      if(area)event.details+=' · Area '+area;
      // A chime setting change alone is not a zone that chimed (INS008 p69).
      if(state.chime&&!state.armed&&status==='active'){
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
    const activity={};for(const id of known){const item=saved.runtimeState?.activity?.[id];if(item&&Array.isArray(item.counts)&&item.counts.length===7&&item.counts.every(v=>Number.isInteger(v)&&v>=0&&v<=9999))activity[id]={counts:[...item.counts],last:'Demo Mon · earlier session'};}
    state.runtimeState.activity=activity;
  },
  onKey({state,frame,node,key}){
    if(counting(node)&&['left','right','enter'].includes(key)){state.feedback='Read-only demo counters. Reset functions are not enabled.';return true;}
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
    if(counting(node)&&view.zone){const z=view.zone,counts=demoCounts(state,z.address),record=model.profile.zones.find(x=>x.address===z.address),reading=record?.wireless?'Wireless':z.reading||'Demo';return {lines:[z.address+' '+z.name,model.profile.statusLabels?.[z.status]+' · '+reading+' · '+counts.reduce((a,b)=>a+b,0),'M T W T F S S: '+counts.join(' '),state.runtimeState.activity?.[z.address]?.last||'Demo last activity · Status'],note:'Fictional activity recording enabled in this practice fixture; Mon increments on a simulated activation. Actual sites require separate verification.'};}
    if(node.modulePages){const page=pageFor(frame),detail=page.details?.[(frame.cursor||0)-1];return {lines:[...(detail?['Fitted · demo only',...detail]:page.lines),page.name],note:'Fictional module snapshot. Left / right changes module; up / down browses available details. No network connection.'};}
    if(!node.inactivePeriods)return null;
    const zones=inactive(state,frame,node),id=zones[frame.cursor%zones.length]?.id;
    return {lines:['Inactive zones '+zones.length,id?'Zone '+id+' · Secure':'No inactive zones',
      id?state.zoneNames[id]:'',node.inactivePeriods[frame.period||0].label],
      note:'Fictional activity snapshot. Left / right changes period. Up / down browses detectors.'};
  },
};
export function addOrisecReports(put,periods) {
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
