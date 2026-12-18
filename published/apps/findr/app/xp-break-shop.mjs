export const SHOP_ITEMS=Object.freeze({
 beer:Object.freeze({name:'A beer',cost:50,icon:'🍺',action:'A sip of beer',end:'Pint break. Back to it?'}),
 cigs:Object.freeze({name:'Cigarette',cost:25,icon:'🚬',action:'A drag of a cigarette',end:'Smoke break over.'}),
});
const fmt=n=>n.toLocaleString('en-GB')+' XP';
const still=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const frame=`<svg class="findr-shop__place" viewBox="0 0 400 360" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="fs-sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#202b39"/><stop offset="1" stop-color="#8e7966"/></linearGradient><linearGradient id="fs-dash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#37363a"/><stop offset="1" stop-color="#101117"/></linearGradient></defs>
 <path fill="url(#fs-sky)" d="M0 0h400v260H0z"/><path fill="#414a50" d="M0 123h41V99h52v56h32v-31h120v23h42v-47h57v39h56v121H0z"/>
 <path fill="#505357" d="M0 179q185-21 400 0v111H0z"/><path d="M67 179 37 222m255-44 38 44" fill="none" stroke="#a89c7e" stroke-width="2" opacity=".5"/>
 <path fill="#17181c" d="M0 0h400v23H49L12 204H0Zm380 0h20v222h-11l-35-199h26Z"/>
 <path fill="url(#fs-dash)" stroke="#4a4952" stroke-width="5" d="M-11 206Q204 177 411 208v169H-11z"/>
 <path stroke="#101218" stroke-width="8" fill="#2d3036" d="M25 230h138v48H25zM198 213h72v24h-72z"/>
 <path stroke="#454956" fill="none" stroke-width="5" d="M35 243h117m-112 13h108m58-31h54"/>
 <path stroke="#17191d" stroke-width="16" fill="none" d="M278 312a47 47 0 1 1 94 0 47 47 0 0 1-94 0z"/>
 <path stroke="#464a52" stroke-width="2" fill="none" d="M273 312a52 52 0 1 1 104 0 52 52 0 0 1-104 0z"/>
 <path stroke="#17191d" stroke-width="10" d="M273 308h103m-55 3v49"/>
 <path fill="#090a0e" d="M30 64h34v4H30z"/><circle cx="38" cy="66" r="2" fill="#deb751"/>
 </svg>`;
const beer=`<svg viewBox="0 0 240 250" aria-hidden="true">
 <defs><linearGradient id="fs-beer"><stop stop-color="#f4bc46"/><stop offset=".45" stop-color="#a3530c"/><stop offset="1" stop-color="#ed9423"/></linearGradient></defs>
 <path d="M76 32h97l-10 126q-2 10-12 10H96q-12 0-14-11Z" fill="url(#fs-beer)" stroke="#f7e5c397" stroke-width="4"/>
 <path d="M76 38c13-19 18-1 28-5 12-10 23 2 39-2 12-8 23 1 30 7l-2 19c-38 10-50-8-91 4Z" fill="#fff0c6"/>
 <path d="M88 69l8 72m61-72-5 42" fill="none" stroke="#ffdf94" stroke-width="3" opacity=".65"/>
 <g fill="#f9d28b" opacity=".46"><circle cx="128" cy="112" r="3"/><circle cx="143" cy="87" r="2"/><circle cx="110" cy="92" r="2"/><circle cx="138" cy="130" r="2"/></g>
 <path fill="#ab6d50" stroke="#442e28" stroke-width="3" d="M173 189c-13-12-25-17-32-24l-23-23c-5-6-5-12 0-15 4-3 9-2 14 2l12 10-18-22c-5-6-3-12 2-14 5-2 11 1 14 5l15 15-7-13c-4-7 0-12 4-13 5-1 9 2 12 8l6 12c1-10 10-10 15-3l12 22 5 29 12 16-27 26Z"/>
 <path fill="#31394a" stroke="#111827" stroke-width="3" d="M164 189l43-27 33 37v51h-26z"/>
 <path fill="#d6b84b" d="M169 194l41-26 6 7-42 26z"/>
 </svg>`;
const cigs=`<svg viewBox="0 0 240 250" aria-hidden="true">
 <path fill="#30394b" stroke="#151822" stroke-width="4" d="M135 176l44-29 61 56v47h-61Z"/>
 <path fill="#d6b84b" d="M141 181l44-26 7 8-46 26z"/>
 <path fill="#ac6f53" stroke="#442e28" stroke-width="3" d="M144 177l-19-18-17-44-14-25c-4-7 1-13 7-11 6 2 15 14 22 23l-5-24c-2-9 4-13 9-10 4 2 8 13 13 29l10 21 4-17c1-6 8-7 11-2l7 28 4 24-31 30Z"/>
 <g transform="rotate(49 102 80)"><rect x="51" y="75" width="67" height="10" rx="4" fill="#f0e5d3"/><path d="M101 75h14q3 0 3 4v2q0 4-3 4h-14Z" fill="#b78345"/><rect x="49" y="75" width="7" height="10" rx="3" fill="#8c7976"/><path d="M56 76v8" stroke="#ff8651" stroke-width="2"/></g>
 <path fill="none" stroke="#cf987d" stroke-width="3" d="M112 98l11 13m6-30 8 22"/>
 </svg>`;
