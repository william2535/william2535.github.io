// Coordinates refer to the original manual images, before any crop or scaling.
const faces = {};
const pair = (title, left, right, ...links) => ({ title, left, right, links });
const identify = (title, left, ...points) => ({
  title, left, links: points.map(([pin, x, y, role, purpose]) => [pin, x, y, role, null, null, role, purpose])
});

function cooper(name, panel, detector, top, bottom, minus, plus) {
  return pair('Loop 1 finish pair', [name, ...panel], ['Detector at loop finish', ...detector],
    ['F−', ...top, 'Upper line', ...minus, 'Loop finish −', 'F− follows the upper line to the last detector in the overview.'],
    ['F+', ...bottom, 'Lower line', ...plus, 'Loop finish +', 'F+ follows the lower line. The overview shows the detector outline only.']);
}

faces['eaton-cooper-053a993a0c8b-p83-cf1100-cf1200-system-wiring-overview'] = cooper('CF1100 / CF1200', [279,861,120,148], [584,1036,212,162], [330,951], [330,982], [601,1095], [599,1126]);
faces['eaton-cooper-d30026e0a49d-p109-cf3000-system-wiring-overview'] = cooper('CF3000', [360,799,110,130], [627,948,186,143], [413,877], [413,904], [648,1001], [645,1028]);

faces['eaton-scantronic-105c389dba94-p27-closed-circuit'] = pair('Zone 1 closed circuit', ['Alarm contacts',342,899,174,91], ['9752 inputs',648,895,93,126],
  ['Right contact',423,908,'Zone 1',712,956,'Alarm input','The right side of the alarm contact runs to the upper Zone 1 terminal.'],
  ['Left contact',399,908,'Shared return',712,978,'Zone return','The left contact returns to the point shared with Zone 2. The tamper loop is separate.']);

faces['eaton-scantronic-105c389dba94-p28-fully-supervised'] = pair('Zone 1 supervised loop', ['Alarm and tamper',445,402,272,161], ['9752 inputs',827,498,112,97],
  ['Alarm',616,466,'Zone 1',905,521,'Alarm side','The 4k7 resistor bridges the alarm contact. This end of the loop goes to Zone 1.'],
  ['Tamper',614,546,'Shared return',905,546,'Tamper side','The tamper contact completes the loop via the shared terminal. The 2k2 end-of-line resistor is in series.']);

faces['eaton-scantronic-105c389dba94-p18-keypad-bus'] = identify('Keypad cable layouts', ['9752 keypad branches',104,415,1128,492],
  ['Left branch',139,564,'Star branch','The left keypad or expander has a separate cable back to the control unit.'],
  ['Middle branch',859,811,'Clustered bus','Three devices are grouped at the far end of this bus in the middle drawing.'],
  ['Right branch',1135,628,'Distributed bus','This device taps into the cable part way along the bus in the right drawing.']);

function keypadBus(name, device, panel, pins, control) {
  const roles = [
    ['0V','Supply return','The common return for the device supply.'],
    ['12V','Device supply','Carries the control unit supply to the device.'],
    ['CLK','Clock','Provides the timing signal for the bus.'],
    ['DATA','Data','Carries messages between the device and control unit.']
  ];
  return pair(name + ' bus', [name, ...device], ['9752 control unit', ...panel],
    ...roles.map(([label, role, note], i) => [label, ...pins[i], label, ...control[i], role, note]));
}

faces['eaton-scantronic-105c389dba94-p24-keypad'] = keypadBus('9930 keypad',[532,667,137,81],[958,678,131,113],
  [[557,707],[575,707],[593,707],[612,707]],[[986,755],[1008,755],[1030,755],[1052,755]]);

faces['eaton-scantronic-105c389dba94-p25-sounder'] = pair('Internal sounders', ['16 Ω loudspeakers',555,1563,158,150], ['9752 sounder outputs',914,1519,112,173],
  ['Upper rail',680,1581,'+',949,1582,'Sounder positive','Both loudspeakers share the positive rail shown above the sounders.'],
  ['Lower rail',657,1603,'LS',949,1603,'Loudspeaker output','LS is the other side of the internal loudspeaker circuit. The two speakers are shown in parallel.']);

