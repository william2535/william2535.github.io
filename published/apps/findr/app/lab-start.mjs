import {canvas3D} from './lab-canvas.mjs';
import {mcpBase,mcpPinsFor} from './lab-mcp.mjs?findr_release=pair-6';
import {device,devicePins} from './lab-intruder-devices.mjs?findr_release=pair-12';
import {leads} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {addGalv} from './lab-galv.mjs';
import {saddle} from './lab-sheath.mjs';
import {curve} from './lab-routing.mjs';

// Render the real exercise parts without touching the camera or requesting
// additional WebGL contexts. The stills also work offline.
function picture(kit,alarm,wood){
 const canvas=document.createElement('canvas');
 canvas.dataset.board=wood?'wood':'black';
 const scene=canvas3D(canvas),items=[];
 const put=(key,x=0,y=0,z=0,scale=1,opts={})=>items.push({key,x,y,z,scale,...opts});
 const view={displayWidth:200,displayHeight:160,yaw:-.16,pitch:.32};
 if(wood){
  addGalv(scene,put,{type:'through',turn:1,x:20,y:0});
  scene.mesh('run',m=>{
   const colour=alarm?'#f1f2ef':'#da2425';
   m.tube([[-124,0,4],[-58,0,4],[-46,0,10],[-41,0,10],[-18,0,10]],3.65,colour,16);
   m.tube([[58,0,10],[83,0,10],[95,0,4],[162,0,4]],3.65,colour,16);
  });
  scene.mesh('clip',saddle);
  put('run');put('clip',-75);
  Object.assign(view,{width:167,height:130,x:-12,y:-6});
 }else{
  scene.mesh('terminal',m=>{
   if(alarm)device(m,'pir',kit.id);
   else mcpBase(m,kit);
   const pins=alarm?devicePins.pir:Object.values(mcpPinsFor(kit));
   const colours=alarm?leads:kit.gent?['#1294df','#1294df','#ab6033','#ab6033']:['#1294df','#ab6033','#ab6033','#1294df'];
   pins.forEach(([x,y,z],i)=>{
    const a=y+(alarm?12:8),b=z-(alarm?4:2.45);
    m.tube([[x,a-3,b],[x,a+3,b]],1.1,'#e09a4e',10);
    m.tube(curve([[x,a+2,b],[x,a+15,b],[x*.68,a+10,19],[x*.44,a+35,21]]),1.62,colours[i],14);
   });
  });
  put('terminal');
  Object.assign(view,{width:alarm?72:91,height:50,x:-3,y:alarm?-31:-21});
 }
 scene.draw(items,view);scene.dispose();
 return canvas.toDataURL();
}
const style=`
.wirelab dialog.lstart{
 background:#000;color:#f8fafc;border:1px solid #423d2a;border-radius:22px;
 width:min(540px,94vw);max-width:none;margin:auto;position:fixed;inset:0;padding:clamp(14px,4.5vw,24px);
 max-height:calc(100dvh - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
 overflow:auto;overscroll-behavior:contain;box-shadow:0 20px 72px #000b;text-align:left;
 font:500 15px/1.35 system-ui,sans-serif;letter-spacing:normal
}
.wirelab .lstart::backdrop{background:#000b;-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}
.wirelab .lstart .ls-top{display:flex;align-items:center;gap:12px;outline:none}
.wirelab .lstart .ls-top img{width:56px;height:56px;object-fit:contain;border-radius:11px;border:1px solid #333}
.wirelab .lstart .ls-top b{display:block;font-size:clamp(16px,4.5vw,20px);line-height:1.16;letter-spacing:-.45px}
.wirelab .lstart .ls-top small{display:block;color:var(--gold);font-size:11px;font-weight:800;letter-spacing:1.3px;margin-bottom:4px}
.wirelab .lstart a.ls-close{margin-left:auto;width:38px;min-height:40px;flex-shrink:0;color:#c2cbd2}
.wirelab .lstart .ls-heading{font-size:clamp(19px,5.6vw,26px);font-weight:760;letter-spacing:-.7px;margin:20px 0 14px;line-height:1.2}
.wirelab .lstart button[data-start]{
 display:flex;width:100%;text-align:left;gap:clamp(10px,3vw,16px);border:1px solid #343434;
 background:#080808;min-height:48px;padding:10px 13px 10px 10px;border-radius:15px;margin-bottom:11px
}
.wirelab .lstart [data-start] img{
 width:32%;max-width:127px;aspect-ratio:5/4;flex:none;border-radius:9px;
 background:#000;box-shadow:0 1px 6px #0005;object-fit:cover
}
.wirelab .lstart button span{flex:1;display:block}
.wirelab .lstart button b{display:block;font-size:clamp(16px,4.6vw,21px);letter-spacing:-.45px;line-height:1.2}
.wirelab .lstart button small{display:block;color:#c8c8c8;font:470 clamp(12px,3.45vw,14px)/1.37 system-ui,sans-serif;margin-top:5px}
.wirelab .lstart button svg{color:var(--gold);width:18px;height:18px;flex:none;stroke-width:2.25}
.wirelab .lstart .ls-links{display:flex;gap:6px;margin-bottom:-6px}
.wirelab .lstart .ls-links a{
 width:auto;flex:1;gap:6px;min-height:44px;background:transparent;color:#d3dde5;border:0;
 font-size:clamp(12px,3.2vw,14px);padding:2px;margin:0;text-align:center;line-height:1.2
}
.wirelab .lstart .ls-links svg{color:var(--gold);width:16px;height:16px}
@media(hover:hover){
 .wirelab dialog.lstart button[data-start]:hover,.wirelab dialog.lstart a:hover{background:#2a2b20;border-color:#c6ac44;color:var(--gold)}
}
.wirelab dialog.lstart button[data-start]:active{background:#393420;border-color:var(--gold)}
@media(max-height:500px) and (min-width:550px){
 .wirelab dialog.lstart{padding:12px 16px;width:min(760px,94vw)}
 .wirelab .lstart .ls-top img{width:43px;height:43px}
 .wirelab .lstart .ls-heading{margin:10px 0;font-size:20px}
 .wirelab .lstart .ls-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 .wirelab .lstart .ls-modes button{gap:8px;margin:0;padding:8px}
 .wirelab .lstart button b{font-size:16px}
 .wirelab .lstart button small{font-size:12px}
}
@media(max-width:354px){
 .wirelab .lstart .ls-modes button{gap:8px;padding:8px}
 .wirelab .lstart .ls-top img{width:44px;height:44px}
 .wirelab .lstart .ls-top{gap:8px}
 .wirelab .lstart .ls-top b{font-size:15px}
}
`;
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const option=(id,title,text)=>`<button type="button" data-start="${id}" aria-label="${title}" aria-describedby="ls-${id}">
 <img alt=""><span><b>${title}</b><small id="ls-${id}">${text}</small></span>${icon('M4 12h16m-7-7 7 7-7 7')}</button>`;
