import {startLab} from './lab-start.mjs';
import {isWood} from './lab-surface.mjs';
import {practiceBoard} from './lab-practice.mjs';

// Keep the worked circuit intact if the learner visits the free board.
export function labModes(wrap,kit,alarm){
 let closeMenu,closeBoard;
 const surface=wood=>{
  if(isWood(wrap)!==wood)wrap.querySelector('[data-surface=wood]').click();
 };
 function choose(free){
  if(!free){surface(false);return}
  wrap.style.display='none';
  closeBoard=practiceBoard(wrap,kit,alarm,choice=>{
   closeBoard();closeBoard=null;
   wrap.style.display='';
   if(choice==='menu')open();
   else surface(choice==='example');
  });
 }
 function open(){closeMenu=startLab(wrap,kit,choose)}
 const mode=document.createElement('button');
 mode.type='button';mode.className='lsub';
 mode.textContent='Quick wire / Practice board';
 mode.addEventListener('click',()=>{mode.closest('dialog').close();open()});
 wrap.querySelector('dialog.lref header').after(mode);
 open();
 return ()=>{closeMenu?.();closeBoard?.();mode.remove()};
}