faces['eaton-scantronic-105c389dba94-p30-9954-expander'] = keypadBus('9954 expander',[585,1440,141,104],[795,1569,119,124],
  [[614,1511],[637,1511],[660,1511],[683,1511]],[[888,1599],[888,1622],[888,1645],[888,1667]]);

function sita(title, box, red, yellow, blue, screen) {
  return identify(title, box,
    ['R · red', ...red, 'Loop + in', 'The red terminal receives the incoming positive side of the loop.', '#ed4452'],
    ['Y · yellow', ...yellow, 'Loop + out', 'The yellow terminal carries the outgoing positive side of the loop.', '#efbd2f'],
    ['B · blue', ...blue, 'Loop −', 'The blue terminal is common to the incoming and outgoing negative conductors.', '#3184ed'],
    ['E', ...screen, 'Loop screen', 'The E terminal carries the cable screen through the back box.']);
}

faces['fike-594585b67819-p2-sita-call-point-terminals'] = sita('Sita call point terminals', ['Sita MCP back box',291,382,278,281], [517,588], [517,454], [344,549], [344,492]);

faces['fike-1b2de37e6684-p2-sita-io-examples'] = pair('Fault monitoring on a relay output', ['3k3 EOL and fault contact',225,959,292,97], ['Sita I/O · AL input',261,1086,279,149],
  ['3k3 EOL',262,998,'AL +',293,1117,'End-of-line side','The positive input reaches the resistor in the monitored contact circuit.'],
  ['Fault N/C',388,998,'AL −',318,1117,'Fault return','The normally closed fault contact completes the path back to AL −. The external EOL switch is off in this example.']);

faces['fike-1b2de37e6684-p1-sita-io-loop'] = pair('Sita loop end 1', ['Control panel',202,1521,147,123], ['First Sita I/O',677,1521,147,123],
  ['CE1 +VE',224,1632,'+VE IN',802,1632,'Loop positive','The first module receives its positive feed from loop end 1.'],
  ['CE1 −VE',245,1632,'0V IN',781,1632,'Loop negative','The first module’s 0V input connects to the negative side of loop end 1.'],
  ['SCREEN',265,1632,'SCRN in',761,1632,'Cable screen','The first cable screen reaches the SCRN next to 0V IN in this schematic.']);

faces['fike-77a5c9cbeaa2-p1-sita-multipoint-terminals'] = identify('Sita Multipoint terminals', ['Multipoint ASD base',1127,1741,357,359],
  ['1 · LOOP 0V',1226,1965,'Loop negative','The incoming and outgoing loop negatives share terminal 1.'],
  ['2 · LOOP +IN',1226,1881,'Positive in','The incoming loop positive reaches terminal 2.'],
  ['3 · LOOP +OUT',1297,1832,'Positive out','The outgoing loop positive leaves terminal 3.'],
  ['4 · AUX +VE',1344,1844,'Auxiliary +','This is the optional auxiliary positive connection.'],
  ['5 · AUX −VE',1378,1880,'Auxiliary −','This is the optional auxiliary negative connection.'],
  ['SCRN',1363,1982,'Cable screen','The separate SCRN point carries the loop cable screen.']);

faces['fike-0a81dc0dbbc1-p1-sita-soundpoint-terminals'] = sita('Sita Soundpoint terminals', ['Soundpoint back box',210,1635,270,252], [438,1814], [438,1702], [252,1815], [251,1680]);

function twinflex(title, panel, device, positive, negative, screen) {
  return pair(title, ['Twinflex control panel', ...panel], device,
    ['Zone +VE', ...positive, 'Zone positive', 'The red line carries zone positive from the panel to the first device.', '#e83e48'],
    ['Zone −VE', ...negative, 'Zone negative', 'The blue line carries zone negative to the first device.', '#2383e2'],
    ['Screen', ...screen, 'Zone screen', 'The green and yellow line traces the cable screen to the device screen terminal.', '#80ba34']);
}

