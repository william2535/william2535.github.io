// Enlarged connector details, preserving the drawn orientation, position
// within a bank and connector style. Housing profiles, colours and scale are
// illustrative. Schematic screen junctions, rails and switches without
// physical terminal positions remain on their original illustrated maps.
import {senBase,senPins} from './lab-s4.mjs';

const {PI}=Math;
const board='#1e674d',silk='#f2f6ef',shadow='#152521',tin='#bdc6c3',brass='#c3a05c';
const green='#328f66',light='#54ac7f',cream='#ebe8de',warm='#bcb7a9';
const pitch=15;
function pcb(m,width,height){
  m.box(0,0,0,width,height,2.5,'#948665');
  m.box(0,0,2.5,width,height,.75,board);
  for(const side of [-1,1]){
    m.box(0,side*(height/2-1.3),3.25,width-2,.34,.08,'#4d9277');
    for(const k of [-1,1]){
      const x=side*(width/2-4),y=k*(height/2-4);
      m.cyl(x,y,3.25,1.93,.11,tin,1.91,12);
      m.cyl(x,y,3.36,1.23,.09,shadow,1.23,12);
    }
  }
}
// Coordinates within a screw connector. The repeat indicator's connector
// faces left, so the terminal lettering stays upright alongside the screws.
function screw(m,x,y,vertical=false){
  const a=vertical?PI/2:0;
  function box(u,v,z,w,h,d,c){
    m.box(x+(vertical?-v:u),y+(vertical?u:v),z,w,h,d,c,a);
  }
  box(0,4.5,3.26,15,24.75,11.86,'#17583e');
  box(0,4.5,15.12,14.89,24.55,1.3,green);
  box(0,7.79,16.42,14.78,.83,1.46,light);
  box(0,16.06,16.42,14.96,.72,1.15,light);
  for(const s of [-1,1])box(7.21*s,4.5,16.42,.53,23.68,1.39,'#42a875');
  m.cyl(x,y,16.42,6.17,.17,shadow,6.17,22);
  m.ring(x,y,16.59,5.62,6.51,1.97,light,0,2*PI,22);
  m.lathe(x,y,[[0,16.59],[5.26,16.59],[5.26,17.6],[4.84,18],[0,18]],tin,24);
  m.box(x,y,18,9.35,1.36,.16,'#57626a',a-.8);
  m.box(x,y,18.16,8.93,.84,.08,'#152331',a-.8);
  box(0,11.84,16.42,10.41,6.93,.12,'#105135');
  box(0,11.84,16.54,9.47,6.11,.13,shadow);
  box(0,10.11,16.67,8.16,1.15,.29,brass);
  box(0,14.04,16.67,8.19,.69,.21,tin);
}
// The Vigilon 4/6-loop P5 + P6 and Compact PB7 details show release tabs.
function release(m,x,y){
  m.box(x,y+4.5,3.26,15,25.83,12.62,warm);
  m.box(x,y+4.5,15.88,14.89,25.66,.76,cream);
  m.box(x,y+7.78,16.64,14.91,.6,.2,warm);
  m.box(x,y,16.64,11.31,14.33,.17,'#7d796e');
  m.box(x,y-.42,16.81,10.74,13.14,.23,'#434340');
  m.box(x,y-.23,17.04,9.57,12.14,.65,warm);
  m.box(x,y-.62,17.69,9.28,10.76,.31,silk);
  for(let j=-1;j<=1;j++)m.box(x,y-.5+1.84*j,18,6.8,.33,.17,warm);
  m.box(x,y+6.46,16.93,2.48,2.07,.65,tin);
  m.box(x,y+12.56,16.64,10.16,7.63,.09,warm);
  m.box(x,y+12.56,16.73,9.33,6.53,.15,shadow);
  m.box(x,y+10.67,16.88,8.25,1.41,.25,brass);
  m.box(x,y+14.98,16.88,8.21,.91,.24,tin);
}
// Xenex Fig.12 uses a circular opening with no screw or latch detail.
function opening(m,x,y){
  m.box(x,y,3.25,pitch,15.7,10.69,'#5e5958');
  m.box(x,y,13.94,14.87,15.49,.68,'#95908e');
  m.cyl(x,y,14.62,5.68,.23,shadow,5.68,20);
  m.ring(x,y,14.85,4.53,5.68,3.1,'#464342',0,2*PI,24);
  m.cyl(x,y,14.85,4.48,.14,brass,4.48,22);
  m.cyl(x,y,14.99,3.85,.11,shadow,3.85,22);
}
function strip(name,groups,style=screw,select){
  const gap=style===opening?1.04:8.7;
  const span=groups.reduce((sum,[,keys])=>sum+keys.length*pitch,0)+gap*(groups.length-1);
  const width=span+14,height=style===opening?53:63,y=style===opening?0:-4;
  const all=[];
  let start=-span/2;
  const banks=groups.map(([text,keys])=>{
    const w=keys.length*pitch,cx=start+w/2;
    const slots=keys.map((label,j)=>{
      const x=start+(j+.5)*pitch;
      all.push([x,y,18]);
      return {x,label};
    });
    start+=w+gap;
    return {text,cx,w,slots};
  });
  function build(m){
    pcb(m,width,height);
    for(const {cx,w,text,slots} of banks){
      m.box(cx,y,3.25,w+.53,15.96,.07,shadow);
      // A raised label strip keeps each marking in view at an oblique angle.
      m.box(cx,y-14,3.25,w,10.38,12.61,'#19543a');
      m.box(cx,y-14,15.86,w,10.37,.49,board);
      for(const {x,label} of slots){
        style(m,x,y);
        m.text(label,x,y-14,16.5,4.77,silk,0,13.79);
      }
      const h=height/2-9;
      m.box(cx,h-4.58,3.25,w,.39,.14,'#8ac3aa');
      if(text)m.text(text,cx,h,3.54,4.2,silk,0,w);
    }
    if(style===opening)m.text('P3 to P6',0,17.5,3.53,4.34,silk);
  }
  return {name,width,height,build,pins:select?select.map(i=>all[i]):all};
}

