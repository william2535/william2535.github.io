// Two CCTV tapes. The player decides when to hide each tape. The seed and
// recorded picks are sufficient to reconstruct a game without a clock or DOM.
const kit = [
  ['Hard hat', `<path fill="#ffc12c" d="M13 35a27 26 0 0 1 54 0Z"/><path fill="#ffec85" d="M34 34 33 9Q40 5 47 9L46 34Z"/>
    <path stroke="#e5970f" fill="none" d="M22 30Q22 22 27 17M58 30Q58 22 53 17"/>
    <rect x="8" y="31" width="64" height="8" rx="4" fill="#ffcf4b"/><path stroke="#fff7c7" d="M15 34H47"/> `],
  ['Headphones', `<path stroke="#130e31" stroke-width="11" d="M10 50C2 0 78 0 70 50" fill="none"/>
    <path stroke="#e590ff" stroke-width="5" d="M10 50C2 0 78 0 70 50" fill="none"/>
    <rect x="3" y="37" width="14" height="26" rx="6" fill="#b052ff"/><rect x="63" y="37" width="14" height="26" rx="6" fill="#b052ff"/>
    <path d="M9 43V54M70 43V54" stroke="#fcd5ff"/><path d="M68 60Q64 74 48 69" fill="none"/><rect x="42" y="65" width="12" height="7" rx="3" fill="#fcb1ff"/> `],
  ['Party hat', `<path fill="#ff5a7d" d="M23 32 40 5 57 32Q38 38 23 32Z"/>
    <path stroke="none" fill="#fff8ce" d="M29 23 46 16 49 21 25 30ZM36 34 53 27 56 31 49 34Z"/>
    <circle fill="#ffed91" cx="40" cy="7" r="5"/> `],
  ['Bow tie', `<path fill="#47efba" d="M40 78Q12 57 17 83Q13 101 40 85Q67 101 63 83Q68 57 40 78Z"/>
    <path stroke="#088480" d="M25 79 37 82M55 79 43 82"/><rect x="34" y="75" width="12" height="13" rx="4" fill="#a0ffe5"/>
    <g fill="none" stroke="#6dffdd" stroke-width="2.5"><circle cx="26" cy="50" r="10"/><circle cx="54" cy="50" r="10"/><path d="M36 49H44"/></g>`]
];
function bandit(id){
  return `<g class="rw-night-bob" stroke="#08172b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
   <path fill="#62788f" d="M13 100Q14 66 40 65Q66 66 67 100Z"/><path fill="#deeff6" d="M24 100Q26 71 40 73Q54 71 56 100Z"/>
   <path fill="#91aec1" d="M12 45Q-2 4 27 27Q40 22 53 27Q82 4 68 45L77 55 70 56 74 61Q40 88 6 61L10 56 3 55Z"/>
   <path fill="#455673" stroke="none" d="M14 35 12 25 22 30ZM66 35 68 25 58 30Z"/>
   <path fill="#eaffff" stroke="none" d="M9 61 14 56 10 56Q14 35 30 37Q40 46 50 37Q66 35 70 56L66 56 71 61Q40 84 9 61Z"/>
   <path fill="#162640" stroke="none" d="M10 55Q20 30 38 50Q32 68 10 55ZM70 55Q60 30 42 50Q48 68 70 55Z"/>
   <g class="rw-night-blink" stroke="none" fill="white"><ellipse cx="27" cy="50" rx="5" ry="6"/><ellipse cx="53" cy="50" rx="5" ry="6"/>
    <path stroke="#132236" stroke-width="5" d="M28 51V52M52 51V52"/></g>
   <path fill="#132236" d="M35 57Q40 54 45 57Q40 65 35 57Z"/><path fill="none" stroke-width="2" d="M33 63Q35 67 40 62Q45 67 47 63"/>
   ${kit[id][1]}</g>`;
}

