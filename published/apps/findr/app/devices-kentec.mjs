// Selected drawings, enlarged. Only illustrated connector details use screw
// hardware. The darker blue tiles reproduce symbols, grouped markings and
// circuit topology from the source pages, not product footprints.
import {strip,pcb,screw} from './devices-gent.mjs';
const dark='#172532',blue='#243e54',line='#a4cedd',lit='#f8f6ec',silver='#bfcacf',amber='#ffd68e';
const pair=['+','−'],contact=['NC','C','NO'];
const via=(p,z=7)=>p.map(([x,y])=>[x,y,z]);
const draw=(m,points,c=line,z=4.4,r=.6)=>m.tube(via(points,z),r,c,8);
function text(m,str,x,y,h=4.6,w=90,c=lit,z=4.6){m.text(str,x,y,z,h,c,0,w)}
function dot(m,x,y){
  m.cyl(x,y,4,3.63,2.6,line,3.5,18);
  m.cyl(x,y,6.6,2.25,.4,dark,2.25,16);
}
function tile(name,w,h,points,paint,circle=false){
  return {name:name+' · schematic',width:w,height:h,pins:via(points),build(m){
    if(circle){
      m.cyl(0,0,0,w/2,4,blue);
      m.ring(0,0,4,w/2-3,w/2-1,1,line);
    }else{
      m.box(0,0,0,w,h,3,dark);
      m.box(0,0,3,w-1.8,h-1.8,1,blue);
    }
    paint(m);
    for(const [x,y] of points)dot(m,x,y);
  }};
}
// Layout-only views. A marker on the group label denotes a complete bank.
function groups(name,banks,which){
  const width=banks.reduce((s,[,keys])=>s+keys.length*11.5+2,6);
  let x=-width/2+4;
  const centres=banks.map(([,keys])=>{
    const w=keys.length*11.5;
    x+=w+2;
    return x-2-w/2;
  });
  const points=which.map(i=>Array.isArray(i)?[centres[i[0]]+11.5*i[1],-6]:[centres[i],12]);
  return tile(name,width,52,points,m=>{
    banks.forEach(([title,keys],i)=>{
      const u=centres[i],w=keys.length*11.5;
      m.box(u,-8,4,w,21,.32,dark);
      keys.forEach((label,j)=>text(m,label,u+(j-(keys.length-1)/2)*11.5,-14,5,10.7));
      text(m,title,u,2.7,4.4,w-.3,amber);
    });
  });
}
const repeater=title=>groups(title,[['FAULT',contact],[title.includes('Hydro')?'ALARM':'FIRE',contact]],
  [[0,-1],[0,0],[0,1],[1,-1],[1,0],[1,1]]);
const sigmaRow=groups('Sigma CP · top row',[['S1',pair],['S2',pair],...Array.from({length:8},(_,i)=>['ZONE '+(i+1),pair]),
  ['FAULT RLY',contact],['LOCAL FIRE',contact],['FIRE RLY',contact]],[0,2,9,10,11,12]);
const cpR=groups('Sigma CP-R · X2 / X1',[['24V DC',['+','E','−']],['RS485',pair],['RS485',pair],['FAULT',['NO','C','NC']],['FIRE',['NC','C','NO']]],
  [[0,-1],[0,1],1,3,4]);

