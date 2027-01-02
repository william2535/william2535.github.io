// Gent S4-700 with S4-715 optical or SenTRI ONE SEN-700 with SEN-715.
// The two mounting bases are shown in the same orientation as the in/out
// figures in 4188-778 issue 7 p.1 and 4188-979 issue 2 p.28 respectively.
// Base 115 × 24 mm and fitted detector 117 × 63.8 mm per 4188-778.
// The contours, pin spacing and colours are visual estimates. The SenTRI
// version uses the same nominal outline and the older ten-screw layout.
// This file contains geometry only. Screen continuity at the metal back
// box is separate from these points. EM2 is outside the loop pair.
//
// "in" and "out" are distinct. The two screws of C3 share 0V.
// The upper OUT5 screw is the line shown leaving in the printed drawing.
// The second OUT5 screw is the same station. Not an Apollo L2 strip.
export const loopPins = {
  in:[-32.2,35.53,20],                     // IN4 receives L1
  out:[-47.04,-1.4,20], out2:[-46.48,8.5,20], // OUT5 towards L2
  com:[-2.33,47.32,20], com2:[7.42,46.85,20], // C3
  em:[46.45,-7.43,20], em2:[47.05,2.14,20]   // EM2
};
export const senPins = {...loopPins};
const {PI,sin,cos,atan2,hypot}=Math, tau=PI*2, deg=PI/180, angle=15.8*deg;
const shell='#eeeadd', high='#fffbef', lip='#dcd7ca', dark='#aca898';
const ink='#202c32', frame='#565d5c', steel='#a3adb1', glint='#e0e6e3', brass='#be9c61';
const polar=(r,a,z)=>[r*cos(a),r*sin(a),z];
const xy=(x,y,a,z)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z];

