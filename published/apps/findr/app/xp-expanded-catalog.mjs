
// Curated Foundry batch. Ten rendered surfaces × ten distinct material families × six
// complementary palettes, not a continuous color generator. Order is for the shop;
// IDs do not depend on it. No ownership, randomness, or runtime dependencies.
const finishes=Object.freeze({
 fjord:['Fjord porcelain','#c7ecff','#183344','#5fb5d1'],
 ozone:['Ozone ceramic','#dce8ff','#29324d','#9bb3f2'],
 ink:['Midnight ink','#c9d9fe','#192333','#879ecf'],
 pulse:['Marine pulse','#a1f3f5','#123741','#52c2c7'],
 fjordlight:['Glazed celadon','#c1f3e5','#264f46','#74cab8'],
 nickel:['Warm nickel','#f3e8d9','#393a44','#bfb09d'],
 dawn:['Pale apricot','#ffe6ce','#492b26','#e4aa83'],
 pewter:['Slate pewter','#d9e1e2','#29363d','#acbcc5'],
 honey:['Honey foil','#fff0a7','#512e19','#e9ac50'],
 ash:['Coal grey','#d7e5ed','#252a30','#819ba8'],
 moss:['Smoked moss','#dcf4a4','#30422c','#95be5c'],
 resin:['Fern resin','#cce9b6','#254230','#74b887'],
 chalk:['Limestone chalk','#fff2d0','#3a362d','#beae85'],
 lava:['Ember lacquer','#ffc8a8','#4d231e','#ed872d'],
 rouge:['Ruby enamel','#ffcadd','#512231','#e8769b'],
 bud:['Mauve glaze','#efceec','#453147','#b88eba'],
 denim:['Faded denim','#c4e5fa','#23364b','#81a7ca'],
 noir:['Plum charcoal','#ebd9ff','#332c45','#af96c3'],
 petal:['Orchid glass','#efcaff','#472d50','#d695e1'],
 uv:['Violet oxide','#eed4f8','#332548','#aa77e8'],
 fuchsia:['Pressed rose','#ffd9ea','#4a2d40','#d996b2'],
 citrus:['Pear glass','#eff7ad','#36441d','#bcc46b'],
 cobalt:['Ionic indigo','#d3d5ff','#252961','#939eea'],
 silver:['Ice silver','#eff9ff','#2d3f55','#a8bedc'],
 cinder:['Brass cinder','#ffe3ad','#483923','#d9ae68'],
 clay:['Fired clay','#ffd9c6','#503f3e','#d69f85'],
 cotton:['Bone white','#f4efe4','#34343b','#a69e9d'],
 globe:['Turquoise oxide','#c0f2eb','#243e43','#75bdb2'],
});
const blends=Object.freeze({
 water:'fjord pulse globe denim fjordlight ink',
 metals:'nickel pewter ash cotton silver cinder',
 forest:'moss resin citrus fjordlight pulse honey',
 furnace:'lava dawn honey cinder clay rouge',
 flowers:'rouge fuchsia petal bud clay cotton',
 electric:'ozone cobalt uv pulse citrus globe',
 night:'ink noir uv cobalt ash silver',
 quarry:'chalk cinder nickel clay cotton moss',
 coastal:'denim fjord ozone silver chalk globe',
 pottery:'clay chalk nickel resin dawn bud',
 orchard:'dawn citrus moss honey rouge fjordlight',
 gallery:'cotton silver nickel ink noir pewter',
 glass:'fjordlight pulse petal ozone silver honey',
 storm:'denim ink ash cobalt pewter globe',
 works:'ash pewter globe resin cinder lava',
});
const surfaces=Object.freeze({
 theme:['Site Skin','Changes the app’s header, main headings and shared controls.',495],
 finish:['Control Finish','Changes the finish of shared action buttons without recoloring panel simulator controls.',260],
 texture:['Background','Sits behind the app content, across the site.',210],
 frame:['Rank Frame','Changes the header rank frame and the outline of the rank board.',275],
 cabinet:['Arcade Cabinet','Changes the body and display surround of the XP arcade.',590],
 banner:['Moving Profile Banner','Adds motion to the training-profile banner and its matching app-header strip.',780],
 meter:['Progress Track','Changes the look of course and rank progress without changing values.',190],
 badge:['Badge Tray','Changes the frame, tray and patch-rack backdrop.',365],
 nav:['Nav Plate','Changes the selected navigation tab and its highlight.',190],
 label:['Heading Plate','Changes the backdrop of site headings outside emulated panel controls.',230],
});
// id | display title | geometry in the existing skin renderer | form | six authored
// palette choices by blend | visible motif | optional profile backdrop motion.
const families={
 theme:[
  ['signal-tail','Signal Tail','lightning','foil','electric','Double diagonal signal grooves give the header a bright folded edge'],
  ['lathe-house','Lathe House','brushed','bevel','metals','A smooth lathe grain sets off the cool machined accents'],
  ['sounder-array','Sounder Array','hex','square','water','A snug interlocking honeycomb wraps the page chrome'],
  ['calling-card','Calling Card','labels','square','orchard','Thin rectangular labels compose a warm documentation grid'],
  ['silica-suite','Silica Suite','terrazzo','soft','quarry','Scattered mineral chips give the header a muted stone finish'],
  ['dusk-stream','Dusk Stream','waves','soft','coastal','Radial waves softly overlap like a tide chart'],
  ['night-porter','Night Porter','stars','soft','night','Three offset dot fields look like stars behind a midnight service console'],
  ['switch-note','Switch Note','terminal','rails','works','Short stencilled scan blocks make the header feel like a switch room'],
  ['amber-alarm','Amber Alarm','hazard','square','furnace','Wide diagonal repeats nod to workshop warning stripes'],
  ['lobby-spot','Lobby Spot','leopard','soft','flowers','Irregular split spots make a playful print instead of a standard grid'],
 ],
 finish:[
  ['gasket-grain','Gasket Grain','grain','soft','works','Fine stippled rubber texture with rounded button corners'],
  ['square-slot','Square Slot','screws','square','metals','Offset ring heads on a compact control plate'],
  ['mica-foil','Mica Foil','prism','foil','glass','A polarized band over raised foil edging'],
  ['calibrated-bar','Calibrated Bar','ticks','rails','electric','Etched major and minor ticks pressed into the control face'],
  ['ridged-batten','Ridged Batten','rib','bevel','forest','Angled, shallow ribs set against a double button rim'],
  ['sliding-glass','Sliding Glass','horizon','glint','night','A low-key band of light glints across the surface'],
  ['spun-acetate','Spun Acetate','checker','soft','flowers','Square-lens embossing with rounded button corners'],
  ['shift-code','Shift Code','barcode','square','furnace','Thin vertical repeat stripes like a bold printed label'],
  ['flywheel-cap','Flywheel Cap','radar','foil','coastal','Concentric rings stand in for a dial cap detail'],
  ['cloth-tab','Cloth Tab','woven','soft','pottery','A diagonal weave softens the primary action surface'],
 ],
 texture:[
  ['slate-runnels','Slate Runnels','rain','foil','storm','Slanting cold lines read like rain on tinted glass'],
  ['rolling-heath','Rolling Heath','contour','soft','forest','Off-center contour arcs read like hills on a terrain sheet'],
  ['photo-contact','Photo Contact','labels','square','gallery','Rectangular contact-sheet strokes frame the page backdrop'],
  ['topaz-vein','Topaz Vein','marble','foil','furnace','Asymmetric bands cross radial veins like warm-cut stone'],
  ['cathode-lull','Cathode Lull','matrix','soft','electric','A measured field of tiny LEDs fades into the OLED canvas'],
  ['belt-braid','Belt Braid','woven','bevel','pottery','Criss-cross textile marks form a neutral backing'],
  ['pigment-bed','Pigment Bed','terrazzo','square','flowers','Uneven speckles balance small and large stone chips'],
  ['sea-chart','Sea Chart','grid','square','water','A spectral graph sheet anchors the page without moving'],
  ['black-ice','Black Ice','prism','foil','night','A quiet spectrum sits on a dark base in the page margins'],
  ['sodium-sun','Sodium Sun','rays','rails','quarry','Soft radial bands fan up behind the page like a workshop skylight'],
 ],
 frame:[
  ['gland-ring','Gland Ring','screws','bevel','metals','An outsized metal rim with a small bolt-head repeat'],
  ['rail-house','Rail House','rib','rails','storm','Hard diagonal rests make the rank trim read like a tool rail'],
  ['lozenge-mat','Lozenge Mat','leopard','soft','flowers','A rounded rank surround with split-rosette print'],
  ['drawn-index','Drawn Index','labels','square','quarry','Sharp-edged tag marks recall a stamped dispatch frame'],
  ['north-signal','North Signal','radar','soft','water','A rounded bezel with faint concentric markings'],
  ['hearth-plaque','Hearth Plaque','bevel','foil','furnace','Low highlights under a double rim suggest baked enamel'],
  ['checker-slide','Checker Slide','checker','square','orchard','Square embossed checks give the rank patch a stronger outline'],
  ['meander-edge','Meander Edge','circuit','rails','electric','Tiny trace corners sit behind an electrical-green family of accents'],
  ['letter-felt','Letter Felt','grain','soft','pottery','A soft woven-paper look under the permanent rank chip'],
  ['halo-prong','Halo Prong','horizon','foil','night','A horizontal highlight carves out the plaque from the page'],
 ],
 cabinet:[
  ['depth-reader','Depth Reader','contour','soft','water','Topographic sweeps circle the arcade’s reel bay'],
  ['oil-drum','Oil Drum','rib','bevel','works','A deep slanted-rib trim emphasizes the arcade chassis'],
  ['glass-lab','Glass Lab','prism','foil','glass','An iridescent field wraps the arcade title and face'],
  ['motor-mat','Motor Mat','checker','rails','metals','A split checker texture wraps the cabinet head'],
  ['moire-housing','Moiré Housing','waves','soft','coastal','Interlaced wave bands give the cabinet surround a telecast glow'],
  ['warehouse-tags','Warehouse Tags','labels','square','quarry','Bold plates around the reel bay echo a tool-room address board'],
  ['heater-fascia','Heater Fascia','rack','bevel','furnace','An alternating grille finish reads like an old cabinet faceplate'],
  ['rounded-cell','Rounded Cell','hex','soft','forest','Cell seams soften into a rounded arcade canopy'],
  ['endless-cut','Endless Cut','lightning','foil','electric','Long angled grooves make a sharp, bright arcade edge'],
  ['cork-cabinet','Cork Cabinet','terrazzo','soft','pottery','Small flecks give the body of the machine a retro laminate look'],
 ],
 banner:[
  ['late-grid-drift','Late Grid Drift','grid','square','coastal','A lit drafting grid under a slow diagonal drift','drift'],
  ['wandering-radio','Wandering Radio','radar','rails','water','Radar rings under a moving arc of light','orbit'],
  ['golden-pier','Golden Pier','horizon','foil','furnace','A long horizon band with a slow glint across it','sweep'],
  ['oxide-chalk','Oxide Chalk','brushed','bevel','metals','Brushed traces gently brighten and darken','breathe'],
  ['stone-veil','Stone Veil','marble','soft','quarry','A soft mineral veil shifts over stone bands','drift'],
  ['tag-reader','Tag Reader','barcode','square','works','A light slice sweeps across industrial code stripes','sweep'],
  ['pine-nocturne','Pine Nocturne','stars','soft','forest','A dotted night field breathes with a soft woodland glow','breathe'],
  ['rose-gyroscope','Rose Gyroscope','rays','foil','flowers','Rays with an orbiting pearlescent beam','orbit'],
  ['rainfall-scan','Rainfall Scan','rain','rails','storm','Slanted rainfall with a slow diagonal drift','drift'],
  ['refractive-cross','Refractive Cross','lattice','foil','electric','A cross-hatched light sheet under a diagonal sheen','sweep'],
 ],
 meter:[
  ['marked-step','Marked Step','segments','square','metals','Notched segments give a quick read to the indicator'],
  ['rising-level','Rising Level','horizon','soft','water','A pale stripe sits like a spirit level inside the track'],
  ['stationary-beam','Stationary Beam','lattice','square','electric','Cross-hatched light marks appear even when progress is empty'],
  ['field-caliper','Field Caliper','ticks','rails','quarry','Fine vertical ticks give a ruler-like track'],
  ['edge-pebble','Edge Pebble','terrazzo','soft','flowers','Small mineral specks break up the indicator field'],
  ['ferrous-track','Ferrous Track','rib','bevel','works','Ribs follow the track to form a metal accent'],
  ['crossing-rings','Crossing Rings','contour','soft','coastal','Bending rings flow across the slot'],
  ['dish-lines','Dish Lines','waves','soft','forest','Soft arc marks create a quieter progress indicator'],
  ['solid-rail','Solid Rail','solid','rails','storm','A simple light-to-dark track with a crisp outline'],
  ['garland-tile','Garland Tile','checker','square','orchard','Tile embossing turns the track into a compact counter bar'],
 ],
 badge:[
  ['return-tag','Return Tag','labels','square','quarry','A tag-card frame for unlocked course patches'],
  ['marsh-tile','Marsh Tile','hex','soft','forest','Cell geometry set into a rounded patch tray'],
  ['rasp-surface','Rasp Surface','knurl','bevel','metals','Shallow knurling and double-rimmed metal surround'],
  ['spillway-border','Spillway Border','waves','soft','water','An arc-lined tray like an enamel wash pan'],
  ['packing-slip','Packing Slip','barcode','square','works','Barcode marks sit behind the patch grid'],
  ['glass-sand','Glass Sand','grain','soft','glass','A stippled tray that keeps the front accents legible'],
  ['corner-cut','Corner Cut','lattice','rails','furnace','Crossing linear trim forms a double-edged patch frame'],
  ['screen-rack','Screen Rack','terminal','square','electric','A scan block appearance for the badges and header rack'],
  ['shift-spark','Shift Spark','lightning','foil','storm','Bright accented grooves run behind the trail of course patches'],
  ['mauve-tacks','Mauve Tacks','screws','bevel','flowers','Recessed screw marks set into a pale tinted tray'],
 ],
 nav:[
  ['slip-tab','Slip Tab','labels','square','quarry','A rectangular label frame keeps the active tab easy to spot'],
  ['trace-rail','Trace Rail','circuit','rails','electric','Thin dots and tracks frame the selected tab'],
  ['ring-chrome','Ring Chrome','radar','foil','glass','A soft orbit pattern and bright rail on the active tab'],
  ['grid-select','Grid Select','grid','square','coastal','A clearly drawn survey grid under the selected tab'],
  ['corrugated-tab','Corrugated Tab','rib','bevel','works','Slanted ribs outline the selected page'],
  ['stripe-tab','Stripe Tab','hazard','square','furnace','Diagonals make the selected page look like a striped warning label'],
  ['step-signal','Step Signal','terminal','square','storm','A narrow active tab with visible scan blocks'],
  ['berry-pick','Berry Pick','dots','soft','flowers','Faint dotted texture backed by a soft highlight rail'],
  ['blackened-tab','Blackened Tab','brushed','bevel','metals','A machined-grain selected tab on an understated near-black shade'],
  ['tinted-arc','Tinted Arc','waves','soft','forest','A rounded tab with overlapping arc marks'],
 ],
 label:[
  ['permit-stub','Permit Stub','labels','square','pottery','Thin rectangular label marks run behind your heading'],
  ['powder-line','Powder Line','grain','soft','quarry','A mineral-textured title card with a hand-tinted side stripe'],
  ['silk-proof','Silk Proof','woven','soft','flowers','A diagonal print peeks through behind the heading text'],
  ['wind-annotator','Wind Annotator','rain','rails','storm','Thin diagonal marks and a brighter title edge'],
  ['stereo-file','Stereo File','barcode','square','metals','Vertical stripes like the spine of a labelled case'],
  ['shard-index','Shard Index','prism','foil','glass','Iridescent sheet covering the heading plate'],
  ['courier-grid','Courier Grid','grid','square','coastal','A small drafting grid offsets the heading from the page'],
  ['gauge-lens','Gauge Lens','radar','foil','electric','Concentric lines give the heading an instrument-look accent'],
  ['garden-map','Garden Map','contour','soft','forest','A bend in the contour lines points to the heading'],
  ['low-heat','Low Heat','bevel','foil','furnace','A beveled heading plaque with enamel depth and a warm edge'],
 ],
};
const FOUNDATION_ITEMS=Object.freeze(Object.entries(families).flatMap(([slot,series])=>{
 const [kind,where,start]=surfaces[slot];
 return series.flatMap(([id,title,pattern,form,blend,motif,motion],tooling)=>{
  const look=blends[blend].split(' ');
  return look.map((material,version)=>{
   const [edition,ink,surface,flare]=finishes[material];
   return Object.freeze({
    id:'foundry-'+id+'-'+material,slot,name:title+' · '+edition,
    cost:start+((tooling*tooling+tooling)%21)*10+version*15,
    description:motif+'. '+where,
    ink,surface,flare,pattern,form,...(motion?{motion}:{}),edition,
    series:title,collection:'Foundry',kind,
   });
  });
 });
}));


