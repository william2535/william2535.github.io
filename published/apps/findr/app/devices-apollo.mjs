// Training models in millimetres. Screw locations and material profiles are
// proportioned from the archived drawings and device photographs, not CAD.
// The unpainted moulded legends have added contrast to keep them readable.
// All exposed pins in the export are screw centres in wiring-faces link order.

// Orbis 39214-208, issue 3. Both exercises use the open face orientation of
// figure 2 so that the legends can be read upright. Figure 1 on the first
// sheet looks at the installed base from below. The OD variant matches the
// archived ORB-DB-00003 photo. Its reverse-side diode is outside this view.
const orbisPins = {
  led: [-24.5,-24,15], com: [-7.5,-33,15], in: [11.5,-32,15],
  out: [27,-21,15], screen: [30,17.5,15]
};

const {cos,sin,PI,atan2,hypot} = Math;
const rad = PI/180, tau = 2*PI;
const plastic = '#eeeee9', ivory = '#fbfbf7', lip = '#d8d9d6', shadow = '#a3a6a9';
const insert = '#46494b', hollow = '#202326', ink = '#202932';
const steel = '#9da4a9', glint = '#eceff1', brass = '#baa065';
const polar = (radius,a,z) => [radius*cos(a),radius*sin(a),z];

// Each station has its own axes, with the entry mouths facing the opening.
function station(m,x,y,a) {
  const co = cos(a), si = sin(a);
  const at = (u,v) => [x+co*u-si*v,y+si*u+co*v];
  return { at, box:(u,v,z,w,h,d,c) => m.box(...at(u,v),z,w,h,d,c,a) };
}

function connector(m,key,legend,turn) {
  const [x,y,z] = orbisPins[key];
  const a = atan2(y,x) + PI/2;
  const {box,at} = station(m,x,y,a);
  box(0,0,2,13.6,13.3,1.25,lip);
  box(0,-.9,3,12,10.9,8.9,plastic);
  box(0,-.45,10.35,12.15,12.85,1.6,ivory);
  for (const side of [-1,1]) {
    // Recessed, paired conductor mouths and pressure pads.
    box(2.68*side,4.68,4.45,3.72,.65,5.92,hollow);
    box(2.68*side,5.1,8.9,3.18,.3,1.12,brass);
    box(2.68*side,5.3,4.05,3.72,1.4,.65,shadow);
    box(5.28*side,5.23,3.16,1.5,2.13,7.7,plastic);
    box(5.48*side,-.1,11.82,1.04,11.05,.66,ivory);
    box(5.48*side,-.1,12.45,.75,10.8,.12,plastic);
  }
  box(0,5.22,3.08,1.7,2.15,7.5,plastic);
  box(0,5.25,3.24,12,2.03,1,plastic);
  // Steel saddle over the captive nut and folded spring contact.
  box(0,0,11.98,9.8,6.05,.15,insert);
  box(0,-.1,12.2,8.96,5.47,.34,brass);
  box(0,-.1,12.55,8.65,5.31,.18,steel);
  box(0,3.38,12,6.7,3.1,.48,steel);
  box(0,4.7,11.85,6.94,.62,2.88,insert);
  box(0,4.62,12.72,6.68,.65,1.86,steel);
  box(0,4.52,14.6,6.68,.93,.21,glint);
  for(const side of [-1,1]) box(side*4.4,0,12.49,.38,5.4,.55,glint);
  m.cyl(x,y,12.73,4,.2,insert,4,24);
  m.cyl(x,y,12.93,3.92,.32,steel,3.72,24);
  m.screw(x,y,z,3.45,turn);
  // Raised lettering plinths sit just above the lip of each connector.
  if (key==='screen') {
    box(0,-7.8,2.13,7.9,5.9,9.8,plastic);
    m.text('4',...at(0,-7.98),12.03,4.35,ink,0,4.6);
  } else {
    const v = hypot(x,y)-42.43;
    box(0,v,8.75,15.1,5.35,3.7,ivory);
    m.text(legend,...at(0,v),12.59,4.05,ink,a,14.8);
  }
}

