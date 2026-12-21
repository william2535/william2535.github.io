import {classicMarquee} from './xp-relay-art.mjs?findr_release=classic-oled';
import {ARCADE_CLAIM_SPINS,ARCADE_CLAIM_XP,arcadeClaimProgress,arcadeClaimReward} from './training-ranks.mjs?findr_release=foundry-glasshouse';
import {isRegularArcadeEmulator,regularMatchBp,detectorChance,showDetectorDrop} from './xp-detector-drop.mjs?findr_release=readable-sweep';
export {isRegularArcadeEmulator};
import {ARCADE_DEPTH} from './xp-arcade-depth.mjs?findr_release=reel-depth';
import {ARCADE_PANELS} from './xp-arcade-catalogue.mjs?findr_release=bonus-countdown';
export const ARCADE_STAKE=15;
export const SLOT_PAYOUT=5000;
export const FREE_SPIN_PRIZE=10;
export const freeSpinXP=xp=>Math.floor(xp*2/5);
const FREE_SPIN_SPEED=1.75;
export function arcadeFreeSpinTerms(roll,remaining){
 const freeSpin=remaining>0;
 const freeAward=!freeSpin&&roll.kind==='menu'&&isRegularArcadeEmulator(roll.panelId)?FREE_SPIN_PRIZE:0;
 return {stake:freeSpin?0:ARCADE_STAKE,freeSpin,freeAward,freeSpins:freeSpin?remaining-1:freeAward};
}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=value=>Number(value).toLocaleString('en-GB');
const panelsById=new Map(ARCADE_PANELS.map(panel=>[panel.id,panel]));
const LOGO={id:'findr-logo',title:'FINDR',icon:'./icons/icon-192.png'};
const JACKPOT={id:'findr-jackpot',title:'JACKPOT',face:'5K'};
const BOMB={id:'arcade-bomb',title:'XP BOMB',face:'💣'};
const TOOLS=[
 ['driver','Screwdriver','<path d="M10 23l12-12m-2 0 4-4 2 2-4 4"/><path d="M8 28l-3-3 7-7 4 4-7 7Z" fill="#e46546"/>'],
 ['spanner','Spanner','<path d="M7 28l-3-3 12-12a6 6 0 0 1 7-8l-3 5 3 3 5-3a6 6 0 0 1-8 7Z" fill="#77899a"/>'],
 ['cutters','Side cutters','<path d="M16 16l-9 12m9-12 9 12" stroke="#e46546" stroke-width="5"/><path d="M16 16 9 5c0 6 1 9 7 11 6-2 7-5 7-11Z" fill="#77899a"/>'],
 ['tape','Tape measure','<rect x="5" y="7" width="22" height="17" rx="7" fill="#aa6f18"/><circle cx="16" cy="15" r="4" fill="#222"/><path d="M23 22h6v4h-9"/>'],
].map(([id,title,drawing])=>({id:'tool-'+id,title,icon:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="none" stroke="#fff0b5" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+drawing+'</g></svg>')}));
 // Cumulative boundaries: jackpot, logo trio, maker, panel, pair, single logo, logo pair, tool.
const bands=Object.freeze([5,75,875,7805,8305,8705,8805,8905]);
const weights=ARCADE_PANELS.map(p=>Math.max(1,Math.floor(5000/(p.menus+3)**.9)));
const weightById=new Map(ARCADE_PANELS.map((p,i)=>[p.id,weights[i]]));
const regularPool=ARCADE_PANELS.filter(p=>isRegularArcadeEmulator(p.id));
const otherPool=ARCADE_PANELS.filter(p=>!isRegularArcadeEmulator(p.id));
const brand=p=>p.title.split(' ')[0].toLowerCase();
const groups=new Map();
for(const p of ARCADE_PANELS){
 const key=brand(p);
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(p);
}
const combos=[...groups.values()].filter(g=>g.length>=3);
const depth=p=>Math.min(12,Math.max(1,Math.round(Math.sqrt(ARCADE_DEPTH[p.id]??1))));
const groupDepth=g=>Math.max(1,Math.round(g.reduce((sum,p)=>sum+depth(p),0)/g.length));
const cosmeticDraw=n=>Math.floor(Math.random()*n);
function weighted(items,draw,weight=depth){
 if(items.length===1)return items[0];
 const w=items.map(weight);
 let ticket=draw(w.reduce((a,b)=>a+b,0));
 return items[w.findIndex(n=>(ticket-=n)<0)];
}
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
 if(kind==='right-logo')return 200;
 if(kind==='miss'||kind==='catch'||kind==='tool'||kind==='bomb')return 0;
 return null;
}
export function settleArcadeSpin(kind,panelId,remaining=0,remaining5=0,rightBoost=false){
 const award=slotAward(kind,panelId);
 if(award===null||!Number.isInteger(remaining)||remaining<0||remaining>5||!Number.isInteger(remaining5)||remaining5<0||remaining5>3)throw Error('Invalid arcade outcome');
 const multiplier=(kind==='jackpot'||kind==='menu')?(remaining5>0?5:remaining>0?2:1):1;
 return {paid:award*multiplier,multiplier,boost:kind==='pair'?5:Math.max(0,remaining-1),boost5:kind==='right-logo'&&rightBoost?3:Math.max(0,remaining5-1)};
}
const sample=(source,draw,weight=depth)=>{
 const available=[...source];
 return [0,1,2].map(()=>{
  const item=weighted(available,draw,weight);
  available.splice(available.indexOf(item),1);return item;
 });
};
const maxLogoOdds=69;
const logoOddsSteps=n=>Number.isInteger(n)?Math.max(0,Math.min(maxLogoOdds,n)):0;
const appliedLogoSteps=(count,regularBp)=>Math.min(logoOddsSteps(count),Math.floor((6930-regularBp)/100));
const percent=bp=>(bp/100).toFixed(bp%10?2:1)+'%';
const oddsDisplay=(count,regularBp=150)=>{
 const n=appliedLogoSteps(count,regularBp);
 return {bonus:percent(70+n*100),panel:percent(6930-regularBp-n*100),regular:percent(regularBp)};
};
const emptyBadges=new Set();
export function slotResult(draw=uniformDraw,logoOddsCount=0,forcedLoss=false,badges=emptyBadges,bombBp=0){
 const regularBp=regularMatchBp(badges),spin=forcedLoss?9999:draw(10000),extra=appliedLogoSteps(logoOddsCount,regularBp)*100;
 let kind,panel,reels,pickup;
 if(spin<bands[0]){kind='jackpot';panel=JACKPOT;}
 else if(spin<bands[1]+extra){kind='logo';panel=LOGO;}
 else if(spin<bands[2]+extra){kind='combo';reels=sample(weighted(combos,draw,groupDepth),draw);}
 else if(spin<bands[3]){
  kind='menu';
  const regular=spin<bands[2]+extra+regularBp;
  panel=weighted(regular?regularPool:otherPool,draw,p=>(weightById.get(p.id)||1)*(badges.has(p.id)?2:1));
 }else if(spin<bands[4]){
  kind='pair';
  const [match,other]=sample(ARCADE_PANELS,draw);
  reels=[match,match,match];
  reels[draw(3)]=other;
 }else{
  kind=spin<bands[5]?'catch':spin<bands[6]?'right-logo':spin<bands[7]?'tool':'miss';
  const pool=[...groups.values()];
  reels=sample(pool,draw,groupDepth).map(g=>weighted(g,draw));
  if(kind==='catch'){
   const oneLogo=spin-bands[4];
   reels[oneLogo<230?0:oneLogo<330?1:2]=LOGO;
  }
  if(kind==='right-logo')reels[1]=reels[2]=LOGO;
  if(kind==='miss'&&!forcedLoss&&spin<bands[7]+Math.max(0,Math.min(60,Math.trunc(bombBp)||0))){kind='bomb';reels[1]=BOMB;}
  if(kind==='tool'){
   const column=draw(3),tool=TOOLS[draw(TOOLS.length)];
   pickup={column,row:1,tool};
   reels[column]=tool;
  }
 }
 return {game:'slot',stake:ARCADE_STAKE,kind,forcedLoss,panelId:panel?.id,pickup,reels:reels??[panel,panel,panel],payout:slotAward(kind,panel?.id)};
}
export function toolScatter(draw,centre){
 const r=draw(100),count=r<10?0:r<64?1:r<91?2:3;
 const spots=[0,1,2,6,7,8],pickups=[];
 for(let i=0;i<count;i++){
  const spot=spots.splice(draw(spots.length),1)[0];
  pickups.push({column:spot%3,row:Math.floor(spot/3),tool:TOOLS[draw(TOOLS.length)]});
 }
 return centre?[centre,...pickups]:pickups;
}
const panelFace=panel=>panel.face?'<b class="findr-reel__jackpot">'+esc(panel.face)+'</b>'
 : '<img src="'+(panel.icon??'./panels/'+encodeURIComponent(panel.image))+'" alt="" width="96" height="52" decoding="async">';
