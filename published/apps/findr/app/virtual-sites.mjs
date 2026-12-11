const main=(id,name,panel,hash,action)=>({id,name,panel,hash,action,shell:'main',group:'Fire'});
const lab=(id,name,panel,build)=>({id,name,panel,hash:'#build/'+build,shell:'lab',group:'Fire'});
const intruder=(id,name,panel)=>({id,name,panel,hash:'#emulator/'+id,action:'[data-emulator-action="shop-open"]',shell:'main',group:'Intruder'});
export const virtualSites=Object.freeze([
  main('vigilon-depot','Depot','Gent Vigilon','#gent','[data-gent-action="depot-open"]'),
  main('nano-workshop','Workshop','Gent Nano','#nano'),
  main('cfp-hall','Hall','C-TEC CFP Standard','#fire-panel/c-tec-cfp-standard','[data-conventional-action="site-open"]'),
  main('sigma-annex','Annex','Kentec Sigma CP','#fire-panel/kentec-sigma-cp','[data-conventional-action="site-open"]'),
  main('xfp-college','College','C-TEC XFP Apollo · 32-zone','#xfp/variant/32','[data-xfp-action="college-open"]'),
  main('twinflex-studio','Studio','Fike TWINFLEXpro²','#twinflex','[data-twinflex-action="studio-open"]'),
  main('mx2-gallery','Gallery','Tyco Minerva MX2','#minerva/variant/mx2','[data-minerva-action="gallery-open"]'),
  lab('mx5-library','Library','Advanced MxPro 5','mxpro5'),
  lab('mx4-archive','Archive','Advanced MxPro 4','mxpro4'),
  lab('duonet-dispatch','Dispatch','Fike Duonet','fike-duonet'),
  lab('sentri-youth','Youth Centre','Gent SenTRI ONE','gent-sentri-one'),
  intruder('texecom-premier-elite','Shop','Texecom Premier Elite'),
  intruder('galaxy-dimension','Outpost','Honeywell Galaxy Dimension'),
  intruder('scantronic-ion','Workshop','Scantronic i-on40H+'),
  intruder('orisec-cp','Rehearsal Room','Orisec CP-50'),
  intruder('menvier-mseries','Loading Bay','Menvier M800'),
  intruder('pyronix-enforcer','Radio Studio','Pyronix Enforcer'),
  intruder('ade-accenta-optima','Depot','ADE Accenta G4 LCD'),
  intruder('risco-lightsys2','Annexe','RISCO LightSYS2'),
  intruder('hkc-quantum70','Caretaker','HKC Quantum70')
].map(Object.freeze));
export function virtualSiteFor(location,shell){
  const values=new URLSearchParams(location.search).getAll('virtual-site');
  if(values.length!==1)return null;
  const hash=shell==='lab'&&location.hash==='#build/advanced-mxpro5'?'#build/mxpro5':location.hash;
  return virtualSites.find(site=>site.shell===shell&&site.id===values[0]&&site.hash===hash)||null;
}
export function virtualSiteHref(site){
  return (site.shell==='lab'?'./test-builds/index.html':'./')+'?virtual-site='+site.id+site.hash;
}
const siteTabs=[
  {id:'practice',label:'Pick a practice site',mark:'→'},
  {id:'upload-site',label:'Upload a site',mark:'+',soon:true,detail:'Bring a panel download into FINDR to create a virtual site.'},
  {id:'upload-zone-sketch',label:'Upload a Zone Sketch',mark:'+',soon:true,detail:'Bring a Zone Sketch plan into FINDR for virtual-site practice.'}
];
export function renderVirtualSites(root,id){
  const current=siteTabs.find(tab=>tab.id===id);
  root.innerHTML=`<article class="virtual-sites"><header><span class="eyebrow">FICTIONAL · OFFLINE PRACTICE</span>
    <h1>Virtual Sites</h1>
    <p>Recreate faults on a practice panel or keypad. Your practice stays on this device.</p>
    <a class="back" href="#emulator">On a call-out? Open Emulators →</a></header>
    <p><a class="back" data-virtual-cause-effect href="./virtual-site/index.html">Build a fire cause &amp; effect practice site →</a></p>
    <nav class="virtual-site-tabs" aria-label="Virtual Sites tabs">${siteTabs.map(tab=>`<a href="#virtual-sites/${tab.id}" data-virtual-tab="${tab.id}"${tab===current?' aria-current="page"':''}><span class="virtual-tab-icon" aria-hidden="true">${tab.mark}</span><strong>${tab.label}</strong>${tab.soon?'<small>Coming soon</small>':''}</a>`).join('')}</nav>
    ${current?.id==='practice'?['Fire','Intruder'].map(group=>`<section aria-labelledby="virtual-${group.toLowerCase()}"><h2 id="virtual-${group.toLowerCase()}">${group} sites</h2>
      <ul>${virtualSites.filter(site=>site.group===group).map(site=>`<li><a href="${virtualSiteHref(site)}" data-virtual-card="${site.id}"><span><strong>${site.name}</strong><small>${site.panel}</small></span><span class="virtual-arrow" aria-hidden="true">→</span></a></li>`).join('')}</ul></section>`).join(''):current?.soon?`<section class="virtual-site-preview" aria-labelledby="virtual-preview-title"><h2 id="virtual-preview-title">${current.label}</h2><p>${current.detail} Import isn’t available yet.</p></section>`:''}</article>`;
}
const exits='[data-gent-action="depot-close"],[data-conventional-action="site-close"],[data-xfp-action="college-close"],[data-twinflex-action="studio-close"],[data-minerva-action="gallery-close"],[data-emulator-action="shop-close"],[data-site-close],[data-key="demo-bench"]';
let observer=null,activateTimer=0;
export function mountVirtualContext(root,shell){
  observer?.disconnect();observer=null;clearTimeout(activateTimer);
  const site=virtualSiteFor(location,shell),back=shell==='lab'?'../#virtual-sites/practice':'./#virtual-sites/practice';
  const previous=document.querySelector('[data-virtual-context]');
  previous?.remove();
  document.body.classList.toggle('is-virtual-site',Boolean(site));
  if(!site)return null;
  const banner=document.createElement('aside');
  banner.className='virtual-site-context';
  banner.dataset.virtualContext=site.id;
  banner.innerHTML=`<a href="${back}" class="back">← Virtual Sites</a><span><strong>${site.name}</strong> · fictional practice</span>`;
  root.before(banner);
  if(site.action){
    const open=()=>{
      if(virtualSiteFor(location,shell)!==site){observer?.disconnect();return;}
      const button=root.querySelector(site.action);
      if(!button||button.disabled)return;
      observer?.disconnect();
      clearTimeout(activateTimer);
      button.click();
    };
    observer=new MutationObserver(open);
    observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    activateTimer=setTimeout(()=>observer?.disconnect(),15000);
  }
  return site;
}
export function bindVirtualExit(root,shell){
  root.addEventListener('click',event=>{
    if(!event.target.closest(exits)||!virtualSiteFor(location,shell))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(shell==='lab'?'../#virtual-sites/practice':'./#virtual-sites/practice');
  },true);
}
export function clearStaleVirtualContext(shell){
  const url=new URL(location.href);
  if(url.searchParams.has('virtual-site')&&!virtualSiteFor(url,shell)){
    url.searchParams.delete('virtual-site');history.replaceState(history.state,'',url);
  }
}