// The asymmetric cable opening, slots and keyholes are true cutouts. Each
// polygon is split at its neighbours' corners before joining the two faces.
function plate(m) {
  const polygon=(x,y,r,n=18)=>Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),y+r*sin(i*tau/n)]);
  const slot=[[20,0],[20.32,-1.1],[21.09,-1.84],[22,-2],[41,-2],
    [42.23,-1.61],[42.72,-1.01],[43,0],[42.72,1.01],[42.23,1.61],
    [41,2],[22,2],[21.09,1.84],[20.32,1.1]];
  const keyhole=[[-7,44.5],[-6.5,42.49],[-5.16,40.73],[-3.83,40.02],[-2.1,39.61],
    [0,39.94],[1.62,41.07],[2.65,42.03],[5.62,42.03],[7,42.6],[7.81,44.5],
    [7,46.4],[5.62,46.97],[2.65,46.97],[1.62,47.93],[0,49.06],[-2.1,49.39],
    [-3.83,48.98],[-5.16,48.27],[-6.5,46.51]];
  const flip=arr=>arr.map(([x,y])=>[-x,-y]);
  const cable=[[-26.18,6.44],[-25.68,4.32],[-22.1,4.02],[-19.03,2.65],[-17.1,-.55],
    [-12.11,-2.76],[11.64,-2.76],[15.89,-.9],[17.07,2.4],[20.2,4.01],[24.2,4.03],
    [25.63,5.6],[25.42,8.78],[23.1,13.65],[19.8,18.83],[15.2,22.5],
    [10.12,25.16],[5.86,26.43],[0,27.16],[-5.8,26.43],[-11.01,24.83],
    [-16.76,21.6],[-21.34,17.07],[-24.8,10.85]];
  const polygons=[polygon(0,0,55.4,76),cable,slot,flip(slot),keyhole,flip(keyhole)];
  const edges=polygons.flatMap(shape=>shape.map(([x,y],i)=>{
    const [X,Y]=shape[(i+1)%shape.length];
    return {lo:Math.min(y,Y),hi:Math.max(y,Y),at:h=>x+(h-y)*(X-x)/(Y-y)};
  })).filter(e=>e.hi-e.lo>1e-6);
  const levels=[...new Set(edges.flatMap(e=>[e.lo,e.hi]))].sort((a,b)=>a-b);
  for(let i=1;i<levels.length;i++) {
    const y=levels[i-1],Y=levels[i],mid=(y+Y)/2;
    if(Y-y<1e-6)continue;
    const sorted=edges.filter(e=>e.lo<mid && e.hi>mid).sort((a,b)=>a.at(mid)-b.at(mid));
    for(let j=0;j<sorted.length;j+=2) {
      const a=sorted[j],b=sorted[j+1],row=[a.at(y),b.at(y),b.at(Y),a.at(Y)];
      const face=z=>row.map((x,k)=>xy(x,k<2?y:Y,angle,z));
      const t=face(2.83),u=face(.17);
      if(row[1]-row[0]<1e-5)m.tri(t[0],t[2],t[3],shell);
      else m.quad(...t,shell);
      m.quad(...u.slice().reverse(),lip);
    }
  }
  for(const shape of polygons.slice(1))shape.forEach(([x,y],i)=>{
    const [X,Y]=shape[(i+1)%shape.length];
    m.quad(xy(x,y,angle,.17),xy(x,y,angle,2.83),xy(X,Y,angle,2.83),xy(X,Y,angle,.17),lip);
  });
  // Break-out disc and a moulded arrow.
  for(let i=0;i<9;i++) {
    const a=(195+i*17)*deg+angle;
    m.ring(0,0,2.84,27.36,28.12,.1,dark,a,a+14.3*deg,5);
    m.ring(0,0,2.88,28.17,28.64,.19,high,a,a+14.3*deg,5);
  }
  const mark=(x,y,w,h,r=0)=>m.box(...xy(x,y,angle,2.86),w,h,.47,high,r+angle);
  mark(0,-15,.53,23.95);
  mark(7,-10.8,12,.83);mark(7,-7.24,12,.83);
  mark(13,-12,.82,3.02);mark(13,-6,.82,3.02);
  mark(15.39,-11.1,6.82,.82,.76);mark(15.39,-6.88,6.82,.82,-.76);
  for(const side of [0,PI]) {
    const a=angle+side;
    for(const sign of [-1,1])m.box(...xy(31.5,sign*2.65,a,2.84),19.43,1.12,1.87,high,a);
    m.ring(...xy(22,0,a,2.83),2.15,3.21,1.91,high,a+PI/2,a+1.5*PI,12);
    m.ring(...xy(41,0,a,2.83),2.15,3.21,1.91,high,a-PI/2,a+PI/2,12);
  }
}

function bank(m,pins,keys) {
  const [x,y]=pins[keys[0]],[X,Y]=pins[keys.at(-1)];
  const cx=(x+X)/2,cy=(y+Y)/2,a=atan2(cy,cx)+PI/2;
  const w=10.08+hypot(x-X,y-Y);
  const box=(u,v,z,width,h,d,c)=>{
    const [U,V]=xy(u,v,a);m.box(cx+U,cy+V,z,width,h,d,c,a);
  };
  box(0,0,2.7,w+2.44,12.27,10.88,lip);
  box(0,.27,3.12,w+1.93,12.01,10.62,shell);
  for(const s of [-1,1]) {
    box(s*(w+.66)/2,-.73,4.9,1.25,13.18,11.53,high);
    box(s*(w+.66)/2,4.82,3,1.24,2.82,11.42,shell);
  }
  box(0,0,13.75,w,9.8,1.01,frame);
  box(0,.12,14.77,w-.28,9.55,.71,steel);
  box(0,4.77,15.42,w-.66,.47,.51,glint);
  keys.forEach((k,i)=>{
    const [u,v,z]=pins[k],s=i?1:-1,off=s*(w-10.08)/2;
    box(off,6.37,7.35,6.29,.12,5.73,ink);
    box(off,6.46,11.76,5.8,.17,1.04,brass);
    box(off,6.47,7.13,5.77,.21,.64,steel);
    m.box(u,v,15.51,8.72,8.75,.61,frame,a);
    m.box(u,v,16.14,8.21,8.25,.85,steel,a);
    m.box(u,v,16.99,8,8,.17,glint,a);
    m.cyl(u,v,17.21,4.18,.58,frame,4.04,24);
    m.cyl(u,v,17.8,4.04,.57,steel,3.83,24);
    m.screw(u,v,z,3.69,a+.36+.65*i);
  });
}

