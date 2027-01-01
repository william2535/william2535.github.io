// Fire training cable. All meshes are reusable and independent of the user's
// drawing coordinates. Only instance transforms and clipping change in flight.
const {PI,hypot,atan2,cos,sin}=Math;
const roll=-PI/2;
const smooth=(t,a=0,b=1)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const radius=3.65;
const red='#da2425',copper='#ec994f',brown='#ab6033',blue='#1294df';
const brass='#ffda45',steel='#a7b5c4',bright='#e4ecf0',shadow='#42505d';
const angle=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]);
const move=(p,d,n)=>[p[0]+d[0]*n,p[1]+d[1]*n];
const distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const direction=(a,b)=>{const n=distance(a,b);return [(b[0]-a[0])/n,(b[1]-a[1])/n]};
const entryDepth=8;
// On an addressable base the entry can be 20 units off centre to clear
// the address card. Leave the entire collar within that curved rim.
export const fireEntryDepth=16;

// The editable route stops at the housing. Extend a private copy into the
// enclosure so stripping leaves the whole visible run fully jacketed.
export function mountedRun(path,depth=entryDepth){
 const copy=path?.map(([x,y])=>[x,y])||[];
 for(const step of [1,-1]){
  const i=step===1?0:copy.length-1;
  for(let j=i+step;j>=0&&j<copy.length;j+=step){
   if(distance(path[i],path[j])<.1)continue;
   copy[i]=move(path[i],direction(path[j],path[i]),depth);
   break;
  }
 }
 return copy;
}

const tube=(m,x,r,y,z,c,len,n=16)=>m.tube([[x,y,z],[x+len,y,z]],r,c,n);
function part(gl,put,key,make,x,y,z,scale=1,attrs={}){
 const name='fp/'+key;
 gl.mesh(name,make);
 put(name,x,y,z,scale,attrs);
}

// Use a clipped length of stock rather than saving a new mesh on every
// pointer move. The cut end of the sheath has its own recessed insert.
function span(gl,put,a,b,z,r,colour,finish){
 const length=distance(a,b);
 if(length<.001)return;
 const heading=angle(a,b);
 for(let offset=0;offset<length;offset+=1024){
  const start=offset?move(a,direction(a,b),offset):a;
  part(gl,put,'stock/'+colour,m=>tube(m,0,r,0,0,colour,1024),
   start[0],start[1],z,1,{angle:heading,clip:[0,-8,Math.min(1024,length-offset),8],finish});
 }
}
function saddle(m){
 const roof=(a,b)=>[a,4.18*cos(b),4+4.18*sin(b)];
 for(let i=0;i<10;i++){
  const a=PI*i/10,b=PI*(i+1)/10;
  m.quad(roof(-3.4,a),roof(3.4,a),roof(3.4,b),roof(-3.4,b),i===4?bright:steel);
 }
 for(const s of [-1,1]){
  m.box(0,s*4.06,.5,6.8,.42,3.6,steel);
  m.box(0,s*6.2,0,6.8,4.5,.88,steel);
  m.cyl(0,s*8.4,0,3.4,.88,steel,3.4,12);
  m.screw(0,s*8.3,1.85,2.13,.36*s);
  m.tube(Array.from({length:11},(_,i)=>roof(s*3.15,PI*i/10)),.31,shadow,5);
 }
}
function outlet(m,reverse,length){
 for(const i of [-1,1]){
  const c=(reverse?-i:i)<0?brown:blue;
  const path=[[3.7,4.3],[5.5,4.3],[8,3.95],[13,2.1],[16,1.64],[18.6,1.6]];
  m.tube(path.map(([x,y])=>[x*length/18,y*i,0]),1.47,c,12);
  tube(m,0,.9,4.3*i,0,copper,3.8*length/18,10);
 }
}
function bend(m,r,cableRadius,colour){
 const path=[0,.002,...Array.from({length:11},(_,i)=>(i+1)*PI/24),PI/2-.002,PI/2];
 m.tube(path.map(a=>[r*sin(a),r*(1-cos(a)),0]),cableRadius,colour,16);
}
function joint(m,r,colour){
 const profile=Array.from({length:9},(_,i)=>[r*sin(i*PI/8),-r*cos(i*PI/8)]);
 m.lathe(0,0,profile,colour,14);
}