// Three vacant contact positions moulded into the lower half of the base.
function spare(m,a,n) {
  const [x,y] = polar(35.5,a);
  const {box,at} = station(m,x,y,a-PI/2);
  box(0,0,2.05,11.46,13.3,6.94,lip);
  m.ring(x,y,8.93,4.04,5.32,.85,plastic,0,tau,20);
  m.cyl(x,y,9,4.06,.05,insert,4.06,20);
  m.cyl(x,y,9.05,3.33,.06,hollow,3.33,18);
  for (const s of [-1,1]) box(4.14*s,0,9.1,1.31,3.73,.73,insert);
  box(0,-6.7,2.1,5.1,3.5,6.98,plastic);
  m.text(String(n),...at(0,-6.92),9.17,2.46,'#626870',a-PI/2);
}

// Cut two pairs of stepped fixing slots through the mounting plate. Slice
// the annulus into radial strips so the holes stay open when viewed obliquely.
function floor(m) {
  const slice = (a,b,r0,r1,R0,R1) => {
    const top = [polar(r0,a,2.16),polar(R0,a,2.16),polar(R1,b,2.16),polar(r1,b,2.16)];
    const low = top.map(([x,y])=>[x,y,.14]);
    m.quad(...top,plastic);
    m.quad(...low.slice().reverse(),lip);
    for (const i of [1,3]) {
      const j = (i+1)%4;
      m.quad(low[i],low[j],top[j],top[i],lip);
    }
  };
  // Each row stores angle and the two radial intervals cut out of the floor.
  const slots = [
    [-8,27,27,36,36],[-7,25.3,28.7,34.2,37.8],[-4,23.9,30.1,32.3,39.7],
    [0,23.5,30.5,31.9,40.1],[4,23.9,30.1,32.3,39.7],[7,24.8,29.2,32.7,37.7],
    [12,24.8,29.2,32,36.4],[14,25,29,32.8,35.2],[15,25.7,28.3,34,34],
    [16,27,27,34,34]
  ];
  for (const [offset,next] of [[-4*rad,PI],[PI,tau-4*rad]]) {
    for(let i=1;i<slots.length;i++) {
      const [a,A,B,C,D] = slots[i-1], [b,E,F,G,H] = slots[i];
      const u = offset+a*rad, v = offset+b*rad;
      slice(u,v,21.98,21.98,A,E);
      slice(u,v,B,F,C,G);
      slice(u,v,D,H,46.12,46.12);
    }
    m.ring(0,0,.14,23.65,46.12,2.02,plastic,offset+16*rad,next-8*rad,35);
    m.ring(0,0,.14,21.98,23.66,2.01,plastic,offset-12*rad,offset-8*rad,2);
    m.ring(0,0,.14,21.98,23.66,2.01,plastic,offset+16*rad,offset+20*rad,2);
    m.ring(0,0,2.14,21.95,23.14,1.83,lip,offset-12*rad,offset+20*rad,9);
    m.ring(0,0,2.14,23.65,24.6,1.47,plastic,offset+20*rad,next-12*rad,33);
    for(const a of [-11.5,19.5]) {
      const [x,y] = polar(27.1,offset+a*rad);
      m.box(x,y,2.14,9.7,1.2,1.87,plastic,offset+a*rad);
    }
  }
}

