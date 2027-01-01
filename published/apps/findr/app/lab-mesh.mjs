// Millimetres. The board is in XY and positive Z points towards the viewer.
const {sin,cos,PI,hypot}=Math, TAU=2*PI;
const normal=([x,y,z])=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]};
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const colours=new Map();
function rgb(col){
 if(!colours.has(col)){
  if(!/^#[0-9a-f]{6}$/i.test(col))throw Error('Invalid surface '+col);
  colours.set(col,[1,3,5].map(n=>parseInt(col.slice(n,n+2),16)/255));
 }
 return colours.get(col);
}
export function geometry(build){
 let data=new Float32Array(65536),offset=0;
 const labels=[];
 function vertex(p,n,c){
  if(offset+9>data.length){const d=new Float32Array(data.length*2);d.set(data);data=d}
  data[offset++]=p[0];data[offset++]=p[1];data[offset++]=p[2];
  data[offset++]=n[0];data[offset++]=n[1];data[offset++]=n[2];
  data[offset++]=c[0];data[offset++]=c[1];data[offset++]=c[2];
 }
 function tri(a,b,c,col){
  const n=normal(cross(minus(b,a),minus(c,a))),r=rgb(col);
  vertex(a,n,r);vertex(b,n,r);vertex(c,n,r);
 }
 function quad(a,b,c,d,col){
  const n=normal(cross(minus(b,a),minus(d,a))),r=rgb(col);
  vertex(a,n,r);vertex(b,n,r);vertex(c,n,r);vertex(a,n,r);vertex(c,n,r);vertex(d,n,r);
 }
 function box(x,y,z,w,h,d,col,rot=0){
  const u=cos(rot)*w*.5,v=sin(rot)*w*.5,t=cos(rot)*h*.5,s=sin(rot)*h*.5;
  const lo=[[x-u+s,y-v-t,z],[x+u+s,y+v-t,z],[x+u-s,y+v+t,z],[x-u-s,y-v+t,z]];
  const hi=lo.map(([a,b])=>[a,b,z+d]);
  quad(...hi,col);quad(...lo.slice().reverse(),col);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],col)}
 }
 function lathe(x,y,profile,col,segments=64,start=0,stop=TAU){
  const c=rgb(col);
  for(let i=1;i<profile.length;i++){
   const [r,z]=profile[i-1],[R,Z]=profile[i],len=hypot(r-R,z-Z);
   if(!len||(r===0&&R===0))continue;
   let a,b,n;
   for(let j=0;j<=segments;j++){
    const ang=start+(stop-start)*j/segments,u=cos(ang),v=sin(ang);
    const t=[x+r*u,y+r*v,z],p=[x+R*u,y+R*v,Z],q=[u*(Z-z)/len,v*(Z-z)/len,(r-R)/len];
    if(j){
     if(r){vertex(a,n,c);vertex(t,q,c);vertex(p,q,c)}
     if(R){vertex(a,n,c);vertex(p,q,c);vertex(b,n,c)}
    }
    a=t;b=p;n=q;
   }
  }
 }
 function cyl(x,y,z,r,d,c,t=r,s=48){lathe(x,y,[[0,z],[r,z],[t,z+d],[0,z+d]],c,s)}
 function ring(x,y,z,i,r,h,c,a=0,b=TAU,s=64){
  lathe(x,y,[[i,z],[r,z],[r,z+h],[i,z+h],[i,z]],c,s,a,b);
  if(Math.abs(b-a)<TAU-.001){
   for(const u of [a,b]){
    const p=(r,z)=>[x+r*cos(u),y+r*sin(u),z];
    const ps=[p(i,z),p(r,z),p(r,z+h),p(i,z+h)];
    quad(...(u===a?ps:ps.reverse()),c);
   }
  }
 }
 function tube(path,r,col,sides=10){
  const c=rgb(col);let prev,axis;
  path.forEach((p,i)=>{
   const dir=normal(minus(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]));
   axis=axis||(Math.abs(dir[2])<.9?[0,0,1]:[0,1,0]);
   const second=normal(cross(dir,axis));axis=normal(cross(second,dir));
   const around=[];
   for(let j=0;j<sides;j++){
    const a=j*TAU/sides;
    const n=axis.map((v,k)=>v*cos(a)+second[k]*sin(a));
    around.push([n.map((v,k)=>p[k]+v*r),n]);
   }
   if(i)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    for(const v of [prev[j],prev[k],around[j],prev[k],around[k],around[j]])vertex(v[0],v[1],c);
   }
   if(i===0||i===path.length-1)for(let j=0;j<sides;j++)tri(p,around[j][0],around[(j+1)%sides][0],col);
   prev=around;
  });
 }
 function screw(x,y,z,r,a=0){
  lathe(x,y,[[r*1.03,z-r*.48],[r*1.03,z-r*.23],[r*.83,z],[0,z]],'#c6ccd1',24);
  for(let i=0;i<2;i++){
   const l=i?1.1:1.64;
   box(x,y,z+.018,r*l,r*.27,.045,'#53585b',a+i*PI/2);
   box(x,y,z+.067,r*(l-.11),r*.16,.045,'#1a2024',a+i*PI/2);
  }
 }
 function text(str,x,y,z,h,col,angle=0,width=Infinity,bold=true){
  labels.push({str:String(str),x,y,z:z+.075,h,col,angle,width,bold});
 }
 build({box,cyl,ring,lathe,tube,screw,text,tri,quad});
 return {data:data.slice(0,offset),labels};
}
export function labelAtlas(labels){
 if(!labels.length)return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 let u=0,v=0,H=0;
 const cells=labels.map(l=>{
  const font=(l.bold?'700':'500')+' 48px Arial, sans-serif';
  ctx.font=font;
  const length=Math.ceil(ctx.measureText(l.str).width+8);
  if(u+length>2048){u=0;v+=68}
  const cell={...l,font,length,u,v};u+=length+8;H=v+68;return cell;
 });
 canvas.width=2048;canvas.height=H;
 const verts=[];ctx.textBaseline='middle';ctx.textAlign='center';
 for(const {x,y,z,h,col,angle,width,u,v,str,length,font} of cells){
  ctx.font=font;ctx.fillStyle=col;ctx.fillText(str,u+length*.5,v+34);
  const w=Math.min(length*h/48,width),cs=cos(angle),sn=sin(angle);
  for(const [a,b] of [[0,0],[0,1],[1,1],[1,1],[1,0],[0,0]]){
   const X=(a-.5)*w,Y=(b-.5)*h*64/48;
   verts.push(x+X*cs-Y*sn,y+X*sn+Y*cs,z,0,0,1,(u+a*length)/2048,(v+2+b*64)/H,-1);
  }
 }
 return {canvas,data:new Float32Array(verts)};
}
