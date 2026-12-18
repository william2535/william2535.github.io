import {ARCADE_PANELS} from './xp-arcade-catalogue.mjs';
export const ARCADE_STAKE=100;
export const SLOT_PAYOUT=5000;
const UINT_RANGE=2**32;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const number=value=>new Intl.NumberFormat('en-GB').format(value);
const panelsById=new Map(ARCADE_PANELS.map(panel=>[panel.id,panel]));
export const SLOT_ODDS=100/ARCADE_PANELS.length;

// Rejection sampling prevents modulo bias for catalogue sizes other than a power of two.
export function uniformDraw(size,fill=word=>globalThis.crypto.getRandomValues(word)){
 if(!Number.isSafeInteger(size)||size<1||size>UINT_RANGE)throw new RangeError('Invalid draw size');
 const bound=Math.floor(UINT_RANGE/size)*size,word=new Uint32Array(1);
 do {fill(word);} while(word[0]>=bound);
 return word[0]%size;
}
/** The next catalogue entry is the published refund symbol. No hidden second draw. */
export function slotBonusTarget(target){
 const i=ARCADE_PANELS.findIndex(panel=>panel.id===target);
 return i<0||ARCADE_PANELS.length<2?null:ARCADE_PANELS[(i+1)%ARCADE_PANELS.length];
}
export function slotResult(target,draw=uniformDraw){
 if(!panelsById.has(target))throw new Error('Choose a panel from the list first.');
 const symbol=ARCADE_PANELS[draw(ARCADE_PANELS.length)];
 if(!symbol)throw new Error('The draw did not produce a panel.');
 const payout=symbol.id===target?SLOT_PAYOUT:symbol.id===slotBonusTarget(target)?.id?ARCADE_STAKE:0;
 return {game:'slot',stake:ARCADE_STAKE,payout,symbol};
}
const panelFace=panel=>panel?.image
 ? '<img src="./panels/'+encodeURIComponent(panel.image)+'" alt="" width="96" height="52" loading="lazy">'
 : '<svg width="32" height="36" viewBox="0 0 32 36" fill="none" aria-hidden="true"><rect x="6" y="2" width="20" height="32" rx="3" stroke="currentColor" stroke-width="2"/><rect x="10" y="7" width="12" height="7" rx="1" stroke="currentColor" stroke-width="2"/><path d="M11 20h1m4 0h1m4 0h1m-11 5h1m4 0h1m4 0h1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const options=()=>ARCADE_PANELS.map(panel=>'<option value="'+esc(panel.id)+'">'+esc(panel.title)+'</option>').join('');
export function renderXpArcade(balance){
 const amount=Math.max(0,Number.isFinite(balance)?Math.floor(balance):0),broke=amount<ARCADE_STAKE?' disabled':'';
 return `<section class="findr-arcade" aria-labelledby="findr-arcade-title">
 <header class="findr-arcade__head"><div><p class="eyebrow">OPTIONAL · FINDR TRAINING PROFILE</p><h2 id="findr-arcade-title">XP Arcade</h2></div><span class="findr-arcade__balance" data-arcade-balance aria-label="Rank XP balance">${number(amount)} XP</span></header>
 <p class="findr-arcade__notice">Uses rank XP only. XP cannot be bought, traded or cashed out. A loss costs XP, not course completions or badges.</p>
 <div class="findr-arcade__cards">
 <article class="findr-arcade__card" data-arcade-card="slot">
 <h3>Emulator slots</h3>
 <p>Pick a jackpot panel, then draw one of the ${ARCADE_PANELS.length} built-in and Test Lab models. A jackpot pays <strong>5,000 XP total</strong>. The bonus panel returns your 100 XP; every other draw loses the stake.</p>
 <label class="findr-arcade__select">Jackpot target<select data-arcade-target><option value="" selected>Choose an emulator</option>${options()}</select></label>
 <p class="findr-arcade__bonus" data-arcade-bonus>Pick a jackpot target to see the separate refund panel here.</p>
 <div class="findr-arcade__cardfooter"><span>Jackpot and refund: 1 in ${ARCADE_PANELS.length} each (about ${SLOT_ODDS.toFixed(2)}%)</span><button class="secondary" type="button" data-xp-arcade="slot"${broke}>Draw for 100 XP</button></div>
 <div class="findr-arcade__result" data-arcade-result="slot" role="status" aria-live="polite"></div>
 </article></div>
 <p class="findr-arcade__low" data-arcade-low ${broke?'':'hidden'}>You need at least 100 XP to play.</p>
 </section>`;
}

