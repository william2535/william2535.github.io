const manual='https://mircom.com/wp-content/uploads/product_documents/LT-882_FX-2000_User_Guide.pdf';
const troubles=Object.freeze([
 Object.freeze(['Dec 03      10:55 AM','Sample intake lobby','SUPPLY SUPERVISION']),
 Object.freeze(['Dec 03      10:42 AM','Sample test corridor','POINT TROUBLE']),
 Object.freeze(['Dec 03      10:26 AM','Sample west landing','DEVICE TROUBLE']),
]);
// Invented records in the existing New DS display. Manual LT-882, PDF pp. 9–10.
const queues=Object.freeze({
 'alarm-queue':{title:'Alarm Queue',code:'ALM',records:[
  ['Dec 03      10:58 AM','Demo store smoke','ALARM'],['Dec 03      10:40 AM','Demo east detector','ALARM']]},
 'sup-queue':{title:'Supervisory Queue',code:'SUP',records:[
  ['Dec 03      10:57 AM','Demo sprinkler room','SUPERVISORY'],['Dec 03      10:39 AM','Demo valve input','SUPERVISORY']]},
 'trouble-queue':{title:'Trouble Queue',code:'TRB',records:troubles},
 'building-queue':{title:'Building Queue',code:'BLDG',records:[
  ['Dec 03      10:56 AM','Demo plant input','BUILDING MONITOR'],['Dec 03      10:38 AM','Demo service input','BUILDING MONITOR']]},
});
const initialState=()=>({screen:'overview',queue:null,event:0});
function press(s,key) {
 if(Object.hasOwn(queues,key))return {screen:'queue',queue:key,event:0};
 if(s.screen==='queue'&&(key==='up'||key==='down')){
  const length=queues[s.queue].records.length, older=key==='up'?1:-1;
  return {...s,event:(length+s.event+older)%length};
 }
 return s;
}
function view(s) {
 const q=queues[s.queue], title=q?.title??'Demo panel';
 const lines=q?[...q.records[s.event],q.code+' '+String(s.event+1).padStart(3,'0')+' of '+String(q.records.length).padStart(3,'0')]:
  ['MIRCOM FX-2000','Sample queues','TRAINING DISPLAY','Dec 03      11:00 AM'];
 return {...s,title,lines,note:'Fictional active queues, not event history. This exercise holds the selected queue for review. Real-panel priority changes, timed returns and equipment actions are not simulated.'};
}
export const trainer={
 id:'mircom-fx-2000-ds',menuMapId:'mircom-fx-2000-ds',title:'Mircom FX-2000 (New DS)',category:'Fire',packId:'mircom-fire',image:'mircom-fx-2000.webp',
 illustration:'mircom-fx-2000-ds-training.svg',fascia:'mircom-fx-2000-ds-trouble',
 source:{title:'Mircom FX-2000 User Guide · LT-882',url:manual},
 scope:'Review four fictional active queues on the New DS 4×20 LCD. The older Classic display and FleXNet are not represented.',
 controls:[...Object.entries(queues).map(([id,q])=>({id,label:q.title})),{id:'up',label:'Cursor up · previous item'},{id:'down',label:'Cursor down · next item'}],
 workflows:[
  {label:'Compare the four active queues',description:'Select Alarm, Supervisory, Trouble or Building on the fascia. Each opens its own newest fictional event.',pdfPage:10,sourceUrl:manual+'#page=10'},
  {label:'Open the latest current trouble',description:'Press the yellow Trouble Queue key. It opens the newest sample item first.',pdfPage:9,sourceUrl:manual+'#page=9'},
  {label:'Review older current troubles',description:'Use the cyan up and down arrows to browse the queue. The list wraps; press Trouble Queue again to start from the latest item.',pdfPage:10,sourceUrl:manual+'#page=10'},
 ],
 initialState,press,view,
};
