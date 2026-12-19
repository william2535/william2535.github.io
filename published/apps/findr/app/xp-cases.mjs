
const RULES=[
 {id:'coil-lab',name:'Coil Lab Case',kind:'paint',cost:310,ink:'#a6deff',base:'#112941',label:'REFRACTION / 01',skins:[
 ['Ocean Relay','#95d7ff','#235b9a','#ebf9ff','arc','contour'],['Cold Solder','#cad6e7','#5b7492','#fcfaff','pod','circuit'],['Skywave','#8df8d5','#297270','#e5fff1','beam','hazard'],['Quiet Quartz','#f9deb7','#84738e','#fff4da','arc','facet'],['High Tide','#7dd0e3','#254592','#ddffff','pod','contour'],['Ferroglass','#d2afd8','#534277','#fbe6ff','beam','circuit']
 ]},
 {id:'signal-night',name:'Signal Night Case',kind:'paint',cost:340,ink:'#e6b2fc',base:'#311646',label:'NIGHT SHIFT / 02',skins:[
 ['Arcade Heat','#ff9776','#8a378c','#ffe7c4','beam','hazard'],['Violet Static','#bf98ff','#462a8d','#f4e7ff','arc','contour'],['Rose Terminal','#ffb0d4','#6d2c79','#ffeefd','pod','circuit'],['Film Burn','#ffbd7a','#6b3d7a','#fff5d3','arc','facet'],['Green Phosphor','#b6ec7f','#295c57','#ebffd1','beam','circuit'],['Ultraviolet Grid','#b2afff','#483598','#fbf1ff','pod','hazard']
 ]},
 {id:'afterimage',name:'Afterimage Case',kind:'blade',cost:385,ink:'#f6b77c',base:'#402519',label:'DISPLAY ONLY / 03',skins:[
 ['Molten Honey','#ffbd5d','#7c4064','#fff2a8','orbit','facet'],['Amber Circuit','#ff9970','#653d55','#ffe8bd','sail','circuit'],['Ceramic Dawn','#fbdbcc','#9d6f9a','#fff8eb','comet','hazard'],['Ruby Diffraction','#ff7996','#9d3970','#ffe2ed','orbit','contour'],['Dusk Nickel','#d1c8e0','#545475','#fcf4ff','comet','facet'],['Signal Copper','#f3a881','#965b49','#ffeac6','sail','contour']
 ]},
 {id:'moonworks',name:'Moonworks Case',kind:'blade',cost:405,ink:'#b6f4dc',base:'#143433',label:'DISPLAY ONLY / 04',skins:[
 ['Biolume','#9cedc2','#286e78','#e9fff6','sail','circuit'],['Starboard Ice','#91dbfe','#376099','#e8fcff','comet','contour'],['Polar Bloom','#d1c8ff','#674d9b','#f4f0ff','orbit','facet'],['Sea Glass','#a6ebeb','#388381','#e3fffa','sail','hazard'],['Carbon Halo','#aea8c5','#445373','#edf1ff','comet','circuit'],['Moonlit Foil','#e1e9c9','#5e8276','#faffed','orbit','contour']
 ]},
];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const artMap=new Map(),skinRows=[];
for(const c of RULES)for(const [name,ink,surface,light,shape,pattern] of c.skins){
 const id='case-'+slug(name);
 const item=Object.freeze({id,slot:c.kind==='paint'?'casepaint':'caseblade',name,cost:0,description:c.kind==='paint'?'Cosmetic paint for the pulse projector in the 3D arena.':'Fictional fantasy blade finish. Hold and inspect in first-person; no attack action.',ink,surface,pattern,rewardOnly:true,caseId:c.id});
 skinRows.push(item);artMap.set(id,{item,light,shape});
}
export const CASE_SKINS=Object.freeze(skinRows);
export const XP_CASES=Object.freeze(Object.fromEntries(RULES.map(({id,name,kind,cost,ink,base,label,skins})=>[id,Object.freeze({id,name,kind,cost,ink,base,label,pool:Object.freeze(skins.map(s=>'case-'+slug(s[0])))})])));
const getCase=id=>Object.hasOwn(XP_CASES,id)?XP_CASES[id]:null;
export const remainingCaseSkins=(id,owned=[])=>{
 const c=getCase(id);if(!c)return [];
 const stock=new Set(owned);
 return c.pool.filter(i=>!stock.has(i));
};
export function drawCaseReward(id,owned,random=Math.random,drawIndex=null){
 const c=getCase(id), pool=remainingCaseSkins(id,owned);
 if(!c||!pool.length)return null;
 let index;
 if(drawIndex){index=drawIndex(pool.length);if(!Number.isInteger(index)||index<0||index>=pool.length)throw RangeError('Case draw index is outside the remaining pool.');}
 else{const x=random();if(!Number.isFinite(x)||x<0||x>=1)throw RangeError('Case draw requires a number in [0, 1).');index=Math.floor(x*pool.length);}
 return {id:pool[index],caseId:id,cost:c.cost,remaining:pool.length};
}
// Only the winner is shown at the final marker. Adjacent slots are anonymous spacer tiles.
export function makeCaseStrip(caseId,rewardId){
 const c=getCase(caseId);if(!c||!c.pool.includes(rewardId))return [];
 return [null,c.pool[0],null,c.pool[1],null,c.pool[2],null,null,rewardId,null,null];
}
const silhouettes={
 arc:'M39 101 80 80l25 2 14-15h81l26 11h60l19 14 42 1 14 15-10 25H231l-28 15h-25l-17 37h-35l10-44H98l-20-18H50z',
 pod:'M37 101q0-12 15-19l44-8 21-12h105l22 12h62q19 0 34 15l15 15-4 25-25 12h-99l-25 15h-26l-21 31h-31l13-45-32-9-54-9z',
 beam:'M36 108l42-22 32-1 21-23h79l28 18h83l27 12 5 30-17 17h-99l-17 12h-38l-15 37h-28l6-44-33-10-67-11z',
 orbit:'M39 146l56-11q33-31 81-39 98-19 178-4-29 36-85 47-51 13-139 14l-30-5-55 24-15-7z',
 sail:'M42 145l48-11q33-25 80-24 106 1 191-34-3 38-49 61-49 29-181 17l-24-4-63 24-16-14z',
 comet:'M41 144l58-11q41-35 99-43 70-18 156 4-25 7-47 34-46 24-106 18-61-10-99 8l-64 19-14-11z',
};
const marks={
 contour:'<path d="M10 91Q74 43 137 95t121 0 116 0M10 102Q74 54 137 106t121 0 116 0M10 113Q74 65 137 117t121 0 116 0M10 124Q74 76 137 128t121 0 116 0M10 135Q74 87 137 139t121 0 116 0M10 146Q74 98 137 150t121 0 116 0M10 157Q74 109 137 161t121 0 116 0M10 168Q74 120 137 172t121 0 116 0"/>',
 circuit:'<path d="m37 103 45-3 18 15h48l23-24h97l13 14h70M39 116h33l17 17h65l23-22h78l16 11h80M110 145h43l25-22h50m-183 37h120l20-18h51l18-11h66"/><circle cx="228" cy="123" r="3"/><circle cx="320" cy="131" r="3"/>',
 hazard:'<path d="m32 69 16-4 64 125-18 4zm36-4 14-3 65 128-16 4zm37-3 13-3 66 128-15 4zm35 0 12-2 68 129-16 3zm39-5 13-2 68 128-15 4zm39 0h13l67 122-14 3zm41-1h14l66 118-15 4z" fill="currentColor" stroke="none"/>',
 facet:'<path d="m48 112 62-34 28 55zm81 18 34-53 63 39zm6 14 87-18 38 50zm97-33 36-37 54 21zm22 52 65-66 25 48zm-167 9 35-31 3 47z" fill="currentColor" stroke-width=".5"/>',
};
export function renderCaseSkin(id,prefix='inspection'){
 const entry=artMap.get(id);if(!entry)return '';
 const {item,light,shape}=entry,d=silhouettes[shape],k=('cs-'+prefix+'-'+id).replace(/[^a-z0-9_-]/gi,'');
 return '<svg viewBox="0 0 392 232" class="case-art" aria-hidden="true"><defs><linearGradient id="'+k+'-coat" x1=".2" x2=".8" y1="1" y2="0"><stop stop-color="'+item.surface+'"/><stop offset=".48" stop-color="'+item.ink+'"/><stop offset="1" stop-color="'+item.surface+'"/></linearGradient><linearGradient id="'+k+'-light" gradientUnits="userSpaceOnUse" x1="0" y1="116" x2="420" y2="116" class="case-art-light"><stop offset=".31" stop-color="'+light+'" stop-opacity="0"/><stop offset=".47" stop-color="'+light+'" stop-opacity=".65"/><stop offset=".51" stop-color="#fff" stop-opacity=".87"/><stop offset=".63" stop-color="'+light+'" stop-opacity="0"/></linearGradient><clipPath id="'+k+'-mask"><path d="'+d+'"/></clipPath></defs><ellipse cx="192" cy="186" rx="143" ry="12" fill="#04091380"/><path d="'+d+'" fill="url(#'+k+'-coat)" stroke="'+item.ink+'" stroke-width="2.4"/><g clip-path="url(#'+k+'-mask)" fill="none" color="'+light+'" stroke="'+light+'" opacity=".5" stroke-width="2">'+marks[item.pattern]+'</g><path d="'+d+'" fill="url(#'+k+'-light)" opacity=".7" class="case-art-gloss"/><path d="M63 116q124-37 268-14" fill="none" clip-path="url(#'+k+'-mask)" stroke="'+light+'" stroke-width="1.15" opacity=".54"/></svg>';
}
const fmt=n=>Number(n).toLocaleString('en-GB')+' XP';
export function renderCaseListing({caseId,owned=[],balance=0,confirm=false,pending=false,notice=''}) {
 const c=getCase(caseId)||Object.values(XP_CASES)[0], remaining=remainingCaseSkins(c.id,owned);
 const slots=Object.values(XP_CASES).map(x=>'<button type="button" data-case-pick="'+x.id+'" aria-pressed="'+(x.id===c.id)+'" '+(pending?'disabled':'')+'><span><small>'+x.label+'</small><strong>'+x.name+'</strong></span><span>'+fmt(x.cost)+'</span></button>').join('');
 const contents=c.pool.map(id=>{
  const {item}=artMap.get(id),has=owned.includes(id);
  return '<button type="button" data-case-inspect="'+id+'" '+(pending?'disabled':'')+'>'+renderCaseSkin(id,'tile')+'<strong>'+item.name+'</strong><small>'+(has?'OWNED':'1 in '+remaining.length)+'</small></button>';
 }).join('');
 const buy=!remaining.length?'<p class="case-complete">Collection complete. This case cannot be opened again.</p>':
  confirm?'<div class="case-confirm"><b>Spend '+fmt(c.cost)+' for one random unowned finish?</b><p>Every unowned finish shown above has the same 1 in '+remaining.length+' chance. Your wallet is charged once.</p><button type="button" data-case-action="buy" '+(pending||balance<c.cost?'disabled':'')+'>Confirm opening</button><button type="button" data-case-action="cancel" '+(pending?'disabled':'')+'>Cancel</button></div>':
  '<button type="button" class="case-primary" data-case-action="ask" '+(balance<c.cost?'disabled':'')+'>Open for '+fmt(c.cost)+'</button>'+(balance<c.cost?'<p>Not enough XP. Nothing spent.</p>':'');
 return '<section class="case-cabinet"><nav aria-label="Case cabinet navigation"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/shop">FINDR Shop</a><a href="#training/@profile/arena3d">Bot Arena</a><a href="#training/@profile/classic-cargo">Classic Cargo</a></nav><header class="case-hero"><div><small>FINDR · DISPLAY COLLECTION</small><h1>Cosmetic Cases</h1><p>Open a case for one random unowned finish. XP only; no cash value or trading.</p></div><div class="case-wallet"><small>AVAILABLE</small><strong>'+fmt(balance)+'</strong></div></header><div class="case-layout"><aside aria-label="Case lineup">'+slots+'</aside><article class="case-card" style="--case-accent:'+c.ink+';--case-base:'+c.base+'"><header><small>'+c.label+'</small><h2>'+c.name+'</h2><p>'+remaining.length+' / '+c.pool.length+' still available · no duplicates</p></header><div class="case-contents" aria-label="Exact possible finishes">'+contents+'</div><div class="case-foot">'+buy+'<p role="status">'+notice+'</p></div></article></div></section>';
}
export function createCaseCabinet({app,active,balance,locker,openCase}){
 let caseId=Object.keys(XP_CASES)[0],confirm=false,pending=false,notice='',dialog=null,animation=null,epoch=0,opener=null;
 function leave(){epoch++;if(animation){animation.cancel();animation=null;}if(dialog){const old=dialog;dialog=null;old.close();old.remove();}confirm=false;notice='';opener=null;}
 function draw(focus=''){
  if(!active()||dialog)return;
  app.innerHTML=renderCaseListing({caseId,owned:locker().owned,balance:balance(),confirm,pending,notice});
  if(focus)app.querySelector(focus)?.focus({preventScroll:true});
 }
 function showDialog(title,body){
  const el=document.createElement('dialog');el.className='case-dialog';el.setAttribute('aria-label',title);
  el.innerHTML=body;app.append(el);dialog=el;
  el.addEventListener('close',()=>{
   if(dialog!==el)return;
   if(animation){animation.cancel();animation=null;}
   dialog=null;el.remove();draw(opener||'[data-case-pick="'+caseId+'"]');opener=null;
  },{once:true});
  el.showModal();return el;
 }
 function inspect(id){
  const val=artMap.get(id);if(!val)return;
  const {item}=val,has=locker().owned.includes(id);
  if(dialog){const old=dialog;dialog=null;old.close();old.remove();}
  const el=showDialog(item.name,'<div class="case-dialog-bar"><strong>Finish inspection</strong><button type="button" data-case-action="close">Close</button></div><div class="case-inspector" style="--case-accent:'+item.ink+';--case-base:'+item.surface+'" tabindex="0" aria-label="Rotate finish with arrow keys"><small>'+(has?'OWNED':'PREVIEW')+' · DISPLAY FINISH</small><h2>'+item.name+'</h2>'+renderCaseSkin(id,'large')+'</div><div class="case-inspect-controls"><label>Tilt <input data-case-tilt type="range" min="-55" max="55" value="0"></label><label>Light <input data-case-light type="range" min="10" max="95" value="55"></label></div><p class="case-inspect-help">Drag to tilt, or use your arrow keys. Slide the light to see the reflection move.</p>');
  const bay=el.querySelector('.case-inspector'),tilt=el.querySelector('[data-case-tilt]'),light=el.querySelector('[data-case-light]'),g=el.querySelector('.case-art-light');
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function update(){bay.style.setProperty('--case-angle',tilt.value+'deg');bay.style.setProperty('--case-lamp',light.value+'%');g.setAttribute('gradientTransform','translate('+Math.round((light.value-52)*4-tilt.value*2)+' 0) rotate(-24 195 112)');}
  update();tilt.oninput=light.oninput=update;
  bay.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')tilt.value=clamp(Number(tilt.value)+(e.key==='ArrowLeft'?-5:5),-55,55);
   else light.value=clamp(Number(light.value)+(e.key==='ArrowDown'?-5:5),10,95);
   update();
  };
  let drag=null;
  bay.onpointerdown=e=>{if(e.button>0||drag)return;drag={id:e.pointerId,x:e.clientX,a:Number(tilt.value)};bay.setPointerCapture?.(e.pointerId);};
  bay.onpointermove=e=>{if(drag?.id!==e.pointerId)return;tilt.value=clamp(Math.round(drag.a+(e.clientX-drag.x)*.64),-55,55);update();};
  bay.onpointercancel=bay.onpointerup=bay.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
 }
 function reveal(result){
  const val=artMap.get(result?.id), strip=makeCaseStrip(caseId,result?.id);
  if(!val||!strip.length){notice='Case opened. Your unlock is saved in its collection.';draw();return;}
  const tiles=strip.map((id,i)=>id?'<div class="case-reel-tile" '+(i===8?'data-case-winner':'')+'>'+renderCaseSkin(id,'strip'+i)+'</div>':'<div class="case-reel-tile case-spacer"><span></span></div>');
  const el=showDialog('Case opening','<div class="case-dialog-bar"><strong>Case opening</strong><button type="button" data-case-action="skip">Skip reveal</button></div><div class="case-reel" aria-hidden="true"><div class="case-track">'+tiles.join('')+'</div><i class="case-marker"></i></div><div class="case-result" role="status"><span>Opening your saved reward…</span></div>');
  const track=el.querySelector('.case-track'), winner=track.querySelector('[data-case-winner]'), window=el.querySelector('.case-reel');
  let done=false;
  const end=()=>window.clientWidth/2-winner.offsetLeft-winner.offsetWidth/2;
  const finish=()=>{
   if(done||dialog!==el)return;
   done=true;
   if(animation){animation.cancel();animation=null;}
   track.style.transform='translateX('+end()+'px)';
   el.dataset.caseRevealed='true';
   el.querySelector('.case-result').innerHTML='<small>UNLOCKED · '+fmt(result.cost)+' SPENT</small><strong>'+val.item.name+'</strong><div><button type="button" data-case-inspect="'+result.id+'">Inspect finish</button><button type="button" data-case-action="close">Back to cases</button></div>';
   const skip=el.querySelector('[data-case-action=skip]');
   if(skip===document.activeElement)el.querySelector('[data-case-inspect]').focus({preventScroll:true});
   skip.hidden=true;
  };
  el.querySelector('[data-case-action=skip]').addEventListener('click',finish);
  if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||typeof track.animate!=='function')finish();
  else{
   animation=track.animate([{transform:'translateX(0px)'},{transform:'translateX('+end()+'px)'}],{duration:770,easing:'cubic-bezier(.25,.62,.25,1)',fill:'forwards'});
   animation.addEventListener('finish',finish,{once:true});
  }
 }
 function handle(e){
  const b=e.target.closest?.('button[data-case-action],button[data-case-pick],button[data-case-inspect]');
  if(!b||!app.contains(b)||!active())return false;
  e.preventDefault();if(pending||b.disabled)return true;
  if(b.dataset.casePick&&getCase(b.dataset.casePick)){caseId=b.dataset.casePick;confirm=false;notice='';draw('[data-case-pick="'+caseId+'"]');return true;}
  if(b.dataset.caseInspect){if(!dialog)opener='[data-case-inspect="'+b.dataset.caseInspect+'"]';inspect(b.dataset.caseInspect);return true;}
  const a=b.dataset.caseAction,c=getCase(caseId);
  if(a==='close'){dialog?.close();return true;}
  if(a==='ask'){confirm=true;notice='';draw('[data-case-action=buy]');return true;}
  if(a==='cancel'){confirm=false;draw('[data-case-action=ask]');return true;}
  if(a!=='buy'||!c||!confirm||balance()<c.cost||!remainingCaseSkins(caseId,locker().owned).length)return true;
  const run=epoch;pending=true;notice='Saving your unlock…';draw();
  void(async()=>{
   try{
    const result=await openCase(c.id);
    if(run!==epoch||!active())return;
    confirm=false;notice='';
    if(result)reveal(result);else{notice='No unowned finishes are available. Nothing spent.';draw();}
   }catch(err){if(run===epoch&&active()){confirm=false;notice='Case could not be opened. Check your wallet and try again.';}}
   finally{pending=false;if(run===epoch&&active()&&!dialog)draw();}
  })();return true;
 }
 return {draw,handle,leave};
}

