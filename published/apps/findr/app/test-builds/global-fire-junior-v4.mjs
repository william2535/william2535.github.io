// JUNIOR V4 software 3.07 reference. Offline fictional current queues and Historic Log.
const manual='https://globalfire-equipment.com/wp-content/uploads/2022/08/JUNIOR-V4-MANUAL.pdf';
const maintenance='https://globalfire-equipment.com/wp-content/uploads/2022/09/JUNIOR-V4_maintenancemanual_en.pdf#page=18';
const roles=Object.freeze([{id:'service',label:'Engineer · Test bench'},{id:'status',label:'Status only'},{id:'log-user',label:'User · Historic Log permitted'}]);
const rows=Object.freeze([
  Object.freeze(['Demo fault cleared','Sample corridor · Zone 02','03 Dec 2026 · 10:35']),
  Object.freeze(['Demo supply fault','Sample controller only','03 Dec 2026 · 10:18']),
  Object.freeze(['Demo event status','Sample west room · Zone 05','03 Dec 2026 · 09:52']),
]);
const queueRows=Object.freeze({
  fire:[
    ['Demo reception smoke','Loop 1 / 014 · Zone 02'],
    ['Demo workshop call point','Loop 1 / 027 · Zone 05'],
  ],
  fault:[
    ['Demo loading bay device missing','Loop 1 / 032 · Zone 06'],
    ['Demo standby supply warning','Sample panel · No device address'],
  ],
});
const categories={fire:'Fire',fault:'Fault'};
const init=(role='status')=>({role,screen:role==='log-user'?'menu':'status',event:0,selected:null,sample:false,mixed:false,
  queue:null,queuePosition:0,seen:{fire:0,fault:0}});
