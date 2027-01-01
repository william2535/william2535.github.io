// Enlargements from the archived Haes, CHQ and Latitude drawings. Colours,
// hardware depth and case finish are illustrative. PSU views are ID only.
import {strip,pcb} from './devices-gent.mjs';

const ivory='#eeeae2',edge='#c2bda9',ink='#1c2d3c',tin='#c5cdd1',white='#fbfbf8',gold='#d1ae64';
const pair=['+','−'];
function bolt(m,x,y,z,r=3.8){
  m.cyl(x,y,z-1.55,r+1.1,.31,ink,r+1.1,18);
  m.screw(x,y,z,r,.25);
}
function supply(name,fusion=false){
  const labels=fusion?['L','N','⏚','−V','−V','+V','+V']:['V+','V−','E','N','L'];
  const row=fusion?-5:6,stud=fusion?[58,32,8]:[53,-31,8];
  const posts=labels.map((_,i)=>[(i-(labels.length-1)/2)*16,row,13]);
  return {name,width:142,height:88,pins:[...(fusion?[0,1,2,3,5].map(i=>posts[i]):posts),stud],
    build(m){
      m.box(0,0,0,142,88,2.2,'#a6aeb1');
      const y=fusion?-14:18;
      m.box(0,y,2.2,132,49,4,'#86929a');
      m.box(0,y,6.2,131,48,.6,tin);
      if(!fusion)for(let i=-8;i<=8;i++)for(let j=0;j<3;j++){
        m.cyl(i*7.35,24+j*7.1,6.8,2.93,.12,'#5a6770',2.94,12);
        m.cyl(i*7.35,24+j*7.1,6.92,2.35,.09,ink,2.35,12);
      }
      if(fusion)m.text('PSUFUSION 3A',0,-31,7,6,ink);
      else for(const x of [-54,53])bolt(m,x,7,8.2,3);
      const w=labels.length*16;
      m.box(0,row,6.8,w+3,18,3.8,ink);
      m.box(0,row+(fusion?-14:14),6.8,w,10,1.4,white);
      for(const [i,[x,y,z]] of posts.entries()){
        m.box(x,y,10.6,14.6,15.6,.85,fusion?'#adaeaa':edge);
        m.box(x-8,y,10.6,1.2,18,4.2,ink);
        bolt(m,x,y,z,4.55);
        m.text(labels[i],x,y+(fusion?-14:14),8.3,5.8,ink);
      }
      m.box(w/2,row,10.6,1.2,18,4.2,ink);
      const [x,sy]=stud;
      m.cyl(x,sy,2.2,6.9,1.2,edge);
      m.cyl(x,sy,3.4,6.4,2.1,tin,6.25,6);
      m.ring(x,sy,5.5,3.15,4.5,1.4,gold);
      m.cyl(x,sy,5.5,3.1,2.5,tin);
      m.text('EARTH STUD',x-26,sy,2.35,4.1,ink);
    }};
}
const batPins=[[62,-20,16],[-62,-20,16]];
const batteries={name:'2 × 12 V SLA · series',width:158,height:73,pins:batPins,
  build(m){
    for(const side of [-1,1]){
      const x=side*40;
      m.box(x,7,0,75,50,12,ink);
      m.box(x,8,12,74.3,47,1,'#3c4a54');
      m.box(x,-14,13,75,3,1,'#1f2831');
      m.text('12 V SLA',x,5,13.15,7.1,white);
      m.text('BATTERY',x,15,13.15,4.8,tin);
      for(const sign of [-1,1]){
        const u=x+sign*22;
        m.box(u,-20,4,12,7,10,sign===-1?'#19202c':'#bd3a34');
        m.box(u,-20,14,8,4.8,2,tin);
        m.text(sign===-1?'−':'+',u,-7,13.1,6.2,white);
      }
    }
    m.tube([[-18,-20,16],[-18,-27,17],[-13,-31,18],[0,-32,19],[13,-31,18],[18,-27,17],[18,-20,16]],1.62,'#252325');
  }};
