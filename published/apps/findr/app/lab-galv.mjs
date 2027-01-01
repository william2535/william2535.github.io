// Millimetres, with +y down the board. Entry order follows the casting,
// so each fitting stays on the same socket when turned.
const {PI,sin,cos,sqrt,asin}=Math;
const quarter=PI/2,tau=PI*2,centre=10,bore=7.35;
const entries={
 stop:[[0,0]],through:[[0,0],[2,0]],u:[[0,-16],[0,16]],
 tee:[[0,0],[1,0],[3,0]],corner:[[0,0],[1,0]]
};
const quadrant=t=>((t%4)+4)%4;
export function portsFor(type,turn=0){
 const q=quadrant(turn);
 return entries[type].map(([dir,offset])=>({
  dir:(dir+q)%4,offset:offset&&q>=2?-offset:offset
 }));
}
function rotate(x,y,q){
 return [[x,y],[-y,x],[-x,-y],[y,-x]][q];
}
export function screwPoints(type,turn=0,drive=[1,1]){
 const q=quadrant(turn);
 const spacing=type==='u'?[13,-10]:[15,-7.5];
 return [-1,1].map((s,i)=>[
  ...rotate(spacing[0]*s,spacing[1]*s,q),4.8+12*(1-(drive[i]??1))
 ]);
}
const zinc='#b3c0c9',lip='#e1e9ed',steel='#8c9da8',deep='#586674',burr='#40505c';
const nylon='#303840',rib='#48515a',black='#171d22',seal='#0e1217';
const polar=(r,a,z)=>[r*cos(a),r*sin(a),z];

// Intersect each cylindrical bore with both walls of the casting. Keep
// the opening continuous through to the compression seal, even on a U.
function walls(m,ports,r,inside){
 const colour=inside?steel:zinc;
 const bottom=2.2,top=19.6;
 const point=(a,z)=>polar(r,a,z);
 const strip=(a,b,lowA,lowB,highA,highB)=>{
  const p=point(a,lowA),q=point(b,lowB),u=point(b,highB),v=point(a,highA);
  if(inside)m.quad(q,p,v,u,colour);
  else m.quad(p,q,u,v,colour);
 };
 const openings=ports.map(({angle,offset})=>({
  angle,offset,start:angle+asin((offset-bore)/r),end:angle+asin((offset+bore)/r)
 })).sort((a,b)=>a.start-b.start);
 for(const [i,o] of openings.entries()){
  const end=openings[i+1]?.start??openings[0].start+tau;
  const n=Math.ceil((end-o.end)*12);
  for(let j=0;j<n;j++){
   const a=o.end+(end-o.end)*j/n,b=o.end+(end-o.end)*(j+1)/n;
   strip(a,b,bottom,bottom,top,top);
  }
  let prev;
  for(let j=0;j<=12;j++){
   const t=PI*j/12,a=o.angle+asin((o.offset-bore*cos(t))/r),h=bore*sin(t);
   if(prev){
    strip(prev.a,a,bottom,bottom,centre-prev.h,centre-h);
    strip(prev.a,a,centre+prev.h,centre+h,top,top);
   }
   prev={a,h};
  }
 }
}
function boss(m,{angle,offset}){
 const c=cos(angle),s=sin(angle);
 const pt=(u,v,z)=>[u*c-v*s,u*s+v*c,z];
 for(const inner of [false,true]){
  const r=inner?bore:9.75,body=inner?31.5:35;
  let prev;
  for(let i=0;i<=24;i++){
   const a=i*tau/24,v=offset+r*cos(a),z=centre+r*sin(a);
   const root=pt(sqrt(body*body-v*v)-(inner?0:.65),v,z),end=pt(37,v,z);
   if(prev){
    if(inner)m.quad(prev.root,prev.end,end,root,burr);
    else m.quad(prev.root,root,end,prev.end,zinc);
   }
   prev={root,end};
  }
 }
}

// Pressed, mottled zinc floor. A fixed palette keeps the grain repeatable
// and avoids adding textures to the renderer.
function floor(m){
 const tones=['#8796a1','#919fa8','#8a99a3','#84949f','#90a0aa','#899aa4'];
 let previous;
 for(let band=0;band<4;band++){
  const layer=Array.from({length:22},(_,i)=>{
   const a=(i+.32*sin(i*13+band*5))*tau/22;
   return polar(band===3?31.5:7.6*(band+1)+1.6*sin(7*i+band*2),a,2.22);
  });
  layer.forEach((p,i)=>{
   const j=(i+1)%layer.length;
   if(previous){
    m.tri(previous[i],p,layer[j],tones[(i+band)%6]);
    m.tri(previous[i],layer[j],previous[j],tones[(3*i+band)%6]);
   }else m.tri([0,0,2.22],p,layer[j],tones[i%6]);
  });
  previous=layer;
 }
 m.lathe(0,0,[[31.5,5],[31,3.8],[29.3,2.23]],deep,56);
 m.lathe(0,0,[[29.3,2.23],[27,2.22]],steel,56);
 m.ring(0,0,2.24,9,9.55,.35,'#a7b5be',0,tau,36);
 m.text('20',0,.4,2.26,6.2,deep,0,12);
}

