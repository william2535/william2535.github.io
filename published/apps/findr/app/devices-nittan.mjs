// Relative positions follow the selected Nittan / Protec figures. Colours,
// depth and finish are illustrative except for explicitly coloured leads.
// Circuit-only figures use raised, labelled schematic markers.
const tau=2*Math.PI,ivory='#f1f0e8',grey='#b3bdc1',dark='#192b38',silver='#d1d4d1',gold='#d4b16e',green='#235f55',red='#bd332a';
function panel(m,w,h){
  m.box(0,0,0,w,h,2.9,grey);m.box(0,0,2.9,w-.9,h-.9,.6,ivory);
}
function bolt(m,x,y,z,r=4,a=-.9){
  m.cyl(x,y,z-1.5,r+.45,.5,dark);
  m.cyl(x,y,z-1,r,1,silver,r-.32,20);
  m.box(x,y,z,r*1.62,.81,.12,dark,a);
}
function marker(m,x,y){
  m.cyl(x,y,3.5,2.7,.65,gold);m.cyl(x,y,4.15,1.65,.15,dark);
}
function caption(m,y){m.text('SCHEMATIC',0,y,3.64,3.45,green);}
function terminals(m,x,y,labels,side=0){
  labels.forEach((s,i)=>{
    const u=x+(side?0:i*12),v=y+(side?i*12:0),sx=side*15;
    m.box(u+sx/2,v+(side?0:7),9,side?25:11.92,side?11.92:25,7,grey);
    m.box(u+sx/2,v+(side?0:7),16,side?24.4:11.7,side?11.7:24.4,.7,ivory);
    bolt(m,u,v,18,4.1,i*.42-.8);
    m.box(u+sx,v+(side?0:15),16.7,8.6,8.6,.2,dark);
    m.box(u+sx,v+(side?0:15),16.9,6.5,6.5,.3,grey);
    m.box(u+sx,v+(side?0:15),17.2,5.7,3.7,.15,'#475555');
    m.text(s,u+sx*1.96,v+(side?0:-11),9.25,4,dark,0,side?16:11.7);
  });
}
const moduleIO={name:'EV-2I1O',width:172,height:109,pins:[[-65,-28,18],[-29,-28,18],[29,-28,18],[65,-28,18],[-13,25,18],[0,25,18],[13,25,18]],build(m){
  panel(m,172,109);m.box(0,0,3.5,158,101,5.5,ivory);
  for(const u of [-1,1]){
    m.box(75*u,0,9,6,97,3,grey);m.box(75*u,0,12,5,95,1,ivory);
    m.box(44*u,26,9,44,30,6,grey);m.box(44*u,26,15,43,29,1,ivory);
    m.cyl(82*u,0,3.6,3.5,.3,dark);m.ring(82*u,0,3.9,3.6,4,2,grey);
  }
  terminals(m,-65,-28,['Lin+','Lin−','Lout+','Lout−']);
  terminals(m,29,-28,['A+','A−','B+','B−']);
  m.box(0,0,9,142,1.8,2,grey);
  m.text('EV-2I1O',0,-18,9.25,5,dark);
  ['N/C','COM','N/O'].forEach((s,i)=>{
    const x=13*(i-1);
    m.box(x,25,9,12.9,20,7,grey);m.box(x,25,16,12.55,19.75,.5,ivory);
    bolt(m,x,25,18,5.1);m.text(s,x,42,9.15,4.5,dark);
  });
}};
const relay={name:'EV-240V MRA · schematic',width:111,height:116,pins:[-38,-24,-10].map(y=>[-25,y,4.3]),build(m){
  panel(m,111,116);caption(m,52);
  m.box(8,0,3.5,72,93,.11,'#e5e7e2');
  ['ORG','BLU','YEL','RED','WHT','BLK','VIO'].forEach((s,i)=>{
    const y=-38+i*14;
    m.tube([[-38,y,3.9],[-25,y,3.9],[i<3?20:-23,y,3.9]],.84,['#e57722','#3277bd','#e3bc14',red,'#ffffff',dark,'#8755ae'][i]);
    m.text(s,-46,y,3.65,4,dark);marker(m,-25,y);
    if(i<3){m.text(['N/O','COM','N/C'][i],10,y-4,3.81,4,dark);marker(m,20,y);}
  });
  m.tube([[20,-24,4],[33,-13,4],[33,-10,4],[20,-10,4]],.84,dark);
  m.tube([[20,-38,4],[33,-38,4],[33,-35,4]],.84,dark);
  m.text('EV-240V MRA',8,33,3.8,4.5,dark);
}};
function schemaBase(name,heat=false,full=false){
  const xy=heat?[[-30,18],[-30,-16],[0,-36],[0,38]]:[[-29,22],[-29,-24],[0,-38],[0,39]];
  if(full)xy.push([29,-24],[31,22]);
  return {name:name+' · schematic',width:100,height:100,pins:(full?[4,5]:[0,3]).map(i=>[...xy[i],4.3]),build(m){
    m.cyl(0,0,0,50,3.5,ivory);m.ring(0,0,3.5,48,49.6,.6,dark);caption(m,1);
    xy.forEach(([x,y],i)=>{marker(m,x,y);m.text(['1','2','3','6','4','5'][i],x*.68,y*.68,3.77,5.6,dark);});
  }};
}
const beacon={name:'EV-PSBCN · schematic',width:100,height:100,pins:[[-13,-31,4.3],[-4,-31,4.3]],build(m){
  m.cyl(0,0,0,50,3.5,ivory);m.ring(0,0,3.5,48,49.6,.6,dark);caption(m,15);
  ['RIL','+ve IN','−ve IN','−ve OUT','+ve OUT'].forEach((s,i)=>{
    const x=-22+i*9,y=i? -21:-13;
    m.box(x,y,3.5,8.8,25,.1,grey);m.text(s,x,y+2,3.7,3.9,dark,Math.PI/2,18);marker(m,x,y-10);
  });
  m.ring(23,-12,3.5,4,4.5,.36,dark);
}};
const hiop={name:'EV-HIOP · loop detail',width:112,height:69,pins:[-25,-14,14,25].map(x=>[x,1,20]),build(m){
  m.box(0,5,0,110,46,4,'#7f2b1d');
  m.ring(0,66,0,89,96,10,red,-2.22,-.92);
  m.ring(0,66,10,89,94,2,'#db6550',-2.22,-.92);
  m.box(0,-13,4,76,18,11,red);m.box(0,-15,15,72,12,1,ivory);
  for(const d of [-1,1]){
    m.box(d*19.5,-5,4,24,20,8,'#552725');
    m.box(d*19.5,-5,12,22,17,3,'#47463c');
    m.text(d>0?'IN':'OUT',d*19.5,-12,16.2,4,dark);
    for(const k of [-1,1]){
      const x=d*19.5+k*5.5;
      m.box(x,1,12,10.9,12,7,ivory);m.cyl(x,1,19,4.5,1,grey);
      m.cyl(x,1,20,3.55,.12,dark);m.ring(x,1,20,3.55,4.4,1,ivory);
      m.text(d===k?'+':'−',x,-17,16.2,4,dark);
    }
  }
  m.text('LOOP',0,-14,16.2,4,dark);
  m.cyl(0,13,4,7,5,gold,7,6);bolt(m,0,13,10.5,5.3);
}};
const callPoint={name:'EV-MCP2 · IP24 schematic',width:116,height:110,pins:[[33,-42,4.3],[33,-35,4.3],[-33,32,4.3],[-33,39,4.3]],build(m){
  panel(m,116,110);caption(m,49);
  for(const s of [-1,1]){
    const y=s>0?-42:32;
    m.box(s*40,y+3.5,3.5,22,15,.4,'#8ac459');
    for(const i of [0,1]){
      const x=-7+i*6;
      m.tube([[s*33,y+i*7,4],[x,y+i*7,4],[x,-s*26,4]],.82,i?dark:red);
      marker(m,s*33,y+i*7);
    }
  }
  m.box(10,0,3.5,62,54,.5,dark);m.box(10,0,4,61,53,.3,ivory);
  m.text('EV-MCP2-SCI',10,-17,4.5,5,dark);m.box(15,-4,4.3,25,12,.3,dark);m.box(15,-4,4.6,24,11,.2,ivory);
}};
const ip67={name:'EV-MCP2 · IP67',width:102,height:51,pins:[-30,-10,10,30].map(x=>[x,2,13]),build(m){
  panel(m,102,51);m.box(0,2,3.5,97,13,3,grey);
  ['+ IN','− IN','− OUT','+ OUT'].forEach((s,i)=>{
    const x=(i-1.5)*20;m.box(x,2,6.5,19.93,22,4,grey);m.box(x,2,10.5,19.53,21.4,1,ivory);
    bolt(m,x,2,13,6,[1.14,1.32,1.4,1.57][i]);m.text(s,x,-16,3.65,4.5,dark);
  });
}};
const mini={name:'EV-Mini IP2',width:138,height:125,pins:[-21,21].flatMap(x=>[-18,-6,6,18].map(y=>[x,y,18])),build(m){
  m.box(0,0,0,136,106,7.7,grey);m.box(0,0,7.7,133,104,1.3,ivory);
  for(const d of [-1,1]){
    m.box(0,d*56,0,23,12,4,ivory);m.cyl(0,d*56,4,4.7,.25,dark);
    m.ring(0,d*56,4.25,4.5,5.3,.7,grey);
    for(const s of [-1,1])m.box(37*s,50*d,9,9,3,1,grey);
  }
  m.ring(0,-33,9,2.3,3.5,.6,grey);m.box(0,34,9,18,7,1,grey);m.box(0,34,10,14,3,.4,dark);
  terminals(m,-21,-18,['Lin+','Lin−','Lout+','Lout−'],-1);terminals(m,21,-18,['A+','A−','O+','O−'],1);
}};
const plusXY=[[-15,-30],[13,-29],[17,28],[-7,32],[-28,17]];
const plus={name:'6000PLUS base',width:100,height:100,pins:plusXY.map(([x,y])=>[x,y,11]),build(m){
  m.cyl(0,0,0,50,3,grey);m.cyl(0,0,3,49,1,ivory);
  m.ring(0,0,4,46,49.8,6,ivory);m.ring(0,0,10,48,49,.4,grey);
  for(const s of [-1,1]){
    m.box(s*30,0,4,18,12,2,grey);m.box(s*30,0,6,17,11,1,ivory);
    m.box(s*30,0,7,11,4,.2,dark);
    for(const k of [-1,1])m.cyl(s*30+5.5*k,0,7,2,.3,dark);
  }
  plusXY.forEach(([x,y],i)=>{
    const a=Math.atan2(y,x);
    m.box(x,y,4,15,12,4,grey,a);m.box(x,y,8,14,10,1,gold,a);bolt(m,x,y,11,4.3,a+.5);
    m.box(x*1.29,y*1.29,4,6,9,5,ivory,a);m.text(['X','Y','W','Z','Scr'][i],x*.65,y*.65,4.28,5,dark);
  });
  m.text('MADE IN THE UK',-31,-19,4.2,2.8,dark,-1.02,23);
  m.box(-3,-23,4,10,9,6,grey,-.3);m.box(-3,-23,10,9,8,1,ivory,-.3);
}};
const dcm={name:'6000/DCM · detail',width:233,height:69,pins:[-105,-75,-36,-6,33,63,93].map(x=>[x,-10,13]),build(m){
  m.box(0,0,0,233,69,4,dark);
  ['FEEDBACK','CONTROL','CLOSED','OPEN','CLOSED','SET POINT','OPEN'].forEach((s,i)=>{
    const start=[-105,-75,-36,-6,33,63,93][i];
    for(let j=0;j<2;j++){
      const x=start+j*15;
      m.box(x,-10,4,14.96,31,7.5,ivory);bolt(m,x,-10,13,5.4,1.4);
      for(const k of [-1,1])m.box(x,-10+11*k,11.5,8.4,3,.12,grey);
      if(i<4)m.text(j?'−':'+',x,10,4.2,5,ivory);
    }
    m.text(s,start+7.5,19,4.2,4,ivory,0,28);
    m.text(i<2?'ACTUATOR':i<4?'LIMIT SWITCH':'OUTPUT',start+7.5,26,4.2,3.4,grey,0,28);
  });
}};
function zone(name){
  return {name,width:84,height:92,pins:[-30,-10,10,30].map(y=>[-24,y,13]),build(m){
    panel(m,84,92);
    ['ZONE +','ZONE −','SND +','SND −'].forEach((s,i)=>{
      const y=i*20-30;m.box(-24,y,3.5,30,19.99,7.8,grey);m.box(-24,y,11.3,29,19.5,.2,ivory);bolt(m,-24,y,13,8,[-.3,-1.22,.45,1.57][i]);m.text(s,13,y,3.7,7,dark);
    });
  }};
}
// The product pictures have no terminal views. Pads are on the drawn rails.
const field={name:'Zone and sounder · schematic',width:96,height:108,pins:[[26,-34,4.3],[26,-14,4.3],[26,6,4.3],[26,26,4.3]],build(m){
  panel(m,96,108);caption(m,47);
  for(const y of [-34,-14,6,26]){m.tube([[-42,y,3.6],[42,y,3.6]],.6,dark);marker(m,26,y);}
  m.box(-8,-24,3.6,35,33,6,red);m.box(-8,-24,9.6,31,13,.4,ivory);
  m.text('→ • ←',-8,-24,10.2,5,dark);m.cyl(-8,16,3.6,16,8,red,19);m.cyl(-8,16,11.6,17,.3,'#76221a');m.cyl(-8,16,11.9,6,5,red);
}};
export default {
 'device-doc-nittan-c2305fc3416e-p4-dual-input-relay':[moduleIO],
 'device-doc-nittan-60acce3d2e53-p2-mra-voltage-examples':[relay],
 'device-doc-nittan-24b1fd056ba7-p9-ev-dph-base':[schemaBase('UB-4-EV'),schemaBase('STB-4SE-EV')],
 'device-doc-nittan-2baa1e344172-p6-ev-h-base':[schemaBase('UB-6-EV',true),schemaBase('STB-4SE-EV',true)],
 'device-doc-nittan-f912292fc103-p1-hiop-sounder-terminals':[hiop],
 'device-doc-nittan-509751ace6d5-p1-mcp-loop':[callPoint],
 'device-doc-nittan-92f082662910-p1-mcp-loop':[ip67],
 'device-doc-nittan-c65c530f2411-p2-mini-ip2-input':[mini],
 'device-doc-nittan-651d5abec767-p9-ev-ps-base':[schemaBase('UB-6',false,true),beacon],
 'protec-502abea1875d-p2-protec-common-base':[plus],
 'protec-ce38ec46cb37-p2-damper-module':[dcm],
 'protec-3d5612b83a2a-p2-lcm-loop-zone':[zone('6000/LCM'),field],
 'protec-19c2f3a94324-p2-lpza-loop-zone':[zone('6000/LPZA'),field]
};
