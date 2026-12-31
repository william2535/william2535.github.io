// Honeywell HRDE4X4 local search practice, Rev 3.01. All records and dates are fictional.
const pdf='https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Honeywell%20HRDE4X4%20DVR.pdf';
const days=['Demo day 1','Demo day 2'];
const hours=['09','10','11'];
const minutes=['00','15','30','45'];
const channels=['All','1','2','3','4'];
const fixture=Object.freeze([
 {day:0,hour:0,minute:0,channel:1,type:'Continuous'},
 {day:0,hour:0,minute:1,channel:2,type:'Motion'},
 {day:0,hour:1,minute:2,channel:1,type:'Sensor'},
 {day:0,hour:2,minute:0,channel:3,type:'Manual'},
 {day:1,hour:1,minute:0,channel:4,type:'Continuous'},
 {day:1,hour:1,minute:2,channel:2,type:'Motion'},
 {day:1,hour:2,minute:3,channel:3,type:'Sensor'}
].map(Object.freeze));
const searchOptions=['Event Search','Timeline Search','Go To','Go First','Go Last','Log','Archive · reference only'];
const types=['All','Motion','Sensor','Manual','Continuous'];
const logRows=Object.freeze([
 ['09:00 · Sample system start','09:15 · Sample storage status','10:30 · Sample operator playback'],
 ['10:00 · Sample clock status','10:30 · Sample storage status','11:45 · Sample playback']
].map(Object.freeze));
const eventMatches=s=>fixture.filter(r=>r.day===s.day&&(s.channel===0||r.channel===s.channel)&&(s.type===0||r.type===types[s.type]));
const clipTime=r=>hours[r.hour]+':'+minutes[r.minute];
const eventLabel=r=>clipTime(r)+' · CH'+r.channel+' · '+r.type;
const playRecord=(s,r,returnPage)=>({...s,page:'playback',day:r.day,hour:r.hour,minute:r.minute,channel:r.channel,returnPage,hasRecord:true});

