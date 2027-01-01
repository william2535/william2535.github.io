// Apollo 45681-201APO. Orientation follows the wiring sheet 39117-266,
// issue 2. Each pair of screws is on a single continuous metal strip.
// These positions are the tops of the actual screw meshes, in millimetres.
export const seriesPins = {
  in:[-31,-28,15], in2:[-20,-36.5,15],
  out:[-34,24,15], out2:[-40,11,15],
  com:[10.5,40.5,15], com2:[24,34,15],
  led:[34.5,-23,15], led2:[40,-10.5,15],
  screen:[-8,41,15]
};

const {PI,sin,cos,atan2} = Math;
const deg = PI/180, tau = PI*2;
const body = '#efefeb', bright = '#fcfcf8', edge = '#dbdcd8', inset = '#babdbb';
const ink = '#202831', black = '#111419', grey = '#4f575c';
const nickel = '#a7adb0', zinc = '#c3c6c4', highlight = '#edeeeb', lip = '#777d81';
const xy = (r,a) => [r*cos(a),r*sin(a)];
const point = (r,a,z) => [...xy(r,a),z];

// Through slots on either side of the throat, with an inner return and
// a wider counterbore for the heads of the mounting screws.
function slot(m,side) {
  const a = side<0 ? PI : 0;
  for (const [z,h,r] of [[.15,3.04,2.49],[3.2,5.46,4.24]]) {
    m.ring(25.6*side,0,z,r,6.16,h,body,a+PI/2,a+PI*1.5,14);
    m.ring(36.25*side,0,z,r,6.16,h,body,a-PI/2,a+PI/2,14);
    for(const sign of [-1,1]) {
      m.box(30.925*side,(6.16+r)*sign/2,z,10.65,6.16-r,h,body);
      m.box(38.75*side,(6.16+r)*sign/2,z,5.07,6.16-r,h,body);
    }
    m.box(43*side,0,z,5.02,12.32,h,body);
  }
  m.ring(0,0,.15,41.92,46.14,8.46,body,a-11*deg,a+11*deg,9);
  for(const sign of [-1,1]) {
    m.box(37.8*side,sign*6.67,1.2,11.31,1.29,7.4,body);
  }
  m.ring(36.25*side,0,3.17,2.98,4.21,.18,inset,a-PI/2,a+PI/2,12);
  // Countersunk mounting screws seat inside the long adjustment slots.
  const x=30.7*side;
  m.cyl(x,0,3.22,3.98,.59,'#5d6366',3.85,24);
  m.cyl(x,0,3.81,3.83,1.22,nickel,3.69,24);
  m.screw(x,0,6.68,3.54,.63*side);
  m.ring(x,0,6.68,2.61,2.92,.05,highlight,3.24,5.64,12);
}

// Folded spring sliding contact, shown next to its screw bank. The broad
// face of each spring bends over a narrow return with two polished edges.
function spring(m,angle,sign) {
  const a=angle*deg, q=sign;
  const at=(x,r,z)=>[r*cos(a)-x*q*sin(a),r*sin(a)+x*q*cos(a),z];
  const arc = [[-6,10.22],[-3.9,10.22],[-3.5,13.46],[-2.85,14.49],
    [-1.5,15.18],[.2,15.53],[1.95,15.26],[3.15,14.62],[3.47,13.78],[3.62,11.56]];
  const strip=(i,r,R,c,h=0)=>{
    const [x,z]=arc[i-1],[X,Z]=arc[i];
    const pts = [at(x,r,z+h),at(x,R,z+h),at(X,R,Z+h),at(X,r,Z+h)];
    if(q<0)pts.reverse();
    m.quad(...pts,c);
  };
  for(let i=1;i<arc.length;i++) {
    strip(i,37.63,45.05,zinc);
    strip(i,37.55,37.95,highlight,.09);
    strip(i,44.75,45.18,highlight,.09);
    const [x,z]=arc[i-1],[X,Z]=arc[i];
    for(const r of [37.61,45.09])m.quad(at(x,r,z),at(X,r,Z),at(X,r,Z-.58),at(x,r,z-.58),lip);
  }
}

