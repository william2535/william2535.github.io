import {mountPhonePanel} from './panel-feedback.mjs?findr_release=0.47.102';
import {keypadDirectory,register} from "./practice-labels.mjs";
import {loadVerifiedKeypadMap} from './keypad-map-cache.mjs';
import {newPracticeAccess,practiceAccessChoices,practiceAccessKey,practiceAccessScreen,reachablePracticeNodes} from './practice-access.mjs';
import {eliteDay,elitePreviewDate} from './texecom-programming.mjs?findr_release=0.47.103';
import {createTonePreview} from './emulator-preview.mjs?findr_release=0.47.103';
import {virtualSiteFor} from './virtual-sites.mjs';
import {caretakerStorageKey,caretakerSnapshot,setCaretakerStatus,paintCaretakerSnapshot,hkcCaretakerModel} from './hkc-practice-site.mjs';
import {PUBLISHED_PANELS,isPublishedPanel} from './published-panel-emulators.mjs';
import {MENU_MAP_CATALOGUE} from './menu-map-registry.mjs?findr_release=0.47.101';
import {helpBar} from './onsite.mjs';
import {RELEASE_BASE_URL} from './deployment-config.mjs';
import {APP_VERSION} from './version.mjs?findr_release=0.47.104';
import {customSeedLink,mountCustomEmulators} from './custom-emulators.mjs?findr_release=0.47.9-creator-tools';
import {galaxySupply} from './emulator-galaxy-extra.mjs?findr_release=0.47.101';
import {GALAXY_DEMO_PROFILE,galaxyDemoInventory,canEditGalaxyDemo,changeGalaxyDemoInventory,galaxyDemoModel} from './galaxy-demo-devices.mjs?findr_release=0.47.101';
import {shopStorageKey,shopSnapshot,setShopStatus,paintShopSnapshot,texecomShopModel} from './texecom-practice-site.mjs';
import {outpostStorageKey,outpostSnapshot,setOutpostStatus,paintOutpostSnapshot,galaxyOutpostModel} from './galaxy-practice-site.mjs';
import {TEXECOM_DEMO_PROFILE,texecomRows,texecomDemoInventory,missingTexecomDependency,changeTexecomDemoInventory,texecomDemoModel} from './texecom-demo-devices.mjs?findr_release=0.47.103';
import {workshopStorageKey,workshopSnapshot,setWorkshopStatus,paintWorkshopSnapshot,scantronicWorkshopModel} from './scantronic-practice-site.mjs';
import {ionTransmitter,SCANTRONIC_DEMO_PROFILE,scantronicRows,scantronicDemoInventory,changeScantronicDemoInventory,scantronicDemoModel} from './scantronic-demo-devices.mjs?findr_release=0.47.102';
import {rehearsalStorageKey,rehearsalSnapshot,setRehearsalStatus,paintRehearsalSnapshot,orisecRehearsalModel} from './orisec-practice-site.mjs';
import {ORISEC_DEMO_PROFILE,orisecRows,orisecDemoInventory,orisecBlocked,changeOrisecDemoInventory,orisecDemoModel} from './orisec-demo-devices.mjs';
import {loadingBayStorageKey,loadingBaySnapshot,setLoadingBayStatus,paintLoadingBaySnapshot,menvierLoadingBayModel} from './menvier-practice-site.mjs';
import {MENVIER_DEMO_PROFILE,menvierRows,menvierInventory,menvierBlocked,menvierChange,menvierDemoModel} from './menvier-demo-devices.mjs';
import {radioStudioStorageKey,radioStudioSnapshot,setRadioStudioStatus,paintRadioStudioSnapshot,pyronixStudioModel} from './pyronix-practice-site.mjs';
import {PYRONIX_DEMO_PROFILE,pyronixRows,pyronixInventory,pyronixChange,pyronixDemoModel} from './pyronix-demo-devices.mjs';
import {accentaDepot,accentaDepotModel,depotStorageKey,depotSnapshot,setDepotStatus,paintDepotSnapshot,testDepotDetector} from './accenta-practice-site.mjs';
import {ACCENTA_DEMO_PROFILE,accentaRows,accentaZoneByDevice,accentaInventory,accentaChange,accentaDemoModel} from './accenta-demo-devices.mjs';
import {annexeStorageKey,annexeSnapshot,setAnnexeStatus,paintAnnexeSnapshot,riscoAnnexeModel} from './risco-practice-site.mjs';
import {RISCO_DEMO_PROFILE,riscoRows,riscoInventory,riscoBlocked,riscoChange,riscoDemoModel} from './risco-demo-devices.mjs';
import {HKC_DEMO_PROFILE,hkcRows,hkcZoneByDevice,hkcInventory,hkcChange,hkcDemoModel} from './hkc-demo-devices.mjs';
const demoInventorySpecs={
  [HKC_DEMO_PROFILE]:{
    field:'hkcInventory',board:'FICTIONAL QUANTUM70 V4 UK BENCH',inventory:hkcInventory,model:hkcDemoModel,change:hkcChange,
    rows:hkcRows,blocked:()=>false,zoneByDevice:hkcZoneByDevice,
    note:'The wired detector changes the existing wired practice input. The RF-PIR uses the panel radio. RK1 is the only wireless keypad slot; the separate wired keypad is an inventory item.',
  },
  [RISCO_DEMO_PROFILE]:{
    field:'riscoInventory',board:'FICTIONAL LIGHTSYS2 UK BENCH',inventory:riscoInventory,model:riscoDemoModel,change:riscoChange,
    rows:riscoRows,blocked:riscoBlocked,radioAddress:'09',
    note:'This bench represents LightSYS2 5.92 compatibility. Fit the demo receiver before adding a radio device, and remove both radio devices before removing it.',
  },
  [ACCENTA_DEMO_PROFILE]:{
    field:'accentaInventory',board:'FICTIONAL ACCENTA G4 LCD',inventory:accentaInventory,model:accentaDemoModel,change:accentaChange,
    rows:accentaRows,blocked:()=>false,zoneByDevice:accentaZoneByDevice,
    note:'Add a demo device to an existing wired zone, then use Detector input to test it. Removing it restores the original practice input; the panel always has eight zones. The extra keypad is an inventory item, not another control screen.',
  },
  [PYRONIX_DEMO_PROFILE]:{
    field:'pyronixInventory',board:'FICTIONAL ENFORCER V11.40f BENCH',inventory:pyronixInventory,model:pyronixDemoModel,change:pyronixChange,
    rows:pyronixRows,blocked:()=>false,radioAddress:'05',zoneByDevice:{single:'06'},
    note:'The PIR and wireless keypads use the built-in radio. The LCDRKP-WE option represents a V11.40f-compatible bench; it is not a claim about earlier V11 firmware.',
  },
  [MENVIER_DEMO_PROFILE]:{
    field:'menvierInventory',board:'FICTIONAL MENVIER M800',inventory:menvierInventory,model:menvierDemoModel,change:menvierChange,
    rows:menvierRows,blocked:menvierBlocked,radioAddress:'2021',
    note:'This M800 bench uses network 1 for its keypads and network 2 for its nodes. Fit the demo MRNode before adding the radio detector.',
  },
  [ORISEC_DEMO_PROFILE]:{
    field:'orisecInventory',board:'FICTIONAL ORISEC CP-50',inventory:orisecDemoInventory,model:orisecDemoModel,change:changeOrisecDemoInventory,
    rows:orisecRows,blocked:orisecBlocked,radioAddress:'11',
    note:'Fit the demo W-XP before adding either wireless device. Remove both wireless devices before taking out the expander.',
  },
  [SCANTRONIC_DEMO_PROFILE]:{
    field:'scantronicInventory',board:'FICTIONAL I-ON40H+',inventory:scantronicDemoInventory,model:scantronicDemoModel,change:changeScantronicDemoInventory,
    rows:scantronicRows,blocked:()=>false,radioAddress:'010',
    note:'The demo panel has built-in radio for these devices. The i-RK01 and KEY-RAS are separate arming keypads, not replacement LCD fascia.',
  },
  [GALAXY_DEMO_PROFILE]:{
    field:'galaxyInventory',board:'FICTIONAL GD-48',inventory:galaxyDemoInventory,model:galaxyDemoModel,change:changeGalaxyDemoInventory,
    rows:[['keypad','Mk7 wired keypad','RS485 bus'],['receiver','RF RIO receiver','Required for the wireless detector'],['radio','Wireless PIR','RF zone 1021']],
    blocked:(inv,id)=>(id==='radio'&&!inv.receiver)||(id==='receiver'&&inv.radio),radioAddress:'1021',
    note:'Fit the demo RF RIO first to add a wireless PIR. Remove that PIR before removing its receiver.',
  },
  [TEXECOM_DEMO_PROFILE]:{
    field:'texecomInventory',board:'FICTIONAL PREMIER ELITE 48',inventory:texecomDemoInventory,model:texecomDemoModel,change:changeTexecomDemoInventory,
    rows:texecomRows,blocked:missingTexecomDependency,radioAddress:'009',zoneByDevice:{wired:'025'},
    note:'This demo uses panel firmware 2.11.x or later. Fit the 32XP-W first for either wireless device, then remove both wireless devices before removing the expander.',
  },
};
import {
  buildEmulatorModel, createEmulatorState, pressEmulatorKey, openEmulatorNode,
  applyFieldCondition, setEmulatorZone, setEmulatorRoot, restoreEmulatorState, emulatorView,
  setEmulatorText, applyEmulatorEdit, leaveEmulator as pauseEmulator,
} from './emulator-engine.mjs?findr_release=0.47.103';
import {keypadFace, lookFor, practiceKeyboardKey} from './practice.mjs';
import {prepareMenuMap, searchMenuMaps, menuBreadcrumbs} from './menu-map-engine.mjs?findr_release=0.47.102';
import {openQuickGuides} from './quick-guides.mjs';
import {checkedEmulatorKey,keypadQuickGuides,keypadAccessHint} from './keypad-quick-guides.mjs?findr_release=0.47.103';
import {startHints, advanceHints, hintKeyLabel} from './emulator-hints.mjs?findr_release=0.47.103';
import {createHintFeedback} from './emulator-feedback.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey = 'keypad-emulator-state-v1';
const soundStorageKey = 'keypad-hint-sound-v1';
const layoutStorageKey = 'emulator-library-layout-v1';
const href = (profile = '', node = '') => '#emulator' + (profile ? '/' + encodeURIComponent(profile) : '') + (node ? '/' + encodeURIComponent(node) : '');
const plain = value => Array.isArray(value) ? value.map(plain).join(' · ') : value && typeof value === 'object' ? value.label ?? value.name ?? value.title ?? '' : String(value ?? '');
const shortTitle = profile => ({'galaxy-dimension':'Galaxy Dimension','texecom-premier-elite':'Texecom Premier Elite','scantronic-ion':'Scantronic i-on','orisec-cp':'Orisec CP','menvier-mseries':'Menvier M750 / M800','pyronix-enforcer':'Pyronix Enforcer V11','ade-accenta-optima':'Accenta / Optima G4','risco-lightsys2':'Risco LightSYS2','hkc-quantum70':'HKC Quantum 70'}[profile.id] || profile.title);
const button = (action, label, cls = 'secondary', attrs = '') => `<button type="button" class="${cls}" data-emulator-action="${action}" ${attrs}>${label}</button>`;
const icons = {
  arrow:'M5 12h14m-6-6 6 6-6 6', chevronDown:'m6 9 6 6 6-6', search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  keypad:'M5 2h14v20H5zM8 6h8v4H8zM8 14h1m3 0h1m3 0h1M8 18h1m3 0h1m3 0h1',
  check:'m5 12 4 4L19 6', reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  book:'M3 4h7l2 2 2-2h7v16h-7l-2 1-2-1H3zM12 6v15',
  sound:'M11 5 6 9H3v6h3l5 4V5m4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  muted:'M11 5 6 9H3v6h3l5 4V5m5 4 5 6m0-6-5 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 5h3v3H3zM10 6h11M3 16h3v3H3zM10 17h11',
  shortcut:'m3 10 9-7 9 7M5 9v11h14V9m-10 5h6m-3-3v6', pencil:'M4 20l4.4-1 11-11-3.4-3.4-11 11L4 20zm10.4-13.4 3.4 3.4',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name] || icons.keypad}"/></svg>`;
function shortcut(route, title) {
  const slug = route.slice(1).replaceAll('/', '-');
  const base = RELEASE_BASE_URL || 'https://william2535.github.io/Findr/';
  const url = new URL(RELEASE_BASE_URL ? './shortcut-' + slug + '.html' : 'app/shortcut-' + slug + '.html', RELEASE_BASE_URL ? location.href : base);
  const label = esc('Add ' + title + ' to Home Screen');
  const outside = url.origin !== location.origin;
  return `<a class="emulator-shortcut" data-emulator-shortcut href="${esc(url.href)}" ${outside?'target="_blank" rel="noopener"':''} aria-label="${label}" title="${label}">${icon('shortcut')}</a>`;
}
function cardTools(route,title,install=true) {
 const label=esc('Customise '+title+' emulator');
 return `<div class="emulator-card-tools">${install?shortcut(route,title):''}<a class="emulator-customise" data-emulator-pencil href="${esc(customSeedLink(route,title))}" aria-label="${label}" title="${label}">${icon('pencil')}</a></div>`;
}
const distinct = values => [...new Set(values.filter(Boolean))];

const experimentalLab = './test-builds/index.html';
let experimentalCatalogue;
function getExperimentalCatalogue() {
  if (!experimentalCatalogue) {
    const registry = new URL('./test-builds/registry.mjs?findr_release=0.47.104', import.meta.url);
    registry.searchParams.set('findr_release', APP_VERSION);
    experimentalCatalogue = import(registry.href).then(({trainers}) => trainers.filter(trainer=>!isPublishedPanel(trainer.id))).catch(error => {
      experimentalCatalogue = undefined;
      throw error;
    });
  }
  return experimentalCatalogue;
}

function experimentalDivider() {
  return `<details class="emulator-experimental" data-experimental-emulators>
    <summary class="emulator-experimental-divider" aria-controls="emulator-experimental-list">
      <span class="emulator-experimental-toggle"><span class="emulator-experimental-show">Show experimental emulators</span><span class="emulator-experimental-hide">Hide experimental emulators</span>${icon('chevronDown')}</span>
    </summary>
    <section class="emulator-experimental-content" id="emulator-experimental-list" aria-label="Experimental emulators">
      <p class="emulator-experimental-guide" data-experimental-guide>
        <span>What you can do</span>
        Open a panel and look for <strong>What you can try</strong> next to or below the controls.
      </p>
      <p data-experimental-status role="status"></p>
      <div data-experimental-cards></div>
    </section>
  </details>`;
}

