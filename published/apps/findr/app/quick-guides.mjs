// The picker only passes the chosen task back to this panel. It cannot
// dispatch panel keys, change access levels or execute a menu command.
const lens='<svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="6.8"/><path d="m15.4 15.4 5.3 5.3"/></svg>';
export const quickGuideButton='<button type="button" class="fqr-launch" data-quick-guides aria-haspopup="dialog">'+lens+'Quick guides</button>';

const filler=new Set('a an the i me my you your how do does can could would should what is are am where find show get help guide guides this that panel keypad emulator on from into in out of to at for with please want need like go put start run perform carry open see view check menu menus look looking read take going us system mode try use doing performing switch here please tell'.split(' '));
function clean(text){
 return String(text??'').toLowerCase().replace(/[-_]+/g,' ')
  .replace(/\b(set up|carry out|go through|access the|put into)\b/g,' ')
  .replace(/\b(set|adjust|change|update|edit) (?:the )?(?=time\b|clock\b|date\b)/g,'')
  .replace(/\b(walkthrough|walk through|walking) test\b/g,'walk test')
  .replace(/\bwalk[\s-]*test(ing|s)?\b/g,'walk test')
  .replace(/\b(one man|one person|single person|single engineer) test/g,'walk test')
  .replace(/\bleds?\b/g,'lamp').replace(/\b(?:visual )?lamp check\b/g,'lamp test')
  .replace(/\bpast (?=faults?\b|fires?\b|alarms?\b|events?\b|records?\b|disablements?\b)/g,'log ')
  .replace(/\b(logs?|history|historic|historical|events?)\b/g,'log')
  .replace(/\b(time|clock)\b/g,'clock').replace(/\b(diagnostics|diagnostic)\b/g,'diagnostic')
  .replace(/\b(detectors?|sensors?)\b/g,'detector').replace(/\b(tests?|testing)\b/g,'test')
  .replace(/\b(zones?|areas?|faults?|alarms?|devices?|lamps?|users?|inputs?|outputs?|sounders?|circuits?)\b/g,v=>v.replace(/s$/,''))
  .replace(/[^a-z0-9]+/g,' ').trim();
}
// Keep literal words for partial input such as "hist" alongside the log alias.
const raw=text=>String(text??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function index(item){
 const name=clean(item.title),tags=clean(item.keywords),extra=clean(item.detail);
 return {item,name:' '+name+' '+raw(item.title)+' ',tags:' '+tags+' '+raw(item.keywords)+' ',extra:' '+extra+' '+raw(item.detail)+' '};
}
function ranked(rows,query,allowFallback=true){
 const q=clean(query);
 if(!q)return rows.map(r=>r.item);
 const parts=q.split(' '),probe=[...new Set(parts.filter(t=>!filler.has(t)))];
 const terms=probe.length?probe:parts;
 const phrase=' '+terms.join(' ');
 const wantsPaper=terms.some(t=>['print','printer','paper','preview'].includes(t));
 const matches=[];
 for(const {item,name,tags,extra} of rows){
  let score=0,miss=0;
  for(const token of terms){
   const word=' '+token;
   if(name.includes(word+' '))score+=20;
   else if(name.includes(word))score+=15;
   else if(tags.includes(word))score+=11;
   else if(extra.includes(word))score+=4;
   else if(token==='walk'&&/\b(zone test|test zone)\b/.test(name+tags))score+=5;
   else if(['zone','detector','point','pir'].includes(token)&&terms.includes('test')&&/\bwalk test\b/.test(name+tags))score+=3;
   else miss++;
  }
  if(miss)continue;
  if(name.includes(phrase))score+=30;
  if(tags.includes(phrase))score+=16;
  if(terms.length===1&&terms[0]==='log'&&/\b(logs?|history|historic|historical)\b/i.test(item.title)){
   score+=16;
   // A broad event-history query should prefer the all-events reader over a
   // specific fire/fault/category history when that general reader exists.
   if(!/\b(?:fire|faults?|disablements?|disabled|alarms?|tampers?|warnings?|tests?|network|device|loop|point|date|panel|access|mandatory|chime)\b/i.test(item.title))score+=36;
  }
  // A dedicated on-screen reader should outrank paper previews unless the
  // query explicitly asks for the printer. Keep previews available below it.
  if(!wantsPaper&&/\b(?:paper|printer|print)\b/i.test(item.title))score-=65;
  if(item.reference)score-=60;
  if(item.disabled)score-=80;
  matches.push({item,score});
 }
 // Some models have only a general event log. Preserve that fallback when
 // no dedicated fault-log match exists, but never substitute a fire-only or
 // disablement-only report for a fault history query.
 if(!matches.length&&allowFallback&&terms.length===2&&terms.includes('fault')&&terms.includes('log')){
  const generic=rows.filter(({name,tags})=>!(/\b(?:fire|fault|disablement|disabled|alarm|tamper|warning|test|paper|printer|print)\b/.test(name))&&/\blog\b/.test(name+tags));
  return ranked(generic,'log',false);
 }
 return matches.sort((a,b)=>b.score-a.score).map(r=>r.item);
}
export function searchQuickGuides(items,query){return ranked(items.map(index),query);}

let active;
export function openQuickGuides({opener,title,items,more,notice,placeholder}){
 active?.();
 const doc=opener.ownerDocument;
 const d=doc.createElement('dialog');
 d.className='fqr-picker';d.setAttribute('aria-labelledby','fqr-heading');
 d.innerHTML='<header><div><small></small><h2 tabindex="-1" id="fqr-heading">Quick guides</h2></div><button type="button" data-fqr-close aria-label="Close quick guides">×</button></header>'+
 '<label>'+lens+'<input type="search" aria-label="Search this panel’s guides" autocapitalize="off" autocomplete="off" maxlength="96" enterkeyhint="search"></label>'+
 '<p role="status"></p><div class="fqr-results"></div>';
 const find=s=>d.querySelector(s),field=find('input'),status=find('[role=status]'),list=find('.fqr-results');
 find('small').textContent=title;
 field.placeholder=placeholder||'Try “walk test” or “event log”';
 let rows=items.map(index),matches=[],limit=20;
 function close(){
  if(active!==close)return;
  active=null;
  window.removeEventListener('hashchange',close);
  window.removeEventListener('pagehide',close);
  d.close();d.remove();
  if(opener.isConnected)opener.focus({preventScroll:true});
 }
 function display(reset=true){
  if(reset){limit=20;list.scrollTop=0;}
  matches=ranked(rows,field.value);
  const fragment=doc.createDocumentFragment();
  function line(parent,tag,value){
   const node=doc.createElement(tag);node.textContent=value;parent.append(node);
  }
  for(const [i,item] of matches.slice(0,limit).entries()){
   const b=doc.createElement('button');b.type='button';b.dataset.fqrResult=String(i);
   b.disabled=!!item.disabled;b.className=item.reference?'fqr-ref':'';
   line(b,'small',item.kind||(item.reference?'Written guide':'Key by key'));
   line(b,'strong',item.title);
   if(item.detail)line(b,'span',item.detail);
   fragment.append(b);
  }
  if(matches.length>limit||!matches.length&&rows.length){
   const b=doc.createElement('button');b.type='button';b.className='fqr-more';
   b.textContent=matches.length?'Show more guides':'Clear search';
   b.onclick=()=>{if(matches.length){limit+=20;display(false);list.children[limit-20]?.focus();}else{field.value='';display();field.focus();}};
   fragment.append(b);
  }
  list.replaceChildren(fragment);
  status.textContent=!matches.length?(rows.length?'No matching guide. Try a shorter task name.':notice||'Finish the current task to start a guide.'):
   field.value.trim()?matches.length+(matches.length===1?' match':' matches'):notice||'Choose a task, then use the panel keys yourself.';
 }
 list.addEventListener('click',event=>{
  const b=event.target.closest('[data-fqr-result]');
  if(!b||b.disabled)return;
  const item=matches[Number(b.dataset.fqrResult)];
  if(!item||item.disabled)return;
  close();
  if(opener.isConnected)item.run();
 });
 field.addEventListener('input',()=>display());
 field.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key==='ArrowDown')&&!e.isComposing){
   e.preventDefault();list.querySelector('button:not(:disabled)')?.focus();
  }
 });
 d.addEventListener('keydown',e=>e.stopPropagation());
 find('[data-fqr-close]').onclick=close;
 d.addEventListener('click',e=>{if(e.target===d&&e.target.getBoundingClientRect){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
 d.addEventListener('close',close);
 active=close;
 window.addEventListener('hashchange',close);
 window.addEventListener('pagehide',close);
 doc.body.append(d);
 (window.matchMedia('(pointer:coarse)').matches?find('h2'):field).autofocus=true;
 display();d.showModal();
 if(more)Promise.resolve().then(more).then(extra=>{
  if(active===close&&extra?.length){rows.push(...extra.map(index));display(false);}
 }).catch(()=>{/* The built-in guides work without the optional menu index. */});
 return close;
}
