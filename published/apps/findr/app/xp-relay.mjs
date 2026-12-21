import {relayIcon,relayMarquee} from './xp-relay-art.mjs';
import {menuFor,advanceWalkPanel,BONUS_SCENARIOS} from './xp-walk-bonus.mjs?findr_release=relay-works';
import {createRelaySound} from './xp-relay-sound.mjs';
import {STAKE,SERVICE_XP,FREE_SPINS,SYMBOLS,WEIGHTS,PAYS,LINES,evaluate} from './xp-relay-engine.mjs?findr_release=relay-bonus';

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
 return '<details class="rw-table"><summary>Paytable · 9 fixed lines</summary><p>Start at reel 1, left to right. Only the longest unbroken run of 3, 4 or 5 identical symbols pays per line. Lines may share symbols. A regular spin costs '+STAKE+' XP in total. Free spins cost 0 XP and use the same symbols, chances and line awards.</p>'+
 '<div class="rw-paths">'+LINES.map((_,i)=>button('path', 'L'+(i+1)+'<svg viewBox="0 0 300 180" aria-hidden="true">'+Array.from({length:15},(_,n)=>'<circle cx="'+(30+60*Math.floor(n/3))+'" cy="'+(30+60*(n%3))+'" r="10" fill="#817e70"/>').join('')+'<polyline fill="none" stroke-width="13" points="'+points(i+1)+'" stroke="'+colours[i]+'"/></svg>','data-line="'+(i+1)+'" aria-label="Show line '+(i+1)+'"')).join('')+'</div><output data-path-info>Tap a line to inspect its route.</output>'+
 '<table><caption>XP per line · chance per cell</caption><thead><tr><th>Symbol</th><th>Odds</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>'+PAYS.map((row,i)=>'<tr><th>'+icons[i]+SYMBOLS[i]+'</th><td>'+WEIGHTS[i]+'/19</td>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
 '<p>'+icons[5]+' Tools (1/19) don’t pay on lines. Three or more anywhere open one Panel Service Call. Solve it for '+SERVICE_XP+' XP and '+FREE_SPINS+' free spins. Calls during free spins can earn another '+SERVICE_XP+' XP, with no extra spins. A wrong answer or exit earns no extra XP. Any unused free spins stay on this cabinet. Each of the 15 cells is drawn independently.</p></details>';
}
function result(receipt){
 if(!receipt)return '<strong>Ready for shift</strong>3+ tools open a call. Solve it for '+SERVICE_XP+' XP and '+FREE_SPINS+' free spins.';
 const {wins,paid}=evaluate(receipt.grid);
 const extra=receipt.status==='solved'?SERVICE_XP:0,total=paid+extra,net=total-(receipt.freeSpin?0:STAKE);
 const service={solved:'Call solved · +'+SERVICE_XP+' XP'+(receipt.freeSpins===FREE_SPINS?' · '+FREE_SPINS+' free spins':''),missed:'Incorrect · +0 XP',exited:'Call exited · +0 XP',open:'Service call pending',none:''}[receipt.status];
 return '<strong class="'+(net>0?'rw-positive':'')+'">'+(wins.length?wins.length+' line'+(wins.length===1?'':'s')+' · ':'')+total+' XP paid · '+(receipt.freeSpin?'Free spin':net<0?'Net loss '+(-net)+' XP':net===0?'Break even':'Net +'+net+' XP')+'</strong>'+service+
 (wins.length?'<div class="rw-receipt">'+wins.map(w=>button('inspect','L'+w.line+' · '+SYMBOLS[w.id]+' ×'+w.length+' · '+w.xp+' XP','style="border-color:'+colours[w.line-1]+'" data-line="'+w.line+'"')).join('')+'</div>':'');
}
function panel(receipt,state={screen:'home',cursor:0}){
 const menu=menuFor(state.screen,receipt.call);
 return '<section class="rw-panel"><small>PRACTICE PANEL · +'+SERVICE_XP+' XP'+(receipt.freeSpin?'':' + '+FREE_SPINS+' FREE SPINS')+'</small><h2>Panel Service Call</h2><p>'+BONUS_SCENARIOS[receipt.call][1]+'</p><div role="status" class="rw-lcd"><b>'+menu.title+'</b>'+menu.items.map((s,i)=>'<span class="'+(i===state.cursor?'focus':'')+'">'+(i===state.cursor?'› ':'')+s+'</span>').join('')+'</div><div class="rw-keys">'+button('back','Home')+button('up','▲','aria-label="Up"')+button('down','▼','aria-label="Down"')+button('enter','Enter')+'</div><p>Open View status, find the record, then select your answer. One attempt.</p>'+button('exit','End call · no bonus')+'</section>';
}
function gridHtml(grid){
 return Array.from({length:5},(_,i)=>'<div class="rw-reel"><div>'+grid.slice(i*3,i*3+3).map(n=>icons[n]).join('')+'</div></div>').join('');
}

