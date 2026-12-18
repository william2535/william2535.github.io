// Built-in practice-only conventional circuit identity; not a device address,
// panel download or installation design.
export const cfpHall=Object.freeze({id:'findr-cfp-hall-v1',panel:'hall-cfp-1',zone:'Z4',zoneName:'Main Hall',circuit:'hall-cfp-1/Z4'});
export function makeCFPHall(model){
  if(model.id!=='c-tec-cfp-standard'||model.zoneCount!==8)throw Error('The Hall fixture needs the eight-zone CFP Standard.');
  return {...model,zones:model.zones.map(z=>({...z,label:z.id===cfpHall.zone?cfpHall.zoneName:'Zone '+z.number})),fixture:{...model.fixture,practiceSiteId:cfpHall.id}};
}

export const cfpHallStorageKey='findr-cfp-hall-transitions-v1';
export function hallTransitions(value){
  if(value?.site!==cfpHall.id||value?.circuit!==cfpHall.circuit||!Array.isArray(value.transitions))return [];
  const states=value.transitions.slice(-48);
  if(states.some((state,i)=>!['fault','normal'].includes(state)||(i>0&&state===states[i-1])))return [];
  if(states[0]==='normal')states.shift();
  return states;
}
export function recordHallInput(value,input){
  const transitions=hallTransitions(value);
  if(['fault','normal'].includes(input)&&input!==(transitions.at(-1)||'normal'))transitions.push(input);
  return {site:cfpHall.id,circuit:cfpHall.circuit,transitions:transitions.slice(-48)};
}
