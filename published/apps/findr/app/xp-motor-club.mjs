import {VEHICLE_WRAPS,wrapStyle,wrapSwatch} from './xp-wraps.mjs?findr_release=marshwick-wraps';
import {GARAGE_ITEMS,renderGarageArt,renderGarageView,mountGarageShowcase,renderTownDrive,mountTownDrive,garageQuality,setGarageQuality,makeGarageStill} from './xp-town-drive.mjs?findr_release=marshwick-control-release';
const cars=Object.fromEntries(GARAGE_ITEMS.map(item=>[item.id,item]));
const fmt=n=>Number(n).toLocaleString('en-GB')+' XP';
export function createMotorClub({app,balance,locker,purchase,active}){
 let current=null,asked=false,pending=false,notice='',showcase=null,drive=null,dialog=null;
 const previewWrap={};
 let graphics=garageQuality();
 const currentWrap=()=>wrapStyle(previewWrap[current]??locker().wraps?.[current]);
 const dispose=fn=>{if(typeof fn==='function')fn();};
 function stopShowcase(){dispose(showcase);showcase=null;}
 function stopDrive(){dispose(drive);drive=null;}
 function leave(){stopShowcase();stopDrive();if(dialog){const old=dialog;dialog=null;old.close();old.remove();}current=null;asked=false;notice='';for(const id of Object.keys(previewWrap))delete previewWrap[id];}
 function draw(focus=''){
  if(!active())return;
  stopShowcase();
  const {owned,equipped}=locker();
  current=cars[current]?current:cars[equipped.garage]?equipped.garage:GARAGE_ITEMS[0].id;
  const car=cars[current],has=owned.includes(current),parked=equipped.garage===current,affordable=balance()>=car.cost,wrap=currentWrap();
  const wrapButtons=Object.values(VEHICLE_WRAPS).map(item=>`<button type="button" data-motor-wrap="${item.id}" aria-pressed="${wrap.id===item.id}" ${pending?'disabled':''}><i aria-hidden="true" style="--wrap-sample:${wrapSwatch(item.id)}"></i><span>${item.name}</span></button>`).join('');
  const listing=GARAGE_ITEMS.map(c=>{
   const own=owned.includes(c.id);
   return `<button type="button" data-motor-car="${c.id}" aria-pressed="${c.id===current}"><span class="motor-glyph">${renderGarageArt(c.id)}</span><span><strong>${c.name}</strong><small>${own?(equipped.garage===c.id?'OWNED · PARKED':'OWNED'):fmt(c.cost)}</small></span></button>`;
  }).join('');
  app.innerHTML=`<section class="motor-club" aria-labelledby="motor-club-title"><nav aria-label="Motor Club navigation" class="motor-links"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/shop">FINDR Shop</a></nav>
  <header class="motor-hero"><div><div class="motor-kicker">FINDR · MARSHWICK MOTOR CLUB</div><h1 id="motor-club-title">Garage</h1><p>Inspect the fleet in 3D. Own it to take it out into town.</p></div><div class="motor-balance"><span>XP WALLET</span><strong>${fmt(balance())}</strong><small>${owned.filter(id=>cars[id]).length} / ${GARAGE_ITEMS.length} owned</small></div></header>
  <div class="motor-panel"><aside class="motor-roster" aria-label="Vehicles"><h2>Vehicle lineup</h2><div>${listing}</div></aside>
  <div class="motor-detail">${renderGarageView(current,has)}
  <section class="motor-wraps" aria-label="Vehicle wraps"><p>FINDR / PAINT STUDIO</p><h3>Vehicle wraps</h3><p>${has?'Free to fit. Saved to this car for driving.':'Preview any finish. Unlock this car to save it.'}</p><div class="motor-wraps__grid">${wrapButtons}</div><p class="motor-wraps__status"><strong>${wrap.name}:</strong> ${wrap.description}</p>
  <label class="motor-render-mode">Graphics <select data-motor-graphics><option value="auto" ${graphics==='auto'?'selected':''}>Auto (recommended)</option><option value="detail" ${graphics==='detail'?'selected':''}>Extra detail</option><option value="smooth" ${graphics==='smooth'?'selected':''}>Smooth</option></select></label><p>Extra detail uses a sharper canvas when your screen and frame rate allow. Smooth uses fewer pixels.</p><button class="motor-secondary motor-photo" type="button" data-motor-action="photo">Save 4K showroom still</button></section><div class="motor-actions">
   ${has?`<button class="motor-primary" type="button" data-motor-action="drive">Drive ${car.name}</button>${parked?'<span class="motor-parked">Parked on profile</span>':'<button class="motor-secondary" type="button" data-motor-action="park">Park on profile</button>'}`:
   asked?`<div class="motor-confirm"><b>Unlock ${car.name} for ${fmt(car.cost)}?</b><small>Pay once. Town driving is included.</small></div><button class="motor-primary" type="button" data-motor-action="buy" ${pending||!affordable?'disabled':''}>Confirm purchase</button><button class="motor-secondary" type="button" data-motor-action="cancel" ${pending?'disabled':''}>Cancel</button>`:
   `<button class="motor-primary" type="button" data-motor-action="ask" ${affordable?'':'disabled'}>Unlock for ${fmt(car.cost)}</button>${affordable?'':'<span>Not enough spendable XP yet.</span>'}`}
  </div><p class="motor-notice" role="status">${notice}</p></div></div></section>`;
  app.querySelector('.town-showroom [data-shop-back]')?.remove();
  const bay=app.querySelector('.town-showroom__bay');
  if(bay){
   const caption=bay.querySelector('figcaption');
   if(caption)caption.textContent='SHOWROOM · drag to look around';
   try{showcase=mountGarageShowcase(bay,current,{wrap:currentWrap(),graphics});}
   catch{if(caption)caption.textContent='SHOWROOM · vehicle illustration';}
  }
  app.querySelector('[data-motor-graphics]')?.addEventListener('change',e=>{
   graphics=e.target.value;setGarageQuality(graphics);draw('[data-motor-graphics]');
  });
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
    try{if(bay)showcase=mountGarageShowcase(bay,current,{wrap:currentWrap(),graphics});}catch{}
    button.focus({preventScroll:true});
   }
  },{once:true});
  d.showModal();
  const part=d.querySelector('[data-shop-drive-scene]');
  try{if(part)drive=mountTownDrive(part,current,{wrap:wrapStyle(locker().wraps?.[current]),graphics});}catch{d.close();notice='Driving could not start on this device.';draw();}
 }
 function handle(e){
  const b=e.target.closest?.('button[data-motor-car],button[data-motor-action],button[data-motor-wrap]');
  if(!b||!app.contains(b)||!active())return false;
  e.preventDefault();
  if(b.disabled||pending)return true;
  if(b.dataset.motorCar){
   current=b.dataset.motorCar;asked=false;notice='';
   draw(`[data-motor-car="${current}"]`);return true;
  }
  const wrap=b.dataset.motorWrap;
  if(wrap&&Object.hasOwn(VEHICLE_WRAPS,wrap)){
   const id=current,focus='[data-motor-wrap="'+wrap+'"]';
   if(!locker().owned.includes(id)){previewWrap[id]=wrap;draw(focus);return true;}
   if((locker().wraps?.[id]??'factory')===wrap)return true;
   pending=true;delete previewWrap[id];
   void (async()=>{try{await purchase({type:'wrap',id,wrap});if(active())notice=VEHICLE_WRAPS[wrap].name+' saved to '+cars[id].name+'.';}
    catch(error){if(active())notice=error.message||'Could not save this wrap.';}
    finally{pending=false;if(active())draw(focus);}})();return true;
  }
  const op=b.dataset.motorAction;
  if(op==='drive'){enterDrive(b);return true;}
  if(op==='photo'){
   const id=current,wrap=currentWrap();
   b.disabled=true;
   void (async()=>{
    try{
     const doc=app.ownerDocument,win=doc.defaultView,blob=await makeGarageStill(doc,id,wrap);
     if(!blob)throw Error('Image export not available.');
     const url=win.URL.createObjectURL(blob),a=doc.createElement('a');
     a.href=url;a.download='FINDR-'+id+'-'+wrap.id+'-4k.png';doc.body.append(a);a.click();a.remove();
     win.setTimeout(()=>win.URL.revokeObjectURL(url),15000);
    }catch{if(active()){notice='This device couldn’t create the 4K still.';draw('[data-motor-action=photo]');}}
    finally{b.disabled=false;}
   })();return true;
  }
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
