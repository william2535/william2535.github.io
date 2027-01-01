// Clockwise bit order: up, right, down, left. A tile is either an elbow or a straight.
const paths=[
 [3,0,1,2,5],[3,6,7,8,5],[3,4,1,2,5],[3,4,7,8,5],
 [3,0,1,4,5],[3,6,7,4,5],[3,0,1,4,7,8,5],[3,6,7,4,1,2,5]
];
const clockwise=m=>((m<<1)&15)|(m>>3);
const direction=delta=>({'-3':1,'1':2,'3':4,'-1':8})[delta];
const opposite={1:4,2:8,4:1,8:2};
const names={1:'top',2:'right',4:'bottom',8:'left'};
const degrees={3:0,6:90,12:180,9:270,5:0,10:90};
function layout(seed){
 if(!Number.isInteger(seed)||seed<0||seed>65535)throw Error('Invalid loop layout.');
 const route=paths[seed%paths.length];
 let roll=seed+1;
 const random=()=>{roll=(Math.imul(roll,1664525)+1013904223)>>>0;return roll>>>16;};
 const cells=Array.from({length:9},()=>[3,6,12,9,5,10][random()%6]);
 let extra=10-route.length;
 for(const [j,i] of route.entries()){
  const incoming=j?direction(route[j-1]-i):8;
  const outgoing=j+1===route.length?2:direction(route[j+1]-i);
  const goal=incoming|outgoing;
  // A straight only needs a quarter turn. Cap all templates at ten moves.
  const twice=extra>0&&goal!==5&&goal!==10&&random()%2===1;
  cells[i]=clockwise(clockwise(goal));
  if(twice)extra--;
  else cells[i]=clockwise(cells[i]);
 }
 return cells;
}

function traceCable(cells){
 let i=3,entry=8;
 const live=[];
 while(!live.includes(i)&&(cells[i]&entry)){
  live.push(i);
  const end=cells[i]^entry;
  if(i===5&&end===2)return {live,connected:true};
  if((end===2&&i%3===2)||(end===8&&i%3===0))break;
  i+=({1:-3,2:1,4:3,8:-1})[end];
  if(i<0||i>8)break;
  entry=opposite[end];
 }
 return {live,connected:false};
}

function tile(mask,index,live,turned){
 const ends=[1,2,4,8].filter(side=>mask&side).map(side=>names[side]).join(' and ');
 const d=mask===5||mask===10?'M32 -3V67':'M32 -3V14Q32 32 50 32H67';
 return `<button type="button" data-rw="play" data-pick="t${index}" class="rw-loop-tile${live?' rw-loop-live':''}" aria-label="Row ${Math.floor(index/3)+1}, column ${index%3+1}, ${ends}, ${live?'live':'unpowered'}. Rotate clockwise">
   <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M6 7h2m48 50h2" stroke="#68778b" stroke-width="3" stroke-linecap="round"/>
    <g transform="rotate(${degrees[mask]} 32 32)">
     <g class="${turned?'rw-loop-turn':''}" fill="none">
      <path d="${d}" stroke="#09101b" stroke-width="22"/>
      <path d="${d}" stroke="currentColor" stroke-width="15"/>
      <path d="${d}" stroke="#203147" stroke-width="6"/>
      <path d="${d}" class="rw-loop-pulse" stroke="currentColor" stroke-width="3" stroke-dasharray="8 6"/>
     </g>
    </g>
   </svg>
  </button>`;
}

const mouse=`<svg class="rw-loop-mouse" viewBox="0 0 96 50" aria-hidden="true">
 <path d="M33 39C20 46 2 41 7 28S26 26 17 34" stroke="#ff94a5" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M24 42Q17 18 48 15L66 43Z" fill="#657da6" stroke="#26304c" stroke-width="2"/>
 <g class="rw-loop-nibble">
  <circle cx="67" cy="14" r="11" fill="#8799bc"/>
  <path d="M42 34Q50 5 71 19L85 30Q88 40 69 42L50 40Z" fill="#c3cde0"/>
  <circle cx="46" cy="17" r="14" fill="#9caecc"/><circle cx="46" cy="17" r="9" fill="#ff9aaf"/>
  <circle cx="68" cy="26" r="4" fill="#102038"/><circle cx="69" cy="25" r="1.3" fill="white"/>
  <circle cx="84" cy="31" r="4" fill="#ff7f94"/><path d="M72 39l1 6h6l-1-7" fill="white"/>
  <path d="M72 33L60 32M72 35L59 39" stroke="#38415a" stroke-width="1.7"/>
 </g>
 <path d="M50 44h19m12 0h15" stroke="#ffb339" stroke-width="6"/>
 <path d="M83 14l5-9m-1 13 8-4" stroke="#fff19b" stroke-width="3"/>
</svg>`;

