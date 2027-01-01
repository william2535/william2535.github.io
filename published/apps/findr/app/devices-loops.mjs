// Enlarged terminal details from the original pages, in local drawing units.
// The engraved plates, switch and round symbols represent the schematic.
// They do not imply particular detector, sounder or switch hardware.
// Connection order follows wiring-faces-a, including the reversed MxPro 4.
const pi=Math.PI,tau=2*pi;
const pcb='#155842', dark='#172837', brass='#cca956', steel='#bac6cb',ink='#14232f',shade='#52636d';
const white='#f8fcff',ivory='#e6e9e5',green='#198854',red='#dd5043';
function plate(m,w,h,col=pcb){
  m.box(0,0,0,w,h,2.2,shade);
  m.box(0,0,2.2,w-.6,h-.6,1.1,col);
}
function screw(m,x,y,z,r,rot){
  m.cyl(x,y,z-1.9,r+1,.68,ink,r+.95,16);
  m.cyl(x,y,z-1.22,r,1.22,steel,r-.48,20);
  m.box(x,y,z,r*1.76,1.14,.13,shade,rot);
  m.box(x,y,z+.13,r*1.69,.55,.08,'#080e16',rot);
}
function block(m,x,y,rot=null,z=17){
  m.box(x,y,3.3,13.92,20,z-5.2,'#136b42');
  m.box(x,y,z-1.9,13.69,19.66,.86,green);
  m.box(x,y+6.96,z-1.04,9.7,3.9,.18,ink);
  m.box(x,y+7.9,z-.86,8.15,.91,.31,brass);
  m.box(x,y-7.44,z-1.04,13.3,1.06,.54,'#72be84');
  m.ring(x,y,z-1.05,4.45,5.13,1.18,'#3f9b6f',0,tau,18);
  if(rot===null)m.screw(x,y,z,4.04,.35);
  else screw(m,x,y,z,4.12,rot);
}
function post(m,x,y){
  m.cyl(x,y,3.31,6.91,3.21,steel,6.4,20);
  for(const z of [6.52,11.23]){
    m.cyl(x,y,z,5.61,3.03,steel,5.31,6);
    m.cyl(x,y,z+3.03,6.34,.82,shade,6.18,20);
    m.cyl(x,y,z+3.85,6.34,.86,steel,6.21,20);
  }
  m.cyl(x,y,15.94,2.54,3.06,shade,2.5,16);
  for(const z of [16.42,17.39,18.32])m.ring(x,y,z,2.46,2.71,.33,steel,0,tau,16);
}
function tag(m,text,x,y,w=13,h=4.34,z=3.42,c=white){m.text(text,x,y,z,h,c,0,w)}
function terminalStrip(name,labels,xs,small=false){
  // XFP 16 has a separate earth-fault detect screw to the left of A+.
  // The cable screen post is above and to the left, separate from that bank.
  const pins=xs.map(x=>[x,small?19:8,17]);
  if(small)pins.push([-48,-20,19]);
  return {name,width:small?124:80,height:small?78:52,pins,build(m){
    if(small){
      plate(m,122,76,ivory);
      m.box(0,15,2.18,122,46,1.21,pcb);
      post(m,-48,-20);
      block(m,-12,19);
      tag(m,'Earth fault detect',-33,3,38,4);
      tag(m,'Addressable loop',25,-3,56,4.2);
      for(const x of [3,37]){
        m.ring(x,-23,3.31,9,10,.43,steel,0,tau,20);
        m.cyl(x,-23,3.31,8.9,.58,'#cdd3d1',8.81,20);
      }
    }else{
      plate(m,78,50);
      tag(m,name,0,-18,68,4.34);
    }
    for(let i=0;i<xs.length;i++){
      const [x,y]=pins[i];
      block(m,x,y);
      tag(m,labels[i],x,y-15);
    }
  }};
}