// Studio Prints: twelve custom patterns with five contrasting material finishes.
const PRINT_FINISHES=[["mint-patina","Mint Patina","#abffd0","#102f29","#55cab2"],["glass-lilac","Glass Lilac","#e8c5ff","#302044","#c68bff"],["gold-graphite","Gold Graphite","#ffdc85","#332910","#ffaa60"],["glacial-azure","Glacial Azure","#b0f2ff","#122c41","#64a9fe"],["cherry-enamel","Cherry Enamel","#ffb9bd","#43202d","#fa7093"]];
const PRINT_SERIES=[["draft-cross","nav","Drafting Cross",160,"A measured crosshair underlines the open section",""],["riveted-tiles","label","Riveted Tile",235,"A staggered row of dark stamped tiles behind heading text",""],["film-perf","nav","Film Perforation",360,"Small film-strip sprocket marks frame the selected navigation tab",""],["parcel-chevron","finish","Parcel Chevron",250,"Alternating diagonal parcel markings run across the shared action buttons",""],["overlap-arches","texture","Overlapping Arches",310,"Offset arched outlines form a continuous Deco wallpaper",""],["roof-shingles","texture","Roof Shingles",290,"Overlapping slate angles repeat across the page behind the cards",""],["vent-slots","cabinet","Vent Slots",520,"Horizontal grille slots add a tool-cabinet finish around the reels",""],["hinge-diagrams","badge","Hinge Diagram",380,"Thin curved hinge lines decorate the course badge case",""],["flow-diverter","meter","Flow Diverter",255,"Paired diagonals show the filled part of the XP progress meter",""],["orbit-filament","banner","Orbit Filament",700,"Off-centre filaments sweep across your Rank Profile and header strip","orbit"],["studio-filament","banner","Studio Filament",670,"Fine crossing light trails pulse softly behind your rank","breathe"],["galvanised-plate","texture","Galvanised Plate",490,"An offset crystalline grain repeats behind the app cards",""]];

