// Independent Vigilon Plus operator trainer. All records are invented; no hardware API.
// Honeywell 4188-1098 issue 3_03-19, pp.7,11,15,20-24,29-31; Plus training slide 103.
import {openReport} from '../main-menu-paths.mjs';
const manual='https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/repair-and-maintenance-guides/gent-112425/hon-ba-fire-4188-1098-issue-3-03-19-vigplus-comp-op.pdf?download=false';
const training='https://docs.facpmanuals.com/manuals/Honeywell_Gent/vigilon_plus_basic_commissioning_training-2017.pdf';
const roleList=[{id:'al1',label:'Level 1 · Outer door closed'},{id:'al2',label:'Level 2 · Customer practice'},{id:'al3',label:'Level 3 · Engineering practice (bounded zone test)'}];
const zones=[{number:1,name:'DEMO RECEPTION'},{number:2,name:'DEMO WORKSHOP'},{number:3,name:'DEMO STORES'}];
const devices=[
 {loop:1,address:1,zone:1,kind:'MCP',name:'Reception call point'},
 {loop:1,address:12,zone:1,kind:'SENSOR',name:'Reception optical'},
 {loop:1,address:18,zone:2,kind:'SENSOR',name:'Workshop heat detector'},
 {loop:2,address:7,zone:3,kind:'SENSOR',name:'Stores optical sensor'},
 {loop:2,address:21,zone:2,kind:'I/O',name:'Workshop interface'},
];
const events={
 fire:[{kind:'FIRE',card:1,device:devices[0],time:'10:21:03'},{kind:'FIRE',card:1,device:devices[2],time:'10:22:12'},{kind:'FIRE',card:1,device:devices[1],time:'10:23:19'}],
 fault:[{kind:'FAULT',card:2,device:devices[3],time:'10:30:15',message:'Lost device'}],
 disabled:[{kind:'DISABLEMENT',card:1,device:devices[1],time:'10:31:18',message:'Preloaded disabled status'}],
};
const active=s=>s.scenario==='fire'?events.fire:s.scenario==='fault'?events.fault:s.scenario==='mixed'?[...events.fault,...events.disabled]:[];
const historical=s=>[...active(s)].reverse().concat([
 {kind:'RESTORATION',card:2,device:devices[3],time:'09:08:00',message:'Earlier condition cleared'},
 {kind:'FAULT',card:2,device:devices[3],time:'09:02:00',message:'Historical lost device'},
 {kind:'FIRE',card:1,device:devices[0],time:'08:45:00',message:'Historical fire sample'},
]);
const baseClock=[15,45,26,12,2026];
const bounded=(n,max)=>Math.max(0,Math.min(n,Math.max(0,max)));
const pad=n=>String(n).padStart(2,'0');
const clockText=c=>pad(c[0])+':'+pad(c[1])+' '+pad(c[2])+'/'+pad(c[3])+'/'+c[4];
const validClock=c=>Array.isArray(c)&&c.length===5&&c.every(Number.isInteger)&&c[0]>=0&&c[0]<24&&c[1]>=0&&c[1]<60&&c[2]>=1&&c[2]<=31&&c[3]>=1&&c[3]<=12&&c[4]>=2000&&c[4]<=2099&&new Date(Date.UTC(c[4],c[3]-1,c[2])).getUTCDate()===c[2];
const rowsFor=s=>s.variant==='72'?6:4;
const initialState=(role='al1')=>({role,variant:'24',screen:'home',scenario:'healthy',fireIndex:0,field:'',args:{},report:[],index:0,clock:[...baseClock],savedClock:[...baseClock],onTest:[],tested:[],note:''});
const move=(s,screen,patch={})=>({...s,screen,note:'',field:'',...patch});
const home=s=>move(s,'home',{args:{},report:[],index:0,clockDraft:null});
const field=(s,screen,args={})=>move(s,screen,{args:{...s.args,...args}});
const note=(s,msg)=>({...s,note:msg});
const values={healthy:'healthy',fire:'fire',fault:'fault',mixed:'mixed'};
const eventRows=(s,kind)=>kind==='history'?historical(s):
 active(s).filter(e=>(s.args.card==null||e.card===s.args.card)&&(s.args.node==null||s.args.node===1));
