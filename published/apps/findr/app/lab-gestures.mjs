// A screen-space anchor stays under the fingers even if the board is
// upside down or viewed exactly edge-on.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function reframe(view,start,rect,x,y,zoom){
 const ratio=zoom/start.zoom;
 const limit=(v,size)=>clamp(v,-size*Math.max(.33,zoom*.5),size*Math.max(.33,zoom*.5));
 view.dx=limit(x-(start.x-start.dx)*ratio,rect.width);
 view.dy=limit(y-(start.y-start.dy)*ratio,rect.height);
 view.zoom=zoom;
}

// Retain the current scale at manual magnification when the next set
// of controls changes the available height of the board.
export const boardZoom=32;
// Board dimensions are independent of viewport, rotation and lens.
export function rectBoard(board,s){
 if(board.sheet)return board.sheet;
 const landscape=!!s.landscape;
 const ratio=landscape?1.72:1/1.32;
 const factor=s.sheetSize==='small'?1:s.sheetSize==='large'?1.38:1.12;
 const height=Math.max(board.height,board.width/ratio);
 const even=n=>Math.ceil(n*factor/2)*2;
 return {width:even(height*ratio),height:even(height),x:0,y:0};
}
export function sizeBoard(job,s){
 const sheet=rectBoard(job.board,s);
 Object.assign(job.board,{sheet,width:sheet.width,height:sheet.height});
}
export function boardOptions(stage,s,reset){
 const options=document.createElement('div');
 options.className='lboardopts';
 options.innerHTML='<select aria-label="Board orientation"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select>'+
  '<select aria-label="Board size"><option value="small">Small</option><option value="standard" selected>Standard</option><option value="large">Large</option></select>';
 options.onchange=()=>{
  s.landscape=options.firstChild.value==='landscape';
  s.sheetSize=options.lastChild.value;
  reset();
 };
 stage.append(options);
}
export function holdScale(view,canvas,width,height,maxZoom=boardZoom,minZoom=1){
 const fit=Math.min(canvas.clientWidth/width,canvas.clientHeight/height);
 if(!fit)return;
 if(view.fit&&view.fit!==fit){
  const ratio=fit/view.fit,previous=view.zoom;
  // A manual zoom can cross 1× as the tool drawer slides. Keep the
  // intended scale even if the expanded canvas reaches a zoom limit.
  if(minZoom<1){
   if(previous!==view.resizedZoom)view.manualScale=previous===1?0:previous*view.fit;
   if(view.manualScale)view.zoom=clamp(view.manualScale/fit,minZoom,maxZoom);
   view.resizedZoom=view.zoom;
  }else if(previous>1.001)view.zoom=clamp(previous/ratio,1,maxZoom);
  const move=ratio*view.zoom/previous;
  view.dx*=move;view.dy*=move;
 }
 view.fit=fit;
}

export const gestureHint=()=>matchMedia('(pointer:coarse)').matches
 ?'One finger to rotate · Two to move · Pinch to zoom'
 :'Drag to rotate · Shift + drag to move · Scroll to zoom';

function pair(points,rect){
 const [[x,y],[u,v]]=points.values();
 return {x:(x+u-rect.width)/2,y:(y+v-rect.height)/2,d:Math.max(1,Math.hypot(x-u,y-v))};
}

