import {number,wireColour,available} from './wiring-practice.mjs';

// Orthographic camera. Terminal blocks, mounting plate, screw heads and cable
// control points share the same XYZ coordinates. Render only on interaction.
export const homeCamera=()=>({pitch:0.48,yaw:-0.16});
export function drawBoard(canvas,round,practice,camera,drag) {
  const ctx=canvas.getContext('2d');
  const banks=practice?round.shuffled:round.banks;
  const {circuit,linked}=round, {wires}=circuit;
  const match=circuit.kind==='identify';
  const W=canvas.clientWidth;
  if (!W) return {points:[],paths:[]};
  const scale=Math.min(1.4,Math.max(.82,W/395));
  const step=Math.max(51*scale,47);
  const rows=Math.max(...banks.map(items=>items.length));
  const H=Math.round(Math.max(194*scale,(rows-1)*step+109*scale));
  const dpr=Math.min(3,window.devicePixelRatio||1);
  if (canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)) {
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    canvas.style.height=H+'px';
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  const cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch);
  const cy=Math.cos(camera.yaw),sy=Math.sin(camera.yaw);
  const span=W*.232;
  const P=(x,y,z=0)=>[W/2+x*cy+z*sy,H/2+7*scale+y*cp+(x*sy-z*cy)*sp];
  const path=(pts,close=false)=>{
    const line=new Path2D();
    pts.forEach(([x,y],i)=>i?line.lineTo(x,y):line.moveTo(x,y));
    if(close) line.closePath();
    return line;
  };
  function stroke(p,c,w) {
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(p);
  }
  function fill(p,c) {ctx.fillStyle=c;ctx.fill(p)}
  function gradient(x,y,x2,y2,...stops) {
    const g=ctx.createLinearGradient(x,y,x2,y2);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  function box(x,y,z,width,height,depth,top,edge,side) {
    const corners=h=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(x+width*a/2,y+height*b/2,h));
    const base=corners(z),face=corners(z+depth);
    const i=sy>0?0:1,j=sy>0?3:2;
    fill(path([base[i],base[j],face[j],face[i]],true),side);
    fill(path([base[2],base[3],face[3],face[2]],true),edge);
    fill(path(face,true),top);
    stroke(path(face,true),'#ffffff26',.8);
  }
  function disc(x,y,z,r,col) {
    const [a,b]=P(x,y,z);
    const p=new Path2D();
    p.ellipse(a,b,r*cy,r*cp,0,0,2*Math.PI);
    fill(p,col);
    return p;
  }
  function screw(x,y,z,r,angle) {
    const [a,b]=P(x,y,z);
    disc(x,y,z,r*1.18,'#041416');
    disc(x,y,z,r,gradient(a-r,b-r,a+r,b+r,'#5e696e','#fff','#8a9b9e','#dbe8e8','#48565c'));
    disc(x,y,z,r*.82,gradient(a-r,b,a+r,b,'#a2afb1','#f5f6e9','#818988'));
    const dx=Math.cos(angle)*r*.78,dy=Math.sin(angle)*r*.78;
    const slot=path([P(x-dx,y-dy,z+.3),P(x+dx,y+dy,z+.3)]);
    stroke(slot,'#eefbfb',r*.41);
    stroke(slot,'#253235',r*.3);
  }

  const railH=(rows-1)*step+45*scale;
  const plate=span*2+57*scale;
  ctx.lineJoin='round';
  box(0,0,-6*scale,plate,railH+21*scale,6*scale,
    gradient(0,0,W,H,'#1b373a','#102829','#0c2024','#183637'),'#071415','#081b1b');
  for (const k of [-1,1]) {
    for (const end of [-1,1]) screw(k*(plate/2-8*scale),end*(railH/2+2*scale),1,3.5*scale,1);
    for(let t=0;t<3;t++){
      const x=k*(span-(30+t*6)*scale);
      stroke(path([P(x,-railH*.48),P(x,railH*.48)]),'#37606270',1);
    }
  }
  const focus=practice?(round.hint ?? -1):round.focus;
  const points=[],paths=[];
  for (const [side,labels] of banks.entries()) {
    const dir=side?1:-1,x=dir*span;
    const h=step*(labels.length-1)+41*scale;
    box(x,0,0,40*scale,h+6*scale,4*scale,'#142023','#000','#182021');
    labels.forEach((name,index)=>{
      const y=(index-(labels.length-1)/2)*step;
      const active=practice&&round.start?.side===side&&round.start.name===name;
      const related=wires.filter(w=>w[side]===name);
      const dim=focus>=0 && wires[focus][side]!==name;
      const activeColour=focus>=0?wireColour(circuit,focus):'#ffe045';
      const complete=practice&&!available(round,side,name);
      const highlight=active||(focus>=0&&!dim);
      const [u,v]=P(x,y,15*scale);
      const trace=path([[u,v],[u+dir*span*.7,v]]);
      stroke(trace,focus>=0&&!dim?activeColour:'#48575a',1.2);
      disc(x+dir*26*scale,y,15*scale,1.8*scale,dim?'#334246':'#93acac');
      const other=side&&match;
      const tint=other?'#a18a4c':'#177360';
      const centre=other?'#e1c77d':'#48ab91';
      const edge=other?'#584120':'#0b3c35';
      if(dim) ctx.globalAlpha=.41;
      box(x,y,4*scale,36*scale,39*scale,12*scale,
        gradient(u-19*scale,v,u+19*scale,v,tint,centre,tint),edge,'#092c29');
      box(x,y,16*scale,31*scale,33*scale,1*scale,
        gradient(u,v-17*scale,u,v+17*scale,centre,tint),edge,edge);
      screw(x,y,18*scale,10*scale,side*.76+index*1.73-.53);
      const socketX=x-dir*16*scale;
      const end=P(socketX,y,11*scale);
      if(highlight||complete) {
        const ring=disc(x,y,18*scale,14*scale,'transparent');
        stroke(ring,highlight?activeColour:'#77ffbf',2.6*scale);
      }
      ctx.globalAlpha=1;
      points.push({x:u,y:v,side,index,name,active,complete,dim,highlight,end,
        world:[socketX,y,11*scale],multiple:related.length>1});
    });
  }

  // Each wire is a raised cubic with a projected shadow on the PCB.
  const order=wires.map((_,i)=>i).filter(i=>!practice||linked.includes(i));
  if(order.includes(focus)) order.push(...order.splice(order.indexOf(focus),1));
  for(const i of order) {
    const ends=[0,1].map(s=>points.find(p=>p.side===s&&p.name===wires[i][s]));
    const [[ax,ay,az],[bx,by,bz]]=ends.map(p=>p.world);
    const chosen=focus===i;
    const lift=scale*(23+8*(i%3)+(chosen?20:0));
    const bend=(i%2?1:-1)*scale*10;
    const curve=z=>{
      const p=new Path2D();
      p.moveTo(...P(ax,ay,az*z));
      p.bezierCurveTo(...P(ax*.32,ay+bend,lift*z),...P(bx*.32,by+bend,lift*z),...P(bx,by,bz*z));
      return p;
    };
    const wire=curve(1),colour=wireColour(circuit,i);
    const width=scale*(chosen?10:8);
    ctx.globalAlpha=focus>=0&&!chosen ? .14 : 1;
    ctx.lineCap='round';
    stroke(curve(.08),'#0006',width+3);
    if(chosen){
      ctx.shadowColor=colour;ctx.shadowBlur=16*scale;
      stroke(wire,colour,width+2);ctx.shadowBlur=0;
    }
    stroke(wire,'#081213',width+2.4);
    if(match) ctx.setLineDash([7*scale,4*scale]);
    stroke(wire,colour,width);
    stroke(wire,'#08081150',width);
    ctx.save();ctx.translate(0,-1.2*scale);
    stroke(wire,colour,width*.65);
    ctx.translate(0,-1.3*scale);
    stroke(wire,'#ffffff80',width*.19);ctx.restore();
    ctx.setLineDash([]);
    for(const {side,end:[x,y]} of ends){
      const d=(side?-1:1)*scale;
      ctx.lineCap='butt';
      stroke(path([[x-d,y],[x+10*d,y]]),'#011311',width+2);
      stroke(path([[x,y],[x+9*d,y]]),gradient(x,y-width/2,x,y+width/2,'#6d3b1a','#ffdc9f','#be6a24','#633c1f'),width);
      stroke(path([[x+5*d,y],[x+12*d,y]]),'#172225',width+1);
      stroke(path([[x+5*d,y-2*scale],[x+12*d,y-2*scale]]),'#728386',1.4*scale);
    }
    // Number tags share the index numbers. Put them near the less crowded bank.
    if(!practice) {
      const uniqueSide=banks[0].length>=banks[1].length?0:1;
      const tagSide=ends[uniqueSide].multiple ? 1-uniqueSide : uniqueSide;
      const t=ends[tagSide].multiple ? .5 : tagSide ? .8 : .2;
      const f=(a,b)=>a*(1-t)**3+3*a*.32*(1-t)**2*t+3*b*.32*(1-t)*t*t+b*t**3;
      const [x,y]=P(f(ax,bx),ay+(by-ay)*(3*t*t-2*t*t*t)+3*bend*t*(1-t),az+3*(lift-az)*t*(1-t));
      const badge=new Path2D();
      badge.roundRect(x-12*scale,y-9*scale,24*scale,18*scale,5*scale);
      fill(badge,'#101617');stroke(badge,colour,1.4*scale);
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`bold ${11*scale}px ui-monospace, monospace`;
      ctx.fillText(number(i),x,y+scale*.6);
    }
    ctx.globalAlpha=1;
    paths.push({wire,i});
  }
  if(drag){
    ctx.setLineDash([5,5]);
    stroke(path([drag.begin,drag.end]),'#ffdc46',4*scale);
    ctx.setLineDash([]);
  }
  const hit=(x,y)=>{
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=25*scale;
    const found=paths.slice().reverse().find(p=>ctx.isPointInStroke(p.wire,x,y));
    ctx.restore();
    return found?.i;
  };
  return {points,hit};
}
