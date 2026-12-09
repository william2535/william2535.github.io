// Built-in fictional two-loop fixture only; no import, hardware or live credentials.
export const vigilonDepot=Object.freeze({id:'findr-vigilon-depot-v1',panel:'depot-vigilon-1',point:'depot-vigilon-1/L2D7',device:'L2D7',name:'DEPOT STORES SENSOR',loop:2,address:7});
export function makeVigilonDepotSource(source){
  return {...source,scenarios:[{id:'normal',title:'Depot panel healthy',inputs:{},faults:[]}],
    fixture:{...source.fixture,id:vigilonDepot.id,title:'FINDR Depot',localLabel:'FINDR DEPOT',
      customLabel:'FICTIONAL OFFLINE PRACTICE',history:[],faults:[],
      loops:[{id:1,label:'Reception loop'},{id:2,label:'Stores loop'}],
      zones:[{id:'Z1',number:1,label:'Reception'},{id:'Z2',number:2,label:'Stores'}],
      devices:[
        {id:'L1D7',loop:1,address:7,zone:'Z1',label:'DEPOT RECEPTION SENSOR',type:'sensor'},
        {id:'L2D7',loop:2,address:7,zone:'Z2',label:vigilonDepot.name,type:'sensor'},
        {id:'L2D9',loop:2,address:9,zone:'Z2',label:'DEPOT STORES CALL POINT',type:'mcp'}
      ],
    }};
}

export const vigilonDepotStorageKey='findr-vigilon-depot-transitions-v1';
// The journal stores only transitions of the built-in synthetic point, not a
// copy of the panel, settings, codes, or transient screen and test state.
export function depotTransitions(value){
  if(value?.site!==vigilonDepot.id||value?.point!==vigilonDepot.point||!Array.isArray(value.transitions))return [];
  const states=value.transitions.slice(-64);
  if(states.some((state,i)=>!['fault','normal'].includes(state)||(i>0&&state===states[i-1])))return [];
  if(states[0]==='normal')states.shift();
  return states;
}
export function recordDepotInput(value,input){
  const transitions=depotTransitions(value);
  if(['fault','normal'].includes(input)&&input!==(transitions.at(-1)||'normal'))transitions.push(input);
  return {site:vigilonDepot.id,point:vigilonDepot.point,transitions:transitions.slice(-64)};
}