function orbis(m) {
  // Tapered outer skirt, two narrow tool lines and a stepped bayonet rim.
  m.lathe(0,0,[[45.74,0],[49.25,0],[49.85,.52],[50,1.05],[49.44,9.1],[49.27,9.66],
    [48.78,10.14],[48.3,10.28],[48.28,11.5],[47.95,11.78],[47.66,12.07]],plastic,80);
  m.ring(0,0,.12,45.73,48.12,10.99,lip,0,tau,80);
  m.ring(0,0,10.88,45.74,48.18,1.13,plastic,0,tau,80);
  m.ring(0,0,12.03,45.74,47.6,.38,lip,0,tau,80);
  m.ring(0,0,12.41,45.75,47.27,.91,ivory,0,tau,80);
  for(const [start,end] of [[-172,-152],[-145,-83],[-81,-26],[-16,22],[30,69],[78,100],[111,150],[159,181]]) {
    m.ring(0,0,13.29,45.9,47.04,2.66,plastic,start*rad,end*rad,Math.ceil((end-start)/5));
  }
  // LED alignment mark in the rim.
  m.box(0,-49.59,1.45,.92,.72,8.12,ivory);
  m.box(0,-48,10.24,.86,1.83,1.93,lip);
  floor(m);
  m.ring(0,0,2.13,39.52,46.06,7.08,plastic,-151*rad,-24*rad,29);
  m.ring(0,0,2.1,28.73,46.02,6.84,plastic,61*rad,165*rad,24);
  m.ring(0,0,2.08,25.98,29.04,6.72,lip,71*rad,115*rad,10);
  m.ring(0,0,2.05,39.2,46,6.91,plastic,18*rad,45*rad,7);
  for (const [k,label,turn] of [['led','LED−',.38],['com','COM−',1.14],['in','IN+',.72],['out','OUT+',-.17],['screen','4',-.62]]) {
    connector(m,k,label,turn);
  }
  spare(m,154*rad,1);
  spare(m,100*rad,2);
  spare(m,81*rad,3);
  // OD distinguishes the diode variant. The diode itself is on the back.
  m.text('OD',-25,28,9.09,3.25,'#737983',.72,6.8);
  for(const angle of [-158,-166,-17]) {
    const [x,y] = polar(44.15,angle*rad);
    m.cyl(x,y,2,2.18,10.4,lip,1.95,14);
    m.ring(x,y,12.4,1.16,2.04,1.4,plastic,0,tau,14);
    m.cyl(x,y,12.4,1.12,.12,shadow,1.12,12);
  }
  const latch = station(m,2.3,42.6,0);
  latch.box(0,0,8.96,6.1,4.1,.38,insert);
  latch.box(0,1.2,9.34,5.35,3.07,3.85,lip);
  latch.box(0,.36,13.2,5.73,3.69,1.09,plastic);
}

// SA5000-200 XPERT 8. Figure 1 of 39215-005, issue 3. The address tab
// extends above the circular shell, so the disk centre sits 8 mm below
// the centre of its complete outline.
const centre = 8;
const xp = {
  positiveIn: [17,40+centre,15], positiveOut:[31,30+centre,15],
  negativeIn: [-34,26+centre,15], negativeOut:[0,43+centre,15],
  screen: [-41,14+centre,15],
  rPlus: [-34,-26+centre,15], rPlus2: [-22,-37+centre,15],
  rMinus: [33,-27+centre,15], rMinus2:[40,-15+centre,15]
};

function fixingSlot(m,sign) {
  // Two stepped through slots. Relative to the address card they lie
  // horizontally across the midline of the circular shell.
  const a=sign>0?0:PI;
  for(const [z,d,r] of [[.18,2.22,2.6],[2.4,4.66,4.2]]) {
    m.ring(sign*25,centre,z,r,5.98,d,plastic,a+PI/2,a+1.5*PI,14);
    m.ring(sign*39,centre,z,r,5.98,d,plastic,a-PI/2,a+PI/2,14);
    for(const s of [-1,1]) {
      const h=6-r;
      m.box(sign*32,centre+s*(r+h/2),z,14,h,d,plastic);
      m.box(sign*39,centre+s*6.42,z,13.4,1.8,d,plastic);
    }
    m.box(sign*45,centre,z,3.5,12,d,plastic);
  }
}

function leafSpring(m,theta,direction) {
  const a=theta*rad;
  const point=(x,y,z)=>[x*cos(a)-direction*y*sin(a),centre+x*sin(a)+direction*y*cos(a),z];
  const path = [[-6.04,10.73],[-4.21,10.73],[-3.81,13.3],[-3.3,14.04],[-1.54,14.83],
    [.75,15.12],[2.6,14.77],[3.27,14.19],[3.94,12.62],[4.65,11.27]];
  for(let i=1;i<path.length;i++) {
    const [y,z]=path[i-1],[Y,Z]=path[i];
    for(const [r,R,c] of [[38.6,39.17,glint],[39.17,45.73,'#c4c9cc'],[45.73,46.1,glint]]) {
      const corners=[point(r,y,z),point(R,y,z),point(R,Y,Z),point(r,Y,Z)];
      if(direction<0)corners.reverse();
      m.quad(...corners,c);
    }
    for(const r of [38.6,46.1]) m.quad(point(r,y,z),point(r,Y,Z),point(r,Y,Z-.43),point(r,y,z-.43),insert);
  }
}

