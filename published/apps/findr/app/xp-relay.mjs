import {toastCSS} from './rw-toast.mjs';
import {nightCSS} from './rw-night.mjs';
import {loopCSS} from './rw-loop.mjs';
import {relayIcon,relayMarquee,reelMotionCSS} from './xp-relay-art.mjs';
import {menuFor,advanceWalkPanel,BONUS_SCENARIOS} from './xp-walk-bonus.mjs?findr_release=relay-works';
import {relayCollector,collectRelayTool} from './xp-relay-collector.mjs';
import {createRelaySound} from './xp-relay-sound.mjs?findr_release=relay-classic-focus';
import {STAKE,SERVICE_XP,FREE_SPINS,SYMBOLS,WEIGHTS,CURRENT_WEIGHTS,LOGO,TOOL,BAG_CAP,BONUS_ODDS,SCATTER_ODDS,logoRun,logoFocus,LINES,evaluate,payTable,oldRound,oldRules,replayGame,GAMES} from './xp-relay-engine.mjs?findr_release=relay-classic-focus';

const colours=['#ffe375','#63e2fe','#ff8ab8','#9ff794','#f2a1ff','#ffaf56','#70ffe1','#a4adff','#fc7564',
 '#abfa44','#67bfff','#ff686f','#ffa645','#a3fff2','#db93ff','#fdf379','#22ecd6','#aad3ff','#ff7fd3','#86ef97','#e3b3ff'];
