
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

// Original nonfunctional arcade prop silhouettes. All coordinates are illustration space.
const silhouettes={
 arc:{body:'M26 116l39-10 21-22 73-6 15-10 44 2 18 12 78 5 18 11 37 2 8 8-2 18-36 7-17 11-97 3-16 8h-21l-11 37-33 4-10-9 5-34-43-6-19 16-29-5-10-10z',panel:'M81 108l15-16 64-8 27-5 30 4 23 10 75 3 12 8-20 28-119 7-28-5-20-9-59-2z',dark:'M30 126l45-12 6 24 27 8-13 12-33 3-25-9zm111 23 39-5 11 8-14 34-33 8-6-8zm187-48 41 1 7 7-2 17-43 6-10-7z',line:'M92 105l66-12 37-7 35 13 77 2M201 135l111-8 13-17M43 135l20-5 11-10',glints:'M155 82h23m5 3h14m-75 45 18 2m91 4 60-4',stamp:[182,120]},
 pod:{body:'M48 105l30-17 29-5 15-12 56-6 21 10 37 5 9 9 77 1 20 9 24 2 8 8-2 18-42 6-12 7-103 9-17 7-17-2-14 37-31 3-7-8 10-35-31-8-22-18-32-2-12-6z',panel:'M67 109l38-18 24-13 49-5 27 7 27 6 11 11 70 1 19 9-14 18-99 15-43-1-38-13-56-1z',dark:'M51 111l20-7 7 18-17 11-14-7zm111 45 36-5-15 38-31 6-6-11zm166-53 38 1 7 6-2 18-42 7-14-10z',line:'M83 110l30-13 20-9 46-6 27 8 25 4M211 129l91-9 19-12M160 173l24-4',glints:'M151 80h25m35 14 13 4m26 30 39-5',stamp:[181,122]},
 beam:{body:'M31 116l39-14 22-16 21-2 19-15 53-3 16 8 23 3 16 11h86l15 9 22 3 13 9-2 20-44 6-13 9-101 2-18 8-16-2-15 39-34 2-6-10 9-33-31-4-28 10-39-4-11-13z',panel:'M78 106l20-12 22-4 17-13 51-1 15 9 27 3 11 9h84l12 10-18 22-98 9-35-5-14 1-20-11-70-1z',dark:'M34 122l31-13 16 28 24 8-25 12-41-7zm122 30 38-7 7 8-18 35-32 4-5-9zm175-49 34 1 11 6-3 18-44 8-11-11z',line:'M104 106l32-18 45-5 26 12 22 3m12 31 66-5 21-18M151 174l31-5',glints:'M155 87h24m74 13h51m-27 28 28-4',stamp:[173,120]},
 orbit:{body:'M30 153l26-16 38-6 22 4 12-7 31-15 34-14 50-12 56-8 44 2 23 9-17 10-23 17-31 14-40 15-45 10-52 5-32-9-18 15-45 15-21-4-11-10z',panel:'M131 133q53-29 107-38 64-16 112-10-23 17-55 28-71 30-167 35z',dark:'M33 154l25-14 37-5 14 4-5 12-11 6-36 17-20-2-9-8z',line:'M134 148q111-9 194-52M153 138q92-14 149-44',glints:'M175 126q74-21 132-29',stamp:[170,131]},
 sail:{body:'M27 157l27-17 38-5 22 4 15-9 31-10 66-13 58-13 38-14 32-14 13 4-10 18-16 20-35 21-36 16-61 16-65 3-26-10-22 19-44 11-19-6-8-10z',panel:'M133 133q40-17 101-22 71-13 122-39-19 24-50 40-73 34-172 38z',dark:'M31 158l24-14 36-5 19 5-6 13-16 7-36 13-18-4-6-8z',line:'M143 151q120-12 194-63M153 140q92-9 151-40',glints:'M171 134q72-9 122-31',stamp:[174,137]},
 comet:{body:'M28 153l24-17 40-5 25 5 14-10 36-16 55-18 65-9 54 4 18 8-20 9-29 22-47 18-54 9-63 4-18-5-21 16-46 14-23-5-11-9z',panel:'M130 133q65-36 121-42 62-5 93 2-30 17-65 29-70 23-148 27z',dark:'M29 154l25-15 38-5 17 6-8 13-13 7-40 14-17-6-6-7z',line:'M139 148q105-2 184-50M153 135q84-19 142-35',glints:'M176 128q79-20 116-21',stamp:[173,131]},
};
const marks={
 contour:'<path d="M12 87Q75 47 139 96t104 7 126-18M12 99Q75 59 139 106t104 5 126-19M12 112Q75 70 139 117t104 4 126-20M12 124Q75 82 139 127t104 3 126-20M12 136Q75 94 139 138t104 1 126-23M12 148Q75 106 139 148t104 0 126-24M12 159Q75 119 139 159t104-2 126-26M12 171Q75 130 139 169t104-2 126-29"/>',
 circuit:'<path d="m57 104 44-3 19 15h33l22-24h87l20 14h52m-261 10h21l18 15h48l20-20h77l22 9h40m-191 23h30l17-17h47m-173 28h100l20-14h51l17-11h59"/><circle cx="261" cy="92" r="3"/><circle cx="232" cy="126" r="3"/><circle cx="319" cy="120" r="3"/>',
 hazard:'<path d="m29 84 13-4 53 91-15 4zm36-7 15-3 47 93-14 6zm36-7 14-3 51 97-13 5zm37-2 13-3 46 97-12 6zm36-4 13-2 52 97-12 6zm40-2 13-1 46 94-13 5zm37-2 14 2 46 88-10 7zm37 4 14 1 45 79-13 5z" fill="currentColor" stroke="none"/>',
 facet:'<path d="m45 116 61-39 26 57zm62-40 56 7-27 48zm36 61 35-64 51 47zm2 7 95-24 28 46zm90-31 30-41 55 20zm35 50 44-69 36 43zm-182 13 41-36 11 41z" fill="currentColor" stroke-width=".8"/>',
};
const technicalProps={
 paint:'<path d="M106 137l26 3-1 11-20-3zm132-46h60l-6 5h-51z" fill="#131b26"/><path d="M112 142l15 2m8 29 28-3m163-54 29-3" stroke="#d4e3e9" stroke-width="1.1" fill="none" opacity=".45"/>',
 blade:'<path d="M45 163l45-18m-37 24 42-18m-29 19 28-12" stroke="#c0d2e6" opacity=".33" stroke-width="1.3" fill="none"/><path d="M113 136l12-5 7 10-2 7-13 3z" fill="#adbdce" stroke="#edf4f7" stroke-opacity=".6" stroke-width="1"/>',
};
export function renderCaseSkin(id,prefix='inspection'){
 const entry=artMap.get(id);if(!entry)return '';
 const {item,light,shape}=entry,{body,panel,dark,line,glints,stamp}=silhouettes[shape];
 const k=('cs-'+prefix+'-'+id).replace(/[^a-z0-9_-]/gi,''),paint=item.slot==='casepaint';
 // Coating fractions are visual reflectivity only; no effect on play or case economy.
 const oil=item.pattern==='contour',facet=item.pattern==='facet',carbon=item.pattern==='circuit',hazard=item.pattern==='hazard';
 const sheen=facet?.63:oil?.84:carbon?.51:.65,ink=item.ink,base=item.surface;
 const colorBg=facet?[base,ink,light,ink,base]:oil?[base,light,ink,base,ink]:carbon?[base,ink,base,ink,base]:[base,ink,ink,base,ink];
 const kind=paint?'paint':'blade';
 return '<svg viewBox="0 0 392 232" class="case-art case-art--'+kind+'" aria-hidden="true"><defs>'+
  '<linearGradient id="'+k+'-coat" x1=".15" x2=".76" y1="1" y2="0">'+colorBg.map((s,i)=>'<stop offset="'+[0,.34,.51,.74,1][i]+'" stop-color="'+s+'"/>').join('')+'</linearGradient>'+
  '<linearGradient id="'+k+'-body" x1="0" x2=".3" y1=".86" y2="0"><stop stop-color="#080d18"/><stop offset=".47" stop-color="#172333"/><stop offset=".54" stop-color="#283b4c"/><stop offset="1" stop-color="#546471"/></linearGradient>'+
  '<linearGradient id="'+k+'-edge" x1=".07" x2=".65" y1="1" y2=".08"><stop stop-color="#101727"/><stop offset=".4" stop-color="#a7b7c8"/><stop offset=".47" stop-color="'+light+'"/><stop offset=".61" stop-color="#4d5d71"/><stop offset=".87" stop-color="'+light+'"/><stop offset="1" stop-color="#a4b0bc"/></linearGradient>'+
  '<linearGradient id="'+k+'-light" gradientUnits="userSpaceOnUse" x1="2" y1="121" x2="392" y2="121" gradientTransform="translate(8 0) rotate(-23 195 112)" class="case-art-light"><stop offset=".28" stop-color="'+light+'" stop-opacity="0"/><stop offset=".44" stop-color="'+light+'" stop-opacity=".43"/><stop offset=".49" stop-color="'+light+'" stop-opacity=".8"/><stop offset=".52" stop-color="#fff" stop-opacity=".96"/><stop offset=".67" stop-color="'+light+'" stop-opacity="0"/></linearGradient>'+
  '<pattern id="'+k+'-fiber" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h3v3H0zm3 3h3v3H3z" fill="#a3bed3" opacity=".12"/><path d="M3 0h3v3H3zM0 3h3v3H0z" fill="#07111c" opacity=".52"/><path d="M0 .5h3m0 3h3" stroke="#d8e3ea" stroke-width=".4" opacity=".28"/></pattern>'+
  '<pattern id="'+k+'-brush" width="37" height="7" patternUnits="userSpaceOnUse"><path d="M0 .5h29m-19 2h25M3 4.5h20m1 2h10" stroke="#fff" stroke-width=".45" opacity=".22"/><path d="M4 1.4h14m-15 4h29" stroke="#09111d" stroke-width=".8" opacity=".21"/></pattern>'+
  '<clipPath id="'+k+'-mask"><path d="'+panel+'"/></clipPath></defs>'+
  '<ellipse cx="199" cy="197" rx="158" ry="10" fill="#02040d" opacity=".65"/><ellipse cx="198" cy="194" rx="117" ry="5" fill="#030713" opacity=".75"/>'+
  '<path d="'+body+'" transform="translate(2 4)" stroke="#050a14" stroke-width="2.8" fill="#0a111c"/>'+
  '<path d="'+body+'" fill="url(#'+k+'-body)" stroke="url(#'+k+'-edge)" stroke-width="2.2"/>'+
  '<path d="'+panel+'" fill="url(#'+k+'-coat)" stroke="#07101c" stroke-width="4.2"/>'+
  '<path d="'+panel+'" fill="url(#'+k+'-brush)" stroke="'+light+'" stroke-opacity=".66" stroke-width="1.2"/>'+
  '<g clip-path="url(#'+k+'-mask)" fill="none" color="'+(hazard?base:light)+'" stroke="'+light+'" opacity="'+(facet?.32:carbon?.51:oil?.47:.56)+'" stroke-width="1.18">'+marks[item.pattern]+'</g>'+
  '<path d="'+panel+'" fill="url(#'+k+'-light)" opacity="'+sheen+'" class="case-art-gloss"/>'+
  '<path d="'+dark+'" fill="url(#'+k+'-fiber)" stroke="#8194a6" stroke-opacity=".49" stroke-width=".67"/>'+
  '<path d="'+line+'" fill="none" stroke="url(#'+k+'-edge)" stroke-width="1.8" opacity=".75"/>'+
  '<path d="'+glints+'" fill="none" stroke="'+light+'" stroke-width=".86" opacity=".76"/>'+
  technicalProps[kind]+
  (paint?'<path d="M342 104l23 1 7 7-3 12-24 5-5-4 9-13z" fill="#cf774a" opacity=".82"/><path d="m354 107 10 1 5 5-2 8-9 3" opacity=".85" fill="none" stroke="#ffdfba" stroke-width="1.4"/>':'<path d="M139 151Q246 147 326 107" stroke="'+light+'" stroke-width=".65" fill="none" opacity=".85"/>')+
  '<path d="m'+stamp[0]+' '+stamp[1]+' 6-1 2 1 6-1m-12 6 11-2" stroke="'+light+'" stroke-width="1.2" opacity=".71" fill="none"/>'+
  '</svg>';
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