function contactStrip(m,keys,start,finish,stud) {
  const a=start*rad,b=finish*rad,n=Math.ceil((finish-start)/3);
  for(const [z,r,R,h,c] of [[7,37.72,46.59,2.57,lip],[9.58,38,46.31,.37,insert],
    [9.96,38.08,46.23,.97,steel],[10.94,38.18,46.13,.27,'#c4c7c4'],[11.23,38.14,38.6,.16,glint]]) {
    m.ring(0,centre,z,r,R,h,c,a,b,n);
  }
  if(stud!==undefined) {
    const [x,y]=polar(42.34,rad*stud);
    m.lathe(x,y+centre,[[2.71,11.23],[2.6,11.77],[2.02,12.25],[.81,12.49],[0,12.55]],steel,18);
  }
  keys.forEach((key,i)=>{
    const [x,y,z]=xp[key], angle=atan2(y-centre,x)+PI/2;
    m.box(x,y,11.2,7.83,7.92,.48,insert,angle);
    m.box(x,y,11.69,7.55,7.7,.68,steel,angle);
    m.box(x,y,12.38,7.32,7.53,.23,glint,angle);
    m.cyl(x,y,12.62,3.73,.31,insert,3.61,22);
    m.cyl(x,y,12.94,3.55,.62,steel,3.36,22);
    m.screw(x,y,z,3.21,angle+.48+i*.78);
  });
}

function addressCard(m) {
  // Eight intact pips as illustrated in Fig. 1. No address is assigned.
  m.box(0,-49.7,1.6,24.54,16.6,2.29,lip);
  m.box(0,-49.66,3.91,23.8,15.86,.51,plastic);
  m.box(0,-49.49,4.43,21.63,14.02,.18,ivory);
  m.box(0,-22.1,2.27,22,43.87,6.14,lip);
  m.box(0,-21.83,8.42,19.91,42.55,.37,shadow);
  m.box(0,-22.18,8.81,18.89,42.09,1.29,plastic);
  for(const side of [-1,1]) {
    m.box(10.37*side,-22.5,8.36,1.52,42.8,2.2,ivory);
    m.box(9.4*side,-36.24,9.04,1.33,8.29,1.4,lip);
  }
  m.box(0,-35.76,10.14,9.28,4.71,.24,insert);
  m.box(0,-35.75,10.4,7.51,3.49,1.36,lip);
  m.box(0,-35.74,11.78,7.4,3.39,.26,ivory);
  for(let i=0;i<8;i++) {
    const sign = i%2?1:-1;
    const x=2.74*sign,y=-28.8+i*3.46;
    m.cyl(x,y,10.11,2.36,.41,lip,2.24,16);
    m.lathe(x,y,[[2.16,10.52],[2.05,12.89],[1.83,13.28],[1.35,13.52],[0,13.58]],ivory,16);
    m.text(String(2**i),sign*6.92,y,10.18,1.76,'#788186',0,3.88);
  }
}

