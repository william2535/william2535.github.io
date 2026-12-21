import {relayIcon,relayMarquee} from './xp-relay-art.mjs';
import {menuFor,advanceWalkPanel,BONUS_SCENARIOS} from './xp-walk-bonus.mjs?findr_release=relay-works';
import {STAKE,SERVICE_XP,SYMBOLS,WEIGHTS,PAYS,LINES,evaluate} from './xp-relay-engine.mjs';

const colours=['#ffe375','#63e2fe','#ff8ab8','#9ff794','#f2a1ff','#ffaf56','#70ffe1','#a4adff','#fc7564'];
const fmt=n=>n.toLocaleString('en-GB');
const initial=[0,2,4,1,3,0,4,5,2,3,0,1,2,1,4];
const icons=SYMBOLS.map(id=>'<span class="rw-cell" role="img" aria-label="'+id+'">'+relayIcon(id)+'</span>');
const button=(key,label,props='')=>'<button type="button" data-rw="'+key+'" '+props+'>'+label+'</button>';
const read=key=>{try{return localStorage.getItem('findr:relay:'+key)==='1'}catch{return false}};
const reduced=()=>read('reduce')||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pref=(name,value)=>button(name,name==='mute'?(value?'Sound off':'Sound on'):(value?'Motion reduced':'Full motion'),'aria-pressed="'+value+'"');
const points=(line,length=5)=>LINES[line-1].slice(0,length).map((row,i)=>(i*60+30)+','+(row*60+30)).join(' ');
function trace(line,length,animate=false){
 return '<svg aria-hidden="true" class="rw-line '+(animate?'is-tracing':'')+'" viewBox="0 0 300 180" preserveAspectRatio="none"><polyline pathLength="1" points="'+points(line,length)+'" stroke="'+colours[line-1]+'"/></svg>';
}
function table(){
 return '<details class="rw-table"><summary>Paytable · 9 fixed lines</summary><p>Start at reel 1, left to right. Only the longest unbroken run of 3, 4 or 5 identical symbols pays per line. Lines may share symbols. Add every payout, then subtract 12 XP once.</p>'+
 '<div class="rw-paths">'+LINES.map((_,i)=>button('path', 'L'+(i+1)+'<svg viewBox="0 0 300 180" aria-hidden="true">'+Array.from({length:15},(_,n)=>'<circle cx="'+(30+60*Math.floor(n/3))+'" cy="'+(30+60*(n%3))+'" r="10" fill="#817e70"/>').join('')+'<polyline fill="none" stroke-width="13" points="'+points(i+1)+'" stroke="'+colours[i]+'"/></svg>','data-line="'+(i+1)+'" aria-label="Show line '+(i+1)+'"')).join('')+'</div><output data-path-info>Tap a line to inspect its route.</output>'+
 '<table><caption>XP per line · chance per cell</caption><thead><tr><th>Symbol</th><th>Odds</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>'+PAYS.map((row,i)=>'<tr><th>'+icons[i]+SYMBOLS[i]+'</th><td>'+WEIGHTS[i]+'/19</td>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
 '<p>'+icons[5]+' Tools (1/19) don’t pay on lines. Three or more anywhere open one Panel Service Call. Solve it for '+SERVICE_XP+' XP. Wrong answer or exit: 0 extra. Each of the 15 cells is drawn independently.</p></details>';
}
function result(receipt){
 if(!receipt)return '<strong>Ready for shift</strong>3+ tools anywhere start a service call.';
 const {wins,paid}=evaluate(receipt.grid);
 const extra=receipt.status==='solved'?SERVICE_XP:0,total=paid+extra,net=total-STAKE;
 const service={solved:'Call solved · +40 XP',missed:'Incorrect · +0 XP',exited:'Call exited · +0 XP',open:'Service call pending',none:''}[receipt.status];
 return '<strong class="'+(net>0?'rw-positive':'')+'">'+(wins.length?wins.length+' line'+(wins.length===1?'':'s')+' · ':'')+total+' XP paid · '+(net<0?'Net loss '+(-net):net===0?'Break even':'Net +'+net)+(net?' XP':'')+'</strong>'+service+
 (wins.length?'<div class="rw-receipt">'+wins.map(w=>button('inspect','L'+w.line+' · '+SYMBOLS[w.id]+' ×'+w.length+' · '+w.xp+' XP','style="border-color:'+colours[w.line-1]+'" data-line="'+w.line+'"')).join('')+'</div>':'');
}
function panel(receipt,state={screen:'home',cursor:0}){
 const menu=menuFor(state.screen,receipt.call);
 return '<section class="rw-panel"><small>FICTIONAL PANEL / +40 XP</small><h2>Panel Service Call</h2><p>'+BONUS_SCENARIOS[receipt.call][1]+'</p><div role="status" class="rw-lcd"><b>'+menu.title+'</b>'+menu.items.map((s,i)=>'<span class="'+(i===state.cursor?'focus':'')+'">'+(i===state.cursor?'› ':'')+s+'</span>').join('')+'</div><div class="rw-keys">'+button('back','Home')+button('up','▲','aria-label="Up"')+button('down','▼','aria-label="Down"')+button('enter','Enter')+'</div><p>Open View status, find the record, then select your answer. One attempt.</p>'+button('exit','End call · no bonus')+'</section>';
}
function gridHtml(grid){
 return Array.from({length:5},(_,i)=>'<div class="rw-reel"><div>'+grid.slice(i*3,i*3+3).map(n=>icons[n]).join('')+'</div></div>').join('');
}
export function renderRelay(balance,receipt){
 const call=receipt?.status==='open';
 return '<section class="rw-machine" aria-label="Relay Works"><div class="rw-marquee">'+relayMarquee()+'</div><div class="rw-strip"><i></i> 05 REELS &nbsp; / &nbsp; 09 LINES <i></i></div>'+
 (call?panel(receipt):'<div class="rw-grid">'+gridHtml(receipt?.grid||initial)+'</div>')+
 '<div class="rw-console"><div><small>BALANCE</small><b data-rw-balance>'+fmt(balance)+' XP</b></div><div><small>ALL LINES</small><b>'+STAKE+' XP</b></div>'+(!call?button('spin','SPIN',balance<STAKE?'disabled':''):'')+'</div>'+
 (balance<STAKE&&!call?'<p>12 XP required. <a href="#quizzes">Practise a quiz</a></p>':'')+
 '<div role="status" class="rw-result">'+result(receipt)+'</div><div class="rw-switches">'+pref('mute',read('mute'))+pref('reduce',reduced())+'</div>'+table()+'<p class="rw-fine">Only XP earned in FINDR. No cash value, purchases of XP, transfers or cash-outs.</p></section>';
}

export function createRelay({app,transaction,current}){
 let audio,job,blockedUntil=0,panelState,keys=[];
 function ping(hz){
  if(read('mute')||!globalThis.AudioContext)return;
  try{
   audio??=new AudioContext();void audio.resume().catch(()=>{});
   const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
   osc.frequency.value=hz;gain.gain.setValueAtTime(.04,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.14);
   osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+.15);
  }catch{}
 }
 function reset(){panelState={screen:'home',cursor:0};keys=[];}
 function leave(){job?.abort();job=null;reset();}
 reset();
 function drawLine(grid,line,count,animate){
  grid.querySelector('.rw-line')?.remove();
  grid.insertAdjacentHTML('beforeend',trace(line,count,animate));
 }
 async function run(root,command){
  if(job||(command.type==='spin'&&performance.now()<blockedUntil))return;
  const task=job=new AbortController(),{signal}=task;
  const pause=ms=>new Promise(done=>{
   if(signal.aborted||reduced()||document.hidden)return done();
   const timer=setTimeout(end,ms);
   function end(){clearTimeout(timer);signal.removeEventListener('abort',end);done();}
   signal.addEventListener('abort',end,{once:true});
  });
  const status=root.querySelector('.rw-result'),spin=root.querySelector('[data-rw=spin]');
  status.textContent='Saving…';
  if(spin)spin.disabled=true;
  ping(280);
  try{
   const {receipt,balance}=await transaction(command);
   if(!root.isConnected||job!==task)return;
   if(spin&&!reduced()&&!signal.aborted){
    spin.disabled=false;spin.dataset.rw='skip';spin.textContent='Skip';
    status.textContent='Reading reels…';
    const grid=root.querySelector('.rw-grid');
    grid.innerHTML=gridHtml(receipt.grid);
    const reels=[...grid.children];
    for(const [i,reel] of reels.entries()){
     const strip=reel.firstElementChild;
     strip.prepend(strip.cloneNode(true));
     strip.firstElementChild.style.display='contents';
     strip.classList.add('rw-running');
     strip.style.animationDuration=(.18+i*.017)+'s';
    }
    for(const [i,reel] of reels.entries()){
     await pause(i?185:440);
     if(!root.isConnected||job!==task)return;
     const strip=reel.firstElementChild;
     strip.classList.remove('rw-running');strip.firstElementChild.remove();
     if(!signal.aborted)ping(420+i*65);
    }
    const {wins}=evaluate(receipt.grid);
    for(const w of wins){
     if(signal.aborted||document.hidden||!root.isConnected)break;
     status.textContent='Line '+w.line+' · '+w.length+' × '+SYMBOLS[w.id]+' · '+w.xp+' XP';
     drawLine(grid,w.line,w.length,true);await pause(680);
    }
    if(receipt.status==='open'){status.innerHTML=result(receipt);await pause(800);}
   }
   if(root.isConnected&&task===job){
    reset();
    root.outerHTML=renderRelay(balance,receipt);
    if(receipt.status==='open')app.querySelector('.rw-panel')?.scrollIntoView({block:'nearest'});
   }
  }catch(e){
   status.textContent=e.message;
   if(spin){spin.disabled=false;spin.dataset.rw='spin';spin.textContent='SPIN';}
   reset();
   if(root.querySelector('.rw-panel'))root.querySelector('.rw-panel').outerHTML=panel(current());
  }finally{
   if(task===job){job=null;blockedUntil=performance.now()+360;}
  }
 }
 function handle(e){
  const b=e.target.closest?.('[data-rw]'),root=b?.closest('.rw-machine');
  if(!root||root.closest('dialog'))return false;
  const action=b.dataset.rw,receipt=current();
  if(action==='mute'||action==='reduce'){
   try{localStorage.setItem('findr:relay:'+action,read(action)?'0':'1');}catch{return true;}
   if(action==='reduce'&&reduced())job?.abort();
   b.outerHTML=pref(action,action==='mute'?read(action):reduced());return true;
  }
  if(action==='skip'){job?.abort();return true;}
  if(job)return true;
  if(action==='path'||action==='inspect'){
   const line=Number(b.dataset.line);
   const count=action==='path'?5:evaluate(receipt.grid).wins.find(w=>w.line===line).length;
   if(action==='path'){
    root.querySelector('[data-path-info]').textContent='L'+line+' · '+LINES[line-1].map(i=>['Top','Middle','Bottom'][i]).join(' → ');
    root.querySelectorAll('[data-rw=path]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   }
   const grid=root.querySelector('.rw-grid');
   if(grid)drawLine(grid,line,count,!reduced());return true;
  }
  const id=receipt?.id??0;
  if(action==='spin'||action==='exit')void run(root,{type:action,id});
  else if(receipt?.status==='open'){
   keys.push(action);panelState=advanceWalkPanel(panelState.screen,panelState.cursor,action,receipt.call);
   if(panelState.success||panelState.incorrect)void run(root,{type:'answer',id,keys:[...keys]});
   else{ping(570);root.querySelector('.rw-panel').outerHTML=panel(receipt,panelState);}
  }
  return true;
 }
 return {handle,leave,busy:()=>!!job};
}