const ledState=s=>Object.fromEntries(Object.keys(categories).map(kind=>[kind,!s.mixed?'inactive':s.seen[kind]<queueRows[kind].length?'pending':'reviewed']));
const visible=(s,k)=>k==='demo-service'?s.role!=='service':k.startsWith('demo-input-')?s.role==='service'&&['normal','queue','pulse'].includes(s.screen)&&!s.alarm:s.role==='service'?false:k==='demo-priority'?s.mixed:/^demo-entry-[1-3]$/.test(k)?s.screen==='help'||s.screen==='record':true;
function press(s,k){
  if(k==='demo-service'||k==='practice-role:service')return practice();
  const role=roles.find(x=>k==='practice-role:'+x.id);
  if(role)return init(role.id);
  if(s.role==='service')return servicePress(s,k.startsWith('site-demo-input-')?k.slice(5):k);
  if(k==='demo-status'||k==='demo-trouble')return {...init(),sample:k==='demo-trouble'};
  if(k==='demo-mixed')return {...init(),mixed:true};
  if(s.role==='status'){
    if(!s.mixed)return s;
    if(k==='demo-priority')return {...s,queue:null,queuePosition:0};
    const kind={'review-fire':'fire','review-fault':'fault'}[k];
    if(!kind)return s;
    const queuePosition=s.queue===kind?(s.queuePosition+1)%queueRows[kind].length:0;
    return {...s,queue:kind,queuePosition,seen:{...s.seen,[kind]:Math.max(s.seen[kind],queuePosition+1)}};
  }
  if(k==='back'){
    const previous={main:'menu',help:'main',record:'help'}[s.screen];
    return previous?{...s,screen:previous,selected:null}:s;
  }
  if(/^demo-entry-[1-3]$/.test(k)&&visible(s,k))return {...s,screen:'help',selected:Number(k.at(-1))-1};
  if(s.screen==='help'&&(k==='up'||k==='down')){
    const selected=s.selected===null?(k==='up'?0:rows.length-1):(s.selected+(k==='up'?1:-1)+rows.length)%rows.length;
    return {...s,selected};
  }
  if(k!=='enter')return s;
  if(s.screen==='menu')return {...s,screen:'main'};
  if(s.screen==='main')return {...s,screen:'help'};
  if(s.screen==='help'&&s.selected!==null)return {...s,screen:'record',event:s.selected};
  return s;
}
function view(s){
  if(s.role==='service')return serviceView(s);
  const note='Fictional sample only. The training role has Historic Log permission enabled; choosing that role does not enter a real panel.';
  if(s.mixed){
    const kind=s.queue||'fire',position=s.queue?s.queuePosition:0,records=queueRows[kind];
    const other=kind==='fire'?'fault':'fire';
    return {title:s.queue?categories[kind]+' queue · '+(position+1)+' / '+records.length:'Priority display · First fire',
      lines:[...records[position],categories[other]+' queue: '+queueRows[other].length+' current samples'],selectedRow:0,current:records[position][0],
      queueIndicators:ledState(s),
      note:'Fictional active events, not history. Reviewing a queue does not clear it. FINDR uses a Return to priority display button instead of the panel’s documented 20-second display timeout.'};
  }
  if(s.screen==='menu')return {title:'User functions',lines:['1 Review Historic Log'],selectedRow:0,current:'1 Review Historic Log',note};
  if(s.screen==='main')return {title:'Review Historic Log',lines:['1-1 Display Historic Log'],selectedRow:0,current:'1-1 Display Historic Log',note};
  if(s.screen==='help')return {title:'Display Historic Log',lines:['↑ ↓ Sample number',s.selected===null?'No entry selected':'Entry '+(s.selected+1)+' selected', 'Enter to read'],selectedRow:1,current:s.selected===null?'No entry selected':'Entry '+(s.selected+1),note:'The panel documents finding an entry by number and then pressing Enter. Arrow selection is illustrative in this training exercise.'};
  if(s.screen==='record')return {title:'Historic Log · Entry '+(s.event+1),lines:rows[s.event],selectedRow:0,current:rows[s.event][0],note};
  return {title:s.sample?'Sample fault status':'System On',lines:s.sample?['General fault · fictional','Sample controller only']:['System On','Demo panel · Read only'],note};
}
export const trainer={
  id:'global-fire-junior-v4',menuMapId:'global-fire-junior-v4',title:'Global Fire Equipment JUNIOR V4',category:'Fire',packId:'global-fire-equipment-fire',
  image:'global-fire-junior-v4.webp',fascia:'gfe-junior-v4-lcd',
  source:{title:'Global Fire Equipment JUNIOR V4 manual · software 3.07',url:manual},
  scope:'Original JUNIOR V4 panel with a green four-line display. Review fictional current Fire and Fault queues or, separately, fictional Historic Log records. Choose Engineer for device readings and simulated zone testing.',
  roles,controlAvailable:visible,
  tick,tickActive:s=>!!s.pulse,
  menuGuides:s=>s.role==='status'&&!s.mixed&&!s.sample?[
   ['values','View loop device values','demo-service enter enter','values'],
   ['sounder-choice','Choose sounder confirmation','demo-service enter down enter','confirm'],
   ['test-zones','Choose zones for test','demo-service enter up enter','zones'],
  ].map(([id,title,path,end])=>({id,title,keys:path.split(' '),end})):[],
  controls:[{id:'up',label:'↑'},{id:'down',label:'↓'},{id:'review-test',label:'Review Test queue'},{id:'system-reset',label:'System reset'},
    {id:'demo-service',label:'Start test bench',demo:true},
    ...['02','05','06'].map(id=>({id:'demo-input-'+id,label:'Trigger Z'+id,demo:true})),{id:'enter',label:'Enter'},{id:'back',label:'Escape'},
    {id:'review-fire',label:'Queue Review: Fire'},{id:'review-fault',label:'Queue Review: Fault'},
    {id:'demo-mixed',label:'Load two fires and two faults (demo)',demo:true},
    {id:'demo-priority',label:'Return to priority display',demo:true},
    {id:'demo-status',label:'Show normal sample',demo:true},{id:'demo-trouble',label:'Show sample fault',demo:true},
    ...[1,2,3].map(n=>({id:'demo-entry-'+n,label:'Choose sample entry '+n,demo:true}))],
  workflows:[
    {label:'Compare detector types and readings',description:'Start the test bench, enter Group 7 and open 7-1. Use the arrows to browse the three points.',pdfPage:58,mapNode:'values'},
    {label:'Choose the sounder confirmation',description:'In 7-3 choose a confirmation and save with Enter. The choice affects newly selected zones only.',pdfPage:58,mapNode:'sounder-choice'},
    {label:'Test a zone and review its status',description:'Use 7-4, Enter to select a zone, then Esc back to System On. Trigger that sample point. Review the Test queue and compare with a point outside the test. The fictional reset clears test modes.',pdfPage:58,mapNode:'test-zones'},
    {label:'Compare active Fire and Fault queues',description:'Load two fires and two faults. Use the two Queue Review keys to browse each active list separately. The first fire stays the priority display; historical records remain separate.',pdfPage:30},
    {label:'Open the Historic Log in a permission-limited user mode',description:'Use the training role labelled Historic Log permitted. It represents the permission the panel manual says is not granted by default.',pdfPage:18,sourceUrl:maintenance},
    {label:'Read sample entry number 2',description:'Open Review Historic Log then Display Historic Log. Select sample entry 2 and press Enter. Escape returns to the entry selector.',pdfPage:41},
  ],
  benchHTML(s){
    if(s.role!=='service')return '';
    const cards=samplePoints.map(([a,z,type])=>{
      const current=s.alarm?.[0]===a||s.pulse?.point[0]===a;
      const action=current?s.alarm?'Latched':'Test fire':s.checked.includes(z)?'Tested':Object.hasOwn(s.tests,z)?'Trigger test':'Trigger fire';
      const img=type==='MCP'?'apollo-intelligent-mcp-sa5900-908':type==='Heat'?'apollo-xp95-heat-a2s-55000-420':'apollo-xp95-optical-55000-620';
      return `<button type="button" data-live="${current}" data-key="site-demo-input-${z}" ${visible(s,'demo-input-'+z)&&!current?'':'disabled'}><img alt="" src="../devices/${img}.webp"><span>Z${z} · A${a}<small>${type} · ${action}</small></span></button>`;
    }).join('');
    return `<section class="site102"><strong>Practice loop · 3 points</strong><p>${s.alarm?'Review Fire on the panel.':s.pulse?'LED active · '+s.pulse.remaining+' s · Sounders '+(s.pulse.sound?'on':'off'):!visible(s,'demo-input-02')?'Return to System On to trigger a point.':'Select a sample point and watch the queue.'}</p><div class="site102-heads">${cards}</div></section>`;
  },
  initialState:role=>role==='service'?practice():init(role),press,view,
};

