// INS-30080 page 1. Model-space positions use the original 1400 × 1980 diagram.
const box=(x,y,w,h,r=0)=>{const p=new Path2D(); p.roundRect(x,y,w,h,r);return p;};
const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);return p;};
function shade(c,x,y,u,v,...colours){
  const g=c.createLinearGradient(x,y,u,v);
  colours.forEach((s,i)=>g.addColorStop(i/(colours.length-1),s));
  return g;
}
function fill(c,p,f,s,w=.65){
  c.fillStyle=f;c.fill(p);
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p);}
}
function label(c,t,x,y,size=8,angle=0,weight=500,align='center'){
  c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#242117';
  c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px Arial, sans-serif';c.fillText(t,0,0);c.restore();
}
function light(c,x,y,colour,r=9.8,lit=false){
  fill(c,disc(x,y,r+1.15),shade(c,x-r,y-r,x+r,y+r,'#393925','#f8f4cd','#8a8165','#282920'),'#5b501a');
  const glass=c.createRadialGradient(x-r*.3,y-r*.36,.1,x,y,r);
  glass.addColorStop(0,'#fff');glass.addColorStop(.3,lit?'#fff9c5':colour);
  glass.addColorStop(.62,colour);glass.addColorStop(1,'#32291d');
  fill(c,disc(x,y,r-.9),glass);
  if(lit){
    const halo=c.createRadialGradient(x,y,r*.4,x,y,r*3);
    halo.addColorStop(0,colour+'85');halo.addColorStop(1,colour+'00');
    fill(c,disc(x,y,r*3),halo);
  }
  c.fillStyle='#ffffffaa';c.beginPath();c.ellipse(x-r*.3,y-r*.46,r*.29,r*.13,-.46,0,Math.PI*2);c.fill();
}
const shell=new Path2D('M512 674 Q512 662 523 662 H545 Q556 662 556 651 Q557 636 569 636 H822 Q833 636 834 650 Q835 662 847 662 H893 Q905 662 905 674 V1045 Q905 1059 893 1059 H847 Q835 1059 834 1071 Q833 1084 820 1084 H569 Q556 1084 556 1071 Q556 1059 545 1059 H523 Q512 1059 512 1046 Z');
const terminalY=[698,720,742,763,784,805,827,849,871,892,914,936,957,979,1000,1021];
const rightY=[679,700,721,742,764,785,806,827,849,870,891,913,934,956,978,999,1019,1042];
const readers=['12V','Red LED','Amber LED','Green LED','Data/D0','Clock/D1','Media Detect','0V'];
const bands=['#e82e2a','#89613a','#f7902d','#05965a','#ffe600','#0180b9','#915493','#222429'];
const outputs=['12V','0V','N.C.','N.O.','COM','N.C.','N.O.','COM','Alarm','12V','Green LED','Exit','0V','Contact','0V','0V','Tamper','PSU'];
const down=Math.PI/2;
function silkscreen(c){
  const frame=(x,y,w,h)=>{c.lineWidth=.68;c.strokeStyle='#655319';c.strokeRect(x,y,w,h);};
  fill(c,shell,shade(c,527,648,916,1124,'#ffed46','#ffe803','#ffe818','#f6d307'),'#fff27b',1.3);
  c.save(); c.clip(shell);
  c.lineWidth=10;c.strokeStyle='#e1971f60';c.stroke(shell);c.lineWidth=4;c.strokeStyle='#fff59d';c.stroke(shell);
  for(let i=0;i<16;i++){
    const y=686.5+21.55*i,j=i%8;
    c.fillStyle=bands[j];c.fillRect(515,y,13,21.55);
    frame(515,y,68.5,21.55);
    label(c,readers[j],531,y+11,j===6?7.55:8.2,0,600,'left');
  }
  frame(515,686.5,13,344.8);
  frame(583.5,686.5,14,172.4);frame(583.5,858.9,14,172.4);frame(597.5,686.5,13,344.8);
  label(c,'Reader 1',590.5,772,9,down,700);label(c,'Reader 2',590.5,945,9,down,700);
  label(c,'Caution: For 12V DC readers only',604,859,8.8,down,700);
  frame(595.5,641,54,33);label(c,'Expansion',622.5,657,8);
  ['N.O.','COM','Sense','Arm','0V'].forEach((t,i)=>{
    frame(649.5+i*21.1,641,21.1,i<2?50:67);
    label(c,t,660+i*21.1,654,8.2,down,600);
  });
  frame(649.5,691,42.2,17);label(c,'Set',670.5,700);
  frame(649.5,708,105.5,14);label(c,'Intruder Alarm',702,715);
  label(c,'Net2 plus',713,736,18,0,600);
  fill(c,box(653,746,121,90,3.5),shade(c,654,746,775,837,'#f7f7f5','#c7c8c7','#dfdfd9'),'#7e732f');
  label(c,'http://paxton.info/107',713.5,758,10.4);
  c.fillStyle='#141615';
  for(let x=669,i=0;x<756;i++){
    const w=[.85,1.6,.76,2.1,1,1.55,2.4,.7][i%8];
    c.fillRect(x,767,w,21.6);x+=w+[1,1.6,.68,1.25,1,2.2][i%6];
  }
  label(c,'123456',713.5,799,14.8);label(c,'00-01-02-03-04-05',713.5,819,9.4);
  label(c,'OK',718,850,9.3);
  const x=831;
  outputs.forEach((t,i)=>{
    const y=666+21.55*i;
    const col=({0:bands[0],1:bands[7],9:bands[0],10:bands[3],11:'#b5c1c2',12:bands[7]})[i];
    if(col){c.fillStyle=col;c.fillRect(889,y,13,21.55);frame(889,y,13,21.55);}
    frame(x,y,71,21.55);
    label(c,t,col?887:899,y+11,8,0,600,'right');
  });
  for(const [t,a,b,left,w] of [['Power',0,2,804,27],['Outputs',2,9,804,13],['Relay 1',2,5,817,14],['Relay 2',5,8,817,14],['Inputs',9,18,804,13],['Exit Button',9,13,817,14],['Contact',13,15,817,14],['PSU/Tamper',15,18,817,14]]){
    frame(left,666+21.55*a,w,(b-a)*21.55);label(c,t,left+w/2,666+(a+b)*10.775,8.1,-down,600);
  }
  frame(609,997,87,34);frame(609,1031,87,25);frame(609,1056,87,25);
  label(c,'Server Connected',658,1012,8);label(c,'Server Link',645,1044,8);
  label(c,'10',676,1038,7);label(c,'100',674,1050,7);
  c.fillStyle=bands[2];c.fillRect(684,1031,12,13);
  c.fillStyle=bands[3];c.fillRect(684,1044,12,12);
  label(c,'10/100 Ethernet',652,1070,8.2,0,600);
  frame(696,987,108,10);frame(696,997,108,11);
  label(c,'RS485 Network',750,992,7.8);label(c,'CAT5 Cable Coding',750,1002.5,7.7);
  frame(696,1008,27.5,73);
  ['Screen or spare','cores from data','cable'].forEach((t,i)=>label(c,t,717-i*8.3,1012,7.7,down,500,'left'));
  ['Wht/Grn','Green','Wht/Orng','Orange'].forEach((t,i)=>{
    const u=723.5+20.1*i;
    frame(u,1008,20.1,73);label(c,t,u+10,1049,7.7,down);
    c.fillStyle=i<2?bands[3]:bands[2];c.fillRect(u+.5,1067,19,13);
    if(!(i%2)){c.fillStyle='#fff';for(let j=0;j<3;j++)c.fillRect(u+2+6*j,1067,2.7,13);}
  });
  label(c,'Tx',728,1015,6.8);label(c,'Rx',770,1015,6.8);
  label(c,'End of Line Termination',747,953,8.2);
  label(c,'ON',714,968);label(c,'OFF',779,968);
  c.restore();
}

