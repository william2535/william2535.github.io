// Small software renderer for devices without WebGL 2. The same 3D parts,
// terminal projections, depth ordering and pointer targets work in either mode.
import {woodTexture,boardSpan,isWood,mountingBoard,boardGrid,gridStep} from './lab-surface.mjs?findr_release=pair-4';
import {geometry} from './lab-mesh.mjs';

// Reconstruct world height from each visible device pixel. Project it
// onto the wood with the same oblique light as the GPU. This keeps
// shadows attached to the board as the camera orbits.
function cast(depth,shadow,W,H,s,cs,sn,cp,sp,centerX,centerY){
 const u=(.34*cs-sn)*s,v=(.49*cp+sp*(.34*sn+cs))*s;
 for(let j=0;j<H;j++){
  const start=1-(sn*centerX+(j-centerY)*cs*sp)/s;
  for(let i=0;i<W;i++){
   const z=depth[j*W+i];
   if(z<=-1e6)continue;
   const height=start+i*sn/s+cs*cp*z;
   const x=Math.round(i+u*height),y=Math.round(j+v*height);
   if(height<0||x<0||x>=W-1||y<0||y>=H-1)continue;
   const p=y*W+x;
   shadow[p]=shadow[p+1]=shadow[p+W]=shadow[p+W+1]=1;
  }
 }
}

// Match the shader's antialiased line profile on exposed board pixels.
function gridInk(mm,pitch,minor,major){
 const pos=mm/gridStep,nearest=Math.round(pos);
 const coverage=1-Math.abs(pos-nearest)*pitch;
 return coverage>0?coverage*(nearest%5?minor:major):0;
}

