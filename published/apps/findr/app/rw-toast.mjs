// Three canteen call-outs. All clues remain visible when motion is off.
const keys=['1','2','3'];
const trails=n=>n===1?'one curl':n+' curls';
const describe=({dish,count,wink})=>(wink?'Winking ':'Wide-eyed ')+dish+' with '+trails(count);

function ticket(seed,round){
 const target=keys[Math.floor(seed/[1,3,9][round])%3];
 const count=1+Math.floor(seed/(round===1?27:81))%3;
 const wink=round===2&&!!(seed&256);
 const dish=round===1?'kettle':'toast';
 const order={dish,count,wink};
 const decoys=[
  [{dish:'kettle',count:2,wink:true},{dish:'kettle',count:1,wink:false}],
  [{...order,count:count%3+1},{...order,dish:'toast'}],
  [{...order,wink:!wink},{...order,count:(count+1)%3+1}]
 ][round];
 if(seed&(512<<round))decoys.reverse();
 const hatches=keys.map(k=>k===target?order:decoys.shift());
 const task=['Find the burnt toast','Kettle with '+trails(count),describe(order)][round];
 return {seed,round,target,hatches,task};
}

function eyes(wink){
 return `<g stroke="#271819" stroke-width="2.8" stroke-linecap="round">
  <ellipse cx="38" cy="63" rx="5.5" ry="7" fill="#fffbed"/>
  <ellipse cx="39" cy="64" rx="2.6" ry="4" fill="#23181d" stroke="none"/>
  ${wink?'<path d="M56 64Q61 57 67 64" fill="none" stroke-width="4"/>':'<ellipse cx="62" cy="63" rx="5.5" ry="7" fill="#fffbed"/><ellipse cx="61" cy="64" rx="2.6" ry="4" fill="#23181d" stroke="none"/>'}
  <path d="M45 72Q50 79 55 72" fill="none"/>
 </g><path d="M29 70h6m30 0h6" stroke="#ff8064" stroke-width="4" stroke-linecap="round"/>`;
}

function dishArt({dish,wink}){
 const face=eyes(wink);
 if(dish==='toast')return `<g class="rw-toast-pop">
  <path d="M25 86V61C7 52 19 34 36 36Q50 28 64 36C81 34 93 52 75 61V86Z" fill="#c05219" stroke="#301724" stroke-width="3"/>
  <path d="M29 84V58C15 51 24 38 38 41Q50 33 62 41C76 38 85 51 71 58V84Z" fill="#ffc65a"/>
  <path d="M30 58C12 49 28 37 37 40Q49 32 63 40C80 38 86 53 71 57L65 51L59 55L48 50L39 55L34 53Z" fill="#682e22"/>
  <path d="M31 47l5-1m11-4 5 1m12 3 4 1" stroke="#b85725" stroke-width="3" stroke-linecap="round"/>
  ${face}</g>
  <path d="M16 95V88Q16 80 25 80H75Q84 80 84 88V95Z" fill="#ff5246" stroke="#381c25" stroke-width="3"/>
  <path d="M23 85H77" stroke="#ffb887" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 90H76" stroke="#64212e" stroke-width="3"/><circle cx="69" cy="90" r="3" fill="#fff1ac"/>`;
 return `<g class="rw-toast-jig">
  <path d="M69 53C101 35 99 78 74 76" fill="none" stroke="#123349" stroke-width="12"/>
  <path d="M69 53C101 35 99 78 74 76" fill="none" stroke="#9ce6dc" stroke-width="6"/>
  <path d="M32 57L8 49L23 73M42 43Q40 30 50 30Q60 30 58 43" fill="#8edacf" stroke="#123349" stroke-width="3"/>
  <path d="M31 44H67Q87 68 77 90Q50 96 23 90Q13 68 31 44Z" fill="#4ae2d6" stroke="#123349" stroke-width="3"/>
  <path d="M69 50Q76 69 65 91L77 89Q84 69 69 50Z" fill="#159aa6"/>
  <path d="M27 44Q30 37 50 37Q70 37 73 44L70 48H30Z" fill="#ffe160" stroke="#123349" stroke-width="3"/>
  <path d="M29 55L26 62" stroke="#d3ffff" stroke-width="4" stroke-linecap="round"/>
  ${face}<path d="M25 86Q50 91 75 86" fill="none" stroke="#147c84" stroke-width="4"/></g>`;
}

