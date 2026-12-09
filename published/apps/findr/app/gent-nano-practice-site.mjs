// A local, fictional profile, not a reader for manufacturer downloads.
// Keep the site topology separate from the panel menu graph and simulator state.
const workshop = {
  name:'FINDR WORKSHOP',
  zones:[{number:1,label:'Workshop entrance'},{number:2,label:'Stores'}],
  devices:[
    {address:4,zone:1,type:'sensor',label:'WORKSHOP OPTICAL SENSOR'},
    {address:11,zone:1,type:'mcp',label:'WORKSHOP CALL POINT'},
    {address:19,zone:2,type:'sensor',label:'STORES OPTICAL SENSOR'},
  ],
};
const exact = (value, keys) => value && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===keys.length && keys.every(k=>Object.hasOwn(value,k));
const label = x => typeof x==='string' && /^[a-z0-9][a-z0-9 ()-]{0,29}$/i.test(x);
const range = (x,a,b) => Number.isInteger(x) && x>=a && x<=b;

export function makeNanoWorkshopSource(source,profile=workshop) {
  // Only this built-in demo profile is selectable in the UI. The adapter's
  // deliberately narrow allowlist prevents hidden settings from entering it.
  if(!exact(profile,['name','zones','devices'])||!label(profile.name)||
     !Array.isArray(profile.zones)||!range(profile.zones.length,1,16)||
     !Array.isArray(profile.devices)||!range(profile.devices.length,1,32))throw Error('Invalid demo site shape.');
  const zones=new Map(), addresses=new Set();
  for(const z of profile.zones){
    if(!exact(z,['number','label'])||!range(z.number,1,16)||!label(z.label)||zones.has(z.number))throw Error('Invalid demo zone.');
    zones.set(z.number,z.label);
  }
  const devices=profile.devices.map(d=>{
    if(!exact(d,['address','zone','type','label'])||!range(d.address,1,32)||addresses.has(d.address)||
       !zones.has(d.zone)||!['sensor','mcp'].includes(d.type)||!label(d.label))throw Error('Invalid demo device.');
    addresses.add(d.address);
    return {id:'W'+d.address,loop:1,address:d.address,zone:'Z'+d.zone,sector:'S'+d.zone,
      label:d.label,type:d.type,model:d.type==='sensor'?'S4 Optical':'Manual Call Point',sounder:false,safeAddress:false};
  }).sort((a,b)=>a.address-b.address);
  const occupied=new Set(devices.map(d=>d.zone));
  return {...source,scenarios:[{id:'normal',title:'Panel healthy'}],fixture:{...source.fixture,
    id:'findr-nano-workshop-v1',title:profile.name,localLabel:profile.name,devices,history:[],faults:[],
    zones:source.fixture.zones.map(z=>({...z,label:zones.get(z.number)||'Unused zone '+z.number,populated:occupied.has(z.id)})),
    sectors:source.fixture.sectors.map(s=>({...s,label:zones.get(s.number)||'Unused sector '+s.number,populated:occupied.has('Z'+s.number)})),
  }};
}