function xpert(m) {
  m.lathe(0,centre,[[46,0],[49.36,0],[49.97,.69],[50,1.24],[49.72,8.02],
    [49.42,8.52],[48.52,8.82],[47.91,8.91]],plastic,80);
  for(const [a,b] of [[-174,-6],[6,174]]) m.ring(0,centre,.15,32.17,46.63,6.94,plastic,a*rad,b*rad,40);
  fixingSlot(m,1);
  fixingSlot(m,-1);
  m.ring(0,centre,.09,46.41,47.96,12.26,lip,0,tau,80);
  m.ring(0,centre,12.38,46.54,48.3,.73,plastic,0,tau,80);
  for(const [start,end] of [[-178,-147],[-142,-111],[-106,-76],[-68,-51],[-32,15],
    [21,42],[57,90],[93,115],[135,178]]) {
    const n=Math.ceil((end-start)/5);
    m.ring(0,centre,12.99,46.44,48.15,3.03,plastic,start*rad,end*rad,n);
    m.ring(0,centre,16.02,46.59,47.93,.39,ivory,start*rad,end*rad,n);
  }
  for(const [start,end] of [[-52,-32],[42,57],[115,135]]) {
    m.ring(0,centre,8.83,47.52,48.16,.18,insert,start*rad,end*rad,7);
    m.ring(0,centre,12.34,47.58,48.05,1.19,shadow,start*rad,end*rad,7);
  }
  addressCard(m);
  contactStrip(m,['negativeIn'],129,149);
  contactStrip(m,['screen'],154,168);
  contactStrip(m,['negativeOut'],84,94.8);
  contactStrip(m,['positiveIn','positiveOut'],37,74.7,56);
  contactStrip(m,['rPlus','rPlus2'],-149,-114,-131.5);
  contactStrip(m,['rMinus','rMinus2'],-46.7,-13,-30);
  for(const [a,s] of [[122,-1],[103,1],[30,-1],[-108,1],[-53,-1]])leafSpring(m,a,s);
  for(const a of [-150,-111,-48,-12,36,79,151.5,170]) {
    const [x,y]=polar(41.94,a*rad);
    m.box(x,centre+y,7.06,9.4,1.21,6.14,ivory,a*rad);
  }
  m.ring(41.4,centre+9,7.1,1.65,3.31,.67,lip,0,tau,16);
  m.cyl(41.4,centre+9,7.11,1.64,.06,insert,1.64,16);
  for(const [label,a,turn,w] of [['L1 IN',141,51,14.5],['L1 OUT',90,0,17.8],['L2',56,-34,7.9],
    ['R+',-132,-42,8.2],['R−',-31,59,8.2]]) {
    const [x,y]=polar(34.04,a*rad);
    m.box(x,centre+y,6.93,w+.87,5.68,2.42,plastic,turn*rad);
    m.box(x,centre+y,9.36,w+.73,5.48,.26,ivory,turn*rad);
    m.text(label,x,centre+y,9.69,4.03,ink,turn*rad,w);
  }
  // Functional earth symbol beside the single screen screw.
  const [x,y] = polar(34.3,161*rad);
  m.box(x,y+centre,7,6.92,6.31,2.45,plastic);
  m.box(x,y+centre-1.16,9.47,.51,2.53,.09,ink);
  for(let i=0;i<3;i++)m.box(x,y+centre+i*.97,9.48,5.68-1.51*i,.48,.08,ink);
}

// MiniDisc 53832-070 / 072 open terminal plate, from Apollo 39214-101
// issue 5A. The drawing supplies proportions, not measured diameters.
// The removable outer cover is left off for access. No value or colour
// code is inferred for the component drawn between A and B.
const mini = {A:[15.24,17.51,10.2],B:[-9.68,13.59,10.2],C:[9.68,-13.39,10.2]};

// Each row specifies a scan line and the left and right edges of a hole.
// The opposed keyholes and cable openings go all the way through the plate.
const upperOpening = [
  [-36.5,-1,-1],[-36.15,-5.5,4.6],[-34.9,-11.4,10.1],[-33,-16.5,14.6],
  [-31,-20.4,16.1],[-29,-21.1,15.9],[-26.4,-20.1,13.9],[-24,-19.3,11.9],
  [-22,-19.54,10.2],[-20,-19.17,8.5],[-17,-16.3,6],[-12,-11.3,1.9],
  [-8,-7.24,-1.61],[-7,-5.67,-3.14],[-6.82,-4.6,-4.6]
];
const lowerOpening = [
  [21.5,0,0],[21.56,-8.8,9.7],[22.25,-10.34,11.51],[26.5,-14.21,16.7],
  [28.85,-15.33,18.25],[30.1,-15.14,18.04],[31.6,-14.47,16.93],
  [33.1,-11.87,14.02],[34.58,-8.31,10.94],[35.63,-5.32,7.26],
  [36.42,-1.12,3.96],[36.56,1.21,1.21]
];
const holeOne = [[-11.4,-32.9,-32.9],[-10.8,-35.51,-30.3],[-9.1,-37.08,-28.75],
  [-6.5,-37.9,-27.8],[-4,-37.05,-28.51],[-2.31,-35.44,-30.59],[2.19,-35.82,-31.21],
  [3.62,-35.31,-31.94],[4.48,-33.74,-33.74]];
