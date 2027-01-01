// Syncro AS Man-1096 issue 15, pp. 12–14, 36–37. All loops and faults are fictional.
// Heads have identities distinct from addresses so two can actually conflict.
const url='https://kentec.co.uk/wp-content/uploads/2024/05/Man-1096_SyncroAS_15.pdf';
const pad=n=>String(n).padStart(3,'0');
const places=['Lobby','Reception','Office','Landing','Workshop','Store'];
const schedule=Array.from({length:24},(_,i)=>({id:i+1,text:places[i>>2]+' '+(i%4+1),type:i%4===3?'Heat':'Optical'}));
const roles=[{id:'engineer',label:'Engineer · Levels 2 + 3'},{id:'user',label:'User · Level 2'}];
const create=(role='engineer',clash=16,second=0)=>({
 role,screen:'status',cursor:0,trail:[],help:false,choice:1,notice:'',clash,
 heads:schedule.map(p=>({...p,address:p.id===clash?7:p.id===second?3:p.id})),dirty:true,
 running:false,good:0,bad:0,seconds:0,started:null,interference:true,
 dataFault:false,history:['09:00  Double address L1','08:58  Panel started'],checked:false,verified:false
});
const replies=s=>[...new Map([...s.heads].reverse().map(h=>[h.address,h])).values()].sort((a,b)=>a.address-b.address);
const time=n=>'09:'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const issues=s=>[...(s.clash?['Double address · Loop 1']:[]),...(s.dataFault?['Bad data · L1 A005']:[])];
const log=(s,event)=>[time(s.seconds)+'  '+event,...s.history].slice(0,32);
const testLimit=9999999;
const root=[['Disablements'],['View devices','view'],['Test Zones'],['Set system time'],['Contamination Status','dirty'],['Access level 3','level3']];
const eng=[['Edit configuration'],['Set times'],['View/print event log','log'],['Print configuration'],['Engineering disablements'],['Loop Data Test','tests']];
const choices=s=>({
 level2:root,level3:eng,view:[['View devices by loop','loops']],loops:[['Loop 1','devices']],
 tests:[['Loop 1','actions']],actions:[[s.running?'View counters':'Start test',s.running?'counts':'start'],...(s.running?[['Cancel test','cancel']]:s.started!==null?[['Last counters','counts']]:[])]
})[s.screen];
const enter=(s,screen)=>({...s,screen,trail:[...s.trail,{screen:s.screen,cursor:s.cursor}],cursor:0,notice:'',help:false});
const back=s=>!s.trail.length?s:{...s,...s.trail.at(-1),trail:s.trail.slice(0,-1),help:false,notice:''};
const lists=s=>s.screen==='devices'?replies(s):s.screen==='log'?s.history:s.screen==='status'?issues(s):choices(s);
const tick=s=>{
 if(!s.running)return s;
 // Eight illustrative polls per second. Each burst concerns one point.
 const seconds=s.seconds+1,burst=s.interference&&seconds%6===3;
 const missed=burst?(seconds%12===3?3:4):0;
 const good=Math.min(testLimit,s.good+8-missed),bad=Math.min(testLimit,s.bad+missed);
 const newlyBad=missed===4&&!s.dataFault;
 return {...s,seconds,good,bad,running:Math.max(good,bad)<testLimit,
   dataFault:s.dataFault||newlyBad,history:newlyBad?log({...s,seconds},'Bad data L1 A005'):s.history};
};
function press(s,k){
 if(k.startsWith('practice-role:')){
  const role=k.slice(14);if(!roles.some(r=>r.id===role))return s;
  return {...s,role,screen:'status',cursor:0,trail:[],help:false,notice:''};
 }
 if(k==='demo-new')return create(s.role,s.clash===16?10:16);
 if(k==='demo-pair')return create(s.role,16,22);
 if(/^demo-head-(?:[1-9]|1[0-9]|2[0-4])$/.test(k)&&s.clash)return {...s,choice:Number(k.slice(10)),notice:''};
 if(k==='demo-next'||k==='demo-prev')return {...s,choice:(s.choice-1+(k==='demo-next'?1:23))%24+1,notice:''};
 if(k==='demo-readdress'&&s.clash){
  if(!s.checked)return {...s,notice:'Compare the Loop 1 device list with the schedule first.'};
  const head=s.heads[s.choice-1];
  if(head.address===head.id)return {...s,notice:'That address appears on the loop. Check the missing entry.'};
  const heads=s.heads.map(p=>p.id===s.choice?{...p,address:p.id}:p);
  const clash=heads.find(p=>p.id!==p.address)?.id||0;
  return {...s,clash,heads,cursor:0,checked:false,
   history:log(s,clash?'Head '+pad(head.id)+' corrected':'Double address restored'),
   notice:clash?'A double address remains. Reopen the list and compare the schedule again.':'Head corrected. Reopen Loop 1 and check the count.'};
 }
 if(k==='demo-clean'&&s.screen==='dirty'&&s.dirty)return {...s,dirty:false,history:log(s,'Demo head 021 replaced'),notice:'New head fitted. Other faults are unchanged.'};
 if(k==='demo-stable'&&s.interference&&s.bad>0)return {...s,interference:false,dataFault:false,history:log(s,'Demo data link restored'),notice:'Link repaired. Compare counts over a new test interval.'};
 if(k==='help')return {...s,help:!s.help};
 if(s.help)return {...s,help:false};
 if(k==='left'||k==='exit')return back(s);
 if(k==='enter')k='right';
 if(k==='menu')return enter({...s,screen:'status',cursor:0,trail:[]},'level2');
 const items=lists(s);
 if((k==='up'||k==='down'||k==='more')&&items?.length>1)
   return {...s,cursor:(s.cursor+(k==='up'?-1:1)+items.length)%items.length,notice:''};
 if(k!=='right')return s;
 if(s.screen==='status')return enter(s,'level2');
 if(s.screen==='devices')return enter({...s,selected:items[s.cursor].address},'point');
 const row=choices(s)?.[s.cursor];if(!row)return s;
 const dest=row[1];
 if(!dest)return {...s,notice:'That branch is outside this diagnostic exercise.'};
 if(dest==='level3'&&s.role!=='engineer')return {...s,notice:'Engineer practice role required.'};
 if(dest==='devices')return {...enter(s,dest),checked:true,verified:s.clash===0};
 if(dest==='start')return {...enter(s,'counts'),running:true,good:0,bad:0,started:s.seconds};
 if(dest==='cancel')return {...s,cursor:0,running:false,notice:'Test stopped. Last counts retained in this exercise.'};
 return enter(s,dest);
}
const labels={level2:'Access level 2',level3:'Access level 3',view:'View devices',loops:'View by loop',actions:'Loop 1',tests:'Loop Data Test'};
function view(s){
 const issue=issues(s),rows=choices(s),visible=replies(s);
 let title=labels[s.screen]||'Syncro AS',lines=[],selectedRow=-1;
 const hints={status:'Menu opens Level 2. A double address does not identify both physical heads.',devices:'Compare the responding addresses with the schedule below. Select a point with →.',counts:'Totals for this loop. Poll timings are illustrative. ← returns to test controls.',dirty:'An early warning, separate from a calibration fault.'};
 if(rows){
  const start=Math.max(0,Math.min(rows.length-4,s.cursor-1));selectedRow=s.cursor-start;
  lines=rows.slice(start,start+4).map(([label])=>label);
 }else switch(s.screen){
  case 'status':title=issue.length?'FAULT · '+issue.length+' active':'System normal';lines=[issue[Math.min(issue.length-1,s.cursor)]||'No active faults','Panel 01 · '+time(s.seconds),s.running?'Loop Data Test running':'Menu → Access level 2'];break;
  case 'devices':{title='Loop 1 · '+visible.length+' addresses';const start=Math.min(s.cursor,visible.length-4);lines=visible.slice(start,start+4).map(x=>pad(x.address)+'  '+x.text);selectedRow=s.cursor-start;break;}
  case 'point':{const p=visible.find(x=>x.address===s.selected);title='L1 · A'+pad(p.address);lines=[p.text,p.type,p.id===5&&s.dataFault?'Bad data':'Responding'];break;}
  case 'dirty':title='Contamination Status';lines=s.dirty?['L1 A021 · Store 1','Optical · 89% of limit','Service advisory']:['No entries'];break;
  case 'log':title='Event log · '+(s.cursor+1)+'/'+s.history.length;lines=[s.history[s.cursor],'↑ Previous / ↓ Older'];break;
  case 'counts':title='Loop 1 · '+(s.running?'Running':'Stopped');lines=['Start  '+time(s.started),'Good   '+s.good,'Bad    '+s.bad,'← Test controls'];break;
 }
 if(s.help){lines=[hints[s.screen]||'Use ↑ ↓ to move, → to select and ← to go back. Menu opens the Level 2 list.'];title='Help · ? to close';selectedRow=-1;}
 const target=schedule[s.choice-1];
 return {title,lines,selectedRow,indicators:[{label:'Power',color:'green',active:true},{label:'Fault',color:'amber',active:!!issue.length},{label:'Data test',color:'yellow',active:s.running}],
 note:s.notice||hints[s.screen]||'Use ↑ ↓ to browse, → to select and ← to go back.',
 plan:s.clash?places.map((label,i)=>({label,heads:schedule.slice(i*4,i*4+4).map(p=>({id:p.id,label:pad(p.id),selected:p.id===s.choice}))})):null,
 benchTitle:s.clash?'Expected schedule · L1 001–024':s.verified?'Schedule verified · 24/24':'Recheck the Loop 1 device list',
 benchLines:s.clash?['Check A'+pad(s.choice)+' · '+target.text+' · '+target.type,'Compare the panel list with the schedule. Select a missing head below.']:['Check contamination or run a loop data test for 10 seconds.']};
}
const routes=[
 ['Compare the Loop 1 device list','menu down right right right','double address missing detector','devices'],
 ['View contamination','menu up up right','dirty head service','dirty'],
 ['View events in history','menu up right down down right','event log','log'],
 ['Start a loop data test','menu up right up right right right','bad data diagnostics','counts']
];
export const trainer={id:'kentec-syncro-as',menuMapId:'kentec-syncro-as',title:'Kentec Syncro AS',category:'Fire',packId:'kentec-fire',image:'kentec-syncro-as.webp',
 fascia:'syncro-as',roles,initialState:create,view,press,tick,tickActive:s=>s.running,
 scope:'Find one or two incorrect addresses among 24 heads. Compare the Loop 1 list with the schedule, correct the fictional head and recheck. Menu access is pre-authorised. Counter timings and repairs are simulated.',
 source:{title:'Kentec Man-1096 Issue 15 · May 2024',url},
 controls:[['menu','Menu'],['up','↑'],['help','?'],['left','←'],['down','↓'],['right','→'],['exit','Exit'],['enter','Enter'],['more','More events'],['demo-prev','Previous head'],['demo-next','Next head'],['demo-readdress','Correct selected head'],['demo-clean','Replace dirty head'],['demo-stable','Repair data link'],['demo-new','Another clash'],['demo-pair','Two address clashes']].map(([id,label])=>({id,label,demo:id.startsWith('demo-')})),
 controlAvailable:(s,k)=>['demo-new','demo-pair'].includes(k)?true:k==='demo-clean'?s.screen==='dirty'&&s.dirty:k==='demo-stable'?s.interference&&s.bad>0:!k.startsWith('demo-')||!!s.clash,
 guideRoutes:s=>s.role==='engineer'?routes:routes.slice(0,2),guideInitialState:s=>create(s.role),
 workflows:routes.map(([label],i)=>({label,description:['Compare the expected addresses with the device list. Check a missing head before correcting it.','Find the head above the contamination threshold and replace it on the practice site.','Review earlier and restored faults independently of the current display.','Watch three bad replies followed by a good reply, then four successive bad replies. Compare fresh counts after the repair.'][i],pdfPage:[13,37,14,36][i],mapNode:['by-loop','contamination','event-log','loop-data-test'][i]}))
};
