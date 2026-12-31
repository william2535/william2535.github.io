import {directory,benchName} from "../practice-labels.mjs";
import {fitMorleyBench,learnMorleyBench,readMorleyBench} from './morley-bench-inventory.mjs';
// Morley-IAS Dimension DX1e-20S, 996-148-000-5 Rev 5 (checked against Rev 4). This catalogue model
// is not the DX ConneXion. Fictional training fixtures; no panel interface.
const product='https://fireandelectrical.co.uk/wp-content/uploads/2018/07/DX-1-2-Loop-Product-Manual.pdf';
const initialClock={date:'021226',time:'1130'};
const dateFormat=['dd/mm/yyyy','mm/dd/yyyy'];
const numKeys=['zero','one','two','three','four','five','six','seven','eight','nine'];
const split=s=>s.match(/../g);
const printTime=s=>split(s.padEnd(4,'–')).join(':');
const printDate=s=>split(s.padEnd(6,'–')).join('/');
const dateObject=s=>{const [d,m,y]=split(s).map(Number);return new Date(Date.UTC(2000+y,m-1,d));};
const validTime=s=>/^\d{4}$/.test(s)&&Number(s.slice(0,2))<24&&Number(s.slice(2))<60;
const validDate=s=>/^\d{6}$/.test(s)&&dateObject(s).getUTCDate()===Number(s.slice(0,2))&&dateObject(s).getUTCMonth()+1===Number(s.slice(2,4));
const commonLamps=['Fire','Fault','Disablement','Delayed Mode','Alarms Silenced','Buzzer Muted','Sounders Disabled','Relays Disabled','Power',
  'Supply Fault','CPU Fault','Sounder Fault','Earth Fault','Test'];
const zoneLamps=Array.from({length:20},(_,i)=>'Zone '+(i+1));
const clockOptions=[['1','Time'],['2','Date']];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const userOptions=[['1','Commission'],['2','Test'],['3','Clock'],['4','Disable/Enable'],['5','View Mode']];
const testOptions=[['1','LEDs'],['2','LCD'],['3','Zones'],['4','Outputs'],['5','Buzzer']];
const zoneOptions=[['1','Set-up Zone Tests'],['2','Stop All Zone Tests']];
const commissionOptions=[['1','Setup'],['2','Local-Outputs'],['3','Loop(s)'],['4','Zones'],['5','Normal']];
const commissionMore=[['6','Access'],['7','Advanced']];
const loopOptions=[['1','Edit Devices'],['2','Learn']];
const spareKeys=['demo-add-spare','demo-remove-spare'];
const fitTypes={'demo-fit-detector':'OPT','demo-fit-heat':'TMP','demo-fit-mcp':'MCP'};
const typeNames={OPT:'Optical detector',TMP:'Heat detector',MCP:'Manual call point'};
const benchAction=k=>Object.hasOwn(fitTypes,k)||/^morley-unfit-[0-9]{1,3}$/.test(k);
const canChangeSpare=s=>!s.onTest.length&&['normal','summary','userMenu','commission','loopMenu','editDevices','devices'].includes(s.screen);
const isText=s=>s.screen==='deviceTextEdit'||s.screen==='zoneTextEdit';
const textKeys=[
 ['NORTH','SOUTH','EAST','WEST','WING','ROOM','FLOOR','CORRIDOR','RECEPTION','STAIRCASE','LANDING','BASEMENT','0'],
 [...' -1'],[...'ABC2'],[...'DEF3'],[...'GHI4'],[...'JKL5'],[...'MNO6'],[...'PQRS7'],[...'TUV8'],[...'WXYZ9'],
];
const controlAvailable=(s,key)=>benchAction(key)?benchAvailable(s,key):spareKeys.includes(key)?canChangeSpare(s):isText(s)?!key.startsWith('demo-'):key==='nine'?['clockTime','clockDate','setupDate','learnConfirm'].includes(s.screen)||(s.screen==='summary'&&s.disabledSample):
  key==='zero'?['clockTime','clockDate'].includes(s.screen):key==='demo-detector'?s.screen==='zoneState'&&s.onTest.includes(s.testZone):
  key==='demo-spare'?s.role==='al3'&&s.screen==='loopMenu':true;
const points = [
  {zone:'04',address:'019',type:'OPT',time:'11:18',location:'DEMO EAST CORRIDOR',point:'DEMO OFFICE DOOR'},
  {zone:'02',address:'012',type:'OPT',time:'11:03',location:'DEMO WEST LOBBY',point:'DEMO STORES DOOR'},
];
const archived = [
  {time:'10:32',text:'DEVICE FAULT CLEARED'},
  {time:'09:56',text:'NO REPLY FROM DEVICE'},
];
// Read-only example records. Loading the sample does not disable anything.
const disabledPanel=[{time:'12:19',text:'DISABLE FAULT RELAYS'}];
const disabledZones=[
 {zone:'02',location:'DEMO WEST LOBBY',full:true,time:'12:17',points:[]},
 {zone:'04',location:'DEMO EAST CORRIDOR',full:false,time:'12:15',points:[
  {address:'019',type:'OPT',time:'12:15',text:'DEMO OFFICE DOOR'},
  {address:'020',type:'OPT',time:'12:14',text:'DEMO STORE ROOM'}]},
];
const disabledRecords=[...disabledPanel.map(r=>({...r,meta:''})),...disabledZones.flatMap(z=>z.full?[{time:z.time,text:'DISABLE FULL ZONE · Z'+z.zone,meta:'Z'+z.zone}]:z.points.map(p=>({...p,meta:'Z'+z.zone+' L1 A'+p.address+' '+p.type})))];
const disabledLog=disabledRecords.map(r=>({time:r.time,text:r.meta? r.meta+' · '+r.text:r.text}));
const log = (fault,disabledSample=false) => disabledSample?[...disabledLog,...archived]:fault
  ? [...points.map(item=>({time:item.time,text:'NO REPLY FROM DEVICE'})),...archived] : archived;