function spring(m,a) {
  const box=(x,y,z,w,h,d,col)=>m.box(...xy(x,y,a,z),w,h,d,col,a);
  box(42.4,0,2.74,1.4,14,12.4,shell);
  for(const s of [-1,1]) {
    box(48,s*7,2.74,12.64,1.22,12.5,high);
    box(48,s*4.71,3.24,5.6,.71,14.73,brass);
    box(48,s*4.7,18,5.75,.76,.41,glint);
  }
  box(48.05,0,3.03,4.89,8.99,11.56,frame);
  for(const s of [-1,1]) {
    box(48+s*1.82,0,13.73,1.08,9.82,4.63,brass);
    box(48+s*1.8,0,18.36,1.09,9.97,.43,glint);
  }
}

function housing(m,sen) {
  const pins=sen?senPins:loopPins;
  plate(m);
  m.lathe(0,0,[[54.5,0],[56.26,0],[56.96,.66],[57.5,1.12],[57.3,11.57],
    [56.96,12.06],[56.72,12.31],[55.68,12.66],[55.95,13.33],
    [56.31,22.92],[56.11,23.66],[55.75,24],[54.32,24],[54.16,23.77],[54.5,0]],shell,88);
  m.ring(0,0,2.73,53.27,54.62,3.1,lip,0,tau,80);
  m.ring(0,0,23.78,54.32,55.75,.23,high,0,tau,88);
  for(const theta of [26,43,72,126,148,167,206,223,254,277,321,346]){
    const a=theta*deg;
    m.box(...polar(46.54,a,2.76),15.95,1.05,6.27,shell,a);
    m.box(...polar(51.36,a,6),6.35,1.07,6.15,lip,a);
  }
  for(const theta of [93,182,273,3]) {
    const a=theta*deg;
    for(const t of [-2.3,2.3])m.box(...xy(56.31,t,a,17.83),1.87,2.28,3.15,lip,a);
    m.box(...polar(56.86,a,3.7),1.23,.56,7.71,lip,a);
  }
  for(const theta of [-120,-29,59,154])spring(m,theta*deg);
  for(const keys of [['in'],['out','out2'],['com','com2'],['em','em2']])bank(m,pins,keys);
  // Three unused terminals visible on the earlier SenTRI plate. They are
  // not clickable. The S4 guide states they were omitted from April 2013.
  if(sen) {
    bank(m,{a:[-7,-46.9,20],b:[2.8,-47.35,20]},['a','b']);
    bank(m,{c:[31.1,-35.61,20]},['c']);
  } else {
    for(const a of [-99,-87,-49]) {
      const t=a*deg;
      m.box(...polar(45.72,t,2.86),9.22,7.43,.16,lip,t);
      m.box(...polar(45.72,t,3.02),6.92,5.62,.13,shell,t);
      m.box(...polar(52,t,2.87),4.09,1.18,5.14,high,t);
    }
  }
  // Added contrast on the moulded identifiers. The pin keys retain the
  // same physical meaning for both of the illustrated detector families.
  for(const [s,x,y,w] of [['IN4',-21.24,26.5,13.9],['OUT5',-31.34,3.29,15.44],
    ['C3',2.14,34.63,9.94],['EM2',33.45,-2.13,14.57]]) {
    m.box(x,y,2.76,w+1.38,6.4,6.23,shell);
    m.box(x,y,9,w+.96,6.31,.28,high);
    m.text(s,x,y,9.36,4.64,ink,0,w);
  }
  m.text(sen?'SEN-700':'S4-700',16.02,30.1,3.06,2.85,frame,-.5,13.1);
}