// Adjacent rows cannot pay panel matches, but may contain a collectible tool.
const windowFaces=(reels,pickups=[])=>{
 const scenery=ARCADE_PANELS.filter(p=>!reels.includes(p));
 return reels.map((panel,i)=>{
  const take=()=>{
   const picked=weighted(scenery,cosmeticDraw);
   scenery.splice(scenery.indexOf(picked),1);return picked;
  };
  const column=[take(),panel,take()];
  for(const {column:col,row,tool} of pickups)if(col===i)column[row]=tool;
  return column;
 });
};
const cell=(panel,kind='')=>'<span class="findr-reel__symbol '+kind+'" data-face="'+esc(panel.id)+'"'+(kind==='is-preview'?' aria-hidden="true"':'')+'>'+panelFace(panel)+'<span>'+esc(panel.title.split(' · ').at(-1))+'</span></span>';
const settled=column=>column.map((p,i)=>cell(p,i===1?'is-centre':'is-preview')).join('');
const reelRow=()=>`<div class="findr-reels" aria-label="Three reels; only the centre row counts">
 <div class="findr-reels__numbers" aria-hidden="true"><span>01</span><span>02</span><span>03</span></div>
 <div class="findr-reels__row">${windowFaces(ARCADE_PANELS.slice(0,3)).map((column,i)=>`<div class="findr-reel" data-arcade-reel="${i}" role="group" aria-label="Reel ${i+1}: ${esc(column[1].title)}"><div class="findr-reel__track">${settled(column)}</div></div>`).join('')}<div class="findr-reels__line" aria-hidden="true"></div></div><div class="findr-reels__label">Centre row pays</div></div>`;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reducedMotion=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function spinAudio(sharedContext){
 let speed=1;
 // Open in the Spin gesture; unsupported or blocked audio never blocks a spin.
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Audio)return ()=>{};
 let ctx,tone,second,gain,sprayNoise;
 const stop=()=>{document.removeEventListener('visibilitychange',hidden);globalThis.removeEventListener('hashchange',stop);for(const osc of [tone,second])try{osc?.stop();osc?.disconnect();}catch{}gain?.disconnect();if(!sharedContext&&ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});};
 const hidden=()=>{if(document.hidden)stop();};
 try{
  ctx=sharedContext||new Audio();ctx.resume().catch(()=>{});
  gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  tone=ctx.createOscillator();second=ctx.createOscillator();
  tone.type='sine';second.type='triangle';tone.frequency.value=48;second.frequency.value=73;
  tone.connect(gain);second.connect(gain);tone.start();second.start();
  document.addEventListener('visibilitychange',hidden);globalThis.addEventListener('hashchange',stop,{once:true});
 }catch{stop();return ()=>{};}
 return (cue,rate)=>{
  if(cue==='tempo'){speed=rate;return;}
  if(cue==='stop'){stop();return;}
  if(ctx.state!=='running'||document.hidden)return;
  const now=ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  if(cue==='quiet'){gain.gain.setTargetAtTime(0,now,.035);return;}
  if(cue==='roll'){
   tone.frequency.setValueAtTime(95,now);
   second.frequency.setValueAtTime(153,now);
   for(let i=0;i<7;i++){
    gain.gain.setTargetAtTime(.022,now+i*.085/speed,.010);
    gain.gain.setTargetAtTime(.003,now+i*.085/speed+.032,.013);
   }
   gain.gain.setTargetAtTime(0,now+.62/speed,.04);
   return;
  }
  if(cue==='spray'){
   // Band-shaped noise, like a short burst from a smoke tester.
   if(!sprayNoise){
    sprayNoise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.52),ctx.sampleRate);
    const samples=sprayNoise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   }
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),envelope=ctx.createGain();
   source.buffer=sprayNoise;source.playbackRate.value=speed;filter.type='bandpass';filter.Q.value=.72;
   filter.frequency.setValueAtTime(3300,now);filter.frequency.exponentialRampToValueAtTime(2200,now+.39);
   envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(.17,now+.035/speed);
   envelope.gain.exponentialRampToValueAtTime(.08,now+.24/speed);envelope.gain.linearRampToValueAtTime(0,now+.49/speed);
   source.connect(filter);filter.connect(envelope);envelope.connect(ctx.destination);
   source.onended=()=>{source.disconnect();filter.disconnect();envelope.disconnect();};
   source.start(now);
   return;
  }
  if(cue==='thump'){
   tone.frequency.setValueAtTime(90,now);tone.frequency.exponentialRampToValueAtTime(42,now+.12);
   second.frequency.setValueAtTime(64,now);
   gain.gain.setTargetAtTime(.07,now,.008);gain.gain.setTargetAtTime(0,now+.045,.04);
   return;
  }
  if(cue==='catch'||cue==='win'){
   const notes=cue==='win'?[292,392,523]:[235,298];
   gain.gain.setTargetAtTime(.044,now,.018);
   for(const [i,hz] of notes.entries()){
    tone.frequency.setValueAtTime(hz,now+i*.075);
    second.frequency.setValueAtTime(hz*1.5,now+i*.075);
   }
   gain.gain.setTargetAtTime(0,now+notes.length*.075,.065);
   return;
  }
  if(cue==='bonus'){
   gain.gain.setTargetAtTime(.06,now,.025);
   for(const [i,hz] of [196,247,294,392,494].entries()){
    tone.frequency.setValueAtTime(hz,now+i*.09);
    second.frequency.setValueAtTime(hz*1.5,now+i*.09);
   }
   gain.gain.setTargetAtTime(0,now+.43,.10);
   return;
  }
  tone.frequency.setTargetAtTime(cue===2?61:44,now,.28);
  second.frequency.setTargetAtTime(cue===2?100:70,now,.28);
  gain.gain.setTargetAtTime(cue===2?.048:.033,now,.20);
 };
}
// Cosmetic only; settled payout draws never depend on presentation timing.
export function spinExtraMs(draw){
 const n=draw(10);
 return n<5?0:n<8?3500:n===8?5000:1500;
}
async function animateReels(scope,reels,cue,pickups,speed,extra=0){
 const rack=scope.querySelector('.findr-reels'),windows=[...rack.querySelectorAll('[data-arcade-reel]')],columns=windowFaces(reels,pickups);
 const reduced=reducedMotion(),first=reels[0]===LOGO,second=reels[1]===LOGO;
 const base=[650,first?2300:815,second?4350:first?2450:980];
 const durations=base.map(ms=>ms+extra*(ms/base[2]));
 // Use one small set of passing faces across all three reels, rather than
 // making a tablet decode a different full skin for every passing tile.
 const spinFaces=Array.from({length:8},()=>weighted(ARCADE_PANELS,cosmeticDraw));
 delete rack.dataset.detectorStage;
 rack.setAttribute('aria-label','Three reels; only the centre row counts');
 const payline=rack.querySelector('.findr-reels__label');if(payline)payline.textContent='Centre row pays';
 rack.dataset.result='rolling';
 const suspense=(step)=>{
  if(step)rack.dataset.focusReel=String(step);
  else delete rack.dataset.focusReel;
  cue(step||'quiet');
 };
 try{
  await Promise.all(windows.map(async(win,i)=>{
   win.removeAttribute('data-sack-caught');delete win.dataset.symbol;
   const track=win.firstElementChild, final=settled(columns[i]);
   if(!reduced&&typeof track.animate==='function'){
    const height=track.firstElementChild?.getBoundingClientRect().height;
    if(height>0){
     const route=Array.from({length:Math.min(extra?24:16,Math.round(durations[i]/95))},(_,step)=>spinFaces[(step+i*3)%spinFaces.length]);
     const offset=(track.children.length+route.length)*height;
     track.insertAdjacentHTML('beforeend',route.map(p=>cell(p,'is-preview')).join('')+final);
     const ride=track.animate([{transform:'translateY(0)'},{transform:`translateY(-${offset}px)`}],
      {duration:durations[i]/speed,easing:'cubic-bezier(.3,0,.27,1)',fill:'forwards'});
     await ride.finished.catch(()=>{});ride.cancel();
    }
   }
   track.innerHTML=final;
   win.dataset.symbol=reels[i].id;
   win.setAttribute('aria-label','Reel '+(i+1)+': '+reels[i].title);
   if(!scope.isConnected||reduced)return;
   if(i===0&&first)suspense(1);
   if(i===1&&(first||second))suspense(second?2:0);
   if(i===2)suspense(0);
  }));
 }finally{suspense(0);}
}
const sackLabel=n=>n?(n+' item'+(n===1?'':'s')+' in the toolbag'):'Toolbag empty';
const collector=(xp,count)=>`<aside class="findr-sack" aria-label="Toolbag collector">
 <svg viewBox="0 0 100 112" class="findr-sack__engineer" aria-hidden="true" focusable="false">
 <ellipse cx="67" cy="103" rx="31" ry="6" fill="#0008"/>
 <path d="M53 73l-4 21-9 5v4h19l5-15 7 13h15v-4l-9-4-4-20" fill="#292633" stroke="#62523d" stroke-width="2"/>
 <path d="M53 47q9-6 19 0l6 27H51z" fill="#ecb740" stroke="#3e2c0f" stroke-width="2"/>
 <path d="M57 49l3 22m8-22 2 22m-17-9h23" stroke="#fff0a0" stroke-width="2" opacity=".85"/>
 <path data-collector-arm d="M53 52l-9 8-9-4m39-2 5 13" fill="none" stroke="#cf875f" stroke-width="6" stroke-linecap="round"/>
 <circle cx="63" cy="35" r="11" fill="#cf875f" stroke="#412518" stroke-width="2"/>
 <path d="M50 34q1-13 12-14 12 0 14 12l-6 3-13-2-6 3" fill="#f9c64f" stroke="#574010" stroke-width="2"/>
 <path d="M57 22q5-5 13-1m-19 13h24" stroke="#ffec95" stroke-width="2" stroke-linecap="round"/>
 <path d="M56 38h1m10 0h1m-10 5 7 1" stroke="#4e2d20" stroke-width="1.6" stroke-linecap="round"/>
 <g data-collector-pole><path d="M42 68 19 30" stroke="#35232b" stroke-width="6" stroke-linecap="round"/>
 <path d="M40 66 19 30" stroke="#cf5054" stroke-width="3" stroke-linecap="round"/>
 <path d="m31 51 3 5m-10-16 3 5" stroke="#f8d8cf" stroke-width="1.3"/>
 <path d="M5 14h24l-3 15q-2 3-9 3t-9-3z" fill="#c73340" stroke="#72202b" stroke-width="2"/>
 <ellipse cx="17" cy="14" rx="12" ry="4.2" fill="#160f14" stroke="#ff7f78" stroke-width="2.3"/>
 <path d="M10 18l2 7m3-6 1 7" stroke="#fba195" stroke-width="1.3"/>
 <circle cx="17" cy="14" r="1" fill="transparent" data-sack-cup=""/></g>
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
 <div><small>TOOLBAG</small><strong data-sack-score>${fmt(xp)} XP</strong><small data-sack-count>${sackLabel(count)}</small></div></aside>`;