// Rolled lip, dished washer and combination drive. Keep the screw at
// the height shared by the driver, conductor entry and touch targets.
function clampScrew(m,x,y,z,slot){
  m.lathe(x,y,[[3.98,12.42],[3.72,12.85],[3.63,13.06],[2.75,13.07]],'#697680',24);
  m.lathe(x,y,[[3.63,13.07],[3.57,13.4],[2.52,13.4]],highlight,24);
  m.lathe(x,y,[[3.33,13.37],[3.34,14.25],[3.24,14.47],[2.72,z],[0,z]],'#bfc8cd',28);
  m.ring(x,y,z,2.55,2.73,.045,bright,3.4,5.8,12);
  m.ring(x,y,z,2.58,2.73,.045,lip,.2,2.35,12);
  for(const [angle,len] of [[slot,5.55],[slot+PI/2,3.83]]){
    m.box(x,y,z+.05,len,1.02,.05,'#7b868b',angle);
    m.box(x,y,z+.10,len-.18,.72,.045,'#20282e',angle);
    m.box(x-sin(angle)*.53,y+cos(angle)*.53,z+.1,len-.26,.14,.05,bright,angle);
  }
  m.cyl(x,y,z+.15,.68,.04,'#12191f',.57,10);
}

// Four contact banks and the separate single-screw earth strap. Angles
// below are unwrapped so the sheet-metal arcs cannot cross the zero seam.
function strip(m,keys,start,end,rivet,tab,sign) {
  const a=start*deg,b=end*deg;
  const n=Math.max(8,Math.ceil((end-start)/3));
  m.ring(0,0,8.54,36.99,46.13,1.49,edge,a-.021,b+.021,n);
  m.ring(0,0,10.03,37.18,45.95,.29,grey,a,b,n);
  m.ring(0,0,10.32,37.33,45.83,.63,nickel,a,b,n);
  m.ring(0,0,10.95,37.43,45.74,.24,zinc,a,b,n);
  m.ring(0,0,11.2,37.36,37.77,.13,highlight,a,b,n);
  const [X,Y]=xy(41.45,rivet*deg);
  m.lathe(X,Y,[[2.77,11.22],[2.48,11.67],[1.7,12.14],[.72,12.34],[0,12.38]],nickel,18);
  m.ring(X,Y,12.01,.7,1.69,.17,highlight,3.46,5.2,8);
  m.cyl(X,Y,12.36,.62,.09,lip,.45,10);
  for(const [i,key] of keys.entries()) {
    const [x,y,z]=seriesPins[key], angle=atan2(y,x)+PI/2;
    m.box(x,y,11.19,8.13,8.08,.4,'#424e56',angle);
    m.box(x,y,11.59,7.84,7.86,.6,nickel,angle);
    m.box(x,y,12.19,7.62,7.63,.22,'#d9dfe0',angle);
    for(const sign of [-1,1]){
      const d=3.62*sign;
      m.box(x-sin(angle)*d,y+cos(angle)*d,12.4,7.6,.32,.08,sign>0?lip:bright,angle);
    }
    clampScrew(m,x,y,z,angle+.48+i*.67);
  }
  if(tab!=null) spring(m,tab,sign);
}

function diode(m) {
  // The band is on the L1 OUT side. Both leads tuck under the appropriate
  // square pressure plates. They remain visible through the open centre.
  const lead = '#9ca3a7', axis=-14.6;
  m.tube([[-30.5,-27.8,11.67],[-27.33,-24.2,11.73],[-15.64,-14.22,12.59],
    [-14.86,-13.53,12.65],[axis,-12.68,12.68],[axis,3.41,12.68],
    [-14.93,4.13,12.67],[-15.89,4.77,12.65],[-35.34,9.74,11.78],[-40,11,11.65]],.32,lead,8);
  const band=(a,b,r,col)=>m.tube([[axis,a,12.68],[axis,b,12.68]],r,col,16);
  band(-8.24,-1.54,1.27,'#181b20');
  band(-8.14,-1.64,1.4,'#252932');
  band(-3.19,-2.25,1.43,'#ced3d4');
  band(-8.36,-8.23,.84,grey);
  band(-1.55,-1.44,.84,grey);
  m.tube([[axis-.6,-7.89,13.89],[axis-.6,-3.28,13.89]],.086,lip,6);
}

