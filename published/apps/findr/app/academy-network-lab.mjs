// Paper exercise. The only values checked are the fictional site's entries.
export const networkPrompts=[
 {speech:'At Calder Works, add the yard camera on the external switch. Use the address plan, pair it with the recorder, then prove what still works when the internet drops.',
  cues:[['camera','yard camera'],['switch','external switch'],['plan','address plan'],['recorder','recorder'],['wan','internet drops']]},
 {speech:'The camera now has its own address. On the recorder, choose the connection that leads to the external switch. Enter the camera address as the source for channel two. Set the schedule to record all day.',
  cues:[['camera','camera now'],['recorder','On the recorder'],['switch','external switch'],['target','camera address'],['schedule','schedule']]},
 {speech:'The internet link went down at two. Check the local recording made after the outage, then try the off-site viewer. Use both results to decide what to report and how to reconnect safely.',
  cues:[['wan','internet link'],['clip','local recording'],['remote','off-site viewer'],['report','what to report'],['access','reconnect safely']]}
];
const lan='192.168.40.',camera=lan+'21',gateway=lan+'1',mask='255.255.255.0';
const issue=(field,message)=>({field,message});
const validIP=s=>typeof s==='string' && s.split('.').length===4 &&
 s.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<256);

export function checkNetworkStage(stage,v){
 if(stage===0){
  if(v.mode!=='manual')return issue('mode','The current lease can change. IT has assigned a fixed address outside the pool for this job. Choose Manual to enter it.');
  if(!validIP(v.ip))return issue('ip','Enter four numbers from 0 to 255, separated by dots. Leave off any leading zeroes and the slash prefix.');
  if(v.ip.startsWith('10.1.1.'))return issue('ip','That belongs to the recorder’s built-in PoE ports. Follow the cable back to the external switch and use the CCTV LAN plan.');
  if(!v.ip.startsWith(lan))return issue('ip','The switch puts the camera on 192.168.40.0/24. Keep the first three numbers and check the assigned last number.');
  const id=Number(v.ip.split('.')[3]);
  if(id===0||id===255)return issue('ip',id===0?'On this /24, .0 identifies the network. Use the assigned host number.':'On this /24, .255 is the broadcast address. Use the assigned host number.');
  if([1,10,20].includes(id))return issue('ip','Address conflict. That address belongs to the '+({1:'router',10:'recorder',20:'existing camera'})[id]+'. Find the yard camera on the plan.');
  if(id>=100&&id<=199)return issue('ip','DHCP can issue that address to another device. Use the fixed address assigned to the yard camera.');
  if(v.ip!==camera)return issue('ip','That could be a host address, but the site plan assigns a specific one to the yard. Check the last number.');
  if(v.mask!==mask)return issue('mask','The first 24 bits identify this network. Choose the mask with three full groups of eight bits, each worth 255.');
  if(v.gateway!==gateway)return issue('gateway','Local recording can work without a gateway. To reach other networks, use the router’s LAN address from the plan.');
 }else if(stage===1){
  if(v.port!=='lan')return issue('port','The built-in PoE ports use 10.1.1.0/24. The yard cable goes to the external switch. Which recorder connection joins that switch?');
  if(v.target!==camera)return issue('target',v.target===lan+'10'?'That is the recorder itself. Channel 2 needs the address of the camera sending video.':v.target===lan+'20'?'That would show channel 1 twice. Look up the yard address on the drawing.':'Enter the yard camera’s full address on the CCTV LAN. The recorder needs the video source here.');
  if(v.schedule!=='continuous')return issue('schedule','A live image alone cannot prove recording. The brief asks for continuous footage, including quiet periods.');
 }else if(stage===2){
  if(!v.clip||!v.remote)return issue(!v.clip?'clip':'remote','Collect both results above. Compare the time of the recorded image with the time the internet link failed.');
  if(v.report!=='local')return issue('report','The outage started at 14:00. The 14:03 clip proves local recording continued then. The off-site viewer still needs a working WAN path.');
  if(v.access!=='vpn')return issue('access','Use the IT-approved VPN with a named account and a second factor after service returns. Keep the recorder off the public internet.');
 }else return issue('stage','Unknown exercise.');
 return null;
}