function vertical(name,marks){
  const h=marks.length*15+20;
  const pins=marks.map((_,i)=>[-2,(i-(marks.length-1)/2)*15,18]);
  return {name,width:58,height:h,pins,build(m){
    pcb(m,58,h);
    m.box(15,0,3.25,16.8,h-20,12,'#1b543c');
    pins.forEach(([x,y],i)=>{
      screw(m,x,y,true);
      text(m,marks[i],15,y,5.6,15.5,lit,15.4);
    });
  }};
}
const comms=vertical('Comms · cable detail',['SHD','−','+']);
function resistor(m,x,y,label,side=1){
  m.box(x,y,4.5,4.6,13,1.4,amber);
  m.box(x,y,5.9,2.7,11,.14,blue);
  text(m,label,x+side*11,y,4,14,amber);
}
function detector(name,out=false,eol=false){
  const x=out?13:-13;
  return tile(name,84,84,[[x,-13],[x,13]],m=>{
    for(const side of [-1,1]){
      dot(m,-x,side*13);
      for(const [u,d] of [[-13,'IN'],[13,'OUT']])text(m,(side<0?'+':'−')+d,u,side*13-7.3,4.4,14);
    }
    if(eol){
      draw(m,[[13,-13],[29,-13],[29,13],[13,13]]);
      resistor(m,29,0,'10K',-1);
    }
  },true);
}
function callPoint(){
  return tile('Call point',84,77,[[-10,-12],[-10,12]],m=>{
    for(const y of [-12,12]){
      draw(m,[[-10,y],[8,y],[24,y],[24,0]]);
      dot(m,8,y);
    }
    resistor(m,24,0,'6K8',-1);
    text(m,'CALL POINT',0,26);
  });
}
const barrier=tile('Sigma XT · fig. 8',249,94,[[-104,0],[-53,0],[28,0],[98,0]],m=>{
  text(m,'SAFE AREA',-61,-36,5);
  text(m,'HAZARDOUS AREA',60,-36,5);
  draw(m,[[-7,-43],[-7,43]],amber);
  m.box(-104,0,4,21,43,.2,dark);
  m.box(-53,0,4,54,28,.2,dark);
  text(m,'ZONE',-104,29);text(m,'MTL5561',-53,-20);
  m.ring(28,0,4,26,27,.6,line);
  text(m,'I.S. DETECTOR',28,34,4.5,53);
  m.box(98,0,4,43,42,.2,dark);
  text(m,'I.S. CALL POINT',98,29,4.5,48);
  for(const s of [-1,1]){
    const y=s*10;
    draw(m,[[-93,y],[-80,y]]);
    draw(m,[[-26,y],[89,y],[89,s*6],[103,s*6],[112,s*6],[112,0]]);
    for(const x of [-78,-28,17,38])text(m,s<0?'+':'−',x,y,4.6,6,amber);
  }
  m.box(112,0,4.7,2.8,9,.4,amber);
});
const pressure=tile('Sigma XT · fig. 10',144,99,[[-51,0],[14,-13],[14,16],[49,16]],m=>{
  m.box(-51,0,4,14,66,.25,dark);
  text(m,'REL PRES SW',-51,39,4.25,34);
  text(m,'PRESSURE SWITCH',14,-40,4.5,61);
  draw(m,[[-44,-31],[49,-31],[49,31],[-44,31]]);
  draw(m,[[14,-31],[14,-21],[17,-19],[14,-17]]);
  draw(m,[[21,-22],[14,-13],[14,31]]);
  resistor(m,14,16,'470 Ω',-1);
  resistor(m,49,16,'6K8',1);
});
const esp=tile('CHQ-R',139,92,[[-42,-37],[5,-37]],m=>{
  for(const x of [-42,-31,5,16]){
    if(x===-31||x===16)dot(m,x,-37);
    text(m,x<0?'+':'−',x,-28,5.8,10);
  }
  for(const x of [-36.5,10.5])text(m,'LOOP',x,-20,4.1);
  text(m,'CHQ-R',-10,2,7.2);
  for(const s of [-1,1]){
    text(m,'EARTH',-54,s*7,4);
    text(m,'RELAY '+(s<0?1:2),47,s*15,4.3);
  }
  text(m,'INPUT',7,28);text(m,'DA       DAC',7,37);
  draw(m,[[-43,-7],[-36,-7],[-36,7],[-43,7]]);

});
function solo(out){
  const points=[[-3,-20],[-10,-12],[20,0],[12,8],[-8,3],[2,8]];
  return {name:(out?'First':'Second')+' base · schematic',width:84,height:96,
    pins:via(out?[points[0],points[2]]:[points[1],points[3]]),
    build(m){
      m.cyl(0,40,0,7,4,silver);
      m.cyl(0,42,4,2.5,.4,dark);
      m.cyl(0,-2,0,41,4,lit);
      m.ring(0,-2,4,38,40,1.7,silver);
      for(const [x,y] of points)dot(m,x,y);
      for(const [s,x,y] of [['L',1,-10],['S',-9,12],['C',10,-2]])text(m,s,x,y,5.2,7,dark,4.3);
    }};
}
const relay=tile('Remote relay',88,88,[[-27,-25],[2,29]],m=>{
  draw(m,[[-27,-25],[2,-25],[2,29],[-27,16],[-27,-25]]);
  draw(m,[[2,-12],[-11,-12],[-11,15],[2,15]]);
  dot(m,2,-25);resistor(m,-27,0,'10K',1);
  m.box(2,1,4.75,15,12,.8,dark);
  text(m,'RELAY',2,1,3.5,14,lit,5.65);
  for(const [x,y,a] of [[-9,-25,0],[-11,1,-Math.PI/2]]){
    const ux=Math.cos(a),uy=Math.sin(a);
    for(let i=0;i<7;i++)m.box(x+(i-3)*.72*ux,y+(i-3)*.72*uy,4.9,.75,(7-i)*.74,.6,amber,a);
    m.box(x+Math.cos(a)*3,y+Math.sin(a)*3,4.95,.7,6,.6,amber,a);
  }
  text(m,'SIGNAL',26,-34,3.7);
  for(const x of [17,26,35]){dot(m,x,-25);draw(m,[[x,-25],[x===26?32:x,-10]])}
});
const network=(id,out)=>tile('Network '+id,100,64,out?[[9,-20],[27,-20]]:[[-27,-20],[-9,-20]],m=>{
  for(const x of [-27,-9,9,27]){
    if((x<0)===out)dot(m,x,-20);
    text(m,x===-27||x===9?'+':'−',x,-10,5.7);
  }
  for(const s of [-1,1])text(m,s<0?'IN':'OUT',s*18,-1);
  text(m,'NETWORK',0,9);text(m,id,0,20,8);
});
// Syncro plate p.7, 39 positions across and separate remote PSU along
// the lower edge. The group targets sit between the associated contacts.
const syncro={name:'Syncro · terminal plate',width:276,height:230,
  pins:via([[-111,-105],[-27,-105],[6,-105],[24,-105],[111,-105],[76,104]]),
  build(m){
    m.box(0,0,0,276,230,2,silver);
    m.box(0,0,2,244,198,1.4,'#141a21');
    m.box(-132,-53,2,10,89,1.2,dark);
    m.box(131,69,2,10,46,1.2,dark);
    m.text('TO DISPLAY',-132,-53,3.6,4,lit,-Math.PI/2);
    m.text('14W TO PSU',131,69,3.6,4,lit,Math.PI/2);
    function socket(x,y){
      m.cyl(x,y,2,2.47,4,'#66726c',2.43,14);
      m.cyl(x,y,6,1.87,.3,dark,1.87,14);
      m.cyl(x,y,6.3,.96,.13,silver,.96,12);
    }
    for(let i=0;i<39;i++){
      const x=-114+6*i;
      socket(x,-105);
      const legend=i<16?['−','+'][i%2]:i<31?contact[(i-16)%3]:pair[(i-31)%2];
      text(m,legend,x,-94,3.4,5.8);
    }
    for(let i=0;i<4;i++){
      const x=-105+24*i;
      text(m,'OUT',x-6,-87,3.35);
      text(m,'IN',x+6,-87,3.35);
      text(m,'LOOP '+(i+1),x,-81,3.65);
      text(m,'SNDR '+(i+1),75+12*i,-88,3.2,11.5);
    }
    ['FIRE','FAULT','ALARM','RELAY 1','RELAY 2'].forEach((s,i)=>text(m,s,-12+i*18,-87,3.6,16.8));
    for(let i=0;i<23;i++)socket(130,-86+i*6);
    for(const [s,y] of [['FIRE ROUTING',-79],['MONITORED AUX',-67],['EXTINGUISHER',-55],['REMOTE INPUTS',-25],['COMMS',5],['AUX 24V',17],['NETWORK IN',29],['NETWORK OUT',41]])
      text(m,s,105,y,3.6,29.7);
    for(let i=0;i<9;i++)socket(67+i*6,104);
    text(m,'−   −   +   +',76,94,3.9,23);text(m,'24V DC',76,87,4.15);
    text(m,'REMOTE PSU',91,64,4.6);
    ['BATT. DISCONN','BATT. LOW','MAINS FAIL','EARTH FAULT','CHARGER FAULT'].forEach((s,i)=>m.text(s,91+6*i,84,3.7,3.1,lit,-Math.PI/2,28));
    text(m,'WARNING',-5,-51,6.8);
    text(m,'Do not connect or remove ribbon cables with power applied',-5,-41,4,126);
    text(m,'Static sensitive circuits',-5,-33,4.4);
  }};
