// FINDR fictional training fixture. No hardware access or site-download support.
export const shopSite=Object.freeze({id:'findr-shop-v1',panelId:'shop-pe48-1',zone:'003',pointId:'findr-shop-v1/shop-pe48-1/003',name:'STOCKROOM'});
export const shopStorageKey='findr-texecom-shop-v1';
const allowed=['secure','tamper'];
const maxEvents=64;
export function shopSnapshot(value) {
  const records=value?.point===shopSite.pointId&&Array.isArray(value.events)?value.events:[];
  const events=records.filter(e=>e&&allowed.includes(e.status)&&Number.isSafeInteger(e.at)&&e.at>=0&&e.at<=8640000000000000)
    .slice(0,maxEvents).map(({status,at})=>({status,at}));
  return {point:shopSite.pointId,events,status:events[0]?.status||'secure'};
}
export function setShopStatus(previous,status,at=Date.now()){
  const snap=shopSnapshot(previous);
  if(!allowed.includes(status)||status===snap.status||!Number.isSafeInteger(at)||at<0||at>8640000000000000)return snap;
  return shopSnapshot({point:shopSite.pointId,events:[{status,at},...snap.events]});
}
export function paintShopSnapshot(state,value){
  const snap=shopSnapshot(value);
  const time=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
  return {...state,zoneStates:{...state.zoneStates,[shopSite.zone]:snap.status},
    events:snap.events.map(({status,at},i)=>({id:shopSite.pointId+'/'+at+'/'+i,zone:shopSite.zone,
      label:status==='tamper'?'Zone tamper':'Zone restored',details:shopSite.name,simulated:true,time:time.format(at)})),
    eventIndex:Math.min(state.eventIndex,Math.max(0,snap.events.length-1))};
}
export function texecomShopModel(base){
  const ids=['utils','util-zone-status','util-log','util-log-1'];
  const nodes=Object.fromEntries(ids.map(id=>{
    const node=base.nodes[id];
    if(!node)throw Error('This exercise needs the documented Engineer Utils screens.');
    return [id,{...node,children:node.children.filter(child=>ids.includes(child))}];
  }));
  nodes['util-zone-status']={...nodes['util-zone-status'],diagnosticOmit:false,diagnosticOmitKey:null,showResistance:false,
    evidenceNote:'Shop practice site: only fictional circuit state is simulated. Resistance and temporary diagnostic omission are not part of this exercise.'};
  const eng={...base.rootById.eng,nodeIds:['utils']};
  const profile={...base.profile,statusLabels:{...base.profile.statusLabels,secure:"Secure",tamper:"Tampered"},events:[],zones:[{address:'001',name:'FRONT DOOR',type:'Entry/Exit',areas:['A']},{address:shopSite.zone,name:shopSite.name,type:'Guard',areas:['A']}]};
  return {...base,profile,nodes,valueNodes:{},roots:[eng],rootById:{eng},defaultRootId:'eng',reachable:ids,
    config:{...base.config,runtime:null,records:{}}};
}
