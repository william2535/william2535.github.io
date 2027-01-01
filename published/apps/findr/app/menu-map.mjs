import {APP_VERSION} from './version.mjs?findr_release=0.47.105';
import {verifiedPath,mainStatus,rememberSampleOrigin,labGuidePaths} from './main-menu-paths.mjs?findr_release=0.47.102';
import {renderMapTrainingLinks} from './training-menu-map.mjs';
import {prepareMenuMap,searchMenuMaps,menuBreadcrumbs,menuChildren,menuNodeKind,menuCodeLabel,menuReferenceText,menuSourceLink} from './menu-map-engine.mjs?findr_release=0.47.102';
import {MENU_MAP_CATALOGUE,menuMapFamily,menuMapType,menuEntryRoutes,menuSimulationLabel,wiringLabHref} from './menu-map-registry.mjs?findr_release=0.47.101';

const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href = (profile='',node='') => '#menus'+(profile?'/'+encodeURIComponent(profile):'')+(node?'/'+encodeURIComponent(node):'');
const button = (action,label,extra='') => `<button type="button" class="secondary" data-menu-action="${action}" ${extra}>${label}</button>`;
const titleFor = map => menuMapFamily(map)?.title||map.title;
const mapLabel=(map,node)=>mainStatus(menuMapFamily(map),node)||menuSimulationLabel(node);
const simulationBadge = (map,node) => {const label=mapLabel(map,node);return label?`<span class="menu-simulation-status" data-simulation-status="${esc(verifiedPath(menuMapFamily(map),node)?'implemented':node.simulationStatus==='implemented'?'mapped':node.simulationStatus||'reference-only')}">${esc(label)}</span>`:'';};
const lineage = (map,node) => menuBreadcrumbs(map,node.id);
const distinct = values => [...new Set(values.filter(Boolean))];
const types = nodes => ({menus:new Set([...nodes.filter(n=>n.kind==='menu').map(n=>n.id),...nodes.map(n=>n.parentId).filter(Boolean)]).size,actions:nodes.filter(n=>['command','status'].includes(n.kind)).length,fields:nodes.filter(n=>['setting','selection','reference'].includes(n.kind)).length});
const routeText = nodes => nodes.map(n=>`${n.code!=null?n.code+' ':''}${n.label}`).join(' › ');

