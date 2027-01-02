import {woodTexture,boardSpan,isWood,mountingBoard,boardGrid,gridStep} from './lab-surface.mjs?findr_release=pair-4';
import {canvas3D} from './lab-canvas.mjs?findr_release=pair-4';
import {geometry,labelAtlas} from './lab-mesh.mjs';
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 tint;
uniform vec4 model;
uniform vec4 rot;
uniform vec4 cam;
uniform vec4 viewport;
uniform vec2 slide;
uniform vec4 light;
uniform bool shadowPass;
out vec3 c,n,p,shadow;
out vec2 local;
void main(){
 mat2 turn=mat2(rot.x,rot.y,-rot.y,rot.x);
 mat2 roll=mat2(rot.z,rot.w,-rot.w,rot.z);
 local=pos.xy;
 vec3 v=pos;
 v.xz=roll*v.xz;
 p=model.xyz+vec3(turn*v.xy,v.z)*model.w;
 c=tint;
 vec3 normal=norm;
 normal.xz=roll*normal.xz;
 n=vec3(turn*normal.xy,normal.z);
 shadow=vec3((p.xy-light.xy+p.z*vec2(.34,.49))*light.zw,.5-p.z/700.);
 if(shadowPass){gl_Position=vec4(shadow*2.-vec3(0.,0.,1.),1.);return;}
 vec3 q=p-vec3(viewport.xy,0.);
 vec2 xz=mat2(cam.x,-cam.y,cam.y,cam.x)*q.xz;
 vec2 yz=mat2(cam.z,cam.w,-cam.w,cam.z)*vec2(q.y,xz.y);
 gl_Position=vec4(xz.x*viewport.z+slide.x,-yz.x*viewport.w-slide.y,-yz.y/1600.,1.);
}`;
const frag=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 c,n,p,shadow;
in vec2 local;
uniform vec4 clipBox;
uniform bool shadowPass;
uniform int preview;
uniform float material;
uniform vec4 grid;
uniform sampler2D labels;
uniform sampler2D board;
uniform sampler2DShadow depthMap;
uniform vec4 cam;
uniform float texel;
out vec4 outColour;
float occlusion(vec3 sc,float bias){
 vec2 uv=sc.xy+.5;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 1.;
 float v=0.;
 for(int x=-1;x<=1;++x) for(int y=-1;y<=1;++y)
 v+=texture(depthMap,vec3(uv+vec2(x,y)*texel*1.17,sc.z-bias));
 return v/9.;
}
void main(){
 if(any(lessThan(local,clipBox.xy))||any(greaterThan(local,clipBox.zw)))discard;
 if(clipBox.x>-3999.&&p.z < -1.)discard;
 if(shadowPass||preview==1){outColour=vec4(1.);return;}
 if(c.z<0.){
  vec4 a=texture(labels,c.xy);
  if(a.a<.055)discard;
  outColour=vec4(a.rgb,preview==2?a.a*.76:a.a);return;
 }
 vec3 N=normalize(n);
 vec3 V=vec3(-cam.y*cam.z,cam.w,cam.x*cam.z);
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.34,-.49,1.));
 float lambert=max(0.,dot(N,L));
 float s=cam.x*cam.z>0.?occlusion(shadow,.00038+.00048*(1.-lambert)):1.;
 if(material < -1.5){
   bool side=abs(N.z)<.99;
   vec2 uv=side?vec2(local.x+local.y,p.z*4.):local+(N.z<0.?vec2(118.,245.):vec2(0.));
   vec3 wood=texture(board,uv/${boardSpan}.0).rgb*c;
   if(grid.w>0.&&n.z>.99){
    vec2 pos=local/${gridStep}.0,nearest=floor(pos+.5);
    vec2 ink=mix(grid.ww,grid.zz,step(vec2(.5),mod(nearest,5.)));
    ink*=max(vec2(0.),1.-abs(pos-nearest)*grid.xy);
    wood*=1.-max(ink.x,ink.y);
   }
   float light=side?.81+.32*lambert:.99-.08*smoothstep(80.,560.,length(local));
   outColour=vec4(wood*light*mix(.52,1.,s),1.);return;
 }
 vec3 H=normalize(V+L);
 float spec=pow(max(0.,dot(N,H)),32.);
 float rim=pow(max(0.,1.-dot(N,V)),3.);
 float fill=max(0.,dot(N,normalize(vec3(.68,.44,.46))));
 float specFactor=1.-smoothstep(.3,.92,c.r+c.g+c.b);
 float lum=.515+.408*lambert*s+.16*fill;
 vec3 value=c*lum+vec3(.95,.99,1.)*(spec*s*(.058+.12*specFactor)+rim*.115);
 value+=vec3(.01,.022,.037)*fill;
 if(material>0.)value=mix(value,c*1.23,material);
 if(preview==2){
  float light=clamp(dot(value,vec3(.25,.63,.12))+.16*rim,0.,1.);
  vec3 glass=mix(vec3(.008,.12,.25),vec3(.09,.94,1.),light);
  outColour=vec4(glass,.76-.1*light);
 }else outColour=vec4(value,1.);
}`;

