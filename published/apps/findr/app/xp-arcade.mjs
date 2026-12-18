import {ARCADE_PANELS} from './xp-arcade-catalogue.mjs?findr_release=bonus-countdown';
export const ARCADE_STAKE=15;
export const SLOT_PAYOUT=5000;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=value=>Number(value).toLocaleString('en-GB');
const panelsById=new Map(ARCADE_PANELS.map(panel=>[panel.id,panel]));
const LOGO={id:'findr-logo',title:'FINDR',icon:'./icons/icon-192.png'};
const JACKPOT={id:'findr-jackpot',title:'JACKPOT',face:'5K'};
// Cumulative boundaries out of 10,000: jackpot, logo trio, maker, panel, pair, single logo.
const bands=Object.freeze([5,105,905,8205,8705,9705]);
const weights=ARCADE_PANELS.map(p=>Math.max(1,Math.floor(5000/(p.menus+3)**.9)));
const total=weights.reduce((a,b)=>a+b,0);
const brand=p=>p.title.split(' ')[0].toLowerCase();
const groups=new Map();
for(const p of ARCADE_PANELS){
 const key=brand(p);
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(p);
}
const combos=[...groups.values()].filter(g=>g.length>=3);
export function uniformDraw(size,fill=word=>globalThis.crypto.getRandomValues(word)){
 if(!Number.isSafeInteger(size)||size<1||size>2**32)throw new RangeError('Invalid draw size');
 const bound=Math.floor(2**32/size)*size,word=new Uint32Array(1);
 do {fill(word);} while(word[0]>=bound);
 return word[0]%size;
}
export function slotAward(kind,panelId){
 if(kind==='jackpot')return SLOT_PAYOUT;
 if(kind==='logo'||kind==='combo'||kind==='pair')return ARCADE_STAKE;
 if(kind==='menu')return panelsById.get(panelId)?.menus??null;
 if(kind==='miss'||kind==='catch')return 0;
 return null;
}
export function settleArcadeSpin(kind,panelId,remaining=0){
 const award=slotAward(kind,panelId);
 if(award===null||!Number.isInteger(remaining)||remaining<0||remaining>5)throw Error('Invalid arcade outcome');
 const multiplier=remaining>0&&(kind==='jackpot'||kind==='menu')?2:1;
 return {paid:award*multiplier,multiplier,boost:kind==='pair'?5:Math.max(0,remaining-1)};
}
const sample=(source,draw)=>{
 const available=[...source];
 return [0,1,2].map(()=>available.splice(draw(available.length),1)[0]);
};
export function slotResult(draw=uniformDraw){
 const spin=draw(10000);
 let kind,panel,reels;
 if(spin<bands[0]){kind='jackpot';panel=JACKPOT;}
 else if(spin<bands[1]){kind='logo';panel=LOGO;}
 else if(spin<bands[2]){kind='combo';reels=sample(combos[draw(combos.length)],draw);}
 else if(spin<bands[3]){
  kind='menu';
  let pick=draw(total);
  const index=weights.findIndex(w=>(pick-=w)<0);
  panel=ARCADE_PANELS[index];
 }else if(spin<bands[4]){
  kind='pair';
  const [match,other]=sample(ARCADE_PANELS,draw);
  reels=[match,match,match];
  reels[draw(3)]=other;
 }else{
  kind=spin<bands[5]?'catch':'miss';
  const pool=[...groups.values()];
  reels=sample(pool,draw).map(g=>g[draw(g.length)]);
  if(kind==='catch')reels[draw(3)]=LOGO;
 }
 return {game:'slot',stake:ARCADE_STAKE,kind,panelId:panel?.id,reels:reels??[panel,panel,panel],payout:slotAward(kind,panel?.id)};
}
const panelFace=panel=>panel.face?'<b class="findr-reel__jackpot">'+esc(panel.face)+'</b>'
 : '<img src="'+(panel.icon??'./panels/'+encodeURIComponent(panel.image))+'" alt="" width="96" height="52">';