const holeTwo = [[.73,-28.86,-28.86],[1.12,-30.67,-27.4],[2.69,-31.2,-26.41],
  [6.7,-29.68,-25.14],[7.69,-30.12,-23.58],[9.73,-30.41,-21.16],
  [12.15,-30.14,-20.39],[14.81,-28.98,-20.96],[16.52,-27.05,-22.71],[17.03,-25.37,-25.37]];
const invert = shape=>shape.map(([y,l,r])=>[-y,-r,-l]).reverse();
const windows = [upperOpening,lowerOpening,holeOne,holeTwo,invert(holeOne),invert(holeTwo)];
const levels = [...new Set([...windows.flatMap(p=>p.map(row=>row[0])),
  ...Array.from({length:37},(_,i)=>39.64*sin((i*5-90)*rad))])].sort((a,b)=>a-b);

function discFloor(m) {
  const xEdge = y=>Math.sqrt(Math.max(0,39.67**2-y*y));
  for(let k=1;k<levels.length;k++) {
    const y=levels[k-1],Y=levels[k];
    let x=-xEdge(y),X=-xEdge(Y);
    const cuts=[];
    for(const hole of windows) {
      const idx=hole.findIndex(row=>row[0]>=Y);
      if(idx<1||y<hole[idx-1][0])continue;
      const [y0,l,r]=hole[idx-1],[y1,L,R]=hole[idx];
      const edge=(v,p,q)=>p+(q-p)*(v-y0)/(y1-y0);
      cuts.push([edge(y,l,L),edge(y,r,R),edge(Y,l,L),edge(Y,r,R)]);
    }
    cuts.sort((a,b)=>a[0]-b[0]);
    cuts.push([xEdge(y),0,xEdge(Y),0]);
    for(const [u,v,U,V] of cuts) {
      const top=[[x,y,2.48],[u,y,2.48],[U,Y,2.48],[X,Y,2.48]];
      const bottom=top.map(([x,y])=>[x,y,.33]);
      m.quad(...top,plastic);
      m.quad(...bottom.slice().reverse(),lip);
      for(const a of [1,3]) {
        const b=(a+1)%4;
        m.quad(bottom[a],bottom[b],top[b],top[a],lip);
      }
      x=v;X=V;
    }
  }
}

function miniStrip(m,key,tab,label) {
  const [x,y,z] = mini[key], [X,Y] = tab;
  const a=atan2(Y-y,X-x),l=hypot(X-x,Y-y);
  const p=station(m,(x+X)/2,(y+Y)/2,a);
  p.box(0,0,2.49,l+9.4,9.87,1.4,lip);
  p.box(0,0,3.93,l+8.71,9.02,.43,insert);
  p.box(0,0,4.37,l+8.53,8.96,.81,'#c2ab76');
  p.box(0,0,5.19,l+8.3,8.61,.24,'#e0c68f');
  for(const side of [-1,1])p.box(0,side*4.27,5.21,l+7.88,.18,.32,'#fff3ca');
  m.ring(X,Y,5.44,2.31,3.38,.46,brass,0,tau,20);
  m.cyl(X,Y,5.46,2.13,.27,steel,2.13,20);
  m.cyl(X,Y,5.74,1.28,.08,insert,1.28,16);
  p.box(-l/2,0,5.43,8.58,8.74,.57,insert);
  p.box(-l/2,0,6.02,8.37,8.51,.77,steel);
  p.box(-l/2,0,6.8,8.13,8.38,.28,glint);
  m.cyl(x,y,7.09,4.01,.8,insert,3.89,22);
  m.cyl(x,y,7.9,3.84,.81,steel,3.71,22);
  m.screw(x,y,z,3.46,.19);
  m.text(key,...label,2.65,5.13,ink,0,5.7);
}