function strip(receipt){
 const left=receipt?.freeSpins||0;
 if(!left&&!receipt?.freeSpin)return '<i></i> 05 REELS &nbsp; / &nbsp; 09 LINES <i></i>';
 const lamps=Array.from({length:FREE_SPINS},(_,i)=>'<i class="rw-lamp'+(i<left?' lit':'')+'"></i>').join('');
 const text=left?left+' FREE SPIN'+(left===1?'':'S'):receipt.status==='open'?'LAST FREE SPIN':'ROUND TOTAL';
 return '<span class="rw-meter">'+lamps+'</span>'+text+'<b>'+fmt(receipt.roundXP)+' XP</b>';
}
export function renderRelay(balance,receipt){
 const call=receipt?.status==='open',free=receipt?.freeSpins>0;
 const round=free||!!receipt?.freeSpin,cost=free?0:STAKE;
 const label=free?'FREE SPIN':'SPIN';
 return '<section class="rw-machine'+(round?' rw-round':'')+'" aria-label="Relay Works"><div class="rw-marquee">'+relayMarquee()+'</div><div class="rw-strip">'+strip(receipt)+'</div>'+
 (call?panel(receipt):'<div class="rw-grid">'+gridHtml(receipt?.grid||initial)+'</div>')+
 '<div class="rw-console"><div><small>BALANCE</small><b data-rw-balance>'+fmt(balance)+' XP</b></div>'+
 (call?'':'<div><small>NEXT SPIN</small><b>'+cost+' XP</b></div>'+button('spin',label,balance<cost?'disabled':free?'class="rw-free"':''))+'</div>'+
 (balance<cost&&!call?'<p>'+STAKE+' XP required. <a href="#quizzes">Practise a quiz</a></p>':'')+
 '<div role="status" class="rw-result">'+result(receipt)+'</div><div class="rw-switches">'+pref('mute',read('mute'))+pref('reduce',reduced())+'</div>'+table()+'<p class="rw-fine">Only XP earned in FINDR. No cash value, purchases of XP, transfers or cash-outs.</p></section>';
}