const padded = (number,width) => String(number).padStart(width,'0');

function initialState(role='al1') {
  return {role,readOnly:false,onTest:[],tested:[],learned:false,spareOnLoop:false,testZone:1,testPick:false,screen:'normal',fault:false,disabledSample:false,disabledZoneIndex:0,index:0,clock:initialClock,dateFormat:0,zoneLabels:{},deviceLabels:{},benchLabels:{},benchRows:[]};
}
const go = (state,screen,index=0) => ({...state,screen,index});
const status = state => state.fault||state.disabledSample ? 'summary' : 'normal';
const readScreens=['devices','log','viewFaults','viewFaultText','disabled','service','count','volts','version'];
const moreScreens=['count','volts','version'];
const pageOne=[['1','Devices'],['2','Log'],['3','Faults'],['4','Disabled'],['5','Service Info']];
const pageTwo=[['6','Alarm Count'],['7','Voltages'],['8','Version']];
const deviceSamples=[['001','OPT','029%'],['012','OPT','035%'],['019','OPT','031%']];
const voltageSamples=['BATTERY VOLTS = 25.8','CHARGER = 27.1','AC POWER = 236','BATTERY WIRING = 365',
  'MONITORED INPUT 2 = 505','MONITORED INPUT 1 = 501','SOUNDER 2 = 192','SOUNDER 1 = 187','EARTH = 273'];