// Fit a tangent arc at each right angle, retaining room for short returns.
// Freely drawn bends follow a quadratic through the selected waypoint.
function layout(points,extension=0){
 const path=[];
 for(const point of points){
  if(!point||!Number.isFinite(point[0])||!Number.isFinite(point[1]))continue;
  const p=path.at(-1);
  if(p&&distance(p,point)<.1)continue;
  if(path.length>=2){
   const u=direction(path.at(-2),p),v=direction(p,point);
   if(u[0]*v[0]+u[1]*v[1]>.99999)path.pop();
  }
  path.push(point);
 }
 const legs=[],arcs=[],joins=[];
 let start=path[0];
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],p=path[i],b=path[i+1];
  const u=direction(a,p),v=direction(p,b);
  // The extension inside a box must not change an existing bend radius.
  const limit=.45*Math.min(distance(a,p)-(i===1?extension:0),
   distance(p,b)-(i===path.length-2?extension:0));
  const dot=u[0]*v[0]+u[1]*v[1];
  const r=[18,14,10,7,5].find(r=>r<=limit);
  if(r&&Math.abs(dot)<.0005){
   const entry=move(p,u,-r),exit=move(p,v,r);
   legs.push([start,entry]);
   const origin=u[0]*v[1]>u[1]*v[0]?entry:exit;
   arcs.push([origin,angle(origin,p),r]);
   start=exit;
  }else if(limit>4&&dot>-.92){
   const d=Math.min(16,limit),left=move(p,u,-d),right=move(p,v,d);
   legs.push([start,left]);joins.push(left);start=left;
   for(let j=1;j<=5;j++){
    const t=j/5,s=1-t;
    const q=left.map((x,k)=>s*s*x+2*s*t*p[k]+t*t*right[k]);
    legs.push([start,q]);joins.push(q);start=q;
   }
  }else{
   legs.push([start,p]);joins.push(p);start=p;
  }
 }
 if(path.length>=2)legs.push([start,path.at(-1)]);
 return {legs,arcs,joins};
}

const fire={colour:red,preview:'#fd7b48',selected:'#f43929',dim:'#c33436',key:'pair',outlet,cutback:18};
export function addSheath(gl,put,points,{selected=false,dim=false,strip=0,preview=false,clips=[],mounted=false,glands=false,depth=entryDepth}={},profile=fire){
 const {legs,arcs,joins}=layout(points,mounted?depth:0);
 if(!legs.length)return;
 const colour=preview?profile.preview:selected?profile.selected:dim?profile.dim:profile.colour;
 const finish=selected?.19:preview?.27:mounted?.13:.05;
 const layers=[[colour,radius,4,finish]];
 if(selected||preview)layers.unshift([brass,5.36,.3,.44]);
 const cut=preview?0:smooth(strip);
 const entryZ=glands?10:4;
 const room=legs.map(([a,b])=>distance(a,b));
 // Stop at the first bend. On a short link shorten both tails equally.
 for(const last of [false,true]){
  const leg=last?legs.length-1:0;
  const [a,b]=legs[leg],end=last?b:a,other=last?a:b;
  const max=Math.min(mounted?5:profile.cutback,room[leg]*(legs.length===1?.32:.68));
  const exposed=cut*max;
  const neck=move(end,direction(end,other),exposed);
  legs[leg][last?1:0]=neck;
  const heading=angle(end,other);
  if(glands){
   // Lift the jacket off the board into the compression seal. The
   // spring between saddle and hub sits outside the sealed socket.
   const lift=Math.min(12,Math.floor((room[leg]-depth*(legs.length===1?2:1))*.45));
   const run=Math.max(1,lift);
   const port=move(end,direction(end,other),depth+run);
   legs[leg][last?1:0]=port;
   const size=Math.floor(exposed);
   part(gl,put,'gland/'+[colour,run,size,depth].join('/'),m=>{
    const knots=[[size,0,10],[depth,0,10]];
    for(let i=1;i<=8;i++){
     const t=i/8;
     knots.push([depth+t*run,0,10-6*t*t*(3-2*t)]);
    }
    m.tube(knots,radius,colour,18);
   },end[0],end[1],0,1,{angle:heading,finish});
  }
  if(exposed>.08){
   // Preserve the lead spacing at the box lip, even at short doglegs.
   // The full-scale terminal dress joins these exact two positions.
   const length=Math.ceil(exposed);
   part(gl,put,profile.key+'/'+last+'/'+length,m=>profile.outlet(m,last,length),end[0],end[1],entryZ,1,
    {angle:heading,finish:.2,clip:[0,-14,exposed+.1,14]});
   part(gl,put,'collar',m=>m.ring(0,0,-.21,3.13,3.66,.58,'#d9d6c6',0,2*PI,20),
    neck[0],neck[1],entryZ,1,{tilt:roll,angle:heading});
  }else if(last){
   part(gl,put,'cut/'+colour,m=>m.cyl(0,0,-.01,radius,.1,colour,radius,16),
    neck[0],neck[1],entryZ,1,{tilt:roll,angle:heading});
  }
 }
 for(const [tone,r,z,shine] of layers){
  for(const [a,b] of legs)span(gl,put,a,b,z,r,tone,shine);
  for(const [p,angle,size] of arcs){
   part(gl,put,'arc/'+size+'/'+tone,m=>bend(m,size,r,tone),p[0],p[1],z,1,{angle,finish:shine});
  }
  for(const p of joins)part(gl,put,'joint/'+tone,m=>joint(m,r,tone),p[0],p[1],z,1,{finish:shine});
 }
 if(preview)return;
 // Only user-fitted (or example) saddles remain on the board.
 for(const {x,y,angle=0,scale=1} of clips){
  part(gl,put,'saddle',saddle,x,y,0,scale,{angle});
 }
}

