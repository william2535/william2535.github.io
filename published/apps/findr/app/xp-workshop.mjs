import {LOCKER_ITEMS,renderParkedCar} from './xp-locker.mjs?findr_release=relay-works';
const slots=[['room','Workshop lighting','Late shift'],['cabinet','Cabinet finish','Factory panels'],['kit','Bench kit','Standard bench']];
const profile='#training/@profile';
let sceneId=0;
const repeat=(n,fn)=>Array.from({length:n},(_,index)=>fn(index)).join('');
const known=id=>Object.hasOwn(LOCKER_ITEMS,id)?LOCKER_ITEMS[id]:null;
export function workshopScene({equipped={}}={}){
 const room=known(equipped.room),cabinet=known(equipped.cabinet),kit=known(equipped.kit);
 const hue=room?.ink??'#ffc55a',wall=room?.surface??'#242e3b',trim=cabinet?.ink,coat=cabinet?.surface??'#182231';
 const id='fw'+(++sceneId);
 function machine(x,relay){
  const accent=trim??(relay?'#ffb53a':'#61dfdc'),reels=relay?5:3;
  const grid=repeat(reels,col=>`<g transform="translate(${15+col*86/reels} 53)"><rect width="${86/reels-2}" height="54" rx="2" fill="#142331" stroke="#35404c"/>
   ${repeat(relay?3:1,row=>`<g transform="translate(${43/reels-1} ${relay?9+18*row:27}) scale(${relay?1:1.7})">${[
     '<circle r="5" fill="#9feaff"/><circle r="3" fill="#337081"/><circle r="1" fill="#c9ffff"/>',
     '<path d="M-5-5H5V5H-5Z" fill="#ff7654"/><path d="M-3-1H3M-2 2H2" stroke="#fff"/>',
     '<path d="M1-7-5 1H0L-2 7 5-2H1Z" fill="#ffcf56"/>'
   ][(row+col)%3]}</g>`)}
   </g>`);
  return `<g transform="translate(${x} ${relay?61:76})">
    <ellipse cx="54" cy="${relay?248:233}" rx="90" ry="15" fill="#010509" opacity=".74"/>
    <g transform="scale(1 ${relay?1:.94})">
    <path d="M0 0h113l9 10v110l6 22-6 14v86H-3V153l-5-12 8-20Z" fill="${coat}" stroke="#030508" stroke-width="5"/>
    <path d="M-2 121V4h114v116M-4 149v91h124v-91" stroke="${accent}" stroke-width="3" fill="none"/>
    <rect x="5" y="7" width="103" height="26" rx="3" fill="#060b13" stroke="${accent}"/>
    <text x="56" y="25" text-anchor="middle" font-size="${relay?12:15}" letter-spacing="1" font-weight="900" fill="${accent}">${relay?'RELAY WORKS':'CLASSIC'}</text>
    <rect x="7" y="38" width="101" height="82" rx="6" fill="#020608" stroke="#566479"/>
    <path d="M21 46h72M21 113h39" stroke="${accent}" stroke-width="3"/>
    ${grid}<path d="M8 38h98L8 90Z" fill="#fbffff" opacity=".075"/>
    <path d="M-1 125h119l8 17H-6Z" fill="url(#metal)"/>
    <path d="M-5 145h130" stroke="${accent}" stroke-width="3"/>
    <ellipse cx="86" cy="134" rx="14" ry="5" fill="${accent}"/>
    <ellipse cx="25" cy="133" rx="7" ry="4" fill="#fd7163"/><ellipse cx="46" cy="133" rx="7" ry="4" fill="#a9fbed"/>
    <rect x="8" y="154" width="100" height="77" rx="4" fill="url(#mesh)" stroke="#65768a"/>
    <g opacity=".72" stroke="${accent}" stroke-width="3" fill="none">${cabinet?
      '<path d="M9 204l25-25h33l23-23M24 230l25-25h31l26-26M9 194l15-15v-23M69 230l10-10h29"/><circle cx="66" cy="180" r="4"/><circle cx="49" cy="205" r="4"/>':
      '<path d="M29 180h58m-58 10h58m-58 10h58m-58 10h58"/>'}</g>
    <rect x="6" y="237" width="105" height="3" fill="${accent}"/>
    <path d="M6 242h106l17 54H-11Z" opacity=".35" fill="url(#fall)"/>
    </g>
   </g>`;
 }
 const sky=room?.id==='room-sunrise'?
  '<circle cx="157" cy="101" r="39" fill="#ffe099"/><path d="M11 98h205M20 105h205M20 115h205" stroke="#ff8460" stroke-width="3"/>':
 room?.id==='room-blizzard'?
  '<path d="M20 130l70-58 44 26 39-36 51 80Z" fill="#d2fcff"/><path d="M20 130l70-45 44 19 39-28 51 70Z" fill="#539cc8"/>'+
  repeat(43,i=>`<circle cx="${20+(i*37)%191}" cy="${58+(i*61)%77}" r="2" fill="#fff"/>`):
 room?.id==='room-blackout'?
  '<path d="M30 113L80 64l40 44 38-30 38 35" stroke="#ec7cff" fill="none" stroke-width="4"/><path d="M40 113l46-22 32 28 40-27 37 21" stroke="#87ddff" stroke-width="2" fill="none"/>':
  '<path d="M170 62a18 18 0 1 0 21 20q-20 8-21-20" fill="#b5d8f4"/>';
 return `<svg class="fw-illustration" viewBox="0 0 720 372" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Panel bench, Classic Cabinet and Relay Works. ${room?.name??'Late shift'} lighting, ${cabinet?.name??'factory finish'}${kit?', '+kit.name:''}.">
  <defs>
   <linearGradient id="metal" x2="0" y2="1"><stop stop-color="#283340"/><stop offset=".55" stop-color="#72808c"/><stop offset="1" stop-color="#354454"/></linearGradient>
   <linearGradient id="fall" x2="0" y2="1"><stop stop-color="${hue}" stop-opacity=".75"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></linearGradient>
   <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${room?.id==='room-sunrise'?'#ba3647':'#10162b'}"/><stop offset="1" stop-color="${room?hue:'#315679'}"/></linearGradient>
   <radialGradient id="flood"><stop stop-color="${hue}" stop-opacity=".52"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>
   <pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" fill="#090f18"/></pattern>
   <pattern id="safety" patternUnits="userSpaceOnUse" width="18" height="12"><path d="M0 13L10 0H18L8 13Z" fill="${hue}"/></pattern>
  </defs>
  <rect width="720" height="372" fill="${wall}"/>
  <path d="M0 0h720v21H0ZM0 287h720v85H0Z" fill="#0d141f"/>
  <g stroke="#354153" stroke-width="2">${repeat(12,i=>`<path d="M${i*68} 287l${(i-5)*20} 85"/>`)}<path d="M0 311h720M0 344h720"/></g>
  <path d="M0 35h720M0 43h720M230 21v266m165-266v266M695 21v266" stroke="#080e16" stroke-width="7"/>
  <path d="M0 34h720M0 42h720M229 21v266m165-266v266M694 21v266" stroke="#748599" stroke-width="1.5"/>
  <rect x="16" y="51" width="202" height="96" fill="url(#sky)"/>${sky}
  <g fill="#101b28">${repeat(13,i=>`<rect x="${17+15*i}" y="${100+i*19%26}" height="${47-i*19%26}" width="16"/><path stroke="#ffd37f" d="M${20+15*i} ${108+i*19%26}h4"/>`)}</g>
  <path d="M16 51h202v96H16Zm68 0v96m68 0V51M16 95h202" stroke="#080d14" stroke-width="6" fill="none"/>
  <rect x="240" y="54" width="144" height="151" fill="url(#mesh)" stroke="#09101b" stroke-width="4"/>
  <ellipse cx="202" cy="35" rx="226" ry="152" fill="url(#flood)"/>
  <ellipse cx="551" cy="35" rx="192" ry="115" fill="url(#flood)"/>
  ${[48,434].map((x,i)=>`<g transform="translate(${x} 10)"><rect width="${i?229:300}" height="20" rx="6" fill="#080d13"/><rect x="8" y="10" width="${i?213:284}" height="9" rx="3" fill="${hue}"/><path d="M10 16h${i?208:280}" stroke="#fff" stroke-width="3"/><path d="M8 20h${i?213:284}l30 102H-22Z" fill="url(#fall)" opacity=".32"/></g>`).join('')}
  <text x="312" y="94" fill="${hue}" text-anchor="middle" font-size="36" font-weight="900" letter-spacing="-2">findr.</text>
  <g stroke-linecap="round" stroke="#afbbc6" stroke-width="5"><path d="M258 112v53m23-51v46m27-48v54m-8-54 8 11 8-11"/><path stroke="#ff794a" stroke-width="10" d="M258 143v22m23-51v22m21 28 6-20 6 20"/></g>
  <circle cx="352" cy="139" r="21" fill="none" stroke="#923628" stroke-width="13"/><circle cx="352" cy="139" r="21" fill="none" stroke="#f56c46" stroke-width="5"/>
  <rect x="49" y="123" width="156" height="88" rx="4" fill="url(#metal)" stroke="#08101b" stroke-width="4"/>
  <rect x="55" y="130" width="143" height="73" rx="3" fill="#151e28"/>
  <rect x="64" y="139" width="76" height="26" rx="3" fill="#a4efd9"/>
  <text x="69" y="156" font-size="11" font-weight="700" font-family="monospace" fill="#113735">SYSTEM OK</text>
  ${repeat(12,i=>`<rect x="${149+i%3*14}" y="${139+Math.floor(i/3)*14}" width="10" height="10" rx="2" fill="#98a6af"/>`)}
  ${repeat(6,i=>`<circle cx="${69+13*i}" cy="176" r="3.5" fill="${i?'#575d65':'#6affa2'}"/>`)}
  <path d="M66 190h73M66 195h73" stroke="#646a73" stroke-width="2"/>
  <path d="M367 194q23-4 16 10l-16 3M345 186h26v25h-26Z" fill="${hue}" stroke="#293441" stroke-width="4"/>
  ${kit?`<path d="M211 210l6-33h107l-2 33Z" fill="#101922" stroke="${kit.ink}" stroke-width="3"/><text x="269" y="198" font-size="11" font-weight="800" text-anchor="middle" fill="${kit.ink}">${kit.name}</text>`:''}
  <path d="M30 211h360v95H30Z" fill="#111923" stroke="#050b11" stroke-width="6"/>
  ${repeat(3,i=>`<rect x="40" y="${230+21*i}" width="138" height="18" rx="2" fill="#9f3932"/><rect x="75" y="${233+21*i}" width="68" height="4" fill="#e5d4bc"/>`)}
  <rect x="217" y="232" width="159" height="60" fill="url(#mesh)" stroke="#6d7c8c"/>
  <rect x="226" y="240" width="141" height="8" fill="url(#safety)"/>
  <text x="296" y="274" text-anchor="middle" fill="#c2cdd7" font-size="14" font-weight="800" letter-spacing="2">PANEL BENCH</text>
  <rect x="16" y="210" width="385" height="14" rx="2" fill="#885d37"/><rect x="16" y="210" width="385" height="5" fill="${hue}"/>
  ${machine(422,false)}${machine(565,true)}
  <path d="M0 349h720" stroke="${hue}" stroke-width="3" opacity=".55"/>
 </svg>`.replace(/(id="|url\(#)([a-z]+)/g,(_,prefix,name)=>prefix+id+'-'+name);
}

function equipment(slot,label,standard,{owned,equipped}){
 const options=owned.map(known).filter(item=>item?.slot===slot);
 const fitted=known(equipped[slot]);
 const optionsHtml=options.map(item=>`<option value="${item.id}" ${item===fitted?'selected':''}>${item.name}</option>`).join('');
 return `<div class="fw-row">
  <label><span>${label} · ${options.length} owned</span>
   <select data-fw-slot="${slot}" ${options.length?'':'disabled'} aria-label="${label}"><option value="">${standard}</option>${optionsHtml}</select>
  </label>
  <button data-shop-open="${slot}" type="button" aria-label="Shop for ${label.toLowerCase()}">Shop ↗</button>
  ${fitted?`<p>${fitted.description}</p>`:''}
 </div>`;
}

export function createWorkshop({app,active,balance,locker,purchase}){
 let pending=false;
 function refresh(message=''){
  const room=app.querySelector('.fw-room');
  if(!active()||!room)return;
  const state=locker(),light=known(state.equipped.room);
  room.style.setProperty('--fw-light',light?.ink??'#ffd575');
  room.querySelector('[data-fw-xp]').textContent=balance().toLocaleString('en-GB')+' XP';
  room.querySelector('[data-fw-view]').innerHTML=workshopScene(state);
  room.querySelector('[data-fw-outfit]').innerHTML=slots.map(row=>equipment(...row,state)).join('');
  room.querySelector('[data-fw-parked]').innerHTML=renderParkedCar({locker:state});
  room.querySelector('[data-fw-message]').textContent=message;
 }
 async function change(e){
  const field=e.target.closest('[data-fw-slot]');
  if(!field||pending||!active())return;
  const slot=field.dataset.fwSlot,id=field.value;
  pending=true;
  const room=field.closest('.fw-room');
  for(const control of room.querySelectorAll('button,select'))control.disabled=true;
  let message;
  try{
   await purchase(id?{type:'equip',id}:{type:'default',slot});
   message=id?known(id).name+' equipped.':'Factory setting restored.';
  }catch(error){message=error.message||'Could not apply this look.';}
  finally{
   pending=false;
   if(active()){
    refresh(message);
    if(room.isConnected){
     for(const button of room.querySelectorAll('button'))button.disabled=false;
     room.querySelector('[data-fw-slot="'+slot+'"]')?.focus({preventScroll:true});
    }
   }
  }
 }
 function draw(){
  if(!active())return;
  app.innerHTML=`<section class="fw-room" aria-labelledby="fw-title">
   <nav aria-label="Break Room navigation"><a href="${profile}">‹ Rank Profile</a><a href="${profile}/shop">XP Shop</a><a href="${profile}/garage">Motor Club</a></nav>
   <header><h1 id="fw-title">Break Room</h1><strong data-fw-xp></strong></header>
   <div class="fw-floor">
    <div>
     <div class="fw-window" data-fw-view></div>
     <div class="fw-links">
      <a href="#panel-lab">Panel Lab</a>
      <a href="${profile}/arcade">Classic Cabinet</a>
      <a href="${profile}/relay">Relay Works</a>
     </div>
     <button type="button" class="fw-break" data-shop-open="break"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="M3 9h14v6q0 5-5 5H8q-5 0-5-5ZM17 10q9 2 0 6M7 6Q5 4 7 2M12 6Q10 4 12 2"/></svg> Drinks &amp; snacks <span>›</span></button>
     <div data-fw-parked></div>
    </div>
    <section class="fw-locker" aria-labelledby="fw-kit"><h2 id="fw-kit">Your workshop</h2><p>Swap owned gear for free. Changes save as you go.</p>
     <div data-fw-outfit></div>
     <div data-fw-message role="status"></div>
    </section>
   </div>
  </section>`;
  app.querySelector('[data-fw-outfit]').addEventListener('change',change);
  refresh();
 }
 app.addEventListener('findr-locker-change',()=>refresh());
 return {draw};
}
