// Separate, built-in conventional practice topology. No individual detector
// address is implied by a zone circuit; nothing connects to equipment.
export const sigmaAnnex=Object.freeze({id:'findr-sigma-annex-v1',panel:'annex-sigma-1',
  detectionZone:'Z2',detectionPoint:'annex-sigma-1/Z2',sounderCircuit:'s1',sounderPoint:'annex-sigma-1/s1'});
export function makeSigmaAnnex(model){
  if(model.id!=='kentec-sigma-cp'||model.zoneCount!==8)throw Error('The Annex fixture needs the eight-zone Sigma CP.');
  return {...model,zones:model.zones.map(z=>({...z,label:z.id===sigmaAnnex.detectionZone?'Annex reception':z.label})),fixture:{...model.fixture,practiceSiteId:sigmaAnnex.id}};
}

export const sigmaAnnexStorageKey='findr-sigma-annex-transitions-v1';
const actions=new Set(['zone-on','zone-off','sounder-on','sounder-off']);
export const isAnnexInput=input=>actions.has(input);
export const annexTarget=input=>input.startsWith('zone-')?'zone':'sounder';
const annexActive=input=>input.endsWith('-on');
const fresh=()=>({site:sigmaAnnex.id,panel:sigmaAnnex.panel,baseline:{zone:false,sounder:false},events:[]});
const MAX_EVENTS=48;
export function annexSnapshot(value){
 const out=fresh();
 if(value?.site!==out.site||value?.panel!==out.panel||!Array.isArray(value.events)||value.events.length>MAX_EVENTS||
    typeof value.baseline?.zone!=='boolean'||typeof value.baseline?.sounder!=='boolean')return out;
 const status={zone:value.baseline.zone,sounder:value.baseline.sounder};
 for(const input of value.events){
   if(!isAnnexInput(input))return out;
   const target=annexTarget(input),active=annexActive(input);
   if(status[target]===active)return out;
   status[target]=active;
 }
 return {...out,baseline:{zone:value.baseline.zone,sounder:value.baseline.sounder},events:[...value.events]};
}
export function annexInputs(value){
 const {baseline,events}=annexSnapshot(value);
 return [...Object.keys(baseline).filter(target=>baseline[target]).map(target=>target+'-on'),...events];
}
export function recordAnnexInput(value,input){
 const out=annexSnapshot(value);
 if(!isAnnexInput(input))return out;
 const target=annexTarget(input),active=annexActive(input);
 const previous=out.events.findLast(event=>annexTarget(event)===target);
 if((previous?annexActive(previous):out.baseline[target])===active)return out;
 out.events.push(input);
 if(out.events.length>MAX_EVENTS){
   const oldest=out.events.shift();
   out.baseline[annexTarget(oldest)]=annexActive(oldest);
 }
 return out;
}
export function annexPanelInput(input){
 return annexTarget(input)==='zone'?{zoneId:sigmaAnnex.detectionZone,state:annexActive(input)?'fault':'normal'}:
   {type:'sigma-diagnostic',fault:sigmaAnnex.sounderCircuit,active:annexActive(input)};
}
