// Small software renderer for devices without WebGL 2. The same 3D parts,
// terminal projections, depth ordering and pointer targets work in either mode.
import {woodTexture,boardSpan,isWood} from './lab-surface.mjs';
import {geometry} from './lab-mesh.mjs';

export function canvas3D(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas unavailable');
 const parts=new Map();
 const mesh=(key,build)=>{if(!parts.has(key))parts.set(key,geometry(build));return key};
 const corners=new Float64Array(21);
 let img,depth,shadow;
 function draw(items,view){
  const w=view.displayWidth??canvas.clientWidth,h=view.displayHeight??canvas.clientHeight;
  if(!w||!h)return;
  const wood=isWood(canvas);
  const {x=0,y=0,width,height,yaw=0,pitch=.4}=wood&&!view.allowTilt?{...view,yaw:0,pitch:0}:view;
  const scale=Math.min(w/width,h/height);
  // Bound work and memory on phones. Supersample smaller boards for fine labels.
  const d=Math.min(2,Math.sqrt(1140000/(w*h))),s=scale*d;
  const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));
  if(!img||W!==img.width||H!==img.height){
   canvas.width=W;canvas.height=H;
   img=ctx.createImageData(W,H);
   depth=new Float32Array(W*H);
   shadow=new Uint8Array(W*H);
  }
  const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const project=([X,Y,Z=0])=>[w*.5+scale*((X-x)*cs+Z*sn),h*.5+scale*((Y-y)*cp+sp*((X-x)*sn-Z*cs))];
  const B=img.data;
  depth.fill(-1e6);shadow.fill(0);
  const letters=[];
  for(const instance of items){
   const {key,x:ox=0,y:oy=0,z:oz=0,scale:k=1,angle=0,tilt=0,clip,finish=0}=instance;
   const {data:v,labels}=parts.get(key);
   const co=Math.cos(angle),si=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
   const X=ox-x,Y=oy-y;
   const left=clip?.[0]??-Infinity,top=clip?.[1]??-Infinity,right=clip?.[2]??Infinity,bottom=clip?.[3]??Infinity;
   for(let i=0;i<v.length;i+=27){
    if(clip&&(Math.min(v[i],v[i+9],v[i+18])>right||Math.max(v[i],v[i+9],v[i+18])<left||
     Math.min(v[i+1],v[i+10],v[i+19])>bottom||Math.max(v[i+1],v[i+10],v[i+19])<top))continue;
    for(let f=0;f<3;f++){
     const p=i+9*f,q=7*f;
     const u=v[p]*ct-v[p+2]*st;
     const a=X+k*(u*co-v[p+1]*si),b=Y+k*(u*si+v[p+1]*co),c=oz+k*(v[p]*st+v[p+2]*ct);
     const z=cs*c-sn*a;
     corners[q]=W*.5+s*(a*cs+c*sn);
     corners[q+1]=H*.5+s*(b*cp-z*sp);
     corners[q+2]=b*sp+z*cp;
     const normal=v[p+3]*ct-v[p+5]*st;
     const nx=normal*co-v[p+4]*si,ny=normal*si+v[p+4]*co,nz=v[p+3]*st+v[p+5]*ct;
     const raw=nz*.865-.31*nx-.405*ny;
     const light=cs*cp<0?Math.abs(raw):Math.max(0,raw);
     const reflection=Math.max(0,nz*.968-.15*nx-.2*ny);
     corners[q+3]=.58+.435*light+.08*Math.pow(reflection,18)+finish*.15;
     corners[q+4]=v[p];corners[q+5]=v[p+1];corners[q+6]=c;
    }
    const ax=corners[0],ay=corners[1],az=corners[2],bx=corners[7]-ax,by=corners[8]-ay,cx=corners[14]-ax,cy=corners[15]-ay;
    const det=bx*cy-by*cx;
    if(Math.abs(det)<.001)continue;
    const x1=Math.max(0,Math.ceil(ax+Math.min(0,bx,cx))),x2=Math.min(W-1,Math.floor(ax+Math.max(0,bx,cx)));
    const y1=Math.max(0,Math.ceil(ay+Math.min(0,by,cy))),y2=Math.min(H-1,Math.floor(ay+Math.max(0,by,cy)));
    if(x1>x2||y1>y2)continue;
    const du=cy/det,dv=-by/det;
    const br=v[i+6]*255,bg=v[i+7]*255,bb=v[i+8]*255;
    for(let j=y1;j<=y2;j++){
     let u=((x1-ax)*cy-(j-ay)*cx)/det,vv=((j-ay)*bx-(x1-ax)*by)/det;
     for(let l=j*W+x1,last=j*W+x2;l<=last;l++,u+=du,vv+=dv){
      if(u<-.00001||vv<-.00001||u+vv>1.00001)continue;
      const t=1-u-vv;
      const z=t*az+u*corners[9]+vv*corners[16];
      if(z<depth[l])continue;
      if(clip){
       const a=t*corners[4]+u*corners[11]+vv*corners[18],b=t*corners[5]+u*corners[12]+vv*corners[19];
       if(a<left||a>right||b<top||b>bottom||t*corners[6]+u*corners[13]+vv*corners[20]<-1)continue;
      }
      depth[l]=z;
      const light=t*corners[3]+u*corners[10]+vv*corners[17];
      B[l*4]=br*light;B[l*4+1]=bg*light;B[l*4+2]=bb*light;B[l*4+3]=255;
     }
    }
   }
   if(cs*cp>.07)for(const l of labels){
    if(l.x<left||l.x>right||l.y<top||l.y>bottom||l.h*k*s<2)continue;
    const u=l.x*ct-l.z*st,h=oz+k*(l.x*st+l.z*ct);
    const a=X+k*(u*co-l.y*si),b=Y+k*(u*si+l.y*co),z=cs*h-sn*a;
    letters.push([l,W*.5+s*(a*cs+h*sn),H*.5+s*(b*cp-z*sp),b*sp+z*cp,k*s,angle,tilt]);
   }
  }
  const off=Math.ceil(d*7),offset=off*(2*W+1);
  for(let j=0;j<depth.length-offset;j++)if(depth[j]>-1e6&&j%W+off<W)shadow[j+offset]=1;
  const grid=Math.max(15,Math.round(29*d));
  const surface=wood?woodTexture():null;
  const unit=wood?surface.size/boardSpan:0;
  const back=cs*cp<=0;
  // Invert the camera transform on the z=-1 mounting plane. The grain
  // moves with the workpiece, including during scripted test animations.
  const step=1/(s*cs),slope=sn*sp/cp;
  const start=(sn-W*.5/s)/cs;
  for(let j=0;j<H;j++){
   for(let i=0;i<W;i++){
    const l=j*W+i;
    if(depth[l]>-1e6)continue;
    if(wood&&!back){
     const dx=start+i*step;
     const X=x+dx,Y=y+((j-H*.5)/s-sp*cs)/cp-dx*slope;
     const k=(Math.floor(unit*X)&(surface.size-1))+(Math.floor(unit*Y)&(surface.size-1))*surface.size;
     const dim=(shadow[l]?.55:1)*(1-.14*Math.min(1,(X*X+Y*Y)/300000));
     const q=k*4,a=l*4;
     B[a]=surface.pixels[q]*dim;B[a+1]=surface.pixels[q+1]*dim;
     B[a+2]=surface.pixels[q+2]*dim;B[a+3]=255;
     continue;
    }
    const shade=back?-5:(i%grid===0||j%grid===0?5:0)-(shadow[l]?12:0);
    B[l*4]=22+shade;B[l*4+1]=30+shade;B[l*4+2]=38+shade;B[l*4+3]=255;
   }
  }
  ctx.putImageData(img,0,0);
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [l,X,Y,z,r,angle,tilt] of letters){
   if(X<0||X>=W||Y<0||Y>=H||depth[Math.round(Y)*W+Math.round(X)]>z+1.5)continue;
   if(tilt){
    const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    ctx.setTransform((cs*ca*ct+sn*st)*r,(sa*ct*cp+sp*(sn*ca*ct-cs*st))*r,
     -cs*sa*r,(cp*ca-sp*sn*sa)*r,X,Y);
    ctx.rotate(l.angle);
   }else{
    ctx.setTransform(cs*r,sn*sp*r,0,cp*r,X,Y);
    ctx.rotate(l.angle+angle);
   }
   ctx.font=(l.bold?'700':'500')+' 48px Arial, sans-serif';
   ctx.fillStyle=l.col;
   ctx.scale(l.h/48,l.h/48);
   ctx.fillText(l.str,0,0,Number.isFinite(l.width)?l.width*48/l.h:1e4);
  }
  ctx.resetTransform();
  return {scale,project};
 }
 return {mesh,draw,dispose(){parts.clear();img=depth=shadow=null}};
}