const PRINT_ITEMS=PRINT_SERIES.flatMap(([id,slot,title,cost,description,motion])=>
 PRINT_FINISHES.map(([key,edition,ink,surface,flare],editionIndex)=>Object.freeze({
  id:'foundry-print-'+id+'-'+key,slot,name:title+' · '+edition,cost:cost+editionIndex*20,
  description:description+'.',ink,surface,flare,pattern:id,form:slot==='texture'?'soft':'bevel',
  ...(motion?{motion}:{}),edition,series:'Prints / '+title,collection:'Foundry',kind:surfaces[slot][0],
 })));
const METAL_FINISHES=[["black-zinc","Black Zinc","#ddd9e1","#22212d","#a1a2c8"],["red-oxide","Red Oxide","#ffd2b4","#382219","#ee9063"],["naval-brass","Naval Brass","#ffe8aa","#373016","#c9a54c"],["petrol-steel","Petrol Steel","#a6fff0","#082d33","#4fc7c8"]];
const METAL_SERIES=[["peened-satin","texture","Peened Satin",245,"Irregular round strikes and shallow dents spread across the app background",""],["dual-file","finish","Crossfile Knurl",295,"Offset fine cuts meet a wider cross-grain on action buttons",""],["relay-coils","nav","Relay Coils",340,"Alternating open loops mark the current navigation tab",""],["brazed-inlays","frame","Brazed Inlay",456,"Thin opposing seams cross the rank frame behind its icon and text",""],["enamel-ribs","cabinet","Enamel Ribs",490,"Broad dark ribs and narrow polished crests edge the arcade cabinet",""],["lathe-track","meter","Lathe Track",430,"Progress fills show a fine stepped gauge with contrasting tick marks",""],["jig-pins","badge","Jig Pins",380,"Offset pin heads and concentric holes sit on the badge shelf backing",""],["mill-swarf","banner","Swarf Ribbon",620,"Curled shavings drift over the profile title backing","drift"]];

