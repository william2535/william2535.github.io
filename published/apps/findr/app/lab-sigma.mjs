// Kentec Sigma CP K11080M2, eight conventional zones. Man-1078 issue 25,
// pp. 9–11, Fig. 8, DS37 and the archived panel photo. The display plate stays in
// place with the door open. Cabinet depth, terminal pitch and clamp details
// are simplified for the trainer. No mains equipment or batteries are shown.
// Tables 4/5 and §8: Apollo 45681-201 uses LCMU on K, not two-wire T.
// DS20 (LCMU) limits that combination to 20 detectors per zone, superseding
// the detector-only table. The separate 47 µF capacitor is not used on CP.
const pitch=6.35, yScrew=-84;
const screwAt=i=>[Number((-29+pitch*i).toFixed(2)),yScrew,34];
export const cfpPins={plus:screwAt(0),minus:screwAt(1),twoPlus:screwAt(2),twoMinus:screwAt(3)};
export const blockView={x:19.475,y:83,scale:2.86,z:-57,clip:[-32.16,-99.35,-6.79,-66.65]};
export const eolColours=['#ed98b8','#272a32'];

const pi=Math.PI,tau=2*pi;
const shell='#c7c9cb',steel='#b7bfc3',edge='#929b9f',white='#fafbf9',sheet='#eeeef0';
const ink='#28343e',dark='#14191e',ruby='#ad2c32',trim='#3c6266',board='#16794c';