function attachExperimentalDivider(root) {
  const details = root.querySelector('[data-experimental-emulators]');
  if (!details) return;
  const status = details.querySelector('[data-experimental-status]');
  const cards = details.querySelector('[data-experimental-cards]');
  let loading = false, loaded = false;
  const load = async () => {
    if (!details.open || loading || loaded) return;
    loading = true;
    status.textContent = 'Loading experimental emulators…';
    try {
      const trainers = await getExperimentalCatalogue();
      if (!details.isConnected) return;
      status.textContent = trainers.length + ' experimental emulators · Test builds in progress';
      cards.innerHTML = `<ul class="emulator-experimental-grid" role="list">${trainers.map(trainer =>
        `<li><a class="emulator-experimental-card" href="${experimentalLab}#build/${encodeURIComponent(trainer.id)}">
          <img src=".${trainer.deviceImage?'/devices/':'/panels/'}${encodeURIComponent(trainer.deviceImage || trainer.illustration || trainer.image)}" alt="" loading="lazy" decoding="async" width="58" height="44">
          <span><span class="emulator-experimental-category">${esc(trainer.category)}</span><strong>${esc(trainer.title)}</strong></span>${icon('arrow')}
        </a></li>`).join('')}</ul>`;
      loaded = true;
    } catch {
      if (details.isConnected) status.innerHTML = `Could not load the list here. <a href="${experimentalLab}">Open the Test Lab</a>.`;
    } finally {
      loading = false;
    }
  };
  details.addEventListener('toggle', load);
  if (details.open) void load();
}


// The visual face is shared with lessons. Its event namespace is separate:
// pressing an emulator key cannot also advance a guided-practice session.
function emulatorFace(profile, screen, state = {}, miniature = false, view = {}) {
  const names = {enter:profile.enterLabel + ': select or accept as shown on the display', back:profile.backLabel + ': return or finish as shown on the display', change:'No: edit or change the current field', details:profile.id==='texecom-premier-elite'?'Part: contextual function':'Hash: contextual function',star:'Star: contextual function',area:'Area or menu: contextual function',omit:'Omit: contextual omission function','reset-key':'Reset: contextual return function'};
  if(profile.id==='menvier-mseries')names.change='Toggle: change the displayed choice or show log details';
  if(profile.id==='pyronix-enforcer')names.back='NO: next question or return, as shown on the display';
  if(profile.id==='hkc-quantum70')Object.assign(names,{change:'LIGHT / NO: reject or disable the displayed option',back:'PLAY / QUIT: leave this menu',enter:'REC / YES: accept the displayed option'});
  if(profile.id==='risco-lightsys2')Object.assign(names,{enter:'Green Unset / OK: accept the displayed selection',back:'Menu / Back: return to the previous menu'});
  if(profile.id==='ade-accenta-optima')names.back='RESET: return, stop testing or save where indicated on this screen';
  if (['galaxy-picker','orisec-picker'].includes(view.editor?.textMode)) {
    names.enter = profile.enterLabel + ': add the selected character to the text draft';
    names.back = profile.backLabel + (view.editor.textMode === 'galaxy-picker' ? ': save this text edit' : ': discard this unconfirmed helper edit');
    if (view.editor.textMode === 'galaxy-picker') {
      names.star = 'Star: erase the last character';
      names.details = 'Hash: switch between upper case, lower case and practice words';
      if(view.editor.characterMode===2){
        names.enter='Enter: add the selected word to the text draft';
        names.next='A: next practice word';
        names.previous='B: previous practice word';
        names.star='Star: erase a reference digit or the last character';
      }
    }
  }
  const visualProfile={...profile,keys:profile.keys.map(key=>({...key,ariaLabel:names[key.id] || key.ariaLabel}))};
  return keypadFace(visualProfile, screen, state, miniature)
    .replaceAll('data-practice-', 'data-emulator-')
    .replaceAll('outside selected practice routes', 'context-dependent emulator key')
    .replaceAll('outside the selected practice routes', 'context-dependent emulator key')
    .replaceAll('Shown for recognition; outside the selected practice routes', 'Key action depends on the current menu')
    .replaceAll('style practice keypad', 'style emulator keypad');
}

// Only expose the live menu level or the records actually fitted to this
// simulation. There is no route lookup or access change in this control.
export function keypadMenu(model,state,view) {
  if(state.editor||state.confirm||state.loggedOut||state.digits||state.testFlow||
     !['menu','selector'].includes(view.mode))return null;
  const records=view.mode==='selector',nav=model.config.navigation||{},node=view.node;
  const rows=records?view.records:view.children;
  const cursor=view.cursor;
  if(!rows[cursor]||rows[cursor].id!==(records?view.record:view.selected)?.id)return null;
  const physical=key=>model.profile.keys.some(k=>k.id===key)?key:null;
  // Galaxy turns A and B into function keys on its clock screens.
  const direct=!records&&model.id==='galaxy-dimension'&&rows.every(row=>['A','B','#'].includes(row.code))
    ? rows.map(row=>physical(({A:'next',B:'previous','#':'details'})[row.code])) : null;
  const direction=(which,fallback)=>{
    const name=(records?'record':'menu')+which+'Key';
    return direct?null:physical(node[name]||nav[name]||fallback);
  };
  const next=direction('Next','next'),previous=direction('Previous','previous');
  if(!physical('enter')||(!previous&&!next&&!direct&&rows.length>1))return null;
  const root=state.trail.length===1;
  const wraps=records||!nav.questionMenus||node.menuWrap!==false;
  const back=next==='back'||previous==='back'||(root&&state.rootId==='r-installer')?null:physical('back');
  return {rows,cursor,records,root,wraps,next,previous,back,direct,title:records?view.screen.heading:node.label};
}

// A tap turns the real cursor using the keypad's own keys. Stop if a custom
// key changes screen instead of scrolling. Selecting still requires Enter.
export function highlightKeypadRow(model,state,index) {
  const menu=keypadMenu(model,state,emulatorView(model,state));
  if(!menu||menu.direct||!Number.isInteger(index)||index<0||index>=menu.rows.length||index===menu.cursor)return state;
  const {rows,cursor,wraps,previous,next}=menu;
  const count=rows.length,delta=index-cursor;
  const forward=next&&(wraps||delta>0)?(delta+count)%count:Infinity;
  const backward=previous&&(wraps||delta<0)?(count-delta)%count:Infinity;
  const steps=Math.min(forward,backward),dir=forward<=backward?1:-1;
  if(!Number.isFinite(steps))return state;
  let current=state;
  for(let n=1;n<=steps;n++){
    current=pressEmulatorKey(model,current,dir===1?next:previous);
    const frame=current.trail.at(-1);
    if(current.rootId!==state.rootId||current.trail.length!==state.trail.length||
       frame.id!==state.trail.at(-1).id||frame.selectorPending!==state.trail.at(-1).selectorPending||
       frame.cursor!==(cursor+dir*n+count)%count||current.confirm||current.editor||current.loggedOut)return state;
  }
  return current;
}

function keypadMenuPanel(model,menu) {
  if(!menu)return '';
  const {rows,cursor,records,next,previous,back,wraps,root}=menu;
  const keyButton=(key,label,disabled=false)=>!key?'':button('browse-key',
    `<b>${esc(hintKeyLabel(model,key))}</b><span>${label}</span>`,'keypad-menu-key',
    `data-browse-key="${esc(key)}" data-emulator-focus="browse-${esc(key)}" ${disabled?'disabled':''}`);
  const options=rows.map((item,i)=>{
    const code=records?item.id:item.code;
    const active=i===cursor;
    return button('browse-row',`${code!=null?`<b>${esc(code)}</b>`:''}<span>${esc(item.label)}</span>${active?'<small>Open ›</small>':''}`,
      'keypad-menu-row',`data-browse-row="${i}" data-emulator-focus="browse-row-${i}" aria-current="${active}"`);
  }).join('');
  const last=!wraps&&cursor===rows.length-1&&!root;
  return `<section class="keypad-menu" data-keypad-menu aria-label="Current keypad options">
    <div class="keypad-menu-title"><strong>${esc(menu.title)}</strong><span>${cursor+1} / ${rows.length}</span></div>
    <div class="keypad-menu-controls">${keyButton(back,root?'Exit':'Back')}${keyButton(previous,'Previous',(!wraps&&!cursor)||rows.length===1)}${keyButton(next,last?'Back':'Next',rows.length===1&&!last)}${keyButton('enter','Select')}</div>
    <div class="keypad-menu-rows" data-browse-rows>${options}</div>
  </section>`;
}

function keypadHint(profile, view) {
  if(view.node?.keypadNote&&view.mode!=='selector'&&view.screen?.note)return view.screen.note;
  if (view.node?.id==='py-test-battery'&&view.mode==='action'||view.node?.radioSamples&&view.mode==='status')return view.screen.note;
  if (view.node?.practiceLogFilters?.length) return '← / → filters events · ↑ / ↓ browses events · Back returns';
  if (view.editor?.textMode === 'galaxy-picker') return view.editor.characterMode===2?view.screen.note:'A / B choose a character · ent adds · * erases · # cycles case and words · esc saves';
  if (view.editor?.textMode === 'orisec-picker') return '← / → choose a character · Enter adds · Apply text saves the FINDR draft · Back discards it';
  if (view.editor || view.mode === 'fields') return view.screen?.note || '';
  if(profile.id==='menvier-mseries')return '↑ / ↓ scroll · ENT selects · ESC returns · Toggle changes an option';
  if(profile.id==='pyronix-enforcer'&&view.mode==='walk')return view.screen.note;
  if(profile.id==='pyronix-enforcer')return 'NO / B browse questions · YES selects · ◀ / ▶ choose records and values';
  if(profile.id==='ade-accenta-optima')return '▲ moves forward · SET selects · RESET returns · CHIME, OMIT and PROG follow the current screen';
  if(profile.id==='risco-lightsys2')return '↑ / ↓ scroll · green Unset / OK accepts · Menu returns · Full Set / Part Set change supported options';
  if(profile.id==='hkc-quantum70')return '* / # scroll · REC / YES accepts · LIGHT / NO changes · PLAY / QUIT returns';
  return profile.id === 'galaxy-dimension' ? 'A / B scroll · ent selects · esc goes back' : profile.id === 'texecom-premier-elite' ? '▲ / ▼ scroll · Yes selects · Menu goes back' : profile.id === 'scantronic-ion' ? '▲ / ▼ scroll · ✓ selects · ✕ goes back' : '↑ / ↓ scroll · Enter selects · Back returns';
}

function sourceUrl(source, ref) {
  try {
    const url = new URL(source.url);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    if (Number.isInteger(ref.pdfPage) && ref.pdfPage > 0) url.hash = 'page=' + ref.pdfPage;
    return url.href;
  } catch { return ''; }
}

function keyboardHelp(profile){
  if(profile.id==='ade-accenta-optima')return 'Focus the keypad. Digits press the numbered keys; Arrow Up presses the single ▲ key. Enter is SET, Escape is RESET, C is CHIME, O is OMIT and P is PROG. This keypad has no down-arrow or backspace button.';
  if(profile.id==='risco-lightsys2')return 'Focus the keypad. Digits press the numbered keys; Up / Down scroll. Enter presses green Unset / OK, Escape presses Menu, A presses Full Set and P presses Part Set. Actions depend on the displayed menu.';
  if(profile.id==='hkc-quantum70')return 'Focus the keypad. Digits press the numbered keys; * and # move backwards and forwards. Enter or Y presses REC / YES, Escape or Q presses PLAY / QUIT, and N presses LIGHT / NO. Up / Down also operate the physical * / # keys.';
  return 'Click or focus the keypad, then use number keys, Enter, Escape and arrow keys. Backspace deletes from the current entry; * and # use the matching physical key where available. Each function key follows its current menu context.';
}

// Call-outs load the usual panel. Field changes are made by the trainee.
export const virtualCallouts=Object.freeze([
  ['kentec-syncro-as','Kentec Syncro AS','Two heads share an address','Check the Loop 1 list against the schedule. Correct the missing head on the demo site, then verify all 24 addresses and the restored event.'],
  ['morley-ias-zx5se','Morley-IAS ZX5Se','The office detector has disappeared','Choose Unfit office smoke. Compare address 002 on both loops. Refit the demo detector, reset and distinguish current faults from past events.'],
  ['ems-firecell-radio-hub-rev3','EMS FireCell Radio Hub','Three points drop off together','Choose West wing. Compare the two communicators and their assigned points. Restore the shared link and request a fresh reading before signing off.'],
  ['c-tec-cast-zfp','C-TEC CAST ZFP','A cable break on Loop 1','Choose Engineer · Open circuit. Locate the two heads either side of the break. Repair the demo cable, repeat the scan and check the fault clears after reset.'],
  ['protec-6400','Protec 6400','Zone 6 needs a retest','Start a single-zone walk test for zone 6. Trigger the sample, check its event and wait for it to reset. Select zone 6 again to end the test and check the test light.'],
  ['global-fire-junior-v4','GFE JUNIOR V4','Which points are actually on test?','Start the test bench. Check detector readings and put zone 02 on test. Trigger it and review the Test queue. Reset the demo and check the test has ended.'],
  ['galaxy-flex-v3','Galaxy Flex V3','The stores PIR keeps dropping out','Compare the warnings and RF strength for 1002. Restore the demo radio link. Walk-test the stores PIR, finish the test and check the log.'],
  ['advanced-go','Advanced Go','Battery fault after a service','Simulate a low battery in Devices. Compare the live fault with Local hardware. Restore the battery and use All events to check the order of the two entries.'],
  ['dsc-powerseries-neo-hs2032','DSC PowerSeries Neo HS2032','The stores detector needs attention','Read the trouble family and the affected zone on the keypad. Restore the Stores PIR on the demo site and check the trouble list again before a walk test.'],
  ['texecom-premier-elite','Texecom Premier Elite 48','A keypad goes missing','Choose Lose keypad 2. Check the missing address and network errors. Clear the count and check the fault is still present. Restore the keypad and confirm the complete list.','util-confirm'],
  ['galaxy-dimension','Galaxy Dimension GD-48','Standby time falls short','Add load and check the warning. Fit the weak demo battery, run the load test and compare the result after replacement. Remove the extra load and check standby again.','galaxy-61.1.4.display2'],
  ['scantronic-ion','Scantronic i-on40H+','Good reception now, weak overnight','Fit the demo PIR. Send a weak signal followed by a strong one. Compare the latest and minimum values. Clear just this record and retest with a strong signal.','i-test-signal-strengths-detectors'],
].map(([id,model,title,brief,node])=>Object.freeze({id,model,title,brief,node,route:node?href(id,node):experimentalLab+'#build/'+id})));
export const shuffleCallout=(index,random=Math.random)=>(index+1+Math.floor(random()*(virtualCallouts.length-1)))%virtualCallouts.length;

