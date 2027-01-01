// Apollo XPERT 8 SA5000-200APO and XP95 optical 55000-600APO.
// Compatible devices and orientation per 39215-005 issue 3 pp. 1–2.
// PP2513 issue 5, Fig. 1 shows separate L1 IN and L1 OUT. The two
// L2 screws share a strip, as do each pair of R+ and R− screws.
// Fig. 2 is a different arrangement with both negatives on L1 OUT.
// The XP95 head itself has no isolator. The depicted polarity follows
// the base diagram. There is no electronic isolation or loop simulation
// in this geometry. Screen denotes the single functional-earth terminal.
//
// The origin is the round shell centre. All coordinates in mm. The
// write-on tag reaches y = −66. Contours, contacts and screw positions
// are proportioned from the drawings and photographs for visual practice.
export const loopPins = {
  in:     [ 17, 40,15], out:    [ 31, 30,15], // L2, positive
  com:    [-34, 26,15], com2:   [  0, 43,15], // L1 IN, L1 OUT, negative
  screen: [-41, 14,15],
  rPlus:  [-34,-26,15], rPlus2: [-22,-37,15],
  rMinus: [ 33,-27,15], rMinus2:[ 40,-15,15]
};

const {cos,sin,PI,atan2} = Math;
const rad = PI/180, tau = 2*PI;
const plastic = '#eeeee9', ivory = '#fbfbf7', lip = '#d8d9d6', shadow = '#a3a6a9';
const insert = '#46494b', ink = '#202932', steel = '#9da4a9', glint = '#eceff1';
const polar = (radius,a,z) => [radius*cos(a),radius*sin(a),z];

function fixingSlot(m,sign) {
  // Two stepped through slots. Relative to the address card they lie
  // horizontally across the midline of the circular shell.
  const a=sign>0?0:PI;
  for(const [z,d,r] of [[.18,2.22,2.6],[2.4,4.66,4.2]]) {
    m.ring(sign*25,0,z,r,5.98,d,plastic,a+PI/2,a+1.5*PI,14);
    m.ring(sign*39,0,z,r,5.98,d,plastic,a-PI/2,a+PI/2,14);
    for(const s of [-1,1]) {
      const h=6-r;
      m.box(sign*32,s*(r+h/2),z,14,h,d,plastic);
      m.box(sign*39,s*6.42,z,13.4,1.8,d,plastic);
    }
    m.box(sign*45,0,z,3.5,12,d,plastic);
  }
}

function leafSpring(m,theta,direction) {
  const a=theta*rad;
  const point=(x,y,z)=>[x*cos(a)-direction*y*sin(a),x*sin(a)+direction*y*cos(a),z];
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
    m.ring(0,0,z,r,R,h,c,a,b,n);
  }
  if(stud!==undefined) {
    const [x,y]=polar(42.34,rad*stud);
    m.lathe(x,y,[[2.71,11.23],[2.6,11.77],[2.02,12.25],[.81,12.49],[0,12.55]],steel,18);
  }
  keys.forEach((key,i)=>{
    const [x,y,z]=loopPins[key], angle=atan2(y,x)+PI/2;
    m.box(x,y,11.2,7.83,7.92,.48,insert,angle);
    m.box(x,y,11.69,7.55,7.7,.68,steel,angle);
    m.box(x,y,12.38,7.32,7.53,.23,glint,angle);
    m.cyl(x,y,12.62,3.73,.31,insert,3.61,22);
    m.cyl(x,y,12.94,3.55,.62,steel,3.36,22);
    m.screw(x,y,z,3.21,angle+.48+i*.78);
  });
}

