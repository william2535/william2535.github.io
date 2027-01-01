import devices from './wiring-devices.mjs';
import {view3D} from './lab-gl.mjs';

// Device dimensions are local to each model. Keep the illustrated viewer's
// 570-unit frame so zoom, panning and the printed-page crop stay independent.
function place(part,side,single){
  const scale=Math.min((single?508:230)/part.width,(single?334:244)/part.height);
  return {key:'body'+side,x:single?0:side?149:-149,y:0,scale};
}

function conductor(start,end,lane){
  const a=[start.x,start.y,start.z], b=[end.x,end.y,end.z];
  // Stagger the bend heights so crossing leads occupy different planes.
  const lift=Math.max(a[2],b[2])+68-lane*.34;
  const span=(end.x-start.x)*.24;
  const c=[a[0]+span,a[1]+lane,lift], d=[b[0]-span,b[1]+lane,lift];
  return Array.from({length:41},(_,i)=>{
    const t=i/40,u=1-t;
    return a.map((x,k)=>x*u*u*u+3*u*u*t*c[k]+3*u*t*t*d[k]+b[k]*t*t*t);
  });
}

// Keep schematics distinct from physical terminal views.
export const schematicView=id=>devices[id]?.some(p=>p.schematic||/symbol|schematic/i.test(p.name))||
 /-detector-loop-wiring$|-sounder-circuits-and-active-eol$|-sounder-and-relay-circuits$|-p10-xfp-16-zone-sounders-relays-and-inputs$/.test(id);
function practiceLeads(drawing,category){
 if(drawing.single||category!=='fire')return drawing;
 const wires=drawing.wires.map(w=>{
  const alt=w.name.startsWith('Returning ');
  const brown=/^(?:Loop (?:line|positive)|Zone positive|Line 2|(?:Outgoing|Returning) positive)$/.test(w.name);
  const blue=/^(?:Loop (?:common|negative)|Zone negative|Line 1|(?:Outgoing|Returning) negative)$/.test(w.name);
  if(!brown&&!blue)return w;
  const colour=brown?(alt?'#e1a474':'#b46c39'):(alt?'#78d2ff':'#169be9');
  const why=w.why.includes('red line')?'Brown in the 3D exercise. Original drawing — '+w.why:w.why;
  return {...w,colour,why};
 });
 return {...drawing,wires};
}
export function preparePair(id,original,category){
 const drawing=practiceLeads(original,category);
  const parts=devices[id];
  if(!parts||!drawing.sourcePoints)return drawing;
  const surface=document.createElement('canvas');
  let renderer;
  function dispose(){
    if(!renderer)return;
    renderer.dispose();
    renderer=null;
    surface.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  const bodies=parts.map((part,i)=>place(part,i,drawing.single));
  const points=parts.map(({pins},side)=>{
    const body=bodies[side];
    return pins.map(([x,y,z],j)=>({...drawing.points[side][j],
      x:body.x+x*body.scale,y:body.y+y*body.scale,z:z*body.scale}));
  });
  const routes=drawing.single?[]:drawing.wires.map(({ends},i)=>{
    const lane=(i-(drawing.wires.length-1)/2)*Math.min(54,190/drawing.wires.length);
    return conductor(points[0][ends[0]],points[1][ends[1]],lane);
  });
  try{
    renderer=view3D(surface);
    parts.forEach(({build},i)=>renderer.mesh(bodies[i].key,build));
  }catch(error){
    dispose();
    console.warn('Using the illustrated view',error);
    return drawing;
  }

  function draw(view,state,displayWidth,displayHeight){
    if(!renderer||surface.getContext('webgl2')?.isContextLost())return null;
    const items=[...bodies],lines=[];
    const practice=state.mode==='practice';
    const order=routes.map((_,i)=>i).sort((a,b)=>Number(a===state.focus)-Number(b===state.focus));
    for(const i of order){
      if(practice&&!state.done.includes(i))continue;
      const hot=!practice&&state.focus===i;
      const muted=!practice&&state.focus!==-1&&!hot;
      const key='lead'+i+(hot?'active':muted?'dim':'normal');
      const colour=muted?'#485761':drawing.wires[i].colour;
      const path=routes[i];
      renderer.mesh(key,m=>m.tube(path,hot?4.1:3.1,colour,14));
      items.push({key,finish:muted?0:hot?.54:.24});
      lines.push({i,path});
    }
    const [x,y,width]=view.frame;
    const {project,scale}=renderer.draw(items,{
      x,y:y-10,width,height:width*.72,displayWidth,displayHeight,yaw:view.yaw,pitch:view.pitch
    });
    // The tap paths use the same vertices as the visible 3D tubes.
    const paths=lines.map(({i,path})=>{
      const p=new Path2D();
      path.forEach((v,j)=>j?p.lineTo(...project(v)):p.moveTo(...project(v)));
      return {i,p};
    });
    return {surface,backend:surface.getContext('webgl2')?'webgl':'canvas3d',scale,paths,project:(x,y,z)=>project([x,y,z])};
  }
  const close=parts.map((part,i)=>{
    const {x,y,scale}=bodies[i];
    return [x,y,Math.max(part.width*scale+32,(part.height*scale+32)/.72)];
  });
  // The CFP's terminal strip occupies a small part of the open cabinet.
  // Fit its whole group in one step, leaving a margin around the end screws.
  let detail=false;
  if(drawing.single){
    const xs=points[0].map(p=>p.x),ys=points[0].map(p=>p.y);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
    const width=Math.max(r-l+50,(b-t+50)/.72);
    if(width<drawing.view[2]*.55){
      close[0]=[(l+r)/2,(t+b)/2,width];
      detail=true;
    }
  }
  const schematic=schematicView(id);
  return {...drawing,points,close,detail,schematic,illustration:drawing,hardware:{draw,dispose},
    names:parts.map(part=>part.name),
    note:schematic?'Schematic practice. The marked points show the circuit in the drawing. A symbol or junction may have no matching screw. See the original drawing for context.':'The 3D shapes and sizes are approximate. Drawing shows the original illustration. Check the full manual for routing, components and other connections.'};
}