// Shared mechanical parts of the two cable preparation views.
export {smooth,saddle,die as stripJaw};

// Keep the board camera still. Close the jaws around the real end of
// each run, pull off the cut sleeve and lift the tool clear of the box.
export function stripping(gl,add,path,t,axis,colour=red){
 const grasp=smooth(t,.06,.23)*(1-smooth(t,.74,.9));
 const lift=1-smooth(t,0,.2)*(1-smooth(t,.73,1));
 const pull=10*smooth(t,.24,.72);
 for(const end of [false,true]){
  const [x,y]=path.at(end?-1:0),[u,v]=path.at(end?-2:1);
  const angle=Math.atan2(y-v,x-u),c=Math.cos(angle),s=Math.sin(angle);
  const along=pull-5,depth=axis+lift*37;
  for(const side of [-1,1]){
   const key='strip-jaw/'+side;
   gl.mesh(key,m=>die(m,side));
   const gap=side*(3+16*(1-grasp)),reach=along+3;
   add(key,x+c*reach-s*gap,y+s*reach+c*gap,depth-4,.39,{angle});
  }
  if(pull>0&&t<.92){
   const key='strip-sleeve/'+colour;
   gl.mesh(key,m=>m.ring(0,0,0,3.2,3.69,5,colour,0,PI*2,18));
   add(key,x+c*along,y+s*along,depth,1,{angle,tilt:roll});
  }
 }
}