function miniDisc(m) {
  m.lathe(0,0,[[39.16,.15],[41.34,.15],[42.16,.49],[42.5,1.28],[42.42,6.58],
    [42.12,6.95],[41.71,7.07],[40.81,7.07],[40.46,6.72],[40.41,2.53],
    [39.17,2.52],[39.16,.15]],plastic,72);
  discFloor(m);
  for(let i=0;i<4;i++) {
    const a=i*PI/2;
    for (const side of [-1,1]) {
      const [x,y]=polar(41.4,a+side*.087);
      m.box(x,y,6.98,2.31,1.65,.69,lip,a);
      m.box(x,y,7.67,1.77,1,.15,shadow,a);
    }
    const [x,y]=polar(33.69,a+PI/4);
    m.ring(x,y,2.45,1.73,2.64,1.26,lip,0,tau,16);
    m.cyl(x,y,2.48,1.74,.17,shadow,1.74,16);
  }
  miniStrip(m,'A',[23.06,11.54],[31.4,15.65]);
  miniStrip(m,'B',[-15.61,5.5],[-15.52,19.74]);
  miniStrip(m,'C',[15.65,-5.41],[14.78,-20.15]);
  // LED lead frame and the series component between the two positive taps.
  m.tube([[-9.68,13.59,5.75],[-9.14,12.05,5.65],[-8.72,8.15,5.36],
    [-1.56,1.49,5.32]],.4,steel,8);
  m.tube([[1.52,-1.47,5.32],[8.87,-8.51,5.36],[9.68,-13.39,5.75]],.4,steel,8);
  m.tube([[-9.68,13.59,5.71],[-6.6,16.34,5.78],[-5.4,16.93,5.78],[15.24,17.51,5.77]],.39,steel,8);
  m.tube([[-1.45,17.02,5.78],[5.02,17.2,5.78]],1.18,'#cdb186',12);
  for(const [x,y] of [[-1.42,17.02],[4.72,17.2]])m.tube([[x,y,5.78],[x+.32,y,5.78]],1.25,steel,12);
  m.cyl(0,0,2.5,4.95,2.62,lip,4.72,30);
  m.ring(0,0,5.13,3.28,4.6,1.23,ivory,0,tau,30);
  m.cyl(0,0,5.18,3.3,1.36,insert,3.3,28);
  m.lathe(0,0,[[2.91,6.57],[2.82,8.7],[2.53,9.68],[2.13,10.21],[1.45,10.72],[.67,10.98],[0,11.03]],'#7d3e3b',24);
  m.cyl(-.94,-.73,10.74,.59,.2,'#f5cfc0',.43,12);
}

// The Orbis remote-LED symbol is illustrated here by the MiniDisc example.
// Its own range table explicitly lists Orbis with A positive and C negative.
// B is visible but is not part of that activity.
const timesaver = pins=>({name:'Orbis TimeSaver',build:orbis,width:100,height:100,pins});
const indicator = (name,pins)=>({name,build:miniDisc,width:85,height:85,pins});
const base8 = (name,pins)=>({name,build:xpert,width:100,height:116,pins});

export default {
  'apollo-1288f40f26a2-p2-xpert8-base-loop': [
    base8('XPERT 8 base 1',[xp.negativeOut,xp.positiveOut]),
    base8('XPERT 8 base 2',[xp.negativeIn,xp.positiveIn])
  ],
  'apollo-9739bb7328db-p2-orbis-base-led': [
    timesaver([orbisPins.in,orbisPins.led]),
    indicator('MiniDisc · A / C',[mini.A,mini.C])
  ],
  'apollo-9739bb7328db-p1-orbis-base-terminals': [
    timesaver([orbisPins.screen,orbisPins.out,orbisPins.in,orbisPins.com,orbisPins.led])
  ],
  'apollo-ae612a27ea60-p1-minidisc-terminals': [
    indicator('MiniDisc',[mini.A,mini.B,mini.C])
  ]
};
