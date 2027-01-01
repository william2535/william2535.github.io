// Connector details only. Model sizes, materials and spacing are enlarged
// visual approximations. No power, detector or auxiliary circuit is inferred.
//
// Honeywell Galaxy Dimension IE1-0063 Rev 1.0, Figs 2-6 / 2-7 show the
// data paths. The actual positions come from Fig 2-2, PDF p.14, and Fig 4-2,
// PDF p.53. The example uses line 1 and a Galaxy Mk7 backplate. The bus
// icons on the wiring page do not show the physical order of the terminals.
// Orisec INS008 (2018), pp.14, 18, 20 and 24. The p.24 output and supply details
// are separate excerpts. Their spacing is not a board layout.
const silver='#c1c9ca',gold='#c49c4d',ink='#172127',silk='#fafbf6';
const green='#25734f',light='#47a579',mask='#1d5c46',white='#eae8df',lip='#c5c3b8';
const {PI}=Math;
function board(m,w,h){
  m.box(0,0,0,w,h,2.23,'#baab69');
  m.box(0,0,2.23,w,h,.87,mask);
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*(w/2-4),y=j*(h/2-4);
    m.cyl(x,y,3.1,2.2,.22,silver,2.1,16);
    m.cyl(x,y,3.32,1.44,.13,ink,1.44,16);
  }
}
function screw(m,x,y,z,r,a){
  m.cyl(x,y,z-1.35,r+1.08,.21,'#112c26',r+1.08,20);
  m.ring(x,y,z-1.14,r+.47,r+1.18,1.47,light,0,PI*2,20);
  m.lathe(x,y,[[0,z-1.14],[r,z-1.14],[r,z-.4],[r-.46,z],[0,z]],silver,24);
  m.box(x,y,z,r*1.96,1.17,.1,'#687376',a);
  m.box(x,y,z+.1,r*1.84,.72,.08,ink,a);
}
// Orisec positions are centred on the slotted screw in each insert.
// The CP-50 network strip is at the lower left of the main board, with
// mouths facing down (p.14). Page 18 rotates it in the wiring example.
// The expander faces up (p.20). The p.24 individual examples face right.
function orisec(m,x,y,label,up=false,down=false){
  function box(u,v,z,w,h,d,c){
    m.box(x+(up||down?u:v),y+(up?-v:down?v:u),z,up||down?w:h,up||down?h:w,d,c);
  }
  box(0,10.5,3.1,13.89,34.6,9.28,'#21583f');
  box(0,10.5,12.38,13.8,34.48,1.36,green);
  box(0,9.28,13.74,13.84,1,1.42,light);
  box(0,26.58,13.74,13.84,1.25,1.06,light);
  for(const i of [-1,1])box(i*6.63,10.46,13.74,.6,33.93,1.9,light);
  box(0,18.88,13.74,10.85,14.83,.16,'#113a2b');
  box(0,18.72,13.9,9.7,13.52,.12,ink);
  box(0,14.56,14.02,8.4,3.41,.61,gold);
  box(0,16.27,14.63,8.06,1.36,.46,silver);
  box(0,24.2,14.02,8.65,.75,.57,silver);
  screw(m,x,y,15.09,4.55,up||down?0:PI/2);
  if(down){
    box(0,34.3,3.1,13.8,11.6,8.96,ink);
    m.text(label,x,y+34.3,12.24,4.52,silk,0,12.5);
    return;
  }
  box(0,-13.4,3.1,13.81,11.89,10.6,ink);
  m.text(label,x-(up?0:13.4),y+(up?13.4:0),13.8,4.52,silk,up?0:-PI/2,12.5);
}
function panel(network){
  const offsets=network?[-21,-7,7,21]:[-14,14],labels=network?['12V','0V','C','D']:['OP','12V'];
  return {
    name:network?'CP-50 · Network':'CP-50 · Output terminals',
    width:network?73:64,height:network?74:66,
    pins:offsets.map(v=>network?[v,-15,15.09]:[-4,v,15.09]),
    build(m){
      if(network){
        board(m,73,74);
        m.text('NETWORK',0,-29,3.2,4.91,silk);
        offsets.forEach((x,i)=>orisec(m,x,-15,labels[i],false,true));
        return;
      }else{
        // A pair of separate inserts, as shown on page 24.
        for(const y of offsets){
          m.box(0,y,0,58,19.9,2.26,'#b6a568');
          m.box(0,y,2.26,58,19.9,.84,mask);
        }
      }
      offsets.forEach((y,i)=>orisec(m,-4,y,labels[i]));
    }
  };
}
const expander={
  name:'(P)ZX-10 · IN',width:73,height:74,
  pins:[-21,-7,7,21].map(x=>[x,4,15.09]),
  build(m){
    board(m,73,74);
    ['12V','0V','Ci','Di'].forEach((s,i)=>orisec(m,(i-1.5)*14,4,s,true));
    m.text('IN',0,28.35,3.25,5.25,silk);
    m.text('(P)ZX-10',0,-30.17,3.25,4.35,silk);
  }
};
function resistor(m,a,b,value,vertical=false){
  const [x,y,z]=a,[X,Y]=b,mid=(x+X)/2,v=(y+Y)/2;
  const axial=(lo,hi,r,col)=>{
    const p=t=>vertical?[mid,v+t,z]:[mid+t,v,z];
    m.tube([p(lo),p(hi)],r,col,18);
  };
  m.tube([a,b],.81,silver,12);
  axial(-11.4,11.4,3.51,'#dbbc89');
  for(const k of [-1,1])axial(9*k-2.17,9*k+2.17,3.89,'#e3c89e');
  const bands=value===680?['#1c59ac','#838889','#754031']:['#754031','#151212','#cd3137'];
  bands.forEach((c,j)=>axial(-6+j*3.1,-4.65+j*3.1,3.62,c));
  axial(5.63,6.81,3.62,gold);
}
const led={
  name:'1 kΩ resistor and LED',width:115,height:60,
  pins:[[-36,-13,8],[-54,13,8]],
  build(m){
    // Page 24 shows the cathode above the anode, with the series
    // resistor on the lower lead. Separate wires are visible to the lens.
    resistor(m,[-54,13,8],[-14,13,8],1000);
    m.tube([[-14,13,8],[-11,13,8],[-11,6,8],[27,6,8]],1.04,silver,12);
    m.tube([[-36,-13,8],[-33,-13,8],[-33,-6,8],[27,-6,8]],1.04,silver,12);
    const disc=(x,X,r,R,c)=>{
      const arc=(u,a,t)=>[u,t*Math.cos(a),8+t*Math.sin(a)];
      for(let i=0;i<30;i++){
        const a=i*PI/15,b=(i+1)*PI/15;
        m.quad(arc(x,a,r),arc(x,b,r),arc(X,b,R),arc(X,a,R),c);
      }
    };
    disc(17,17,.01,13,'#882327');
    disc(17,21,13,13,'#a0212a');
    disc(21,21,13,11,'#bf2c36');
    disc(21,41,11,11,'#d6323b');
    for(let i=0;i<9;i++){
      const t=i*PI/18,T=(i+1)*PI/18;
      disc(41+11*Math.sin(t),41+11*Math.sin(T),11*Math.cos(t),11*Math.cos(T),'#e53c40');
    }
    m.tube([[24,-5.64,17.53],[39,-5.64,17.53]],.64,'#ffaba7',8);
    m.text('1 kΩ',-34,22.04,8,4.82,silk);
    m.text('Cathode',-5,-15.55,8,4.47,silk);
    m.text('Anode',4,15.55,8,4.47,silk);
  }
};
function galaxyBank(m,labels,y,angle){
  labels.forEach((label,i)=>{
    const x=(i-1.5)*14;
    m.box(x,y,3.1,13.94,20.74,11.11,'#14543e');
    m.box(x,y,14.21,13.72,20.46,1.44,green);
    m.box(x,y-8.93,15.65,13.84,.93,.74,light);
    m.box(x,y+8.94,15.65,13.84,1.02,.64,light);
    screw(m,x,y,17,4.64,i%2?angle:PI/2);
    m.box(x,y+16.03,3.1,13.94,10.38,6.83,'#164736');
    m.text(label,x,y+16.03,10.15,4.63,silk,0,13.25);
  });
}
function galaxy(twin){
  // Fig 2-2 is printed with the RS485 connectors along its lower edge.
  // Line 1 has LK5. Fig 2-7 places its termination at the branch ends.
  return {
    name:'Galaxy Dimension · Line 1',width:81,height:78,
    pins:[[-7,9,17],[-21,9,17]],
    build(m){
      board(m,81,78);
      galaxyBank(m,['B1','A1','GND','+12V'],9,0);
      m.box(5,-11,3.1,21,7,5,ink);
      for(let j=0;j<4;j++)m.box(-2.5+j*5,-11,8.1,1.68,1.68,3.18,gold);
      m.text('RS485   LINE 1',-12,-29.39,3.24,4.95,silk,0,40);
      m.text('LK5',23,-30,3.31,4.26,silk);
      m.box(23,-20,3.1,11.8,6.3,3.59,ink);
      for(const i of [-1,1])m.box(23+i*3,-20,6.69,1.74,1.74,5.4,gold);
      if(!twin){
        m.box(23,-20,6.69,11.28,6.21,6.7,'#21385a');
        for(const i of [-1,1])m.box(23+i*3,-20,13.39,2.5,2.48,.14,ink);
      }
    }
  };
}
function keypad(twin){
  // Lower backplate detail with enlarged four-way removable block.
  return {
    name:twin?'Mk7 · branch end':'Mk7 · first keypad',width:118,height:101,
    pins:[[-7,12,17],[-21,12,17]],
    build(m){
      m.box(0,0,0,115,96,3.1,white);
      for(const i of [-1,1]){
        m.box(i*56,0,3.1,3,96,10,lip);
        m.box(0,i*46.5,3.1,109,3,7.86,lip);
        m.box(i*34,43,3.1,10,5,11.38,white);
        m.box(i*34,43,14.48,10,2,.52,lip);
        const x=i*41;
        m.ring(x,6,3.1,7.55,9.05,1.76,lip,0,2*PI,22);
        m.box(x,6,3.1,10.24,4.27,.21,ink,i===1?0:PI/2);
        m.cyl(x,19,3.1,3.62,.46,lip,3.61,16);
      }
      m.box(-15,-26,3.1,20,36,.42,lip);
      m.box(-15,-26,3.52,18,36,.32,white);
      m.box(17,-23,3.1,22,11,2.77,lip);
      m.box(17,-23,5.87,20,9,.41,white);
      m.screw(23,-23,7.32,2.79,.44);
      galaxyBank(m,['B','A','+','−'],12,PI/2);
      if(twin){
        m.tube([[-21,12,17],[-21,8,21],[-32,-9,22]],.72,silver);
        m.tube([[-7,12,17],[-7,8,21],[4,-9,22]],.72,silver);
        resistor(m,[-32,-9,22],[4,-9,22],680);
        m.text('680 Ω',-14,-19,22,4.36,ink);
      }
    }
  };
}
export default {
  'honeywell-18a74589d3d1-p20-rs485':[galaxy(false),keypad(false)],
  'honeywell-18a74589d3d1-p21-twin-rs485':[galaxy(true),keypad(true)],
  'orisec-01d0e0ac004c-p18-network':[panel(true),expander],
  'orisec-01d0e0ac004c-p24-teol-outputs':[panel(false),led]
};