// The enlarged cutaway uses a single fixed frame. The gripping carriage
// travels along the cable, leaving the inner pair in the stationary clamp.
const axisZ=10.6,split=-18,tip=45,breakout=32;
const graphite='#202d38',inset='#121b22',amber='#ffcd28';
function jacket(m,length){
 tube(m,0,10.2,0,0,red,length,48);
 // A shallow extrusion seam at the lower edge catches the workshop light.
 tube(m,0,.13,7.6,6.73,'#ed4741',length,6);
 tube(m,0,.1,-7.6,6.78,'#b41d29',length,6);
}
function fixedCable(m){
 jacket(m,142);
 m.text('FIRE ALARM',108,.12,10.29,4.6,'#ffe0ca',0,38);
 for(const x of [88,128])m.box(x,0,10.2,1.1,3.4,.15,'#f2cbbc');
}
function jacketOffcut(m){
 jacket(m,tip-split);
 m.text('2 CORE',43,.1,10.3,4.4,'#ffe0ca',0,23);
}
function foil(m){
 // Restrict the metallic screen to the jacket rim. The exercise models
 // the two insulated cores only.
 m.ring(0,0,0,8.12,9.43,2.9,'#bdc5ca',0,2*PI,40);
 m.ring(0,0,2.86,8.18,9.43,.32,bright,0,2*PI,40);
 for(let j=0;j<16;j++){
  const a=j*PI/8;
  m.box(9.4*cos(a),9.4*sin(a),.08,.32,1.8,2.83,j%2?steel:bright,a);
 }
}
function die(m,side){
 const s=side;
 // Die shoe, retaining plate, shouldered blade and the sliding grip pad.
 const box=(x,y,z,w,h,d,c)=>m.box(x,s*y,z,w,h,d,c);
 const pin=(x,y,r)=>{
  m.cyl(x,s*y,21.6,r+.75,.66,inset,r+.75,20);
  m.screw(x,s*y,23.06,r,.35*s);
 };
 box(2,35,0,16,52,14,graphite);
 box(2,32,14,12,39,.82,inset);
 for(const x of [-4.1,8.1])box(x,37,14,1.8,36,1.4,steel);
 box(2,42,15,5.1,46,2.4,shadow);
 for(let j=0;j<7;j++)box(2,30+j*3.5,17.4,4.7,1,.42,steel);
 box(2,15.5,0,21,19.6,17.8,shadow);
 box(2,15.5,17.8,21,19.6,1.6,graphite);
 box(2,18.7,19.4,20.9,11,2.2,amber);
 box(2,23.6,21.6,20.9,1,.6,'#c48d10');
 for(const x of [-4.1,8.1])pin(x,18.7,1.8);
 box(2,15.5,21.6,5.3,.48,.2,'#ffeb7e');
 box(5,5,5,11.8,9,12.6,graphite);
 box(5,5,17.6,11.8,8.8,2.6,steel);
 for(let j=0;j<6;j++)box(j*1.9+.25,2.8,20.2,.8,4.3,.7,shadow);
 box(-4.9,5,2.3,6.2,9.7,18.1,steel);
 box(-7.65,3.85,20.4,.7,7.75,.38,bright);
 box(-2.45,4.5,20.4,1.2,8.8,.36,'#768a98');
 box(-4.9,.55,20.4,6.1,.76,.38,bright);
 box(2,10.7,19.4,18.5,2.4,1.4,shadow);
 for(let j=0;j<9;j++)box((j-4)*1.9+2,10.7,20.8,.89,1.24,.21,inset);
}
function coreDie(m){
 m.box(8,0,5.9,16,9,11,graphite);
 m.box(8,0,16.9,16,9,1.2,steel);
 m.box(0,0,4,1.05,18,14.2,bright);
 m.box(1.2,0,16.9,1.58,17.5,1.2,shadow);
 for(const s of [-1,1]){
  m.box(8,s*6.9,6,13,5.2,10.9,graphite);
  m.box(8,s*6.9,16.9,13,5.2,1.05,steel);
  m.box(7.25,s*4.2,18,.7,8,1,shadow);
 }
 m.screw(10.7,0,19.3,2.8,-.29);
}
function tipMetal(m){
 tube(m,0,1.74,0,0,'#c3702e',13,24);
 // Facets on the cut surface and highlights on drawn copper.
 for(let j=0;j<10;j++){
  const a=j*PI/5;
  tube(m,0,.27,1.51*cos(a),1.51*sin(a),j%3===0?'#ffb874':copper,13,8);
 }
}
function spreadCore(m,side,spread){
 const path=[];
 for(let i=0;i<=22;i++){
  const u=i/22,x=split-1+(breakout-split+1)*u;
  const y=side*(4.32+8.04*spread*smooth(u,.03,.89));
  path.push([x,y,0]);
 }
 m.tube(path,3.7,side<0?brown:blue,24);
}
export function stripDetail(gl,put,t){
 const emit=(key,build,x,y=0,z=axisZ,scale=1,more={})=>part(gl,put,'detail/'+key,build,x,y,z,scale,more);
 const pull=smooth(t,.16,.44);
 const sheathX=split+pull*146;
 const spread=smooth(t,.34,.57);
 const carriage=smooth(t,.67,.921);
 const endX=breakout+carriage*100;
 const distanceToJaw=(1-smooth(t,.01,.134))*65;
 const distanceToTips=(1-smooth(t,.492,.65))*64;
 emit('jacket',fixedCable,split-142);
 emit('saddle',saddle,-83,0,0,2.56);
 emit('screen',foil,split-.09,0,axisZ,1,{tilt:roll});
 // Only the bending portion changes shape. Quantised frames keep mobile
 // buffer use bounded even if the animation is scrubbed or repeated.
 const step=Math.round(24*spread);
 for(const s of [-1,1]){
  const y=s*(4.32+8.04*spread);
  emit('inner/'+s+'/'+step,m=>spreadCore(m,s,step/24),0,0,axisZ,1,{finish:.086});
  emit('copper',tipMetal,breakout,y,axisZ,1,{finish:.16});
  if(carriage<1){
   emit('sleeve/'+s,m=>tube(m,0,3.7,0,0,s<0?brown:blue,13,24),endX,y);
  }
 }
 if(pull<1){
  emit('offcut',jacketOffcut,sheathX);
  if(t>0)for(const s of [-1,1]){
   emit('jaw/'+s,m=>die(m,s),sheathX+8,s*(7.95+distanceToJaw),0);
  }
 }
 if(t>.492&&carriage<1){
  emit('bridge',coreDie,endX+(1-smooth(t,.51,.637))*101,0,0);
  for(const s of [-1,1]){
   emit('jaw/'+s,m=>die(m,s),endX+5.76,s*(14.18+distanceToTips),4,.72);
  }
 }
}
