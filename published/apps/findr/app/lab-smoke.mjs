// Smoke Pole Sweep's red tester and seven puffs, scaled to the fire lab.
// The tool travels along the detector axis. Only the transparent chamber
// and vapour use a projected overlay, shared by the two opaque renderers.
const red='#d33240',rim='#f15a57',ruby='#982531',grip='#30232b',alloy='#cbd2d9';
export function tester(m){
 // Flexible seal, narrow enough for the 126 mm centres on the trainer.
 m.lathe(0,0,[[59,3],[62,3],[62,8],[60.5,11],[62,14],[62,18],[59,19],[59,3]],grip,84);
 m.lathe(0,0,[[58,13],[63,13],[64,15],[64,19],[63,21],[58,21],[58,13]],red,84);
 m.ring(0,0,16,63,64.5,1.7,rim);
 // Pair of retaining strips on the clear, tapered cup.
 for(const side of [-1,1]){
  m.tube([[side*60,0,19],[side*47,0,112]],1.7,alloy);
  for(const z of [24,104])m.tube([[side*(60-(z-19)*.14),0,z],[side*(60-(z-19)*.14),-3,z]],2.5,grip);
 }
 // Nozzle and housing.
 m.cyl(0,0,96,6,15,alloy,8);
 m.cyl(0,0,94,6,3,grip);
 m.lathe(0,0,[[0,108],[47,108],[50,110],[50,119],[48,121],[35,130],[29,132],[0,132]],red,84);
 m.ring(0,0,110,49,51,3,rim);
 m.ring(0,0,118,49,50.3,1.8,ruby);
 m.cyl(0,0,131,28,3,grip);
 m.cyl(0,0,134,24,5,red,18);
 // Swivel joint, locking collar and telescopic sections.
 m.tube([[-17,0,145],[17,0,145]],11,ruby,28);
 for(const sign of [-1,1]){
  m.tube([[sign*10,0,145],[sign*15,0,145]],11.6,red,28);
  m.tube([[sign*15,0,145],[sign*18,0,145]],6.3,alloy,20);
 }
 m.cyl(0,0,147,11,17,red);
 m.cyl(0,0,161,12,7,grip);
 m.cyl(0,0,167,8,38,alloy);
 m.cyl(0,0,199,11,13,red);
 m.cyl(0,0,202,11.3,2,'#ffabb0');
 m.cyl(0,0,212,9,67,'#ffacae');
 m.cyl(0,0,278,13,10,grip);
 m.cyl(0,0,288,11,280,red);
}
const smooth=x=>{
 const f=Math.max(0,Math.min(x,1));return f*f*(3-2*f);
};
export const alarmAt=.58;
export function poleFrame(i,t){
 const close=smooth(Math.min(t/.24,(1-t)/.20));
 const lift=smooth(Math.min((t-.2)/.16,(.82-t)/.14));
 return {kind:'smoke',i,t,close,lift};
}
// Segment projection onto the screen. In this local coordinate system
// +y runs down the shaft and x runs across its diameter.
export function projectCup(project,scale,tool,centre){
 const {x,y,z}=tool;
 const [u,v]=project([x,y,z]),[a,b]=project([x,y,z+1]);
 const dx=a-u,dy=b-v,len=Math.hypot(dx,dy);
 // A tester pointing straight at the viewer has no projected shaft axis.
 // The board's side view shows the chamber in this position.
 if(len<scale*.001)return null;
 const along=len/scale,depth=Math.sqrt(Math.max(0,1-along*along));
 const top=20*along,bottom=109*along;
 const [lx,ly]=project([x,y+(centre?0:36),centre?64:35]);
 return {
  transform:'matrix('+[dy/along,-dx/along,dx/along,dy/along,u,v].join(' ')+')',
  glass:`M-61 ${top} A61 ${61*depth} 0 0 1 61 ${top} L48 ${bottom} A48 ${48*depth} 0 0 0 -48 ${bottom} Z`,
  // Keep reflected light attached to the lens, even as the pole drops.
  glowX:((lx-u)*dy-(ly-v)*dx)/(len*scale),
  glowY:((lx-u)*dx+(ly-v)*dy)/(len*scale)
 };
}
const clouds=[
 [-32,3,31,0],[30,6,32,.018],[-3,13,44,.033],[-37,-10,31,.06],
 [32,-14,32,.08],[-8,-22,36,.1],[13,21,34,.071]
];
export function smokeLayer(stage,centre){
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
 overlay.classList.add('lsmoke');overlay.setAttribute('aria-hidden','true');
 overlay.innerHTML=`<defs>
  <linearGradient id="lab-glass">
   <stop stop-color="#cbebff" stop-opacity=".62"/><stop offset=".06" stop-color="#9aabba" stop-opacity=".15"/>
   <stop offset=".15" stop-color="#fff" stop-opacity=".42"/><stop offset=".2" stop-color="#d3efff" stop-opacity=".16"/>
   <stop offset=".42" stop-color="#e8f5ff" stop-opacity=".04"/><stop offset=".78" stop-color="#72c1ec" stop-opacity=".10"/>
   <stop offset=".89" stop-color="#bedbff" stop-opacity=".28"/><stop offset=".94" stop-color="#7095ad" stop-opacity=".21"/>
   <stop offset="1" stop-color="#fff" stop-opacity=".48"/>
  </linearGradient>
  <radialGradient id="lab-vapour">
   <stop stop-color="#f8fdff"/><stop offset=".43" stop-color="#e9f4ff" stop-opacity=".93"/>
   <stop offset=".78" stop-color="#c3d2e3" stop-opacity=".63"/><stop offset="1" stop-color="#afc5e2" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lab-reflection">
   ${centre?'<stop stop-color="#ffd59e"/><stop offset=".17" stop-color="#ff4b34"/>':'<stop stop-color="#ff4b34"/>'}
   <stop offset=".55" stop-color="#ee3836" stop-opacity=".56"/><stop offset="1" stop-color="#fc3128" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="lab-cup"><path/></clipPath>
 </defs>
 <g data-tester="">
  <g clip-path="url(#lab-cup)">
   <g data-smoke="" fill="url(#lab-vapour)">${clouds.map(()=>'<circle r="1"/>').join('')}</g>
   <circle data-glow="" r="23" fill="url(#lab-reflection)"/>
  </g>
  <path class="lglass" fill="url(#lab-glass)" stroke="#b2dfff" stroke-opacity=".46" stroke-width=".85"/>
 </g>`;
 const tester=overlay.querySelector('[data-tester]'),clip=overlay.querySelector('clipPath path');
 const glass=overlay.querySelector('.lglass'),glow=overlay.querySelector('[data-glow]');
 const puffs=Array.from(overlay.querySelectorAll('[data-smoke] circle'));
 let previous;
 function draw(cup,t,alarm){
  if(!cup){overlay.remove();previous=null;return}
  if(!overlay.parentNode)stage.insertBefore(overlay,stage.querySelector('.ltargets'));
  if(cup!==previous){
   tester.setAttribute('transform',cup.transform);
   for(const part of [clip,glass])part.setAttribute('d',cup.glass);
   glow.setAttribute('cx',cup.glowX);glow.setAttribute('cy',cup.glowY);previous=cup;
  }
  glow.setAttribute('opacity',alarm?(centre?.94:.56)*smooth((.69-t)/.05):0);
  clouds.forEach(([x,y,size,delay],n)=>{
   const age=(t-.35-delay)/.32,el=puffs[n];
   const opacity=.94*smooth(age/.17)*smooth((1-age)/.49);
   el.setAttribute('opacity',opacity);
   if(!opacity)return;
   const rise=1-(1-age)**3,r=size*(.12+rise+.24*age);
   const u=x*rise+5*Math.sin(n*2+age*6),v=72-(50-y)*rise-12*age;
   el.setAttribute('transform',`translate(${u} ${v}) scale(${r} ${r*.89})`);
  });
 }
 return draw;
}
