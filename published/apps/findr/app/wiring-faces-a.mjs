// Coordinates in the original, uncropped WebP page. Names such as “upper”
// and “left” describe the printed schematic, never alternative pin numbers.
const pair = (title,left,right,links) => ({title,left,right,links});
const identify = (title,left,rows) => ({title,left,links:rows.map(([name,x,y,role,purpose,colour])=>
  [name,x,y,role,null,null,role,purpose,...(colour?[colour]:[])])});
const red='#ff544e', black='#495568', brown='#b16b45', blue='#328cf9';
const detectorLoop = (panel,crop,coords,deviceX,top,reverse=false) => {
  const [outP,outN,inP,inN]=reverse?[...coords].reverse():coords;
  return pair('Detector loop · panel and field ends',[panel,...crop],['Loop devices',deviceX-38,top-34,252,192],[
    ['OUT +',...outP,'First +',deviceX,top+25,'Outgoing positive','Takes the positive leg to the first detector in the upper row.',red],
    ['OUT −',...outN,'First −',deviceX,top,'Outgoing negative','Carries the negative leg to the same detector.',black],
    ['IN +',...inP,'Last +',deviceX,top+125,'Returning positive','The lower row brings the positive back from the last detector.','#ff8656'],
    ['IN −',...inN,'Last −',deviceX,top+100,'Returning negative','The lower row completes the negative side of the same loop.','#7a879a']
  ]);
};
const sounderPair = (model,x,y,first,pitch) => pair('Sounder radial · first span',[model,x-26,y-30,60,97],['First sounder',first-39,y-20,78,76],[
  ['Panel +',x,y+34,'Sounder +',first,pitch+25,'Alarm positive','The lower line supplies the polarised sounder. The full circuit continues to its end device.',red],
  ['Panel −',x,y,'Sounder −',first,pitch,'Alarm negative','The upper line completes the supervised pair back to the panel.',black]
]);
const domestic = (name,crop,ic,l,n) => identify('Mains alarm · line identification',[name,...crop],[
  ['IC',...ic,'Interconnect','Shares alarm signals between compatible units. Treat this line as live.',black],
  ['L',...l,'Live','Marks the line side of the mains supply.',brown],
  ['N',...n,'Neutral','Marks the neutral side of the mains supply.',blue]
]);

