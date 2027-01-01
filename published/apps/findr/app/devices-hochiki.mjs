// Private training meshes. The CHQ-CB p.2 drawing is the detailed YBN-R/3
// reference for all three YBN sheets. CHQ-ARI and ESP use dot diagrams, so
// their terminal numbers, rather than the spacing of the dots, index this
// same mounting base. CHQ-AB shows a different base, YBO-R/3.
//
// Nominal 100 mm envelope. Depths, colour, fixings, spring bends and label
// contrast are illustrative. Only the CB drawing details the cable aperture
// and contact outlines. The AB model follows its own six-point diagram, with
// simplified hardware. No assumptions about terminal functions are engraved.
const {PI,cos,sin,hypot,atan2} = Math;
const turn = 2*PI, deg = PI/180;
const shell = '#eeeae0', edge = '#d0ccc3', white = '#fffdf5';
const ink = '#30363c', inset = '#5a6065', metal = '#a6adb6', shine = '#ebeff3';
const brass = '#b99a5a';
const polar = (r,a) => [r*cos(a),r*sin(a)];

// Local coordinates run across the screw pair and towards the outer wall.
function frame(m,x,y,a) {
  const c=cos(a), s=sin(a);
  const at=(u,v,z)=>[x+u*c+v*s,y+u*s-v*c,z];
  const bar=(u,v,z,w,h,d,col)=>m.box(...at(u,v,z),w,h,d,col,a);
  return {at,bar};
}

// Profile traced from the centre of the upper CHQ-CB base (368,1058).
const opening = [
  [-18.1,3.2],[-17.8,.9],[-15.7,-4.1],[-12.5,-9.9],[-9.7,-13.3],
  [-8,-14.6],[-5.8,-14.2],[-2.1,-11.8],[9.9,0],[13.1,2.4],
  [15.5,3.2],[17,3],[18.9,1.9],[20.9,1.7],[22.6,2.6],[26.7,6.5],
  [27.7,8.4],[27.9,10.1],[27.3,12.3],[24.5,16.6],[20,21.9],
  [15.9,25.6],[13.1,26.9],[11.4,26.9],[9,25.4],[7.3,22.6],[5.4,17.6],
  [3.9,15.5],[1.7,14.4],[-1.9,14],[-6.7,13.5],[-9.2,12.5],
  [-13.5,8.6],[-16.6,6.5],[-17.8,5.2]
];
function slot([x,y,d],r){
  const path=[];
  for(const sign of [-1,1]){
    for(let i=0;i<=8;i++){
      const a=PI*i/8;
      path.push([x+r*cos(a)*sign,y+sign*(d+r*sin(a))]);
    }
  }
  return path;
}

// Horizontal spans allow genuine through openings and vertical return walls
// without a triangulation dependency. Both slot centres sit on the same axis.
function plate(m,wall) {
  const round=Array.from({length:80},(_,i)=>polar(47.7,turn*i/80));
  const centre=wall?opening.map(([x,y])=>[x*.91,y*.91]):opening;
  const seats=wall?[[-9,-34,4],[9,34,4]]:[[-3,-31,6],[3,31,6]];
  const edges=[], levels=[];
  for(const path of [round,centre,...seats.map(p=>slot(p,2.45))]){
    path.forEach(([x,y],i)=>{
      const [u,v]=path[(i+1)%path.length];
      m.quad([x,y,0],[u,v,0],[u,v,2.6],[x,y,2.6],edge);
      levels.push(y);
      if(Math.abs(y-v)>1e-6)edges.push({lo:Math.min(y,v),hi:Math.max(y,v),at:k=>x+(u-x)*(k-y)/(v-y)});
    });
  }
  levels.sort((a,b)=>a-b);
  for(let i=1;i<levels.length;i++){
    const lo=levels[i-1],hi=levels[i],mid=(lo+hi)/2;
    if(hi-lo<1e-5)continue;
    const spans=edges.filter(e=>e.lo<mid&&e.hi>mid).sort((a,b)=>a.at(mid)-b.at(mid));
    for(let j=0;j<spans.length;j+=2){
      const a=spans[j].at,b=spans[j+1].at;
      const corners=[[a(lo),lo],[b(lo),lo],[b(hi),hi],[a(hi),hi]];
      const face=(z,col)=>{
        const points=corners.map(p=>[...p,z]);
        if(b(lo)-a(lo)<1e-5)m.tri(points[0],points[2],points[3],col);
        else if(b(hi)-a(hi)<1e-5)m.tri(points[0],points[1],points[2],col);
        else m.quad(...points,col);
      };
      face(0,edge);face(2.6,shell);
    }
  }
  for(const [x,y,d] of seats){
    for(const sign of [-1,1]){
      m.box(x+sign*3.38,y,2.59,1.83,2*d,1.22,edge);
      m.box(x+sign*3.38,y,3.8,1.69,2*d,.22,white);
      const a=sign===1?0:PI;
      m.ring(x,y+d*sign,2.59,2.46,4.29,1.43,shell,a,a+PI,10);
    }
  }
  m.tube([...centre,centre[0]].map(([x,y])=>[x,y,2.55]),.46,white,6);
}

