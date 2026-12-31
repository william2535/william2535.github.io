// Nittan Evolution 1 read-only User menu excerpt. Events are fictional, not current panel controls.
const pdf='https://www.nittan.com/english/cms/wp-content/uploads/products/files/alarm/manuals/Evo1_Installation_Manual_Iss_4.pdf';
const mirror='https://www.firequeen.co.uk/wp-content/uploads/2021/10/Nittan-Evo1_Installation_Manual_Iss_4.pdf';
const entries=Object.freeze([
 {id:'001',category:'fault',label:'Sample detector service warning',site:'Demo training room · Zone 2',time:'08:22'},
 {id:'002',category:'alarm',label:'Sample historical alarm',site:'Demo practice lobby · Zone 1',time:'09:15'},
 {id:'003',category:'test',label:'Sample historical test record',site:'Demo equipment room · Zone 3',time:'10:06'},
 {id:'004',category:'fault',label:'Sample supervision warning',site:'Demo control panel',time:'10:42'},
].map(Object.freeze));
const zones=Object.freeze([
 Object.freeze({number:1,label:'Practice lobby',mode:'Enabled',count:7}),
 Object.freeze({number:2,label:'Training room',mode:'Enabled',count:4}),
 Object.freeze({number:3,label:'Equipment room',mode:'Enabled',count:3}),
]);
// Consistent single-loop sample inventory: the three zone counts match all 14 fictional points.
const devices=Object.freeze([
 [1,'Optical detector','Demo lobby entrance',1,22],[2,'Optical detector','Demo lobby west',1,24],
 [3,'Call point','Demo lobby exit',1,null],[4,'Heat detector','Demo lobby store',1,31],
 [5,'Optical detector','Demo corridor',1,20],[6,'Sounder','Demo lobby sounder',1,null],[7,'Call point','Demo stair door',1,null],
 [8,'Optical detector','Demo training room north',2,27],[9,'Optical detector','Demo training room south',2,34],
 [10,'Heat detector','Demo training store',2,26],[11,'Call point','Demo training room door',2,null],
 [12,'Heat detector','Demo equipment room',3,29],[13,'Optical detector','Demo equipment entrance',3,23],
 [14,'Sounder','Demo equipment indicator',3,null],
].map(([number,type,label,zone,reading])=>Object.freeze({address:String(number).padStart(3,'0'),type,label,zone,reading,mode:'Enabled · sample'})));
const localTabs=Object.freeze([
 {id:'input-1',label:'Input 1',record:'Demo monitor A',zone:1},
 {id:'input-2',label:'Input 2',record:'Demo monitor B',zone:2},
 {id:'sounder-1',label:'Sounder 1',record:'Demo sounder A',zone:1},
 {id:'sounder-2',label:'Sounder 2',record:'Demo sounder B',zone:3},
].map(Object.freeze));
const step=(n,len,d)=>Math.max(0,Math.min(len-1,n+d));
const branch=(s,page,fields={})=>({...s,page,selected:0,zone:0,point:0,tab:null,...fields});
const initialState=()=>({role:'observer',page:'idle',selected:0});
function press(s,k){
 if(k==='practice-role:observer')return initialState();
 if(k==='practice-role:user')return {role:'user',page:'user',selected:0};
 if(s.role!=='user')return s;
 if(k==='log'&&s.page==='user')return {...s,page:'log',selected:0};
 if(k==='zones'&&s.page==='user')return branch(s,'zones',{tab:'mode'});
 if(k==='point'&&s.page==='user')return branch(s,'point',{tab:'basic'});
 if(k==='local-io'&&s.page==='user')return branch(s,'local-io',{tab:'input-1'});
 if(k==='lcd-led'&&s.page==='user')return branch(s,'indicators');
 if(s.page==='point'){
  if(k==='point-basic'||k==='point-realtime')return {...s,tab:k==='point-basic'?'basic':'realtime'};
  if(k==='point-previous'||k==='point-next')return {...s,point:step(s.point,devices.length,k==='point-next'?1:-1)};
 }
 if(s.page==='local-io'){
  const tab=localTabs.find(x=>k==='io-'+x.id);
  if(tab)return {...s,tab:tab.id};
 }
 if(k==='back'&&['log','zones','point','local-io','indicators'].includes(s.page))return branch(s,'user');
 if(k==='back'&&s.page==='user')return initialState();
 if(s.page==='zones'){
  if(k==='zone-mode'||k==='zone-dev')return {...s,tab:k==='zone-mode'?'mode':'devices'};
  if(k==='zone-next'||k==='zone-previous'){
   const zone=Math.max(0,Math.min(zones.length-1,s.zone+(k==='zone-next'?1:-1)));
   return zone===s.zone?s:{...s,zone};
  }
 }
 if(s.page==='log'&&(k==='up'||k==='down')){
  const selected=Math.max(0,Math.min(entries.length-1,s.selected+(k==='down'?1:-1)));
  return selected===s.selected?s:{...s,selected};
 }
 return s;
}
function view(s){
 const title={idle:'Evolution 1',user:'User menu',log:'Event log',zones:'Zones',point:'Point','local-io':'Local I/O',indicators:'LCD / LED'}[s.page];
 const list=s.page==='log'?entries.map(x=>({...x})):[];
 const local=localTabs.find(t=>t.id===s.tab);
 return {title,zone:zones[s.zone],zoneCount:zones.length,point:devices[s.point],pointCount:devices.length,localTabs,local,lines:s.page==='idle'?['Select Full user practice to browse sample reports.']:s.page==='user'?['Zones','Point','Log','Local I/O','LCD/LED','Delays (reference only)']:list.map(x=>x.label),list,current:list[s.selected]?.label||'',note:'Read-only fictional records. Historical tests and the visual indicator preview are not live tests. No login, write actions, outputs or connected equipment.'};
}
export const trainer={
 id:'nittan-evolution-1',menuMapId:'nittan-evolution-1',title:'Nittan Evolution 1',category:'Fire',packId:'nittan-fire',image:'nittan-evolution1.webp',fascia:'nittan-evo1-user-log',
 source:{title:'Nittan Evolution 1 Manual · NEU-229-7-1 Issue 4 (official)',url:pdf},
 sources:[{title:'Nittan manufacturer Issue 4 PDF · FireQueen mirror',url:mirror}],
 scope:'Full user (Level 2b) practice: browse sample zone, point, analogue, Local I/O and event-history reports, plus a silent indicator preview. No equipment controls.',
 roles:[{id:'observer',label:'Observer'},{id:'user',label:'Full user (Level 2b)'}],
 controls:[{id:'log',label:'Log'},{id:'zones',label:'Zones'},{id:'point',label:'Point'},{id:'point-basic',label:'Basic'},{id:'point-realtime',label:'Real Time'},{id:'point-next',label:'Next point'},{id:'point-previous',label:'Previous point'},{id:'local-io',label:'Local I/O'},...localTabs.map(x=>({id:'io-'+x.id,label:x.label})),{id:'lcd-led',label:'LCD/LED visual preview'},{id:'zone-mode',label:'Zone Mode'},{id:'zone-dev',label:'Zone Dev'},{id:'zone-previous',label:'Previous zone'},{id:'zone-next',label:'Next zone'},{id:'up',label:'Previous sample event'},{id:'down',label:'Next sample event'},{id:'back',label:'Back'}],
 workflows:[
  {label:'Read a sample event history',description:'Choose Full user practice and open Log. The colours identify fault, alarm and historical test entries; they never start an action.',pdfPage:74,printedPage:74,sourceUrl:mirror+'#page=74'},
  {label:'Check a zone label and device count',description:'Choose Full user practice, then Zones. Compare Zone Mode and Zone Dev. Use the practice navigation to browse sample zones; you cannot change the modes.',pdfPage:52,printedPage:52,sourceUrl:mirror+'#page=52'},
  {label:'Browse point details and analogue sample',description:'Choose Point and compare the Basic and Real Time views. The sample inventory is local only; analogue numbers are illustrative raw readings, not thresholds.',pdfPage:52,printedPage:52,sourceUrl:mirror+'#page=52'},
  {label:'Review Local I/O sample records',description:'Browse four documented Local I/O tabs and read their fictional labels and allocations. Editing is unavailable.',pdfPage:52,printedPage:52,sourceUrl:mirror+'#page=52'},
  {label:'Visual LCD/LED preview',description:'See the silent cabinet-indicator illustration. No equipment test starts.',pdfPage:52,printedPage:52,sourceUrl:mirror+'#page=52'},
  {label:'Leave practice without changing events',description:'Back returns to the example User menu and another Back closes it. Switching to Observer also closes the log.',pdfPage:52,printedPage:52,sourceUrl:mirror+'#page=52'},
 ],
 guideInitialState:s=>s.role==='user'?press(initialState(),'practice-role:user'):initialState(),
 guidePosition:s=>[s.page,s.tab||null,s.zone||0,s.point||0],
 guideRoutes:s=>s.role==='user'?[
  ['Read the event log','log','history log fault'],
  ['View sample zone status','zones','zone mode labels'],
  ['View the devices per zone','zones zone-dev','device counts zone quantity'],
  ['Read point details','point','basic point device address type'],
  ['View sample analogue readings','point point-realtime','real time analogue readings'],
  ['Read Local I/O sample reports','local-io','input status readout'],
  ['View sounder sample record','local-io io-sounder-1','sounder status report'],
  ['View indicator preview','lcd-led','indicator LCD LED visual'],
 ]:[],
 initialState,press,view,
};
