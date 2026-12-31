// Advanced 680-165 §3.1.4 text entry, for fictional device labels only.
// ASCII training subset; display and data state are kept separate from the physical panel.
const digitGroups=[' 0','1','ABC2','DEF3','GHI4','JKL5','MNO6','PQRS7','TUV8','WXYZ9'];
const wheel=' !#$%&()*+,-./0123456789:;?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_';
const max=26;
const step=(n,d)=>Math.min(max-1,Math.max(0,n+d));
const setAt=(text,index,ch)=>text.padEnd(index,' ').slice(0,index)+ch+text.slice(index+1);
// FINDR supplies a suggested name on enrolment. Only an untouched suggestion is
// replaced on first typing. Arrow navigation opts into normal cursor editing.
// Never infer a suggestion from the text of a previously saved name.
export const openMx5Label=(text,suggested=false)=>({text:String(text??'').slice(0,max),index:0,last:null,suggested});
export function settleMx5Label(state,at=Date.now()){
 return state.last&&at-state.last.at>=1000?{...state,index:step(state.index,1),last:null}:state;
}
export function pressMx5Label(state,key,at=Date.now()){
 state=settleMx5Label(state,at);
 const digit=/^digit-([0-9])$/.exec(key)?.[1];
 if(digit!==undefined){
  const chars=digitGroups[Number(digit)];
  const repeating=state.last?.digit===digit&&at-state.last.at<500&&at>=state.last.at;
  const index=repeating||!state.last?state.index:step(state.index,1);
  const option=repeating?(state.last.option+1)%chars.length:0;
  return {text:setAt(state.suggested?'':state.text,index,chars[option]),index,last:{digit,option,at},suggested:false};
 }
 if(key==='left'||key==='right')return {...state,suggested:false,last:null,index:step(state.index,key==='right'?1:-1)};
 if(key==='up'||key==='down'){
  const i=Math.max(0,wheel.indexOf(state.text[state.index]??' '));
  const ch=wheel[(i+(key==='up'?1:-1)+wheel.length)%wheel.length];
  return {...state,suggested:false,text:setAt(state.text,state.index,ch),last:null};
 }
 return state;
}
