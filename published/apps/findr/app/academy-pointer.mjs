// A non-interactive teacher overlay, anchored to the current real fascia.
const tutorAvatar='<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="16" fill="#ffde31"/><path fill="#171821" d="M10 20q14-15 28 0v13H10Z"/><rect x="12" y="15" width="24" height="24" rx="16" fill="#171821"/><path stroke="white" stroke-width="3" stroke-linecap="round" d="M19 22v2m10-2v2"/><path stroke="#ffde31" stroke-width="2" stroke-linecap="round" fill="none" d="M13 28q11 14 22 0"/></svg>';
const areas={brand:'.vap-brand',lcd:'.vp-display',indicators:'.vap-indicators',labels:'.vp-soft-labels',functions:'.vp-function',state:'.vap-state'};
const visible=el=>{const r=el?.getBoundingClientRect();return r&&r.width>0&&r.height>0;};
export function pointerTarget(panel,area,caption=''){
 const exact=panel.querySelector('.vap-target');if(visible(exact))return exact;
 if(area==='indicators'){
  const lamps=[...panel.querySelectorAll('[data-plus-lamp]')].sort((a,b)=>b.dataset.plusLamp.length-a.dataset.plusLamp.length);
  const name=lamps.find(el=>caption.split('\n')[0].toLowerCase().includes(el.dataset.plusLamp.toLowerCase())&&visible(el));
  if(name)return name;
 }
 let target=panel.querySelector(areas[area]||'.vp-display');
 return visible(target)?target:panel.querySelector('.vp-display');
}
export function drawTutorPointer(panel,{area='',caption='',speaking=false,allowed=false}={}){
 if(!panel)return;
 let overlay=panel.querySelector('.vap-tutor-pointer');
 if(!allowed||!speaking){
  if(overlay)overlay.hidden=true;
  return;
 }
 const target=pointerTarget(panel,area,caption);
 if(!visible(target)){if(overlay)overlay.hidden=true;return;}
 if(!overlay){
  overlay=document.createElement('div');overlay.className='vap-tutor-pointer';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<svg class="vap-tutor-leader" aria-hidden="true"><path/><circle/></svg><div class="vap-tutor-avatar">'+tutorAvatar+'</div>';
  panel.append(overlay);
 }
 overlay.hidden=false;
 const r=panel.getBoundingClientRect(),t=target.getBoundingClientRect();
 const tx=t.left-r.left+t.width/2,ty=t.top-r.top+t.height/2;
 // Approach from the opposite edge, so the avatar never covers the button
 // being demonstrated. The leader never receives pointer/focus events.
 const size=36,side=tx<r.width/2?'right':'left';
 const x=side==='right'?r.width-size:0;
 const y=Math.max(0,Math.min(r.height-size,ty-size/2-22));
 const avatar=overlay.querySelector('.vap-tutor-avatar');
 avatar.style.setProperty('--tutor-x',x+'px');avatar.style.setProperty('--tutor-y',y+'px');
 avatar.style.transform=`translate(${x}px,${y}px)`;
 const sx=side==='right'?x:x+size,sy=y+size/2;
 const endX=tx+(side==='right'?Math.min(t.width/2,9):-Math.min(t.width/2,9));
 const svg=overlay.querySelector('svg.vap-tutor-leader');
 svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
 svg.querySelector('path').setAttribute('d',`M ${sx} ${sy} Q ${(sx+endX)/2} ${sy} ${endX} ${ty}`);
 const circle=svg.querySelector('circle');circle.setAttribute('cx',endX);circle.setAttribute('cy',ty);circle.setAttribute('r','4');
}
