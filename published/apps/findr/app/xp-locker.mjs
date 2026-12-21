import {EXPANDED_ITEMS} from './xp-expanded-catalog.mjs?findr_release=foundry-glasshouse';
import {VEHICLE_WRAPS} from './xp-wraps.mjs?findr_release=marshwick-wraps';
import {CASE_SKINS} from './xp-cases.mjs?findr_release=metal-finishes';
import {CARGO_ITEMS} from './xp-cargo.mjs?findr_release=range-and-road';
import {RANGE_ITEMS} from './xp-range.mjs?findr_release=range-and-road';
import {GARAGE_ITEMS,renderGarageArt} from './xp-town-drive.mjs?findr_release=relay-works';
import {STUDIO_ITEMS} from './xp-studio-catalog.mjs?findr_release=studio-500';
import {AMBIENT_ITEMS} from './xp-ambient-styles.mjs?findr_release=studio-500';
export const shelves=Object.freeze({
 theme:'App skins',texture:'Backgrounds',nav:'Navigation',finish:'Buttons',cabinet:'Cabinets',room:'Workshop lighting',
 banner:'Animated banners',frame:'Rank frames',meter:'Progress bars',badge:'Badge cases',kit:'Desk perks',label:'Title plates',ambient:'Animated backgrounds',garage:'Garage',range:'Target Range',cargo:'Cargo',casepaint:'Projector skins',caseblade:'Blade finishes'
});
const inventory=[
 ['cabinet-sunrise','cabinet','Sunrise · Copper bus',160,'Copper rails and concentric sunrise engraving on both arcade machines.','#ffc08c','#542011','dawn-rails'],
 ['room-sunrise','room','Sunrise · Early shift',120,'Warm work lamps and sunrise light across the panel bench.','#ff8a52','#54271f'],
 ['cabinet-blizzard','cabinet','Blizzard · Frost line',230,'A polar glass fascia, cut crystal grain and bright cyan trim for both machines.','#91f4ff','#0b3b55','frost-cut'],
 ['room-blizzard','room','Blizzard · Cold store',180,'Icy blue workshop lighting with frost on the windows.','#80e2ff','#16354a'],
 ['cabinet-blackout','cabinet','Blackout · Oscillator',300,'Violet oscillations, scan lines and a pulse of light on both machines.','#d8abff','#32164f','oscillator'],
 ['room-blackout','room','Blackout · Night shift',240,'Purple night lights over a dark workshop.','#b394ff','#211a3d'],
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
 ["signal-mint","theme","Signal Mint",450,"Luminous mint on ink-green navigation.","#a4f7d0","#071d16","circuit"],
 ["cold-start","theme","Cold Start",420,"Silver-blue controls in a slate chassis.","#cadcf4","#101923","brushed"],
 ["fuse-box","theme","Fuse Box",470,"Porcelain and honey tones with a dark brown shell.","#ffdcaa","#24180c","grain"],
 ["lavender-relay","theme","Lavender Relay",475,"A pale lilac accent with a plum-black base.","#e7c8ff","#211226","bevel"],
 ["rose-fault","theme","Rose Fault",510,"Soft rose accents without altering any fault states.","#ffc3d2","#28141a","woven"],
 ["acid-label","theme","Acid Label",540,"Chartreuse controls over smoked olive.","#e0f9a8","#18200c","hazard"],
 ["tidal-loop","theme","Tidal Loop",570,"Aqua navigation against deep petrol blue.","#98f4f4","#08202a","waves"],
 ["ice-copper","theme","Ice Copper",600,"Pale copper against cold black-blue glass.","#ffd0aa","#111d2a","aurora"],
 ["chalk-dust","theme","Chalk Dust",325,"A muted ivory palette with a fine chalk grain.","#f2eddb","#1d1c18","grain"],
 ["diamond-cut","finish","Diamond Cut",540,"Cross-cut facets on bright platinum buttons.","#e4f3ff","#233843","lattice"],
 ["pink-chrome","finish","Pink Chrome",460,"A hot-pink reflected stripe over steel edges.","#ffd8ef","#50263b","bevel"],
 ["knurled","finish","Knurled Grip",320,"Dark diamond knurl and a crisp machined rim.","#eee1c6","#2b231a","knurl"],
 ["green-phosphor","finish","Green Phosphor",290,"A green phosphor face with tiny instrument scanlines.","#b9fb9f","#142818","scan"],
 ["ceramic","finish","Porcelain Cap",390,"Raised ivory ceramic with a scored top edge.","#fff0d7","#3c332c","brushed"],
 ["foil-prism","finish","Prism Foil",620,"A static rainbow reflection under a glassy lip.","#eef5ff","#20254e","prism"],
 ["carbon-grip","finish","Carbon Grip",470,"Woven carbon face on deep slate.","#e5edf7","#202933","woven"],
 ["hard-gold","finish","Gold Bullion",650,"Sharp bevel, bright face and an engraved gold edge.","#ffe4a2","#38220d","bevel"],
 ["frosted","finish","Frosted Key",420,"A matte translucent ice face with powdered grain.","#d9f4ff","#20404c","grain"],
 ["all-night","cabinet","All-Night Callout",710,"Cold neon edge and a dark rack-mount grille.","#a2dcff","#142339","rack"],
 ["copper-bus","cabinet","Copper Busbar",780,"Copper rails beyond the original reel window.","#ffc997","#392012","circuit"],
 ["matrix-cab","cabinet","Matrix Cabinet",640,"A green terminal glow on a perforated case.","#adf6b4","#1b3421","dots"],
 ["ceremony","cabinet","Ceremony Black",840,"A purple and ivory cabinet with a fan-etched case.","#efd4ff","#331a3f","rays"],
 ["storm-rail","cabinet","Storm Rail",625,"Silver rails and dark diagonal bracing.","#e0eaff","#273039","rib"],
 ["firebox","cabinet","Firebox Enamel",690,"Deep red cabinet paint with dark enamel ribs.","#ffb9ab","#381716","rib"],
 ["art-deco","cabinet","Midnight Deco",900,"Ivory corners and a dark gold fan motif.","#ffe3a2","#3c2d12","rays"],
 ["deep-water","cabinet","Deep Water",760,"A blue-green wave pattern over a petrol sheen.","#9ef5ef","#14343b","waves"],
 ["galaxy-cab","cabinet","Quasar Shell",950,"Fine stars over a violet cabinet with bright rails.","#e4d6ff","#2c1c4b","stars"],
 ["stamped-copper","frame","Stamped Copper",380,"A squared-off copper lip and a brushed face.","#ffccaa","#392019","brushed"],
 ["etched-glass","frame","Etched Glass",390,"A slim, soft ice border around the rank patch.","#cbf7ff","#122a37","grid"],
 ["event-gold","frame","Event Log Gold",510,"A gold instrument edge with faint scanlines.","#ffe0aa","#33260f","scan"],
 ["prism-bezel","frame","Prism Bezel",740,"A subtle spectrum under a bevelled frame.","#ebdeff","#24204a","prism"],
 ["pink-enamel","frame","Pink Enamel",385,"A rounded rose enamel frame with a glass lip.","#ffc7e4","#3e1932","bevel"],
 ["phosphor-frame","frame","Phosphor Bezel",460,"Triple green lines and a squared terminal edge.","#beffb6","#1a3121","circuit"],
 ["vault","frame","The Vault",490,"Dark steel with a thick inset graphite groove.","#d8e5ef","#26333a","knurl"],
 ["sapphire-facets","frame","Sapphire Facets",620,"An ice-blue lattice inside a polished border.","#bbd8ff","#192e4a","lattice"],
 ["wire-marker","frame","Wire Marker",300,"A warm ivory engraved look with a diagonal edge.","#f3edda","#312d22","rib"],
 ["quick-callout","kit","Callout Dock",320,"Pins Fault Finder, Manuals and Emulators to your profile.","#ffcf9b","#251b12","rib"],
 ["paper-trail","kit","Paper Trail",380,"Pins Quizzes, Quick mocks and Full papers to your profile.","#fde9aa","#251f10","grid"],
 ["panel-index","kit","Panel Index",260,"Pins Emulators, Menu maps and Manuals to your profile.","#aedcff","#12253b","dots"],
 ["skills-mix","kit","Skills Mix",340,"Pins Training, Surprise Me and Panel Lab to your profile.","#afefca","#10261d","circuit"],
 ["tool-dock","kit","Field Kit Dock",280,"Pins Fault Finder, Downloads and Menu maps to your profile.","#ded8ff","#211a3a","knurl"],
 ["shift-note","kit","Handover Note",480,"Copies a plain-text learning record with a field for your next practice goal.","#caffee","#102820","grain"],
 ["pulse-trace","banner","Loop Trace",950,"A soft green trace sweeps over a gridded profile header.","#b1ffd7","#0e3327","circuit","sweep"],
 ["aurora-banner","banner","Night Shift Aurora",1150,"Slow violet light drifts behind your profile title.","#e2ceff","#271649","aurora","drift"],
 ["ember-banner","banner","Ember Drift",990,"Dim ember dots drift across a deep copper backplate.","#ffd0ae","#421e10","dots","drift"],
 ["sonar-banner","banner","Sonar Sweep",1090,"A soft teal scan crosses a still radar grid.","#a6faff","#0a3440","radar","orbit"],
 ["cloud-banner","banner","Overcast Callout",780,"Low-contrast slate waves roll behind the header.","#e6f2ff","#192735","waves","drift"],
 ["prism-banner","banner","Prism Relay",1350,"A spectral film slowly slides over a blackened prism.","#efeaff","#292350","prism","sweep"],
 ["star-banner","banner","After Hours",990,"Slow pinprick light over a star-speckled night plate.","#d8d9ff","#1d2150","stars","breathe"],
 ["laser-banner","banner","Fibre Scan",980,"A fine pale-blue reflection scans a ribbed case.","#c9ebff","#113044","scan","sweep"],
 ["deco-banner","banner","Showroom Brass",1050,"Gentle brass light turns over engraved deco rays.","#ffe6ae","#463515","rays","orbit"],
 ["glow-banner","banner","Clean Room",850,"A restrained white glow breathes behind brushed steel.","#eaf4f8","#222f40","brushed","breathe"],
 ["voltage-banner","banner","Low Voltage",925,"A warm gradient rolls behind diagonal cable stripes.","#fbe8a8","#3b3012","hazard","drift"],
 ["grid-banner","banner","Survey at Dusk",1050,"Muted blue light crosses a fine survey grid.","#bae4ff","#152e53","grid","sweep"],
 ["survey-grid","texture","Survey Grid",220,"Faint square drafting lines in the page background.","#a8d8ff","#12223d","grid"],
 ["rack-perf","texture","Rack Perforation",250,"Small staggered ventilation dots on black.","#c4d4de","#18222c","dots"],
 ["night-radar","texture","Radar Paper",345,"Quiet concentric rings behind the app content.","#afede4","#1a3933","radar"],
 ["soft-grain","texture","Soft Grain",165,"A low-contrast grain without gridlines or motion.","#ecdfc9","#302820","grain"],
 ["carbon-weave","texture","Carbon Weave",300,"Wide diagonal fibres with a crosswoven highlight.","#d4dce5","#26303d","woven"],
 ["floor-lines","texture","Floorplan Hatch",215,"Diagonal drawing hatch like a survey plan margin.","#b8d9ff","#233047","rib"],
 ["circuit-board","texture","Circuit Board",350,"Overlaid trace lines with small connection points.","#b3f2c8","#173425","circuit"],
 ["terminal-lines","texture","Terminal Lines",245,"Subtle scanlines with no movement.","#bedbcb","#1f2825","scan"],
 ["planetary","texture","Dark Sky",330,"Tiny scattered stars without flashes.","#ddd9ff","#232347","stars"],
 ["tidelines","texture","Tidelines",305,"Layered wave contours over a near-black petrol base.","#bceeea","#183b3c","waves"],
 ["oxide-brush","texture","Oxide Brush",270,"Fine brushed metal with a cool grey cast.","#dbe4f0","#242835","brushed"],
 ["lattice-paper","texture","Lattice Paper",290,"Diagonal diamonds drawn with fine graphite lines.","#efe3d2","#352b25","lattice"],
 ["underline-nav","nav","Survey Underline",180,"A fine blue underline on the current nav tab.","#ace3ff","#183248","underline"],
 ["rail-nav","nav","Copper Rail",225,"An inset copper rail for the active nav tab.","#ffd0a8","#382716","rail"],
 ["double-nav","nav","Double Mark",280,"Twin pale marks and a recessed active tab.","#d6eaff","#222e49","double"],
 ["lozenge-nav","nav","Relay Lozenge",300,"A bright pill wrapped around the active label.","#b5f3d4","#173626","pill"],
 ["tab-nav","nav","Ticket Tab",270,"A square, pale ticket-style active tab.","#f7e6ae","#3b3119","tab"],
 ["outline-nav","nav","Control Outline",230,"A clean rounded purple outline around the current page.","#e4c4ff","#2d193f","outline"],
 ["left-nav","nav","Side Contact",250,"A square active tab with a bright red edge on the left.","#ffb9c5","#361a25","left"],
 ["dot-nav","nav","Status Dot",210,"A bright mint position dot under the current label.","#b1fff0","#153936","dot"],
 ["stack-nav","nav","Stacked Rail",320,"A greater depth effect with two inset gold rails.","#ffe4a5","#4a3516","stack"],
 ["visor-nav","nav","Visor",350,"A polished icy fill with a glass highlight.","#d9f2ff","#1c3247","visor"],
 ["ghost-nav","nav","Ghost Tab",175,"A minimal grey outline and no bright fill.","#e4e5eb","#28272e","ghost"],
 ["chevron-nav","nav","Cable Chevron",345,"A pair of subtle luminous chevrons around the active label.","#e7dcff","#2d2449","chevron"],
 ["fuse-meter","meter","Fuse Strip",220,"Gold segments across your rank progress bar.","#ffdd80","#3d2d12","segments"],
 ["aqua-meter","meter","Flow Tube",290,"A teal wave-pattern fill with a smooth outline.","#93fbe9","#153432","waves"],
 ["dot-meter","meter","Signal Dots",245,"A dotted instrument-style progress fill.","#c7f4ff","#223342","dots"],
 ["rack-meter","meter","Rack Ladder",280,"A graphite track with silver conductors showing progress.","#e3edf9","#29303e","rack"],
 ["prism-meter","meter","Prism Track",420,"A subtle multi-colour fill, with the same exact progress value.","#e9dcff","#2c254a","prism"],
 ["loop-meter","meter","Loop Lines",260,"A mint diagonal progress hatch over a dark track.","#b4f4cb","#1c382a","rib"],
 ["rose-meter","meter","Rose Quartz",305,"A fine grain over a warm rose progress fill.","#ffd4e0","#38242f","grain"],
 ["clean-meter","meter","Clean Alloy",195,"A straight silver progress line with a squared edge.","#edf4fd","#2a3542","solid"],
 ["terminal-meter","meter","Terminal Bar",255,"Pale green scanlines inside the filled portion.","#c9ffc1","#233720","scan"],
 ["sunrise-meter","meter","Sunrise Rail",360,"A warm split gradient over a dark-bronze track.","#ffe4af","#3f2a17","bevel"],
 ["specimen","badge","Specimen Tray",500,"A scientific grid behind earned course badges.","#c0eaff","#172e3d","grid"],
 ["vault-tray","badge","Vault Tray",550,"Heavy bevels and a dark grille behind earned patches.","#d3deed","#2a3039","rack"],
 ["velvet-case","badge","Velvet Case",590,"Rose edges and soft grain like a presentation case.","#ffcee0","#3f1c33","grain"],
 ["nickel-rack","badge","Nickel Rack",530,"Silver rails on a brushed dark steel backing.","#dde7ff","#253145","brushed"],
 ["inventory-plate","badge","Inventory Plate",430,"A squared ivory edge and stamped inventory lines.","#ffe8b8","#413618","scan"],
 ["fibre-shelf","badge","Fibre Shelf",620,"A purple slit weave around visiting panel badges.","#e6caff","#34274c","woven"],
 ["wave-case","badge","Hydro Case",560,"A green-blue wave case with a restrained glossy lip.","#adfcf1","#17383a","waves"],
 ["survey-file","badge","Survey File",480,"Lattice-backed badges with a crisp squared blue edge.","#c9e2ff","#20314e","lattice"],
 ["brass-tray","badge","Collector Brass",680,"Gold art-deco backing for badges you’ve actually earned.","#ffe3a9","#493619","rays"],
 ["front-desk","badge","Front Desk",445,"An ivory lozenge border over textured graphite.","#efe8df","#353232","knurl"],
];
export const LOCKER_ITEMS=Object.freeze(Object.fromEntries([...inventory.map(([id,slot,name,cost,description,ink,surface,pattern,motion])=>Object.freeze({id,slot,name,cost,description,ink,surface,pattern,motion})),...STUDIO_ITEMS,...AMBIENT_ITEMS,...GARAGE_ITEMS,...RANGE_ITEMS,...CARGO_ITEMS,...CASE_SKINS,...EXPANDED_ITEMS].map(item=>[item.id,item])));
// Saved identity is independent of this release’s catalogue. Unfamiliar
// IDs are retained for newer clients, not treated as usable inventory.
const legalSavedId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9._:-]{0,159}$/.test(id)&&!['constructor','prototype'].includes(id);
const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
const maxSavedItems=20000;
export function validLocker(value){
 if(value===undefined)return true;
 if(!record(value)||!Array.isArray(value.owned)||value.owned.length>maxSavedItems||!value.owned.every(legalSavedId))return false;
 const owned=new Set(value.owned);
 if(owned.size!==value.owned.length)return false;
 const {equipped,wraps}=value;
 if(wraps!==undefined&&(!record(wraps)||Object.keys(wraps).length>maxSavedItems||!Object.entries(wraps).every(([car,id])=>
  owned.has(car)&&legalSavedId(id)&&id!=='factory'&&(!Object.hasOwn(LOCKER_ITEMS,car)||LOCKER_ITEMS[car].slot==='garage'))))return false;
 return !!record(equipped)&&Object.keys(equipped).length<=100&&Object.entries(equipped).every(([slot,id])=>
  legalSavedId(slot)&&owned.has(id)&&(!Object.hasOwn(LOCKER_ITEMS,id)||LOCKER_ITEMS[id].slot===slot));
}
export function readLocker(meta){
 return meta?.locker&&validLocker(meta.locker)?meta.locker:{owned:[],equipped:{}};
}
export function lockerChange(meta,{type,id,slot,wrap},balance){
 const locker=readLocker(meta),item=Object.hasOwn(LOCKER_ITEMS,id)?LOCKER_ITEMS[id]:null;
 if(type==='wrap'){
  if(item?.slot!=='garage'||!locker.owned.includes(id)||!Object.hasOwn(VEHICLE_WRAPS,wrap))throw Error('This wrap isn’t available on this car.');
  const wraps={...locker.wraps};
  if(wrap==='factory')delete wraps[id];else wraps[id]=wrap;
  return {cost:0,locker:{...locker,wraps}};
 }
 if(type==='buy'){
  if(!item||item.slot==='casepaint'||item.slot==='caseblade')throw Error('This item is unlocked through cases.');
  if(locker.owned.includes(id))throw Error('Already owned. No XP was spent.');
  if(balance<item.cost)throw Error('Not enough spendable XP. Nothing was spent.');
  return {cost:item.cost,locker:{...locker,owned:[...locker.owned,id],equipped:{...locker.equipped,[item.slot]:id}}};
 }
 const equipped={...locker.equipped};
 if(type==='equip'&&item&&locker.owned.includes(id))equipped[item.slot]=id;
 else if(type==='default'&&Object.hasOwn(shelves,slot))delete equipped[slot];
 else throw Error('This item is not available in your locker.');
 return {cost:0,locker:{...locker,equipped}};
}
const geometry={
 'dawn-rails':(a,b)=>`linear-gradient(90deg,${a} 0 2px,transparent 2px 5px,${b} 5px 7px,transparent 7px calc(100% - 7px),${b} calc(100% - 7px) calc(100% - 5px),transparent calc(100% - 5px) calc(100% - 2px),${a} calc(100% - 2px)),repeating-radial-gradient(circle at 50% 0,transparent 0 11px,${a} 12px,${b} 13px,transparent 14px 19px)`,
 'frost-cut':(a,b)=>`linear-gradient(132deg,transparent 20%,${a} 23%,transparent 40%,${b} 67%,transparent 68%),conic-gradient(from 35deg at 70% 55%,${b},transparent 30%,${a} 31%,transparent 51%,${b} 52%,transparent 72%,${a} 73%,transparent) 0 0 / 40px 32px`,
 'oscillator':(a,b)=>`repeating-linear-gradient(0deg,${b} 0 1px,transparent 1px 4px),repeating-radial-gradient(ellipse at 50% 40%,transparent 0 8px,${a} 9px,transparent 10px 16px) 0 0 / 82px 40px`,
 "seed-fans":(a,b)=>`radial-gradient(ellipse at 50% 110%,transparent 31%,${a} 33% 37%,transparent 39% 54%,${b} 56% 60%,transparent 62%) 0 0 / 36px 20px,radial-gradient(ellipse at 50% 110%,transparent 33%,${b} 35% 38%,transparent 40%) 18px 10px / 36px 20px`,
 "folded-leaves":(a,b)=>`repeating-linear-gradient(140deg,transparent 0 6px,${a} 6px 7px,transparent 7px 15px),repeating-linear-gradient(40deg,transparent 0 6px,${b} 6px 7px,transparent 7px 15px),linear-gradient(90deg,transparent 49%,${b} 50% 51%,transparent 52%)`,
 "fern-tab":(a,b)=>`radial-gradient(ellipse at 22% 20%,${a} 0 13%,transparent 15%) 0 0 / 22px 12px,radial-gradient(ellipse at 72% 79%,${b} 0 15%,transparent 17%) 6px 0 / 22px 12px,repeating-linear-gradient(90deg,transparent 0 11px,${b} 11px 12px,transparent 12px 22px)`,
 "cracked-clay":(a,b)=>`repeating-conic-gradient(from 17deg at 70% 65%,${b} 0 2deg,transparent 2deg 56deg,${a} 56deg 58deg,transparent 58deg 120deg) 0 0 / 31px 23px,linear-gradient(130deg,transparent 15%,${b} 60%,transparent 85%)`,
 "pollen-trail":(a,b)=>`radial-gradient(circle at 22% 27%,${a} 0 3%,transparent 4%) 0 0 / 61px 31px,radial-gradient(circle at 56% 68%,${b} 0 5%,transparent 6%) 6px 7px / 51px 40px,radial-gradient(ellipse at 10% 90%,${b},transparent 65%)`,
 "trellis-shelf":(a,b)=>`repeating-linear-gradient(64deg,transparent 0 15px,${a} 15px 17px,transparent 17px 22px),repeating-linear-gradient(116deg,transparent 0 15px,${b} 15px 18px,transparent 18px 26px),radial-gradient(ellipse at bottom,${b},transparent 82%)`,
 "peened-satin":(a,b)=>`radial-gradient(ellipse at 15% 20%, ${a} 0 9%, transparent 10%) 0 0 / 19px 13px,radial-gradient(ellipse at 64% 80%, ${b} 0 9%, transparent 10%) 0 0 / 19px 13px,radial-gradient(ellipse at 72% 24%, ${a} 0 8%, transparent 9%) 2px 3px / 21px 17px`,
 "dual-file":(a,b)=>`repeating-linear-gradient(36deg,transparent 0 5px,${a} 5px 7px,transparent 7px 11px),repeating-linear-gradient(-51deg,transparent 0 8px,${b} 8px 10px,transparent 10px 15px)`,
 "relay-coils":(a,b)=>`radial-gradient(ellipse at 48% 68%,transparent 0 28%,${a} 29% 36%,transparent 37%) 0 0 / 16px 13px,radial-gradient(ellipse at 48% 30%,transparent 0 24%,${b} 25% 30%,transparent 31%) 8px 0 / 16px 13px`,
 "brazed-inlays":(a,b)=>`repeating-linear-gradient(114deg,transparent 0 16px,${a} 16px 18px,transparent 18px 30px),repeating-linear-gradient(24deg,transparent 0 20px,${b} 20px 22px,transparent 22px 37px)`,
 "enamel-ribs":(a,b)=>`repeating-linear-gradient(7deg,transparent 0 11px,${b} 11px 13px,transparent 13px 21px,${a} 21px 22px,transparent 22px 31px),linear-gradient(165deg,transparent 13%,${b} 36%,transparent 58%)`,
 "lathe-track":(a,b)=>`repeating-linear-gradient(90deg,${a} 0 1px,transparent 1px 8px,${b} 8px 9px,transparent 9px 18px),linear-gradient(0deg,${b} 0 17%,transparent 17% 82%,${a} 82% 89%,transparent 89%)`,
 "jig-pins":(a,b)=>`radial-gradient(circle at 50% 50%,${a} 0 10%,transparent 11% 22%,${b} 23% 26%,transparent 27%) 0 0 / 29px 21px,radial-gradient(circle at 50% 50%,${b} 0 12%,transparent 13%) 13px 10px / 29px 21px`,
 "mill-swarf":(a,b)=>`radial-gradient(ellipse at 22% 24%,transparent 0 15%,${a} 16% 19%,transparent 20%) 0 0 / 63px 37px,radial-gradient(ellipse at 78% 67%,transparent 0 17%,${b} 18% 20%,transparent 21%) 4px 2px / 45px 42px`,
 "draft-cross":(a,b)=>`linear-gradient(90deg,transparent 49%,${a} 49% 51%,transparent 51%) 0 0/19px 19px,linear-gradient(0deg,transparent 49%,${b} 49% 51%,transparent 51%) 0 0/19px 19px`,
 "riveted-tiles":(a,b)=>`radial-gradient(circle,${a} 0 1px,transparent 2px) 2px 3px/26px 16px,linear-gradient(90deg,${b} 2px,transparent 2px) 0 0/26px 8px,linear-gradient(90deg,${b} 2px,transparent 2px) 13px 8px/26px 16px`,
 "film-perf":(a,b)=>`radial-gradient(ellipse,${a} 28%,${b} 32% 47%,transparent 48%) 0 0/12px 6px,repeating-linear-gradient(0deg,transparent 0 4px,${b} 4px 6px,transparent 6px 12px)`,
 "parcel-chevron":(a,b)=>`conic-gradient(from 45deg at 50% 30%,transparent 0 25%,${b} 26% 49%,transparent 50% 75%,${a} 76% 99%,transparent) 0 0/23px 21px`,
 "overlap-arches":(a,b)=>`repeating-radial-gradient(ellipse at 50% 100%,transparent 0 9px,${a} 10px 11px,transparent 12px 17px) 0 0/48px 32px,repeating-radial-gradient(ellipse at 50% 100%,transparent 0 9px,${b} 10px 11px,transparent 12px 17px) 24px 16px/48px 32px`,
 "roof-shingles":(a,b)=>`conic-gradient(from 0deg at 50% 75%,${b} 0 8%,transparent 9% 41%,${a} 42% 50%,transparent 51% 100%) 0 0/38px 26px,conic-gradient(from 180deg at 50% 30%,${a} 0 8%,transparent 9% 42%,${b} 43% 50%,transparent 51% 100%) 19px 13px/38px 26px`,
 "vent-slots":(a,b)=>`radial-gradient(ellipse at 50% 50%,${a} 0 2px,transparent 2.5px) 0 0/30px 8px,linear-gradient(0deg,transparent 35%,${b} 35% 55%,transparent 56%) 0 0/30px 8px`,
 "hinge-diagrams":(a,b)=>`radial-gradient(circle at 0 100%,transparent 0 10px,${b} 11px 12px,transparent 13px) 0 0/24px 24px,radial-gradient(circle,${a} 0 1.5px,transparent 2px) 0 0/24px 24px`,
 "flow-diverter":(a,b)=>`repeating-linear-gradient(50deg,transparent 0 5px,${a} 5px 7px,transparent 7px 13px),repeating-linear-gradient(130deg,transparent 0 6px,${b} 6px 8px,transparent 8px 13px)`,
 "orbit-filament":(a,b)=>`repeating-conic-gradient(from 25deg at 88% 65%,transparent 0deg 13deg,${b} 14deg 16deg,${a} 17deg 18deg,transparent 19deg 29deg)`,
 "studio-filament":(a,b)=>`repeating-linear-gradient(77deg,transparent 0 15px,${b} 16px 17px,transparent 18px 33px),radial-gradient(ellipse at 30% 30%,${a},transparent 48%)`,
 "galvanised-plate":(a,b)=>`conic-gradient(from 18deg at 30% 70%,${a},transparent 18%,${b} 26%,transparent 49%,${a} 66%,${b} 73%,transparent 92%) 2px 4px/26px 29px`,
 leopard:(a,b,c='')=>{
  // Non-uniform split rosettes, not a polka-dot approximation.
  const art=`<svg xmlns="http://www.w3.org/2000/svg" width="118" height="88" viewBox="0 0 118 88">
   <g fill="${b}"><path d="M13 14q7-8 14-2l2 7-7 7-11-5zM51 9l8-5 12 4 1 8-7 4-12-3zM78 31l10-8 11 6 2 11-8 5-14-4zM29 50l7-8 10 1 5 7-4 10-10 1zM64 59l7-5 10 3 5 9-7 10-14-4zM97 73l8-7 11 1v12l-6 5-9-4zM6 74l7-7 9 4 3 8-9 6-11-4z"/></g>
   <g fill="none" stroke="${a}" stroke-linecap="round" stroke-width="3.3">
    <path d="M10 18q-2-9 8-10l7 2m5 5 1 6-8 7-8-2M51 8q6-8 17-4m5 3 1 8-8 6-9-2M79 32l6-7 10 1m6 5 1 8-8 7-11-3M28 53q1-13 13-12m6 4 5 6-4 9-8 3M63 63l4-7 9-3m6 6 5 5-4 9-9 4M98 73l6-7 9-1m3 4v11l-8 6-8-4M5 76l6-8 8 1m5 5 1 8-9 5-5-2"/>
   </g><g fill="${c||a}"><circle cx="3" cy="37" r="2"/><circle cx="34" cy="30" r="2.1"/><circle cx="60" cy="38" r="2.1"/><circle cx="106" cy="21" r="2"/><circle cx="91" cy="55" r="2.5"/><circle cx="42" cy="79" r="2.4"/><circle cx="110" cy="52" r="1.5"/></g></svg>`;
  return `url(data:image/svg+xml,${encodeURIComponent(art).replace(/'/g,'%27')}) 0 0/118px 88px`;
 },
 labels:(a,b)=>`repeating-linear-gradient(0deg,transparent 0 11px,${a} 11px 12px,transparent 12px 24px),repeating-linear-gradient(90deg,${b} 0 2px,transparent 2px 32px)`,
 terminal:(a,b)=>`repeating-linear-gradient(0deg,transparent 0 3px,${b} 3px 4px),repeating-linear-gradient(90deg,transparent 0 10px,${a} 10px 17px,transparent 17px 37px)`,
 barcode:(a,b)=>`repeating-linear-gradient(90deg,${a} 0 1px,transparent 1px 4px,${b} 4px 7px,transparent 7px 12px,${a} 12px 14px,transparent 14px 21px)`,
 hex:(a,b)=>`linear-gradient(30deg,${b} 12%,transparent 13% 86%,${a} 87%) 0 0/17px 29px,linear-gradient(150deg,${a} 12%,transparent 13% 86%,${b} 87%) 8px 14px/17px 29px,linear-gradient(90deg,transparent 40%,${b} 42% 54%,transparent 55%) 0 0/17px 29px`,
 horizon:(a,b)=>`linear-gradient(180deg,transparent 10%,${a} 44%,${b} 52%,transparent 53% 80%,${a} 88%,transparent)`,
 rain:(a,b)=>`repeating-linear-gradient(114deg,transparent 0 6px,${b} 6px 7px,transparent 7px 14px,${a} 14px 15px,transparent 15px 26px),radial-gradient(ellipse at 70% 0%,${a},transparent 65%)`,
 contour:(a,b)=>`repeating-radial-gradient(ellipse at 18% 116%,${b} 0 1px,transparent 1px 7px,${a} 7px 8px,transparent 8px 15px),radial-gradient(ellipse at 95% 12%,${a},transparent 61%)`,
 marble:(a,b)=>`repeating-linear-gradient(24deg,transparent 0 6px,${b} 7px 9px,transparent 10px 33px,${a} 34px 36px,transparent 37px 46px),repeating-radial-gradient(ellipse at 11% 131%,transparent 0 13px,${b} 14px,${a} 15px,transparent 19px 27px)`,
 terrazzo:(a,b)=>`radial-gradient(ellipse,${a} 0 1.6px,transparent 2.5px) 0 3px/23px 21px,radial-gradient(ellipse,${a} 0 .8px,transparent 1.8px) 2px 5px/14px 19px,radial-gradient(circle,${b} 0 2.7px,transparent 3.3px) 10px 1px/29px 27px`,
 screws:(a,b)=>`radial-gradient(circle at 4px 4px,transparent 0 2px,${a} 2.5px 3.5px,transparent 4px) 2px 2px/21px 21px,linear-gradient(40deg,transparent 0 4px,${b} 4px 5px,transparent 5px) 2px 2px/21px 21px`,
 matrix:(a,b)=>`radial-gradient(circle,${a} 0 1px,${b} 1px 1.4px,transparent 2px) 0 0/7px 7px`,
 checker:(a,b)=>`conic-gradient(from 45deg,${a},transparent 15%,${b} 18% 38%,transparent 40% 67%,${a} 69%,transparent 74% 97%,${a}) 0 0/17px 17px`,
 ticks:(a,b)=>`repeating-linear-gradient(90deg,transparent 0 8px,${a} 8px 9px,transparent 9px 13px,${b} 13px 14px,transparent 14px 20px) 0 0/20px 100%,linear-gradient(0deg,${a} 1px,transparent 2px)`,
 lightning:(a,b)=>`repeating-linear-gradient(122deg,transparent 0 16px,${a} 17px 19px,transparent 20px 41px),repeating-linear-gradient(55deg,${b} 0 1px,transparent 2px 26px),linear-gradient(105deg,${b},transparent)`,

 circuit:(a,b)=>`radial-gradient(circle at 4px 4px,${a} 1px,transparent 2px) 0 0/24px 24px,repeating-linear-gradient(90deg,transparent 0 15px,${b} 15px 16px,transparent 16px 24px),repeating-linear-gradient(0deg,transparent 0 7px,${b} 7px 8px,transparent 8px 24px)`,
 grid:(a,b)=>`linear-gradient(90deg,${b} 1px,transparent 1px) 0 0/14px 14px,linear-gradient(${b} 1px,transparent 1px) 0 0/14px 14px`,
 brushed:(a,b)=>`repeating-linear-gradient(3deg,${b} 0 1px,transparent 1px 3px,${a} 3px 3.5px,transparent 3.5px 9px)`,
 grain:(a,b)=>`radial-gradient(circle,${a} 0 .45px,transparent 1px) 0 0/5px 7px,radial-gradient(circle,${b} 0 .5px,transparent 1px) 2px 1px/7px 5px`,
 bevel:(a,b)=>`linear-gradient(120deg,${b} 0%,${a} 28%,transparent 34%,${b} 61%,${a} 86%,transparent 91%)`,
 woven:(a,b)=>`repeating-linear-gradient(54deg,transparent 0 3px,${b} 3px 6px),repeating-linear-gradient(-50deg,${a} 0 2px,transparent 2px 9px)`,
 hazard:(a,b)=>`repeating-linear-gradient(135deg,transparent 0 14px,${a} 14px 17px,${b} 17px 25px,transparent 25px 38px)`,
 waves:(a,b)=>`repeating-radial-gradient(ellipse at 50% -60%,transparent 0 12px,${b} 13px 14px,transparent 15px 22px,${a} 23px 24px)`,
 aurora:(a,b)=>`radial-gradient(ellipse at 8% 70%,${a},transparent 63%),radial-gradient(ellipse at 90% 20%,#ad85ff43,transparent 74%),linear-gradient(145deg,transparent,${b})`,
 lattice:(a,b)=>`repeating-linear-gradient(45deg,transparent 0 6px,${a} 6px 7px,transparent 7px 14px),repeating-linear-gradient(135deg,transparent 0 6px,${b} 6px 7px,transparent 7px 14px)`,
 knurl:(a,b)=>`conic-gradient(from 45deg,${a},transparent,${b},transparent,${a}) 0 0/7px 7px`,
 scan:(a,b)=>`repeating-linear-gradient(0deg,${b} 0 1px,transparent 1px 4px),linear-gradient(95deg,transparent,${a},transparent)`,
 prism:(a,b)=>`linear-gradient(115deg,transparent 6%,#80eeff52 27%,#b6a7ff78 42%,#ffd6ef74 57%,#ffe69857 68%,transparent 90%)`,
 rack:(a,b)=>`radial-gradient(ellipse,${a} 0 1px,transparent 2px) 0 0/9px 5px,repeating-linear-gradient(0deg,transparent 0 22px,${b} 22px 24px)`,
 dots:(a,b)=>`radial-gradient(circle,${a} 1px,transparent 2px) 0 0/12px 12px,radial-gradient(circle,${b} 1px,transparent 2px) 6px 6px/12px 12px`,
 rays:(a,b)=>`repeating-conic-gradient(from -24deg at 78% 130%,transparent 0deg 6deg,${b} 6deg 7deg,${a} 7deg 8deg,transparent 8deg 13deg)`,
 rib:(a,b)=>`repeating-linear-gradient(120deg,${b} 0 1px,transparent 1px 6px,${a} 6px 7px,transparent 7px 13px)`,
 stars:(a,b)=>`radial-gradient(circle,${a} .8px,transparent 1.8px) 0 0/55px 39px,radial-gradient(circle,${b} .7px,transparent 1.5px) 6px 5px/29px 37px,radial-gradient(circle,${a} .5px,transparent 1px) 15px 11px/41px 31px`,
 radar:(a,b)=>`repeating-radial-gradient(circle at 69% 62%,transparent 0 16px,${b} 17px 18px,transparent 19px 29px),linear-gradient(90deg,transparent 68%,${a} 69%,transparent 70%)`,
 segments:(a,b)=>`repeating-linear-gradient(90deg,transparent 0 14px,#0e0d09 14px 17px)`,
 solid:(a,b)=>`linear-gradient(0deg,transparent,${a})`,
};
const props=['ink','base','pattern','sheen','shape','rim','weight','flare','image','glow','size','time','keyframes'];
export function lookProperties(item){
 if(!item)return {};
 if(item.slot==='ambient')return item.vars;
 const {ink,surface:base,pattern,slot}=item,flare=item.flare??ink,geometryFn=Object.hasOwn(geometry,pattern)?geometry[pattern]:geometry.bevel;
 const style=geometryFn(ink+(slot==='meter'?'90':slot==='texture'?'43':'61'),ink+(slot==='texture'?'22':'33'),flare+'6b');
 const sheen=item.motion==='orbit'?`conic-gradient(from 0deg,transparent 27%,${ink}42,transparent 53%)`:item.motion==='breathe'?`radial-gradient(ellipse at 50% 65%,${ink}48,transparent 68%)`:`linear-gradient(113deg,transparent 28%,${ink}55 49%,${ink}1a 55%,transparent 74%)`;
 const rounded=['bevel','waves','grain','prism','oval','pill'].includes(pattern);
 const bevelled=['bevel','foil','rails'].includes(item.form)||['bevel','knurl','brushed','rack'].includes(pattern);
 return {ink,base,flare,pattern:style,sheen,shape:item.form==='soft'?'18px':item.form==='square'?'2px':rounded?'14px':pattern==='scan'||pattern==='grid'?'2px':'7px',
  rim:bevelled?'double':'solid',weight:bevelled?'3px':'1px'};
}
export function lookStyle(item){
 return Object.entries(lookProperties(item)).map(([p,v])=>'--look-'+item.slot+'-'+p+':'+v).join(';');
}
export function applyLocker(meta,root=document.documentElement){
 const {equipped}=readLocker(meta);
 for(const slot of Object.keys(shelves)){
  const attr='data-locker-'+slot,saved=equipped[slot],id=Object.hasOwn(LOCKER_ITEMS,saved)?saved:undefined;
  if(id)root.setAttribute(attr,id);
  else root.removeAttribute(attr);
  const item=LOCKER_ITEMS[id];
  root.toggleAttribute('data-locker-pattern-'+slot,!!item?.pattern);
  if(item?.form)root.setAttribute('data-locker-form-'+slot,item.form);
  else root.removeAttribute('data-locker-form-'+slot);
  const design=lookProperties(item);
  for(const key of props){
   const name='--look-'+slot+'-'+key;
   if(design[key]){if(root.style.getPropertyValue(name)!==design[key])root.style.setProperty(name,design[key]);}
   else root.style.removeProperty(name);
  }
  if(slot==='banner'){
   if(item?.motion)root.setAttribute('data-locker-motion',item.motion);
   else root.removeAttribute('data-locker-motion');
  }
 }
}
const shortcuts={
 bench:[['Emulators','#emulator'],['Panel Lab','#panel-lab'],['Menu maps','#menus']],
 revision:[['Quizzes','#quizzes'],['Full papers','#fess-papers'],['Training','#training']],
 'quick-callout':[['Fault Finder','#helpers'],['Manuals','#downloads/all'],['Emulators','#emulator']],
 'paper-trail':[['Quizzes','#quizzes'],['Quick mocks','#fess-mocks'],['Full papers','#fess-papers']],
 'panel-index':[['Emulators','#emulator'],['Menu maps','#menus'],['Manuals','#downloads/all']],
 'skills-mix':[['Training','#training'],['Surprise Me','#surprise'],['Panel Lab','#panel-lab']],
 'tool-dock':[['Fault Finder','#helpers'],['Downloads','#downloads/packs'],['Menu maps','#menus']],
};
export function renderDeskKit(meta,{rank,level,cleared,total}){
 const id=readLocker(meta).equipped.kit;
 if(id==='shift'||id==='shift-note')return `<div class="locker-desk"${id==='shift-note'?' data-handover-note':''}><b>${id==='shift'?'Shift card':'Handover note'}</b><span>Rank ${rank+1} · Lv ${level} · ${cleared}/${total} training lessons</span><button type="button" data-shop-copy>${id==='shift'?'Copy shift card':'Copy handover template'}</button><small data-locker-desk-status role="status"></small></div>`;
 if(!Object.hasOwn(shortcuts,id))return '';
 return `<div class="locker-desk"><b>${LOCKER_ITEMS[id].name}</b>${shortcuts[id].map(([text,url])=>`<a href="${url}">${text}</a>`).join('')}</div>`;
}

export function renderParkedCar(meta){
 const id=readLocker(meta).equipped.garage,c=LOCKER_ITEMS[id];
 if(c?.slot!=='garage')return '';
 return '<section class="locker-parked" aria-label="Your parked car"><div class="locker-parked-grid"><span class="locker-preview-car">'+renderGarageArt(id)+'</span><div><small>FINDR GARAGE · PARKED</small><strong>'+c.name+'</strong></div><a class="secondary" href="#training/@profile/garage">Open Motor Club</a></div></section>';
}
