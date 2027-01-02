import {twinflexPractice} from './lab-twinflex-practice.mjs?findr_release=pair-13';
import {cabinetFor,inspectCabinet} from './lab-inspect.mjs?findr_release=pair-6';
import {schematicView} from './wiring-device-view.mjs';
import devices from './wiring-devices.mjs';
import {dedicatedModels} from './wiring-model-ids.mjs';
const modelIds=new Set([...dedicatedModels,...Object.keys(devices)]);
import {families} from './lab-families.mjs';
import {mountIntruder} from './lab-security-ui.mjs?findr_release=pair-13';
import {securityKits} from './lab-security-models.mjs?findr_release=pair-6';
import {mountWiringLab} from './lab-ui.mjs?findr_release=pair-13';
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const byId=id=>families.find(f=>f.id===id);
const home='#wiring-lab/panels';
const route=f=>'#wiring-lab/'+f.id;
// Each training kit ends with the keypad. An empty pin bank still represents an RF device.
const caption=f=>securityKits[f.id]?(securityKits[f.id].pins.length-1)+' detectors · Keypad · Panel':f.kit?'3D circuit':f.accessories?'Cabinet · Device practice':'Cabinet · Panel checks';
const link=(url,title,cls='')=>`<a class="ldir-link ${cls}" href="${esc(url)}">${esc(title)}<span aria-hidden="true">→</span></a>`;
const shell=(title,sub,body,back='#emulator')=>`<section class="ldir"><div class="ldir-head"><a href="${back}">← ${back===home?'All panels':'Emulators'}</a><span>FINDR &nbsp; / &nbsp; WIRING LAB</span></div><div class="ldir-inner"><h1>${esc(title)}</h1><p>${esc(sub)}</p>${body}</div></section>`;
const group=(title,rows)=>`<h2>${title}</h2><div class="ldir-grid">${rows.join('')}</div>`;
const drawCard=e=>`<button class="ldir-item" type="button" data-action="wiring-lab" data-id="${esc(e.id)}"><small>${esc(e.brand)} · p${e.pdfPage} · ${modelIds.has(e.id)?schematicView(e.id)?'3D schematic':'3D detail':'Illustrated'}</small><b>${esc(e.title)}</b><i>→</i></button>`;
function drawings(root,entries){
 const rows=entries.filter(e=>e.reviewStatus==='reviewed'&&modelIds.has(e.id));
 root.innerHTML=shell('3D wiring maps','Choose a device or terminal group, trace a lead and try the connections yourself.',`
  <div class="ldir-search"><label class="ldir-filter">Search ${rows.length} maps<input type="search" placeholder="Brand, device or circuit"></label>
  ${link('#downloads/wiring','All wiring drawings')}</div><div class="ldir-results"></div>`,home);
 const input=root.querySelector('.ldir-filter input');
 function show(){
  const query=input.value.trim().toLowerCase();
  const filtered=rows.filter(e=>[e.brand,e.title,...(e.models||[])].join(' ').toLowerCase().includes(query));
  root.querySelector('.ldir-results').innerHTML=filtered.length?group(filtered.length+(filtered.length===1?' map':' maps'),filtered.map(drawCard)):'<p>No matching maps.</p>';
 }
 input.oninput=show;show();return ()=>{input.oninput=null};
}
function picker(root,filter){
 const kinds=[['','All',''],['fire','Fire','fire'],['intruder','Intruder','security']];
 const active=kinds.find(([id])=>id===filter)||kinds[0];
 const typeMatches=type=>f=>!type||f.type===type;
 const tabs=kinds.map(k=>{
  const [id,title,type]=k;
  const count=families.filter(typeMatches(type)).length;
  return '<a href="'+home+(id?'/'+id:'')+'"'+(k===active?' aria-current="page"':'')+'>'+title+' <span>'+count+'</span></a>';
 }).join('');
 root.innerHTML=shell('Choose a panel','Practise wiring, test a circuit or explore a panel’s controls.',`
 <nav class="ldir-types" aria-label="Panel type">${tabs}</nav>
 <div class="ldir-search"><label class="ldir-filter">Search models<input type="search" placeholder="Panel or brand" /></label>${link("#wiring-lab/maps","Browse 3D maps")}</div>
 <div class="ldir-results"></div>`);
 const input=root.querySelector('.ldir-filter input');
 function show(){
  const q=input.value.trim().toLowerCase();
  const list=families.filter(typeMatches(active[2])).filter(f=>[f.id,f.name,f.type,caption(f),securityKits[f.id]?'Intruder PIR DT keypad dual technology '+securityKits[f.id].name:'',f.kit||'',f.kit==='series65'?'Apollo Series 65':f.kit==='xp95'?'Apollo':f.kit==='s4'?'S-Quad S4-715':''].join(' ').toLowerCase().includes(q));
  root.querySelector('.ldir-results').innerHTML=['circuit','security','fire'].map(type=>{
   const rank=f=>f.kit?0:Object.keys(f.pages).length?1:f.accessories?2:3;
   const subset=list.filter(f=>type==='circuit'?f.kit:!f.kit&&f.type===type).sort((a,b)=>rank(a)-rank(b));
   if(!subset.length)return '';
   return group(type==='circuit'?'Fire circuits':type==='fire'?'Cabinets & panel checks':'Intruder circuits',subset.map(f=>
    `<a class="ldir-item ldir-kit" data-kit="${f.id}" href="${route(f)}"><img src="./lab-${f.id}.webp" alt=""><small>${f.kit==='series65'?'Series 65 · Zone':f.kit==='xp95'?'XP95 · Loop':f.kit==='s4'?'S-Quad · Loop':f.kit==='sen'?'SEN-715 · Loop':caption(f)}</small><b>${esc(securityKits[f.id]?.name||f.name)}</b><i>→</i></a>`));
  }).join('')||'<p>No matching panels.</p>';
 }
 input.oninput=show;show();return ()=>{input.oninput=null};
}
export function circuitsFor(family,variant,entries){
 const index=new Map(entries.map(entry=>[entry.id,entry]));
 const ids=Object.entries(family.pages).filter(([id])=>family.id!=='xfp'||!variant||id==='c-tec-xfp-'+variant+'-zone').flatMap(([,pages])=>pages);
 return ids.map(id=>index.get(id)).filter(entry=>entry?.reviewStatus==='reviewed');
}
function panelPage(root,f,variant,entries){
 const useVariant=variant&&Object.hasOwn(f.variants||{},variant);
 const suffix=useVariant?' · '+f.variants[variant]:'';
 const selection=f.variants&&!useVariant;
 const rows=circuitsFor(f,useVariant?variant:'',entries);
 const extras=(f.accessories||[]).map(id=>entries.find(e=>e.id===id&&e.reviewStatus==='reviewed')).filter(Boolean);
 const security=securityKits[f.id];
 const cabinet=!selection&&cabinetFor(f.id,variant);
 const body=selection?group('Choose the cabinet',Object.entries(f.variants).map(([k,label])=>link(route(f)+'/'+k,label))):
  [
   cabinet?'<div class="linspect"></div>':'',
   security?group('3D circuit',[link(route(f),'Wire '+security.name,'ldir-go')]):'',
   rows.length?group('Practise the wiring',rows.map(drawCard)):'',
   f.id==='twinflex'?'<section class="tf-practice" aria-label="Twinflex call points"></section>':'',
   extras.length?group(f.heading,extras.map(drawCard)):'',
   f.scope?`<p>${esc(f.scope)}</p>`:'',
   group('Panel controls',[link(useVariant?f.route+'/variant/'+variant:f.route,'Open emulator','ldir-go'),link(f.check.route+(useVariant?'/'+variant:''),f.check.label)]),
   useVariant?link(route(f),'Change variant'):'',
   '<p>Panel controls use a separate simulated site. Completing a drawing will not change the emulator.</p>'
  ].join('');
 root.innerHTML=shell(f.name+suffix,security?'Practise a two-detector circuit or open the separate keypad emulator. The reference drawings below can include other models.':selection?'Choose the model shown on your panel.':extras.length?'These activities cover device terminals. Any other panels in the drawings are separate examples. The full panel layout is awaiting verification.':rows.length?'Choose a drawing to trace the wires or practise the marked connections.':'The terminal layout for this model is awaiting verification. You can practise the panel checks below.',body,home);
 if(f.id==='twinflex')twinflexPractice(root.querySelector('.tf-practice'));
 if(cabinet)return inspectCabinet(root.querySelector('.linspect'),cabinet);
 return ()=>{};
}
export function enterFamily(root,id,variant,entries){
 if(id==='maps')return drawings(root,entries);
 const f=byId(id||'c-tec-cfp-standard');
 if(!f)return picker(root,id==='panels'?variant:undefined);
 if(securityKits[f.id]&&variant!=='drawings')return mountIntruder(root,securityKits[f.id],f);
 const xfp=f.id==='xfp';
 const ref=variant?.endsWith('-drawings');
 const choice=ref?variant.slice(0,-9):variant;
 if(!f.kit||ref||variant==='drawings'||(xfp&&!Object.hasOwn(f.variants,choice)))return panelPage(root,f,choice,entries);
 const leave=mountWiringLab(root,xfp?'xfp'+choice:f.id);
 const wrap=root.querySelector('.wirelab');
 if(!wrap)return leave;
 const diagrams=document.createElement('a');
 diagrams.href=route(f)+(xfp?'/'+choice+'-drawings':'/drawings');diagrams.className='lsub';diagrams.textContent='Drawings';
 const action=document.createElement('a');
 action.href=xfp?f.route+'/variant/'+choice:f.route;action.className='lsub lpanelgo';action.textContent='Panel controls';
 const foot=wrap.querySelector('.lfoot');
 function refresh(){
  if(wrap.dataset.step==='setup'){
   if(Object.keys(f.pages).length)foot.prepend(diagrams);
  }
  if(wrap.dataset.step==='test'&&wrap.dataset.board==='wood')foot.prepend(action);
 }
 const update=new MutationObserver(refresh);
 update.observe(wrap,{attributes:true,attributeFilter:['data-step']});refresh();
 const exit=e=>{
  if(id&&e.target.closest('[data-lab="leave"]')){
   e.preventDefault();e.stopPropagation();location.hash='#emulator';
  }
 };
 wrap.addEventListener('click',exit,true);
 return ()=>{update.disconnect();wrap.removeEventListener('click',exit,true);leave()};
}
