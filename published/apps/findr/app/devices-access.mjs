// Illustrated system routes and contact symbols are labelled schematic.
// Device outlines and colours are illustrative. Contacts follow page order.
const white='#f2f2ed',black='#1f2631',yellow='#f7de19',green='#408542',red='#dd3e27',silver='#b9c2ce';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function part(name,width,height,pins,build){
  return {name,width,height,pins:pins.map(([x,y,z=12])=>[x,y,z]),build};
}
function line(m,points,c=black,r=1,z=7){
  m.tube(points.map(([x,y])=>[x,y,z]),r,c);
}
function point(m,x,y){m.cyl(x,y,4,3.3,8,black)}
function keys(m,x,act){
  m.box(x,0,0,59,104,13,act?silver:'#515b69');
  m.box(x,0,13,50,93,2,act?'#91969c':silver);
  for(let j=0;j<12;j++){
    const a=x+(j%3-1)*14,b=(j>>0)-(j%3),y=b*4+(act?-11:-30);
    m.cyl(a,y,15,6,2,black);m.cyl(a,y,17,5.6,2,white,5.1);
    if(!act)m.text('123456789*0#'[j],a,y,19,5,black);
  }
  if(act)m.text('ACT',x,-36,15,7,white);
  for(let j=0;j<3;j++)m.cyl(x+(j-1)*10,act?-26:37,15,2.8,2,[green,yellow,red][j]);
}
const act=part('ACT10 · system schematic',193,193,[[-75,-77],[-58,0],[65,0],[62,-33],[0,82],[-75,68],[75,68]],m=>{
  m.box(0,0,0,193,193,4,'#c2cfda');keys(m,0,true);
  for(const path of [[[-75,-77],[-75,-33],[-29,-33]],[[-58,0],[-29,0]],[[65,0],[29,0]],[[62,-33],[29,-33]],[[0,82],[0,52]],[[-75,68],[-75,35],[-29,35]],[[75,68],[75,35],[29,35]]]){
    line(m,path);point(m,...path[0]);
  }
});
const compact=part('Compact K Series',196,158,seq(8,i=>[89,(i-3.5)*19,11]),m=>{
  keys(m,-62,false);
  [red,black,'#ffee28',green,'#8b5c95','#177ac9','#986333','#ef8d25'].forEach((c,i)=>{
    const y=(i-3.5)*19;
    m.tube(seq(23,j=>{const t=j/22;return [-33+122*t,y*t*t*(3-2*t)+(i-3.5)*2.5*(1-t),8]}),2.2,c);
  });
});
function paxton(io){
  const pins=io?seq(8,i=>[100,43-18*(i>>1)+9*(i%2),15]):[[100,-53,15],[100,-38,15]];
  return part(io?'Paxton Net2 I/O':'Paxton Switch2',221,207,pins,m=>{
    m.box(0,0,0,188,176,11,yellow);m.box(0,0,0,123,203,11,yellow);
    for(const x of [-51,51])for(const y of [-92,92]){
      m.cyl(x,y,11,5,1,black);m.screw(x,y,13,4,.5);
    }
    m.text(io?'Paxton  I/O':'Paxton  Switch2',0,-92,11,7,black);
    function lug(x,y,k,c=green){
      const s=Math.sign(x);
      m.box(x,y,1,19,io?9:15,12,c);
      m.box(x+7*s,y,13,2.5,io?6:9,.6,black);m.screw(x,y,15,io?3.3:4.9,.75);
      if(k)m.text(k,s*75,y,11,5.4,black,0,25);
    }
    if(io){
      for(let j=0;j<4;j++){
        const y=-70+42*j;
        ['COM','N.O','N.C'].forEach((k,i)=>lug(-100,y+9*i,k,black));
        m.cyl(-25,y+9,11,4,1.8,'#e78934');
        m.cyl(56,47-18*j,11,4,2,'#e59445');
        m.text(j+1,71,47-18*j,11,6,black);
      }
      lug(100,-29,'12–24V');lug(100,-20,'0V');pins.forEach(([x,y])=>lug(x,y));
      m.box(17,91,0,27,24,8,silver);m.text('10/100 Ethernet',17,79,11,5,black);
      for(const y of [-42,20])m.box(10,y,11,40,57,.4,'#f2d411');
    }else{
      ['ALARM','12V','0V','N.C.','N.O.','COM'].forEach((k,i)=>lug(100,-53+15*i,k));
      ['12V','LED','LED','LED','Data','Clock','','0V','','EXIT'].forEach((k,i)=>lug(-100,-53+15*i,k));
      [red,'#e59635',green].forEach((c,i)=>m.cyl(-59,-38+i*15,11,4,.4,c));
      m.box(27,46,11,89,48,1,silver);m.text('405-321',27,46,12,6,black);
      m.box(0,-10,11,22,74,1,silver);for(let i=0;i<26;i++)m.box(0,-40+i*2.3,12,9,.5,.2,black);
    }
  });
}
const switches=part('Switches 1–4 · schematic',99,184,seq(8,i=>[i&2?-18:18,43-42*(i>>1)+19*(i%2)]),m=>{
  m.box(0,0,0,99,184,4,'#ccd6dc');
  for(let j=0;j<4;j++){
    const x=j%2?-18:18,y=43-j*42;
    point(m,x,y);point(m,x,y+19);line(m,[[x,y],[x+14,y+14]]);
    m.text(j+1,x-15,y+9,4,8,black);
  }
});
const alarm=part('12 V DC alarm',105,143,[[-4,65,10],[8,65,10]],m=>{
  m.box(0,-15,0,99,99,25,'#d57327');
  m.lathe(0,-15,[[0,25],[45,25],[45,26],[42,28],[36,33],[27,37],[17,39],[0,40]],'#e49639');
  for(const x of [-44,44])for(const y of [-59,29])m.screw(x,y,26,3);
  for(const x of [-4,8])line(m,[[0,29],[x,65]],x<0?black:red,2);
});
const net=part('Net2 · network schematic',336,130,[[-139,0,19],[-73,0,14],[-25,-41,14],[-2,8,17],[43,45],[137,8,17]],m=>{
  m.box(0,0,0,336,130,4,'#cdd6df');
  m.box(-139,0,4,46,39,13,black);m.box(-139,-2,17,42,31,1,white);m.text('Server',-139,0,18,6,black);
  m.cyl(-73,0,4,23,10,white);m.text('LAN/WAN',-73,0,14,6,black);
  line(m,[[-139,0],[-73,0],[-37,42],[-2,42],[-2,22]],yellow,2);
  for(const x of [-2,68,137]){
    m.box(x,8,4,47,41,8,green);m.box(x,8,12,37,40,5,yellow);
    m.text('Net2',x,8,17,6,black);
    m.box(x-23,-41,4,10,22,10,black);
    line(m,[[x-23,-41],[x-29,-20],[x-22,3]]);
    if(x<137)line(m,[[x+9,25],[x+14,39],[x+29,45],[x+51,45],[x+70,38],[x+70,26]],red,2);
  }
});
export default {
  'act-6137ac1ea5e1-p7-system-schematic':[act],
  'act-6137ac1ea5e1-p6-typical-wiring':[
    part('ACT10 inputs',103,122,[-39,13,39].map(y=>[-34,y,11]),m=>{
      m.box(0,0,0,103,122,6,white);
      ['0V','Interlock (PB2)','Push Button','Door Contact'].forEach((v,i)=>{
        const y=-39+26*i;m.box(-34,y,6,20,26,4,black);m.screw(-34,y,11,6);m.text(v,11,y,6,7,black,0,62);
      });
    }),
    part('Door contacts · schematic',103,122,[[32,2],[0,-40],[-3,31]],m=>{
      m.box(0,0,0,103,122,4,white);
      m.box(-10,-36,4,31,31,5,silver);m.cyl(-10,-36,9,8,3,black);
      line(m,[[0,-40],[32,-40],[32,31],[-3,31]]);point(m,32,2);
      for(const x of [-17,-3])m.box(x,31,4,6,31,8,black);
    })
  ],
  'paxton-0ff722d66548-p3-io':[paxton(true),switches],
  'paxton-191cfc4e7f90-p4-network':[net],
  'paxton-27e5d85e1edc-p2-connections':[paxton(false),alarm],
  'paxton-34d2fed7ef37-p3-wiring':[compact]
};
