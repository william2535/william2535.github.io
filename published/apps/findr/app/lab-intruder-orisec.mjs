// CP-25, CP-50 & CP-100 Installation Manual pp. 11, 14, 18–19, 23, 75.
// The CP-50 in the small metal housing, optional communications board omitted.
export function cp50(bank){
  const width=305,height=382;
  const net=bank(-133,-24,'+12V 0V C D','NETWORK');
  net.pins[0].to='12V';
  const zones=bank(-113,-24,'1 C 2 3 C 4','ZONES');
  const aux=bank(-83,-24,'+12V +12V 0V 0V','AUX');
  const detector=i=>[aux.pins[i],aux.pins[i+2],zones.pins[i*2],zones.pins[1]];
  return {
    name:'Orisec CP-50',width,height,pins:[detector(0),detector(1),net.pins],
    entries:[[6,6,24,24],[58,6,24,24],[-46,6,24,24]],
    source:'Orisec CP-25, CP-50 & CP-100 Installation Manual · pp. 11, 14, 18–19 and 23',
    url:'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Orisec%20CP%2025-50-100%20Install%20Manual.pdf#page=14',
    note:'Small metal case. Zones 1 and 2 share the C screw between them. Double EOL with 2k2 end of line and 4k7 across alarm. The keypad uses the Network block.',
    panel(h){
      const {m,cabinet,slot,fixing,knockout,board,terminals,smps,battery,cable,
        header,ic,capacitor,smd,track,barcode}=h;
      const silk='#f3f6e4',grey='#bfcad3',black='#1b252d';
      cabinet(width,height,11);
      for(let j=0;j<4;j++)knockout(-46+52*j,6,12);
      knockout(120,-84,12);
      knockout(58,-172,10);
      knockout(-87,158,10);
      for(const x of [-126,126])for(const y of [-170,171])slot(x,y,6,12);
      for(const y of [-148,106])fixing(132,y);
      for(const y of [68,108])for(const x of [-69,-62,132,139])slot(x,y,4,13);
      for(let j=0;j<5;j++)slot(-124+52*j,-6,5,12);
      smps(-109,70,66,113);
      m.box(-38,-170,5,26,10,17,black,-.39);
      m.box(-42,-170,22,5,8,13,grey,-.39);
      cable([[-42,-170,26],[-39,-157,24],[-84,-168,21],[-84,-147,22]],black,1);
      board(-29,-80,218,140,'#0a704a');
      // Corner jack, link connectors and the two-digit onboard display.
      m.box(-127,-138,16.12,16,17,13,grey);
      m.box(-127,-138,29.2,12,11,.25,black);
      for(let i=0;i<8;i++)m.box(-131.5+i*1.25,-140,29.5,.56,4,.15,'#e6bf66');
      m.text('ENGR. KPAD',-126,-126,16.2,2.26,silk);
      header(-84,-146,2,false,silk);
      m.text('LID TAMPER',-84,-141,16.2,2.4,silk);
      barcode(-66,-139,21);
      m.box(-42,-144,16.14,9,10,4,grey);
      m.box(-42,-143,20.22,7,4,.19,black);
      m.text('USB',-42,-135,16.18,2.5,silk);
      header(-8,-142,9);
      header(-8,-138,9);
      m.text('PSTN MODULE',17,-142,16.16,2.6,silk);
      m.box(-70,-126,16.12,7,7,.12,silk);
      m.cyl(-69.3,-125.3,16.25,2.95,.12,'#0a704a');
      m.text('Orisec',-55,-126,16.19,6.4,silk);
      m.text('Made in England',-51,-41,16.2,2.72,silk);
      m.box(-105,-91,16.1,17,11,7,black);
      m.text('8 8',-105,-91,23.2,9,'#563338');
      m.box(-98,-70,16.2,7,7,2.6,grey);
      m.cyl(-98,-70,18.8,2.46,2,black);
      m.text('SELECT',-98,-76,16.2,2.11,silk);
      for(let j=0;j<3;j++)capacitor(-104,-122+j*9,3.9);
      m.cyl(-72,-101,16.18,6.5,2,black);
      m.cyl(-72,-101,18.19,5.9,1.1,grey);
      m.box(-72,-103,19.35,1.35,11,.24,'#737776');
      for(const s of [-1,1])for(let i=0;i<7;i++){
        const y=-106+2*i;
        track([-31+7*s,y],[-31+(16+i)*s,y],[-31+(26+i)*s,y+10],[-31+(26+i)*s,-65]);
      }
      for(let j=0;j<40;j++){
        const x=-133+5*j;
        smd(x,-37.5,j%3?'#242a34':'#dfc5a0');
        track([x,-30],[x,-40],[x+4,-44]);
      }
      ic(-31,-99,17,17,13);
      ic(-77,-78,6,11,6);
      ic(-93,-85,5,10,6);
      ic(40,-139,8,11,6);
      ic(40,-122,10,10,7);
      for(const x of [21,32,43])for(const y of [-87,-62])ic(x,y,6,8,3);
      for(const [x,y,name] of [[-65,-53,'NETCOM'],[19,-50,'COMS CONTROLLER']]){
        header(x,y,8);header(x,y+4,8);m.text(name,x,y+8,16.24,2.4,silk);
      }
      for(const [j,name] of ['RS-485','COM 2','COM 1'].entries()){
        header(-29,-72+11*j,4,false,silk);
        m.text(name,-29,-68+11*j,16.2,2.3,silk);
      }
      for(let i=0;i<15;i++)smd(52,-128+4*i);
      for(const x of [-123,-114,-84,-16,5,32]){
        const y=x<-90?-117:x===-84?-104:-112;
        for(let j=0;j<5;j++)smd(x,y+3.6*j,j%3?'#d8b98a':black);
      }
      for(let j=0;j<4;j++){
        track([11,-81+j*2],[26,-81+j*2],[35,-72+j*2],[47,-72+j*2]);
        m.cyl(-120+j*8,-49,16.2,1.71,1.24,grey,1.63,8);
      }
      ic(-56,-76,7,8,4);
      ic(-111,-53,6,7,3);
      capacitor(-15,-48,4.3);
      for(let i=0;i<3;i++)ic(-119+10*i,-45,6,6,3);
      header(-131,-90,2,true,silk);
      header(-131,-45,2,false,silk);
      m.text('BATTERY',-130,-51,16.2,2.35,silk);
      cable([[-131,-90,23],[-150,-90,25],[-147,-67,27],[-147,-38,25],[-147,-16,29],[-147,25,23],[-109,17,26]],'#704526',2);
      // The network and AUX terminals are physically separate from the
      // right-hand Digi strip, even where the voltage labels are the same.
      for(const group of [net,zones,aux,bank(-63,-24,'5 C 6 7 C 8 9 C 10','ZONES'),
        bank(-18,-24,'+12V 0V','AUX'),bank(-8,-24,'+ −','SPK'),
        bank(2,-24,'AUX TMP','TAMP'),bank(12,-24,'A B C D E','BELL'),
        bank(37,-24,'NO C NC','16'),bank(52,-24,'17 18 19 20','OUTPUTS'),
        bank(68,-125,'1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 +12V 0V LF RR','DIGI',1,4.02)])
        terminals(group,'#263436');
      const [red,neg]=battery(34,128);
      cable([[-130,-45,22],[-143,-42,25],[-141,-11,20],[-125,-7,20],[-106,-3,18],[-74,2,21],[-64,8,23],[-40,20,29],[-27,53,36],red],'#d94139');
      cable([[-134,-45,22],[-148,-42,26],[-146,-9,22],[-125,-2,17],[-104,5,16],[-75,7,16],[-58,9,16],[-4,16,17],[95,18,33],neg],black);
    },
    lid({cover}){cover(width,height,[[0,-181]])}
  };
}