// Four different backgrounds give each camera a second memory cue.
const views=[
  '<path d="M8 72V8H152V72M12 21H148M12 34H148M12 47H148M12 60H148"/><path stroke-width="6" d="M4 72H156"/>',
  '<path stroke-width="10" d="M12 0V53Q12 60 19 60H109Q118 60 118 50V0M146 0V70"/><circle cx="118" cy="36" r="12"/><path d="M106 36H130M118 24V48"/>',
  '<path d="M0 31H160M0 65H160M12 31V11H37V31M104 65V39H140V65M110 46H122"/><path stroke-width="8" d="M9 59H37M113 24H146"/>',
  '<path d="M0 61H18V19H44V39H118V8H140V50H160M25 28H36M25 36H36M125 16H133M125 25H133M125 34H133"/>'
];
const names=['Bay','Plant','Store','Roof'];
function feed(s,i){
  const found=s.targets.slice(0,s.index).includes(i);
  const hidden=s.locked&&!found;
  const cam='0'+(i+1)+' · '+names[i];
  const name=cam+(hidden?'':', '+kit[s.slots[i]][0])+(found?', found':'');
  const tag=hidden?'button':'div';
  return `<${tag} class="rw-night-feed${found?' rw-night-ok':''}" style="--rw-night-delay:-${i*510}ms" aria-label="${name}" ${hidden?`type="button" data-rw="play" data-pick="cam${i}"`:'role="img"'}>
    <svg aria-hidden="true" viewBox="0 0 160 94"><g stroke="#245460" stroke-width="3" fill="none">${views[i]}</g>
     <path fill="#0a202d" d="M0 73H160V94H0Z"/><path d="M8 24V8H24M136 8H152V24M8 70V86H24M136 86H152V70" stroke="#9ae4ed" stroke-width="2" fill="none"/>
     ${hidden?`<path d="M62 29H85L91 35V49H62Z" stroke="#b8f6ff" stroke-width="2.5" fill="#24606c"/><path fill="#b8f6ff" d="M95 37 106 31V51L95 45ZM74 52H79V59H90V63H74Z"/>`:`<g transform="translate(40)">${bandit(s.slots[i])}</g>`}
    </svg>
    <span>${cam}</span><b>${found?'✓':hidden?'?':'●'}</b></${tag}>`;
}
function tape(seed,round){
  let x=(seed+round*0x9e3779b9)>>>0;
  function shuffled(){
    const list=[0,1,2,3];
    for(let i=3;i>0;i--){
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      const j=Math.floor(x/4294967296*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  return {seed,round,slots:shuffled(),targets:shuffled().slice(0,round),index:0,locked:false};
}
export const night={
  badge:'<svg aria-hidden="true" viewBox="0 0 80 97">'+bandit(0)+'</svg>',
  title:'Night Shift',
  brief:'The raccoons are back. Memorise their outfits, then pick the right cameras on two tapes.',
  start(seed){return tape(seed,1);},
  step(s,key){
    if(!s.outcome){
      if(!s.locked&&key==='lock')return {...s,locked:true};
      if(s.locked&&typeof key==='string'&&/^cam[0-3]$/.test(key)){
        const pick=Number(key[3]);
        if(!s.targets.slice(0,s.index).includes(pick)){
          if(s.targets[s.index]!==pick)return {...s,outcome:'missed'};
          if(s.index+1<s.targets.length)return {...s,index:s.index+1};
          if(s.round===1)return tape(s.seed,2);
          return {...s,outcome:'solved'};
        }
      }
    }
    throw Error('Invalid CCTV control.');
  },
  html(s){
    const id=s.slots[s.targets[s.index]];
    const cue=s.outcome?(s.outcome==='solved'?'All suspects spotted!':'That one got away!'):
      s.locked?`${s.index?'Spot on! Now find':'Find'} the ${kit[id][0].toLowerCase()}`:
      s.round===1?'Remember who’s where':'Nice catch! Remember two this time';
    const picture=s.locked?`<svg aria-hidden="true" viewBox="0 0 80 94">${bandit(id)}</svg>`:'';
    return `<div class="rw-night">
     <div class="rw-night-cue" role="status">${picture}<div><span>TAPE 0${s.round} / 02${s.locked?' · PICK '+(s.index+1)+' / '+s.round:''}</span><strong>${cue}</strong></div></div>
     <div class="rw-night-wall">${[0,1,2,3].map(i=>feed(s,i)).join('')}</div>
     ${s.locked||s.outcome?'':'<button type="button" data-rw="play" data-pick="lock">Ready · Hide the feeds</button>'}
    </div>`;
  }
};
export const nightCSS=`
.rw-night{max-width:410px;margin:8px auto 12px;background:#030b11;padding:6px;border-radius:12px;border:1px solid #325461}
.rw-night-wall{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.rw-night-cue{display:flex;justify-content:center;align-items:center;gap:9px;min-height:56px;margin-bottom:5px}
.rw-night-cue svg{flex:none;width:44px;height:52px}
.rw-night-cue span{font:700 11px/1.4 monospace;letter-spacing:1px;color:#6beed7}
.rw-night-cue strong{display:block;color:#fff;font:800 15px/1.3 system-ui}
.rw-machine .rw-night .rw-night-feed{display:block;position:relative;min-width:0;width:100%;padding:0;overflow:hidden;background:radial-gradient(ellipse at center,#22616d,#071a29);border:1px solid #2e5c65;border-radius:7px}
.rw-night-feed svg{display:block;width:100%;height:auto}
.rw-machine .rw-night button.rw-night-feed{border-color:#7ce6e5}
.rw-machine .rw-night button.rw-night-feed:hover{background:#225567}
.rw-machine .rw-night .rw-night-ok{border-color:#48ffba}
.rw-night-feed span,.rw-night-feed b{position:absolute;background:#04121be6;padding:3px 4px;border-radius:4px;font:800 clamp(10px,2.6vw,12px)/1.05 monospace;left:3px;bottom:3px;color:#e5ffff}
.rw-night-feed b{left:auto;bottom:auto;right:3px;top:3px;color:#ff717d}
.rw-night-ok b,.rw-night button b{color:#74ffda}
.rw-night-feed:after{content:'';position:absolute;pointer-events:none;inset:0;background:repeating-linear-gradient(0deg,#b6fff80b 0 1px,transparent 1px 4px)}
.rw-night-feed:before{content:'';position:absolute;pointer-events:none;inset:0;background:linear-gradient(transparent 75%,#aafff21f);animation:rw-night-scan 4s linear infinite var(--rw-night-delay)}
.rw-machine .rw-night [data-pick=lock]{width:100%;background:#70f0d1;border-color:#aaffee;color:#051b26;margin-top:6px}
.rw-night-bob{transform-origin:40px 92px;animation:rw-night-peek 2.5s ease-in-out infinite var(--rw-night-delay,0s)}
.rw-night-blink{transform-origin:40px 50px;animation:rw-night-blink 3.8s ease infinite var(--rw-night-delay,0s)}
@keyframes rw-night-blink{0%,44%,50%,100%{transform:scaleY(1)}47%{transform:scaleY(.08)}}
@keyframes rw-night-peek{0%,100%{transform:rotate(-4deg) translateY(3px)}50%{transform:rotate(4deg)}}
@keyframes rw-night-scan{from{transform:translateY(-100%)}to{transform:translateY(100%)}}
.rw-reduced .rw-night *,.rw-reduced .rw-night-feed:before{animation:none!important}
@media(prefers-reduced-motion:reduce){.rw-night *,.rw-night-feed:before{animation:none!important}}
`;
