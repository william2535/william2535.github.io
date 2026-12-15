const manual='https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/installation-guides/LS10146-001SK-E_Manual_6808.pdf?download=false';
const menu=['1 System Tests','2 Point Functions','3 Event History','4 Set Time and Date','5 Network Diag.','6 Network Program','7 Panel Programming','8 System Information'];
const events=[
 ['10:42  03 DEC','TROUBLE RESTORED','Sample West Lobby'],
 ['10:39  03 DEC','TROUBLE','Sample West Lobby'],
 ['10:05  03 DEC','SUPERVISORY RESTORE','Sample Plant Room'],
];
const initialState=()=>({screen:'idle',row:0,event:0});
const clamp=(x,max)=>Math.min(max,Math.max(0,x));
function press(s,key){
 if(key==='left'){
   if(s.screen==='ethernet-2')return {...s,screen:'ethernet-1'};
   if(s.screen==='ethernet-1'||s.screen==='about')return {...s,screen:'info'};
   if(s.screen==='history'||s.screen==='info')return {...s,screen:'menu'};
   return s.screen==='menu'?initialState():s;
 }
 if(s.screen==='info'&&key==='1')return {...s,screen:'about'};
 if(s.screen==='info'&&key==='5')return {...s,screen:'ethernet-1'};
 if(s.screen==='ethernet-1'&&key==='right')return {...s,screen:'ethernet-2'};
 if(s.screen==='idle'&&['enter','right'].includes(key))return {...s,screen:'menu'};
 const dir=key==='up'?-1:key==='down'?1:0;
 if(s.screen==='menu'){
  if(dir)return {...s,row:clamp(s.row+dir,menu.length-1)};
  if(key==='8'||(key==='enter'&&s.row===7))return {...s,row:7,screen:'info'};
  if(key==='3'||(key==='enter'&&s.row===2))return {...s,row:2,screen:'history',event:0};
 }
 if(s.screen==='history'&&dir)return {...s,event:clamp(s.event+dir,events.length-1)};
 return s;
}
function view(s){
 const info={
  info:['System Information','1 About Panel','5 Ethernet Info','< Back'],
  about:['About Panel','Model: 6808','Serial: DEMO-6808','DEMO-1 · 03 DEC'],
  'ethernet-1':['MAC: 0200.0000.0001','IP: 192.0.2.10','DHCP: Y','Next >'],
  'ethernet-2':['Sub: 255.255.255.0','GW: 192.0.2.1','< Back','MAC CRC: 0000'],
 };
 if(info[s.screen])return {...s,title:'System Information',lines:info[s.screen],focus:-1,note:'Training-only readings. No live network, firmware transfer, registration, or credentials.'};
 const title=s.screen==='history'?'Event History':s.screen==='menu'?'Main Menu':'System Normal';
 const first=Math.max(0,Math.min(menu.length-3,s.row-1));
 const lines=s.screen==='history'?[title,events[s.event][1],events[s.event][2],`${s.event+1}/${events.length} ${events[s.event][0]}`]:
  s.screen==='menu'?[title,...menu.slice(first,first+3)]:['SILENT KNIGHT 6808',title,'TRAINING ONLY','03 DEC        10:45'];
 return {...s,title,lines,focus:s.screen==='menu'?s.row-first+1:-1,note:'Fictional local records only. This exercise starts with practice access granted and never requests a code. Event History and two read-only System Information options open.'};
}
export const trainer={
 id:'silent-knight-6808-legacy',menuMapId:'silent-knight-6808-legacy',title:'Silent Knight 6808 (legacy 4×20)',category:'Fire',packId:'silent-knight-fire',
 illustration:'silent-knight-6808-legacy-training.svg',image:'silent-knight-6808-6820.webp',fascia:'silent-knight-6808-legacy-history',
 source:{title:'Honeywell Silent Knight 6808 Installation and Operation Manual · LS10146-001SK-E:C',url:manual},
 scope:'Read fictional event history, panel identity and Ethernet status on the original 4×20 built-in keypad. The newer 4×40 display and 6808U are not represented.',
 controls:[{id:'enter',label:'Enter'},{id:'right',label:'Right arrow'},{id:'3',label:'3 · Event History'},{id:'8',label:'8 · System Information'},{id:'1',label:'1 · About Panel'},{id:'5',label:'5 · Ethernet Info'},{id:'down',label:'Down arrow'},{id:'up',label:'Up arrow'},{id:'left',label:'Left arrow'}],
 workflows:[
  {label:'Open Event History',description:'Press Enter or the right arrow for the Main Menu, then press 3. The newest fictional entry appears first.',pdfPage:116,sourceUrl:manual+'#page=116'},
  {label:'Review older records',description:'Press the down or up arrow to move through the sample history. Press the left arrow to return.',pdfPage:116,sourceUrl:manual+'#page=116'},
  {label:'Identify the sample panel',description:'From Main Menu, use 8 for System Information, then 1 for About Panel. Read the fictional model, serial and software version; Left returns.',pdfPage:119,sourceUrl:manual+'#page=119'},
  {label:'Read two sample Ethernet status pages',description:'Choose 5 for Ethernet Info. Right shows the second page; Left returns to the first, then to System Information. The displayed addresses are examples only.',pdfPage:119,sourceUrl:manual+'#page=119'},
 ],initialState,press,view,
};
