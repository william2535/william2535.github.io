// Local-only lookup. No site details are sent to trainers, links, analytics or storage.
import {fields} from './fire-guides.mjs';
import {PUBLISHED_PANELS} from './published-panel-emulators.mjs';
import {FIRE_SERVICE_BINDINGS} from './fire-service-manuals.mjs';

const key='findr.fire-tools.v1';
const names=Object.keys(fields);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const known=v=>names.includes(v);
let context=null,entered=false,fromJobsTab=false;
function handoff(id){
 try{
  const json=sessionStorage.getItem(key);
  if(!json)return;
  sessionStorage.removeItem(key);
  context=null;
  if(json.length>5000)return;
  const raw=JSON.parse(json),age=Date.now()-raw.savedAt;
  if(!known(id)||raw.discipline!==id||!Number.isFinite(raw.savedAt)||age<0||age>120000)return;
  const clean={discipline:id,openedInNewTab:raw.openedInNewTab===true};
  for(const field of ['site','floor','room','reference','type','manufacturer','model']){
   const value=raw[field];
   clean[field]=typeof value==='string'?value.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,' ').trim().slice(0,180):'';
  }
  if(clean.reference||clean.site||clean.type){context=clean;fromJobsTab=clean.openedInNewTab;}
 }catch{/* Storage blocked or invalid. Keep the public guide available. */}
}
export const fireRoute=route=>/^fire-tools=(all|alarm|eml|ext)$/.test(route);
export function manualSuggestion(query){
 const text=norm(query);
 const id=/emergencylight|emergencybulk|emergencyexit|^eml|exitbox|exitsign|emled3wmhbulk|^(?:esp)?d520$|easicheck/.test(text)?'eml':
  /extinguish|^ext(?:[0-9]+)?$|^p50$|britanniap50|^lifeco|^lw6sd$|^lc2d$/.test(text)?'ext':
  /firealarm|firedetection/.test(text)?'alarm':'';
 return id?'<a class="ft-suggestion" href="#fire-tools='+id+'/manuals">'+fields[id].name+' · Manufacturer references and training →</a>':'';
}
const paths={
 all:'M3 5l9-3 9 3v7q0 6-9 10-9-4-9-10z M8 12l3 3 5-6',
 alarm:'M5 15a7 7 0 1 1 14 0v2H5z M3 20h18 M2 4l2 2 M12 1v3 M22 4l-2 2 M9 13q0-2 2-2',
 eml:'M4 4h16q2 0 2 2v7q0 2-2 2H4q-2 0-2-2V6q0-2 2-2z M6 9h11 M10 6l-4 3 4 3 M6 18l-2 3 M12 18v4 M18 18l2 3',
 ext:'M10 7h5q3 0 3 4v10H7V11q0-4 3-4z M12 7V4h6L13 2 8 4 M10 7Q3 7 3 14v3 M10 12h5m-5 3h4',
 arrow:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',book:'M3 4c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1z M12 5v15',
 school:'M2 8l10-5 10 5-10 5z M6 10v7q6 5 12 0v-7 M22 8v7',external:'M9 5H4v15h15v-5 M13 4h7v7 M20 4L10 14',
 check:'M4 13l5 5L20 6',clear:'M6 6l12 12M6 18L18 6'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
const a=(href,title,detail,glyph='book',external=false)=>'<a class="ft-row" href="'+esc(href)+'"'+(external?' target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"':'')+'>'+icon(glyph)+'<span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span>'+icon(external?'external':'arrow')+'</a>';
const compact=list=>list.filter(Boolean).join(' · ');
const defaultZone='guide';
const course=f=>'<div class="ft-list">'+a('#training/@general/'+f.course,f.lesson,'Open the narrated course','school')+a('#training/@standards/'+f.revision,'Standards revision',f.reference)+'</div>';
const trainingPanels=[
 ['GENT Vigilon 4/6 loop','Classic · 2 km loop cards','#gent'],
 ['GENT Nano','Compact panel','#nano'],
 ['C-TEC CFP Standard','8-zone practice','#fire-panel/c-tec-cfp-standard'],
 ['Kentec Sigma CP','8-zone practice','#fire-panel/kentec-sigma-cp'],
 ...Object.values(FIRE_SERVICE_BINDINGS).map(item=>[item.title,item.scope,item.route]),
 ...PUBLISHED_PANELS.map(item=>[item.title,item.scope,item.route])
];
function relevantIndex(id,profile){
 const t=norm(profile?.type);
 if(id==='alarm'&&t&&!/panel|repeater|controlunit|cie/.test(t))return 1;
 if(id==='eml'){
  if(/central|battery|switch|control/.test(t))return 2;
  if(/sign|exit/.test(t))return 1;
 }
 if(id==='ext'&&/station|stand|cabinet|sign|hose|blanket/.test(t))return 1;
 return 0;
}
function guide(id,f,profile){
 const initial=relevantIndex(id,profile);
 return '<div class="ft-guide"><div class="ft-list">'+f.guide.map(([title,body],i)=>
  '<details name="ft-guide"'+(i===initial?' open':'')+'><summary><span>'+esc(title)+'</span>'+icon('arrow')+'</summary><p>'+esc(body)+'</p></details>').join('')+'</div>'+
  '<a class="ft-start" href="#fire-tools='+id+'/practice">Try a fictional inspection '+icon('arrow')+'</a></div>'+course(f);
}
function sources(id,f,profile){
 const notes='<p class="ft-note">Check the exact product and revision. The summaries below work offline. Full originals open on the publisher’s site.</p>';
 const summary={
  'ESP · EMLED3WMHBULK':'The ESP sheet covers several operating arrangements. Compare the installed arrangement before interpreting the lamp state. Its record separates functional observations from timed tests.',
  'ESP · D520':'The Duceri surface exit box has an indicator and a self-test function. Record the observed status and compare it with the monitoring guidance for the installed model. A dark indicator alone cannot identify the cause.',
  'Eaton · EasiCheck 1.5 Slave':'The central panel tracks fittings through addressable test interfaces. Match each result to the individual luminaire and its control record before using it as evidence.',
  'Britannia · P50':'The P50 guide describes two gauges and a visual inspection. Confirm the P50 variant and follow its specific procedure. Other cylinder designs can use different indicators.',
  'LIFECO · Portable range':'Identification examples from the model tables include LW6SD for a six-litre water unit and LC2D for a two-kilogram carbon dioxide unit. Confirm the nameplate before using any document.'
 };
 const source=(title,detail,url)=>'<details class="ft-source"><summary><span>'+esc(title)+'<small>'+esc(detail)+'</small></span>'+icon('arrow')+'</summary><p>'+esc(summary[title])+'</p>'+a(url,'Open original','Requires an internet connection','external',true)+'</details>';
 const model=norm(profile?.model),type=norm(profile?.type),maker=norm(profile?.manufacturer);
 const rank=([title,detail])=>model.length>2&&norm(title).includes(model)?4:
  (maker==='lifeco'||['lw6sd','lc2d'].includes(model))&&title.startsWith('LIFECO')?3:
  maker==='britannia'&&title.startsWith('Britannia')?2:
  /central|control/.test(type)&&/central/i.test(detail)||/sign|exit/.test(type)&&/exit/i.test(detail)||/bulkhead/.test(type)&&/bulkhead/i.test(detail)?1:0;
 const rows=f.sources.slice().sort((l,r)=>rank(r)-rank(l));
 return '<div><h2>Manufacturer references</h2>'+notes+'<div class="ft-list">'+rows.map(values=>source(...values)).join('')+'</div></div>'+
 '<div><h2>Inspection guidance</h2><div class="ft-list">'+a('https://www.essex-fire.gov.uk/sites/default/files/2025-10/log_book_-_fire_safety_october_2025_.pdf','Fire Safety Log Book','Essex County Fire and Rescue Service · October 2025','book',true)+'</div></div>';
}
function alarmSearch(box,profile,library){
 const items=[...library.devices.filter(x=>x.category==='fire').map(row=>({row,device:true})),...library.panels.filter(x=>x.category==='fire').map(row=>({row,device:false}))];
 const deviceType=profile&&!/panel|repeater/i.test(profile.type);
 const keywords=norm(profile?.type);
 const hint=/smoke/.test(keywords)?'smoke':/heat/.test(keywords)?'heat':/callpoint/.test(keywords)?'manual call':/sounder/.test(keywords)?'sounder':'';
 let limit=6;
 box.innerHTML='<div><label for="ft-search">Fire alarm devices and panels</label><input id="ft-search" type="search" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Manufacturer, model or part number"><p class="ft-note">Check the rating plate and exact variant before choosing a manual.</p><div id="ft-matches"></div></div>';
 const input=box.querySelector('#ft-search'),out=box.querySelector('#ft-matches');
 input.value=(profile?.model||profile?.manufacturer||hint).slice(0,120);
 function update(){
  const q=norm(input.value);
  const results=items.filter(({row})=>!q||[row.brand+' '+row.model,...(row.part_numbers||[]),...(row.aliases||[])].some(t=>norm(t).includes(q))).sort((l,r)=>Number(r.device===!!deviceType)-Number(l.device===!!deviceType));
  out.innerHTML='<div class="ft-list">'+results.slice(0,limit).map(({row,device})=>'<button class="ft-row" type="button" data-action="'+(device?'device-view':'panel')+'" data-id="'+esc(row.id)+'">'+icon('book')+'<span><strong>'+esc(row.brand+' '+row.model)+'</strong><small>'+(device?'Device':'Panel')+' · Identification and documents</small></span>'+icon('arrow')+'</button>').join('')+'</div>'+
   (!results.length?'<p role="status">No matching entry. Check the model, or search by manufacturer.</p>':'')+
   (results.length>limit?'<button type="button" data-more>Show more ('+results.length+')</button>':'');
  const more=out.querySelector('[data-more]');
  if(more)more.onclick=()=>{const previous=limit;limit+=10;update();out.querySelectorAll('[data-id]')[previous]?.focus()};
 }
 input.oninput=()=>{limit=6;update()};update();
}
// Deliberately narrower than catalogue search. A part number for another
// product in the same family must never select an unrelated simulator.
const modelNames=new Map([
 ['#gent',['Gent','Vigilon 4/6 loop','VIG1-24','VIG1-72']],
 ['#nano',['Gent','Nano','NANO-24']],
 ['#fire-panel/c-tec-cfp-standard',['C-TEC','CFP Standard','CFP708-4']],
 ['#fire-panel/kentec-sigma-cp',['Kentec','Sigma CP','K11080M2']],
 ['#minerva/variant/mx',['Tyco','Minerva MX','MX1000','MX4000','MX4000M']],
 ['#minerva/variant/mx2',['Tyco','Minerva MX2','MX2-100','MX2-200']],
 ['#xfp/variant/16',['C-TEC','XFP 16 Zone','XFP501E/X','XFP501E/H']],
 ['#xfp/variant/32',['C-TEC','XFP 32 Zone','XFP501/X','XFP501/H','XFP502/X','XFP502/H']],
 ['#twinflex',['Fike','TWINFLEXpro²']],
 ...PUBLISHED_PANELS.map(({route,brand,title})=>{
  const [family,part]=title.split(' · ');
  const names=[family.slice(brand.length).trim()];
  if(part)names.push(part);
  if(part==='VIGPLUS-24/72')names.push('VIGPLUS-24','VIGPLUS-72');
  return [route,[brand,...names]];
 })
]);
export function panelChoices(profile){
 if(!profile)return trainingPanels;
 if(!/panel|control unit|\bcie\b/i.test(profile.type)||/repeater|remote|mimic|indicator|display|interface/i.test(profile.type))return [];
 const model=norm(profile.model),brand=norm(profile.manufacturer);
 if(!model)return [];
 return trainingPanels.filter(([title,,route])=>{
  const [maker,...aliases]=modelNames.get(route)||[];
  if(!maker||brand&&brand!==norm(maker))return false;
  return model===norm(title)||aliases.some(name=>[norm(name),norm(maker+name)].includes(model));
 });
}
function modelList(profile){
 const choices=panelChoices(profile);
 if(!choices.length)return '';
 const label=profile?'Practise on '+choices[0][0]:'Choose a fire panel simulator';
 return '<details class="ft-models"><summary>'+esc(label)+' '+icon('arrow')+'</summary><p>Fictional training only. Check the exact variant and scope. No connection to live equipment.</p><div class="ft-list">'+choices.map(([name,scope,route])=>a(route,name,scope,'alarm')).join('')+'</div></details>';
}
function exercise(box,id,f){
 const data=f.exercise;
 let index=0,first=0,attempts=0;
 const series=data.decisions;
 const evidence='<div class="ft-evidence">'+icon(id)+'<div><strong>'+esc(data.asset)+'</strong><small>'+esc(data.site)+'</small></div></div>';
 function draw(focus=false){
  const complete=index===series.length;
  const label=complete?'Review':(index+1)+' of '+series.length;
  box.innerHTML='<div class="ft-exercise"><div class="ft-kicker">Fictional practice · '+label+'</div><h2 tabindex="-1">'+(complete?'Your handover':esc(data.name))+'</h2>'+evidence+
  (complete?'<p>'+first+' of '+series.length+' correct first time. This exercise leaves site records unchanged.</p><ul>'+series.map(step=>'<li>'+esc(step[1][step[2]])+'</li>').join('')+'</ul><button type="button" class="ft-start" data-run>Try again</button>':
   '<p>'+esc(data.scenario)+'</p><h3>'+esc(series[index][0])+'</h3><div class="ft-answers">'+series[index][1].map((v,i)=>'<button type="button" data-answer="'+i+'">'+esc(v)+'</button>').join('')+'</div><div role="status" class="ft-feedback"></div>')+'</div>';
  if(focus)box.querySelector('h2').focus();
  if(complete){box.querySelector('[data-run]').onclick=()=>{index=first=attempts=0;draw(true)};return;}
  const feedback=box.querySelector('[role=status]');
  const answers=box.querySelectorAll('[data-answer]');
  answers.forEach((btn,i)=>btn.onclick=()=>{
   const correct=i===series[index][2];
   btn.disabled=true;
   btn.dataset.mark=correct?'yes':'retry';
   if(!correct){
    attempts++;
    feedback.innerHTML='<strong>Look again</strong><p>'+esc(series[index][3])+'</p>';
    feedback.scrollIntoView({block:'nearest'});
    return;
   }
   if(!attempts)first++;
   answers.forEach(el=>el.disabled=true);
   feedback.innerHTML='<strong>Correct</strong><p>'+esc(series[index][3])+'</p><button type="button" class="ft-start">'+(index===series.length-1?'Review handover':'Continue')+icon('arrow')+'</button>';
   const next=feedback.querySelector('button');
   next.onclick=()=>{index++;attempts=0;draw(true)};
   next.focus({preventScroll:true});feedback.scrollIntoView({block:'nearest'});
  });
 }
 draw();
}
export function renderFireTools(app,route,view,library){
 const id=route.split('=')[1];
 if(!entered){handoff(id);entered=true}
 const f=fields[id],profile=context?.discipline===id?context:null;
 const zone=['manuals','practice'].includes(view)?view:defaultZone;
 const heading=profile?compact([profile.reference,profile.type]):'';
 const where=profile?compact([profile.site,profile.floor,profile.room]):'';
 const hardware=profile?compact([profile.manufacturer,profile.model]):'';
 const exits=fromJobsTab?'<button data-return type="button">'+icon('back')+' Back to Jobs</button>':'<a href="#home">'+icon('back')+' FINDR</a>';
 app.innerHTML='<section class="ft" data-field="'+id+'" aria-labelledby="ft-title"><header><div class="ft-top">'+exits+'<span>Fire protection</span></div>'+
 '<nav class="ft-tabs" aria-label="Fire protection discipline">'+['all',...names].map(code=>'<a data-field="'+code+'" href="#fire-tools='+code+'" aria-label="'+(fields[code]?.name||'All')+'"'+(id===code?' aria-current="page"':'')+'>'+icon(code)+'<span>'+({all:'All',alarm:'Fire alarms',eml:'EML',ext:'Extinguishers'})[code]+'</span></a>').join('')+'</nav></header>'+
 '<div><h1 id="ft-title">'+(f?.name||'Field guides')+'</h1>'+
 (profile?'<div class="ft-context"><div><small>From Jobs · This tab only</small><strong>'+esc(heading||where)+'</strong>'+(where&&heading?'<span>'+esc(where)+'</span>':'')+(hardware?'<span>'+esc(hardware)+'</span>':'')+'</div><button type="button" aria-label="Clear asset context" data-forget>'+icon('clear')+'</button></div>':'')+'</div>'+
 (f?'<nav class="ft-modes" aria-label="Resource">'+[['guide','Guide'],['manuals','Manuals'],['practice','Practice']].map(([v,label])=>'<a href="#fire-tools='+id+'/'+v+'"'+(v===zone?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><div class="ft-content"></div>':
 '<div class="ft-list">'+names.map(code=>a('#fire-tools='+code,fields[code].name,fields[code].summary,code)).join('')+'</div>')+
 '<p class="ft-footer">Learning and identification only. Follow site procedures and the exact manufacturer instructions. Refer safety concerns to the responsible person and competent service provider.</p></section>';
 const root=app.querySelector('.ft');
 root.querySelector('[data-forget]')?.addEventListener('click',()=>{context=null;renderFireTools(app,route,view,library)});
 root.querySelector('[data-return]')?.addEventListener('click',()=>{window.close();setTimeout(()=>{const back=root.querySelector('[data-return]');if(back)back.textContent='Switch to your Jobs tab'},200)});
 if(!f)return;
 root.addEventListener('click',event=>{
  const original=event.target.closest('a[target="_blank"]');
  if(original&&!navigator.onLine){
   event.preventDefault();
   const note=original.querySelector('small');
   if(note){note.setAttribute('role','status');note.textContent='Offline. Reconnect to open this original.';}
  }
 });
 const box=root.querySelector('.ft-content');
 if(zone==='manuals'){
  if(id==='alarm')alarmSearch(box,profile,library);else box.innerHTML=sources(id,f,profile);
 }else if(zone==='practice'){
  box.innerHTML=(id==='alarm'?modelList(profile):'')+'<div class="ft-case"></div>'+course(f);
  exercise(box.querySelector('.ft-case'),id,f);
 }else box.innerHTML=guide(id,f,profile);
}
