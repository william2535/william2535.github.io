// Framing is transient. The user's pan, spin and zoom are never changed.
import {tester,poleFrame,projectCup,smokeLayer} from './lab-smoke.mjs';
import {smooth} from './lab-sheath.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
function turn(from,to,t){
 const delta=to-from;
 return from+Math.atan2(Math.sin(delta),Math.cos(delta))*t;
}

export function testView(canvas,cam,target,a,gl,items){
 if(!target)return cam;
 const pole=a.kind==='smoke'||a.kind==='heat',key=a.kind==='key';
 if(!pole&&!key&&a.kind!=='press')return cam;
 const {x,y}=target,{t}=a;
 const {close,lift}=pole?poleFrame(a.id,t):{close:smooth(Math.min(t,1-t),0,.2)};
 if(!close)return cam;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return cam;
 const {yaw,pitch}=cam;
 const start=Math.min(w/cam.width,h/cam.height);
 // Track the centre of the selected device in screen space, so moving
 // from a pin-level view never throws an off-centre head out of shot.
 const u=cam.dx+start*x*Math.cos(yaw);
 const v=cam.dy+start*(y*Math.cos(pitch)+Math.sin(pitch)*Math.sin(yaw)*x);
 const scale=mix(start,Math.min(w/(pole?182:148),h/(pole?250:key?175:140)),close);
 const view={...cam,x,y,width:w/scale,height:h/scale,
  dx:mix(u,scale*(pole?14:8),close),dy:mix(v,scale*(pole?-99:key?12:11),close),
  yaw:turn(yaw,-.16,close),pitch:turn(pitch,pole?-1.03:key?.55:.20,close)};
 if(lift){
  const key='tester/'+a.kind;
  gl.mesh(key,m=>{
   tester(m);
   if(a.kind==='heat'){
    // Distinct amber heater collar, air outlets and guard.
    m.ring(0,0,107,47,49.5,10,'#eb982f');
    m.ring(0,0,116,47,50.6,2,'#fbb64f');
    m.ring(0,0,13,62,64.7,7,'#f4ac30');
    m.cyl(0,0,92,29,14,'#393039',32,50);
    for(let i=0;i<16;i++){
     const angle=i*Math.PI/8;
     m.ring(0,0,93,29,32,12,'#d47b2c',angle,angle+.09,4);
    }
   }
  });
  view.cup={key,x,y,z:22+420*(1-lift)};
  items.push(view.cup);
 }
 return view;
}

// Reuse the guided trainer's projected glass and vapour. Heated air is
// shown by moving refraction lines and a soft glow inside the same cup.
export function testerLayer(canvas,kit){
 const draw=smokeLayer(canvas.parentElement,kit.gent);
 let heat,mist;
 function paint(camera,tool,a,lit){
  if(!tool){draw(null);return}
  const project=([x,y,z])=>camera.project([x,y,z+22]);
  const cup=projectCup(project,camera.scale,{...tool,z:tool.z-22},kit.gent);
  if(!cup){draw(null);return}
  draw(cup,a.t,lit);
  if(!heat){
   mist=canvas.parentElement.querySelector('.lsmoke [data-smoke]');
   if(!mist)return;
   mist.insertAdjacentHTML('afterend',`<g data-heat="">
    <defs><radialGradient id="pf-warm"><stop stop-color="#ffe49c"/><stop offset=".65" stop-color="#ff9729" stop-opacity=".63"/><stop offset="1" stop-color="#fe650e" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="0" cy="53" rx="70" ry="62" fill="url(#pf-warm)"/>
    ${[-24,0,24].map(x=>'<path transform="translate('+x+' 0)" fill="none" stroke="#fff1b6" stroke-width="3" stroke-linecap="round"/>').join('')}
   </g>`);
   heat=mist.nextElementSibling;
  }
  const warm=a.kind==='heat';
  mist.style.display=warm?'none':'';
  heat.style.display=warm?'':'none';
  if(!warm)return;
  const strength=smooth(a.t,.34,.47)-smooth(a.t,.61,.69);
  heat.setAttribute('opacity',strength*(.8+.12*Math.cos(a.t*57)));
  let i=0;
  for(const path of heat.querySelectorAll('path')){
   const phase=(a.t*6+i++*.37)%1;
   const y=86-phase*46;
   path.setAttribute('opacity',Math.sin(Math.PI*phase));
   path.setAttribute('d','M0 '+y+' q-8 -7 0 -14 t0 -14');
  }
 }
 return paint;
}

// Generic practice heat head on the fitted family base. An open basket
// and thermistor distinguish it from the optical cover at board scale.
export function heatHead(m,gent,active){
 const radius=gent?58:49.5,base=gent?15:9;
 const ivory='#f4f3ec',edge='#c2c6c5',graphite='#30353a';
 m.lathe(0,0,[[0,base],[radius-.5,base],[radius,base+1],[radius,base+9],
  [radius-1,base+10],[radius-1,base+11],[radius,base+12],[radius,base+15],
  [radius-2,base+18],[radius-10,base+22],[27,base+24],[22,base+24],[20,base+23],[0,base+23]],ivory,80);
 m.ring(0,0,base+10,radius-1,radius-.3,1,edge);
 m.ring(0,0,base+24,22,24,1,'#dc862b');
 m.cyl(0,0,base+23,20,.3,graphite,20,56);
 m.cyl(0,0,base+23,6,7,'#b1b3a8',5);
 m.cyl(0,0,base+30,4.6,7,'#5f3f2a',3.9);
 m.cyl(0,0,base+37,3.8,1.6,'#d48a56',2.6);
 for(let n=0;n<8;n++){
  const a=n*Math.PI/4;
  const at=(r,z)=>[r*Math.cos(a),r*Math.sin(a),base+z];
  m.tube([at(19,23),at(17.5,37),at(13,40)],1.65,ivory,10);
 }
 m.ring(0,0,base+39,11,15,2.4,ivory);
 m.text('HEAT',0,-28,base+24.4,5,'#67451c');
 m.cyl(0,33,base+20,3.2,4,edge,2.6,20);
 m.cyl(0,33,base+24,2.6,.8,active?'#ff2919':'#953130',2,20);
 m.cyl(-.4,32.6,base+24.8,1.3,.2,active?'#ffe9a7':'#c27e76',1.1,12);
}
