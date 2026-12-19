export const shelves=Object.freeze({theme:'App skins',finish:'Buttons',cabinet:'Cabinets',frame:'Rank frames',kit:'Desk perks'});
const inventory=[
 ['blueprint','theme','Blueprint OLED',450,'Ice-blue navigation and action highlights.','#91deff','#061522'],
 ['ember','theme','Ember Watch',550,'Warm copper-orange accents over near-black.','#ffae84','#20100e'],
 ['violet','theme','Night Callout',650,'Ultraviolet accents for the late shift.','#d6b6ff','#171026'],
 ['steel','finish','Polished Steel',250,'A silver bevel for main training and quiz buttons.','#e3eaf3','#27313d'],
 ['torch','finish','Torch Beam',350,'A slow glint across main training and quiz buttons.','#ffdc79','#302405'],
 ['glass','finish','Smoked Glass',350,'A crisp dark button with a blue edge.','#aef1ff','#0a2027'],
 ['workbench','cabinet','Workshop Steel',450,'Brushed graphite and a cool-blue arcade cabinet.','#b2e2fa','#141f29'],
 ['neon','cabinet','Neon Service Bay',650,'Purple trim on a black arcade cabinet.','#ddaaff','#1b102a'],
 ['brass','cabinet','Vintage Brass',600,'Antique brass and deep bronze around the reels.','#ffd68a','#26160c'],
 ['mint','frame','Mint Circuit',250,'An etched mint surround for your header rank patch.','#9de9ce','#0a201a'],
 ['ruby','frame','Ruby Enamel',350,'A deep red enamel surround for your rank patch.','#ffabb6','#2a1018'],
 ['pearl','frame','Pearl Alloy',400,'A bright neutral alloy surround for your rank patch.','#e5e7ff','#1c1e30'],
 ['shift','kit','Shift Card',300,'A copyable training snapshot on your Rank Profile.','#a5e1cb','#11251e'],
 ['bench','kit','Panel Bench',220,'Pin Emulators, Panel Lab and Menu maps to your profile.','#a9dbff','#102237'],
 ['revision','kit','Revision Desk',220,'Pin Quizzes, full papers and Training to your profile.','#ffe091','#2c210e'],
];
export const LOCKER_ITEMS=Object.freeze(Object.fromEntries(inventory.map(([id,slot,name,cost,description,ink,surface])=>[id,Object.freeze({id,slot,name,cost,description,ink,surface})])));
export function validLocker(value){
 if(value===undefined)return true;
 if(!value||typeof value!=='object'||!Array.isArray(value.owned)||value.owned.length>Object.keys(LOCKER_ITEMS).length||new Set(value.owned).size!==value.owned.length||!value.owned.every(id=>Object.hasOwn(LOCKER_ITEMS,id)))return false;
 const {equipped}=value;
 return !!equipped&&typeof equipped==='object'&&!Array.isArray(equipped)&&Object.entries(equipped).every(([slot,id])=>Object.hasOwn(shelves,slot)&&value.owned.includes(id)&&LOCKER_ITEMS[id]?.slot===slot);
}
export function readLocker(meta){
 return meta?.locker&&validLocker(meta.locker)?meta.locker:{owned:[],equipped:{}};
}
export function lockerChange(meta,{type,id,slot},balance){
 const locker=readLocker(meta),item=Object.hasOwn(LOCKER_ITEMS,id)?LOCKER_ITEMS[id]:null;
 if(type==='buy'){
  if(!item)throw Error('This item is not available.');
  if(locker.owned.includes(id))throw Error('Already owned. No XP was spent.');
  if(balance<item.cost)throw Error('Not enough spendable XP. Nothing was spent.');
  return {cost:item.cost,locker:{owned:[...locker.owned,id],equipped:{...locker.equipped,[item.slot]:id}}};
 }
 const equipped={...locker.equipped};
 if(type==='equip'&&item&&locker.owned.includes(id))equipped[item.slot]=id;
 else if(type==='default'&&Object.hasOwn(shelves,slot))delete equipped[slot];
 else throw Error('This item is not available in your locker.');
 return {cost:0,locker:{owned:locker.owned,equipped}};
}
export function applyLocker(meta,root=document.documentElement){
 const {equipped}=readLocker(meta);
 for(const slot of Object.keys(shelves)){
  const attr='data-locker-'+slot,id=equipped[slot];
  if(id)root.setAttribute(attr,id);
  else root.removeAttribute(attr);
 }
}
export function renderDeskKit(meta,{rank,level,cleared,total}){
 const id=readLocker(meta).equipped.kit;
 if(id==='shift')return `<div class="locker-desk"><b>Shift card</b><span>Rank ${rank+1} · Lv ${level} · ${cleared}/${total} training lessons</span><button type="button" data-shop-copy>Copy shift card</button><small data-locker-desk-status role="status"></small></div>`;
 if(id==='bench')return '<div class="locker-desk"><b>Panel Bench</b><a href="#emulator">Emulators</a><a href="#panel-lab">Panel Lab</a><a href="#menus">Menu maps</a></div>';
 if(id==='revision')return '<div class="locker-desk"><b>Revision Desk</b><a href="#quizzes">Quizzes</a><a href="#fess-papers">Full papers</a><a href="#training">Training</a></div>';
 return '';
}
