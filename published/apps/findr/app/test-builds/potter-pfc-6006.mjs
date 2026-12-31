// Potter PFC-6006. Sample history and local-only lamp test; no equipment connection.
const source='https://www.pottersignal.com/product/manual/5403559_PFC-6006.pdf';
const events=Object.freeze([
 Object.freeze({time:'10:42 14 Sep',short:'AC NORMAL',detail:'Sample AC supply restored'}),
 Object.freeze({time:'10:34 14 Sep',short:'AC TROUBLE',detail:'Sample AC supply trouble'}),
 Object.freeze({time:'09:20 13 Sep',short:'SUPV RESTORED',detail:'Sample supervisory input restored'}),
 Object.freeze({time:'09:16 13 Sep',short:'SUPV ACTIVE',detail:'Sample supervisory input active'}),
]);
// Rev H pp. 22–23, 26. The LCD has two 16-character lines. Show one
// available menu item at a time, retaining the real numeric shortcuts.
const initialState=()=>({screen:'standby',index:0,toolsSelected:false});
const bounded=index=>Math.max(0,Math.min(events.length-1,index));
function press(s,key){
 if(key==='esc')return s.screen==='lamps'?{...s,screen:'tools'}:s.screen==='tools'||s.screen==='access'?{...s,screen:'menu'}:initialState();
 if(s.screen==='menu'){
  if(key==='down'||key==='up')return {...s,toolsSelected:key==='down'};
  if(key==='five'||(key==='enter'&&s.toolsSelected))return {...s,screen:'access',toolsSelected:true};
  if(key==='one'||key==='enter')return {...s,screen:'event',index:0,toolsSelected:false};
 }
 if(s.screen==='access'&&key==='practice-tools')return {...s,screen:'tools'};
 if(s.screen==='tools'&&(key==='six'||key==='enter'))return {...s,screen:'lamps'};
 if(s.screen==='standby'&&key==='enter')return {...s,screen:'menu'};
 if(s.screen==='event'||s.screen==='list'){
  if(key==='left'||key==='right')return {...s,screen:'event',index:bounded(s.index+(key==='left'?1:-1))};
  if(key==='up'||key==='down')return {...s,screen:'list',index:s.screen==='event'?s.index:bounded(s.index+(key==='up'?-1:1))};
 }
 return s;
}
function view(s){
 const item=events[s.index];
 const title={standby:'PFC-6006',menu:'Main Menu',event:item.short,list:'History List',access:'System Tools',tools:'System Tools',lamps:'████████████████'}[s.screen];
 return {title,lines:s.screen==='event'?[title,item.time]:s.screen==='list'?[title,item.short]:s.screen==='menu'?[title,s.toolsSelected?'5=System Tools':'1=View History']:s.screen==='lamps'?[title,title]:s.screen==='tools'?[title,'6=Lamp Test']:s.screen==='access'?[title,'Practice access']:[title,'14/09 10:45:00'],
  row:s.index,screen:s.screen,item,events,
  note:s.screen==='menu'?'Up or Down selects History or System Tools. Press Enter, or use 1 or 5 directly.':s.screen==='event'||s.screen==='list'?item.detail+'. Historical fictional example only.':s.screen==='lamps'?'Lamp test: the six sample indicators and LCD segments are on. Press ESC to finish.':'Fictional practice. No live status, passwords or outputs.'};
}
export const trainer={
 id:'potter-pfc-6006',menuMapId:'potter-pfc-6006',title:'Potter PFC-6006',category:'Fire',packId:'potter-fire',image:'potter-pfc-6006.webp',
 illustration:'potter-pfc-6006-training.svg',fascia:'potter-pfc6006-history',
 source:{title:'Potter PFC-6006 Installation, Operation & Programming Manual · Rev H',url:source},
 scope:'Read simulated sprinkler-panel history or practise a local Lamp Test on the cabinet display and indicators. No real panel connection.',
 controls:[{id:'enter',label:'Enter'},{id:'one',label:'1'},{id:'five',label:'5'},{id:'six',label:'6'},{id:'practice-tools',label:'Use practice access'},{id:'esc',label:'ESC'},
  {id:'left',label:'Left: next event'},{id:'right',label:'Right: previous event'},{id:'up',label:'Up: menu or event list'},{id:'down',label:'Down: menu or event list'}],
 workflows:[
  {label:'Open fictional event history',description:'Press Enter, then 1 for View History. Left and Right move through the sample event details.',pdfPage:70,sourceUrl:source+'#page=70'},
  {label:'Check the display and lamps',description:'Press Enter, then 5 for System Tools. Tap Practice access in this emulator, then 6 for Lamp Test. Check the six simulated lamps and LCD segments; use ESC to finish. No real password or outputs.',pdfPage:26,sourceUrl:source+'#page=26'},
  {label:'Browse the list and exit',description:'Use Up or Down for the event list. Press ESC to leave the history display without changing any record.',pdfPage:70,sourceUrl:source+'#page=70'},
 ],
 initialState,press,view,
};
