import {buildingReplay} from '../building-replay.mjs';
import {directory,register} from "../practice-labels.mjs";
import {mountPanelGuides,guideDock} from './panel-guides.mjs?findr_release=0.47.87';
import {practiceAccessChoices,newPracticeAccess,practiceAccessKey,practiceAccessScreen} from '../practice-access.mjs';
// Independent Vigilon Plus operator trainer. All records are invented; no hardware API.
// Honeywell 4188-1098 issue 3_03-19, pp.7–11,15,18–26,29–31; Plus training slide 103.
import {openReport} from '../main-menu-paths.mjs';
const manual='https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/repair-and-maintenance-guides/gent-112425/hon-ba-fire-4188-1098-issue-3-03-19-vigplus-comp-op.pdf?download=false';
const training='https://docs.facpmanuals.com/manuals/Honeywell_Gent/vigilon_plus_basic_commissioning_training-2017.pdf';
const roleList=[{id:'al1',label:'Level 1 · Outer door closed'},{id:'al2',label:'Level 2 · Customer practice'},{id:'al3',label:'Level 3 · Engineering & commissioning practice'}];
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
 // Academy case. Plus 4188-1098 p.17: interface input OC/SC. Address, line and time are invented.
 inputFault:[{kind:'FAULT',card:2,device:devices[4],time:'10:24:06',message:'Interface input 2 · OC / SC'}],
 disabled:[{kind:'DISABLEMENT',card:1,device:devices[1],time:'10:31:18',message:'Preloaded disabled status'}],
};
const sampleEvents=s=>s.scenario==='fire'?events.fire:s.scenario==='fault'?events.fault:s.scenario==='input-fault'?[...events.inputFault,...events.disabled]:s.scenario==='mixed'?[...events.fault,...events.disabled]:s.scenario==='service'?[...(s.masterOff?[{kind:'DISABLEMENT',card:0,time:'Demo',message:'Fictional master output selection',service:true}]:[]),...s.sectorOff.map(x=>({kind:'DISABLEMENT',card:Number(x.split(':')[0]),time:'Demo',message:'Fictional sector '+x,service:true})),...Object.entries(s.loops).filter(([,x])=>x!=='complete').map(([n,x])=>({kind:'SERVICE',card:Number(n),time:'Demo',message:'Fictional loop '+n+' '+x,service:true}))]:[];
// A restored customer condition leaves Active but remains in Historic. Sample
// incidents and the separate service exercise are independent of these records.
const active=s=>[...sampleEvents(s),...s.disabled];
const historical=s=>[...sampleEvents(s)].reverse().concat(s.controlLog,[
 {kind:'RESTORATION',card:2,device:devices[3],time:'09:08:00',message:'Earlier condition cleared'},
 {kind:'FAULT',card:2,device:devices[3],time:'09:02:00',message:'Historical lost device'},
 {kind:'FIRE',card:1,device:devices[0],time:'08:45:00',message:'Historical fire sample'},
]);
const ioNames=['Demo plant status','Demo fan feedback','Demo contact 3','Demo contact 4'];
const baselineLabels=Object.fromEntries([...devices.map(d=>['device:'+d.loop+':'+d.address,d.name]),...zones.map(z=>['zone:'+z.number,z.name]),...ioNames.map((v,i)=>['io:2:21:'+(i+1),v]),['local','FINDR TRAINING CENTRE'],['custom','']]);
const labelCap=k=>k==='local'||k==='custom'?40:k==='device:1:1'?28:32;
const labelValue=(s,k)=>s.labels[k]??baselineLabels[k]??'';
const currentName=(s,d)=>labelValue(s,'device:'+d.loop+':'+d.address);
export function plusDirectory(s){
 return directory('gent-vigilon-plus',devices.map(d=>({
   id:'device:'+d.loop+':'+d.address,loop:d.loop,address:d.address,zone:d.zone,
   type:d.kind==='MCP'?'Manual call point':d.kind==='I/O'?'Interface':/heat/i.test(d.name)?'Heat detector':'Optical detector',
   floor:d.zone===3?'First floor':'Ground floor',room:d.name.split(' ')[0],
   label:currentName(s,d),limit:labelCap('device:'+d.loop+':'+d.address)
  })),{title:labelValue(s,'local')+' · VIGPLUS-'+s.variant,limit:32,
  zones:zones.map(z=>({id:z.number,label:labelValue(s,'zone:'+z.number)})),
  note:'Use Modify Label on the panel. Enter previews changes in this session. Save retains them on this device.'});
}
const normalLabels=raw=>Object.fromEntries(Object.entries(raw&&typeof raw==='object'?raw:{}).filter(([k,v])=>Object.hasOwn(baselineLabels,k)&&typeof v==='string'&&v.length<=labelCap(k)&&/^[a-z0-9 .:+-]*$/i.test(v)));
const editLabel=(s,k)=>move(s,'label-edit',{labelKey:k,labelDraft:labelValue(s,k),labelCursor:0});
const baseClock=[15,45,26,12,2026];
const bounded=(n,max)=>Math.max(0,Math.min(n,Math.max(0,max)));
const pad=n=>String(n).padStart(2,'0');
const clockText=c=>pad(c[0])+':'+pad(c[1])+' '+pad(c[2])+'/'+pad(c[3])+'/'+c[4];
const validClock=c=>Array.isArray(c)&&c.length===5&&c.every(Number.isInteger)&&c[0]>=0&&c[0]<24&&c[1]>=0&&c[1]<60&&c[2]>=1&&c[2]<=31&&c[3]>=1&&c[3]<=12&&c[4]>=2000&&c[4]<=2099&&new Date(Date.UTC(c[4],c[3]-1,c[2])).getUTCDate()===c[2];
const rowsFor=s=>s.variant==='72'?6:4;
const initialState=(role='al1')=>({role,variant:'24',screen:'home',scenario:'healthy',fireIndex:0,field:'',args:{},report:[],index:0,clock:[...baseClock],savedClock:[...baseClock],labels:{},savedLabels:{},disabled:[],controlLog:[],onTest:[],tested:[],approved:false,masterOff:false,sectorOff:[],loops:{1:'complete',2:'complete'},response:'none',verified:false,note:''});
const move=(s,screen,patch={})=>({...s,screen,note:'',field:'',...patch});
const home=s=>move(s,'home',{args:{},report:[],index:0,clockDraft:null,labelKey:null,labelDraft:null,labelCursor:0});
const field=(s,screen,args={})=>move(s,screen,{args:{...s.args,...args}});
const note=(s,msg)=>({...s,note:msg});
const values={'input-fault':'input-fault',healthy:'healthy',fire:'fire',fault:'fault',mixed:'mixed',service:'service'};
const busy=s=>s.onTest.length||s.masterOff||s.sectorOff.length||Object.values(s.loops).some(x=>x!=='complete')||s.response==='active';

const pending=s=>busy(s)||s.disabled.length;
const customerReady=s=>s.scenario==='healthy'&&!s.entry?.locked&&['al2','al3'].includes(s.role);
const controlReady=s=>customerReady(s)||serviceReady(s);
const controlHint=s=>s.scenario==='service'?'Choose Engineering practice and acknowledge the fictional service scope first.':'Choose the Healthy practice site to change sensing or zones.';

// Both front ends keep the keypad draft in memory. Only a confirmed practice
// role goes into panel state, saved practice or the academy assessment trace.
export const plusAccess={
 choices:practiceAccessChoices(roleList).filter(r=>r.id!=='al1'),
 keyboard:key=>/^\d$/.test(key)?'digit-'+key:({Backspace:'delete',Escape:'menu',Enter:'enter'})[key],
 open(s,key){
  if(busy(s))return null;
  if(key==='demo-door'&&s.role==='al1'||this.choices.some(r=>key==='practice-role:'+r.id&&s.role!==r.id))return newPracticeAccess();
  return null;
 },
 press(gate,key){
  if(key==='menu'||key==='demo-door')return {gate:null,role:null};
  const input=key.startsWith('digit-')?key.slice(-1):key==='delete'?'backspace':key;
  const result=practiceAccessKey(gate,this.choices,input);
  return result.role?{gate:null,role:result.role}:result;
 },
 // An open door reveals the keypad before any role has been granted.
 preview:(s,gate)=>({...s,role:'al2',entry:gate})
};
const serviceReady=s=>s.scenario==='service'&&s.approved&&s.role==='al3';
const clear=s=>!pending(s);
const eventRows=(s,kind)=>kind==='history'?historical(s):
 active(s).filter(e=>(s.args.card==null||e.card===s.args.card)&&(s.args.node==null||s.args.node===1));
