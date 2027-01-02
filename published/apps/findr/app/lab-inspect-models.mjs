// Inspection-only cabinets. Fascias follow the two FINDR emulators. Major
// components follow the illustrated guides linked below. The depth, small
// parts and unlabelled terminal strips are for recognition only.
import {hardware} from './lab-intruder-panel.mjs?findr_release=pair-6';

const white='#f6f6f0',silver='#cfd3d2',metal='#879098',dark='#38444d',ink='#131d26';
const cream='#efe9d2',paper='#f7f2e2',brown='#827c6e',red='#db332e',gold='#c99b53';

function fascia(m){
 const {text,box,cyl}=m;
 const {rounded}=hardware(m);
 function key(x,y,w,h,label,face,print,size,edge=ink){
  rounded(x,y,51,w,h,1.3,1.3,edge);
  rounded(x,y,52.3,w-1.25,h-1.25,1.2,1.1,face);
  box(x,y-h/2+1.1,53.5,w-3.5,.42,.1,face===ink?dark:face===cream?white:metal);
  if(label==='◀'){
   m.tri([x+4,y-6,53.72],[x+4,y+6,53.72],[x-5,y,53.72],print);
  }else if(label==='↩'){
   box(x+2,y-4,53.72,7,1.6,.14,print);
   box(x+5,y-.5,53.72,1.6,7,.14,print);
   box(x+1,y+3,53.72,9,1.6,.14,print);
   m.tri([x-2,y-.4,53.72],[x-2,y+6.4,53.72],[x-7,y+3,53.72],print);
  }else if(label==='↘'){
   box(x,y,53.72,12,1.5,.14,print,Math.PI/4);
   box(x+1,y+4,53.72,8,1.5,.14,print);
   box(x+4,y+1,53.72,1.5,8,.14,print);
  }else text(label,x,y,53.72,size,print,0,w-2);
 }
 function lock(x,y,r){
  cyl(x,y,51,r,1.6,ink);
  cyl(x,y,52.6,r-.75,2.8,silver,r-1.4);
  cyl(x,y,55.4,r-2.1,.35,dark,r-2.1);
  cyl(x,y,55.75,r-3.1,.55,metal,r-3.5);
  box(x,y,56.3,2,r+.5,.3,ink);
 }
 function lamp(x,y,on=false){
  cyl(x,y,51.5,2.4,.52,ink,2.4,12);
  cyl(x,y,52.02,2.05,.78,on?'#61fe81':'#929591',1.66,12);
  box(x-.52,y-.7,52.8,1,.45,.14,silver);
 }
 return {rounded,key,lock,lamp};
}

