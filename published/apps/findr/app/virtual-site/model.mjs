const ns='http://www.w3.org/2000/svg';
function tag(root,n,attrs={},text){
 const el=document.createElementNS(ns,n);
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text!=null)el.textContent=text;root.append(el);return el;
}
export function createModel(root){
 let yaw=-.52,drag=null,draw=null;
 const rotate=d=>{yaw=Math.max(-1.25,Math.min(.85,yaw+d));draw?.();};
 root.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=e.clientX;root.setPointerCapture(e.pointerId);});
 root.addEventListener('pointermove',e=>{if(drag===null)return;const d=e.clientX-drag;drag=e.clientX;rotate(d*.007);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,()=>{drag=null;});
 root.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();rotate(e.key==='ArrowLeft'?-.13:.13);});
 function render(site,states,t){
 draw=()=>{root.replaceChildren();
 const cos=Math.cos(yaw),sin=Math.sin(yaw);
 const p=(x,y,z=0)=>{const a=x-10,b=y-4;return [385+(a*cos-b*sin)*24,223+(a*sin+b*cos)*11-z*21];};
 const poly=(ps,fill,stroke='#48697a',w=1)=>tag(root,'polygon',{points:ps.map(q=>p(...q).join(',')).join(' '),fill,stroke,'stroke-width':w});
 const line=(a,b,color,width)=>{const [x1,y1]=p(...a),[x2,y2]=p(...b);return tag(root,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-linecap':'round'});};
 const text=(x,y,z,label,color='#eef8ff',size=17)=>{
  const [a,b]=p(x,y,z);return tag(root,'text',{x:a,y:b,'text-anchor':'middle',fill:color,'font-size':size,'font-weight':750,'paint-order':'stroke',stroke:'#0b141a','stroke-width':2},label);
 };
 poly([[-.8,-.4,-1],[20.8,-.4,-1],[20.8,8.35,-1],[-.8,8.35,-1]],'#112a36','#2b687d');
 poly([[0,8,-.4],[20,8,-.4],[20,8],[0,8]],'#234452','#407188');
 for(const [i,a] of site.areas.entries()){
  const x=i*10,s=states.get(a.id),fill=s.phase==='evacuate'?'#215e52':s.phase==='alert'?'#665029':'#183846';
  const floor=poly([[x+.08,0],[x+9.92,0],[x+9.92,8],[x+.08,8]],fill,'#6596ac');
  floor.setAttribute('data-area',a.id);floor.setAttribute('data-phase',s.phase);
  for(let n=1;n<10;n++)line([x+n,0,.01],[x+n,8,.01],'#719bae45',.65);
  for(let y=1;y<8;y++)line([x,y,.01],[x+10,y,.01],'#719bae45',.65);
  poly([[x,0],[x+10,0],[x+10,0,2.4],[x,0,2.4]],'#264c626c','#6596ac');
  // The held-open door under test is deliberately separate from the exit.
  // Evacuees do not animate through a shut fire door in this starter plan.
  const doorX=x+2.6,exitX=x+7.25;
  for(const [a,b] of [[x,doorX],[doorX+1.6,exitX],[exitX+1.55,x+10]])poly([[a,8],[b,8],[b,8,2.35],[a,8,2.35]],'#254b6233','#487b90',.85);
  const door=s.door?[doorX+1.6,8]:[doorX+.31,6.45];
  const dp=poly([[doorX,8],door,[...door,2.1],[doorX,8,2.1]],s.door?'#68ad83':'#8c5c43','#b4eed0',1.25);
  dp.setAttribute('data-door',a.id);dp.setAttribute('data-closed',s.door?'yes':'no');
  text(doorX+.8,8.65,0,'FIRE DOOR','#e2c296',10);
  text(exitX+.8,8.75,0,'EXIT','#8cf2bf',12);
  const [cx,cy]=p(x+2,2.3,1.45);
  tag(root,'circle',{cx,cy,r:8,fill:s.trigger?'#ff785e':'#d5e5ee',stroke:'#09161e','stroke-width':2});
  if(s.trigger)tag(root,'circle',{cx,cy,r:13,fill:'none',stroke:'#ff785e','stroke-width':2});
  text(x+5,1.0,2.7,a.name.length>21?a.name.slice(0,20)+'…':a.name);
  text(x+5,1.05,1.74,s.phase==='evacuate'?'EVACUATE':s.phase==='alert'?'ON ALERT':'STANDBY',s.phase==='alert'?'#ffe08d':s.phase==='evacuate'?'#9cf8c9':'#c6d9e3',12);
  for(let k=0;k<4;k++){
   const shift=Math.min(1,Math.max(0,(t-(s.at??Infinity)-k*.29)/4.3)),u=x+3.4+.88*k,v=4.2+(k%2)*.82,xx=u+(exitX+.47+.18*k-u)*shift,yy=v+(8.75+.1*k-v)*shift;
   const moving=shift>0&&shift<1,leg=moving?Math.sin((t+k)*16)*.2:.11,col=shift>=1?'#8aefbb':'#b9d7f0';
   line([xx,yy,.25],[xx,yy,.72],col,3);line([xx,yy,.25],[xx-leg,yy-.16,0],col,2);line([xx,yy,.25],[xx+leg,yy+.15,0],col,2);
   line([xx-.17,yy,.46],[xx+.19,yy,.62],col,2);const [px,py]=p(xx,yy,.88);tag(root,'circle',{cx:px,cy:py,r:3.3,fill:'#ffe0aa'});
  }
 }
 };
 draw();
 }
 return {rotate,render};
}