const formatEvent=e=>[e.kind+'  '+e.time,e.device.name,'ZONE '+e.device.zone+' · LOOP '+e.device.loop+' · DEVICE '+e.device.address,e.message||'Fictional current event'];
const report=(s,title,lines,from='info')=>move(s,'report',{reportTitle:title,report:lines,index:0,from,args:{}});
const eventReport=(s,kind,start=0)=>{const rows=eventRows(s,kind);return move(s,kind==='history'?'history-report':'active-report',{report:rows,index:bounded(start,rows.length-1)});};
const invalid=s=>note(s,'That number is not in the fictional fixture. Edit or cancel the entry.');
const getNumber=(s,min,max)=>/^\d+$/.test(s.field)&&Number(s.field)>=min&&Number(s.field)<=max?Number(s.field):null;
const fields={
 'history-entry':[1,255], 'history-node':[1,255],'active-card':[0,14],'active-node':[1,255],
 'device-entry':[1,200],'device-loop':[1,6],'zone-entry':[1,128],'io-line':[1,4],'io-device':[1,200],'io-loop':[1,6],'loop-map':[1,6],
 'test-zone':[1,128],
};
const soft={
 root:['Control','Set Up','Info','Test/Eng'],
 info:['Active','Historic','','<etc>'], 'info-more':['','Label','','UserCode'],
 'active-entry':['','Enter','Card','Node'],'active-card':['','Enter','','Quit'],'active-node':['','Enter','','Quit'],
 'history-entry':['','Enter','','Node'],'history-node':['','Enter','','Quit'],
 'active-report':['','Previous','Next','Quit'],'history-report':['','Previous','Next','Quit'],
 label:['','IO Line','Device','<etc>'],'label-more':['Zone','Local','','<etc>'],
 'device-entry':['','Loop','','Quit'],'device-loop':['','Enter','','Quit'],
 'zone-entry':['','Enter','','Quit'],'io-line':['','Device','','Quit'],'io-device':['','Loop','','Quit'],'io-loop':['','Enter','','Quit'],
 'local-entry':['','Enter','','Quit'],'info-auth':['','','','Quit'],'info-authorised':['','','Loop Map','Quit'],
 'loop-map':['','','Enter','Quit'],'map-report':['','Previous','Next','Quit'],'report':['','','','Quit'],
 setup:['','','','UserCode'],'setup-auth':['','','','Quit'],'setup-user':['SetClock','','','<etc>'],
 'setup-more':['','','Save','<etc>'],'save-confirm':['','Enter','','Quit'],
 clock:['Next','Retard','Advance','Enter'],
 'test-eng':['Disp Test','','','UserCode'],'test-auth':['','','','Quit'],
 'test-customer':['','','','Quit'],'eng-first':['Loop','Card','Network','<etc>'],'eng-more':['Config','Test','','<etc>'],
 'eng-tests':['FreeBlok','PSU','Datalog','Test'],'test-mode':['Off','On','','Quit'],'test-zone':['Params','Enter','Cancel','Quit'],
 control:['','','','Quit'],
};
function press(s,k){
 if(k.startsWith('practice-role:')){
  const role=k.slice(14);if(!roleList.some(r=>r.id===role))return s;
  return {...home(s),role};
 }
 if(k==='demo-door')return {...home(s),role:s.role==='al1'?'al2':'al1'};
 if(k==='demo-model-24'||k==='demo-model-72'){
  if(s.onTest.length)return note(s,'Finish the fictional zone tests before changing cabinet variant.');
  return {...home(s),variant:k.endsWith('72')?'72':'24'};
 }
 if(k.startsWith('demo-scenario:')){
  const value=k.slice(14);if(!Object.hasOwn(values,value)||s.onTest.length)return note(s,'Finish the fictional zone tests first.');
  return {...home(s),scenario:value,fireIndex:0};
 }
 if(k.startsWith('demo-strike:')){
  const zone=Number(k.slice(12));if(!s.onTest.includes(zone)||s.tested.includes(zone)||s.role!=='al3')return s;
  return note({...s,tested:[...s.tested,zone]},'Fictional detector test recorded in zone '+zone+'. No fire or output action.');
 }
 if(k==='demo-reset'){
  if(s.onTest.length)return note(s,'End the active fictional zone tests first.');
  return {...initialState(s.role),variant:s.variant,clock:[...s.savedClock],savedClock:[...s.savedClock]};
 }
 if(k==='display-finish')return s.screen==='display-test'?home(s):s;
 if(s.screen==='home'&&['previous','next'].includes(k)&&s.scenario==='fire')return {...s,fireIndex:bounded(s.fireIndex+(k==='next'?1:-1),events.fire.length-1)};
 if(s.role==='al1')return k==='menu'?note(s,'Open the simulated front door for Level 2 menus.'):s;
 if(k==='menu'||k==='esc')return s.screen==='home'?move(s,'root'):home(s);
 if(s.screen==='display-test')return s;
 if(Object.hasOwn(fields,s.screen)){
  if(/^digit-[0-9]$/.test(k))return {...s,field:(s.field+k.slice(-1)).slice(0,3),note:''};
  if(k==='delete')return {...s,field:s.field.slice(0,-1),note:''};
 }
 if(['info-auth','setup-auth','test-auth'].includes(s.screen)&&k==='enter'){
  return move(s,s.screen==='info-auth'?'info-authorised':s.screen==='setup-auth'?'setup-user':s.role==='al3'?'eng-first':'test-customer');
 }
 const i=/^f([1-4])$/.exec(k)?.[1];if(!i)return s;
 const label=soft[s.screen]?.[Number(i)-1];if(!label)return s;
 if(label==='Quit')return home(s);
 switch(s.screen){
  case 'root':return move(s,{Control:'control','Set Up':'setup',Info:'info','Test/Eng':'test-eng'}[label]);
  case 'info':if(label==='Active')return field(s,'active-entry');if(label==='Historic')return field(s,'history-entry');return move(s,'info-more');
  case 'info-more':return move(s,label==='Label'?'label':'info-auth');
  case 'active-entry':if(label==='Card')return field(s,'active-card');if(label==='Node')return field(s,'active-node');return eventReport(s,'active');
  case 'active-card':case 'active-node':{
    const n=s.screen==='active-card'?getNumber(s,0,14):getNumber(s,1,255);if(n==null)return invalid(s);
    if(s.screen==='active-node'&&n!==1)return note(s,'Only fictional local node 1 is fitted.');
    if(s.screen==='active-card'&&![0,1,2,14].includes(n))return note(s,'That card is not fitted in the two-loop practice site.');
    return eventReport({...s,args:{...s.args,[s.screen==='active-card'?'card':'node']:n}},'active');
  }
  case 'history-entry':{
    const n=getNumber(s,1,255);if(n==null)return invalid(s);
    if(label==='Node')return field(s,'history-node',{event:n});
    if(n>historical(s).length)return note(s,'No record at that event number in the fictional history.');
    return eventReport(s,'history',n-1);
  }
  case 'history-node':{
    const n=getNumber(s,1,255);if(n!==1)return note(s,'Only local node 1 is simulated.');
    if(s.args.event>historical(s).length)return note(s,'No record at that event number in the fictional history.');
    return eventReport(s,'history',s.args.event-1);
  }
  case 'active-report':case 'history-report':case 'map-report':return {...s,index:bounded(s.index+(label==='Next'?1:-1),s.report.length-1)};
  case 'label':return label==='<etc>'?move(s,'label-more'):field(s,label==='IO Line'?'io-line':'device-entry');
  case 'label-more':return label==='<etc>'?move(s,'label'):field(s,label==='Zone'?'zone-entry':'local-entry');
  case 'device-entry':{const n=getNumber(s,1,200);return n==null?invalid(s):field(s,'device-loop',{device:n});}
  case 'device-loop':case 'io-loop':{
    const loop=getNumber(s,1,rowsFor(s));if(loop==null)return invalid(s);
    const d=devices.find(d=>d.loop===loop&&d.address===s.args.device);
    if(!d)return note(s,'No matching device in this fictional loop directory.');
    if(s.screen==='io-loop'){
      if(d.kind!=='I/O')return note(s,'That fictional point is not an interface.');
      return report(s,'I/O line label',['LOOP '+loop+' · DEVICE '+d.address+' · I/O '+s.args.io,['Demo plant status','Demo fan feedback','Demo contact 3','Demo contact 4'][s.args.io-1]]);
    }
    return report(s,'Device label',['LOOP '+loop+' · DEVICE '+d.address,d.name,d.kind+' · ZONE '+d.zone]);
  }
  case 'zone-entry':{const n=getNumber(s,1,128),z=zones.find(z=>z.number===n);return z?report(s,'Zone label',['ZONE '+z.number,z.name]):invalid(s);}
  case 'io-line':{const n=getNumber(s,1,4);return n==null?invalid(s):field(s,'io-device',{io:n});}
  case 'io-device':{const n=getNumber(s,1,200);return n==null?invalid(s):field(s,'io-loop',{device:n});}
  case 'local-entry':return report(s,'Local panel label',['NODE 1','FINDR TRAINING CENTRE','VIGPLUS-'+s.variant]);
  case 'info-authorised':return field(s,'loop-map');
  case 'loop-map':{
    const loop=getNumber(s,1,rowsFor(s));if(loop==null)return invalid(s);const rows=devices.filter(d=>d.loop===loop);
    return move(s,'map-report',{reportTitle:'Loop Map · Loop '+loop,report:rows,index:0});
  }
  case 'setup':return move(s,'setup-auth');
  case 'setup-user':return label==='SetClock'?move(s,'clock',{clockDraft:[...s.clock],clockIndex:0}):move(s,'setup-more');
  case 'setup-more':if(label==='<etc>')return move(s,'setup-user');return active(s).some(e=>e.kind==='DISABLEMENT')?note(s,'Save unavailable in this sample while a disablement is present.'):move(s,'save-confirm');
  case 'clock':{
    if(label==='Enter')return validClock(s.clockDraft)?note({...home(s),clock:[...s.clockDraft]},'Fictional clock changed for this session. Save is separate.'):note(s,'Enter a valid calendar date before accepting.');
    if(label==='Next')return {...s,clockIndex:(s.clockIndex+1)%5};
    const ranges=[[0,23],[0,59],[1,31],[1,12],[2000,2099]],p=s.clockIndex,[min,max]=ranges[p],c=[...s.clockDraft];
    const x=c[p]+(label==='Advance'?1:-1);c[p]=x>max?min:x<min?max:x;return {...s,clockDraft:c,note:''};
  }
  case 'save-confirm':return active(s).some(e=>e.kind==='DISABLEMENT')?note(s,'Example save unavailable while a disablement is present.'):note({...home(s),savedClock:[...s.clock]},'Fictional clock saved locally. No panel memory is accessed.');
  case 'test-eng':return label==='Disp Test'?move(s,'display-test'):move(s,'test-auth');
  case 'eng-first':return label==='<etc>'?move(s,'eng-more'):note(s,'Not reproduced: this release includes the documented fictional zone-test path only.');
  case 'eng-more':return label==='<etc>'?move(s,'eng-first'):label==='Test'?move(s,'eng-tests'):note(s,'Configuration operations are reference-only.');
  case 'eng-tests':return label==='Test'?move(s,'test-mode'):note(s,'This engineering branch is not reproduced.');
  case 'test-mode':return field(s,'test-zone',{on:label==='On'});
  case 'test-zone':{
    if(label==='Params')return note(s,'Enter one fictional commissioned zone 1, 2 or 3. Range and configuration editor are not simulated.');
    if(label==='Cancel')return {...s,field:'',note:''};
    const n=getNumber(s,1,128);if(!zones.some(z=>z.number===n))return invalid(s);
    const on=s.args.on;
    return note(move(s,'test-mode',{onTest:on?[...new Set([...s.onTest,n])]:s.onTest.filter(z=>z!==n),tested:s.tested.filter(z=>z!==n)}),
      'Fictional Zone '+n+(on?' in test. Trigger the demo fixture below.':' test ended.'));
  }
  default:return s;
 }
}