function casing(m,wall) {
  plate(m,wall);
  const h=wall?9:7;
  m.lathe(0,0,[[47.35,.05],[49.3,.05],[50,.72],[50,h-1.25],[49.82,h-.6],
    [49.2,h],[47.6,h],[47.25,h-.4],[47.25,2.54],[47.35,.05]],shell,80);
  m.ring(0,0,1.12,49.97,50,.32,edge,0,turn,80);
  m.ring(0,0,2.55,45.85,47.5,1.4,edge,0,turn,80);
  for(const a of [-164,-44,76]){
    // Interrupted bayonet flange, retaining shoulder and end stop.
    m.ring(0,0,3.85,45.88,47.57,h-3.7,shell,a*deg,(a+97)*deg,24);
    m.ring(0,0,h-.3,44.28,47.5,.78,white,(a+53)*deg,(a+96)*deg,12);
    m.ring(0,0,3.92,44.3,46.6,h-3.5,shell,(a+94)*deg,(a+97)*deg,2);
    m.ring(0,0,3.93,46.18,47.4,.2,inset,(a+99)*deg,(a+114)*deg,5);
    for(const u of [a+1,a+16,a+36]){
      m.box(...polar(45.68,u*deg),2.59,2.68,1.27,h-2.5,shell,u*deg);
    }
  }
  for(const a of [34,60,158,-126]){
    const [x,y]=polar(41.6,a*deg);
    m.ring(x,y,2.59,1.31,2.24,.67,edge,0,turn,16);
    m.cyl(x,y,2.6,1.27,.09,inset,1.27,12);
  }
  // Simplified identity label, with no invented ratings or certification marks.
  m.box(35.6,6,2.61,21,9.45,.13,edge,PI/2);
  m.box(35.6,6,2.73,20.65,9.16,.09,white,PI/2);
  m.text('HOCHIKI',37.32,6,2.86,3.53,ink,PI/2,19);
  m.text(wall?'YBO-R/3':'YBN-R/3',33.52,6,2.86,3.04,inset,PI/2,18.3);
}

// Folded leaf in a shallow recess. The return and curved bridge are metal
// surfaces with a real air gap beneath, rather than a flat silver rectangle.
function leaf(m,local,u,v,w) {
  const {bar,at}=local;
  bar(u,v,2.62,w+.22,6.75,.41,inset);
  const profile=[[-w*.49,3],[-w*.41,5],[-w*.36,8.16],[-w*.31,8.81],
    [-w*.26,9.05],[w*.29,9.42],[w*.35,9.19],[w*.37,8.68],[w*.3,7.92]];
  for(let j=1;j<profile.length;j++){
    const [x,z]=profile[j-1],[X,Z]=profile[j];
    m.quad(at(u+x,v-3.47,z),at(u+x,v+3.47,z),at(u+X,v+3.47,Z),at(u+X,v-3.47,Z),
      [3,4,6].includes(j)?shine:metal);
    for(const d of [-3.47,3.47]){
      m.quad(at(u+x,v+d,z),at(u+X,v+d,Z),at(u+X,v+d,Z-.38),at(u+x,v+d,z-.38),inset);
    }
  }
  bar(u-.2,v-3.44,8.96,w*.6,.18,.15,shine);
}

function stud(m,[x,y,z]) {
  m.cyl(x,y,z,2.04,.37,inset,2.04,16);
  m.cyl(x,y,z+.36,1.89,.63,metal,1.52,16);
  m.cyl(x,y,z+.99,.68,.09,inset,.68,12);
}

