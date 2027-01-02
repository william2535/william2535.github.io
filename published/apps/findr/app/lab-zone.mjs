import {nano} from './lab-nano.mjs';
// CFP DFU7004010 figs 4/11 or Sigma CP K11080M2 Man-1078 Issue 25 §8,
// tables 4/5 and DS20 p.2. Apollo 39117-266 Issue 2, upper diagram.
// Both activities use one conventional radial with the Apollo diode base.
export const cfpKit={title:'C-TEC CFP Standard',short:'CFP',model:'8-zone panel',activeEol:false};
const sigmaKit={title:'Kentec Sigma CP',short:'Sigma CP',model:'K11080M2 · 8 zones',activeEol:true};
import {mxpro4,mxpro5} from './lab-advanced.mjs';
import {loopPins} from './lab-xp95.mjs?findr_release=pair-6';
import {xfp16,xfp32} from './lab-xfp-panel.mjs';
import {vigilon,vigilonPlus,sentriOne} from './lab-gent.mjs';
import {loopPins as s4Pins,senPins} from './lab-s4.mjs?findr_release=pair-6';
const loopKits=new Map();
for(const [id,o] of Object.entries({mxpro4,mxpro5,xfp16,xfp32,'gent-nano':nano,'gent-vigilon':vigilon,'gent-vigilon-plus':vigilonPlus,'gent-sentri-one':sentriOne})){
 const gent=id.startsWith('gent-'),sen=id==='gent-sentri-one',xfp=id.startsWith('xfp');
 loopKits.set(id,{...o,id,loop:true,gent,sen,xfp,devicePins:sen?senPins:gent?s4Pins:loopPins,
  exitX:id==='gent-nano'?26:xfp?85:gent?43:49,thumbnail:xfp?413:268});
}
export function trainerKit(id='c-tec-cfp-standard'){
 if(id==='kentec-sigma-cp')return sigmaKit;
 if(id==='c-tec-cfp-standard')return cfpKit;
 const kit=loopKits.get(id);
 if(!kit)throw new RangeError('Select a panel and cabinet first');
 return kit;
}
export const names={plus:'Z1 +',minus:'Z1 −',twoPlus:'Z2 +',twoMinus:'Z2 −',in:'L1 IN',out:'L1 OUT',com:'L2',led:'−R',screen:'EARTH'};
export const group=k=>k.replace(/2$/,'');
const loopNames={in:'L2',out:'L2',com:'L1 IN',com2:'L1 OUT',screen:'EARTH',rPlus:'R+',rPlus2:'R+',rMinus:'R−',rMinus2:'R−',plus:'OUT +',minus:'OUT −',backPlus:'IN +',backMinus:'IN −'};
const gentNames={in:'IN4',out:'OUT5',out2:'OUT5',com:'C3',com2:'C3',em:'EM2',em2:'EM2',plus:'L1',minus:'0V · 1',backPlus:'L2',backMinus:'0V · 2'};
const xfpNames={...loopNames,plus:'A+',minus:'A−',backPlus:'B+',backMinus:'B−'};
export const terminal=(k,kit=cfpKit)=>kit.gent?gentNames[k]:kit.xfp?xfpNames[k]:kit.loop?loopNames[k]:names[group(k)];
const loopGroup=key=>['in','out'].includes(key)?'L2':key;
// Labels on the four-clamp practice strip. The panel is always point 0.
const mcpNames={in:'+ IN',out:'+ OUT',com:'− IN',com2:'− OUT'};
const gentMcpNames={in:'1 IN',out:'2 OUT',com:'4 C',com2:'3 C'};
export function pointTerminal([i,k],kit=cfpKit,mcp=0){
 if(i&&i===mcp)return (kit.gent?gentMcpNames:mcpNames)[k];
 return terminal(k,kit);
}
export function linkEnds(kit,count,j,line,mcp=0){
 if(!kit.loop&&(!mcp||j!==mcp))return pointsFor(j,line);
 const left=j?[j,line?'com2':'out']:[0,line?'minus':'plus'];
 const right=j===count?[0,line?'backMinus':'backPlus']:[j+1,line?'com':'in'];
 return [left,right];
}
export const pointsFor=(leg,p)=>[[leg,leg?(p?'com':'out'):(p?'minus':'plus')],[leg+1,p?'com':'in']];
export const pairId=([i,k])=>i+'-'+k;
export const pointName=([i,k],kit=cfpKit,mcp=0)=>(i?(i===mcp?'Call point ':'Base ')+i:kit.short)+' · '+pointTerminal([i,k],kit,mcp);
const match=([i,k],[j,l])=>i===j&&group(k)===group(l);
const matches=(p,q,ref)=>match(p,ref[0])&&match(q,ref[1])||match(q,ref[0])&&match(p,ref[1]);
export function trainingZone(count=3,kit=cfpKit,mcp=0,initialMisses=0){
 if(!Number.isSafeInteger(initialMisses)||initialMisses<0)throw new RangeError('Invalid retry count');
 const {activeEol,loop}=kit;
 if(!Number.isInteger(count)||count<1||count>4)throw new RangeError('Select 1–4 devices');
 if(!Number.isInteger(mcp)||mcp<0||mcp>count)throw new RangeError('Select an installed position for the call point');
 if(!loop&&mcp===count)throw new RangeError('Keep a detector at the end of the radial for the end-of-line device');
 const links=Array.from({length:count+(loop?1:0)},()=>[null,null]);
 const heads=new Set(),history=[],tested=new Set(),missing=new Set();
 let eol=null,first=null,misses=initialMisses,fire=0,restored=false,operated=false;
 const label=p=>pointTerminal(p,kit,mcp);
 // Base terminals can share a strip. The four call-point screws each have
 // their own role, even when the two common terminals look alike.
 const same=loop&&!kit.gent?loopGroup:group;
 const eq=([i,k],[j,l])=>i===j&&(i===mcp?k===l:same(k)===same(l));
 function validPin([i,k]){
  if(!Number.isInteger(i)||i<0||i>count||typeof k!=='string')return false;
  if(i&&i===mcp)return Object.hasOwn(mcpNames,k);
  if(loop)return Object.hasOwn(i?kit.devicePins:kit.pins,k);
  return (i?/^((in|out|com|led)2?|screen)$/:/^(plus|minus|twoPlus|twoMinus)$/).test(k);
 }
 const done=i=>links[i].every(Boolean);
 const ready=()=>loop?links.every((_,i)=>done(i)):!!eol;
 const used=p=>links.flat().some(pair=>pair?.some(q=>pairId(p)===pairId(q)))||eol?.some(q=>pairId(p)===pairId(q));
 const response=(ok,title,detail='',extra={})=>({ok,title,detail,...extra});
 function retry(title,detail){misses++;return response(false,title,detail)}
 return {
  count,mcp,links,heads,tested,missing,done,used,
  fitted(i){return heads.has(i)&&!missing.has(i)},
  get first(){return first},get eol(){return eol},get misses(){return misses},
  get linked(){return links.flat().filter(Boolean).length},
  get fire(){return fire},
  // An open call point cover is not a missing detector.
  get removed(){for(const i of missing)if(i!==mcp)return i;return 0},
  get operated(){return operated},
  get mcpOpen(){return missing.has(mcp)},
  get resetBlocked(){return operated||missing.has(mcp)},
  get cleared(){return tested.size===count&&(restored||(count===1&&mcp===1))&&!missing.size&&!fire},
  // Record the exact physical screws and order, including refits, for Undo.
  actions(){return history.map(a=>a.head?{...a}:a.eol?{leg:count,pair:eol}:{leg:a.leg,pair:links[a.leg][a.line]})},
  get canUndo(){return !!first||!!history.length},
  clear(){first=null},
  accepts(run,line,side,p){
   return !!p&&validPin(p)&&!!links[run]&&!links[run][line]&&
    eq(p,linkEnds(kit,count,run,line,mcp)[side]);
  },
  pick(leg,p){
   const last=!loop&&leg===count;
   if(!Number.isInteger(leg)||leg<0||leg>count||!Array.isArray(p)||!validPin(p))return retry('Outside this exercise','Choose a marked terminal.');
   if(last&&(!links.every((_,i)=>done(i))||eol))return response(false,eol?'EOL already fitted':'Finish wiring first');
   if(!last&&(done(leg)||eol))return response(false,'Pair complete','Move on or undo a connection.');
   if(first&&pairId(first)===pairId(p)){first=null;return response(null,'Selection cleared')}
   if(used(p))return retry('Screw in use','Choose a free screw on that terminal.');
   if(last&&p[0]!==count)return retry('Check the location','The '+(activeEol?'LCMU':'capacitor')+' belongs on the last base.');
   if(last&&activeEol&&!first&&group(p[1])!=='out'){
    return retry('Check the pink lead','Start with the positive outgoing terminal on the final base.');
   }
   if(!first||(!last&&first[0]===p[0])){
    first=p;
    return response(null,pointName(p,kit,mcp),last?(activeEol?'Pink (+) selected. Choose the black (−) connection.':'Pick the second capacitor terminal.'):'Select the other end or tap again to cancel.');
   }
   const old=first;first=null;
   if(last){
    if(!matches(old,p,[[count,'out'],[count,'com']]))return activeEol
     ?retry('Check the black lead','The LCMU needs the negative return and the outgoing positive on the final base.')
     :retry('Check the capacitor legs','It needs to monitor the outgoing end of the final base.');
    eol=group(old[1])==='out'?[old,p]:[p,old];history.push({eol:true});
    return response(true,'End of line fitted',activeEol?'Pink (+) on L1 OUT and black (−) on L2 on base '+count+'.':'The capacitor spans L1 OUT and L2 on base '+count+'.');
   }
   const [a,b]=old[0]===leg?[old,p]:[p,old];
   for(const line of [0,1]){
    const [u,v]=linkEnds(kit,count,leg,line,mcp);
    if(!eq(a,u)||!eq(b,v)||links[leg][line])continue;
    links[leg][line]=[a,b];history.push({leg,line});
    const role=kit.gent?(line?'0V':'Loop line'):loop?(line?'Negative':'Positive'):(line?'Negative return':'Positive feed');
    return response(true,done(leg)?'Both leads connected':'Correct connection',label(a)+' → '+label(b)+' · '+role,{line});
   }
   if(mcp&&(leg===mcp||leg+1===mcp)){
    const outgoing=leg===mcp;
    const pair=outgoing?['out','com2']:['in','com'];
    return retry('Check the call point', 'For this '+(outgoing?'outgoing':'incoming')+' pair use '+pair.map(k=>label([mcp,k])).join(' and ')+'.');
   }
   if(loop)return retry('Check the loop pair',leg===count?'Bring both conductors back to the loop inputs.':kit.gent?'Check the IN4 and OUT5 direction. Use C3 for 0V.':'Check L2 positive and the L1 direction on this base.');
   const why=[a,b].some(([,k])=>group(k)==='led')?'−R is for a remote indicator.':
    [a,b].some(([,k])=>group(k)==='screen')?'EARTH is the screen terminal.':
    a[1].startsWith('two')?'You selected Zone 2. This exercise uses Zone 1.':
    'Check the polarity and the direction of the link.';
   return retry('Try that link again',why);
  },
  fit(i){
   if(!ready()||!Number.isInteger(i)||i<1||i>count||heads.has(i))return response(false,i&&i===mcp?'Check the call point':'Check the base');
   heads.add(i);history.push({head:i});
   if(mcp)return response(true,heads.size===count?'All devices fitted':i===mcp?'Call point face fitted':'Head '+i+' fitted',heads.size+' of '+count+' devices fitted.');
   return response(true,heads.size===count?'All heads fitted':'Head '+i+' fitted',heads.size+' of '+count+' optical heads seated.');
  },
  unfit(i){
   if(!heads.has(i)||missing.size||fire)return false;
   heads.delete(i);history.push({head:i,unfit:true});
   return true;
  },
  toggleCover(i){
   if(!ready()||heads.size!==count||!heads.has(i))return false;
   if(missing.delete(i)){
    if(i!==mcp)restored=true;
   }else if(i===mcp){
    // Lifting the face trips the live input without pressing the element.
    // Preserve the first alarm and any key reset still due after a press.
    missing.add(i);
    fire ||= i;
   }else if(!fire)missing.add(i);
   else return false;
   return true;
  },
  undo(){
   if(first){first=null;return}
   const item=history.pop();if(!item)return;
   fire=0;missing.clear();tested.clear();restored=operated=false;
   if(item.head){if(item.unfit)heads.add(item.head);else heads.delete(item.head)}
   else if(item.eol)eol=null;
   else links[item.leg][item.line]=null;
   return item;
  },
  simulate(action,i){
   if(heads.size!==count||!ready()||!Number.isInteger(i)||i<1||i>count)return false;
   // A key restores the element. The panel still needs a separate reset.
   if(action==='press'&&i===mcp&&!fire&&!missing.size){fire=i;operated=true;tested.add(i)}
   else if(action==='key'&&i===mcp&&operated&&!missing.has(mcp))operated=false;
   else if(action==='smoke'&&i!==mcp&&!fire&&!missing.size){fire=i;tested.add(i)}
   else if(action==='reset'&&fire&&!operated&&!missing.has(mcp))fire=0;
   else if(action==='remove'&&i!==mcp&&!fire&&!missing.size)missing.add(i);
   else if(action==='refit'&&i!==mcp&&missing.delete(i))restored=true;
   else return false;
   return true;
  }
 };
}
