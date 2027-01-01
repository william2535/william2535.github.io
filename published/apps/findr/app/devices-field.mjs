import gentDetails from './devices-gent.mjs';
const compact=gentDetails['facp-d442a96b-9a39-4e76-b773-5f7676e175dc-p19-vigilon-compact-device-loop-circuit'];
// Source views are measured against the named sheets. A schematic conductor
// is presented on an isolated training plate, never given a fictitious screw.
import {strip,pcb,screw} from './devices-gent.mjs';
const ivory='#f0ede7',white='#fefef9',edge='#b7babe',ink='#172431',silver='#bec7c8',brass='#c08a41',blue='#35a2e2';
const tau=2*Math.PI;
const rail=(m,pts,c=ink,w=.74)=>m.tube(pts.map(([x,y,z=4.5])=>[x,y,z]),w,c,9);
function plate(m,w,h){
 m.box(0,0,0,w,h,2.5,'#8394a0');
 m.box(0,0,2.5,w-.6,h-.6,1.15,ivory);
}
function marker(m,[x,y,z=7]){
 m.cyl(x,y,3.65,2.93,z-3.76,ink);
 m.cyl(x,y,z-.12,1.92,.14,brass);
}
function alarm(m,x,y,r,style){
 const k=r/36;
 m.lathe(x,y,[[0,3.9],[r,3.9],[r,7],[r-1,8],[r-1,10],[r-2,11],[r-2,14],[r-4,15],[r-5,18],[0,18]],white);
 m.ring(x,y,18,r*.58,r*.77,3,ink);
 for(let j=0;j<36;j++){
  const q=j*tau/36;
  m.box(x+.684*r*Math.cos(q),y+.684*r*Math.sin(q),18,r*.23,1.4*k,4.6,ivory,q);
 }
 m.lathe(x,y,[[0,18],[r*.6,18],[r*.55,24],[r*.36,26],[0,26]],ivory);
 if(style!=='finish'){
  m.cyl(x,y,26,6.6,.52,edge);
  m.cyl(x,y,26.52,5.87,.82,white);
  m.cyl(x+11,y,25.83,1.32,.85,'#9f242a');
 }
}
function interconnect(name){
 const pins=[[-18,-55,7],[-22,-39,7],[-14,-24,7]];
 function build(m){
  plate(m,127,132);
  ['IC','L','N'].forEach((lab,i)=>{
   const [x,y]=pins[i];
   rail(m,[[-49,y],[49,y]],ink);
   rail(m,[[x,y],[x,13]],ink);
   m.text(lab,i===1?-56:56,y,3.8,5.6,ink);
   marker(m,pins[i]);
  });
  alarm(m,-15,23,36);
  m.text(name,40,50,3.82,4.6,ink,0,36);
 }
 return {name,width:129,height:134,pins,build,schematic:true};
}
function eiTerminal(mcp){
 const labels=mcp?['EARTH','N','IC','L']:['N','IC','L'];
 const pins=labels.map((_,j)=>[(j-(labels.length-1)/2)*18,mcp?5:-8,16]);
 if(!mcp)pins.push([26,22,12]);
 function build(m){
  m.box(0,0,0,91,70,3,edge);
  m.box(0,0,3,90,69,1,ivory);
  for(const [i,[x,y,z]] of pins.entries()){
   const park=i>=labels.length;
   m.box(x,y,4,17.78,park?14:24,z-5,park?brass:'#deded8');
   m.cyl(x,y,z-1,6,.6,ink);
   m.screw(x,y,z,4.63,-.6);
   if(!park){
    m.box(x,y+8,z-1,8,3.8,.12,ink);
    m.text(labels[i],x,y-18,4.12,5.16,ink,0,16);
   }else m.text('PARK',6,y,4.12,4.75,ink);
  }
 }
 return {name:mcp?'MCP401RC':'Ei3030',width:94,height:72,pins,build};
}
function bank(name,names,order){
 const loc=names.map((_,i)=>[6,(i-(names.length-1)/2)*16,18]);
 return {name,width:63,height:loc.length*16+12,pins:order.map(i=>loc[i]),build(m){
  pcb(m,62,16*names.length+11);
  for(const [i,[x,y]] of loc.entries()){
   screw(m,x,y,true);
   m.text(names[i],21,y,4,4.7,white,0,12);
  }
 }};
}
const finish={name:'Detector • loop path',schematic:true,width:130,height:94,pins:[[-48,-10,7],[-48,10,7]],build(m){
 plate(m,128,92);for(const p of thisPins()) {rail(m,[[p[0],p[1]],[60,p[1]]]);marker(m,p)}
 alarm(m,4,0,38,'finish');
 function thisPins(){return [[-48,-10,7],[-48,10,7]]}
}};
const coop=name=>[bank(name,['S+','S−','F−','F+'],[2,3]),finish];
function s4Mcp(first){
 const terminals=strip('S4-348XX',[['',['4 C','3 C','2 OUT','1 IN']]]);
 const pins=(first?[2,1]:[3,0]).map(j=>terminals.pins[j]);
 pins.push([24,52,9]);
 return {name:first?'First call point':'Next call point',width:95,height:124,pins,schematic:true,build(m){
  m.box(0,0,0,94,123,1.3,'#bd3135');m.box(0,0,1.3,91,120,1.4,ivory);
  terminals.build(m);
  rail(m,[[-42,43],[24,43],[24,52]],ink);marker(m,[24,52,9]);
  m.text('SCREEN',-7,51,2.84,4.54,ink);
 }};
}
function symbol(name,width,height,points,build){
 const pins=points.map(p=>[...p,7]);
 return {name,width,height,pins,schematic:true,build(m){
  plate(m,width,height);
  build(m);
  pins.forEach(p=>marker(m,p));
 }};
}
const resistance=(m,x,y,label,w=20)=>{
 m.box(x,y,4,w,9,3,ink);m.box(x,y,7,w-1.2,7.8,.52,'#ffe7ae');m.text(label,x,y,7.7,4.66,ink,0,w-2);
};
function contact(m,x,y,label,open=false){
 rail(m,[[x-8,y],[x+8,y-(open?5:0)]],ink,1);
 for(let s of [-8,8])m.cyl(x+s,y,3.7,1.6,2.28,ink);
 m.text(label,x,y+8,3.8,4.3,ink,0,27);
}
function io(no){
 return symbol(no?'Fire contact':'Fault contact',112,52,[[-37,-6],[16,-6]],m=>{
  rail(m,[[-37,15],[-37,-6],[16,-6]]);
  rail(m,[[32,-6],[43,-6],[43,15],[15,15]]);
  resistance(m,-17,-6,no?'680R':'3k3 EOL',27);contact(m,24,-6,no?'FIRE N/O':'FAULT N/C',no);
 });
}
function detector(type){
 const values=type===98?['1k','','3k']:type===99?['','','3k','12k']:['1k','1k','1k','1k',''];
 const names=type===98?['Alarm','Tamper','Fault']:type===99?['Alarm','Tamper','Fault','Mask']:['Alarm','Alarm','Alarm','Alarm','Tamper'];
 const w=values.length*35+35,t=-w/2+10;
 return symbol('Detector circuit',w,68,[[t,0],[w/2-12,21]],m=>{
  for(let i=0;i<values.length;i++){
   const x=t+17+i*35;
   rail(m,[[x-17,0],[x-8,0]]);rail(m,[[x+8,0],[x+18,0]]);
   contact(m,x,0,names[i]);
   if(values[i]){
    rail(m,[[x-12,0],[x-12,-17],[x+12,-17],[x+12,0]]);
    resistance(m,x,-17,values[i]);
   }
  }
  const end=w/2-12;
  rail(m,[[end-15,0],[end,0],[end,21],[t,21]]);
  resistance(m,end,11,'1k',16);
 });
}
function bus(m){
 for(const x of [-54,0,54]){
  m.box(x,-21,4,29,17,2,edge);
  m.text('PANEL',x,-21,6.2,4.3,ink);
  rail(m,[[x,-12],[x,29]]);
  for(let s of [-1,1]){
   const y=x<0?4:x===0?24:12+s*10;
   rail(m,[[x,y],[x+19*s,y]]);
   m.box(x+19*s,y,4,7,7,2.5,ink);
  }
 }
}
const output=()=>[symbol('Speaker rails',94,86,[[21,-30],[10,-16]],m=>{
 for(const x of [-25,19]){
  rail(m,[[x,-30],[x,18]]);rail(m,[[x-9,-16],[x-9,18]]);
  m.cyl(x,15,4,15,3.16,ink);m.cyl(x,15,7.16,12,.65,edge);
  m.text('16 Ω',x,15,7.86,4.76,ink);
 }
 rail(m,[[-25,-30],[33,-30]]);rail(m,[[-34,-16],[33,-16]]);
}),symbol('Sounder outputs',78,92,[[0,-12],[0,1]],m=>{
 ['TR','+','LS','12V AUX','0V'].forEach((key,i)=>{m.text(key,16,-25+i*13,4,5.1,ink,0,23);rail(m,[[-25,-25+i*13],[0,-25+i*13]])});
})];
function nc(dual){
 if(!dual)return symbol('Zone 1 contacts',116,58,[[8,-14],[-8,-14]],m=>{
  contact(m,0,-14,'ALARM');
  rail(m,[[-8,-14],[-44,-14],[-44,17],[48,17]]);
  rail(m,[[8,-14],[44,-14],[44,4],[49,4]]);
 });
 return symbol('Alarm and tamper',124,94,[[8,-13],[8,24]],m=>{
  contact(m,0,-13,'ALARM');
  rail(m,[[-8,-13],[-37,-13],[-37,24],[-8,24]]);
  rail(m,[[-19,-13],[-19,-30],[19,-30],[19,-13]]);
  resistance(m,0,-30,'4k7');resistance(m,-37,5,'2k2');
  contact(m,0,24,'TAMPER');
  for(const y of [-13,24])rail(m,[[8,y],[54,y]]);
 });
}
function ortext(control){
 const labels=['A   12V','B   0V','C   TR','D   BELL','E   STB',control?'O/P1':'ENG'];
 return symbol(control?'Panel labels':'Sounder labels',67,112,labels.map((_,i)=>[-18,i*17-42]),m=>{
  labels.forEach((s,i)=>{
   const y=i*17-42;m.box(5,y,3.68,44,15,.4,edge);
   m.text(s,6,y,4.19,6.6,ink);
  });
 });
}
const turnBase={...compact[1],name:'SenTRI base + screen',schematic:true,pins:[...compact[1].pins,[-16,49,9]],build(m){
 compact[1].build(m);
 rail(m,[[-16,49,8],[-16,60,8],[41,60,8]],ink,1.2);
 marker(m,[-16,49,9]);
 m.text('SCREEN',14,57,10,3.84,ink);
},height:128};
const one='eaton-scantronic-105c389dba94',s='gent-c2e20b406444',h='honeywell-18a74589d3d1';
const zone=bank('Zone',['',''],[0,1]);
const models=[
 interconnect('Ei140e'),interconnect('Ei3000 series'),interconnect('Ei3030'),eiTerminal(false),eiTerminal(true)
];
export default {
 'device-doc-aico-8f8b5876b06d-p15-ei140e-interconnect':[models[0]],
 'device-doc-aico-6c128c0b705a-p26-ei3000-interconnect':[models[1]],
 'device-doc-aico-7dbcfdf98ccb-p24-ei3030-interconnect':[models[2]],
 'device-doc-aico-7dbcfdf98ccb-p20-ei3030-base-terminals':[models[3]],
 'aico-3940aa649cda-p1-mcp401rc-interconnect':[models[4]],
 'eaton-cooper-053a993a0c8b-p83-cf1100-cf1200-system-wiring-overview':coop('CF1100 / CF1200'),
 'eaton-cooper-d30026e0a49d-p109-cf3000-system-wiring-overview':coop('CF3000'),
 [one+'-p27-closed-circuit']:[nc(false),bank('9752 inputs',['1','C','2'],[0,1])],
 [one+'-p28-fully-supervised']:[nc(true),bank('9752 inputs',['1','C','2'],[0,1])],
 [one+'-p18-keypad-bus']:[symbol('Cable layouts',172,86,[[-73,4],[19,24],[73,22]],bus)],
 [one+'-p25-sounder']:output(),
 'fike-1b2de37e6684-p2-sita-io-examples':[io(false),strip('Sita I/O input',[['AL',['+','−']],['LED',['+','−']],['LOW VOLTAGE',['COM','NC','NO']]],screw,[0,1])],
 'fike-078df373e6a6-p3-twinflex-io-input-output':[io(true),strip('Twinflex input',[['IP',['+','−']]])],
 'device-doc-gent-9c36c632ebd9-p2-mcp-loop':[s4Mcp(true),s4Mcp(false)],
 [s+'-p21-sentri-one-alarm-and-relay-circuits']:[strip('PP6',[['MASTER ALARM 1',['MA1+','MA1−','DRN']]]),
 symbol('Sounder circuit',88,128,[[-22,40],[22,40],[32,49]],m=>{
  for(const x of [-22,22])rail(m,[[x,-54],[x,49]]);
  for(let y of [-36,-8,20]){
   rail(m,[[-22,y],[22,y]]);
   m.box(0,y,4.6,15,10,4,ink);m.box(0,y,8.6,11,7,.25,edge);
   m.box(0,y+6,4.6,19,3,3,ink);
  }
  resistance(m,0,-54,'EOL');rail(m,[[-22,-54,4],[22,-54,4]]);
  m.ring(0,44,4,30.2,31.36,.36,ink,-.18,.18);
  rail(m,[[30,44,7],[32,44,7],[32,49,7]]);
 })],
 [s+'-p20-sentri-one-device-loop-circuit']:[strip('PP1',[['LOOP END 1',['L1','0V','DRN']]]),turnBase],
 'gent-33fdf5de07b1-p3-xenex-sounder-circuits-class-change-and-contacts':[
 symbol('Class change',96,63,[[-18,-15],[18,-15]],m=>{for(let x of [-18,18])m.text(x<0?'CC1':'CC2',x,0,4,6,ink);m.text('CLASS CHANGE',0,17,4,5,ink)}),
 symbol('Push button',74,62,[[5,14],[5,-14]],m=>{m.box(-11,0,4,4,30,5,ink);m.box(-23,0,4,21,12,4,edge);for(const y of [14,-14])rail(m,[[5,y],[31,y]])})],
 [h+'-p25-zones']:[zone,detector(98)],
 [h+'-p26-option-10']:[zone,detector(99)],
 [h+'-p27-multiple-detectors']:[zone,detector(100)],
 'orisec-01d0e0ac004c-p25-sounders':[ortext(true),ortext(false)],
 'orisec-01d0e0ac004c-p23-zone-eol':[strip('Orisec panel',[['ZONE',['Zx','C','Zy']]],screw,[0,1]),
 symbol('Single detector',91,110,[[8,-38],[34,36]],m=>{
  rail(m,[[8,-51],[8,34],[34,34]]);rail(m,[[8,-38],[-31,-38],[-31,-8],[8,-8]]);
  resistance(m,-31,-24,'4k7');resistance(m,17,35,'2k2');
  for(const [y,k] of [[-25,'Alarm'],[11,'Tamper']]){
   m.box(8,y,4,3,13,3,ink,.21);m.text(k,24,y,3.9,4.9,ink);
  }
 })],
 'texecom-031d1f7f736b-p13-eol':[symbol('Veritas · Fig. 3d',168,83,[[-69,24],[-49,-1],[0,-26],[0,-1],[52,-1],[69,24]],m=>{
  rail(m,[[-69,24],[-69,-1],[-8,-1]]);rail(m,[[8,-1],[44,-1]]);rail(m,[[60,-1],[69,-1],[69,24]]);
  rail(m,[[-21,-1],[-21,-26],[21,-26],[21,-1]]);
  resistance(m,-49,-1,'10k');resistance(m,0,-26,'22k');
  contact(m,0,-1,'ALARM',true);contact(m,52,-1,'LID');
  m.text('ZONE',0,25,4,5,ink);
 })]
};