function controlDetails(s,e){
 return [e.message,e.device?currentName(s,e.device):labelValue(s,'zone:'+e.zone),
   e.device?'ZONE '+e.zone+' · LOOP '+e.card+' · DEVICE '+e.device.address:'ZONE '+e.zone+' · CARD '+e.card];
}
const formatEvent=(s,e)=>e.target?[e.kind+'  '+e.time,...controlDetails(s,e)]:e.service?[e.kind,e.message,'Training status, not a real panel event code']:[e.kind+'  '+e.time,currentName(s,e.device),'ZONE '+e.device.zone+' · LOOP '+e.device.loop+' · DEVICE '+e.device.address,labelValue(s,'zone:'+e.device.zone),e.message||'Fictional current event'];
const report=(s,title,lines,from='info')=>move(s,'report',{reportTitle:title,report:lines,index:0,from,args:{}});
const eventReport=(s,kind,start=0)=>{const rows=eventRows(s,kind);return move(s,kind==='history'?'history-report':'active-report',{report:rows,index:bounded(start,rows.length-1)});};
const invalid=s=>note(s,'That number is not in the fictional fixture. Edit or cancel the entry.');
const getNumber=(s,min,max)=>/^\d+$/.test(s.field)&&Number(s.field)>=min&&Number(s.field)<=max?Number(s.field):null;
// 4188-1098 pp.18–19, 23, 25–26. Store the two disablement types
// independently, even when a sensor is part of a disabled zone. No ranges.
function confirmCustomer(s,zone,device=null){
 if(!customerReady(s))return note(s,controlHint(s));
 if(s.onTest.includes(zone))return note(s,'Finish the fictional test in this zone first.');
 const target=device?'device:'+device.loop+':'+device.address:'zone:'+zone;
 const name=device?'Device '+device.address+' on loop '+device.loop:'Zone '+zone;
 const {enable}=s.args,action=enable?'enabled':'disabled';
 const exists=s.disabled.some(e=>e.target===target);
 if(enable!==exists){
  const zoneOff=device&&enable&&s.disabled.some(e=>e.zone===zone&&!e.device);
  return note(s,zoneOff?'No individual disablement. Zone '+zone+' remains disabled.':name+' already '+action+'.');
 }
 // In this fixture each zone's detectors share a single loop card.
 const card=device?.loop??devices.find(d=>d.zone===zone&&d.kind==='SENSOR').loop;
 const event={target,zone,device,card,time:clockText(s.clock).slice(0,5),
  kind:enable?'RESTORATION':'DISABLEMENT',message:name+' '+action};
 const disabled=enable?s.disabled.filter(e=>e.target!==target):[...s.disabled,event];
 const remaining=enable&&disabled.some(e=>e.zone===zone);
 return note(move(s,'control-menu',{disabled,controlLog:[event,...s.controlLog].slice(0,255),args:{},index:0}),
   event.message+'.'+(remaining?' Another disablement remains in this zone.':''));
}
const fields={
 'history-entry':[1,255], 'history-node':[1,255],'active-card':[0,14],'active-node':[1,255],
 'device-entry':[1,200],'device-loop':[1,6],'zone-entry':[1,128],'io-line':[1,4],'io-device':[1,200],'io-loop':[1,6],'loop-map':[1,6],
 'edit-device':[1,200],'edit-device-loop':[1,6],'edit-io-line':[1,4],'edit-io-device':[1,200],'edit-io-loop':[1,6],'edit-zone':[1,128],
 'control-zone':[1,128], 'control-device':[1,200], 'control-loop':[1,6],
 'test-zone':[1,128], 'sector-entry':[1,32], 'sector-loop':[1,2], 'loop-stop':[1,2], 'loop-allocate':[1,2],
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
 'setup-more':['Modify','','Save','<etc>'],'modify':['Label','','','Quit'],'edit-label':['','IO Line','Device','<etc>'],'edit-label-more':['Zone','Local','Custom','<etc>'], 'edit-device':['','Loop','','Quit'],'edit-device-loop':['','Enter','','Quit'],'edit-io-line':['','','Device','Quit'],'edit-io-device':['','Loop','','Quit'],'edit-io-loop':['','Enter','','Quit'],'edit-zone':['','Enter','','Quit'],'edit-local':['','Enter','','Quit'],'edit-custom':['','Enter','','Quit'],'label-edit':['','','','Quit'],'save-confirm':['','Enter','','Quit'],
 clock:['Next','Retard','Advance','Enter'],
 'test-eng':['Disp Test','','','UserCode'],'test-auth':['','','','Quit'],
 'test-customer':['','','','Quit'],'eng-first':['Loop','Card','Network','<etc>'],'eng-more':['Config','Test','','<etc>'],
 'eng-tests':['FreeBlok','PSU','Datalog','Test'],'test-mode':['Off','On','','Quit'],'test-zone':['Params','Enter','Cancel','Quit'],
 control:['','','','UserCode'], 'control-auth':['','','','Quit'],
 'control-menu':['Enable','Disable','','Quit'], 'control-page1':['Sensing','IO Line','Sounders','<etc>'],
 'control-page2':['Sector','Zone','Group','<etc>'], 'control-page3':['Build','MAlarm','MSector','<etc>'],
 'control-zone':['','Enter','','Quit'], 'control-device':['','Loop','','Quit'], 'control-loop':['','Enter','','Quit'],
 'master-confirm':['','Enter','','Quit'], 'sector-entry':['','Loop','','Quit'], 'sector-loop':['','Enter','','Quit'],
 'eng-loop':['Allocate','Stop','FindDev','Quit'], 'loop-stop':['','Enter','','Quit'], 'loop-allocate':['','Enter','','Quit'],
};
function press(s,k){
 if(k==='demo-authorise-service')return s.scenario==='service'&&s.role==='al3'?note({...s,approved:true,verified:false},'Fictional exercise acknowledged; not authority to isolate a live site.'):s;
 if(k==='demo-isolation-input')return serviceReady(s)&&s.masterOff&&s.sectorOff.includes('2:5')&&s.loops[2]==='complete'&&s.response!=='active'?note({...s,response:'active',verified:false},'Fictional input recorded. Only the selected simulated outputs are isolated; other outputs are not established.'):s;
 if(k==='demo-clear-input')return serviceReady(s)&&s.response==='active'?note({...s,response:'cleared'},'Fictional input cleared; restore selected outputs separately.'):s;
 if(k.startsWith('demo-loop-started:')||k.startsWith('demo-loop-complete:')){
  const n=Number(k.split(':')[1]),start=k.startsWith('demo-loop-started:');
  if(!serviceReady(s)||s.loops[n]!==(start?'starting':'started'))return s;
  return note({...s,loops:{...s.loops,[n]:start?'started':'complete'},verified:false},start?'Loop Started · allocation not complete.':'Loop Complete · sector isolation status has not changed.');
 }
 if(k==='demo-verify-normal')return serviceReady(s)&&clear(s)?note({...home(s),verified:true},'Fictional restoration checklist passed. Not evidence of real commissioning.'):note(s,'Resolve all outstanding test, isolation and loop conditions first.');
 if(k.startsWith('practice-role:')){
  const role=k.slice(14);if(!roleList.some(r=>r.id===role))return s;
  return {...home(s),role};
 }
 if(k==='demo-door')return {...home(s),role:s.role==='al1'?'al2':'al1'};
 if(k==='demo-model-24'||k==='demo-model-72'){
  if(pending(s))return note(s,'Restore all fictional conditions before changing cabinet variant.');
  return {...home(s),variant:k.endsWith('72')?'72':'24'};
 }
 if(k.startsWith('demo-scenario:')){
  const value=k.slice(14);if(!Object.hasOwn(values,value)||pending(s))return note(s,'Restore all fictional conditions first.');
  return {...home(s),scenario:value,fireIndex:0,approved:false,verified:false,response:'none'};
 }
 if(k.startsWith('demo-strike:')){
  const zone=Number(k.slice(12));if(!s.onTest.includes(zone)||s.tested.includes(zone)||s.role!=='al3')return s;
  return note({...s,tested:[...s.tested,zone]},'Fictional detector test recorded in zone '+zone+'. No fire or output action.');
 }
 if(k==='demo-reset'){
  if(pending(s))return note(s,'Restore all fictional conditions before resetting.');
  return {...initialState(s.role),variant:s.variant,clock:[...s.savedClock],savedClock:[...s.savedClock],labels:{...s.savedLabels},savedLabels:{...s.savedLabels}};
 }
 if(s.screen==='label-edit'&&s.role!=='al1'){
  if(k==='enter')return note({...home(s),labels:{...s.labels,[s.labelKey]:s.labelDraft}},'Fictional label accepted for this session. Use Save separately to retain it.');
  if(k==='label-clear')return {...s,labelDraft:'',labelCursor:0};
  if(k==='label-left')return {...s,labelCursor:Math.max(0,s.labelCursor-1)};
  if(k==='label-right')return {...s,labelCursor:Math.min(s.labelDraft.length,s.labelCursor+1)};
  if(k==='delete')return s.labelCursor>0?{...s,labelDraft:s.labelDraft.slice(0,s.labelCursor-1)+s.labelDraft.slice(s.labelCursor),labelCursor:s.labelCursor-1}:s;
  const c=k.startsWith('letter:')?k.slice(7):/^digit-[0-9]$/.test(k)?k.slice(-1):null;
  if(c!==null&&/^[A-Z0-9 .:+-]$/.test(c)){
   const cursor=s.labelCursor, text=s.labelDraft.slice(0,cursor)+c+s.labelDraft.slice(cursor+1);
   return text.length<=labelCap(s.labelKey)?{...s,labelDraft:text,labelCursor:cursor+1,note:''}:note(s,'Maximum fictional label length reached.');
  }
 }
 if(k==='display-finish')return s.screen==='display-test'?home(s):s;
 if(s.screen==='home'&&['previous','next'].includes(k)&&s.disabled.length)
  return {...s,index:bounded(s.index+(k==='next'?1:-1),s.disabled.length-1)};
 if(s.screen==='home'&&['previous','next'].includes(k)&&s.scenario==='fire')return {...s,fireIndex:bounded(s.fireIndex+(k==='next'?1:-1),events.fire.length-1)};
 if(s.role==='al1')return k==='menu'?note(s,'Open the simulated front door for Level 2 menus.'):s;
 if(k==='menu'||k==='esc')return s.screen==='home'?move(s,'root'):home(s);
 if(s.screen==='display-test')return s;
 if(Object.hasOwn(fields,s.screen)){
  if(/^digit-[0-9]$/.test(k))return {...s,field:(s.field+k.slice(-1)).slice(0,3),note:''};
  if(k==='delete')return {...s,field:s.field.slice(0,-1),note:''};
 }
 if(['info-auth','setup-auth','test-auth','control-auth'].includes(s.screen)&&k==='enter'){
  if(s.screen==='control-auth')return controlReady(s)?move(s,'control-menu'):note(s,controlHint(s));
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
      return report(s,'I/O line label',['LOOP '+loop+' · DEVICE '+d.address+' · I/O '+s.args.io,labelValue(s,'io:'+loop+':'+d.address+':'+s.args.io)]);
    }
    return report(s,'Device label',['LOOP '+loop+' · DEVICE '+d.address,labelValue(s,'device:'+loop+':'+d.address),d.kind+' · ZONE '+d.zone]);
  }
  case 'zone-entry':{const n=getNumber(s,1,128),z=zones.find(z=>z.number===n);return z?report(s,'Zone label',['ZONE '+z.number,labelValue(s,'zone:'+z.number)]):invalid(s);}
  case 'io-line':{const n=getNumber(s,1,4);return n==null?invalid(s):field(s,'io-device',{io:n});}
  case 'io-device':{const n=getNumber(s,1,200);return n==null?invalid(s):field(s,'io-loop',{device:n});}
  case 'local-entry':return report(s,'Local panel label',['NODE 1',labelValue(s,'local'),'VIGPLUS-'+s.variant]);
  case 'info-authorised':return field(s,'loop-map');
  case 'loop-map':{
    const loop=getNumber(s,1,rowsFor(s));if(loop==null)return invalid(s);const rows=devices.filter(d=>d.loop===loop).map(d=>({...d,name:labelValue(s,'device:'+d.loop+':'+d.address)}));
    return move(s,'map-report',{reportTitle:'Loop Map · Loop '+loop,report:rows,index:0});
  }
  case 'setup':return move(s,'setup-auth');
  case 'setup-user':return label==='SetClock'?move(s,'clock',{clockDraft:[...s.clock],clockIndex:0}):move(s,'setup-more');
  case 'setup-more':if(label==='<etc>')return move(s,'setup-user');if(label==='Modify')return move(s,'modify');return active(s).some(e=>e.kind==='DISABLEMENT')?note(s,'Save unavailable in this sample while a disablement is present.'):move(s,'save-confirm');
  case 'modify':return move(s,'edit-label');
  case 'edit-label':return label==='<etc>'?move(s,'edit-label-more'):field(s,label==='IO Line'?'edit-io-line':'edit-device');
  case 'edit-label-more':return label==='<etc>'?move(s,'edit-label'):field(s,{'Zone':'edit-zone','Local':'edit-local','Custom':'edit-custom'}[label]);
  case 'edit-device':case 'edit-io-device':{const n=getNumber(s,1,200);return n==null?invalid(s):field(s,s.screen==='edit-device'?'edit-device-loop':'edit-io-loop',{device:n});}
  case 'edit-device-loop':case 'edit-io-loop':{
   const l=getNumber(s,1,rowsFor(s)),d=devices.find(x=>x.loop===l&&x.address===s.args.device);
   if(!d)return invalid(s);if(s.screen==='edit-io-loop'&&d.kind!=='I/O')return note(s,'Only the fitted fictional interface can have an I/O label.');
   return editLabel(s,s.screen==='edit-device-loop'?'device:'+l+':'+d.address:'io:'+l+':'+d.address+':'+s.args.io);
  }
  case 'edit-io-line':{const n=getNumber(s,1,4);return n==null?invalid(s):field(s,'edit-io-device',{io:n});}
  case 'edit-zone':{const n=getNumber(s,1,128);return zones.some(z=>z.number===n)?editLabel(s,'zone:'+n):invalid(s);}
  case 'edit-local':return editLabel(s,'local');
  case 'edit-custom':return editLabel(s,'custom');
  case 'clock':{
    if(label==='Enter')return validClock(s.clockDraft)?note({...home(s),clock:[...s.clockDraft]},'Fictional clock changed for this session. Save is separate.'):note(s,'Enter a valid calendar date before accepting.');
    if(label==='Next')return {...s,clockIndex:(s.clockIndex+1)%5};
    const ranges=[[0,23],[0,59],[1,31],[1,12],[2000,2099]],p=s.clockIndex,[min,max]=ranges[p],c=[...s.clockDraft];
    const x=c[p]+(label==='Advance'?1:-1);c[p]=x>max?min:x<min?max:x;return {...s,clockDraft:c,note:''};
  }
  case 'save-confirm':return active(s).some(e=>e.kind==='DISABLEMENT')?note(s,'Example save unavailable while a disablement is present.'):note({...home(s),savedClock:[...s.clock],savedLabels:{...s.labels}},'Fictional clock and labels saved locally. No panel memory is accessed.');
  case 'test-eng':return label==='Disp Test'?move(s,'display-test'):move(s,'test-auth');
  case 'control':return move(s,'control-auth');
  case 'control-menu':return controlReady(s)?field(s,'control-page1',{enable:label==='Enable'}):note(s,controlHint(s));
  case 'control-page1':case 'control-page2':case 'control-page3':
   if(label==='<etc>')return move(s,s.screen==='control-page1'?'control-page2':s.screen==='control-page2'?'control-page3':'control-page1');
   if(label==='Sensing'||label==='Zone')return customerReady(s)?field(s,label==='Sensing'?'control-device':'control-zone'):note(s,'Choose the Healthy practice site for customer controls.');
   if(label==='Sector'||label==='MAlarm')return serviceReady(s)?field(s,label==='Sector'?'sector-entry':'master-confirm'):note(s,'Outputs require the acknowledged engineering bench.');
   return note(s,'Reference only. Choose Sensing or Zone for customer practice.');
  case 'control-zone':{
   const n=getNumber(s,1,128);
   return zones.some(z=>z.number===n)?confirmCustomer(s,n):invalid(s);
  }
  case 'control-device':{
   const n=getNumber(s,1,200);
   return n===null?invalid(s):field(s,'control-loop',{device:n});
  }
  case 'control-loop':{
   const loop=getNumber(s,1,rowsFor(s)),d=devices.find(x=>x.loop===loop&&x.address===s.args.device);
   if(!d)return invalid(s);
   if(d.kind==='I/O')return note(s,'Use a sensing device. This fictional point is an interface.');
   return confirmCustomer(s,d.zone,d);
  }
  case 'master-confirm':
   if(!serviceReady(s)||s.args.enable&&s.response==='active')return note(s,'Clear the fictional test input first.');
   return note(move(s,'control-menu',{masterOff:!s.args.enable,verified:false,args:{}}),'Fictional master output selection updated.');
  case 'sector-entry':{const n=getNumber(s,1,32);return n==null?invalid(s):field(s,'sector-loop',{sector:n});}
  case 'sector-loop':{
   const n=getNumber(s,1,2);if(n==null)return invalid(s);
   if(!serviceReady(s)||s.args.enable&&s.response==='active')return note(s,'Clear the fictional test input first.');
   const target=n+':'+s.args.sector;
   return note(move(s,'control-menu',{sectorOff:s.args.enable?s.sectorOff.filter(x=>x!==target):[...new Set([...s.sectorOff,target])],verified:false,args:{}}),'Fictional sector '+target+' selection updated.');
  }
  case 'eng-first':return label==='<etc>'?move(s,'eng-more'):label==='Loop'?move(s,'eng-loop'):note(s,'Other commissioning branches remain reference-only.');
  case 'eng-loop':return label==='Allocate'||label==='Stop'?field(s,label==='Stop'?'loop-stop':'loop-allocate'):note(s,'Device search is reference only.');
  case 'loop-stop':case 'loop-allocate':{
   const n=getNumber(s,1,2);if(n==null)return invalid(s);
   if(!serviceReady(s)||s.onTest.length||s.response==='active')return note(s,'Acknowledge the fictional scope and finish active tests first.');
   if(s.screen==='loop-stop'&&s.loops[n]!=='complete'||s.screen==='loop-allocate'&&s.loops[n]!=='stopped')return note(s,'That operation does not match the current fictional loop state.');
   return note(move(s,'eng-loop',{loops:{...s.loops,[n]:s.screen==='loop-stop'?'stopped':'starting'},verified:false,args:{}}),'Fictional loop state updated. Sector selections are retained.');
  }
  case 'eng-more':return label==='<etc>'?move(s,'eng-first'):label==='Test'?move(s,'eng-tests'):note(s,'Configuration operations are reference-only.');
  case 'eng-tests':return label==='Test'?move(s,'test-mode'):note(s,'This engineering branch is not reproduced.');
  case 'test-mode':return field(s,'test-zone',{on:label==='On'});
  case 'test-zone':{
    if(label==='Params')return note(s,'Enter one fictional commissioned zone 1, 2 or 3. Range and configuration editor are not simulated.');
    if(label==='Cancel')return {...s,field:'',note:''};
    const n=getNumber(s,1,128);if(!zones.some(z=>z.number===n))return invalid(s);
    const on=s.args.on;
    if(on&&s.disabled.some(e=>e.zone===n))return note(s,'Restore the fictional disablements in this zone before testing.');
    if(on&&s.scenario==='service'&&(s.masterOff||s.sectorOff.length||Object.values(s.loops).some(x=>x!=='complete')))return note(s,'Restore this fictional service exercise before using separate zone-test mode.');
    return note(move(s,'test-mode',{verified:false,onTest:on?[...new Set([...s.onTest,n])]:s.onTest.filter(z=>z!==n),tested:s.tested.filter(z=>z!==n)}),
      'Fictional Zone '+n+(on?' in test. Trigger the demo fixture below.':' test ended.'));
  }
  default:return s;
 }
}

