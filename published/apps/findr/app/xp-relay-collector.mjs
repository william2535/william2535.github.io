// Classic engineer and smoke-pole animation; Relay wallet remains separate.
const fmt=n=>n.toLocaleString('en-GB');
const sackLabel=(n,logos)=>n?'Banked until '+logos+' FINDR logos':'Toolbag empty';
export const relayCollector=(xp=0,logos=4)=>`<aside class="findr-sack" aria-label="Toolbag collector">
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
 <div><small>TOOLBAG</small><strong data-sack-score>${fmt(xp)} XP</strong><small data-sack-count>${sackLabel(xp,logos)}</small></div></aside>`;
export async function collectRelayTool(scope,cell,speed,signal){
 const symbol=cell.querySelector('svg'),anchor=scope.querySelector('[data-sack-anchor]'),cup=scope.querySelector('[data-sack-cup]'),engineer=scope.querySelector('.findr-sack__engineer');
 if(!symbol||!anchor||!cup||!engineer||signal.aborted||!symbol.animate||document.hidden)return;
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
 chip.setAttribute('href','data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(symbol)));chip.setAttribute('width','20');chip.setAttribute('height','20');chip.setAttribute('x','-10');chip.setAttribute('y','-10');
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
   if(!scope.isConnected||document.hidden||signal.aborted){resolve();return;}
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
  if(!scope.isConnected||document.hidden||signal.aborted)return;
  symbol.style.visibility='hidden';
  await tween(src,drop,400,true,21);
  if(!scope.isConnected||document.hidden||signal.aborted)return;
  chip.setAttribute('transform',`translate(${drop.x} ${drop.y}) scale(.44)`);
  await chip.animate([{opacity:1},{opacity:0}],{duration:120/speed,fill:'forwards'}).finished.catch(()=>{});
  await tween(drop,base,190,false,10);
 }finally{svg.remove();pole.removeAttribute('data-pole-lifted');arm?.classList.remove('is-reaching');symbol.style.removeProperty('visibility');}
}
