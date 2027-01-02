// Galaxy Dimension Installer Manual §2, figs. 2-2 and 2-4. The drawing
// of the PCB is rotated clockwise into the cabinet's installed orientation.
export function gd48(bank){
  const width=440,height=352;
  const line1=bank(-147,-68,'B1 A1 GND +12V','LINE 1',-1);
  const keypad=[3,2,1,0].map((i,j)=>({...line1.pins[i],to:['+','−','A','B'][j]}));
  const zones=Array.from({length:4},(_,i)=>bank(-141+35*i,-7,
    i%2?'5 0V 6 7 0V 8 +12V':'1 0V 2 3 0V 4 +12V','RIO '+(i>>1)));
  const detector=i=>[6,4,i*2,1].map(n=>zones[0].pins[n]);
  return {
    name:'Honeywell Galaxy Dimension GD-48',width,height,zones:['1001','1002'],pins:[detector(0),detector(1),keypad],
    entries:[[-164,24,65,16],[-35,24,116,16],[-184,-58,17,58]],
    source:'Galaxy Dimension Installer Manual · figs. 2-2 and 2-4, tables 2-7 and 4-2',
    url:'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Galaxy%20Dimension%20Install%20Manual.pdf#page=14',
    note:'RIO 0 zones 1001 and 1002 use option 01 (1k double balanced). The exercise uses the 0V between 3 and 4 for power and the 0V between 1 and 2 for both returns. RS485 line 1 is preconfigured and terminated.',
    panel(h){
      const {m,cabinet,slot,fixing,board,terminals,battery,cable,
        header,ic,capacitor,smd,track,fuse}=h;
      const silk='#ecf5d8',grey='#a8b2b8',black='#121c27';
      cabinet(width,height,20,'#cbd0d2');
      slot(-184,-58,17,58);
      slot(-164,24,65,16);slot(-35,24,116,16);slot(90,24,64,16);
      slot(4,52,14,23);
      for(const s of [-1,1])fixing(s*101,119);
      fixing(0,-131);
      m.box(0,-125,4,6,9,.22,'#616e72');
      // The transformer is a sealed decorative shape in the upper right.
      m.box(168,-113,4,84,54,4,'#717f86',-.76);
      m.box(168,-113,8,64,52,21,'#49545a',-.76);
      for(let i=-3;i<=3;i++)m.box(168+i*4,-113+i*4,29,61,3,.72,'#626d72',-.76);
      m.box(168,-113,29.8,45,59,4.3,grey,-.76);
      m.box(168,-113,34.15,29,14,.3,silk,-.76);
      m.text('T1',168,-113,34.53,6,black,-.76);
      for(const s of [-1,1])m.screw(168+s*26,-113-s*26,9.8,3.5,.17*s);
      board(-25,-55,265,120,'#206848');
      const power=bank(97,-61,'~ ~ TMP TMP −BAT +BAT 14.5','',1);
      terminals(power,'#dee0d5');
      for(const group of [bank(-147,-94,'B A B A','LINE  PHONE',-1),
        line1,bank(-147,-48,'B2 A2 GND +12V','LINE 2',-1,4.1),
        bank(-147,-31.4,'TX RX CTS RTS','RS232',-1,3.8),...zones,
        bank(10,-7,'1 NO C NC 3 4 +12V','RIO 0'),
        bank(45,-7,'1 2 3 4','RIO 1'),bank(65,-7,'SPK SPK TMP GND','AUX')])
        terminals(group,'#e3e4d9');
      // Line sockets and expansion card interface along the top edge.
      m.box(-121,-104,16.12,15,15,12,grey);
      m.box(-121,-104,28.2,11,10,.25,black);
      for(let i=0;i<6;i++)m.box(-124+i*1.2,-107,28.5,.6,5,.14,'#dfb962');
      m.box(-132,-90,16.2,7,18,8,black);
      header(-87,-107,7,true);
      header(-83,-107,7,true);
      m.cyl(-68,-93,16.16,10,2.1,black);
      m.cyl(-68,-93,18.29,9.4,1.7,'#e2dfcc');
      m.text('+',-68,-90,20.12,5,black);
      m.box(-68,-100,20.16,3.7,14,.21,grey);
      m.box(-7,-108,16.2,94,7,9,black);
      for(let i=0;i<40;i++)m.box(-51+i*2.25,-108,25.2,.73,4,.28,'#c2a36a');
      header(84,-101,6);header(84,-97,6);
      header(77,-78,2);header(64,-66,2);
      for(let j=0;j<3;j++)header(-131,-65+j*18,4,true);
      for(const s of [-1,1])for(let i=0;i<9;i++){
        const y=-93+i*2;
        track([-6+11*s,y],[-6+(19+i)*s,y],[-6+(34+i)*s,y+15],[-6+(34+i)*s,-39]);
      }
      for(let i=0;i<43;i++){
        const x=-134+5*i;
        track([x,-11],[x,-24],[x+5,-29]);
        smd(x,-21,i%4?'#182725':'#dcb893');
      }
      ic(-6,-85,24,24,17);
      ic(-38,-70,15,7,5,'RAM');
      ic(-36,-53,19,9,5,'FLASH');
      ic(-109,-66,15,14,8);
      ic(-108,-39,12,12,7);
      header(-70,-52,8,true);header(-66,-52,8,true);
      m.text('TRIGGER',-76,-52,16.24,2.31,silk,-Math.PI/2);
      m.text('Galaxy Dimension',-5,-55,16.22,4.2,silk);
      m.text('Honeywell',-5,-48,16.22,3.5,silk);
      for(const x of [-89,-80,-36,10,20,50])for(let i=0;i<4;i++)
        smd(x,-38+i*3.7,i%3?'#202b34':'#ccaf81');
      fuse(-102,-27,'F4');fuse(-50,-27,'F3');
      fuse(59,-34,'F2');fuse(82,-37,'F1',true);
      for(const x of [56,71])capacitor(x,-50,6);
      capacitor(85,-62,6.4);
      m.box(28,-38,16.1,23,10,4,black);
      m.text('RIO SWITCH',28,-45,16.2,2.58,silk);
      for(let i=0;i<8;i++){
        m.box(18.25+i*2.8,-38,20.2,1.7,4,.16,grey);
        m.box(18.25+i*2.8,-37,20.41,1.6,2,1.45,silk);
        m.text(i+1,18.25+i*2.8,-41.7,20.32,1.73,silk);
      }
      for(const x of [-119,-98,-87,-79,-54,48,56,64,88,94]){
        const y=x>40?-90:-81;
        for(let j=0;j<4;j++)smd(x,y+3.6*j,j%3?'#d3b277':black);
      }
      for(let j=0;j<7;j++){
        const y=-62+j*3.3;
        track([-99,y],[-97,y],[-89,y+8],[-85,y+8]);
        smd(-85,y+8,j%2?black:grey);
      }
      m.text('AUX 1',-96,-34,16.2,2.12,silk);
      m.text('AUX 2',-45,-34,16.2,2.12,silk);
      m.box(-130,-77,16.2,3,4,1,silk);
      m.box(-130,-77,17.21,2,2,.5,'#9dce65');
      const [red,neg]=battery(2,104,false);
      cable([power.pins[5].entry,[154,-36,31],[63,7,37],red],'#ce302d');
      cable([power.pins[4].entry,[158,-41,31],[94,40,15],[27,40,19],[-16,40,23],[-59,32,33],neg],black);
    },
    lid({cover}){cover(width,height,[[0,-166],[0,166]],'#c3c8ca')}
  };
}