// Advanced connection details. On p.24 the removable plug is below the
// header. Both p.28 figures have it above the header, with mirrored slots.
function loopPlug(name,flip=false){
  const y=flip?15:-5,xs=[-21,-7,7,21],pins=xs.map(x=>[x,y,17]);
  const order=flip?pins.slice().reverse():pins;
  return {name,width:69,height:69,pins:order,build(m){
    plate(m,67,67);
    const s=flip?-1:1;
    m.box(0,y+s*14,3.31,56,15,9.4,'#147949');
    m.box(0,y+s*20,12.71,56,1.42,.6,'#6ec18f');
    for(const x of xs)block(m,x,y,s*.69);
    for(const x of [-14,14])m.box(x,y+s*12,12.7,3.54,9.7,1.1,'#66bc86');
    tag(m,name,0,flip?-26:25,56,5);
    order.forEach(([x],i)=>tag(m,['OUT +','OUT −','IN +','IN −'][i],x,flip?-14:-22,13,3.88,flip?13.1:3.44));
  }};
}
function pad(m,x,y,z,positive){
  m.cyl(x,y,z-1.37,3.46,1.37,positive?red:ink,3.26,16);
  m.cyl(x,y,z,2.39,.17,steel,2.25,14);
  m.cyl(x,y,z+.17,1.55,.12,shade,1.47,14);
}
function symbol(m,x,y,iso){
  m.cyl(x,y,3.31,14,3.51,steel,13.8,26);
  m.cyl(x,y,6.82,13.6,1.82,ivory,13.2,26);
  m.ring(x,y,8.64,12.15,12.72,.17,shade,0,tau,26);
  pad(m,x,y+5.4,10,true);
  if(iso)for(const sign of [-1,1])pad(m,x+sign*5.52,y-5.4,10,false);
  else pad(m,x,y-5.4,10,false);
}
const loopDevices={name:'Loop symbols',width:110,height:87,pins:[[-36,-15.6,10],[-36,-26.4,10],[-36,26.4,10],[-36,15.6,10]],
 build(m){
  plate(m,108,85,dark);
  for(const y of [-21,21]){
    for(const s of [-1,1])m.box(0,y+s*5.4,3.31,87,1.39,.6,s>0?red:steel);
    for(const x of [-36,0,36])symbol(m,x,y,x===0);
  }
  tag(m,'ISOLATORS',0,0,28,3.82);
  tag(m,'FIRST',-36,-38.46,27,3.52);
  tag(m,'LAST',-36,38.46,27,3.52);
 }};
function radial(name){
  return [{name,width:57,height:74,pins:[[0,17,14],[0,-7,14]],build(m){
    plate(m,55,72);
    tag(m,name,0,-28,47,5.32);
    for(const s of [-1,1]){
      const y=5+s*12;
      m.box(0,y,3.31,23,23,8.73,green);
      m.box(0,y,12.04,22.1,22.1,.83,'#3b9869');
      screw(m,0,y,14,6,.7);
      tag(m,s>0?'+':'−',-19,y,9,8.1);
    }
  }},{name:'Sounder symbol',width:50,height:59,pins:[[0,5.4,10],[0,-5.4,10]],build(m){
    plate(m,48,57,dark);
    symbol(m,0,0,false);
    tag(m,'POLARISED',0,-21,40);
    tag(m,'SOUNDER',0,21,40);
    tag(m,'−',-18,-5.4,7,5.5);
    tag(m,'+',-18,5.4,7,5.5);
  }}];
}
// Each marker on the routing card is a whole terminal pair. The reference
// point is the centre between the two screws, not an extra conductor.
const groups=[-46,-32,-18,1,15,34,48];
const routing={name:'MxPro 5 · routing interface',width:134,height:57,pins:groups.map(x=>[x,-9,12]),
 build(m){
  plate(m,132,55,'#81accf');
  for(const [i,x] of groups.entries()){
    m.box(x,-6,3.3,13.98,28,5.6,pcb);
    m.box(x,-10,8.9,13.92,15,2.09,green);
    for(const side of [-1,1])screw(m,x+side*3.5,-9,12,2.16,-.76);
    tag(m,['FSI','OUT','IN','OUT','IN','OUT','IN'][i],x,3,12,4.26,9.02);
  }
  for(const [x,text] of [[-31,'FIRE 1'],[8,'FIRE 2'],[41,'FAULT']])tag(m,text,x,14,26,4.33,3.53,ink);
  tag(m,'Routing interface',0,22,53,3.51,3.53,ink);
  for(const s of [-1,1])m.screw(s*60,12,5.31,3.53,.66);
 }};

// DFU1200510 p.10 Fig.7. Both contacts are drawn open and share a return.
const auxiliary=terminalStrip('Auxiliary',['+24V','I/P1','I/P2','0V'],[-21,-7,7,21]);
const switches={name:'Input contacts',width:82,height:70,pins:[[-20,-12,11],[-24,13,11],[24,13,11]],
 build(m){
  plate(m,80,68,dark);
  for(const [x,y,word] of [[-20,-12,'Input 1'],[-24,13,'Input 2']]){
    for(const a of [x,x+26]){
      m.cyl(a,y,3.31,4.56,6.77,brass,4.37,18);
      m.cyl(a,y,10.08,3.17,.92,steel,3,14);
    }
    m.box(x+10,y-4,9.43,21.55,2.41,1.37,brass,-.38);
    m.box((x+26+24)/2,y,4,24-x-26,2.22,1.44,steel);
    tag(m,word,x,y-13,25,4.3);
  }
  m.box(24,.5,4,2.22,27,1.46,steel);
  m.cyl(24,13,3.31,4.55,6.73,brass,4.3,16);
  m.screw(24,13,11,3.08,.5);
  tag(m,'Common',24,24,23,4.14);
 }};