faces['fike-6fec87fdf63f-p2-twinflex-call-point'] = twinflex('Twinflex call point', [168,1174,305,195], ['Manual call point',709,1174,279,195],
  [341,1346,'R · Zone +VE',771,1346], [280,1346,'B · Zone −VE',833,1346], [217,1346,'E · Screen',895,1346]);

faces['fike-078df373e6a6-p3-twinflex-io-input-output'] = pair('Input without fault monitoring', ['680R and fire contact',205,451,145,88], ['Twinflex I/O · input',205,541,161,144],
  ['680R',230,483,'IP +',263,575,'Resistor side','The 680R resistor is in series with the normally open fire contact.'],
  ['Fire N/O',331,483,'IP −',282,575,'Contact return','Closing the contact completes the input circuit. SW6 is shown on for this example.']);

faces['fike-078df373e6a6-p2-twinflex-io-zone'] = twinflex('Twinflex I/O input side', [165,312,228,264], ['First I/O module',706,312,245,264],
  [340,552,'Zone +VE IN',746,552], [279,552,'Zone −VE IN',779,552], [221,552,'Screen in',813,552]);

faces['fike-44f428530108-p1-twinflex-multipoint'] = twinflex('Multipoint zone terminals', [103,1835,205,164], ['Multipoint ASD base',1011,1551,511,520],
  [262,1976,'2 · Zone +',1155,1755], [202,1976,'3 · 0V',1260,1687], [142,1976,'SCRN',1354,1899]);

faces['fike-538db8f6d1d5-p2-twinflex-vad-zone'] = twinflex('Sounder VAD zone terminals', [172,1140,207,316], ['Sounder VAD base',167,639,412,447],
  [328,1435,'1 · Zone + IN',245,810], [273,1435,'2 · Zone − IN',511,803], [218,1435,'5 · SCRN',379,958]);

faces['fike-fc894e8e5796-p11-twinflexpro-4-8-zone-terminal-overview'] = identify('Twinflex Pro relay contacts', ['Fault and fire relays',606,920,110,91],
  ['Fault N/C',658,929,'Fault closed','The normally closed contact of the fault relay.'],
  ['Fault N/O',658,943,'Fault open','The normally open contact of the fault relay.'],
  ['Fault COM',658,957,'Fault common','The common contact of the fault relay.'],
  ['Fire N/C',658,971,'Fire closed','The normally closed contact of the fire relay.'],
  ['Fire N/O',658,985,'Fire open','The normally open contact of the fire relay.'],
  ['Fire COM',658,999,'Fire common','The common contact of the fire relay.']);

faces['fike-fc894e8e5796-p14-twinflexpro-device-zone-radial-wiring'] = identify('Zone 1 radial terminals', ['Twinflex Pro PCB',245,353,339,173],
  ['Z1 +',545,397,'Zone positive','The upper conductor of the radial starts at Z1 +.'],
  ['Z1 −',545,441,'Zone negative','The lower zone conductor starts at Z1 −.'],
  ['SCREEN',545,483,'Cable screen','The separate screen path runs back to the panel screen terminal.']);


faces['facp-53d7f2b3-b7fd-495d-8711-13b42717beef-p13-twinflexpro-repeater-peripheral-bus'] = pair('Repeater peripheral bus', ['Twinflex Pro panel',402,1030,177,145], ['First repeater',479,1490,218,217],
  ['NET A',477,1130,'A',534,1610,'Bus A','The A signal runs from the lower NET A terminal to A on the first repeater.'],
  ['NET B',477,1154,'B',584,1610,'Bus B','The B signal runs from the lower NET B terminal to B on the first repeater.'],
  ['SCRN',477,1106,'Screen',634,1610,'Bus screen','The screen terminal beside the data pair carries the peripheral bus cable screen.']);