const getBench=s=>readMorleyBench(s.benchRows,s.learned,s.spareOnLoop);
function syncRows(state,rows){
 const old=getBench(state),s={...state,benchRows:rows,benchLabels:{...state.benchLabels}};
 const spare=rows.find(p=>p.address===20);s.learned=Boolean(spare?.learned);s.spareOnLoop=Boolean(spare?.fitted);
 for(const p of old)if(p.learned&&!rows.some(q=>q.address===p.address&&q.learned)){
  delete s.benchLabels[p.address];if(p.address===20)s.deviceLabels=clearSpareLabel(s);
 }
 return s;
}
const stored=s=>[...deviceSamples,...getBench(s).filter(p=>p.learned).map(p=>[padded(p.address,3),p.type||'OPT',p.type==='MCP'?'Normal':p.type==='TMP'?'026%':'030%'])];
const editableRows=s=>{const rows=stored(s);return s.learned?rows:[...rows,['020','VAC','—']];};
const activeRows=s=>s.screen==='devices'?stored(s):editableRows(s);
const readDevice=s=>activeRows(s)[s.index]||activeRows(s)[0];
const pointName=(type,address)=>type==='MCP'?'MCP L1A'+address:type==='TMP'?'HEAT L1A'+address:benchName(1,address);
const labelFor=(s,type)=>{
  if(type==='zone')return s.zoneLabels[s.index]??(['DEMO WORKSHOP','DEMO WEST LOBBY','','DEMO EAST CORRIDOR'][s.index]||'');
  const id=readDevice(s)[0],baseline=deviceSamples.findIndex(row=>row[0]===id);
  if(baseline>=0)return s.deviceLabels[baseline]??['DEMO WORKSHOP','DEMO STORES DOOR','DEMO OFFICE DOOR'][baseline];
  return s.benchLabels[Number(id)]??(id==='020'?s.deviceLabels[3]:null)??pointName(readDevice(s)[1],Number(id));
};
const clearSpareLabel=s=>Object.fromEntries(Object.entries(s.deviceLabels).filter(([key])=>Number(key)!==deviceSamples.length));
function benchAvailable(s,key){
 if(!canChangeSpare(s))return false;
 const rows=getBench(s);
 return Object.hasOwn(fitTypes,key)?JSON.stringify(rows)!==JSON.stringify(fitMorleyBench(rows,fitTypes[key])):rows.some(p=>p.fitted&&p.address===Number(key.slice(13)));
}
const benchRoster=s=>getBench(s).map(p=>({
 id:String(p.address),address:'L1A'+padded(p.address,3),
 name:s.benchLabels[p.address]??(p.address===20?s.deviceLabels[3]:null)??pointName(p.type,p.address),
 status:p.fitted?(p.learned?'Learned':'Unknown Device · waiting for Learn'):'Missing device · waiting for Learn',
 canRemove:p.fitted&&canChangeSpare(s),removeKey:'morley-unfit-'+p.address,
}));
function press(state,key) {
  if(state.deviceNotice&&!spareKeys.includes(key))state={...state,deviceNotice:''};
  const {screen,fault,index} = state;
  if(screen==='commissionPrompt'){
    if(key==='back')return go(state,'userMenu');
    if(key==='enter'&&state.role==='al2'&&!state.onTest.length)return press(go(state,'userMenu'),'practice-role:al3');
    return state;
  }
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...go(state,role.id==='al1'?status(state):role.id==='al2'?'userMenu':'commission'),role:role.id,readOnly:false};
  if(!controlAvailable(state,key))return state;
  if(benchAction(key)){
    const rows=getBench(state);
    const fitted=fitTypes[key];
    const changed=fitted?fitMorleyBench(rows,fitted):readMorleyBench(rows.map(p=>p.address===Number(key.slice(13))?{...p,fitted:false}:p));
    return {...syncRows(state,changed),deviceNotice:fitted?typeNames[fitted]+' fitted on Loop 1. Use Learn to update stored devices.':'FINDR removed a demo point on Loop 1.'};
  }
  if(spareKeys.includes(key)){
    const added=key==='demo-add-spare';
    const changed=state.learned!==added;
    const rows=[...getBench(state).filter(p=>p.address!==20),...(added?[{...getBench(state).find(p=>p.address===20),address:20,fitted:true,learned:true}]:[])];
    return {...syncRows(state,readMorleyBench(rows)),index:screen==='devices'?Math.min(index,stored(state).length-1):index,
      deviceNotice:'Demo detector 020 '+(changed?(added?'added to':'removed from'):(added?'already in':'already absent from'))+' Loop 1.'};
  }
  if(isText(state)){
    const device=screen==='deviceTextEdit',target=device?'deviceText':'zoneText';
    if(key==='back')return go(state,target,index);
    if(key==='enter'){
      if(device){
        const id=readDevice(state)[0],baseline=deviceSamples.findIndex(row=>row[0]===id);
        if(baseline<0)return {...go(state,target,index),benchLabels:{...state.benchLabels,[Number(id)]:state.textDraft.trimEnd()}};
        return {...go(state,target,index),deviceLabels:{...state.deviceLabels,[baseline]:state.textDraft.trimEnd()}};
      }
      return {...go(state,target,index),zoneLabels:{...state.zoneLabels,[index]:state.textDraft.trimEnd()}};
    }
    if(key==='left'||key==='right')return {...state,suggestedText:false,textCursor:(state.textCursor+(key==='left'?19:1))%20,lastTextKey:null};
    const choices=textKeys[numKeys.indexOf(key)];
    if(!choices)return state;
    const now=Date.now();
    const same=key===state.lastTextKey&&now-state.textAt<2000;
    const pos=same?state.textCursor:state.lastTextKey?(state.textCursor+state.textSpan)%20:state.textCursor;
    const pick=same?(state.textPick+1)%choices.length:0,token=choices[pick].slice(0,20-pos);
    let draft=state.suggestedText?' '.repeat(20):state.textDraft;
    if(same&&token.length<state.textSpan)draft=draft.slice(0,pos)+''.padEnd(state.textSpan,' ')+draft.slice(pos+state.textSpan);
    return {...state,suggestedText:false,textCursor:pos,lastTextKey:key,textPick:pick,textAt:now,textSpan:token.length,
      textDraft:draft.slice(0,pos)+token+draft.slice(pos+token.length)};
  }
  if((screen==='zoneText'||screen==='deviceText')&&(key==='left'||key==='right')){
    const type=screen==='zoneText'?'zone':'device';
    // Only the generated bench name is replaceable. A saved label (even
    // a deliberately blank one) always opens for in-place cursor editing.
    const address=type==='device'&&index>=deviceSamples.length?Number(readDevice(state)[0]):null;
    const suggestedText=address!==null&&state.benchLabels[address]===undefined&&(address!==20||state.deviceLabels[3]===undefined);
    return {...go(state,type==='zone'?'zoneTextEdit':'deviceTextEdit',index),suggestedText,textDraft:labelFor(state,type).padEnd(20,' '),textCursor:0,lastTextKey:null};
  }
  if(screen==='editDevices'&&index<stored(state).length&&(key==='left'||key==='right'))return go(state,'deviceText',index);
  if(screen==='deviceText'&&(key==='back'||key==='enter'))return go(state,'editDevices',index);
  if(screen==='zoneText'&&(key==='up'||key==='down'))return go(state,'zoneText',(index+(key==='up'?19:1))%20);
  if(key==='demo-spare'){
    const rows=getBench(state),old=rows.find(p=>p.address===20);
    const next=readMorleyBench([...rows.filter(p=>p!==old),{...old,address:20,fitted:!old?.fitted,learned:old?.learned===true}]);
    return {...syncRows(state,next),learnNotice:''};
  }
  if(screen==='learnConfirm'&&state.role==='al3'&&key==='nine'){
    const result=learnMorleyBench(getBench(state));
    return {...go(syncRows(state,result.rows),'learnSummary'),added:result.added,removed:result.removed};
  }
  if(screen==='ledTest'||screen==='lcdTest'){
    const count=screen==='ledTest'?commonLamps.length+zoneLamps.length:3;
    if(key==='back')return go(state,'testMenu');
    if(key==='enter')return {...state,index:(index+1)%count};
    return state;
  }
  if(screen==='clockTime'||screen==='clockDate'){
    const field=screen==='clockTime'?'time':'date';
    if(key==='back')return {...go(state,'clock'),clockNotice:'Demo edit cancelled.'};
    if(key==='left')return {...state,draft:state.draft.slice(0,-1)};
    if(key==='nine'&&state.draft.length===(field==='time'?4:6)){
      const valid=field==='time'?validTime(state.draft):validDate(state.draft);
      return {...go(state,'clock'),clock:valid?{...(state.clock||initialClock),[field]:state.draft}:state.clock,
        clockNotice:valid?'Demo '+field+' saved.':'Invalid Value Entered !'};
    }
    const n=numKeys.indexOf(key);
    if(n>=0&&state.draft.length<(field==='time'?4:6))return {...state,draft:state.draft+n};
    return state;
  }
  if(screen==='setupDate'){
    if(key==='left'||key==='right')return {...state,formatDraft:1-state.formatDraft};
    if(key==='nine')return {...go(state,'commission'),dateFormat:state.formatDraft};
    if(key==='back')return go(state,'commission');
    return state;
  }
  if(screen==='learnSummary'||screen==='learnDetails'){
    if(key==='up'||key==='down'){
      const step=screen==='learnSummary'?0:index+1;
      const next=(step+(key==='up'?2:1))%3;
      return go(state,next?'learnDetails':'learnSummary',next?next-1:0);
    }
  }
  if(screen==='zoneState'&&state.role==='al2'){
    if(key==='up'||key==='down'){
      const testZone=state.testZone===1?2:1;
      return {...state,testZone,testPick:state.onTest.includes(testZone)};
    }
    if(key==='left'||key==='right')return {...state,testPick:!state.testPick};
    if(key==='enter')return {...state,onTest:state.testPick?[...new Set([...state.onTest,state.testZone])]:state.onTest.filter(z=>z!==state.testZone),
      tested:state.testPick?state.tested:state.tested.filter(z=>z!==state.testZone)};
    if(key==='demo-detector')return {...state,tested:[...new Set([...state.tested,state.testZone])]};
  }
  if(screen==='stopConfirm'&&state.role==='al2'&&key==='enter')return {...go(state,'zonesMenu'),onTest:[],tested:[]};
  if (key==='demo-normal') return {...go(state,'normal'),fault:false,disabledSample:false};
  if (key==='demo-fault') return {...go(state,'zone'),fault:true,disabledSample:false};
  if (key==='demo-disabled') return {...go(state,'summary'),fault:false,disabledSample:true,disabledZoneIndex:0};
  if(state.disabledSample){
    if(screen==='summary'&&(key==='nine'||key==='enter'))return go(state,'disabledTotals');
    if(screen==='disabledTotals'){
      if(key==='right')return go(state,'disabledPanel');
      if(key==='down')return go(state,'disabledZones');
      if(key==='back'||key==='left')return go(state,'summary');
      return state;
    }
    if(screen==='disabledPanel'&&(key==='left'||key==='back'))return go(state,key==='back'?'summary':'disabledTotals');
    if(screen==='disabledZones'){
      if(key==='right'&&!disabledZones[index].full)return {...go(state,'disabledPoints'),disabledZoneIndex:index};
      if(key==='left'||key==='back')return go(state,key==='back'?'summary':'disabledTotals');
    }
    if(screen==='disabledPoints'&&(key==='left'||key==='back'))return go(state,key==='back'?'summary':'disabledZones',key==='back'?0:state.disabledZoneIndex);
    if(screen==='disabledPanel'||screen==='disabledZones'||screen==='disabledPoints'||screen==='disabled'){
      if(key==='up'||key==='down'){
        const count=screen==='disabledPanel'?disabledPanel.length:screen==='disabledZones'?disabledZones.length:screen==='disabledPoints'?disabledZones[state.disabledZoneIndex].points.length:disabledRecords.length;
        return {...state,index:Math.max(0,Math.min(count-1,index+(key==='down'?1:-1)))};
      }
    }
  }
  if (key==='demo-menu') return {...go(state,'readMenu'),readOnly:true};
  if (key==='back') {
    if(screen==='learnConfirm')return {...go(state,'loopMenu'),learnNotice:'Learn cancelled. Stored inventory unchanged.'};
    if(screen==='learnDetails')return go(state,'loopMenu');
    if(screen==='clock')return go(state,'userMenu');
    if(screen==='commissionMore')return go(state,'commission');
    const parent={zoneText:'commission',loopMenu:'commission',editDevices:'loopMenu',learnConfirm:'loopMenu',learnSummary:'loopMenu',testMenu:'userMenu',zonesMenu:'testMenu',zoneState:'zonesMenu',stopConfirm:'zonesMenu'};
    if(parent[screen])return go(state,parent[screen]);
    if (readScreens.includes(screen)) return go(state,moreScreens.includes(screen)?'viewMore':'view');
    if (screen==='view' || screen==='viewMore') return go(state,state.readOnly?'readMenu':'userMenu');
    if (screen==='readMenu') return {...go(state,status(state)),readOnly:false};
    if (screen !== 'normal' && screen !== 'summary') return go(state,status(state));
    return state;
  }
  if (screen==='zone' && key==='right') return go(state,'point',index);
  if (screen==='point' && key==='right') return go(state,'location',index);
  if (screen==='location' && key==='left') return go(state,'point',index);
  if (screen==='point' && key==='left') return go(state,'zone',index);
  if((screen==='commission'||screen==='commissionMore')&&state.role==='al3'){
    if(key==='up'||key==='down')return go(state,screen==='commission'?'commissionMore':'commission');
    if(screen==='commission'&&key==='one')return {...go(state,'setupDate'),formatDraft:state.dateFormat};
    if(screen==='commission'&&key==='three')return go(state,'loopMenu');
    if(screen==='commission'&&key==='four')return go(state,'zoneText');
    if(screen==='commission'&&key==='five')return {...go(state,'userMenu'),role:'al2'};
  }
  if(screen==='loopMenu'&&state.role==='al3'){
    if(key==='one')return go(state,'editDevices');
    if(key==='two')return {...go(state,'learnConfirm'),learnNotice:''};
  }
  if(screen==='userMenu'&&state.role==='al2'&&key==='one')return state.onTest.length?{...state,deviceNotice:'Finish the fictional test before changing practice access.'}:go(state,'commissionPrompt');
  if(screen==='userMenu'&&state.role==='al2'&&key==='two')return go(state,'testMenu');
  if(screen==='userMenu'&&state.role==='al2'&&key==='three')return {...go(state,'clock'),clockNotice:''};
  if(screen==='clock'&&state.role==='al2'&&(key==='one'||key==='two'))return {...go(state,key==='one'?'clockTime':'clockDate'),draft:'',clockNotice:''};
  if(screen==='testMenu'&&state.role==='al2'){
    if(key==='one'||key==='two')return go(state,key==='one'?'ledTest':'lcdTest');
    if(key==='three')return go(state,'zonesMenu');
  }
  if(screen==='zonesMenu'&&state.role==='al2'){
    if(key==='one')return {...go(state,'zoneState'),testZone:1,testPick:state.onTest.includes(1)};
    if(key==='two')return go(state,'stopConfirm');
  }
  if (screen==='readMenu' && key==='five') return go(state,'view');
  if (screen==='userMenu' && state.role==='al2' && key==='five') return {...go(state,'view'),readOnly:false};
  if (screen==='view' || screen==='viewMore') {
    const next=(screen==='view'?{one:'devices',two:'log',three:'viewFaults',four:'disabled',five:'service'}:{six:'count',seven:'volts',eight:'version'})[key];
    if(next) return go(state,next);
    if (key==='up' || key==='down') return go(state,screen==='view'?'viewMore':'view');
  }
  if (screen==='viewFaults' && fault && key==='right') return go(state,'viewFaultText',index);
  if (screen==='viewFaultText' && key==='left') return go(state,'viewFaults',index);
  if (key!=='up' && key!=='down') return state;
  const length=screen==='editDevices'?editableRows(state).length:screen==='devices'?stored(state).length:screen==='volts'?voltageSamples.length:screen==='log'?log(fault,state.disabledSample).length:(fault && (screen==='zone'||screen==='viewFaults'))?points.length:0;
  if (!length) return state;
  return {...state,index:Math.min(length-1,Math.max(0,index+(key==='up'?-1:1)))};
}