export function createMenuMapController({app,profiles,toast}) {
  const catalogue=MENU_MAP_CATALOGUE, byFamily=new Map(catalogue.map(m=>[m.id,m])), loaded=new Map(), loading=new Map();
  const categories={fire:'Fire',security:'Intruder',access:'Access control',cctv:'CCTV',warden:'Warden call'};
  let loadToken=0,searchToken=0,searchTimer,query='',profileFilter='',category='',rootFilter='',includeValues=true,playableOnly=false,resultLimit=30,childLimit=60,modelTerm='',modelKind='';
  let currentMap=null,currentNode=null,requestedProfile='',requestedNode='';
  async function loadOne(id){
    if(loaded.has(id))return loaded.get(id);
    if(loading.has(id))return loading.get(id);
    const promise=(async()=>{
      const r=await fetch('./data/menu-maps/'+encodeURIComponent(id)+'.json?findr_release='+APP_VERSION);
      if(!r.ok)throw Error('Reference unavailable for '+(byFamily.get(id)?.title||id)+'.');
      const raw=await r.json();
      if(raw.profileId!==id)throw Error('Unexpected model reference.');
      const map=prepareMenuMap(raw);loaded.set(id,map);return map;
    })().finally(()=>loading.delete(id));
    loading.set(id,promise);return promise;
  }
  async function searchScope(ids){
    const results=new Array(ids.length);let next=0;
    await Promise.all(Array.from({length:Math.min(ids.length,10)},async()=>{while(next<ids.length){const i=next++;try{results[i]=await loadOne(ids[i]);}catch{results[i]=null;}}}));
    return results;
  }
  function searchBox(){
    return `<section class="menu-search-panel" aria-labelledby="menu-search-label"><label id="menu-search-label" for="menu-query">Search by task, menu or number</label><div class="menu-search-row"><input id="menu-query" type="search" data-menu-search value="${esc(query)}" placeholder="Try “event log”, “lamp test” or “software version”" autocomplete="off"><label class="menu-filter-label">Model<select data-menu-profile aria-label="Filter menu maps by model"><option value="">All models</option>${catalogue.map(f=>`<option value="${esc(f.id)}" ${f.id===profileFilter?'selected':''}>${esc(f.title)}</option>`).join('')}</select></label></div><div class="menu-search-options"><label><input type="checkbox" data-menu-practice ${playableOnly?'checked':''}> Playable standalone only</label><label><input type="checkbox" data-menu-values ${includeValues?'checked':''}> Include values and references</label><div class="menu-examples">${['event log','lamp test','device status','software version'].map(q=>button('phrase',esc(q),`data-value="${esc(q)}"`)).join('')}</div></div><div data-menu-results></div></section>`;
  }
  const familyKind=f=>f.kind==='test-lab'?'Test Lab':'Core emulator';
  const condensed=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
  function browseModels(){
    const target=app.querySelector('[data-menu-models]');if(!target)return;
    const q=condensed(modelTerm), list=catalogue.filter(f=>(!category||f.category===category)&&(!modelKind||familyKind(f)===modelKind)&&(!q||condensed(f.title+' '+f.id).includes(q)));
    const cap=36, shown=app.querySelector('[data-menu-model-limit]')?.dataset.menuModelLimit==='all'?Infinity:cap;
    target.innerHTML=`<p class="menu-results-caption" role="status">${list.length} matching ${list.length===1?'model':'models'}</p><ul class="menu-model-list">${list.slice(0,shown).map(f=>`<li><a href="${href(f.id)}"><strong>${esc(f.title)}</strong><small>${esc(categories[f.category]||f.category)} · ${esc(familyKind(f))}</small></a><a href="${esc(f.route)}" aria-label="Open ${esc(f.title)} trainer">Trainer →</a></li>`).join('')}</ul>${list.length>shown?button('models-more',`Show all ${list.length} models`):''}`;
  }
  function sourceRefs(map,node){
    return `<div class="menu-source-links">${(node.sourceRefs||[]).map(ref=>{
      const source=map._sourceById.get(ref.sourceId),url=source&&menuSourceLink(source,ref);
      return `<a ${url?`href="${esc(url)}" target="_blank" rel="noopener noreferrer"`:''}><strong>${esc(source?.edition||source?.title||ref.sourceId)}</strong><span>${source?.sectionAnchors===true&&ref.section?esc(ref.section):`${ref.printedPage?`Printed p${esc(ref.printedPage)} · `:''}PDF p${esc(ref.pdfPage)}`} ↗</span></a>`;
    }).join('')}</div>`;
  }

  function breadcrumbs(map,node){
    return `<nav class="menu-breadcrumbs" aria-label="Menu location"><a href="${href()}">All panels</a><span aria-hidden="true">›</span><a href="${href(map.profileId)}">${esc(titleFor(map))}</a>${lineage(map,node).map((n,i,a)=>`<span aria-hidden="true">›</span>${i===a.length-1?`<span aria-current="page">${esc(n.label)}</span>`:`<a href="${href(map.profileId,n.id)}">${esc(n.label)}</a>`}`).join('')}</nav>`;
  }

  function mapCard(map){
    const counts=types(map.nodes);
    return `<a class="menu-map-card" href="${href(map.profileId)}"><span class="menu-card-kicker">${esc(menuMapType(map))}</span><h2>${esc(titleFor(map))}</h2><p>${esc(map.baseline)}</p><div class="menu-card-stats"><strong>${map.nodes.length.toLocaleString()}</strong><span>indexed entries<br>${counts.menus} reference groups</span></div><span class="menu-card-link">Explore the map <span aria-hidden="true">→</span></span></a>`;
  }

  function gapItem(map,gap){
    return `<details class="menu-gap"><summary><span class="menu-gap-priority">${gap.priority==='high'?'PRIORITY':'CHECK'}</span> ${esc(gap.title||gap.id)}</summary><p><strong>Question:</strong> ${esc(gap.question)}</p><p>${esc(gap.reason)}</p><p><strong>Evidence needed:</strong> ${esc(gap.neededEvidence)}</p>${button('copy-gap','Copy this question',`data-profile="${esc(map.profileId)}" data-gap="${esc(gap.id)}"`)}</details>`;
  }

  function landing(){
    app.innerHTML=`<section class="menu-page" data-menu-root><div class="menu-heading"><div><div class="eyebrow">FINDR / MENU MAPS &amp; EMULATORS</div><h1>Find the route.<br><em>Try it on the panel.</em></h1><p>Start with a task or choose your exact model. Look for Playable to practise without a course.</p></div><div class="menu-research-stamp"><strong>${catalogue.length}</strong><span>mapped model entries across five disciplines</span><small>Menu references and trainer coverage are not the same thing.</small></div></div>${searchBox()}<section class="menu-family-section menu-model-browser"><div class="menu-section-title"><h2>Browse models</h2><a class="secondary" href="./test-builds/index.html#builds">Open Test Lab →</a></div><div class="menu-model-filters"><label>Find a model<input data-menu-model-term type="search" placeholder="e.g. MxPro 5, Taktis or Net2" value="${esc(modelTerm)}"></label><label>Discipline<select data-menu-category><option value="">All disciplines</option>${Object.entries(categories).map(([id,label])=>`<option value="${id}" ${category===id?'selected':''}>${label}</option>`).join('')}</select></label><label>Trainer type<select data-menu-model-kind><option value="">All trainers</option>${['Core emulator','Test Lab'].map(x=>`<option ${modelKind===x?'selected':''}>${x}</option>`).join('')}</select></label></div><div data-menu-model-limit="36"></div><div data-menu-models></div></section><details class="menu-legend"><summary>What counts as playable?</summary><p>A trainer link lets you open the relevant simulator. A guided route highlights controls only where one is verified. A manual reference is not a simulated screen. Hardware and firmware may differ.</p></details></section>`;
    browseModels();
    renderResults();
  }

  function wiringLink(map){
    const route=wiringLabHref(map.profileId);
    return route?`<a class="emulator-wiring" href="${route}">Wiring Lab</a>`:'';
  }

  function panelActions(map){
    const family=menuMapFamily(map);
    if(!family)return '';
    const kind=family.category==='access'?'access-control trainer':family.category==='security'?'keypad emulator':'panel emulator';
    const launch=`<a class="secondary" href="${esc(family.route)}">Open ${kind} →</a>`;
    const lab=wiringLink(map);
    return lab?`<div class="inline-actions">${launch}${lab}</div>`:launch;
  }

  function panel(map){
    const roots=menuChildren(map),counts=types(map.nodes);
    // LightSYS2 supplies a coverage note and root sections instead of a mappedAreas list.
    const mappedAreas=map.coverage.mappedAreas??roots.map(node=>node.label);
    app.innerHTML=`<section class="menu-page" data-menu-root><a class="back" href="${href()}">← All menu maps</a><div class="menu-panel-heading"><div><div class="eyebrow">${esc(menuMapType(map).toUpperCase())}</div><h1>${esc(titleFor(map))}</h1><p>${esc(map.baseline)}</p></div>${panelActions(map)}</div>${renderMapTrainingLinks(map.profileId)}${searchBox()}<div class="menu-scope"><strong>Model scope</strong><p>${esc(map.panelModels.join(' · '))}</p><p>${esc(map.scope)}</p><small>${counts.menus} reference groups · ${counts.actions} actions/status entries · ${counts.fields} settings, choices and references</small></div><div class="menu-panel-layout"><section><h2>Choose a reference section</h2><div class="menu-branch-list">${roots.map(node=>nodeLink(map,node)).join('')}</div><section class="menu-numbering"><h2>Numbers and navigation</h2><p>${esc(map.numbering.explanation)}</p><dl>${map.numbering.examples.map(example=>typeof example==='string'?`<div><dt>${esc(example)}</dt><dd></dd></div>`:`<div><dt>${esc(example.code)}</dt><dd>${esc(example.meaning)}</dd></div>`).join('')}</dl>${map.numbering.caveats.length?`<ul>${map.numbering.caveats.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}<h3>Key actions</h3><dl>${map.navigation.map(n=>`<div><dt>${esc(n.keys)}</dt><dd>${esc(n.action)}</dd></div>`).join('')}</dl></section></section><aside><section class="menu-evidence"><h2>Source editions</h2>${map.sources.map(source=>`<details><summary>${esc(source.edition)}</summary><p>${esc(source.title)}</p><p>${esc(source.scope||'See the edition and model details in this source.')}</p><p class="small">${esc(source.pageNumbering||'PDF links use one-based page numbers.')}</p><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a></details>`).join('')}</section><section class="menu-coverage"><h2>Coverage and limits</h2><p>${esc(map.coverage.strategy||map.coverage.note)}</p><details><summary>Mapped areas</summary><ul>${mappedAreas.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details><details><summary>Still outside this baseline</summary><ul>${map.coverage.excludedAreas.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details><p class="small">${esc(map.coverage.confidence)}</p></section></aside></div><section class="menu-gap-section"><h2>Questions for this panel</h2><p>Resolve these against the exact model and firmware before treating the reference as a verified match.</p>${map.gaps.map(gap=>gapItem(map,gap)).join('')}</section></section>`;
    renderResults();
  }

  function nodeLink(map,node){
    const count=menuChildren(map,node.id).length;
    return `<a class="menu-branch" href="${href(map.profileId,node.id)}"><span class="menu-branch-code ${node.code==null?'menu-branch-code-blank':''}">${node.code!=null?esc(node.code):'↳'}</span><span><strong>${esc(node.label)}</strong><small>${menuNodeKind(node)}${count?' · '+count+' entries':''}${mapLabel(map,node)?' · '+esc(mapLabel(map,node)):''}${node.code!=null&&['setting','selection','reference'].includes(node.kind)?' · '+esc(menuCodeLabel(node)):''}</small></span><span class="menu-branch-arrow" aria-hidden="true">→</span></a>`;
  }

  function entry(map,node){
    const path=lineage(map,node),children=menuChildren(map,node.id),parent=map._byId.get(node.parentId),related=map.gaps.filter(gap=>gap.affectedNodeIds?.includes(node.id)),conditions=distinct(path.flatMap(n=>n.conditions||[]));
    const profile=profiles.find(p=>p.id===map.profileId),taskIds=(node.practiceTaskIds||[]).filter(id=>profile?.tasks.some(task=>task.id===id));
    const crossRefs=(node.relatedNodeIds||[]).map(id=>map._byId.get(id)).filter(Boolean),routes=menuEntryRoutes(map,node),family=menuMapFamily(map);
    const distinctPractice=routes.practice&&routes.practice!==routes.hints;
    const priorActions=`${distinctPractice?`<a class="primary" href="${esc(routes.practice)}">${family?.kind==='keypad'?(node.kind==='reference'?'Open emulator reference':'Open on keypad'):family?.kind==='published-panel'?'Open emulator':family?.kind==='test-lab'?(family.category==='security'?'Open experimental keypad':family.category==='access'?'Open access-control trainer':'Open experimental emulator'):'Practise linked lesson'} →</a>`:''}${routes.hints?`<a class="${distinctPractice?'secondary':'primary'} menu-show-hints" href="${esc(routes.hints)}" title="Follow the highlighted physical controls yourself">SHOW HINTS</a>`:''}`;
    const launch=verifiedPath(family,node);
    const routeActions=family?.kind==='test-lab'?
      (launch?`<a class="primary" data-standalone-path href="${esc(launch)}">Follow panel keys →</a><a class="secondary" href="${esc(family.route)}">Open experimental panel</a>`:priorActions):
      launch?`<a class="primary" data-standalone-path href="${esc(launch)}">${launch.includes('/sample/')?'Open on panel':launch.includes('/indication/')?'View fictional indication':family.kind==='conventional'?'Find control on panel':family.kind==='keypad'?'Open on keypad' :'Open on panel'} →</a>${launch.includes('/sample/')?`<a class="secondary" href="${esc(node.hintsRoute)}">Follow key hints</a>`:''}`:
      routes.hints?.includes('/coach/')||routes.practice?.includes('/coach/')?`<a class="secondary" href="${esc(routes.hints||routes.practice)}">Related training</a>`:
      `<a class="secondary" href="${esc(family.route)}">Open panel home</a>`;
    app.innerHTML=`<section class="menu-page" data-menu-root>${breadcrumbs(map,node)}<div class="menu-entry-topline"><span class="menu-kind">${menuNodeKind(node)}</span>${simulationBadge(map,node)}<span>${esc(menuCodeLabel(node)||'No verified numeric shortcut')}</span></div><div class="menu-entry-heading"><div><h1>${esc(node.label)}</h1><p>${esc(node.summary)}</p></div><div class="inline-actions">${routeActions}${wiringLink(map)}${renderMapTrainingLinks(map.profileId,node.id)}${button('copy-entry','Copy route + references')}</div></div>${!launch&&!routes.practice&&!routes.hints?`<p class="menu-route-note">${node.simulationStatus==='implemented'?'This map entry has no verified standalone route.':'Read this entry as a source reference. No verified interactive route is linked.'}</p>`:''}<div class="menu-entry-baseline"><strong>${esc(titleFor(map))}</strong><span>${esc(map.baseline)}</span></div><div class="menu-entry-layout"><div><section class="menu-path-card"><h2>Where it sits</h2><ol>${path.map(n=>`<li><a href="${href(map.profileId,n.id)}">${n.code!=null?`<span>${esc(n.code)}</span> `:''}${esc(n.label)}</a><small>${menuNodeKind(n)}</small></li>`).join('')}</ol>${node.address?`<p><strong>Documented address:</strong> <code>${esc(node.address)}</code></p>`:''}<p class="small">Numbers remain local to their menu or field. This hierarchy does not imply that its numbers can be entered as one continuous code.</p></section>${node.documentedSteps?.length?`<section class="menu-path-card"><h2>Manual steps</h2><p>Documented in the manufacturer manual.</p><ol>${node.documentedSteps.map(step=>`<li><div><strong>${esc(step.title)}</strong><p>${esc(step.instruction)}</p></div></li>`).join('')}</ol></section>`:''}${children.length?`<section class="menu-children"><div class="menu-section-title"><h2>Within this entry</h2><span>${children.length} entries</span></div><div class="menu-branch-list">${children.slice(0,childLimit).map(n=>nodeLink(map,n)).join('')}</div>${children.length>childLimit?button('more-children',`Show all ${children.length} entries`):''}</section>`:'<p class="menu-leaf-note">This is the end of the currently documented branch. The source page contains its detailed behaviour and configuration rules.</p>'}${crossRefs.length?`<section class="menu-linked-reference"><h2>Related documented entries</h2><p>Shared definitions or edition-specific counterparts linked by the source map.</p><div class="menu-branch-list">${crossRefs.map(n=>nodeLink(map,n)).join('')}</div></section>`:''}${taskIds.length?`<section class="menu-linked-practice"><h2>Practise this route</h2>${taskIds.map(id=>`<a class="secondary" href="#practice/${esc(map.profileId)}/${esc(id)}">${esc(profile.tasks.find(t=>t.id===id).title)} →</a>`).join('')}</section>`:''}${parent?`<a class="back" href="${href(map.profileId,parent.id)}">← ${esc(parent.label)}</a>`:''}</div><aside><section class="menu-entry-evidence"><h2>Check the evidence</h2><p><strong>Access:</strong> ${esc(node.access||'See the source')}</p>${conditions.length?`<h3>When it applies</h3><ul>${conditions.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}${node.notes?.length?`<h3>Details to keep in mind</h3><ul>${node.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul>`:''}${sourceRefs(map,node)}<p class="small">A cited manual confirms the documented reference. The real panel’s firmware and configuration still need to match.</p></section>${related.length?`<section class="menu-entry-gaps"><h2>Unresolved at this entry</h2>${related.map(gap=>gapItem(map,gap)).join('')}</section>`:''}<section class="menu-contribute"><h2>Different on your panel?</h2><p>Capture the exact menu label, its parent screen, the panel model and software version. This makes the difference reproducible.</p>${button('copy-gap-template','Copy evidence checklist')}</section></aside></div></section>`;
  }

  async function renderResults(){
    const target=app.querySelector('[data-menu-results]');if(!target)return;
    const token=++searchToken;
    if(!query.trim()&&!playableOnly){target.innerHTML='';return;}
    const scoped=profileFilter?[profileFilter]:catalogue.filter(f=>!playableOnly||f.kind!=='test-lab'||Object.hasOwn(labGuidePaths,f.id)).map(f=>f.id);
    if(scoped.some(id=>!loaded.has(id)))target.innerHTML='<p class="menu-results-caption" role="status">Searching references…</p>';
    const all=await searchScope(scoped);
    if(token!==searchToken||!target.isConnected)return;
    const ready=all.filter(Boolean), partial=all.length-ready.length;
    const matches=query.trim()?searchMenuMaps(ready,query,{profileId:profileFilter,rootId:rootFilter,includeValues}):
      ready.flatMap(map=>map._entries.filter(e=>(!rootFilter||e.path.some(n=>n.id===rootFilter))&&(includeValues||e.node.kind!=='selection')));
    const results=matches.filter(r=>{
      if(!playableOnly)return true;
      return Boolean(verifiedPath(menuMapFamily(r.map),r.node));
    });
    target.innerHTML=`${partial?`<p class="menu-results-caption" role="status">${partial} ${partial===1?'map unavailable':'maps unavailable'}. Results cover the maps that loaded.</p>`:''}<div class="menu-result-heading" role="status">${results.length} matching ${results.length===1?'entry':'entries'}${profileFilter?' in '+esc(byFamily.get(profileFilter)?.title||''):''}</div>${results.length?`<div class="menu-search-results">${results.slice(0,resultLimit).map(({map,node,path,approximate})=>`<a class="menu-result" href="${href(map.profileId,node.id)}"><div class="menu-result-meta"><strong>${esc(titleFor(map))}</strong><span>${menuNodeKind(node)}${approximate?' · similar spelling':''}${mapLabel(map,node)?' · '+esc(mapLabel(map,node)):''}</span></div><h3>${node.code!=null?`<span>${esc(node.code)}</span> `:''}${esc(node.label)}</h3><p>${esc(routeText(path.slice(0,-1)))}</p><small>${esc(map._sourceById.get(node.sourceRefs[0]?.sourceId)?.edition||map.baseline)}${node.address?' · '+esc(node.address):''}</small></a>`).join('')}</div>${results.length>resultLimit?button('more-results',`Show more (${Math.min(resultLimit,results.length)} of ${results.length})`):''}`:`<div class="menu-no-match"><h3>${playableOnly?'No tested standalone match.':'No documented match.'}</h3><p>Try the exact display wording, a shorter phrase or another panel filter. An empty result means this index has no matching verified entry; it does not prove the real panel lacks that menu.</p>${button('copy-search-gap','Copy this missing-menu question')}</div>`}`;
  }

  async function copy(text){try{await navigator.clipboard.writeText(text);toast?.('Copied with its model, edition and source references.');}catch{
    const box=document.createElement('textarea');box.className='menu-copy-fallback';box.readOnly=true;box.rows=12;box.value=text;app.querySelector('[data-menu-root]')?.append(box);box.focus();box.select();toast?.('Select and copy the reference text below.');
  }}

  async function render(profileId,nodeId){
    const token=++loadToken;++searchToken;requestedProfile=profileId;requestedNode=nodeId;
    currentMap=currentNode=null;
    if(!profileId){profileFilter='';rootFilter='';landing();return;}
    app.innerHTML='<section class="menu-page"><div class="loading">Opening the selected model…</div></section>';
    try{
      if(!byFamily.has(profileId))throw Error('This model is not in the menu-map catalogue.');
      const map=await loadOne(profileId);
      if(token!==loadToken||!location.hash.startsWith('#menus'))return;
      currentMap=map;
      currentNode=currentMap._byId.get(nodeId)||null;profileFilter=profileId;rootFilter='';childLimit=60;
      if(nodeId&&!currentNode){app.innerHTML=`<section class="menu-page"><h1>That reference was not found.</h1><p>It may refer to another edition.</p><a class="primary" href="${href(profileId)}">Open this model’s map</a></section>`;return;}
      currentNode?entry(currentMap,currentNode):panel(currentMap);
    }catch(error){if(token!==loadToken||!location.hash.startsWith('#menus'))return;app.innerHTML=`<section class="menu-page" data-menu-root><h1>This model could not load.</h1><p>${esc(error.message)} Other models can still be browsed.</p>${button('retry','Try again')} <a class="back" href="${href()}">All models</a></section>`;}
  }

  function refreshModels(){const limit=app.querySelector('[data-menu-model-limit]');if(limit)limit.dataset.menuModelLimit='36';browseModels();}
  app.addEventListener('input', event=>{
    if(event.target.matches('[data-menu-model-term]')){modelTerm=event.target.value;refreshModels();return;}
    if(!event.target.matches('[data-menu-search]'))return;
    query=event.target.value;resultLimit=30;++searchToken;clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{if(event.target.isConnected)renderResults();},140);
  });
  app.addEventListener('change',event=>{
    if(event.target.matches('[data-menu-category]')){category=event.target.value;refreshModels();}
    if(event.target.matches('[data-menu-model-kind]')){modelKind=event.target.value;refreshModels();}
    if(event.target.matches('[data-menu-profile]')){profileFilter=event.target.value;rootFilter='';resultLimit=30;renderResults();}
    if(event.target.matches('[data-menu-values]')){includeValues=event.target.checked;resultLimit=30;renderResults();}
    if(event.target.matches('[data-menu-practice]')){playableOnly=event.target.checked;resultLimit=30;renderResults();}
  });
  app.addEventListener('click',event=>{
    const sample=event.target.closest('a[data-standalone-path]');
    if(sample&&!event.defaultPrevented&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&currentMap&&currentNode){
      rememberSampleOrigin(menuMapFamily(currentMap),currentNode);
    }
    const target=event.target.closest('[data-menu-action]');if(!target||!app.contains(target))return;
    const action=target.dataset.menuAction;
    if(action==='retry'){render(requestedProfile,requestedNode);return;}
    if(action==='models-more'){app.querySelector('[data-menu-model-limit]').dataset.menuModelLimit='all';browseModels();return;}
    if(action==='phrase'){query=target.dataset.value;const input=app.querySelector('[data-menu-search]');input.value=query;input.focus();resultLimit=40;renderResults();}
    if(action==='more-results'){resultLimit+=40;renderResults();}
    if(action==='more-children'&&currentNode){childLimit=Infinity;entry(currentMap,currentNode);}
    if(action==='copy-entry'&&currentNode)copy(menuReferenceText(currentMap,currentNode)+'\nFINDR: '+location.href);
    if(action==='copy-gap'){
      const map=loaded.get(target.dataset.profile),gap=map?.gaps.find(g=>g.id===target.dataset.gap);
      if(gap)copy(`${titleFor(map)} — ${map.baseline}\n${gap.title}\nQuestion: ${gap.question}\nWhy: ${gap.reason}\nEvidence needed: ${gap.neededEvidence}\nFINDR: ${location.origin+location.pathname+href(map.profileId)}`);
    }
    if(action==='copy-gap-template'&&currentNode)copy(menuReferenceText(currentMap,currentNode)+'\n\nObserved on my panel:\nControl panel model:\nPanel software version:\nKeypad model/version:\nUser/engineer role:\nParent menu label and number:\nActual entry label and number:\nWhat differs (include before/after screens):\nMatching manual edition, if available:\nDo not include passcodes or customer details.');
    if(action==='copy-search-gap')copy(`FINDR missing-menu lookup\nSearch: ${query}\nPanel filter: ${profileFilter||'All families'}\nExact panel model:\nSoftware version:\nUser or engineer menu:\nExact display wording and parent menu:\nSupporting photo or manual edition/page:\n`);
  });
  return {render};
}