faces['facp-53d7f2b3-b7fd-495d-8711-13b42717beef-p12-twinflexpro-repeater-supply-connections'] = identify('Repeater supply terminals', ['Twinflex Pro back board',670,1181,223,230],
  ['+24V',731,1293,'DC supply','The positive supply terminal in the repeater POWER block.'],
  ['0V',781,1293,'DC return','The common return for the repeater supply.'],
  ['Screen',831,1293,'Supply screen','The screen connection on the power side of the repeater board.']);

// The IN / OUT diagram on page 68 has its own model.
faces['device-doc-gent-9c36c632ebd9-p2-mcp-loop'] = pair('S4-348XX call point loop', ['First call point',382,1620,158,253], ['Next call point',757,1620,158,253],
  ['2 · OUT',443,1675,'1 · IN',837,1675,'Loop line','The outgoing line from terminal 2 reaches terminal 1 on the next call point.'],
  ['3 · C',426,1675,'4 · C',787,1675,'Loop common','The 0V path runs between the common terminals on the two call points.'],
  ['Screen out',492,1842,'Screen in',869,1842,'Screen continuity','The cable screen continues between the two earth points shown beneath the call points.']);

faces['gent-c2e20b406444-p21-sentri-one-alarm-and-relay-circuits'] = pair('Master alarm 1', ['SenTRI ONE · PP6',194,573,160,193], ['Conventional sounders',200,342,135,221],
  ['MA1+',237,622,'Left rail',226,528,'Alarm positive','The left rail feeds the positive side of the sounder circuit. The end-of-line resistor is at the far end.'],
  ['MA1−',282,622,'Right rail',293,528,'Alarm negative','The right rail is the negative side of the sounder circuit.'],
  ['DRN',327,622,'Screen',306,544,'Drain wire','DRN is shown connected to the screen around the two conductors.']);

faces['gent-c2e20b406444-p20-sentri-one-device-loop-circuit'] = pair('SenTRI ONE loop end 1', ['Main control board · PP1',501,1398,197,157], ['SenTRI detector base',164,1076,225,245],
  ['L1',584,1460,'IN4',332,1237,'Loop line','The first end of the loop runs to IN4 on the detector base.'],
  ['0V',625,1460,'C3',354,1189,'Loop common','The 0V path reaches the lower C3 screw in this drawing.'],
  ['DRN',666,1460,'Screen',239,1272,'Cable screen','The screen follows a separate path to the earth point shown at the base.']);

faces['gent-c2e20b406444-p19-sentri-one-main-board-external-terminals'] = identify('SenTRI ONE RS485', ['Main control board · PP3',902,570,247,165],
  ['B',945,632,'Data B','The B side of the RS485 data pair.'],
  ['A',985,632,'Data A','The A side of the RS485 data pair.'],
  ['DRN',1025,632,'Screen drain','The cable drain sits between the data pair and the supply terminals.'],
  ['24V',1065,632,'DC supply','The positive supply connection on PP3.'],
  ['0V',1105,632,'Supply return','The common return for the PP3 supply.']);

faces['facp-7538be76-f958-46e4-99f6-c718601bb349-p28-vigilon-4-6-loop-terminal-card-layout'] = identify('Vigilon alarm and clean contacts', ['Terminal card · P5 and P6',727,365,262,123],
  ['MA1+',753,421,'Alarm 1 +','Positive side of master alarm circuit 1 on P5.'],
  ['MA1−',785,421,'Alarm 1 −','Negative side of master alarm circuit 1 on P5.'],
  ['MA2+',817,421,'Alarm 2 +','Positive side of master alarm circuit 2 on P5.'],
  ['MA2−',849,421,'Alarm 2 −','Negative side of master alarm circuit 2 on P5.'],
  ['NC',901,421,'Normally closed','The normally closed side of the P6 changeover contact.'],
  ['C',931,421,'Common','The common terminal of the P6 contact.'],
  ['NO',961,421,'Normally open','The normally open side of the P6 changeover contact.']);