export function base(m){housing(m,false)}
export function senBase(m){housing(m,true)}

// The four bridges are swept radially across both openings in the grille.
// The broader one carries the maker's mark on the Gent head.
function bridge(m,a,broad) {
  const profiles=[[16.24,55.91,2.58],[21.14,54.62,2.58],[32.94,47.03,2.62],
    [40.22,42.75,2.76],[46.88,38.44,2.87],[53.02,33.79,3.02],[55.87,29.62,3.07]];
  let prev;
  for(const [r,z,w] of profiles) {
    const width=broad?w*(1+.83*(r-16)/40):w;
    const pts=[[-width,z-.36],[-width+.38,z],[width-.38,z],[width,z-.36],
      [width,z-3.18],[-width,z-3.18]].map(([y,h])=>xy(r,y,a,h));
    if(prev)for(let i=0;i<pts.length;i++) {
      const k=(i+1)%pts.length;
      m.quad(prev[i],pts[i],pts[k],prev[k],i<3?high:lip);
    }
    prev=pts;
  }
  m.quad(prev[0],prev[3],prev[4],prev[5],lip);
}

function opticalLens(m,active) {
  // Opaque approximations of the prismatic lens, central return and
  // concentric refracting steps retain their shape under mobile lighting.
  const pale=active?'#ffeae0':'#e9e9e4',glass=active?'#e7c9c1':'#cccfce';
  const deep=active?'#e04031':'#939aa0',core=active?'#fd221b':'#676b6c';
  m.lathe(0,0,[[22.01,51.48],[19.24,54.81],[17.89,55.03],[16.44,56.03],
    [15.01,59.34],[14.43,59.89],[13.8,60.28],[0,60.41]],glass,64);
  for(let i=0;i<4;i++) {
    const a=(45+90*i)*deg;
    m.ring(0,0,54.93,15.77,17.32,2.32,deep,a-.42,a+.42,10);
    for(const side of [-1,1])m.box(...xy(16,side*2.52,a,54.76),7.11,1.16,4.05,pale,a);
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20;
    m.ring(0,0,57.87,14.89,15.72,1.62,i%2?pale:glass,a,a+.151,4);
  }
  for(let i=0;i<8;i++) {
    const r=14.66-1.28*i,z=59.72+.46*i;
    m.lathe(0,0,[[r,z],[r-.42,z+.58],[r-.98,z+.81],[r-1.33,z+.41]],
      active&&i>4?(i%2?'#ff3115':'#f86a48'):[glass,pale,glass,deep][i%4],48);
  }
  m.lathe(0,0,[[5.08,62.63],[4.75,63.16],[3.8,63.53],[0,63.62]],core,32);
  m.cyl(0,0,63.56,2.33,.23,active?'#ffb039':'#b5b6b4',1.99,20);
  m.cyl(-.68,-.72,63.79,1.06,.09,active?'#fffcc9':'#f1f0ec',.86,14);
}