function topology(stage){
 const lost=stage===2;
 const item=(id,x,y,label,info,icon,colour='#93f5d8')=>`<g data-net-part="${id}" transform="translate(${x} ${y})">
  <rect width="132" height="54" rx="10" fill="#112235" stroke="${colour}" stroke-opacity=".55"/>
  <g transform="translate(8 8)" stroke="${colour}" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
  <text x="37" y="21" fill="#fff" font-size="14" font-weight="750">${label}</text>
  <text x="66" y="42" text-anchor="middle" fill="${colour}" font-size="14">${info}</text></g>`;
 return `<figure><svg viewBox="0 0 320 160" role="img" aria-label="The yard camera and recorder share an external switch. The router’s internet connection is ${lost?'down':'up'}." xmlns="http://www.w3.org/2000/svg">
  <path d="M144 39H176M242 66V94M200 66V80H78V94" fill="none" stroke="#93f5d8" stroke-width="3"/>
  
  ${item('camera',12,12,'Yard gate',stage?camera:'DHCP lease','<path d="M2 4h13v11H2zM15 8l6-4v11l-6-4"/>',stage?'#93f5d8':'#ffda77')}
  ${item('switch',176,12,'PoE switch','External LAN','<path d="M1 4h21v12H1zM5 8v4M9 8v4M13 8v4M17 8v4"/>')}
  ${item('recorder',176,94,'Recorder',lan+'10','<path d="M1 4h21v12H1zM5 10h6M17 10h1"/>')}
  ${item('wan',12,94,'Router',lost?'WAN down':'WAN up','<path d="M4 12a8 8 0 1 1 16 0M12 4a11 11 0 0 0 0 16M12 4a11 11 0 0 1 0 16M4 12h16M4 12a8 8 0 0 0 16 0"/>',lost?'#ffbe88':'#a9d8ff')}
 </svg><figcaption>${['The camera has a temporary address. Choose Manual, enter the yard address and match the mask and gateway to the plan.','The yard camera uses 192.168.40.21. Channel 1 is in use. Add the yard on channel 2 and record around the clock.','14:00 · Internet service lost. The camera, switch and recorder still have power.'][stage]}</figcaption></figure>`;
}

const address=(key,name,value='')=>`<label data-net-part="${key}">${name}
 <input name="${key}" inputmode="decimal" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="15" placeholder="0.0.0.0" value="${value}"></label>`;
