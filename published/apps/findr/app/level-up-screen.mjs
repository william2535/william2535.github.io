/** A saved level-up is shown once, not inferred from a restore or a page load. */
export function createLevelUpScreen({fallback=()=>{}}={}){
 let queued=null,dialog=null,observer=null,requested=false;
 const avoid=()=>document.querySelector('dialog[open],.findr-walk-bonus--fullscreen');
 function request(){
  if(requested)return;
  requested=true;
  requestAnimationFrame(()=>{requested=false;openWhenReady();});
 }
 function cleanupWatch(){observer?.disconnect();observer=null;}
 function openWhenReady(){
  if(!queued||document.hidden)return;
  if(queued.route!==location.hash){queued=null;cleanupWatch();return;}
  if(dialog||avoid()){
   if(!observer){
    observer=new MutationObserver(request);
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','class']});
   }
   return;
  }
  cleanupWatch();
  const {level,reset}=queued;queued=null;
  const previous=document.activeElement,d=document.createElement('dialog');
  if(typeof d.showModal!=='function'){fallback('Level '+level+' unlocked'+(reset?' · Spendable XP reset':''));return;}
  d.className='findr-level-up';
  d.setAttribute('aria-labelledby','findr-level-up-title');
  d.setAttribute('aria-describedby','findr-level-up-detail');
  d.innerHTML=`<div class="findr-level-up__scene"><div class="findr-level-up__stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="findr-level-up__body">
   <span class="findr-level-up__brand"><img src="./icons/icon-192.png" alt="" width="26" height="26"> FINDR TRAINING</span>
   <h1 id="findr-level-up-title">Level up!</h1>
   <div class="findr-level-up__medal"><span>LEVEL</span><strong>${level}</strong></div>
   <p id="findr-level-up-detail">${reset?'Spendable XP reset for the new level. Your rank and training progress are kept.':'Your new level is saved.'}</p>
   <button type="button" autofocus class="findr-level-up__continue">Continue</button>
  </div></div>`;
  d.querySelector('button').addEventListener('click',()=>d.close());
  d.addEventListener('close',()=>{
   d.remove();dialog=null;
   if(previous?.isConnected&&previous!==document.body)previous.focus({preventScroll:true});
   else document.querySelector('main h1, main [tabindex="-1"]')?.focus({preventScroll:true});
   if(queued)request();
  },{once:true});
  document.body.append(d);
  try{d.showModal();dialog=d;}catch{d.remove();fallback('Level '+level+' unlocked');}
 }
 addEventListener('hashchange',()=>{
  queued=null;cleanupWatch();
  if(dialog?.open)dialog.close();
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&queued)request();});
 return (level,{reset=true}={})=>{
  if(!Number.isInteger(level)||level<2||level>15)return;
  queued={level,reset,route:location.hash};request();
 };
}
