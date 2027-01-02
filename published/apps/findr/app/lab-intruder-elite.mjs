// INS176-15 pp. 9, 14, 20–21, 32. Case dimensions from INS176-9 p. 126. Wired Elite 48, metal housing.
// Network 2 on the shared board is unpopulated on the 48.
export function elite48(bank){
  const width=315,height=415;
  const net=bank(-123,5,'+ − T R','NETWORK 1');
  const aux=bank(-83,5,'+ + − −','AUX 12V');
  const zones=Array.from({length:8},(_,i)=>bank(-63+20*i,5,'A A T T','ZONE '+(i+1)));
  const detector=i=>[aux.pins[i],aux.pins[i+2],zones[i].pins[0],zones[i].pins[3]];
  return {
    name:'Texecom Premier Elite 48',width,height,pins:[detector(0),detector(1),net.pins],
    entries:[[-78,35,20,20],[-26,35,20,20],[-130,35,20,20]],
    source:'Texecom INS176-15 · pp. 9, 14, 20–21 and 32',
    url:'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102934/INS176-15_Premier_Elite_Series_Installation_Manual-3.pdf#page=14',
    note:'Wired Elite 48, metal case. Use AUX 12V and the outer A and T screws for each EOL zone. The detector has 2k2 end of line and 4k7 across alarm. Keypad on Network 1.',
    panel(h){
      const {m,cabinet,slot,fixing,knockout,board,terminals,smps,battery,cable,
        header,ic,capacitor,smd,track,fuse,barcode}=h;
      const silk='#f1f3df',grey='#c4cdd1',black='#16212c';
      cabinet(width,height,17);
      m.box(0,-187,38,18,14,3,'#e5ebea');
      m.cyl(0,-185,41,3,.12,black);
      smps(-88,-151,108,56);
      for(let i=0;i<6;i++){
        const x=-130+i*52;
        knockout(x,35,10);
        if(i<5)slot(x+26,35,15,5);
      }
      for(const s of [-1,1]){
        for(const y of [71,165])fixing(s*99,y);
        for(const y of [65,107,153])slot(s*129,y,7,12);
      }
      knockout(134,-171,10);
      for(const x of [37,104])for(const y of [-166,-128])fixing(x,y);
      m.box(66,-146,4,70,16,.28,'#d7dddc');
      m.text('Texecom',66,-146,4.31,7,'#56646b');
      // PSU harness, captive plug and lid switch.
      m.box(-49,-182,6,29,8,9,grey);
      m.box(-46,-180,15,19,7,8,black);
      cable([[-110,-128,31],[-110,-110,32],[-117,-119,26],[-117,-103,21]],black,2.3);
      cable([[-43,-180,22],[-34,-116,23],[22,-157,22],[22,-101,24]],'#ccc9bd',1);
      board(-10,-46,252,130,'#105d47');
      header(-117,-103,5,false,grey);
      header(22,-101,2);
      header(8,-100,5);
      header(8,-95,5);
      m.text('PROGRAM',8,-89,16.13,2.4,silk);
      header(51,-105,9);
      for(const x of [-57,56])header(x,-60,10,true,silk);
      for(const s of [-1,1])for(let j=0;j<9;j++){
        const y=-78+2*j;
        track([5+8*s,y],[5+(19+j)*s,y],[5+(29+j)*s,y+10],[5+(29+j)*s,-32]);
      }
      for(let j=0;j<16;j++){
        const x=-63+10*j;
        track([x,2],[x,-15],[x+5,-20],[x+5,-29]);
        for(let k=0;k<3;k++)smd(x,-11-3.4*k,k===1?'#ceb186':black);
      }
      ic(5,-68,24,24,16);
      m.cyl(5,-68,19.1,3,.13,'#49a679');
      ic(-95,-42,9,13,7);
      ic(-90,-83,14,5,4);
      ic(-42,-70,6,13,7);
      ic(70,-90,8,14,7);
      for(const x of [54,68])ic(x,-26,11,9,6);
      for(let j=0;j<5;j++){
        smd(84,-84+5*j);
        smd(-26,-71+5*j,'#d7b474');
        smd(94,-38+4*j);
      }
      for(const [x,y] of [[-69,-92],[-62,-90],[-34,-99],[-18,-94],[-9,-93],[46,-86],[76,-77],[87,-99]]){
        for(let j=0;j<4;j++)smd(x,y+j*3.5,j%3?black:'#cbad78');
      }
      for(let i=0;i<6;i++){
        track([-109,-95+i*1.6],[-103,-95+i*1.6],[-95,-87+i*1.6],[-72,-87+i*1.6]);
        track([66,-45+i*1.7],[79,-45+i*1.7],[84,-50+i*1.7],[96,-50+i*1.7]);
        smd(-32+5*i,-40,i%2?grey:black);
      }
      for(const [x,y] of [[-74,-65],[-43,-12]]){
        m.box(x,y,16.1,6.2,6.2,2.3,grey);
        m.cyl(x,y,18.48,2.2,1.8,black,2.2,16);
      }
      header(-28,-11,6,false,silk);
      m.text('EXPANSION',-28,-16,16.11,2.2,silk);
      m.box(17,-11,16.2,5,3,1.13,silk);
      m.box(17,-11,17.35,3,2,.58,'#98cb66');
      barcode(33,-41,24);
      m.text('Texecom',4,-29,16.13,8.3,silk);
      m.text('PREMIER ELITE 48',4,-22,16.13,2.7,silk);
      capacitor(-99,-67,5.9);
      capacitor(-84,-66,5);
      fuse(-109,-22,'F3',true);
      fuse(-78,-22,'F1',true);
      fuse(105,3,'F4',true);
      header(-81,-43,5,false,silk);
      header(-81,-51,5,false,silk);
      header(-121,-10,4);
      for(const x of [-119,-114])m.box(x,-7,16.12,3,1.8,1.5,x===-119?'#c84a47':'#84db66');
      // Unfitted second network footprint on the shared 48/88/168 board.
      for(let i=0;i<4;i++){
        m.cyl(-103+5*i,5,16.1,1.4,.14,grey,1.4,12);
        m.cyl(-103+5*i,5,16.25,.7,.12,black,.7,10);
      }
      terminals(net);terminals(aux);
      for(const group of zones)terminals(group);
      const batt=bank(-123,-89,'⏚ + −','BATT',-1);
      terminals(batt);
      terminals(bank(-123,-74,'L/M R/R DC+ DC−','DIGI',-1));
      terminals(bank(-123,-54,'1 2 3 4 5 6 7 8','DIGICOM',-1));
      terminals(bank(102,-65,'OP2 OP1 SPK− SPK+ AUX FLT +12V BEL− TMP 0V STB−','',1));
      const [red,neg]=battery(0,141);
      cable([batt.pins[1].entry,[-148,-84,32],[-147,-65,14],[-147,-9,11],
        [-147,85,9],[-61,32,35],red],'#d23330');
      cable([batt.pins[2].entry,[-144,-79,32],[-142,-63,15],[-142,7,12],
        [-142,25,12],[-138,41,16],[-109,45,21],[-63,51,24],[61,38,35],neg],black);
    },
    lid({cover}){cover(width,height,[[0,-185]])}
  };
}
