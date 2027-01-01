// Absolute pixels on the source WebPs. A single crop marks an identification exercise.
export default {
  "nvt-8589e51457ae-p2-grounding": {
    title: "Camera to monitor",
    left: ["NVT video path",82,130,1696,235],
    links: [
      ["BNC video out",362,269,"Camera signal",null,null,"Camera signal","The camera sends video to the transmitter over this short lead."],
      ["NVT TX",548,310,"Transmitter",null,null,"Transmitter","Sends camera video along the twisted pair."],
      ["Twisted pair",1040,280,"Video link",null,null,"Video link","Carries video between the NVT units."],
      ["NVT RX",1493,313,"Receiver",null,null,"Receiver","Receives video from the twisted pair for the monitor."],
      ["Monitor",1650,256,"Video display",null,null,"Video display","Displays the picture from the receiver."],
    ]
  },
  "orisec-01d0e0ac004c-p25-sounders": {
    title: "One sounder · conventional",
    left: ["Orisec control panel",260,657,57,317],
    right: ["External sounder",447,657,57,317],
    links: [
      ["A · 12V",289,685,"A · 12V",476,685,"Hold-off supply","Provides the positive 12 V supply to the external unit."],
      ["B · 0V",289,734,"B · 0V",476,734,"Supply return","Provides the common 0 V supply connection."],
      ["C · TR",289,783,"C · TR",476,783,"Tamper return","Brings the sounder tamper signal back to the panel."],
      ["D · BELL",289,833,"D · BELL",476,833,"Bell trigger","Switches to 0 V when the panel calls for the bell."],
      ["E · STB",289,882,"E · STB",476,882,"Strobe trigger","Switches to 0 V for the visual warning."],
      ["O/P1",289,942,"ENG",476,942,"Optional ENG line","The dotted line links a panel output to the engineer input."],
    ]
  },
  "orisec-01d0e0ac004c-p18-network": {
    title: "First zone expander",
    left: ["Orisec control panel",152,188,217,206],
    right: ["(P)ZX-10 IN",474,333,136,116],
    links: [
      ["12V",293,318,"12V",511,398,"Expander supply","Feeds the first expander from the panel in this standard cable example."],
      ["0V",293,291,"0V",538,398,"Common reference","Carries the shared zero-volt line."],
      ["C",293,265,"Ci",564,398,"Network C","Carries C to the input marked Ci. Co is the onward connection."],
      ["D",293,238,"Di",591,398,"Network D","Carries D to the input marked Di. Do continues to the next device."],
    ]
  },
  "orisec-01d0e0ac004c-p23-zone-eol": {
    title: "Double EOL · one detector",
    left: ["Orisec panel",975,1004,101,108],
    right: ["Single detector",807,1194,216,289],
    links: [
      ["Zx",993,1041,"Alarm side",899,1226,"Zone input","The line reaches the start of the parallel alarm contact and 4k7 branch."],
      ["C",1025,1041,"EOL side",1006,1436,"Zone common","Returns from the far side of the 2k2 end-of-line resistor."],
    ]
  },
  "orisec-01d0e0ac004c-p24-teol-outputs": {
    title: "LED output",
    left: ["Control panel",775,425,197,224],
    right: ["1K resistor and LED",971,488,303,111],
    links: [
      ["OP",892,508,"Cathode",1100,520,"Switched output","The output controls the cathode side of the LED."],
      ["12V",892,567,"1k → anode",979,567,"Limited feed","The supply reaches the anode through the 1k series resistor."],
    ]
  },
  "paxton-0ff722d66548-p3-io": {
    title: "Four contact inputs",
    left: ["Net2 I/O",233,302,691,649],
    right: ["Switches 1 to 4",1095,531,101,246],
    links: [
      ["IN 1 upper",888,735,"1 upper",1162,735,"Switch 1 · upper","Upper side of the switch connected to input 1."],
      ["IN 1 lower",888,765,"1 lower",1162,763,"Switch 1 · lower","Lower side of the switch connected to input 1."],
      ["IN 2 upper",888,673,"2 upper",1112,674,"Switch 2 · upper","Upper side of the switch connected to input 2."],
      ["IN 2 lower",888,704,"2 lower",1112,702,"Switch 2 · lower","Lower side of the switch connected to input 2."],
      ["IN 3 upper",888,612,"3 upper",1158,614,"Switch 3 · upper","Upper side of the switch connected to input 3."],
      ["IN 3 lower",888,643,"3 lower",1158,643,"Switch 3 · lower","Lower side of the switch connected to input 3."],
      ["IN 4 upper",888,551,"4 upper",1109,553,"Switch 4 · upper","Upper side of the switch connected to input 4."],
      ["IN 4 lower",888,580,"4 lower",1109,581,"Switch 4 · lower","Lower side of the switch connected to input 4."],
    ]
  },
  "paxton-191cfc4e7f90-p4-network": {
    title: "Net2 communication path",
    left: ["Paxton Net2",85,1130,1258,302],
    links: [
      ["Server",245,1230,"System host",null,null,"System host","The Net2 server connects to the site network."],
      ["LAN/WAN",486,1270,"IP network",null,null,"IP network","Carries data between the server and the first control unit."],
      ["Reader",624,1179,"Credential input",null,null,"Credential input","The reader connects directly to its local control unit."],
      ["First ACU",711,1304,"Network interface",null,null,"Network interface","This controller links the IP network to the data line."],
      ["Data line",883,1387,"RS485 link",null,null,"RS485 link","The data line continues from one controller to the next."],
      ["Last ACU",1190,1304,"End of chain",null,null,"End of chain","The third controller ends this illustrated chain."],
    ]
  },
  "paxton-27e5d85e1edc-p2-connections": {
    title: "Switch2 alarm output",
    left: ["Paxton Switch2",494,589,361,367],
    right: ["12 V DC alarm",770,327,193,219],
    links: [
      ["Alarm",824,658,"Black",904,537,"Alarm output","The alarm output joins the black lead on the alarm.","#626976"],
      ["12V",824,682,"Red",915,537,"Alarm supply","The 12 V supply joins the red lead on the alarm.","#ff365c"],
    ]
  },
  "paxton-34d2fed7ef37-p3-wiring": {
    title: "Compact K Series lead functions",
    left: ["Compact K Series",102,140,579,495],
    links: [
      ["Red",660,167,"+12 V DC",null,null,"+12 V DC","Feeds the standalone keypad.","#ff565d"],
      ["Black",660,225,"0 V",null,null,"0 V","Returns the keypad supply.","#626976"],
      ["Yellow",660,294,"Lock 12 V",null,null,"Lock 12 V","Carries the lock positive connection.","#ffdf44"],
      ["Green",660,362,"Lock 0 V",null,null,"Lock 0 V","Forms the other side of the lock circuit.","#38d988"],
      ["Purple",660,425,"Exit input",null,null,"Exit input","Carries the button signal to the keypad.","#bd8efe"],
      ["Blue",660,488,"Exit 0 V",null,null,"Exit 0 V","Provides the return for the exit input.","#3f9fff"],
      ["Brown",660,550,"Bell 12 V",null,null,"Bell 12 V","Carries the positive side of the bell circuit.","#bc8257"],
      ["Orange",660,609,"Bell 0 V",null,null,"Bell 0 V","Forms the return for the bell.","#ff9d31"],
    ]
  },
  "protec-502abea1875d-p2-protec-common-base": {
    title: "6000PLUS detector base",
    left: ["6000PLUS base",1032,1321,296,294],
    links: [
      ["X",1137,1387,"Loop + in",null,null,"Loop + in","Incoming positive on the detector loop.","#ee3b38"],
      ["Y",1215,1390,"Loop + out",null,null,"Loop + out","Outgoing positive and optional remote LED feed.","#ee3b38"],
      ["W",1231,1546,"Loop negative",null,null,"Loop negative","Shared by incoming and outgoing loop negatives.","#596473"],
      ["Z",1159,1557,"LED return",null,null,"LED return","Return side of the optional remote indicator."],
      ["Screen",1103,1519,"Continuity",null,null,"Continuity","Maintains screen continuity through the base.","#60bc42"],
    ]
  },
  "protec-ce38ec46cb37-p2-damper-module": {
    title: "Damper signals",
    left: ["6000/DCM",1154,1536,329,106],
    links: [
      ["Feedback +",1171,1562,"Position feedback",null,null,"Position feedback","Positive side of the actuator feedback pair."],
      ["Control +",1212,1562,"Actuator demand",null,null,"Actuator demand","Positive side of the actuator control pair."],
      ["Closed +",1263,1562,"Shut position",null,null,"Shut position","Closed limit switch input."],
      ["Open +",1303,1562,"Open position",null,null,"Open position","Open limit switch input."],
      ["Closed",1356,1562,"Closed output",null,null,"Closed output","Reports the closed position to external equipment."],
      ["Set point",1397,1562,"Set point output",null,null,"Set point output","Reports the set point to external equipment."],
      ["Open",1436,1562,"Open output",null,null,"Open output","Reports the open position to external equipment."],
    ]
  },
  "protec-3d5612b83a2a-p2-lcm-loop-zone": {
    title: "Conventional zone and sounders",
    left: ["6000/LCM",442,1565,140,151],
    right: ["Zone and sounder",302,1565,105,151],
    links: [
      ["ZONE +",476,1590,"Zone +",382,1590,"Detection positive","Feeds the conventional call point and detector circuit."],
      ["ZONE −",476,1624,"Zone −",382,1624,"Detection negative","Completes the monitored detection zone pair."],
      ["SND +",476,1659,"Sounder +",374,1659,"Sounder positive","Supplies the separate sounder circuit."],
      ["SND −",476,1693,"Sounder −",374,1693,"Sounder negative","Returns from the sounder circuit with its own end-of-line component."],
    ]
  },
  "protec-19c2f3a94324-p2-lpza-loop-zone": {
    title: "Conventional zone and sounders",
    left: ["6000/LPZA",368,1636,144,134],
    right: ["Zone and sounder",243,1636,88,134],
    links: [
      ["ZONE +",397,1659,"Zone +",323,1659,"Detection positive","Feeds the conventional call point and detector circuit."],
      ["ZONE −",397,1688,"Zone −",323,1688,"Detection negative","Completes the monitored detection zone pair."],
      ["SND +",397,1718,"Sounder +",323,1718,"Sounder positive","Supplies the separate sounder circuit."],
      ["SND −",397,1747,"Sounder −",323,1747,"Sounder negative","Returns from the sounder circuit with its own end-of-line component."],
    ]
  },
  "pyronix-12dc1a0275b5-p2-eol": {
    title: "Figure 10A · separate contacts",
    left: ["PCX / EURO",207,438,197,170],
    right: ["KX15DT",44,726,425,91],
    links: [
      ["A first",237,566,"ALM left",168,779,"Alarm side 1","Runs to the alarm terminal beside the supply."],
      ["A second",283,566,"ALM right",343,779,"Alarm side 2","Returns from the other side of the alarm contact."],
      ["T first",328,566,"Tamper left",380,779,"Tamper side 1","Runs to the first terminal of the separate tamper pair."],
      ["T second",374,566,"Tamper right",417,779,"Tamper side 2","Completes the tamper loop on the right-hand terminal."],
    ]
  },
  "pyronix-05952749c9ff-p3-eol-options": {
    title: "EURO 162/280 · 3EOL",
    left: ["EURO 162/280",137,1429,159,103],
    right: ["KX15DTAM",77,1612,291,174],
    links: [
      ["Z1",202,1499,"Mask EOL",143,1652,"Mask and fault end","The triple path starts at the mask and fault end of the detector circuit."],
      ["COM",232,1499,"Tamper EOL",346,1654,"Zone return","The far end of the tamper pair returns to the panel common."],
    ]
  },
  "pyronix-05952749c9ff-p4-panel-examples": {
    title: "Grade 3 · one input",
    left: ["Alarm panel",277,171,170,141],
    right: ["KX15DTAM",171,380,379,102],
    links: [
      ["+AUX",305,278,"+",200,448,"Detector supply","Feeds the positive supply terminal of the detector."],
      ["−AUX",342,278,"−",229,448,"Supply return","Returns the detector supply to the zero-volt reference."],
      ["Z1",378,278,"Mask EOL",258,448,"Shared input","The zone begins at the mask and fault end of the combined circuit."],
      ["COM",415,278,"Tamper EOL",520,448,"Zone return","The combined path ends at the tamper terminal."],
    ]
  },
  "pyronix-05952749c9ff-p1-quick-wiring": {
    title: "Normally closed · EURO 46",
    left: ["EURO 46",1664,970,113,90],
    right: ["KX15DTAM",1562,1099,317,179],
    links: [
      ["A first",1682,1037,"Alarm left",1791,1144,"Alarm path","The first alarm wire runs to the terminal beside LED."],
      ["A second",1707,1037,"Alarm right",1810,1144,"Alarm return","Completes the alarm contact pair."],
      ["T first",1732,1037,"Tamper left",1829,1144,"Tamper path","Begins the separate enclosure monitoring pair."],
      ["T COM",1757,1037,"Tamper right",1848,1144,"Tamper return","The rightmost terminal returns to the panel common."],
    ]
  },
  "risco-00a6655953a1-p2-eol-terminals": {
    title: "Detector terminal strip",
    left: ["BWare Grade 2",2294,2957,432,151],
    links: [
      ["+",2325,3027,"12 V feed",null,null,"12 V feed","Positive side of the detector supply."],
      ["−",2367,3027,"0 V return",null,null,"0 V return","Negative side of the detector supply."],
      ["Alarm L",2407,3027,"Alarm contact A",null,null,"Alarm contact A","Left side of the alarm switch."],
      ["Alarm R",2449,3027,"Alarm contact B",null,null,"Alarm contact B","Right side of the alarm switch."],
      ["Tamper L",2488,3027,"Tamper contact A",null,null,"Tamper contact A","Left side of the tamper switch."],
      ["Tamper R",2531,3027,"Tamper contact B",null,null,"Tamper contact B","Right side of the tamper switch."],
      ["LED",2654,3027,"LED terminal",null,null,"LED terminal","Connection marked LED on the detector."],
    ]
  },
  "risco-e8aee4e7a650-p2-eol-terminals": {
    title: "Detector terminal strip",
    left: ["iWISE DT AM",1633,3773,356,139],
    links: [
      ["+",1658,3831,"12 V feed",null,null,"12 V feed","Positive side of the detector supply."],
      ["−",1693,3831,"0 V return",null,null,"0 V return","Negative side of the detector supply."],
      ["Alarm L",1726,3831,"Alarm contact A",null,null,"Alarm contact A","Left side of the alarm switch."],
      ["Alarm R",1760,3831,"Alarm contact B",null,null,"Alarm contact B","Right side of the alarm switch."],
      ["Tamper L",1794,3831,"Tamper contact A",null,null,"Tamper contact A","Left side of the tamper switch."],
      ["Tamper R",1828,3831,"Tamper contact B",null,null,"Tamper contact B","Right side of the tamper switch."],
      ["LED",1929,3831,"LED terminal",null,null,"LED terminal","Connection marked LED on the detector."],
      ["Fault/AM L",1862,3831,"Fault contact",null,null,"Fault contact","Left side of the fault and anti-mask switch."],
    ]
  },
  "texecom-778b363ae34b-p21-elite24-64w": {
    title: "Two-terminal zone",
    left: ["Elite 24 / 64-W",653,111,252,285],
    right: ["Capture G2",96,838,1204,583],
    links: [
      ["Zone 1 left",720,223,"A",532,1110,"Alarm end","The orange wire reaches terminal A at the alarm end of the EOL circuit.","#ff9d31"],
      ["Zone 1 right",836,223,"D",1036,1110,"Tamper end","The brown wire returns from terminal D at the tamper end.","#bc8257"],
    ]
  },
  "texecom-778b363ae34b-p22-elite48-640": {
    title: "Four-terminal zone",
    left: ["Elite 48 / 640",535,110,489,386],
    right: ["Capture G2",96,822,1204,583],
    links: [
      ["A outer",603,154,"A",532,1093,"Alarm end","The orange wire reaches terminal A at the alarm end of the EOL circuit.","#ff9d31"],
      ["T outer",957,154,"D",1036,1093,"Tamper end","The brown wire returns from terminal D at the tamper end.","#bc8257"],
    ]
  },
  "texecom-778b363ae34b-p20-eol-selector": {
    title: "Capture EOL connections",
    left: ["Capture G2",897,279,334,283],
    links: [
      ["−",926,443,"0 V",null,null,"0 V","Negative side of the detector supply."],
      ["+",971,443,"12 V",null,null,"12 V","Positive side of the detector supply."],
      ["A",1017,443,"Alarm left",null,null,"Alarm left","First alarm contact."],
      ["B",1064,443,"Alarm right",null,null,"Alarm right","Second alarm contact."],
      ["C",1109,443,"Tamper left",null,null,"Tamper left","First tamper contact."],
      ["D",1155,443,"Tamper right",null,null,"Tamper right","Second tamper contact."],
      ["E",1201,443,"RLED",null,null,"RLED","Remote indicator terminal."],
    ]
  },
  "texecom-778b363ae34b-p19-terminal-layout": {
    title: "Capture G2 terminal strip",
    left: ["Capture G2",103,120,1193,893],
    links: [
      ["1 · −",195,589,"0 V",null,null,"0 V","The first screw is the negative supply terminal."],
      ["2 · +",363,589,"12 V",null,null,"12 V","The second screw is the positive supply terminal."],
      ["3 · A",531,589,"Alarm left",null,null,"Alarm left","The left end of the alarm pair also begins the EOL bracket."],
      ["4 · B",699,589,"Alarm right",null,null,"Alarm right","The right side completes the alarm pair."],
      ["5 · C",867,589,"Tamper left",null,null,"Tamper left","The left side starts the tamper pair."],
      ["6 · D",1035,589,"Tamper right",null,null,"Tamper right","The right end of the tamper pair also ends the EOL bracket."],
      ["7 · E",1203,589,"RLED",null,null,"RLED","The illustrated terminal is for remote LED control."],
    ]
  },
  "texecom-24fe7d380381-p7-grade3": {
    title: "Grade 3 · Premier Elite panel",
    left: ["Premier Elite panel",125,177,134,226],
    right: ["Elite sounder",362,176,172,369],
    links: [
      ["A · +12V",211,202,"A · +12V",438,204,"Positive supply","Feeds the sounder from the panel."],
      ["B · Bell",211,226,"B · Bell",438,228,"Sounder trigger","Carries the bell control signal in the Grade 3 example."],
      ["C · Tamp",211,250,"C · Tmp",438,253,"Tamper return","Reports the sounder tamper path to the panel."],
      ["D · 0V",211,274,"D · 0V",438,277,"Supply return","Provides the common supply reference."],
      ["S · Strb",211,298,"S · Strb",438,301,"Strobe control","Carries the separate visual warning command."],
      ["Aux/Flt top",211,323,"Fault upper",438,448,"Fault loop side 1","Runs from the upper auxiliary fault terminal to the upper fault relay contact."],
      ["Aux/Flt low",211,347,"Fault lower",438,473,"Fault loop side 2","Completes the fault relay pair. The relay opens during a test."],
      ["OP",211,373,"T · Test",438,375,"Remote test","The dashed line is the optional remote sounder test input."],
    ]
  },
  "texecom-031d1f7f736b-p13-eol": {
    title: "High security zone",
    left: ["Veritas · Figure 3d",867,1265,330,168],
    links: [
      ["Zone left",885,1387,"10k end",null,null,"10k end","Zone terminal on the series resistor side."],
      ["10k",927,1344,"Series resistance",null,null,"Series resistance","This resistor is in series with the zone circuit."],
      ["22k",1026,1287,"Parallel resistance",null,null,"Parallel resistance","This resistor is across the alarm contact."],
      ["Alarm",1027,1329,"Detector contact",null,null,"Detector contact","The alarm contact is shown with a parallel 22k resistor."],
      ["Lid",1139,1329,"Tamper contact",null,null,"Tamper contact","The lid switch is in series with the alarm network."],
      ["Zone right",1182,1387,"Lid end",null,null,"Lid end","Zone terminal on the tamper switch side."],
    ]
  },
  "texecom-031d1f7f736b-p15-sounder": {
    title: "Figure 6a · Azura / Tempest / Odyssey",
    left: ["Veritas SAB",737,328,68,163],
    right: ["Azura / Tempest / Odyssey",1211,329,116,163],
    links: [
      ["A · Red",785,350,"A · +12V",1231,350,"Positive supply","Carries the permanent 12 V hold-off feed.","#ff565d"],
      ["B · Blue",785,380,"B · Bell −",1231,380,"Sounder trigger","Carries the audible trigger. The manual describes another mode for SCBs.","#3f9fff"],
      ["C · Yellow",785,409,"C · Tamp −",1231,409,"Tamper return","Reports the negative tamper return to the panel.","#ffdf44"],
      ["D · Black",785,439,"D · 0V",1231,439,"Supply return","Provides the permanent 0 V supply connection.","#626976"],
      ["S · Green",785,469,"S · Strb −",1231,469,"Strobe trigger","The switched negative controls the strobe.","#38d988"],
    ]
  },
  "texecom-031d1f7f736b-p11-contacts": {
    title: "Figure 1a · single contact",
    left: ["Veritas zone",590,755,145,69],
    right: ["Single contact",653,457,253,68],
    links: [
      ["Red · zone L",661,784,"Left switch",742,498,"Zone side 1","Runs from the left zone terminal to the first contact screw.","#ff565d"],
      ["Black · Z R",681,784,"Right switch",815,498,"Zone side 2","Completes the magnetic switch pair at the right zone terminal.","#626976"],
    ]
  },
  "texecom-031d1f7f736b-p12-pir": {
    title: "Figure 2a · single powered PIR",
    left: ["Veritas panel",230,1029,178,71],
    right: ["PIR",226,439,206,210],
    links: [
      ["Red · zone L",255,1057,"Alarm left",274,628,"Zone side 1","Links the left zone terminal to the alarm contact.","#ff565d"],
      ["Black · Z R",277,1057,"Alarm right",296,628,"Zone side 2","Returns from the other alarm terminal.","#626976"],
      ["White · AUX+",386,1057,"12V",317,628,"Detector supply","The white core supplies positive power from AUX+.","#f0f4fa"],
      ["Green · AUX−",364,1057,"0V",338,628,"Supply return","The green core returns to AUX−.","#38d988"],
    ]
  },
  "device-doc-the-fire-beam-company-ef8e716e192b-p8-beam-multiple-beams": {
    title: "Onward cable to final beam",
    left: ["Fire Beam BLUE",598,274,418,176],
    right: ["Final beam",596,639,418,197],
    links: [
      ["+V",674,352,"+V",670,738,"Brown · supply","Continues the positive supply to the last beam.","#bc8257"],
      ["−V",714,352,"−V",711,738,"Blue · return","Continues the supply return to the last beam.","#3f9fff"],
      ["Fault NC",848,352,"Fault C",804,738,"Black · zone +","Continues from the normally closed fault contact to the next fault common.","#626976"],
      ["Fire NC",983,352,"Fire C",938,738,"Grey · zone −","Continues from the normally closed fire contact to the next fire common.","#c1c9d6"],
      ["Earth",634,352,"Earth",630,738,"Green · screen","Continues the screen between heads.","#38d988"],
    ]
  },
  "device-doc-the-fire-beam-company-ef8e716e192b-p7-beam-single-head": {
    title: "Single head · panel leads",
    left: ["Fire Beam BLUE",870,795,423,211],
    links: [
      ["+V",943,899,"Brown · supply",null,null,"Brown · supply","Provides power to the head on the positive supply conductor.","#bc8257"],
      ["−V",985,899,"Blue · return",null,null,"Blue · return","Returns the supply separately from the detection zone.","#3f9fff"],
      ["Fault C",1081,899,"Black · zone +",null,null,"Black · zone +","The positive zone conductor arrives at the common of the fault relay.","#626976"],
      ["Fire C",1218,899,"Grey · zone −",null,null,"Grey · zone −","The negative zone conductor reaches the common of the fire relay.","#c1c9d6"],
      ["Earth",902,899,"Green · screen",null,null,"Green · screen","The green line marks the cable screen connection in this drawing.","#38d988"],
    ]
  },
  "device-doc-the-fire-beam-company-9ea9d54e1f2c-p6-beam-multiple-beams": {
    title: "Onward cable to final beam",
    left: ["Fire Beam Xtra",333,1091,152,313],
    right: ["Final beam",311,202,163,308],
    links: [
      ["+V",395,1346,"+V",395,456,"Brown · supply","Continues the positive supply to the last beam.","#bc8257"],
      ["−V",395,1316,"−V",395,426,"Blue · return","Continues the supply return to the last beam.","#3f9fff"],
      ["Fault NC",395,1217,"Fault C",395,357,"Black · zone +","Continues from the normally closed fault contact to the next fault common.","#626976"],
      ["Fire NC",395,1118,"Fire C",395,258,"Grey · zone −","Continues from the normally closed fire contact to the next fire common.","#c1c9d6"],
      ["Earth",395,1376,"Earth",395,486,"Green · screen","Continues the screen between heads.","#38d988"],
    ]
  },
  "device-doc-the-fire-beam-company-9ea9d54e1f2c-p5-beam-single-head": {
    title: "Single head · panel leads",
    left: ["Fire Beam Xtra",787,891,561,270],
    links: [
      ["+V",884,1023,"Brown · supply",null,null,"Brown · supply","Provides power to the head on the positive supply conductor.","#bc8257"],
      ["−V",939,1023,"Blue · return",null,null,"Blue · return","Returns the supply separately from the detection zone.","#3f9fff"],
      ["Fault C",1066,1023,"Black · zone +",null,null,"Black · zone +","The positive zone conductor arrives at the common of the fault relay.","#626976"],
      ["Fire C",1248,1023,"Grey · zone −",null,null,"Grey · zone −","The negative zone conductor reaches the common of the fire relay.","#c1c9d6"],
      ["Earth",830,1023,"Green · screen",null,null,"Green · screen","The green line marks the cable screen connection in this drawing.","#38d988"],
    ]
  },
  "tunstall-31748186a127-p2-plug-connection": {
    title: "Image 2 · identify the sockets",
    left: ["Emfit D-1090",591,1297,250,426],
    links: [
      ["POWER",672,1568,"Supply",null,null,"Supply","The left-hand socket is marked for the control unit supply."],
      ["AUX",717,1568,"Auxiliary",null,null,"Auxiliary","The middle socket carries the AUX marking in Image 2."],
      ["SENSOR",755,1568,"Sensing pad",null,null,"Sensing pad","The right-hand socket is labelled for the sensor."],
    ]
  },
  "tynetec-ceeb9047ffe7-p1-controller": {
    title: "A00380 controller connectors",
    left: ["A00380 controller",181,439,749,1127],
    links: [
      ["CON1",895,700,"Programming",null,null,"Programming","The controller legend marks this as the local programming port."],
      ["CON2",870,981,"BT line",null,null,"BT line","The incoming telephone line lands at this port."],
      ["CON3",889,1046,"Earth",null,null,"Earth","The controller legend identifies the board earth point here."],
      ["CON4",681,796,"Ethernet",null,null,"Ethernet","The optional ZXT122 interface provides the Ethernet connection."],
      ["CON5",871,1252,"DECT",null,null,"DECT","The cordless telephone line leaves the controller at this port."],
      ["CON6",880,1419,"Audio",null,null,"Audio","Carries audio to the termination board."],
    ]
  },
  "tynetec-0bf0ff779621-p1-safelink": {
    title: "Controller to DualCom SafeLink",
    left: ["A00381",1322,470,812,405],
    right: ["W01900 SafeLink",564,467,479,379],
    links: [
      ["12V",2029,719,"+",1007,788,"Supply positive","The lower right bank provides 12 V to the communicator."],
      ["0V",2048,719,"−",988,788,"Supply return","The return shares a node with the common of output 4."],
      ["OP4 NO",1648,638,"3",757,788,"Line fault signal","The normally open side of the controller line fault relay runs to input 3."],
    ]
  },
  "tynetec-ceeb9047ffe7-p3-door-telephone": {
    title: "Optional door entry strobe",
    left: ["ZFT220",2354,629,157,110],
    right: ["ZSL041",2043,529,175,228],
    links: [
      ["10V",2493,699,"+",2121,741,"Strobe supply","The door entry strobe shares the handset 10 V line."],
      ["STROBE",2389,699,"−",2138,741,"Strobe control","The other side runs to the handset strobe terminal."],
    ]
  },
  "tynetec-ceeb9047ffe7-p2-intercom": {
    title: "Normally open ceiling pullcord",
    left: ["Advent XT intercom",1256,567,220,136],
    right: ["S00600",1949,540,294,293],
    links: [
      ["1",1288,601,"24V",2112,611,"Indicator feed","The supply branch runs from the intercom 24 V line."],
      ["8",1407,601,"LED−",2079,611,"Indicator return","The second indicator conductor runs to intercom terminal 8."],
      ["9",1424,601,"NO",2112,762,"Call input","The normally open contact closes when the cord is operated."],
      ["0V",1313,673,"COM",2079,762,"Contact common","Completes the contact pair at the pullcord."],
    ]
  },
  "tynetec-b9c2d63d6565-p1-strobe": {
    title: "Master strobe · two twisted pairs",
    left: ["Advent XT intercom",297,566,385,224],
    right: ["ZSL045 · A00452",1156,335,389,276],
    links: [
      ["19",632,679,"SCLK",1350,577,"Serial clock","The clock travels alongside the data signal."],
      ["18",632,701,"SDATA",1319,577,"Serial data","The data line carries the strobe control information."],
      ["0V",395,750,"0V",1381,577,"Supply return","Provides the common reference for the strobe."],
      ["15",347,744,"10V",1412,577,"Positive supply","Feeds the 10 V supply terminal of the strobe board."],
    ]
  },
  "tynetec-ceeb9047ffe7-p4-remote-intercom": {
    title: "Master to remote · network lines",
    left: ["Master intercom",770,635,182,114],
    right: ["ZXT221 / 226",1686,635,183,114],
    links: [
      ["1",796,665,"1",1713,665,"24 V feed","The remote shares the master 24 V line."],
      ["2",810,665,"2",1727,665,"Supply return","The return continues to the remote zero-volt line."],
      ["3",825,665,"3",1742,665,"TX positive","The positive network data line continues to the remote."],
      ["4",839,665,"4",1756,665,"TX negative","The other member of the data pair continues beside it."],
      ["5",853,665,"5",1770,665,"Speaker line 1","The remote takes the first speaker line from the master branch."],
      ["6",868,665,"6",1785,665,"Speaker line 2","Completes the remote speaker pair."],
      ["17",926,713,"7",1799,665,"Remote link to 7","The drawing takes this line from master 17 to remote 7. It gives no signal name."],
      ["9",911,665,"8",1813,665,"Remote link to 8","The master terminal 9 branch reaches remote 8 in this arrangement."],
    ]
  },
  "tynetec-cccbd788ab8a-p1-controller": {
    title: "A00496 communication ports",
    left: ["Advent XT2 · A00496",332,486,691,984],
    links: [
      ["CON1",571,537,"USB host",null,null,"USB host","The first USB connector acts as host."],
      ["CON2",650,541,"USB device",null,null,"USB device","The second USB connector is the device port."],
      ["CON3",490,551,"Ethernet 1",null,null,"Ethernet 1","The legend pairs this socket with the first Ethernet connection."],
      ["CON4",418,551,"Ethernet 2",null,null,"Ethernet 2","The second Ethernet socket sits beside the first."],
      ["CON5",965,782,"RS232 DECT",null,null,"RS232 DECT","Carries the serial interface for DECT."],
      ["CON6",965,842,"RS232 pager",null,null,"RS232 pager","Provides a separate serial interface for the pager."],
      ["CON7",981,1403,"DECT",null,null,"DECT","The key identifies this as the dedicated DECT connection."],
      ["CON10",981,1024,"PSTN",null,null,"PSTN","Receives the public telephone line connection."],
    ]
  },
  "tynetec-cccbd788ab8a-p4-door-telephone": {
    title: "Optional telephone strobe",
    left: ["ZXT955 · A00538",1959,1208,277,339],
    right: ["ZSL041 / ZSL047",2355,1243,159,215],
    links: [
      ["STROBE+",2059,1426,"+",2428,1439,"Positive strobe line","The handset provides a dedicated positive strobe connection."],
      ["STROBE−",2073,1426,"−",2444,1439,"Negative strobe line","The other conductor returns to the matching strobe terminal."],
    ]
  },
  "tynetec-cccbd788ab8a-p3-auxiliary-devices": {
    title: "Normally open ceiling pullcord",
    left: ["XT2 · A00499",948,976,233,141],
    right: ["S00600",1757,789,310,312],
    links: [
      ["24V",1006,1084,"24V",1932,864,"Indicator feed","The supply feeds the 24 V indicator terminal."],
      ["8",1110,1008,"LED−",1896,864,"Indicator return","Returns the LED line to the intercom."],
      ["9",1128,1008,"NO",1932,1027,"Call input","The normally open switch closes on operation."],
      ["0V",1025,1084,"COM",1896,1027,"Contact return","The switch common returns to the intercom reference."],
    ]
  },
  "tynetec-cccbd788ab8a-p2-intercom": {
    title: "Main network and first audio channel",
    left: ["XT2 system network",624,750,300,71],
    right: ["ZXT920 / 931",1399,556,229,144],
    links: [
      ["24V",642,786,"1",1431,589,"Intercom supply","The 24 V branch supplies the intercom."],
      ["0V",678,786,"2",1449,589,"Supply return","The 0 V branch provides the common reference."],
      ["RS485+",697,786,"3",1468,589,"Data positive","Carries the positive side of the twisted network data pair."],
      ["RS485−",715,786,"4",1486,589,"Data negative","Carries the negative side of the same pair."],
      ["SP1 · CH1",737,786,"5",1504,589,"Speaker line 1","First conductor of the speaker pair."],
      ["SP2 · CH1",755,786,"6",1523,589,"Speaker line 2","Completes the speaker pair."],
      ["MIC1 · CH1",773,786,"7",1541,589,"Microphone","Carries the microphone signal."],
    ]
  },
};
