// Selected details from the adjacent archived figures. Profiles and colours
// are illustrative. Circuit symbols use raised lines and pads, never screws.
import {strip} from './devices-gent.mjs';
const dark='#172733',ivory='#e5e6df',ash='#adb6b6',steel='#c5cfce',gold='#c2a267',white='#f4f6ef',green='#21624b',tau=Math.PI*2;
function bolt(m,x,y,z,r=4,cross=true){
  m.cyl(x,y,z-2,r+1,1,dark);
  m.cyl(x,y,z-1,r,1,steel,r-.32,24);
  m.box(x,y,z,r*1.45,.75,.14,dark,.76);
  if(cross)m.box(x,y,z,r*1.45,.75,.14,dark,-.81);
}
function black(m,x,y){
  m.box(x,y+4.5,3.25,15,24.75,12,dark);
  m.box(x,y+4.5,15.25,14.75,24.2,.85,'#34414a');
  m.box(x,y+11,16.1,11,9,.1,'#0f1722');
  m.box(x,y+11,16.2,9.25,7.6,.12,steel);
  m.box(x,y+11,16.32,8,5,.15,'#737e84');
  bolt(m,x,y,18.1,5.4);
}
function pad(m,x,y,z=3){
  m.cyl(x,y,z,2.8,.8,gold);
  m.cyl(x,y,z+.8,1.6,.35,dark);
}
function line(m,...points){m.tube(points.map(([x,y])=>[x,y,3.1]),.53,dark);}
function diagram(m,w,h){
  m.box(0,0,0,w,h,2.7,ash);m.box(0,0,2.7,w,h,.3,ivory);
  m.text('SCHEMATIC',0,h/2-5,3.1,3.25,green);
}
function network(cast){
  const x=cast?-20:20,y=cast?-11:10;
  return {name:cast?'Monitored switch · schematic':'Input network · schematic',width:94,height:84,pins:[[x,-28,4.15],[x,24,4.15]],build(m){
    diagram(m,94,84);
    line(m,[x,-28],[-x,-28],[-x,24],[x,24]);
    const c=cast?10:-12;
    line(m,[x,-28],[x,c-6]);line(m,[x-5,c-5],[x,c+6],[x,24]);
    for(const i of [-6,6])m.cyl(x,c+i,3.2,1.36,.6,dark);
    for(const [a,b,k] of [[x,y,cast?'470R':'1k'],[-x,-1,cast?'EOL':'20k EOL']]){
      m.box(a,b,3.2,7.7,16.3,.6,dark);m.box(a,b,3.8,6.1,14.8,.3,white);
      m.text(k,a+(a<0?-13:13),b,3.14,3.8,dark,0,16);
    }
    m.text('N/O',x+12,c,3.14,4,dark);
    pad(m,x,-28);pad(m,x,24);
  }};
}
const input={name:'SA4700-102APO',width:164,height:53,pins:[[-68,9,11],[-68,18,11]],build(m){
  m.box(0,0,0,164,53,9,ash);m.box(0,0,9,163,51,1,ivory);m.box(0,0,10,84,47,1.4,white);
  for(const s of [-1,1]){
    m.box(s*51,0,10,17,44,1,ash);m.box(s*51,0,11,16,42,.4,ivory);
    m.box(s*79,0,10,1.5,47,1.4,white);
    for(const y of [-12,12]){m.ring(s*30,y,11.4,3,4.3,1.3,dark);m.cyl(s*30,y,11.4,3,1.1,y<0?'#b65842':'#68915b');}
  }
  m.ring(74,0,10,3.2,6.3,2,white);m.cyl(74,0,10,3.2,.2,dark);
  for(const [x,labels] of [[-68,['NC','COM','NO','IP−','IP+']],[68,['L−','L+',null,'L+','L−']]]){
    labels.forEach((s,i)=>{if(s){const y=(i-2)*9;m.box(x,y,10,11,8.7,.85,white);m.text(s,x,y,11,3.8,dark,0,10);}});
  }
  m.box(0,0,11.4,47,18,2,dark);
  '1 2 4 8 16 32 64 128 FS LED'.split(' ').forEach((k,i)=>{
    const x=(i-4.5)*4.5;m.box(x,0,13.4,3.5,14,.45,'#465469');m.box(x,-3.5,13.85,3.15,6,1.6,ivory);m.text(k,x,15,11.6,2.95,dark,Math.PI/2);
  });
  m.text('INPUT / OUTPUT',0,-16,11.55,4,dark);
  for(const [x,y,k] of [[-30,-5,'RLY'],[-30,19,'IP'],[30,-5,'POLL'],[30,19,'ISOL']])m.text(k,x,y,11.6,3.2,dark);
}};
const panel={name:'Control panel · detail',width:80,height:113,pins:[-14,1,-41,22,37].map(y=>[25,y,12]),build(m){
  m.box(0,0,0,80,113,6,ash);m.box(0,0,6,79,112,1,ivory);
  for(const [y,k] of [[-41,'Screen'],[-14,'+'],[1,'−'],[22,'+'],[37,'−']]){
    m.box(25,y,7,16,14.9,3,white);bolt(m,25,y,12,4.6,false);m.text(k,k.length>1?0:9,y,7.15,5,dark);
  }
  m.text('Loop OUT',-17,-6,7.15,5,dark);m.text('Loop IN',-17,30,7.15,5,dark);
}};
function disc(m){
  m.cyl(0,0,0,50,3,ash);m.cyl(0,0,3,49.6,1,ivory);m.ring(0,0,4,47,49.6,6,white);
  m.ring(0,0,4,45.5,46.9,2.5,ash);
}
const ir3angles=[165,67,246,324,91,148,43,217,345].map(a=>a*tau/360);
const ir3={name:'IR3 base',width:100,height:100,pins:ir3angles.slice(0,5).map(a=>[39*Math.cos(a),39*Math.sin(a),11]),build(m){
  disc(m);
  for(const s of [-1,1]){m.box(s*40,0,4,5,9,.4,ash);m.cyl(s*40,2,4.4,3.1,.3,dark);m.box(s*40,-2,4.4,3,6,.3,dark);}
  m.box(0,-32,4,27,24,2,ash);m.box(0,-32,6,25,23,1,white);
  for(let i=0;i<7;i++)m.cyl(i%2?5:-5,-41+i*3,7,2.2,.7,dark);
  for(const a of ir3angles){
    const x=39*Math.cos(a),y=39*Math.sin(a);
    m.box(x,y,4,11.8,12,5,gold,a);bolt(m,x,y,11,4.3,false);
  }
  for(const [s,x,y] of [['R+',-18,-18],['R−',22,-10],['L1',-22,9],['L2',16,20],['EARTH',0,27]])m.text(s,x,y,4.3,4.3,dark);
}};
const ca408=[[-31,-11],[-16,-28],[27,-21],[28,21],[20,27],[-22,27],[-27,18]];
const castBase=[[-34,-2],[-21,-31],[26,-22],[30,4],[18,13],[1,34],[-25,28]];
function detector(name,xy,pick,schematic=false){
 return {name,width:100,height:100,pins:pick.map(i=>[...xy[i-1],schematic?4.15:11]),build(m){
    if(schematic){m.cyl(0,0,0,50,3,ivory);m.ring(0,0,3,48,49,.3,dark);m.text('SCHEMATIC',0,0,3.2,4.5,green);}
    else disc(m);
    xy.forEach(([x,y],i)=>{
      if(schematic)pad(m,x,y);else{m.cyl(x,y,4,6,5,ash);bolt(m,x,y,11,4.2);}
      m.text(String(i+1),x*.64,y*.64,schematic?3.2:4.2,5,dark);
    });
 }};
}
const sounder={name:'CAST base device',width:100,height:100,pins:[[30,-22,14], [18,-22,14]],build(m){
  disc(m);
  ['−','+','Scr','Scr','−','+'].forEach((s,i)=>{
    const x=(i-2.5)*12;
    m.box(x,-19,4,11.93,18,8,ash);bolt(m,x,-22,14,4.2,false);m.box(x,-14,12,8.5,4,.18,steel);
    m.text(String(i+1),x,-5,4.2,5,dark);m.text(s,x,2,4.2,5,dark);
  });
}};
const supply={name:'CONN1 detail',width:107,height:46,pins:[-36,0,36].map(x=>[x,2,10]),build(m){
  m.box(0,0,0,107,46,3,ivory);
  for(const [i,s] of ['L','','N','','EARTH'].entries()){
    const x=(i-2)*18;m.box(x,2,3,17.95,24,5,ash);
    if(s){bolt(m,x,2,10,6,false);m.text(s,x,-16,3.2,5,dark);}
    else m.ring(x,2,8,3.8,4.6,.35,dark);
  }
  m.text('CONN1',0,18,3.2,4,dark);
}};
function symbol(kind,first){
  const pins=kind==='Sounder'?[[0,-13],[0,13]]:[[first?10:-10,-18],[first?10:-10,18]];
  return {name:kind+' · schematic',width:76,height:74,pins:pins.map(p=>[...p,4.15]),build(m){
    diagram(m,76,74);
    if(kind==='Sounder'){
      m.ring(12,0,3,12,13,1,dark,-tau/4,tau/4);
      m.box(12,0,3,1,26,1,dark);
      for(const u of [-1,1]){line(m,[0,13*u],[0,5*u],[12,5*u]);m.text(u<0?'+':'−',-8,13*u,3.12,6,dark);}
    }else if(kind==='Call point'){
      m.box(0,0,3,36,36,.6,dark);m.box(0,0,3.6,34,34,.3,ash);m.box(0,0,3.9,25,13,.3,dark);m.box(0,0,4.2,23,11,.3,white);
    }else{
      m.ring(0,0,3,19.5,20.5,.7,dark);m.text('+',-10,-10,3.2,6,dark);m.text('−',-10,10,3.2,6,dark);
    }
    for(const [x,y] of pins){line(m,[x,y],[x+(first?9:-9),y*1.35],[first?36:-36,y*1.35]);pad(m,x,y);}
  }};
}
const repeat=(n,pick)=>strip('Repeater '+n,[['NETWORK DRIVER',['A','B','C','A','B']]],black,pick);
function saLoop(m,x,y){
  m.box(x,y+4,3.25,14.96,27.5,12.9,ivory);
  m.box(x,y-7.4,16.15,7.3,1.8,.2,dark);
  m.box(x,y+11.6,16.15,10.4,11.4,.2,ash);
  m.box(x,y+11.4,16.35,8.9,10.3,.3,white);
  bolt(m,x,y,18,5.35,false);
}
function schematicStrip(name,banks,select){
  const points=banks.flatMap(b=>b[1]),w=points.length*15+10;
  return {name:name+' · schematic',width:w,height:57,pins:(select||points.map((_,i)=>i)).map(i=>[(i-(points.length-1)/2)*15,1,4.15]),build(m){
    diagram(m,w,57);
    points.forEach((s,i)=>{
      const x=(i-(points.length-1)/2)*15;
      m.box(x,1,3,14.82,14,.05,white);pad(m,x,1);
      m.text(s,x,-10,3.15,4,dark,0,13.6);
    });
    banks.forEach(([s,keys],i)=>{
      const x=(i-(banks.length-1)/2)*keys.length*15;
      m.text(s,x,-20,3.15,5,dark);m.box(x,11,3,keys.length*15-3,.43,.12,ash);
    });
  }};
}
export default {
 'apollo-e4ec6992b586-p4-beam-controller':[schematicStrip('LOOP',[['LOOP',['+L2','−L1 IN','3','+L2','−L1 OUT']]],[0,1,3,4])],
 'apollo-7e9f50267330-p2-io-input-examples':[input,network(false)],
 'apollo-33c5f6586bfd-p1-intelligent-mcp-loop':[strip('SA5900',[['LOOP',['L−','L+','L+','L−']]],saLoop)],
 'apollo-d632a36424b9-p3-ir3-base':[ir3],
 'apollo-00c3936bf0fc-p7-reach-loop-terminals':[schematicStrip('REACH interface',[['OUT',['+','−','Screen']],['IN',['+','−','Screen']]])],
 'apollo-f27ce8642ca3-p2-xpander-loop':[panel,strip('Loop module 1',[['Loop IN',['+','−','Scr']],['Loop OUT',['+','−','Scr']]],undefined,[0,1,2,3,4])],
 'device-doc-c-tec-1a72f739e6d0-p1-cast-base':[detector('CA408 base 1 · schematic',ca408,[2,4,6],true),detector('CA408 base 2 · schematic',ca408,[1,5,7],true)],
 'device-doc-c-tec-cb5ba501ef82-p1-cast-call-point':[strip('CA470',[['CAST',['4 −','3 −','2 +','1 +']]],black)],
 'device-doc-c-tec-f18a6fbbfbc7-p1-cast-io-zone':[strip('I/O module PCB',[['CONN1',['+ L1','+ L2','−','−']],['CONN4 · Relay',['NC','C','NO']],['CONN3 · ZONE',['−','','+']]],(m,x,y)=>{if(x<60||x>70)black(m,x,y);else m.box(x,y+4.5,3.25,15,24.75,12.85,dark);},[9,7]),network(true)],
 'device-doc-c-tec-df7988f16dc3-p2-cast-base-sounder':[sounder,detector('Detector base',castBase,[1,5])],
 'c-tec-71e2d26e5669-p12-cfp-repeater-network-wiring':[repeat(1,[3,4,2]),repeat(2,[0,1,2])],
 'c-tec-4b1267f3fefc-p7-cfp-standard-detector-zone-wiring':[symbol('Call point',true),symbol('Detector',false)],
 'c-tec-4b1267f3fefc-p11-cfp-standard-mains-and-standby-batteries':[supply],
 'c-tec-4b1267f3fefc-p8-cfp-standard-sounders-relays-and-inputs':[symbol('Sounder',true),symbol('Sounder',false)]
};
