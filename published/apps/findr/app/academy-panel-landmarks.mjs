// Each entry identifies words in the existing photo caption and a point on
// that particular source image. Coordinates are percentages of the image,
// independent of cabinet size, letterboxing, zoom or the surrounding card.
// Keep close-up emulators separate from the full cabinet photos.
const features={
 'c-tec-cast-zfp-course-emulator':[
  ['Faults',54,28],['Disablements',68,28],['Menu',43,62],
  ['small status lights',31,42],['beside the screen',61,41],
  ['green Power light',28,26],['other indicators',31,38],
  ['left edge',39,40],['panel name',52,44],
  ['Tests',81,28],['Test indicator',85,67]],
 'c-tec-zfp-cast':[['blue screen',76,38],['indicator banks',50,39]],
 'advanced-mxpro5':[
  ['indicator bank',45,45],['screen',49,28],['up and',66,26],
  ['down arrows',66,30],['round pad',66,28],['display',49,28],
  ['right arrow',68,28],['round navigation pad',66,28]],
 'eaton-cf3000':[
  ['numbered grid',19,51],['zone grid',19,51],['zone indicators',19,51],
  ['touchscreen',52,50],['the screen',52,50]],
 'simplex-4100es-course-emulator':[
  ['four event counts',30,54],['row of counters',30,54],['Menu',59,54],
  ['Home',68,54],['4100ES model number',88,77],['below the display',41,36],
  ['menu controls',64,54],['status message',23,22]],
 'simplex-4100es':[['colour screen',42,22]],
 'kentec-taktis':[
  ['colour screen',36,31],['two banks',15,33],['of indicators',58,28],
  ['the display',36,31],['printer',34,63],['event details',36,31],
  ['touchscreen',36,31],['lower panel',36,57]],
 'gent-sentri-one':[
  ['outer two',33,44],['keys in the row',63,44],['prompts',34,38],
  ['plus',54,44],['minus',43,44],['centre key',48,44],
  ['columns of indicators',48,56],['navigation keys',48,44],
  ['five keys',48,44],['green display',48,34]],
 'honeywell-galaxy-mk7-keypad':[
  ['wide display',68,29],['blue keys',65,54],['top line',67,26],
  ['right-hand column',80,55],['A and',80,45],['B above',80,52],['Enter key',80,59],
  ['two rows of text',68,29],['numeric keys',64,55],['extra column',80,55],['numbers',64,55]],
 'texecom-premier-elite-lcdlp-keypad':[
  ['blue screen',50,43],['Texecom name',50,50],['display',50,43],['closed flap',51,70]],
 'eaton-scantronic-i-on-series':[
  ['small keypad',33,76],['larger enclosures',86,66],['navigation pad',27,74],
  ['keypad display',33,65],['the screen',33,65],['number keys',32,85],
  ['one line',33,65],['keypad with',33,76],['a display',33,65],['the enclosure',86,66]],
 'orisec-rk-400-lcd-keypad':[
  ['short display',43,31],['number keys',38,46],['clock',48,29],
  ['small display',43,31],['short blue display',43,31]],
 'menvier-m750-m800-m800id':[
  ['arrows',38,37],['four-column keypad',54,40],['clock',39,18],['blue screen',48,16],
  ['two lines',48,16],['report name',45,14],['its value',46,18],
  ['two-line display',48,16],['numbered keys',57,40]],
 'pyronix-enforcer-v11':[
  ['short display',50,36],['grilles',84,45],['single letter',50,36],
  ['clock',56,38],['model text',47,35],['above the time',56,38],
  ['display in the centre',50,36],['keypad cover',50,57]],
 'ade-accenta-optima-lcd-keypad':[
  ['green display',34,15],['first row',28,32],['Power light',69,15],
  ['beside the screen',34,15],['LCD',34,15],['the keys',28,42],
  ['model and version',34,15],['two lights',77,15]],
 'risco-lightsys-2':[
  ['control box',52,46],['front of this enclosure',52,46],['small badge',51,70]],
 'hkc-quantum-70':[
  ['keypad',33,61],['open cover',10,56],['blue display',31,33],['row of indicators',32,39],
  ['the screen',31,33],['speaker grille',81,56]],
 'c-tec-cfp-standard':[
  ['controls',51,54],['white zone label',69,41],['rows of lights',69,49],
  ['zone rows',69,49],['individual fault indications',71,59]],
 'kentec-sigma-cp':[
  ['round controls',53,57],['below the lights',59,41],['two groups',59,36],
  ['of four zones',59,46],['general status lights',35,43],['numbered lamps',59,41],
  ['zone indicators',59,41],['round buttons',53,57]],
 'gent-nano':[
  ['display sits',51,36],['indicator columns',50,58],['navigation keys',51,45],
  ['two outer buttons',65,45],['two ends',36,36],['of the display',65,36],
  ['prompts',36,40],['outer keys',36,45],['small keys',51,45],['rectangular display',51,36]],
 'c-tec-xfp-32-zone':[
  ['long display',62,32],['numbered zone lights',62,40],['up and',34,42],
  ['down arrows',34,49],['the screen',62,32],['separate display',62,32],
  ['indicator rows',62,40],['one number',62,32],['arrow keys',34,45],['long green display',62,32]],
 'fike-twinflexpro2':[
  ['eight zone positions',27,30],['the screen',27,22],['small display',27,22],
  ['status lights',27,12],['zone indicators',27,30],['Fike name',16,7],
  ['above the display',27,22],['small screen',27,22],['four red controls',20,41]],
 'tyco-minerva-mx':[
  ['blue numeric keys',66,20],['green screen',40,23],['top of the display',40,15],
  ['soft keys',40,38],['below the display',40,23],['F1',30,38],['F5',50,38],
  ['grey keys',40,38],['prompts',40,32]],
 'gent-vigilon-plus':[['display',50,23],['dark cabinet',48,58]],
 'gent-vigilon-4-6-loop':[
  ['indicator strips',30,22],['either side',65,22],['the screen',48,22],
  ['row of indicators',49,16],['above the display',48,22],
  ['Vigilon badge',69,82],['green display',48,22],['two banks',30,22],['of indicators.',65,22],
  ['display at the top',48,22],['lower edge',48,24],['indicator banks',30,22],
  ['around the display',48,22],['Keep them',65,22],['central screen',48,22]],
 'dualcom-pro-4':[
  ['green terminal strip',50,84],['lamps above',52,13],['B and',64,13],
  ['C, then',76,13],['Panel lamp',87,13],['Relays',40,92],['Pins',63,92],
  ['lettered keys',64,31],['Panel light',87,13]]
};

export function photoStops(story){
 const image=story.illustration?'dualcom-pro-4':story.photo.split('/').at(-1).replace(/\.webp$/,'');
 if(!Object.hasOwn(features,image))return [];
 return features[image].map(([phrase,x,y])=>({at:story.focus.indexOf(phrase),phrase,x,y}))
  .filter(s=>s.at>=0).sort((a,b)=>a.at-b.at);
}
