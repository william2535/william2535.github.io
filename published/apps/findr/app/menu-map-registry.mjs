import {isPublishedPanel,PUBLISHED_PANELS} from './published-panel-emulators.mjs';

// Explicit engine bindings. A shared brand or similar model name is not a route.
export const MENU_MAP_FAMILIES = Object.freeze([
 {id:'gent-vigilon',title:'Gent Vigilon 4/6 loop',kind:'gent',route:'#gent',mapKind:'menu',category:'fire'},
 {id:'gent-nano',title:'Gent Nano V3.xx',kind:'nano',route:'#nano',mapKind:'menu',category:'fire'},
 {id:'c-tec-cfp-standard',title:'C-TEC CFP Standard',kind:'conventional',route:'#fire-panel/c-tec-cfp-standard',mapKind:'controls',category:'fire'},
 {id:'kentec-sigma-cp',title:'Kentec Sigma CP',kind:'conventional',route:'#fire-panel/kentec-sigma-cp',mapKind:'controls',category:'fire'},
 {id:'xfp',title:'C-TEC XFP 16 / 32 zone',kind:'xfp',route:'#xfp',mapKind:'menu',category:'fire'},
 {id:'twinflex',title:'Fike TWINFLEXpro²',kind:'twinflex',route:'#twinflex',mapKind:'menu',category:'fire'},
 {id:'minerva',title:'Tyco Minerva MX / MX2',kind:'minerva',route:'#minerva',mapKind:'menu',category:'fire'},
 ...[
  ['galaxy-dimension','Galaxy Dimension'],['texecom-premier-elite','Texecom Premier Elite'],
  ['scantronic-ion','Scantronic i-on'],['orisec-cp','Orisec CP'],['menvier-mseries','Menvier M750 / M800'],
  ['pyronix-enforcer','Pyronix Enforcer V11'],['ade-accenta-optima','Accenta / Optima G4 LCD'],
  ['risco-lightsys2','Risco LightSYS2'],['hkc-quantum70','HKC Quantum70 V4']
 ].map(([id,title])=>({id,title,kind:'keypad',route:'#emulator/'+id,mapKind:'menu',category:'security'}))
].map(Object.freeze));
const TEST_LAB_MAPS = Object.freeze([
 {id:'ems-firecell-radio-hub-rev3',title:'EMS FireCell Radio Hub · Rev 3',build:'ems-firecell-radio-hub-rev3',category:'fire'},
 {id:'galaxy-flex-v3',title:'Honeywell Galaxy Flex V3 · FX050',build:'galaxy-flex-v3',category:'security'},
 {id:'morley-ias-zx5se',title:'Morley-IAS ZX5Se',build:'morley-ias-zx5se',category:'fire'},
 {id:'kentec-syncro-as',title:'Kentec Syncro AS',build:'kentec-syncro-as',category:'fire'},
 {id:'gent-vigilon-plus',title:'Gent Vigilon Plus · VIGPLUS-24/72',build:'gent-vigilon-plus'},
 {id:'cast-zfp',title:'C-TEC CAST ZFP',build:'c-tec-cast-zfp'},
 {id:'simplex-4100es',title:'Simplex 4100ES Color ES',build:'simplex-4100es'},
 {id:'eaton-cf3000',title:'Eaton / Cooper CF3000',build:'eaton-cf3000'},
 {id:'fire-lite-es-200x',title:'Fire-Lite ES-200X',build:'fire-lite-es-200x'},
 {id:'haes-esprit',title:'Haes Esprit Apollo',build:'haes-esprit'},
 {id:'fike-duonet',title:'Fike Duonet V3',build:'fike-duonet'},
 {id:'notifier-pearl',title:'NOTIFIER Pearl 2-loop',build:'notifier-pearl'},
 {id:'advanced-mxpro5',title:'Advanced MxPro 5 · MX-5404',build:'mxpro5'},
 {id:'advanced-mxpro4',title:'Advanced MxPro 4 · Mx-4200',build:'mxpro4'},
 {id:'advanced-axis-en',title:'Advanced Axis EN · 5200V',build:'advanced-axis-en'},
 {id:'kentec-taktis',title:'Kentec Taktis',build:'kentec-taktis-view-devices'},
 {id:'paxton-net2-plus',title:'Paxton Net2 Plus',build:'paxton-net2-plus',category:'access'},
 {id:'ziton-zp3',title:'Ziton ZP3 · main panel',build:'ziton-zp3'},
 {id:'fike-twinflexpro',title:'Fike TWINFLEXpro · original Test Build',build:'fike-twinflexpro'},
 {id:'morley-dx-connexion',title:'Morley-IAS DX ConneXion',build:'morley-dx-connexion'},
 {id:'morley-dimension-dx',title:'Morley-IAS Dimension DX · DX1e-20S',build:'morley-dimension-dx'},
 {id:'protec-6500',title:'Protec Algo-Tec 6500',build:'protec-6500'},
 {id:'protec-3300',title:'Protec 3300 · 3308',build:'protec-3300',mapKind:'controls'},
 {id:'protec-3504',title:'Protec 3500 · 3504',build:'protec-3504',mapKind:'controls'},
 {id:'protec-6400',title:'Protec Algo-Tec 6400 · DCN',build:'protec-6400'},
 {id:'gent-sentri-one',title:'Gent SenTRI ONE',build:'gent-sentri-one'},
 {id:'notifier-id3000',title:'NOTIFIER ID3000',build:'notifier-id3000'},
 {id:'fireclass-fc501',title:'FireClass FC501',build:'fireclass-fc501'},
 {id:'c-tec-cast-xfp',title:'C-TEC CAST XFP · XFP502/CA',build:'c-tec-cast-xfp'},
 {id:'bosch-avenar-8000',title:'Bosch AVENAR panel 8000',build:'bosch-avenar-panel-8000'},
 {id:'orisec-wcp40k',title:'Orisec W-CP-40K · integrated keyed keypad',build:'orisec-wcp40k',category:'security'},
 {id:'protec-6300',title:'Protec Algo-Tec 6300',build:'protec-6300'},
 {id:'hochiki-firenet-plus',title:'Hochiki FireNET Plus 1127',build:'hochiki-firenet-plus'},
 {id:'potter-pfc-6006',title:'Potter PFC-6006',build:'potter-pfc-6006'},
 {id:'mircom-fx-2000-ds',title:'Mircom FX-2000 (New DS)',build:'mircom-fx-2000-ds'},
 {id:'notifier-id2000',title:'NOTIFIER ID2000',build:'notifier-id2000'},
 {id:'c-tec-cfp-alarmsense',title:'C-TEC CFP AlarmSense · CFP704-2',build:'c-tec-cfp-alarmsense'},
 {id:'eaton-xdetect-event-log',title:'Eaton xDetect modular',build:'eaton-xdetect-event-log'},
 {id:'notifier-inspire-e10-history',title:'NOTIFIER INSPIRE E10',build:'notifier-inspire-e10-history'},
 {id:'ems-smartcell-control-panel',title:'EMS SmartCell wireless control panel',build:'ems-smartcell-control-panel'},
 {id:'ampac-firefinder-plus-en54',title:'Ampac FireFinder PLUS EN54',build:'ampac-firefinder-plus-en54'},
 {id:'radionics-d7024-history',title:'Radionics D7024',build:'radionics-d7024-history'},
 {id:'kentec-sigma-cpa',title:'Kentec Sigma CP-A AlarmSense',build:'kentec-sigma-cpa'},
 {id:'tynetec-advent-xt2-manager',title:'Tynetec Advent XT2 Manager’s Display Panel',build:'tynetec-advent-xt2-manager',category:'warden'},
 {id:'zeta-smartconnect-smart10-64',title:'Zeta Smart Connect Multiloop 10',build:'zeta-smartconnect-smart10-64',category:'fire'},
 {id:'autocall-4007es-trouble-log',title:'Autocall 4007ES',build:'autocall-4007es-trouble-log',category:'fire'},
 {id:'gamewell-fci-7100-log',title:'Gamewell-FCI 7100',build:'gamewell-fci-7100-log',category:'fire'},
 {id:'nittan-evolution-1',title:'Nittan Evolution 1',build:'nittan-evolution-1',category:'fire'},
 {id:'global-fire-junior-v4',title:'Global Fire Equipment JUNIOR V4',build:'global-fire-junior-v4',category:'fire'},
 {id:'veritas-r8',title:'Texecom Veritas R8 · LED keypad',build:'veritas-r8',category:'security'},
 {id:'veritas-r8-plus',title:'Texecom Veritas R8 Plus · LED keypad',build:'veritas-r8-plus',category:'security'},
 {id:'hkc-securewave-10270-touch',title:'HKC SecureWave SW-10270 · Touch keypad',build:'hkc-securewave-10270-touch',category:'security'},
 {id:'axis-a1001',title:'AXIS A1001 · Entry Manager',build:'axis-a1001',category:'access'},
 {id:'paxton-net2-nano',title:'Paxton Net2 Nano · 654-772',build:'paxton-net2-nano',category:'access'},
 {id:'paxton10-video-playback',title:'Paxton10 Video Report',build:'paxton10-video-playback',category:'cctv'},
 {id:'aiphone-gt-dmb-n',title:'Aiphone GT-DMB-N',build:'aiphone-gt-dmb-n',category:'access'},
 {id:'videx-6256',title:'Videx 6256 Colour Videophone',build:'videx-6256',category:'access'},
 {id:'came-bpt-xts-7ip',title:'CAME BPT XTS 7IP BK WIFI',build:'came-bpt-xts-7ip',category:'access'},
 {id:'tunstall-careassist',title:'Tunstall CareAssist · 68100/01',build:'tunstall-careassist',category:'warden'},
 {id:'silent-knight-6808-legacy',title:'Silent Knight 6808 · legacy 4×20',build:'silent-knight-6808-legacy',category:'fire'},
 {id:'axis-s3008-mk-ii',title:'AXIS S3008 Mk II · Camera Station Edge',build:'axis-s3008-mk-ii',category:'cctv'},
 {id:'edwards-est3-3-lcd',title:'Edwards EST3 · 3-LCD',build:'edwards-est3-3-lcd',category:'fire'},
 {id:'cygnus-smartnet-sn-cie20-a',title:'Cygnus SmartNet SN-Pro 64',build:'cygnus-smartnet-sn-cie20-a',category:'fire'},
 {id:'scantronic-9851',title:'Scantronic 9851 · 9930 LCD keypad',build:'scantronic-9851',category:'security'},
 {id:'menvier-ts510',title:'Menvier TS510 · integrated LED keypad',build:'menvier-ts510',category:'security'},
 {id:'menvier-ts690',title:'Menvier TS690 · Networker LCD',build:'menvier-ts690',category:'security'},
 {id:'pyronix-euro-mini',title:'Pyronix / Castle EURO mini',build:'pyronix-euro-mini',category:'security'},
 {id:'pyronix-sterling-10',title:'Pyronix Sterling 10 · LCD',build:'pyronix-sterling-10',category:'security'},
 {id:'ade-accenta-gen4-lcd',title:'ADE Accenta Gen4 · 8EP417A LCD',build:'ade-accenta-gen4-lcd',category:'security'},
 {id:'risco-agility-4',title:'RISCO Agility 4 · Panda (RW132V)',build:'risco-agility-4',category:'security'},
 {id:'risco-lightsys-air',title:'RISCO LightSYS Air · Panda',build:'risco-lightsys-air',category:'security'},
 {id:'protec-6100',title:'Protec Algo-Tec 6100',build:'protec-6100',category:'fire'},
 {id:'advanced-exgo',title:'Advanced ExGo · Ex-3001',build:'advanced-exgo',category:'fire'},
 {id:'esser-iq8control-m',title:'ESSER IQ8Control M',build:'esser-iq8control-m',category:'fire'},
 {id:'kilsen-kfp-af2',title:'Kilsen KFP-AF2',build:'kilsen-kfp-af2',category:'fire'},
 {id:'siemens-fc361-za',title:'Siemens FC360 · FC361-ZA',build:'siemens-fc361-za',category:'fire'},
 {id:'ge-vigilant-vs2-history',title:'GE Vigilant VS2',build:'ge-vigilant-vs2-history',category:'fire'},
 {id:'faraday-mpc6000-history',title:'Faraday MPC-6000',build:'faraday-mpc6000-history',category:'fire'},
 {id:'fenwalnet-8000-ml-versions',title:'FenwalNET 8000-ML',build:'fenwalnet-8000-ml-versions',category:'fire'},
 {id:'ventcroft-firetrax-p8-lamps',title:'Ventcroft FireTrax Professional VFT-P8',build:'ventcroft-firetrax-p8-lamps',category:'fire'},
 {id:'napco-firelink-event-history',title:'NAPCO FireLink FACP · Event History',build:'napco-firelink-event-history',category:'fire'},
 {id:'comelit-ipnvr125a',title:'Comelit IPNVR125A',build:'comelit-ipnvr125a',category:'cctv'},
 {id:'dahua-nvr2108hs-8p-s3',title:'Dahua NVR2108HS-8P-S3',build:'dahua-nvr2108hs-8p-s3',category:'cctv'},
 {id:'dedicated-micros-digital-sprite-2',title:'Dedicated Micros Digital Sprite 2',build:'dedicated-micros-digital-sprite-2',category:'cctv'},
 {id:'fermax-duox-veo-xs-9448',title:'Fermax DUOX PLUS VEO-XS 9448',build:'fermax-duox-veo-xs-9448',category:'access'},
 {id:'hikvision-ids7208hqhi-k2-4s',title:'Hikvision iDS-7208HQHI-K2/4S',build:'hikvision-ids7208hqhi-k2-4s',category:'cctv'},
 {id:'honeywell-hrde4x4',title:'Honeywell HRDE4X4',build:'honeywell-hrde4x4',category:'cctv'},
 {id:'samsung-svr960c',title:'Samsung Techwin SVR-960C',build:'samsung-svr960c',category:'cctv'},
 {id:'entrotec-apex-type23',title:'CAME Entrotec Apex Type 23 OLED',build:'entrotec-apex-type23',category:'access'},
 {id:'bell-system-bellagio',title:'Bell System Bellagio BGP-VIDEO',build:'bell-system-bellagio',category:'access'},
 {id:'comelit-ultra-ut9270-directory',title:'Comelit Ultra UT9270',build:'comelit-ultra-ut9270-directory',category:'access'},
 {id:'aritech-ats1110a-log',title:'Aritech Advisor Advanced ATS1110A',build:'aritech-ats1110a-log',category:'security'},
 {id:'dmp-xr550int-7872-events',title:'DMP XR550INT · 7872-BINT',build:'dmp-xr550int-7872-events',category:'security'},
 {id:'qolsys-iq-panel-2-plus-messages',title:'Qolsys IQ Panel 2 Plus',build:'qolsys-iq-panel-2-plus-messages',category:'security'},
 {id:'visonic-powermax-pro',title:'Visonic PowerMax Pro',build:'visonic-powermax-pro',category:'security'},
 {id:'ademco-accord-led-log',title:'Ademco Accord (LED keypad)',build:'ademco-accord-led-log',category:'security'},
 {id:'castle-care-tech-1600-log',title:'Castle Care-Tech 1600',build:'castle-care-tech-1600-log',category:'security'},
 {id:'abacus-72-lcd-log',title:'DS Abacus 72 · LCD keypad',build:'abacus-72-lcd-log',category:'security'},
 {id:'honeywell-l5000-messages',title:'Honeywell LYNX Touch L5000',build:'honeywell-l5000-messages',category:'security'},
 {id:'cdvi-atrium-a22-events',title:'CDVI ATRIUM A22 · Events',build:'cdvi-atrium-a22-events',category:'access'},
 {id:'tdsi-gardis-archived-events',title:'TDSi GARDiS · Archived Events',build:'tdsi-gardis-archived-events',category:'access'},
 {id:'ajax-hub-2-jeweller',title:'Ajax Hub 2 Jeweller',build:'ajax-hub-2-jeweller',category:'security'},
 {id:'tyco-minerva-mzx125',title:'Tyco MINERVA MZX125',build:'tyco-minerva-mzx125',category:'fire'},
 {id:'lynteck-nexus-8-log',title:'Lynteck Nexus 8',build:'lynteck-nexus-8-log',category:'security'},
 {id:'pac-511-dci-indicators',title:'PAC 511 DCi DIN-mount',build:'pac-511-dci-indicators',category:'access'},
 {id:'paradox-esprit-646-troubles',title:'Paradox Esprit 646',build:'paradox-esprit-646-troubles',category:'security'},
 {id:'salto-space-cu4000-audit',title:'Salto Space (CU4000)',build:'salto-space-cu4000-audit',category:'access'},
 {id:'acre-vanderbilt-spc-comfort-keypad',title:'Vanderbilt SPC Comfort · SPCK620 / SPCK623',build:'acre-vanderbilt-spc-comfort-keypad',category:'security'}
].map(({id,title,build,category='fire',mapKind='menu'})=>Object.freeze({id,title,kind:isPublishedPanel(build)?'published-panel':'test-lab',category,mapKind,route:'./test-builds/index.html#build/'+build})));
export const MENU_MAP_PUBLISHED=Object.freeze(TEST_LAB_MAPS.filter(map=>map.kind==='published-panel'));
export const MENU_MAP_EXPERIMENTAL=Object.freeze(TEST_LAB_MAPS.filter(map=>map.kind==='test-lab'));
export const MENU_MAP_CATALOGUE=Object.freeze([...MENU_MAP_FAMILIES,...MENU_MAP_PUBLISHED,...MENU_MAP_EXPERIMENTAL]);
// Promoted panels keep their original trainer IDs, including mxpro4
// and mxpro5. Custom profiles and experimental builds are excluded.
export function wiringLabHref(key,variant=''){
 const family=MENU_MAP_FAMILIES.find(item=>item.id===key||item.route===key);
 const id=family?.id||PUBLISHED_PANELS.find(item=>item.mapId===key||item.id===key||item.route===key)?.id;
 if(!id)return '';
 const suffix=variant&&((id==='xfp'&&['16','32'].includes(variant))||
   (id==='minerva'&&['mx','mx2'].includes(variant)))?'/'+variant:'';
 return '#wiring-lab/'+id+suffix;
}
const byId=new Map(MENU_MAP_CATALOGUE.map(family=>[family.id,family]));
export const menuMapFamily = value => byId.get(typeof value==='string'?value:value?.profileId)||null;
export const menuMapType = map => menuMapFamily(map)?.mapKind==='controls'?'Controls & configuration':menuMapFamily(map)?.kind==='keypad'?'Keypad menus':menuMapFamily(map)?.kind==='test-lab'?(menuMapFamily(map)?.category==='security'?'Experimental keypad menus':menuMapFamily(map)?.category==='access'?'Experimental access-control references':menuMapFamily(map)?.category==='cctv'?'Experimental CCTV menus':'Experimental panel menus'):'Panel menus';
const referenceStates=new Set(['reference-only','conditional','conflict','version-limited']);
const routeToken='[a-zA-Z0-9][a-zA-Z0-9._~-]*';
function explicitRoute(family,route){
 if(typeof route!=='string')return null;
 const root=['gent','nano','xfp','twinflex','minerva'].includes(family.kind)?family.kind:null;
 const pattern=root?new RegExp('^#'+root+'/(guided|coach)/'+routeToken+'$'):family.kind==='conventional'?new RegExp('^#fire-panel/'+family.id+'/coach/'+routeToken+'$'):null;
 return pattern?.test(route)?route:null;
}
export function menuEntryRoutes(map,node){
 const family=menuMapFamily(map);if(!family||!node?.id)return {practice:null,hints:null};
 if(family.kind==='keypad'){
  const practice=family.route+'/'+encodeURIComponent(node.id);
  return {practice,hints:node.kind==='reference'||referenceStates.has(node.simulationStatus)?null:practice+'/hints'};
 }
 // Fire routes must be source-reviewed and individually bound. A supported
 // configuration effect alone does not establish a physical navigation route.
 if(node.simulationStatus!=='implemented'||node.kind==='reference')return {practice:null,hints:null};
 if(family.kind==='test-lab'||family.kind==='published-panel')return {practice:family.route,hints:null};
 return {practice:explicitRoute(family,node.practiceRoute),hints:explicitRoute(family,node.hintsRoute)};
}
export function menuSimulationLabel(node){
 return ({implemented:'Supported in trainer','reference-only':'Reference only',conditional:'Configuration dependent',conflict:'Source conflict','version-limited':'Other version reference'}[node?.simulationStatus]|| (node?.kind==='reference'?'Reference only':''));
}