// The whole light show sits inside the glass. It never owns wallet state.
function celebration(kind,title,amount,caption,symbol){
 const sparks=Array.from({length:18},(_,i)=>'<i style="--bearing:'+i*20+'deg;--range:'+(55+(i*17)%53)+'%;--delay:'+((i*59)%320)+'ms"></i>').join('');
 const medallion='<svg class="rw-seal" aria-hidden="true" viewBox="0 0 120 80">'+
 '<path d="M1 34H117L99 50H20Z" fill="#a05b08"/><path d="M0 31H120L111 39H9ZM11 42H109L101 48H19Z" fill="#ffca45"/>'+
 '<path d="M60 3 94 22 94 58 60 77 26 58 26 22Z" fill="#071c24" stroke="#e78915" stroke-width="5"/>'+
 '<path d="M60 2 94 21 94 57 60 76 26 57 26 21Z" stroke="#fff2a3" stroke-width="3" fill="none"/>'+
 '<path d="M60 10 87 25V53L60 68 33 53V25Z" fill="#135456" stroke="#50fbe3" stroke-width="2"/>'+
 '<path d="M63 14 42 43H58L53 65 79 32H63L69 14Z" fill="#ffae19" stroke="#ffef85" stroke-linejoin="round" stroke-width="2"/>'+
 '<path d="M64 14 43 42H50L68 14Z" fill="#fff9e4"/></svg>';
 const emblem=kind==='win'?'<div class="rw-trio">'+relayIcon(symbol).repeat(3)+'</div>':medallion;
 const wing='<path d="M0 32H38L54 16H96L109 29H124M14 49H51L66 34H89L103 48H118M0 62H30L38 54H54"/>'+
  '<circle cx="124" cy="29" r="3"/><circle cx="118" cy="48" r="3"/>';
 const circuit='<svg class="rw-circuit" viewBox="0 0 360 80" fill="none" stroke="currentColor" stroke-width="2">'+wing+'<g transform="translate(360) scale(-1 1)">'+wing+'</g></svg>';
 return '<div aria-hidden="true" class="rw-show rw-show-'+kind+'"><div class="rw-rays"></div><div class="rw-sparks">'+sparks+'</div>'+circuit+
  '<div class="rw-prize">'+emblem+'<small>'+title+'</small><strong>'+amount+'</strong><span>'+caption+'</span></div></div>';
}

