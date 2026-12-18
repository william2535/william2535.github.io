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
function press(s,k){
  if(k==='practice-role:observer')return session();
  if(k==='practice-role:user')return {...session(),role:'user',page:'user'};
  if(k==='practice-user'&&s.role==='user')return s.page==='standby'?{...s,page:'user'}:s;
  if(k==='log')return s.page==='user'?{...s,page:'log',selected:0,details:false}:s;
  if(k==='back'){
    if(s.details)return {...s,details:false};
    if(s.page==='log')return {...s,page:'user'};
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
  const note='Read-only practice with fictional history. The practice role opens only the sample menu; it does not reproduce any PIN, equipment action, or configuration.';
  if(s.page==='standby')return {title:'Smart Connect',lines:['Smart Connect','Offline practice'],current:'',note};
  if(s.page==='user')return {title:'User',lines:['User','Log'],current:'Log',note};
  const current=entries[s.selected];
  const start=Math.min(s.selected,entries.length-3);
  return {title:s.details?'Event details':'Log file',lines:[current.label,current.detail],visible:entries.slice(start,start+3).map(v=>({...v})),entry:{...current},atEnd:s.selected===entries.length-1,current:current.label,note};
}
export const trainer={
  id:'zeta-smartconnect-smart10-64',menuMapId:'zeta-smartconnect-smart10-64',title:'Zeta Smart Connect Multiloop 10',category:'Fire',packId:'zeta-fire',
  searchVariant:{code:'SMART10/64',excludes:['SMART10/P/64']},
  image:'zeta-smartconnect.webp',illustration:'zeta-smart10-64-training.svg',fascia:'zeta-smart10-log',
  source:{title:'Zeta Smart Connect Multi-loop User Manual · Issue 000',url:manual},
  scope:'SMART10/64 without a printer. Touchscreen practice: browse fictional historical fault, operational and alarm events, including the selected operating event’s detail.',
  roles:[{id:'observer',label:'Observer'},{id:'user',label:'User'}],
  controls:[{id:'practice-user',label:'Open practice User menu'},{id:'log',label:'Log'},{id:'up',label:'Previous event'},{id:'down',label:'Next event'},{id:'event-details',label:'More information'},{id:'back',label:'Back'}],
  workflows:[
    {label:'Read the colour-coded sample history',description:'Choose User mode in Practice access mode, then open Log. Use the arrows to browse sample entries. Colour and a text label identify each event category.',pdfPage:17,sourceUrl:manual+'#page=17'},
    {label:'Expand the sample operational event',description:'Tap More information on the sample operational row. Back returns to the same event without changing any record.',pdfPage:17,sourceUrl:manual+'#page=17'},
  ],
  initialState:session,press,view,
};
