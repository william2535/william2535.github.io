const bases=[
 ['party-bloom','Party Bloom','Confetti Case',260,'Bubblegum pink with party streamers.','#ffa8f3','#3e1947','✿','petals'],
 ['deep-freeze','Deep Freeze','Frost Case',310,'Glacier-blue glass and little snow crystals.','#8ff9ff','#132c50','❄','ice'],
 ['leopard-pop','Leopard Pop','Wild Case',360,'Golden leopard spots on a purple shell.','#ffdb76','#482650','●','spots'],
 ['stardust-pop','Stardust Pop','Orbit Case',440,'A violet shell with a tiny constellation.','#c6a4ff','#282052','✦','stars'],
 ['mint-circuit','Mint Circuit','Workbench Case',390,'Mint traces etched on an instrument-green shell.','#afffca','#113c40','⬡','circuits'],
 ['muffin-flare','Muffin Flare','Bakery Case',510,'Chocolate-chip lacquer with a cake-wrapper edge.','#ffbf91','#48283a','◆','chips'],
 ['lemon-laser','Lemon Zing','Citrus Case',430,'Lemon yellow with tangy green stripes.','#f6ff9c','#314520','◈','stripes'],
 ['sonar-cloud','Sonar Cloud','Cloud Case',580,'Storm blue with soft rainbow notes.','#93cdff','#25304c','☁','rainbow'],
];
const make=([theme,name,crate,cost,description,ink,surface,mark,pattern])=>Object.freeze({id:'range-'+theme,slot:'range',name,crate,cost,description,ink,surface,mark,pattern});
export const RANGE_ITEMS=Object.freeze(bases.map(make));
const defaultSkin=Object.freeze({id:'range-default',name:'Stock Glow',ink:'#b8f6ff',surface:'#163a48',mark:'✧',pattern:'stock'});
const index=Object.freeze(Object.fromEntries([defaultSkin,...RANGE_ITEMS].map(s=>[s.id,s])));
const renderedPatterns={
 stock:'<path d="M70 29h90M59 38h110m-104 9h94" stroke="#e5fbff" opacity=".21" stroke-width="3"/>',
 petals:'<g fill="#ffe8c5"><circle cx="75" cy="35" r="4"/><circle cx="103" cy="44" r="5"/><circle cx="134" cy="33" r="3"/><circle cx="155" cy="43" r="4"/></g><path d="m83 47 7-12m32 7 8-11m16 18 5-7" stroke="#ff8dea" stroke-width="4"/>',
 ice:'<path d="m65 51 20-26 14 22 19-27 17 26 15-20 17 26z" fill="#d0fcff" opacity=".54"/><path d="m72 48 12-16 11 17m10-2 12-19 14 19m8 1 11-16 11 16" fill="none" stroke="#fff" opacity=".54"/>',
 spots:'<g fill="#ffe875"><ellipse cx="72" cy="35" rx="6" ry="5"/><ellipse cx="98" cy="44" rx="7" ry="5"/><ellipse cx="126" cy="33" rx="7" ry="4"/><ellipse cx="152" cy="42" rx="7" ry="5"/></g><g fill="none" stroke="#ffad48" stroke-width="2"><path d="m73 28-7 5 2 7 7 1m18-1 1 8 9 2 4-6m18-16-7 5 4 6 6 1m20-2 1 7 8 2 3-6"/></g>',
 stars:'<path d="m68 47 13-13 30 15 19-16 23 7 14-10" stroke="#d4b1ff" fill="none" opacity=".62"/><g fill="#fff4ff"><circle cx="69" cy="47" r="2"/><path d="m81 28 1.6 4.4 4.4 1.6-4.4 1.6L81 40l-1.6-4.4L75 34l4.4-1.6z"/><circle cx="110" cy="49" r="2"/><circle cx="130" cy="33" r="2.5"/><path d="m153 34 1.6 4.4 4.4 1.6-4.4 1.6L153 46l-1.6-4.4L147 40l4.4-1.6z"/><circle cx="167" cy="30" r="2"/></g>',
 circuits:'<path d="M67 38h14l6 6h24l8-10h9l8 10h26M80 34h54l5-5h18m-57 19 6-14" stroke="#bbffe2" fill="none" stroke-width="2"/><g fill="#edf9bf"><circle cx="67" cy="38" r="2.5"/><circle cx="159" cy="28" r="3"/><circle cx="162" cy="44" r="3"/><circle cx="100" cy="48" r="3"/></g>',
 chips:'<g fill="#ffc297"><path d="m65 39 9-7 6 9-10 7zm25-8 10-2 2 8-11 2zm16 16 9-7 8 6-5 7zm25-13 8-7 7 7-5 7zm17 15 7-5 7 2-3 7z"/></g><g fill="#ffd0a5"><circle cx="83" cy="46" r="2"/><circle cx="116" cy="32" r="2"/><circle cx="150" cy="34" r="1.8"/></g>',
 stripes:'<path d="m66 50 16-25h11L80 50m12 0 16-25h11l-13 25m12 0 16-25h11l-13 25m12 0 16-25h10l-13 25" fill="#e6ffae" opacity=".66"/>',
 rainbow:'<path d="M65 49q22-31 47-11t55-12M69 52q22-27 43-10t51-11M73 54q20-23 39-8t46-10" stroke="#ffc1f4" fill="none" stroke-width="2" opacity=".53"/><path d="M68 43q20-27 45-10t48-9" stroke="#a2f7ff" fill="none" stroke-width="3"/>',
};
// Deliberately toy-like light projectors: colourful cosmetic props, no realistic parts.
export function renderRangeArt(id){
 const a=index[id]??defaultSkin;
 return `<svg class="range-art" viewBox="0 0 220 82" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><ellipse cx="110" cy="71" rx="80" ry="7" fill="#07091a" opacity=".6"/><path d="M56 42 64 31q11-11 27-12l31 4 17-3 14 10 25 5 6 18-16 10-39-1-10 10H82l-8-13-22-4z" fill="${a.surface}" stroke="${a.ink}" stroke-width="2.5"/><path d="m63 46 14-15 18-7 32 6 14-4 16 11h13l3 13-18 7-38-3-15 8-18-2-6-10z" fill="${a.ink}" opacity=".31"/>${renderedPatterns[a.pattern]}<path d="m46 31 6 4v17l-7 5H34l-8-12 8-14z" fill="${a.surface}" stroke="${a.ink}" stroke-width="2"/><circle cx="36" cy="44" r="6" fill="${a.ink}"/><path d="m181 36 12-1 11 7v9l-10 7h-14z" fill="${a.ink}"/><path d="m187 40 9 3 3 4-5 6-7-2z" fill="#fff" opacity=".63"/><path d="m81 60 10 7 28 1 11-9" fill="none" stroke="${a.ink}" opacity=".53"/><circle cx="117" cy="41" r="4.3" fill="${a.ink}"/><path d="M13 45h11m-7-9 8 4m-8 14 8-5m173-26 3-7m11 14 5-3" stroke="${a.ink}" opacity=".51" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}
export const RANGE_ARENAS=Object.freeze([
 Object.freeze({id:'prism',name:'Prism Pier',note:'Catch glowing gems. A forgiving first round.',tone:'prism',glyph:'◆',speed:1450,round:18,wave:1,points:100}),
 Object.freeze({id:'orbit',name:'Orbit Lab',note:'Two satellites light up together. Catch either or both.',tone:'orbit',glyph:'✦',speed:1280,round:19,wave:2,points:135}),
 Object.freeze({id:'relay',name:'Relay Rush',note:'Faster signals and tighter timing.',tone:'relay',glyph:'⬡',speed:850,round:16,wave:1,points:175}),
]);
const number=new Intl.NumberFormat('en-GB');
const fmt=n=>number.format(n)+' XP';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bestKey=id=>'findr-range-best-v1:'+id;
function bestFor(id){try{const n=Number(localStorage.getItem(bestKey(id)));return Number.isSafeInteger(n)&&n>=0&&n<=100000?n:0;}catch{return 0;}}
function saveBest(id,n){try{localStorage.setItem(bestKey(id),String(n));}catch{}}

export function createTargetRange({app,active,balance,locker,purchase}){
 let arena=RANGE_ARENAS[0],skinId=null,crate='',asked=false,pending=false,notice='',revealed='',run=null,waveTimer=0,clockTimer=0;
 const root=()=>app.querySelector('[data-target-range]');
 const own=id=>locker()?.owned?.includes(id)===true;
 const skin=()=>index[skinId]??defaultSkin;
 const slot=(n)=>root()?.querySelector('[data-range-cell="'+n+'"]');
 const targetButtons=()=>[...(root()?.querySelectorAll('[data-range-cell]')??[])];
 function selectedSkin(){
  const stored=locker()?.equipped?.range;
  if(skinId===defaultSkin.id||skinId&&own(skinId))return skinId;
  return stored&&own(stored)?stored:defaultSkin.id;
 }
 function stopRun(){clearInterval(waveTimer);clearInterval(clockTimer);waveTimer=clockTimer=0;}
 function leave(){stopRun();run=null;skinId=null;crate='';asked=false;revealed='';notice='';}
 function buildCrates(){
  const owned=RANGE_ITEMS.filter(s=>own(s.id));
  return `<div class="range-skins"><label for="range-skin">Your fitted paint</label><select id="range-skin" data-range-skin ${run?'disabled':''}><option value="${defaultSkin.id}"${skinId===defaultSkin.id?' selected':''}>Stock Glow · free</option>${owned.map(s=>`<option value="${s.id}"${skinId===s.id?' selected':''}>${s.name}</option>`).join('')}</select></div>
   <div class="range-crates">${RANGE_ITEMS.map(s=>`<button type="button" class="range-crate" data-range-crate="${s.id}" aria-expanded="${crate===s.id}" style="--crate-accent:${s.ink};--crate-base:${s.surface}"><span class="range-crate-art"><i aria-hidden="true">${s.mark}</i></span><span><b>${s.crate}</b><small>Inside: ${s.name}</small></span><strong>${own(s.id)?'Owned':fmt(s.cost)}</strong></button>`).join('')}</div>`;
 }
 function details(){
  const s=index[crate];if(!s||s===defaultSkin)return '';
  const owned=own(crate);
  return `<article class="range-case-panel${revealed===crate?' range-revealed':''}" aria-label="${s.crate}" style="--crate-accent:${s.ink};--crate-base:${s.surface}"><div class="range-case-art">${renderRangeArt(s.id)}</div><div><small>GUARANTEED CONTENTS</small><h3>${s.name}</h3><p>${s.description} A cosmetic paint, not a gameplay boost.</p><p class="range-case-note">${owned?'This paint is in your collection.':'One known paint inside. No lucky dip or rerolls.'}</p>
   ${owned?`<button type="button" data-range-action="equip" ${pending||run?'disabled':''}>${skinId===s.id?'Paint fitted':'Fit paint'}</button>`:asked?`<button type="button" data-range-action="buy" ${pending||run||balance()<s.cost?'disabled':''}>Confirm ${fmt(s.cost)}</button><button type="button" data-range-action="cancel" ${pending?'disabled':''}>Cancel</button>`:`<button type="button" data-range-action="ask" ${run||balance()<s.cost?'disabled':''}>Unlock for ${fmt(s.cost)}</button>${balance()<s.cost?'<span class="range-case-note">Not enough spendable XP yet.</span>':''}`}</div></article>`;
 }
 function draw(focus=''){
  if(!active())return;
  if(!run)skinId=selectedSkin();
  const s=skin();
  app.innerHTML=`<section class="target-range" data-target-range aria-labelledby="range-heading" style="--range-paint:${s.ink};--range-body:${s.surface}">
  <nav class="range-links" aria-label="Pulse Arena navigation"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/shop">FINDR Shop</a><a href="#training/@profile/arcade">XP Arcade</a></nav>
  <header class="range-header"><div><small>FINDR · AFTER HOURS</small><h1 id="range-heading">Pulse Arena</h1><p>Light up the shapes. Find a favourite paint. Every round is free.</p></div><strong class="range-wallet"><small>XP WALLET</small>${fmt(balance())}</strong></header>
  <div class="range-arena-select"><div role="group" aria-label="Choose an arena">${RANGE_ARENAS.map(a=>`<button type="button" data-range-arena="${a.id}" aria-pressed="${arena.id===a.id}" ${run?'disabled':''}>${a.name}</button>`).join('')}</div><p>${arena.note}</p></div>
  <div class="range-stage" data-range-tone="${arena.tone}">
   <div class="range-hud"><span><small>SCORE</small><b data-range-score>${run?.score??0}</b></span><span><small>TIME</small><b data-range-time>${run?Math.max(0,Math.ceil((run.ends-Date.now())/1000)):arena.round}s</b></span><span><small>BEST</small><b data-range-best>${bestFor(arena.id)}</b></span></div>
   <div class="range-cells" role="group" aria-label="Glowing arcade targets">${Array.from({length:9},(_,n)=>`<button type="button" data-range-cell="${n}" disabled aria-label="Position ${n+1}"><span aria-hidden="true">${arena.glyph}</span></button>`).join('')}</div>
   <div class="range-projector">${renderRangeArt(s.id)}<span>${s.name}</span></div>
  </div>
  <div class="range-controls"><button type="button" data-range-action="${run?'stop':'start'}">${run?'End round':'Start '+arena.round+'s round'}</button><p>Tap or click a lit shape. Keyboard: <kbd>1</kbd>–<kbd>9</kbd> or Tab + Enter.</p></div>
  <p class="range-run-note" data-range-note role="status">${run?'The round is on.':esc(notice)}</p>
  <section class="range-collection" aria-labelledby="range-cases-title"><header><div><small>THE PAINT BAY</small><h2 id="range-cases-title">Collectible cases</h2><p>See exactly what’s inside before spending XP. Owned paints work in every arena.</p></div><strong>${RANGE_ITEMS.filter(s=>own(s.id)).length} / ${RANGE_ITEMS.length} owned</strong></header>${buildCrates()}${details()}</section>
 </section>`;
 if(focus)root()?.querySelector(focus)?.focus({preventScroll:true});
 }
 function nextWave(){
  if(!run||!active()){ if(run)leave(); return; }
  run.targets.clear();
  const pool=Array.from({length:9},(_,i)=>i).filter(n=>n!==run.last);
  while(run.targets.size<arena.wave){
   const i=Math.floor(Math.random()*pool.length);
   run.targets.add(pool.splice(i,1)[0]);
  }
  run.last=[...run.targets][0];
  for(const b of targetButtons()){
   const n=Number(b.dataset.rangeCell),on=run.targets.has(n);
   b.toggleAttribute('data-lit',on);
   b.removeAttribute('data-popped');
   b.setAttribute('aria-label',on?'Glowing target '+(n+1):'Unlit position '+(n+1));
  }
 }
 function start(){
  if(run||pending||!active())return;
  notice='';run={score:0,hits:0,ends:Date.now()+arena.round*1000,last:-1,targets:new Set()};
  draw();
  for(const b of targetButtons())b.disabled=false;
  root()?.querySelector('[data-range-action=stop]')?.focus({preventScroll:true});
  nextWave();waveTimer=setInterval(nextWave,arena.speed);
  clockTimer=setInterval(()=>{
   if(!run||!active()){leave();return;}
   const left=Math.max(0,Math.ceil((run.ends-Date.now())/1000));
   if(!left){finish();return;}
   const read=root()?.querySelector('[data-range-time]');
   if(read)read.textContent=left+'s';
  },180);
 }
 function finish(){
  if(!run)return;
  const score=run.score,hits=run.hits,prev=bestFor(arena.id);
  if(score>prev)saveBest(arena.id,score);
  stopRun();run=null;
  notice=`Round complete: ${score.toLocaleString('en-GB')} points · ${hits} hit${hits===1?'':'s'}${score>prev?' · new best!':'.'}`;
  draw('[data-range-action=start]');
  const display=root()?.querySelector('[data-range-score]');
  if(display)display.textContent=String(score);
 }
 function hit(n){
  if(!run||!run.targets.has(n)||Date.now()>=run.ends)return false;
  run.targets.delete(n);run.hits++;run.score+=arena.points;
  const b=slot(n);b?.removeAttribute('data-lit');b?.setAttribute('data-popped','');b?.setAttribute('aria-label','Hit target '+(n+1));
  const score=root()?.querySelector('[data-range-score]');
  if(score)score.textContent=String(run.score);
  return true;
 }
 function transact(type,id){
  if(pending||run||!active())return;
  const s=index[id];
  if(!s||s===defaultSkin||type==='buy'&&(!asked||own(id)||balance()<s.cost)||type==='equip'&&!own(id))return;
  pending=true;notice='Saving your paint…';draw();
  void (async()=>{
   try{
    await purchase({type,id});
    if(!active())return;
    asked=false;skinId=id;revealed=type==='buy'?id:'';
    notice=type==='buy'?s.crate+' opened. '+s.name+' fitted. '+fmt(s.cost)+' spent.':s.name+' fitted.';
   }catch(e){if(active())notice=e?.message||'Your change couldn’t be saved.';}
   finally{pending=false;if(active())draw('[data-range-action=equip]');}
  })();
 }
 function keyboard(e){
  if(!active()||!run||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target?.matches?.('input,select,textarea,[contenteditable]'))return false;
  const key=Number(e.key);
  if(!/^[1-9]$/.test(e.key))return false;
  e.preventDefault();hit(key-1);return true;
 }
 function change(e){
  if(!active()||!e.target.matches?.('[data-range-skin]'))return false;
  if(pending||run)return true;
  const id=e.target.value;
  if(id===defaultSkin.id){skinId=id;notice='Stock Glow fitted for this visit.';draw('[data-range-skin]');return true;}
  transact('equip',id);return true;
 }
 function handle(e){
  if(!active())return false;
  const b=e.target.closest?.('[data-range-action],[data-range-arena],[data-range-cell],[data-range-crate]');
  if(!b||!root()?.contains(b))return false;
  e.preventDefault();
  if(b.disabled||pending)return true;
  if(b.hasAttribute('data-range-cell')){hit(Number(b.dataset.rangeCell));return true;}
  if(b.dataset.rangeArena){
   if(!run){arena=RANGE_ARENAS.find(a=>a.id===b.dataset.rangeArena)??arena;notice='';draw(`[data-range-arena="${arena.id}"]`);}
   return true;
  }
  if(b.dataset.rangeCrate){
   if(!run){crate=crate===b.dataset.rangeCrate?'':b.dataset.rangeCrate;asked=false;revealed='';notice='';draw();root()?.querySelector('.range-case-panel')?.scrollIntoView({block:'nearest',behavior:'instant'});}
   return true;
  }
  const action=b.dataset.rangeAction;
  if(action==='start')start();
  if(action==='stop')finish();
  if(action==='ask'&&!run){asked=true;draw('[data-range-action=buy]');}
  if(action==='cancel'&&!run){asked=false;draw('[data-range-action=ask]');}
  if(action==='buy'&&asked)transact('buy',crate);
  if(action==='equip')transact('equip',crate);
  return true;
 }
 return {draw,handle,leave,keyboard,change};
}
