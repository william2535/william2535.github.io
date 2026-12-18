// Standard 3-LCD, CPU 5.4x, U.S./Canadian Local read-only example (not Proprietary).
const pdf='https://alarmspec.com/wp-content/uploads/2025/12/270382-EN-R012-EST3-System-Operation-Manual.pdf';
const queue=Object.freeze([
 {label:'Sample common trouble',where:'DEMO PANEL A',at:'08:21',detail:'Sample power supervision fault'},
 {label:'Sample detector trouble',where:'DEMO LOBBY',at:'09:12',detail:'Sample detector unavailable'},
 {label:'Sample communications trouble',where:'DEMO STORE',at:'11:33',detail:'Sample panel supervision warning'},
].map(Object.freeze));
// Fictional records. 270382-EN Rev 012, printed pp. 33–35.
const history=Object.freeze([
 {panel:0,at:'08:21',event:'Trouble',label:'Demo supply supervision'},
 {panel:1,at:'08:42',event:'Fire',label:'Demo store detector'},
 {panel:0,at:'09:12',event:'Restore',label:'Demo lobby detector'},
].map(Object.freeze));
const panels=['Demo panel A','Demo panel B'];
const menus={
 command:['Report'], report:['History','Revision Levels'],
 history:['History With Text','History Without Text'],
 target:panels, display:['Display'],
};
const titles={command:'Command Menus',report:'Report',history:'History',target:'Target panel',display:'Output',result:'Report'};
const initialState=()=>({index:0,details:false,page:'queue',cursor:0,mode:null,panel:0});
const rows=s=>s.mode==='revisions'?[['Demo CPU','TRAIN-A1'],['Demo loop card','TRAIN-A2']].map((r,i)=>r[0]+' · '+(s.panel===0?r[1]:['TRAIN-B1','TRAIN-B2'][i])):
 history.filter(r=>s.mode==='without'||r.panel===s.panel).map(r=>[r.at,panels[r.panel],r.event,...(s.mode==='with'?[r.label]:[])].join(' · '));
const go=(s,page,cursor=0)=>({...s,page,cursor});
const clamp=(i,length)=>Math.max(0,Math.min(length-1,i));
function press(s,k){
 if(s.page==='queue'){
  if(k==='back'&&s.details)return {...s,details:false};
  if(k==='details'&&!s.details)return {...s,details:true};
  if(k==='command'&&!s.details)return go(s,'command');
  if(s.details||!['next','previous'].includes(k))return s;
  const index=clamp(s.index+(k==='next'?1:-1),queue.length);
  return index===s.index?s:{...s,index};
 }
 if(k==='back'){
  if(s.page==='command')return go(s,'queue');
  if(s.page==='report')return go(s,'command');
  if(s.page==='history')return go(s,'report');
  if(s.page==='target')return s.mode==='revisions'?go(s,'report',1):go(s,'history',s.mode==='without'?1:0);
  if(s.page==='display')return go(s,'target',s.panel);
  if(s.page==='result')return go(s,'display');
 }
 if(k==='next'||k==='previous'){
  const cursor=clamp(s.cursor+(k==='next'?1:-1),(menus[s.page]??rows(s)).length);
  return cursor===s.cursor?s:{...s,cursor};
 }
 if(k!=='enter')return s;
 if(s.page==='command')return go(s,'report');
 if(s.page==='report')return s.cursor===0?go(s,'history'):go({...s,mode:'revisions'},'target',s.panel);
 if(s.page==='history')return go({...s,mode:s.cursor===0?'with':'without'},'target',s.panel);
 if(s.page==='target')return go({...s,panel:s.cursor},'display');
 if(s.page==='display')return go(s,'result');
 return s;
}
function view(s){
 const note='Fictional U.S./Canadian Local practice. Reports and Trouble browsing do not acknowledge or change events. No live connection or output.';
 if(s.page!=='queue'){
  const title=s.page!=='result'?titles[s.page]:s.mode==='revisions'?'Revision Levels':s.mode==='with'?'History With Text':'History Without Text';
  const scope=s.page==='result'?(s.mode==='without'?'All demo panels':panels[s.panel]):'';
  return {title,scope,lines:menus[s.page]??rows(s),selectedRow:s.cursor,note};
 }
 const r=queue[s.index],title=s.details?'Trouble Details':'Trouble Queue';
 return {title,current:r.label,lines:[`${s.index+1} OF ${queue.length} · ${r.at}`,r.label,r.where,...(s.details?[r.detail]:[])],selectedRow:1,note};
}
export const trainer={
 id:'edwards-est3-3-lcd',menuMapId:'edwards-est3-3-lcd',title:'Edwards EST3 · 3-LCD',category:'Fire',packId:'edwards-est-fire',
 image:'edwards-est-est3.webp',illustration:'edwards-est3-3-lcd-training.svg',fascia:'edwards-est3-3lcd-trouble',
 source:{title:'Edwards EST3 System Operation Manual · 270382-EN Rev 012',url:pdf},
 scope:'Standard 3-LCD module, U.S./Canadian Local route only; browse a fictional Trouble queue, History and Revision Levels on the LCD. Report layout and selection are simplified for practice. Not 3-LCDXL1, European or Proprietary.',
 controls:[{id:'next',label:'Next Message'},{id:'previous',label:'Previous Message'},{id:'details',label:'Details'},{id:'back',label:'Back'},{id:'command',label:'Command Menus'},{id:'enter',label:'Enter'}],
 workflows:[
 {label:'Move to the next fictional Trouble event',description:'The sample queue is already selected. Next Message and Previous Message browse the sample rows without acknowledging any.' ,pdfPage:22,sourceUrl:pdf+'#page=30'},
 {label:'Read additional sample details',description:'Open Details for the selected sample record and return with Back. The selection and record are unchanged.',pdfPage:23,sourceUrl:pdf+'#page=31'},
  {label:'Compare LCD History reports',description:'From the queue open Command Menus, then Report and History. Pick With Text for one demo panel or Without Text to include both panels, then Display.',pdfPage:35,sourceUrl:pdf+'#page=43'},
  {label:'Read demo component revisions',description:'From Report choose Revision Levels, choose a demo panel and Display. Back returns without modifying the Trouble queue.',pdfPage:35,sourceUrl:pdf+'#page=43'},
 ],
 initialState,press,view,
};