function optical(m,active,sen,strobe=false) {
  const body='#f3f1ec',vent='#14171a';
  m.lathe(0,0,[[0,24.21],[56.72,24.21],[56.72,14.2],[57.46,14.2],[57.93,14.84],
    [58.5,20.85],[58.33,21.53],[58.26,22.03]],lip,84);
  m.lathe(0,0,[[58.12,22.03],[58.48,22.26],[58.47,24.68],[58.17,25.96],
    [57.13,27.81],[55.29,29.83],[52.47,31.38],[50.36,31.57],[44.24,31.61]],body,84);
  m.lathe(0,0,[[44.29,31.15],[44.03,38.19],[43.23,39.07],[42.11,39.31]],vent,80);
  const speech=strobe&&!sen,n=speech?72:88;
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    if(speech){
      m.box(...polar(45.19,a,31.61),2.96,2.22,6.77,body,a);
      m.box(...polar(46.74,a,31.76),.31,1.61,6.43,high,a);
    }else m.box(...polar(44.18,a,31.61),.91,1.26,6.77,'#303336',a);
  }
  m.lathe(0,0,[[45.16,37.35],[45.64,37.89],[45.38,38.76],[42.62,40.66],
    [41.36,41.11],[40.14,40.64],[40.14,39.09]],body,80);
  m.lathe(0,0,[[40.78,40.22],[39.45,41.53],[35.44,44.14],[34.79,44.6],[32.28,44.88]],vent,80);
  m.lathe(0,0,[[36.37,44.03],[35.76,44.96],[30.11,48.46],[23.15,52.93],
    [20.3,54.51],[18.24,54.96],[16.93,55.02]],body,80);
  for(let i=0;i<4;i++)bridge(m,(45+90*i)*deg,i===1);
  // Lettering on a small tangent face of the wide support arm.
  const a=135*deg;
  m.box(...polar(49.78,a,34.12),9.16,4.56,4.13,body,a+PI/2);
  m.text(sen?'SMS':'GENT',...polar(49.78,a,38.32),2.72,'#344957',a-PI/2,8.72);
  if(!strobe)opticalLens(m,active);
}

export function head(m,active=false){optical(m,active,false)}
export function senHead(m,active=false){optical(m,active,true)}

// S4-711-ST-VO and SEN-770-ST. Same 117 × 63.8 mm envelope, with the
// sounder and flasher in the removable head (4188-779 and 4188-897).
// The prismatic optic moves with the head. Its flash is independent of
// the red indicator for the device that initiated the alarm.
export function strobeHead(m,sen){optical(m,false,sen,true)}

export function strobeLens(m,active,flash){
  const crystal=flash?'#fffbe3':'#dce4e7',bright=flash?'#fffefa':'#f8f7f0';
  const shade=flash?'#ffda88':'#778492',rim=flash?'#ffeaaa':'#b1bdc3';
  m.lathe(0,0,[[22,51.51],[19.15,54.73],[18.2,55.06],[16.58,55.24],
    [14.95,60.03],[14.32,60.41],[0,60.41]],crystal,88);
  for(let i=0;i<24;i++){
    const a=i*tau/24,b=a+tau/48,c=a+tau/24;
    const edge=(u,r,z)=>polar(r,u,z);
    m.quad(edge(a,16.54,55.12),edge(b,17.19,55.12),edge(b,15.03,59.9),edge(a,14.69,59.9),i%2?bright:crystal);
    m.quad(edge(b,17.19,55.12),edge(c,16.54,55.12),edge(c,14.69,59.9),edge(b,15.03,59.9),i%3?rim:shade);
  }
  m.ring(0,0,59.42,14.12,15.19,.7,bright,0,tau,88);
  for(let i=0;i<9;i++){
    const r=14.85-i*1.27,z=60.03+i*.31;
    const tone=!flash&&active&&i>4?'#f02919':i%3===0?shade:rim;
    m.lathe(0,0,[[r,z],[r-.49,z+.78],[r-1.28,z+.32]],tone,72);
    m.lathe(0,0,[[r-.4,z+.65],[r-.49,z+.8],[r-.65,z+.71]],bright,72);
  }
  m.lathe(0,0,[[3.72,62.73],[3.44,63.35],[2.6,63.63],[0,63.65]],flash?bright:active?'#ed2216':'#67563c',40);
  m.cyl(0,0,63.61,2.16,.1,flash?crystal:active?'#ffb45e':'#e6c369',1.93,24);
  m.cyl(-.63,-.59,63.72,.92,.08,bright,.75,16);
}