const allLamps=['Fault','Power Fault','System Fault','Delay','Test','Disablement','Fire','Verify','Sounder','Routing active','Fault/Dis','Power'];
const fireZones=s=>[...new Set(active(s).filter(e=>e.kind==='FIRE').map(e=>e.device?.zone))];
function view(s){
 if(s.entry?.locked){
  const screen=practiceAccessScreen(s.entry,'Enter');
  return {...view({...s,entry:null}),title:screen.heading,lines:screen.lines,softKeys:[],
   note:s.entry.notice||'Type the fictional access code on the panel keyboard.'};
 }
 const available=soft[s.screen]||[];
 let title='',lines=[];
 const a=active(s);
 switch(s.screen){
  case 'home':{
   if(s.scenario==='fire'){
    const current=events.fire[s.fireIndex],first=events.fire[0];
    title='Fire events';lines=['1st FIRE: '+currentName(s,first.device)+' · Zone '+first.device.zone,'First fire '+first.time,...(s.fireIndex?[String(s.fireIndex+1)+' FIRE: '+currentName(s,current.device)+' · Zone '+current.device.zone,'Time '+current.time]:['Next / Previous scroll later events'])];
   }else if(s.disabled.length){
    title='Disable: '+s.disabled.length;
    lines=[(s.index+1)+' of '+s.disabled.length,...controlDetails(s,s.disabled[s.index])];
   }else if(s.scenario==='service'){
    title=clear(s)?'Panel Healthy':'Service exercise active';lines=['Fictional loop 1: '+s.loops[1],'Fictional loop 2: '+s.loops[2],'Master output: '+(s.masterOff?'isolated':'normal'),'Sectors: '+(s.sectorOff.join(', ')||'none'),s.verified?'Restoration checklist passed':'Restoration not yet verified'];
   }else if(a.length){title='Active conditions';lines=a.map(e=>e.service?e.message:e.kind+': '+currentName(s,e.device)+' · L'+e.device.loop+' A'+e.device.address);}
   else{title='Panel Healthy';lines=['Vigilon Fire System',labelValue(s,'local'),'VIGPLUS-'+s.variant,clockText(s.clock),...(labelValue(s,'custom')?[labelValue(s,'custom')]:[])];}
   if(s.onTest.length)lines.push('Test zones: '+s.onTest.join(', '));break;
  }
  case 'root':title='Main menu';lines=['VIGPLUS-'+s.variant+' · Local node 1','Choose a menu using F1–F4.'];break;
  case 'control':title='Control';lines=['UserCode · practice access',customerReady(s)?'Sensing and zones':serviceReady(s)?'Master alarms and sectors':controlHint(s)];break;
  case 'control-menu':
   title=serviceReady(s)?'Control · Engineer':'Control · Customer';
   lines=serviceReady(s)?['Choose a fictional output operation.']:[s.note||'Select Enable or Disable.','Disable: '+s.disabled.length];
   break;
  case 'control-page1':case 'control-page2':case 'control-page3':
   title=s.args.enable?'Enable':'Disable';
   lines=serviceReady(s)?['Fictional output selection · page '+s.screen.slice(-1)]:
    [{'control-page1':'Sensing · <etc> for zones','control-page2':'Zone · choose one fitted zone','control-page3':'<etc> returns to Sensing'}[s.screen]];
   break;
  case 'control-zone':title=(s.args.enable?'Enable':'Disable')+' zone';lines=['Zone: '+(s.field||'_'),'Fitted zones 1–3','F2 Enter confirms.'];break;
  case 'control-device':title=(s.args.enable?'Enable':'Disable')+' sensing';lines=['Device: '+(s.field||'_'),'One fitted point only.','F2 Loop selects the loop field.'];break;
  case 'control-loop':{
   title='Sensing · Loop';
   const d=devices.find(x=>x.loop===Number(s.field)&&x.address===s.args.device);
   lines=[(s.args.enable?'Enable':'Disable')+' device '+s.args.device,'Loop: '+(s.field||'_'),d?currentName(s,d):'Fitted loops 1–2',
    d?.kind==='MCP'&&!s.args.enable?'Disabling an MCP is not recommended.':'F2 Enter confirms.'];
   break;
  }
  case 'master-confirm':title=(s.args.enable?'Enable':'Disable')+' MAlarm';lines=['Fictional panel master outputs','F2 Enter confirms selection.'];break;
  case 'sector-entry':title='Sector';lines=['Sector: '+(s.field||'_'),'Choose one fictional sector, then Loop.'];break;
  case 'sector-loop':title='Sector loop';lines=['Sector '+s.args.sector,'Loop: '+(s.field||'_')];break;
  case 'eng-loop':title='Loop';lines=['Loop 1: '+s.loops[1],'Loop 2: '+s.loops[2]];break;
  case 'loop-stop':case 'loop-allocate':title=s.screen==='loop-stop'?'Stop loop':'Allocate loop';lines=['Loop: '+(s.field||'_'),'Fictional fitted loops 1 or 2.'];break;
  case 'info':case 'info-more':title='Info';lines=['Display · Local panel','Printer not fitted in this example.'];break;
  case 'active-entry':title='Active events';lines=['Local node 1 · All current events'];break;
  case 'active-report':case 'history-report':{
   title=s.screen==='active-report'?'Active events':'Historic events';
   lines=s.report.length?[(s.index+1)+' of '+s.report.length,...formatEvent(s,s.report[s.index])]:['No matching active events.'];break;
  }
  case 'label':case 'label-more':title='Label';lines=['Read the fictional directory.'];break;
  case 'local-entry':title='Local panel label';lines=['Press F2 Enter to view.'];break;
  case 'report':title=s.reportTitle;lines=s.report;break;
  case 'map-report':title=s.reportTitle;lines=s.report.length?[(s.index+1)+' of '+s.report.length,'Address '+s.report[s.index].address+' · '+s.report[s.index].kind,s.report[s.index].name,'ZONE '+s.report[s.index].zone]:['No points fitted in this fictional loop.'];break;
  case 'info-auth':case 'setup-auth':case 'test-auth':case 'control-auth':title='FINDR practice access';lines=['This is not a real code entry.','Physical ENTER confirms the selected practice role.'];break;
  case 'info-authorised':title='Info · Customer access';lines=['Only the documented Loop Map is available.'];break;
  case 'setup':case 'setup-user':case 'setup-more':title='Set Up';lines=['Fictional clock and label practice.'];break;
  case 'save-confirm':title='Save';lines=['Fictional clock and labels','F2 Enter saves the demo values.'];break;
  case 'modify':title='Modify';lines=['Label editing · fictional directory'];break;
  case 'edit-label':case 'edit-label-more':title='Modify Label';lines=['Choose label category.'];break;
  case 'edit-local':case 'edit-custom':title=s.screen==='edit-local'?'Edit local label':'Edit custom label';lines=['F2 Enter opens the fictional label editor.'];break;
  case 'label-edit':title='Edit label';lines=[s.labelKey,s.labelDraft.slice(0,s.labelCursor)+'▏'+s.labelDraft.slice(s.labelCursor),s.labelDraft.length+'/'+labelCap(s.labelKey)+' characters','Physical ENTER accepts; Save is separate.'];break;
  case 'edit-device':case 'edit-device-loop':case 'edit-io-line':case 'edit-io-device':case 'edit-io-loop':case 'edit-zone':title=({'edit-device':'Edit device label','edit-device-loop':'Edit device loop','edit-io-line':'Edit I/O line','edit-io-device':'Edit I/O device','edit-io-loop':'Edit I/O loop','edit-zone':'Edit zone label'})[s.screen];lines=['Number: '+(s.field||'_'),'Enter fitted fictional identifier.'];break;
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
 const lit=s.screen==='display-test'?allLamps:['Power',...(a.some(e=>e.kind==='FIRE')?['Fire']:[]),...(a.some(e=>e.kind==='FAULT')?['Fault']:[]),...(a.some(e=>e.kind==='DISABLEMENT')||s.masterOff||s.sectorOff.length?['Disablement']:[]),...(s.onTest.length?['Test']:[]),
   // The zone example on p.19 shows the amber Fault/Dis indicator too.
   ...(s.disabled.some(e=>!e.device)?['Fault/Dis']:[])];
 return {title,lines,softKeys:available,fireZones:s.screen==='display-test'?Array.from({length:32},(_,i)=>i+1):fireZones(s),
   indicators:allLamps.map(label=>({label,active:lit.includes(label),color:label==='Power'?'green':['Fire','Routing active'].includes(label)?'red':'amber'})),
   note:s.note||(s.screen==='home'?(s.role==='al1'?'Open the fictional front door to explore menus.':s.disabled.length?'Use Control → Enable to restore each selection. Check Info → Active for outstanding events.':'Press Menu to explore the fictional panel.'):'Offline training only. MENU ON/OFF closes the menu.'),displayTest:s.screen==='display-test'};
}
export const trainer={
 id:'gent-vigilon-plus',menuMapId:'gent-vigilon-plus',title:'Gent Vigilon Plus · VIGPLUS-24/72',category:'Fire',packId:'gent-fire',image:'gent-vigilon-plus.webp',
 scope:'Modern black 4/6-loop Vigilon Plus with open/closed door, four soft keys and independent fictional site. Operator reports, labels, map, clock, individual zone and sensing controls, engineering zone test, fictional master/sector isolation, loop stop/allocation and restoration. Not full firmware parity.',
 roles:roleList,source:{title:'Honeywell 4188-1098 issue 3 (03-19)',url:manual},sources:[{title:'Honeywell Vigilon Plus Basic Commissioning Training (archive)',url:training}],controls:[],
 initialState,press,view,reset:s=>press(s,'demo-reset'),
 savedPractice:{key:'findr-vigilon-plus-clock-v1',snapshot:s=>({clock:s.savedClock,labels:s.savedLabels}),restore:raw=>{const c=validClock(raw?.clock)?raw.clock:baseClock;const labels=normalLabels(raw?.labels);return {...initialState(),clock:[...c],savedClock:[...c],labels,savedLabels:{...labels}};}},
 workflows:[
  {mapNode:'fire-status',label:'Scroll fictional fires with the outer door closed',pdfPage:15,description:'Load sample fire events. Previous and Next browse later events while the first stays visible.'},
  {mapNode:'active-report',label:'View active events on the local panel',pdfPage:23,description:'Open the customer practice door and Info. Browse the preloaded current events independently from history.'},
  {mapNode:'history-report',label:'Browse historic events by number',pdfPage:22,description:'Enter a known fictional event number; record 1 is newest.'},
  {mapNode:'device-label',label:'Compare device and zone labels',pdfPage:29,description:'Find a fictional loop/address in the directory and read the associated name.'},
  {mapNode:'io-label',label:'Read an interface line label',pdfPage:30,description:'Identify the line, device and loop in the sample.'},
  {mapNode:'plus-loop-map-report',label:'Read the fictional loop map',pdfPage:31,description:'The local fixture has two installed loops; other loops are not fitted.'},
  {mapNode:'clock',label:'Set and save the fictional clock',pdfPage:24,description:'Advance and retard the selected field; confirm and use the separate sample Save.'},
  {mapNode:'display-test',label:'Run a four-second visual display test',pdfPage:21,description:'This example tests the screen/lamps, not the system buzzer.'},
  {mapNode:'control-sensing-disable',label:'Disable and restore one sensing point',pdfPage:25,description:'In Customer practice, try device 12 on loop 1. Check the Disablement lamp and Active events. Use Enable to restore the same point.'},
  {mapNode:'control-zone-disable',label:'Disable and restore a zone',pdfPage:26,description:'Choose a fitted zone. Check its event, restore the zone and look for any remaining individual disablements.'},
  {mapNode:'control-master',label:'Fictional master output exercise',pdfPage:102,sourceUrl:training+'#page=102',description:'Explore the selected output form in an isolated, acknowledged fictional bench; separate from Zone Test.'},
  {mapNode:'control-sector',label:'Fictional sector selection',pdfPage:101,sourceUrl:training+'#page=101',description:'Explore the independent sector and loop fields. The generic V4 key layout is a cross-reference only.'},
  {mapNode:'eng-loop',label:'Fictional loop commissioning',pdfPage:35,sourceUrl:training+'#page=35',description:'Observe stopped, starting, started and complete as separate training states; selected sector isolations are retained.'},
  {mapNode:'test-zone-on',label:'Practise an isolated engineering zone test',pdfPage:103,sourceUrl:training+'#page=103',description:'The Plus training deck corroborates Test/Eng → Test → Test → On/Off. Soft-key positions cross-referenced against the generic V4 map; not physically verified.'}
 ]
};

// FINDR training navigation stays within the current in-memory fixture. No role,
// scenario, confirmation, or device state is silently changed by a shortcut.
const shortcuts=[
 ['active','Active events','menu f3 f1 f2', 'al2','Info > Active'],
 ['history','Historic events','menu f3 f2','al2','Info > Historic'],
 ['device','Read device label','menu f3 f4 f2 f3','al2','Info > Label > Device'],
 ['zone','Read zone label','menu f3 f4 f2 f4 f1','al2','Info > Label > Zone'],
 ['map','Loop map','menu f3 f4 f4 enter f3','al2','Info > UserCode > Loop Map'],
 ['clock','Set Clock','menu f2 f4 enter f1','al2','Set Up > SetClock'],
 ['edit','Modify labels','menu f2 f4 enter f4 f1 f1','al2','Set Up > Modify > Label'],
 ['zone-test','Zone test menu','menu f4 f4 enter f4 f2 f4','al3','Test/Eng > Test > Test'],
 ['loop','Loop engineering menu','menu f4 f4 enter f1','al3','Test/Eng > Loop'],
 ['control','Control menu','menu f1 f4 enter','control','Control > UserCode'],
];
export function plusShortcut(s,id){
 const q=shortcuts.find(x=>x[0]===id);if(!q)return s;
 if(s.role==='al1'||q[3]==='al3'&&s.role!=='al3'||q[3]==='control'&&!controlReady(s))return note(s,'Select the appropriate fictional practice access and scope first.');
 if(s.screen==='label-edit'||s.screen==='clock'||s.screen==='display-test')return note(s,'Accept or quit the open draft or test before using a shortcut.');
 return q[2].split(' ').reduce(press,home(s));
}
export function plusTip(s){
 if(s.role==='al1')return s.disabled.length?'Previous and Next browse current disablements. Open the door for customer controls.':'Open the fictional front door for menu access. Previous/Next scroll the fire sample without removing the first fire.';
 if(s.screen==='label-edit')return 'Use the keypad (or typing on a focused key) to overwrite at the cursor. Clear is a FINDR helper. Enter accepts locally; Save retains it.';
 if(s.screen==='clock')return 'Next moves between fields; Retard and Advance change only the selected field. Enter accepts the draft, Save is separate.';
 if(s.screen==='test-zone')return 'Params describes the input. Only fictional zones 1–3 are fitted; test state and output isolation are different.';
 if(s.screen==='eng-loop'||s.screen.startsWith('loop-'))return 'Loop state is separate from sector selection. Started is not Complete. Use only the fictional bench.';
 if(s.screen.startsWith('control')&&customerReady(s))return 'Choose Sensing for a single point or <etc> then Zone. F2 Enter confirms. Check Active events and use Enable to restore each selection separately.';
 if(s.screen.startsWith('control')||s.screen.startsWith('sector')||s.screen==='master-confirm')return 'The current fictional selection does not establish the state of every other output or interface. Verify restoration separately.';
 if(Object.hasOwn(fields,s.screen))return 'Use the number keys to enter a fitted fictional identifier. Del removes the last digit. Read the displayed soft-key prompt before confirming.';
 if(s.screen.endsWith('report')||s.screen==='report')return 'This is a fictional readout. Previous/Next, when displayed, browse records; Quit exits without changing a selection.';
 if(s.screen.endsWith('auth'))return 'Physical Enter confirms your chosen fictional role. The simulator never requests a real access code.';
 return 'Menu On/Off opens or exits the menu; F1–F4 select the labels directly above them. <etc> changes menu page. Shortcuts open a menu without executing its operation.';
}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Pure shared cabinet. Both the standalone emulator and academy use
// this exact fascia and the same reducer; only the event adapter differs.
// No storage, timer, or document mutation happens here.
export function plusKeyEnabled(s,id,v=view(s)){
  if(s.entry?.locked)return /^digit-[0-9]$/.test(id)||['enter','delete','demo-door','menu'].includes(id);
  if(id==='demo-door'||id.startsWith('practice-role:'))return !busy(s);
  if(id.startsWith('demo-strike:'))return s.role==='al3'&&s.onTest.includes(Number(id.slice(12)))&&!s.tested.includes(Number(id.slice(12)));
  if(id.startsWith('demo-scenario:')||id==='demo-reset')return !pending(s);
  if(['previous','next'].includes(id))return s.screen==='home'&&(s.scenario==='fire'||s.disabled.length>1);
  if(/^f[1-4]$/.test(id))return s.role!=='al1'&&Boolean(v.softKeys[Number(id.slice(-1))-1]);
  if(id==='enter')return ['info-auth','setup-auth','test-auth','control-auth','label-edit'].includes(s.screen);
  if(id==='demo-authorise-service')return s.scenario==='service'&&s.role==='al3'&&!s.approved;
  if(id==='demo-isolation-input')return serviceReady(s)&&s.masterOff&&s.sectorOff.includes('2:5')&&s.loops[2]==='complete'&&s.response!=='active';
  if(id==='demo-clear-input')return serviceReady(s)&&s.response==='active';
  if(id.startsWith('demo-loop-started:')||id.startsWith('demo-loop-complete:'))return serviceReady(s)&&s.loops[Number(id.split(':')[1])]===(id.startsWith('demo-loop-started:')?'starting':'started');
  if(id==='demo-verify-normal')return serviceReady(s)&&clear(s);
  if(id.startsWith('letter:')||id.startsWith('label-'))return s.screen==='label-edit';
  if(id.startsWith('digit-')||id==='delete')return s.screen==='label-edit'||Object.hasOwn(fields,s.screen);
  return true;
}

export function renderPlusFascia(s,{key,single=false}={}){
 const v=view(s),inactive=text=>'<span class="vp-inert" title="Reference only">'+esc(text)+'</span>';
 if(typeof key!=='function')throw new TypeError('A panel key renderer is required');
 const lamps=names=>'<div class="vap-indicators">'+names.map(name=>{const l=v.indicators.find(x=>x.label===name);return '<div class="vp-lamp" data-plus-lamp="'+esc(name)+'" data-active="'+l.active+'" data-color="'+esc(l.color)+'" aria-label="'+esc(name+': '+(l.active?'on':'off'))+'"><i></i><span>'+esc(name)+'</span></div>';}).join('')+'</div>';
 const zoneBank=()=>'<div class="vp-zone-strip vap-zones" aria-label="Zone indicators">'+Array.from({length:32},(_,i)=>'<span data-plus-zone="'+(i+1)+'" data-active="'+v.fireZones.includes(i+1)+'">'+(i+1)+'</span>').join('')+'</div>';
 const display=()=>'<div class="vp-display vap-lcd" role="status" aria-live="polite" aria-atomic="true"><strong data-plus-title>'+esc(v.displayTest?'':v.title)+'</strong><div data-plus-lines>'+ (v.displayTest?'':v.lines.map(x=>'<p>'+esc(x)+'</p>').join(''))+'</div><div class="vp-soft-labels vap-labels" data-plus-soft>'+(s.role==='al1'||v.displayTest?'':Array.from({length:4},(_,i)=>'<span>'+esc(v.softKeys[i]||'')+'</span>').join(''))+'</div></div>';
 const left=['Fault','Power Fault','System Fault','Delay','Test','Disablement'],right=['Fire','Verify','Sounder','Routing active','Fault/Dis','Power'];
 const outer=
  '<div class="vp-cabinet vp-outer vap-cabinet" data-plus-outer data-door="closed"'+(s.role!=='al1'?' hidden':'')+' aria-label="Vigilon Plus closed front door"><div class="vp-outer-bezel">'+zoneBank()+'<div class="vp-outer-status"><div>'+lamps(left)+'</div>'+display()+'<div>'+lamps(right)+'</div></div><div class="vp-outer-scroll">'+key('previous','‹','Previous event')+key('next','›','Next event')+'</div></div><div class="vp-cabinet-lock">'+key('demo-door','◉','Open simulated front door')+'</div><div class="vp-outer-brand vap-brand">Honeywell<br><b>GENT</b> <small>Vigilon Plus</small></div></div>';
 const inner=
  '<div class="vp-cabinet vp-inner vap-cabinet" data-plus-inner data-door="open"'+(s.role==='al1'?' hidden':'')+' aria-label="Vigilon Plus open front door"><div class="vp-inner-top">'+zoneBank()+'<div class="vp-indicator-deck"><div>'+lamps(left)+'</div>'+display()+'<div>'+lamps(right)+'</div></div><div class="vp-inner-scroll">'+key('previous','Previous','Previous event')+key('next','Next','Next event')+'</div></div>'+
  '<div class="vp-control-band"><div class="vp-function vap-functions">'+key('menu','☰ Menu','Menu On/Off')+['f1','f2','f3','f4'].map(k=>key(k,k.toUpperCase())).join('')+'</div>'+
  '<div class="vp-operation">'+['Sound Alarms','Verify','Silence Alarms','Reset','Cancel Buzzer'].map(inactive).join('')+'<div class="vp-user-buttons">'+['U1','U2','U3','U4'].map(inactive).join('')+'</div></div></div>'+
  '<div class="vp-keyboard vap-keys"><div class="vp-qwerty">'+
  '<div>'+Array.from({length:10},(_,i)=>{const n=(i+1)%10;return key('digit-'+n,String(n));}).join('')+key('delete','Del','Delete digit')+'</div>'+
  '<div>'+Array.from('QWERTYUIOP',c=>key('letter:'+c,c)).join('')+key('label-left','←','Move label cursor left')+'</div>'+
  '<div>'+Array.from('ASDFGHJKL',c=>key('letter:'+c,c)).join('')+key('letter:+','+')+key('label-right','→','Move label cursor right')+'</div>'+
  '<div>'+inactive('Shift')+Array.from('ZXCVBNM',c=>key('letter:'+c,c)).join('')+key('letter:.','.')+key('letter::',':')+key('letter: ','Space','Space')+'</div></div>'+
  '<div class="vp-fire-keys"><small>FIRE</small>'+key('previous','↑','Previous event')+key('enter','Enter','Physical Enter')+key('next','↓','Next event')+'</div></div>'+
  '<div class="vp-bottom vap-brand"><span>Honeywell GENT · VIGILON PLUS</span>'+key('demo-door','Close door','Close simulated front door')+'</div></div>';
 return single?(s.role==='al1'?outer:inner):outer+inner;
}
export function renderVigilonPlus(content,requestedReport=''){
 let s=trainer.initialState(),timer,access=null;
 const choices=plusAccess.choices;
 let baseline=null,previous;
 try{baseline=localStorage.getItem(trainer.savedPractice.key);s=trainer.savedPractice.restore(JSON.parse(baseline||'null'));}catch{}
 previous=JSON.stringify(trainer.savedPractice.snapshot(s));
 if(requestedReport){const r=openReport(trainer,s,requestedReport);if(r)s=r;}else s=press(s,'practice-role:al1');
 const key=(id,text,label=text,extra='')=>'<button type="button" data-plus-key="'+esc(id)+'" aria-label="'+esc(label)+'" '+extra+'>'+esc(text)+'</button>';
 content.innerHTML='<div class="vigplus-shell">'+
  '<div class="nav"><a class="button" href="../#emulator">← All emulators</a><a class="button" href="../#gent">Classic Vigilon</a><a class="button" href="../#menus/gent-vigilon-plus">Plus menu map</a></div>'+
  '<p class="eyebrow">FINDR / OFFLINE TRAINING</p><h1>Gent Vigilon Plus</h1><p class="intro">Modern black VIGPLUS-24 / VIGPLUS-72 cabinet. Independent fictional panel, based on Honeywell 4188-1098 issue 3. No real equipment or passwords.</p>'+
  '<div class="vp-pickers"><label>Cabinet <select data-plus-model><option value="24">VIGPLUS-24 · up to 4 loops</option><option value="72">VIGPLUS-72 · up to 6 loops</option></select></label>'+
  '<details class="native-practice-codes"><summary>FINDR practice codes</summary><p>Open the simulated door, enter a fictional code on its keyboard, and press Enter. Close and reopen to switch access.</p><dl>'+choices.map(r=>'<div><dt>'+esc(r.label)+'</dt><dd><kbd>'+r.code+'</kbd></dd></div>').join('')+'</dl><small>Training-only codes, not manufacturer PINs.</small></details></div>'+
  guideDock+renderPlusFascia(s,{key})+'<div data-plus-directory></div>'+
  '<div class="vp-assist"><details data-plus-assist><summary>Menu shortcuts &amp; panel tips</summary><p class="vp-assist-path" data-plus-path></p><p data-plus-tip></p><div class="vp-shortcuts">'+shortcuts.map(q=>'<button type="button" data-plus-shortcut="'+esc(q[0])+'" title="'+esc(q[4])+'">'+esc(q[1])+'</button>').join('')+'</div><p>Shortcuts navigate the current practice panel only. No automatic role change, reset or confirmation.</p><p><a href="'+esc(manual+'#page=20')+'" target="_blank" rel="noopener noreferrer">Manufacturer menu controls · p20</a></p></details><div data-plus-edit-tools hidden>'+key('label-clear','Clear fictional label')+'</div></div><p class="vp-note" role="status" data-plus-note></p><section class="scope vp-scenarios"><h2>FINDR practice site</h2><p>Two fitted fictional loops · zones 1–3. Choose an event sample or test an already selected fictional zone.</p>'+
  '<div class="actions">'+key('demo-scenario:healthy','Healthy')+key('demo-scenario:fire','Multiple fires')+key('demo-scenario:fault','Lost device')+key('demo-scenario:mixed','Fault + disablement')+key('demo-scenario:service','Engineer & commissioning')+'</div><div data-plus-replay></div><p data-plus-test></p><div class="actions" data-plus-strikes>'+[1,2,3].map(z=>key('demo-strike:'+z,'Trigger demo zone '+z)).join('')+key('demo-reset','Reset demo')+'</div></section>'+
  '<section class="scope" data-plus-service hidden><h2>Engineer & commissioning bench</h2><p>Fictional only. A test plan must cover all affected protections, outputs, monitoring, interfaces and restoration. This exercise cannot demonstrate safe live isolation.</p><p data-plus-ledger></p><div class="actions">'+key('demo-authorise-service','Acknowledge fictional scope')+key('demo-isolation-input','Trigger fictional input')+key('demo-clear-input','Clear fictional input')+[1,2].map(n=>key('demo-loop-started:'+n,'Loop '+n+' Started')+key('demo-loop-complete:'+n,'Loop '+n+' Complete')).join('')+key('demo-verify-normal','Verify fictional restoration')+'</div><a class="button" href="../#training/field-gent-vigilon-plus-service">Engineer & commissioning course →</a></section>'+
  '<section class="scope"><h2>Practise documented menus</h2><p>Choose Customer practice on the Healthy site for sensing and zone controls, Info, clock and display test. Choose Engineering practice for zone test or the separate service bench. Unverified engineering branches remain references.</p><p><a class="button" href="../#training/field-gent-vigilon-plus-service">Start engineer & commissioning walkthrough →</a></p><ul>'+trainer.workflows.map(w=>'<li><strong>'+esc(w.label)+'</strong><p>'+esc(w.description)+'</p><button type="button" data-plus-example="'+esc(w.mapNode)+'">Load separate example →</button> · <a href="'+esc(w.sourceUrl||manual+'#page='+w.pdfPage)+'" target="_blank" rel="noopener noreferrer">Source p. '+w.pdfPage+'</a></li>').join('')+'</ul><p>Independent training representation; no manufacturer endorsement or physical-panel validation.</p></section></div>';
 const root=content.querySelector('.vigplus-shell');
 const guide=mountPanelGuides(root,trainer,()=>({...s,entry:access}));
 const safeSave=()=>{
  const payload=JSON.stringify(trainer.savedPractice.snapshot(s));
  if(payload===previous)return;
  try{
   if(localStorage.getItem(trainer.savedPractice.key)!==baseline){
    root.querySelector('[data-plus-note]').textContent='Another tab saved this exercise. Your changes are in this tab only. Export before reloading.';
    return;
   }
   localStorage.setItem(trainer.savedPractice.key,payload);previous=baseline=payload;
  }catch{root.querySelector('[data-plus-note]').textContent='Storage unavailable. Changes are in this tab only.';}
 };
 const shown=()=>access?plusAccess.preview(s,access):s;
 const canKey=(id,v)=>plusKeyEnabled(shown(),id,v);
 function paint(){
  if(!root.isConnected)return;
  const panel=shown(),v=view(panel);
  root.querySelector('[data-plus-outer]').hidden=panel.role!=='al1';
  root.querySelector('[data-plus-inner]').hidden=panel.role==='al1';
  root.querySelector('[data-plus-model]').value=s.variant;
  root.querySelector('[data-plus-model]').disabled=Boolean(pending(s));
  for(const el of root.querySelectorAll('[data-plus-title]'))el.textContent=v.displayTest?'':v.title;
  for(const el of root.querySelectorAll('[data-plus-lines]'))el.innerHTML=v.displayTest?'':v.lines.map(x=>'<p>'+esc(x)+'</p>').join('');
  for(const el of root.querySelectorAll('[data-plus-soft]')){
   el.replaceChildren();
   if(panel.role==='al1'||access?.locked||v.displayTest)continue;
   for(let i=0;i<4;i++){
    const label=document.createElement('span'),key='f'+(i+1);
    label.textContent=v.softKeys[i]||'';
    if(label.textContent&&canKey(key,v)){
     label.setAttribute('role','button');label.tabIndex=0;
     label.setAttribute('aria-label',key.toUpperCase()+' '+label.textContent);
     label.onclick=()=>{
      const button=el.closest('.vp-cabinet:not([hidden])')?.querySelector('[data-plus-key="'+key+'"]');
      if(!button||button.disabled)return;
      const focused=document.activeElement===label;
      button.click();
      if(focused)(el.querySelector('[role=button]')||button).focus({preventScroll:true});
     };
     label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();label.click();}};
    }
    el.append(label);
   }
  }
  for(const el of root.querySelectorAll('[data-plus-lamp]')){const lamp=v.indicators.find(x=>x.label===el.dataset.plusLamp);el.dataset.active=String(lamp.active);el.dataset.color=lamp.color;el.setAttribute('aria-label',lamp.label+': '+(lamp.active?'on':'off'));}
  for(const el of root.querySelectorAll('[data-plus-zone]'))el.dataset.active=String(v.fireZones.includes(Number(el.dataset.plusZone)));
  for(const el of root.querySelectorAll('[data-plus-key]')){el.disabled=!canKey(el.dataset.plusKey,v);if(el.dataset.plusKey.startsWith('demo-scenario:'))el.setAttribute('aria-pressed',String(el.dataset.plusKey.slice(14)===s.scenario));}
  root.querySelector('[data-plus-note]').textContent=v.note;
  root.querySelector('[data-plus-replay]').innerHTML=buildingReplay('gent-vigilon-plus',s);
  root.querySelector('[data-plus-path]').textContent=access?'Enter a FINDR practice code':'Current: '+v.title+' · '+roleList.find(r=>r.id===s.role).label;
  root.querySelector('[data-plus-tip]').textContent=access?'Use the fictional codes above the panel. Menu cancels entry.':plusTip(s);
  root.querySelector('[data-plus-edit-tools]').hidden=s.screen!=='label-edit';
  root.querySelectorAll('[data-plus-shortcut]').forEach(b=>{const q=shortcuts.find(x=>x[0]===b.dataset.plusShortcut);b.disabled=s.role==='al1'||q[3]==='al3'&&s.role!=='al3'||q[3]==='control'&&!controlReady(s)||['label-edit','clock','display-test'].includes(s.screen);});
  root.querySelectorAll('.vp-cabinet [data-plus-key^="f"]').forEach(b=>{const label=v.softKeys[Number(b.dataset.plusKey.slice(1))-1];b.setAttribute('aria-label',b.dataset.plusKey.toUpperCase()+(label?' '+label:''));b.dataset.current=label||'';});
  root.querySelector('[data-plus-test]').textContent=(s.disabled.length?'Disabled in practice: '+s.disabled.map(e=>e.device?'L'+e.card+' A'+e.device.address:'Zone '+e.zone).join(', ')+' · ':'')+'Zones in test: '+(s.onTest.join(', ')||'none')+' · tested: '+(s.tested.join(', ')||'none');
  root.querySelectorAll('[data-plus-strikes] [data-plus-key^="demo-strike:"]').forEach(el=>{el.hidden=!s.onTest.length;});
  root.querySelector('[data-plus-service]').hidden=s.scenario!=='service';
  root.querySelector('[data-plus-ledger]').textContent='Master: '+(s.masterOff?'isolated':'normal')+' · Sectors: '+(s.sectorOff.join(', ')||'none')+' · Loop 1: '+s.loops[1]+' · Loop 2: '+s.loops[2]+' · Input: '+s.response+' · '+(s.verified?'Verified restored':'Not verified');
  if(access?.locked){
   root.querySelector('[data-plus-model]').disabled=true;
   root.querySelectorAll('[data-plus-shortcut],[data-plus-example]').forEach(b=>b.disabled=true);
  }else root.querySelectorAll('[data-plus-example]').forEach(b=>b.disabled=false);
  const dir=root.querySelector('[data-plus-directory]'),stamp=JSON.stringify([s.variant,s.labels]);
  if(stamp!==dir.dataset.stamp){dir.dataset.stamp=stamp;dir.innerHTML=register(plusDirectory(s));}
  safeSave();guide.paint();
 }
 // Opening or closing the door hides the control that owned focus. Keep
 // keyboard entry scoped to the visible cabinet, including after an error.
 function focusCabinet(){
  const cabinet=root.querySelector('.vp-cabinet:not([hidden])');
  cabinet.tabIndex=-1;
  cabinet.focus({preventScroll:true});
 }
 function act(k){
  guide.pressed(k);
  if(access?.locked){
   const r=plusAccess.press(access,k);
   access=r.gate;if(r.role)s=press(s,'practice-role:'+r.role);
   paint();focusCabinet();return;
  }
  if(k==='demo-door'&&s.role==='al1'){access=plusAccess.open(s,k);paint();focusCabinet();return;}
  if(k==='demo-door'&&busy(s)){s=note(s,'Finish the simulated test and restore outstanding conditions before changing practice access.');paint();return;}
  const needsTimer=s.screen!=='display-test';s=press(s,k);paint();
  if(k==='demo-door')focusCabinet();
  if(needsTimer&&s.screen==='display-test'){clearTimeout(timer);timer=setTimeout(()=>{if(root.isConnected&&s.screen==='display-test'){s=press(s,'display-finish');paint();}},4000);}
 }
 root.addEventListener('click',e=>{const example=e.target.closest('[data-plus-example]');if(example&&!example.disabled){guide.stop();if(pending(s)||['label-edit','clock','display-test'].includes(s.screen)||JSON.stringify(s.labels)!==JSON.stringify(s.savedLabels)||JSON.stringify(s.clock)!==JSON.stringify(s.savedClock)){s=note(s,'Finish or save current fictional practice before loading another example.');paint();return;}const next=openReport(trainer,{...home(s)},example.dataset.plusExample);if(next){s=next;paint();if(s.screen==='display-test'){clearTimeout(timer);timer=setTimeout(()=>{if(root.isConnected&&s.screen==='display-test'){s=press(s,'display-finish');paint();}},4000);}}return;}const shortcut=e.target.closest('[data-plus-shortcut]');if(shortcut&&!shortcut.disabled){guide.stop();s=plusShortcut(s,shortcut.dataset.plusShortcut);paint();return;}const el=e.target.closest('[data-plus-key]');if(el&&!el.disabled)act(el.dataset.plusKey);});

 root.querySelector('[data-plus-model]').addEventListener('change',e=>act('demo-model-'+e.target.value));
 root.addEventListener('keydown',e=>{
  if(!e.target.closest('.vp-cabinet')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  if(access?.locked){
   // A keyboard user may also Tab to a single physical control.
   if(e.key==='Enter'&&e.target.closest('button'))return;
   const key=plusAccess.keyboard(e.key);
   if(key){e.preventDefault();act(key);}
   return;
  }
  const editing=s.screen==='label-edit';
  const k=editing&&/^[a-z .:+-]$/i.test(e.key)?'letter:'+e.key.toUpperCase():
   editing&&e.key==='ArrowLeft'?'label-left':editing&&e.key==='ArrowRight'?'label-right':
   e.key==='Enter'&&(editing||!e.target.closest('button'))?'enter':
   /^F[1-4]$/.test(e.key)?e.key.toLowerCase():/^\d$/.test(e.key)?'digit-'+e.key:
   {Escape:'menu',Backspace:'delete',ArrowUp:'previous',ArrowDown:'next'}[e.key];
  if(k&&canKey(k,view(s))){e.preventDefault();act(k);}
 });
 paint();
 if(s.screen==='display-test')timer=setTimeout(()=>{if(root.isConnected&&s.screen==='display-test'){s=press(s,'display-finish');paint();}},4000);
}