export function view3D(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
 if(!gl)return canvas3D(canvas);
 const program=gl.createProgram();
 for(const [kind,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const uni=Object.fromEntries('cam clipBox model viewport slide light rot labels depthMap shadowPass material texel board preview grid'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]));
 const shadow=gl.createTexture(),fbo=gl.createFramebuffer(),size=devicePixelRatio>=2?2048:1536;
 const bind=t=>gl.bindTexture(gl.TEXTURE_2D,t);
 function texture(t,mode=gl.LINEAR){
  bind(t);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mode);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 texture(shadow);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer unavailable');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const dummy=gl.createTexture();texture(dummy);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
 gl.uniform1i(uni.labels,0);gl.uniform1i(uni.depthMap,1);gl.uniform1f(uni.texel,1/size);
 // The material texture is independent of both label atlases and shadows.
 let board;
 function bindBoard(){
  if(board)return;
  const {size:side,pixels}=woodTexture();
  gl.activeTexture(gl.TEXTURE2);
  board=gl.createTexture();texture(board,gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,side,side,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(uni.board,2);
  gl.activeTexture(gl.TEXTURE0);
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const parts=new Map();
 function buffer(data){
  const vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);
  }
  return {vao,buf,length:data.length/9};
 }
 function mesh(key,build){
  if(parts.has(key))return key;
  const {data,labels}=geometry(build),part=buffer(data);
  const atlas=labelAtlas(labels);
  if(atlas){
   part.print=buffer(atlas.data);
   part.texture=gl.createTexture();texture(part.texture,gl.LINEAR_MIPMAP_LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas.canvas);
   gl.generateMipmap(gl.TEXTURE_2D);
  }
  parts.set(key,part);return key;
 }
 let lastLight='';
 function release(part){
  for(const p of [part,part.print])if(p){gl.deleteBuffer(p.buf);gl.deleteVertexArray(p.vao)}
  if(part.texture)gl.deleteTexture(part.texture);
 }
 // Moving a fitting can generate hundreds of distinct wire shapes. Only
 // keep the latest shape for each live conductor, including its shadow.
 function replaceMesh(key,build,signature){
  const prev=parts.get(key);
  if(prev&&prev.signature===signature)return key;
  if(prev){release(prev);parts.delete(key)}
  mesh(key,build);
  parts.get(key).signature=signature;
  lastLight='';
  return key;
 }
 const full=[-4000,-4000,4000,4000];
 function emit(part){gl.bindVertexArray(part.vao);gl.drawArrays(gl.TRIANGLES,0,part.length)}
 function draw(items,cam){
  const w=cam.displayWidth??canvas.clientWidth,h=cam.displayHeight??canvas.clientHeight;if(!w||!h)return;
  // Render at the phone's native density, with a 4K budget for large
  // displays. Keep projections in CSS pixels so taps stay on the screws.
  const d=Math.min(devicePixelRatio||1,4,Math.sqrt(8294400/(w*h)));
  const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const wood=isWood(canvas);
  if(wood)bindBoard();
  const {yaw=0,pitch=.4,x=0,y=0,dx=0,dy=0,width,height}=cam;
  const scale=Math.min(w/width,h/height),cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const span=Math.max(width,height,cam.board?.width||0,cam.board?.height||0)*1.25;
  const grid=wood&&cam.grid&&boardGrid(scale,cs,sn,cp,sp);
  if(grid)gl.uniform4fv(uni.grid,grid);else gl.uniform4f(uni.grid,0,0,0,0);
  gl.uniform2f(uni.slide,2*dx/w,2*dy/h);
  gl.uniform4f(uni.cam,cs,sn,cp,sp);gl.uniform4f(uni.viewport,x,y,2*scale/w,2*scale/h);
  gl.uniform4f(uni.light,x,y,1/span,1/span);
  const previews=items.filter(p=>p.ghost);
  const solid=previews.length?items.filter(p=>!p.ghost):items;
  let sceneItems=solid;
  if(wood){
   const box=mountingBoard(mesh,cam);
   sceneItems=[box.plate,box.screws,...solid];
  }
  function scene(list,shadowPass=false,preview=0){
   gl.uniform1i(uni.shadowPass,shadowPass?1:0);
   gl.uniform1i(uni.preview,preview);
   for(const item of list){
    const {key,x=0,y=0,z=0,scale=1,angle=0,tilt=0,clip=full,finish=0}=item;
    const part=parts.get(key);
    if(!part)throw Error('Unknown part '+key);
    gl.uniform4f(uni.model,x,y,z,scale);gl.uniform4f(uni.rot,Math.cos(angle),Math.sin(angle),Math.cos(tilt),Math.sin(tilt));
    gl.uniform4fv(uni.clipBox,clip);gl.uniform1f(uni.material,finish);
    emit(part);
    if(!shadowPass&&preview!==1&&cs*cp>.07&&part.print){
     if(preview)gl.depthFunc(gl.LEQUAL);else gl.enable(gl.BLEND);
     bind(part.texture);emit(part.print);
     if(preview)gl.depthFunc(gl.EQUAL);else gl.disable(gl.BLEND);
    }
   }
  }
  const lightKey=JSON.stringify([solid,x,y,span]);
  if(lightKey!==lastLight){
   gl.activeTexture(gl.TEXTURE1);bind(null);gl.activeTexture(gl.TEXTURE0);bind(dummy);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,size,size);
   gl.clear(gl.DEPTH_BUFFER_BIT);scene(solid,true);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);lastLight=lightKey;
  }
  gl.activeTexture(gl.TEXTURE1);bind(shadow);gl.activeTexture(gl.TEXTURE0);bind(dummy);
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  scene(sceneItems);
  if(previews.length){
   // Resolve a single front surface for the entire preview assembly.
   // The wood and any fitted items behind it keep their original colour.
   gl.colorMask(false,false,false,false);
   scene(previews,false,1);
   gl.colorMask(true,true,true,true);
   gl.depthFunc(gl.EQUAL);gl.depthMask(false);gl.enable(gl.BLEND);
   scene(previews,false,2);
   gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  }
  gl.bindVertexArray(null);
  function project([X,Y,Z=0]){
   X-=x;Y-=y;
   return [w/2+dx+scale*(X*cs+Z*sn),h/2+dy+scale*(Y*cp+sp*(sn*X-cs*Z))];
  }
  return {project,scale};
 }
 function dispose(){
  for(const part of parts.values())release(part);
  if(board)gl.deleteTexture(board);
  parts.clear();gl.deleteFramebuffer(fbo);gl.deleteTexture(shadow);gl.deleteTexture(dummy);gl.deleteProgram(program);
 }
 return {mesh,replaceMesh,draw,dispose};
}
