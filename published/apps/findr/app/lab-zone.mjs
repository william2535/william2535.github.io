// CFP DFU7004010 figures 4,11. Apollo 39117-266 Issue 2, upper diagram.
export const names={plus:'Z1 +',minus:'Z1 −',twoPlus:'Z2 +',twoMinus:'Z2 −',in:'L1 IN',out:'L1 OUT',com:'L2',led:'−R',screen:'EARTH'};
export const group=k=>k.replace(/2$/,'');
export const terminal=k=>names[group(k)];
export const pointsFor=(leg,p)=>[[leg,leg?(p?'com':'out'):(p?'minus':'plus')],[leg+1,p?'com':'in']];
export const pairId=([i,k])=>i+'-'+k;
export const pointName=([i,k])=>(i?'Base '+i:'CFP')+' · '+terminal(k);
const match=([i,k],[j,l])=>i===j&&group(k)===group(l);
const matches=(p,q,ref)=>match(p,ref[0])&&match(q,ref[1])||match(q,ref[0])&&match(p,ref[1]);
export function trainingZone(count=3){
 if(!Number.isInteger(count)||count<1||count>4)throw new RangeError('Select 1–4 detectors');
 const links=Array.from({length:count},()=>[null,null]);
 const heads=new Set(),history=[],tested=new Set();
 let eol=null,first=null,misses=0,fire=0,removed=0,restored=false;
 const done=i=>links[i].every(Boolean);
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
   const last=leg===count;
   if(!Number.isInteger(leg)||leg<0||leg>count||!Array.isArray(p)||!Number.isInteger(p[0])||p[0]<0||p[0]>count||typeof p[1]!=='string'||!(p[0]?/^((in|out|com|led)2?|screen)$/:/^(plus|minus|twoPlus|twoMinus)$/).test(p[1]))return retry('Outside this exercise','Choose a marked terminal.');
   if(last&&(!links.every((_,i)=>done(i))||eol))return response(false,eol?'EOL already fitted':'Finish wiring first');
   if(!last&&(done(leg)||eol))return response(false,'Pair complete','Move on or undo a connection.');
   if(first&&pairId(first)===pairId(p)){first=null;return response(null,'Selection cleared')}
   if(used(p))return retry('Screw in use','Choose a free screw on that terminal.');
   if(last&&p[0]!==count)return retry('Check the location','The capacitor belongs on the last base.');
   if(!first||(!last&&first[0]===p[0])){
    first=p;
    return response(null,pointName(p),last?'Pick the second capacitor terminal.':'Select the other end or tap again to cancel.');
   }
   const old=first;first=null;
   if(last){
    if(!matches(old,p,[[count,'out'],[count,'com']]))return retry('Check the capacitor legs','It needs to monitor the outgoing end of the final base.');
    eol=group(old[1])==='out'?[old,p]:[p,old];history.push({eol:true});
    return response(true,'End of line fitted','The capacitor spans L1 OUT and L2 on base '+count+'.');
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
   if(!eol||!Number.isInteger(i)||i<1||i>count||heads.has(i))return response(false,'Check the base');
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
   if(heads.size!==count||!eol||!Number.isInteger(i)||i<1||i>count)return false;
   if(action==='smoke'&&!fire&&!removed){fire=i;tested.add(i)}
   else if(action==='reset'&&fire)fire=0;
   else if(action==='remove'&&!fire&&!removed)removed=i;
   else if(action==='refit'&&removed===i){removed=0;restored=true}
   else return false;
   return true;
  }
 };
}