export function canvas3D(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)throw Error('Canvas unavailable');
 const parts=new Map();
 const mesh=(key,build)=>{if(!parts.has(key))parts.set(key,geometry(build));return key};
 function replaceMesh(key,build,signature){
  const prev=parts.get(key);
  if(!prev||prev.signature!==signature)parts.set(key,{...geometry(build),signature});
  return key;
 }
 const corners=new Float64Array(21);
 let img,depth,shadow;
 function draw(items,view){
  const w=view.displayWidth??canvas.clientWidth,h=view.displayHeight??canvas.clientHeight;
  if(!w||!h)return;
  const wood=isWood(canvas);
  const {x=0,y=0,dx=0,dy=0,width,height,yaw=0,pitch=.4}=view;
  const scale=Math.min(w/width,h/height);
  // Bound work and memory on phones. Supersample smaller boards for fine labels.
  const density=Math.min(3,Math.max(2,globalThis.devicePixelRatio||1));
  const d=Math.min(density,Math.sqrt((density>2?2400000:1140000)/(w*h))),s=scale*d;
  const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));
  if(!img||W!==img.width||H!==img.height){
   canvas.width=W;canvas.height=H;
   img=ctx.createImageData(W,H);
   depth=new Float32Array(W*H);
   shadow=new Uint8Array(W*H);
  }
  const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const centerX=W*.5+dx*d,centerY=H*.5+dy*d;
  const project=([X,Y,Z=0])=>[w*.5+dx+scale*((X-x)*cs+Z*sn),h*.5+dy+scale*((Y-y)*cp+sp*((X-x)*sn-Z*cs))];
  const B=img.data;
  const previews=items.filter(p=>p.ghost);
  B.fill(0);depth.fill(-1e6);if(wood||previews.length)shadow.fill(0);
  const letters=[];
  const box=wood?mountingBoard(mesh,view):null;
  const texture=wood?woodTexture():null;
  const unit=wood?texture.size/boardSpan:0;
  const back=cs*cp<=0;
  const grid=wood&&view.grid&&boardGrid(scale,cs,sn,cp,sp);
  const solid=previews.length?items.filter(p=>!p.ghost):items;
  const list=wood?[...solid,box.screws,box.plate]:solid;
  if(previews.length)list.push(...previews);
  let first=H,lastRow=-1;
  for(const instance of list){
   const {key,x:ox=0,y:oy=0,z:oz=0,scale:k=1,angle=0,tilt=0,clip,finish=0,ghost}=instance;
   const ply=finish===-2;
   if(ply&&!back)cast(depth,shadow,W,H,s,cs,sn,cp,sp,centerX,centerY);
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
     corners[q]=centerX+s*(a*cs+c*sn);
     corners[q+1]=centerY+s*(b*cp-z*sp);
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
    if(Math.abs(det)<.001||ply&&det<0)continue;
    const x1=Math.max(0,Math.ceil(ax+Math.min(0,bx,cx))),x2=Math.min(W-1,Math.floor(ax+Math.max(0,bx,cx)));
    const y1=Math.max(0,Math.ceil(ay+Math.min(0,by,cy))),y2=Math.min(H-1,Math.floor(ay+Math.max(0,by,cy)));
    if(x1>x2||y1>y2)continue;
    const du=cy/det,dv=-by/det;
    const br=v[i+6]*255,bg=v[i+7]*255,bb=v[i+8]*255;
    const luma=ghost?.25*br+.63*bg+.12*bb:0;
    if(ghost){first=Math.min(first,y1);lastRow=Math.max(lastRow,y2)}
    const side=ply&&Math.abs(v[i+5])<.99;
    const sheen=side?.81+.32*Math.max(0,v[i+5]*.865-v[i+3]*.31-v[i+4]*.405):1;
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
      if(ply){
       const X=t*corners[4]+u*corners[11]+vv*corners[18];
       const Y=t*corners[5]+u*corners[12]+vv*corners[19];
       const tx=side?X+Y:back?X+118:X;
       const ty=side?4*(t*corners[6]+u*corners[13]+vv*corners[20]):back?Y+245:Y;
       const mask=texture.size-1;
       const q=((Math.floor(unit*tx)&mask)+(Math.floor(unit*ty)&mask)*texture.size)*4;
       const cover=back?0:.5*shadow[l]+.125*((shadow[l-1]||0)+(shadow[l+1]||0)+(shadow[l-W]||0)+(shadow[l+W]||0));
       const light=side?sheen:.99-.08*Math.min(1,(X*X+Y*Y)/300000);
       let gain=light*(1-.48*cover)/255;
       if(grid&&!side){
        const a=gridInk(X,grid[0],grid[2],grid[3]),b=gridInk(Y,grid[1],grid[2],grid[3]);
        gain*=1-Math.max(a,b);
       }
       B[l*4]=texture.pixels[q]*br*gain;B[l*4+1]=texture.pixels[q+1]*bg*gain;
       B[l*4+2]=texture.pixels[q+2]*bb*gain;B[l*4+3]=255;
       continue;
      }
      const light=t*corners[3]+u*corners[10]+vv*corners[17];
      // The wood shadow pass is finished (its mask only contains 0 or 1).
      // Reuse the other 254 levels for the nearest preview surface.
      if(ghost){shadow[l]=2+Math.min(253,luma*light);continue}
      B[l*4]=br*light;B[l*4+1]=bg*light;B[l*4+2]=bb*light;B[l*4+3]=255;
     }
    }
   }
   if(cs*cp>.07)for(const l of labels){
    if(l.x<left||l.x>right||l.y<top||l.y>bottom||l.h*k*s<2)continue;
    const u=l.x*ct-l.z*st,h=oz+k*(l.x*st+l.z*ct);
    const a=X+k*(u*co-l.y*si),b=Y+k*(u*si+l.y*co),z=cs*h-sn*a;
    letters.push([l,centerX+s*(a*cs+h*sn),centerY+s*(b*cp-z*sp),b*sp+z*cp,k*s,angle,tilt,ghost]);
   }
  }
  for(let i=first*W,end=(lastRow+1)*W;i<end;i++){
   if(shadow[i]<2)continue;
   const p=i*4,light=(shadow[i]-2)/253,alpha=.76-.1*light;
   // ImageData is unpremultiplied. Leave blank OLED pixels translucent.
   const weight=B[p+3]?alpha:1;
   B[p]=B[p]*(1-weight)+(2+21*light)*weight;
   B[p+1]=B[p+1]*(1-weight)+(31+209*light)*weight;
   B[p+2]=B[p+2]*(1-weight)+(64+191*light)*weight;
   if(!B[p+3])B[p+3]=255*alpha;
  }
  ctx.putImageData(img,0,0);
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [l,X,Y,z,r,angle,tilt,ghost] of letters){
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
   ctx.globalAlpha=ghost?.76:1;
   ctx.scale(l.h/48,l.h/48);
   ctx.fillText(l.str,0,0,Number.isFinite(l.width)?l.width*48/l.h:1e4);
  }
  ctx.resetTransform();ctx.globalAlpha=1;
  return {scale,project};
 }
 return {mesh,replaceMesh,draw,dispose(){parts.clear();img=depth=shadow=null}};
}