function pearlLid(m){
 const {box,cyl,text,ring}=m,{rounded,key,lock,lamp}=fascia(m);
 // Dark moulded front with a recessed centre and a lock on the right.
 rounded(0,0,41.1,435,355,2.8,5,ink);
 rounded(0,-.8,43.9,432,352,2.1,5,'#51565d');
 rounded(0,0,46,426,346,2.3,4,'#30343b');
 for(const side of [-1,1]){
  box(side*176,-8,48.3,4.5,271,.32,'#20242c');
  box(side*178,-8,48.62,.65,270,.22,'#717980');
 }
 cyl(197,0,48.3,8,1.5,'#53585b',7.6);
 cyl(197,0,49.8,6.6,.55,ink);
 box(197,0,50.35,1.3,7,.2,dark);
 rounded(0,-9,48.3,327,237,1.35,3,metal);
 rounded(0,-9,49.65,324,234,1.35,2.5,'#565f68');
 box(78,-9,51,.6,232,.22,silver);
 // LCD, tab selectors, four softkeys and numeric pad.
 const screen='#d7e8dd',lcd='#20332d';
 rounded(-70,-67,51,121,100,1.5,2.6,ink);
 box(-70,-67,52.5,115,94,.6,screen);
 box(-70,-106,53.1,115,16,.16,lcd);
 text('NOTIFIER    PEARL',-70,-106,53.32,9,screen);
 text('System normal',-70,-74,53.22,10.5,lcd);
 text('FINDR training site',-70,-59,53.22,6.8,lcd);
 box(-70,-27,53.1,115,14,.19,'#55695e');
 text('Status',-107,-27,53.4,6.2,white);
 text('Menu',-35,-27,53.4,6.2,white);
 for(let i=0;i<4;i++)key(-113.5+i*29,-6,27,14,'○',ink,white,9,dark);
 for(const i of [0,1])key(-145,-105+77*i,18,16,i?'⇄':'↘',ink,white,11,dark);
 function pad(j,i,t,col=white){
  key(16+19*j,-109+14.6*i,17,13.5,t,ink,col,8.6,dark);
 }
 pad(1,0,'↑');
 ['‹','*','›'].forEach((t,j)=>pad(j,1,t));
 pad(1,2,'↓');
 pad(0,3,'✓','#c6ec99');pad(1,3,'i','#a6dffb');pad(2,3,'×','#ffaaa4');
 [1,2,3,4,5,6,7,8,9,'⇧',0,'C'].forEach((t,i)=>pad(i%3,4+Math.floor(i/3),t));
 const actions=['Mute buzzer','Extend delay','End delay','Silence alarms','Sound alarms','Reset','Fire output','Fire protection','Disable alarms'];
 actions.forEach((label,i)=>{
  const y=-109+i*13.1;
  box(119,y,51,71,11.8,.32,'#c7ced2');
  key(91,y,14,11.8,i+1,ink,white,6,dark);
  text(label,126,y,51.41,5.9,ink,0,52);
 });
 // Optional 64-zone strip used in the Pearl exercise.
 box(-42,27,51,228,34,.4,'#acb7bd');
 for(let i=0;i<64;i++){
  const x=-150.5+7*(i%32),y=i<32?15.3:31.3;
  cyl(x,y,51.4,2.1,.56,dark,2.1,10);
  cyl(x,y,51.96,1.6,.5,'#853c3c',1.48,10);
  text(i+1,x,y+6.6,51.52,4.2,ink);
 }
 const leds=['Fire','Fault','Disable','Test','Pre-alarm','System Fault','Delay Active','Alarm Fault / Disabled',
  'Fire Protection Active','Fire Protection Fault / Disabled','Fire Output Active','Fire Output Fault / Disabled','Power','Technical Alarm','Day Mode'];
 const widths=[33,56,85,54];
 leds.forEach((name,i)=>{
  const j=Math.floor(i/4),x=-156+widths.slice(0,j).reduce((a,b)=>a+b,0),v=53+(i%4)*13.7;
  lamp(x+3.5,v,name==='Power');
  text(name,x+widths[j]/2+3.5,v,51.3,4.9,white,0,widths[j]-10);
 });
 lock(119,35,12);
 rounded(119,81,51,64,35,.55,2,ink);
 ring(119,72,51.55,20,23,.42,red,.35,2.12,20);
 text('PEARL',119,74,51.68,11,white);
 cyl(140,76,51.55,4,1,white,3.6,14);
 box(0,142,48.3,72,21,1,silver);
 box(0,142,49.3,70,19,.4,white);
 cyl(-27,139,49.7,5,.35,red,5,16);
 text('N',-27,139,50.1,7,white);
 text('NOTIFIER',5,139,49.84,9.6,ink);
 text('by Honeywell',5,146.7,49.84,4.7,ink);
}