function view(state) {
  const {screen,index,fault} = state;
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fire',active:false,color:'red'},
    {label:'Fault',active:fault,color:'yellow'},
    {label:'Disablement',active:state.disabledSample,color:'yellow'},
    {label:'Test',active:state.onTest.length>0,color:'yellow'},
  ];
  const display = (title,lines,note,selectedRow=null,current='') => ({title,lines,note:state.deviceNotice||note,indicators,selectedRow,current});
  const clock=state.clock||initialClock;
  const df=dateObject(clock.date), [dd,mm,yy]=split(clock.date);
  const dateOrder=state.dateFormat?[mm,dd]:[dd,mm];
  const now=df.toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})+' '+[...dateOrder,'20'+yy].join('/')+' '+printTime(clock.time)+':00';
  if (screen==='normal') return display('Normal display',[now,'All devices inside working limits'],
    'Load a fictional zone fault or start the already-authorised read-only menu exercise.');
  if(screen==='summary'&&state.disabledSample)return {...display('Status summary',[
    'FIRES:0  FAULTS:0','<DISABLED:'+disabledRecords.length+'>  IN TEST:'+state.onTest.length+'  9:Details'],
    'Fictional pre-existing disablement records selected; no setting is changed.',1,'Disabled records'),numericKeys:['nine']};
  if(screen==='disabledTotals')return display('Disablement summary',[
    'TOTAL PANEL DISABLED: '+disabledPanel.length+'  →:Panel Events',
    'TOTAL ZONES DISABLED: '+disabledZones.length+'  ↓:Zone Details'],
    'Separate panel-wide events from affected zones in this read-only example.');
  if(screen==='disabledPanel'){
    const r=disabledPanel[index];
    return display('Panel disablements',['DISABLED '+padded(index+1,2)+'/'+padded(disabledPanel.length,2)+' '+r.time,r.text],
      'Fictional readout. Left returns to counts; X returns to status.');
  }
  if(screen==='disabledZones'){
    const z=disabledZones[index];
    return display('Zone disablements',['DISABLED ZONE '+z.zone+' '+padded(index+1,2)+'/'+padded(disabledZones.length,2),(state.zoneLabels[Number(z.zone)-1]??z.location)+' · '+(z.full?'ZONE FULLY DISABLED':'→:Device Details')],
      'Full zone vs partially affected zone. Up/Down browses; Right opens the partial zone’s fictional points.');
  }
  if(screen==='disabledPoints'){
    const z=disabledZones[state.disabledZoneIndex],r=z.points[index];
    return display('Point disablements',['DISABLED '+padded(index+1,2)+'/'+padded(z.points.length,2)+' Z'+z.zone+' L1 A'+r.address+' '+r.type+' '+r.time,state.deviceLabels[deviceSamples.findIndex(row=>row[0]===r.address)]??r.text],
      'Read-only fictional point records; Left returns to the same zone.');
  }
  if (screen==='summary') return display('Status summary',['FIRES:0   <FAULTS:2>','DISABLED:0   IN TEST:'+state.onTest.length],
    'The summary counts describe the demo only. Use the Zone fault sample to revisit the latest device.',0,'Faults: 2');
  if(screen==='readMenu')return {...display('Read-only menu exercise',['5:View Mode'],'This shortcut opens the sample reports only and does not change the practice access mode.',0,'View Mode'),options:[['5','View Mode']],selectedOption:'5'};
  if(screen==='commissionPrompt')return display('FINDR · Level 3 practice',['Start fictional engineer mode?','✓ Confirm   X Cancel'],'Training-only confirmation. No real access code requested. Existing demo records and clock are kept.');
  if(screen==='userMenu')return {...display('Level 2 menu',['1:Commission  2:Test  3:Clock','4:Disable/Enable  5:View Mode'],
    'The practice selector opens this menu without access credentials.',0,'Level 2 menu'),options:userOptions,selectedOption:'5'};
  if(screen==='testMenu')return {...display('Test',['1:LEDs 2:LCD 3:Zones','4:Outputs 5:Buzzer'],'LEDs and LCD are silent visual exercises. Zones is the existing fictional test; outputs and buzzer are reference only.'),options:testOptions};
  if(screen==='ledTest'){
    const all=[...commonLamps,...zoneLamps],active=all[index];
    return {...display('LED Test',[active,'Sample '+(index+1)+' / '+all.length+' · ✓ Next · X Exit'],
      'FINDR shows the documented automatic lamp sequence as static, manually stepped frames to avoid flashing.'),
      indicators:all.map(label=>({label,color:label==='Power'?'green':label==='Fire'||label.startsWith('Zone ')?'red':'yellow',active:label===active}))};
  }
  if(screen==='lcdTest'){
    const samples=['01234567890123456789','ABCDEFGHIJKLMNOPQRST','!?#+%/=:-.!?#+%/=:-.'];
    return display('LCD Test',[samples[index],samples[index],'✓ Next · X Exit'],'Static examples of the documented display-character test, without flashing.');
  }
  if(screen==='clock')return {...display('Clock',['Time '+printTime(clock.time),'Date '+printDate(clock.date)],
    state.clockNotice||'Pick Time or Date to edit the in-memory demo clock; prior history and device time are unchanged.'),
    options:clockOptions};
  if(screen==='clockTime'||screen==='clockDate')return {...display(screen==='clockTime'?'Enter New Time':'Enter New Date',
    [screen==='clockTime'?printTime(state.draft):printDate(state.draft),'← BackSp · 9 Confirm · X Exit'],
    'Enter the full numeric value, then press 9. Back cancels without saving.',0),clockEntry:true,numericKeys:['zero','nine']};
  if(screen==='setupDate')return {...display('Setup',['Date Format = '+dateFormat[state.formatDraft],'←→ Change · X Exit · 9 Save & Exit'],
    'FINDR only changes the date presentation in this example; other setup options are not simulated.',0),numericKeys:['nine']};
  if(screen==='zonesMenu')return {...display('Zones',['1:Set-up Zone Tests','2:Stop All Zone Tests'],'Select a fictional zone test or clear the demo test.'),options:zoneOptions};
  if(screen==='zoneState')return display('WALK TEST',['Zone '+state.testZone+': '+(state.testPick?'IN TEST - NO SOUNDERS':'NOT IN TEST'),
    state.tested.includes(state.testZone)?'Demo detector tested.':state.onTest.includes(state.testZone)?'Zone test active':'Zone test inactive'],
    'Up/Down selects the zone. Left/Right changes the practice choice; ✓ confirms.',0,'Zone '+state.testZone);
  if(screen==='stopConfirm')return display('Stop all Zones in Walk Test?',['✓:Confirm   X:Cancel'],'Confirm to end the fictional exercise.');
  if(screen==='commission'||screen==='commissionMore'){
    const options=screen==='commission'?commissionOptions:commissionMore;
    return {...display('Commission',options.map(([id,label])=>id+':'+label),
      'Up/Down changes the menu page. Demo date presentation, loop records and zone labels are available. 5 returns to Level 2.'),options,page:screen==='commission'?1:2};
  }
  if(screen==='loopMenu')return {...display('Loop',['1:Edit Devices 2:Learn'],
    [state.learnNotice,'020 is '+(state.spareOnLoop?'staged present':'staged absent')+' · '+(state.learned?'stored':'vacant')+'.',
      'FINDR bench controls stage changes; Learn applies them; Edit Devices verifies stored points.'].filter(Boolean).join(' ')),options:loopOptions};
  if(screen==='editDevices'){
    if(readDevice(state)[1]==='VAC')return display('Edit Devices',['020 · Vacant','Loop 1 · Stored inventory only'],'A FINDR marker, not a claim about physical equipment.',0);
    const [id,type]=readDevice(state);
    return display('Edit Devices',['[Device '+id+' – '+type+'] Zone-'+(['01','02','04'][index]||'04'),
      labelFor(state,'device'),'↑/↓ Browse · ←/→ Edit · X Exit'],
      'Only the fictional location label can be edited. No circuit settings can change.',0);
  }
  if(screen==='deviceText')return display('Device Location Text',['[Add '+readDevice(state)[0]+'] Text = '+labelFor(state,'device'),
    '←/→ Change · ✓ / X Return'],'Only the demo label changes.');
  if(screen==='zoneText')return display('Zone Text',['Zone '+(index+1)+' : '+labelFor(state,'zone'),'↑/↓ More Zones · ←/→ Edit Text · X Exit'],
    'Browse all 20 fictional zones, or edit a location label.');
  if(isText(state)){
    const cursor=' '.repeat(state.textCursor)+'^';
    return {...display(screen==='zoneTextEdit'?'Edit Zone Text':'Edit Device Location Text',
      ['['+state.textDraft+']',' '+cursor,'2–9 A–Z · 0 Words · ←/→ Move · ✓ Done · X Cancel'],
      state.suggestedText?'Type to replace the suggested name or use arrows to edit it.':'Fictional text only, up to 20 characters. Tap a number again to cycle its letters.'),numericKeys:['zero','nine']};
  }
  if(screen==='learnConfirm'){
    const r=learnMorleyBench(getBench(state));
    return {...display('Loop · Learn Devices?',[r.added+r.removed?'Staged: '+r.added+' added · '+r.removed+' removed':'No staged inventory change','9 Confirm · X Cancel'],
      'Only fictional detector records will change.'),numericKeys:['nine']};
  }
  if(screen==='learnSummary')return display('LEARN',['Added:'+padded(state.added,3)+' Removed:'+padded(state.removed,3),'Changed:000','↑/↓ Details · X Exit'],
    'Original baseline records are unchanged. Open details to compare the total.');
  if(screen==='learnDetails'){
    const rows=stored(state),n=rows.length;
    const count=type=>padded(rows.filter(row=>row[1]===type).length,2);
    return display('Learn Details · '+(index===0?'Modules':'Sensors'),['[Loop1] TOTAL '+n,
      index===0?'MCP '+count('MCP')+' · MON 00 · SDR 00 · RLY 00':'ION 00 · OPT '+count('OPT')+' · TMP '+count('TMP')+' · MLT 00',
      '↑/↓ More · X Exit'],'Fictional aggregate counts; Edit Devices verifies the individual stored record.');
  }

  if (screen==='view') return {...display('View Mode',['[U0 View]   1:Devices   2:Log   3:Faults','4:Disabled   5:Service Info  ↓ More'],
    'Use the number keys. Down or Up changes page. X returns to the user menu.',0,'View page 1 of 2'),options:pageOne,page:1};
  if (screen==='viewMore') return {...display('View Mode · more',['[U0 View]   6:Alarm Count','7:Voltages   8:Version'],
    'Press 6, 7 or 8 to view sample data. Up or Down switches back to page one.',0,'View page 2 of 2'),options:pageTwo,page:2};
  if (screen==='devices'){
    const [id,type,level]=readDevice(state);
    return display('View Devices',[`[L1 ${type==='MCP'?'Module':'Sensor'} ${id}] Type ${type}  Level ${level}`,labelFor(state,'device')+' · X:Exit'],
      'This is a one-loop panel, so there is no loop prompt. Up/Down browses sample points.',0,'Loop 1 '+(type==='MCP'?'module ':'sensor ')+id);
  }
  if(screen==='disabled'&&state.disabledSample){
    const r=disabledRecords[index];
    return display('View Disablements',['DISABLED '+padded(index+1,2)+'/'+padded(disabledRecords.length,2)+' '+r.meta+' '+r.time,r.text],
      'Browse the fictional records using Up/Down. X returns to View. Nothing here changes device state.',0,'Record '+(index+1));
  }
  if(screen==='disabled') return display('View Disablements',['The system has no disablements present','X:Exit'],
    'Status only. No device states can be changed.',0,'No disablements');
  if(screen==='service') return display('Service Info',['Next Service Due: 01/03/27','FINDR DEMO SITE · DEMO SERVICE DESK'],
    'Fictional service information, with no real contact details.',0,'Next service 01/03/27');
  if(screen==='count') return display('Alarm Count',['Current Alarm Count is 03','X:Exit'],
    'Read-only fictional count. X returns to page two.',0,'Alarm count 03');
  if(screen==='volts') return display('Voltages',['[U0 VOLTS] '+voltageSamples[index],'↑ ↓ Browse  X:Exit'],
    'Illustrative readings only. These are not thresholds or diagnostic advice.',0,voltageSamples[index]);
  if(screen==='version') return display('Version',['[U0 VERSION] System: sample 3.00','Loop: sample Apollo 6.02 · X:Exit'],
    'Fictional software example, not a ruling on any installed firmware.',1,'Sample loop software');
  if (screen==='log') {
    const event = log(fault,state.disabledSample)[index];
    return display('Event Log',[`[LOG ${padded(index+1,3)}/512]   02/12/26 ${event.time}`,event.text],
      'Entry 001 is newest. 512 is the documented log capacity, not the number of events in this fictional exercise. X returns to View.',1,'Event '+padded(index+1,3));
  }
  if (screen==='viewFaults' && !fault) return display('View Faults',['The system has no faults present','X:Exit'],'X returns to View.',0,'No faults');
  const original=points[index],point={...original,location:state.zoneLabels[Number(original.zone)-1]??original.location,point:state.deviceLabels[deviceSamples.findIndex(row=>row[0]===original.address)]??original.point};
  if (screen==='zone') return display('Zone fault',[
    `IN FAULT  ZONE ${point.zone} ${index+1}/${points.length}`,point.location,
  ],'↑ or ↓ changes the zone. → reads the point. X returns to the summary.',0,'Zone '+point.zone);
  const viewFault=screen==='viewFaults'||screen==='viewFaultText';
  // A zone drill-down has one fault in that zone. In View Faults the same
  // packet is presented as one item of the panel-wide list.
  const heading = `FAULT  ${viewFault ? padded(index+1,2)+'/02' : '01/01'}   Z${point.zone} L1 A${point.address} ${point.type} ${point.time}`;
  if (screen==='location'||screen==='viewFaultText') return display('Location text',[heading,point.location+' · '+point.point],
    'Location labels are fictional. ← returns to the point details.',1,point.location);
  return display(viewFault?'View Faults':'Point detail',[heading,'NO REPLY FROM DEVICE'],
    viewFault?'↑ and ↓ scroll the list. → reads location text. X returns to View.'
      :'→ reads location text. ← returns to the zone. X returns to the summary.',0,'Address '+point.address);
}

