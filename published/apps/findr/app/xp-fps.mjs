const clamp = (x,l,h) => Math.min(h,Math.max(x,l));
const pos = (x,y,z) => ({x,y,z});
const PALETTES = [
  {name:'Prism Pier', subtitle:'Glass over a midnight harbour', glow:'#46eff1', alt:'#f69cf3', wall:'#111e29'},
  {name:'Orbit Lab', subtitle:'Float through the violet observatory', glow:'#bd9aff', alt:'#7effce', wall:'#18172a'},
  {name:'Relay Rush', subtitle:'Warm lights in the relay works', glow:'#ffd066', alt:'#ff936b', wall:'#221c21'}
];
const SIGNS = ['PIER 01','ORBIT 02','RELAY 03'];
const HUES = ['#60f6f5','#ff89d7','#ffc56a','#9d9cff','#8dffb5','#a2d7ff'];
const markup = `<section class="findr-fps" tabindex="0" aria-label="First-person neon target room">
<header class="fps-header"><div><p class="fps-kicker">FINDR ARCADE / 3D PLAY SPACE</p><h2>Neon target room</h2></div><label>Arena <select data-fps-arena>${PALETTES.map((p,i)=>`<option value="${i}">${p.name}</option>`).join('')}</select></label></header>
<div class="fps-stage">
<canvas aria-hidden="true"></canvas><div class="fps-vignette" aria-hidden="true"></div>
<div class="fps-hud"><div><span>STAGE</span><b data-fps-title></b></div><div><span>SCORE</span><b data-fps-score>0</b></div></div>
<div class="fps-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div class="fps-move" aria-label="Movement controls">
<button type="button" data-fps-key="KeyW" aria-label="Walk forward">↑</button>
<button type="button" data-fps-key="KeyA" aria-label="Step left">←</button>
<button type="button" data-fps-key="KeyS" aria-label="Walk backward">↓</button>
<button type="button" data-fps-key="KeyD" aria-label="Step right">→</button>
</div>
<div class="fps-actions"><button type="button" data-fps-mode aria-label="Change held prop">Display prop</button><button type="button" data-fps-activate aria-label="Pulse or inspect held prop">Pulse</button></div>
<div class="fps-caption" aria-live="polite"></div>
</div>
<footer class="fps-footer"><span><kbd>W A S D</kbd> Move · <kbd>Drag / ← →</kbd> Look · <kbd>Space</kbd> Pulse</span><button type="button" data-fps-reset>Reset view</button></footer>
<div class="fps-fallback" hidden>This browser couldn’t start the 3D canvas. Reload to try again.</div>
</section>`;
export function mountTargetRoom(host, {getPaint=()=>null,getProp=()=>null,onPropChange=()=>{}}={}) {
  host.innerHTML=markup;
  const root=host.querySelector('.findr-fps'), canvas=root.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false});
  const $=s=>root.querySelector(s);
  if(!g){$('.fps-fallback').hidden=false;return {destroy(){root.remove()},refresh(){}}}
  const stage=$('.fps-stage'), scoreNode=$('[data-fps-score]'), cue=$('.fps-caption');
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const pressed=new Set(), holds=new Map(), cleanup=[];
  let arena=0, prop='projector', paint='#60f6f5', surface='#163454', x=0,yaw=0,pitch=.025,z=1.5,score=0,filter=[],pointer=null,raf=0,last=0,w=0,h=0,res=1,clock=0,notifyUntil=0,flash=0,matched=null,inspection=0,foc=0,scene=[],dead=false;
  const camY=1.62, wallX=7, front=1, back=24;
  let targets=[];
  const on=(target,event,fn,opts)=>{target.addEventListener(event,fn,opts);cleanup.push(()=>target.removeEventListener(event,fn,opts))};
  const hex=(value,fallback)=>/^#[\da-fA-F]{6}$/.test(value||'')?value:fallback;
  function refreshPaint(){
    const p=getPaint(prop);paint=hex(typeof p==='string'?p:p?.ink,'#60f6f5');surface=hex(p?.surface,'#163454');
  }
  function refresh(){
    const selected=getProp(); if(selected==='blade'||selected==='projector') prop=selected;
    refreshPaint();syncProp();
  }
  function syncProp(){
    $('[data-fps-mode]').textContent=prop==='blade'?'Use light toy':'Display prop';
    $('[data-fps-activate]').textContent=prop==='blade'?'Inspect':'Pulse';
  }
  function note(line){cue.textContent=line;notifyUntil=clock+1.8;cue.classList.add('shown')}
  const poly=(points,fill,stroke=null,width=1)=>({points,fill,stroke,width});
  function box(a,b,c,d,e,f,cols){
    const A=pos(a,b,c),B=pos(d,b,c),C=pos(d,e,c),D=pos(a,e,c),
      E=pos(a,b,f),F=pos(d,b,f),G=pos(d,e,f),H=pos(a,e,f);
    return [[A,B,C,D],[F,E,H,G],[E,A,D,H],[B,F,G,C],[D,C,G,H]].map((p,i)=>poly(p,cols[i]||cols[0]));
  }
  const zPlane=(a,b,c,d,k,fill,stroke=null)=>poly([pos(a,b,k),pos(d,b,k),pos(d,c,k),pos(a,c,k)],fill,stroke);
  const floor=(a,b,c,d,k,fill,stroke=null)=>poly([pos(a,k,b),pos(c,k,b),pos(c,k,d),pos(a,k,d)],fill,stroke);
  function issueTargets(){
    const arrangements=[
      [[0,1.66,7],[-3.6,2.25,10],[4.3,2.9,12],[-2.2,1.1,15],[2.4,2,18],[-4.7,3.4,20],[4.4,1.7,20]],
      [[-.1,1.72,8],[2.2,1.12,6],[-3.6,3,12],[3.6,3.1,12],[-1.8,2.1,15],[2.2,2,19],[0,3.8,21]],
      [[0,1.8,6],[4,1.35,8],[-3.7,1.6,9],[-2.9,2.9,12],[2.8,2.6,16],[-5,2.2,17],[4.6,2.2,20]]
    ][arena];
    targets=arrangements.map(([a,b,c],i)=>({a,b,c,i,hit:-100,r:i===0?.58:.48+(i%3)*.05}));
  }
  function makeScene(){
    const {glow,alt,wall}=PALETTES[arena];
    scene=[
      floor(-wallX,front,wallX,back,0,'#10131c'),floor(-wallX,front,wallX,back,5.3,'#070b18'),
      zPlane(-wallX,0,5.3,wallX,back,wall),
      zPlane(-wallX,0,5.3,wallX,front,wall),
      poly([pos(-wallX,0,front),pos(-wallX,0,back),pos(-wallX,5.3,back),pos(-wallX,5.3,front)],wall),
      poly([pos(wallX,0,back),pos(wallX,0,front),pos(wallX,5.3,front),pos(wallX,5.3,back)],wall)
    ];
    filter=[];
    for(let n=2;n<=23;n+=2){
      filter.push([pos(-wallX,.014,n),pos(wallX,.014,n),'#283342']);
      if(n%4===2){
        scene.push(...box(-wallX,.05,n,-6.45,5.28,n+.34,['#17202c','#161b29','#232a39']));
        scene.push(...box(6.45,.05,n,wallX,5.28,n+.34,['#17202c','#161b29','#232a39']));
        scene.push(zPlane(-6.44,1.3,4.77,-6.38,n-.02,glow),zPlane(6.38,1.3,4.77,6.44,n-.02,alt));
        scene.push(...box(-6.6,4.72,n,6.6,5.3,n+.34,['#171e31','#181926']),zPlane(-5.9,4.7,4.74,5.9,n-.015,glow));
      }
      if(n%4===0)continue;
      for(const side of [-1,1]){
        const k=side*6.96;
        scene.push(poly([pos(k,.42,n+.45),pos(k,.42,n+3.2),pos(k,3.77,n+3.2),pos(k,3.77,n+.45)],'#070e22',side<0?glow:alt));
        for(let q=0;q<3;q++){
          filter.push([pos(k,.55+q*.28,n+.55),pos(k,.55+q*.28,n+3.1),'#2f5172']);
        }
      }
    }
    for(let t=-6;t<=6;t++) filter.push([pos(t,.018,front),pos(t,.018,back),Math.abs(t)===5?glow:(t===0?alt:'#263341')]);
    scene.push(...box(-2.8,.02,22.2,2.8,.32,22.85,['#182743','#202d42','#151d2b','#252143','#243a4b']));
    scene.push(zPlane(-2.8,.12,.16,2.8,22.17,glow),zPlane(-2.7,.56,4.1,2.7,23.94,'#080d1c',glow));
    scene.push(zPlane(-1.6,1.14,3.47,1.6,23.91,'#101c30',alt));
  }
  function camera(p){
    const dx=p.x-x,dy=p.y-camY,dz=p.z-z,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
    const along=dx*sy+dz*cy;
    return pos(dx*cy-dz*sy,dy*cp-along*sp,along*cp+dy*sp);
  }
  function screen(p){return {x:w/2+foc*p.x/p.z,y:h*.49-foc*p.y/p.z}}
  function slice(a,b){let t=(.12-a.z)/(b.z-a.z);return pos(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,.12)}
  function clip(verts){
    const out=[];
    for(let i=0;i<verts.length;i++){
      const a=verts[(i+verts.length-1)%verts.length], b=verts[i], ai=a.z>=.12,bi=b.z>=.12;
      if(ai!==bi)out.push(slice(a,b));
      if(bi)out.push(b);
    }
    return out;
  }
  function line(a,b,col,lw=1){
    a=camera(a);b=camera(b);
    if(a.z<.12&&b.z<.12)return;
    if(a.z<.12)a=slice(a,b); if(b.z<.12)b=slice(b,a);
    a=screen(a);b=screen(b);
    g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.strokeStyle=col;g.lineWidth=lw;g.stroke();
  }
  function path(pts){
    g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();
  }
  function panels(){
    const planes=[];
    for(const face of scene){
      const verts=face.points.map(camera), kids=clip(verts);
      if(kids.length>2){
        let depth=verts.reduce((sum,p)=>sum+p.z,0)/verts.length;
        if(face===scene[0]||face===scene[1])depth=100; // room shell before details
        if(face===scene[2]||face===scene[3]||face===scene[4]||face===scene[5])depth=90;
        planes.push({p:kids.map(screen),face,depth});
      }
    }
    planes.sort((a,b)=>b.depth-a.depth);
    for(const {p,face} of planes){
      path(p);g.fillStyle=face.fill;g.fill();
      if(face.stroke){g.strokeStyle=face.stroke;g.lineWidth=face.width;g.stroke()}
    }
  }
  function embers(){
    const p=camera(pos(0,2.86,23.84));
    if(p.z>.12){
      const s=screen(p);const sz=foc/p.z;
      if(sz<650){ g.fillStyle=PALETTES[arena].glow; g.font=`800 ${Math.max(9,sz*.38)}px system-ui`;g.textAlign='center';
        g.fillText(SIGNS[arena],s.x,s.y); g.font=`600 ${Math.max(6,sz*.14)}px system-ui`;g.fillText('FINDR / LIGHT ARRAY',s.x,s.y+sz*.33); }
    }
  }
  function animatedTarget(t){
    const amount=reduce?.matches?0:1;
    return pos(t.a+Math.sin(clock*.8+t.i)*.19*amount,t.b+Math.sin(clock*1.2+t.i*1.15)*.18*amount,t.c);
  }
  function shape(s,r,n,angle,fill,stroke=null,width=1){
    const ps=Array.from({length:n},(_,i)=>pos(s.x+Math.cos(angle+i*2*Math.PI/n)*r,s.y+Math.sin(angle+i*2*Math.PI/n)*r,0));
    path(ps); if(fill){g.fillStyle=fill;g.fill()} if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function targetsDraw(){
    const vis=[];
    for(const t of targets){
      const p=camera(animatedTarget(t));
      if(p.z<.4) continue;
      const s=screen(p),r=foc*t.r/p.z;
      if(s.x < -r*2 || s.x > w+r*2 || s.y< -r*2 || s.y > h+r*2)continue;
      vis.push({t,s,r,depth:p.z})
    }
    vis.sort((a,b)=>b.depth-a.depth);
    for(const {t,s,r} of vis){
      const age=clock-t.hit, col=HUES[(t.i+arena)%HUES.length], n=4+t.i%3, angle=(reduce?.matches?.35:clock*.21)+t.i;
      if(age<1.4){
        if(age<.58&&!reduce?.matches){
          g.globalAlpha=1-age/.58;shape(s,r*(1+age*1.9),n,angle,null,col,2);
          for(let i=0;i<7;i++){const a=i*Math.PI*2/7+angle,d=r*(.6+age*4);g.fillStyle=col;g.fillRect(s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,3,3)}
          g.globalAlpha=1;
        }
        continue;
      }
      g.fillStyle=col+'18';g.beginPath();g.arc(s.x,s.y,r*1.42,0,7);g.fill();
      g.strokeStyle=col+'88';g.lineWidth=1;g.beginPath();g.arc(s.x,s.y,r*1.21,0,7);g.stroke();
      shape(s,r,n,angle,col+'42',col,Math.min(3,Math.max(1,r*.072)));
      shape(s,r*.62,n,angle+.4,col+'a6','#effdff',1);
      shape(s,r*.32,n,angle-.26,'#effdff');
    }
    return vis;
  }
  function held(){
    const reduced=reduce?.matches, s=Math.min(w,h)*.00165, bob=reduced?0:Math.sin(clock*3.1)*2;
    g.save();g.translate(w*.70,h+7+bob);g.scale(s,s);
    const a=inspection>clock&&!reduced?Math.sin((inspection-clock)*Math.PI*.82):0;
    g.rotate(-.10-a*.35);
    const draw=(points,fill,stroke=null)=>{path(points.map(([x,y])=>({x,y})));g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2.8;g.stroke()}};
    if(prop==='blade'){
      draw([[-40,13],[-59,-37],[-52,-85],[-26,-116],[3,-90],[12,-58],[6,10]],'#151e34','#7597b1');
      draw([[-47,-103],[-25,-126],[13,-120],[35,-103],[17,-91],[-32,-92]],surface,paint);
      draw([[-26,-120],[-41,-177],[-26,-228],[0,-257],[23,-214],[24,-159],[10,-120],[0,-137],[-14,-133]],paint+'83',paint);
      draw([[-14,-142],[-18,-177],[-8,-214],[0,-227],[7,-208],[9,-170],[2,-143]],'#eefbff');
      draw([[-34,-85],[-12,-91],[-11,-58],[-34,-52]],paint);
    } else {
      g.rotate(-.36);
      draw([[-51,3],[-54,-60],[-35,-103],[17,-96],[41,-67],[48,9]],'#0d1627','#33465d');
      draw([[-78,-59],[-76,-120],[-55,-156],[-29,-173],[27,-162],[62,-137],[65,-82],[40,-51],[-26,-35]],surface,paint);
      draw([[-76,-120],[-55,-156],[-29,-173],[27,-162],[62,-137],[33,-121],[-30,-125]],paint+'55',paint);
      draw([[-69,-121],[-80,-146],[-58,-181],[-30,-195],[14,-188],[31,-161],[20,-137],[-7,-124]],'#172540',paint);
      draw([[-71,-150],[-57,-175],[-29,-187],[6,-183],[18,-166],[9,-153],[-21,-142]],paint+'91',paint);
      draw([[-54,-154],[-44,-169],[-24,-180],[-2,-173],[-14,-157],[-31,-150]],'#ebfdff');
      draw([[11,-110],[39,-105],[47,-81],[30,-68],[8,-77]],'#0b1525',paint);
      g.fillStyle=paint;for(let i=0;i<3;i++)g.fillRect(17+i*8,-91+i*2,5,12);
      g.strokeStyle='#acc6d9';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-37+i*13,-44);g.lineTo(-37+i*13,-32);g.stroke()}
    }
    g.restore();
    if(clock<flash&&!reduced){
      g.strokeStyle=paint;g.lineWidth=2;g.globalAlpha=clamp((flash-clock)*5,0,1);
      g.beginPath();g.moveTo(w*.65,h*.81);g.quadraticCurveTo(w*.61,h*.59,w*.5,h*.49);g.stroke();g.globalAlpha=1;
    }
  }
  function render(){
    g.setTransform(res,0,0,res,0,0);g.fillStyle='#080916';g.fillRect(0,0,w,h);
    panels();for(const [a,b,col] of filter)line(a,b,col);embers();
    const visible=targetsDraw();
    matched=visible.filter(({t,s,r})=>clock-t.hit>=1.4&&Math.hypot(s.x-w/2,s.y-h*.49)<=Math.max(r,12)).at(-1)?.t||null;
    root.classList.toggle('has-lock',!!matched&&prop==='projector');
    held();
  }
  function activate(){
    if(prop==='blade'){inspection=clock+1.25;note('Hologram inspection');return}
    flash=clock+.16;
    if(matched&&clock-matched.hit>=1.4){matched.hit=clock;score++;scoreNode.textContent=String(score);note('+1 light token');}
    else note('Line up an illuminated shape');
  }
  function cameraReset(){x=0;z=1.5;yaw=0;pitch=.025}
  function selectArena(){
    arena=clamp(Number($('[data-fps-arena]').value)||0,0,2);
    $('[data-fps-title]').textContent=PALETTES[arena].name;
    stage.style.setProperty('--fps-arena',PALETTES[arena].glow);
    score=0;scoreNode.textContent='0';cameraReset();issueTargets();makeScene();note(PALETTES[arena].subtitle);
  }
  function fit(){
    const rect=stage.getBoundingClientRect();
    w=Math.max(1,rect.width);h=Math.max(1,rect.height);res=Math.min(1.45,window.devicePixelRatio||1);
    foc=Math.min(w*.88,h*.93);
    canvas.width=Math.max(1,Math.round(w*res));canvas.height=Math.max(1,Math.round(h*res));
  }
  function loop(now){
    if(dead)return;
    const delta=last?clamp((now-last)/1000,0,.05):0;last=now;clock+=delta;
    const has=(...codes)=>codes.some(k=>pressed.has(k)||[...holds.values()].includes(k));
    const f=Number(has('KeyW','ArrowUp'))-Number(has('KeyS','ArrowDown')),
      side=Number(has('KeyD'))-Number(has('KeyA')), turn=Number(has('ArrowRight'))-Number(has('ArrowLeft'));
    if(turn)yaw+=turn*delta*1.55;
    const speed=3.55*delta/(f&&side?Math.SQRT2:1);
    if(f||side){x=clamp(x+(f*Math.sin(yaw)+side*Math.cos(yaw))*speed,-6.05,6.05);
      z=clamp(z+(f*Math.cos(yaw)-side*Math.sin(yaw))*speed,1.36,22.0);}
    if(clock>notifyUntil)cue.classList.remove('shown');
    render();raf=requestAnimationFrame(loop);
  }
  const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  on(root,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;
    if(movement.has(e.code)){e.preventDefault();pressed.add(e.code);}
    else if(e.code==='Space'){e.preventDefault();if(!e.repeat)activate();}
    else if(e.code==='KeyR'){e.preventDefault();cameraReset();}
  });
  on(window,'keyup',e=>pressed.delete(e.code));
  function clear(){pressed.clear();holds.clear();pointer=null;}
  on(window,'blur',clear);on(root,'focusout',e=>{if(!root.contains(e.relatedTarget))clear()});
  on(document,'visibilitychange',()=>{if(document.hidden)clear()});
  on(stage,'contextmenu',e=>e.preventDefault());
  on(canvas,'pointerdown',e=>{
    if((e.pointerType==='mouse'&&e.button!==0)||pointer)return;
    root.focus({preventScroll:true});canvas.setPointerCapture?.(e.pointerId);
    pointer={id:e.pointerId,lastX:e.clientX,lastY:e.clientY,travel:0};
  });
  on(canvas,'pointermove',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const dx=e.clientX-pointer.lastX,dy=e.clientY-pointer.lastY;
    pointer.lastX=e.clientX;pointer.lastY=e.clientY;pointer.travel+=Math.abs(dx)+Math.abs(dy);
    yaw-=dx*.006;pitch=clamp(pitch+dy*.005,-1.2,1.2);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,e=>{
    if(!pointer||e.pointerId!==pointer.id)return;
    if(type==='pointerup'&&pointer.travel<6)activate();
    pointer=null;
  });
  stage.querySelectorAll('[data-fps-key]').forEach(button=>{
    on(button,'pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();
      root.focus({preventScroll:true});button.setPointerCapture?.(e.pointerId);holds.set(e.pointerId,button.dataset.fpsKey);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(button,type,e=>holds.delete(e.pointerId));
    on(button,'keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();pressed.add(button.dataset.fpsKey)}});
    on(button,'keyup',e=>{if(e.code==='Space'||e.code==='Enter')pressed.delete(button.dataset.fpsKey)});
    on(button,'blur',()=>pressed.delete(button.dataset.fpsKey));
  });
  on($('[data-fps-mode]'),'click',()=>{prop=prop==='blade'?'projector':'blade';refreshPaint();syncProp();onPropChange(prop);});
  on($('[data-fps-activate]'),'click',activate);
  on($('[data-fps-reset]'),'click',()=>{cameraReset();note('View reset');});
  on($('[data-fps-arena]'),'change',selectArena);
  const ro=new ResizeObserver(fit);ro.observe(stage);
  fit();refresh();selectArena();raf=requestAnimationFrame(loop);
  return {refresh,destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();cleanup.forEach(fn=>fn());root.remove()}};
}
