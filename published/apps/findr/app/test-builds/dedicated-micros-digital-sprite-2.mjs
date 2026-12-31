// Digital Sprite 2 operator card: synthetic read-only event log and playback.
const card='https://securexsecurity.co.uk/wp-content/uploads/2023/06/dedicated-micros-ds2-operating-instruction.pdf';
const duration=24;
const clamp=n=>Math.min(duration-1,Math.max(0,n));
const types=['All','Alarm','System','VMD'];
const times=['09:00','10:00','11:00','12:00','13:00','14:00'];
const date='12 Sep 2026';
const events=Object.freeze([
 {id:0,type:'System',camera:1,time:0,frame:0,title:'Fictional startup'},
 {id:1,type:'VMD',camera:1,time:1,frame:4,title:'Demo entrance activity'},
 {id:2,type:'Alarm',camera:2,time:2,frame:8,title:'Sample alarm record'},
 {id:3,type:'VMD',camera:3,time:3,frame:12,title:'Demo corridor activity'},
 {id:4,type:'System',camera:4,time:4,frame:16,title:'Sample system status'},
 {id:5,type:'Alarm',camera:1,time:5,frame:20,title:'Fictional alarm record'}
].map(Object.freeze));
const initialState=()=>({mode:'standby',frame:0,speed:0,from:0,to:times.length-1,type:0,cameras:[1,2,3,4],applied:null,row:0,field:0,gotoTime:0});
const matching=s=>s.applied?events.filter(r=>(s.applied.type===0||r.type===types[s.applied.type])&&s.applied.cameras.includes(r.camera)&&r.time>=s.applied.from&&r.time<=s.applied.to):events;
const eventLabel=r=>times[r.time]+' · CH'+r.camera+' · '+r.type+' · '+r.title;
const bounded=(n,max)=>Math.min(max,Math.max(0,n));

