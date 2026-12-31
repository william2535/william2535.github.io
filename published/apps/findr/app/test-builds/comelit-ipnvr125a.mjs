// Synthetic recorder data and one fictional channel only. No equipment, network endpoints or credentials.
const url='https://staticpro.comelitgroup.com/storage/2018/11/10004/MT_IPNVR_100_EN_9ED.pdf';
const events=[
  {id:'four',type:'Exception',sub:'Video lost',channel:2,time:'2026-09-12T14:32'},
  {id:'three',type:'Alarm',sub:'Motion example',channel:3,time:'2026-09-12T14:24'},
  {id:'two',type:'Operation',sub:'Local view example',channel:null,time:'2026-09-12T14:20'},
  {id:'one',type:'Exception',sub:'Video lost',channel:1,time:'2026-09-12T14:10'},
];
const types={all:'All Type',alarm:'Alarm',exception:'Exception',operation:'Operation'};
const screens=new Set(['overview','device-log','stream','storage','playback','alarms']);
const sampleChannels=[{id:1,label:'CH 1 · Demo entrance'},{id:2,label:'CH 2 · Demo yard'},{id:3,label:'CH 3 · Demo workshop'}];
const sampleDays=['2026-09-12','2026-09-13'];
const sampleSegments=Object.freeze([
 {day:sampleDays[0],channel:1,from:0,to:8,type:'Continuous'},{day:sampleDays[0],channel:1,from:12,to:23,type:'Motion'},
 {day:sampleDays[0],channel:3,from:4,to:17,type:'Continuous'},{day:sampleDays[1],channel:2,from:0,to:15,type:'Motion'},
].map(Object.freeze));
const speedOptions=[1/16,1/8,1/4,1/2,1,2,4,8,16];
const maxFrame=23;
const stamp=f=>'14:24:'+String(Math.floor(f)).padStart(2,'0');
const segments=s=>sampleSegments.filter(r=>r.day===s.playbackDay&&s.playbackChannels.includes(r.channel));
const showFrame=(s,channel)=>segments(s).find(r=>r.channel===channel&&s.playbackFrame>=r.from&&s.playbackFrame<=r.to);
const initialPlayback=()=>({playbackChannels:[],playbackDay:sampleDays[0],playbackFrame:0,playing:false,speed:1});
const alarmRows=Object.freeze([
 {from:'2026-09-12 14:24:00',to:'2026-09-12 14:24:08',type:'Motion example',channel:3},
 {from:'2026-09-12 14:24:20',to:'2026-09-12 14:24:25',type:'Sample alarm input',channel:1}
].map(Object.freeze));