// One pointer belongs to the tool or to orbit. A second pointer takes
// ownership until both lift, so the trailing finger cannot trigger a tap.
export function boardGestures(stage,{camera,draw,enabled,flat=()=>false,speed=.008,
 minZoom,maxZoom,begin,drag,finish,cancel,hover,wheel=()=>true}){
 // The stage also contains the cover toolbar. Zoom relative to the
 // rendered surface so the point under the pinch stays under the fingers.
 const canvas=stage.querySelector('canvas')||stage;
 const points=new Map();
 let one,two,rect,frame=0;
 const position=e=>[e.clientX-rect.left,e.clientY-rect.top];
 const bound=z=>clamp(z,minZoom(),typeof maxZoom==='function'?maxZoom():maxZoom);
 function applyPair(){
  frame=0;
  if(!two||points.size!==2||!enabled()||camera()!==two.view)return;
  const p=pair(points,rect);
  const travel=Math.hypot(p.x-two.x,p.y-two.y);
  // Each touch arrives separately. Sample both once per frame and
  // ignore small changes in finger spacing during a slide.
  // Focused parts are fixed on screen. A two-finger slide must not
  // unlock them, even when one finger reports its new position first.
  if(two.focusLock){
   const delta=p.d-two.d;
   if(!two.scaling&&Math.abs(delta)<Math.max(8,two.d*.05,travel*1.65))return;
   two.scaling=true;
   const z=bound(two.zoom*p.d/two.d);
   if(z<two.zoom*.98)two.view.focusLock=null;
   reframe(two.view,{...two,x:0,y:0},rect,0,0,z);
   draw();return;
  }
  if(Math.abs(p.d-two.d)>=Math.max(3,two.d*.018,travel*.35))two.scaling=true;
  reframe(two.view,two,rect,p.x,p.y,two.scaling?bound(two.zoom*p.d/two.d):two.zoom);
  draw();
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;
  const active=one;
  one=two=null;points.clear();
  if(active)cancel?.(active);
 }
 function down(e){
  if(e.button!==0||e.target.closest('.lcamera,.pfrail,.icabinet,.lboardopts')||!enabled())return;
  if(e.isPrimary&&points.size&&!points.has(e.pointerId))clear();
  if(points.size>=2||points.has(e.pointerId))return;
  if(!points.size)rect=canvas.getBoundingClientRect();
  const [x,y]=position(e),view=camera();
  points.set(e.pointerId,[x,y]);
  stage.setPointerCapture(e.pointerId);
  if(points.size===2){
   if(one)cancel?.(one);
   one=null;
   two={...view,...pair(points,rect),view};
   return;
  }
  const move=e.pointerType==='mouse'&&e.shiftKey;
  one={x,y,view,start:{...view},move,...(move?null:begin?.(e,x,y))};
 }
 function motion(e){
  if(!points.has(e.pointerId)){
   if(!points.size&&e.pointerType==='mouse'&&hover&&enabled()){
    rect=canvas.getBoundingClientRect();hover(...position(e));
   }
   return;
  }
  const [x,y]=position(e);
  points.set(e.pointerId,[x,y]);
  if(two){
   if(!frame)frame=requestAnimationFrame(applyPair);
   return;
  }
  if(!one||!enabled()||camera()!==one.view)return;
  const dx=x-one.x,dy=y-one.y,{view,start}=one;
  if(!one.moved&&Math.hypot(dx,dy)<6)return;
  one.moved=true;
  if(one.move){
   if(view.focusLock)return;
   reframe(view,{...start,x:0,y:0},rect,dx,dy,start.zoom);
  }else{
   // Keep the intermediate samples of a fast pen or finger stroke.
   const samples=one.drawing||one.action?.startsWith('socket')?e.getCoalescedEvents?.().map(position):null;
   if(drag?.(one,x,y,samples)||view.focusLock||flat())return;
   view.yaw=start.yaw+dx*speed;
   view.pitch=start.pitch-dy*speed;
  }
  draw();
 }
 function end(e){
  if(!points.has(e.pointerId))return;
  const up=e.type==='pointerup';
  if(two){
   cancelAnimationFrame(frame);frame=0;
   if(up){points.set(e.pointerId,position(e));applyPair()}
   two=null;
  }
  points.delete(e.pointerId);
  const g=one;one=null;
  if(!g||g.move)return;
  if(!up||!enabled()||camera()!==g.view){cancel?.(g);return}
  finish?.(g,...position(e));
 }
 function zoomBy(factor,x=0,y=0){
  const view=camera();
  if(view.focusLock){
   x=y=0;
   if(factor<1)view.focusLock=null;
  }
  reframe(view,{...view,x,y},canvas.getBoundingClientRect(),x,y,bound(view.zoom*factor));
 }
 function scroll(e){
  if(!wheel()||!enabled())return;
  e.preventDefault();
  const box=canvas.getBoundingClientRect();
  zoomBy(e.deltaY<0?1.13:1/1.13,e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
  draw();
 }
 const events={pointerdown:down,pointermove:motion,pointerup:end,pointercancel:end,
  lostpointercapture:e=>{if(e.target===stage)end(e)},wheel:scroll};
 for(const [type,fn] of Object.entries(events))stage.addEventListener(type,fn,{passive:false});
 window.addEventListener('blur',clear);
 return {zoomBy,dispose(){
  window.removeEventListener('blur',clear);
  for(const [type,fn] of Object.entries(events))stage.removeEventListener(type,fn);
  clear();
 }};
}