const METAL_ITEMS=METAL_SERIES.flatMap(([id,slot,title,cost,description,motion])=>
 METAL_FINISHES.map(([key,edition,ink,surface,flare],editionIndex)=>Object.freeze({
  id:'foundry-metal-'+id+'-'+key,slot,name:title+' · '+edition,cost:cost+editionIndex*22,
  description:description+'.',ink,surface,flare,pattern:id,form:slot==='texture'?'soft':'bevel',
  ...(motion?{motion}:{}),edition,series:'Metalwork / '+title,collection:'Foundry',kind:surfaces[slot][0],
 })));

const GLASSHOUSE_FINISHES=[["spring-glaze","Spring Glaze","#b9ff9e","#193622","#7de268"],["plum-slip","Plum Slip","#ffd0fa","#3d1d3c","#f680dc"],["terracotta","Terracotta","#ffcf9e","#46281e","#fa905f"],["polar-lichen","Polar Lichen","#b2ecff","#173742","#61d9df"]];
const GLASSHOUSE_SERIES=[["seed-fans","texture","Seed Fans",320,"Staggered Art Deco fans repeat behind the app cards",""],["folded-leaves","finish","Folded Leaves",285,"Crossing leaf veins catch the light across action buttons",""],["fern-tab","nav","Fern Imprint",305,"Alternating fronds mark the selected navigation tab",""],["cracked-clay","frame","Kiln Crackle",440,"Fine crazing edges the rank patch like fired glaze",""],["pollen-trail","banner","Pollen Trail",675,"Soft grains drift past the profile title and rank","drift"],["trellis-shelf","badge","Garden Trellis",385,"Angled latticework backs the shelf of earned patches",""]];

const GLASSHOUSE_ITEMS=GLASSHOUSE_SERIES.flatMap(([id,slot,title,cost,description,motion])=>
 GLASSHOUSE_FINISHES.map(([key,edition,ink,surface,flare],editionIndex)=>Object.freeze({
  id:'foundry-glasshouse-'+id+'-'+key,slot,name:title+' · '+edition,cost:cost+editionIndex*18,
  description:description+'.',ink,surface,flare,pattern:id,form:slot==='texture'?'soft':'bevel',
  ...(motion?{motion}:{}),edition,series:'Glasshouse / '+title,collection:'Foundry',kind:surfaces[slot][0],
 })));
export const EXPANDED_ITEMS=Object.freeze([...FOUNDATION_ITEMS,...PRINT_ITEMS,...METAL_ITEMS,...GLASSHOUSE_ITEMS]);