export function startLab(wrap,kit,onChoose,progress){
 const alarm=wrap.classList.contains('ilab');
 const id=kit.xfp?'xfp':kit.id||(kit.activeEol?'kentec-sigma-cp':'c-tec-cfp-standard');
 const dialog=document.createElement('dialog');
 dialog.className='lstart';
 dialog.setAttribute('aria-labelledby','ls-title ls-panel');
 dialog.innerHTML=`<style>${style}</style>
 <div class="ls-top" tabindex="-1" autofocus><img alt=""><div>
 <small>${alarm?'INTRUDER':'FIRE'} · WIRING LAB</small><b id="ls-panel"></b></div>
 <a href="#home" class="ls-close" aria-label="Leave Wiring Lab">${icon('M6 6l12 12M6 18 18 6')}</a></div>
 <div class="ls-heading" id="ls-title">Choose your workspace</div>
 <div class="ls-modes">
 ${option('quick','Quick wire',progress.problem||(progress.exists?
  progress.testing?'Resume your wiring. Panel tests restart safely.':'Resume your circuit saved on this device.':
  'Trace the circuit in 3D, then wire each section.'))}
 ${option('board','Practice board','Place devices, route cables and test your build.')}
 </div>
 <div class="ls-links">
 ${progress.exists?'<button type="button" data-new-circuit class="lsub">New circuit</button>':''}
 <a href="#wiring-lab/panels">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}Choose a panel</a>
 </div>`;
 dialog.querySelector('#ls-panel').textContent=alarm?kit.name:kit.title;
 dialog.querySelector('.ls-top img').src='./lab-'+id+'.webp';
 function close(){
  if(dialog.open)dialog.close();
  dialog.remove();
 }
 dialog.addEventListener('click',event=>{
  event.stopPropagation();
  if(event.target.closest('[data-new-circuit]')){
   const links=dialog.querySelector('.ls-links');
   links.innerHTML='<button type="button" class="lsub" data-keep>Keep going</button><button type="button" class="lgo" data-replace>Start fresh</button>';
   dialog.querySelector('#ls-quick').textContent='Clear this Quick Wire save? Your Practice Board stays saved.';
   links.querySelector('[data-keep]').focus();return;
  }
  if(event.target.closest('[data-replace],[data-keep]')){
   const fresh=!!event.target.closest('[data-replace]');
   close();onChoose(false,fresh);return;
  }
  const button=event.target.closest('[data-start]');
  if(!button)return;
  close();
  onChoose(button.dataset.start==='board');
 });
 dialog.oncancel=event=>{event.preventDefault();location.hash='#home'};
 wrap.append(dialog);
 dialog.showModal();
 for(const img of dialog.querySelectorAll('.ls-modes img')){
  try{img.src=picture(kit,alarm,!!img.closest('[data-start=board]'))}
  catch{img.remove()}
 }
 return close;
}