// Software 3.07, groups 7-1, 7-3 and 7-4 (PDF pp.39,58). Short demo loop.
// Confirmation is captured for each zone at enrolment into test.
const samplePoints=[['014','02','Smoke',24],['027','05','MCP',16],['032','06','Heat',19]];
const serviceMenu=[['7-1 Device values','values'],['7-3 Confirmation','confirm'],['7-4 Test Zones','zones']];
function practice(){
 return {...init('service'),screen:'monitor',index:0,cursor:0,audible:false,tests:{},pulse:null,alarm:null,checked:[],msg:''};
}
function servicePress(s,k){
 const point=samplePoints[s.cursor],zone=point[1];
 if(k==='system-reset')return {...s,screen:'normal',tests:{},pulse:null,alarm:null,msg:'Test modes cleared. Recheck the Test queue.'};
 if(k==='review-test')return {...s,screen:'queue',msg:''};
 if(k==='review-fire'&&s.alarm)return {...s,screen:'alarm'};
 if(k.startsWith('demo-input-')&&['normal','queue','pulse'].includes(s.screen)&&!s.alarm){
  const p=samplePoints.find(x=>x[1]===k.slice(-2));if(!p)return s;
  if(!Object.hasOwn(s.tests,p[1]))return {...s,screen:'alarm',alarm:p,pulse:null,msg:'Outside the test selection. This fictional event is a fire.'};
  return {...s,screen:'pulse',checked:[...new Set([...s.checked,p[1]])],pulse:{point:p,remaining:15,sound:s.tests[p[1]]},msg:'The alarm level falls when this sample pulse ends.'};
 }
 if(s.alarm)return s;
 if(k==='back'){
  const dest={monitor:'normal',options:'monitor',values:'options',zones:'options',confirm:'options',queue:'normal',pulse:'normal'}[s.screen];
  return dest?{...s,screen:dest,msg:''}:s;
 }
 if(k==='up'||k==='down'){
  const delta=k==='up'?2:1;
  if(s.screen==='options')return {...s,index:(s.index+delta)%3};
  if(s.screen==='values'||s.screen==='zones')return {...s,cursor:(s.cursor+delta)%3,msg:''};
  if(s.screen==='confirm')return {...s,draft:!s.draft};
 }
 if(k!=='enter')return s;
 switch(s.screen){
  case 'normal':return {...s,screen:'monitor',msg:''};
  case 'monitor':return {...s,screen:'options',index:0};
  case 'options':return {...s,screen:serviceMenu[s.index][1],cursor:0,draft:s.audible};
  case 'confirm':return {...s,audible:s.draft,screen:'options',msg:'Selection saved for subsequent tests.'};
  case 'zones':{
   const tests={...s.tests};
   if(Object.hasOwn(tests,zone))delete tests[zone];else tests[zone]=s.audible;
   return {...s,tests,checked:s.checked.filter(z=>z!==zone),msg:'Esc back to System On before activating a point.'};
  }
 }
 return s;
}
function tick(s){
 if(!s.pulse)return s;
 if(s.pulse.remaining>1)return {...s,pulse:{...s.pulse,remaining:s.pulse.remaining-1,sound:false}};
 return {...s,pulse:null,screen:s.screen==='pulse'?'normal':s.screen,msg:'Sample cleared. Test zones remain selected.'};
}
function serviceView(s){
 const [a,z,type,value]=samplePoints[s.cursor],test=Object.hasOwn(s.tests,z),zones=Object.keys(s.tests).sort();
 const page=(title,lines,selectedRow=-1)=>({title,lines,selectedRow,note:s.msg||'↑ ↓ to change, Enter to select, Esc to return. Fictional signals only.',
  testActive:!!zones.length,sound:!!s.pulse?.sound,soundersActive:!!(s.pulse?.sound||s.alarm),alarm:!!s.alarm,queueIndicators:{fire:s.alarm?'pending':'inactive'}});
 switch(s.screen){
  case 'monitor':return page('7 Monitor & Test',['Device Counts / Test','Enter to open','Esc to System On']);
  case 'options':return page('7 Monitor & Test',serviceMenu.map(r=>r[0]),s.index);
  case 'values':return page('7-1 · Loop 1 · 3 devices',['A'+a+'  '+type,'Zone '+z,'Value '+(s.pulse?.point[0]===a?64:value)]);
  case 'confirm':return page('7-3 Confirmation',['Sounders off','All sounders on','Enter to save'],Number(s.draft));
  case 'zones':return page('7-4 · Zone '+z,[test?'ON TEST · '+(s.tests[z]?'Sound':'Silent'):'Normal','Enter to '+(test?'remove':'add'),'↑ ↓ Choose zone']);
  case 'queue':return page('Test queue',zones.length?zones.map(v=>'Z'+v+' '+(s.tests[v]?'Sound':'Silent')+(s.checked.includes(v)?' · Seen':'')):['No zones on test']);
  case 'pulse':return page('Test · '+s.pulse.remaining+' s',['Z'+s.pulse.point[1]+'  A'+s.pulse.point[0],s.pulse.point[2]+' · LED on',s.pulse.sound?'Sounders on':'Sounders off']);
  case 'alarm':return page('FIRE · Zone '+s.alarm[1],['L1 A'+s.alarm[0]+'  '+s.alarm[2],'Outside test area','Reset demo event']);
  default:return page('System On',[zones.length+' zones on test','Test to review','Enter for Group 7']);
 }
}