// Threaded ears for the device, separate from the two fixings into wood.
function lug(m,a){
 const [x,y]=polar(25.4,a,0);
 m.box(30.45*cos(a),30.45*sin(a),2.22,4.1,9.5,19.25,zinc,a);
 m.lathe(x,y,[[5.65,2.23],[5.25,20.7],[4.75,21.55],[2.7,21.55]],zinc,24);
 m.lathe(x,y,[[2.7,21.55],[1.95,20.75],[1.95,14],[0,14]],burr,20);
 m.ring(x,y,21.52,2.68,4.12,.09,lip,0,tau,24);
}
function casting(m,type){
 const ports=portsFor(type).map(({dir,offset})=>({angle:(dir-1)*quarter,offset}));
 m.cyl(0,0,0,33.8,2.2,steel,35,64);
 floor(m);
 walls(m,ports,35,false);walls(m,ports,31.5,true);
 for(const port of ports)boss(m,port);
 m.lathe(0,0,[[35,19.6],[35,21.15],[34.35,21.85]],zinc,72);
 m.lathe(0,0,[[34.35,21.85],[33.9,22],[32.3,22],[31.5,21.2]],lip,72);
 m.lathe(0,0,[[31.5,21.2],[31.5,19.6]],steel,72);
 const a=type==='u'?0:PI/4;
 lug(m,a);lug(m,a+PI);
 for(const [x,y] of screwPoints(type)){
  m.cyl(x,y,2.2,6.18,.68,deep,5.45,24);
  m.ring(x,y,2.88,2.32,5.24,.34,zinc,0,tau,24);
  m.cyl(x,y,2.88,2.3,.02,black,2.3,18);
 }
 // Brass earth terminal and cast earth mark.
 m.cyl(-5,19,2.2,5.4,2.05,steel,4.95,20);
 m.cyl(-5,19,4.25,4.3,1.35,'#c79b55',4,16);
 m.cyl(-5,19,5.6,3.75,.84,'#f3cf83',3.45,20);
 m.box(-5,19,6.44,6.8,1.1,.08,'#594224',-.57);
 m.box(5,16.6,2.24,.8,4,.4,lip);
 for(let i=0;i<3;i++)m.box(5,18.5+1.8*i,2.24,7-2*i,.8,.4,lip);
}

function hex(m,start,end,r,colour){
 const rings=[[7,start],[r-.95,start],[r,start+.8],[r,end-.8],[r-.95,end],[7,end]];
 for(let i=0;i<6;i++){
  const a=PI*(i+.5)/3,b=a+PI/3;
  for(let j=1;j<rings.length;j++){
   const [lo,z]=rings[j-1],[hi,h]=rings[j];
   m.quad(polar(lo,a,z),polar(lo,b,z),polar(hi,b,h),polar(hi,a,h),colour);
  }
 }
}
// The connector is built along local +Z and turned into the board plane.
// Keep the seal open down its axis for either colour of cable.
function connector(m,active,wall=false){
 const spin=(p,c,n=24)=>m.lathe(0,0,p,c,n);
 if(wall)spin([[bore,37],[bore,35],[9.5,35],[9.75,37]],steel);
 spin([[9.75,37],[10,37.55],[10,40.65],[9.5,41.35],[bore,41.35]],lip);
 spin([[bore,41.35],[bore,37]],deep);
 spin([[bore,41.3],[9.2,41.3],[9.2,42.65],[7.6,42.65]],seal);
 if(!active){
  spin([[9.4,42.6],[9.5,44.4],[8.5,45.3],[0,45.3]],rib);
  m.box(0,0,45.31,13.8,2.1,.1,seal,.42);
  return;
 }
 spin([[7.25,40.4],[7.25,59.5],[4,59.5],[4,40.4],[7.25,40.4]],black);
 hex(m,42.45,47.15,10.7,nylon);
 spin([[7.25,46.9],[7.85,46.9],[7.85,48.9],[7.25,48.9]],black);
 hex(m,48.65,53.4,10.92,rib);
 spin([[7.25,53.2],[9.25,53.2],[9.25,58],[8.2,59.8],[5.3,59.8]],nylon);
 for(let i=0;i<22;i++){
  const a=tau*i/22;
  m.box(9.27*cos(a),9.27*sin(a),53.6,.69,.89,4.23,rib,a);
 }
 spin([[5.3,59.75],[5.3,60.3],[4.7,61],[3.9,61],[3.9,59],[5.3,59]],seal);
}
function screw(m){
 const thread=[[0,-14.85],[1.55,-14.85]];
 for(let i=0;i<9;i++){
  const z=-14.85+i*1.42;
  thread.push([2.05,z+.52],[1.55,z+1.42]);
 }
 m.lathe(0,0,thread,steel,10);
 m.screw(0,0,-.112,4.22);
}

export function addGalv(gl,put,{x=0,y=0,type='stop',turn=0,drive=[1,1],used}){
 const angle=quadrant(turn)*quarter;
 const part=(id,build,u,v,z,attrs)=>{
  const key='galv/'+id;
  gl.mesh(key,build);
  put(key,x+u,y+v,z,1,attrs);
 };
 part(type,m=>casting(m,type),0,0,0,{angle});
 portsFor(type,turn).forEach(({dir,offset},i)=>{
  const active=used?.[i]!==false;
  part(active?'gland':'bung',m=>connector(m,active),
   dir%2?0:offset,dir%2?offset:0,centre,{angle:(dir-1)*quarter,tilt:-quarter});
 });
 screwPoints(type,turn,drive).forEach(([u,v,z],i)=>{
  part('screw',screw,u,v,z,{angle:angle+.53+i*.97+(40*PI/180)*(drive[i]??1)});
 });
}

export function addGland(gl,put,{x,y,dir}){
 const angle=(dir-1)*quarter;
 gl.mesh('galv/wall',m=>connector(m,true,true));
 put('galv/wall',x-35*cos(angle),y-35*sin(angle),centre,1,{angle,tilt:-quarter});
}