// 4188-900 issue 3 p.20. The third lead goes to 24V −, leaving + unused
// in this exercise. The page illustrates the separate supply elsewhere.
const repeatPositions=['b','a','24V +','24V −','earth'].map((label,j)=>({label,y:(j-2)*pitch}));
const repeat={
  name:'Repeat indicator 1',width:64,height:89,
  pins:[1,0,3].map(i=>[-3,repeatPositions[i].y,18]),
  build(m){
    pcb(m,64,89);
    m.box(12.8,0,3.26,14.47,75,12.84,board);
    repeatPositions.forEach(({y,label},i)=>{
      screw(m,-3,y,true);
      m.text(label,12.8,y,16.23,i<2?5.1:4.43,silk,0,13.5);
    });
    m.text('RS485',25.68,-22.5,3.49,4.32,silk,PI/2);
  }
};

// The 2010 Compact drawing shows the ten-screw base, including three
// unused screws. Reuse the period geometry, turned a quarter turn to put
// C3 on the right. In this orientation the lower C3 point is 'com'.
const quarter=([x,y,z])=>[y,-x,z];
function compactBase(m){
  const a=-PI/2;
  senBase({
    tri:(p,q,r,c)=>m.tri(quarter(p),quarter(q),quarter(r),c),
    quad:(p,q,r,s,c)=>m.quad(quarter(p),quarter(q),quarter(r),quarter(s),c),
    box:(x,y,z,w,h,d,c,t=0)=>m.box(y,-x,z,w,h,d,c,t+a),
    ring:(x,y,z,ri,ro,h,c,start=0,end=2*PI,n)=>m.ring(y,-x,z,ri,ro,h,c,start+a,end+a,n),
    lathe:(x,y,profile,c,n)=>m.lathe(y,-x,profile,c,n),
    cyl:(x,y,...rest)=>m.cyl(y,-x,...rest),
    screw:(x,y,z,r,t=0)=>m.screw(y,-x,z,r,t+a),
    text:(label,x,y,z,h,c,t=0,width)=>{
      if(['C3','IN4','OUT5'].includes(label))m.text(label,y,-x,z,h,c,t+a,width);
    }
  });
}

const compact='facp-d442a96b-9a39-4e76-b773-5f7676e175dc';
const cards='facp-7538be76-f958-46e4-99f6-c718601bb349';
export default {
  'gent-c2e20b406444-p19-sentri-one-main-board-external-terminals':[
    strip('SenTRI ONE · PP3',[['PP3   RS485',['B','A','DRN','24V','0V']]])
  ],
  [cards+'-p28-vigilon-4-6-loop-terminal-card-layout']:[
    strip('Vigilon · P5 and P6',[['P5   Master alarm',['MA1+','MA1−','MA2+','MA2−']],['P6   Clean C',['NC','C','NO']]],release)
  ],
  [compact+'-p20-vigilon-compact-alarm-circuits-and-repeat-indicator']:[
    strip('Vigilon Compact · PB15',[['PB15   REPEAT RS485',['24V','0V','B','A']]],screw,[3,2,1]),
    repeat
  ],
  [compact+'-p19-vigilon-compact-device-loop-circuit']:[
    strip('Vigilon Compact · PB7',[['LOOP 1     PB7',['L1','0V','L2','0V']]],release,[0,1]),
    {name:'S-Quad base',width:116,height:116,pins:[quarter(senPins.in),quarter(senPins.com)],build:compactBase}
  ],
  [cards+'-p37-vigilon-compact-master-control-board-terminals']:[
    strip('Vigilon Compact · PB9',[['PB9   MONITORED INPUT / CLEAN CONTACTS',['0V','MIP','NC','C','NO']]])
  ],
  'gent-33fdf5de07b1-p8-xenex-panel-terminals-and-mains':[
    strip('Xenex · P3–P6',[['',['Zn+','Zn−']],['',['Sn+','Sn−']]],opening)
  ]
};

export {strip,pcb,screw};
