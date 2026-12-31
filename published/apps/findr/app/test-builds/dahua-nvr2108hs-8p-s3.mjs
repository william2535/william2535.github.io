// Dahua NVR2108HS-8P-S3. Documented local log-search shape; synthetic immutable records only.
const guide='https://materialfile.dahuasecurity.com/uploads/cpq/61577/user_manual/Dahua_Network_Video_Recorder_User_Manual_V2.4.2.pdf';
const types=[['all','All'],['system','System'],['storage','Storage'],['playback','Playback']];
const periods=[['today','Demo day 1'],['previous','Demo day 2']];
const rows=Object.freeze([
  {id:'d5',day:'today',at:'17:20',type:'storage',what:'Sample disk status checked'},
  {id:'d4',day:'today',at:'16:42',type:'system',what:'Demo unit status report'},
  {id:'d3',day:'today',at:'15:10',type:'playback',what:'Fictional playback viewed'},
  {id:'d2',day:'today',at:'14:35',type:'system',what:'Demo unit startup complete'},
  {id:'d1',day:'previous',at:'11:15',type:'storage',what:'Prior-day synthetic disk status'},
].map(Object.freeze));
// Only two channels have fictional recordings; the exact 8-channel model is otherwise empty.
const recordTypes=[['general','General'],['alarm','Alarm'],['motion','Motion']];
const recordings=Object.freeze([
 {id:'loading',channel:1,day:'14',from:0,to:4,type:'general',title:'Loading bay'},
 {id:'delivery',channel:1,day:'14',from:6,to:9,type:'motion',title:'Delivery trolley'},
 {id:'loading2',channel:1,day:'14',from:10,to:15,type:'general',title:'Loading bay'},
 {id:'workshop',channel:2,day:'14',from:2,to:6,type:'general',title:'Workshop'},
 {id:'workshop-event',channel:2,day:'14',from:10,to:14,type:'alarm',title:'Workshop event'},
 {id:'workshop-prev',channel:2,day:'15',from:0,to:8,type:'general',title:'Workshop'}
].map(Object.freeze));
const channels=Array.from({length:8},(_,i)=>({id:i+1,label:i===0?'Loading bay':i===1?'Workshop':'Channel '+(i+1)}));
const playbackInitial=()=>({channel:1,day:'14',time:0,playing:false,started:false,speed:1,filters:recordTypes.map(([id])=>id)});
const init=()=>({page:'home',draft:{type:'all',period:'today'},applied:null,selected:null,detail:false,...playbackInitial()});
const available=s=>recordings.filter(r=>r.channel===s.channel&&r.day===s.day&&s.filters.includes(r.type));
const at=(s,time=s.time)=>available(s).find(r=>time>=r.from&&time<r.to);
const clock=time=>'09:15:'+time.toFixed(2).padStart(5,'0').replace(/(?:\.00|(?<=\.[0-9])0)$/,'');
const reports={
 version:[['Product model','NVR2108HS-8P-S3'],['Software version','FINDR sample only'],['Firmware','Not connected']],
 disk:[['No.','1*'],['Device name','sda (sample)'],['Physical position','Cabinet_1'],['Properties','Read/Write'],['Total Space','4 TB'],['Free Space','2.2 TB'],['Health status','Normal (sample)'],['Status','Normal (sample)']],
 record:[['Device name','sda (sample)'],['Start time','14 Sep · 09:15:00'],['End time','15 Sep · 09:15:08']],
 bps:channels.map(c=>[String(c.id),c.id===1?'1920 × 1080':c.id===2?'1280 × 720':'—',c.id===1?'2048':c.id===2?'1024':'0'])
};
const reportTitles={version:'Version',disk:'Disk',record:'Record',bps:'BPS'};