function morleyLid(m){
 const {box,text}=m,{rounded,key,lock}=fascia(m);
 hardware(m).cover(375,240,[[-179,-28],[179,-28]],'#e7dfc8');
 rounded(0,-12,46.6,331,174,1.65,5,brown);
 rounded(0,-12,48.25,329,172,2.75,4.5,'#d0cabe');
 // Top strip with the optional key switch and a green monochrome LCD.
 rounded(0,-58,51,318,67,.7,3,'#a59e8e');
 lock(-134,-58,13);
 rounded(-18,-58,51.7,174,49,.85,2.2,'#475343');
 box(-18,-58,52.55,168,43,.65,'#b4cf84');
 text('MORLEY-IAS   dimension',-18,-66,53.35,9.8,'#1c351d');
 text('System normal',-18,-49,53.35,9.3,'#1c351d');
 const navy='#1d3e51';
 for(const [x,v,t] of [[119,-78,'↑'],[99,-58,'←'],[139,-58,'→'],[119,-38,'↓']])
  key(x,v,18,18,t,cream,navy,13,navy);
 const left=['Fire','Fault','Disablement','Delayed mode','Alarms silenced','Buzzer muted','Sounders disabled','Relays disabled','Power'];
 const right=['Supply fault','CPU fault','Sounder fault','Earth fault','Test'];
 for(const [i,list] of [left,right].entries())list.forEach((name,j)=>{
  const x=i?-88:-154,v=(i?5:-14)+9.4*j,w=i?43:52;
  box(x,v,51,6,6,.5,brown);
  box(x,v,51.5,4.4,4.4,.78,name==='Power'?'#61ec69':name==='Fire'?'#b26d61':'#c6bfa9');
  box(x+6+w/2,v,51,w,8,.51,paper);
  text(name,x+6+w/2,v,51.7,5.5,ink,0,w-2);
 });
 for(const i of [0,1])key(-83,-9+66*i,16,15,'F'+(i+1),cream,navy,6.9,brown);
 [1,2,3,4,5,6,7,8,9,'×',0,'✓'].forEach((t,i)=>{
  key(-26+(i%3)*21,-8+21*Math.floor(i/3),19,19,t,cream,navy,11,brown);
 });
 ['◀','⊗','⊘','!✓','↩'].forEach((t,j)=>{
  key(47+j*25,-7,22,22,t,j<2?'#54483e':cream,j<2?white:navy,12,j<2?red:navy);
 });
 box(97,39,51,122,50,.4,brown);
 box(97,39,51.4,120,48,.4,'#e8decc');
 for(let i=0;i<20;i++){
  const x=44+11.75*(i%10),v=i<10?22.5:45;
  text(i+1,x,v,51.98,5.7,ink);
  box(x,v+9,51.8,6.6,6.6,.65,brown);
  box(x,v+9,52.45,5.1,5.1,.55,'#864e42');
 }
 box(105,95,46.6,119,25,.65,'#b6ae94');
 box(105,95,47.25,117,23,.5,'#faf4e2');
 text('MORLEY-IAS  ·  dimension',105,91,47.9,8.6,navy,0,110);
 text('DX1e-20S',143,101,47.9,6.7,ink);
}

// Shared board detail, with generic sockets and no connection legends.
function parts(m){
 const {box,text,cyl,screw}=m;
 const {ic,smd,track}=hardware(m);
 function strip(x,y,n,col='#55ac7c'){
  box(x,y,16,6*n,15,8,ink);
  for(let i=0;i<n;i++){
   const a=x+6*(i-(n-1)/2);
   box(a,y,24,5.86,14.8,5,col);
   box(a,y-4.6,29,4.3,3,.2,dark);
   box(a,y+5.6,29,5.7,1.2,.48,metal);
   cyl(a,y+.8,29,2.6,.25,dark,2.6,12);
   cyl(a,y+.8,29.25,2,.23,silver,2,12);
   box(a,y+.8,29.49,3.5,.45,.1,ink,i*.36+.8);
  }
 }
 function chip(x,y){
  for(const k of [-1,1])for(let i=0;i<6;i++){
   const u=x+(i-2.5)*3.6;
   track([u,y+10*k],[u,y+15*k],[u+k*4,y+19*k]);
   track([x+10*k,y+i*3-8],[x+15*k,y+i*3-8],[x+18*k,y+i*3-11]);
   smd(x+20*k,y+i*3-11,i%3===0?'#d6b292':ink);
  }
  ic(x,y,21,21,12,'CPU');
 }
 function relay(x,y,i){
  box(x,y,16,14,22,9,ink);
  box(x,y,25,13,21,1.6,white);
  text('RL'+i,x,y-3,26.7,4.2,dark);
  for(let k=0;k<3;k++)box(x,y+2+k*2,26.6,8,.72,.16,metal);
 }
 function hinge(x,y){
  box(x,y,4,7,30,24,metal);
  for(const i of [-1,0,1])box(x,y+i*9,28,6.8,8.5,8,i?silver:dark);
 }
 function fix(x,y){
  cyl(x,y,4,6,7,metal,5.8,16);
  screw(x,y,12.7,4);
 }
 return {strip,chip,relay,hinge,fix};
}