faces['facp-d442a96b-9a39-4e76-b773-5f7676e175dc-p20-vigilon-compact-alarm-circuits-and-repeat-indicator'] = pair('Repeat indicator at port 0', ['Vigilon Compact · PB15',982,1589,242,167], ['Repeat indicator 1',861,1348,170,200],
  ['A',1176,1639,'a',941,1435,'RS485 A','The A line on port 0 reaches the lower data terminal on the first repeat indicator.'],
  ['B',1147,1639,'b',941,1406,'RS485 B','The B line reaches the upper data terminal on the first repeat indicator.'],
  ['0V',1118,1639,'24V −',941,1493,'Common reference','The drawing links PB15 0V to the negative supply terminal. A separate supply provides power in this example.']);

faces['facp-d442a96b-9a39-4e76-b773-5f7676e175dc-p19-vigilon-compact-device-loop-circuit'] = pair('Vigilon Compact loop 1', ['Master control board · PB7',873,1380,192,159], ['S-Quad base',161,1104,201,225],
  ['L1',912,1444,'IN4',320,1255,'Loop line','The first end of loop 1 reaches IN4 on the S-Quad. This view covers the signal pair only.'],
  ['0V',948,1444,'C3',339,1209,'Loop common','The 0V path reaches the lower C3 screw on the detector base.']);

faces['facp-7538be76-f958-46e4-99f6-c718601bb349-p37-vigilon-compact-master-control-board-terminals'] = identify('Vigilon Compact PB9', ['Monitored input and relay',472,350,165,122],
  ['0V',500,389,'Input return','The zero-volt terminal beside the monitored input.'],
  ['MIP',526,389,'Monitored input','The monitored signal terminal on the master control board.'],
  ['NC',551,389,'Normally closed','The normally closed side of the clean contact.'],
  ['C',577,389,'Common','The common point of the changeover contact.'],
  ['NO',602,389,'Normally open','The normally open side of the clean contact.']);

faces['gent-33fdf5de07b1-p8-xenex-panel-terminals-and-mains'] = identify('Xenex zone and sounder pairs', ['Xenex main panel · P3–P6',573,610,220,140],
  ['Zn+',610,684,'Zone positive','The positive terminal for zone n. The letter n represents the circuit number.'],
  ['Zn−',658,684,'Zone negative','The negative side of the same zone.'],
  ['Sn+',708,684,'Sounder positive','The positive sounder terminal for circuit n.'],
  ['Sn−',756,684,'Sounder negative','The negative side of that sounder circuit.']);

faces['gent-33fdf5de07b1-p3-xenex-sounder-circuits-class-change-and-contacts'] = pair('Xenex class change', ['Control panel',750,932,294,188], ['Push button',852,760,89,81],
  ['CC1',925,960,'Lower contact',900,819,'Class change 1','CC1 runs to the lower switch contact in Figure 4.'],
  ['CC2',984,960,'Upper contact',900,792,'Class change 2','CC2 runs to the upper contact. Pressing the button closes the path between CC1 and CC2.']);


function haesSupply(name, y) {
  return identify('Supply terminal markings', [name + ' PSU',695,y-240,466,440],
    ['V+',793,y,'DC positive','The positive DC output is at the left of the labelled group.'],
    ['V−',830,y,'DC negative','The negative DC output sits beside V+.'],
    ['E',869,y,'Earth terminal','E identifies the supply’s protective earth terminal.'],
    ['N',908,y,'Neutral','N marks the mains neutral position.'],
    ['L',948,y,'Live','L marks the mains live position.'],
    ['Earth stud',1099,y-128,'Primary earth','The cabinet stud is identified by the earth symbol above it.']);
}

function haesStandby(name) {
  return pair('Standby battery leads', [name + ' PCB',398,480,120,101], ['12 V batteries in series',265,756,435,167],
    ['Battery +',449,538,'Right +ve',652,790,'Positive lead','The red lead reaches the outer positive post on the right battery.', '#eb4352'],
    ['Battery −',463,538,'Left −ve',314,790,'Negative lead','The black lead reaches the outer negative post on the left battery. The white jumper links the inner posts.', '#525966']);
}

