import {normalizeMenuText,prepareMenuMap,searchMenuMaps} from '../menu-map-engine.mjs';


const roleNames={al1:'Level 1 · General user',al2:'Level 2 · Authorised user',al3:'Level 3 · Engineer'};
const roots={'status-level-1':'al1','operator-main':'al2','commission-root':'al3'};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const level=role=>roleNames[role]?.split(' · ')[0]||'';
const branchFor=result=>roots[result.path[0]?.id];
const sharedView=result=>result.path.some(node=>node.id==='view');

export function searchMx5Menus(map,input,role){
  return searchMenuMaps([map], input).map(result=>{
    const branch=branchFor(result),shared=sharedView(result);
    const current=branch===role||shared;
    return {...result,current,role:branch,route:result.path.map((node,index)=>
      index===0&&shared&&branch!==role?({al1:'Controls Disabled · Level 1',al3:'Commission Menu 1'}[role]||node.label):node.label).join(' → ')};
  }).sort((a,b)=>Number(b.current)-Number(a.current)||b.score-a.score||
    Number(b.role===role)-Number(a.role===role)||a.node.order-b.node.order);
}

export const mx5FinderButton='<button type="button" class="mx5-menu-finder-button" aria-haspopup="dialog" data-mx5-menu-open>Find a Menu</button>';
export function mountMx5MenuFinder(root,getRole){
  const opener=root.querySelector('[data-mx5-menu-open]');
  if(!opener)return ()=>{};
  const dlg=document.createElement('dialog');
  dlg.className='mx5-menu-finder';
  dlg.setAttribute('aria-labelledby','mx5-menu-title');
  dlg.innerHTML=`<div class="mx5-menu-head"><h2 id="mx5-menu-title">Find a Menu</h2>
    <form method="dialog"><button type="submit">Close</button></form></div>
    <p data-mx5-role></p>
    <label for="mx5-menu-query">Search this panel’s menus</label>
    <input id="mx5-menu-query" type="search" autocapitalize="off" autocomplete="off" placeholder="Try fault, event log or display" autofocus>
    <p data-mx5-status role="status"></p>
    <ol data-mx5-results></ol>
    <a href="../#menus/advanced-mxpro5">Open the full MxPro 5 menu map →</a>`;
  root.querySelector('.mx-board')?.append(dlg);
  const input=dlg.querySelector('input'), list=dlg.querySelector('ol'), status=dlg.querySelector('[data-mx5-status]');
  let map=null, load=null, lastRole='', unavailable=false;
  function update(){
    const role=getRole();
    lastRole=role;
    dlg.querySelector('[data-mx5-role]').textContent=(roleNames[role]||'Current mode')+' · Matching menus for this access level come first.';
    list.replaceChildren();
    if(!map){status.textContent=unavailable?'The menu map couldn’t load. Reopen Find a Menu to retry.':'Loading menu map…';return;}
    if(!normalizeMenuText(input.value)){status.textContent='Enter a menu name or action. Searching won’t change the panel.';return;}
    const results=searchMx5Menus(map,input.value,role), shown=results.slice(0,30);
    status.textContent=!results.length?'No matching menus. Try a shorter search.':
      (results.length>shown.length?`Showing ${shown.length} of ${results.length} matches.`:`${results.length} ${results.length===1?'match':'matches'}.`);
    list.innerHTML=shown.map(({node,current,role,route})=>
      `<li data-mx5-result data-current-mode="${current}"><strong>${esc(node.label)}</strong>
      <small>${current?'Current access mode':esc(level(role)||'Other access mode')}${node.simulationStatus==='reference-only'?' · Reference only':''}</small>
      <p>${esc(route)}</p>${node.summary?`<p>${esc(node.summary)}</p>`:''}
      <a href="../#menus/advanced-mxpro5/${encodeURIComponent(node.id)}">Open menu details →</a></li>`).join('');
  }
  opener.addEventListener('click',()=>{
    dlg.showModal();
    input.focus();
    unavailable=false;
    update();
    if(map||load)return;
    load=fetch('../data/menu-maps/advanced-mxpro5.json').then(response=>{
      if(!response.ok)throw Error('Missing menu map');
      return response.json();
    }).then(raw=>{map=prepareMenuMap(raw);}).catch(()=>{unavailable=true;})
      .finally(()=>{load=null;if(dlg.open&&dlg.isConnected)update();});
  });
  input.addEventListener('input',update);
  dlg.addEventListener('close',()=>opener.focus());
  return ()=>{if(dlg.open&&lastRole!==getRole())update();};
}