function pearlPanel(m){
 const {box,text,screw,cyl}=m;
 const {rounded,board,ic,header,barcode,smd,track,capacitor,slot,fixing,fuse,cable}=hardware(m);
 const {strip,chip,relay,hinge,fix}=parts(m);
 // Dark backbox and a separate folded cable plate along the top.
 rounded(0,0,0,435,355,4,4,'#686e73');
 for(const s of [-1,1]){
  const x=s*213;
  box(x,0,4,8,350,35,dark);
  box(x,0,39,8,351,2,metal);
  box(0,173*s,4,434,8,36,dark);
  box(0,173*s,40,434,8,1,metal);
  fixing(180*s,-148);fixing(180*s,114);
  for(const v of [-112,112])fix(s*199,v);
  hinge(-211,99*s);
 }
 box(0,-150,4,345,36,3,metal);
 for(let i=0;i<18;i++){
  const x=(i%9-4)*37+(i<9?-7:7),v=i<9?-158:-142;
  cyl(x,v,7,8.2,.4,silver,8.2,18);
  cyl(x,v,7.4,7.4,.3,dark,7.4,18);
  cyl(x,v,7.7,6.5,.2,'#737c84',6.45,18);
 }
 box(0,-43,4,380,166,4,metal);
 board(-4,-42,358,150,'#087b54');
 for(const x of [-139,-74,-14,43]){
  strip(x,-105,8,x===-74||x===43?'#5396ad':'#8cc679');
  for(let j=0;j<7;j++){
   const u=x-18+j*6;
   track([u,-99],[u,-85],[u+3,-82],[u+3,-77]);
   smd(u,-90);
  }
 }
 for(let i=0;i<4;i++)relay(-160+i*19,-68,i+1);
 header(-133,-43,18);
 for(let i=0;i<10;i++){
  smd(-156+i*5,-34,'#dbc193');
  smd(-156+i*5,-28);
 }
 for(const x of [-149,-124,-99])capacitor(x,-8,7.2);
 chip(-55,-50);
 ic(-56,-9,22,14,9,'FLASH');
 for(const x of [-10,17]){
  ic(x,-67,14,19,8);
  ic(x,-33,14,19,8);
  for(const s of [-1,1])for(let j=0;j<6;j++)smd(x+s*10,-68+j*6);
 }
 header(-118,21,17,false,'#b9c5bf');
 header(-53,21,12);
 header(6,21,11,false,'#41688a');
 barcode(53,18,36);
 box(32,-8,16.2,70,17,.4,white);
 text('NOTIFIER   PEARL',32,-10,16.8,6.8,ink);
 text('2 LOOP',32,-3,16.8,4,dark);
 for(let i=0;i<3;i++)capacitor(100+i*24,13,7.9);
 fuse(166,-3,'',true);
 // Enclosed supply and a separate connector cover.
 rounded(124,-57,16,109,94,15,3,ink);
 rounded(124,-57,31,106,91,2,3,'#40494e');
 for(let i=0;i<11;i++)for(const v of [-89,-25])box(84+i*8,v,33,4,14,.23,ink);
 box(124,-57,33,72,35,.31,'#f9d452');
 text('!',124,-63,33.54,16,ink);
 text('POWER SUPPLY',124,-48,33.54,6.2,ink);
 for(const x of [78,169])for(const v of [-97,-17])screw(x,v,34.15,2);
 box(162,-117,6,31,24,18,ink);
 box(162,-117,24,30,22,1.1,dark);
 box(162,-117,25.1,17,13,.22,white);
 text('MTB',162,-117,25.45,5.4,ink);
 // Reinforced tray and pair of 12 Ah batteries.
 for(const x of [-185,185])slot(x,71,15,44);
 for(const x of [-84,84]){
  rounded(x,105,4,156,107,30,3,ink);
  rounded(x,104,34,155,107,2,3,'#283139');
  box(x,70,36,152,1.8,.61,dark);
  box(x,114,36,119,62,.4,white);
  box(x,94,36.4,119,22,.22,'#224d6a');
  text('STANDBY',x-22,94,36.7,8.4,white);
  text('12 V   12 Ah',x+32,94,36.7,7.5,white);
  text('SEALED LEAD ACID BATTERY',x,112,36.5,6.1,ink);
  for(let i=0;i<5;i++)box(x-16,120+i*4,36.4,71-i%3*8,1.4,.17,metal);
  for(let i=0;i<10;i++)box(x+26+i*2.7,128,36.4,i%3===0?2:1,18,.17,dark);
  for(const s of [-1,1]){
   const u=x+s*61;
   box(u,59,36,17,13,1.3,s>0?ink:red);
   box(u,59,37.3,11,7,.8,silver);
   screw(u,59,39.1,2.4);
   text(s>0?'−':'+',u,76,36.25,7.1,white);
  }
 }
 cable([[-23,59,38],[-23,32,37],[23,32,37],[23,59,38]],ink,2.05);
}

