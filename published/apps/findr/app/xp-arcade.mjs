import {ARCADE_PANELS} from './xp-arcade-catalogue.mjs?findr_release=bonus-countdown';
export const ARCADE_STAKE=15;
export const SLOT_PAYOUT=5000;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=value=>Number(value).toLocaleString('en-GB');
const panelsById=new Map(ARCADE_PANELS.map(panel=>[panel.id,panel]));
const LOGO={id:'findr-logo',title:'FINDR',icon:'./icons/icon-192.png'};
const JACKPOT={id:'findr-jackpot',title:'JACKPOT',face:'5K'};
const bands=Object.freeze([5,205,1005,8305,8805]); // 0.05% jackpot, 2% logo, 8% mixed, 73% menu matches.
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
 if(kind==='miss')return 0;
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
  kind='miss';
  const pool=[...groups.values()];
  reels=sample(pool,draw).map(g=>g[draw(g.length)]);
 }
 return {game:'slot',stake:ARCADE_STAKE,kind,panelId:panel?.id,reels:reels??[panel,panel,panel],payout:slotAward(kind,panel?.id)};
}
const panelFace=panel=>panel.face?'<b class="findr-reel__jackpot">'+esc(panel.face)+'</b>'
 : '<img src="'+(panel.icon??'./panels/'+encodeURIComponent(panel.image))+'" alt="" width="96" height="52">';
const cell=panel=>'<span class="findr-reel__symbol">'+panelFace(panel)+'<span>'+esc(panel.title)+'</span></span>';
const reelRow=()=>`<div class="findr-reels" aria-label="Three emulator reels and one payline"><span class="findr-reels__label">PAYLINE</span>
 <div class="findr-reels__row">${ARCADE_PANELS.slice(0,3).map((panel,i)=>`<div class="findr-reel" data-arcade-reel="${i}" aria-label="Reel ${i+1}"><div class="findr-reel__track">${cell(panel)}</div></div>`).join('')}</div></div>`;