const select=(key,name,options)=>`<label data-net-part="${key}">${name}<select name="${key}">${options.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>`;
const evidence=(id,label)=>`<button type="button" data-net-part="${id}" data-proof="${id}">${label}</button><p role="status" class="an-proof"></p>`;
const tasks=[
 {title:'Set the yard camera',action:'Apply camera settings',success:'Camera saved. Its fixed address sits outside the lease pool. The recorder can now find the same address after a restart.',
  fields:`<section class="an-plan" data-net-part="plan"><strong>IT address plan · /24</strong>
   <dl><dt>Yard gate</dt><dd>${camera}</dd><dt>Router</dt><dd>${gateway}</dd><dt>Existing</dt><dd>${lan}20</dd><dt>DHCP</dt><dd>.100 – .199</dd></dl>
    <details><summary>Help with the numbers</summary>
     <p>The yard address goes in the IPv4 box. The /24 mask is 255.255.255.0. It means that all devices here share the first three numbers.</p>
     <p>Use the router for the gateway. DHCP lends out addresses ending in 100 to 199. Keep this fixed address outside that range.</p>
    </details></section>
   ${select('mode','Address assignment',[['dhcp','Auto (DHCP)'],['manual','Manual (static)']])}
   ${address('ip','IPv4 address')}
   ${select('mask','Subnet mask',[['','Choose a mask'],['255.255.0.0','255.255.0.0'],[mask,mask],['255.255.255.128','255.255.255.128']])}
   ${address('gateway','Default gateway')}`},
 {title:'Pair the recorder',action:'Save channel 2',success:'Channel 2 shows the yard. The recorder can reach the camera through the switch. Now check that a recording actually plays.',
  fields:`<p>The camera is already authorised. Use the recorder’s LAN port for the external switch. The built-in camera ports are on a separate network, 10.1.1.0/24.</p>
   ${select('port','Recorder interface',[['','Select a port'],['internal','Built-in PoE ports'],['lan','LAN port']])}
   ${address('target','Channel 2 camera address')}
   ${select('schedule','Recording schedule',[['off','Live view only'],['events','Motion only'],['continuous','Continuous, 24 h']])}`},
 {title:'Prove the recording',action:'Check handover',success:'You proved the yard was recorded during the outage. Log both results, report the WAN fault to IT, then retest the approved remote connection once service returns.',
  fields:`<section class="an-evidence"><strong>14:05 · Check both views</strong>
   ${evidence('clip','Play local clip at 14:03')}
   ${evidence('remote','Check off-site viewer')}</section>
   ${select('report','What can you confirm?',[['','Choose a finding'],['lost','No recording'],['local','Local clip only'],['both','Both views work']])}
   ${select('access','Remote plan after the repair',[['','Choose a plan'],['public','Public recorder'],['shared','Shared account'],['vpn','VPN with MFA']])}
   <details><summary>What are VPN and MFA?</summary><p>A VPN gives approved users a protected route into the site. Multi-factor authentication (MFA) asks for more than a password, such as approval on a registered device.</p></details>`}
];
const results={clip:'Channel 2 shows a van leaving the yard at 14:03, three minutes after the outage began.',remote:'14:05 · Off-site viewer unavailable. The site VPN cannot connect while the internet link is down.'};

// Local playback is a short, self-contained drawing. Replaying replaces only
// this drawing, preserving both the learner’s entries and all tutor anchors.
const localPlayback=`<svg class="an-playback" viewBox="0 0 256 124" aria-hidden="true">
 <rect width="256" height="124" fill="#617e97"/>
 <path d="M0 55H256V124H0Z" fill="#35485a"/>
 <path d="M0 53V24L38 8L76 24V53M185 53V25H256V53" fill="#405367"/>
 <path d="M16 53V31H59V53M201 53V33H244V53" fill="#203243"/>
 <path d="M0 98H256" stroke="#f0d597" stroke-width="2" stroke-dasharray="18 11"/>
 <g class="an-van">
  <ellipse cx="30" cy="87" rx="40" ry="5" fill="#202d3c"/>
  <path d="M0 82V49Q0 46 4 46H47L64 63L70 67V82Z" fill="#eeeade"/>
  <path d="M42 50H47L60 64H42Z" fill="#28516d"/>
  <path d="M39 49V79M4 64H35" stroke="#9aa9ac" stroke-width="1.5"/>
  <path d="M64 69H70M0 69H4" stroke="#ffbb3a" stroke-width="4"/>
  <circle cx="13" cy="82" r="8" fill="#172633"/><circle cx="56" cy="82" r="8" fill="#172633"/>
  <circle cx="13" cy="82" r="4" fill="#99acbd"/><circle cx="56" cy="82" r="4" fill="#99acbd"/>
 </g>
 <path d="M0 0H256V23H0Z" fill="#0e1c29" opacity=".88"/>
 <text x="10" y="16" font-size="13" fill="#affbe4">CH 2 · YARD</text>
 <text x="246" y="16" text-anchor="end" font-size="13" fill="#fff">14:03 · REPLAY</text>
 <rect x="8" y="110" width="240" height="5" rx="2" fill="#0e1c29"/>
 <rect class="an-timeline" x="8" y="110" width="240" height="5" rx="2" fill="#93f5d8"/>
</svg>`;