const title=(pairs,k)=>pairs.find(x=>x[0]===k)?.[1];
const matches=s=>s.applied?rows.filter(r=>r.day===s.applied.period&&(s.applied.type==='all'||r.type===s.applied.type)):[];
function press(s,k){
  if(k==='home')return init();
  if(k==='back'){
    if(s.page==='playback')return {...s,page:'home',playing:false,started:false};
    if(s.page==='log'&&s.detail)return {...s,detail:false};
    if(s.page==='system-info'||s.page==='log')return {...s,page:'maintenance',detail:false};
    if(reportTitles[s.page])return {...s,page:'system-info'};
    if(s.page==='maintenance')return {...s,page:'home'};
    return s;
  }
  if(k==='maintenance'&&s.page==='home')return {...s,page:'maintenance',detail:false};
  if(k==='system-info'&&s.page==='maintenance')return {...s,page:'system-info'};
  if(reportTitles[k]&&s.page==='system-info')return {...s,page:k};
  if(k==='playback'&&s.page==='home')return {...s,...playbackInitial(),page:'playback'};
  if(s.page==='playback'){
    const ch=/^channel-([1-8])$/.exec(k);
    if(ch)return {...s,channel:Number(ch[1]),time:0,playing:false,started:false};
    if(k==='date-14'||k==='date-15')return {...s,day:k.slice(-2),time:0,playing:false,started:false};
    if(k==='record-type-all')return {...s,filters:s.filters.length===recordTypes.length?[]:recordTypes.map(([id])=>id),playing:false,started:false};
    const type=/^record-type-(general|alarm|motion)$/.exec(k)?.[1];
    if(type)return {...s,filters:s.filters.includes(type)?s.filters.filter(x=>x!==type):[...s.filters,type],playing:false,started:false};
    const list=available(s);
    const seek=/^seek-(0|2|4|6|8|10|12|14)$/.exec(k);
    if(seek){
      const time=Number(seek[1]),has=Boolean(at(s,time));
      return {...s,time,playing:has,started:has};
    }
    if(k==='toggle'){
      if(s.playing)return {...s,playing:false};
      const active=at(s)||list.find(r=>r.from>=s.time)||list[0];
      if(!active)return s;
      return {...s,time:at(s)?s.time:active.from,playing:true,started:true};
    }
    if(k==='tick'&&s.playing){
      const time=s.time+.5*s.speed, clip=at(s);
      return clip&&time<clip.to?{...s,time}:{...s,time:clip?clip.to:s.time,playing:false};
    }
    if(k==='stop')return {...s,time:0,playing:false,started:false,speed:1};
    if(k==='slow'||k==='fast'){const speed=k==='slow'?.5:2;return {...s,speed:s.speed===speed?1:speed};}
    if(k==='frame-prev'||k==='frame-next'){
      if(s.playing||!s.started)return s;
      const clip=at(s),time=s.time+(k==='frame-prev'?-.25:.25);
      return clip&&time>=clip.from&&time<clip.to?{...s,time}:s;
    }
    return s;
  }
  if(k==='log'&&s.page==='maintenance')return {...s,page:'log',selected:null,detail:false};
  if(s.page!=='log')return s;
  const pick=/^pick-(type|period):(\w+)$/.exec(k);
  if(pick&&title(pick[1]==='type'?types:periods,pick[2]))return {...s,draft:{...s.draft,[pick[1]]:pick[2]}};
  if(k==='search')return {...s,applied:{...s.draft},selected:null,detail:false};
  const list=matches(s), index=list.findIndex(r=>r.id===s.selected);
  const id=/^row-(d[1-5])$/.exec(k)?.[1];
  if(id&&list.some(r=>r.id===id))return {...s,selected:id};
  if(k==='details'&&index>=0)return {...s,detail:true};
  if(k==='close-details')return {...s,detail:false};
  if(s.detail&&(k==='previous'||k==='next')&&index>=0){
    const target=list[index+(k==='previous'?-1:1)];
    return target?{...s,selected:target.id}:s;
  }
  return s;
}
function view(s){
  const note='Illustrative offline search of immutable fictional records. No real video, export, clearing, devices, passwords or live connectivity.';
  if(s.page==='home')return {title:'Main Menu',lines:['Main Menu','Maintenance','Playback'],note};
  if(s.page==='maintenance')return {title:'Maintenance',lines:['Maintenance','Log','System Info'],note};
  if(s.page==='system-info')return {title:'System Info',lines:Object.values(reportTitles),note};
  if(reportTitles[s.page])return {title:reportTitles[s.page],lines:reports[s.page].map(r=>r.join(' · ')),report:reports[s.page].map(r=>[...r]),note};
  if(s.page==='playback'){
    const segments=available(s),clip=at(s);
    return {title:'Playback',lines:[clip?clip.title:segments.length?'No recording at this time':'No matching sample recordings'],playing:s.playing,
      clip,segments,channels,recordTypes,channelName:channels[s.channel-1].label,timeLabel:clock(s.time),
      status:s.playing?'Play':s.started?'Pause':'Stop',note};
  }
  const list=matches(s).map(r=>({...r,typeName:title(types,r.type)}));
  const focus=list.find(r=>r.id===s.selected);
  return {title:'Log',lines:list.length?list.map(x=>x.at+' · '+x.what):[s.applied?'No matching sample records':'Choose criteria and Search'],
    rows:list,types,periods,focus,current:focus?.what||'',note};
}
export const trainer={
  id:'dahua-nvr2108hs-8p-s3',menuMapId:'dahua-nvr2108hs-8p-s3',title:'Dahua NVR2108HS-8P-S3',category:'CCTV',packId:'dahua-cctv',
  image:'dahua-nvr-hs-compact.webp',fascia:'dahua-nvr-v242-log',
  source:{title:'Dahua Network Video Recorder User Manual · V2.4.2',url:guide},
  scope:'Fictional local read-only operator practice matching V2.4.2: Maintenance Log, System Info and single-channel Playback. No connected equipment or configuration changes.',
  controls:[{id:'home',label:'Main Menu'},{id:'maintenance',label:'Maintenance'},{id:'log',label:'Log'},{id:'search',label:'Search'},{id:'details',label:'Details'},{id:'previous',label:'Previous'},{id:'next',label:'Next'},{id:'close-details',label:'Close details'},{id:'back',label:'Back'},
    {id:'system-info',label:'System Info'},...rows.map(r=>({id:'row-'+r.id,label:r.at+' '+r.what})),...Object.entries(reportTitles).map(([id,label])=>({id,label})),
    {id:'playback',label:'Playback'},{id:'date-14',label:'14 September'},{id:'date-15',label:'15 September'},
    ...channels.map(c=>({id:'channel-'+c.id,label:'Channel '+c.id+' '+c.label})),
    {id:'record-type-all',label:'All recording types'},...recordTypes.map(([id,label])=>({id:'record-type-'+id,label})),
    {id:'toggle',label:'Play or pause'},{id:'stop',label:'Stop Playback'},{id:'frame-prev',label:'Previous frame'},{id:'frame-next',label:'Next frame'},{id:'slow',label:'Slow play'},{id:'fast',label:'Fast forward'},
    ...[0,2,4,6,8,10,12,14].map(x=>({id:'seek-'+x,label:'Seek to second '+x}))],
  workflows:[
    {label:'Search the fictional maintenance log',description:'Open Maintenance and Log. Select a sample type and period, then press Search. No recorder settings are changed.',pdfPage:394,sourceUrl:guide+'#page=410'},
    {label:'Read one result and move through matching entries',description:'Select a result, choose Details, and use Previous or Next. The rows are synthetic and cannot be exported or removed.',pdfPage:394,sourceUrl:guide+'#page=410'},
    {label:'Read firmware information',description:'Open Maintenance, System Info, Version. Read fictional device identification and exit without changes.',pdfPage:395,sourceUrl:guide+'#page=411'},
    {label:'Read the disk report',description:'Open Maintenance, System Info, Disk. Inspect the fictional disk capacity, free space and health. Return to System Info.',pdfPage:395,sourceUrl:guide+'#page=411'},
    {label:'Read recording information',description:'Open Maintenance, System Info, Record. Find the beginning and end of the fictional recording period.',pdfPage:196,sourceUrl:guide+'#page=212'},
    {label:'Read video bitrate',description:'Open Maintenance, System Info, BPS. Compare the fictional connected channel readouts to empty channels.',pdfPage:396,sourceUrl:guide+'#page=412'},
    {label:'Find a single-channel sample recording',description:'Open Playback with local disk and Record preselected. Choose date and camera. Click a coloured time-bar segment to play; empty periods have no sample.',pdfPage:180,sourceUrl:guide+'#page=196'},
    {label:'Filter the time bar',description:'In Playback deselect All and select Motion; only fictional motion clips remain visible on the selected date and channel.',pdfPage:178,sourceUrl:guide+'#page=194'},
    {label:'Review a sample frame by frame',description:'Select a recording, pause it, and use Previous or Next frame. The practice scene uses 4 generated frames per second, not actual camera footage.',pdfPage:180,sourceUrl:guide+'#page=196'},
  ],
  guidePosition:s=>[s.draft,s.applied,s.detail,s.channel,s.day,s.playing,s.started,s.speed,s.filters],
  initialState:init,press,view,
};