async function animateReels(scope,reels){
 const rack=scope.querySelector('.findr-reels'),windows=[...rack.querySelectorAll('[data-arcade-reel]')];
 rack.dataset.result='rolling';
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const faces=[...ARCADE_PANELS,LOGO,JACKPOT];
 await Promise.all(windows.map(async(win,i)=>{
  const track=win.firstElementChild;
  if(!reduced&&typeof track.animate==='function'){
   const index=faces.indexOf(reels[i]);
   const route=Array.from({length:8},(_,step)=>faces[(index+i*29+step*7+4)%faces.length]);
   const height=win.clientHeight;
   if(height>0){
    track.innerHTML=route.concat(reels[i]).map(cell).join('');
    for(const item of track.children)item.style.height=height+'px';
    const ride=track.animate([{transform:'translateY(0)'},{transform:'translateY(-'+(route.length*height)+'px)'}],
     {duration:650+i*190,easing:'cubic-bezier(.33,0,.25,1)',fill:'forwards'});
    await ride.finished.catch(()=>{});
    ride.cancel();
   }
  }
  track.innerHTML=cell(reels[i]);
  win.dataset.symbol=reels[i].id;
  win.setAttribute('aria-label','Reel '+(i+1)+': '+reels[i].title);
 }));
}
const describe=(roll,receipt)=>{
 const net=receipt.paid-ARCADE_STAKE;
 const boosted=receipt.multiplier===2?'2× boost · ':'';
 if(roll.kind==='pair')return 'Two matching panels: 15 XP refunded. 2× winnings for the next five spins.';
 if(roll.kind==='logo')return receipt.newBonus?'Three FINDR logos! Bonus Lab unlocked. 15 XP returned.':'Three FINDR logos. 15 XP returned. Bonus Lab unlocks once per Prestige run.';
 if(roll.kind==='combo')return 'Same maker, three different emulators. 15 XP returned.';
 if(roll.kind==='jackpot')return boosted+'Jackpot: '+fmt(receipt.paid)+' XP paid (+'+fmt(net)+' XP net).';
 if(roll.kind==='menu')return boosted+panelsById.get(roll.panelId).title+' match: '+fmt(receipt.paid)+' XP paid ('+(net===0?'break even':(net>0?'+':'−')+fmt(Math.abs(net))+' XP net')+').';
 return 'No match. −15 XP.';
};
const boostLabel=n=>n>0?'2× winnings · '+n+' spin'+(n===1?'':'s')+' left':'';
export function renderXpArcade(balance,boost=0){
 const amount=Math.max(0,Number(balance)||0),broke=amount<ARCADE_STAKE;
 return `<section class="findr-arcade" aria-labelledby="findr-arcade-title">
 <header class="findr-arcade__head"><div><p class="eyebrow">OPTIONAL · FINDR TRAINING PROFILE</p><h2 id="findr-arcade-title">XP Arcade</h2></div><span class="findr-arcade__balance" data-arcade-balance aria-label="Rank XP balance">${fmt(amount)} XP</span></header>
 <p class="findr-arcade__notice">In-app rank XP only. No purchases, trading or cash-out. Spins don’t change course completions or badges.</p>
 <article class="findr-arcade__card">
 ${reelRow()}
 <p class="findr-arcade__boost" data-arcade-boost ${boost?"":"hidden"}>${boostLabel(boost)}</p>
 <div class="findr-arcade__cardfooter"><span>${ARCADE_PANELS.length} emulators · one linked draw across three reels</span><button class="secondary" type="button" data-xp-arcade="slot"${broke?' disabled':''}>Spin for 15 XP</button></div>
 <div class="findr-arcade__result" data-arcade-result="slot" role="status" aria-live="polite"></div>
 <details class="findr-arcade__paytable"><summary>Paytable &amp; odds</summary>
 <p>Most spins cost more XP than they pay. On average a spin pays about 13 XP back from the 15 XP stake with the pair boost, excluding the one-off Bonus Lab challenge.</p>
 <ul><li><strong>73% Panel match:</strong> three of the same emulator pay 1 XP for each entry in its published Menu Map. Smaller maps land more often. Some matches pay less than the 15 XP stake.</li>
 <li><strong>8% Maker combo:</strong> three different models from one maker return 15 XP.</li>
 <li><strong>2% FINDR logos:</strong> three logos return 15 XP and unlock the Bonus Lab once per Prestige run.</li>
 <li><strong>0.05% Jackpot:</strong> three gold 5K tiles pay 5,000 XP total.</li><li><strong>5% Pair:</strong> exactly two identical panels refund 15 XP and give 2× panel and jackpot prizes on the next five spins. A new pair refreshes the boost to five; it doesn’t stack. Refunds and Bonus Lab XP aren’t doubled.</li><li><strong>11.95% No match:</strong> lose the 15 XP stake.</li></ul>
 <details><summary>All panel payouts</summary><ul>${ARCADE_PANELS.map(p=>'<li>'+esc(p.title)+' · '+fmt(p.menus)+' XP</li>').join('')}</ul></details>
 </details>
 </article><p class="findr-arcade__low" data-arcade-low ${broke?'':'hidden'}>You need at least 15 XP to play.</p></section>`;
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
     scope.querySelector('.findr-reels').dataset.result=receipt.kind;
     outlet.textContent=describe(receipt,saved);
    }
   }catch(e){if(app.contains(scope))outlet.textContent=e?.message||'Could not save the spin.';}
   finally{
    busy=false;
    if(app.contains(scope)){
     if(saved&&Number.isSafeInteger(saved.balance)&&saved.balance>=0)updateControls(scope,saved.balance,saved.boost);
     else button.disabled=false;
    }
    if(saved)onRankChange(saved);
   }
  })();
  return true;
 }
 return {handle,update(balance){const scope=app.querySelector('.findr-arcade');if(scope)updateControls(scope,balance);}};
}
