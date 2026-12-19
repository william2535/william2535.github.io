import {GARAGE_ITEMS,renderGarageArt,renderGarageView,mountGarageShowcase,renderTownDrive,mountTownDrive} from './xp-town-drive.mjs?findr_release=range-and-road';
const cars=Object.fromEntries(GARAGE_ITEMS.map(item=>[item.id,item]));
const fmt=n=>Number(n).toLocaleString('en-GB')+' XP';
export function createMotorClub({app,balance,locker,purchase,active}){
 let current=null,asked=false,pending=false,notice='',showcase=null,drive=null,dialog=null;
 const dispose=fn=>{if(typeof fn==='function')fn();};
 function stopShowcase(){dispose(showcase);showcase=null;}
 function stopDrive(){dispose(drive);drive=null;}
 function leave(){stopShowcase();stopDrive();if(dialog){const old=dialog;dialog=null;old.close();old.remove();}current=null;asked=false;notice='';}
 function draw(focus=''){
  if(!active())return;
  stopShowcase();
  const {owned,equipped}=locker();
  current=cars[current]?current:cars[equipped.garage]?equipped.garage:GARAGE_ITEMS[0].id;
  const car=cars[current],has=owned.includes(current),parked=equipped.garage===current,affordable=balance()>=car.cost;
  const listing=GARAGE_ITEMS.map(c=>{
   const own=owned.includes(c.id);
   return `<button type="button" data-motor-car="${c.id}" aria-pressed="${c.id===current}"><span class="motor-glyph">${renderGarageArt(c.id)}</span><span><strong>${c.name}</strong><small>${own?(equipped.garage===c.id?'OWNED · PARKED':'OWNED'):fmt(c.cost)}</small></span></button>`;
  }).join('');
  app.innerHTML=`<section class="motor-club" aria-labelledby="motor-club-title"><nav aria-label="Motor Club navigation" class="motor-links"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/shop">FINDR Shop</a></nav>
  <header class="motor-hero"><div><div class="motor-kicker">FINDR · MARSHWICK MOTOR CLUB</div><h1 id="motor-club-title">Garage</h1><p>Inspect the fleet in 3D. Own it to take it out into town.</p></div><div class="motor-balance"><span>XP WALLET</span><strong>${fmt(balance())}</strong><small>${owned.filter(id=>cars[id]).length} / ${GARAGE_ITEMS.length} owned</small></div></header>
  <div class="motor-panel"><aside class="motor-roster" aria-label="Vehicles"><h2>Vehicle lineup</h2><div>${listing}</div></aside>
  <div class="motor-detail">${renderGarageView(current,has)}<div class="motor-actions">
   ${has?`<button class="motor-primary" type="button" data-motor-action="drive">Drive ${car.name}</button>${parked?'<span class="motor-parked">Parked on profile</span>':'<button class="motor-secondary" type="button" data-motor-action="park">Park on profile</button>'}`:
   asked?`<div class="motor-confirm"><b>Unlock ${car.name} for ${fmt(car.cost)}?</b><small>Pay once. Town driving is included.</small></div><button class="motor-primary" type="button" data-motor-action="buy" ${pending||!affordable?'disabled':''}>Confirm purchase</button><button class="motor-secondary" type="button" data-motor-action="cancel" ${pending?'disabled':''}>Cancel</button>`:
   `<button class="motor-primary" type="button" data-motor-action="ask" ${affordable?'':'disabled'}>Unlock for ${fmt(car.cost)}</button>${affordable?'':'<span>Not enough spendable XP yet.</span>'}`}
  </div><p class="motor-notice" role="status">${notice}</p></div></div></section>`;
  app.querySelector('.town-showroom [data-shop-back]')?.remove();
  const bay=app.querySelector('.town-showroom__bay');
  if(bay){
   const caption=bay.querySelector('figcaption');
   if(caption)caption.textContent='SHOWROOM · drag to look around';
   try{showcase=mountGarageShowcase(bay,current);}
   catch{if(caption)caption.textContent='SHOWROOM · vehicle illustration';}
  }
  if(focus)app.querySelector(focus)?.focus({preventScroll:true});
 }
 function enterDrive(button){
  const {owned}=locker();
  if(!owned.includes(current)||pending||dialog||!active())return;
  stopShowcase();
  const d=document.createElement('dialog');
  d.className='findr-shop is-town-drive motor-drive-modal';
  d.setAttribute('aria-label','Marshwick town drive');
  d.innerHTML=`<div class="findr-shop__shell"><div data-shop-body>${renderTownDrive(current)}</div></div>`;
  app.append(d);dialog=d;
  const back=d.querySelector('[data-shop-back]');
  if(back){back.textContent='Back to garage';back.addEventListener('click',()=>d.close());}
  d.addEventListener('close',()=>{
   if(dialog!==d)return;
   stopDrive();dialog=null;d.remove();
   if(active()){
    const bay=app.querySelector('.town-showroom__bay');
    try{if(bay)showcase=mountGarageShowcase(bay,current);}catch{}
    button.focus({preventScroll:true});
   }
  },{once:true});
  d.showModal();
  const part=d.querySelector('[data-shop-drive-scene]');
  try{if(part)drive=mountTownDrive(part,current);}catch{d.close();notice='Driving could not start on this device.';draw();}
 }
 function handle(e){
  const b=e.target.closest?.('button[data-motor-car],button[data-motor-action]');
  if(!b||!app.contains(b)||!active())return false;
  e.preventDefault();
  if(b.disabled||pending)return true;
  if(b.dataset.motorCar){
   current=b.dataset.motorCar;asked=false;notice='';
   draw(`[data-motor-car="${current}"]`);return true;
  }
  const op=b.dataset.motorAction;
  if(op==='drive'){enterDrive(b);return true;}
  if(op==='ask'){asked=true;notice='';draw('[data-motor-action=buy]');return true;}
  if(op==='cancel'){asked=false;notice='';draw('[data-motor-action=ask]');return true;}
  if(!cars[current]||!['buy','park'].includes(op)||op==='buy'&&!asked)return true;
  pending=true;notice='Saving…';draw();
  const id=current;
  void (async()=>{
   try{
    await purchase({type:op==='park'?'equip':'buy',id});
    if(!active())return;
    asked=false;notice=op==='buy'?cars[id].name+' unlocked. '+fmt(cars[id].cost)+' spent.':cars[id].name+' parked on your profile.';
   }catch(error){if(active())notice=error.message||'Your change was not saved.';}
   finally{pending=false;if(active())draw(asked?'[data-motor-action=buy]':'[data-motor-action=drive]');}
  })();return true;
 }
 return {draw,handle,leave};
}