export function createEmulatorController({app, profiles, db, toast}) {
  const models = new Map(), pendingModels = new Map(), sessions = new Map();
  let eliteDate='';
  const queries = new Map(), demoZones = new Map(), expanded = new Map();
  let visibleProfile = null, renderToken = 0, restored = {}, savedLoad;
  let compactKeypad = false, failedLaunch = null;
  const preview=createTonePreview();
  let sampleTimer,sampleDeadline=0;
  function scheduleSample(model,state){
    clearTimeout(sampleTimer);
    const ms=state.trail.at(-1)?.loadMs,advance=model.config.runtime?.advance;
    if(!ms||!advance){sampleDeadline=0;return;}
    // A burst of ignored keys or a re-render must not extend the test.
    sampleDeadline ||= Date.now()+ms;
    const token=renderToken,hash=location.hash;
    sampleTimer=setTimeout(()=>{
      if(token!==renderToken||hash!==location.hash||model!==currentModel()||
         sessions.get(model.id)!==state||!isVisible())return;
      const result=advance(state,ms);
      // An automatic sequence can schedule a new interval on the following screen.
      if(result!==state){sampleDeadline=0;sessions.set(model.id,result);paint('keypad');}
    },Math.max(0,sampleDeadline-Date.now()));
  }
  const recentKey = 'findr-emulator-recents-v1';
  function recentProfiles() {
    try {
      const values=JSON.parse(localStorage.getItem(recentKey) || '[]');
      return Array.isArray(values)?[...new Set(values.filter(id=>typeof id==='string'&&profileById(id)))].slice(0,3):[];
    } catch { return []; }
  }
  function rememberProfile(id) {
    try { localStorage.setItem(recentKey,JSON.stringify([id,...recentProfiles().filter(item=>item!==id)].slice(0,3))); }
    catch { /* Recent models are optional and never block keypad play. */ }
  }
  const lastCallKey='findr-last-virtual-callout';
  let lastCall='',pendingCall=null,activeCall=null;
  try{lastCall=sessionStorage.getItem(lastCallKey)||'';}catch{}
  let caseIndex=Math.max(0,virtualCallouts.findIndex(c=>c.id===lastCall));
  function calloutCard(){
    const c=virtualCallouts[caseIndex];
    return `<div class="virtual-callout-copy" aria-live="polite"><strong>${esc(c.title)}</strong><p>${esc(c.brief)}</p></div><a class="primary" data-callout-start href="${esc(c.route)}">${c.id===lastCall?'Replay':'Start'} call-out ${icon('arrow')}</a>`;
  }
  function calloutPanel(){
    return `<section class="virtual-callouts" aria-labelledby="virtual-callouts-title">
      <div class="virtual-callout-heading"><h2 id="virtual-callouts-title">Virtual fault call-outs</h2><span>Fictional sites · ${virtualCallouts.length} cases</span></div>
      <div class="virtual-callout-tools"><select data-callout-select aria-label="Choose a call-out by panel">${virtualCallouts.map((c,i)=>`<option value="${i}" ${caseIndex===i?'selected':''}>${esc(c.model)}</option>`).join('')}</select>
      ${button('shuffle-callout','Shuffle','secondary')}</div>
      <div class="virtual-callout-card" data-callout-card>${calloutCard()}</div>
    </section>`;
  }
  function selectCallout(index){
    if(!virtualCallouts[index])return;
    caseIndex=index;
    app.querySelector('[data-callout-select]').value=String(index);
    app.querySelector('[data-callout-card]').innerHTML=calloutCard();
  }
  function recentPanel() {
    const ids=recentProfiles();
    return ids.length?`<section class="emulator-recent" aria-labelledby="emulator-recent-label"><strong id="emulator-recent-label">Recently opened keypads</strong><div>${ids.map(id=>`<a class="secondary" href="${esc(href(id))}">${esc(shortTitle(profileById(id)))}</a>`).join('')}</div></section>`:'';
  }
  let saveQueue = Promise.resolve(), storageUnavailable = false, storageNotified = false;
  let resetPrompt = false;
  let hint = null, hintTargetId = '', hintRunId = 0, hintCelebrating = false, hintCelebrationTimer;
  let soundPreferenceChanged = false;
  let practiceAccess=newPracticeAccess();
  let landingLayout = 'grid', layoutLoad, layoutChanged = false, layoutSaveQueue = Promise.resolve();
  const hintFeedback = createHintFeedback({enabled:true});

  const profileById = id => profiles.find(profile => profile.id === id);
  const currentModel = () => models.get(visibleProfile);
  const practiceSites = new Map([
    [TEXECOM_DEMO_PROFILE,{key:shopStorageKey,snapshot:shopSnapshot,change:setShopStatus,render:paintShopSnapshot,model:texecomShopModel,
      open:'Open Shop practice site',title:'Shop · fictional Premier Elite 48',point:'Stockroom · Zone 003',menus:'Zone Status and Event Log',
      restore:'Restore Stockroom detector',simulate:'Simulate Stockroom tamper'}],
    [GALAXY_DEMO_PROFILE,{key:outpostStorageKey,snapshot:outpostSnapshot,change:setOutpostStatus,render:paintOutpostSnapshot,model:galaxyOutpostModel,
      open:'Open Outpost practice site',title:'Outpost · fictional Galaxy Dimension 48',point:'Parts Store PIR · Zone 1006',menus:'Display Zones and Display Log',
      restore:'Restore Parts Store PIR',simulate:'Simulate Parts Store PIR tamper'}],
    [SCANTRONIC_DEMO_PROFILE,{key:workshopStorageKey,snapshot:workshopSnapshot,change:setWorkshopStatus,render:paintWorkshopSnapshot,model:scantronicWorkshopModel,
      open:'Open Workshop practice site',title:'Workshop · fictional i-on40H+',point:'Stock room PIR · Zone 006',menus:'Zone Resistances and View Log',
      restore:'Restore Stock room PIR',simulate:'Simulate Stock room open circuit',fault:'Open circuit simulated'}],
    [ORISEC_DEMO_PROFILE,{key:rehearsalStorageKey,snapshot:rehearsalSnapshot,change:setRehearsalStatus,render:paintRehearsalSnapshot,model:orisecRehearsalModel,
      open:'Open Rehearsal Room practice site',title:'Rehearsal Room · fictional Orisec CP-50',point:'Store Motion · Zone 06',menus:'View Zone Status and View Event Log',
      restore:'Restore Store Motion detector',simulate:'Simulate Store Motion tamper'}],
    [MENVIER_DEMO_PROFILE,{key:loadingBayStorageKey,snapshot:loadingBaySnapshot,change:setLoadingBayStatus,render:paintLoadingBaySnapshot,model:menvierLoadingBayModel,
      open:'Open Loading Bay practice site',title:'Loading Bay · fictional Menvier M800',point:'Delivery PIR · Zone 0006',menus:'View Zones and View Log',
      restore:'Restore Delivery PIR',simulate:'Simulate Delivery PIR tamper'}],
    [PYRONIX_DEMO_PROFILE,{key:radioStudioStorageKey,snapshot:radioStudioSnapshot,change:setRadioStudioStatus,render:paintRadioStudioSnapshot,model:pyronixStudioModel,
      open:'Open Radio Studio practice site',title:'Radio Studio · fictional Pyronix Enforcer V11',point:'Radio Store PIR · Zone 06',menus:'View Inputs and Panel Log',
      restore:'Restore Radio Store PIR',simulate:'Simulate Radio Store PIR tamper'}],
    [ACCENTA_DEMO_PROFILE,{key:depotStorageKey,snapshot:depotSnapshot,change:setDepotStatus,render:paintDepotSnapshot,model:accentaDepotModel,
      open:'Open Depot practice site',title:'Depot · fictional Accenta G4 LCD',point:'Packing PIR · Zone 6',menus:'Walk Test and LCD Event Log',
      restore:'Repair simulated Packing PIR',simulate:'Reset simulated Packing PIR fault',fault:'Not responding',normal:'Ready to retest',
      restoredFeedback:'repair simulated. Run a fresh detector test to confirm it.',
      test:testDepotDetector,testPoints:[[accentaDepot.healthy,'Test Store Contact'],[accentaDepot.repaired,'Test Packing PIR']]}],
    [RISCO_DEMO_PROFILE,{key:annexeStorageKey,snapshot:annexeSnapshot,change:setAnnexeStatus,render:paintAnnexeSnapshot,model:riscoAnnexeModel,
      open:'Open Annexe practice site',title:'Annexe · fictional RISCO LightSYS2',point:'Side Door · Zone 03',menus:'Trouble, Zone Status and Event Log',
      restore:'Restore Side Door',simulate:'Simulate Side Door tamper'}],
    [HKC_DEMO_PROFILE,{key:caretakerStorageKey,snapshot:caretakerSnapshot,change:setCaretakerStatus,render:paintCaretakerSnapshot,model:hkcCaretakerModel,
      open:'Open Caretaker practice site',title:'Caretaker · fictional HKC Quantum70',point:'Side Entrance · Zone 001',menus:'Open Inputs and Engineer Log',
      restore:'Restore Side Entrance',simulate:'Simulate Side Entrance tamper'}]
  ]);
  const practiceBenches = new Map(), practiceSnapshots = new Map(), practicePending = new Set();
  const isPracticeSite = model => practiceBenches.has(model?.id);
  const readPractice = (id,spec) => {
    try { const data=localStorage.getItem(spec.key); if(data!==null)return spec.snapshot(JSON.parse(data)); }
    catch { /* Keep the simulator usable when browser storage is unavailable. */ }
    return practiceSnapshots.get(id) ?? spec.snapshot();
  };
  window.addEventListener('storage',event=>{
    const entry=[...practiceSites].find(([id,spec])=>event.key===spec.key && practiceBenches.has(id));
    if(!entry)return;
    const [id,spec]=entry;
    const snap=readPractice(id,spec);
    practiceSnapshots.set(id,snap);
    sessions.set(id,spec.render(sessions.get(id),snap));
    if(id===visibleProfile)paint();
  });
  const isVisible = () => Boolean(app.querySelector('[data-emulator-root]')) && location.hash.startsWith('#emulator');

  function syncLayout() {
    const library = app.querySelector('[data-emulator-layout]');
    if (!library) return;
    library.dataset.emulatorLayout = landingLayout;
    for (const choice of library.querySelectorAll('[data-emulator-layout-choice]')) choice.setAttribute('aria-pressed',String(choice.dataset.emulatorLayoutChoice === landingLayout));
  }

  function loadLayout() {
    if (!layoutLoad) layoutLoad = Promise.resolve().then(async () => {
      try {
        const saved = await db?.setting?.(layoutStorageKey);
        if (!layoutChanged && ['grid','list'].includes(saved)) {landingLayout = saved;syncLayout();}
      } catch { /* A display preference cannot block or overwrite trainer progress. */ }
    });
    return layoutLoad;
  }

  function setLayout(value) {
    if (!['grid','list'].includes(value)) return;
    layoutChanged = true;landingLayout = value;syncLayout();
    layoutSaveQueue = layoutSaveQueue.then(() => db?.setSetting?.(layoutStorageKey,value)).catch(() => toast?.('This view works now, but the layout preference could not be saved.'));
  }

  function loadSaved() {
    if (savedLoad) return savedLoad;
    savedLoad = Promise.resolve().then(async () => {
      if (!db?.setting) return;
      try {
        const [saved, sound] = await Promise.all([db.setting(storageKey),db.setting(soundStorageKey)]);
        if (saved?.version === 1 && saved.profiles && typeof saved.profiles === 'object') restored = saved.profiles;
        if (!soundPreferenceChanged && typeof sound === 'boolean') hintFeedback.setEnabled(sound);
      } catch { storageUnavailable = true; }
    });
    return savedLoad;
  }

  async function loadModel(profile) {
    if (models.has(profile.id)) return models.get(profile.id);
    if (!pendingModels.has(profile.id)) {
      pendingModels.set(profile.id, (async () => {
        const map = prepareMenuMap(await loadVerifiedKeypadMap(profile.id));
        const baseModel = buildEmulatorModel(map, profile);
        await loadSaved();
        const saved = restored[profile.id];
        const spec=demoInventorySpecs[profile.id], inventory=spec?.inventory(saved?.[spec.field]);
        const model=spec ? spec.model(baseModel,inventory) : baseModel;
        const state=saved ? restoreEmulatorState(model,saved) : createEmulatorState(model);
        if(spec)state[spec.field]=inventory;
        models.set(profile.id, model);
        sessions.set(profile.id, state);
        return model;
      })().catch(error => { pendingModels.delete(profile.id); throw error; }));
    }
    return pendingModels.get(profile.id);
  }

  function save() {
    for (const [id, state] of sessions) {
      if(practiceBenches.has(id)||activeCall?.job.id===id)continue;
      restored[id] = state;
    }
    const snapshot = JSON.parse(JSON.stringify({version:1, profiles:restored}));
    saveQueue = saveQueue.then(async () => {
      if (!db?.setSetting) return;
      try { await db.setSetting(storageKey, snapshot); }
      catch {
        storageUnavailable = true;
        if (!storageNotified) {
          storageNotified = true;
          toast?.('The emulator works in this tab, but this browser could not save its demo settings.');
        }
      }
    });
  }

  function update(state, focus = 'keypad') {
    if (!visibleProfile) return;
    sessions.set(visibleProfile, state);
    if(!isPracticeSite(currentModel()))save();
    paint(focus);
  }

  function clearHints() {
    hintFeedback.cancel();
    clearTimeout(hintCelebrationTimer);
    hintCelebrating = false;
    hint = null;
    hintTargetId = '';
  }

  function scrollToKeypad() {
    const target=hint?.status==='active'?app.querySelector('[data-hint-next="true"]'):app.querySelector('.emulator-keypad-stage');
    target?.scrollIntoView({block:hint?.status==='active'?'center':'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }

  function openKeypadGuides(opener){
    const model=currentModel();
    if(!model||!isVisible())return;
    const locked=practiceAccess.locked&&!isPracticeSite(model);
    const activeRoot=locked?null:sessions.get(model.id).rootId;
    const items=keypadQuickGuides(model,activeRoot,(role,id,title)=>{
      if(currentModel()!==model||!isVisible())return;
      const state=sessions.get(model.id);
      if(!locked&&(state.rootId!==role.id||state.editor?.dirty||state.confirm||state.draftOmissions)){
        toast?.('Finish or cancel the current keypad entry before starting a guide.');return;
      }
      void hintFeedback.unlock();
      resetPrompt=false;
      if(!locked){startHintRoute(id,undefined,{quick:true});return;}
      clearHints();
      hintTargetId=id;
      hint=keypadAccessHint(model,practiceAccess,role,id,title);
      paint('keypad');
      scrollToKeypad();
    });
    openQuickGuides({opener,title:shortTitle(model.profile),items});
  }

  function startHintRoute(nodeId,recordId,{scroll=true,keepAccess=false,quick=false}={}) {
    const model=currentModel();if(!model||practiceAccess.locked&&!isPracticeSite(model))return;
    const state=sessions.get(model.id);
    let result=startHints(model,state,nodeId,{recordId,fromCurrent:quick});
    const preferredZone=demoZones.get(model.id);
    if(!recordId&&result.hint.recordScope==='zone'&&preferredZone) result=startHints(model,state,nodeId,{recordId:preferredZone,fromCurrent:quick});
    if((keepAccess||quick)&&(result.hint.rootId||result.state.rootId)!==state.rootId){toast?.('This guided route needs another fictional access code. Exit to the keypad first.');return;}
    clearHints();
    hint=result.hint;
    if(quick)hint.quick=true;
    hintTargetId=nodeId;
    ++hintRunId;
    hintFeedback.start(hintRunId);
    update(result.state,'keypad');
    if(scroll)scrollToKeypad();
  }

  // Preserve touch targets and focus on repeated history taps. A change of
  // menu, role, help text or any guided session still needs the full render.
  function scrollLog(model,state,next,key) {
    if(hint||resetPrompt||storageUnavailable||isPracticeSite(model)||!isVisible()||
        !['previous','next'].includes(key)||state.eventIndex===next.eventIndex)return false;
    const before=emulatorView(model,state),after=emulatorView(model,next);
    if(before.mode!=='log'||after.mode!=='log'||before.node.id!==after.node.id||
        state.rootId!==next.rootId||before.screen.heading!==after.screen.heading||
        before.screen.note!==after.screen.note||before.editor||after.editor)return false;
    const stage=app.querySelector('.emulator-keypad-stage');
    const lcd=stage?.querySelector('.practice-lcd'),feedback=stage?.querySelector('.emulator-feedback');
    if(!lcd||!feedback||visibleProfile!==model.id)return false;
    // History changes only the LCD contents. Keep the existing live region,
    // key targets and line elements for repeated buttons on small screens.
    const lines=lcd.querySelector('.practice-lcd-lines'),values=after.screen.lines;
    if(!lines||lines.children.length!==values.length)return false;
    sessions.set(model.id,next);
    save();
    lines.classList.toggle('practice-lcd-long',values.some(text=>String(text).length>27));
    values.forEach((value,i)=>{
      const text=String(value||'\u00a0'),line=lines.children[i];
      if(line.textContent!==text)line.textContent=text;
    });
    feedback.textContent=after.feedback||next.feedback||'Use the keypad to explore. The display changes as you press its keys.';
    return true;
  }

  function handleKey(model,state,key,focus='keypad') {
    if(practiceAccess.locked&&!isPracticeSite(model)){
      const r=practiceAccessKey(practiceAccess,practiceAccessChoices(model.roots),key);practiceAccess=r.gate;
      if(r.role){
        const authorised=setEmulatorRoot(model,state,r.role);
        if(hint?.access?.id===r.role){
          sessions.set(model.id,authorised);
          startHintRoute(hint.targetId,undefined,{quick:true});
          return;
        }
        if(hint?.access)toast?.('Another practice role was selected. Choose a guide for this role.');
        clearHints();
        update(authorised,'keypad');
      }else{
        if(hint?.access)hint=keypadAccessHint(model,practiceAccess,hint.access,hint.targetId,hint.targetLabel);
        paint(focus);
      }
      return;
    }
    let justCompleted=false;
    if(hint?.status==='active')void hintFeedback.unlock();
    const next=pressEmulatorKey(model,state,key);
    if(next.loggedOut&&!isPracticeSite(model)&&(!hint||hint.quick)){clearHints();practiceAccess=newPracticeAccess();update(next,focus);return;}
    const tone=next.editor&&model.nodes[next.editor.nodeId]?.testPreview;
    if(!tone&&state.editor&&model.nodes[state.editor.nodeId]?.testPreview)preview.stop();
    if(tone&&['left','right','enter'].includes(key)&&!hint&&!isPracticeSite(model)){
      if(!preview.play(next.editor.draft))next.feedback='Audio unavailable. The selected demo is shown on the keypad.';
    }
    if(scrollLog(model,state,next,key))return;
    if(hint?.status==='active') {
      hint=advanceHints(model,hint,state,next,key);
      if(hint.event==='correct') hintFeedback.step({runId:hintRunId,completed:hint.completedSteps,total:hint.totalSteps});
      if(hint.status==='complete') {
        justCompleted=true;
        hintFeedback.complete({runId:hintRunId});
        hintCelebrating=true;
        const runId=hintRunId;
        clearTimeout(hintCelebrationTimer);
        hintCelebrationTimer=setTimeout(()=>{
          if(runId!==hintRunId)return;
          hintCelebrating=false;
          app.querySelector('.emulator-hint-confetti')?.remove();
        },2200);
      }
    }
    if(model.id===TEXECOM_DEMO_PROFILE&&!hint&&!isPracticeSite(model)){
      const level=next.trail.at(-1)?.audition;
      if(level&&!preview.play('Exit',1,level))next.feedback='Audio unavailable. The level is shown on the keypad.';
      if(key==='enter'&&['util-date','um-date'].includes(state.trail.at(-1)?.id))eliteDate='';
    }
    const networkSaved=model.id===TEXECOM_DEMO_PROFILE&&state.trail.at(-1)?.id==='util-confirm'
      &&state.trail.at(-1).cursor===1&&key==='enter'&&next.chimeCount===1;
    update(next,justCompleted?'hint-restart':focus);
    if(networkSaved&&!hint&&!isPracticeSite(model))preview.play('Chime',1);
    if(justCompleted)app.querySelector('[data-emulator-hint-guide]')?.scrollIntoView({block:'center',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    if(hint?.status==='active') {
      const nextKey=app.querySelector('[data-hint-next="true"]'), bounds=nextKey?.getBoundingClientRect();
      if(bounds&&(bounds.top<15||bounds.bottom>window.innerHeight-20))scrollToKeypad();
    }
  }

  function hintPanel(model,state) {
    if(!hint)return '';
    const active=hint.status==='active', complete=hint.status==='complete', reference=hint.status==='reference';
    const completed=Math.max(0,Number(hint.completedSteps)||0), total=Math.max(completed,Number(hint.totalSteps)||0);
    const pressesTaken=Math.max(0,Number(hint.pressesTaken) || completed);
    const percentage=complete?100:total?Math.min(100,Math.round(completed/total*100)):0;
    const recordScope=hint.recordScope, records=recordScope?(state.records[recordScope]||[]).filter(r=>!hint.recordIds||hint.recordIds.includes(r.id)):[];
    const title=hint.access?'Enter the practice code':complete?(completed?'You found it!':'This menu is already open'):reference?'Reference reached':active?'Follow the glow':'Hints paused';
    const recordLabel=recordScope==='zone'?'Practise on zone':recordScope?'Practise on '+recordScope:'';
    const confetti=complete&&hintCelebrating?`<div class="emulator-hint-confetti" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--piece:${i};--drift:${(i%2?1:-1)*(35+i*7)}px;--turn:${90+i*31}deg;--fall:${80+(i%5)*22}px"></i>`).join('')}</div>`:'';
    return `<section class="emulator-hint-guide is-${esc(hint.status)}" data-emulator-hint-guide aria-labelledby="emulator-hint-heading">${confetti}<div class="emulator-hint-header"><span class="emulator-overline">${complete?'ROUTE COMPLETE':'SHOW HINTS'}</span>${button('hint-sound',icon(hintFeedback.isEnabled()?'sound':'muted')+(hintFeedback.isEnabled()?'Sound on':'Sound off'),'emulator-hint-sound',`aria-pressed="${hintFeedback.isEnabled()}" aria-label="${hintFeedback.isEnabled()?'Mute hint sounds':'Enable hint sounds'}" data-emulator-focus="hint-sound"`)}</div><div class="emulator-hint-title">${complete?`<span class="emulator-hint-finish" aria-hidden="true">${icon('check')}</span>`:''}<div><h2 id="emulator-hint-heading">${esc(title)}</h2><p class="emulator-hint-target">${esc(hint.targetLabel||model.nodes[hintTargetId]?.label||'Chosen menu')}</p></div></div><div class="emulator-hint-next" id="emulator-hint-next" aria-live="polite" aria-atomic="true">${active?`<span>Press</span><kbd>${esc(hint.nextLabel||hint.nextKey||'the highlighted key')}</kbd><span>on the keypad below</span>`:`<strong>${complete?(completed?'You pressed every step. Try the route again to remember it.':'Choose another option to practise its route.'):reference?'This is a documented reference; its full keypad behaviour is not verified.':'A dependable button sequence is not available for this entry.'}</strong>`}</div>${hint.message?`<p class="emulator-hint-message" role="status">${esc(hint.message)}</p>`:''}${active||complete?`<div class="emulator-hint-progress"><div role="progressbar" aria-label="Keypad route progress" aria-valuemin="0" aria-valuemax="${total||1}" aria-valuenow="${completed}" aria-valuetext="${completed} of ${total} route steps complete"><span style="width:${percentage}%"></span></div><span>${complete?`${pressesTaken} key ${pressesTaken===1?'press':'presses'}`:`${completed} / ${total} route steps`}</span></div>`:''}${recordScope&&records.length&&active?`<label class="emulator-hint-record">${esc(recordLabel)}<select aria-label="${esc(recordLabel)}" data-emulator-hint-record data-emulator-focus="hint-record">${records.map(record=>`<option value="${esc(record.id)}" ${String(record.id)===String(hint.recordId)?'selected':''}>${esc(record.id)} · ${esc(recordScope==='zone'?(state.zoneNames?.[record.id]||record.label):record.label)}</option>`).join('')}</select><small>Changing the record restarts this route.</small></label>`:''}<div class="emulator-hint-actions">${hint.access?'':button('hint-restart',icon('reset')+(complete?'Try again':'Restart route'),'emulator-hint-restart','data-emulator-focus="hint-restart"')}${button('hint-stop',complete?'Keep exploring':'Stop hints','emulator-hint-stop','data-emulator-focus="hint-stop"')}</div><p class="emulator-hint-root">${hint.access?'This code only works in FINDR.':(hint.quick?'Practice role · ':'Starts at ')+esc(hint.rootLabel||'the authorised menu')+'. You press each key yourself.'}</p></section>`;
  }

  function markHintKey() {
    if(hint?.status!=='active'||!hint.nextKey)return;
    const key=[...app.querySelectorAll('[data-emulator-action="key"]')].find(item=>item.dataset.key===hint.nextKey);
    if(!key)return;
    key.classList.add('emulator-hint-key');
    key.setAttribute('data-hint-next','true');
    key.setAttribute('aria-describedby','emulator-hint-next');
    key.setAttribute('aria-label',(key.getAttribute('aria-label')||hint.nextLabel||hint.nextKey)+' — next hinted key');
    const cue=document.createElement('span');cue.className='emulator-hint-key-cue';cue.setAttribute('aria-hidden','true');cue.textContent='PRESS';key.append(cue);
  }

  function profileCard(profile, index) {
    const look = lookFor(profile);
    const screen = {heading:shortTitle(profile), lines:[profile.brand === 'Honeywell' ? 'GALAXY DIMENSION' : profile.brand === 'Texecom' ? 'Premier Elite' : profile.brand === 'Orisec' ? 'Orisec' : profile.id==='menvier-mseries' ? 'MENVIER' : profile.id==='pyronix-enforcer' ? 'PYRONIX ENFORCER' : profile.id==='ade-accenta-optima' ? 'ACCENTA / OPTIMA' : profile.id==='risco-lightsys2' ? 'RISCO LightSYS2' : profile.id==='hkc-quantum70' ? 'HKC QUANTUM 70' : 'EATON', 'Explore the menus']};
    return `<article class="practice-profile practice-tone-${index % 4} emulator-profile-card">
      <a class="practice-profile-visual" href="${href(profile.id)}" aria-label="Open ${esc(shortTitle(profile))} keypad emulator"><span class="practice-visual-caption">${esc(look.short)}</span><div class="practice-mini-holder">${emulatorFace(profile,screen,{},true)}</div></a>
      ${cardTools(href(profile.id), shortTitle(profile))}<div class="practice-profile-body"><span class="practice-overline">${esc(profile.brand)}</span><h2>${esc(shortTitle(profile))}</h2><p>${esc(look.recognition)}</p><a class="primary" href="${href(profile.id)}" aria-label="Open ${esc(shortTitle(profile))} emulator"><span class="emulator-open-full">Open emulator</span><span class="emulator-open-short" aria-hidden="true">Open</span>${icon('arrow')}</a></div>
    </article>`;
  }

  const nativeAccessLinks=Object.freeze({
    '#gent':[['#gent/sample/test-engineer','Engineer menu'],['#gent/sample/safe-setup-first','Engineering Set Up']],
    '#nano':[['#nano/sample/engineering','Engineering readouts (Customer)']],
    '#xfp':[['#xfp/sample/root3','Engineer · Level 3'],['#xfp/sample/commissioning','Commissioning']],
    '#twinflex':[['#twinflex/sample/root','Choose practice access']],
    '#minerva':[['#minerva/sample/main','Choose practice access'],['#minerva/sample/configuration','Manager configuration']],
  });
  function gridAccessActions(panel) {
    const links=nativeAccessLinks[panel.route]||[];
    const variants=panel.variants||[];
    if(!links.length&&!variants.length)return '<div class="emulator-grid-access-slot" aria-hidden="true"></div>';
    return `<details class="emulator-grid-access-slot"><summary>${variants.length?'Variants & access':'Access options'}</summary><div class="emulator-grid-access-links">${variants.map(v=>`<div class="emulator-variant-choice"><a class="primary" href="${esc(v.route)}">${esc(v.label)}</a>${cardTools(v.route,panel.title+' · '+v.label,false)}</div>`).join('')}${links.map(([route,label])=>`<a class="secondary" href="${esc(route)}">${esc(label)}</a>`).join('')}</div></details>`;
  }
  function nativeAccessActions(panel) {
    const links=nativeAccessLinks[panel.route]||[];
    return links.length?'<div class="inline-actions" aria-label="Fictional access practice">'+links.map(([route,label])=>'<a class="secondary" href="'+esc(route)+'">'+esc(label)+'</a>').join('')+'</div>':'';
  }
  function firePanelCard(panel, index) {
    return `<article class="practice-profile practice-tone-${index} emulator-profile-card emulator-fire-card">
      ${panel.variants?'':cardTools(panel.route,panel.title,!panel.id)}
      <a class="practice-profile-visual" href="${panel.route}" aria-label="Open ${esc(panel.title)} emulator"><span class="practice-visual-caption">FIRE PANEL</span><img class="practice-profile-photo" src="./panels/${panel.image}" alt="${esc(panel.title)} fire alarm control panel" loading="lazy" decoding="async"></a>
      <div class="practice-profile-body"><span class="practice-overline">${esc(panel.brand)}</span><h2>${esc(panel.title)}</h2><span class="emulator-card-scope">${esc(panel.scope)}</span><p>${esc(panel.description)}</p>${panel.variants?`<div class="emulator-variant-links emulator-list-only">${panel.variants.map(variant=>`<div class="emulator-variant-choice"><a class="primary" href="${variant.route}" aria-label="Open ${esc(panel.title)} ${esc(variant.title)} emulator">${esc(variant.label)}</a>${cardTools(variant.route,panel.title+' · '+variant.label)}</div>`).join('')}</div>`:`<a class="primary" href="${panel.route}" aria-label="Open ${esc(panel.title)} emulator"><span class="emulator-open-full">Open emulator</span><span class="emulator-open-short" aria-hidden="true">Open</span>${icon('arrow')}</a>`}${panel.variants?`<a class="primary emulator-grid-only" href="${esc(panel.route)}" aria-label="Open ${esc(panel.title)} emulator">Open ${icon('arrow')}</a>`:''}${nativeAccessActions(panel)}${gridAccessActions(panel)}</div>
    </article>`;
  }

  function landing() {
    const lowerPriorityFirePanels = new Set(['mxpro4', 'notifier-pearl']);
    const firePanels = [
      ...PUBLISHED_PANELS.filter(panel => !lowerPriorityFirePanels.has(panel.id)),
      {brand:'GENT',title:'GENT Nano', route:'#nano', image:'gent-nano.webp', scope:'Single loop · V3.xx', description:'Five-button navigation, a scrolling PIN and 16 zone indicators. Practise operator menus with guided lessons, SHOW HINTS and in-depth help.'},
      {brand:'GENT',title:'GENT Vigilon', route:'#gent', image:'gent-vigilon-4-6-loop.webp', scope:'Classic 4/6 loop · 2 km loop cards', description:'A full keyboard and four soft keys. Learn walk tests, fire and fault handling, disablements and restoration with guided lessons, SHOW HINTS and help.'},
      {brand:'C-TEC',title:'CFP Standard', route:'#fire-panel/c-tec-cfp-standard', image:'c-tec-cfp-standard.webp', scope:'Conventional · 8-zone practice', description:'Explore the accurate Standard fascia, remove its simulated cover and use the documented access-level-3 controls with guided lessons.'},
      {brand:'Kentec',title:'Sigma CP', route:'#fire-panel/kentec-sigma-cp', image:'kentec-sigma-cp.webp', scope:'Conventional · 8-zone practice', description:'Explore the accurate Sigma CP fascia, open the simulated cover for Write Enable and practise documented level-3 settings and everyday call-outs.'},
      {brand:'C-TEC',title:'XFP', route:'#xfp', image:'c-tec-xfp-32-zone.webp', scope:'Addressable · Apollo XP95 practice', variants:[{title:'16-zone plastic',label:'16 zone',route:'#xfp/variant/16'},{title:'32-zone metal',label:'32 zone',route:'#xfp/variant/32'}],description:'Choose the 16-zone plastic or 32-zone metal cabinet. Explore installer level 3, device/zone options and source-linked call-outs; Apollo / Hochiki family manuals remain separately scoped.'},
      {brand:'Fike',title:'TWINFLEXpro²', route:'#twinflex', image:'fike-twinflexpro2.webp', scope:'Two-wire · 8-zone · V3.00+', description:'Practise the real fascia controls, engineer access and Write Enable, with source-backed installer menus, hints and service tasks.'},
      {brand:'Tyco',title:'Minerva MX / MX2', route:'#minerva', image:'tyco-minerva-mx2.webp', scope:'Firmware 5.0 · Issue 5 manual', variants:[{title:'Minerva MX fascia',label:'MX',route:'#minerva/variant/mx'},{title:'Minerva MX2 fascia',label:'MX2',route:'#minerva/variant/mx2'}],description:'Explore the documented MX / MX2 menus, event log, isolations and service options. Find a menu and follow the highlighted next key with HINTS on a fictional training panel.'},
      ...PUBLISHED_PANELS.filter(panel => lowerPriorityFirePanels.has(panel.id)),
    ];
    app.innerHTML = `<section class="emulator-page emulator-landing" data-emulator-root data-emulator-layout="${landingLayout}">
      <div class="emulator-landing-head"><div><div class="eyebrow">FINDR / EMULATORS</div><h1>Learn the panel.<br><em>Try the controls.</em></h1><p>Choose a fire panel or intruder keypad. Explore the controls on a fictional site. <span class="emulator-shortcut-hint">Use the house + icon to save an emulator to your Home Screen.</span> Use the pencil to make a custom copy.</p></div><div class="emulator-intro"><span class="emulator-live-label">FREE PRACTICE + GUIDED HINTS</span><h2>Your own demo panel.</h2><p>Explore freely or follow a guided task. SHOW HINTS highlights the next button, and you press every key yourself.</p></div></div>
      <section class="menu-search-panel emulator-quick-open" aria-labelledby="emulator-quick-label"><label id="emulator-quick-label" for="emulator-quick-model">Find a model and open it</label><div class="menu-search-row"><input id="emulator-quick-model" type="search" placeholder="e.g. Taktis, MxPro 5 or Galaxy" autocomplete="off"></div><div data-emulator-quick-results></div></section>
      ${calloutPanel()}
      ${recentPanel()}
      <div class="emulator-library-toolbar"><span>${firePanels.length + profiles.length} panel &amp; keypad families</span><a class="secondary emulator-custom-library" href="#emulator/custom">Build or edit a keypad</a><div class="emulator-layout-switch" role="group" aria-label="Emulator library layout">${['grid','list'].map(value=>button('layout',icon(value)+(value==='grid'?'Grid':'List'),'emulator-layout-choice',`data-emulator-layout-choice="${value}" aria-pressed="${landingLayout===value}"`)).join('')}</div></div>
      <section class="emulator-family-section" aria-labelledby="emulator-fire-heading"><div class="emulator-choice-heading"><h2 id="emulator-fire-heading">Fire panels</h2><span>${firePanels.length} panel emulators · Offline practice</span></div><div class="practice-profiles emulator-fire-profiles">${firePanels.map(firePanelCard).join('')}</div></section>
      <section class="emulator-family-section" aria-labelledby="emulator-intruder-heading"><div class="emulator-choice-heading"><h2 id="emulator-intruder-heading">Intruder keypads</h2><span>${profiles.length} panel families · UK focus</span></div><div class="practice-profiles">${profiles.map(profileCard).join('')}</div></section>
      ${experimentalDivider()}
      <div class="emulator-guide-row"><section><span>01</span><h3>Choose your panel</h3><p>Check the model and use the practice access shown in its trainer. Each panel has its own menus and controls.</p></section><section><span>02</span><h3>Use the controls</h3><p>Follow SHOW HINTS for the next button or explore without guidance. Read each selection before you confirm or cancel it.</p></section><section><span>03</span><h3>Check the behaviour</h3><p>The current screen shows its source and any unresolved detail. Reference-only entries remain labelled; physical-panel verification is pending.</p></section></div>
      <div class="emulator-other-tools"><div><h2>Want a task to follow?</h2><p>${profiles.reduce((count,profile)=>count+profile.tasks.length,0)} guided intruder exercises are available. Open a fire panel above for its supported practice and source notes.</p></div><div><a class="secondary" href="#practice">Intruder exercises ${icon('arrow')}</a><a class="secondary" href="#menus">Menu reference ${icon('book')}</a></div></div>
      <p class="emulator-footer-note">All readings, events and configuration values are fictional. FINDR does not connect to a panel. The exact model, software and fitted devices can change a real panel’s available menus.</p>
      <a class="secondary" href="./test-builds/index.html">Manual-based test builds →</a>
    </section>`;
    const field=app.querySelector('#emulator-quick-model'), result=app.querySelector('[data-emulator-quick-results]');
    const categories={fire:'Fire',security:'Intruder',access:'Access control',cctv:'CCTV',warden:'Warden call'};
    const normal=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
    // Model search also opens standalone trainers that have no Menu Maps entry.
    const trainersOnly=[
      {id:'advanced-go',title:'Advanced Go',category:'fire'},
      {id:'dsc-powerseries-neo-hs2032',title:'DSC PowerSeries Neo HS2032 · HS2LCD',category:'security'},
    ].map(t=>({...t,route:experimentalLab+'#build/'+t.id}));
    const ranks=[...MENU_MAP_CATALOGUE,...trainersOnly].map(f=>({f,title:normal(f.title),key:normal(f.id),route:normal(f.route)}));
    const update=()=>{
      const q=normal(field.value);if(!q){result.innerHTML='';return;}
      const hits=ranks.filter(x=>x.title.includes(q)||x.key.includes(q)||x.route.includes(q)).sort((a,b)=>Number(b.title.startsWith(q)||b.key===q)-Number(a.title.startsWith(q)||a.key===q));
      result.innerHTML=hits.length?`<p class="menu-results-caption" role="status">${hits.length} matching ${hits.length===1?'model':'models'}${hits.length>20?' · Showing the first 20':''}</p><ul class="menu-model-list">${hits.slice(0,20).map(({f})=>`<li><a href="${esc(f.route)}"><strong>${esc(f.title)}</strong><small>${esc(categories[f.category]||f.category)} · Open emulator</small></a>${f.mapKind?`<a href="#menus/${encodeURIComponent(f.id)}" aria-label="${esc(f.title)} menu map">Map →</a>`:''}</li>`).join('')}</ul>`:'<p class="menu-results-caption" role="status">No matching emulator. Try a shorter model name.</p>';
    };
    field.addEventListener('input',update);
    field.addEventListener('keydown',e=>{if(e.key==='Enter'){const first=result.querySelector('a');if(first){e.preventDefault();first.click();}}});
    attachExperimentalDivider(app);
    void loadLayout();
  }

  function rememberExpanded() {
    if (!visibleProfile) return;
    if (app.querySelector('[data-emulator-profile]')?.dataset.emulatorProfile !== visibleProfile) return;
    const state = {};
    for (const element of app.querySelectorAll('details[data-emulator-details]')) state[element.dataset.emulatorDetails] = element.open;
    expanded.set(visibleProfile, state);
  }

  function opened(id, initial = false) {
    return (expanded.get(visibleProfile)?.[id] ?? initial) ? ' open' : '';
  }

  function focusSnapshot(preferred) {
    const active = document.activeElement;
    const name = preferred || active?.dataset?.emulatorFocus;
    const selection = active?.matches?.('input,textarea') && typeof active.selectionStart === 'number' ? [active.selectionStart, active.selectionEnd] : null;
    return {name, selection};
  }

  function restoreFocus(snapshot) {
    if (!snapshot.name) return;
    const element = [...app.querySelectorAll('[data-emulator-focus]')].find(item => item.dataset.emulatorFocus === snapshot.name);
    element?.focus({preventScroll:true});
    if (snapshot.selection && element?.setSelectionRange) {
      try { element.setSelectionRange(...snapshot.selection); } catch { /* Number/select inputs have no selection. */ }
    }
  }

  function sourceLinks(model, refs) {
    return distinct((refs || []).map(ref => JSON.stringify(ref))).map(encoded => {
      const ref = JSON.parse(encoded), source = model.map.sources.find(item => item.id === ref.sourceId);
      const url = source && sourceUrl(source, ref);
      if (!source || !url) return '';
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(source.edition || source.title)}</strong><span>Printed p${esc(ref.printedPage)} · PDF p${esc(ref.pdfPage)} ↗</span></a>`;
    }).join('');
  }

  function evidence(model, view) {
    const node = view.node, sourceNode = model.map._byId.get(node?.sourceNodeId || node?.id);
    const evidence = view.evidence || {};
    const pathIds = new Set((view.path || []).map(item => item.id));
    if (sourceNode) for (const item of menuBreadcrumbs(model.map, sourceNode.id)) pathIds.add(item.id);
    const gaps = model.map.gaps.filter(gap => gap.affectedNodeIds?.some(id => pathIds.has(id)));
    const conditions = distinct(evidence.conditions || sourceNode?.conditions || []);
    const notes = distinct(evidence.notes || sourceNode?.notes || []);
    return `<details class="emulator-detail" data-emulator-details="evidence"${opened('evidence')}><summary>${icon('book')} Sources &amp; accuracy <span>${gaps.length ? gaps.length + ' checks' : 'This screen'}</span></summary><div class="emulator-detail-content"><p class="emulator-baseline">${esc(model.map.baseline)}</p>${sourceNode?.summary ? `<p>${esc(sourceNode.summary)}</p>` : ''}${conditions.length ? `<h3>When this applies</h3><ul>${conditions.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}${notes.length ? `<h3>Behaviour notes</h3><ul>${notes.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}<div class="emulator-source-links">${sourceLinks(model, evidence.sourceRefs || sourceNode?.sourceRefs)}</div>${gaps.map(gap => `<section class="emulator-evidence-gap"><strong>${esc(gap.title)}</strong><p>${esc(gap.question)}</p><small>${esc(gap.neededEvidence)}</small></section>`).join('')}<p class="emulator-small">Menus follow the cited edition. Screen spacing and fictional site data are adapted for FINDR; physical-panel verification is pending.</p><a class="emulator-text-link" href="#menus/${encodeURIComponent(model.id)}${sourceNode ? '/' + encodeURIComponent(sourceNode.id) : ''}">Open full source entry →</a></div></details>`;
  }

  function demoAddress(model, view) {
    const profile = model.profile;
    const requested = demoZones.get(model.id);
    if (profile.zones.some(zone => zone.address === requested)) return requested;
    return view.zone?.address || profile.zones[0]?.address;
  }

  // Field conditions sit outside the keypad. Only the fascia can accept an
  // inventory, run a load test, or reset RF records.
  function diagnosticActions(model,state,view) {
    if(practiceAccess.locked||isPracticeSite(model)||state.loggedOut||state.confirm||hint?.status==='active')return [];
    const id=view.node.id;
    if(model.id===TEXECOM_DEMO_PROFILE&&['util-confirm','util-rkp'].includes(id)){
      return [state.runtimeState.network?.lost?['restore','Restore keypad 2']:['lose','Lose keypad 2']];
    }
    if(model.id===GALAXY_DEMO_PROFILE&&(id==='galaxy-61.1.4'||state.trail.at(-1).standbyWarning)){
      const p=galaxySupply(state);
      return [p.extra?['unload','Remove load']:['load','Add load'],p.weak?['replace','Replace battery']:['weak','Weak battery']];
    }
    const device=ionTransmitter(id);
    if(model.id===SCANTRONIC_DEMO_PROFILE&&device){
      if(!model.config.ionDevices[device]){
        const label={radio:'PIR',radioKeypad:'i-RK01',radioArming:'KEY-RAS'}[device];
        return state.armed||state.alarm||state.walk.running?[]:[['fit','Fit demo '+label]];
      }
      return state.runtimeState.radioLoss?.[id]?[['reconnect','Restore signal']]:[['low','Weak signal'],['high','Strong signal'],['disconnect','Lose signal']];
    }
    return [];
  }
  function timerPreview(state,view){
    const date=eliteDate||elitePreviewDate(state),day=eliteDay(state,date);
    if(!day)return '';
    const rows=day.rows.filter(row=>!view.node.txTimer||view.context.schedule===row.id);
    return '<section class="field-bench elite-calendar" aria-label="Saved timer preview" data-elite-preview>'+
      '<div class="field-caption"><strong>Saved schedule</strong><span>'+day.weekday+(day.holiday?' · Holiday':'')+'</span></div>'+
      '<label>Try a date <input type="date" min="2000-01-01" max="2099-12-31" data-elite-date data-emulator-focus="elite-date" value="'+esc(date)+'"></label>'+
      rows.map(row=>{
        const changes=row.edges.map(item=>item.slot.toUpperCase()+' '+item.time+' '+(item.edge==='on'?'On':'Off')+
          (!item.enabled?' (holiday skip)':item.chime?' *':''));
        const links=[row.arm.length?'Arm '+row.arm.join(''):'',row.disarm.length?'Disarm '+row.disarm.join(''):'',
          row.locks.length?'Time lock '+row.locks.join(', '):'',row.on?'Manual On':''].filter(Boolean);
        return '<div class="elite-day-row"><b>T'+row.id+'</b><span>'+esc(changes.join(' · ')||'No change')+
          (links.length?'<small>'+esc(links.join(' · '))+'</small>':'')+'</span></div>';
      }).join('')+'<small>Confirmed times only. * marks a chime. This preview leaves the clock, areas and user access unchanged.</small></section>';
  }
  function diagnosticPanel(model,state,view){
    if(![TEXECOM_DEMO_PROFILE,GALAXY_DEMO_PROFILE,SCANTRONIC_DEMO_PROFILE].includes(model.id)||
        practiceAccess.locked||isPracticeSite(model)||state.loggedOut||state.confirm||hint?.status==='active')return '';
    if(model.id===TEXECOM_DEMO_PROFILE&&(view.node.txTimer||view.node.txHoliday||view.node.txAssignment||view.node.txLock||view.node.id==='um-override'))return timerPreview(state,view);
    const actions=diagnosticActions(model,state,view),id=view.node.id;
    let title,status,warning,art,picker='',controls=[];
    if(actions.length){
      let image;
      if(model.id===TEXECOM_DEMO_PROFILE){
        image='texecom-premier-elite-lcdlp-keypad';
        title='Network 1 · Keypad 2';
        warning=!!state.runtimeState.network?.lost;
        status=warning?'No response':'Online';
      }else if(model.id===GALAXY_DEMO_PROFILE){
        image='honeywell-galaxy-dimension';
        const p=galaxySupply(state);
        title='RIO 100 · '+p.size+' Ah';
        warning=p.extra||p.weak;
        status=(p.extra?'Extra load':'Normal load')+' · '+(p.weak?'weak battery':'good battery');
      }else{
        image='eaton-scantronic-i-on-series';
        title={radio:'PIR 010',radioKeypad:'i-RK01',radioArming:'KEY-RAS'}[ionTransmitter(id)];
        const lost=state.runtimeState.radioLoss?.[id];
        const latest=state.runtimeState.strengths?.[id];
        warning=lost||latest?.[0]===1;
        status=actions[0][0]==='fit'?'Not fitted':lost?'Link down · no updates':latest===null?'Waiting for sample':warning?'Weak signal':'Linked';
      }
      art='<img src="./panels/'+image+'.webp" alt="">';
      controls=actions.map(([action,label])=>['demo-condition',label,'data-condition="'+action+'"']);
      // A real zone transition updates the receiver and the input record.
      // The preset signal samples above only exercise the receiver.
      if(model.id===SCANTRONIC_DEMO_PROFILE&&ionTransmitter(id)==='radio'&&
          model.config.ionDevices.radio&&!state.runtimeState.radioLoss?.[id]&&state.zoneStates['010']==='secure'){
        controls.unshift(['field-pulse','Walk past PIR','data-field-zone="010"']);
      }
    }else if(view.mode==='zones'||state.walk.running||model.id===TEXECOM_DEMO_PROFILE&&id==='um-chime'){
      const address=state.walk.running?demoAddress(model,view):view.zone?.address;
      if(!address||!Object.hasOwn(state.zoneStates,address))return '';
      const zone=model.profile.zones.find(z=>z.address===address);
      const pir=/PIR/i.test(zone?.name||state.zoneNames[address]);
      const current=state.zoneStates[address],secure=current==='secure';
      const lost=model.id===SCANTRONIC_DEMO_PROFILE&&address==='010'&&state.runtimeState.radioLoss?.['i-test-signal-strengths-detectors'];
      title=address+' · '+state.zoneNames[address];
      warning=!secure||lost;
      status=lost?'No link · restore in Signal Strengths':({active:'Active',secure:'Secure',tamper:'Cover open'})[current];
      if(state.walk.running){
        status+=state.walk.hits.includes(address)?' · tested':state.walk.allowed.includes(address)?' · untested':' · outside test';
        picker='<select data-field-pick data-emulator-focus="field-pick" aria-label="Walk test device">'+model.profile.zones.map(z=>'<option value="'+esc(z.address)+'" '+(address===z.address?'selected':'')+'>'+esc(z.address+' · '+state.zoneNames[z.address])+'</option>').join('')+'</select>';
      }
      art=model.id===TEXECOM_DEMO_PROFILE&&pir?'<img src="./devices/texecom-capture-'+(zone?.wireless?'wireless':'wired')+'-wall.webp" alt="">':
        '<i class="field-sensor '+(pir?'pir ':'')+current+'" aria-hidden="true"></i>';
      if(!lost){
        const input='data-field-zone="'+esc(address)+'" ';
        if(!secure)controls.push(['field-state',current==='tamper'?'Refit cover':pir?'Clear movement':'Close contact',input+'data-field-status="secure"']);
        else {
          controls.push(['field-state',pir?'Move in front':'Open contact',input+'data-field-status="active"']);
          controls.push(['field-pulse',pir?'Walk past':'Open & close',input]);
          controls.push(['field-state','Lift cover',input+'data-field-status="tamper"']);
        }
      }
    }else return '';
    const recent=state.events.filter(e=>e.simulated).slice(0,2).map(e=>esc(e.label)+(e.zone?' '+esc(e.zone):'')).join(' · ');
    return '<section class="field-bench" data-demo-diagnostics aria-label="Simulated field conditions" data-indicator="'+(warning?'check':'normal')+'">'+
      '<div class="field-caption"><strong>'+esc(title)+'</strong><span role="status">'+esc(status)+'</span></div>'+picker+
      '<div class="field-taps">'+controls.map(([action,label,attrs],i)=>button(action,(i?'':art)+esc(label),'field-tap',attrs+' data-emulator-focus="condition-'+i+'"')).join('')+'</div>'+
      '<small>Demo'+(recent?' · '+recent:' · Watch the keypad as you test the device')+'</small></section>';
  }
  function diagnosticAction(model,state,view,condition,focus){
    if(!diagnosticActions(model,state,view).some(([key])=>key===condition))return;
    clearHints();
    if(condition!=='fit')return update(applyFieldCondition(model,state,condition),focus);
    const id=view.node.id,device=ionTransmitter(id);
    // A transmitter fitted from a signal report joins the normal inventory.
    // Keep the current screen, prior zone data and other transmitters.
    const inventory=changeScantronicDemoInventory(state.scantronicInventory,device,true);
    const nextModel=scantronicDemoModel(model,inventory);
    const next=openEmulatorNode(nextModel,restoreEmulatorState(nextModel,state),id);
    next.scantronicInventory=inventory;
    if(device==='radio')demoZones.set(model.id,'010');
    next.feedback='Transmitter fitted to the demo. Compare weak and strong samples.';
    models.set(model.id,nextModel);return update(next,focus);
  }
  function intruderDemoInventoryPanel(model,state) {
    const spec=demoInventorySpecs[model.id];
    if(!spec)return '';
    const inventory=spec.inventory(state[spec.field]),editable=canEditGalaxyDemo(state,Boolean(hint));
    const rows=spec.rows.map(([id,label,note])=>{
      const adding=!inventory[id],blocked=!editable||spec.blocked(inventory,id);
      return `<div class="galaxy-demo-device"><span><strong>${esc(label)}</strong><small>${esc(note)}</small></span>${button('inventory-device',(adding?'Add ':'Remove ')+esc(label),'secondary',`data-device="${id}" data-add="${adding}" data-emulator-focus="inventory-${id}" ${blocked?'disabled':''}`)}</div>`;
    }).join('');
    return `<section class="emulator-demo-panel" aria-label="Demo devices"><div class="emulator-card-heading"><div><span class="emulator-overline">${esc(spec.board)}</span><h2>Demo devices</h2></div></div><div class="galaxy-demo-devices">${rows}</div><p class="emulator-small">${!editable?'Return to the starting keypad menu, unset the demo and finish any active guide or test to change devices.':esc(spec.note)+' These controls do not reproduce hardware enrolment.'}</p></section>`;
  }

  function demoPanel(model, state, view) {
    const profile = model.profile, address = demoAddress(model, view);
    const zone = profile.zones.find(item => item.address === address);
    const status = state.zoneStates?.[address] || 'secure';
    const omissions = profile.zones.filter(item => state.omittedZones?.[item.address]);
    const outputSource = view.outputStates || state.outputs || state.bell || {};
    const outputEntries = Object.entries(outputSource).filter(([, value]) => typeof value === 'boolean');
    const outputs = outputEntries.length ? outputEntries : [['Bell',false],['Strobe',false]];
    const walk = Boolean(view.walk?.running || state.walkRunning || state.walk?.running);
    const hits = view.walk?.hits || state.walkHits || state.walk?.hits || [];
    const armed = view.panel?.armed ?? state.armed ?? state.armState ?? state.panel?.armed;
    const armLabel = typeof armed === 'string' ? armed : armed ? (view.panel?.armingMode || 'Set') : 'Unset';
    return `<section class="emulator-demo-panel"><div class="emulator-card-heading"><div><span class="emulator-overline">FICTIONAL SITE</span><h2>Demo panel</h2></div><span class="emulator-state-pill">${esc(armLabel)}</span></div>
      ${zone ? `<label class="emulator-field-label" for="emulator-zone">Detector input<select id="emulator-zone" data-emulator-zone-select data-emulator-focus="zone-select">${profile.zones.map(item => `<option value="${esc(item.address)}" ${item.address === address ? 'selected' : ''}>${esc(item.address)} · ${esc(state.zoneNames?.[item.address] || item.name)}${item.demoDeviceLabel ? ' · '+esc(item.demoDeviceLabel) : ''}</option>`).join('')}</select></label><div class="emulator-zone-buttons">${[['secure','Secure'],['active','Active'],['tamper','Tamper']].map(([id,label]) => button('zone-state',label,`emulator-zone-button ${status === id ? 'is-selected' : ''}`,`data-state="${id}" data-emulator-focus="zone-${id}" aria-pressed="${status === id}"`)).join('')}</div>${button('pulse-zone','Trigger detector, then restore', 'secondary emulator-pulse', 'data-emulator-focus="pulse"')}<p class="emulator-small">Changes the input seen by this simulated panel, including status and active walk tests.</p>` : ''}
      <div class="emulator-site-summary"><div><span>Omitted zones</span><strong>${omissions.length ? omissions.map(item => esc(item.address)).join(', ') : 'None'}</strong></div><div><span>Walk test</span><strong>${walk ? 'Running · ' + hits.length + ' detected' : 'Stopped'}</strong></div><div><span>Alarm</span><strong class="${view.panel?.alarm ? 'emulator-output-on' : ''}">${view.panel?.alarm ? 'Active in demo' : 'Clear'}</strong></div><div><span>Chime</span><strong>${view.panel?.chime ? 'On' : 'Off'}</strong></div>${outputs.map(([name,on]) => `<div><span>${esc(name)}</span><strong class="${on ? 'emulator-output-on' : ''}">${on ? 'On in demo' : 'Off'}</strong></div>`).join('')}</div>
    </section>`;
  }

  function currentScreen(model, state, view) {
    const root = model.roots.find(item => item.id === state.rootId);
    const path = (view.path || []).filter(item => item.label);
    const node = view.node;
    const label = view.screen?.heading || node?.label || root?.label || 'Menu';
    const mode = view.mode || state.mode;
    const referenceOnly = view.evidence?.status === 'reference-only' || ['info','unsupported','reference'].includes(mode);
    const helper = view.screen?.note || '';
    const sourceId = model.map._byId.has(node?.sourceNodeId || node?.id) ? node.sourceNodeId || node.id : '';
    return `<section class="emulator-current"><div class="emulator-card-heading"><span class="emulator-overline">CURRENT SCREEN</span><span class="emulator-mode-label ${referenceOnly ? 'is-reference' : ''}">${referenceOnly ? 'Reference / evidence gap' : mode === 'menu' ? 'Menu navigation' : mode === 'selector' ? 'Choose a record' : 'Interactive demo'}</span></div><h2>${esc(label)}</h2><div class="emulator-breadcrumb" aria-label="Current keypad menu path">${path.length ? path.map(item => `<span>${esc(item.label)}</span>`).join('<i aria-hidden="true">›</i>') : `<span>${esc(root?.label || '')}</span>`}</div>${helper ? `<p>${esc(helper)}</p>` : ''}${editorValue(view)}${view.editor?.kind === 'text' ? textEditor(model,state,view) : ''}${(view.lastReport || state.lastReport)?.text ? button('show-report','View last demo printout','secondary emulator-pulse','data-emulator-focus="show-report"') : ''}<div class="emulator-current-links"><a href="#practice/${encodeURIComponent(model.id)}">Guided exercises</a><a href="#menus/${encodeURIComponent(model.id)}${sourceId ? '/' + encodeURIComponent(sourceId) : ''}">Menu reference</a></div></section>`;
  }

  function editorValue(view) {
    const editor=view.editor;
    if(view.node?.testPreview&&editor)return `<div class="emulator-value"><span>Sound preview only</span><strong>${esc(editor.draft)}</strong></div>`;
    if(!editor){
      if(view.setting)return `<div class="emulator-value"><span>${view.record ? esc(view.record.label || view.record.id)+' · ' : ''}Current value in demo</span><strong>${esc(view.setting.label || plain(view.setting.value)) || '—'}</strong></div>`;
      return view.record ? `<div class="emulator-value"><span>Selected record</span><strong>${esc(view.record.label || view.record.id)}</strong></div>` : '';
    }
    const choice=editor.choices?.[editor.kind==='flags'?editor.cursor:editor.choiceIndex];
    const value=choice ? `${choice.code != null ? choice.code + ' ' : ''}${choice.label}${editor.kind==='flags'?' · '+(editor.draft?.[choice.id]?'On':'Off'):''}` : editor.draft;
    return `<div class="emulator-value"><span>${view.record ? esc(view.record.label || view.record.id) + ' · ' : ''}Unconfirmed ${editor.kind === 'flags' ? 'options' : 'value'}</span><strong>${esc(plain(value)) || '—'}</strong>${Number.isFinite(editor.min) || Number.isFinite(editor.max) ? `<small>Documented range: ${esc(editor.min ?? '—')} to ${esc(editor.max ?? '—')}${editor.units ? ' ' + esc(editor.units) : ''}</small>` : ''}</div>`;
  }

  function textEditor(model,state,view) {
    const editor = view.editor || {};
    const text = editor.draft ?? '';
    const helperCommit = editor.textMode === 'orisec-picker';
    return `<div class="emulator-text-entry"><label class="emulator-field-label" for="emulator-text">FINDR typing helper<input id="emulator-text" type="text" value="${esc(text)}" ${Number.isInteger(editor.maxLength) ? `maxlength="${editor.maxLength}"` : ''} data-emulator-text data-emulator-focus="text-entry" autocomplete="off" spellcheck="false"></label>${helperCommit ? `<div class="emulator-text-actions">${button('apply-text','Apply text','secondary','data-emulator-focus="apply-text"')}<span>FINDR helper</span></div>` : ''}<p class="emulator-small">This helper enters the demo text. ${esc(view.screen?.note || 'Use the key shown on the display to accept or cancel it.')} The typing helper is separate from the physical keypad.</p></div>`;
  }

  function searchPanel(model) {
    const query = queries.get(model.id) || '';
    return `<details class="emulator-detail emulator-search" data-emulator-details="search"${opened('search')}><summary>${icon('search')} Find a menu <span>FINDR helper</span></summary><div class="emulator-detail-content"><p>Find a documented label or number, then place the keypad on that route. You can also reach it using the keypad alone.</p><label class="emulator-field-label" for="emulator-search">Menu name, number or task<input id="emulator-search" type="search" value="${esc(query)}" placeholder="Try “zone type” or “walk test”…" data-emulator-search data-emulator-focus="search" autocomplete="off"></label><div class="emulator-search-phrases">${['omit zone','zone type','walk test','event log'].map(text => button('phrase',esc(text),'emulator-phrase',`data-value="${esc(text)}"`)).join('')}</div><div data-emulator-results></div></div></details>`;
  }

  function historyPanel(model,state,view) {
    const events = Array.isArray(state.events) ? state.events : [];
    const changes = view.changes || Object.entries(state.values || {}).map(([key,value])=>({key,value,label:model.nodes[key]?.label || key}));
    return `<details class="emulator-detail" data-emulator-details="activity"${opened('activity')}><summary>Demo activity <span>${changes.length} stored fields</span></summary><div class="emulator-detail-content"><p>Changes belong to this fictional panel and stay on this device. The panel’s own event-log menus are available on the keypad.</p>${events.length ? `<ol class="emulator-activity-list">${events.slice(0,8).map(event => `<li><strong>${esc(event.label || event.text || event.message || event.description || event.event || 'Demo event')}</strong>${event.zone ? `<span>Zone ${esc(event.zone)}</span>` : ''}${event.time ? `<span>${esc(event.time)}</span>` : ''}</li>`).join('')}</ol>` : '<p class="emulator-small">No new demo events yet. Try a zone input or a simulated menu action.</p>'}${changes.length ? `<details class="emulator-stored-values"><summary>Stored settings</summary><dl>${changes.slice(0,50).map(change => `<div><dt>${esc(change.label || change.key)}${change.record ? '<br>' + esc(plain(change.record)) : ''}</dt><dd>${esc(plain(change.value))}</dd></div>`).join('')}</dl>${changes.length > 50 ? '<p class="emulator-small">The first 50 stored fields are shown here. Open the setting on the keypad to see its current value.</p>' : ''}</details>` : ''}</div></details>`;
  }

  function reportPanel(state,view) {
    const report=view.lastReport || state.lastReport;
    if(!report?.text)return '';
    return `<details class="emulator-detail emulator-report" data-emulator-details="report"${opened('report',true)}><summary>${icon('book')} Demo print preview <span>Local report</span></summary><div class="emulator-detail-content"><h3>${esc(report.title || 'FINDR demo report')}</h3><p>This printout contains the fictional panel’s current data. You can copy it or save it as a text file.</p><label class="emulator-field-label" for="emulator-report-text">Report text<textarea id="emulator-report-text" rows="9" readonly data-emulator-report-text data-emulator-focus="report-text">${esc(report.text)}</textarea></label><div class="emulator-report-actions">${button('copy-report','Copy report','secondary','data-emulator-focus="copy-report"')}${button('download-report','Download .txt','secondary','data-emulator-focus="download-report"')}</div></div></details>`;
  }

  function virtualPracticePanel(model){
    const spec=practiceSites.get(model.id);
    if(!spec||!isPracticeSite(model)&&!virtualSiteFor(location,'main'))return '';
    const bar='<section class="emulator-session-bar" aria-label="Practice site"><div class="emulator-session-copy">';
    if(!isPracticeSite(model))return bar+'<strong>Virtual sites</strong><span>Practise tracing a fault on a separate fictional site.</span></div>'+button('shop-open',esc(spec.open),'secondary','data-emulator-focus="shop-open"')+'</section>';
    const tamper=practiceSnapshots.get(model.id)?.status==='tamper';
    const walking=sessions.get(model.id)?.walk?.running===true;
    const tests=spec.testPoints?.map(([zone,label])=>button('shop-test',esc(label),'secondary','data-zone="'+esc(zone)+'" data-emulator-focus="shop-test-'+esc(zone)+'" '+(walking?'':'disabled'))).join('')||'';
    return bar+'<strong>'+esc(spec.title)+'</strong><span>'+esc(spec.point)+' · '+(tamper?esc(spec.fault||'Tamper simulated'):esc(spec.normal||'Secure'))+' · '+esc(spec.menus)+'</span>'+(tests?'<span>Start Walk Test on the keypad to test the two fictional inputs.</span>':'')+'</div><div class="emulator-report-actions">'+tests+
      button('shop-status',esc(tamper?spec.restore:spec.simulate),'secondary','data-emulator-focus="shop-status" data-status="'+(tamper?'secure':'tamper')+'" '+(practicePending.has(model.id)?'disabled':''))+
      button('shop-close','Back to training bench','secondary','data-emulator-focus="shop-close"')+'</div></section>';
  }

  function paint(focus) {
    const model = currentModel(); if (!model || !isVisible()) return;
    rememberExpanded();
    const snapshot = focusSnapshot(focus), state = sessions.get(model.id), view = emulatorView(model,state);
    if(!view.node.testPreview||!view.editor)preview.stop();
    scheduleSample(model,state);
    const profile = model.profile, look = lookFor(profile), root = model.roots.find(item => item.id === state.rootId);
    const locked=practiceAccess.locked&&!isPracticeSite(model);
    const screen = locked?practiceAccessScreen(practiceAccess,profile.enterLabel):view.screen || {heading:'Keypad emulator',lines:['Choose a menu','Press Enter']};
    app.innerHTML = `<section class="emulator-page" data-emulator-root data-emulator-profile="${esc(model.id)}" data-emulator-display="${compactKeypad?'keypad':'all'}" data-practice-locked="${locked}">
      <div class="emulator-topline"><a class="back" href="${href()}">← All emulators</a><span class="emulator-save-state">${activeCall?'Call-out · temporary practice':storageUnavailable ? 'Demo saved in this tab only' : 'Demo settings remembered on this device'}</span></div>
      <div class="emulator-heading"><div><div class="eyebrow">FREE-USE KEYPAD EMULATOR</div><h1>${esc(shortTitle(profile))}</h1><p>${esc(look.model)} style · ${locked?'Awaiting practice code':esc(root?.role || 'Authorised access')+' session'}</p></div><label class="emulator-profile-switch">Keypad<select data-emulator-profile-select data-emulator-focus="profile-select" aria-label="Choose keypad family">${profiles.map(item => `<option value="${esc(item.id)}" ${item.id === profile.id ? 'selected' : ''}>${esc(shortTitle(item))}</option>`).join('')}</select></label></div>
      <div class="emulator-session-bar"><div class="emulator-session-copy"><strong>${locked?'Enter the code on the keypad':esc(root?.edition || 'Manual-based menu')}</strong><span>${locked?'Use FINDR’s fictional access codes below. Real panel codes and access procedures vary.':'Practice access active. Leave using the keypad to change access; fictional settings are retained.'}</span></div>${!isPracticeSite(model)?`<details class="emulator-practice-codes" data-emulator-details="codes"${opened('codes')}><summary>FINDR practice codes</summary><p>These are invented for this simulation, not real PINs.</p><dl>${practiceAccessChoices(model.roots).map(c=>`<div><dt>${esc(c.label)}</dt><dd><kbd>${c.code}</kbd></dd></div>`).join('')}</dl></details>`:''}${isPracticeSite(model)?'':button('reset-prompt',icon('reset')+' Reset demo','emulator-reset-button','data-emulator-focus="reset"')}</div>
      ${resetPrompt ? `<div class="emulator-reset-confirm" role="alert"><div><strong>Reset this demo panel?</strong><p>This clears this keypad’s fictional settings and events, then starts a fresh session.</p></div><div>${button('confirm-reset','Reset this demo','danger','data-emulator-focus="confirm-reset"')}${button('cancel-reset','Keep my demo','secondary','data-emulator-focus="cancel-reset"')}</div></div>` : ''}
      ${virtualPracticePanel(model)}${!locked&&!isPracticeSite(model)?register(keypadDirectory(model,state)):''}
      ${activeCall?`<details class="emulator-recent"><summary>${esc(activeCall.job.title)} · Brief</summary><p>${esc(activeCall.job.brief)}</p></details>`:''}
      ${helpBar(model.id,{quick:true,trainerScope:profile.scope,edition:profile.edition})}<div class="emulator-workspace"><div class="emulator-console"><section class="emulator-keypad-stage ${hint?'has-hints':''}"><div class="emulator-stage-top"><span>${esc(look.short)}</span><span class="emulator-live-label">SIMULATED PANEL</span><button type="button" class="emulator-focus-toggle" data-emulator-action="focus-keypad" data-emulator-focus="focus-keypad" aria-pressed="${compactKeypad}">${compactKeypad?'Show full view':'Focus keypad'}</button></div>${hintPanel(model,state)}${emulatorFace(profile,screen,state,false,locked?{}:view)}${locked||hint||resetPrompt?'':keypadMenuPanel(model,keypadMenu(model,state,view))}<div class="emulator-key-hint">${esc(locked?"Type four digits, then press "+profile.enterLabel+". "+profile.backLabel+" clears the entry.":keypadHint(profile,view))}</div><div class="emulator-feedback" role="status" aria-live="polite" aria-atomic="true">${esc(locked?practiceAccess.notice||'Choose a fictional role from Practice codes and use the actual keypad.':view.feedback || state.feedback || 'Use the keypad to explore. The display changes as you press its keys.')}</div>${diagnosticPanel(model,state,view)}<details class="emulator-keyboard-help" data-emulator-details="keyboard"${opened('keyboard')}><summary>Keyboard controls</summary><p>${esc(keyboardHelp(profile))}</p></details></section>${locked?'':reportPanel(state,view)+searchPanel(model)+historyPanel(model,state,view)}</div><aside class="emulator-sidebar">${locked?'':currentScreen(model,state,view)+(isPracticeSite(model)?'':intruderDemoInventoryPanel(model,state)+demoPanel(model,state,view))+evidence(model,view)}</aside></div>
      <p class="emulator-footer-note">${esc(look.recognition)}. This is a manual-based emulator with a fictional site. It does not connect to alarm hardware. Menus with incomplete key behaviour are identified inside the emulator.</p>
    </section>`;
    mountPhonePanel(app,model.id,true);
    renderResults();
    markHintKey();
    restoreFocus(snapshot);
    // Scroll only the list. Never pull a phone away from its keypad.
    const list=app.querySelector('[data-browse-rows]');
    const selected=list?.querySelector('[aria-current="true"]');
    if(selected)list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2;
  }

  function renderResults() {
    const model = currentModel(), target = app.querySelector('[data-emulator-results]');
    if (!model || !target) return;
    const query = queries.get(model.id) || '';
    if (!query.trim()) {target.innerHTML='';return;}
    const permitted=reachablePracticeNodes(model,sessions.get(model.id).rootId);
    const results = searchMenuMaps([model.map],query,{includeValues:false}).filter(result => model.nodes[result.node.id] && result.node.kind !== 'reference' && permitted.has(result.node.id));
    target.innerHTML = `<p class="emulator-result-count" role="status">${results.length} matching ${results.length === 1 ? 'menu or field' : 'menus and fields'}</p>${results.length ? `<div class="emulator-search-results">${results.slice(0,12).map(({node,path}) => `<article class="emulator-search-result"><strong>${node.code != null ? `<span>${esc(node.code)}</span> ` : ''}${esc(node.label)}</strong><small>${esc(path.slice(0,-1).map(item => item.label).join(' › '))}</small><div class="emulator-result-actions">${button('open-node',checkedEmulatorKey(model.id,node.id)?'Open on keypad →':'Explore · unverified →','emulator-result-open',`data-node="${esc(node.id)}" data-emulator-focus="result-${esc(node.id)}" aria-label="Open ${esc(node.label)} on keypad"`)}${button('show-hints','SHOW HINTS','emulator-result-hints',`data-node="${esc(node.id)}" data-emulator-focus="hint-${esc(node.id)}" aria-label="SHOW HINTS for ${esc(node.label)}"`)}</div></article>`).join('')}</div>${results.length > 12 ? '<p class="emulator-small">Showing the first 12 results. Add another word to narrow the route.</p>' : ''}` : '<p class="emulator-small">No match in this practice access level. Exit the menu on the keypad and enter another fictional code, or check the broader Menu reference.</p>'}`;
  }

  async function render(profileId,nodeId,options={}) {
    clearTimeout(sampleTimer);sampleDeadline=0;preview.stop();
    const token = ++renderToken;
    rememberExpanded();
    if(visibleProfile && visibleProfile !== profileId)stopCurrentSession();
    clearHints();
    resetPrompt = false;
    failedLaunch = null;
    const profile = profileById(profileId);
    visibleProfile = profile?.id || null;
    if (profileId==='custom'){mountCustomEmulators(app,nodeId);return;}
    if (!profileId) {compactKeypad=false;landing();void loadSaved();return;}
    if (!profile) {app.innerHTML=`<section class="emulator-page" data-emulator-root><h1>Keypad not found.</h1><p>Choose one of the available panel families.</p><a class="primary" href="${href()}">Choose a keypad</a></section>`;return;}
    app.innerHTML='<section class="emulator-page" data-emulator-root><div class="loading">Opening the keypad emulator…</div></section>';
    try {
      let model = await loadModel(profile);
      practiceAccess=nodeId?{locked:false,digits:'',notice:''}:newPracticeAccess();
      if (token !== renderToken || !location.hash.startsWith('#emulator')) return;
      rememberProfile(profile.id);
      if(!virtualSiteFor(location,'main')&&isPracticeSite(model)){
        const bench=practiceBenches.get(model.id);models.set(model.id,bench.model);sessions.set(model.id,bench.state);practiceBenches.delete(model.id);model=bench.model;
      }
      if(pendingCall?.id===profile.id&&pendingCall.node===nodeId&&!isPracticeSite(model)){
        // Keep each replay independent of the engineer’s stored practice bench.
        activeCall={job:pendingCall,model,state:sessions.get(profile.id),zone:demoZones.get(profile.id)};
        const spec=demoInventorySpecs[profile.id];
        model=spec.model(model,null);
        const fresh=createEmulatorState(model);
        fresh[spec.field]=spec.inventory(null);
        models.set(profile.id,model);sessions.set(profile.id,fresh);demoZones.delete(profile.id);
      }
      pendingCall=null;
      if (nodeId) {
        if (model.nodes[nodeId] || (!isPracticeSite(model) && model.map._byId.has(nodeId))) {
          if(options.hints) {startHintRoute(nodeId);return;}
          sessions.set(profile.id,openEmulatorNode(model,sessions.get(profile.id),nodeId));if(!isPracticeSite(model))save();
        } else toast?.('That item is not an emulator screen. Its full source entry is in Menu maps.');
      }
      paint();
    } catch(error) {
      if (token !== renderToken || !location.hash.startsWith('#emulator')) return;
      failedLaunch = {profileId,nodeId,options};
      app.innerHTML=`<section class="emulator-page" data-emulator-root><h1>The keypad could not load.</h1><p>${esc(error.message)}</p>${button('retry','Try again','primary')}<a class="back" href="${href()}">Choose another keypad</a></section>`;
    }
  }

  app.addEventListener('findr:request-hints',event=>{if(!hint||event.detail?.engineId!==visibleProfile||!currentModel())return;event.preventDefault();paint();scrollToKeypad();});

  app.addEventListener('click',async event => {
    const opener=event.target.closest('.emulator-page[data-emulator-profile] [data-quick-guides]');
    if(opener&&app.contains(opener)){event.preventDefault();openKeypadGuides(opener);return;}
    if(event.target.closest('[data-callout-start]')){
      const job=virtualCallouts[caseIndex];
      lastCall=job.id;
      try{sessionStorage.setItem(lastCallKey,lastCall);}catch{}
      if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&job.node)pendingCall=job;
      return;
    }
    const target = event.target.closest('[data-emulator-action]');
    if (!target || !app.contains(target)) return;
    event.preventDefault();
    const action = target.dataset.emulatorAction;
    if(action==='shuffle-callout'){selectCallout(shuffleCallout(caseIndex));return;}
    if (action === 'layout') {if (app.querySelector('[data-emulator-layout]')) setLayout(target.dataset.emulatorLayoutChoice);return;}
    if (action === 'retry') {const launch=failedLaunch;if(launch)void render(launch.profileId,launch.nodeId,launch.options);return;}
    if (action === 'focus-keypad') {
      if(!currentModel())return;
      compactKeypad=!compactKeypad;
      paint('focus-keypad');
      if(compactKeypad)app.querySelector('.emulator-keypad-stage')?.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    const model = currentModel(); if (!model) return;
    const state = sessions.get(model.id), view = emulatorView(model,state);
    const focus = action === 'key' && event.detail > 0 ? 'keypad' : target.dataset.emulatorFocus;
    try {
      const practice=practiceSites.get(model.id);
      if(action==='shop-open' && practice && !isPracticeSite(model)){
        const siteModel=practice.model(model), snap=readPractice(model.id,practice);
        clearHints();resetPrompt=false;
        practiceBenches.set(model.id,{model,state});
        practiceSnapshots.set(model.id,snap);
        models.set(model.id,siteModel);
        sessions.set(model.id,practice.render(createEmulatorState(siteModel),snap));
        paint('shop-status');return;
      }
      if(action==='shop-close' && isPracticeSite(model)){
        clearHints();resetPrompt=false;
        const bench=practiceBenches.get(model.id);
        models.set(model.id,bench.model);sessions.set(model.id,bench.state);practiceBenches.delete(model.id);
        paint('shop-open');return;
      }
      if(action==='shop-test' && practice?.test && isPracticeSite(model)){
        const repaired=practiceSnapshots.get(model.id)?.status==='secure';
        update(practice.test(model,state,target.dataset.zone,repaired,setEmulatorZone),target.dataset.emulatorFocus);return;
      }
      if(action==='shop-status' && practice && isPracticeSite(model) && !practicePending.has(model.id)){
        practicePending.add(model.id);clearHints();
        const apply=()=>{
          const snap=practice.change(readPractice(model.id,practice),target.dataset.status);
          practiceSnapshots.set(model.id,snap);
          try{localStorage.setItem(practice.key,JSON.stringify(snap));}
          catch{toast?.('This browser could not save the practice-site history. It is available in this tab.');}
        };
        try{
          if(navigator.locks?.request)await navigator.locks.request(practice.key,apply);
          else apply();
        }finally{practicePending.delete(model.id);}
        if(isPracticeSite(model)){
          const snap=practiceSnapshots.get(model.id);
          const fresh=practice.render(sessions.get(model.id),snap);
          fresh.feedback=practice.point+': '+(snap.status==='tamper'?(practice.fault||'Tamper simulated')+'.':(practice.restoredFeedback||'restored to secure.'));
          sessions.set(model.id,fresh);
          if(visibleProfile===model.id)paint('shop-status');
        }
        return;
      }
      if(isPracticeSite(model) && ['reset-prompt','confirm-reset','inventory-device','zone-state','pulse-zone'].includes(action))return;
      if (action === 'demo-condition') {diagnosticAction(model,state,view,target.dataset.condition,focus);return;}
      if(action==='browse-row'||action==='browse-key'){
        if((practiceAccess.locked&&!isPracticeSite(model))||hint||resetPrompt)return;
        const menu=keypadMenu(model,state,view);
        if(!menu||target.disabled)return;
        const row=Number(target.dataset.browseRow);
        if(action==='browse-row'&&!menu.direct&&row!==menu.cursor){
          const moved=highlightKeypadRow(model,state,row);
          if(moved!==state)update(moved,focus);
          else toast?.('Use the keypad to move through these options.');
          return;
        }
        const key=action==='browse-row'?(menu.direct?menu.direct[row]:'enter'):target.dataset.browseKey;
        if(!key||![menu.previous,menu.next,menu.back,'enter',...(menu.direct||[])].includes(key))return;
        handleKey(model,state,key,key==='enter'||key===menu.back||menu.direct?'keypad':focus);
        if(!app.querySelector('[data-keypad-menu]')){
          const lcd=app.querySelector('.emulator-keypad-stage .practice-lcd');
          if(lcd?.getBoundingClientRect().top<0)lcd.scrollIntoView({block:'center',behavior:'instant'});
        }
        return;
      }
      if (action === 'key') {handleKey(model,state,target.dataset.key,focus || 'keypad');return;}
      if (action === 'show-hints') {if(!reachablePracticeNodes(model,state.rootId).has(target.dataset.node)){toast?.('Leave this mode and enter the appropriate fictional code on the keypad.');return;}void hintFeedback.unlock();startHintRoute(target.dataset.node,undefined,{keepAccess:true});return;}
      if (action === 'hint-restart'&&!hint?.access) {const targetId=hintTargetId,recordId=hint?.recordId;void hintFeedback.unlock();startHintRoute(targetId,recordId);return;}
      if (action === 'hint-stop') {clearHints();paint('keypad');return;}
      if (action === 'hint-sound') {soundPreferenceChanged=true;hintFeedback.setEnabled(!hintFeedback.isEnabled());if(hintFeedback.isEnabled())void hintFeedback.unlock();if(db?.setSetting)void Promise.resolve(db.setSetting(soundStorageKey,hintFeedback.isEnabled())).catch(()=>{});paint('hint-sound');return;}
      if (action === 'apply-text' && view.editor?.kind === 'text' && view.editor.textMode === 'orisec-picker') {clearHints();update(applyEmulatorEdit(model,state),'keypad');return;}
      if (action === 'open-node') {if(!reachablePracticeNodes(model,state.rootId).has(target.dataset.node)){toast?.('Leave this mode and enter the appropriate fictional code on the keypad.');return;}const next=openEmulatorNode(model,state,target.dataset.node);if(next.rootId!==state.rootId){toast?.('This route needs a different fictional access code.');return;}clearHints();update(next,'keypad');scrollToKeypad();return;}
      if (action === 'phrase') {queries.set(model.id,target.dataset.value || '');const input=app.querySelector('[data-emulator-search]');if(input){input.value=queries.get(model.id);input.focus({preventScroll:true});}renderResults();return;}
      if (action === 'reset-prompt') {resetPrompt=true;paint('cancel-reset');return;}
      if (action === 'cancel-reset') {resetPrompt=false;paint('reset');return;}
      if (action === 'confirm-reset') {
        clearHints();resetPrompt=false;demoZones.delete(model.id);eliteDate='';
        const spec=demoInventorySpecs[model.id],freshModel=spec?spec.model(model,null):model;
        models.set(model.id,freshModel);
        const fresh=createEmulatorState(freshModel,{rootId:state.rootId});
        if(spec)fresh[spec.field]=spec.inventory(null);
        practiceAccess=newPracticeAccess();update(fresh,'keypad');return;
      }
      if (action === 'inventory-device' && canEditGalaxyDemo(state,Boolean(hint))) {
        const spec=demoInventorySpecs[model.id];
        if(!spec)return;
        const before=spec.inventory(state[spec.field]),device=target.dataset.device,adding=target.dataset.add==='true';
        const after=spec.change(before,device,adding);
        if(JSON.stringify(before)===JSON.stringify(after))return;
        const nextModel=spec.model(model,after),next=restoreEmulatorState(nextModel,state);
        next[spec.field]=after;
        const affectedZone=spec.zoneByDevice?.[device]||(device==='radio'?spec.radioAddress:null);
        if(affectedZone){
          if(adding){
            demoZones.set(model.id,affectedZone);
            const point=nextModel.profile.zones.find(z=>z.address===affectedZone);
            if(point&&model.id!==ACCENTA_DEMO_PROFILE&&!Object.hasOwn(state.zoneNames,affectedZone)){
              const row=keypadDirectory(nextModel,next).devices.find(r=>r.zone===affectedZone);
              if(row)next.zoneNames[affectedZone]=row.preview;
            }
          }
          else if(demoZones.get(model.id)===affectedZone)demoZones.delete(model.id);
        }
        const label=spec.rows.find(row=>row[0]===device)?.[1];
        next.feedback=model.id===GALAXY_DEMO_PROFILE?(adding?'Added ':'Removed ')+({keypad:'the demo Mk7 wired keypad',receiver:'the demo RF RIO receiver',radio:'the demo wireless PIR'}[device])+'.':(adding?'Added: ':'Removed: ')+label+'.';
        models.set(model.id,nextModel);update(next,focus);return;
      }
      if(action==='show-report'){
        const report=app.querySelector('.emulator-report');if(report){report.open=true;report.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});app.querySelector('[data-emulator-report-text]')?.focus({preventScroll:true});}return;
      }
      if(action==='copy-report'){
        const report=view.lastReport || state.lastReport;if(!report?.text)return;
        try{await navigator.clipboard.writeText(report.text);toast?.('Demo report copied.');}
        catch{const text=app.querySelector('[data-emulator-report-text]');text?.focus({preventScroll:true});text?.select();toast?.('Select and copy the report text.');}
        return;
      }
      if(action==='download-report'){
        const report=view.lastReport || state.lastReport;if(!report?.text)return;
        const url=URL.createObjectURL(new Blob([report.text],{type:'text/plain;charset=utf-8'}));
        const link=document.createElement('a');link.href=url;link.download=`FINDR-${model.id}-demo-report.txt`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
      }
      if (['zone-state','pulse-zone','field-state','field-pulse'].includes(action)) {
        const field=action.startsWith('field-');
        const address=field?target.dataset.fieldZone:demoAddress(model,view);
        if(field&&(!target.closest('[data-demo-diagnostics]')||!Object.hasOwn(state.zoneStates,address)))return;
        let next=state;
        const pulse=action==='pulse-zone'||action==='field-pulse';
        if(pulse)next=setEmulatorZone(model,next,address,'secure');
        next=setEmulatorZone(model,next,address,pulse?'active':field?target.dataset.fieldStatus:target.dataset.state);
        const {chimeCount,feedback}=next;
        if(pulse){
          next=setEmulatorZone(model,next,address,'secure');
          if(chimeCount)next.feedback=feedback+' · restored';
        }
        update(next,focus);
        if(chimeCount&&!hint&&!isPracticeSite(model))preview.play('Chime',chimeCount,model.id===TEXECOM_DEMO_PROFILE?next.values['keypad-volume|keypad|1|']??4:8);
        return;
      }
    } catch(error) {toast?.(error.message || 'That emulator action could not be completed.');}
  });

  app.addEventListener('input',event => {
    const model=currentModel();if(!model)return;
    if(event.target.matches('[data-emulator-search]')){queries.set(model.id,event.target.value);renderResults();return;}
    if(event.target.matches('[data-emulator-text]')){
      try{clearHints();update(setEmulatorText(model,sessions.get(model.id),event.target.value),'text-entry');}
      catch(error){toast?.(error.message || 'That text could not be entered.');}
    }
  });

  app.addEventListener('change',event => {
    const target=event.target;
    if(target.matches('[data-callout-select]')){selectCallout(Number(target.value));return;}
    if(target.matches('[data-emulator-profile-select]')){clearHints();location.hash=href(target.value);return;}
    const model=currentModel();if(!model)return;
    
    if(target.matches('[data-emulator-hint-record]')){const targetId=hintTargetId;startHintRoute(targetId,target.value);return;}
    if(target.matches('[data-elite-date]')&&model.id===TEXECOM_DEMO_PROFILE){
      eliteDate=target.value;paint('elite-date');return;
    }
    if(target.matches('[data-field-pick]')){demoZones.set(model.id,target.value);paint('field-pick');return;}
    if(target.matches('[data-emulator-zone-select]')){demoZones.set(model.id,target.value);paint('zone-select');}
  });

  app.addEventListener('keydown',event => {
    if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
    const target=event.target;
    if(!target.closest('[data-emulator-keyboard]')||target.matches('input,textarea,select,[contenteditable="true"]')||document.querySelector('dialog[open]'))return;
    // Holding a confirmation or cancel must not step through multiple screens.
    if(event.repeat&&!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();return;}
    if((event.key==='Enter'||event.key===' ')&&target.closest('button'))return;
    const model=currentModel();if(!model)return;
    const key=model.id===SCANTRONIC_DEMO_PROFILE&&event.key.toLowerCase()==='d'?'set-d':event.key==='#'&&model.id===SCANTRONIC_DEMO_PROFILE?'hash':practiceKeyboardKey(model.profile,event.key);
    if(!key)return;
    event.preventDefault();
    try{handleKey(model,sessions.get(model.id),key,'keypad');}
    catch(error){toast?.(error.message || 'That emulator key could not be processed.');}
  });

  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hintFeedback.pause();preview.stop();}
  });

  function stopCurrentSession() {
    clearTimeout(sampleTimer);sampleDeadline=0;preview.stop();
    clearHints();
    const model=currentModel();
    if(!model||!sessions.has(model.id))return;
    if(activeCall?.job.id===model.id){
      models.set(model.id,activeCall.model);sessions.set(model.id,activeCall.state);
      demoZones.set(model.id,activeCall.zone);activeCall=null;return;
    }
    sessions.set(model.id,pauseEmulator(model,sessions.get(model.id)));
    if(!isPracticeSite(model))save();
  }

  function leave() {
    ++renderToken;
    rememberExpanded();
    stopCurrentSession();
    visibleProfile=null;
  }

  return {render,leave,flush:()=>Promise.all([saveQueue,layoutSaveQueue])};
}