// Insulating pockets, individual square washers and captive cross-head screws.
function terminal(m,number,p,a,wall) {
  const [x,y,z]=p,{bar,at}=frame(m,x,y,a);
  bar(0,0,2.59,8.57,8.21,2.59,edge);
  bar(0,0,5.16,8.5,8.1,.58,white);
  bar(0,0,5.73,7.61,7.5,.71,inset);
  bar(0,.1,6.42,7.48,7.25,.54,wall?brass:metal);
  for(const side of [-1,1])bar(3.56*side,.06,6.9,.44,7.16,.62,shine);
  bar(0,-3.7,5.74,5.82,.63,.48,brass);
  m.cyl(x,y,6.93,3.39,.37,inset,3.39,20);
  m.cyl(x,y,7.28,3.29,.5,wall?'#dac084':shine,3.03,20);
  m.screw(x,y,z,2.84,a+number*.59);
  // Numbers alongside the hardware remain visible when the screw is wired.
  const u=number===3 ? .95 : number===6 ? -.7 : 0;
  const w=wall?6.98:5.35;
  bar(u,-6.23,2.48,w,4.67,3.57,shell);
  bar(u,-6.23,6.04,w-.2,4.57,.22,white);
  m.text(number,...at(u,-6.25,6.32),4.46,ink);
}

function pair(m,positions,i,j,wall){
  const [x,y]=positions[i],[u,v]=positions[j];
  const a=atan2(v-y,u-x), half=hypot(u-x,v-y)/2;
  const local=frame(m,(x+u)/2,(y+v)/2,a),{bar,at}=local;
  const reach=wall?6.58:13.15;
  bar(0,2.72,2.6,half*2+7.76,5.58,1.07,edge);
  bar(0,3.06,3.67,half*2+7.22,4.47,.62,metal);
  bar(half+1.12,reach*.58,2.68,5.19,reach,.83,metal);
  bar(-.36,reach,2.62,half*2+10.72,7.7,.74,metal);
  bar(-.36,reach+3.76,3.32,half*2+10.6,.23,.14,shine);
  stud(m,at(-half-2.43,reach,3.36));
  leaf(m,local,2.41,reach,wall?10.4:12.3);
  terminal(m,i,positions[i],a,wall);
  terminal(m,j,positions[j],a,wall);
}

function thirdGroup(m,positions,wall){
  const [x,y]=positions[3],[X,Y]=positions[4];
  const a=atan2(Y-y,X-x),reach=wall?6.2:13.1;
  const local=frame(m,X,Y,a),{bar,at}=local;
  bar(-.2,reach*.51,2.65,6.66,reach,.76,metal);
  bar(-3,reach,2.62,21.76,7.1,.8,metal);
  bar(-3,reach+3.42,3.37,21.5,.21,.15,shine);
  stud(m,at(4.42,reach,3.42));
  leaf(m,local,-6.6,reach,11.76);
  // Separate straight tab on 3, leaving the gap to the folded contact at 4.
  const b=atan2(y,x)+PI/2-.44,tab=frame(m,x,y,b);
  tab.bar(0,reach*.6,2.63,5.32,reach*1.4,.88,metal);
  stud(m,tab.at(0,reach*1.27-1.86,3.51));
  terminal(m,3,positions[3],a,wall);
  terminal(m,4,positions[4],a,wall);
}

// The archived sheets number the stations 1–6. Keep a spare zero position
// so the arrays below can be checked directly against wiring-faces-d.mjs.
const ybn=[null,[12.1,-20.7,9.1],[21.1,-10.8,9.1],[-24.6,-3.0,9.1],
  [-18.5,-15.5,9.1],[-12.1,21.1,9.1],[-22.0,11.2,9.1]];
const ybo=[null,[9.2,-31.0,9.1],[25.4,-21.6,9.1],[-34.5,0,9.1],
  [-30.1,-18.8,9.1],[-4.8,34.7,9.1],[-20.5,25.4,9.1]];
function base(positions,name,order){
  const wall=positions===ybo;
  return {name,width:100,height:100,pins:order.map(n=>positions[n]),build(m){
    casing(m,wall);
    pair(m,positions,1,2,wall);
    pair(m,positions,5,6,wall);
    thirdGroup(m,positions,wall);
  }};
}
function two(positions,external=false){
  const type=positions===ybo?'YBO-R/3':'YBN-R/3';
  return [
    base(positions,'Upper '+type,external?[2,5,3,4]:[2,5,3]),
    base(positions,'Lower '+type,external?[1,6,3,4]:[1,6,3])
  ];
}
export default {
  'hochiki-85ce4a38f43c-p2-chq-ab-bases':two(ybo),
  'hochiki-ea524f5d80ee-p2-chq-ari-bases':two(ybn),
  'hochiki-872585639bed-p2-chq-cb-bases':two(ybn,true),
  'hochiki-f97bdbde045d-p1-esp-sensor-bases':[base(ybn,'YBN-R/3',[1,2,3,4,5,6])]
};
