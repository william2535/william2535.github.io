// Samsung SVR-960C Search Mode §5.2: synthetic local playback only.
const initialState=()=>({screen:'monitor',row:0,edited:false,part:0,channel:1,day:10,hour:8,min:12,interval:1,result:0,searchDay:10,searchHour:8,searchMin:12,rangeStart:10,rangeStartHour:8,rangeStartMin:0,rangeEnd:11,rangeEndHour:23,rangeEndMin:59,eventChannel:0,eventType:0,eventRow:0,returnScreen:'thumbnail',playback:null});
const source="https://download.masterbc.co.rs/static/documents/1499_3.pdf";
const searchTiles=['Time','Calendar','Event','Thumbnail'];
const days=[10,11];
const bounds=(v,a,b)=>Math.max(a,Math.min(b,v));
const stagger=[1,2,5,10];
const eventTypes=['All','Motion','Video loss','Text'];
const records=Object.freeze([
 {day:10,hour:8,minute:12,channel:1,type:'Motion'},
 {day:10,hour:8,minute:24,channel:2,type:'Text'},
 {day:10,hour:9,minute:8,channel:1,type:'Video loss',recorded:false},
 {day:11,hour:8,minute:2,channel:2,type:'Motion'},
 {day:11,hour:9,minute:36,channel:1,type:'Text'},
 {day:11,hour:10,minute:45,channel:2,type:'Motion'}
].map(Object.freeze));
const pad=v=>String(v).padStart(2,'0');
const timeStamp=(h,m)=>pad(h)+':'+pad(m)+':00';
const dateStamp=(d,h,m)=>pad(d)+' Sep · '+timeStamp(h,m);
const recLabel=r=>dateStamp(r.day,r.hour,r.minute)+' · CH'+r.channel+' · '+r.type;
const offset=(d,h,m)=>(d-10)*1440+h*60+m;
const matching=s=>records.filter(r=>offset(r.day,r.hour,r.minute)>=offset(s.rangeStart,s.rangeStartHour,s.rangeStartMin)&&offset(r.day,r.hour,r.minute)<=offset(s.rangeEnd,s.rangeEndHour,s.rangeEndMin)&&(s.eventChannel===0||r.channel===s.eventChannel)&&(s.eventType===0||r.type===eventTypes[s.eventType]));
const hasSample=(day,hour,minute,channel)=>records.some(r=>r.recorded!==false&&r.day===day&&r.hour===hour&&(minute===undefined||r.minute===minute)&&(channel===undefined||r.channel===channel));
const openClip=(s,r,returnScreen)=>({...s,screen:'search-clip',returnScreen,playback:r??null});
const sampleAt=(d,h,m)=>records.find(r=>r.recorded!==false&&r.day===d&&r.hour===h&&r.minute===m);
const firstAtHour=(d,h)=>records.find(r=>r.recorded!==false&&r.day===d&&r.hour===h);
const searchScreenByRow=['time','calendar','event','thumbnail'];