export default {
  'act-6137ac1ea5e1-p7-system-schematic': identify('ACT10 · system paths',['ACT10 keypad',358,502,427,436],[
    ['Supply',401,552,'Keypad power','The PSU feeds the keypad through the upper left path.'],
    ['Tamper',417,711,'Case switch','Reports interference with the keypad enclosure.'],
    ['Inputs',690,711,'Sense','Incoming signals reach the keypad here.'],
    ['Outputs',679,628,'Control','Signals leave the keypad on this group of lines.'],
    ['Button',547,918,'Exit request','The lower centre path carries the exit request.'],
    ['Contact',401,879,'Door state','The lower left path reports the door position.'],
    ['Lock',724,869,'Actuator','The lower right path represents lock control.']
  ]),
  'act-6137ac1ea5e1-p6-typical-wiring': pair('ACT10 · first door inputs',['ACT10 inputs',445,1129,174,125],['Door 1 contacts',257,1020,152,229],[
    ['0V',476,1147,'Shared 0V',382,1145,'Common reference','Both switches share the same 0V return shown here.'],
    ['Push Button',476,1198,'Exit switch',351,1046,'Exit request','The door release button signals a request to exit.'],
    ['Door Contact',476,1223,'Door switch',348,1202,'Door status','The magnetic contact reports a change in door position.']
  ]),
  'advanced-c1f080ef94b1-p28-axis-en-detector-loop-wiring': detectorLoop('Axis EN',[792,656,187,185],[[835,767],[872,767],[908,767],[944,767]],912,1310),
  'advanced-c1f080ef94b1-p29-axis-en-sounder-circuits-and-active-eol': sounderPair('Axis EN',759,609,945,614),
  'advanced-9e6af4fbfd7d-p24-mxpro-4-detector-loop-wiring': detectorLoop('MxPro 4',[783,625,184,237],[[822,809],[858,809],[894,809],[931,809]],898,1322,true),
  'advanced-9e6af4fbfd7d-p25-mxpro-4-sounder-and-relay-circuits': sounderPair('MxPro 4',746,616,931,622),
  'advanced-a18ea5cccf04-p28-mxpro-5-detector-loop-wiring': detectorLoop('MxPro 5',[783,671,184,173],[[822,781],[858,781],[894,781],[931,781]],898,1324),
  'advanced-a18ea5cccf04-p33-mxpro-5-monitored-fire-fault-routing': identify('Routing interface · fire and fault',['MxPro 5',777,591,304,130],[
    ['FS',811,625,'Failsafe','Identifies the separate failsafe input pair in the upper diagram.'],
    ['Fire 1 OUT',843,625,'Primary','The first monitored fire output feeds its remote relay.'],
    ['Fire 1 IN',874,625,'Confirm 1','The input pair supervises the first confirmation circuit.'],
    ['Fire 2 OUT',920,625,'Secondary','This pair feeds the second fire routing relay.'],
    ['Fire 2 IN',951,625,'Confirm 2','This input monitors the second confirmation circuit.'],
    ['Fault OUT',988,625,'Fault relay','This output drops on fault or loss of power.'],
    ['Fault IN',1020,625,'Feedback','This pair monitors the fault confirmation circuit.']
  ]),
  'advanced-a18ea5cccf04-p29-mxpro-5-sounder-circuits-and-active-eol': sounderPair('MxPro 5',746,609,931,614),
  'device-doc-aico-8f8b5876b06d-p15-ei140e-interconnect': domestic('Ei140e',[161,179,850,818],[482,214],[442,384],[501,485]),
  'device-doc-aico-6c128c0b705a-p26-ei3000-interconnect': domestic('Ei3000 series',[129,143,439,439],[281,158],[269,247],[291,301]),
  'device-doc-aico-7dbcfdf98ccb-p24-ei3030-interconnect': domestic('Ei3030',[791,147,462,446],[957,166],[944,258],[968,314]),
  'device-doc-aico-7dbcfdf98ccb-p20-ei3030-base-terminals': identify('Easi-Fit base · identification',['Ei3030',317,757,322,270],[
    ['N',434,851,'Neutral','The drawing marks the left connection N.',blue],
    ['IC',470,836,'Interconnect','The central connection carries the alarm signal. Treat it as live.',black],
    ['L',505,822,'Live','The right connection is the line supply.',brown],
    ['Earth',550,958,'Parking','The separate parking point receives an earth conductor if present.']
  ]),
  'aico-3940aa649cda-p1-mcp401rc-interconnect': identify('Call point · terminal identification',['MCP401RC',978,1241,294,342],[
    ['Earth',1079,1508,'Earth terminal','The earth position is separate from the alarm control line.'],
    ['N',1133,1508,'Neutral','The second terminal is the supply neutral.'],
    ['IC',1186,1508,'Interconnect','Operation sends an alarm signal to the compatible units listed on this sheet.'],
    ['L',1239,1508,'Live','The rightmost terminal is the live supply.']
  ]),
  'apollo-e4ec6992b586-p4-beam-controller': identify('Beam controller · loop positions',['LOOP',380,811,360,262],[
    ['1 · +L2',440,1011,'Incoming +','Brings the positive leg to the loop connector.'],
    ['2 · −L1 IN',497,1011,'Incoming −','Takes the first negative leg. Position 3 is blank in this diagram.'],
    ['4 · +L2',611,1011,'Outgoing +','Carries positive onwards from the controller.'],
    ['5 · −L1 OUT',669,1011,'Outgoing −','Carries the corresponding negative onwards.']
  ]),
  'apollo-7e9f50267330-p2-io-input-examples': pair('Figure 1 · resistive monitoring',['SA4700-102APO',835,260,497,182],['Input network',634,353,201,149],[
    ['IP−',865,368,'Contact side',748,368,'Contact side','The normally open contact shares this node with one end of the 20 kΩ resistor.'],
    ['IP+',865,393,'Resistor side',818,487,'Resistor side','Returns from the 1 kΩ branch and the lower end of the 20 kΩ end of line.']
  ]),
  'apollo-33c5f6586bfd-p1-intelligent-mcp-loop': identify('SA5900 · loop connector',['SA5900',1878,253,231,191],[
    ['Left L−',1934,315,'Left −','The left negative reaches the first outer screw.'],
    ['Left L+',1975,315,'Left +','The corresponding positive uses the first inner screw.'],
    ['Right L+',2016,315,'Right +','The right positive reaches the second inner screw.'],
    ['Right L−',2057,315,'Right −','The right negative reaches the other outer screw.']
  ]),
  'apollo-d632a36424b9-p3-ir3-base': identify('IR3 · base terminals',['IR3 base',467,899,248,251],[
    ['L1',492,1050,'Loop −','The left pair carries line 1, the negative leg.'],
    ['L2',624,1114,'Loop +','The right pair carries line 2, the positive leg.'],
    ['R+',544,940,'Indicator +','This contact feeds the optional remote LED.'],
    ['R−',662,970,'Indicator −','This is the return path from the LED.'],
    ['EARTH',583,1123,'Screen','The separate bottom terminal is marked EARTH.']
  ]),
  'apollo-ae612a27ea60-p1-minidisc-terminals': identify('MiniDisc · indicator options',['MiniDisc',77,322,640,454],[
    ['A',474,635,'Standard +','Positive for Series 60, XP95, Discovery or Orbis as listed on this page.'],
    ['B',353,616,'Alternative +','Positive for AlarmSense or intrinsically safe XP95.'],
    ['C',447,485,'Common −','Both positive options use this negative terminal.']
  ]),
  'apollo-9739bb7328db-p2-orbis-base-led': pair('Orbis · remote indicator',['Orbis TimeSaver',595,204,429,451],['Remote LED',540,210,80,83],[
    ['IN+',807,319,'LED +',565,264,'Indicator feed','One of the incoming positive contacts also feeds the remote LED.'],
    ['LED−',715,339,'LED −',587,264,'Indicator return','The dedicated indicator terminal controls the negative side of the LED.']
  ]),
  'apollo-9739bb7328db-p1-orbis-base-terminals': identify('TimeSaver · terminal positions',['Orbis',863,1124,563,404],[
    ['4',990,1300,'Screen','Position 4 joins the cable screens in this figure.'],
    ['OUT+',993,1416,'Onward +','This contact continues the positive leg to the next device.'],
    ['IN+',1075,1450,'Incoming +','This contact takes the incoming positive leg.'],
    ['COM−',1180,1452,'Common −','The two negative legs share this connection.'],
    ['LED−',1274,1422,'Indicator −','This terminal provides a return for a remote indicator.']
  ]),
  'apollo-00c3936bf0fc-p7-reach-loop-terminals': identify('RW1700-030APO · wired loop',['REACH interface',229,1318,375,125],[
    ['OUT+',288,1386,'Onward +','This screw takes the outgoing positive leg.'],
    ['OUT−',339,1386,'Onward −','This screw takes the outgoing negative leg.'],
    ['Left screen',391,1386,'Screen out','The third screw takes the outgoing cable screen.'],
    ['IN+',444,1386,'Incoming +','The incoming positive arrives here.'],
    ['IN−',496,1386,'Incoming −','The incoming negative arrives here.'],
    ['Right screen',549,1386,'Screen in','The last screw takes the incoming cable screen.']
  ]),
  'apollo-f27ce8642ca3-p2-xpander-loop': pair('XPander · single loop module',['Control panel',75,254,190,228],['Loop module 1',639,226,140,114],[
    ['OUT +',219,358,'IN +',666,313,'Outgoing positive','The panel feeds the module through its loop input.',red],
    ['OUT −',219,379,'IN −',684,313,'Outgoing negative','The negative leg travels in the same outgoing cable.',black],
    ['Screen',219,322,'IN Scr',702,313,'Screen','Only the outgoing cable screen meets the panel screen point in this figure.'],
    ['IN +',219,419,'OUT +',721,313,'Returning positive','The module output brings the positive leg back to the panel.'],
    ['IN −',219,440,'OUT −',740,313,'Returning negative','This is the return cable’s negative leg. Its screen is open at the panel end.']
  ]),
  'apollo-1288f40f26a2-p2-xpert8-base-loop': pair('XPERT 8 · first two bases',['XPERT 8 base 1',270,123,173,210],['XPERT 8 base 2',458,123,174,210],[
    ['L1 OUT',357,307,'L1 IN',491,282,'Line 1','The bottom outgoing contact continues the negative leg to the next base.'],
    ['L2',406,286,'L2',572,303,'Line 2','The second pair of contacts carries the positive leg between bases.']
  ]),
  'bbv-0aa95402bc61-p15-control': identify('Rx10X · dome interface',['Rx10X',205,695,470,324],[
    ['TxA',271,810,'Data A','This screw carries the first side of the serial control pair.'],
    ['TxB',271,835,'Data B','The second side of the pair carries the complementary signal.'],
    ['Gnd',271,859,'Reference','The third screw is the serial ground reference.'],
    ['Video in',661,781,'Dome video','The upper coaxial connector receives video from the dome.'],
    ['Video out',661,870,'Controller','The lower connector passes the video on to the controller.']
  ]),
  'bbv-0aa95402bc61-p9-pcb': identify('Rx10X · board connectors',['Rx10X',494,349,748,492],[
    ['TxA/+',550,511,'Data A','The upper screw is the positive side of the serial output pair.'],
    ['TxB/−',550,555,'Data B','The second screw is the negative side of the serial output pair.'],
    ['Gnd',550,599,'Reference','The middle screw provides the serial ground reference.'],
    ['Video in',1190,451,'Dome video','The upper BNC connector receives the picture from the dome.'],
    ['Video out',1190,579,'Controller','The lower BNC connector passes the video to the controller.'],
    ['J2',1111,732,'DC supply','This drawing marks the lower right input as 12 V DC.']
  ]),
  'bbv-0aa95402bc61-p16-alarm': pair('Rx10X/AL · normally closed alarms',['Rx10X/AL',1059,569,250,130],['PIR bank',579,176,383,252],[
    ['Alarm 1',1152,596,'PIR 4',926,401,'Brown path','The rightmost contact signals the first input.',brown],
    ['Alarm 2',1152,614,'PIR 3',829,401,'Red path','The third contact signals alarm input 2.',red],
    ['Alarm 3',1152,632,'PIR 2',733,401,'Orange path','The second contact signals alarm input 3.','#fe9226'],
    ['Alarm 4',1152,650,'PIR 1',636,401,'Purple path','The leftmost contact signals the fourth input.','#c05cda'],
    ['Ground',1152,667,'Common',636,361,'Green path','The upper sides of all four contacts share one ground.','#2abb67']
  ]),
  'bbv-0aa95402bc61-p17-auxiliary': identify('Rx10X/WBX · auxiliary relay',['WBX relay',1092,533,181,205],[
    ['NEUTRAL',1204,565,'Neutral pair','The two blue positions are the neutral path.',blue],
    ['GND',1204,618,'Earth pair','The two green positions show the protective earth path.','#41be68'],
    ['LIVE',1204,673,'Line feed','This position is the fused line supply.',brown],
    ['SW LIVE',1204,699,'Lamp line','The last position is the switched line for the floodlight.']
  ]),
  'bosch-3d8651b2effe-p1-terminals': identify('TriTech · contact groups',['Blue Line Gen2',152,1119,290,316],[
    ['−',195,1367,'DC negative','The first screw is the negative supply connection.'],
    ['+',234,1367,'DC positive','The second screw is the positive supply connection.'],
    ['NC / NC',274,1367,'Alarm pair','The middle two screws form the normally closed alarm contact.'],
    ['T / T',354,1367,'Tamper pair','The final pair reports opening the housing.']
  ]),
  'bosch-0ba92138ab30-p2-terminals': identify('TriTech · contact groups',['Blue Line Gen2 WP',199,78,389,425],[
    ['−',253,401,'DC negative','The leftmost screw is the negative supply connection.'],
    ['+',306,401,'DC positive','The second screw is the positive supply connection.'],
    ['NC / NC',360,401,'Alarm pair','The middle two screws form the normally closed alarm contact.'],
    ['T / T',468,401,'Tamper pair','The rightmost two screws form the tamper contact.']
  ]),
  'device-doc-c-tec-1a72f739e6d0-p1-cast-base': pair('CA408 · first two bases',['CA408 base 1',1279,423,199,216],['CA408 base 2',1480,423,194,216],[
    ['2',1352,489,'1',1522,516,'Loop positive','The first base continues the positive line to the next base.',red],
    ['4',1427,572,'5',1609,581,'Loop 0V','The lower solid line carries the 0V reference between bases.',black],
    ['6',1341,582,'7',1528,567,'Cable screen','The dashed green line shows screen continuity.','#2abb87']
  ]),
  'device-doc-c-tec-cb5ba501ef82-p1-cast-call-point': identify('CA470 · CAST loop',['CA470',1801,440,207,188],[
    ['4 −',1851,468,'Left −','The left negative meets the outermost screw.',black],
    ['3 −',1886,468,'Right −','The line from the right crosses the positive leg without joining it.'],
    ['2 +',1920,468,'Left +','The inner positive contact belongs to the cable on the left.',red],
    ['1 +',1959,468,'Right +','The outer positive contact belongs to the cable on the right.']
  ]),
  'device-doc-c-tec-f18a6fbbfbc7-p1-cast-io-zone': pair('CA730 · configuration 2',['I/O module PCB',1321,135,402,203],['Monitored switch',1954,274,158,129],[
    ['ZONE +',1653,257,'Resistor end',1993,300,'Trigger path','The upper branch includes the 470 Ω trigger resistor in series with the switch.',red],
    ['ZONE −',1618,257,'Contact end',1993,387,'Trigger return','The lower branch returns from the normally open contact. The end-of-line component spans both branches.',black]
  ]),
  'device-doc-c-tec-df7988f16dc3-p2-cast-base-sounder': pair('CAST · optional detector links',['Base device',1429,178,339,207],['Detector base',1796,198,187,191],[
    ['6 +',1637,233,'1',1832,289,'Brown link','Carries positive from the base device to the detector base. The loop continues from there.',brown],
    ['5 −',1620,233,'5',1920,315,'Blue link','Carries negative to the detector base. Screen continuity is shown separately.',blue]
  ]),
  'c-tec-71e2d26e5669-p12-cfp-repeater-network-wiring': pair('CFP · repeater to repeater',['Repeater 1',721,622,116,220],['Repeater 2',961,622,116,220],[
    ['Right A',794,705,'Left A',984,705,'Network A','The outgoing A line joins the next card’s incoming A position.'],
    ['Right B',810,705,'Left B',1000,705,'Network B','The second data line follows B on both cards.'],
    ['C',777,705,'C',1017,705,'Screen','The cable screens meet at C on each repeater. The master uses the base earth point.']
  ]),
  'c-tec-4b1267f3fefc-p13-cfp-standard-detector-and-sounder-terminals': identify('CFP · first zone and sounder',['Main control PCB',294,676,524,207],[
    ['Z1 +',331,828,'Zone feed','The first positive terminal on CONN2 feeds detector zone 1.'],
    ['Z1 −',349,828,'Zone return','This is the corresponding negative leg of the detector circuit.'],
    ['SC1 +',719,828,'Sounder feed','The first positive on CONN6 supplies sounder circuit 1.'],
    ['SC1 −',737,828,'Sounder return','The first sounder circuit returns on this terminal.'],
    ['Earth post',794,721,'Cable screens','The two screen lines meet at this post.']
  ]),
  'c-tec-4b1267f3fefc-p7-cfp-standard-detector-zone-wiring': pair('CFP · detector radial',['Manual call point',444,1176,115,170],['Smoke or heat detector',603,1176,107,170],[
    ['Upper +',521,1243,'Detector +',640,1264,'Zone positive','The top line continues from the call point to the positive side of the first detector base.'],
    ['Lower −',521,1325,'Detector −',640,1302,'Zone negative','The lower line forms the negative side of the same monitored radial.']
  ]),
  'c-tec-4b1267f3fefc-p11-cfp-standard-mains-and-standby-batteries': identify('CFP · supply identification',['CONN1 detail',889,317,222,224],[
    ['L',943,429,'Live','The left screw marks the incoming line.'],
    ['N',994,429,'Neutral','The centre screw marks the supply neutral.'],
    ['Earth',1048,429,'Protective','The right screw identifies the protective earth on the supply connector.']
  ]),
  'c-tec-4b1267f3fefc-p8-cfp-standard-sounders-relays-and-inputs': pair('CFP · first sounder span',['Sounder 1',544,352,124,164],['Sounder 2',695,352,122,164],[
    ['First +',592,418,'Second +',743,418,'Sounder positive','The upper line continues between the positive sides of the polarised sounders.'],
    ['First −',592,474,'Second −',743,474,'Sounder negative','The lower line continues along the supervised radial. The crossed-out branch is excluded.']
  ]),
  'c-tec-44b03d254ee3-p9-xfp-16-zone-analogue-loop-connections': identify('XFP 16-zone · addressable loop',['XFP 16-zone',849,952,323,268],[
    ['A+',1074,1174,'A positive','This position carries the positive conductor of loop leg A.'],
    ['A−',1102,1174,'A negative','This is the negative conductor paired with A+.'],
    ['B+',1121,1174,'B positive','This is the positive conductor of loop leg B.'],
    ['B−',1140,1174,'B negative','The final screw carries the negative conductor of leg B.'],
    ['Earth post',883,1062,'Cable screens','The striped lines represent the cable screens at the post. The board has a separate earth fault detection block.']
  ]),
  'c-tec-44b03d254ee3-p10-xfp-16-zone-sounders-relays-and-inputs': pair('XFP 16-zone · auxiliary inputs',['Auxiliary block',913,1468,157,112],['Input switches',875,1261,254,112],[
    ['I/P1',973,1545,'Input 1',944,1298,'Input 1','The upper contact controls the first programmable input.'],
    ['I/P2',1003,1545,'Input 2',935,1348,'Input 2','The lower contact controls the second programmable input.'],
    ['0V',1033,1545,'Common',1038,1348,'Shared reference','Both switches return to the same 0V conductor on the right.']
  ]),
  'c-tec-ba3f93b60d06-p9-xfp-32-zone-analogue-loop-connections': identify('XFP 32-zone · loop 1',['CONN8',479,908,241,177],[
    ['A+',603,1040,'A positive','The first screw takes the positive leg of the first loop cable.'],
    ['A−',619,1040,'A negative','The second screw takes the negative leg of the first cable.'],
    ['B+',634,1040,'B positive','The third screw is the positive side of the second cable on loop 1.'],
    ['B−',650,1040,'B negative','This negative completes the second pair on CONN8.']
  ]),
  'c-tec-ba3f93b60d06-p11-xfp-32-zone-pc-link-and-battery-connections': identify('XFP 32-zone · standby pair',['Standby batteries',193,1516,495,259],[
    ['Left −',405,1675,'Panel −','The black lead from the panel reaches the left battery’s negative tab.',black],
    ['Left +',405,1587,'Link start','The green link spans the positive of the left battery and the negative of the right battery.','#45b543'],
    ['Right −',486,1587,'Link end','This tab is the other end of the green series link.','#79c75f'],
    ['Right +',486,1675,'Panel +','The red lead from the panel reaches the right battery’s positive tab.',red]
  ]),
  'c-tec-ec140ad546f0-p7-xfp-32-zone-repeater-batteries-relay-and-network': pair('XFP 32-zone · RS485 network',['Bonded panel',506,1354,252,361],['Next panel',999,1326,175,343],[
    ['Upper A',645,1406,'Upper A',1063,1358,'A line','The A conductor connects the two network cards.'],
    ['Upper B',645,1428,'Upper B',1063,1379,'B line','The B conductor follows the second RS485 contact on each card.'],
    ['Side post',537,1499,'C',1063,1401,'Screen','The drawing bonds the screen to the side earth post and C at one panel only. The other panel uses C.']
  ]),
  'c-tec-ba3f93b60d06-p10-xfp-32-zone-sounders-inputs-and-relay-wiring': pair('XFP 32-zone · conventional sounders',['Sounder 1',802,219,112,139],['Sounder 2',929,219,102,139],[
    ['First +',848,276,'Second +',972,276,'Sounder positive','The positive line continues between the polarised sounders.'],
    ['First −',848,321,'Second −',972,321,'Sounder negative','The negative line continues through the radial towards its end-of-line resistor.']
  ])
};