function reader({layer,solid}){
  const body=new Path2D('M224 702 Q223 698 228 697 Q268 692 309 695 Q313 695 314 700 L349 839 Q351 845 346 846 L258 853 Q251 853 251 848 Z');
  const cord=new Path2D('M295 834 C292 879 249 892 286 911 C311 923 359 894 395 855');
  layer(8,c=>{
    c.save();c.lineCap='round';
    for(const [width,tone] of [[12,'#10141a'],[10,'#56606b'],[8,'#a2a9b0'],[5,'#d3d6d8'],[2,'#f5f5f7']]){
      c.lineWidth=width;c.strokeStyle=tone;c.stroke(cord);c.translate(-.4,-.45);
    }
    c.restore();
  });
  solid(body,0,23,'#71808c','#253139');
  layer(23,c=>{
    fill(c,body,shade(c,231,780,333,758,'#394651','#728290','#909ea9','#83929f','#758390','#657583','#414d57'),'#b4c1cb',1.6);
    fill(c,body,shade(c,264,694,277,855,'#e6f4ff4a','#42546803','#0a141d3d'));
    c.save();c.clip(body);
    c.fillStyle='#cedce9a6';c.translate(250,846);c.rotate(-.073);c.fillRect(0,1.6,100,2.2);c.restore();
    ['#9ace6a','#ffc14d','#fe523f'].forEach((colour,i)=>light(c,275+i*19,816-i*1.65,colour,5,true));
  });
}
function terminal({layer,solid,screw},x,y,a){
  const horizontal=Math.abs(a)>0&&a!==Math.PI;
  const cx=x-Math.cos(a)*3.8,cy=y-Math.sin(a)*3.8;
  const block=box(cx-(horizontal?10.5:14),cy-(horizontal?14:10.5),horizontal?21:28,horizontal?28:21,1.2);
  solid(block,1,23,'#96b647','#4e792d');
  layer(23,c=>{
    c.save();c.translate(x,y);c.rotate(a);
    fill(c,box(-17.7,-10.5,27.8,21,1.1),shade(c,0,-10.5,0,10.5,'#ebff97','#bdde68','#b6d45e','#aac85a','#7b9d33'),'#394820',.85);
    fill(c,box(-15.6,-6.4,4.2,12.8,.75),'#1a261e','#daef83',.8);
    fill(c,disc(0,0,8.8),'#16251c','#e5f383',.9);
    c.restore();
  });
  screw(x,y,24,7.2);
}