const catalogue=`<div class="findr-shop__menu"><p>Two items. That’s the whole shop.</p><div class="findr-shop__shelf">${Object.entries(SHOP_ITEMS).map(([id,a])=>`<button type="button" class="findr-shop__item" data-shop-buy="${id}" aria-label="Buy ${a.name} for ${a.cost} XP"><span class="findr-shop__icon" aria-hidden="true">${a.icon}</span><strong>${a.name}</strong><span>${a.cost} XP</span></button>`).join('')}</div><small>Game XP only. No real purchases or rank rewards.</small></div>`;
const scene=(id,item)=>`<div class="findr-shop__scene" data-shop-scene="${id}" role="img" aria-label="First-person animation: ${item.action}">
 ${frame}<span class="findr-shop__dashlight"></span><span class="findr-shop__tag">OFF THE CLOCK <b>·</b> PARKED</span>
 <div class="findr-shop__hand">${id==='beer'?beer:cigs}</div>
 ${id==='cigs'?'<i class="findr-shop__puff"></i><i class="findr-shop__puff second"></i>':''}
 </div><button type="button" class="findr-shop__back" data-shop-back>Back to shop</button>`;
export function createXpBreakShop({app,balance,purchase,canOpen}){
 let dialog=null,opener=null,pending=false,timer=0;
 function buttons(){
  const xp=balance();
  dialog.querySelector('[data-shop-balance]').textContent=fmt(xp);
  for(const b of dialog.querySelectorAll('[data-shop-buy]'))b.disabled=pending||xp<SHOP_ITEMS[b.dataset.shopBuy].cost;
  dialog.querySelector('[data-shop-close]').disabled=pending;
  dialog.setAttribute('aria-busy',String(pending));
 }
 const message=words=>{if(dialog)dialog.querySelector('[data-shop-status]').textContent=words;};
 function reset(words=''){
  clearTimeout(timer);
  dialog.classList.remove('is-first-person');
  dialog.querySelector('[data-shop-body]').innerHTML=catalogue;
  buttons();message(words);
 }
 function open(button){
  if(dialog?.open||pending||!canOpen())return;
  opener=button;
  const d=document.createElement('dialog');
  d.className='findr-shop';
  d.setAttribute('aria-labelledby','findr-shop-title');
  d.innerHTML=`<div class="findr-shop__shell"><header class="findr-shop__head"><div><small>FINDR · XP ARCADE</small><h2 id="findr-shop-title">Credit Shop</h2></div><button type="button" class="findr-shop__close" data-shop-close aria-label="Close Credit Shop" autofocus>×</button></header><p class="findr-shop__balance">Spendable balance <strong data-shop-balance></strong></p><div data-shop-body></div><p data-shop-status role="status"></p></div>`;
  button.closest('.findr-arcade').append(d);
  dialog=d;reset();
  d.addEventListener('cancel',e=>{if(pending)e.preventDefault();});
  d.addEventListener('close',()=>{
   if(dialog!==d)return;
   clearTimeout(timer);dialog=null;d.remove();opener?.focus({preventScroll:true});
  },{once:true});
  d.showModal();
 }
 function handle(e){
  const b=e.target.closest?.('button[data-shop-open],button[data-shop-close],button[data-shop-buy],button[data-shop-back]');
  if(!b||!app.contains(b))return false;
  e.preventDefault();
  if(b.disabled||pending)return true;
  if(b.hasAttribute('data-shop-open')){open(b);return true;}
  if(!dialog?.open||!dialog.contains(b))return true;
  if(b.hasAttribute('data-shop-close')){dialog.close();return true;}
  if(b.hasAttribute('data-shop-back')){reset();dialog.querySelector('button[data-shop-buy]:not([disabled])')?.focus();return true;}
  const id=b.dataset.shopBuy;
  if(!Object.hasOwn(SHOP_ITEMS,id)||!canOpen())return true;
  const item=SHOP_ITEMS[id],d=dialog;
  pending=true;buttons();message('Saving purchase…');
  void (async()=>{
   try{
    await purchase(id);
    if(d!==dialog||!d.open||!d.isConnected)return;
    message(item.action+' · '+fmt(item.cost)+' spent');
    dialog.classList.add('is-first-person');
    dialog.querySelector('[data-shop-body]').innerHTML=scene(id,item);
    dialog.querySelector('[data-shop-back]').focus({preventScroll:true});
    const target=dialog.querySelector('[data-shop-scene]');
    const finish=()=>{if(d!==dialog||!d.open||!target.isConnected)return;target.setAttribute('data-shop-finished','');message(item.end+' '+fmt(item.cost)+' spent.');};
    timer=setTimeout(finish,still()?320:2850);
   }catch(err){if(d===dialog&&d.isConnected)message(err?.message||'Purchase could not be saved.');}
   finally{pending=false;if(d===dialog&&d.isConnected)buttons();}
  })();
  return true;
 }
 return {handle};
}