function morleyPanel(m){
 const {box,cyl,lathe,text,screw}=m;
 const {cabinet,board,knockout,header,barcode,fixing,capacitor,ic,smd,battery,cable}=hardware(m);
 const {strip,chip,relay,hinge,fix}=parts(m);
 cabinet(375,240,9,cream);
 for(const s of [-1,1]){
  hinge(-182,s*77);
  fix(s*177,4);
  fixing(s*171,95);
  for(let i=1;i<=(s<0?6:4);i++)knockout(s*23*i,-95);
  box(s*150,103,5,21,12,30,metal);
 }
 fixing(0,-95);
 // Short one-loop base card. In the small cabinet the batteries sit
 // in front of the lower edge of the PCB.
 board(-44,-9,242,132,'#186449');
 strip(-135,-61,5);
 strip(-93,-61,7,'#4f96cd');
 strip(-46,-61,6);
 strip(3,-61,7);
 strip(46,-61,5,'#4f96cd');
 for(let i=0;i<3;i++)relay(-143+i*19,-31,i+1);
 for(const x of [-148,-128,-108])capacitor(x,1,6);
 chip(-62,-25);
 ic(-19,-28,17,24,9);
 for(let i=0;i<8;i++){
  smd(-35,-38+i*5);
  smd(-3,-38+i*5,'#d9b977');
 }
 header(-56,6,16);
 barcode(-16,9,25);
 header(37,-41,12);
 capacitor(53,-18,9);
 capacitor(29,-18,9);
 box(41,3,16.1,59,13,.44,white);
 text('DX1e   •   1 LOOP',41,3,16.7,6.1,ink,0,53);
 // Toroidal transformer with an insulated winding and central clamp.
 const x=127,y=-26;
 cyl(x,y,4,43,3,ink);
 lathe(x,y,[[10,7],[35,7],[42,12],[42,27],[37,33],[15,33],[10,30],[10,7]],'#ba772e');
 for(let i=0;i<50;i++){
  const a=i*Math.PI/25;
  box(x+29*Math.cos(a),y+29*Math.sin(a),33,14,1.35,.34,i%2?'#e7a652':gold,a);
 }
 cyl(x,y,33,23,1.4,ink,22);
 cyl(x,y,34.4,21,2,metal,19);
 cyl(x,y,36.4,8,1.4,silver,8,6);
 screw(x,y,39.1,4.1,.65);
 box(x,-90,4,34,27,17,dark);
 box(x,-90,21,33,26,1.3,ink);
 box(x,-90,22.3,22,16,.4,'#ffd352');
 text('!',x,-90,22.8,14,ink);
 const a=battery(-77,65),b=battery(77,65);
 cable([a[1],[-16,3,36],[16,3,36],b[0]],ink,1.85);
}

export const pearl={
 width:435,height:355,panel:pearlPanel,lid:pearlLid,
 source:'NOTIFIER Pearl · Basic Installation Guide, p. 2',
 url:'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Honeywell%20Pearl_%20basic%20install.pdf#page=2'
};
export const morley={
 width:375,height:240,panel:morleyPanel,lid:morleyLid,
 source:'Morley-IAS Dimension · 996-147-000-4, pp. 12 & 20',
 url:'https://fireandelectrical.co.uk/wp-content/uploads/2018/07/DX-1-2-Loop-Product-Manual.pdf#page=12'
};