function haesTwinWire(name) {
  return pair(name + ' Twin Wire', ['Detector base',266,672,132,232], ['Polarised sounder',495,672,132,232],
    ['Base +',352,742,'Sounder −',549,831,'Positive zone path','In this Twin Wire example the dashed positive path crosses to the sounder’s negative terminal.'],
    ['Base −',346,822,'Sounder +',549,739,'Negative zone path','The solid negative path crosses to the sounder’s positive terminal in this mode.']);
}

faces['haes-2ddf67adc24c-p16-alarmsense-plus-mains-and-panel-connection-layout'] = haesSupply('AlarmSense Plus',1412);
faces['haes-2ddf67adc24c-p17-alarmsense-plus-standby-battery-connections'] = haesStandby('AlarmSense Plus');

faces['haes-2ddf67adc24c-p19-alarmsense-plus-zone-interface-connection-example'] = pair('AlarmSense Plus interface zone', ['Panel 1 · zone 4',450,1295,111,155], ['Panel 2 · fire and fault',875,1104,312,389],
  ['Zone 4 +',474,1401,'Fire NO',1007,1390,'Positive side','The positive line reaches the fire relay’s normally open contact, also linked to the optional fault common.'],
  ['Zone 4 −',516,1401,'Fire NC',966,1390,'Negative side','The negative line reaches the normally closed junction shared by the 470 Ω and 3k3 resistors.']);

faces['haes-d04704a4ec15-p16-esento-eclipse-mains-and-panel-connection-layout'] = haesSupply('Esento Eclipse',1433);
faces['haes-d04704a4ec15-p18-esento-eclipse-twin-wire-detector-base-wiring'] = haesTwinWire('Esento Eclipse');
faces['haes-cd2d5aa5d441-p18-esento-excel-mains-and-panel-connection-layout'] = haesSupply('Esento Excel',1412);
faces['haes-cd2d5aa5d441-p19-esento-excel-standby-battery-connections'] = haesStandby('Esento Excel');
faces['haes-cd2d5aa5d441-p22-esento-excel-twin-wire-detector-base-wiring'] = haesTwinWire('Esento Excel');

faces['haes-98aed045fb2f-p14-esento-repeater-loop-and-legacy-network-wiring'] = pair('Esento fault-tolerant loop', ['Main panel · Comms A',283,1076,96,83], ['Repeater 1 · Comms B',589,1076,96,83],
  ['A +',303,1122,'B +',637,1122,'Comms positive','The upper line links the main panel’s Comms A positive to Comms B positive on the first repeater.'],
  ['A −',317,1122,'B −',651,1122,'Comms negative','The lower line joins the negative contacts on the same leg of the loop.']);

faces['haes-98aed045fb2f-p12-esento-repeater-mains-and-terminal-layout'] = haesSupply('Esento repeater',1432);

faces['haes-c83f3256011b-p54-fusion-can-network-wiring'] = pair('Fusion CAN bus paths', ['First panel',662,1038,112,88], ['Second panel',789,1038,112,88],
  ['Right point',737,1092,'Right point',863,1092,'Upper rail','Both right-hand points join the upper bus line. The schematic leaves the individual A and B positions unlabelled.'],
  ['Left point',698,1092,'Left point',827,1092,'Lower rail','Both left-hand points join the lower bus line. The end resistors span the two rails.']);

faces['haes-c83f3256011b-p15-fusion-mains-and-protective-earth-connection'] = identify('Fusion supply markings', ['PSUFUSION 3A',403,778,493,431],
  ['L',513,991,'Live','The drawing labels the brown conductor at L.', '#af7541'],
  ['N',555,991,'Neutral','The drawing labels the blue conductor at N.', '#3384e1'],
  ['Earth symbol',597,991,'Protective earth','The green and yellow earth path is marked by the protective earth symbol.', '#7eb636'],
  ['−V pair',639,991,'DC negative','The first of the two adjacent negative DC terminals.'],
  ['+V pair',723,991,'DC positive','The first of the two adjacent positive DC terminals.'],
  ['Earth stud',822,1170,'Cabinet earth','The separate earth stud appears below the supply.']);

export default faces;