function legends(m) {
  // The narrow white shoulder carries the legends just inside the steel.
  for(const [s,r,theta,tilt,w,h] of [
    ['L1 IN',33.1,-125,-35,14.75,4.04],['L1 OUT',33.08,147,57,17.6,4.04],
    ['L2',33.82,65,-25,7.7,4.28],['−R',33.36,-26,64,8.25,4.02],
    ['EARTH',33.4,104,14,14.05,3.47]
  ]) {
    const [x,y] = xy(r,theta*deg), a=tilt*deg;
    m.box(x,y,7.24,w+.66,5.5,2.33,body,a);
    m.box(x,y,9.54,w+.56,5.16,.27,bright,a);
    m.text(s,x,y,9.89,h,ink,a,w);
  }
}

export function base(m) {
  // Lightly drafted skirt, intermediate shadow gap, and indexed bayonet collar.
  m.lathe(0,0,[[45.58,.07],[49.44,.07],[49.91,.41],[50,.82],[49.92,7.42],
    [49.77,7.85],[49.29,8.12],[47.83,8.18],[47.7,8.31]],body,80);
  m.ring(0,0,.06,45.66,46.23,12.16,edge,0,tau,80);
  for(const a of [0,PI])m.ring(0,0,.14,31.65,46.14,8.51,body,a+10.3*deg,a+169.7*deg,35);
  for(const a of [0,PI]){
    m.lathe(0,0,[[31.69,8.61],[31.27,8.12],[31.27,1.1]],'#c3c8c9',36,a+11*deg,a+169*deg);
    m.ring(0,0,8.65,31.66,32.12,.12,bright,a+11*deg,a+169*deg,36);
  }
  for(const sign of [1,-1])slot(m,sign);
  for(const [start,end] of [[-177,-153],[-131,-83],[-81,-62],[-41,-3],[4,34],
      [53,80],[82,105],[127,171]]) {
    const segs=Math.ceil((end-start)/5);
    m.ring(0,0,8.13,46,47.67,6.21,body,start*deg,end*deg,segs);
    m.ring(0,0,14.31,45.88,47.58,1.22,bright,start*deg,end*deg,segs);
  }
  for (const [start,end] of [[-153,-131],[-62,-41],[34,53],[105,127]]) {
    m.ring(0,0,8.18,46.33,47.5,.19,ink,start*deg,end*deg,7);
    m.ring(0,0,12.26,45.76,47.61,2.03,edge,start*deg,end*deg,7);
    m.ring(0,0,14.28,45.8,47.51,1.22,body,(start+3)*deg,(end-3)*deg,6);
  }
  strip(m,['in','in2'],-146,-112,-129,-151,-1);
  strip(m,['out','out2'],138,171,155,132,-1);
  strip(m,['com','com2'],48,82,65,42,-1);
  strip(m,['led','led2'],-40,-8,-24,-46,-1);
  strip(m,['screen'],85,107,91);
  for(const a of [-112,-7,48,83.5,108,171]) {
    const [x,y]=xy(41.06,a*deg);
    m.box(x,y,8.56,9.98,1.08,5.52,bright,a*deg);
  }
  const [x,y]=xy(41.1,12*deg);
  m.cyl(x,y,8.66,3.16,.1,edge,3.16,18);
  m.ring(x,y,8.76,1.71,2.98,1.62,body,0,tau,18);
  m.cyl(x,y,8.79,1.68,.15,grey,1.68,16);
  diode(m);
  legends(m);
}