function press(s,key){
  if(key==='mode')return initialState();
  if(key==='goto'&&s.mode!=='event-list'&&s.mode!=='event-filter')return {...s,mode:'goto',gotoTime:bounded(Math.floor(s.frame/4),times.length-1),speed:0};
  if(s.mode==='goto'){
    if(['up','right','down','left'].includes(key)){const step=key==='up'||key==='right'?1:-1;return {...s,gotoTime:bounded(s.gotoTime+step,times.length-1)};}
    if(key==='play')return {...s,mode:'play',frame:s.gotoTime*4,speed:0};
    return s;
  }
  if(key==='event'){
    if(s.mode==='event-list')return {...s,mode:'event-filter',field:0};
    if(s.mode==='event-filter')return {...s,mode:'event-list',row:0,applied:{type:s.type,from:s.from,to:s.to,cameras:[...s.cameras]}};
    return {...initialState(),mode:'event-list'};
  }
  if(s.mode==='event-list'){
    const records=matching(s);
    if(key==='play'&&records[s.row])return {...s,mode:'play',frame:records[s.row].frame,speed:0};
    if(['up','down','rewind','forward'].includes(key)&&records.length){
      const step={up:-1,down:1,rewind:-3,forward:3}[key];
      return {...s,row:bounded(s.row+step,records.length-1)};
    }
    return s;
  }
  if(s.mode==='event-filter'){
    const cam=/^camera-([1-4])$/.exec(key)?.[1];
    if(cam){const n=Number(cam);return {...s,cameras:s.cameras.includes(n)?s.cameras.filter(x=>x!==n):[...s.cameras,n].sort()};}
    if(key==='time-now')return {...s,to:times.length-1};
    if(key==='left'||key==='right')return {...s,field:bounded(s.field+(key==='left'?-1:1),2)};
    if(key==='up'||key==='down'){
      const field=['type','from','to'][s.field];
      return {...s,[field]:bounded(s[field]+(key==='up'?1:-1),(field==='type'?types:times).length-1)};
    }
    return s;
  }

  if(key==='play'){
    const mode=s.mode==='play'?'review':'play';
    return {...s,mode,speed:0};
  }
  if(key==='pause'&&['play','review'].includes(s.mode))return {...s,mode:'paused',speed:0};
  if(key==='rewind'||key==='forward'){
    const d=key==='forward'?1:-1;
    if(s.mode==='paused')return {...s,frame:clamp(s.frame+d)};
    if(s.mode==='standby')return {...s,mode:'play',frame:key==='rewind'?duration-1:0,speed:d};
    return {...s,mode:'play',speed:Math.sign(s.speed)===d?d*Math.min(3,Math.abs(s.speed)+1):d};
  }
  if(key==='tick'&&['play','review'].includes(s.mode)){
    const delta=s.speed?Math.sign(s.speed)*Math.pow(2,Math.abs(s.speed)-1):(s.mode==='review'?1:2);
    const frame=clamp(s.frame+delta);
    return frame===s.frame?{...s,mode:'paused',speed:0}:{...s,frame};
  }
  return s;
}
function view(s){
  const title={standby:'DIGITAL SPRITE 2',play:'PLAY MODE',review:'REVIEW MODE',paused:'PAUSED',goto:'Goto time','event-list':'Event Log','event-filter':'Event Filter'}[s.mode];
  const lines=s.mode==='standby'?['Synthetic recording ready','Practice only · no connected videos']:[`Frame ${s.frame+1} of ${duration}`,s.speed?`${s.speed<0?'Rewind':'Fast forward'} ×${Math.pow(2,Math.abs(s.speed)-1)}`:'Synthetic recording'];
  const records=matching(s),selected=records[s.row],start=Math.floor(s.row/3)*3;
  const filterLines=['Event type · '+types[s.type],'Filter from · '+times[s.from],'Filter to · '+times[s.to]];
  const isList=s.mode==='event-list',isFilter=s.mode==='event-filter',isGoto=s.mode==='goto';
  return {title,lines:isList?(records.length?records.slice(start,start+3).map(eventLabel):['No matching sample events']):isFilter?filterLines:isGoto?[date+' · '+times[s.gotoTime], 'Arrows change the sample time; Play opens it.']:lines,
    frame:isList?(selected?.frame??0):isGoto?s.gotoTime*4:s.frame,preview:isList?Boolean(selected):!isFilter&&s.mode!=='standby',playing:s.mode==='play'||s.mode==='review',
    mode:s.mode,selected:isList&&selected?s.row-start:isFilter?s.field:undefined,cameras:s.cameras,date,
    count:records.length,note:'Built-in fictional test frames only. No real camera, archived images, export or live recording.'};
}
export const trainer={
 id:'dedicated-micros-digital-sprite-2',menuMapId:'dedicated-micros-digital-sprite-2',title:'Dedicated Micros Digital Sprite 2',category:'CCTV',packId:'dedicated-micros-cctv',
 image:'dedicated-micros-digital-sprite2.webp',fascia:'dedicated-sprite2-playback',
 source:{title:'Dedicated Micros Digital Sprite 2 operator card',url:card},
 scope:'16-way recorder front transport controls, Goto time and Event Log with sample Event Filter. Practise viewing and filtering fictional recordings; Activity Data grid, recording, copy and export are outside this scope.',
 controls:[{id:'play',label:'Play / Review'},{id:'rewind',label:'Rewind / previous frame'},{id:'forward',label:'Fast forward / next frame'},{id:'pause',label:'Pause'},{id:'mode',label:'Mode · leave playback'},{id:'goto',label:'Goto time (hold Play on hardware)'},{id:'event',label:'Event log / filter'},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'time-now',label:'Time now (demo)'},...Array.from({length:4},(_,i)=>({id:'camera-'+(i+1),label:'Toggle sample camera '+(i+1)}))],
 workflows:[
 {mapNode:'play',label:'Play and review the synthetic clip',description:'Press Play, then press it again for slower Review mode. The training clip contains no real footage.',pdfPage:1,sourceUrl:card+'#page=1'},
 {mapNode:'frame',label:'Step through paused frames',description:'Pause, use the rewind and fast forward keys to move by one sample frame, then press Mode to leave.',pdfPage:1,sourceUrl:card+'#page=1'},
 {mapNode:'goto',label:'Find a sample recording by time',description:'Use Goto (hold Play on hardware; direct accessible button here), choose the fictional time with the cursor arrows and press Play to open the generated scene.',pdfPage:1,sourceUrl:card+'#page=1'},
 {mapNode:'event',label:'Read the sample event log',description:'Tap Event. Move through the fictional rows with Up/Down or page with transport keys; Play shows the highlighted example and Mode exits.',pdfPage:1,sourceUrl:card+'#page=1'},
 {mapNode:'event-filter',label:'Filter the sample event log',description:'Press Event again from the log. Choose a fictional event type and sample bounds with the cursors, use sample camera keys to select matching channels, and tap Event to show results.',pdfPage:1,sourceUrl:card+'#page=1'},
 ],
 initialState,press,view,
};