// Adjacent rows are scenery only: six distinct panels, excluding the actual payline.
const windowFaces=reels=>{
 const scenery=ARCADE_PANELS.filter(p=>!reels.includes(p));
 return reels.map((panel,i)=>{
  const seed=[...panel.id].reduce((n,c)=>n+c.charCodeAt(0),0);
  const take=s=>scenery.splice(s%scenery.length,1)[0];
  return [take(seed+i*17),panel,take(seed+i*31+19)];
 });
};
const cell=(panel,kind='')=>'<span class="findr-reel__symbol '+kind+'" data-face="'+esc(panel.id)+'"'+(kind==='is-preview'?' aria-hidden="true"':'')+'>'+panelFace(panel)+'<span>'+esc(panel.title.split(' · ').at(-1))+'</span></span>';
const settled=column=>column.map((p,i)=>cell(p,i===1?'is-centre':'is-preview')).join('');
const reelRow=()=>`<div class="findr-reels" aria-label="Three reels; only the centre row counts">
 <div class="findr-reels__numbers" aria-hidden="true"><span>01</span><span>02</span><span>03</span></div>
 <div class="findr-reels__row">${windowFaces(ARCADE_PANELS.slice(0,3)).map((column,i)=>`<div class="findr-reel" data-arcade-reel="${i}" role="group" aria-label="Reel ${i+1}: ${esc(column[1].title)}"><div class="findr-reel__track">${settled(column)}</div></div>`).join('')}<div class="findr-reels__line" aria-hidden="true"></div></div><div class="findr-reels__label">Centre row pays</div></div>`;
async function animateReels(scope,reels){
 const rack=scope.querySelector('.findr-reels'),windows=[...rack.querySelectorAll('[data-arcade-reel]')],columns=windowFaces(reels);
 rack.dataset.result='rolling';
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 await Promise.all(windows.map(async(win,i)=>{
  win.removeAttribute('data-sack-caught');
  const track=win.firstElementChild, final=settled(columns[i]);
  if(!reduced&&typeof track.animate==='function'){
   const height=track.firstElementChild?.getBoundingClientRect().height;
   if(height>0){
    const route=Array.from({length:7},(_,step)=>ARCADE_PANELS[(i*29+step*7+4)%ARCADE_PANELS.length]);
    const offset=(track.children.length+route.length)*height;
    track.insertAdjacentHTML('beforeend',route.map(p=>cell(p,'is-preview')).join('')+final);
    const ride=track.animate([{transform:'translateY(0)'},{transform:`translateY(-${offset}px)`}],
     {duration:650+i*165,easing:'cubic-bezier(.3,0,.27,1)',fill:'forwards'});
    await ride.finished.catch(()=>{});
    ride.cancel();
   }
  }
  track.innerHTML=final;
  win.dataset.symbol=reels[i].id;
  win.setAttribute('aria-label','Reel '+(i+1)+': '+reels[i].title);
 }));
}
const sackLabel=n=>n?(n+' logo'+(n===1?'':'s')+' banked'):'Toolbag empty';
const collector=(xp,count)=>`<aside class="findr-sack" aria-label="Logo collector">
 <svg viewBox="0 0 100 112" class="findr-sack__engineer" aria-hidden="true" focusable="false">
 <ellipse cx="67" cy="103" rx="31" ry="6" fill="#0008"/>
 <path d="M53 73l-4 21-9 5v4h19l5-15 7 13h15v-4l-9-4-4-20" fill="#292633" stroke="#62523d" stroke-width="2"/>
 <path d="M53 47q9-6 19 0l6 27H51z" fill="#ecb740" stroke="#3e2c0f" stroke-width="2"/>
 <path d="M57 49l3 22m8-22 2 22m-17-9h23" stroke="#fff0a0" stroke-width="2" opacity=".85"/>
 <path d="M53 52l-9 8-9-4m39-2 5 13" fill="none" stroke="#cf875f" stroke-width="6" stroke-linecap="round"/>
 <circle cx="63" cy="35" r="11" fill="#cf875f" stroke="#412518" stroke-width="2"/>
 <path d="M50 34q1-13 12-14 12 0 14 12l-6 3-13-2-6 3" fill="#f9c64f" stroke="#574010" stroke-width="2"/>
 <path d="M57 22q5-5 13-1m-19 13h24" stroke="#ffec95" stroke-width="2" stroke-linecap="round"/>
 <path d="M56 38h1m10 0h1m-10 5 7 1" stroke="#4e2d20" stroke-width="1.6" stroke-linecap="round"/>
 <path d="M42 68 19 30" stroke="#35232b" stroke-width="6" stroke-linecap="round"/>
 <path d="M40 66 19 30" stroke="#cf5054" stroke-width="3" stroke-linecap="round"/>
 <path d="m31 51 3 5m-10-16 3 5" stroke="#f8d8cf" stroke-width="1.3"/>
 <path d="M5 14h24l-3 15q-2 3-9 3t-9-3z" fill="#c73340" stroke="#72202b" stroke-width="2"/>
 <ellipse cx="17" cy="14" rx="12" ry="4.2" fill="#160f14" stroke="#ff7f78" stroke-width="2.3"/>
 <path d="M10 18l2 7m3-6 1 7" stroke="#fba195" stroke-width="1.3"/>
 <circle cx="17" cy="14" r="1" fill="transparent" data-sack-cup=""/>
 <path d="m40 63-3-5" stroke="#cf875f" stroke-width="4" stroke-linecap="round"/>
 <path d="M75 78v-7q0-5 6-5h4q6 0 6 5v7" fill="none" stroke="#e8b457" stroke-width="2.8" stroke-linecap="round"/>
 <path d="M68 81h29l2 19q0 4-4 4H70q-4 0-4-4z" fill="#25252a" stroke="#a78451" stroke-width="2"/>
 <path d="m68 81 5-5h19l5 5-5 5H74z" fill="#110f12" stroke="#edb65b" stroke-width="1.6"/>
 <path d="M81 77v-7m8 7 4-9" stroke="#afbcc3" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M77 89h13v9H77z" fill="#70451e" stroke="#d9994a" stroke-width="1.4"/>
 <path d="M70 87v12m24-12v12" stroke="#a27946" stroke-width="1.4"/>
 <path d="M82 92h4" stroke="#ffe3a2" stroke-width="1.8" stroke-linecap="round"/>
 <circle data-sack-anchor cx="84" cy="81" r="1" fill="transparent"/>
 </svg>
 <div><small>LOGO TOOLBAG</small><strong data-sack-score>${fmt(xp)} XP</strong><small data-sack-count>${sackLabel(count)}</small></div></aside>`;