const clamp=(n,max)=>Math.min(max,Math.max(0,n));
const initialState=()=>({page:'home',item:0,day:0,hour:0,minute:0,channel:0,type:0,eventField:0,eventRow:0,returnPage:'minute',hasRecord:null});
const hasVideo=(s,h=s.hour,m=s.minute)=>fixture.some(r=>s.day===r.day&&h===r.hour&&m===r.minute&&(s.channel===0||s.channel===r.channel));
function press(s,k){
 if(k==='search'&&s.page==='home')return {...s,page:'search',item:0};
 if(k==='esc'){
  if(s.page==='playback')return {...s,page:s.returnPage,...(s.eventReturn?{day:s.eventReturn.day,channel:s.eventReturn.channel,hour:s.eventReturn.hour,minute:s.eventReturn.minute,eventReturn:null}:{})};
  return {...s,page:({search:'home',date:'search',hour:'date',minute:'hour',event:'search','event-results':'event','go-to':'search','log-date':'search',log:'log-date'}[s.page]||'home')};
 }
 const step=(k==='down'||k==='right')?1:(k==='up'||k==='left')?-1:0;
 if(s.page==='search'){
  if(k==='sel'){
   if(s.item===0)return {...s,page:'event',eventField:0,eventRow:0};
   if(s.item===1)return {...s,page:'date'};
   if(s.item===2)return {...s,page:'go-to',eventField:0,channel:0};
   if(s.item===3||s.item===4)return playRecord(s,fixture[s.item===3?0:fixture.length-1],'search');
   if(s.item===5)return {...s,page:'log-date',eventRow:0};
  }
  if(step)return {...s,item:clamp(s.item+step,searchOptions.length-1)};
 }
 if(s.page==='event'){
  if(k==='sel')return s.eventField===2?{...s,page:'event-results',eventRow:0}:{...s,eventField:s.eventField+1};
  if(s.eventField===0&&step)return {...s,day:clamp(s.day+step,days.length-1)};
  if(k==='up'&&s.eventField>0)return {...s,eventField:s.eventField-1};
  if(k==='left'||k==='right'){
   const field=s.eventField===1?'channel':'type';
   return {...s,[field]:clamp(s[field]+step,(field==='channel'?channels:types).length-1)};
  }
 }
 if(s.page==='event-results'){
  const rows=eventMatches(s);
  if(k==='sel'&&rows[s.eventRow]){
   const next=playRecord(s,rows[s.eventRow],'event-results');
   return {...next,eventReturn:{day:s.day,channel:s.channel,hour:s.hour,minute:s.minute}};
  }
  if(step&&rows.length)return {...s,eventRow:clamp(s.eventRow+(k==='left'||k==='right'?step*3:step),rows.length-1)};
 }
 if(s.page==='go-to'){
  if(k==='sel')return {...s,page:'playback',returnPage:'go-to',hasRecord:hasVideo(s)};
  if(k==='left'||k==='right')return {...s,eventField:clamp(s.eventField+step,2)};
  if(k==='up'||k==='down'){
   const field=['day','hour','minute'][s.eventField], values=[days,hours,minutes][s.eventField];
   return {...s,[field]:clamp(s[field]+(k==='up'?1:-1),values.length-1)};
  }
 }
 if(s.page==='log-date'){
  if(k==='sel')return {...s,page:'log',eventRow:0};
  if(step)return {...s,day:clamp(s.day+step,days.length-1)};
 }
 if(s.page==='log'&&step)return {...s,eventRow:clamp(s.eventRow+step,logRows[s.day].length-1)};
 if(s.page==='date'){
  if(k==='sel')return {...s,page:'hour'};
  if(step)return {...s,day:clamp(s.day+step,days.length-1)};
 }
 if(s.page==='hour'){
  if(k==='sel'||k==='down')return {...s,page:'minute'};
  if(k==='left'||k==='right')return {...s,hour:clamp(s.hour+step,hours.length-1)};
 }
 if(s.page==='minute'){
  if(k==='sel')return {...s,page:'playback',returnPage:'minute',hasRecord:null};
  if(k==='left'||k==='right')return {...s,minute:clamp(s.minute+step,minutes.length-1)};
  if(k==='up'||k==='down')return {...s,channel:clamp(s.channel+step,channels.length-1)};
 }
 return s;
}
function view(s){
 const hasClip=s.page==='playback'?(s.hasRecord??hasVideo(s)):hasVideo(s);
 const title={home:'HRDE4X4',search:'Search',date:'Timeline Search · Date',hour:'Timeline Search · 24 hour',minute:'Timeline Search · 60 minute',event:'Event Search','event-results':'Event Search List','go-to':'Go To','log-date':'Log · Date',log:'Log List',playback:hasClip?'Sample Playback':'No sample clip'}[s.page];
 const rows=eventMatches(s);
 const pageStart=Math.floor(s.eventRow/3)*3;
 const labels=s.page==='search'?searchOptions:s.page==='date'||s.page==='log-date'?days:s.page==='hour'?hours.map(x=>x+':00'):s.page==='minute'?minutes.map(x=>hours[s.hour]+':'+x):s.page==='event'?['Date · '+days[s.day],'Channel · '+channels[s.channel],'Type · '+types[s.type]]:s.page==='event-results'?rows.slice(pageStart,pageStart+3).map(eventLabel):s.page==='go-to'?['Date · '+days[s.day],'Hour · '+hours[s.hour],'Minute · '+minutes[s.minute]]:s.page==='log'?logRows[s.day]:[title];
 const index={search:s.item,date:s.day,hour:s.hour,minute:s.minute,event:s.eventField,'event-results':s.eventRow-pageStart,'go-to':s.eventField,'log-date':s.day,log:s.eventRow}[s.page];
 const hint={event:'SEL advances Date, Channel, then Type. Up returns to the previous field; Left and Right change the value.','event-results':rows.length?'Up and Down select; Left and Right change sample page; SEL opens a generated frame.':'No matching sample events. ESC returns to criteria.','go-to':'Left and Right choose a field; Up and Down change its sample value; SEL searches.','log-date':'Choose a sample date, then SEL opens its log.',log:'Read-only fictional system log. ESC returns to date selection.'}[s.page];
 return {title,lines:labels.length?[...labels]:['No matching sample events'],index:labels.length?index:undefined,current:index===undefined?'':labels[index],day:days[s.day],channel:channels[s.channel],time:hours[s.hour]+':'+minutes[s.minute],hasClip,hint,
  eventCount:rows.length,markers:s.page==='minute'?minutes.map((_,j)=>hasVideo(s,s.hour,j)):s.page==='hour'?hours.map((_,j)=>minutes.some((_,m)=>hasVideo(s,j,m))):[],
  note:'Fictional sample playback and logs only. No recording, camera, network, archiving or export.'};
}
export const trainer={
 id:'honeywell-hrde4x4',menuMapId:'honeywell-hrde4x4',title:'Honeywell HRDE4X4',category:'CCTV',packId:'honeywell-cctv',image:'honeywell-hrde4x4.webp',fascia:'honeywell-hrde4x4-timeline',
 source:{title:'Honeywell HRDE4X4 User Guide · 900.0399 Rev 3.01',url:pdf},
 scope:'Local recorder Search menu with fictional Event, Timeline, Go To, Go First, Go Last and Log routes. Red underlines mark timeline examples; yellow shows the selection. Archive remains reference only.',
 controls:[{id:'search',label:'Search'},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'sel',label:'SEL'},{id:'esc',label:'ESC'}],
 workflows:[
  {mapNode:'timeline',label:'Find a fictional clip on the timeline',description:'Select Timeline Search from Search, then choose a demo day and hour. On the minute timeline Up and Down change the sample channel and Left and Right move the time marker.',pdfPage:38,sourceUrl:pdf+'#page=38'},
  {mapNode:'preview',label:'Open a generated preview or exit',description:'Press SEL at a marked sample time to open a generated frame. ESC goes back. There are no real recordings or export actions.',pdfPage:39,sourceUrl:pdf+'#page=39'},
  {mapNode:'event',label:'Search sample event recordings',description:'Open Event Search and choose a fictional day, channel and recording type. Browse matching records and select one to see a generated frame.',pdfPage:37,sourceUrl:pdf+'#page=37'},
  {mapNode:'go-to',label:'Find a sample time directly',description:'In Go To, select a date, hour and minute. The emulator shows a frame only where the fictional fixture contains one.',pdfPage:39,sourceUrl:pdf+'#page=39'},
  {mapNode:'go-first',label:'Compare oldest and newest demo clips',description:'Go First and Go Last show the first and last sample records. No real disk is accessed.',pdfPage:40,sourceUrl:pdf+'#page=40'},
  {mapNode:'log',label:'Read the sample system log',description:'Choose Log and select a sample day to read its fictional system entries; ESC returns to date selection.',pdfPage:40,sourceUrl:pdf+'#page=40'},
 ],
 guidePosition:s=>[s.item,s.eventField,s.eventRow,s.day,s.hour,s.minute,s.channel,s.type],
 initialState,press,view,
};