function hatch(item,i){
 const curls=Array.from({length:item.count},(_,j)=>`<g transform="translate(${50+(j-(item.count-1)/2)*21} 0)">
  <path class="rw-toast-curl" style="animation-delay:-${j*280}ms" d="M0 24C-14 17 13 13 0 5" stroke="${item.dish==='toast'?'#ffdc90':'#c3f6ff'}" stroke-linecap="round" stroke-width="5" fill="none"/>
 </g>`).join('');
 return `<button type="button" data-rw="play" data-pick="${keys[i]}" aria-label="Hatch ${i+1}, ${describe(item)}">
  <svg viewBox="0 0 100 100" aria-hidden="true">
   <ellipse cx="50" cy="92" rx="44" ry="7" fill="#060e17"/>
   ${dishArt(item)}${curls}
  </svg><span>${keys[i]}</span></button>`;
}

export const toast={
 badge:'<svg aria-hidden="true" viewBox="11 23 78 72">'+dishArt({dish:'toast',wink:true})+'</svg>',
 title:'Toast Patrol',
 brief:'The canteen detector has gone off again. Match three orders in a row.',
 start(seed){
  if(!Number.isInteger(seed)||seed<0||seed>65535)throw Error('Invalid canteen shift.');
  return ticket(seed,0);
 },
 step(state,key){
  if(state.outcome||!keys.includes(key))throw Error('Invalid hatch.');
  if(key!==state.target)return {...state,outcome:'missed'};
  return state.round===2?{...state,outcome:'solved'}:ticket(state.seed,state.round+1);
 },
 html(state){
  return `<div class="rw-toast">
   <div class="rw-toast-ticket" role="status">
    <svg viewBox="0 0 48 38" aria-hidden="true">
     <path d="M3 4H45L41 15L35 19L32 24H16L13 19L7 15Z" fill="#d3e9f2" stroke="#4b6c87" stroke-width="2"/>
     <path d="M6 10H42M12 15h4m3 0h3m3 0h3m3 0h4" stroke="#32506a" stroke-width="3"/>
     <circle cx="24" cy="21" r="3" fill="#ff4738"/>
     <path class="rw-toast-chirp" d="M16 28Q24 33 32 28M11 31Q24 40 37 31" stroke="#fc925c" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    </svg>
    <div><span>${['Canteen call','Nice catch','Last order'][state.round]} · ${state.round+1} / 3</span><strong>${state.task}</strong></div>
   </div>
   <div class="rw-toast-hatches">${state.hatches.map(hatch).join('')}</div>
  </div>`;
 }
};

export const toastCSS=`
.rw-toast{margin:8px auto 14px;max-width:410px}
.rw-toast-ticket{display:flex;gap:10px;align-items:center;text-align:left;padding:9px;background:#081724;border:1px solid #295061;border-radius:9px}
.rw-toast-ticket svg{flex:0 0 38px;width:38px;height:32px}
.rw-toast-ticket span{font:700 11px/1.3 ui-monospace,monospace;color:#6ef7df;text-transform:uppercase;letter-spacing:.08em}
.rw-toast-ticket strong{display:block;font:800 clamp(14px,3.7vw,17px)/1.25 system-ui;color:#fff1c6}
.rw-toast-hatches{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:7px}
.rw-machine .rw-toast-hatches button{padding:0;overflow:hidden;min-width:0;background:radial-gradient(ellipse at 50% 72%,#455565,#14202f 78%);border:1px solid #88734a;border-radius:10px;box-shadow:inset 0 3px 5px #0009,0 3px #895113}
.rw-toast-hatches button:focus-visible{outline:3px solid #94fff9;outline-offset:2px}
.rw-toast-hatches button:active{box-shadow:none}
.rw-toast-hatches svg{display:block;width:100%;height:auto;pointer-events:none}
.rw-toast-hatches span{display:block;font:950 16px/1.6 system-ui;color:#35250b;border-top:2px solid #fff0c0;background:linear-gradient(#ffdc74,#ffa822)}
.rw-toast-curl{animation:rw-toast-drift 1.6s ease-in-out infinite alternate}
.rw-toast-pop{animation:rw-toast-hop 2.25s ease-in-out infinite}
.rw-toast-jig{transform-origin:50px 89px;animation:rw-toast-rock 2.4s ease-in-out infinite}
.rw-toast-chirp{animation:rw-toast-ring 1.25s ease-in-out infinite alternate}
@keyframes rw-toast-drift{from{transform:translate(-1px,1px)}to{transform:translate(1px,-2px);opacity:.82}}
@keyframes rw-toast-hop{0%,72%,100%{transform:translateY(0)}82%{transform:translateY(-4px)}92%{transform:translateY(2px)}}
@keyframes rw-toast-rock{0%,55%,100%{transform:rotate(0)}70%{transform:rotate(-4deg)}85%{transform:rotate(3deg)}}
@keyframes rw-toast-ring{to{transform:translateY(2px);opacity:.35}}
.rw-reduced .rw-toast *{animation:none}
@media(prefers-reduced-motion:reduce){.rw-toast *{animation:none}}
`;