async function collectLogo(scope){
 const symbol=scope.querySelector('[data-symbol="findr-logo"] .is-centre img'),anchor=scope.querySelector('[data-sack-anchor]'),cup=scope.querySelector('[data-sack-cup]');
 if(!symbol||!anchor||!cup)return;
 const from=symbol.getBoundingClientRect(),to=anchor.getBoundingClientRect(),bucket=cup.getBoundingClientRect();
 if(from.width<=0||!symbol.animate||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const chip=symbol.cloneNode();
 chip.className='findr-sack__chip';
 Object.assign(chip.style,{left:(from.left+from.width/2-14)+'px',top:(from.top+from.height/2-14)+'px'});
 document.body.append(chip);
 const dx=r=>r.left+r.width/2-from.left-from.width/2,dy=r=>r.top+r.height/2-from.top-from.height/2;
 try{await chip.animate([{transform:'translate(0,0)'},{transform:'translate('+dx(bucket)+'px,'+dy(bucket)+'px) scale(.55)',offset:.57},{transform:'translate('+dx(to)+'px,'+dy(to)+'px) scale(.18)',opacity:.65}],{duration:520,easing:'ease-in-out'}).finished.catch(()=>{});}
 finally{chip.remove();}
}
const describe=(roll,receipt)=>{
 const boosted=receipt.multiplier===2?'2× boost · ':'';
 if(roll.kind==='pair')return 'Two matching panels: 15 XP refunded. 2× winnings for the next five spins.';
 if(roll.kind==='catch')return 'Logo caught! '+fmt(receipt.catchXP)+' XP added to the toolbag.';
 if(roll.kind==='logo'){
  const fill=receipt.newBonus?'Three FINDR logos! Bonus Lab unlocked.':'Three FINDR logos.';
  return fill+' 15 XP returned.'+(receipt.sackPaid?' Toolbag prize: '+fmt(receipt.sackPaid)+' XP.':'');
 }
 if(roll.kind==='combo')return 'Same maker, three different emulators. 15 XP returned.';
 if(roll.kind==='jackpot')return boosted+'Jackpot: '+fmt(receipt.paid)+' XP paid.';
 if(roll.kind==='menu')return boosted+panelsById.get(roll.panelId).title+' match: '+fmt(receipt.paid)+' XP paid.';
 return 'No match.';
};
const boostLabel=n=>n>0?'2× winnings · '+n+' spin'+(n===1?'':'s')+' left':'';
export function renderXpArcade(balance,boost=0,collectorXP=0,collectorCount=0){
 const amount=Math.max(0,Number(balance)||0),broke=amount<ARCADE_STAKE;
 return `<section class="findr-arcade" aria-labelledby="findr-arcade-title">
 <header class="findr-arcade__head"><div class="findr-arcade__brand"><img src="./icons/icon-192.png" alt="" width="23" height="23">FINDR</div><h2 id="findr-arcade-title">XP Arcade</h2><p>3 reels · 1 payline</p></header>
 <div class="findr-arcade__card">
 ${reelRow()}
 <div class="findr-arcade__deck">${collector(collectorXP,collectorCount)}<div class="findr-arcade__wallet"><small>XP BALANCE</small><span class="findr-arcade__balance" data-arcade-balance aria-label="Rank XP balance">${fmt(amount)} XP</span></div></div>
 <p class="findr-arcade__boost" data-arcade-boost ${boost?"":"hidden"}>${boostLabel(boost)}</p>
 <button class="findr-arcade__spin" type="button" data-xp-arcade="slot" aria-label="Spin for 15 XP"${broke?' disabled':''}><span>Spin</span><small>15 XP</small></button><p class="findr-arcade__low" data-arcade-low ${broke?'':'hidden'}>You need at least 15 XP to play.</p>
 <div class="findr-arcade__result" data-arcade-result="slot" role="status" aria-live="polite"></div>
 <details class="findr-arcade__paytable"><summary>Paytable &amp; odds</summary>
 <p>One linked draw across three reels. The centre row is the only payline. Each spin costs 15 XP. Single logos grow the toolbag without paying immediately. The size of the toolbag doesn’t change the odds of matching three logos.</p>
 <ul><li><strong>73% Panel match:</strong> three of the same emulator pay 1 XP for each entry in its published Menu Map. Smaller maps land more often. Some matches pay less than the 15 XP stake.</li>
 <li><strong>8% Maker combo:</strong> three different models from one maker return 15 XP.</li>
 <li><strong>1% Three FINDR logos:</strong> three logos return 15 XP, pay out the toolbag, and can unlock the Bonus Lab once per level.</li>
 <li><strong>0.05% Jackpot:</strong> three gold 5K tiles pay 5,000 XP total.</li><li><strong>5% Pair:</strong> exactly two identical panels refund 15 XP and give 2× panel and jackpot prizes on the next five spins. A new pair refreshes the boost to five; it doesn’t stack. Refunds and Bonus Lab XP aren’t doubled.</li><li><strong>10% Single FINDR logo:</strong> bank 500–750 XP in the toolbag. It pays out only when three FINDR logos land.</li><li><strong>2.95% No match:</strong> lose the 15 XP stake without adding to the toolbag.</li></ul>
 <details><summary>All panel payouts</summary><ul>${ARCADE_PANELS.map(p=>'<li>'+esc(p.title)+' · '+fmt(p.menus)+' XP</li>').join('')}</ul></details>
 </details>
 <p class="findr-arcade__notice">In-app XP only. No purchases, trading or cash-out.</p></div></section>`;
}
export function createXpArcadeController({app,transact,onRankChange=()=>{},draw=uniformDraw}={}){
 let busy=false;
 const updateControls=(scope,balance,boost)=>{
  scope.querySelector('[data-xp-arcade]').disabled=busy||balance<ARCADE_STAKE;
  scope.querySelector('[data-arcade-balance]').textContent=fmt(balance)+' XP';
  scope.querySelector('[data-arcade-low]').hidden=balance>=ARCADE_STAKE;
  if(Number.isInteger(boost)){const label=scope.querySelector('[data-arcade-boost]');label.hidden=boost<=0;label.textContent=boostLabel(boost);}
 };
 function handle(event){
  const button=event.target.closest?.('button[data-xp-arcade]');
  if(!button||!app.contains(button))return false;
  event.preventDefault();
  const scope=button.closest('.findr-arcade');
  if(!scope||busy||button.disabled)return true;
  const outlet=scope.querySelector('[data-arcade-result="slot"]');
  busy=true;
  button.disabled=true;
  outlet.textContent='Preparing reels…';
  void (async()=>{
   let saved;
   try{
    const {reels,...receipt}=slotResult(draw);
    saved=await transact(receipt);
    if(!Number.isSafeInteger(saved?.balance)||saved.balance<0)throw Error('Could not display the updated balance. Reopen your profile.');
    if(app.contains(scope)){
     outlet.textContent='Reels spinning…';
     await animateReels(scope,reels);
     if(receipt.kind==='catch'){
      await collectLogo(scope);
      const caught=scope.querySelector('[data-symbol=findr-logo]');
      if(caught){caught.setAttribute('data-sack-caught','');caught.setAttribute('aria-label','FINDR logo collected');caught.querySelector('.is-centre>span').textContent='Caught';}
     }
     scope.querySelector('.findr-reels').dataset.result=receipt.kind;
     outlet.textContent=describe(receipt,saved)+(saved.levelUp?' Level '+saved.levelUp+' reached. Spendable XP reset.':'');
    }
   }catch(e){if(app.contains(scope))outlet.textContent=e?.message||'Could not save the spin.';}
   finally{
    busy=false;
    if(app.contains(scope)){
     if(saved&&Number.isSafeInteger(saved.balance)&&saved.balance>=0){
      updateControls(scope,saved.balance,saved.boost);
      const score=scope.querySelector('[data-sack-score]'),label=scope.querySelector('[data-sack-count]');
      if(score&&label&&Number.isInteger(saved.collectorXP)){
       score.textContent=fmt(saved.collectorXP)+' XP';label.textContent=sackLabel(saved.collectorCount);
      }
     }
     else button.disabled=false;
    }
    if(saved)onRankChange(saved);
   }
  })();
  return true;
 }
 return {handle,update(balance){const scope=app.querySelector('.findr-arcade');if(scope)updateControls(scope,balance);}};
}
