const guide='https://kentec.co.uk/wp-content/uploads/2019/04/Man-1169GEN-Taktis-Generic-EN-Operation-Manual-Rev.01.pdf';
const commissioning='https://www.spy-shop.ro/media/custom/upload/_RO_Manual_de_instalare_Centrala_de_incendiu_analog-adresabila_Kentec_Taktis_TABED23110A1.pdf';
const infoPages=Object.freeze([
 Object.freeze([['File Manager','Online'],['LED Controller','Online'],['Configuration Manager','Online'],['Event Log','Online'],['Loop Controller','Online'],['GUI software version','TRAIN-2.4']].map(Object.freeze)),
 Object.freeze([['System Board A firmware','TRAIN-1.6'],['System Board B firmware','TRAIN-1.3'],['Board C software version','TRAIN-1.1'],['Board D software version','Not fitted'],['Board E software version','Not fitted'],['Board F software version','Not fitted']].map(Object.freeze)),
 Object.freeze([Object.freeze(['Alarm counter','2'])]),
]);
const events=Object.freeze([
 ['e1','09:27:18','Fault','Sample stair smoke','No reply',2,3,'201'],
 ['e2','09:14:05','Fire','Sample exit call point','Fire recorded',1,1,'103'],
 ['e3','08:59:42','Fault','Sample plant monitor','No reply',2,3,'202'],
 ['e4','08:42:11','Fire','Sample lobby smoke','Fire recorded',1,1,'101'],
].map(Object.freeze));
const eventKinds=Object.freeze(['Fire','Fault','All']);
const types=Object.freeze(['Smoke detector','Heat detector','Call point','Monitor module']);
const rows=Object.freeze([
 ['101',1,1,types[0],'Sample lobby smoke','Normal'],
 ['102',1,2,types[1],'Sample workshop heat','Normal'],
 ['103',1,1,types[2],'Sample exit call point','Normal'],
 ['201',2,3,types[0],'Sample stair smoke','No reply'],
 ['202',2,3,types[3],'Sample plant monitor','Normal'],
 ['203',2,2,types[1],'Sample store heat','Normal'],
].map(Object.freeze));
// MAN-1169GEN Rev 01, printed p10 / PDF p12: six arrow fields, Cancel, Apply.
const clockFields=Object.freeze(['hour','minute','second','day','month','year']);
const clockDefault=Object.freeze({hour:9,minute:30,second:0,day:15,month:6,year:2026});
const pad=n=>String(n).padStart(2,'0');
const clockText=c=>pad(c.day)+'/'+pad(c.month)+'/'+c.year+' · '+pad(c.hour)+':'+pad(c.minute)+':'+pad(c.second);
const days=({year,month})=>new Date(Date.UTC(year,month,0)).getUTCDate();
function adjustClock(draft,field,step){
 const limits={hour:[0,23],minute:[0,59],second:[0,59],day:[1,days(draft)],month:[1,12],year:[2000,2099]};
 const [min,max]=limits[field], n=draft[field]+step;
 const next={...draft,[field]:n>max?min:n<min?max:n};
 next.day=Math.min(next.day,days(next));
 return next;
}
// MAN-1169GEN Rev 01 printed p11 / PDF p13. Demonstration layout and
// brightness presets are FINDR choices; this is not a live lamp or sound test.
const manualBrightness=[80,100,115];
const demoLamps=['Fire','General Fault','System Fault','General Disablement','Power','Test'];
const lcdSamples=['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789'];
const initialState=(role='l2')=>({role,screen:'controls',by:'loop',value:1,types:[],selected:null,infoPage:0,eventKind:'All',selectedEvent:null,clock:{...clockDefault},clockDraft:null,clockNotice:'',visualTest:'none',keypressPreview:false,brightnessMode:'auto',brightness:100});
const visible=s=>rows.filter(r=>(s.by==='loop'?r[1]:r[2])===s.value&&(!s.types.length||s.types.includes(r[3])));
function press(s,key){
 if(key==='role-l1'||key==='role-l2')return {...initialState(key.slice(5)),clock:s.clock,brightnessMode:s.brightnessMode,brightness:s.brightness,keypressPreview:s.keypressPreview};
 if(typeof key!=='string')return s;
 if(s.role!=='l2'&&s.screen!=='panel-tests'&&!(s.screen==='controls'&&key==='panel-tests'))return s;
 if(s.screen==='panel-tests'){
   if(key==='back')return {...s,screen:'controls',visualTest:'none'};
   if(key==='visual:leds'||key==='visual:lcd'||key==='visual:buzzer'||key==='visual:stop')return {...s,visualTest:key==='visual:stop'?'none':key.slice(7)};
   return s;
 }
 if(s.screen==='gui'){
   if(key==='back')return {...s,screen:'controls'};
   if(key==='keypress-preview')return {...s,keypressPreview:!s.keypressPreview};
   if(key==='brightness:auto'||key==='brightness:manual')return {...s,brightnessMode:key.slice(11)};
   if((key==='brightness:up'||key==='brightness:down')&&s.brightnessMode==='manual'){
     const i=manualBrightness.indexOf(s.brightness)+(key.endsWith('up')?1:-1);
     return i>=0&&i<manualBrightness.length?{...s,brightness:manualBrightness[i]}:s;
   }
   return s;
 }
 if(s.screen==='clock'){
   if(key==='back'||key==='clock-cancel')return {...s,screen:'controls',clockDraft:null,clockNotice:'Draft cancelled'};
   if(key==='clock-apply')return {...s,screen:'controls',clock:s.clockDraft,clockDraft:null,clockNotice:'Demo clock updated'};
   const match=key.match(/^clock:(hour|minute|second|day|month|year):(up|down)$/);
   return match?{...s,clockDraft:adjustClock(s.clockDraft,match[1],match[2]==='up'?1:-1)}:s;
 }

 if(s.screen==='controls'){
   if(key==='set-date-time')return {...s,screen:'clock',clockDraft:{...s.clock},clockNotice:''};
   const screen={'view-devices':'devices','system-info':'info','event-log':'events','panel-tests':'panel-tests','gui-settings':'gui'}[key];
   return typeof screen==='string'?{...s,screen,infoPage:0,eventKind:'All',selectedEvent:null}:s;
 }
 if(s.screen==='info'){
   if(key==='more-info'&&s.infoPage<infoPages.length-1)return {...s,infoPage:s.infoPage+1};
   if(key==='back')return s.infoPage?{...s,infoPage:s.infoPage-1}:{...s,screen:'controls'};
   return s;
 }
 if(s.screen==='event-detail')return key==='back'?{...s,screen:'events'}:s;
 if(s.screen==='events'){
   if(key==='back')return {...s,screen:'controls',selectedEvent:null};
   if(key.startsWith('event-kind:')&&eventKinds.includes(key.slice(11)))return {...s,eventKind:key.slice(11),selectedEvent:null};
   if(key.startsWith('event-detail:')&&events.some(e=>e[0]===key.slice(13)&&(s.eventKind==='All'||e[2]===s.eventKind)))return {...s,screen:'event-detail',selectedEvent:key.slice(13)};
   return s;
 }
 if(key==='back')return {...s,screen:s.screen==='details'?'devices':'controls',selected:s.screen==='details'?s.selected:null};
 if(s.screen==='details')return s;
 if(key==='by-loop'||key==='by-zone')return {...s,by:key.slice(3),value:1,selected:null};
 if(key.startsWith('value:')){
   const n=Number(key.slice(6));
   if(Number.isInteger(n)&&n>=1&&n<=(s.by==='loop'?2:3))return {...s,value:n,selected:null};
 }
 if(key.startsWith('type:')&&types.includes(key.slice(5))){
   const name=key.slice(5);
   return {...s,types:s.types.includes(name)?s.types.filter(t=>t!==name):[...s.types,name],selected:null};
 }
 if(key==='all-types')return {...s,types:[],selected:null};
 if(key.startsWith('sel-')&&visible(s).some(r=>r[0]===key.slice(4)))return {...s,selected:key.slice(4)};
 if(key==='more'&&visible(s).some(r=>r[0]===s.selected))return {...s,screen:'details'};
 return s;
}
function view(s){
 const title={controls:'User Controls',devices:'View Devices',details:'More Details',info:'System Information',events:'View Event Log','event-detail':'More Details',clock:'Set Date & Time','panel-tests':'Panel Tests',gui:'GUI Settings'}[s.screen];
 const values=s.by==='loop'?[1,2]:[1,2,3];
 return {...s,title,lines:[title],presentationDemo:true,lampPreview:['leds','buzzer'].includes(s.visualTest)?demoLamps:[],lcdPreview:s.visualTest==='lcd'?lcdSamples:[],effectiveBrightness:s.brightnessMode==='auto'?100:s.brightness,clockText:clockText(s.clock),clockFields:s.clockDraft?clockFields.map(f=>[f,f==='year'?String(s.clockDraft[f]):pad(s.clockDraft[f])]):[],values,typeOptions:types,rows:visible(s),detail:s.screen==='details'?visible(s).find(r=>r[0]===s.selected):null,
  information:infoPages[s.infoPage],infoPageCount:infoPages.length,eventKinds,
  eventRows:events.filter(e=>s.eventKind==='All'||e[2]===s.eventKind),
  eventDetail:s.screen==='event-detail'?events.find(e=>e[0]===s.selectedEvent):null,
  note:'Offline practice. Device, event and software records are read-only samples; the demo clock is temporary and cannot change a real panel, device clock or event timestamps.'};
}
export const trainer={
 id:'kentec-taktis-view-devices',menuMapId:'kentec-taktis',title:'Kentec Taktis',category:'Fire',packId:'kentec-fire',
 fascia:'kentec-taktis-view-devices',image:'kentec-taktis.webp',illustration:'kentec-taktis-devices-training.svg',
 source:{title:'Kentec Taktis Operation Manual · MAN-1169GEN',url:guide},
 scope:'Practise checking controller and software information, reviewing a sample event history, inspecting fictional devices by loop, zone or type, and using the temporary demo clock, visual tests and screen brightness.',
 controls:[{id:'panel-tests',label:'Panel Tests'},{id:'visual:leds',label:'Silent LED preview'},{id:'visual:buzzer',label:'Lamp and buzzer preview'},{id:'keypress-preview',label:'Toggle demo keypress tone'},{id:'visual:lcd',label:'LCD preview'},{id:'visual:stop',label:'Stop preview'},{id:'gui-settings',label:'GUI Settings'},{id:'brightness:auto',label:'Automatic'},{id:'brightness:manual',label:'Manual'},{id:'brightness:up',label:'Increase brightness'},{id:'brightness:down',label:'Decrease brightness'},{id:'set-date-time',label:'Set Date & Time'},{id:'clock-cancel',label:'Cancel'},{id:'clock-apply',label:'Apply'},...clockFields.flatMap(field=>[{id:'clock:'+field+':up',label:'Increase '+field},{id:'clock:'+field+':down',label:'Decrease '+field}]),{id:'system-info',label:'System Information'},{id:'event-log',label:'View Event Log'},{id:'view-devices',label:'View Devices'},{id:'by-zone',label:'Zone'},{id:'sel-101',label:'Sample lobby smoke'},{id:'more',label:'More Details'},{id:'back',label:'Back'}],
 workflows:[{mapNode:'panel-tests',label:'Preview the panel display tests',description:'From User Controls, open Panel Tests. Choose a silent LED preview, a brief demo tone with the lamps, or the LCD character sample. Stop or go Back to leave the preview.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {mapNode:'panel-test-buzzer',label:'Practise the lamp and internal buzzer check',description:'In Panel Tests, tap Lamp & buzzer preview. The sample lamps light and a short browser tone plays if audio is available. This is not a recording of the panel or a sounder test.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {mapNode:'gui-buzzer',label:'Hear what the demo keypress setting changes',description:'In GUI Settings, toggle the demo keypress tone and use the brightness controls to compare it on and off. It clears when you reload the trainer.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {mapNode:'gui-screen',label:'Compare automatic and manual brightness',description:'Open GUI Settings and select Automatic or Manual. The manual buttons select FINDR preset brightness levels for the simulated screen. Automatic is a fixed browser demonstration, not an ambient reading.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {mapNode:'set-date-time',label:'Set the fictional date and time',description:'With Level 2 practice selected, open Set Date & Time. Use the field arrows and choose Apply to keep it for this session, or Cancel to discard the draft. Existing event times do not change.',pdfPage:12,sourceUrl:guide+'#page=12'},{mapNode:'view-devices',label:'Inspect a sample device',description:'With Level 2 practice selected, open View Devices. Pick a loop or zone and one or more types, highlight a device, then press More Details.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {mapNode:'event-log',label:'Trace a sample fault',description:'In Level 2 practice, open View Event Log, choose Fault Events and open More Details on the stair smoke entry.',sourceUrl:commissioning+'#page=83',pdfPage:83},
 {mapNode:'board-firmware',label:'Compare the fictional firmware and fitted boards',description:'Open System Information and tap More. Read the separate firmware and software rows for boards A to F. Not fitted is an inventory entry, not a current alarm.',sourceUrl:commissioning+'#page=82',pdfPage:82},
 {mapNode:'alarm-counter',label:'Check the alarm counter',description:'In Level 2 practice, choose System Information and press More twice to find the sample alarm counter.',sourceUrl:commissioning+'#page=82',pdfPage:82}],
 initialState,press,view,
};