const timeFor=(s,i)=>{
 const total=((s.hour*60+s.min)*60+i*s.interval);
 const part=v=>String(v).padStart(2,'0');
 return part(Math.floor(total/3600)%24)+':'+part(Math.floor(total/60)%60)+':'+part(total%60);
};
function press(s,key){
 const changed=patch=>({...s,...patch});
 const dy=key==='up'?-1:key==='down'?1:0;
 const dx=key==='left'?-1:key==='right'?1:0;
 if(key==='esc'){
   if(s.screen==='search-clip')return changed({screen:s.returnScreen});
   if(s.screen==='event-results')return changed({screen:'event',row:4,edited:false});
   if(s.screen==='calendar-minute')return changed({screen:'calendar-hour'});
   if(s.screen==='calendar-hour')return changed({screen:'calendar'});
   if(['time','event'].includes(s.screen)&&s.edited)return changed({edited:false});
   if(['time','calendar','event'].includes(s.screen))return changed({screen:'search',row:searchScreenByRow.indexOf(s.screen),edited:false});
   if(s.screen==='results'||s.screen==='clip')return changed({screen:'thumbnail',row:3,edited:false});
   if(s.screen==='thumbnail'&&s.edited)return changed({edited:false});
   if(s.screen==='thumbnail')return changed({screen:'search',row:3});
   return changed({screen:'monitor',row:0});
 }
 if(s.screen==='monitor')return key==='search'?changed({screen:'search',row:0}):s;
 if(s.screen==='search'){
   const tap=/^open-(time|calendar|event|thumbnail)$/.exec(key)?.[1];
   if(tap||key==='enter')return changed({screen:tap||searchScreenByRow[s.row],row:0,part:0,edited:false});
   if(dx||dy)return changed({row:bounds(s.row+(dx||dy),0,3)});
   return s;
 }
 if(s.screen==='time'||s.screen==='event'){
   const isEvent=s.screen==='event', last=isEvent?4:1;
   if((key==='search'||key==='enter'&&s.row===last)&&!s.edited){
    if(isEvent)return changed({screen:'event-results',eventRow:0});
    return openClip(s,sampleAt(s.searchDay,s.searchHour,s.searchMin),'time');
   }
   if(key==='enter')return changed({edited:!s.edited,part:0});
   if(!s.edited&&dy)return changed({row:bounds(s.row+dy,0,last)});
   if(s.edited&&isEvent&&s.row===2&&dy)return changed({eventChannel:bounds(s.eventChannel-dy,0,9)});
   if(s.edited&&isEvent&&s.row===3&&dy)return changed({eventType:bounds(s.eventType-dy,0,eventTypes.length-1)});
   if(s.edited&&(!isEvent||s.row<2)){
    if(dx)return changed({part:bounds(s.part+dx,0,2)});
    if(dy){
     const prefix=isEvent?(s.row===0?'rangeStart':'rangeEnd'):'search';
     const field=s.part===0?(isEvent?prefix:prefix+'Day'):prefix+(s.part===1?'Hour':'Min');
     return changed({[field]:bounds(s[field]-dy,s.part===0?10:0,s.part===0?11:s.part===1?23:59)});
    }
   }
   return s;
 }
 if(s.screen==='event-results'){
   const rows=matching(s);
   const id=/^event-row-(\d+)$/.exec(key)?.[1];
   if(id!==undefined&&rows[Number(id)])return openClip({...s,eventRow:Number(id)},rows[Number(id)],'event-results');
   if(key==='enter'&&rows[s.eventRow])return openClip(s,rows[s.eventRow],'event-results');
   if(dy||dx)return changed({eventRow:bounds(s.eventRow+(dy||dx),0,Math.max(rows.length-1,0))});
 }
 if(s.screen==='calendar'){
   const picked=/^calendar-day:(10|11)$/.exec(key)?.[1];
   if(picked)return changed({searchDay:Number(picked),screen:'calendar-hour'});
   if(dy||dx)return changed({searchDay:bounds(s.searchDay+(dy||dx),10,11)});
   if(key==='enter')return changed({screen:'calendar-hour'});
 }
 if(s.screen==='calendar-hour'){
   const picked=/^calendar-hour:(\d|1\d|2[0-3])$/.exec(key)?.[1];
   if(picked!==undefined)return changed({searchHour:Number(picked),searchMin:0,screen:'calendar-minute'});
   if(dx||dy)return changed({searchHour:bounds(s.searchHour+(dx||dy),0,23)});
   if(key==='calendar-minutes')return changed({screen:'calendar-minute',searchMin:0});
   if(key==='enter')return openClip(s,firstAtHour(s.searchDay,s.searchHour),'calendar-hour');
 }
 if(s.screen==='calendar-minute'){
   const picked=/^calendar-minute:(\d|[1-5]\d)$/.exec(key)?.[1];
   if(picked!==undefined)return openClip({...s,searchMin:Number(picked)},sampleAt(s.searchDay,s.searchHour,Number(picked)),'calendar-minute');
   if(dx||dy)return changed({searchMin:bounds(s.searchMin+(dx||dy),0,59)});
   if(key==='enter')return openClip(s,sampleAt(s.searchDay,s.searchHour,s.searchMin),'calendar-minute');
 }
 if(s.screen==='thumbnail'){
   if(key==='search'||key==='enter'&&s.row===3)return changed({screen:'results',result:0,edited:false});
   if(key==='enter'&&s.row<3)return changed({edited:!s.edited});
   if(s.row===1&&(dx||s.edited&&dy)){
     if(dx)return changed({part:bounds(s.part+dx,0,2)});
     if(s.part===0)return changed({day:days[bounds(days.indexOf(s.day)-dy,0,1)]});
     if(s.part===1)return changed({hour:bounds(s.hour-dy,0,23)});
     return changed({min:bounds(s.min-dy,0,59)});
   }
   if(dy&&s.edited&&s.row===0)return changed({channel:bounds(s.channel-dy,1,2)});
   if(dy&&s.edited&&s.row===2)return changed({interval:stagger[bounds(stagger.indexOf(s.interval)-dy,0,3)]});
   if(dy)return changed({row:bounds(s.row+dy,0,3)});
   return s;
 }
 if(s.screen==='results'){
   const tap=/^thumbnail-(\d|1[0-5])$/.exec(key);
   if(tap)return changed({screen:'clip',result:Number(tap[1])});
   if(key==='func')return changed({screen:'thumbnail',row:3});
   if(dx||dy)return changed({result:bounds(s.result+dx+dy*4,0,15)});
   if(key==='enter')return changed({screen:'clip'});
 }
 if(s.screen==='clip'&&key==='func')return changed({screen:'thumbnail',row:3});
 if(s.screen==='search-clip'&&key==='func')return changed({screen:s.returnScreen});
 return s;
}
function view(s){
 const title={monitor:'Sample monitor',search:'Search',thumbnail:'Thumbnail',results:'Thumbnail results',clip:'Sample playback',time:'Time',calendar:'Calendar','calendar-hour':'Calendar · Hour','calendar-minute':'Calendar · Minute',event:'Event','event-results':'Event results','search-clip':s.playback&&s.playback.recorded!==false?'Sample playback':'No sample recording'}[s.screen];
 const fieldValues=[String(s.channel),[String(s.day).padStart(2,'0')+' Sep',String(s.hour).padStart(2,'0'),String(s.min).padStart(2,'0')],s.interval+' sec'];
 const eventResults=matching(s).map(r=>({...r,label:recLabel(r)}));
 const viewFields=s.screen==='time'?[['Search Time',[pad(s.searchDay)+' Sep',pad(s.searchHour),pad(s.searchMin)]],['Search',[]]]:[['Search Start Time',[pad(s.rangeStart)+' Sep',pad(s.rangeStartHour),pad(s.rangeStartMin)]],['Search End Time',[pad(s.rangeEnd)+' Sep',pad(s.rangeEndHour),pad(s.rangeEndMin)]],['Event Channel',[s.eventChannel?'CH'+s.eventChannel:'All']],['Event Type',[eventTypes[s.eventType]]],['Search',[]]];
 const calendarCells=Array.from({length:s.screen==='calendar-minute'?60:24},(_,i)=>({value:i,label:pad(i),recorded:hasSample(s.searchDay,s.screen==='calendar-minute'?s.searchHour:i,s.screen==='calendar-minute'?i:undefined)}));
 return {title,lines:[title],...s,fieldValues,time:timeFor(s,s.result),searchTiles,viewFields,eventResults,calendarCells,hasFrame:Boolean(s.playback&&s.playback.recorded!==false),playbackLabel:s.playback?recLabel(s.playback):'',recordingStart:dateStamp(10,8,12),recordingEnd:dateStamp(11,10,45),
   frames:Array.from({length:16},(_,i)=>({time:timeFor(s,i),id:i})),
   note:'Generated pictures, dates and channel names only. The simulated recorder has no real video, device connection or copy controls.'};
}
export const trainer={
 id:'samsung-svr960c',menuMapId:'samsung-svr960c',title:'Samsung Techwin SVR-960C',category:'CCTV',packId:'samsung-cctv',image:'samsung-svr960c.webp',illustration:'samsung-svr960c-training.svg',fascia:'samsung-svr960c-thumbnails',
 source:{title:'Samsung Techwin SVR Series User Manual · SVR-960C',url:source},
 scope:'All four local Search Mode routes: Time, Calendar, Event and Thumbnail. The nine-channel SVR-960C practice recorder contains fictional examples on channels 1 and 2 only; no real recordings or exports.',
 controls:[
  {id:'search',label:'Search'},{id:'func',label:'Func'},{id:'esc',label:'Esc'},{id:'enter',label:'Play / Enter'},
  {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},
  {id:'open-time',label:'Time search'},{id:'open-calendar',label:'Calendar search'},{id:'open-event',label:'Event search'},{id:'open-thumbnail',label:'Thumbnail search'},...Array.from({length:16},(_,i)=>({id:'thumbnail-'+i,label:'Play thumbnail '+(i+1)}))
 ],
 workflows:[
  {mapNode:'thumbnail',label:'Find sample thumbnails',description:'Press Search, select Thumbnail and use the arrows and Play / Enter to set the channel, time and interval.',pdfPage:48,sourceUrl:source+'#page=48'},
  {mapNode:'select',label:'Open a sample frame',description:'Press Search again to show 16 frames. Select one and press Play / Enter, or tap it. Func takes you back to the search criteria.',pdfPage:49,sourceUrl:source+'#page=49'},
  {mapNode:'time',label:'Search a specific sample time',description:'Open Time, compare the first and last sample timestamps, edit Search Time and select Search. A generated frame is shown only at a fixture timestamp.',pdfPage:46,sourceUrl:source+'#page=46'},
  {mapNode:'calendar',label:'Browse the sample calendar',description:'Open Calendar, choose one of the demo dates, then select an hour. A tap on an hour expands the minute status; choosing a marked minute opens its generated picture.',pdfPage:47,sourceUrl:source+'#page=47'},
  {mapNode:'event',label:'Filter fictional event recordings',description:'Open Event and edit the search range, channel and event type. Search returns matching sample records. Select one to see its fictional recording.',pdfPage:48,sourceUrl:source+'#page=48'},
 ],
 initialState,press,view,
};
