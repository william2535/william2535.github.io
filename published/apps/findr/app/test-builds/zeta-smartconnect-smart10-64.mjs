// SMART10/64 historical log practice. All records are immutable fictional examples.
const manual='https://www.zetaalarmsystems.com/wp-content/uploads/2024/04/Smart_Connect_Multiloop_-_User_Manual_000.pdf';
const session=()=>({role:'observer',page:'standby',selected:0,details:false});
const entries=Object.freeze([
  {number:'001',type:'fault',at:'09:12',label:'Sample detector communication fault',detail:'Demo lobby · zone 1 · point 006'},
  {number:'002',type:'operation',at:'09:34',label:'Sample panel status review',detail:'Fictional panel event · no real equipment connected',expand:true},
  {number:'003',type:'alarm',at:'10:26',label:'Sample detector alarm history',detail:'Demo store room · zone 2 · point 011'},
  {number:'004',type:'fault',at:'10:53',label:'Sample panel power indication',detail:'Fictional panel power status'},
  {number:'005',type:'test',at:'11:02',label:'Sample test event',detail:'Demo workshop · zone 3 · point 014'},
  {number:'006',type:'technical',at:'11:20',label:'Sample technical alarm',detail:'Demo plant room · zone 4 · point 018'},
  {number:'007',type:'verification',at:'11:45',label:'Sample alarm verification',detail:'Demo hallway · zone 5 · point 020'},
].map(Object.freeze));
// Independent fictional inventory; addresses and readings are illustrative only.
const zoneNames=['Reception','Workshop','Store room'];
const devices=Object.freeze([
 ['1:001','Optical detector','Demo reception detector',1,1,23],
 ['1:006','Optical detector','Demo lobby detector',1,1,31],
 ['1:008','Call point','Demo reception door',1,1,null],
 ['1:011','Heat detector','Demo workshop east',2,2,27],
 ['1:014','Optical detector','Demo workshop west',2,2,25],
 ['1:016','Call point','Demo workshop exit',2,2,null],
 ['2:004','Optical detector','Demo store aisle',3,3,24],
 ['2:018','Heat detector','Demo rear store',3,3,30],
 ['2:020','Sounder','Demo store indicator',3,3,null],
].map(([address,type,label,zone,group,value])=>Object.freeze({address,type,label,zone,group,value,mode:'Enabled · sample'})));
const zones=Object.freeze(zoneNames.map((label,i)=>Object.freeze({number:i+1,label,count:devices.filter(d=>d.zone===i+1).length,mode:'Enabled · sample'})));
const ioTabs=Object.freeze([
 {id:'zone-class-b',label:'Zone Class B',rows:[['Sample zone record',1,'Alarm'],['Sample zone record',2,'Alarm']]},
 {id:'input-class-b',label:'Input Class B',rows:[['Sample monitor record',1,'Tech. Alarm']]},
 {id:'relay',label:'Relay',rows:[['Sample output record',1,'Alarm']]},
 {id:'sounder-class-b',label:'Sounder Class B',rows:[['Sample sounder record',1,'Sounder']]},
].map(x=>Object.freeze({...x,rows:Object.freeze(x.rows.map((row,i)=>Object.freeze({number:i+1,label:row[0],allocation:row[1],type:row[2],mode:'Enabled · sample'})))})));
const groups=Object.freeze(zoneNames.map((label,i)=>Object.freeze({number:i+1,label:'Demo '+label,mode:'All enabled · sample'})));
const next=(index,length,delta)=>Math.max(0,Math.min(length-1,index+delta));
const branch=(s,page,fields={})=>({...s,page,selected:0,details:false,tab:null,row:0,...fields});
function press(s,k){
  if(k==='practice-role:observer')return session();
  if(k==='practice-role:user')return {...session(),role:'user',page:'user'};
  if(k==='practice-user'&&s.role==='user')return s.page==='standby'?{...s,page:'user'}:s;
  if(s.page==='user'){
    if(k==='log')return branch(s,'log');
    if(k==='zones')return branch(s,'zones',{tab:'explorer'});
    if(k==='devices')return branch(s,'devices',{tab:'basic'});
    if(k==='local-io')return branch(s,'local-io',{tab:'zone-class-b'});
    if(k==='alarm-group')return branch(s,'alarm-group',{tab:'global'});
    if(k==='lcd-led')return branch(s,'indicators');
  }
  if(s.page==='zones'){
    if(k==='zone-explorer'||k==='zone-edit')return {...s,tab:k==='zone-explorer'?'explorer':'edit'};
    if(k==='zone-next'||k==='zone-previous')return {...s,row:next(s.row,zones.length,k==='zone-next'?1:-1)};
  }
  if(s.page==='devices'){
    if(k==='device-basic'||k==='device-realtime')return {...s,tab:k==='device-basic'?'basic':'realtime'};
    if(k==='device-next'||k==='device-previous')return {...s,row:next(s.row,devices.length,k==='device-next'?1:-1)};
  }
  if(s.page==='local-io'){
    const tab=ioTabs.find(x=>k==='io-'+x.id);
    if(tab)return {...s,tab:tab.id,row:0};
    const rows=ioTabs.find(x=>x.id===s.tab).rows;
    if(k==='io-next'||k==='io-previous')return {...s,row:next(s.row,rows.length,k==='io-next'?1:-1)};
  }
  if(s.page==='alarm-group'){
    if(k==='group-global'||k==='group-mode')return {...s,tab:k==='group-global'?'global':'group'};
    if(s.tab==='group'&&(k==='group-next'||k==='group-previous'))return {...s,row:next(s.row,groups.length,k==='group-next'?1:-1)};
  }
  if(k==='back'){
    if(s.details)return {...s,details:false};
    if(['log','zones','devices','local-io','alarm-group','indicators'].includes(s.page))return branch(s,'user');
    if(s.page==='user')return {...s,page:'standby'};
    return s;
  }
  if(s.page!=='log'||s.details)return s;
  if(k==='up'||k==='down'){
    const selected=Math.max(0,Math.min(entries.length-1,s.selected+(k==='up'?-1:1)));
    return selected===s.selected?s:{...s,selected};
  }
  if(k==='event-details'&&entries[s.selected].expand)return {...s,details:true};
  const entryId=typeof k==='string'?k.match(/^operation-details:(\d{3})$/)?.[1]:null;
  if(entryId){
    const start=Math.min(s.selected,entries.length-3);
    const index=entries.findIndex(e=>e.number===entryId&&e.type==='operation'&&e.expand);
    if(index>=start&&index<start+3)return {...s,selected:index,details:true};
  }
  return s;
}
function view(s){
  const note='Read-only practice with fictional reports. The practice role opens only the sample menu; no PIN, equipment action or configuration.';
  if(s.page==='standby')return {title:'Smart Connect',lines:['Smart Connect','Offline practice'],current:'',note};
  if(s.page==='user')return {title:'User',lines:['Zone','Devices','Log','Local I/O','LCD/LED','Delays (reference only)','Alarm Group'],current:'Log',note};
  if(s.page==='zones'){const zone=zones[s.row];return {title:'Zone',zone,count:zones.length,lines:[zone.label,String(zone.count),zone.mode],note};}
  if(s.page==='devices'){const device=devices[s.row];return {title:'Devices',device,count:devices.length,lines:[device.address,device.type,device.label,device.mode],note};}
  if(s.page==='local-io'){const tab=ioTabs.find(x=>x.id===s.tab);return {title:'Local I/O',io:tab.rows[s.row],tabs:ioTabs,count:tab.rows.length,lines:[tab.label,tab.rows[s.row].label],note};}
  if(s.page==='alarm-group')return {title:'Alarm Group',group:groups[s.row],count:groups.length,lines:[groups[s.row].label,groups[s.row].mode],note};
  if(s.page==='indicators')return {title:'LCD / LED',lines:['Visual indicator preview','Panel indicator illustration only','No live sounder or equipment output'],note};
  const current=entries[s.selected];
  const start=Math.min(s.selected,entries.length-3);
  return {title:s.details?'Event details':'Log file',lines:[current.label,current.detail],visible:entries.slice(start,start+3).map(v=>({...v})),entry:{...current},atEnd:s.selected===entries.length-1,current:current.label,note};
}
export const trainer={
  id:'zeta-smartconnect-smart10-64',menuMapId:'zeta-smartconnect-smart10-64',title:'Zeta Smart Connect Multiloop 10',category:'Fire',packId:'zeta-fire',
  searchVariant:{code:'SMART10/64',excludes:['SMART10/P/64']},
  image:'zeta-smartconnect.webp',illustration:'zeta-smart10-64-training.svg',fascia:'zeta-smart10-log',
  source:{title:'Zeta Smart Connect Multi-loop User Manual · Issue 000',url:manual},
  scope:'SMART10/64 non-printer variant. Fictional touchscreen history, zone and device reports, analogue readout, Local I/O and Alarm Group status and visual indicator preview. Equipment edits and delay controls remain unavailable.',
  roles:[{id:'observer',label:'Observer'},{id:'user',label:'User'}],
  controls:[{id:'practice-user',label:'Open practice User menu'},{id:'log',label:'Log'},{id:'zones',label:'Zone'},{id:'zone-explorer',label:'Zone Explorer'},{id:'zone-edit',label:'Zone Edit (read-only)'},{id:'zone-previous',label:'Previous zone'},{id:'zone-next',label:'Next zone'},{id:'devices',label:'Devices'},{id:'device-basic',label:'Basic'},{id:'device-realtime',label:'Real Time'},{id:'device-previous',label:'Previous device'},{id:'device-next',label:'Next device'},{id:'local-io',label:'Local I/O'},...ioTabs.map(x=>({id:'io-'+x.id,label:x.label})),{id:'io-next',label:'Next sample'},{id:'io-previous',label:'Previous sample'},{id:'alarm-group',label:'Alarm Group'},{id:'group-global',label:'Global Mode'},{id:'group-mode',label:'A. Grp Mode'},{id:'group-next',label:'Next group'},{id:'group-previous',label:'Previous group'},{id:'lcd-led',label:'LCD/LED visual preview'},{id:'up',label:'Previous event'},{id:'down',label:'Next event'},{id:'event-details',label:'More information'},{id:'back',label:'Back'}],
  workflows:[
    {label:'Read the colour-coded sample history',description:'Choose User mode in Practice access mode, then open Log. Use the arrows to browse sample entries. Colour and a text label identify each event category.',pdfPage:17,printedPage:17,sourceUrl:manual+'#page=17'},
    {label:'Expand the sample operational event',description:'Tap More information on the sample operational row. Back returns to the same event without changing any record.',pdfPage:17,printedPage:17,sourceUrl:manual+'#page=17'},
    {label:'Review zone names and device quantities',description:'In the fictional User menu open Zone Explorer. Browse the sample zone records. Zone Edit is a read-only snapshot of the same zone.',pdfPage:29,printedPage:29,sourceUrl:manual+'#page=29'},
    {label:'Review device address and analogue sample',description:'Open Devices and compare Basic with Real Time. Sample numbers are illustrative raw readings, not thresholds.',pdfPage:29,printedPage:29,sourceUrl:manual+'#page=29'},
    {label:'Review Local I/O sample fields',description:'Open Local I/O to browse the four documented tabs; all displayed sample fields are immutable.',pdfPage:29,printedPage:29,sourceUrl:manual+'#page=29'},
    {label:'Review alarm group summaries',description:'Compare the Global Mode and A. Grp Mode sample readouts. No changes are available.',pdfPage:29,printedPage:29,sourceUrl:manual+'#page=29'},
    {label:'Visual LCD/LED preview',description:'View the silent cabinet-indicator illustration. It does not start an equipment test.',pdfPage:29,printedPage:29,sourceUrl:manual+'#page=29'},
  ],
  guideInitialState:s=>s.role==='user'?press(session(),'practice-role:user'):session(),
  guidePosition:s=>[s.page,s.page==='log'?s.details:null,s.tab||null,s.row||0],
  guideRoutes:s=>s.role==='user'?[
    ['Read the event log','log','history log fault'],
    ['Inspect operational event details','log operation-details:002','magenta event information'],
    ['View zones and device counts','zones','zone explorer device quantity'],
    ['View sample zone mode','zones zone-edit','zone label status'],
    ['View device details','devices','address basic device type'],
    ['View sample analogue readings','devices device-realtime','analogue real time device'],
    ['Review Local I/O sample tabs','local-io','local inputs outputs status'],
    ['Review sample relay report','local-io io-relay','sample relay report'],
    ['Review alarm group status','alarm-group group-mode','group status'],
    ['View indicator preview','lcd-led','indicator LCD LED visual'],
  ]:[],
  initialState:session,press,view,
};
