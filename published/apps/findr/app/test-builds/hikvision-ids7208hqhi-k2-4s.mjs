// UD25801B V4.28.000. Local playback only, on generated sample drawings and records.
const guide='https://www.hikvision.com/content/dam/hikvision/products/S000000001/S000000132/S000000133/S000000134/OFR000180/M000005750/User_Manual/UD25801B_Baseline_User-Manual-of-Turbo-HD-Digital-Video-Recorder_V4.28.000_20211012.pdf';
const mirror='https://www.security-systems.nl/wp-content/uploads/downloads/UD25801B_Baseline_User-Manual-of-Turbo-HD-Digital-Video-Recorder_V4.28.000_20211012-%281%29_manuals.pdf';
const days=Object.freeze([['02','2 December 2026'],['03','3 December 2026']]);
const channels=Object.freeze([['1','CH1 · Demo entrance'],['2','CH2 · Demo yard'],['3','CH3 · Demo corridor']]);
const clips=Object.freeze({
  '03-1':[[610,625],[638,650]],'03-2':[[603,614],[636,658]],'03-3':[],
  '02-1':[], '02-2':[[617,633]],'02-3':[[602,618],[645,653]],
});
const events=Object.freeze([
  {id:'motion-a',day:'03',channel:'1',start:612,stop:615,type:'motion'},
  {id:'alarm-a',day:'03',channel:'1',start:642,stop:645,type:'alarm'},
  {id:'motion-b',day:'03',channel:'2',start:608,stop:611,type:'motion'},
  {id:'alarm-b',day:'02',channel:'3',start:648,stop:650,type:'alarm'},
].map(Object.freeze));
const types=Object.freeze([['all','All sample recordings'],['motion','Motion example'],['alarm','Alarm example']]);
const speeds=[1,2,4,8];
const pad=m=>String(m).padStart(2,'0');
const stamp=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const exactStamp=(m,s)=>stamp(m)+':'+pad(s);
const initialSearch=()=>({from:600,to:660,event:'all'});
const init=()=>({page:'home',day:'03',channel:'1',extra:[],minute:600,second:0,playing:false,speed:1,filter:initialSearch(),applied:null,resultId:null});
const selected=s=>[s.channel,...s.extra];
const ranges=(day,channel)=>clips[day+'-'+channel]||[];
const matching=s=>ranges(s.day,s.channel);
const allSearchRows=c=>{
  if(!c||c.from>c.to)return [];
  const sampleRows=c.channels.flatMap(channel=>ranges(c.day,channel).map(([start,stop],index)=>({id:channel+'-'+index,channel,day:c.day,start,stop,type:'all'})));
  const list=c.event==='all'?sampleRows:events.filter(e=>e.day===c.day&&c.channels.includes(e.channel)&&e.type===c.event);
  return list.filter(r=>r.start<=c.to&&r.stop>=c.from).sort((a,b)=>a.start-b.start||a.channel.localeCompare(b.channel));
};
const result=s=>allSearchRows(s.applied).find(r=>r.id===s.resultId);
const activeChannels=s=>s.page==='result-playback'&&result(s)?[result(s).channel]:selected(s);
const segmentFor=(s,channel,minute=s.minute,second=s.second)=>{
  if(s.page==='result-playback'){
    const row=result(s);
    return row?.channel===channel&&minute>=row.start&&(minute<row.stop||(minute===row.stop&&second===0))?row:null;
  }
  return ranges(s.day,channel).find(([start,stop])=>minute>=start&&(minute<stop||(minute===stop&&second===0)))||null;
};
const hasFrame=(s,minute=s.minute,second=s.second)=>activeChannels(s).some(c=>segmentFor(s,c,minute,second));
const stopped=(s,extra={})=>({...s,...extra,playing:false});
const atTime=(s,minute,second=0)=>stopped(s,{minute,second});
function press(s,k){
  if(typeof k!=='string')return s;
  if(k==='home')return init();
  if(k==='playback')return stopped(s,{page:'playback',resultId:null});
  if(k==='back'){
    if(s.page==='result-playback')return stopped(s,{page:'search-results',resultId:null});
    if(s.page==='search-results')return stopped(s,{page:'custom-search'});
    if(s.page==='custom-search')return stopped(s,{page:'playback'});
    if(s.page==='playback')return init();
    return s;
  }
  if(s.page==='playback'||s.page==='custom-search'){
    const day=/^pick-day:(0[23])$/.exec(k)?.[1];
    if(day)return stopped(s,{day,minute:600,second:0});
    const ch=/^pick-channel:([123])$/.exec(k)?.[1];
    if(ch)return stopped(s,{channel:ch,extra:[],minute:600,second:0});
    const extra=/^toggle-channel:([123])$/.exec(k)?.[1];
    if(extra&&extra!==s.channel)return stopped(s,{extra:s.extra.includes(extra)?s.extra.filter(c=>c!==extra):[...s.extra,extra].sort()});
  }
  if(s.page==='playback'){
    if(k==='custom-search')return stopped(s,{page:'custom-search',filter:initialSearch(),applied:null,resultId:null});
    const minute=/^pick-minute:(6[0-5][0-9]|660)$/.exec(k)?.[1];
    if(minute)return atTime(s,Number(minute));
    const clip=/^clip-([0-1])$/.exec(k)?.[1];
    if(clip!==undefined&&matching(s)[Number(clip)])return atTime(s,matching(s)[Number(clip)][0]);
    const other=/^range-([123])-([01])$/.exec(k);
    if(other&&selected(s).includes(other[1])&&ranges(s.day,other[1])[Number(other[2])])return atTime(s,ranges(s.day,other[1])[Number(other[2])][0]);
  }
  if(s.page==='custom-search'){
    const field=/^filter-(from|to):(6[0-5][05]|660)$/.exec(k);
    if(field)return {...s,filter:{...s.filter,[field[1]]:Number(field[2])}};
    const event=/^filter-event:(all|motion|alarm)$/.exec(k)?.[1];
    if(event)return {...s,filter:{...s.filter,event}};
    if(k==='search')return stopped(s,{page:'search-results',applied:{...s.filter,day:s.day,channels:selected(s)},resultId:null});
    if(k==='empty-conditions')return {...s,filter:initialSearch()};
    return s;
  }
  if(s.page==='search-results'){
    const row=allSearchRows(s.applied).find(r=>k==='result:'+r.id);
    return row?stopped(s,{page:'result-playback',resultId:row.id,minute:row.start,second:0}):s;
  }
  if(s.page!=='playback'&&s.page!=='result-playback')return s;
  if(k==='toggle-play'&&hasFrame(s))return {...s,playing:!s.playing};
  if(k==='slower'||k==='faster'){
    const i=speeds.indexOf(s.speed)+(k==='slower'?-1:1);
    return {...s,speed:speeds[Math.max(0,Math.min(speeds.length-1,i))]};
  }
  if(k==='step-forward'||k==='step-back'){
    const n=Math.max(600*60,Math.min(660*60,s.minute*60+s.second+(k==='step-forward'?1:-1)));
    return atTime(s,Math.floor(n/60),n%60);
  }
  if(k==='playback-tick'&&s.playing){
    if(!hasFrame(s))return stopped(s);
    let n=s.minute*60+s.second;
    // Do not jump through recording gaps, even at faster practice speeds.
    for(let i=0;i<s.speed&&n<660*60;i++){
      const next=n+1;
      if(!hasFrame(s,Math.floor(next/60),next%60))return stopped(s,{minute:Math.floor(n/60),second:n%60});
      n=next;
    }
    return {...s,minute:Math.floor(n/60),second:n%60,playing:n<660*60};
  }
  return s;
}
function view(s){
  const at=stamp(s.minute), time=exactStamp(s.minute,s.second), frame=hasFrame(s);
  const segments=matching(s).map(([start,stop])=>({start,stop,label:stamp(start)+' to '+stamp(stop)}));
  const cameraViews=activeChannels(s).map(id=>({id,label:channels.find(c=>c[0]===id)[1],hasFrame:Boolean(segmentFor(s,id))}));
  const allRanges=selected(s).flatMap(id=>ranges(s.day,id).map(([start,stop],i)=>({id,key:'range-'+id+'-'+i,start,stop,label:stamp(start)+' to '+stamp(stop)})));
  const searchRows=allSearchRows(s.applied),selectedResult=result(s);
  const titles={home:'Local DVR demo',playback:'Playback','custom-search':'Custom Search','search-results':'Custom Searched Video Files','result-playback':'Playback'};
  const lines=s.page==='home'?['Local DVR demo','Open Playback to browse synthetic examples.']:
    s.page==='custom-search'?['Search the selected sample date and cameras.']:s.page==='search-results'?[searchRows.length+' sample recording'+(searchRows.length===1?'':'s')]:
    [at,frame?'Synthetic preview frame':'No sample recording at this time'];
  return {title:titles[s.page],lines,at,time,segments,hasFrame:frame,stamp:at,day:s.day,channels,days,cameraViews,
    allRanges,searchRows,selectedResult,types,selected:selected(s),filter:s.filter,
    searchError:s.applied&&s.applied.from>s.applied.to?'Start time must be on or before end time.':'',
    playing:s.playing,speed:s.speed,current:['playback','result-playback'].includes(s.page)?at+' · '+(frame?'Synthetic preview frame':'No sample recording'):'',
    note:'Offline practice with generated drawings and fictional records, not captured footage. Playback speed is a training subset (1×–8×); no cameras, recording settings, external streams, clips, downloads or networking.'};
}
export const trainer={
  id:'hikvision-ids7208hqhi-k2-4s',menuMapId:'hikvision-ids7208hqhi-k2-4s',title:'Hikvision iDS-7208HQHI-K2/4S',category:'CCTV',packId:'hikvision-cctv',
  image:'hikvision-ds7200-huhi-hqhi-shared.webp',fascia:'hikvision-v428-playback',
  source:{title:'Hikvision Turbo HD DVR User Manual · UD25801B V4.28.000',url:guide},
  sources:[{title:'UD25801B manufacturer manual · archived copy',url:mirror}],
  scope:'Local Playback in the V4.28.000 manual for iDS-7208HQHI-K2/4S. Simultaneous synthetic camera views, playback toolbar and Custom Search; not another firmware or the iDS-7208HUHI-M2/PXT.',
  controls:[{id:'home',label:'Local DVR demo'},{id:'playback',label:'Playback'},{id:'clip-0',label:'First synthetic recording',hiddenShortcut:true},{id:'clip-1',label:'Second synthetic recording',hiddenShortcut:true},
    {id:'toggle-channel:2',label:'Include CH2',hiddenShortcut:true},{id:'toggle-play',label:'Play/Pause',hiddenShortcut:true},{id:'faster',label:'Faster',hiddenShortcut:true},{id:'slower',label:'Slower',hiddenShortcut:true},
    {id:'step-forward',label:'Forward one sample second',hiddenShortcut:true},{id:'step-back',label:'Back one sample second',hiddenShortcut:true},{id:'custom-search',label:'Custom Search',hiddenShortcut:true},{id:'search',label:'Search',hiddenShortcut:true},{id:'result:1-0',label:'First CH1 search result',hiddenShortcut:true},{id:'back',label:'Back',hiddenShortcut:true}],
  workflows:[
    {label:'Select a date and camera',description:'Open Playback. Select the sample date and camera to reveal recordings available for that combination.',pdfPage:44,sourceUrl:mirror+'#page=64'},
    {label:'Seek to a sample recording',description:'Choose a marked range or use the practice timeline; compare synthetic preview frames with gaps where nothing is recorded.',pdfPage:44,sourceUrl:mirror+'#page=64'},
    {mapNode:'camera',label:'Compare two cameras at the same time',description:'Open Playback, include CH2 beside CH1, then choose an overlapping marked range. Both drawings use the same playhead; an unrecorded camera never shows a fictitious frame.',pdfPage:44,sourceUrl:mirror+'#page=64'},
    {mapNode:'toolbar',label:'Practise playback toolbar controls',description:'Select a marked recording and Play. Pause, select slower or faster training speeds, or move one sample second at a time. No real footage is played.',pdfPage:44,sourceUrl:mirror+'#page=64'},
    {mapNode:'custom-search',label:'Search and play a fictional video file',description:'Choose date and camera(s), open Custom Search, set the sample time and event type, Search, then select a returned file. Back keeps the search results and a second Back returns to the search conditions.',pdfPage:45,sourceUrl:mirror+'#page=65'},
    {mapNode:'custom-results',label:'Compare matching and empty search results',description:'A time or event filter returns only overlapping fictional recordings. A result begins at its sample start; an invalid time range or no matches cannot open a video.',pdfPage:46,sourceUrl:mirror+'#page=66'},
  ],
  guidePosition:s=>[s.channel,s.extra,s.day,s.minute,s.second,s.playing,s.speed,s.filter,s.applied,s.resultId],
  initialState:init,press,view,
};