async function collectSymbol(scope,cell,speed){
 const symbol=cell.querySelector('img'),anchor=scope.querySelector('[data-sack-anchor]'),cup=scope.querySelector('[data-sack-cup]'),engineer=scope.querySelector('.findr-sack__engineer');
 if(!symbol||!anchor||!cup||!engineer||reducedMotion()||!symbol.animate||document.hidden)return;
 const pole=engineer.querySelector('[data-collector-pole]'),arm=engineer.querySelector('[data-collector-arm]');
 const from=symbol.getBoundingClientRect(),bag=anchor.getBoundingClientRect(),mouth=cup.getBoundingClientRect(),rect=engineer.getBoundingClientRect();
 if(!pole||!rect.width||!from.width)return;
 const mid=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
 const src=mid(from),base=mid(mouth),drop=mid(bag);
 // Extend the tester from the engineer's hand to the symbol. Keep one end fixed to the hand.
 const svgNS='http://www.w3.org/2000/svg',svg=document.createElementNS(svgNS,'svg');
 svg.setAttribute('aria-hidden','true');svg.classList.add('findr-grab-stage');
 const shaft=document.createElementNS(svgNS,'line'),cupG=document.createElementNS(svgNS,'g');
 shaft.setAttribute('stroke','#df5a60');shaft.setAttribute('stroke-width','3');shaft.setAttribute('stroke-linecap','round');
 const chip=document.createElementNS(svgNS,'image');
 chip.setAttribute('href',symbol.getAttribute('src'));chip.setAttribute('width','20');chip.setAttribute('height','20');chip.setAttribute('x','-10');chip.setAttribute('y','-10');
 cupG.innerHTML='<path d="M-9 0H9L6 10Q0 13-6 10Z" fill="#c73340" stroke="#ff9690" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="9" ry="3" fill="#291318" stroke="#ff9690" stroke-width="1.4"/>';
 svg.append(shaft,chip,cupG);document.body.append(svg);pole.setAttribute('data-pole-lifted','');
 const hand={x:rect.left+rect.width*.40,y:rect.top+rect.height*.55};
 shaft.setAttribute('x1',hand.x);shaft.setAttribute('y1',hand.y);
 const place=(pos,size,held)=>{
  shaft.setAttribute('x2',pos.x);shaft.setAttribute('y2',pos.y+8*size);
  cupG.setAttribute('transform',`translate(${pos.x} ${pos.y}) scale(${size})`);
  chip.setAttribute('transform',`translate(${pos.x} ${pos.y-5*size}) scale(${size*.75})`);
  chip.style.visibility=held?'visible':'hidden';
 };
 const tween=(a,b,ms,held,arc=0)=>new Promise(resolve=>{
  let began;
  const step=now=>{
   if(!scope.isConnected||document.hidden){resolve();return;}
   began??=now;
   const f=Math.min(1,(now-began)*speed/ms),e=f*f*(3-2*f);
   place({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e-Math.sin(f*Math.PI)*arc},.66,held);
   if(f<1)requestAnimationFrame(step);else resolve();
  };
  requestAnimationFrame(step);
 });
 try{
  arm?.classList.add('is-reaching');place(base,.66,false);
  await tween(base,src,310,false,12);
  if(!scope.isConnected||document.hidden)return;
  symbol.style.visibility='hidden';
  await tween(src,drop,400,true,21);
  if(!scope.isConnected||document.hidden)return;
  chip.setAttribute('transform',`translate(${drop.x} ${drop.y}) scale(.44)`);
  await chip.animate([{opacity:1},{opacity:0}],{duration:120/speed,fill:'forwards'}).finished.catch(()=>{});
  await tween(drop,base,190,false,10);
 }finally{svg.remove();pole.removeAttribute('data-pole-lifted');arm?.classList.remove('is-reaching');symbol.style.removeProperty('visibility');}
}
const describe=(roll,receipt)=>{
 const boosted=receipt.multiplier>1?receipt.multiplier+'× boost · ':'';
 if(roll.kind==='pair')return 'Two matching panels. '+(receipt.freeSpin?'No XP spent.':'15 XP refunded.')+' 2× winnings for the next five spins.';
 if(roll.kind==='bomb')return 'XP bomb. '+(receipt.bombLoss?fmt(receipt.bombLoss)+' XP deducted in addition to the spin cost.':'No extra XP deducted: your balance is zero.')+' Complete a lesson to reset the bomb chance.';
 if(roll.kind==='tool')return 'Tool on the centre line. No panel match.';
 if(roll.kind==='catch')return 'Logo caught! '+fmt(receipt.catchXP)+' XP added to the toolbag.';
 if(roll.kind==='right-logo')return 'Right pair caught! '+fmt(receipt.catchXP)+' XP banked, '+fmt(receipt.paid)+' XP paid. 5× panel and jackpot prizes for your next three spins.';
 if(roll.kind==='logo'){
  const fill=receipt.retryBonus?'Three FINDR logos. Bonus Lab rematch!':receipt.newBonus?'Three FINDR logos! Bonus Lab unlocked.':'Three FINDR logos.';
  return fill+(receipt.freeSpin?' No XP spent.':' 15 XP returned.')+(receipt.sackPaid?' Toolbag prize: '+fmt(receipt.sackPaid)+' XP.':'');
 }
 if(roll.kind==='combo')return 'Same maker, three different emulators. '+(receipt.freeSpin?'Free spin: no XP spent.':'15 XP returned.');
 if(roll.kind==='jackpot')return boosted+'Jackpot: '+fmt(receipt.paid)+' XP paid.';
 if(receipt.freeAward)return panelsById.get(roll.panelId).title+' match! Ten free spins unlocked and your stake was returned.';
 if(roll.kind==='menu')return boosted+panelsById.get(roll.panelId).title+' match: '+fmt(receipt.paid)+' XP paid.';
 return roll.forcedLoss?(receipt.freeSpin?'Streak rule: no match. No XP spent.':'Streak rule: 15 XP lost. Normal odds have resumed.'):(receipt.freeSpin?'No match. No XP spent.':'No match.');
};
const boostLabel=(n,n10=0)=>n10>0?'5× panel & jackpot prizes · '+n10+' spin'+(n10===1?'':'s')+' left':n>0?'2× panel & jackpot prizes · '+n+' spin'+(n===1?'':'s')+' left':'';
export function renderXpArcade(balance,boost=0,collectorXP=0,collectorCount=0,boost5=0,logoOddsCount=0,arcadeWinStreak=0,freeSpins=0,regularBp=150,detectorMisses=0,arcadeClaimSpins=0,rank=0,bombBp=0){
 const amount=Math.max(0,Number(balance)||0),broke=amount<ARCADE_STAKE&&!freeSpins;
 const meter=arcadeClaimProgress(arcadeClaimSpins),claimPrize=arcadeClaimReward(rank);
 return `<section class="findr-arcade" data-free-spins="${freeSpins}" aria-labelledby="findr-arcade-title">
 <header class="findr-arcade__head"><h2 id="findr-arcade-title" aria-label="XP Arcade">${classicMarquee()}</h2>
  <div class="rw-strip"><i></i>03 REELS &nbsp; / &nbsp; 01 LINE<i></i></div>
 </header>
 <div class="findr-arcade__card">
 ${reelRow()}
  <p id="findr-streak-warning" class="findr-arcade__boost" data-arcade-streak-warning role="status" ${arcadeWinStreak===5?"":"hidden"}>${freeSpins?"Five wins in a row. The next free spin won’t match or cost XP.":"Five wins in a row. The next spin is a guaranteed 15 XP loss."}</p>
 <div class="findr-arcade__deck">
 <div class="findr-arcade__wallet"><small>BALANCE</small><span class="findr-arcade__balance" data-arcade-balance aria-label="Rank XP balance">${fmt(amount)} XP</span></div>
  <button class="findr-arcade__spin" type="button" data-xp-arcade="slot" aria-label="${freeSpins?'Use a free spin':'Spin for 15 XP'}"${arcadeWinStreak===5?' aria-describedby="findr-streak-warning"':''}${broke?' disabled':''}><span>${freeSpins?'Free spin':'Spin'}</span><small>${freeSpins?'0 XP':'15 XP'}</small></button>
 </div>
 <p class="findr-arcade__low"  data-arcade-low ${broke?'':'hidden'}>You need at least 15 XP to play.</p>
  <div class="findr-arcade__result" data-arcade-result="slot" role="status" aria-live="polite"></div>
 <div class="classic-instruments">
 ${collector(collectorXP,collectorCount)}
 <div class="classic-status"> <p class="findr-arcade__boost" data-arcade-boost ${boost||boost5?"":"hidden"}>${boostLabel(boost,boost5)}</p> <p class="findr-arcade__boost" data-arcade-free-spins role="status" ${freeSpins?'':'hidden'}>${freeSpins} free spin${freeSpins===1?'':'s'} left</p> <button class="findr-shop-trigger" type="button" data-arcade-auto ${freeSpins?'':'hidden style="display:none"'}>Resume auto free spins</button></div>
 </div>
 <div class="classic-odds" aria-label="Next spin chances">
  <span>Three logos<strong data-arcade-logo-next>${arcadeWinStreak===5?"0%":oddsDisplay(logoOddsCount,regularBp).bonus}</strong></span>
  <span>Smoke Pole Sweep<strong data-detector-chance>${detectorChance(detectorMisses)}%</strong></span>
  <span>XP bomb<strong data-arcade-bomb-odds>${freeSpins||arcadeWinStreak===5?'0%':percent(bombBp)}</strong></span>
 </div>
 <section class="findr-arcade__claim" aria-labelledby="findr-claim-title">
 <div><strong id="findr-claim-title">Arcade XP boost</strong><span data-arcade-claim-text>${meter.xp} / ${ARCADE_CLAIM_XP} XP</span></div>
 <progress aria-label="Arcade XP boost" data-arcade-claim-meter value="${meter.xp}" max="${ARCADE_CLAIM_XP}"></progress>
 <p>Paid spins bank 1 XP each for the first four, then 2 XP for the next four, then 3 XP for the last four. Claim ${claimPrize} XP when full to start again${claimPrize>ARCADE_CLAIM_XP?' (includes +'+(claimPrize-ARCADE_CLAIM_XP)+' XP for your accepted rank)':''}. Normal wins are unchanged.</p>
 <button class="findr-shop-trigger" type="button" data-arcade-claim ${meter.ready?'':'disabled'}>Claim XP</button>
 <output data-arcade-claim-result role="status"></output>
 </section>
 <button class="findr-shop-trigger" type="button" data-shop-open>XP Shop</button>
 <details class="findr-arcade__paytable"><summary>Paytable &amp; odds</summary>
 <p>One linked draw across three reels. The centre row is the only payline. Completing a course on a regular emulator raises the overall regular-match chance from 1.5% to 5%. Earned badges double their panel’s matching weight within its pool. The three-logo chance is capped so the regular-match chance stays available. A paid spin costs 15 XP. Roll three of the same regular emulator on a paid spin and your 15 XP is returned, with ten free spins instead of a panel XP prize. Free spins run automatically until the batch ends. You can pause them, and they never continue into paid spins. They don’t cost XP or lower your level. They run at 1.75× speed and award 40% of new spin prizes (rounded down), including new toolbag finds. XP already in the toolbag pays out in full. Free spins don’t award another batch. Reel timing varies independently of awards; a longer spin doesn’t mean the result is better. Single logos and hand tools grow the toolbag without paying immediately. Each FINDR logo caught adds 1 percentage point to the next spin’s three-logo odds, capped to leave room for regular matches. The right-side pair adds 2 points. Hand tools and banked XP don’t affect the odds. Three FINDR logos reset the chance to 0.7%. The extra chance comes from ordinary panel matches. After five consecutive spins that pay more than 15 XP each, the next spin is a forced miss (15 XP charged if paid, 0 XP if free), regardless of the normal odds below. You’re warned before spinning. Refunds, catches and losses break the streak.</p>
 <ul><li><strong><span data-arcade-regular-odds>${oddsDisplay(logoOddsCount,regularBp).regular}</span> Regular-emulator match:</strong> a paid match refunds the stake and awards ten free spins.</li>
 <li><strong><span data-arcade-panel-odds>${oddsDisplay(logoOddsCount,regularBp).panel}</span> Other panel match:</strong> three matching non-gallery panels, pay 1 XP per published Menu Map entry. A three-panel match on a free spin pays 40% of that. A regular-emulator match on a paid spin instead returns the stake and gives ten free spins. Smaller maps land more often. Some matches pay less than the 15 XP stake.</li>
 <li><strong>8% Maker combo:</strong> three different models from one maker return 15 XP.</li>
 <li><strong><span data-arcade-logo-odds>${oddsDisplay(logoOddsCount,regularBp).bonus}</span> Three FINDR logos:</strong> three logos return 15 XP, pay out the toolbag, and can unlock the Bonus Lab. Choose Easy or Hard in 5 seconds (defaults to Easy). Easy pays 5,000 XP for two tasks in 60 seconds. Hard lets you bank 10,000 XP at five tasks, 20,000 at ten, or 40,000 at fifteen. One wrong menu forfeits the unbanked prize. Another match can unlock a retry; one prize per level.</li>
 <li><strong>0.05% Jackpot:</strong> three gold 5K tiles pay 5,000 XP total.</li><li><strong>5% Pair:</strong> exactly two identical panels refund 15 XP and give 2× panel and jackpot prizes on the next five spins. A new pair refreshes the boost to five; it doesn’t stack. Boosts count down on each spin, never multiply together, and don’t apply to refunds, the toolbag or Bonus Lab XP.</li><li><strong>4% Single FINDR logo:</strong> 2.3% left, 1% middle, 0.7% right (single-logo outcomes only). Bank 500–750 XP in the toolbag. It pays out only when three FINDR logos land.</li><li><strong>1% Right-side FINDR pair:</strong> get 200 XP, bank both logos and get 5× panel and jackpot prizes on the next three spins.</li><li><strong>Hand tools:</strong> the top and bottom rows have tools on 90% of spins, with two or three on 36%. A centre-line tool is a separate 1% result before the streak rule. Each tool adds 200 XP to the toolbag (80 on a free spin). Tools never form a panel match. Top and bottom tools don’t affect what lands on the centre line.</li><li><strong>Up to 10.95% No centre-line match:</strong> no payout on the centre line. Any active bomb chance comes out of this miss pool. Outer tools and Smoke Pole Sweep can still bank XP.</li></ul>
 <p><strong>XP bomb:</strong> The first 12 paid spins after a completed lesson or rank change have no bomb. After that, the chance can rise from 0.20% to 0.60% at Rank 1. Higher accepted ranks lower it and add 2 XP per rank to each boost claim above Rank 1. A bomb can take up to 1,000 XP after the 15 XP spin cost, never below zero. Free spins and forced streak misses cannot land a bomb. Normal matches and their odds are unchanged.</p>
 <p><strong>Smoke Pole Sweep:</strong> starts at 1% and adds 1 percentage point after each spin without a sweep. It resets after a sweep. He smoke-tests five to nine panels; all nine happen on 2% of sweeps. Four or five detectors stay. Each kept detector has a 1 in 50,000 chance of 250,000 XP and a 1 in 250,000 chance of 500,000 XP on a paid spin. Free-spin equivalents are 100,000 and 200,000 XP. The detector reels take 5 to 10 seconds to settle so you can read the passing rare values. Passing values don’t count as wins. Only stopped detectors add XP to the toolbag, not the wallet.</p>
 <details><summary>All panel payouts</summary><ul>${ARCADE_PANELS.map(p=>'<li>'+esc(p.title)+' · '+(isRegularArcadeEmulator(p.id)?'10 free spins on a paid match; ':'')+(!isRegularArcadeEmulator(p.id)?fmt(p.menus)+' XP paid spin; ':'')+fmt(freeSpinXP(p.menus))+' XP on a free spin'+'</li>').join('')}</ul></details>
 </details>
 <p class="findr-arcade__notice">In-app XP only. No purchases, trading or cash-out.</p></div></section>`;
}
export function createXpArcadeController({app,transact,claim,onRankChange=()=>{},draw=uniformDraw}={}){
 let busy=false,autoScope=null,autoTimer=0,autoBudget=0,audioContext=null;
 const eligible=scope=>!!scope&&app.contains(scope)&&!document.hidden&&Number(scope.dataset.freeSpins)>0&&location.hash.startsWith('#training/@profile');
 function syncAuto(scope){
  const controls=scope?.querySelector('[data-arcade-auto]');
  if(!controls)return;
  const remaining=Number(scope.dataset.freeSpins),running=remaining>0&&autoScope===scope;
  controls.hidden=!remaining;
  controls.style.display=remaining?'':'none';
  controls.textContent=running?'Pause free spins':'Resume auto free spins';
  const spinButton=scope.querySelector('[data-xp-arcade]');
  if(remaining&&spinButton)spinButton.disabled=busy||running;
 }
 function stopAuto(){
  if(autoTimer)clearTimeout(autoTimer);
  autoTimer=0;autoBudget=0;
  const previous=autoScope;autoScope=null;
  if(previous?.isConnected)syncAuto(previous);
 }
 function scheduleAuto(delay=650){
  if(autoTimer)clearTimeout(autoTimer);
  autoTimer=0;
  if(!autoBudget||!eligible(autoScope)){stopAuto();return;}
  autoTimer=setTimeout(()=>{
   autoTimer=0;
   const scope=autoScope;
   if(!eligible(scope)){stopAuto();return;}
   // A bonus, level-up, or shop takes priority over the batch.
   if(busy||document.querySelector('dialog[open],.findr-walk-bonus--fullscreen')){scheduleAuto(300);return;}
   autoBudget--;
   spin(scope,scope.querySelector('[data-xp-arcade]'),true);
  },delay);
 }
 function soundContext(){
  if(!audioContext||audioContext.state==='closed'){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(Audio)try{audioContext=new Audio();}catch{}
  }
  audioContext?.resume().catch(()=>{});
  return audioContext;
 }
 function stopScope(){
  stopAuto();const audio=audioContext;audioContext=null;
  if(audio&&audio.state!=='closed')audio.close().catch(()=>{});
 }
 globalThis.addEventListener('hashchange',stopScope);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopScope();});
 const updateControls=(scope,balance,boost,boost5=0,remaining=Number(scope.dataset.freeSpins)||0)=>{
  const button=scope.querySelector('[data-xp-arcade]'),free=scope.querySelector('[data-arcade-free-spins]');
  scope.dataset.freeSpins=remaining;
  syncAuto(scope);
  button.disabled=busy||autoScope===scope||balance<ARCADE_STAKE&&!remaining;
  button.setAttribute('aria-label',remaining?'Use a free spin':'Spin for 15 XP');
  button.querySelector('span').textContent=remaining?'Free spin':'Spin';
  button.querySelector('small').textContent=remaining?'0 XP':'15 XP';
  free.hidden=!remaining;
  free.textContent=remaining+' free spin'+(remaining===1?'':'s')+' left';
  scope.querySelector('[data-arcade-balance]').textContent=fmt(balance)+' XP';
  scope.querySelector('[data-arcade-low]').hidden=balance>=ARCADE_STAKE||!!remaining;
  if(Number.isInteger(boost)){const label=scope.querySelector('[data-arcade-boost]');label.hidden=boost<=0&&boost5<=0;label.textContent=boostLabel(boost,boost5);}
 };
 function updateClaim(scope,spins,locked=false){
  const meter=scope.querySelector('[data-arcade-claim-meter]'),button=scope.querySelector('[data-arcade-claim]');
  if(!meter||!button)return;
  if(Number.isInteger(spins)){
   const info=arcadeClaimProgress(spins);
   meter.value=info.xp;
   scope.querySelector('[data-arcade-claim-text]').textContent=info.xp+' / '+ARCADE_CLAIM_XP+' XP';
  }
  button.disabled=locked||meter.value<ARCADE_CLAIM_XP;
 }
 function handle(event){
  const claimButton=event.target.closest?.('button[data-arcade-claim]');
  if(claimButton&&app.contains(claimButton)){
   event.preventDefault();
   const scope=claimButton.closest('.findr-arcade');
   if(!scope||busy||claimButton.disabled||typeof claim!=='function')return true;
   const out=scope.querySelector('[data-arcade-claim-result]'),spinButton=scope.querySelector('[data-xp-arcade]');
   busy=true;updateClaim(scope,undefined,true);spinButton.disabled=true;
   Promise.resolve().then(claim).then(result=>{
    if(app.contains(scope)){
     updateClaim(scope,result.spins);
     scope.querySelector('[data-arcade-balance]').textContent=fmt(result.balance)+' XP';
     scope.querySelector('[data-arcade-low]').hidden=result.balance>=ARCADE_STAKE||!!Number(scope.dataset.freeSpins);
     out.textContent=result.claimed?'+'+result.claimed+' XP added to your balance.':'This boost is no longer ready to claim.';
    }
    onRankChange(result);
   }).catch(e=>{if(app.contains(scope))out.textContent=e?.message||'Could not claim XP.';}).finally(()=>{
    busy=false;
    if(app.contains(scope)){
     updateClaim(scope);
     spinButton.disabled=autoScope===scope||!scope.querySelector('[data-arcade-low]').hidden;
    }
   });
   return true;
  }
  const toggle=event.target.closest?.('button[data-arcade-auto]');
  if(toggle&&app.contains(toggle)){
   event.preventDefault();
   const scope=toggle.closest('.findr-arcade');
   if(autoScope===scope)stopAuto();
   else if(eligible(scope)){soundContext();autoScope=scope;autoBudget=Number(scope.dataset.freeSpins);syncAuto(scope);scheduleAuto(180);}
   return true;
  }
  const button=event.target.closest?.('button[data-xp-arcade]');
  if(!button||!app.contains(button))return false;
  event.preventDefault();
  const scope=button.closest('.findr-arcade');
  if(!scope||busy||button.disabled||autoScope===scope)return true;
  return spin(scope,button,Boolean(Number(scope.dataset.freeSpins)));
 }
 function spin(scope,button,freeOnly){
  if(busy||!scope.isConnected||document.hidden||freeOnly&&!Number(scope.dataset.freeSpins))return true;
  const cue=spinAudio(soundContext());
  const outlet=scope.querySelector('[data-arcade-result="slot"]');
  busy=true;
  button.disabled=true;
  updateClaim(scope,undefined,true);
  outlet.textContent='Preparing reels…';
  void (async()=>{
   let saved;
   try{
    saved=await transact(draw,{freeOnly});
    const {reels,pickups=[],...receipt}=saved.roll;
    if(!Number.isSafeInteger(saved?.balance)||saved.balance<0)throw Error('Could not display the updated balance. Reopen your profile.');
    if(app.contains(scope)){
     const speed=saved.freeSpin?FREE_SPIN_SPEED:1;
     const extra=reducedMotion()?0:spinExtraMs(cosmeticDraw);
     const actorSpeed=speed/(1+extra/5000);
     cue('tempo',speed);
     outlet.textContent='Reels spinning…';
     cue('roll');
     await animateReels(scope,reels,cue,pickups,speed,extra);
     cue('tempo',actorSpeed);
     for(const pickup of pickups){
      if(!scope.isConnected||document.hidden)break;
      const reel=scope.querySelector('[data-arcade-reel="'+pickup.column+'"]');
      const caught=reel?.querySelectorAll('.findr-reel__symbol')[pickup.row];
      if(caught){
       cue('catch');
       await collectSymbol(scope,caught,actorSpeed*(pickups.length>1?2:1.5));
       caught.setAttribute('data-collected','');
       caught.querySelector('img').style.visibility='hidden';
       caught.querySelector('span').textContent='Caught';
       caught.removeAttribute('aria-hidden');
       caught.setAttribute('aria-label',pickup.tool.title+' collected from '+['top','centre','bottom'][pickup.row]+' row');
      }
     }
     if(receipt.kind==='catch'||receipt.kind==='right-logo'){
      for(const caught of scope.querySelectorAll('[data-symbol=findr-logo]')){
       cue('catch');
       const cell=caught.querySelector('.is-centre');
       await collectSymbol(scope,cell,actorSpeed);
       caught.setAttribute('data-sack-caught','');
       caught.setAttribute('aria-label','FINDR logo collected');
       cell.querySelector('span').textContent='Caught';
      }
     }
     scope.querySelector('.findr-reels').dataset.result=receipt.kind;
     if(saved.detectorDrop&&scope.isConnected&&!document.hidden){
      outlet.textContent='Smoke Pole Sweep!';
      const variety=[...ARCADE_PANELS].sort((a,b)=>depth(b)-depth(a)).slice(0,9);
      await showDetectorDrop(scope,saved.detectorDrop,cue,variety,actorSpeed,saved.freeSpin?freeSpinXP:undefined);
     }
     if((saved.newBonus||saved.retryBonus)&&scope.isConnected&&!document.hidden){
      cue('bonus');
      const banner=document.createElement('div');banner.className='findr-arcade__bonus-reveal';
      banner.setAttribute('aria-hidden','true');banner.textContent='BONUS!';
      scope.append(banner);outlet.textContent=saved.retryBonus?'Bonus rematch.':'Bonus unlocked.';
      try{await pause(reducedMotion()?300:720/actorSpeed);}finally{banner.remove();}
      saved.autoBonus=scope.isConnected&&!document.hidden;
     }
     if(saved.rightBoost&&scope.isConnected&&!document.hidden){
      cue('bonus');
      const banner=document.createElement('div');banner.className='findr-arcade__bonus-reveal';
      banner.setAttribute('aria-hidden','true');banner.textContent='5× BOOST!';
      scope.append(banner);outlet.textContent='5× prizes for the next three spins.';
      try{await pause(reducedMotion()?300:900/actorSpeed);}finally{banner.remove();}
     }
     if(scope.isConnected&&!document.hidden&&['menu','pair','combo','jackpot','logo'].includes(receipt.kind)&&!saved.newBonus&&!saved.retryBonus&&!saved.detectorDrop){
      cue('win');
      await pause(330/actorSpeed);
     }
     outlet.textContent=describe(receipt,saved)+(pickups.length?' '+pickups.length+' tool'+(pickups.length===1?'':'s')+' caught: +'+fmt(saved.toolXP)+' XP into the toolbag.':'')+(saved.detectorDrop?' Smoke Pole Sweep: +'+fmt(saved.detectorDrop.total)+' XP into the toolbag.':'')+(saved.levelUp?' Level '+saved.levelUp+' reached. Your XP carries over.':'');
    }
   }catch(e){stopAuto();if(app.contains(scope))outlet.textContent=e?.message||'Could not save the spin.';}
   finally{
    cue('stop');
    busy=false;
    if(app.contains(scope)){
     if(saved&&Number.isSafeInteger(saved.balance)&&saved.balance>=0){
      if(saved.freeAward&&saved.freeSpins&&!document.hidden){autoScope=scope;autoBudget=saved.freeSpins;}
      if(!saved.freeSpins&&autoScope===scope)stopAuto();
      updateControls(scope,saved.balance,saved.boost,saved.boost5,saved.freeSpins);
      updateClaim(scope,saved.arcadeClaimSpins);
      const shown=oddsDisplay(saved.logoOddsCount,saved.regularBp),forcedNext=saved.arcadeWinStreak===5;
      scope.querySelector('[data-arcade-logo-next]').textContent=forcedNext?'0%':shown.bonus;
      const warning=scope.querySelector('[data-arcade-streak-warning]');warning.hidden=!forcedNext;warning.textContent=saved.freeSpins?'Five wins in a row. The next free spin won’t match or cost XP.':'Five wins in a row. The next spin is a guaranteed 15 XP loss.';
      if(forcedNext)button.setAttribute('aria-describedby','findr-streak-warning');else button.removeAttribute('aria-describedby');
      for(const odds of scope.querySelectorAll('[data-arcade-logo-odds]'))odds.textContent=shown.bonus;
      scope.querySelector('[data-arcade-panel-odds]').textContent=shown.panel;
      scope.querySelector('[data-arcade-regular-odds]').textContent=shown.regular;
      scope.querySelector('[data-detector-chance]').textContent=detectorChance(saved.detectorMisses)+'%';
      scope.querySelector('[data-arcade-bomb-odds]').textContent=forcedNext||saved.freeSpins?'0%':percent(saved.nextBombBp);
      const score=scope.querySelector('[data-sack-score]'),label=scope.querySelector('[data-sack-count]');
      if(score&&label&&Number.isInteger(saved.collectorXP)){
       score.textContent=fmt(saved.collectorXP)+' XP';label.textContent=sackLabel(saved.collectorCount);
      }
     }
     else {button.disabled=false;updateClaim(scope);}
    }
    if(saved)onRankChange(saved);
    if(autoScope===scope)scheduleAuto();
   }
  })();
  return true;
 }
 return {handle,isBusy:()=>busy,update(balance,boost=0,boost5=0){const scope=app.querySelector('.findr-arcade');if(scope)updateControls(scope,balance,boost,boost5);}};
}