function addressCard(m,address) {
  // A blank card by default. An optional fixture address can be shown on
  // the exposed tab and on the two staggered rows in 39215-005, page 2.
  const number=Number.isInteger(address)&&address>=1&&address<=126?address:0;
  const tab=(w,d,z,h,c)=>{
    const y=-57.7, r=.92;
    m.box(0,y,z,w-2*r,d,h,c);
    for(const s of [-1,1]) {
      m.box(s*(w-r)/2,y,z,r,d-2*r,h,c);
      for(const t of [-1,1])m.cyl(s*(w/2-r),y+t*(d/2-r),z,r,h,c,r,10);
    }
  };
  tab(24.54,16.6,4.62,2.3,lip);
  tab(23.85,15.84,6.93,.52,ivory);
  m.box(0,-57.65,7.46,21.64,13.89,.14,lip);
  m.box(0,-57.65,7.6,20.72,12.94,.15,plastic);
  if(number)m.text(String(number),0,-59.58,7.83,6.46,ink,0,17);
  m.box(0,-30.1,2.27,22,43.87,6.14,lip);
  m.box(0,-29.83,8.42,19.91,42.55,.37,shadow);
  m.box(0,-30.18,8.81,18.89,42.09,1.29,plastic);
  for(const side of [-1,1]) {
    m.box(10.37*side,-30.5,8.36,1.52,42.8,2.2,ivory);
    m.box(9.4*side,-44.24,9.04,1.33,8.29,1.4,lip);
  }
  m.box(0,-43.76,10.14,9.28,4.71,.24,insert);
  m.box(0,-43.75,10.4,7.51,3.49,1.36,lip);
  m.box(0,-43.74,11.78,7.4,3.39,.26,ivory);
  for(let i=0;i<8;i++) {
    const sign=i%2?1:-1, x=2.74*sign, y=-36.8+i*3.46;
    m.cyl(x,y,10.11,2.36,.41,lip,2.24,16);
    if(number & (1<<i))m.cyl(x,y,10.52,1.85,.04,insert,1.85,16);
    else m.lathe(x,y,[[2.16,10.52],[2.05,12.89],[1.83,13.28],[1.35,13.52],[0,13.58]],ivory,16);
    m.text(String(2**i),sign*6.78,y+(i===0?1.72:0),10.2,1.76,'#69747a',0,3.88);
  }
}

export function base(m,address=0) {
  m.lathe(0,0,[[46,0],[49.36,0],[49.97,.69],[50,1.24],[49.72,8.02],
    [49.42,8.52],[48.52,8.82],[47.91,8.91]],plastic,80);
  for(const [a,b] of [[-174,-6],[6,174]]) m.ring(0,0,.15,32.17,46.63,6.94,plastic,a*rad,b*rad,40);
  fixingSlot(m,1);
  fixingSlot(m,-1);
  m.ring(0,0,.09,46.41,47.96,12.26,lip,0,tau,80);
  m.ring(0,0,12.38,46.54,48.3,.73,plastic,0,tau,80);
  for(const [start,end] of [[-178,-147],[-142,-111],[-106,-76],[-68,-51],[-32,15],
    [21,42],[57,90],[93,115],[135,178]]) {
    const n=Math.ceil((end-start)/5);
    m.ring(0,0,12.99,46.44,48.15,2.92,plastic,start*rad,end*rad,n);
    m.ring(0,0,15.91,46.59,47.93,.39,ivory,start*rad,end*rad,n);
  }
  // The rim is lower at the terminals so the screw heads remain visible.
  for(const [start,end] of [[-68,-52],[22,36],[99,114]]) {
    m.ring(0,0,16.29,46.59,47.93,3.42,plastic,start*rad,end*rad,6);
    m.ring(0,0,19.71,46.67,47.82,.29,ivory,start*rad,end*rad,6);
  }
  for(const [start,end] of [[-52,-32],[42,57],[115,135]]) {
    m.ring(0,0,8.83,47.52,48.16,.18,insert,start*rad,end*rad,7);
    m.ring(0,0,12.34,47.58,48.05,1.19,shadow,start*rad,end*rad,7);
  }
  addressCard(m,address);
  contactStrip(m,['com'],129,149);
  contactStrip(m,['screen'],154,168);
  contactStrip(m,['com2'],84,94.8);
  contactStrip(m,['in','out'],37,74.7,56);
  contactStrip(m,['rPlus','rPlus2'],-149,-114,-131.5);
  contactStrip(m,['rMinus','rMinus2'],-46.7,-13,-30);
  for(const [a,s] of [[122,-1],[103,1],[30,-1],[-108,1],[-53,-1]])leafSpring(m,a,s);
  for(const a of [-150,-111,-48,-12,36,79,151.5,170]) {
    const [x,y]=polar(41.94,a*rad);
    m.box(x,y,7.06,9.4,1.21,6.14,ivory,a*rad);
  }
  m.ring(41.4,9,7.1,1.65,3.31,.67,lip,0,tau,16);
  m.cyl(41.4,9,7.11,1.64,.06,insert,1.64,16);
  for(const [label,a,turn,w] of [['L1 IN',141,51,14.5],['L1 OUT',90,0,17.8],['L2',56,-34,7.9],
    ['R+',-132,-42,8.2],['R−',-31,59,8.2]]) {
    const [x,y]=polar(34.04,a*rad);
    m.box(x,y,6.93,w+.87,5.68,2.42,plastic,turn*rad);
    m.box(x,y,9.36,w+.73,5.48,.26,ivory,turn*rad);
    m.text(label,x,y,9.69,4.03,ink,turn*rad,w);
  }
  // Functional earth symbol beside the single screen screw.
  const [x,y] = polar(34.3,161*rad);
  m.box(x,y,7,6.92,6.31,2.45,plastic);
  m.box(x,y-1.16,9.47,.51,2.53,.09,ink);
  for(let i=0;i<3;i++)m.box(x,y+i*.97,9.48,5.68-1.51*i,.48,.08,ink);
}