// The 55000-317APO optical head has eight angular vanes over the dark
// chamber. Their open side reveals follow a different slope to the crown.
function vane(m,a) {
  const path = [[28.63,46.48,6.43],[29.42,44.78,6.48],[30.21,42.7,6.64],
    [33.38,34.19,7.08],[34.37,32.76,7.27],[35.31,32.13,7.37],[37.14,31.68,7.49]];
  const transform=(r,t,z)=>[r*cos(a)-t*sin(a),r*sin(a)+t*cos(a),z];
  let last;
  for(const [r,z,w] of path) {
    const row=[[-w,z-.53],[-w+.28,z-.12],[-w+.66,z],[0,z+.37],[w-.66,z],
      [w-.28,z-.12],[w,z-.53]].map(([t,h])=>transform(r,t,h));
    if(last) {
      for(let i=1;i<row.length;i++)m.quad(last[i-1],row[i-1],row[i],last[i],body);
      // A fine turned lip over the dark insect guard on either side.
      for(const j of [0,6]) {
        const rim = p=>[p[0]-.92*cos(a),p[1]-.92*sin(a),p[2]-.54];
        const inside = p=>[p[0],p[1],31.54];
        m.quad(last[j],row[j],rim(row[j]),rim(last[j]),inset);
        m.quad(rim(last[j]),rim(row[j]),inside(rim(row[j])),inside(rim(last[j])),black);
      }
    }
    last=row;
  }
}

function indication(m,alarm) {
  m.cyl(0,36.15,31.79,3.37,.27,edge,3.12,24);
  m.cyl(0,36.15,32.08,2.96,.21,grey,2.76,24);
  m.lathe(0,36.15,[[2.68,32.28],[2.58,33.36],[2.22,34.02],[1.62,34.58],[.85,34.92],[0,35.01]],
    alarm?'#fc2319':'#a5afb2',24);
  m.cyl(-.6,35.79,34.6,1.23,.24,alarm?'#ff9d65':'#cfd7d8',.9,14);
  m.cyl(-.64,35.68,34.85,.62,.22,alarm?'#fff6c8':'#fafefe',.4,12);
}

export function head(m,alarm=false) {
  // A single skirt seam, rolled leading edge and shallow shoulder.
  m.lathe(0,0,[[0,16],[48.24,16],[48.24,8.34],[49.42,8.34],[49.73,8.59]],inset,80);
  m.lathe(0,0,[[49.73,8.59],[49.8,8.92],[49.72,16.2],[49.29,16.65]],body,80);
  m.lathe(0,0,[[49.29,16.65],[49.69,17.18],[49.45,26.64],[49.27,27.53],
    [48.93,28.14],[48.45,28.63],[47.65,29.05],[43.14,30.39],[38.58,31.48],
    [35.96,31.93],[32,32.22],[29.72,32.84],[28.73,33.85],[28.28,35.17],
    [28.72,44.46],[29.48,45.8],[29.19,46.46],[28.67,47.15],[27.87,47.94],
    [26.82,48.7],[25.61,49.23],[24.32,49.62],[23.26,49.81],[21.17,49.84]],body,80);
  // Black identification line and flat centre on the optical detector.
  m.lathe(0,0,[[21.17,49.84],[20.52,49.84],[20.52,49.77]],grey,80);
  m.lathe(0,0,[[20.52,49.77],[0,49.77]],'#f0f0ee',80);
  for(let i=0;i<8;i++)vane(m,(i+.5)*PI/4);
  const [x,y]=xy(41.1,12*deg);
  m.cyl(x,y,30.82,1.59,.3,edge,1.36,18);
  m.cyl(x,y,31.11,1.18,.05,grey,1.18,18);
  m.cyl(x,y,31.17,.88,.03,black,.88,14);
  for(const [word,centre] of [['DO',180],['NOT',225],['PAINT',270]]) {
    for(let i=0;i<word.length;i++) {
      const a=centre*deg+((word.length-1)/2-i)*.061;
      const [x,y]=xy(36.37,a);
      m.text(word[i],x,y,32.19,2.82,'#a0a5a5',a-PI/2,2.17,false);
    }
  }
  indication(m,alarm);
}