export function createRelay({app,transaction,current}){
 let job,blockedUntil=0,panelState,keys=[];
 const audio=createRelaySound(()=>read('mute'));
 function reset(){panelState={screen:'home',cursor:0};keys=[];}
 function leave(){job?.abort();job=null;audio.dispose();blockedUntil=0;reset();}
 reset();
 function drawLine(grid,line,count,animate){
  grid.querySelector('.rw-line')?.remove();
  grid.insertAdjacentHTML('beforeend',trace(line,count,animate));
 }
 async function run(root,command){
  if(job||(command.type==='spin'&&performance.now()<blockedUntil))return;
  const task=job=new AbortController(),{signal}=task;
  const present=()=>root.isConnected&&job===task;
  const playing=()=>present()&&!signal.aborted&&!document.hidden;
  const motion=()=>playing()&&!reduced();
  const pause=ms=>new Promise(done=>{
   if(!motion())return done();
   const timer=setTimeout(end,ms);
   function end(){clearTimeout(timer);signal.removeEventListener('abort',end);done();}
   signal.addEventListener('abort',end,{once:true});
  });
  const status=root.querySelector('.rw-result'),spin=root.querySelector('[data-rw=spin]');
  const previousLabel=spin?.textContent;
  status.textContent='Saving…';
  if(spin)spin.disabled=true;
  audio.unlock();
  audio.play(spin?'spin':'key');
  try{
   const {receipt,balance}=await transaction(command);
   if(!present())return;
   const {wins,paid}=evaluate(receipt.grid);
   const net=paid-(receipt.freeSpin?0:STAKE);
   const solved=receipt.status==='solved',open=receipt.status==='open';
   const last=receipt.freeSpin&&!receipt.freeSpins&&!open;
   if(spin&&motion()){
    spin.disabled=false;spin.dataset.rw='skip';spin.textContent='Skip';
    status.textContent=receipt.freeSpin?'Free spin · 0 XP':'Reading reels…';
    const grid=root.querySelector('.rw-grid');
    grid.innerHTML=gridHtml(receipt.grid);
    const reels=[...grid.children];
    for(const [i,reel] of reels.entries()){
     const track=reel.firstElementChild;
     track.prepend(track.cloneNode(true));
     track.firstElementChild.style.display='contents';
     track.classList.add('rw-running');
     track.style.animationDuration=(.18+i*.017)+'s';
    }
    for(const [i,reel] of reels.entries()){
     await pause(i?175:380);
     if(!motion())break;
     const track=reel.firstElementChild;
     track.classList.remove('rw-running');track.firstElementChild.remove();
     track.classList.add('rw-land');
     audio.play('land',i);
    }
    if(motion()){
     const cells=[...grid.querySelectorAll('.rw-cell')];
     const highlight=predicate=>cells.forEach((c,i)=>c.classList.toggle('rw-hit',predicate(i)));
     // Keep the complete line breakdown available after the animation.
     for(const w of wins.slice(0,3)){
      if(!motion())break;
      status.textContent='Line '+w.line+' · '+w.length+' × '+SYMBOLS[w.id]+' · '+w.xp+' XP';
      highlight(i=>Math.floor(i/3)<w.length&&LINES[w.line-1][Math.floor(i/3)]===i%3);
      drawLine(grid,w.line,w.length,true);
      await pause(500);
     }
     if(open&&motion()){
      grid.querySelector('.rw-line')?.remove();
      highlight(i=>receipt.grid[i]===5);
      status.textContent='Service call · '+receipt.grid.filter(n=>n===5).length+' tools';
      grid.classList.add('rw-call');
      audio.play('call');
      await pause(940);
     }
    }
   }else if(open&&playing())audio.play('call');
   if(!present())return;
   reset();
   const focus=root.contains(document.activeElement);
   root.outerHTML=renderRelay(balance,receipt);
   root=app.querySelector('.rw-machine');
   if(open){
    root.querySelector('.rw-panel')?.scrollIntoView({block:'nearest'});
    if(focus)root.querySelector('[data-rw=enter]')?.focus({preventScroll:true});
    return;
   }
   const next=root.querySelector('[data-rw=spin]');
   if(focus)next?.focus({preventScroll:true});
   if(!playing())return;
   const feature=async(kind,title,amount,caption,duration)=>{
    if(!motion())return;
    const grid=root.querySelector('.rw-grid');
    const label=next.textContent,disabled=next.disabled;
    next.disabled=false;next.dataset.rw='skip';next.textContent='Skip';
    grid.insertAdjacentHTML('beforeend',celebration(kind,title,amount,caption,SYMBOLS[wins[0]?.id]));
    root.classList.add('rw-lit');
    await pause(duration);
    grid.querySelector('.rw-show')?.remove();
    root.classList.remove('rw-lit');
    next.textContent=label;next.dataset.rw='spin';next.disabled=disabled;
   };
   if(solved){
    audio.play('solved');
    if(!receipt.freeSpin)await feature('award','CALL SOLVED',FREE_SPINS+' FREE SPINS','+'+SERVICE_XP+' XP  ·  BONUS UNLOCKED',2200);
    else if(!last)await feature('award','CALL SOLVED','+'+SERVICE_XP+' XP','FREE SPIN BONUS',1550);
   }else if(spin&&net>0&&!last){
    const tier=net>=100?3:net>=30?2:1;
    audio.play('win',tier);
    await feature('win',receipt.freeSpin?'FREE SPIN WIN':wins.length>1?'MULTI-LINE WIN':'LINE WIN','+'+fmt(net)+' XP',receipt.freeSpin?'ROUND TOTAL  ·  '+fmt(receipt.roundXP)+' XP':'NET WIN  ·  '+wins.length+(wins.length===1?' LINE':' LINES'),950+tier*190);
   }
   if(last&&playing()){
    if(receipt.roundXP>0){
     if(!solved)audio.play('complete');
     await feature('total','FREE SPINS COMPLETE',fmt(receipt.roundXP)+' XP','ROUND TOTAL  ·  '+FREE_SPINS+' SPINS',1900);
    }
   }
  }catch(e){
   if(!present())return;
   status.textContent=e.message;
   if(spin){spin.disabled=false;spin.dataset.rw='spin';spin.textContent=previousLabel;}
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
   if(action==='mute'){
    if(read('mute'))audio.stop();
    else{audio.unlock();audio.play('key');}
   }
   b.outerHTML=pref(action,action==='mute'?read(action):reduced());return true;
  }
  if(action==='skip'){job?.abort();audio.stop();return true;}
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
   else{
    audio.unlock();audio.play('key');
    const focus=document.activeElement===b;
    root.querySelector('.rw-panel').outerHTML=panel(receipt,panelState);
    if(focus)root.querySelector('[data-rw='+action+']')?.focus({preventScroll:true});
   }
  }
  return true;
 }
 return {handle,leave,busy:()=>!!job};
}
