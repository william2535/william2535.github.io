import {startLab} from './lab-start.mjs?findr_release=pair-13';
import {isWood} from './lab-surface.mjs';
import {practiceBoard} from './lab-practice.mjs?findr_release=pair-13';

// Keep the worked circuit intact if the learner visits the free board.
export function labModes(wrap,kit,alarm,startQuick,progress){
 let closeMenu,closeBoard;
 const surface=wood=>{
  if(isWood(wrap)!==wood)wrap.querySelector('[data-surface=wood]').click();
 };
 function choose(free,fresh=false){
  if(!free){surface(false);startQuick(fresh);return}
  wrap.style.display='none';
  closeBoard=practiceBoard(wrap,kit,alarm,choice=>{
   closeBoard();closeBoard=null;
   wrap.style.display='';
   if(choice==='menu')open();
   else if(choice==='quick')choose(false);
   else surface(true);
  });
 }
 function open(){
  // The free board is a sibling of the trainer. Release both native and
  // CSS fullscreen before the chooser hands over to that sibling.
  if(wrap.classList.contains('lbfull'))wrap.querySelector('[data-surface=full]').click();
  closeMenu=startLab(wrap,kit,choose,progress);
 }
 const mode=document.createElement('button');
 mode.type='button';mode.className='lsub';
 mode.textContent='Quick wire / Practice board';
 mode.addEventListener('click',()=>{mode.closest('dialog').close();open()});
 wrap.querySelector('dialog.lref header').after(mode);
 const switcher=document.createElement('button');
 switcher.type='button';switcher.className='lmodes';
 switcher.textContent='Modes ▾';
 const status=document.createElement('span');
 status.setAttribute('role','status');
 status.style.cssText='font:650 10px/1.1 system-ui;letter-spacing:0';
 switcher.style.cssText='flex-direction:column;gap:1px;padding-block:2px';
 switcher.append(status);
 progress.observe((label,problem)=>{
  status.textContent=label;status.hidden=!label;
  status.style.color=problem?'#ff9775':'#b4c6bf';
  switcher.title=problem||'Quick Wire saves on this device';
  switcher.setAttribute('aria-description',problem||label);
  wrap.dataset.quickSave=label;
 });
 switcher.setAttribute('aria-label','Lab modes');
 switcher.setAttribute('aria-haspopup','dialog');
 switcher.addEventListener('click',open);
 wrap.querySelector('.lhead b').after(switcher);
 open();
 return ()=>{closeMenu?.();closeBoard?.();mode.remove();switcher.remove()};
}

// The black close-up has no board landmarks. Frame one terminal bank at
// a time from the real screw centres. A selected screw stays selected so
// the second tap can go to the far end, even on a narrow phone.
export function zoomQuick(canvas,geo,tasks,first){
 const banks=new Map();
 for(const point of geo.ports||geo.targets){
  const key=point.side??point.p[0];
  if(!banks.has(key))banks.set(key,[]);
  banks.get(key).push(point);
 }
 if(!banks.size)return;
 if(banks.has('p'))banks.get('p').push(...geo.spares);
 const rects=[...banks].map(([key,points])=>{
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...ys),b=Math.max(...ys);
  const x=(l+r)/2,y=(a+b)/2,k=geo.scale,panel=key===0||key==='p';
  return {key,x,y,width:r-l+k*(panel?21:25),height:b-a+k*(key===0?92:panel?72:38),fit:.9};
 });
 const chosen=first?.side??first?.[0];
 const centred=o=>Math.hypot(o.x-canvas.clientWidth/2,o.y-canvas.clientHeight/2)<8;
 const next=rects.find(o=>o.key!==chosen&&!centred(o))||rects.find(o=>!centred(o));
 tasks.zoomTo(next||rects[0]);
}