const batteryPair=name=>[strip(name,[['BATTERY',pair]]),batteries];
const basePins=[[10,-20,9],[-11,-21,9],[-14,19,9],[7,21,9]];
const twinBase={name:'Twin Wire · detector base',width:66,height:66,pins:[basePins[0],basePins[3]],
  build(m){
    m.lathe(0,0,[[0,0],[31,0],[31,6],[30,7],[28,7],[28,3],[0,3]],ivory);
    m.ring(0,0,3,26.5,27.8,1.25,edge);
    for(const s of [-1,1]){
      m.box(0,21*s,3,4,12,1,'#938e81');
      m.box(0,21*s,4,2.3,10,.2,ink);
      m.box(2,13*s,3,12,5.4,1.7,edge);
    }
    for(const [i,[x,y,z]] of basePins.entries()){
      m.tube([[x,y,4],[x*.64,y*.64,4],[1,y*.5,4]],1.7,gold);
      m.box(x,y,3,6,6,4,edge);
      m.box(x,y,7,4.3,4.3,2,gold);
      m.text(i<2?'+':'−',x*1.6,y*.77,3.2,6,ink);
    }
    for(const a of [-2.54,-.44,-.21,.8,2.76,3.03])m.box(Math.cos(a)*24,Math.sin(a)*24,3,3.7,4.1,1.6,edge,a);
  }};
const sounder={name:'Polarised sounder · symbol',width:68,height:88,pins:[[-10,31,6],[-10,-31,6]],
  build(m){
    m.cyl(0,0,0,31,4,ink);
    m.ring(0,0,4,24,30,2,edge);
    for(let i=0;i<26;i++)m.ring(0,0,6,25,29.9,1.4,'#777f88',i*.24166,i*.24166+.188,4);
    m.cyl(0,0,4,24.3,4,'#a6a8a9',23.6);
    m.ring(0,0,8,6.5,7.4,.6,ink);
    for(const s of [-1,1]){
      for(const x of [-10,4])m.box(x,s*30,1,3,7,5,gold);
      m.text(s<0?'+':'−',-3,18*s,8.15,7,ink);
    }
  }};
const comms=(name,start)=>strip(name,[['COMMS A',pair],['COMMS B',pair]],undefined,[start,start+1]);
const can=name=>({name:name+' · CAN symbol',width:82,height:51,pins:[[18,17,5],[-18,17,5]],
  build(m){
    m.box(0,-1,0,81,39,3,ink);
    m.box(0,-1,3,78,36,.55,ivory);
    m.text(name,0,-5,3.7,6.2,ink);
    for(const x of [-18,18])m.cyl(x,17,3,3.5,2,ink);
  }});

