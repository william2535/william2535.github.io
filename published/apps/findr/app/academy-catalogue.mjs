// The overview and magnified card share one link, image and live progress row.
// Use the normalised catalogue ID to distinguish courses on the same panel.
const labels=new Map(Object.entries({
 'field-gent-vigilon-plus-academy':['Gent Vigilon Plus','Commissioning'],
 'field-cast-zfp-service':['C-TEC CAST ZFP','Walk test & service'],
 'field-gent-vigilon-service':['Gent Vigilon','Walk test & service'],
 'mxpro5-mx5404':['Advanced MxPro 5','MX-5404'],
 'sentri-one':['Gent SenTRI ONE','Five-key panel'],
 'cast-zfp':['C-TEC CAST ZFP','Faults & event history'],
 'field-cast-zfp-diagnostics':['C-TEC CAST ZFP','Engineering reports'],
 'main-gent-vigilon':['Gent Vigilon','Classic panel & logs'],
 'main-gent-nano':['Gent Nano','Loop map & diagnostics'],
 'cf3000':['Eaton CF3000','UK touchscreen'],
 'taktis':['Kentec Taktis','Reports & event log'],
 'main-ctec-cfp':['C-TEC CFP','Eight-zone panel'],
 'main-ctec-xfp':['C-TEC XFP502/X','32-zone Apollo'],
 'main-fike-twinflex':['Fike TwinflexPro²','Eight-zone panel'],
 'main-kentec-sigma-cp':['Kentec Sigma CP','K11080M2'],
 'main-minerva-mx':['Minerva MX','Tyco · Firmware 5.0'],
 'simplex-4100es-colour':['Simplex 4100ES','Touchscreen reports'],
 'field-simplex-color-system-info':['Simplex 4100ES','Card status & revisions'],
 'main-orisec-cp':['Orisec CP-25 / 50','LCD keypad'],
 'main-pyronix-enforcer':['Pyronix Enforcer','V11 · LCD keypad'],
 'main-galaxy-dimension':['Galaxy Dimension','Honeywell · Mk7 LCD'],
 'main-menvier-mseries':['Menvier M-Series','M750 / M800'],
 'main-texecom-premier-elite':['Texecom Premier','Elite 48 · LCD keypad'],
 'main-risco-lightsys2':['RISCO LightSYS2','UK LCD keypad'],
 'main-scantronic-ion':['Scantronic i-on40H+','Eaton · Installer v6'],
 'main-ade-accenta-optima':['Accenta / Optima','ADE · G4 LCD'],
 'dualcom-pro-4':['CSL DualCom Pro 4','Alarm signalling'],
 'main-hkc-quantum70':['HKC Quantum70','V4 LCD keypad']
}));
export function courseLabel(course){
 return (!course.authorSupplied&&!course.libraryPackId&&labels.get(course.id))||
  [course.includedCourse?course.title:course.model,course.authorSupplied?'Imported course':course.manufacturer];
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const symbols={
 general:'M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h4',
 standards:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 schemes:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-6',
 epa:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 13l3 3 5-6',
 practice:'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0 M10 9l5 3-5 3z',
 tools:'M12 4H4v16h16v-8 M9 15l1-4 9-9 3 3-9 9z',
 arrow:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',close:'M6 6l12 12M6 18L18 6',
 light:'M3 8h18v7H3z M7 11.5h4 M17 11.5h.3 M6 18l-1 2 M12 18v3 M18 18l1 2 M12 4v1',
 extinguisher:'M10 8h5l2 3v10H8V11z M12 8V4h5 M12 4l4-2 M8 14h9 M11 4H8Q4 4 4 9v4 M3 16l1-3 1 3z',
 profile:'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M4 21v-2a8 5 0 0 1 16 0v2z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
 audio:'M3 14v-3a9 9 0 0 1 18 0v3 M3 13h4v7H5a2 2 0 0 1-2-2z M21 13h-4v7h2a2 2 0 0 0 2-2z'
};
export const icon=id=>`<svg class="ac-icon ac-${id}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[id]}"/></svg>`;
const groupNames=[['general','General'],['standards','British Standards'],['schemes','BAFE & SSAIB'],['epa','EPA quizzes'],['practice','Practice'],['tools','Create & share']];
function link(href,label,note='',symbol){
 return `<a class="ac-row" href="${esc(href)}">${symbol?icon(symbol):''}<span>${esc(label)}${note?`<small>${esc(note)}</small>`:''}</span>${icon('arrow')}</a>`;
}
const epaPages=[['advanced-fess-health-safety','Health & safety'],['fess-practice-env','Environment'],['fess-practice-fire','Fire detection'],['fess-practice-intruder','Intruder alarms'],['fess-practice-cctv','CCTV'],['fess-practice-access','Access control'],['fess-practice-security','Security'],['fess-practice-combined','Combined practice']];
const bsTopics=[['basics','Choosing a standard'],['fire','Fire alarms'],['evacuation','Evacuation systems'],['lighting','Emergency lighting'],['intruder','Intruder alarms'],['video','CCTV'],['doors','Access control'],['suppression','Sprinklers & extinguishers'],['handover','Handover']];
const rows=items=>'<div class="ac-rows">'+items.join('')+'</div>';
function contents({practice,tools}){
 return {
  general:rows([
   link('#training/@general/eml','Emergency lighting (EML)','Read the route, fittings and test record','light'),
   link('#training/@general/extinguishers','Fire extinguishers','Check labels, access and service evidence','extinguisher')
  ]),
  standards:link('#training/@standards','British Standards revision','All nine modules and mock assessment','standards')+
   rows(bsTopics.map(([id,label])=>link('#training/@standards/'+id,label))),
  schemes:rows([link('#training/@schemes/bafe','BAFE revision','Certification, service scope and handover','schemes'),
   link('#training/@schemes/ssaib','SSAIB revision','Security systems, monitoring and fire interfaces','schemes')]),
  epa:link('./fess-revision-course.html','EPA revision','All subjects and mock practice','epa')+rows(epaPages.map(([href,name])=>link('./'+href+'.html',name))),
  practice,tools
 };
}
export function knowledgeRail(options){
 const groups=contents(options);
 return `<section class="ac-section" aria-label="Knowledge courses and practice">
  <div class="ac-strip">
   <div class="ac-rail" aria-label="Course categories" role="group">
   ${groupNames.map(([id,label])=>`<button type="button" class="ac-group" data-ac-group="${id}" aria-controls="ac-panel-${id}" id="ac-trigger-${id}" aria-expanded="false">${icon(id)}${label}${icon('down')}</button>`).join('')}
   </div>
   <button type="button" class="ac-slide" aria-label="More categories" data-ac-slide>${icon('arrow')}</button>
  </div>
  ${groupNames.map(([id,label])=>`<section class="ac-panel" id="ac-panel-${id}" aria-labelledby="ac-trigger-${id}" hidden>
   <div class="ac-panel-top"><h2>${id==='general'?'General courses':esc(label)}</h2><button type="button" data-ac-close aria-label="Close ${esc(label)}">${icon('close')}</button></div>
   ${groups[id]}</section>`).join('')}
 </section>`;
}

// Keep the swipe position and any open import/authoring controls through repaints.
// A fresh visit to the catalogue starts with the panel photos in view.
export function createRail(app){
 let open='',left=0,dispose=null;
 function reset(){dispose?.();dispose=null;open='';left=0;}
 function bind(){
  dispose?.();dispose=null;
  const section=app.querySelector('.ac-section');
  if(!section)return;
  const strip=section.querySelector('.ac-rail'),more=section.querySelector('[data-ac-slide]');
  const groups=[...strip.querySelectorAll('[data-ac-group]')];
  const controller=new AbortController(),{signal}=controller;
  function reflect(){
   for(const b of groups){
    const show=b.dataset.acGroup===open;
    b.setAttribute('aria-expanded',String(show));
    section.querySelector('#'+b.getAttribute('aria-controls')).hidden=!show;
   }
  }
  function update(){
   const max=strip.scrollWidth-strip.clientWidth;
   left=Math.max(0,strip.scrollLeft);
   const end=left>=max-3;
   more.hidden=strip.scrollWidth<=section.clientWidth+1;more.classList.toggle('ac-back',end);
   more.setAttribute('aria-label',end?'First categories':'More categories');
  }
  function reveal(b){
   const edges=strip.getBoundingClientRect(),bounds=b.getBoundingClientRect();
   if(bounds.left<edges.left||bounds.right>edges.right)strip.scrollLeft+=bounds.left-edges.left;
  }
  function close(focus=false){
   const last=groups.find(b=>b.dataset.acGroup===open);
   open='';reflect();
   if(last&&focus){last.focus({preventScroll:true});reveal(last);}
  }
  section.addEventListener('click',e=>{
   const b=e.target.closest('[data-ac-group]');
   if(b){open=b.dataset.acGroup===open?'':b.dataset.acGroup;reflect();reveal(b);return;}
   if(e.target.closest('[data-ac-close]')){close(true);return;}
   if(e.target.closest('[data-ac-slide]')){
    const edge=strip.getBoundingClientRect().right;
    const next=groups.find(b=>b.getBoundingClientRect().right>edge+2)||groups[0];
    strip.scrollTo({left:next.offsetLeft-groups[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   }
  },{signal});
  section.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&open){e.preventDefault();close(true);return;}
   const i=groups.indexOf(e.target);
   if(i===-1||!['ArrowLeft','ArrowRight','Home','End','ArrowDown'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='ArrowDown'){
    open=groups[i].dataset.acGroup;reflect();
    section.querySelector('#ac-panel-'+open+' :is(.ac-row,button:not([data-ac-close]),summary)')?.focus();return;
   }
   const next=e.key==='Home'?0:e.key==='End'?groups.length-1:(i+groups.length+(e.key==='ArrowRight'?1:-1))%groups.length;
   groups[next].focus({preventScroll:true});reveal(groups[next]);
  },{signal});
  strip.addEventListener('scroll',update,{passive:true,signal});
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;
  observer?.observe(strip);for(const g of groups)observer?.observe(g);
  app.querySelectorAll('#training-course-query,#training-manufacturer-filter').forEach(input=>input.addEventListener('focus',()=>{if(open)close();},{signal}));
  reflect();strip.scrollLeft=left;update();
  dispose=()=>{controller.abort();observer?.disconnect();};
 }
 return {bind,reset};
}

export function compactHeading(c){
 const [title,subtitle]=courseLabel(c);
 return `<span class="ac-overview"><strong>${esc(title)}</strong><small>${esc(subtitle)}</small></span>`;
}
