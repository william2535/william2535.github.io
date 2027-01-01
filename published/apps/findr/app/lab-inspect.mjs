import {boardControls,dragPans,isWood,panDelta} from './lab-surface.mjs';
import {mx,mx2} from './lab-minerva-inspect.mjs';
import {duonet,twinflex} from './lab-fike-inspect.mjs';
import {pearl,morley} from './lab-inspect-models.mjs';
import {view3D} from './lab-gl.mjs';
import {coverMotion,placeLid} from './lab-cover.mjs';
const cabinets={twinflex,mx,mx2,'fike-duonet':duonet,'notifier-pearl':pearl,'morley-dimension-dx':morley};
export const cabinetFor=(id,variant)=>cabinets[id==='minerva'?variant:id];
export function inspectCabinet(root,model){
 const {width,height,source,url}=model;
 root.innerHTML=`<canvas aria-label="3D cabinet"></canvas>
  <div><button data-cover="lid">Remove cover</button>
  <button data-cover="minus" aria-label="Zoom out">−</button><button data-cover="plus" aria-label="Zoom in">+</button><button data-cover="fit">Fit view</button></div>
  <p>Illustrative interior · <span data-instruction></span><br><a href="${url}" target="_blank" rel="noopener">${source} ↗</a></p>`;
 const canvas=root.querySelector('canvas'),button=root.querySelector('[data-cover=lid]');
 const gl=view3D(canvas);
 const releaseBoard=boardControls(root);
 gl.mesh('back',model.panel);gl.mesh('cover',model.lid);
 const home=()=>({yaw:-.14,pitch:.32,x:0,y:-12,zoom:1});
 let cam=home(),open=0,gesture,scale;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function draw(){
  const body={key:'back',x:0,y:0};
  const items=[body];
  const put=(key,x,y,z,scale,attrs)=>items.push({key,x,y,z,scale,...attrs});
  placeLid(put,'cover',body,width,height,open);
  const result=gl.draw(items,{...cam,width:(width+48)/cam.zoom,height:(height+58)/cam.zoom});
  if(result)scale=result.scale;
 }
 const lid=coverMotion(t=>{
  open=t;button.textContent=lid.open?'Refit cover':'Remove cover';
  root.dataset.lid=t===Number(lid.open)?lid.open?'open':'closed':lid.open?'opening':'closing';
  draw();
 });
 root.dataset.lid='closed';
 root.onclick=e=>{
  const action=e.target.dataset.cover;
  if(action==='lid'){lid.set(!lid.open,true);return}
  if(action==='fit')cam=home();
  if(action==='plus'||action==='minus'){
   cam.zoom=clamp(cam.zoom*(action==='plus'?1.35:1/1.35),1,3.6);
   if(cam.zoom===1){cam.x=0;cam.y=-12}
  }
  draw();
 };
 canvas.onpointerdown=e=>{
  if(!scale||gesture)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...cam}};
  canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const {x,y,start}=gesture,dx=e.clientX-x,dy=e.clientY-y;
  if(dragPans(root)){
   const [u,v]=panDelta(root,start,dx,dy,scale);
   cam.x=clamp(start.x-u,-width/2,width/2);
   cam.y=clamp(start.y-v,-height/2,height/2);
  }else{
   cam.yaw=start.yaw+dx*.008;cam.pitch=start.pitch-dy*.008;
  }
  draw();
 };
 canvas.onlostpointercapture=()=>{gesture=null};
 function boardChange(){
  root.querySelector('[data-instruction]').textContent=isWood(root)?'Drag to pan the board.':'Drag to rotate 360°. Use the arrows to pan.';
  draw();
 }
 root.addEventListener('boardchange',boardChange);
 const resize=new ResizeObserver(draw);resize.observe(canvas);boardChange();
 return ()=>{root.removeEventListener('boardchange',boardChange);releaseBoard();lid.dispose();resize.disconnect();root.onclick=null;gl.dispose()};
}