function rounded(m,x,y,z,w,h,d,r,c){
  const a=w/2-r,b=h/2-r;
  m.box(x,y,z,2*a,h,d,c);
  for(const s of [-1,1]){
    m.box(x+s*(a+r*.5),y,z,r,2*b,d,c);
    for(const t of [-1,1]){
      const p=(s>0?(t>0?0:3):(t>0?1:2))*pi/2;
      m.ring(x+s*a,y+t*b,z,.01,r,d,c,p,p+pi/2,5);
    }
  }
}
function caption(m,str,x,y,z,h,w,c=ink){
  const rows=str.split('|');
  rows.forEach((t,i)=>m.text(t,x,y+(i-(rows.length-1)*.5)*h*1.09,z,h,c,0,w));
}
function line(m,x1,y1,x2,y2,z,w,c){
  m.box((x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,.08,c,Math.atan2(y2-y1,x2-x1));
}

// Plate lamp lenses and the two different cylinder locks.
function lamp(m,x,y,z,tint,on,r=2.66){
  const colour={green:'#1de77f',red:'#ff142c',amber:'#ffae12'}[tint];
  if(on)m.cyl(x,y,z,r*1.36,.22,colour,r*1.32,18);
  m.cyl(x,y,z+.17,r+.26,.49,ink,r,18);
  m.cyl(x,y,z+.64,r,.31,on?colour:'#66747a',r*.93,18);
  m.cyl(x,y,z+.95,r*.92,.62,on?colour:'#464f56',r*.73,18);
  m.cyl(x-.45,y-.52,z+1.57,r*(on?.52:.22),.08,on?'#fff9cc':'#a9b5b9',r*(on?.43:.19),12);
}
function lock(m,x,y,z,door=false){
  const r=door?10:11.3;
  m.lathe(x,y,[[0,z],[r,z],[r,z+1.1],[r-.9,z+2],[r-1.4,z+2.15],[0,z+2.15]],steel,32);
  m.ring(x,y,z+2.15,r-2.05,r-1.45,.26,white,0,tau,24);
  m.cyl(x,y,z+2.16,6.76,.55,ink,6.54,24);
  m.cyl(x,y,z+2.7,6.18,.86,'#d3d9da',5.78,24);
  m.box(x,y,z+3.56,2.44,8.3,.1,dark,door?pi/2:0);
  m.box(x+.4,y+.75,z+3.67,2.54,1.27,.08,dark);
}
const statuses=[
  ['Fire','Power On','Delay On','Test Mode On','General|Disablement'],
  ['Power Fault','Sounder Fault/|Disablement','General Fault','System Fault','Alarm/Fault|Warning Silenced']
];
const keys=['Silence/Sound|Alarm','Alarm/Fault|Warning Silence','Reset','Lamp|Test','Mode|(+10)','Select|(+1)','Enter'];

function fascia(m,z,condition){
  const fire=condition==='fire',fault=condition==='fault';
  const print=z+.26;
  // Numbered zone designation insert.
  caption(m,'Zone Chart',-140,-59,print,4.43,34);
  rounded(m,-136,-9,z+.04,35.8,76,.09,2.2,edge);
  rounded(m,-136,-9,z+.13,35.1,75.3,.08,2,white);
  for(let i=0;i<8;i++){
    const y=-40+i*9;
    caption(m,''+(i+1),-151,y,print,3.48,3.4);
    line(m,-148,y-1,-146,y+1.3,print,.28,trim);
    line(m,-146,y+1.3,-120,y+1.3,print,.28,trim);
  }
  for(const [left,right,col] of [[-111,-27,trim],[-18.3,50,ruby],[58.3,95,trim]]){
    line(m,left,-59,left,-2,print,.55,col);
    line(m,left,-2,left+3,1,print,.55,col);
    line(m,left+3,1,right,1,print,.55,col);
  }
  caption(m,'General System Status',-79.7,-59,print,4.34,59);
  statuses.forEach((col,j)=>col.forEach((label,i)=>{
    const x=-102.4+40.5*j,y=-51.02+10.34*i;
    const lit=j===0?(i===0?fire:i===1):i===2&&fault;
    const main=!j&&!i;
    lamp(m,x,y,z,main?'red':!j&&i===1?'green':'amber',lit);
    const t=label.split('|').map(row=>row.length);
    const h=main?6.15:3.5,w=Math.min(30,Math.max(...t)*h*.534+1.35);
    caption(m,label,x+5.2+w/2,y,print,h,w,main?ruby:ink);
  }));
  for(let j=0;j<2;j++){
    const y=-51.02+30.42*j;
    caption(m,'Fire In Zone',17.1,y-6.88,print,3.96,43,ruby);
    caption(m,'Zone Fault/Test/Disablement',17.1,y+17.09,print,3.37,61);
    for(let i=0;i<4;i++){
      const x=-3.86+13.96*i,zone=i+j*4+1;
      lamp(m,x,y,z,'red',zone===1&&fire);
      lamp(m,x,y+10.34,z,'amber',zone===1&&fault);
      caption(m,String(zone),x,y+5.32,print,3.55,7);
    }
  }
  rounded(m,78,-48.4,z+.03,31,18.2,.5,1.6,ink);
  rounded(m,78,-48.4,z+.53,29.5,17.2,.18,1.4,'#331e21');
  for(const x of [72.7,83.3]){
    for(const y of [-54.3,-48.4,-42.5])m.box(x,y,z+.72,5.1,.65,.05,'#462226');
    for(const y of [-51.34,-45.45])for(const d of [-3,3])m.box(x+d,y,z+.72,.62,4.5,.05,'#462226');
  }
  caption(m,'System Mode',78,-35.3,print,3.63,34);
  lock(m,78,-16.5,z);
  caption(m,'Enable Control',78,-3.18,print,3.65,34);
  keys.forEach((key,i)=>{
    const x=-95.1+29.52*i;
    caption(m,key,x,9.45,print,3.43,27.85);
    rounded(m,x,22.5,z+.16,17,12.35,.7,5.86,ink);
    rounded(m,x,22.5,z+.86,16.13,11.52,1.56,5.46,'#657b89');
    rounded(m,x,22.5,z+2.42,14.8,10.24,.49,5,'#8093a2');
    m.cyl(x,22.5,z+2.91,3.24,.13,'#708897',3.1,18);
  });
}

// Top edge, left to right, Man-1078 §6. The slots are indexed relative to
// the Z1 + screw. Wire entry is from above, at y−7.3.
function terminals(m){
  m.box(0,-23,18.3,359,152,2.33,'#baa970');
  m.box(0,-23,20.63,359,152,.64,board);
  for(const side of [-1,1]){
    m.box(166*side,-89,21.27,14,1,.11,'#25935c');
    for(let k=0;k<5;k++){
      const x=side*(146+k*4.7);
      m.box(x,-87,21.28,.55,19,.1,'#35a975');
      m.cyl(x,-91.4,21.38,1.02,.11,'#dabc72',1.02,10);
      m.cyl(x,-91.4,21.49,.54,.14,ink,.54,8);
    }
  }
  const banks=[
    [-12,'AUX|24V',['+']],[-11,'REMOTE CONTROL',['R0V','SIL','AL','FLT','RST']],
    [-6,'RS485',['+','−']],[-4,'S1',['+','−']],[-2,'S2',['+','−']],
    ...Array.from({length:8},(_,i)=>[2*i,'ZONE '+(i+1),['+','−']]),
    [16,'FAULT|RLY',['NC','C','NO']],[19,'LOCAL|FIRE',['NC','C','NO']],[22,'FIRE|RLY',['NC','C','NO']]
  ];
  for(const [i,title,labels] of banks){
    const first=screwAt(i)[0],w=labels.length*pitch,x=first+(w-pitch)/2;
    m.box(x,-87.2,21.27,w-.09,16.2,1.07,'#102e27');
    m.box(x,-87,22.34,w-.17,15,9.95,'#20292c');
    m.box(x,-84.1,32.29,w-.2,8.42,.47,'#343f41');
    m.box(x,-88.49,32.29,w-.13,.62,1.3,'#586265');
    m.box(x,-94.3,32.3,w-.13,.68,1.1,'#3f484d');
    for(const [j,label] of labels.entries()){
      const [u,v,z]=screwAt(i+j);
      for(const side of [-1,1]){
        m.box(u+side*2.91,v-.02,32.76,.34,7.92,1.4,'#414a4e');
        m.box(u+side*2.73,v-7.3,32.29,.7,5.08,1.35,'#303c40');
      }
      m.cyl(u,v,32.76,2.63,.07,'#070c10',2.63,18);
      m.ring(u,v,32.83,2.33,2.67,1.61,'#485357',0,tau,20);
      m.screw(u,v,z,2.11,.35+(i+j)*.57);
      m.box(u,v-7.3,32.29,4.69,4.7,.1,'#040b10');
      m.box(u,v-5.8,32.4,3.76,.99,.34,'#b69d6a');
      m.box(u,v-6.54,32.4,3.56,.56,.47,'#ead193');
      m.box(u,v-9.22,32.4,3.81,.53,.38,steel);
      if(i!==-12)caption(m,label,u,-76,34.4,label.length===1?4.63:2.28,5.8);
    }
    if(i!==-12){
      for(const s of [-1,1]){
        const end=x+s*(w*.5-.29);
        line(m,end,-78.2,end,-73.14,34.29,.28,ink);
        line(m,end,-73.14,end-1.37*s,-71.77,34.29,.28,ink);
      }
    }
    caption(m,title,x,i===-12?-74.45:-69.98,34.4,i< -6||i>15?2.4:3.02,w-.95);
  }
}

export function panel(m){
  // Grey folded steel box, open cable space above the control plate.
  rounded(m,0,0,0,384,309,2.25,3.7,shell);
  m.box(0,0,2.21,378,303,.38,'#b9bec0');
  for(const s of [-1,1]){
    m.box(0,s*153,2.25,384,3,39,shell);
    m.box(s*190.5,0,2.25,3,303,39,shell);
    m.box(0,s*150.6,39.63,377,2.4,1.62,steel);
    m.box(s*188.65,0,39.63,2.3,302,1.62,steel);
    m.box(s*181,-16,2.36,14,116,29.8,edge);
    m.box(s*180,-15,32.1,15,119,.97,steel);
    m.box(s*171,94,2.58,8,32,.62,edge);
    m.cyl(s*171,94,3.2,3.53,.12,ink,3.53,14);
  }
  for(let i=0;i<13;i++){
    const x=(i-6)*26;
    m.cyl(x,-127,2.6,10.78,.35,edge,10.78,18);
    m.cyl(x,-127,2.95,10.14,.45,shell,9.93,18);
    m.box(x,-117.2,3.26,1.45,1.64,.4,steel);
  }
  m.box(0,136.45,2.59,306,3.26,1.54,steel);
  for(const y of [-112,112])m.box(-189,y,8,5.1,23,33.68,edge);
  terminals(m);
  // The real PCB is hidden behind the removable plate except at the bank.
  m.box(0,-15,32.98,370,128,1.3,sheet);
  m.box(0,48.26,33.05,369.7,1.52,1.24,steel);
  fascia(m,34.28,'normal');
  for(const x of [-178,178]){
    m.cyl(x,-15,34.29,4.5,.26,edge,4.26,16);
    m.screw(x,-15,35.96,3.4,.59);
  }
  // Man-1078 Fig. 8 locates the write-enable slider beside the LED row.
  // No setting is implied by this centred representation.
  rounded(m,164,8,34.29,18.8,29.8,.28,1,ink);
  m.box(164,8,34.57,16.2,27.1,.2,dark);
  m.box(112,39,34.29,12.3,6.35,.48,board);
  m.box(112,39,34.77,11.3,5.8,1.29,dark);
  m.box(112,39,36.06,4.53,4.3,1.22,edge);
  caption(m,'WRITE ENABLE',112,45,34.42,2.64,28);
  for(const x of [-105,-90,-75,-60,-45,-30,-15,18,33,48,63,88]){
    lamp(m,x,39,34.32,'amber',false,1.68);
  }
}

export function lid(m,condition='normal'){
  rounded(m,0,0,41.3,385,310,3.24,4.8,'#9ca4a7');
  rounded(m,0,0,44.54,384.8,309.8,3.14,5.1,shell);
  rounded(m,0,0,47.68,384.3,308.3,.58,5.6,'#d1d2d4');
  for(let i=0;i<32;i++){
    const x=-155+i*9.5;
    for(const y of [-129,-121]){
      m.box(x,y,48.26,5.9,5.6,.24,'#aeb3b6');
      m.box(x,y+.58,48.5,5.17,4.46,.5,'#c9cbcd');
      m.box(x,y+2.73,48.98,5.04,.37,.12,'#e5e8e9');
    }
  }
  rounded(m,-10,-15.5,48.27,305,102.9,.52,15.3,edge);
  rounded(m,-10,-15.2,48.79,303.72,101.37,.44,14.7,'#c2c6c9');
  rounded(m,-10,-14.92,49.23,302.44,100.18,.25,14,sheet);
  fascia(m,49.48,condition);
  lock(m,165.3,0,48.26,true);
  for(const x of [-123.3,103.5]){
    rounded(m,x,120.4,48.26,77.4,35.96,.16,1.85,edge);
    rounded(m,x,120.4,48.42,76.24,34.72,.17,1.58,sheet);
  }
  caption(m,'Fire Alarm Control',-126,111,48.64,6,63);
  caption(m,'Model  K11080M2',-135,122,48.64,3.66,43);
  caption(m,'Kentec  •  Sigma CP',-135,129,48.64,3.23,43);
  caption(m,'KENTEC',-99.5,125,48.64,3.87,22,trim);
}

// DS20 blue encapsulated active end of line. The trainer supplies the two
// flexible leads, using local attachment points [-10,3,3] and [10,3,3].
export function eol(m){
  const blue='#233b9c',coat='#354fbd',rim='#5271d7';
  rounded(m,0,0,0,25,20,2.07,1.05,blue);
  rounded(m,0,0,2.07,24.55,19.69,.54,.95,coat);
  for(const side of [-1,1]){
    m.box(side*10,3,2.61,4.6,3.14,1.17,blue);
    m.tube([[side*10,3,3.27],[side*13.36,3,3.27]],.96,eolColours[side<0?0:1],10);
    m.text(side<0?'+':'−',side*9.8,-.8,2.71,4.25,white);
    for(let i=0;i<3;i++)m.box(side*6.45,2.1+i*1.86,2.61,2.46,1.41,1.52,blue);
  }
  for(const [x,y,r,h] of [[-.9,2,3.88,5.4],[4.4,-.64,1.91,3.44],[-4.95,-1.77,1.63,3.35]]){
    m.cyl(x,y,2.61,r,h-.49,blue,r,18);
    m.cyl(x,y,2.12+h,r,.47,coat,r-.26,18);
  }
  rounded(m,0,-6.2,2.61,15.6,4.99,1.72,.74,blue);
  m.box(0,-6.2,4.33,14.92,4.13,.14,rim);
  m.text('LCMU',0,-6.18,4.56,3.56,white,0,13.8);
}