const initialCriteria=()=>({filter:'all',sub:'all',from:'2026-09-12T00:00',to:'2026-09-12T23:59'});
const roles=[{id:'viewer',label:'Viewer · sample permissions'},{id:'admin',label:'Administrator'}];
const canOpen=(s,k)=>k==='channels'?s.role==='admin':true;
const initialState=(role='viewer')=>({role,camera:false,found:false,channelSelected:false,searchSelected:false,screen:'overview',...initialCriteria(),applied:initialCriteria(),row:null,...initialPlayback()});
const validTime=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)&&Number.isFinite(Date.parse(v));
const list=c=>c.from>c.to?[]:events.filter(e=>(c.filter==='all'||e.type===types[c.filter])&&(c.sub==='all'||e.sub==='Video lost')&&e.time>=c.from&&e.time<=c.to);
const disclaimer='Fictional demonstration only. No camera, live stream, recorder, login or real recordings are connected.';
function press(state,key){
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...initialState(role.id),camera:state.camera};
  if(!canOpen(state,key))return state;
  if(key==='channels')return {...state,screen:'channels',found:false,channelSelected:false,searchSelected:false};
  if(screens.has(key))return {...initialState(state.role),camera:state.camera,screen:key};
  if(state.screen==='channels'&&state.role==='admin'){
    if(key==='ipc-search')return {...state,found:true,searchSelected:false,channelSelected:false};
    if(key==='ipc-found-select'&&state.found&&!state.camera)return {...state,searchSelected:!state.searchSelected};
    if(key==='ipc-save'&&state.searchSelected)return {...state,camera:true,searchSelected:false,found:false};
    if(key==='ipc-channel-select'&&state.camera)return {...state,channelSelected:!state.channelSelected};
    if(key==='ipc-delete'&&state.channelSelected&&state.camera)return {...state,camera:false,channelSelected:false,found:false};
    return state;
  }
  if(state.screen==='playback'){
    if(typeof key!=='string')return state;
    const picked=/^playback-channel:([123])$/.exec(key)?.[1];
    if(picked){
      const c=Number(picked), playbackChannels=state.playbackChannels.includes(c)?state.playbackChannels.filter(x=>x!==c):[...state.playbackChannels,c].sort();
      return {...state,playbackChannels,playing:false};
    }
    if(key==='playback-all')return {...state,playbackChannels:state.playbackChannels.length===sampleChannels.length?[]:sampleChannels.map(x=>x.id),playing:false};
    const day=/^playback-day:(2026-09-1[23])$/.exec(key)?.[1];
    if(day)return {...state,playbackDay:day,playbackFrame:0,playing:false};
    if(key==='playback-search')return {...state,playbackFrame:0,playing:false};
    if(key==='playback-stop')return {...state,playbackFrame:0,playing:false,speed:1};
    if(key==='playback-toggle'&&segments(state).length)return {...state,playing:!state.playing,playbackFrame:!state.playing&&state.playbackFrame===maxFrame?0:state.playbackFrame};
    if(key==='playback-step'&&segments(state).length)return {...state,playbackFrame:Math.min(maxFrame,Math.floor(state.playbackFrame)+1),playing:false};
    const seek=/^playback-seek:(0|4|8|12|16|20|23)$/.exec(key)?.[1];
    if(seek!==undefined&&segments(state).length)return {...state,playbackFrame:Number(seek),playing:false};
    if(key==='playback-slow'||key==='playback-fast'){
      const i=speedOptions.indexOf(state.speed)+(key==='playback-slow'?-1:1);
      return {...state,speed:speedOptions[Math.min(speedOptions.length-1,Math.max(0,i))]};
    }
    if(key==='playback-tick'&&state.playing){
      const next=Math.min(maxFrame,state.playbackFrame+state.speed);
      return {...state,playbackFrame:next,playing:next<maxFrame};
    }
    return state;
  }
  if(state.screen!=='device-log'||typeof key!=='string')return state;
  if(Object.hasOwn(types,key)){
    const next={...state.applied,filter:key,sub:'all'};
    return {...state,...next,applied:next,row:null};
  }
  if(key==='search'){
    const {filter,sub,from,to}=state;
    return {...state,applied:{filter,sub,from,to},row:null};
  }
  if(key.startsWith('row='))return list(state.applied).some(e=>e.id===key.slice(4))?{...state,row:key.slice(4)}:state;
  const at=key.indexOf('=');
  const field=key.slice(0,at),value=key.slice(at+1);
  if(field==='type'&&Object.hasOwn(types,value))return {...state,filter:value,sub:'all'};
  if(field==='sub'&&(value==='all'||(value==='video'&&state.filter==='exception')))return {...state,sub:value};
  if((field==='from'||field==='to')&&validTime(value))return {...state,[field]:value};
  return state;
}
function view(state){
  switch(state?.screen){
    case 'alarms':
      return {title:'Alarm · sample information',lines:alarmRows.map(r=>r.from+' — '+r.to+' · '+r.type+' · CH'+r.channel),alarmRows,
        note:disclaimer+' Read-only fictional alarm information. No controls for clearing or disabling are offered.'};
    case 'playback':
      return {title:'Video Playback',lines:['Channel Select','Date Select',stamp(state.playbackFrame)],sampleChannels,sampleDays,
        clips:state.playbackChannels.map(id=>({id,label:sampleChannels.find(c=>c.id===id).label,clip:showFrame(state,id)||null})),
        segments:segments(state),markers:[0,4,8,12,16,20,23].map(f=>({frame:f,at:stamp(f),recorded:segments(state).some(r=>f>=r.from&&f<=r.to)})),
        playbackTime:stamp(state.playbackFrame),note:disclaimer+' Select a fictional channel and sample day; preview pictures contain no real recordings.'};

    case 'channels':
      return {title:'IP Channel Setting',lines:[state.camera?'CH 3 · Fictional workshop camera':'CH 3 · Empty'],
        channelEditor:{camera:state.camera,found:state.found,channelSelected:state.channelSelected,searchSelected:state.searchSelected},
        note:disclaimer+' Search reveals only the built-in demo camera. Save applies the pending sample and Delete affects that sample channel only.'};

    case 'device-log': {
      const filter=state.applied.filter,rows=list(state.applied), selected=rows.find(e=>e.id===state.row);
      return {title:'Device Log',lines:['Main Type of Log: '+types[filter],rows.length+' sample records',
        ...rows.map(e=>[e.time.slice(11),e.type,e.sub,e.channel?'Channel '+e.channel:''].filter(Boolean).join(' · '))],
        rows, types, current:selected?`${selected.sub} · ${selected.channel?'Channel '+selected.channel:selected.type} · ${selected.time.slice(11)}`:'',
        error:state.applied.from>state.applied.to?'From must be on or before To.':'',
        note:disclaimer+' The sample Search reads only the built-in records.'};
    }
    case 'stream':
      return {title:'Stream Info',lines:['CH · Main Stream · Sub Stream','1 · 1,920 kb/s · 256 kb/s','2 · 0 kb/s · 0 kb/s','3 · 1,664 kb/s · 192 kb/s'],
        note:disclaimer+' These are sample stream values, not a diagnosis of a real channel.'};
    case 'storage':
      return {title:'HDD status (read-only)',lines:['HDD No. 1 · Local Hard Drive','Capacity: 500,000 MB','Free Space: 122,880 MB','Status: Normal'],
        note:disclaimer+' Values are fictional; no storage controls are exposed.'};
    default:
      return {title:'IPNVR125A front panel',lines:['Identify the POWER and LINK labels on the rack face.',
        'Choose a sample System view: Device Log, Stream Info or HDD status.'],
        note:disclaimer+' Power, Reset and the other physical controls are display-only.'};
  }
}
export const trainer={
  id:'comelit-ipnvr125a',menuMapId:'comelit-ipnvr125a',title:'Comelit IPNVR125A',category:'CCTV',fascia:'comelit-ipnvr125a-rack',
  scope:'IPNVR125A rack and fictional local monitor. Device Log, Stream Info, HDD status, read-only Alarm list and Video Playback with generated pictures. Existing Administrator dummy channel exercise is retained.',
  image:'comelit-ipnvr125a.webp',packId:'comelit-cctv',
  source:{title:'Comelit IP100 Network Video Recorder User Manual · MT_IPNVR_100_EN_9ED',url},
  roles,controlAvailable:canOpen,
  controls:[
    {id:'channels',label:'Open sample IP Channel Setting',demo:true},
    {id:'overview',label:'Show front panel',demo:true},
    {id:'device-log',label:'Open sample Device Log',demo:true},
    ...Object.entries(types).map(([id,label])=>({id,label:'Log filter: '+label,demo:true,hiddenShortcut:true})),
    {id:'stream',label:'Show sample Stream Info',demo:true},
    {id:'storage',label:'Show sample HDD status',demo:true},{id:'playback',label:'Video Playback',demo:true},{id:'alarms',label:'Read sample Alarm information',demo:true},
  ],
  workflows:[
    {label:'Add and remove one fictitious camera channel',description:'As Administrator, open IP Channel Setting. Search for the built-in demo camera, mark it, and choose Save. Mark the stored sample channel and choose Delete. This performs no network scan or recording.',pdfPage:7},
    {label:'Identify the camera removal view',description:'Delete operates only on the selected fictional channel. No real cameras or recordings can be changed.',pdfPage:10},
    {label:'Identify the IPNVR125A fascia',description:'Find POWER and LINK on the IPNVR125A rack face, beside the non-operating buttons.',pdfPage:43},
    {mapNode:'device-log',label:'Find a fictional Video lost event',description:'Open Device Log. Choose Exception and Video lost, set From to 12 September 2026 at 14:20, then select Search and open the remaining row.',pdfPage:33},
    {mapNode:'stream',label:'Read sample stream information',description:'Compare the main and sub-stream bitrates for three fictional channels; no video is shown.',pdfPage:34},
    {mapNode:'hdd',label:'Compare drive capacity and free space',description:'Read the fictional hard-drive status fields without operating any storage functions.',pdfPage:34},
    {mapNode:'playback',label:'Review a sample recording',description:'Open Playback, choose a fictional day and channel, then use the sample timeline and Play/Pause. Available segments are marked; an empty slot has no generated image.',pdfPage:37,sourceUrl:url+'#page=37'},
    {mapNode:'playback-speed',label:'Practise playback speed and frame play',description:'Slow and Fast change the simulated playback speed; Frame Play advances one generated image. Stop returns to the beginning of the sample timeline.',pdfPage:38,sourceUrl:url+'#page=38'},
    {mapNode:'alarm',label:'Read the fictional Alarm list',description:'Open Alarm from the main menu to compare sample timestamps and channel or port identifiers. No alarm state can be changed.',pdfPage:40,sourceUrl:url+'#page=40'},
  ],
  initialState,press,view,
};
