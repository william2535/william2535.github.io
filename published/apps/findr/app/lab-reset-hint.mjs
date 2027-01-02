// FINDR practice only. Read the current panel state on every render, including
// after a wrong key, a change of access level or a re-sounded alarm.
const hint=(key,text)=>({key,text});
const reset=()=>hint('RESET','Press Reset to clear the practice fire.');

// Both simulated PIN editors wrap at 9. Work from the actual cursor,
// including when the learner skipped a digit or went around the display.
function dial(code,digits,cursor,nano){
 if(!/^\d{4}$/.test(code)||!/^\d{4}$/.test(digits)||!Number.isInteger(cursor)||cursor<0||cursor>3)return null;
 if(digits===code)return nano?hint('LEFT_SOFT','Press the left key to accept the practice PIN.'):
  hint('menu-select','Press Menu to confirm the practice code.');
 const steps=(Number(code[cursor])-Number(digits[cursor])+10)%10;
 if(!steps)return nano?hint('NEXT','Press Next to move to the next digit.'):
  hint('cycle','Press Cycle to move to the next digit.');
 const up=steps<=5;
 const key=up?'plus':'minus';
 return hint(nano?key.toUpperCase():key,'Press '+(up?'+':'−')+' to set practice digit '+(cursor+1)+' to '+code[cursor]+'.');
}

function bench(session,id){
 const signal=session.signal;
 if(signal?.alarmId==null||session.autoReset)return null;
 const raw=session.screen()?.raw;
 if(!raw)return null;
 const plus=id==='gent-vigilon-plus',sentri=id==='gent-sentri-one';
 const entry=plus?raw.entry:raw.findrNativeAccess;
 if(entry){
  const code=session.accessCode;
  if(!/^\d{4}$/.test(code))return null;
  if(sentri)return dial(code,entry.digits,entry.cursor,false);
  const typed=plus?entry.digits:entry.typed;
  if(typeof typed!=='string')return null;
  if(!code.startsWith(typed))return plus?hint('delete','Press Del to correct the practice code.'):
   hint('esc','Press Esc to restart practice code entry.');
  if(typed===code)return hint('enter',plus?'Press Enter to confirm the practice code.':'Press ✓ to confirm the practice code.');
  const digit=code[typed.length];
  return hint('digit-'+digit,'Press '+digit+' for practice code digit '+(typed.length+1)+'.');
 }
 if(raw.role==='al1'){
  if(plus)return hint('demo-door','Turn the round key to open the practice door.');
  if(['home','status','reference'].includes(raw.screen))return sentri?
   hint('quit','Press Back to open practice access.'):hint('esc','Press Esc to open practice access.');
  // The board operation also opens access from a nested menu.
  return signal.silenced?hint('board-reset','Press Reset to open practice access.'):
   hint('board-silence','Press Silence to open practice access.');
 }
 if(!['al2','al3','al4'].includes(raw.role))return null;
 if(signal.silenced)return hint('board-reset','Press Reset to clear the practice fire.');
 return hint('board-silence',plus||sentri?'Press Silence Alarms.':id==='mxpro4'?'Press Silence / Resound.':'Press Silence.');
}

export function resetHint(session,kit,id){
 if(!session)return null;
 const model=id||kit?.id||session.view?.()?.id;
 switch(model){
  case 'c-tec-cfp-standard':
  case 'kentec-sigma-cp':{
   const v=session.view();
   if(session.heldZone?.())return hint('release','Press Release test device.');
   if(!v.zones.some(z=>z.fire))return null;
   const sigma=model==='kentec-sigma-cp';
   if(!v.accessEnabled&&(sigma||v.accessLevel<2))return hint('KEYSWITCH',sigma?
    'Turn the Enable Control key.':'Turn the access key to I.');
   if(v.soundersActive)return hint('SOUNDERS',sigma?'Press Silence/Sound Alarm.':'Press Silence/resound sounders.');
   return reset();
  }
  case 'xfp16':
  case 'xfp32':{
   const s=session.state;
   if(!s?.fireLatched)return null;
   if(s.nodeId==='clean-start'&&s.mode==='form')return hint('MENU','Press Menu to cancel the pending clean start.');
   if(s.accessLevel<2)return hint('KEY_SWITCH','Turn the Access key to enable controls.');
   return s.sounders?hint('SILENCE_RESOUND','Press Silence / resound.'):reset();
  }
  case 'gent-vigilon':
  case 'gent-nano':{
   const s=session.state;
   if(!s?.fireEvents?.some(e=>!e.test)||s.displayTestRemainingMs>0)return null;
   if(s.accessLevel<2){
    if(model==='gent-vigilon')return hint('DOOR','Open the practice door to enable controls.');
    if(s.nodeId==='pin')return dial(s.trainingPin,s.form.pin,s.cursor,true);
    return s.sounders?hint('SILENCE_ALARMS','Press Silence Alarms to open practice access.'):
     hint('RESET','Press Reset to open practice access.');
   }
   return s.sounders?hint('SILENCE_ALARMS','Press Silence Alarms.'):reset();
  }
  case 'mxpro4':
  case 'mxpro5':
  case 'gent-vigilon-plus':
  case 'gent-sentri-one':return bench(session,model);
  default:return null;
 }
}
