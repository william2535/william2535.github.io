// The orthographic camera projects geometry and taps from the same source coordinates.
const tau=2*Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function renderPair(canvas,model,view,photo,state){
  const d=Math.min(devicePixelRatio||1,3),W=canvas.clientWidth,H=canvas.clientHeight;
  if(!W||!H)return;
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){
    canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
  }
  const g=canvas.getContext('2d'),map=state.mode==='map',practice=state.mode==='practice';
  const hardware=map?null:model.hardware?.draw(view,state,W,H);
  if(!map&&model.hardware&&!hardware)model=model.illustration;
  canvas.dataset.renderer=map?'drawing':hardware?hardware.backend:'illustration';
  const [x0,y0,w,h]=model.rect;
  const [cx,cy,width]=map?[x0+w/2,y0+h/2,w]:view.frame;
  const s=hardware?.scale??Math.min(W/width,H/(map?h:width*(model.sourcePoints ? .72 : model.cable ? .67 : .55)));
  const a=map?0:view.yaw,b=map?0:view.pitch;
  const xx=s*Math.cos(a),yx=s*Math.sin(a)*Math.sin(b),yy=s*Math.cos(b);
  const xz=s*Math.sin(a),yz=-s*Math.cos(a)*Math.sin(b);
  const X=W/2-xx*cx,Y=H/2-yx*cx-yy*cy+(map?0:9*s);
  const project=hardware?.project??((x,y,z=0)=>[xx*x+xz*z+X,yx*x+yy*y+yz*z+Y]);
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  g.lineJoin='round';g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
  function layer(z,fn) {
    g.save();g.transform(xx,yx,0,yy,X+xz*z,Y+yz*z);fn(g);g.restore();
  }
  function solid(p,base,top,face,edge){
    const steps=Math.min(24,Math.max(1,Math.ceil(Math.hypot(xz,yz)*(top-base)*1.25)));
    for(let i=0;i<steps;i++) layer(base+(top-base)*i/steps,c=>{c.fillStyle=edge;c.fill(p)});
    layer(top,c=>{c.fillStyle=face;c.fill(p);c.strokeStyle='#ffffff46';c.lineWidth=.64;c.stroke(p)});
  }
  function screw(x,y,z,r){
    layer(z,c=>{
      const circle=(size,fill)=>{
        c.fillStyle=fill;c.beginPath();c.arc(x,y,size,0,tau);c.fill();
      };
      const metal=c.createLinearGradient(x-r,y-r,x+r,y+r);
      ['#404d52','#f5fbff','#94a3a5','#eff6fa','#59605e'].forEach((v,i)=>metal.addColorStop(i/4,v));
      circle(r*1.1,'#273339');circle(r,metal);circle(r*.79,'#748389');circle(.72*r,metal);
      c.translate(x,y);c.rotate(.85+Math.cos(y+x)*.56);
      c.fillStyle='#ffffffb5';c.fillRect(-r*.85,-1,r*1.7,2.9);
      c.fillStyle='#243038';c.fillRect(-r*.85,-1.1,r*1.7,2.1);c.fillRect(-1,-r*.47,2,r*.94);
    });
  }
  if(map){
    g.fillStyle='#fff';g.fillRect(0,0,W,H);
    if(photo.naturalWidth) layer(0,c=>c.drawImage(photo,x0,y0,w,h,x0,y0,w,h));
  }else if(hardware)g.drawImage(hardware.surface,0,0,W,H);
  else model.paint({layer,solid,screw},photo);
  const points=map&&model.sourcePoints?model.sourcePoints:model.points;
  const pins=points.map((bank,side)=>bank.map((p,j)=>{
    const [x,y]=project(p.x,p.y,p.z);
    return {...p,x,y,side,j};
  }));
  const paths=hardware?.paths??[];
  const strip=(p,colour,size)=>{g.strokeStyle=colour;g.lineWidth=size;g.stroke(p)};
  function line(points){
    const p=new Path2D();p.moveTo(...points[0]);
    for(let j=1;j<points.length-1;j++) p.arcTo(...points[j],...points[j+1],Math.min(s*7,6));
    p.lineTo(...points.at(-1));return p;
  }
  const order=model.wires.map((_,i)=>i).sort((a,b)=>Number(a===state.focus)-Number(b===state.focus));
  for(const i of order){
    if(hardware||model.single||(map&&model.sourcePoints))break;
    if(practice&&!state.done.includes(i)) continue;
    const {colour,via}=model.wires[i],ends=(practice&&state.connections[i])||model.wires[i].ends,hot=!practice&&state.focus===i;
    if(map&&state.focus===-1)continue;
    const [start,finish]=ends.map((i,j)=>model.points[j][i]);
    const route=z=>{
      if(model.sourcePoints){
        const p=new Path2D();
        p.moveTo(...project(start.x,start.y,start.z*z));
        const span=(finish.x-start.x)*.38;
        const lane=(i-(model.wires.length-1)/2)*18;
        const height=z*(hot?64:38);
        p.bezierCurveTo(...project(start.x+span,start.y+lane,height),
          ...project(finish.x-span,finish.y+lane,height),...project(finish.x,finish.y,finish.z*z));
        return p;
      }
      return line([project(start.x,start.y,start.z*z),
      ...via.map(([x,y],k)=>project(x,y,z*(model.cable?14:26+(hot?11:0)+Math.sin(k)*3))),
      project(finish.x,finish.y,finish.z*z)]);
    };
    const size=clamp(s*(model.cable?4.6:6),2.4,10)+(hot?1.5:0);
    const p=route(1);
    paths.push({p,i});
    g.save();
    if(state.focus!==-1&&!hot&&!practice)g.globalAlpha=map?0:.19;
    if(!map)strip(route(.35),'#0005',size+1.2);
    if(hot){g.shadowColor=colour;g.shadowBlur=11;}
    strip(p,'#091114c9',size+1.25);
    g.shadowBlur=0;
    strip(p,colour,size);strip(p,'#17132040',size);
    g.translate(0,-size*.12);strip(p,colour,size*.69);
    g.translate(0,-size*.11);strip(p,'#ffffff62',size*.18);
    g.restore();
  }
  if(model.cable&&practice&&state.start?.side===0){
    const {colour,via}=model.wires[state.start.j];
    const base=model.points[0][state.start.j];
    const tail=line([project(base.x,base.y,base.z), ...via.slice(0,2).map(([x,y])=>project(x,y,14))]);
    const size=clamp(s*4.6,2.4,10);
    strip(tail,'#000b',size+2);strip(tail,colour,size);
  }
  if(state.drag){
    g.save();g.setLineDash([6,5]);strip(line(state.drag),'#ffdc41',3.5);g.restore();
  }
  const ring=(x,y,r,col)=>{
    g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=4.6;g.strokeStyle='#051218';g.stroke();
    g.lineWidth=2.6;g.strokeStyle=col;g.stroke();
  };
  for(const pin of pins.flat()){
    const {side,j,x,y}=pin;
    const current=state.focus<0?null:model.wires[state.focus];
    const lit=current?.ends[side]===j;
    const marked=state.start?.side===side&&state.start.j===j;
    const done=practice&&state.done.some(i=>state.connections[i][side]===j);
    const bright=marked||lit||done;
    const colour=marked?'#ffdc39':lit?current.colour:done?'#49e7ad':'#f0f5f7';
    if(model.sourcePoints){
      const nearest=Math.min(...pins[side].filter(q=>q!==pin).map(q=>Math.hypot(x-q.x,y-q.y)));
      const radius=clamp(Math.min(nearest*.32,7*s),2.4,9);
      if(lit||marked){
        ring(x,y,Math.max(8,radius*1.5),colour);
        g.fillStyle=colour;g.beginPath();g.arc(x,y,2.2,0,tau);g.fill();
      }else if((practice||!current)&&(!map||current)){
        g.beginPath();g.arc(x,y,radius,0,tau);
        g.lineWidth=radius>4?3.7:2.6;g.strokeStyle='#081015';g.stroke();
        g.lineWidth=radius>4?2.2:1.35;
        g.strokeStyle=practice?colour:model.wires[j].colour;g.stroke();
      }
      continue;
    }
    if(bright&&(!model.cable||side===1||lit||marked))
      ring(x,y,clamp(9*s,7,21),model.cable&&marked?model.wires[j].colour:colour);
    if(map||model.cable||!model.labels[side].includes(j))continue;
    const lx=x+pin.dx*s,ly=y+pin.dy*s;
    const font=clamp(10.7*s,10,14);
    g.font='bold '+font+'px system-ui,sans-serif';
    const bw=g.measureText(pin.name).width+10,bh=font+7;
    const bubble=new Path2D();bubble.roundRect(lx-bw/2,ly-bh/2,bw,bh,5);
    g.fillStyle=bright?'#111718':'#111a20e9';g.fill(bubble);
    strip(bubble,bright?colour:'#ffffff61',bright?1.7:.75);
    g.fillStyle='#fff';g.fillText(pin.name,lx,ly);
    pin.label=[lx,ly,bw,bh];
  }
  function hit(x,y) {
    const nodes=pins.flat().filter(p=>!model.cable||p.side===1);
    const best=nodes.map(p=>({p,dist:Math.hypot(x-p.x,y-p.y)})).sort((u,v)=>u.dist-v.dist)[0];
    if(best?.dist<=clamp(s*13,14,27))return best.p;
    return nodes.find(({label:q})=>q&&Math.abs(q[0]-x)<=q[2]/2+2&&Math.abs(q[1]-y)<=q[3]/2+2);
  }
  function wire(x,y){
    g.save();g.setTransform(1,0,0,1,0,0);g.lineWidth=15;
    const pick=paths.slice().reverse().find(q=>g.isPointInStroke(q.p,x,y));
    g.restore();return pick?.i;
  }
  return {pins,hit,wire,s};
}