const allLamps=['Fault','Power Fault','System Fault','Delay','Test','Disablement','Fire','Verify','Sounder','Routing active','Routing fault','Power'];
const fireZones=s=>[...new Set(active(s).filter(e=>e.kind==='FIRE').map(e=>e.device.zone))];
function view(s){
 const available=soft[s.screen]||[];
 let title='',lines=[];
 const a=active(s);
 switch(s.screen){
  case 'home':{
   if(s.scenario==='fire'){
    const current=events.fire[s.fireIndex],first=events.fire[0];
    title='Fire events';lines=['1st FIRE: '+first.device.name+' · Zone '+first.device.zone,'First fire '+first.time,...(s.fireIndex?[String(s.fireIndex+1)+' FIRE: '+current.device.name+' · Zone '+current.device.zone,'Time '+current.time]:['Next / Previous scroll later events'])];
   }else if(a.length){title='Active conditions';lines=a.map(e=>e.kind+': '+e.device.name+' · L'+e.device.loop+' A'+e.device.address);}
   else{title='Panel Healthy';lines=['Vigilon Fire System','FINDR fictional site','VIGPLUS-'+s.variant,clockText(s.clock)];}
   if(s.onTest.length)lines.push('Test zones: '+s.onTest.join(', '));break;
  }
  case 'root':title='Main menu';lines=['VIGPLUS-'+s.variant+' · Local node 1','Choose a menu using F1–F4.'];break;
  case 'control':title='Control';lines=['Reference only','Protection-changing operations not simulated.'];break;
  case 'info':case 'info-more':title='Info';lines=['Display · Local panel','Printer not fitted in this example.'];break;
  case 'active-entry':title='Active events';lines=['Local node 1 · All current events'];break;
  case 'active-report':case 'history-report':{
   title=s.screen==='active-report'?'Active events':'Historic events';
   lines=s.report.length?[(s.index+1)+' of '+s.report.length,...formatEvent(s.report[s.index])]:['No matching active events.'];break;
  }
  case 'label':case 'label-more':title='Label';lines=['Read the fictional directory.'];break;
  case 'local-entry':title='Local panel label';lines=['Press F2 Enter to view.'];break;
  case 'report':title=s.reportTitle;lines=s.report;break;
  case 'map-report':title=s.reportTitle;lines=s.report.length?[(s.index+1)+' of '+s.report.length,'Address '+s.report[s.index].address+' · '+s.report[s.index].kind,s.report[s.index].name,'ZONE '+s.report[s.index].zone]:['No points fitted in this fictional loop.'];break;
  case 'info-auth':case 'setup-auth':case 'test-auth':title='FINDR practice access';lines=['This is not a real code entry.','Physical ENTER confirms the selected practice role.'];break;
  case 'info-authorised':title='Info · Customer access';lines=['Only the documented Loop Map is available.'];break;
  case 'setup':case 'setup-user':case 'setup-more':title='Set Up';lines=['Fictional clock practice only.'];break;
  case 'save-confirm':title='Save';lines=['Fictional local clock','F2 Enter saves the demo value.'];break;
  case 'clock':title='Set Clock';lines=[clockText(s.clockDraft),'Selected: '+['Hour','Minute','Date','Month','Year'][s.clockIndex]];break;
  case 'test-eng':title='Test/Eng';lines=['Visual display check or practice access.'];break;
  case 'display-test':title='Display test';lines=['Visual test running; LCD blank.'];break;
  case 'test-customer':title='Test/Eng · Customer';lines=['Password editing is reference only.'];break;
  case 'eng-first':case 'eng-more':title='Test/Eng · Engineer';lines=['Bounded Plus training example.','Other commissioning branches are reference-only.'];break;
  case 'eng-tests':title='Test';lines=['F4 Test opens the fictional zone test.'];break;
  case 'test-mode':title='Zone Test';lines=['Active: '+(s.onTest.join(', ')||'none'),'Choose Off or On.'];break;
  default:{
   const labels={'history-entry':'Historic events','history-node':'Historic node','active-card':'Active on card','active-node':'Active on node','device-entry':'Device label','device-loop':'Device loop','zone-entry':'Zone label','io-line':'I/O line','io-device':'I/O device','io-loop':'I/O loop','loop-map':'Loop Map','test-zone':'Zone Test '+(s.args.on?'On':'Off')};
   title=labels[s.screen]||'FINDR practice';lines=[(s.screen==='test-zone'?'Zone':s.screen.includes('loop')?'Loop':s.screen.includes('node')?'Node':s.screen.includes('card')?'Card':s.screen.includes('history')?'Event':s.screen==='io-line'?'I/O line':s.screen==='zone-entry'?'Zone':'Device')+': '+(s.field||'_'),'Use the number keys.'];break;
  }
 }
 const lit=s.screen==='display-test'?allLamps:['Power',...(a.some(e=>e.kind==='FIRE')?['Fire']:[]),...(a.some(e=>e.kind==='FAULT')?['Fault']:[]),...(a.some(e=>e.kind==='DISABLEMENT')?['Disablement']:[]),...(s.onTest.length?['Test']:[])];
 return {title,lines,softKeys:available,fireZones:s.screen==='display-test'?Array.from({length:32},(_,i)=>i+1):fireZones(s),
   indicators:allLamps.map(label=>({label,active:lit.includes(label),color:label==='Power'?'green':['Fire','Routing active'].includes(label)?'red':'amber'})),
   note:s.note||(s.screen==='home'?'Fictional panel; open the front door to explore menus.':'Offline training only. MENU ON/OFF closes the menu.'),displayTest:s.screen==='display-test'};
}
export const trainer={
 id:'gent-vigilon-plus',menuMapId:'gent-vigilon-plus',title:'Gent Vigilon Plus · VIGPLUS-24/72',category:'Fire',packId:'gent-fire',image:'gent-vigilon-plus.webp',
 scope:'Modern black 4/6-loop Vigilon Plus with open/closed door, four soft keys and independent fictional site. Operator reports, labels, map, clock and a bounded engineering zone test. Not full firmware parity.',
 roles:roleList,source:{title:'Honeywell 4188-1098 issue 3 (03-19)',url:manual},sources:[{title:'Honeywell Vigilon Plus Basic Commissioning Training (archive)',url:training}],controls:[],
 initialState,press,view,reset:s=>press(s,'demo-reset'),
 savedPractice:{key:'findr-vigilon-plus-clock-v1',snapshot:s=>({clock:s.savedClock}),restore:raw=>{const c=validClock(raw?.clock)?raw.clock:baseClock;return {...initialState(),clock:[...c],savedClock:[...c]};}},
 workflows:[
  {mapNode:'fire-status',label:'Scroll fictional fires with the outer door closed',pdfPage:15,description:'Load sample fire events. Previous and Next browse later events while the first stays visible.'},
  {mapNode:'active-report',label:'View active events on the local panel',pdfPage:23,description:'Open the customer practice door and Info. Browse the preloaded current events independently from history.'},
  {mapNode:'history-report',label:'Browse historic events by number',pdfPage:22,description:'Enter a known fictional event number; record 1 is newest.'},
  {mapNode:'device-label',label:'Compare device and zone labels',pdfPage:29,description:'Find a fictional loop/address in the directory and read the associated name.'},
  {mapNode:'io-label',label:'Read an interface line label',pdfPage:30,description:'Identify the line, device and loop in the sample.'},
  {mapNode:'plus-loop-map-report',label:'Read the fictional loop map',pdfPage:31,description:'The local fixture has two installed loops; other loops are not fitted.'},
  {mapNode:'clock',label:'Set and save the fictional clock',pdfPage:24,description:'Advance and retard the selected field; confirm and use the separate sample Save.'},
  {mapNode:'display-test',label:'Run a four-second visual display test',pdfPage:21,description:'This example tests the screen/lamps, not the system buzzer.'},
  {mapNode:'test-zone-on',label:'Practise an isolated engineering zone test',pdfPage:103,sourceUrl:training+'#page=103',description:'The Plus training deck corroborates Test/Eng → Test → Test → On/Off. Soft-key positions cross-referenced against the generic V4 map; not physically verified.'}
 ]
};

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderVigilonPlus(content,requestedReport=''){
 let s=trainer.initialState(),timer;
 try{s=trainer.savedPractice.restore(JSON.parse(localStorage.getItem(trainer.savedPractice.key)||'null'));}catch{}
 if(requestedReport){const r=openReport(trainer,s,requestedReport);if(r)s=r;}
 const key=(id,text,label=text,extra='')=>'<button type="button" data-plus-key="'+esc(id)+'" aria-label="'+esc(label)+'" '+extra+'>'+esc(text)+'</button>';
 const inactive=text=>'<span class="vp-inert" title="Reference only">'+esc(text)+'</span>';
 const lamps=(names)=>names.map(name=>'<div class="vp-lamp" data-plus-lamp="'+esc(name)+'"><i></i><span>'+esc(name)+'</span></div>').join('');
 const zoneBank=()=>'<div class="vp-zone-strip" aria-label="Zone indicators">'+Array.from({length:32},(_,i)=>'<span data-plus-zone="'+(i+1)+'">'+(i+1)+'</span>').join('')+'</div>';
 const display=()=>'<div class="vp-display" role="status" aria-live="polite" aria-atomic="true"><strong data-plus-title></strong><div data-plus-lines></div><div class="vp-soft-labels" data-plus-soft></div></div>';
 const left=['Fault','Power Fault','System Fault','Delay','Test','Disablement'];
 const right=['Fire','Verify','Sounder','Routing active','Routing fault','Power'];
 content.innerHTML='<div class="vigplus-shell">'+
  '<div class="nav"><a class="button" href="../#emulator">← All emulators</a><a class="button" href="../#gent">Classic Vigilon</a><a class="button" href="../#menus/gent-vigilon-plus">Plus menu map</a></div>'+
  '<p class="eyebrow">FINDR / OFFLINE TRAINING</p><h1>Gent Vigilon Plus</h1><p class="intro">Modern black VIGPLUS-24 / VIGPLUS-72 cabinet. Independent fictional panel, based on Honeywell 4188-1098 issue 3. No real equipment or passwords.</p>'+
  '<div class="vp-pickers"><label>Cabinet <select data-plus-model><option value="24">VIGPLUS-24 · up to 4 loops</option><option value="72">VIGPLUS-72 · up to 6 loops</option></select></label>'+
  '<label>Practice access <select data-plus-role>'+roleList.map(r=>'<option value="'+r.id+'">'+esc(r.label)+'</option>').join('')+'</select></label></div>'+
  '<div class="vp-cabinet vp-outer" data-plus-outer aria-label="Vigilon Plus closed front door"><div class="vp-outer-bezel">'+zoneBank()+'<div class="vp-outer-status"><div>'+lamps(left)+'</div>'+display()+'<div>'+lamps(right)+'</div></div><div class="vp-outer-scroll">'+key('previous','‹','Previous fire event')+key('next','›','Next fire event')+'</div></div><div class="vp-cabinet-lock">'+key('demo-door','◉','Open simulated front door')+'</div><div class="vp-outer-brand">Honeywell<br><b>GENT</b> <small>Vigilon Plus</small></div></div>'+
  '<div class="vp-cabinet vp-inner" data-plus-inner aria-label="Vigilon Plus open front door"><div class="vp-inner-top">'+zoneBank()+'<div class="vp-indicator-deck"><div>'+lamps(left)+'</div>'+display()+'<div>'+lamps(right)+'</div></div><div class="vp-inner-scroll">'+key('previous','Previous','Previous fire event')+key('next','Next','Next fire event')+'</div></div>'+
  '<div class="vp-control-band"><div class="vp-function">'+key('menu','☰ Menu','Menu On/Off')+['f1','f2','f3','f4'].map(k=>key(k,k.toUpperCase())).join('')+'</div>'+
  '<div class="vp-operation">'+['Sound Alarms','Verify','Silence Alarms','Reset','Cancel Buzzer'].map(inactive).join('')+'<div class="vp-user-buttons">'+['U1','U2','U3','U4'].map(inactive).join('')+'</div></div></div>'+
  '<div class="vp-keyboard"><div class="vp-qwerty">'+
  '<div>'+Array.from({length:10},(_,i)=>{const n=(i+1)%10;return key('digit-'+n,String(n));}).join('')+key('delete','Del','Delete digit')+'</div>'+
  '<div>'+Array.from('QWERTYUIOP',inactive).join('')+inactive('←')+'</div>'+
  '<div>'+Array.from('ASDFGHJKL',inactive).join('')+inactive('+')+inactive('Insert')+'</div>'+
  '<div>'+inactive('Shift')+Array.from('ZXCVBNM',inactive).join('')+inactive('.')+inactive(':')+inactive('Space')+'</div></div>'+
  '<div class="vp-fire-keys"><small>FIRE</small>'+key('previous','↑','Previous fire event')+key('enter','Enter','Physical Enter')+key('next','↓','Next fire event')+'</div></div>'+
  '<div class="vp-bottom"><span>Honeywell GENT · VIGILON PLUS</span>'+key('demo-door','Close door','Close simulated front door')+'</div></div>'+
  '<p class="vp-note" role="status" data-plus-note></p><section class="scope vp-scenarios"><h2>FINDR practice site</h2><p>Two fitted fictional loops · zones 1–3. Choose an event sample or test an already selected fictional zone.</p>'+
  '<div class="actions">'+key('demo-scenario:healthy','Healthy')+key('demo-scenario:fire','Multiple fires')+key('demo-scenario:fault','Lost device')+key('demo-scenario:mixed','Fault + disablement')+'</div><p data-plus-test></p><div class="actions" data-plus-strikes>'+[1,2,3].map(z=>key('demo-strike:'+z,'Trigger demo zone '+z)).join('')+key('demo-reset','Reset demo')+'</div></section>'+
  '<section class="scope"><h2>Practise documented menus</h2><p>Choose Customer practice for Info, clock and display test. Choose Engineering practice for the bounded zone-test walkthrough. Unverified engineering branches remain references.</p><ul>'+trainer.workflows.map(w=>'<li><strong>'+esc(w.label)+'</strong><p>'+esc(w.description)+'</p><a href="#build/gent-vigilon-plus/menu/'+w.mapNode+'">Open practice →</a> · <a href="'+esc(w.sourceUrl||manual+'#page='+w.pdfPage)+'" target="_blank" rel="noopener noreferrer">Source p. '+w.pdfPage+'</a></li>').join('')+'</ul><p>Independent training representation; no manufacturer endorsement or physical-panel validation.</p></section></div>';
 const root=content.querySelector('.vigplus-shell');
 const safeSave=()=>{try{const payload=JSON.stringify(trainer.savedPractice.snapshot(s));if(localStorage.getItem(trainer.savedPractice.key)!==payload)localStorage.setItem(trainer.savedPractice.key,payload);}catch{}};
 const canKey=(id,v)=>{
  if(id.startsWith('demo-strike:'))return s.role==='al3'&&s.onTest.includes(Number(id.slice(12)))&&!s.tested.includes(Number(id.slice(12)));
  if(id.startsWith('demo-scenario:')||id==='demo-reset')return !s.onTest.length;
  if(['previous','next'].includes(id))return s.screen==='home'&&s.scenario==='fire';
  if(/^f[1-4]$/.test(id))return s.role!=='al1'&&Boolean(v.softKeys[Number(id.slice(-1))-1]);
  if(id==='enter')return ['info-auth','setup-auth','test-auth'].includes(s.screen);
  if(id.startsWith('digit-')||id==='delete')return Object.hasOwn(fields,s.screen);
  return true;
 };
 function paint(){
  if(!root.isConnected)return;
  const v=view(s);
  root.querySelector('[data-plus-outer]').hidden=s.role!=='al1';
  root.querySelector('[data-plus-inner]').hidden=s.role==='al1';
  root.querySelector('[data-plus-role]').value=s.role;root.querySelector('[data-plus-model]').value=s.variant;
  root.querySelector('[data-plus-model]').disabled=s.onTest.length>0;
  for(const el of root.querySelectorAll('[data-plus-title]'))el.textContent=v.displayTest?'':v.title;
  for(const el of root.querySelectorAll('[data-plus-lines]'))el.innerHTML=v.displayTest?'':v.lines.map(x=>'<p>'+esc(x)+'</p>').join('');
  for(const el of root.querySelectorAll('[data-plus-soft]'))el.innerHTML=s.role==='al1'||v.displayTest?'':Array.from({length:4},(_,i)=>'<span>'+esc(v.softKeys[i]||'')+'</span>').join('');
  for(const el of root.querySelectorAll('[data-plus-lamp]')){const lamp=v.indicators.find(x=>x.label===el.dataset.plusLamp);el.dataset.active=String(lamp.active);el.dataset.color=lamp.color;el.setAttribute('aria-label',lamp.label+': '+(lamp.active?'on':'off'));}
  for(const el of root.querySelectorAll('[data-plus-zone]'))el.dataset.active=String(v.fireZones.includes(Number(el.dataset.plusZone)));
  for(const el of root.querySelectorAll('[data-plus-key]')){el.disabled=!canKey(el.dataset.plusKey,v);if(el.dataset.plusKey.startsWith('demo-scenario:'))el.setAttribute('aria-pressed',String(el.dataset.plusKey.slice(14)===s.scenario));}
  root.querySelector('[data-plus-note]').textContent=v.note;
  root.querySelector('[data-plus-test]').textContent='Zones in test: '+(s.onTest.join(', ')||'none')+' · tested: '+(s.tested.join(', ')||'none');
  root.querySelectorAll('[data-plus-strikes] [data-plus-key^="demo-strike:"]').forEach(el=>{el.hidden=!s.onTest.length;});
  safeSave();
 }
 function act(k){
  const needsTimer=s.screen!=='display-test';s=press(s,k);paint();
  if(needsTimer&&s.screen==='display-test'){clearTimeout(timer);timer=setTimeout(()=>{if(root.isConnected&&s.screen==='display-test'){s=press(s,'display-finish');paint();}},4000);}
 }
 root.addEventListener('click',e=>{const el=e.target.closest('[data-plus-key]');if(el&&!el.disabled)act(el.dataset.plusKey);});
 root.querySelector('[data-plus-role]').addEventListener('change',e=>act('practice-role:'+e.target.value));
 root.querySelector('[data-plus-model]').addEventListener('change',e=>act('demo-model-'+e.target.value));
 root.addEventListener('keydown',e=>{if(!e.target.closest('.vp-cabinet')||e.target.tagName==='SELECT')return;const k=/^F[1-4]$/.test(e.key)?e.key.toLowerCase():/^\d$/.test(e.key)?'digit-'+e.key:{Escape:'menu',Backspace:'delete',ArrowUp:'previous',ArrowDown:'next'}[e.key];if(k&&canKey(k,view(s))){e.preventDefault();act(k);}});
 paint();
 if(s.screen==='display-test')timer=setTimeout(()=>{if(root.isConnected&&s.screen==='display-test'){s=press(s,'display-finish');paint();}},4000);
}