export const loop={
 badge:mouse,
 title:'Loop Rescue',
 brief:'A mouse has chewed the cables. Tap tiles to turn them clockwise and connect the bolt to OUT in 12 taps.',
 start(seed){return {cells:layout(seed),left:12,last:-1};},
 step(state,key){
  if(state.outcome||typeof key!=='string'||!/^t[0-8]$/.test(key))throw Error('Invalid cable tile.');
  const i=Number(key[1]),cells=state.cells.slice();
  cells[i]=clockwise(cells[i]);
  const next={cells,left:state.left-1,last:i};
  if(traceCable(cells).connected)next.outcome='solved';
  else if(!next.left)next.outcome='missed';
  return next;
 },
 html(state){
  const {live,connected}=traceCable(state.cells);
  return `<div class="rw-loop">
   <div class="rw-loop-strip">${mouse}<span role="status">${state.left} TAP${state.left===1?'':'S'} LEFT</span></div>
   <div class="rw-loop-layout">
    <svg class="rw-loop-input" viewBox="0 0 36 48" role="img" aria-label="Power enters on the middle row"><path fill="#ffdd6d" d="M17 2 2 27H14L8 46L31 18H19L27 2Z"/><path d="M28 24H36" stroke="#75ffce" stroke-width="6"/></svg>
    <div class="rw-loop-tiles">${state.cells.map((m,i)=>tile(m,i,live.includes(i),i===state.last)).join('')}</div>
    <span class="rw-loop-out${connected?' rw-loop-live':''}">OUT</span>
   </div>
  </div>`;
 }
};

export const loopCSS=`
.rw-loop{max-width:308px;margin:0 auto 12px}
.rw-loop-strip{display:flex;align-items:center;justify-content:space-between;padding:0 9%;color:#ffdb75;font:800 13px/1.2 ui-monospace,monospace}
.rw-loop-mouse{display:block;width:72px;height:auto}
.rw-loop-layout{display:grid;align-items:center;grid-template-columns:12% minmax(0,1fr) 12%;margin-top:3px}
.rw-loop-input{display:block;width:100%;height:auto}
.rw-loop-out{color:#ffcf71;font:bold clamp(9px,2.5vw,12px)/1.2 ui-monospace,monospace;letter-spacing:-.05em}
.rw-loop-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;border-radius:10px;background:#030913;box-shadow:0 0 0 3px #030913}
.rw-machine .rw-loop-tile{border:0;border-radius:6px;background:linear-gradient(145deg,#34455b,#172334);padding:0;width:100%;min-width:0;aspect-ratio:1;min-height:0;box-shadow:inset 0 1px 0 #cbe3ff4f;overflow:hidden;color:#9baeca}
.rw-machine .rw-loop-live{color:#6dffd2;background:radial-gradient(#1f645e,#133342)}
.rw-machine .rw-loop-tile:focus-visible{outline:3px solid #ffdb6a;outline-offset:-3px}
.rw-loop-tile svg{display:block;width:100%;height:100%;pointer-events:none}
.rw-loop-turn{transform-origin:32px 32px;animation:rw-loop-click .17s ease-out}
.rw-loop-live .rw-loop-pulse{stroke:#ecfff7;animation:rw-loop-flow .75s linear infinite}
.rw-loop-nibble{transform-origin:46px 34px;animation:rw-loop-chomp 1.75s ease-in-out infinite}
@keyframes rw-loop-click{from{transform:rotate(-90deg)}to{transform:rotate(0)}}
@keyframes rw-loop-flow{to{stroke-dashoffset:-14}}
@keyframes rw-loop-chomp{0%,50%,80%,100%{transform:rotate(0)}58%,90%{transform:rotate(-9deg)}}
.rw-reduced .rw-loop *{animation:none}
@media(prefers-reduced-motion:reduce){.rw-loop *{animation:none}}
`;
