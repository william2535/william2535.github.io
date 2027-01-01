import {nano} from './lab-nano.mjs';
// CFP DFU7004010 figs 4/11 or Sigma CP K11080M2 Man-1078 Issue 25 §8,
// tables 4/5 and DS20 p.2. Apollo 39117-266 Issue 2, upper diagram.
// Both activities use one conventional radial with the Apollo diode base.
export const cfpKit={title:'C-TEC CFP Standard',short:'CFP',model:'8-zone panel',activeEol:false};
const sigmaKit={title:'Kentec Sigma CP',short:'Sigma CP',model:'K11080M2 · 8 zones',activeEol:true};
import {mxpro4,mxpro5} from './lab-advanced.mjs';
import {loopPins} from './lab-xp95.mjs';
import {xfp16,xfp32} from './lab-xfp-panel.mjs';
import {vigilon,vigilonPlus,sentriOne} from './lab-gent.mjs';
import {loopPins as s4Pins,senPins} from './lab-s4.mjs';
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
export function linkEnds(kit,count,j,line){
 if(!kit.loop)return pointsFor(j,line);
 const left=j?[j,line?'com2':'out']:[0,line?'minus':'plus'];
 const right=j===count?[0,line?'backMinus':'backPlus']:[j+1,line?'com':'in'];
 return [left,right];
}
export const pointsFor=(leg,p)=>[[leg,leg?(p?'com':'out'):(p?'minus':'plus')],[leg+1,p?'com':'in']];
export const pairId=([i,k])=>i+'-'+k;
export const pointName=([i,k],kit=cfpKit)=>(i?'Base '+i:kit.short)+' · '+terminal(k,kit);
const match=([i,k],[j,l])=>i===j&&group(k)===group(l);
const matches=(p,q,ref)=>match(p,ref[0])&&match(q,ref[1])||match(q,ref[0])&&match(p,ref[1]);
export function trainingZone(count=3,kit=cfpKit){
 const {activeEol,loop}=kit;
 if(!Number.isInteger(count)||count<1||count>4)throw new RangeError('Select 1–4 detectors');
 const links=Array.from({length:count+(loop?1:0)},()=>[null,null]);
 const heads=new Set(),history=[],tested=new Set();
 let eol=null,first=null,misses=0,fire=0,removed=0,restored=false;
 const done=i=>links[i].every(Boolean);
 const ready=()=>loop?links.every((_,i)=>done(i)):!!eol;
 const used=p=>links.flat().some(pair=>pair?.some(q=>pairId(p)===pairId(q)))||eol?.some(q=>pairId(p)===pairId(q));
 const response=(ok,title,detail='',extra={})=>({ok,title,detail,...extra});
 function retry(title,detail){misses++;return response(false,title,detail)}
 return {
  count,links,heads,tested,done,used,
  get first(){return first},get eol(){return eol},get misses(){return misses},
  get linked(){return links.flat().filter(Boolean).length},
  get fire(){return fire},get removed(){return removed},
  get cleared(){return tested.size===count&&restored&&!removed&&!fire},
  get canUndo(){return !!first||!!history.length},
  clear(){first=null},
  pick(leg,p){
   const last=!loop&&leg===count;
   if(!Number.isInteger(leg)||leg<0||leg>count||!Array.isArray(p)||!Number.isInteger(p[0])||p[0]<0||p[0]>count||typeof p[1]!=='string'||!(loop?Object.hasOwn(p[0]?kit.devicePins:kit.pins,p[1]):(p[0]?/^((in|out|com|led)2?|screen)$/:/^(plus|minus|twoPlus|twoMinus)$/).test(p[1])))return retry('Outside this exercise','Choose a marked terminal.');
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
    return response(null,pointName(p,kit),last?(activeEol?'Pink (+) selected. Choose the black (−) connection.':'Pick the second capacitor terminal.'):'Select the other end or tap again to cancel.');
   }
   const old=first;first=null;
   if(last){
    if(!matches(old,p,[[count,'out'],[count,'com']]))return activeEol
     ?retry('Check the black lead','The LCMU needs the negative return and the outgoing positive on the final base.')
     :retry('Check the capacitor legs','It needs to monitor the outgoing end of the final base.');
    eol=group(old[1])==='out'?[old,p]:[p,old];history.push({eol:true});
    return response(true,'End of line fitted',activeEol?'Pink (+) on L1 OUT and black (−) on L2 on base '+count+'.':'The capacitor spans L1 OUT and L2 on base '+count+'.');
   }
   if(loop){
    const same=kit.gent?group:loopGroup;
    const eq=([i,k],[j,l])=>i===j&&same(k)===same(l);
    for(const line of [0,1]){
     const [u,v]=linkEnds(kit,count,leg,line);
     const [a,b]=old[0]===u[0]?[old,p]:[p,old];
     if(!eq(a,u)||!eq(b,v)||links[leg][line])continue;
     links[leg][line]=[a,b];history.push({leg,line});
     return response(true,done(leg)?'Both leads connected':'Correct connection',
      terminal(a[1],kit)+' → '+terminal(b[1],kit)+(kit.gent?(line?' · 0V':' · Loop line'):line?' · Negative':' · Positive'),{line});
    }
    return retry('Check the loop pair',leg===count?'Bring both conductors back to the loop inputs.':kit.gent?'Check the IN4 and OUT5 direction. Use C3 for 0V.':'Check L2 positive and the L1 direction on this base.');
   }
   const [a,b]=old[0]<p[0]?[old,p]:[p,old];
   const line=[0,1].find(i=>matches(a,b,pointsFor(leg,i)));
   if(line===undefined||links[leg][line]){
    const why=[a,b].some(([,k])=>group(k)==='led')?'−R is for a remote indicator.':
     [a,b].some(([,k])=>group(k)==='screen')?'EARTH is the screen terminal.':
     a[1].startsWith('two')?'You selected Zone 2. This exercise uses Zone 1.':
     'Check the polarity and the direction of the link.';
    return retry('Try that link again',why);
   }
   links[leg][line]=[a,b];history.push({leg,line});
   return response(true,done(leg)?'Both leads connected':'Correct connection',terminal(a[1])+' → '+terminal(b[1])+(line?' · Negative return':' · Positive feed'),{line});
  },
  fit(i){
   if(!ready()||!Number.isInteger(i)||i<1||i>count||heads.has(i))return response(false,'Check the base');
   heads.add(i);history.push({head:i});
   return response(true,heads.size===count?'All heads fitted':'Head '+i+' fitted',heads.size+' of '+count+' optical heads seated.');
  },
  undo(){
   if(first){first=null;return}
   const item=history.pop();if(!item)return;
   fire=removed=0;tested.clear();restored=false;
   if(item.head)heads.delete(item.head);
   else if(item.eol)eol=null;
   else links[item.leg][item.line]=null;
   return item;
  },
  simulate(action,i){
   if(heads.size!==count||!ready()||!Number.isInteger(i)||i<1||i>count)return false;
   if(action==='smoke'&&!fire&&!removed){fire=i;tested.add(i)}
   else if(action==='reset'&&fire)fire=0;
   else if(action==='remove'&&!fire&&!removed)removed=i;
   else if(action==='refit'&&removed===i){removed=0;restored=true}
   else return false;
   return true;
  }
 };
}