export const trainer = {
  id:'morley-dimension-dx',menuMapId:'morley-dimension-dx',title:'Morley-IAS Dimension DX · DX1e-20S',category:'Fire',packId:'morley-ias-fire',
  fascia:'morley-dimension-20s',
  image:'morley-ias-dimension-dx-series.webp',
  scope:'Dimension DX1e-20S (20-zone compact model), operator manual Rev 5 baseline 3.00 or later. Cream 20-zone fascia with green LCD. Practice roles, fictional walk tests and Apollo bench device learning; not DX ConneXion.',
  source:{
    title:'Morley-IAS Dimension Series User Manual 996-148-000-5, Rev 5',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-Series-Fire-Control-Panel-User-Guide.pdf',
  },
  sources:[{title:'Morley-IAS Dimension Series Product Manual 996-147-000-4, Rev 4',url:product}],
  roles,controlAvailable,
  controls:[
    {id:'enter',label:'✓'},{id:'nine',label:'9'},{id:'zero',label:'0'},
    {id:'demo-detector',label:'Trigger selected demo detector',demo:true},
    {id:'demo-fit-detector',label:'Fit demo detector · Loop 1',demo:true},
    {id:'demo-fit-heat',label:'Fit heat detector · Loop 1',demo:true},
    {id:'demo-fit-mcp',label:'Fit call point · Loop 1',demo:true},
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},
    {id:'back',label:'X'},{id:'five',label:'5'},{id:'two',label:'2'},{id:'three',label:'3'},
    ...[['one',1],['four',4],['six',6],['seven',7],['eight',8]].map(([id,label])=>({id,label:String(label)})),
    {id:'demo-normal',label:'Normal sample',demo:true},
    {id:'demo-fault',label:'Zone fault sample',demo:true},
    {id:'demo-disabled',label:'Load fictional disablement records',demo:true},
    {id:'demo-menu',label:'Read-only menu exercise',demo:true},
  ],
  workflows:[
    {mapNode:'learn',label:'Fit, remove and learn fictional loop devices',description:'In Engineer practice pick 3 Loop(s). Stage test detectors with the separate FINDR bench controls. Use 2 Learn and 9 to confirm or X to cancel. Read the differences and browse loop totals using the arrows.',pdfPage:64,sourceUrl:product+'#page=64'},
    {mapNode:'edit-devices',label:'Check the stored loop record',description:'In Engineer practice pick 3 Loop(s), then 1 Edit Devices and browse the fictional addresses. Stored rows reflect the result of Learn. Only fictional location text is editable.',pdfPage:55,sourceUrl:product+'#page=55'},
    {mapNode:'edit-device-text',label:'Rename a fictional device location',description:'In Edit Devices, select a stored example and open its Text option. The keypad edits the demo label without changing any circuit setting.',pdfPage:55,sourceUrl:product+'#page=55'},
    {mapNode:'zones-label',label:'Browse and rename fictional zones',description:'Use Commission → Zones to browse the compact panel’s 20 demo zones and practise saving or cancelling a location label.',pdfPage:66,sourceUrl:product+'#page=66'},
    {mapNode:'date-format',label:'Change only the demo date presentation',description:'In Engineer practice pick 1 Setup. Use Left or Right to switch the sample format, then 9 to save or X to cancel. No other settings are simulated.',pdfPage:52,sourceUrl:product+'#page=52'},
    {mapNode:'clock',label:'Set the in-memory demo clock',description:'In Level 2 pick 3 Clock, then 1 Time or 2 Date. Enter a complete example value, press 9 to confirm or X to discard. No device setting or history changes.',pdfPage:31},
    {mapNode:'led-test',label:'Check the visual fascia indicators',description:'In Level 2 pick 2 Test then 1 LEDs. The tick steps through static simulated frames; X finishes and restores scenario indication.',pdfPage:28},
    {mapNode:'lcd-test',label:'Compare LCD character samples',description:'Pick 2 Test then 2 LCD. Use the tick to compare sample patterns or X to stop. No flashing or sound is played.',pdfPage:28},
    {label:'Read an affected zone and point',description:'Load the Zone fault sample. Read the zone, press → for the point address, and press → again for the location text.',pdfPage:19},
    {label:'Browse the numbered View menu',description:'Start the read-only menu exercise, then choose 5 for View. Use 3 for faults or 2 for the historical event log.',pdfPage:36},
    {label:'Use View page two',description:'Use the arrows to open the second page. Press 6 for alarm count, 7 for voltages or 8 for version.',pdfPage:41},
    {label:'Start or clear a fictional zone walk test',description:'Choose Level 2, 2 Test → 3 Zones. Use Set-up Zone Tests for the highlighted zone or Stop All Zone Tests to finish; confirm with the tick key.',pdfPage:29},
    {mapNode:'disabled-summary',label:'Inspect existing fictional disablements',description:'Load the fictional record sample. Separate panel-wide and zone counts, compare the full and partial zones, and inspect existing point records. No disable/enable operation is simulated.',pdfPage:20},
    {label:'Read newest-first event history',description:'Entry 001 is newest. Use the arrow keys to compare records; X returns to View.',pdfPage:39},
  ],
  initialState,press,view,benchRoster,
  resolveReport(id,result,title){
    // Map navigation must never accept pending changes to the saved site.
    if(['learn-summary','learn-modules','learn-sensors'].includes(id)&&(result.added||result.removed))return null;
    return view(result).title.startsWith(title)?result:null;
  },
  labelDirectory:s=>directory('morley-dimension-dx',stored(s).map(([address,type],index)=>({
    id:address,address,loop:1,zone:[1,2,4][index]||4,type:typeNames[type],label:labelFor({...s,index,screen:'devices'},'device')
  })),{title:'Morley Dimension DX',limit:20,note:'Applied point and zone text. Use the simulated Commission menu to edit.',zones:Array.from({length:20},(_,index)=>({id:index+1,label:labelFor({...s,index},'zone')}))}),
  benchHint:'Fit or unfit sample detectors and call points below. In the simulated Engineer menu, use Loop(s) → Learn to apply the staged changes. Edit Devices shows the learned points and supports location text.',
  savedPractice:{
    key:'findr-morley-dimension-apollo-bench-v1',atomic:true,
    benchMutation:(key,state)=>benchAction(key)||key==='nine'&&state.screen==='learnConfirm'||key==='enter'&&isText(state),
    snapshot:s=>({v:1,rows:getBench(s),benchLabels:s.benchLabels,deviceLabels:s.deviceLabels,zoneLabels:s.zoneLabels}),
    restore:r=>{
      const s=syncRows(initialState(),readMorleyBench(r?.v===1?r.rows:[]));
      for(const row of getBench(s))if(row.learned&&typeof r?.benchLabels?.[row.address]==='string')s.benchLabels[row.address]=r.benchLabels[row.address].slice(0,20);
      for(let i=0;i<20;i++)if(typeof r?.zoneLabels?.[i]==='string')s.zoneLabels[i]=r.zoneLabels[i].slice(0,20);
      for(const idx of [0,1,2,3])if(typeof r?.deviceLabels?.[idx]==='string')s.deviceLabels[idx]=r.deviceLabels[idx].slice(0,20);
      return s;
    },
  },
  reset:s=>({...initialState(s.role),benchRows:s.benchRows,learned:s.learned,spareOnLoop:s.spareOnLoop,benchLabels:s.benchLabels,deviceLabels:s.deviceLabels,zoneLabels:s.zoneLabels}),
};
