// Ten curated design benches, each finished in six accessible material palettes.
// Family determines pattern geometry and treatment; palette changes highlight and material.
const palettes=[
 ['cobalt','Cobalt','#b5ddff','#16365d','#5badff'],
 ['ember','Copper','#ffcead','#442516','#ff9a61'],
 ['jade','Jade','#bbffdf','#154331','#4dedad'],
 ['violet','Ultraviolet','#e7cbff','#382054','#b987ff'],
 ['coral','Coral','#ffd0de','#4a2235','#ff82a9'],
 ['alloy','Alloy','#edf2fa','#323b48','#98b0cb']
];
const benches={
 theme:['App skin','Across navigation, page titles, secondary controls and card edging.',520,[
  ['control-deck','Control Deck','circuit','rails'],['machine-room','Machine Room','rack','bevel'],['survey-notes','Survey Notes','grid','square'],['animal-room','Leopard Room','leopard','soft'],['paper-label','Paper Label','labels','square'],['soft-signal','Soft Signal','waves','soft'],['terminal-suite','Terminal Suite','terminal','square'],['prism-suite','Prism Suite','prism','bevel']]],
 finish:['Button finish','Across main app buttons outside the actual devices.',295,[
  ['metal-etch','Laser Etch','brushed','square'],['knob-face','Knurled Cap','knurl','bevel'],['foiled-edge','Foil Edge','prism','foil'],['raised-ivory','Ceramic Bevel','bevel','soft'],['bar-coded','Barcode Key','barcode','square'],['cell-grip','Honeycomb Grip','hex','square'],['leopard-key','Leopard Key','leopard','soft'],['mirror-sweep','Mirror Sweep','horizon','glint']]],
 texture:['Background','Behind the app content on every page.',235,[
  ['leopard-wall','Leopard Wall','leopard','soft'],['rain-wall','Rain on Glass','rain','foil'],['cable-weave','Cable Weave','woven','bevel'],['contour-wall','Contour Map','contour','rails'],['marble-wall','Cut Marble','marble','foil'],['concrete-wall','Speckled Concrete','terrazzo','square'],['screw-wall','Screw Tray','screws','bevel'],['dot-wall','Cathode Grid','matrix','soft']]],
 frame:['Rank frame','Around your permanent rank patch and the rank board.',315,[
  ['screw-bezel','Screw Bezel','screws','bevel'],['checker-rank','Checker Frame','checker','square'],['viper-rank','Leopard Frame','leopard','soft'],['deco-rank','Deco Frame','rays','foil'],['lab-rank','Calibration Frame','ticks','rails'],['plaque-rank','Stamped Plaque','labels','square'],['spark-rank','Arc Frame','lightning','foil']]],
 cabinet:['Arcade cabinet','On the XP Arcade cabinet and the surround behind the reels.',640,[
  ['orbit-case','Orbit Cabinet','radar','soft'],['speaker-case','Speaker Grille','rack','bevel'],['relief-case','Cast Iron Cabinet','screws','square'],['leopard-case','Leopard Cabinet','leopard','soft'],['checker-case','Chequerplate Cabinet','checker','rails'],['marble-case','Marble Cabinet','marble','foil'],['switch-case','Switchboard Cabinet','terminal','square']]],
 banner:['Animated profile banner','In your training profile and as a mini strip in the app header.',850,[
  ['leopard-motion','Leopard After Dark','leopard','soft','drift'],['rain-motion','Rain on the Windscreen','rain','foil','drift'],['marble-motion','Moving Marble','marble','foil','sweep'],['power-motion','Power Sweep','lightning','bevel','sweep'],['constellation-motion','Constellation Watch','stars','soft','breathe'],['beacon-motion','Rotating Beacon Glow','radar','rails','orbit'],['horizon-motion','Rolling Horizon','horizon','soft','breathe']]],
 meter:['Progress bar','Across rank, courses and quiz progress bars; amounts do not change.',210,[
  ['scale-meter','Rule Marks','ticks','rail'],['cell-meter','Laser Cells','hex','square'],['hatch-meter','Cut Hatch','checker','square'],['contour-meter','Contour Fill','contour','soft'],['led-meter','LED Bank','matrix','bevel']]],
 badge:['Badge case','Around course patches on your profile and in the header rack.',410,[
  ['plinth-badge','Marble Plinth','marble','foil'],['screwed-badge','Screw-Mount Tray','screws','rails'],['numbered-badge','Numbered Drawer','labels','square'],['cat-badge','Leopard Lining','leopard','soft'],['checker-badge','Engineer’s Chequerplate','checker','bevel']]],
 nav:['Navigation','Around the active page tab in the global navigation bar.',220,[
  ['cut-nav','Cut Tab','checker','square'],['leopard-nav','Leopard Nav','leopard','soft'],['engraved-nav','Engraved Rail','ticks','rail'],['gel-nav','Gel Tab','horizon','foil']]],
 label:['Title plate','Behind page headings and section titles, not inside the emulated panel.',260,[
  ['clip-label','Clipped Title Plate','labels','square'],['light-label','Lightbar Title Plate','horizon','foil'],['terminal-label','Terminal Title Plate','terminal','rail'],['leopard-label','Leopard Title Plate','leopard','soft']]]
};
export const STUDIO_ITEMS=Object.freeze(Object.entries(benches).flatMap(([slot,[kind,where,base,styles]])=>
 styles.flatMap(([id,name,pattern,form,motion],m)=>palettes.map(([pal,palette,ink,surface,flare],n)=>Object.freeze({
  id:'studio-'+id+'-'+pal,slot,name:name+' · '+palette,cost:base+25*m+15*n,description:kind+' with '+patternLabel(pattern)+'. '+where,
  ink,surface,flare,pattern,form,motion,edition:palette
 })))
));
function patternLabel(pattern){
 return ({leopard:'irregular leopard rosettes',matrix:'a dotted LED matrix',rain:'slanted rain streaks',prism:'iridescent film',horizon:'a luminous horizon',lightning:'branching light grooves',terminal:'terminal scan blocks',barcode:'fine industrial barcode lines',hex:'a hex-cell grille',labels:'repeating label plates',checker:'raised chequerplate diamonds',terrazzo:'scattered stone chips',ticks:'etched measurement ticks',contour:'concentric survey contours',marble:'veined marble',screws:'countersunk screw heads'})[pattern]??pattern+' detailing';
}
