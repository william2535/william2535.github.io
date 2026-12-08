// Simplex 4100ES with the Color ES Touch Screen Display (not 2x40, InfoAlarm or 4100ESi).
const manual='https://docs.johnsoncontrols.com/simplex/api/khub/documents/dTwmsRFQ_x5d7pDvKG4xeA/content';
const labels=['FIRE','PRI2','SUPV','TRBL'];
const menu=['System Info','Panel Setup','Alarm Log','Trouble Log','Search','Diagnostics','User Access Level','Lamp Test','Report Menu'];
const events=Object.freeze([
  Object.freeze({name:'Demo west hall',kind:'TRBL',detail:'Sample detector trouble',time:'10:03'}),
  Object.freeze({name:'Demo workshop',kind:'TRBL',detail:'Sample auxiliary supply trouble',time:'10:08'}),
  Object.freeze({name:'Demo annex',kind:'SUPV',detail:'Sample supervisory event',time:'10:11'}),
]);
const info=[
  ['card-revisions','Card Revisions'],['software-revisions','Software Revisions'],
  ['panel-serial','Panel Serial Number'],['card-status','Card Status'],
  ['system-files','System Files Info'],['ip-info','IP Info'],['ip-gateway','IP Gateway Info'],
];
const cards=[
  {name:'Demo controller',revision:'Example A',status:'Normal'},
  {name:'Demo display',revision:'Example B',status:'Normal'},
];
const reports=new Map([
  ['card-revisions',cards.map(c=>c.name+' · '+c.revision)],
  ['software-revisions',['Panel application · Demo 1.0','Touchscreen application · Demo 1.0']],
  ['panel-serial',['Example only · DEMO-4100ES']],
  ['card-status',cards.map(c=>c.name+' · '+c.status)],
  ['system-files',['Demo remote annunciator','System file revision · DEMO-R1']],
  ['ip-info',['ES TSD IP address · 192.0.2.25 (example only)']],
  ['ip-gateway',['ES TSD IP gateway · 192.0.2.1 (example only)','Gateway revision · DEMO-G1']],
]);
const init=()=>({sample:false,screen:'home',active:'',note:''});
function press(s,k){
  if(k==='demo-normal')return init();
  if(k==='demo-events')return {...init(),sample:true,screen:'activity'};
  if(k==='menu')return {...s,screen:'menu',note:'',active:s.screen==='info'||reports.has(s.screen)?'system-info':''};
  if(k==='home')return {...s,screen:s.sample?'activity':'home',note:'',active:''};
  if(k==='back'){
    if(reports.has(s.screen))return {...s,screen:'info',active:s.screen,note:''};
    if(s.screen==='info')return {...s,screen:'menu',active:'system-info',note:''};
    if(s.screen==='menu')return press(s,'home');
  }
  if(s.screen==='menu'){
    if(k==='system-info')return {...s,screen:'info',active:'',note:''};
    if(/^reference-[1-8]$/.test(k))
      return {...s,active:k,note:menu[Number(k.at(-1))]+' is reference only.'};
  }
  if(s.screen==='info'){
    if(reports.has(k))return {...s,screen:k,active:'',note:''};
    const item=info.find(([id])=>id===k);
    if(item)return {...s,active:k,note:item[1]+' is reference only.'};
  }
  return s;
}
function view(s){
  const rows=s.sample?events:[];
  const counters=labels.map(label=>[label,rows.filter(x=>x.kind===label).length]);
  const title=s.screen==='menu'?'Main Menu':s.screen==='info'?'System Info':
    info.find(([id])=>id===s.screen)?.[1]||(s.sample?'Sample activity':'System is Normal');
  const buttons=s.screen==='menu'?menu.map((label,i)=>[i?'reference-'+i:'system-info',label]):
    s.screen==='info'?info:[];
  const report=reports.has(s.screen);
  const lines=buttons.length?buttons.map(([,label])=>label):report?reports.get(s.screen).slice():
    s.sample?rows.map(x=>x.time+' · '+x.kind+' · '+x.name):['System is Normal','10:12 · Demo clock'];
  return {title,lines,buttons,selectedRow:buttons.findIndex(([id])=>id===s.active),
    current:buttons.find(([id])=>id===s.active)?.[1]||'',counters,sample:s.sample,rows,report,
    back:report||buttons.length>0,
    note:s.note||(report?'Fictional report with example values; layout adapted for practice.':
      'Fictional practice display. Acknowledgement, alarm controls and panel settings never operate.')};
}
export const trainer={
  id:'simplex-4100es',title:'Simplex 4100ES · Color ES touchscreen',category:'Fire',menuMapId:'simplex-4100es',packId:'simplex-fire',
  fascia:'simplex-4100es-touch',image:'simplex-4100es.webp',
  source:{title:'Simplex ES Touch Screen Display Operator Guide · 579-1329 Rev. A',url:manual},
  scope:'Recognise the color ES Touch Screen Display and compare normal and fictional event counts. Practise seven read-only System Info reports, including a fictional remote-annunciator example; other main-menu entries are reference only. This is not the 2×40 text display, InfoAlarm, or 4100ESi.',
  controls:[
    {id:'demo-normal',label:'Show normal status',demo:true},
    {id:'demo-events',label:'Show fictional trouble and supervisory events',demo:true},
    {id:'home',label:'Home'},
    {id:'menu',label:'Menu'},
    {id:'back',label:'Back'},
    {id:'system-info',label:'System Info'},
    ...menu.slice(1).map((name,i)=>({id:'reference-'+(i+1),label:name+' (reference only)'})),
    ...info.map(([id,label])=>({id,label:reports.has(id)?label:label+' (reference only)'})),
  ],
  workflows:[
    {mapNode:'system-files',label:'Compare remote display information',description:'Open System Info and compare System Files Info, IP Info and IP Gateway Info. All entries are baked-in examples, not live settings. Back highlights the report just viewed.',pdfPage:17},
    {label:'Recognise the exact color display',description:'Identify the status area, four event counters, and Home and Menu controls on the color display. Other 4100ES interfaces differ.',pdfPage:9},
    {label:'Read fictional event counts',description:'Compare the sample categories and the highlighted trouble and supervisory indications. The exercise never acknowledges events.',pdfPage:12},
    {mapNode:'system-info',label:'Explore System Info',description:'Tap Menu → System Info to compare Card Revisions, Software Revisions, Panel Serial Number, Card Status and the three remote display reports using fictional records. Back returns to the selected item; Home restores your current scenario. Other entries, including Alarm Log and Trouble Log, are reference only.',pdfPage:17},
  ],
  initialState:init,press,view,
};