// PP2610 issue 1. The XP95 optical has a black ring on the flat crown,
// a clear/red light pipe opposite the address flag and eight flared fins.
// The twin dark reveals under each fin suggest the recessed insect gauze.
function louvre(m,a) {
  const co=cos(a),si=sin(a);
  const at=(r,w,z)=>[co*r-si*w,si*r+co*w,z];
  const rows=[[27.06,46.98,5.91],[28.1,45.8,6.02],[29.4,43.69,6.11],
    [32.84,33.54,6.52],[33.68,32.11,6.67],[34.88,31.35,6.79],[36.64,30.46,6.9]];
  let prev;
  for(const [r,z,width] of rows) {
    const edge=width-.29;
    const pts=[[-width,z-.76],[-edge,z-.19],[-edge+.38,z],[0,z+.42],
      [edge-.38,z],[edge,z-.19],[width,z-.76]].map(([w,h])=>at(r,w,h));
    if(prev) {
      for(let i=1;i<pts.length;i++)m.quad(prev[i-1],pts[i-1],pts[i],prev[i],plastic);
      for(const j of [0,6]) {
        const fold=p=>[p[0]-.97*co,p[1]-.97*si,p[2]-.75];
        const bottom=p=>[p[0]-.49*co,p[1]-.49*si,30.7];
        m.quad(prev[j],pts[j],fold(pts[j]),fold(prev[j]),lip);
        m.quad(fold(prev[j]),fold(pts[j]),bottom(pts[j]),bottom(prev[j]),'#171a1d');
      }
    }
    prev=pts;
  }
}

function lens(m,active) {
  const y=36.1;
  m.lathe(0,y,[[4.12,29.22],[3.75,30.94],[3.41,31.54],[3.22,31.68],[2.91,31.68]],plastic,24);
  m.cyl(0,y,31.53,3.12,.19,insert,2.97,24);
  m.lathe(0,y,[[2.8,31.71],[2.78,32.06],[2.53,32.15],[2.4,33.26],
    [2.1,33.93],[1.48,34.41],[.72,34.61],[0,34.68]],active?'#fa2718':'#878f92',24);
  m.cyl(-.51,y-.42,34.25,1.35,.34,active?'#ffa567':'#c6cdd0',1.04,16);
  m.cyl(-.82,y-.56,34.58,.6,.14,active?'#fff2bc':'#f4f5f7',.42,12);
}

export function head(m,active=false) {
  // The skirt fits over the tall base rim. The 42 mm head overlaps the
  // base, giving an installed visual envelope of approximately 51 mm.
  m.lathe(0,0,[[0,20.07],[48.43,20.07],[48.43,9.02],[49.59,9.02],[49.81,9.42]],shadow,80);
  m.lathe(0,0,[[49.81,9.42],[50,9.97],[49.64,24.29],[49.5,24.98],[49.14,25.51],
    [48.5,25.96],[38.37,29.72],[35.24,30.99],[33.48,31.44],[31.19,31.55],
    [29.88,31.92],[28.98,32.6],[28.52,33.91],[28.38,43.55],[28.95,46.72],
    [28.53,47.64],[27.74,48.59],[26.72,49.33],[25.55,49.96],[24.15,50.5],
    [22.62,50.82],[20.91,50.97]],plastic,88);
  m.lathe(0,0,[[20.91,50.97],[20.11,50.97],[20.11,50.86]],'#222426',80);
  m.lathe(0,0,[[20.11,50.86],[0,50.86]],'#efefec',80);
  for(let i=0;i<8;i++)louvre(m,(i+.5)*PI/4);
  const x=41.4,y=9;
  m.cyl(x,y,27.08,1.65,1.23,lip,1.44,18);
  m.cyl(x,y,28.31,1.14,.08,insert,.98,14);
  m.cyl(x,y,28.39,.79,.04,'#15191d',.79,14);
  for(const [text,theta] of [['DO',180],['NOT',225],['PAINT',270]]) {
    for(let i=0;i<text.length;i++) {
      const a=theta*rad+((text.length-1)/2-i)*.059;
      m.text(text[i],...polar(35.42,a,31.42),2.72,'#aab0b0',a-PI/2,2.1,false);
    }
  }
  lens(m,active);
}
