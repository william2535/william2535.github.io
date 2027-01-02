import {boardControls,isWood} from './lab-surface.mjs?findr_release=pair-5';
import {boardGestures,gestureHint} from './lab-gestures.mjs';
import {mx,mx2} from './lab-minerva-inspect.mjs?findr_release=pair-6';
import {duonet,twinflex} from './lab-fike-inspect.mjs?findr_release=pair-6';
import {pearl,morley} from './lab-inspect-models.mjs?findr_release=pair-6';
import {view3D} from './lab-gl.mjs';
import {coverMotion,placeLid} from './lab-cover.mjs';
const cabinets={twinflex,mx,mx2,'fike-duonet':duonet,'notifier-pearl':pearl,'morley-dimension-dx':morley};
export const cabinetFor=(id,variant)=>cabinets[id==='minerva'?variant:id];
export function inspectCabinet(root,model){
 const {width,height,source,url}=model;
 root.innerHTML=`<canvas aria-label="3D cabinet"></canvas>
  <div><button data-cover="lid">Remove cover</button>
  <button data-cover="minus" aria-label="Zoom out">−</button><button data-cover="plus" aria-label="Zoom in">+</button><button data-cover="fit">Fit view</button></div>
  <p>Illustrative interior · ${gestureHint()}.<br><a href="${url}" target="_blank" rel="noopener">${source} ↗</a></p>`;
 const canvas=root.querySelector('canvas'),button=root.querySelector('[data-cover=lid]');
 const gl=view3D(canvas);
 const releaseBoard=boardControls(root);
 gl.mesh('back',model.panel);gl.mesh('cover',model.lid);
 const home=()=>({yaw:-.14,pitch:.32,x:0,y:-12,dx:0,dy:0,zoom:1});
 const board={width:width+64,height:height+64};
 let cam=home(),open=0,scale;
 function draw(){
  const body={key:'back',x:0,y:0};
  const items=[body];
  const put=(key,x,y,z,scale,attrs)=>items.push({key,x,y,z,scale,...attrs});
  placeLid(put,'cover',body,width,height,open);
  const margin=isWood(root)?94:48;
  const result=gl.draw(items,{...cam,board,width:(width+margin)/cam.zoom,height:(height+margin+10)/cam.zoom});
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
  if(action==='plus'||action==='minus')gestures.zoomBy(action==='plus'?1.35:1/1.35);
  draw();
 };
 const gestures=boardGestures(canvas,{
  camera:()=>cam,enabled:()=>!!scale,draw,minZoom:()=>.48,maxZoom:14,
  wheel:()=>root.classList.contains('lbfull')
 });
 root.addEventListener('boardchange',draw);
 const resize=new ResizeObserver(draw);resize.observe(canvas);draw();
 return ()=>{root.removeEventListener('boardchange',draw);gestures.dispose();releaseBoard();lid.dispose();resize.disconnect();root.onclick=null;gl.dispose()};
}
