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
 profile:'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M4 21v-2a8 5 0 0 1 16 0v2z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
 audio:'M3 14v-3a9 9 0 0 1 18 0v3 M3 13h4v7H5a2 2 0 0 1-2-2z M21 13h-4v7h2a2 2 0 0 0 2-2z'
};
export const icon=id=>`<svg class="ac-icon ac-${id}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[id]}"/></svg>`;
const groupNames=[['general','General'],['standards','British Standards'],['schemes','BAFE & SSAIB'],['epa','EPA quizzes'],['practice','Practice'],['tools','Create & share']];
// Compact diagrams travel with the catalogue, including fully offline visits.
// Labels are on the link. The thumbnail is decorative and never steals focus.
const amber='#ffcf57',red='#ff675f',aqua='#63e1c0',blue='#73bfff',white='#eef5fb',silver='#aabdd2',ink='#101825';
const fill=(d,colour=white)=>`<path fill="${colour}" d="${d}"/>`;
const stroke=(d,colour=white,size=2)=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${size}"/>`;
const box=(x,y,w,h,c=white,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(x,y,r,c=white)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const lens=(x,y)=>dot(x,y,10,ink)+dot(x,y,7,'#345c82')+dot(x,y,5,ink)+dot(x-2,y-2,2,'#b1f5ff');
const tick=(x,y)=>dot(x,y,10,'#19a579')+stroke(`M${x-5} ${y}l4 4 6-8`,white,3);
const sheet=box(19,8,31,38,silver)+box(17,6,31,38)+stroke('M23 15h16M23 21h19M23 26h16M23 31h10','#62768d',2.5);
const flame=fill('M40 40C29 37 29 29 35 22c0 3 1 4 3 5C35 20 42 17 40 12c10 8 14 23 0 28',red)+fill('M40 40q-7-4 2-13 6 11-2 13',amber);
const pad=box(18,6,35,43,silver,5)+box(17,5,35,41,white,5)+box(21,10,27,10,ink)+box(23,12,23,6,aqua,1)+
 [0,1,2,3].map(i=>[0,1,2].map(j=>box(23+j*8,23+i*5,6,3,i===3&&j===2?'#2eaa80':'#485762',1)).join('')).join('');
const topics={
 light:[aqua,box(9,10,54,34,silver,4)+box(9,8,54,34,white,4)+box(12,11,48,28,'#128968')+
  stroke('M33 15h-9v20h9M42 25h13m-5-6 6 6-6 6',white,3)+dot(33,17,2.7)+stroke('M38 24l-6-3-5 6 6 2 4 6M29 27l-4 6-6 2M31 21l-6 1-4 4',white,3)],
 extinguisher:[red,stroke('M39 13H26Q16 13 16 25v8',ink,5)+stroke('M39 12H26Q17 12 17 24v8',silver)+
  box(13,29,7,12,ink)+box(35,10,8,9,silver)+stroke('M39 9l14-4m-14 5 15 3',red,3)+box(27,15,24,34,'#c13b42',8)+
  box(27,15,19,33,'#ff514a',8)+box(27,44,24,5,'#38485a')+box(30,22,17,15)+box(31,23,15,4,ink)+stroke('M33 30h10m-10 3h6','#536073',1.5)+dot(32,12,4,ink)+dot(32,12,2,aqua)],
 callpoint:[red,box(14,6,44,44,'#9b2c38',5)+box(14,4,44,43,'#e73842',5)+box(17,7,38,3,red)+
  box(20,17,32,23,'#a22233',3)+box(20,17,32,20,white)+dot(36,27,3,ink)+stroke('M23 27h7m-3-3 3 3-3 3m22-3h-7m3-3-3 3 3 3',ink)+
  dot(50,12,2,amber)+stroke('M30 12h12M9 14l-4-4m4 12H4m59-8 4-4m-4 12h5',white,2.5)],
 monitor:[blue,box(31,38,10,9,silver)+box(21,46,30,4)+box(6,5,60,37,silver,4)+box(9,8,54,30,ink)+
  box(12,11,48,21,'#355578')+fill('M12 31l16-11 9 6 8-5 15 10v1H12Z','#597fa1')+dot(17,15,2.5,red)+
  stroke('M26 19v-4h6m8 0h6v4M26 25v4h6m8 0h6v-4',white)+fill('M34 18l6 4-6 4Z')+stroke('M13 35h46',blue)+dot(24,35,2.5)],
 bellbox:[aqua,fill('M14 8q22-5 44 0l-3 30-19 11-19-11Z',silver)+fill('M14 7q22-5 44 0l-4 27-18 11-18-11Z')+
  fill('M20 32h32l-2 5-14 7-14-7Z','#288ac0')+stroke('M26 35h20','#9ceeff',3)+
  stroke('M25 15h22m-21 5h20m-19 5h18','#455a72',3)+dot(52,11,2,red)+stroke('M9 13q-6 7 0 14m54-14q6 7 0 14',aqua,3)],
 release:[aqua,box(15,5,39,43,silver,5)+box(14,4,39,42,white,5)+dot(33.5,24,16,'#5c7487')+dot(33.5,24,13,'#108368')+
  stroke('M26 24h14m-6-6 6 6-6 6',white,3)+stroke('M53 27l5-4m-3 10h7',aqua,2.5)+
  fill('M47 48 36 34q-3-6 3-5l10 8 5-3 8 6-7 10Z',ink)+fill('M48 47 38 33q-1-3 2-1l9 8 5-3 6 4-6 8Z',amber)],
 standards:[amber,fill('M8 13q10-6 28 1 16-7 28-1v32q-12-5-28 0-18-5-28 0Z',amber)+
  fill('M11 8q15-3 25 3v30q-14-7-25-2Z')+fill('M36 11q10-6 25-3v31q-11-5-25 2Z','#d1dfee')+
  stroke('M36 11v30M17 15l13 2m-13 4 13 2m-13 4 9 1m16-11 13-2m-13 8 13-2m-13 8 9-1','#62738a')+fill('M48 7h7v12l-4-3-3 4Z',red)],
 basics:[blue,box(16,12,30,35,blue)+sheet+dot(47,30,12,ink)+stroke('M54 38l8 8',amber,5)+dot(47,30,10,amber)+dot(47,30,7,'#34465d')+stroke('M43 29q1-3 4-3')],
 fire:[red,box(11,10,49,36,silver,4)+box(11,8,49,35,white,4)+box(15,12,41,21,ink)+box(29,17,23,10,'#3486ac',1)+
  stroke('M32 20h15m-15 4h9','#cafaff',1.5)+dot(20,17,2,red)+dot(20,23,2,amber)+dot(20,29,2,aqua)+box(16,36,10,4,red,1)+box(30,36,10,4,'#50657a',1)+box(44,36,10,4,'#50657a',1)],
 evacuation:[amber,fill('M22 30h9l3 15h-8Z',silver)+box(10,19,24,14,red,4)+fill('M24 19l21-12v38L24 33Z')+
  box(43,6,5,40,red)+stroke('M53 20q6 6 0 12m5-18q11 12 0 24',amber,3)],
 lighting:[amber,fill('M19 24h34l13 22H6Z','#f9d54a30')+box(11,11,50,14,silver,4)+box(10,9,52,12,white,4)+
  box(15,13,36,4,'#ffe177')+dot(56,15,2,'#24996f')+stroke('M23 30l-5 9m18-9v12m13-12 5 9',amber,3)],
 intruder:[aqua,pad+stroke('M57 14q6 6 0 12m4-18q11 12 0 24',aqua)],
 video:[blue,stroke('M30 27v13H14m0-6v12',silver,5)+
  '<g transform="rotate(14 36 24)">'+box(12,13,43,20,silver,4)+box(14,14,40,15)+box(45,13,13,20,ink,4)+
  dot(52,23,5,'#3d8fc3')+dot(52,23,3,ink)+dot(51,22,1)+fill('M9 10h54l-6 6H13Z')+dot(20,24,2,'#12bb80')+'</g>'],
 doors:[aqua,box(14,5,26,44,silver,5)+box(15,6,24,42,ink,5)+box(22,10,10,3,aqua)+
  stroke('M22 25q5-5 10 0m-13-4q8-8 16 0m-10 7 4 0',aqua)+
  '<g transform="rotate(-13 47 33)">'+box(32,22,30,22,white,3)+box(32,26,30,5,'#348596',0)+dot(39,37,3,blue)+stroke('M45 36h10m-10 3h7','#587294',1.5)+'</g>'],
 suppression:[blue,box(11,6,50,9,'#bd4145')+box(11,6,50,5,red)+box(29,13,14,6,silver)+
  stroke('M28 19q0 12 8 12t8-12M28 32h16',white,3)+box(34,19,4,11,red)+stroke('M27 35l-9 7m15-5-3 9m9-9 3 9m3-11 9 7',blue,3)],
 handover:[aqua,box(16,6,35,43,'#ba863a',4)+box(19,9,29,36)+box(26,4,15,8,silver)+stroke('M24 19h18m-18 5h12m-12 6h8','#556b80')+tick(48,36)],
 bafe:[red,box(14,10,36,35,amber)+box(12,8,36,35)+stroke('M18 15h18m-18 6h11m-11 6h8','#697b90')+
  fill('M42 30h14l5 17-8-3-4 6-6-7-7 3Z','#b13f4b')+dot(48,25,13,ink)+'<g transform="translate(18 5) scale(.75)">'+flame+'</g>'],
 ssaib:[blue,fill('M36 4q11 7 22 7 0 29-22 39Q14 40 14 11q11 0 22-7Z')+
  fill('M36 9q8 5 17 6-1 20-17 30Q20 35 19 15q9-1 17-6Z','#25789c')+
  fill('M36 9q8 5 17 6-1 20-17 30Z','#216283')+stroke('M26 26l7 7 13-15',aqua,4)],
 epa:[amber,fill('M18 22h36v13q-18 12-36 0Z',silver)+fill('M6 19l30-13 30 13-30 13Z',white)+
  stroke('M36 19l23 7v12',amber,3)+dot(36,19,3,'#728198')+fill('M59 34l-4 11h8Z',amber)],
 health:[amber,fill('M12 35a24 24 0 0 1 48 0Z','#ffbc2e')+fill('M13 33q3-16 15-18l3 18Z','#ffdf6d')+
  stroke('M29 30l-3-15m17 15 3-15','#cd7d16',3)+box(31,7,10,24,'#ffe179',4)+box(8,33,56,9,'#ce7d1c',4)+box(7,32,58,6,amber,3)],
 env:[aqua,fill('M22 41Q10 17 54 7q7 39-32 34Z','#64d89e')+fill('M22 41L54 7q7 39-32 34Z','#359667')+
  stroke('M15 46l30-27M33 29v-9m0 10h11','#d2ffe5',3)+fill('M55 23q-14 17 0 21 14-4 0-21Z',blue)+stroke('M52 37q0 3 3 3')],
 detector:[red,fill('M13 16h46l-5 18q-18 11-36 0Z',silver)+box(11,13,50,11,white,5)+box(18,29,36,7,white,3)+
  stroke('M20 26h4m3 0h5m3 0h5m3 0h4m3 0h2',ink)+dot(36,33,2,red)+stroke('M11 32l-4 4m8 1-2 6m47-11 4 4m-8 1 2 6',red,3)],
 pir:[aqua,fill('M38 29l27-14v30l-27-10Z','#65dbc341')+stroke('M40 32l24-16M40 32h24M40 32l24 13',aqua,1.4)+
  box(14,6,28,41,silver,8)+box(13,6,26,39,white,7)+dot(26,13,2,red)+box(17,20,18,20,'#b9d9df',5)+stroke('M19 26h14m-14 6h14M24 22v16m5-16v16','#eef9ff',1.5)],
 network:[aqua,stroke('M13 17v10h44V17M35 26v10',aqua,2.5)+box(6,5,19,10,white,3)+box(47,5,20,12,blue,2)+box(50,7,14,7,ink,1)+
  fill('M10 15q6 12 12 0Z',silver)+dot(16,16,3,ink)+box(16,33,40,15,silver,4)+box(17,33,38,12,'#354964',3)+
  [21,29,37,45].map(x=>box(x,36,6,5,ink,1)+dot(x+1,37,1,aqua)).join('')],
 cctv:[blue,fill('M15 20a21 21 0 0 0 42 0Z',silver)+fill('M20 20a16 16 0 0 0 32 0Z','#5c718c')+lens(36,29)+box(10,11,52,11,white,4)+box(11,18,50,4,silver)+dot(54,15,2,'#149273')],
 access:[amber,stroke('M16 46V8h34v38',silver,4)+fill('M18 9l24 6v34l-24-5Z','#527ea3')+dot(36,32,2,amber)+box(55,17,10,19,silver)+box(56,18,8,17,ink)+box(58,21,4,3,aqua,1)],
 security:[blue,stroke('M24 22v-3a12 12 0 0 1 24 0v4',white,6)+box(17,20,38,27,'#337ba6',5)+box(17,20,35,24,blue,5)+dot(35,29,4,ink)+box(33,31,4,8,ink)],
 combined:[amber,box(12,6,22,19,'#f45b54',4)+box(37,6,22,19,'#339f7e',4)+box(12,28,22,19,'#318fc0',4)+box(37,28,22,19,amber,4)+
  '<g transform="translate(11 8) scale(.3)">'+flame+'</g>'+stroke('M42 15l4 5 8-10',white,3)+dot(23,37,6)+dot(23,37,4,ink)+dot(22,36,1)+stroke('M42 37h12m-6-6v12',ink,3)]
};
function thumbnail(topic){
 const [tone,art]=topics[topic];
 return `<svg class="ac-picture ac-${topic}" aria-hidden="true" viewBox="0 0 72 54" width="56" height="42" stroke-linecap="round" stroke-linejoin="round">
 <rect width="72" height="54" fill="${tone}" fill-opacity=".095"/>${art}</svg>`;
}

function link(href,label,note='',topic){
 return `<a class="ac-row" href="${esc(href)}">${thumbnail(topic)}<span>${esc(label)}${note?`<small>${esc(note)}</small>`:''}</span>${icon('arrow')}</a>`;
}
const epaPages=[['advanced-fess-health-safety','Health & safety','health'],['fess-practice-env','Environment'],['fess-practice-fire','Fire detection','detector'],['fess-practice-intruder','Intruder alarms','pir'],['fess-practice-cctv','CCTV'],['fess-practice-access','Access control'],['fess-practice-security','Security'],['fess-practice-combined','Combined practice']];
const bsTopics=[['basics','Choosing a standard'],['fire','Fire alarms'],['evacuation','Evacuation systems'],['lighting','Emergency lighting'],['intruder','Intruder alarms'],['video','CCTV'],['doors','Access control'],['suppression','Sprinklers & extinguishers'],['handover','Handover']];
const rows=items=>'<div class="ac-rows">'+items.join('')+'</div>';
function contents({practice,tools}){
 return {
  general:rows([
   link('#training/@general/eml','Emergency lighting (EML)','BS 5266-1 · Spot a dark step','light'),
   link('#training/@general/fire','Fire alarms','BS 5839 · Trace a zone mismatch','callpoint'),
   link('#training/@general/cctv','CCTV','BS EN IEC 62676-4 · Check the recording','monitor'),
   link('#training/@general/network','CCTV networking','IP addresses, LANs, WANs & camera setup','network'),
   link('#training/@general/intruder','Intruder alarms','PD 6662 · Follow a signal','bellbox'),
   link('#training/@general/access','Access control','BS EN 60839 · Check a door release','release'),
   link('#training/@general/extinguishers','Fire extinguishers','BS 5306 · Inspect a fire point','extinguisher')
  ]),
  standards:link('#training/@standards','British Standards revision','All nine modules and mock assessment','standards')+
   rows(bsTopics.map(([id,label])=>link('#training/@standards/'+id,label,'',id))),
  schemes:rows([link('#training/@schemes/bafe','BAFE revision','Certification, service scope and handover','bafe'),
   link('#training/@schemes/ssaib','SSAIB revision','Security systems, monitoring and fire interfaces','ssaib')]),
  epa:link('./fess-revision-course.html','EPA revision','All subjects and mock practice','epa')+rows(epaPages.map(([href,name,topic])=>link('./'+href+'.html',name,'',topic||href.split('-').at(-1)))),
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