// CHQ all-variants illustrations. The two lower blocks share the same order.
function chq(relay){
  const name=relay?'CHQ-MRC2':'CHQ-DSC';
  const upper=relay?[[-55,'RELAY',['NC','NO','COM']],[54,'INPUT',['−','+']]]:
    [[-69,'24 V OUT',['−','+']],[-41,'24 V IN',['−','+']],[0,'INPUT',['−','+']],[38,'SNDR 2',['−','+']],[69,'SNDR 1',['−','+']]];
  const pins=[];
  const rows=[...upper,[-21,'LOOP OUT',['S','−','+']],[21,'LOOP IN',['S','−','+']]].map(([x,text,marks],i)=>{
    const s=i<upper.length?-1:1;
    const positions=marks.map((_,j)=>[x+12*(j-(marks.length-1)/2),43*s,15]);
    pins.push(...positions);
    return {x,text,marks,s,positions};
  });
  return {name,width:181,height:108,pins:relay?pins.slice(0,5):pins.slice(-6).reverse(),
    build(m){
      m.box(0,0,0,180,92,10,edge);
      m.box(0,0,0,164,108,10,edge);
      m.box(0,0,10,179.6,91.7,1.55,ivory);
      m.box(0,0,10,163.7,107.5,1.55,ivory);
      for(const x of [-82,82])for(const y of [-46,46])m.cyl(x,y,0,8,11.55,ivory,7.75,18);
      m.text(name,0,-2,11.7,13,ink);
      for(const {x,text,s,positions,marks} of rows){
        const w=positions.length*12;
        m.box(x,43*s,11.55,w+1,20,1.87,ink);
        for(const [j,[u,y,z]] of positions.entries()){
          m.box(u,y,13.42,11.63,18.8,.19,'#50916b');
          bolt(m,u,y,z,3.7);
          m.text(marks[j],u,29*s,11.73,4.6,ink,0,11.6);
        }
        m.text(text,x,22*s,11.72,4.65,ink,0,w);
      }
    }};
}
// Photograph of the black terminal strip on the Latitude loop card.
const latitude={name:'Latitude · loops 3 and 4',width:113,height:142,
  pins:Array.from({length:6},(_,i)=>[-15,(i-3.5)*15,17]),
  build(m){
    pcb(m,113,142);
    for(let i=0;i<8;i++){
      const y=(i-3.5)*15;
      m.box(-19,y,3.25,26,14.94,12.1,'#342f33');
      m.cyl(-26,y,15.35,2.75,.2,'#110f13',2.75,12);
      bolt(m,-15,y,17,5);
      m.box(-39,y,3.25,9,3.1,1.7,tin);
      m.box(-39,y,4.95,6,4.5,.6,'#9b7750');
      m.box(-49,y,3.25,8,9,2.6,'#38383a');
      m.text(i%2?'+':'−',0,y,3.42,6.7,white);
      m.text(i%4+1,45,y,3.42,4.2,white);
    }
    for(let i=0;i<4;i++)m.text(i%2?'IN':'OUT',13,(i-1.5)*30,3.43,5,white);
    for(const s of [-1,1]){
      m.box(21,s*60,3.25,48,.57,.1,white);
      m.text('LOOP '+(s<0?3:4),27,s*30,3.45,5.1,white);
    }
    m.box(21,0,3.25,48,.57,.1,white);
  }};

export default {
  'haes-2ddf67adc24c-p16-alarmsense-plus-mains-and-panel-connection-layout':[supply('AlarmSense Plus · PSU')],
  'haes-2ddf67adc24c-p17-alarmsense-plus-standby-battery-connections':batteryPair('AlarmSense Plus · PCB'),
  'haes-2ddf67adc24c-p19-alarmsense-plus-zone-interface-connection-example':[strip('Panel 1',[['ZONE 3',pair],['ZONE 4',pair]],undefined,[2,3]),strip('Panel 2',[['FIRE',['C','NC','NO']],['FAULT',['C','NC','NO']]],undefined,[2,1])],
  'haes-d04704a4ec15-p16-esento-eclipse-mains-and-panel-connection-layout':[supply('Esento Eclipse · PSU')],
  'haes-d04704a4ec15-p18-esento-eclipse-twin-wire-detector-base-wiring':[twinBase,sounder],
  'haes-cd2d5aa5d441-p18-esento-excel-mains-and-panel-connection-layout':[supply('Esento Excel · PSU')],
  'haes-cd2d5aa5d441-p19-esento-excel-standby-battery-connections':batteryPair('Esento Excel · PCB'),
  'haes-cd2d5aa5d441-p22-esento-excel-twin-wire-detector-base-wiring':[twinBase,sounder],
  'haes-98aed045fb2f-p14-esento-repeater-loop-and-legacy-network-wiring':[comms('Main panel',0),comms('Repeater 1',2)],
  'haes-98aed045fb2f-p12-esento-repeater-mains-and-terminal-layout':[supply('Esento repeater · PSU')],
  'haes-c83f3256011b-p54-fusion-can-network-wiring':[can('First panel'),can('Second panel')],
  'haes-c83f3256011b-p15-fusion-mains-and-protective-earth-connection':[supply('PSUFUSION 3A',true)],
  'hochiki-7547f36e3e7f-p3-chq-relay-controllers':[chq(true)],
  'hochiki-7547f36e3e7f-p2-chq-dsc-sounder':[chq(false)],
  'hochiki-2e3c913355f8-p10-latitude-loop-terminal-connection-photograph':[latitude]
};
