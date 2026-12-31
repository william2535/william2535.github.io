// AXIS Camera Station Edge playback for S3008 Mk II: fictional generated clips only.
const base='https://help.axis.com/download/um_camera_station_edge_t10074276_2510.pdf';
const cameraList=Object.freeze([
 Object.freeze({id:'bay',name:'Loading bay',codec:'H.264',resolution:'1920 × 1080',protocol:'TCP (sample)',audio:'No audio'}),
 Object.freeze({id:'office',name:'Workshop',codec:'H.265',resolution:'1280 × 720',protocol:'TCP (sample)',audio:'No audio'})
]);
const samples=Object.freeze([
 Object.freeze({id:'0',title:'Loading bay',type:'Continuous',from:0,to:4,camera:'bay',day:'14'}),
 Object.freeze({id:'1',title:'Delivery trolley',type:'Motion',from:6,to:9,camera:'bay',day:'14'}),
 Object.freeze({id:'2',title:'Loading bay',type:'Continuous',from:10,to:15,camera:'bay',day:'14'}),
 Object.freeze({id:'3',title:'Workshop recording',type:'Continuous',from:2,to:6,camera:'office',day:'14'}),
 Object.freeze({id:'4',title:'Workshop delivery',type:'Motion',from:10,to:13,camera:'office',day:'14'}),
 Object.freeze({id:'5',title:'Workshop recording',type:'Continuous',from:0,to:8,camera:'office',day:'15'})
]);
const maximum=15;
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const initialState=()=>({screen:'overview',camera:'bay',cameraListOpen:false,context:false,details:false,day:'14',time:0,playing:false,speed:1});
const clips=s=>samples.filter(c=>c.camera===s.camera&&c.day===s.day);
const clipAt=s=>clips(s).find(c=>s.time>=c.from&&(s.time<c.to||(c.to===maximum&&s.time===maximum)));
const selectedCamera=s=>cameraList.find(c=>c.id===s.camera);
function press(s,k){
 if(k==='playback'&&s.screen==='overview')return {...s,screen:'playback',cameraListOpen:false,context:false,details:false};
 if(k==='overview'&&s.screen==='playback')return {...s,screen:'overview',playing:false};
 if(s.screen==='overview'){
   if(k==='cameras')return {...s,cameraListOpen:!s.cameraListOpen,context:false,details:false};
   if(k.startsWith('camera-')&&s.cameraListOpen&&cameraList.some(c=>c.id===k.slice(7)))return {...s,camera:k.slice(7),time:0,playing:false,cameraListOpen:false,context:false,details:false};
   if(k==='context')return {...s,context:!s.context,details:false,cameraListOpen:false};
   if(k==='stream-details'&&s.context)return {...s,details:true,context:false};
   if(k==='close-stream-details'&&s.details)return {...s,details:false};
   return s;
 }
 if(s.screen!=='playback')return s;
 if(k==='date-14'||k==='date-15')return {...s,day:k.slice(-2),time:0,playing:false};
 const list=clips(s);
 if((k==='step-back'||k==='step-forward')&&list.length){
   return {...s,time:limit(s.time+(k==='step-back'?-.5:.5),0,maximum),playing:false};
 }
 if(k==='toggle')return list.length?{...s,playing:!s.playing,time:!s.playing&&s.time===maximum?0:s.time}:s;
 if(k==='tick'&&s.playing){
  const time=Math.min(maximum,s.time+s.speed*.5);
  return {...s,time,playing:time<maximum};
 }
 if(k==='speed-half'||k==='speed-one'||k==='speed-two')return {...s,speed:{'speed-half':.5,'speed-one':1,'speed-two':2}[k]};
 if(!list.length)return s;
 if(k==='previous'||k==='next'){
  const clip=k==='next'?list.find(c=>c.from>s.time):list.findLast(c=>c.from<(clipAt(s)?.from??s.time));
  return clip?{...s,playing:false,time:clip.from}:s;
 }
 const match=/^seek-(0|2|4|6|8|10|12|14)$/.exec(k);
 if(match)return {...s,time:Number(match[1]),playing:false};
 return s;
}
function view(s){
  const clip=clipAt(s),segments=clips(s),title=s.screen==='overview'?'Video operation':!segments.length?'No sample recordings':clip?'Recorded video':'No recording at this time';
  const time='09:15:'+s.time.toFixed(2).padStart(5,'0').replace(/(?:\.00|(?<=\.[0-9])0)$/,'');
  return {title,lines:[title],...s,clip,timeLabel:time,segments,cameras:cameraList,cameraInfo:selectedCamera(s),
   note:'Generated scenes only, no live streams. FINDR never makes a device or cloud connection, and nothing is exported or shared.'};
}
export const trainer={
 id:'axis-s3008-mk-ii',menuMapId:'axis-s3008-mk-ii',title:'AXIS S3008 Mk II · Camera Station Edge',category:'CCTV',packId:'axis-cctv',image:'axis-s3008-family.webp',
 illustration:'axis-s3008-mk-ii-training.svg',fascia:'axis-edge-sample-playback',
 source:{title:'AXIS Camera Station Edge user manual · T10074276/2510',url:base},
 scope:'Practice as a fictional authorised operator in the Camera Station Edge web app, not on the front of the recorder. Choose a sample camera, inspect simulated stream details and find fictional recordings by date. No connection, credentials or cloud functions.',
 controls:[{id:'playback',label:'Go to playback'},{id:'overview',label:'Video operation'},
  {id:'cameras',label:'Cameras'},{id:'camera-bay',label:'Loading bay'},{id:'camera-office',label:'Workshop'},
  {id:'context',label:'Camera context menu'},{id:'stream-details',label:'Stream details'},{id:'close-stream-details',label:'Close stream details'},
  {id:'date-14',label:'14 September'},{id:'date-15',label:'15 September'},{id:'toggle',label:'Play or pause recording'},
  {id:'step-back',label:'Skip 0.5 seconds backward'},{id:'step-forward',label:'Skip 0.5 seconds forward'},
  {id:'previous',label:'Jump to previous recording'},{id:'next',label:'Jump to next recording'},
  {id:'speed-half',label:'0.5×'},{id:'speed-one',label:'1×'},{id:'speed-two',label:'2×'},
  ...[0,2,4,6,8,10,12,14].map(x=>({id:'seek-'+x,label:'Seek to second '+x}))],
 workflows:[
  {label:'Find a sample recording by date',description:'Open playback and choose 14 September. Blue is continuous recording, red is motion, and a striped area has no sample clip. The 15th is empty for Loading bay.',pdfPage:32,sourceUrl:base+'#page=32'},
  {label:'Review a motion clip',description:'Jump to the next sample recording, play or pause, and use either half-second step button to move precisely.',pdfPage:32,sourceUrl:base+'#page=32'},
  {label:'Choose a camera',description:'In Video operation open Cameras and select Workshop. The displayed scene and its separate recording timeline change.',pdfPage:25,sourceUrl:base+'#page=25'},
  {label:'Inspect stream details',description:'Open the camera context menu, select Stream details, and read example codec, resolution, transport and audio fields. Close to return to the sample scene.',pdfPage:30,sourceUrl:base+'#page=30'},
  {label:'Find Workshop on 15 September',description:'Select Workshop from Cameras, open playback, choose 15 September and inspect its generated continuous sample. Compare Loading bay on the same date.',pdfPage:32,sourceUrl:base+'#page=32'}
 ],
 guidePosition:s=>[s.camera,s.cameraListOpen,s.context,s.details,s.day,s.playing,s.speed],
 initialState,press,view,
};
