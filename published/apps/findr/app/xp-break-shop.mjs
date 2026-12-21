import {workshopScene} from './xp-workshop.mjs';
import {relayIcon,relayMarquee} from './xp-relay-art.mjs';
import {renderRelay} from './xp-relay.mjs';
import {renderXpArcade} from './xp-arcade.mjs?findr_release=foundry-glasshouse';
import {makeShopIndex,isShopItem} from './xp-shop-index.mjs?findr_release=foundry';
import {BREAK_SCENES,renderBreakScene} from './xp-breakroom-scenes.mjs?findr_release=studio-500';
import {LOCKER_ITEMS,shelves,lookStyle} from './xp-locker.mjs?findr_release=relay-works';
export const SHOP_ITEMS=Object.freeze({
 ...BREAK_SCENES,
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
const catalogue=`<div class="findr-shop__menu"><p>Fictional breaks and snacks. Each has its own scene.</p><div class="findr-shop__shelf">${Object.entries(SHOP_ITEMS).map(([id,a])=>`<button type="button" class="findr-shop__item" data-shop-select="${id}" aria-label="View ${a.name} for ${a.cost} XP"><span class="findr-shop__icon" aria-hidden="true">${a.icon}</span><strong>${a.name}</strong><span>${a.cost} XP</span></button>`).join('')}</div><small>Game XP only. No real purchases or rank rewards.</small></div>`;
const scene=(id,item)=>Object.hasOwn(BREAK_SCENES,id)?renderBreakScene(id):`<div class="findr-shop__scene" data-shop-scene="${id}" role="img" aria-label="First-person animation: ${item.action}">
 ${frame}<span class="findr-shop__dashlight"></span><span class="findr-shop__tag">OFF THE CLOCK <b>·</b> PARKED</span>
 <div class="findr-shop__hand">${id==='beer'?beer:cigs}</div>
 ${id==='cigs'?'<i class="findr-shop__puff"></i><i class="findr-shop__puff second"></i>':''}
 </div><button type="button" class="findr-shop__back" data-shop-back>Back to shop</button>`;
const locations={garage:['Garage and drive mode','[data-locker-desk]'],
 theme:['Navigation and app surfaces','[data-locker-profile-banner]'],
 texture:['App background','[data-locker-profile-banner]'],
 ambient:['Animated app background','[data-locker-profile-banner]'],
 nav:['Global navigation','[data-locker-profile-banner]'],
 finish:['Main app buttons','[data-locker-profile-banner]'],
 cabinet:['XP Arcade cabinet','.findr-arcade'],
 banner:['Training Profile and header strip','[data-locker-profile-banner]'],
 frame:['Header rank and rank board','.training-profile-rank-layout'],
 meter:['Rank, training and quiz progress','.training-profile-rank-layout'],
 badge:['Badge collection and header rack','[data-locker-badge-shelf]'],
 label:['Page and section titles','.training-profile-rank-layout'],
 kit:['Training Profile quick tools','[data-locker-desk]'],
};
const workshopLooks=['cabinet-sunrise','room-sunrise','cabinet-blizzard','room-blizzard','cabinet-blackout','room-blackout'];

// Detail uses the same renderers and styles as play. Copy only the fascia
// and reels, never wallet state, controls, element IDs or controller hooks.
function cabinetPreview(classic){
 const fragment=document.createElement('template');
 fragment.innerHTML=classic?renderXpArcade(0):renderRelay(0,null);
 const shell=document.createElement('div');
 shell.className='market-machine '+(classic?'market-classic':'market-relay');
 shell.inert=true;
 for(const face of fragment.content.querySelectorAll(classic?'.findr-arcade__head,.findr-reels':'.rw-marquee,.rw-grid'))shell.append(face);
 for(const node of shell.querySelectorAll('*')){
  for(const attr of node.getAttributeNames())if(attr==='id'||attr.startsWith('data-arcade')||attr.startsWith('data-rw-'))node.removeAttribute(attr);
 }
 return shell.outerHTML;
}
const relaySample=`<span class="locker-preview-machine market-mini">${relayMarquee()}<span>${['camera','detector','bell','key','panel'].map(relayIcon).join('')}</span></span>`;
const sample=(item,locker,detail=false)=>{
 const test='<button type="button" data-market-test aria-pressed="false" class="locker-preview-button">Test button</button>';
 const oled=`<span class="market-oled"><small>findr <b>•</b> OLED</small>${test}</span>`;
 const samples={
  theme:'<span class="locker-preview-theme">FINDR <b>TRAIN</b></span>',
  finish:test,
  cabinet:item.slot==='cabinet'&&detail?cabinetPreview(false):relaySample,
  frame:'<span class="locker-preview-rank">◇ &nbsp; Rank patch</span>',
  kit:'<span class="locker-preview-kit">'+item.name+'<small>Rank Profile</small></span>',
  banner:'<span class="locker-preview-banner"><small>PRACTICE RECORD</small><strong>Training Profile</strong></span>',
  texture:'<span class="locker-preview-texture">'+oled+'</span>',
  nav:'<span class="locker-preview-nav"><b>Training</b></span>',
  label:'<span class="locker-preview-label">Training Profile</span>',
  ambient:'<span class="locker-preview-ambient">'+oled+'</span>',
  meter:'<span class="locker-preview-meter"><i></i></span>',
  badge:'<span class="locker-preview-case">⬡◇⬡</span>',
 };
 if(item.slot==='room')samples.room=workshopScene({...locker,equipped:{...locker.equipped,room:item.id}});
 return `<div class="locker-preview" data-locker-${item.slot}="${item.id}" ${item.pattern?'data-locker-pattern-'+item.slot:''} ${item.motion?'data-locker-motion="'+item.motion+'"':''} ${item.form?'data-locker-form-'+item.slot+'="'+item.form+'"':''} style="--sample:${item.ink};--sample-bg:${item.surface};${lookStyle(item)}">${samples[item.slot]}</div>`;
};
const picks=[...workshopLooks,'torch','electric-blue','studio-leopard-wall-cobalt','studio-leopard-motion-cobalt','studio-mirror-sweep-cobalt','aurora-banner','soft-grain','blueprint','diamond-cut','copper-bus','knurled','sonar-banner','deco-banner','prism-meter','velvet-case','paper-trail','shift-note'].filter(id=>Object.hasOwn(LOCKER_ITEMS,id));
const {garage,range,cargo,casepaint,caseblade,...shopShelves}=shelves;
const titles={featured:'Showcase',all:'All unlocks',foundry:'Foundry',...shopShelves,owned:'My locker',applied:'Equipped',break:'Break counter'};
const shopIndex=makeShopIndex(Object.values(LOCKER_ITEMS),shelves);
const marketHero=`<section class="market-hero" aria-label="Workshop collection">
 <div class="market-hero-copy"><small>WORKSHOP SERIES</small><b>After hours</b><p>Pair a cabinet finish with your workshop lights.</p>
 <button type="button" data-market-dept="all">All ${shopIndex.total.toLocaleString('en-GB')} items →</button></div>
 <div class="market-hero-art" aria-hidden="true">${relaySample}</div>
</section>`;
const showDept=['cabinet','room','finish','ambient','theme','foundry','kit'];
const marketNav=(shelf,owned,browsable)=>`<nav aria-label="XP Shop views" class="locker-nav market-depts">
 <button type="button" data-shop-tab="browse" aria-pressed="${browsable}">Shop</button>
 <button type="button" data-shop-tab="owned" aria-pressed="${shelf==='owned'}">My locker <span>${owned}</span></button>
 <button type="button" data-shop-tab="applied" aria-pressed="${shelf==='applied'}">Equipped</button>
 ${showDept.map(id=>`<button type="button" data-market-dept="${id}" aria-pressed="${shelf===id}">${titles[id]}</button>`).join('')}
 <button type="button" data-shop-tab="break" aria-pressed="${shelf==='break'}">Break counter</button>
 <a href="#training/@profile/break-room">Break Room ↗</a><a href="#training/@profile/garage">Motor Club ↗</a><a href="#training/@profile/arena3d">3D Arena ↗</a><a href="#training/@profile/cases">Skin Cases ↗</a>
 </nav>`;

const PAGE_SIZE=12;
export function createXpBreakShop({app,balance,purchase,locker,preview,canOpen}){
 let dialog=null,opener=null,changed=false,pending=false,timer=0,shelf='featured',selected=null,page=0,query='',browsing='featured',livePreview=null,sort='featured',filter='all',family='';
 const state=()=>locker();
 function buttons(){
  const xp=balance();
  dialog.querySelector('[data-shop-balance]').textContent=fmt(xp);
  for(const b of dialog.querySelectorAll('[data-shop-buy],[data-shop-confirm],[data-shop-equip],[data-shop-default],[data-shop-tab],[data-shop-cancel],[data-shop-search],[data-shop-collection]')){
   const cost=SHOP_ITEMS[b.dataset.shopBuy]?.cost??(b.hasAttribute('data-shop-confirm')?LOCKER_ITEMS[selected]?.cost:0)??0;
   b.disabled=pending||xp<cost;
  }
  dialog.querySelector('[data-shop-close]').disabled=pending;
  dialog.setAttribute('aria-busy',String(pending));
 }
 const message=words=>{if(dialog)dialog.querySelector('[data-shop-status]').textContent=words;};
 function draw(focus=''){
  const host=dialog.querySelector('[data-shop-results]');
  const stock=state(),{owned,equipped}=stock;
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const ownSet=new Set(owned),items=shopIndex.search({shelf,sort,query,series:shelf==='foundry'?family:'',access:['owned','applied','break'].includes(shelf)?'all':filter,owned,equipped,budget:balance(),featured:picks});
  const hero=dialog.querySelector('[data-market-hero]');
  if(hero)hero.hidden=!!selected||shelf!=='featured'||terms.length>0;
  const pages=Math.max(1,Math.ceil(items.length/PAGE_SIZE));
  page=Math.min(page,pages-1);
  const cards=items.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(item=>{
   const on=equipped[item.slot]===item.id,has=ownSet.has(item.id);
   return `<article class="locker-card" ${on?'data-equipped':''} data-access="${on?'equipped':has?'owned':'locked'}">
    <div class="market-meta">${on?'✓ Equipped':has?'Owned':'Locked'} <strong>${has?'Free':fmt(item.cost)}</strong></div>
    ${sample(item,stock)}<h4>${item.name}</h4><small class="locker-target">${shelves[item.slot]}</small>
    <button class="locker-control ${has?'':'locker-primary'}" data-shop-select="${item.id}" type="button" aria-label="Preview ${item.name} · ${has?'owned':fmt(item.cost)}">Preview</button>
    ${on?`<button class="locker-control" data-shop-default="${item.slot}" type="button" aria-label="Use default instead of ${item.name}">Remove</button>`:
      has?`<button class="locker-control" data-shop-equip="${item.id}" type="button" aria-label="Equip ${item.name}">Equip free</button>`:''}</article>`;
  }).join('');
  const item=shelf!=='break'&&Object.hasOwn(LOCKER_ITEMS,selected)?LOCKER_ITEMS[selected]:null;
  const snack=shelf==='break'&&Object.hasOwn(SHOP_ITEMS,selected)?SHOP_ITEMS[selected]:null;
  const preview=item||snack,has=item&&ownSet.has(item.id),on=item&&equipped[item.slot]===item.id;
  const cost=has?0:preview?.cost;
  const confirm=preview?`<section class="locker-confirm" aria-label="Item preview" tabindex="-1">
   <h3>${preview.name}</h3>
   ${item?sample(item,stock,true):''}
   ${item?.slot==='cabinet'?'<div class="market-switch"><button class="locker-control" type="button" data-market-machine="relay" aria-pressed="true">Relay Works</button><button class="locker-control" type="button" data-market-machine="classic" aria-pressed="false">Classic Cabinet</button></div>':''}
   <p>${item?.description??'One fictional break. Plays once.'}</p>
   <p>${has?(on?'Already equipped':'Owned · Free to equip'):`<strong>${fmt(cost)}</strong> · ${balance()<cost?fmt(cost-balance())+' more needed':fmt(balance()-cost)+' left afterwards'}`}</p>
   <div class="market-actions">
    ${!has?`<button class="locker-control locker-primary" ${snack?'data-shop-buy="'+selected+'"':'data-shop-confirm'} type="button">${snack?'Spend':'Unlock & equip ·'} ${fmt(cost)}</button>`:on?'':`<button type="button" class="locker-control locker-primary" data-shop-equip="${item.id}">Equip free</button>`}
    ${item&&!['room','cabinet'].includes(item.slot)&&app.querySelector(locations[item.slot]?.[1])?'<button class="locker-control" data-shop-try type="button">Try in app</button>':''}
    <button class="locker-control" data-shop-cancel type="button">Cancel</button>
   </div>
  </section>`:'';
  const pager=pages>1?`<nav class="market-pagination" aria-label="Catalogue pages"><button class="locker-control" data-shop-page="-1" type="button" ${page===0?'disabled':''}>Previous</button><label>Page <input type="number" inputmode="numeric" min="1" max="${pages}" value="${page+1}" aria-label="Page number" data-shop-jump> of ${pages.toLocaleString('en-GB')}</label><button class="locker-control" data-shop-jump-go type="button">Go</button><button class="locker-control" data-shop-page="1" type="button" ${page+1===pages?'disabled':''}>Next</button></nav><p class="market-page-range">Showing ${page*PAGE_SIZE+1}–${Math.min(items.length,(page+1)*PAGE_SIZE)} of ${items.length.toLocaleString('en-GB')}</p>`:'';

  host.innerHTML=`<div class="locker-shelf-label"><h3 tabindex="-1" data-shop-shelf-title>${terms.length?(shelf==='featured'?'Search results':titles[shelf]+' matches'):titles[shelf]}</h3><small>${shelf==='break'?Object.keys(SHOP_ITEMS).length+' scenes':items.length.toLocaleString('en-GB')+(items.length===1?' item':' items')}</small></div>${confirm}${shelf==='break'?catalogue:cards?'<div class="locker-grid">'+cards+'</div>'+pager:shelf==='owned'&&!terms.length?'<p>Nothing owned yet. Find your first unlock in Showcase.</p>':'<p>No matches. Try a broader search or another collection.</p>'}`;
  buttons();
  if(focus){
   const control=dialog.querySelector(focus);
   control?.focus({preventScroll:true});
   if(control?.matches('[data-shop-select],[data-shop-default],[data-shop-shelf-title]'))control.scrollIntoView({block:'nearest',behavior:'instant'});
  }
 }
 function reset(words='',focus=''){
  clearTimeout(timer);
  dialog.classList.remove('is-first-person');
  const {owned}=state(),browsable=!['owned','applied','break'].includes(shelf);
  const options=Object.entries(titles).filter(([key])=>!['owned','applied','break'].includes(key)).map(([key,title])=>`<option value="${key}"${(browsable?shelf:browsing)===key?' selected':''}>${title}</option>`).join('');
  const sorts={featured:'Featured', 'price-up':'XP: low to high','price-down':'XP: high to low',name:'Name: A–Z'};
  dialog.querySelector('[data-shop-body]').innerHTML=marketNav(shelf,owned.filter(id=>isShopItem(LOCKER_ITEMS[id])).length,browsable)+`<div class="market-content">
   ${shelf==='break'?'':`<div class="locker-toolbar market-toolbar">${browsable?`<select aria-label="Collection" data-shop-collection>${options}</select>`:''}<div class="market-search"><input type="search" aria-label="Search unlocks" placeholder="Search FINDR" data-shop-search autocomplete="off"><button type="button" data-market-search aria-label="Show search results"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg></button></div><select class="market-sort" aria-label="Sort unlocks" data-market-sort>${Object.entries(sorts).map(([id,name])=>`<option value="${id}"${id===sort?' selected':''}>${name}</option>`).join('')}</select>${browsable?`<select class="market-filter" aria-label="Availability" data-market-filter><option value="all" ${filter==='all'?'selected':''}>All items</option><option value="affordable" ${filter==='affordable'?'selected':''}>Affordable now</option><option value="unowned" ${filter==='unowned'?'selected':''}>Not owned</option></select>`:''}${shelf==='foundry'?`<select aria-label="Foundry series" data-market-series><option value="">All Foundry series</option>${shopIndex.series.map(series=>`<option ${series===family?'selected':''}>${series}</option>`).join('')}</select>`:''}</div>`}
   <div data-market-hero hidden>${marketHero}</div><div data-shop-results></div></div>`;
  const field=dialog.querySelector('[data-shop-search]');
  if(field)field.value=query;
  draw(focus);message(words);
 }
 function clearPreview(reopen=false){
  if(!livePreview)return;
  livePreview.remove();livePreview=null;
  preview(null);
  if(reopen&&canOpen()){
   const trigger=opener?.isConnected?opener:app.querySelector('.locker-shop-entry');
   if(trigger)open(trigger,true);
  }
 }
 function tryOn(){
  const item=LOCKER_ITEMS[selected];
  if(!item||!dialog?.open||pending||!canOpen())return;
  const d=dialog;dialog=null;d.close();d.remove();
  preview(item);
  const target=app.querySelector(locations[item.slot]?.[1])??app.querySelector('[data-locker-profile-banner]');
  if(!target){preview(null);return;}
  const bar=document.createElement('section');
  bar.className='locker-live-test';
  bar.innerHTML=`<strong>${item.name}</strong><span>Trying it on. No XP spent.</span><button class="secondary" data-shop-return type="button">Back to XP Shop</button>`;
  target.before(bar);livePreview=bar;
  bar.style.scrollMarginTop=((document.querySelector('body > .header')?.getBoundingClientRect().height??0)+12)+'px';
  bar.querySelector('button').focus({preventScroll:true});
  bar.scrollIntoView({block:'start',behavior:'instant'});
 }
 function leave(){
  clearPreview();
  clearTimeout(timer);
  if(dialog){const d=dialog;dialog=null;d.close();d.remove();}
 }
 function open(button,resume=false,initial='featured'){
  if(dialog?.open||pending||!canOpen())return;
  opener=button;
  const d=document.createElement('dialog');
  d.className='findr-shop findr-market';
  d.setAttribute('aria-labelledby','findr-shop-title');
  d.innerHTML=`<div class="findr-shop__shell"><header class="findr-shop__head"><span class="market-brand"><img src="./icons/icon-192.png" alt="" width="30" height="30"><b>findr</b></span><div class="market-identity"><h2 id="findr-shop-title">XP Shop</h2><small>XP ONLY</small></div><p class="findr-shop__balance market-wallet"><small>XP WALLET</small><strong data-shop-balance></strong></p><button type="button" class="findr-shop__close" data-shop-close aria-label="Close XP Shop" autofocus>×</button></header><div data-shop-body></div><p data-shop-status role="status"></p></div>`;
  app.append(d);
  dialog=d;if(!resume){changed=false;shelf=initial;browsing=initial==='break'?'featured':initial;query='';page=0;selected=null;sort='featured';filter='all';family='';}reset('',resume?'[data-shop-try]':'');
  d.addEventListener('input',e=>{
   if(!e.target.matches('[data-shop-search]')||pending)return;
   query=e.target.value.slice(0,120);page=0;selected=null;draw();
  });
  d.addEventListener('change',e=>{
   if(e.target.matches('[data-market-sort]')&&!pending){sort=e.target.value;page=0;selected=null;draw();return;}
   if(e.target.matches('[data-market-filter]')&&!pending){filter=e.target.value;page=0;selected=null;draw();return;}
   if(e.target.matches('[data-market-series]')&&!pending){family=e.target.value;page=0;selected=null;draw();return;}
   if(!e.target.matches('[data-shop-collection]')||pending||!Object.hasOwn(titles,e.target.value))return;
   shelf=browsing=e.target.value;page=0;family='';selected=null;reset('','[data-shop-collection]');
  });
  d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-shop-jump]')&&!pending){e.preventDefault();jump();}});
  d.addEventListener('cancel',e=>{if(pending)e.preventDefault();else if(selected){e.preventDefault();const id=selected;selected=null;reset('',`[data-shop-select="${id}"]`);}});
  d.addEventListener('close',()=>{
   if(dialog!==d)return;
   clearTimeout(timer);dialog=null;d.remove();opener?.focus({preventScroll:true});
   if(changed)app.dispatchEvent(new CustomEvent('findr-locker-change'));
  },{once:true});
  d.showModal();
 }
 function jump(){
  const field=dialog?.querySelector('[data-shop-jump]');
  if(!field)return;
  const target=Math.floor(field.valueAsNumber);
  if(!Number.isInteger(target))return;
  page=Math.max(0,target-1);selected=null;draw('[data-shop-shelf-title]');
 }
 function handle(e){
  const b=e.target.closest?.('button[data-shop-open],button[data-shop-close],button[data-shop-buy],button[data-shop-back],button[data-shop-tab],button[data-shop-select],button[data-shop-confirm],button[data-shop-cancel],button[data-shop-equip],button[data-shop-default],button[data-shop-copy],button[data-shop-page],button[data-shop-jump-go],button[data-shop-try],button[data-shop-return],button[data-market-dept],button[data-market-search],button[data-market-test],button[data-market-machine]');
  if(!b||!app.contains(b))return false;
  e.preventDefault();
  if(b.disabled||pending)return true;
  if(b.hasAttribute('data-market-test')){
   const on=b.getAttribute('aria-pressed')!=='true';
   b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓ Pressed':'Test button';
   return true;
  }
  if(b.dataset.marketMachine){
   const view=b.closest('.locker-confirm');
   view.querySelector('.locker-preview').innerHTML=cabinetPreview(b.dataset.marketMachine==='classic');
   for(const machine of view.querySelectorAll('[data-market-machine]'))machine.setAttribute('aria-pressed',String(machine===b));
   return true;
  }
  if(b.hasAttribute('data-shop-copy')){
   const box=b.closest('.locker-desk'),value=box?.querySelector('span')?.textContent,status=box?.querySelector('[role=status]');
   if(value&&status)void (async()=>{
    try{await navigator.clipboard.writeText('FINDR practice record · '+value+(box.hasAttribute('data-handover-note')?'\nWhat I practised: \nWhat I want to try next: ':'') );status.textContent='Copied.';}
    catch{status.textContent='Clipboard unavailable. You can select the text above.';}
   })();
   return true;
  }
  if(b.dataset.marketDept){shelf=browsing=b.dataset.marketDept;query='';page=0;selected=null;reset('',shelf==='all'?'[data-shop-shelf-title]':`[data-market-dept="${shelf}"]`);return true;}
  if(b.hasAttribute('data-market-search')){dialog?.querySelector('[data-shop-shelf-title]')?.focus();return true;}
  if(b.hasAttribute('data-shop-return')){clearPreview(true);return true;}
  if(b.hasAttribute('data-shop-open')){clearPreview();open(b,false,Object.hasOwn(titles,b.dataset.shopOpen)?b.dataset.shopOpen:'featured');return true;}
  if(!dialog?.open||!dialog.contains(b))return true;
  if(b.hasAttribute('data-shop-close')){dialog.close();return true;}
  if(b.hasAttribute('data-shop-try')){tryOn();return true;}
  if(b.hasAttribute('data-shop-back')){reset('',shelf==='break'?'[data-shop-tab=break]':'[data-shop-tab=browse]');return true;}
  if(b.dataset.shopTab){const view=b.dataset.shopTab;shelf=view==='browse'?'featured':view;if(view==='browse')browsing=shelf;query='';page=0;selected=null;reset('',`[data-shop-tab="${view}"]`);return true;}
  if(b.hasAttribute('data-shop-jump-go')){jump();return true;}
  if(b.dataset.shopPage){page=Math.max(0,page+Number(b.dataset.shopPage));selected=null;draw('[data-shop-shelf-title]');return true;}
  if(b.dataset.shopSelect){
   selected=b.dataset.shopSelect;message('');draw();
   const panel=dialog.querySelector('.locker-confirm');
   panel?.focus({preventScroll:true});panel?.scrollIntoView({block:'start',behavior:'instant'});
   return true;
  }
  if(b.hasAttribute('data-shop-cancel')){const id=selected;selected=null;reset('',`[data-shop-select="${id}"]`);return true;}
  const id=b.dataset.shopBuy??b.dataset.shopEquip??selected,d=dialog,type=b.dataset.shopBuy?'break':b.dataset.shopEquip?'equip':b.dataset.shopDefault?'default':'buy';
  if(!canOpen()||(type==='buy'&&!b.hasAttribute('data-shop-confirm'))||(type==='break'&&id!==selected))return true;
  if(type==='break'&&!Object.hasOwn(SHOP_ITEMS,id)||type!=='break'&&type!=='default'&&!Object.hasOwn(LOCKER_ITEMS,id))return true;
  pending=true;buttons();message('Saving…');
  void (async()=>{
   try{
    await purchase({type,id,slot:b.dataset.shopDefault});
    changed=true;
    if(d!==dialog||!d.open||!d.isConnected)return;
    if(type!=='break'){
     selected=null;pending=false;
     const item=LOCKER_ITEMS[id],slot=b.dataset.shopDefault??item?.slot;
     reset(type==='buy'?item.name+' unlocked and equipped. '+fmt(item.cost)+' spent.':type==='equip'?item.name+' equipped.':'Default restored.',
      type==='default'? `[data-shop-tab="${['break','owned','applied'].includes(shelf)?shelf:'browse'}"]`:`[data-shop-default="${slot}"]`);
     return;
    }
    selected=null;const item=SHOP_ITEMS[id];
    message(item.action+' · '+fmt(item.cost)+' spent');
    dialog.classList.add('is-first-person');
    dialog.querySelector('[data-shop-body]').innerHTML=scene(id,item);
    dialog.querySelector('[data-shop-back]').focus({preventScroll:true});
    const target=dialog.querySelector('[data-shop-scene]');
    const finish=()=>{if(d!==dialog||!d.open||!target.isConnected)return;target.setAttribute('data-shop-finished','');message(item.end+' '+fmt(item.cost)+' spent.');};
    timer=setTimeout(finish,still()?320:2850);
   }catch(err){if(d===dialog&&d.isConnected){pending=false;selected=null;reset(err?.message||'Purchase could not be saved.',`[data-shop-tab="${['break','owned','applied'].includes(shelf)?shelf:'browse'}"]`);}}
   finally{pending=false;if(d===dialog&&d.isConnected)buttons();}
  })();
  return true;
 }
 return {handle,open,leave};
}