// XFP 32-zone p.10. Unlike the Advanced round symbols, + is at the top.
const sounder={name:'Sounder symbol',width:69,height:72,pins:[[-19,-14,10],[-19,14,10]],
 build(m){
  plate(m,67,70,dark);
  tag(m,'POLARISED SOUNDER',0,-27,58,4.58);
  m.box(-9,0,3.33,1.4,23,3.8,ivory);
  m.ring(-9,0,3.33,.04,11.46,3.8,ivory,-pi/2,pi/2,24);
  for(const s of [-1,1]){
    m.box(-19,s*10,3.32,1.22,9,3.6,steel);
    m.box(-14,s*5.73,3.32,11,1.22,3.6,steel);
    pad(m,-19,s*14,10,s<0);
    tag(m,s<0?'+':'−',-27,s*14,7,6.41);
    m.ring(1,0,3.32,s<0?7.5:14.5,s<0?9.1:16.1,2.2,steel,-1.07,1.07,16);
  }
 }};
function network(bonded){
  // AFP network card drawing, p.7. Upper A/B and the centre C are distinct
  // from the lower A/B pair. One end of the screen also bonds at the post.
  const x=bonded?8:-7,ys=[-32,-20,-8,4,16];
  return {name:bonded?'Bonded panel':'Next panel',width:bonded?96:49,height:122,
    pins:[[x,-32,14],[x,-20,14],bonded?[-34,9,19]:[x,-8,14]],build(m){
      if(bonded){
        m.box(-30,0,0,34,120,3.31,ivory);
        post(m,-34,9);
        m.tube([[-34,9,13],[-38,-12,17],[-35,-24,18],[-23,-29,18],[-10,-17,18],[x,-8,14]],1.12,steel,8);
      }
      const a=x+12;
      m.box(a,-12,0,38,94,3.3,pcb);
      m.box(a+4,46,0,30,23,3.3,pcb);
      for(const [i,y] of ys.entries()){
        m.box(x,y,3.3,13,11.93,9.7,green);
        screw(m,x,y,14,3.91,pi/2);
        tag(m,'ABCAB'[i],x+12,y,6,5.1);
      }
      m.text('RS485',x+23,-10,3.51,5.04,white,-pi/2,29);
      for(const y of [21,30])m.box(x+21,y,3.31,5,7,2.52,ink);
      m.box(x+16,39,3.31,23,8,6.49,ink);
      m.ring(x+17,51,3.31,2.53,4.16,.73,steel,0,tau,18);
      m.cyl(x+17,51,3.31,2.47,.11,ink,2.47,16);
    }};
}
// The archive activity is terminal identification only. No leads are fitted.
const standby={name:'Standby pair',width:174,height:64,pins:[[-13,16,19],[-13,-16,19],[13,-16,19],[13,16,19]],
 build(m){
  for(const s of [-1,1]){
    m.box(s*44,0,0,83,55,13,ink);
    m.box(s*44,0,13,82,54,1.7,dark);
    tag(m,'12 V',s*51,0,29,8.11,14.85);
    for(const h of [-1,1]){
      const positive=h===s;
      m.box(s*18,h*16,14.7,14,10,2.44,positive?red:ink);
      m.box(s*13,h*16,17.14,6,8,1.86,steel);
      m.box(s*19,h*16,17.14,7,3,.94,steel);
      tag(m,positive?'+':'−',s*6,h*16,6,5.17,14.95);
    }
  }
 }};
export default {
 'advanced-9e6af4fbfd7d-p24-mxpro-4-detector-loop-wiring':[loopPlug('MxPro 4',true),loopDevices],
 'advanced-9e6af4fbfd7d-p25-mxpro-4-sounder-and-relay-circuits':radial('MxPro 4'),
 'advanced-a18ea5cccf04-p28-mxpro-5-detector-loop-wiring':[loopPlug('MxPro 5'),loopDevices],
 'advanced-a18ea5cccf04-p29-mxpro-5-sounder-circuits-and-active-eol':radial('MxPro 5'),
 'advanced-a18ea5cccf04-p33-mxpro-5-monitored-fire-fault-routing':[routing],
 'advanced-c1f080ef94b1-p28-axis-en-detector-loop-wiring':[loopPlug('Axis EN'),loopDevices],
 'advanced-c1f080ef94b1-p29-axis-en-sounder-circuits-and-active-eol':radial('Axis EN'),
 'c-tec-44b03d254ee3-p9-xfp-16-zone-analogue-loop-connections':[terminalStrip('XFP 16 · loop',['A+','A−','B+','B−'],[2,21,35,49],true)],
 'c-tec-44b03d254ee3-p10-xfp-16-zone-sounders-relays-and-inputs':[{...auxiliary,pins:auxiliary.pins.slice(1)},switches],
 'c-tec-ba3f93b60d06-p9-xfp-32-zone-analogue-loop-connections':[terminalStrip('CONN8',['A+','A−','B+','B−'],[-21,-7,7,21])],
 'c-tec-ba3f93b60d06-p10-xfp-32-zone-sounders-inputs-and-relay-wiring':[sounder,{...sounder,name:'Next sounder'}],
 'c-tec-ba3f93b60d06-p11-xfp-32-zone-pc-link-and-battery-connections':[standby],
 'c-tec-ec140ad546f0-p7-xfp-32-zone-repeater-batteries-relay-and-network':[network(true),network(false)]
};