const fmt=n=>n.toLocaleString('en-GB');
const initial=[0,2,4,1,3,0,4,5,2,3,0,1,2,1,4];
const icons=SYMBOLS.map(id=>'<span class="rw-cell" role="img" aria-label="'+(id==='logo'?'FINDR logo':id)+'">'+(id==='logo'?'<img class="rw-logo" src="./icons/icon-192.png" alt="">':relayIcon(id))+'</span>');
const button=(key,label,props='')=>'<button type="button" data-rw="'+key+'" '+props+'>'+label+'</button>';
const read=key=>{try{return localStorage.getItem('findr:relay:'+key)==='1'}catch{return false}};
const reduced=()=>read('reduce')||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pref=(name,value)=>button(name,name==='mute'?(value?'Sound off':'Sound on'):(value?'Motion reduced':'Full motion'),'aria-pressed="'+value+'"');
const points=(line,length=5)=>LINES[line-1].slice(0,length).map((row,i)=>(i*60+30)+','+(row*60+30)).join(' ');
function trace(line,length,animate=false){
 return '<svg aria-hidden="true" class="rw-line '+(animate?'is-tracing':'')+'" viewBox="0 0 300 180" preserveAspectRatio="none"><polyline pathLength="1" points="'+points(line,length)+'" stroke="'+colours[line-1]+'"/></svg>';
}
function table(old,rule){
 const legacy=rule<3,odds=legacy?WEIGHTS:CURRENT_WEIGHTS,denom=legacy?19:38;
 const count=old?9:LINES.length;
 return '<details class="rw-table"><summary>Paytable · '+count+' fixed lines</summary><p>Start at reel 1, left to right. Only the longest unbroken run of 3, 4 or 5 identical symbols pays per line. Lines may share symbols. A regular spin costs '+STAKE+' XP in total. Free spins cost 0 XP and use the same symbols, chances and line awards.</p>'+
 '<div class="rw-paths">'+LINES.slice(0,count).map((_,i)=>button('path', 'L'+(i+1)+'<svg viewBox="0 0 300 180" aria-hidden="true">'+Array.from({length:15},(_,n)=>'<circle cx="'+(30+60*Math.floor(n/3))+'" cy="'+(30+60*(n%3))+'" r="10" fill="#817e70"/>').join('')+'<polyline fill="none" stroke-width="13" points="'+points(i+1)+'" stroke="'+colours[i]+'"/></svg>','data-line="'+(i+1)+'" aria-label="Show line '+(i+1)+'"')).join('')+'</div><output data-path-info>Tap a line to inspect its route.</output>'+
 '<table><caption>XP per line · base symbol weight</caption><thead><tr><th>Symbol</th><th>Odds</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>'+payTable(old).map((row,i)=>'<tr><th>'+icons[i]+SYMBOLS[i]+'</th><td>'+odds[i]+'/'+denom+'</td>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
 '<p>'+(legacy?icons[TOOL]+' Existing reward round keeps the original tool trigger (4.12% of spins).':rule===3?icons[LOGO]+' Existing round keeps its three-logo scatter rule ('+(SCATTER_ODDS*100).toFixed(2)+'%).':icons[LOGO]+' Four consecutive FINDR logos on the same horizontal row reveal a random bonus. A separate linked draw gives a fixed '+(BONUS_ODDS*100).toFixed(2)+'% chance per spin (65 in 10,000); on other spins a four-logo run cannot land. The base symbol weights above apply to unreserved cells. ')+(!legacy?icons[TOOL]+' Each collected tool banks 1 XP, up to '+BAG_CAP+' XP; a qualifying logo bonus pays out the toolbag. Neither symbol pays on ordinary lines.':'')+' Solve the bonus for '+SERVICE_XP+' XP and '+FREE_SPINS+' free spins. Free spins run automatically 1.75× faster, with pause. Only earned free spins run automatically. Bonuses during reward spins can earn another '+SERVICE_XP+' XP, with no extra spins. A wrong answer or exit earns no extra bonus XP. Camera focus and reel timing are visual only; they never change the result.</p></details>';
}
function result(receipt){
 if(!receipt)return '<strong>Ready for shift</strong>Match 3 or more from the left on any line.';
 const {wins,paid}=evaluate(receipt.grid,oldRules(receipt),receipt.version??0);
 if(receipt.status==='open')return '<strong>'+bonusName(receipt)+' in progress</strong>'+(receipt.freeSpin?'Reward spin':STAKE+' XP spent')+' · '+paid+' XP from lines'+(receipt.bagPaid?' · '+receipt.bagPaid+' XP toolbag paid':'');
 const extra=receipt.status==='solved'?SERVICE_XP:0,total=paid+extra+(receipt.bagPaid??0),net=total-(receipt.freeSpin?0:STAKE);
 const name=bonusName(receipt);
 const service={solved:name+' solved · +'+SERVICE_XP+' XP'+(receipt.freeSpins===FREE_SPINS?' · '+FREE_SPINS+' free spins':''),missed:name+' missed · +0 XP',exited:name+' exited · +0 XP',open:name+' in progress',none:''}[receipt.status];
 return '<strong class="'+(net>0?'rw-positive':'')+'">'+(wins.length?wins.length+' line'+(wins.length===1?'':'s')+' · ':'')+total+' XP paid · '+(receipt.freeSpin?'Free spin':net<0?'Net loss '+(-net)+' XP':net===0?'Break even':'Net +'+net+' XP')+'</strong>'+service+(receipt.bagPaid?' · '+receipt.bagPaid+' XP from toolbag':'')+
 (wins.length?'<div class="rw-receipt">'+wins.map(w=>button('inspect','L'+w.line+' · '+SYMBOLS[w.id]+' ×'+w.length+' · '+w.xp+' XP','style="border-color:'+colours[w.line-1]+'" data-line="'+w.line+'"')).join('')+'</div>':'');
}
function servicePanel(receipt,state={screen:'home',cursor:0}){
 const menu=menuFor(state.screen,receipt.call);
 return '<section class="rw-panel"><small>PRACTICE PANEL · +'+SERVICE_XP+' XP'+(receipt.freeSpin?'':' + '+FREE_SPINS+' FREE SPINS')+'</small><h2>Panel Service Call</h2><p>'+BONUS_SCENARIOS[receipt.call][1]+'</p><div role="status" class="rw-lcd"><b>'+menu.title+'</b>'+menu.items.map((s,i)=>'<span class="'+(i===state.cursor?'focus':'')+'">'+(i===state.cursor?'› ':'')+s+'</span>').join('')+'</div><div class="rw-keys">'+button('back','Home')+button('up','▲','aria-label="Up"')+button('down','▼','aria-label="Down"')+button('enter','Enter')+'</div><p>Open View status, find the record, then select your answer. One attempt.</p>'+button('exit','End call · no bonus')+'</section>';
}
const bonusName=r=>GAMES[r.call]?.title??'Panel Service Call';
const hints={
 toast:'Practise reading the event type and location in a fire panel log.',
 night:'Explore the difference between a live camera feed and recorded footage.',
 loop:'Try tracing the location of a loop fault in a panel course.',
 panel:'Practise finding the difference between active faults and historic events.'
};
function panel(receipt,state){
 const game=GAMES[receipt.call];
 if(!game)return servicePanel(receipt,state);
 return `<section class="rw-panel rw-challenge">
   <small>BONUS · +${SERVICE_XP} XP${receipt.freeSpin?'':' + '+FREE_SPINS+' REWARD SPINS'}</small>
   <h2>${game.title}</h2><p>${game.brief}</p>
   <div class="rw-stage">${game.html(replayGame(receipt))}</div>
   ${button('exit','Leave game · no bonus')}
  </section>`;
}
function lessonLink(receipt){
 if(!receipt||!['solved','missed'].includes(receipt.status))return '';
 const topic=receipt.call==='night'?'#quizzes/callouts':'#training';
 return '<a class="rw-tip" href="'+topic+'">'+(hints[receipt.call]??hints.panel)+' →</a>';
}
function dispatchArt(r){
 const lights=Array.from({length:16},(_,i)=>`<path d="M${i*26} 77v-${14+i*27%39}h24V77" fill="${i%2?'#21465f':'#283d5d'}"/><path d="M${i*26+6} 70v-${8+i*27%39}m10 7V70" stroke="#ffc264" stroke-width="4" stroke-dasharray="3 5"/>`).join('');
 return `<div class="rw-deploy" aria-hidden="true"><small>BONUS UNLOCKED</small>
  <strong>${bonusName(r)}</strong><svg viewBox="0 0 400 116">
   <g class="rw-sky">${lights}</g>
   <path d="M0 78H400" stroke="#78d9ed" stroke-width="2"/><path d="M0 103H400" stroke="#ffe5ac" stroke-width="4" stroke-dasharray="36 21"/>
   <g class="rw-van"><ellipse cx="173" cy="96" rx="77" ry="5" fill="#090e17"/>
    <g stroke="#101824" stroke-width="3" stroke-linejoin="round">
     <path d="M111 83V29Q111 21 119 21H194L212 28 232 60 249 66V86H111Z" fill="#ffbd29"/>
     <path d="M112 28H184V63H112" fill="#ffe687"/>
     <path d="M194 32H209L225 59H194Z" fill="#266686"/>
     <path d="M198 34H204L218 56H211Z" fill="#b1fcff" stroke="none"/>
     <path d="M110 68H249V80H110Z" fill="#eb5637"/>
     <path d="M118 74H235" stroke="#fff7a7" stroke-dasharray="12" stroke-width="8"/>
     <path d="M110 82H250V88H110Z" fill="#728199"/>
     <path d="M116 20V11H182V20M108 9H193" stroke="#d5deed" stroke-width="4"/>
     <path d="M197 21V11Q204 6 211 11V22Z" fill="#66f5fa"/>
     <path d="M250 70L322 55V85L250 77" fill="#fff58d66" stroke="none"/>
     <path d="M145 33H165L150 47H159L134 60 143 48H133Z" fill="#151c2e"/>
     ${[138,219].map(x=>`<g transform="translate(${x} 85)"><circle r="14" fill="#142136"/><circle r="8" fill="#bac9d8"/><path d="M-5 0H5M0-5V5" stroke="#284054" class="rw-wheel"/></g>`).join('')}
    </g>
   </g>
  </svg></div>`;
}
function gridHtml(grid,legacy=false){
 return Array.from({length:5},(_,i)=>'<div class="rw-reel"><div>'+grid.slice(i*3,i*3+3).map(n=>icons[legacy&&n===LOGO?TOOL:n]).join('')+'</div></div>').join('');
}

function strip(receipt){
 const left=receipt?.freeSpins||0;
 if(!left&&!receipt?.freeSpin)return '<i></i> 05 REELS &nbsp; / &nbsp; '+(oldRound(receipt)?'09':LINES.length)+' LINES <i></i>';
 const lamps=Array.from({length:FREE_SPINS},(_,i)=>'<i class="rw-lamp'+(i<left?' lit':'')+'"></i>').join('');
 const text=left?left+' FREE SPIN'+(left===1?'':'S'):receipt.status==='open'?'LAST FREE SPIN':'ROUND TOTAL';
 return '<span class="rw-meter">'+lamps+'</span>'+text+'<b>'+fmt(receipt.roundXP)+' XP</b>';
}
export function renderRelay(balance,receipt){
 const call=receipt?.status==='open',free=receipt?.freeSpins>0;
 const round=free||!!receipt?.freeSpin,cost=free?0:STAKE;
 const label=free?'FREE SPIN':'SPIN';
 const rule=receipt&&(free||call)?receipt.version??0:4;
 return '<section class="rw-machine'+(round?' rw-round':'')+(reduced()?' rw-reduced':'')+'" aria-label="Relay Works"><style>'+reelMotionCSS+toastCSS+nightCSS+loopCSS+'</style><div class="rw-marquee">'+relayMarquee()+'</div><div class="rw-strip">'+strip(receipt)+'</div>'+
 (call?panel(receipt):'<div class="rw-grid">'+gridHtml(receipt?.grid||initial,!!receipt&&!(receipt.version>=3))+'</div>')+
 relayCollector(receipt?.bag??0,rule===3?3:4)+'<div class="rw-console"><div><small>BALANCE</small><b data-rw-balance>'+fmt(balance)+' XP</b></div>'+
 (call?'':'<div><small>NEXT SPIN</small><b>'+cost+' XP</b></div>'+button('spin',label,balance<cost?'disabled':free?'class="rw-free"':''))+'</div>'+
 (balance<cost&&!call?'<p>'+STAKE+' XP required. <a href="#training">Earn XP on a course</a></p>':'')+
 '<div role="status" class="rw-result">'+result(receipt)+'</div>'+lessonLink(receipt)+(free&&!call?button('auto','Pause free spins','aria-pressed="true"'):'')+'<div class="rw-switches">'+pref('mute',read('mute'))+pref('reduce',reduced())+'</div>'+table(oldRound(receipt),rule)+'<p class="rw-fine">Only XP earned in FINDR. No cash value, purchases of XP, transfers or cash-outs.</p></section>';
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
 const emblem=kind==='miss'?'<div class="rw-trio">'+relayIcon('service')+'</div>':kind==='win'?'<div class="rw-trio">'+relayIcon(symbol).repeat(3)+'</div>':medallion;
 const wing='<path d="M0 32H38L54 16H96L109 29H124M14 49H51L66 34H89L103 48H118M0 62H30L38 54H54"/>'+
  '<circle cx="124" cy="29" r="3"/><circle cx="118" cy="48" r="3"/>';
 const circuit='<svg class="rw-circuit" viewBox="0 0 360 80" fill="none" stroke="currentColor" stroke-width="2">'+wing+'<g transform="translate(360) scale(-1 1)">'+wing+'</g></svg>';
 return '<div aria-hidden="true" class="rw-show rw-show-'+kind+'"><div class="rw-rays"></div><div class="rw-sparks">'+sparks+'</div>'+circuit+
  '<div class="rw-prize">'+emblem+'<small>'+title+'</small><strong>'+amount+'</strong><span>'+caption+'</span></div></div>';
}

export function createRelay({app,transaction,current}){
 let job,blockedUntil=0,panelState,keys=[],autoTimer=null,autoPaused=false;
 const autoControl=()=>{const root=app.querySelector('.rw-machine'),b=root?.querySelector('[data-rw=auto]');if(b){b.textContent=autoPaused?'Resume free spins':'Pause free spins';b.setAttribute('aria-pressed',String(!autoPaused));}};
 function clearAuto(){if(autoTimer!==null)clearTimeout(autoTimer);autoTimer=null;}
 function autostart(){clearAuto();autoControl();const r=current();if(autoPaused||job||document.hidden||!r?.freeSpins||r.status==='open'||!app.querySelector('.rw-machine'))return;
  autoTimer=setTimeout(()=>{autoTimer=null;const latest=current(),root=app.querySelector('.rw-machine');if(!autoPaused&&!job&&!document.hidden&&root?.isConnected&&latest?.freeSpins>0&&latest.status!=='open')void run(root,{type:'spin',id:latest.id});},Math.max(420,blockedUntil-performance.now()+10));}
 function visibility(){if(document.hidden)clearAuto();else autostart();}
 document.addEventListener('visibilitychange',visibility);
 const audio=createRelaySound(()=>read('mute'));
 function reset(){panelState={screen:'home',cursor:0};keys=[];}
 function leave(){clearAuto();autoPaused=false;job?.abort();job=null;audio.dispose();blockedUntil=0;reset();}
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
  let speed=1,success=false;
  const pause=ms=>new Promise(done=>{
   if(!motion())return done();
   const timer=setTimeout(end,ms/speed);
   function end(){clearTimeout(timer);signal.removeEventListener('abort',end);done();}
   signal.addEventListener('abort',end,{once:true});
  });
  const status=root.querySelector('.rw-result'),spin=root.querySelector('[data-rw=spin]');
  const previousLabel=spin?.textContent;
  if(command.type!=='play')status.textContent='Saving…';
  if(spin)spin.disabled=true;
  audio.unlock();
  audio.play(spin?'spin':command.type==='play'?current().call:'key');
  try{
   const {receipt,balance}=await transaction(command);
   success=true;speed=receipt.freeSpin?1.75:1;
   if(!present())return;
   const {wins,paid}=evaluate(receipt.grid,oldRules(receipt),receipt.version??0);
   const net=paid-(receipt.freeSpin?0:STAKE);
   const solved=receipt.status==='solved',open=receipt.status==='open';
   const last=receipt.freeSpin&&!receipt.freeSpins&&!open;
   if(spin&&motion()){
    spin.disabled=false;spin.dataset.rw='skip';spin.textContent='Skip';
    status.textContent=receipt.freeSpin?'Free spin · 0 XP':'Reading reels…';
    const grid=root.querySelector('.rw-grid');
    grid.innerHTML=gridHtml(receipt.grid,!(receipt.version>=3));
    const reels=[...grid.children];
    for(const [i,reel] of reels.entries()){
     const track=reel.firstElementChild;
     // A full strip of all seven symbols rolls ahead of the saved result.
     const strip=document.createElement('div');
     strip.style.display='contents';
     strip.innerHTML=Array.from({length:9},(_,j)=>icons[(i+j)%icons.length]).join('');
     track.prepend(strip);
     track.classList.add('rw-running');
     track.style.animationDuration=((.29+i*.017)/speed)+'s';
    }
    // Classic's focus treatment: gold outline on the rolling reel, dim
    // surrounding reels, camera push-in and a short state-driven tone.
    const clearFocus=()=>{
     delete grid.dataset.focusLevel;delete grid.dataset.focusReel;
     grid.style.removeProperty('--rw-focus-x');
     root.classList.remove('rw-focus-active');
     for(const reel of reels)reel.classList.remove('rw-focus-reel','rw-focus-landed');
     grid.querySelectorAll('.rw-focus-logo').forEach(cell=>cell.classList.remove('rw-focus-logo'));
     audio.stopFocus();
    };
    try{
     for(const [i,reel] of reels.entries()){
      const f=logoFocus(receipt.grid,i,receipt.version);
      clearFocus();
      if(f.level&&motion()){
       root.classList.add('rw-focus-active');
       grid.dataset.focusLevel=String(f.level);grid.dataset.focusReel=String(i);
       grid.style.setProperty('--rw-focus-x',(i*20+10)+'%');
       reel.classList.add('rw-focus-reel');
       for(let c=i-f.run;c<i;c++){
        reels[c].classList.add('rw-focus-landed');
        reels[c].querySelectorAll('.rw-cell')[f.row]?.classList.add('rw-focus-logo');
       }
       reel.firstElementChild.style.animationDuration=((.47+f.level*.12+i*.017)/speed)+'s';
       status.textContent=f.run>=4?'Four FINDR logos aligned':f.run===1?'FINDR logo landed':f.run+' FINDR logos aligned';
       audio.play('focus',f.level);
      }
      await pause((i?175:380)+f.delay);
      if(!motion())break;
      audio.stopFocus();
      const track=reel.firstElementChild;
      track.classList.remove('rw-running');track.firstElementChild.remove();
      track.classList.add('rw-land');
      audio.play('land',i);
     }
    }finally{clearFocus();}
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
     if(receipt.version>=3&&motion()){
      const tools=cells.filter((_,i)=>receipt.grid[i]===TOOL);
      if(tools.length){status.textContent=tools.length+' tool'+(tools.length===1?'':'s')+' collected';for(const cell of tools){if(!motion())break;await collectRelayTool(root,cell,speed,signal);audio.play('key');}}
     }
     if(open&&motion()){
      grid.querySelector('.rw-line')?.remove();
      const run=receipt.version===4?logoRun(receipt.grid):receipt.grid.map((n,i)=>n===LOGO?i:-1).filter(n=>n>=0);
      highlight(i=>run.includes(i));
      status.textContent=bonusName(receipt)+' · '+run.length+(receipt.version>=3?' FINDR logos':' tools');
      grid.classList.add('rw-call');
      audio.play('call');
      await pause(520);
      if(motion()){
       grid.insertAdjacentHTML('beforeend',dispatchArt(receipt));
       await pause(1550);
      }
     }
    }
   }else if(spin&&open&&playing())audio.play('call');
   if(!present())return;
   if(open&&command.type==='play'){
    const stage=root.querySelector('.rw-stage');
    const focus=stage.contains(document.activeElement);
    stage.innerHTML=GAMES[receipt.call].html(replayGame(receipt));
    root.querySelector('[data-rw-balance]').textContent=fmt(balance)+' XP';
    status.innerHTML=result(receipt);
    if(focus)([...stage.querySelectorAll('button')].find(b=>b.dataset.pick===command.key)||stage.querySelector('button'))?.focus({preventScroll:true});
    return;
   }
   reset();
   const focus=root.contains(document.activeElement);
   root.outerHTML=renderRelay(balance,receipt);
   root=app.querySelector('.rw-machine');
   if(open){
    root.querySelector('.rw-panel')?.scrollIntoView({block:'nearest'});
    if(focus)root.querySelector('[data-rw=enter], [data-rw=play]')?.focus({preventScroll:true});
    return;
   }
   const next=root.querySelector('[data-rw=spin]');
   if(focus)next?.focus({preventScroll:true});
   if(!playing())return;
   const feature=async(kind,title,amount,caption,duration)=>{
    if(!motion())return;
    const grid=root.querySelector('.rw-grid');
    const label=next.textContent,disabled=next.disabled;
    // Skip never changes the recorded result.
    next.disabled=false;next.dataset.rw='skip';next.textContent='Skip';
    grid.insertAdjacentHTML('beforeend',celebration(kind,title,amount,caption,SYMBOLS[wins[0]?.id]));
    root.classList.add('rw-lit');
    await pause(duration);
    grid.querySelector('.rw-show')?.remove();
    root.classList.remove('rw-lit');
    next.textContent=label;next.dataset.rw='spin';next.disabled=disabled;
   };
   if(receipt.status==='missed'){
    audio.play('missed');
    await feature('miss',bonusName(receipt),'NO BONUS','Attempt complete',1100);
   }
   if(solved){
    audio.play('solved');
    if(!receipt.freeSpin)await feature('award',GAMES[receipt.call]?'GAME CLEARED':'CALL SOLVED',FREE_SPINS+' FREE SPINS','+'+SERVICE_XP+' XP  ·  BONUS UNLOCKED',2200);
    else if(!last)await feature('award',GAMES[receipt.call]?'GAME CLEARED':'CALL SOLVED','+'+SERVICE_XP+' XP','FREE SPIN BONUS',1550);
   }else if(spin&&net>0&&!last){
    const tier=net>=100?3:net>=30?2:1;
    audio.play('win',tier);
    await feature('win',wins.some(w=>w.length===5)?'FULL CIRCUIT':receipt.freeSpin?'FREE SPIN WIN':wins.length>1?'MULTI-LINE WIN':'LINE WIN','+'+fmt(net)+' XP',receipt.freeSpin?'ROUND TOTAL  ·  '+fmt(receipt.roundXP)+' XP':'NET WIN  ·  '+wins.length+(wins.length===1?' LINE':' LINES'),950+tier*190);
   }
   if(last&&playing()){
    if(receipt.roundXP>0){
     if(!solved)audio.play('complete');
     await feature('total','FREE SPINS COMPLETE',fmt(receipt.roundXP)+' XP','ROUND TOTAL  ·  '+FREE_SPINS+' SPINS',1900);
    }
   }
  }catch(e){
   if(!present())return;
   success=false;status.textContent=e.message;
   if(spin){spin.disabled=false;spin.dataset.rw='spin';spin.textContent=previousLabel;}
   reset();
   if(root.querySelector('.rw-panel'))root.querySelector('.rw-panel').outerHTML=panel(current());
  }finally{
   if(task===job){job=null;blockedUntil=performance.now()+360;if(success)autostart();else{clearAuto();autoPaused=true;autoControl();}}
  }
 }
 function handle(e){
  const b=e.target.closest?.('[data-rw]'),root=b?.closest('.rw-machine');
  if(!root||root.closest('dialog'))return false;
  const action=b.dataset.rw,receipt=current();
  if(action==='mute'||action==='reduce'){
   try{localStorage.setItem('findr:relay:'+action,read(action)?'0':'1');}catch{return true;}
   if(action==='reduce'){
    root.classList.toggle('rw-reduced',!!reduced());
    if(reduced())job?.abort();
   }
   if(action==='mute'){
    if(read('mute'))audio.stop();
    else{audio.unlock();audio.play('key');}
   }
   b.outerHTML=pref(action,action==='mute'?read(action):reduced());return true;
  }
  if(action==='skip'){job?.abort();audio.stop();return true;}
  if(action==='auto'){autoPaused=!autoPaused;autoControl();if(autoPaused)clearAuto();else autostart();return true;}
  if(job)return true;
  if(action==='path'||action==='inspect'){
   const line=Number(b.dataset.line);
   const count=action==='path'?5:evaluate(receipt.grid,oldRules(receipt),receipt.version??0).wins.find(w=>w.line===line).length;
   if(action==='path'){
    root.querySelector('[data-path-info]').textContent='L'+line+' · '+LINES[line-1].map(i=>['Top','Middle','Bottom'][i]).join(' → ');
    root.querySelectorAll('[data-rw=path]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   }
   const grid=root.querySelector('.rw-grid');
   if(grid){
    drawLine(grid,line,count,!reduced());
    grid.querySelectorAll('.rw-cell').forEach((c,i)=>c.classList.toggle('rw-hit',Math.floor(i/3)<count&&LINES[line-1][Math.floor(i/3)]===i%3));
    if(action==='path')grid.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'});
   }
   return true;
  }
  const id=receipt?.id??0;
  if(action==='spin'){clearAuto();void run(root,{type:action,id});}
  else if(action==='exit')void run(root,{type:action,id});
  else if(action==='play'&&receipt?.status==='open'&&GAMES[receipt.call])void run(root,{type:action,id,key:b.dataset.pick});
  else if(receipt?.status==='open'&&!GAMES[receipt.call]){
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
 return {handle,leave,autostart,busy:()=>!!job};
}