export function mountNetworkLab(host,{completed=[],onProgress=()=>{},onComplete=()=>{},onExit=()=>{},onStage=()=>{}}={}){
 const done=tasks.map((_,i)=>completed[i]===true);
 function show(stage){
  const task=tasks[stage];
  host.innerHTML=`<details class="ag-map"><summary>Choose a task <span>${done.filter(Boolean).length} / ${tasks.length} complete</span></summary>
   <nav aria-label="Camera setup tasks">${tasks.map(({title},i)=>`<button type="button" data-ag="stage-${i}" ${stage===i?'aria-current="step"':''}><small>${done[i]?'✓ ':''}${i+1}</small>${title}</button>`).join('')}</nav>
  </details><article class="ag-step an-lab">
   <span class="ag-kicker">Practice · ${stage+1} of 3 · Simulation</span>
   <h1 tabindex="-1">${task.title}</h1>
   <form autocomplete="off" novalidate>
    <div class="an-drawing">${topology(stage)}</div>
    <div class="an-fields">${task.fields}</div>
    <div class="an-result" role="status" tabindex="-1"></div>
    <div class="an-buttons"><button type="submit">${task.action}</button>
     <button type="button" data-leave>Leave practice</button></div>
   </form></article>`;
  const picker=host.querySelector('.ag-map');
  const status=picker.querySelector('summary span');
  const stages=picker.querySelectorAll('button');
  stages.forEach((button,i)=>button.onclick=()=>{
   if(i===stage){picker.open=false;return;}
   show(i);
  });
  const form=host.querySelector('form'),field=key=>form.elements.namedItem(key);
  const feedback=form.querySelector('.an-result'),next=form.querySelector('[type=submit]'),exit=form.querySelector('[data-leave]');
  let solved=false,nextStage=-1;
  const observed={};
  exit.onclick=()=>onExit();
  function clear(){
   if(solved)return;
   feedback.textContent='';
   form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  }
  if(stage===0){
   const mode=field('mode');
   const lease={ip:lan+'121',mask,gateway};
   const draft={ip:'',mask:'',gateway:''};
   const update=()=>{
    const auto=mode.value==='dhcp';
    for(const name of Object.keys(lease)){
     const entry=field(name);
     if(auto&&!entry.disabled)draft[name]=entry.value;
     entry.value=auto?lease[name]:draft[name];
     entry.disabled=auto;
    }
   };
   mode.onchange=update;
   update();
  }
  form.oninput=clear;
  form.querySelectorAll('[data-proof]').forEach(button=>{
   button.onclick=()=>{
    clear();
    const key=button.dataset.proof;
    observed[key]=true;
    button.nextElementSibling.textContent=results[key];
    if(key==='clip')button.nextElementSibling.insertAdjacentHTML('afterbegin',localPlayback);
    button.dataset.seen='true';
   };
  });
  form.onsubmit=event=>{
   event.preventDefault();
   if(solved){
    if(nextStage<0)return onExit();
    return show(nextStage);
   }
   clear();
   const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
   const fault=checkNetworkStage(stage,{...values,...observed});
   if(fault){
    feedback.textContent=fault.message;
    const control=field(fault.field)||form.querySelector('[data-proof="'+fault.field+'"]');
    control?.setAttribute('aria-invalid','true');
   }else{
    solved=true;
    feedback.classList.add('an-pass');
    feedback.textContent='✓ '+task.success;
    form.querySelectorAll('input,select,[data-proof]').forEach(el=>el.disabled=true);
    done[stage]=true;
    stages[stage].querySelector('small').textContent='✓ '+(stage+1);
    status.textContent=done.filter(Boolean).length+' / '+tasks.length+' complete';
    nextStage=done.findIndex((value,i)=>!value&&i>stage);
    if(nextStage<0)nextStage=done.indexOf(false);
    next.textContent=nextStage<0?'Back to course':'Next · '+tasks[nextStage].title;
    exit.hidden=nextStage<0;
    onProgress([...done]);
   }
   feedback.focus({preventScroll:true});
   feedback.scrollIntoView({block:'nearest'});
   if(solved&&nextStage<0)onComplete();
  };
  onStage(stage);
  if(stage){
   const heading=host.querySelector('h1');
   heading?.focus({preventScroll:true});
   heading?.scrollIntoView({block:'start'});
  }
 }
 show(Math.max(0,done.indexOf(false)));
}
