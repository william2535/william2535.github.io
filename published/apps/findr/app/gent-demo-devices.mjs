// Local standalone FINDR inventory variant. The source fixture shared with courses is immutable.
export const vigilonDemoSpare=Object.freeze({
  id:'L2D3',loop:2,address:3,zone:'Z3',label:'DEMO OPTICAL SENSOR',type:'sensor',
});
export function vigilonDemoModels(data,buildModel){
  const point=vigilonDemoSpare, devices=data.fixture.devices;
  if(devices.some(d=>d.id===point.id||Number(d.loop)===point.loop&&Number(d.address)===point.address)||
      !data.fixture.zones.some(z=>z.id===point.zone))throw Error('The Vigilon demo spare conflicts with the training fixture.');
  return {base:buildModel(data),withSpare:buildModel({...data,fixture:{...data.fixture,devices:[...devices,point]}})};
}
export function canChangeVigilonDemoSpare(view,state,guided=false){
  const input=state.inputs[vigilonDemoSpare.id];
  return Boolean(!guided&&view.status.normal&&(input===undefined||input==='normal'));
}
export function changeVigilonDemoSpare(state,add){
  const {id,label}=vigilonDemoSpare;
  const counterpart=(entries,value)=>{
    const changed={...entries};
    if(add)changed[id]=value;else delete changed[id];
    return changed;
  };
  return {...state,inputs:counterpart(state.inputs,'normal'),
    labels:{...state.labels,devices:counterpart(state.labels.devices,label)},
    savedConfiguration:{...state.savedConfiguration,
      labels:{...state.savedConfiguration.labels,devices:counterpart(state.savedConfiguration.labels.devices,label)}},
    display:null,
  };
}
