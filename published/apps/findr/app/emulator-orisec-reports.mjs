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
function inactive(state,frame,node) {
  const period=node.inactivePeriods[frame.period||0];
  return state.records.zone.filter(z=>state.zoneStates[z.id]==='secure'&&
    !state.runtimeState.recentZones?.includes(z.id)&&fixtureAge[z.id]>period.minutes);
}
export const orisecReports={
  onZone({state,address,status}){
    const event=state.events[0];
    if(event?.simulated&&event.zone===address){
      event.category=status==='tamper'?'tampers':status==='secure'?'restore':state.alarm?'alarms':'';
      const area=Object.keys(state.zoneAreas[address]||{}).find(a=>state.zoneAreas[address][a]);
      if(area)event.details+=' · Area '+area;
      // A chime setting change alone is not a zone that chimed (INS008 p69).
      if(state.chime&&!state.armed&&status==='active'){
        state.events.unshift({...event,id:'chime-'+event.id,category:'',logs:['chime'],label:'Zone '+address+' Chimed',details:state.zoneNames[address]});
        state.events.length=Math.min(state.events.length,state.eventCapacity);
      }
    }
    const recent=state.runtimeState.recentZones??=[];
    if(!recent.includes(address))recent.push(address);
  },
  onKey({state,frame,node,key}){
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
  screen({state,frame,node}){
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
      put(id,{mode:'status',inactivePeriods:periods});
      continue;
    }
    put(id,{
      mode:'status',
      statusRows:reports[group].map(([label,value])=>({label,value})),
      evidenceNote:'Read-only demo. Use Up / Down to browse sample fields in a simplified layout. Nothing is connected or changed.',
    });
  }
}