/** The app owns storage/rank policy. transact must validate the stake against the latest balance. */
export function createXpArcadeController({app,transact,onRankChange=()=>{},draw=uniformDraw}={}){
 let busy=false;
 app.addEventListener('change',event=>{
  const select=event.target;
  if(!select.matches?.('[data-arcade-target]'))return;
  const scope=select.closest('.findr-arcade'),descriptor=scope?.querySelector('[data-arcade-bonus]');
  if(!descriptor)return;
  const bonus=slotBonusTarget(select.value);
  descriptor.textContent=bonus?'Bonus refund panel: '+bonus.title+' · returns 100 XP.':'Pick a jackpot target to see the separate refund panel here.';
 });

 const updateControls=(scope,balance)=>{
  for(const button of scope.querySelectorAll('[data-xp-arcade]'))button.disabled=busy||balance<ARCADE_STAKE;
  scope.querySelector('[data-arcade-balance]').textContent=number(balance)+' XP';
  scope.querySelector('[data-arcade-low]').hidden=balance>=ARCADE_STAKE;
 };
 function handle(event){
  const button=event.target.closest?.('button[data-xp-arcade]');
  if(!button||!app.contains(button))return false;
  event.preventDefault();
  const scope=button.closest('.findr-arcade'),game=button.dataset.xpArcade;
  if(!scope||busy||button.disabled||game!=='slot')return true;
  const outlet=scope.querySelector('[data-arcade-result="'+game+'"]');
  const select=scope.querySelector('[data-arcade-target]');
  if(!select.value){outlet.textContent='Choose an emulator first.';select.focus();return true;}
  busy=true;
  for(const b of scope.querySelectorAll('[data-xp-arcade]'))b.disabled=true;
  outlet.innerHTML='<span class="findr-arcade__scan" aria-hidden="true"></span><span>Drawing your panel…</span>';
  void (async()=>{
   let saved,roll;
   try{
    roll=slotResult(select.value,draw);
    saved=await transact({stake:roll.stake,payout:roll.payout,game});
    if(!Number.isSafeInteger(saved?.balance)||saved.balance<0)throw new Error('The updated XP balance could not be displayed. Reopen your profile.');
    if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)await new Promise(resolve=>setTimeout(resolve,380));
    if(app.contains(scope)){
     const wording=roll.payout===SLOT_PAYOUT ? 'Jackpot: '+number(roll.payout)+' XP paid (+'+number(roll.payout-roll.stake)+' XP net).'
      :roll.payout===ARCADE_STAKE?'Bonus refund: 100 XP returned. No net change.':'No win. −'+ARCADE_STAKE+' XP.';
     outlet.innerHTML=(roll.symbol?'<span class="findr-arcade__drawn">'+panelFace(roll.symbol)+'<span>'+esc(roll.symbol.title)+'</span></span>':'')+'<strong>'+wording+'</strong>';
    }
   }catch(error){
    if(app.contains(scope))outlet.textContent=error?.message||'The game could not be saved.';
   }finally{
    busy=false;
    if(app.contains(scope)){
     if(saved&&Number.isSafeInteger(saved.balance)&&saved.balance>=0)updateControls(scope,saved.balance);
     else for(const b of scope.querySelectorAll('[data-xp-arcade]'))b.disabled=false;
    }
    if(saved)onRankChange(saved);
   }
  })();
  return true;
 }
 return {handle,update(balance){const scope=app.querySelector(".findr-arcade");if(scope)updateControls(scope,balance);}};
}