const zx=title=>({name:title+' · symbol',width:72,height:72,pins:via([[0,-15],[0,15]],9),
  build(m){
    m.cyl(0,0,0,35,5,lit);
    m.ring(0,0,5,31,34.5,1.5,silver);
    m.ring(0,0,5,29.5,30.8,.8,dark);
    for(const y of [-15,15]){
      m.cyl(0,y,5,6,2.5,dark);
      m.screw(0,y,9,4.7,-.9);
      text(m,y<0?'+':'−',12,y,6,8,dark,5.22);
    }
  }});
const states=tile('ID2000 · fault relay',196,90,[-82,-54,-18,18,46,82].map(x=>[x,16]),m=>{
  for(const x of [-50,50]){
    draw(m,[[x-32,16],[x-32,-29],[x+19,-29]]);
    draw(m,[[x-4,16],[x-4,-18],[x+5,-18],[x+19,x<0?-9:-29]]);
    draw(m,[[x+19,-9],[x+32,-9],[x+32,16]]);
    for(const y of [-29,-9])m.cyl(x+19,y,4.5,1.7,1,amber);
    ['NO','C','NC'].forEach((s,i)=>text(m,s,x+[-32,-4,32][i],25));
    text(m,x<0?'NON-ENERGISED · FAULT':'ENERGISED · QUIESCENT',x,36,4.4,85,amber);
  }
});
const isolator=tile('Isolator',98,72,[[-17,21],[17,21]],m=>{
  for(const x of [-17,17])dot(m,x,-21);
  draw(m,[[-17,-21],[-17,21]]);
  draw(m,[[17,-21],[17,-8],[24,2]]);
  draw(m,[[17,21],[17,6]]);
  text(m,'LOOP IN',0,-21,4.4,25);
  text(m,'LOOP OUT',0,21,4.4,25);
});
const moduleView=tile('Module',65,90,[[-23,8],[-23,-8]],m=>{
  m.box(0,0,4,46,68,.28,dark);
  text(m,'MODULE',5,0,5.6);
});
export default {
  'kentec-07eb8f5458c5-p7-hydrosense-cp-r-relay-contacts-and-dc-supply':[repeater('Hydrosense CP-R')],
  'kentec-0d82d93522c3-p10-sigma-cp-circuit-board-terminal-layout':[sigmaRow],
  'kentec-0d82d93522c3-p11-sigma-cp-k-series-and-t-series-zone-wiring':[vertical('Zone',pair),detector('Detector')],
  'kentec-0d82d93522c3-p12-sigma-cp-sounders-and-remote-controls':[detector('Sounder 1',true),detector('Sounder 2',false,true)],
  'kentec-922756f21680-p6-sigma-cp-r-dc-terminal-layout':[cpR],
  'kentec-922756f21680-p7-sigma-cp-r-relay-contacts-and-dc-supply':[repeater('Sigma CP-R')],
  'kentec-001fd3365756-p13-sigma-xt-detector-zones-and-sounder-circuits':[detector('Detector',true),callPoint()],
  'kentec-001fd3365756-p14-sigma-xt-intrinsically-safe-barrier-examples':[barrier],
  'kentec-001fd3365756-p15-sigma-xt-monitored-inputs-and-solenoid-connection':[pressure],
  'kentec-e2d68c942c86-p7-solo-2-response-k5003-terminal-layout':[comms],
  'kentec-be1af1c20d35-p35-solo-esp-chq-mz-chq-s-chq-r-examples':[tile('Panel',66,72,[[24,-20],[24,0]],m=>{text(m,'LOOP +',1,-20);text(m,'LOOP −',1,0)}),esp],
  'kentec-be1af1c20d35-p34-solo-esp-detector-base-and-chq-b-chq-z-examples':[solo(true),solo(false)],
  'kentec-579029878abe-p7-solo-response-repeater-terminal-layout':[comms],
  'kentec-21f0fd797fe0-p16-syncro-monitored-routing-outputs':[vertical('Fire routing',pair),relay],
  'kentec-21f0fd797fe0-p28-syncro-network-loop-connections':[network('B',true),network('A',false)],
  'kentec-21f0fd797fe0-p7-syncro-terminal-plate-layout':[syncro],
  'facp-8a4e02b8-8f8d-4061-b018-4e4b1e71b948-p19-morley-zx-loop-wiring-and-isolators':[zx('First device'),zx('Next device')],
  'facp-8a4e02b8-8f8d-4061-b018-4e4b1e71b948-p22-morley-zx-sounder-wiring-and-relay-ratings':[zx('First device'),zx('Next device')],
  'facp-b4f11834-bd71-4134-8d67-cb9c6d11f4df-p50-notifier-id2000-sounder-and-relay-check-connections':[states],
  'facp-b4f11834-bd71-4134-8d67-cb9c6d11f4df-p48-notifier-id2000-typical-detector-loop-connections':[isolator,moduleView]
};