export function paint(api){
  const {layer,solid,screw}=api;
  reader(api);
  solid(box(527,641,360,444,3),0,3,'#038a7e','#034135');
  layer(3,c=>{
    fill(c,box(527,641,360,444,3),shade(c,527,641,887,1085,'#00a487','#046256','#08a08a'),'#216751');
    for(const x of [545,866])for(const y of [653,1068])fill(c,disc(x,y,10),'#a6ad8f','#c8e5ce');
  });
  for(const x of [545,866])for(const y of [653,1068])screw(x,y,5,7.2);
  solid(box(597,624,49,16,1),2,11,'#474c4e','#15191c');
  solid(box(619,1079,67,22,2),2,11,'#777f82','#1f272c');
  layer(11,c=>{
    fill(c,box(625,1083,55,18,1),'#16191e','#a6abaf');
    for(let i=0;i<8;i++)fill(c,box(639+i*3.8,1085,1.9,8),'#dcad57');
  });
  solid(shell,4,12,'#ffdc11','#c49513');
  layer(12,silkscreen);
  for(const x of [580,817])for(const y of [652,1069])screw(x,y,13,9);
  layer(13,c=>{
    for(const [x,y,t,on] of [[697,849,'#a8eb40',true],[844,677,'#ade444',true],[844,743,'#e0993d'],[844,806,'#e0993d'],[844,849,'#cf3f22'],[844,914,'#e0993d'],[844,956,'#eead37'],[844,1018,'#e0993d'],[844,1042,'#e0993d'],[747,939,'#d23f27'],[610,1010,'#a6e340',true],[610,1045,'#a6e340',true],[744,1020,'#b3df49'],[786,1020,'#ce452d']])light(c,x,y,t,9,on);
    fill(c,box(724,957,43,22,1),shade(c,724,957,724,979,'#454649','#aaa9a2','#7b7973'),'#484543');
  });
  solid(box(748,958,17,20,1),13,17,'#464748','#161616');
  layer(17,c=>{for(let x=751;x<765;x+=3)fill(c,box(x,960,.75,15),'#979798');});
  terminalY.forEach(y=>terminal(api,502,y,0));
  rightY.forEach(y=>terminal(api,915,y,Math.PI));
  for(let i=0;i<5;i++){
    terminal(api,660+i*21.1,628,down);
    terminal(api,709+i*21.1,1095,-down);
  }
}
