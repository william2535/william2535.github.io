// S4-700 bases in the upper figure of the 2013 S-Quad sheet.
// All geometry is in the source page's pixel space. The cable window,
// keyholes and radial fixing slots are cut through the backing plate.
export function paint({layer,solid,screw}) {
  const turn = Math.PI*2;
  const path = d => d ? new Path2D(d) : new Path2D();
  const move = (shape,x,y,angle=0) => {
    const p = path();
    p.addPath(shape,new DOMMatrix().translate(x,y).rotate(angle));
    return p;
  };
  const disc = (r,inner=0) => {
    const p=path();
    p.moveTo(r,0);
    p.arc(0,0,r,0,turn);p.closePath();
    if(inner){p.moveTo(inner,0);p.arc(0,0,inner,0,-turn,true);p.closePath();}
    return p;
  };
  const box = (x,y,w,h,r=1) => {
    const p=path();
    p.moveTo(x+r,y);
    p.roundRect(x,y,w,h,r);p.closePath();
    return p;
  };
  const wash = (g,x1,y1,x2,y2,...stops) => {
    const l=g.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));
    return l;
  };
  const metal = (g,x,y,w,h) => wash(g,x,y,x+w,y+h,
    '#44545a','#dae4df','#8b9898','#fffdea','#66767d','#b6c2be','#43525e');
  const plate=disc(103);
  plate.addPath(path('M-49 -3 Q-52 6 -49 16 C-36 59 19 65 43 32 Q48 25 43 23 Q33 19 39 9 L29 6 Q27 1 22 -1 L-20 -13 Q-23 -14 -26 -12 L-36 -6 Q-43 0 -49 -3Z'));
  // Reverse winding for actual apertures in the nonzero-fill plate.
  const cut = (shape,angle) => {
    plate.addPath(shape,new DOMMatrix().rotate(angle).scale(1,-1));
  };
  for(const a of [16,196]){
    cut(box(40,-3.6,39,7.2,3.6),a);
    cut(box(88,-6,4,12,1.5),a);
    cut(path('M78 -6 A8 8 0 1 1 68 -6 L68 -13 A5 5 0 0 1 78 -13Z'),a-80);
    cut(box(66,-7,7,14,.8),a+44);
    cut(box(66,-7,7,14,.8),a-44);
    cut(box(89,-10,4,20,2),a-86);
  }
  for (let a=222;a<340;a+=15) cut(box(49,-5.7,1.8,11.4,.6),a);
  for(const cx of [977,1245]){
    const cy=339;
    function body(p,z0,z1,f='#eee9d9',e='#a59f8f'){
      solid(move(p,cx,cy),z0,z1,f,e);
    }
    function surface(z,draw){
      layer(z,g=>{g.save();g.translate(cx,cy);draw(g);g.restore();});
    }
    body(plate,0,5,'#d9d4c7','#878275');
    surface(5.1,g=>{
      g.clip(plate);
      const floor=g.createRadialGradient(-23,-18,7,0,0,103);
      ['#fffcf1','#e5dfd2','#cbc3b2','#756c59'].forEach((s,i)=>floor.addColorStop([0,.54,.79,1][i],s));
      g.fillStyle=floor;g.fillRect(-104,-104,208,208);
      g.lineWidth=1;g.beginPath();g.arc(0,0,52,3.9,5.93);g.strokeStyle='#b0a99a';g.stroke();
      // Moulded knock-out arrow and break line.
      g.rotate(16*Math.PI/180);
      g.beginPath();g.moveTo(0,-5);g.lineTo(0,-53);g.stroke();
      const arrow=path('M2 -19 H24 V-23 L33 -16 L24 -9 V-13 H2 Z');
      g.stroke(arrow);g.translate(0,1.2);g.strokeStyle='#fffef4';g.stroke(arrow);
      for(let i=0;i<28;i++){
        g.rotate(turn/28);g.fillStyle='#8d847435';g.fillRect(57,0,4,.7);
      }
    });
    // Split rim, cored fixing ears and locating webs.
    body(disc(104,99),4,10,'#f4efe2','#bdb6a7');
    body(disc(102.6,99),10,23,'#f2ebdb','#a69e8a');
    body(disc(103.2,99.4),23,24.5,'#fffbee','#cdc7b7');
    surface(24.6,g=>{
      g.fillStyle=wash(g,-90,-80,70,88,'#fffef2','#cac5b7','#fffdf2','#d5cec0');
      g.fill(disc(103,99.4));
      g.strokeStyle='#fffdf4';g.lineWidth=.8;g.stroke(disc(102.8,99.6));
    });
    for(const a of [27,42,130,160,205,221,255,278,320,346]){
      body(move(box(63,-1.2,37,2.4),0,0,a),5,15,'#f5efe0','#b4ac99');
    }
    for(const a of [30,210]){
      for(const y of [-6,6])body(move(box(68,y,5,4),0,0,a),5,12,'#fff9ec');
    }
    // Spring pockets between groups of terminal blocks.
    for(const a of [-116,-29,59,153]){
      const frame=path('M73 -12 H95 V-9 H76 V9 H95 V12 H73 Z');
      body(move(frame,0,0,a),5,17);
      const spring=box(80,-9,11,18,2);
      body(move(spring,0,0,a),6,18,'#92897b','#645e53');
      surface(18.1,g=>{
        g.rotate(a*Math.PI/180);
        g.fillStyle=metal(g,79,-9,10,3);g.fill(spring);
        g.fillStyle='#473f34';g.fillRect(84,-6,2.5,12);
        g.fillStyle='#fffff3';g.fillRect(87,-7,.8,14);
        g.fillStyle='#c2a467';g.fillRect(80,6,11,1.5);
      });
    }
    // Absolute offsets keep the wire terminations coincident with the drawing.
    for(const [x,y,angle,gap,label,tx,ty] of [
      [-84,6,90,18,'OUT5',-61,6],
      [-58,64,42,0,'IN4',-37,47],
      [4,85,0,18,'C3',3,62],
      [84,-4.5,90,17,'EM2',52,-3]
    ]){
      const width=gap+18;
      body(move(box(-width/2-2,-11,width+4,22,2),x,y,angle),5,15.5,'#eee9d8','#978f80');
      const rail=move(box(-width/2,-8.4,width,16.8,2),x,y,angle);
      body(rail,15.5,17,'#aca798','#716957');
      surface(17.1,g=>{
        g.fillStyle=metal(g,x-10,y-10,20,20);g.fill(rail);
        g.strokeStyle='#5b6364';g.lineWidth=.9;g.stroke(rail);
      });
      for(const delta of gap?[-gap/2,gap/2]:[0]){
        const px=x+(angle===90?0:delta),py=y+(angle===90?delta:0);
        body(move(disc(7.8),px,py),17.2,18.2,'#465050','#655e52');
        screw(cx+px,cy+py,20,6.6);
      }
      surface(5.5,g=>{
        g.font='bold 6.6px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
        g.fillStyle='#fffef4';g.fillText(label,tx,ty+1);
        g.fillStyle='#645e51';g.fillText(label,tx,ty);
      });
    }
    surface(5.6,g=>{
      g.rotate(-.54);g.font='bold 5px sans-serif';g.fillStyle='#62697a';g.textAlign='center';g.fillText('S4-700',0,62);
    });
  }
}
