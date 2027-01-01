// Each key refers to a specific picture in wiring-diagrams.json. Labels describe
// the illustrated segment. Separate examples keep alternative wirings apart.
const circuit = (title, left, right, note, wires) => ({title, left, right, note, wires});
const identify = (...args) => ({...circuit(...args), kind:'identify'});

function loop(device, note, [inP, inN, outP, outN]) {
  return circuit('Incoming and outgoing loop', 'Loop cable ends', device, note, [
    ['Previous +', inP, 'Incoming positive', 'Brings the positive side of the loop from the panel or previous device.'],
    ['Previous −', inN, 'Incoming negative', 'Completes the incoming pair from the same section of loop.'],
    ['Next +', outP, 'Outgoing positive', 'Continues the positive line towards the next device.'],
    ['Next −', outN, 'Outgoing negative', 'Continues the negative line on the outgoing side.']
  ]);
}
const inputPair = id => [
  [id+'+', id+' network +', 'Input '+id+' feed', 'Feeds the parallel branches of the monitored contact network.'],
  [id+'−', id+' network −', 'Input '+id+' return', 'Brings the contact and end-of-line branches back to the same input.']
];
const noNote = 'Normally open example. Each 10 kΩ end-of-line branch sits across a separate branch containing the contact in series with 680 Ω.';
const mcpNote = 'Evolution only. The leaflet excludes Advanced MxPro4 / Mx4000 and rules out mixing positive and negative isolator types.';
function nittanBase(base, model) {
  return [
    circuit(model+' · line and indicator', 'Panel and LED', base, 'Section 10. The remote LED (RIL) terminal is limited to 3 mA. Base-control equipment needs its own current limiting.', [
      ['Line +', '1', 'Loop positive', 'Supplies the positive side of the base and the branch to the indicator.'],
      ['Line −', '6', 'Loop negative', 'Carries the negative side of the line from the control equipment.'],
      ['LED return', '3', 'Remote indication', 'Links the other side of the remote LED to the indicator terminal.']
    ]),
    circuit(model+' · between bases', base, 'STB-4SE-EV', 'Section 10. Follow the two line conductors separately from any auxiliary equipment.', [
      ['1','1','Positive continuation','Continues the positive line to the next base.'],
      ['6','6','Negative continuation','Continues the negative line to the next base.']
    ])
  ];
}

function paxtonLeads(rows) {
  const colours = {Red:'#ff565d',Black:'#626976',Yellow:'#ffdf44',Green:'#38d988',Purple:'#bd8efe',Blue:'#3f9fff',Brown:'#bc8257',Orange:'#ff9d31',Grey:'#c1c9d6'};
  return rows.map(row=>[...row,colours[row[0]]]);
}
function paxtonReader(net) {
  return circuit('Reader cable', 'Reader leads', net ? 'Net2 Plus · reader 1' : 'Switch2', net ? 'INS-30080. The illustrated ports are for 12 V DC readers only. The lock and its fail mode are separate.' : 'APN-1002. The purple and white terminal has no printed function on this drawing. See page 3 for the separate lock options.', paxtonLeads([
    ['Red','12V','Reader supply','Provides power to the reader.'],
    ['Brown','Red LED','Red indication','Controls the red indicator at the reader.'],
    ['Orange','Amber LED','Amber indication','Controls the amber indicator at the reader.'],
    ['Green','Green LED','Green indication','Controls the green indicator at the reader.'],
    ['Yellow',net?'Data/D0':'Data','Reader data','Carries the data signal from the reader.'],
    ['Blue',net?'Clock/D1':'Clock','Reader clock','Carries the second reader signal on the clock terminal.'],
    ['Purple',net?'Media Detect':'White/purple',net?'Media detection':'Unlabelled lead',net?'Carries the reader media detection signal.':'The drawing shows this lead between Clock and 0V.'],
    ['Black','0V','Reader return','Carries the reader supply return.']
  ]));
}

function protecBase(type, model, note) {
  return circuit(model+' · '+type.toLowerCase()+' and remote LED', type+' and indicator', model+' base', note+' The two negative conductors share W. The remote LED is optional.', [
    [type+' IN +','X','Positive in','Brings the positive line into the base.'],
    [type+' OUT +','Y','Positive out','Continues the positive line to the next device.'],
    [type+' IN −','W','Negative in','Brings the incoming negative conductor to W.'],
    [type+' OUT −','W','Negative out','Continues the negative line from the same terminal.'],
    ['Screen','Continuity','Cable screen','The drawing marks a separate screen continuity terminal.'],
    ['LED feed','Y','Optional LED feed','The indicator branches from the outgoing positive.'],
    ['LED return','Z','Optional LED return','The indicator circuit returns to Z.']
  ]);
}
function protecModule(model, sounders) {
  return [
    circuit('Conventional zone and sounders',model,'Local circuits','Protec 3000 or 3000PLUS detection and '+sounders+'. The source gives zone EOL options of 8k2 or 100 µF in series with 22 Ω. Sounder EOL is 10k. See the specifications for call point resistors and switch settings.',[
      ['ZONE +','Zone +','Detection positive','Feeds the conventional call point and detector circuit.'],
      ['ZONE −','Zone −','Detection negative','Completes the monitored detection zone pair.'],
      ['SND +','Sounder +','Sounder positive','Supplies the separate sounder circuit.'],
      ['SND −','Sounder −','Sounder negative','Returns from the sounder circuit with its own end-of-line component.']
    ]),
    circuit('Addressable loop block','Cable pairs',model,'Upper and lower refer to the drawing. First and second count repeated labels from the top of the loop block.',[
      ['Upper +','First +','Upper positive','The positive line of the upper pair reaches the first positive terminal.'],
      ['Upper −','First −','Upper negative','The other line of the upper pair reaches the first negative terminal.'],
      ['Lower +','Second +','Lower positive','The lower pair uses the second positive terminal.'],
      ['Lower −','Second −','Lower negative','The second negative terminal completes the lower pair.']
    ])
  ];
}
function dcPair(positive='+12V', negative='0V') {
  return [
    [positive,'+','Detector supply','Feeds the positive supply terminal of the detector.'],
    [negative,'−','Supply return','Returns the detector supply to the zero-volt reference.']
  ];
}
function kxAM(panel, zone, common, note, triple) {
  return circuit(panel+(triple?' · 3EOL':' · DEOL'),panel,'KX15DTAM',note,[
    ...dcPair(),
    triple?[zone,'Mask EOL','Mask and fault end','The triple path starts at the mask and fault end of the detector circuit.']:[zone,'Alarm EOL','Alarm end','The double path starts on the alarm side.'],
    [common,'Tamper EOL','Zone return','The far end of the tamper pair returns to the panel common.']
  ]);
}
function captureEOL(four) {
  return circuit(four?'Four-terminal zone':'Two-terminal zone',four?'Elite 48 / 640':'Elite 24 / 64-W','Capture G2',four?'PDF page 22, heading on page 21. The diagram uses the two outer zone terminals. See page 20 for EOL selection.':'PDF page 21, heading on page 20. The text below the picture introduces the next model group. See page 20 for EOL selection.',[
    ['0 V','−','Negative supply','The black wire is the supply return in this drawing.','#626976'],
    ['12 V','+','Positive supply','The red wire supplies the detector in this drawing.','#ff565d'],
    [four?'A outer':'Zone 1 left','A','Alarm end','The orange wire reaches terminal A at the alarm end of the EOL circuit.','#ff9d31'],
    [four?'T outer':'Zone 1 right','D','Tamper end','The brown wire returns from terminal D at the tamper end.','#bc8257']
  ]);
}
function veritasSAB(figure,device,labels,note) {
  return circuit('Figure '+figure+' · '+device,'Veritas SAB',device,note+' The wire colours belong to this example. Check the programmed bell trigger mode.',[
    ['A · Red',labels[0],'Positive supply','Carries the permanent 12 V hold-off feed.','#ff565d'],
    ['B · Blue',labels[1],'Sounder trigger','Carries the audible trigger. The manual describes another mode for SCBs.','#3f9fff'],
    ['C · Yellow',labels[2],'Tamper return','Reports the negative tamper return to the panel.','#ffdf44'],
    ['D · Black',labels[3],'Supply return','Provides the permanent 0 V supply connection.','#626976'],
    ['S · Green',labels[4],'Strobe trigger','The switched negative controls the strobe.','#38d988']
  ]);
}

export default {
  'facp-8a4e02b8-8f8d-4061-b018-4e4b1e71b948-p19-morley-zx-loop-wiring-and-isolators': [
    circuit('Loop ends with isolators', 'ZX loop card', 'Device chain', 'Figure 11. The manual limits each section between isolators to 32 sensors or call points. The intermediate devices and isolators are on the page.', [
      ['OUT +','First +','Outgoing positive','Carries power and data to the first device.'],
      ['OUT −','First −','Outgoing negative','Forms the other side of the outgoing power and data pair.'],
      ['RETURN +','Last +','Returning positive','Brings the positive side back from the last device.'],
      ['RETURN −','Last −','Returning negative','Completes the return pair at the panel.']
    ])
  ],
  'facp-8a4e02b8-8f8d-4061-b018-4e4b1e71b948-p22-morley-zx-sounder-wiring-and-relay-ratings': [
    circuit('Two polarised sounder circuits', 'ZX filter PCB', 'First sounders', 'Figure 16. A and B are separate circuits. Each last sounder has a 6k8 end-of-line resistor in this drawing. See the page for polarity and suppression.', [
      ['A +','A first +','A positive','Feeds the positive side of sounder circuit A.'],
      ['A −','A first −','A negative','Returns circuit A to its own negative terminal.'],
      ['B +','B first +','B positive','Feeds the second group of sounders independently.'],
      ['B −','B first −','B negative','Returns circuit B to the filter board.']
    ])
  ],
  'device-doc-nittan-c2305fc3416e-p4-dual-input-relay': [
    loop('EV-2I1O (-EU)', 'Figure 5. The module has a short-circuit isolator. This exercise follows the loop only.', ['Lin+','Lin−','Lout+','Lout−']),
    circuit('Two monitored inputs','EV-2I1O (-EU)','Contact networks',noNote+' The separate normally closed alternative and relay modes are on the source page.',[...inputPair('A'),...inputPair('B')]),
    identify('Relay in normal state','Relay','Contact role','Figure 5 shows normal operation. Failsafe behaviour on loss of loop power differs.',[
      ['N/C','Closed','Normally closed','The drawing shows continuity to COM in the stated normal position.'],
      ['COM','Common','Moving contact','This contact changes over between the other two.'],
      ['N/O','Open','Normally open','The drawing shows no continuity to COM in the stated normal position.']
    ])
  ],
  'device-doc-nittan-60acce3d2e53-p2-mra-voltage-examples': [
    identify('24 V DC example · lead roles', 'EV-240V MRA', 'Figure 2 roles', 'Figure 2 only, MRA code 43-03 onwards and EV-OP PCB issue 9 onwards with compatible support. Use the lead codes, not the display colours. The leaflet requires individual isolation of unused leads. AC examples involve hazardous voltages.', [
      ['ORG Orange','N/O','Normally open','Orange is the normally open relay contact in the DC drawing.', '#ff9d31'],
      ['BLU Blue','COM','Relay common','Blue is the changeover contact connected to the load in this example.', '#3f9fff'],
      ['YEL Yellow','N/C','Normally closed','Yellow marks the alternative contact, unused in the illustrated normally off example.', '#ffdf44'],
      ['RED Red','Control','Control lead','Red runs to the EV-OP or EV-MIO relay common in Figure 2.', '#ff565d'],
      ['WHT White','0 V','DC return','White returns to the DC supply in Figure 2.', '#f0f4fa']
    ])
  ],
  'device-doc-nittan-24b1fd056ba7-p9-ev-dph-base': nittanBase('UB-4-EV','EV-DPH'),
  'device-doc-nittan-2baa1e344172-p6-ev-h-base': nittanBase('UB-6-EV','EV-H'),
  'device-doc-nittan-f912292fc103-p1-hiop-sounder-terminals': [
    loop('EV-HIOP-SB-SCI','Figure 1. The incoming pair is on the right of the photograph. This Evolution base has a negative-line isolator and excludes Advanced Mx4000 / Pro4.', ['IN +','IN −','OUT +','OUT −'])
  ],
  'device-doc-nittan-509751ace6d5-p1-mcp-loop': [
    loop('EV-MCP2-SCI-IP24','Figure 1 shows separate plugs. '+mcpNote, ['IN +','IN −','OUT +','OUT −'])
  ],
  'device-doc-nittan-92f082662910-p1-mcp-loop': [
    loop('EV-MCP2-SCI-IP67','Figure 2 shows a four-way block. '+mcpNote,['IN +','IN −','OUT +','OUT −'])
  ],
  'device-doc-nittan-c65c530f2411-p2-mini-ip2-input': [
    loop('EV-Mini IP2','Figure 3. The four loop terminals are on the left of the module.', ['Lin+','Lin−','Lout+','Lout−']),
    circuit('Input and remote indicator','EV-Mini IP2','Field circuits', 'Figure 3. '+noNote,[
      ...inputPair('A'),
      ['O+','RIL +','Indicator feed','Carries the positive side of the remote indicator output.'],
      ['O−','RIL −','Indicator return','Returns the indicator circuit to the output pair.']
    ])
  ],
  'device-doc-nittan-651d5abec767-p9-ev-ps-base': [
    circuit('DSCI · onward pair','UB-6 DSCI','EV-PSBCN','Top drawing only. The incoming pair at 1 and 6 is separate from the onward pair. See the source for both indicators and the screen.',[
      ['4','Line In +','Positive out','Terminal 4 carries the positive line on to the mounting plate.'],
      ['5','Line In −','Negative out','Terminal 5 carries the outgoing negative line.']
    ]),
    circuit('Non-DSCI · onward pair','UB-4-EV / UB-6','EV-PSBCN','Bottom drawing only. This base shares incoming and outgoing line terminals. See the source for both indicators and the screen.',[
      ['1','Line In +','Shared positive','Terminal 1 carries the positive line on to the mounting plate.'],
      ['6','Line In −','Shared negative','Terminal 6 carries the negative line on to the mounting plate.']
    ])
  ],
  'facp-b4f11834-bd71-4134-8d67-cb9c6d11f4df-p50-notifier-id2000-sounder-and-relay-check-connections': [
    identify('SK8 fault relay states','ID2000 SK8','When linked','Section 8.4.7. The markings refer to the de-energised relay. The separate sounder check above uses a meter.',[
      ['C','Common','Moving contact','The common changes over as the relay energises or releases.'],
      ['NC','Fault','De-energised path','In the fault illustration C touches NC.'],
      ['NO','Quiescent','Energised path','In the quiescent illustration the panel holds the relay energised and C touches NO.']
    ]),
    identify('Sounder check illustration','Meter leads','Diagram side','Section 8.4.6 shows a reverse-polarity resistance check before connection. The 4k7 end-of-line resistor is shown at the far end. This exercise identifies the illustration only.', [
      ['Meter +','Circuit −','Positive probe','The drawing places the positive meter lead on the negative conductor.'],
      ['Meter −','Circuit +','Negative probe','The negative meter lead is on the positive conductor in this illustration.']
    ])
  ],
  'facp-b4f11834-bd71-4134-8d67-cb9c6d11f4df-p48-notifier-id2000-typical-detector-loop-connections': [
    circuit('Typical analogue loop ends','ID2000','Loop devices','Section 8.4.2. The procedure requires the loop disconnected. Device terminations and test conditions depend on the base. Note 2 gives ID2000 limits of 25 devices between isolators or 20 with FET isolators.',[
      ['Start +','Base IN +','First positive','The start pair reaches the B501 or B501 AP base first.'],
      ['Start −','Base IN −','First negative','The negative line follows the lower path at the first base.'],
      ['Finish +','Module OUT +','Last positive','The positive line returns from the output module at the end of the drawing.'],
      ['Finish −','Module OUT −','Last negative','The negative line returns beside it from the output module.']
    ])
  ],
  'nvt-8589e51457ae-p2-grounding': [
    circuit('Camera to monitor · signal path','Sending end','Receiving end','Recommended Grounding illustration. Each line represents a cable or pair. This is analogue video over UTP. Refer to the page for model-specific power and grounding.',[
      ['Camera BNC','TX video','Camera video','Carries composite video into the NVT transmitter.'],
      ['TX pair','RX pair','Video pair','Transports one analogue video channel over a twisted pair.'],
      ['RX video','Monitor','Display signal','Carries the receiver output to the monitor.'],
      ['PTZ control','PTZ camera','Optional control','The camera control pair is shown separately with data protectors.']
    ])
  ],
  'orisec-01d0e0ac004c-p25-sounders': [
    circuit('One sounder · conventional', 'CP-25 / 50 / 100', 'Orisec sounder', 'Top left example only, with JP5 fitted. The Grade 3 and multiple-unit drawings have different links and fault paths.', [
      ['A · 12V','A · 12V','Hold-off supply','Provides the positive 12 V supply to the external unit.'],
      ['B · 0V','B · 0V','Supply return','Provides the common 0 V supply connection.'],
      ['C · TR','C · TR','Tamper return','Brings the sounder tamper signal back to the panel.'],
      ['D · BELL','D · BELL','Bell trigger','Switches to 0 V when the panel calls for the bell.'],
      ['E · STB','E · STB','Strobe trigger','Switches to 0 V for the visual warning.'],
      ['O/P1','ENG','Optional ENG line','The dotted line links a panel output to the engineer input.']
    ]),
    circuit('Two sounders · onward links', 'First sounder', 'Second sounder', 'Conventional pair, top right only. The drawing has JP5 removed on the first unit and fitted on the second. Grade 3 differs.', [
      ['A · 12V','A · 12V','Shared positive','Carries the hold-off supply to the second unit.'],
      ['B · 0V','B · 0V','Shared return','Continues the common supply return.'],
      ['TMP FED','C · TR','Tamper chain','Links the two tamper paths in series. The first unit returns to the panel.'],
      ['D · BELL','D · BELL','Second bell','Shares the audible trigger between the units.'],
      ['E · STB','E · STB','Second strobe','Shares the visual trigger between the units.']
    ])
  ],
  'orisec-01d0e0ac004c-p18-network': [
    circuit('First zone expander', 'CP-25 / 50 / 100', '(P)ZX-10 IN', 'Top 500 m example. The separate supply drawing breaks the previous positive feed. Use the network termination conditions for the system.', [
      ['12V','12V','Expander supply','Feeds the first expander from the panel in this standard cable example.'],
      ['0V','0V','Common reference','Carries the shared zero-volt line.'],
      ['C','Ci','Network C','Carries C to the input marked Ci. Co is the onward connection.'],
      ['D','Di','Network D','Carries D to the input marked Di. Do continues to the next device.']
    ]),
    circuit('RJ-45 to network block', 'RJ-OUT lead', 'Network IN', 'Bottom example for this panel family. Pin numbers refer to the illustrated network lead. The pale colours represent striped cores.', [
      ['4 Blue','12V','Positive feed','Pin 4 carries the supply on the blue core.','#3f9fff'],
      ['8 Brown','0V','Supply return','Pin 8 returns on the brown core.','#bc8257'],
      ['5 White/Blue','Ci','C input','The white and blue core carries the network C line.','#aed6ff'],
      ['7 White/Brn','Di','D input','The white and brown core carries the network D line.','#efdac7']
    ])
  ],
  'orisec-01d0e0ac004c-p23-zone-eol': [
    circuit('Double EOL · one detector','CP-25 / 50 / 100','Detector circuit','Bottom right, Zx example. The drawing has 4k7 across alarm and 2k2 in series after tamper. Wiring mode and programmed values must correspond. The page gives a maximum of three devices per double EOL input.',[
      ['Zx','Alarm side','Zone input','The line reaches the start of the parallel alarm contact and 4k7 branch.'],
      ['C','EOL side','Zone common','Returns from the far side of the 2k2 end-of-line resistor.']
    ]),
    identify('Compare two-detector zones','Drawing','Contact path','CP-25, CP-50 and CP-100. Compare the Zy examples with the programmed zone modes.',[
      ['NC','Series','Normally closed','The drawing places both closed alarm contacts in series.'],
      ['NO','Parallel','Normally open','Either open contact can close the path to the common.'],
      ['Single EOL','3k3','Single end of line','A single 3k3 resistor follows the two closed contacts.'],
      ['Double EOL','4k7 and 2k2','Double end of line','Each alarm has its own parallel resistor. One end-of-line resistor follows the tamper chain.']
    ])
  ],
  'orisec-01d0e0ac004c-p24-teol-outputs': [
    circuit('Triple EOL · one detector','CP-25 / 50 / 100','Detector circuit','One detector per zone. This example shows 2k2 across fault, 4k7 across alarm and a 2k2 end-of-line resistor. The page allows other programmed values.',[
      ['Zx','Fault side','Zone input','The monitored line begins at the fault contact and its parallel resistor.'],
      ['C','Tamper side','Zone common','The common returns directly from the tamper contact in this drawing.']
    ]),
    circuit('LED output','Panel','LED circuit','Top right example. The relay, buzzer and speaker examples have separate arrangements.', [
      ['OP','Cathode','Switched output','The output controls the cathode side of the LED.'],
      ['12V','1k → anode','Limited feed','The supply reaches the anode through the 1k series resistor.']
    ]),
    circuit('Relay driver','Panel','12 V relay','Middle right example, coil connections only.',[
      ['OP','Coil −','Relay control','The panel output switches the negative side of the relay coil.'],
      ['12V','Coil +','Coil supply','Provides the positive feed to the 12 V relay.']
    ])
  ],
  'paxton-0ff722d66548-p3-io': [
    circuit('Power and Ethernet','Supply and LAN','Net2 I/O','Connection diagram. The battery belongs to the power supply. Confirm the product variant and ratings on pages 4 and 5 before considering any relay load.',[
      ['DC +','12–24 V','Positive supply','Feeds the board from the positive side of the illustrated DC supply.'],
      ['DC −','0 V','Supply return','Returns to the same supply.'],
      ['LAN cable','10/100','Network connection','The Ethernet lead links the board to the network.']
    ]),
    circuit('Four contact inputs','Net2 I/O','Field switches','Each route represents a complete two-core switch circuit. The four relays on the left of the source are separate outputs.',[1,2,3,4].map(n=>['Input '+n,'Switch '+n,'Contact '+n,'The two terminals of input '+n+' monitor the illustrated normally open switch.'])),
    identify('Relay 1 contact roles','Output 1','Relay symbol','The same symbol repeats for outputs 2 to 4. Ratings depend on the variant.',[
      ['COM','Common','Moving contact','The relay changes which contact joins the common.'],
      ['N.O.','Open','Normally open','The relay symbol shows a gap between this contact and COM.'],
      ['N.C.','Closed','Normally closed','This contact touches COM in the illustrated position.']
    ])
  ],
  'paxton-191cfc4e7f90-p1-controller': [
    paxtonReader(true),
    circuit('Illuminated exit button','Exit button','Net2 Plus inputs','INS-30080. Push-to-make button as drawn. Door contact and lock wiring are separate.',paxtonLeads([
      ['Red','12V','Button supply','Provides power for the illustrated button.'],
      ['Green','Green LED','Indicator control','Links the button indicator to the green LED terminal.'],
      ['Grey','Exit','Exit signal','The contact closes when the button is pressed.'],
      ['Black','0V','Button common','Provides the common return for the button.']
    ]))
  ],
  'paxton-191cfc4e7f90-p4-network': [
    circuit('TCP/IP and RS485 chain','Sending end','Receiving end','Whole leads, numbered left to right. The manual shows 120 Ω across each data pair at both line ends only, continuous data screens and spare cores, and reader screens at black 0 V.', [
      ['Server','LAN/WAN','Server link','Connects the Net2 server to the network.'],
      ['Network','ACU 1 LAN','TCP/IP link','Carries network data to the first illustrated control unit.'],
      ['ACU 1 bus','ACU 2 bus','First RS485 span','Continues the data line to the middle controller.'],
      ['ACU 2 bus','ACU 3 bus','Second RS485 span','Continues the same daisy chain to its far end.']
    ])
  ],
  'paxton-27e5d85e1edc-p2-connections': [
    paxtonReader(false),
    circuit('Door and exit inputs','Switch2','Door devices','Reader-side input block. The returns share 0 V. Lock relay selection is separate and depends on fail-open or fail-closed operation on page 3.',[
      ['Door symbol','Contact','Door position','The door switch reports the door position.'],
      ['EXIT','Button','Exit request','The exit button operates this separate input.'],
      ['0V','Contact COM','Contact return','Returns the door contact to the common reference.'],
      ['0V','Button COM','Button return','Returns the button to the same common reference.']
    ])
  ],
  'paxton-34d2fed7ef37-p3-wiring': [
    identify('Compact K Series lead functions','Keypad leads','Assigned role','Standard standalone keypad illustration. Match the named leads. The K75 screw block below has its own printed order.',paxtonLeads([
      ['Red','+12 V DC','Keypad supply','Feeds the standalone keypad.'],
      ['Black','0 V','Supply return','Returns the keypad supply.'],
      ['Yellow','Lock 12 V','Lock feed','Carries the lock positive connection.'],
      ['Green','Lock 0 V','Lock return','Forms the other side of the lock circuit.'],
      ['Purple','Exit input','Exit request','Carries the button signal to the keypad.'],
      ['Blue','Exit 0 V','Exit common','Provides the return for the exit input.'],
      ['Brown','Bell 12 V','Bell feed','Carries the positive side of the bell circuit.'],
      ['Orange','Bell 0 V','Bell return','Forms the return for the bell.']
    ]))
  ],
  'protec-502abea1875d-p2-protec-common-base': [
    protecBase('Zone','3000PLUS','The left-hand conventional drawing includes a diode.'),
    protecBase('Loop','6000PLUS','The right-hand addressable drawing omits the zone-base diode.')
  ],
  'protec-ce38ec46cb37-p2-damper-module': [
    identify('Damper module signal groups','6000/DCM','Function','Signal identification only. The actuator and supply options differ. A 24 V DC input only supports the 24 V actuator. Refer to RDM0028 and the full diagram.',[
      ['Loop IN/OUT','Panel link','Control loop','Carries the loop connection to and from the control module.'],
      ['Feedback','Position','Actuator feedback','The actuator feedback pair reports position in the modulated example.'],
      ['Control','Demand','Actuator control','The control pair carries the requested position in that example.'],
      ['Closed limit','Shut proof','Closed switch','The monitored switch reports the closed travel limit.'],
      ['Open limit','Open proof','Open switch','The second monitored switch reports the open travel limit.'],
      ['Fault input','PSU fault','Supply monitoring','The external 24 V supply section includes a dedicated fault input.']
    ])
  ],
  'protec-3d5612b83a2a-p2-lcm-loop-zone': protecModule('6000/LCM','Protec 3000 or 3000PLUS low-current electronic sounders'),
  'protec-19c2f3a94324-p2-lpza-loop-zone': protecModule('6000/LPZA','Protec 3000 series sounders'),
  'pyronix-12dc1a0275b5-p2-eol': [
    circuit('Figure 10A · separate contacts','PCX / EURO','KX15DT','Normally closed example. First and second terminals are counted left to right in the figure. Figures 10B to 10E have different EOL conditions.',[
      ...dcPair(),
      ['A first','ALM left','Alarm side 1','Runs to the alarm terminal beside the supply.'],
      ['A second','ALM right','Alarm side 2','Returns from the other side of the alarm contact.'],
      ['T first','Tamper left','Tamper side 1','Runs to the first terminal of the separate tamper pair.'],
      ['T second','Tamper right','Tamper side 2','Completes the tamper loop on the right-hand terminal.']
    ]),
    ...['PCX','EURO'].map((panel,i)=>circuit('Figure 10'+(i?'C':'B')+' · '+panel+' double EOL',panel,'KX15DT','This example shows '+(i?'4k7 alarm and 2k2 tamper.':'1k alarm and 1k tamper.')+' Confirm settings against the specific control panel instructions.',[
      ...dcPair(),['A first','ALM left','Zone side','Begins the supervised circuit at the alarm side.'],['T second','Tamper right','Return side','Returns from the far side of the tamper circuit.']
    ]))
  ],
  'pyronix-05952749c9ff-p3-eol-options': [
    kxAM('EURO 162/280','Z1','COM','Section D, first drawing. Use the illustrated mask/alarm link and switch 3 condition. The hard-wired resistor drawings are separate.',true),
    kxAM('EURO 162/280','Z1','COM','Section D, second drawing. The selectors show 1k alarm and 1k tamper. See the source for the mask/alarm link and switch 3.',false)
  ],
  'pyronix-05952749c9ff-p4-panel-examples': [
    circuit('Grade 3 · one input','Pyronix example','KX15DTAM','Top left. The mask/fault EOL header is on. The selectors show 6k8 mask/fault, 1k alarm and 1k tamper. Other panel columns differ.',[
      ...dcPair('+AUX','−AUX'),
      ['Z1','Mask EOL','Shared input','The zone begins at the mask and fault end of the combined circuit.'],
      ['COM','Tamper EOL','Zone return','The combined path ends at the tamper terminal.']
    ]),
    circuit('Conventional · two inputs','Pyronix example','KX15DTAM','Bottom left. This version separates anti-mask. See the page for the hard-wired 1k, selector positions and open header.',[
      ...dcPair('+AUX','−AUX'),
      ['Z1','1k → Mask','Mask input','The hard-wired series resistor belongs to the separate mask circuit.'],
      ['COM','Mask return','Mask common','Returns the mask circuit to the common terminal.'],
      ['COM','Alarm EOL','Detection common','The same common connects to the alarm side of the second circuit.'],
      ['Z2','Tamper EOL','Detection input','The second input monitors the detector and tamper path.']
    ])
  ],
  'pyronix-05952749c9ff-p1-quick-wiring': [
    kxAM('EURO 46','A first','T COM','Left 3EOL example in section A. Switch 3, the mask/alarm link and the three selectors are part of this example. Refer to the source for AM adjustment.',true),
    kxAM('EURO 46','A first','T COM','Left DEOL example in section A, 1k alarm and 1k tamper. The AM-adjust-off drawings on the right have separate conditions.',false),
    circuit('Normally closed · EURO 46','EURO 46','KX15DTAM','Left-hand N/C drawing in section A. Count each pair left to right. Follow the illustrated switch and link conditions.',[
      ...dcPair(),
      ['A first','Alarm left','Alarm path','The first alarm wire runs to the terminal beside LED.'],
      ['A second','Alarm right','Alarm return','Completes the alarm contact pair.'],
      ['T first','Tamper left','Tamper path','Begins the separate enclosure monitoring pair.'],
      ['T COM','Tamper right','Tamper return','The rightmost terminal returns to the panel common.']
    ])
  ],
  'risco-00a6655953a1-p2-eol-terminals': [
    circuit('BWare double EOL','Panel connections','BWare Grade 2','Figures 4 and 6. Left and right follow the figure. J1 and J2 depend on the configured panel. Check the English text on page 1 for the LED input.', [
      ...dcPair(),
      ['DEOL left','Alarm left','Supervised input','The first side reaches the alarm contact and its parallel resistor.'],
      ['DEOL right','Tamper right','Supervised return','The other side reaches the far tamper contact.']
    ])
  ],
  'risco-e8aee4e7a650-p2-eol-terminals': [
    ...['TEOL','DEOL'].map(mode=>circuit('iWISE · '+mode,'Panel connections','iWISE DT AM','Figures 3 and 5. Left and right follow the illustration. J1, J2 and J3 select the monitoring options. See page 1 for LED and SET polarity.',[
      ...dcPair(),
      [mode+' left','Alarm left','Alarm end','Both options start on the first alarm terminal.'],
      mode==='TEOL'?['TEOL right','Fault/AM R','Third contact','The triple circuit extends to the right-hand fault and anti-mask terminal.']:['DEOL right','Tamper right','Tamper end','The double circuit ends at the tamper pair before the fault and anti-mask section.']
    ]))
  ],
  'texecom-778b363ae34b-p21-elite24-64w': [captureEOL(false)],
  'texecom-778b363ae34b-p22-elite48-640': [captureEOL(true)],
  'texecom-778b363ae34b-p20-eol-selector': [
    identify('Capture selector legend','Printed option','Tamper / alarm','PDF page 20. Read the tamper value first. The 24 / 64-W wiring drawing starts on the following page. Match the panel and configuration.',[
      ['O/C · O/C','Open / open','Open circuit','The top position is marked open circuit for both.'],
      ['1k / 1k','1k both','Equal 1k','Both selections read 1 kΩ.'],
      ['2k2 / 4k7','Texecom','Named preset','The diagram identifies this pair as the Texecom setting.'],
      ['4k7 / 6k8','6k8 alarm','Higher alarm value','The tamper value is 4k7 and the alarm value is 6k8.'],
      ['3k3 / 3k3','3k3 both','Equal 3k3','Both selections read 3.3 kΩ.'],
      ['5k6 / 5k6','5k6 both','Equal 5k6','Both selections read 5.6 kΩ.']
    ])
  ],
  'texecom-778b363ae34b-p19-terminal-layout': [
    identify('Capture G2 terminal strip','Terminal','Printed role','PDF page 19. The EOL bracket spans A to D. Use the page for the exact panel group before tracing a zone.',[
      ['1 · −','0 V','Supply return','The first screw is the negative supply terminal.'],
      ['2 · +','12 V','Supply feed','The second screw is the positive supply terminal.'],
      ['3 · A','Alarm left','Alarm contact A','The left end of the alarm pair also begins the EOL bracket.'],
      ['4 · B','Alarm right','Alarm contact B','The right side completes the alarm pair.'],
      ['5 · C','Tamper left','Tamper contact C','The left side starts the tamper pair.'],
      ['6 · D','Tamper right','Tamper contact D','The right end of the tamper pair also ends the EOL bracket.'],
      ['7 · E','RLED','Remote LED','The illustrated terminal is for remote LED control.']
    ])
  ],
  'texecom-24fe7d380381-p7-grade3': [
    circuit('Grade 3 · Premier Elite panel','Premier Elite','Elite sounder','Left drawing only. The Grade 3 note specifies a bell pull-high and a 1 kΩ condition for some third-party or relay outputs. The test line is optional.',[
      ['A · +12V','A · +12V','Positive supply','Feeds the sounder from the panel.'],
      ['B · Bell','B · Bell','Sounder trigger','Carries the bell control signal. See the pull-high condition.'],
      ['C · Tamp','C · Tmp','Tamper return','Reports the sounder tamper path to the panel.'],
      ['D · 0V','D · 0V','Supply return','Provides the common supply reference.'],
      ['S · Strb','S · Strb','Strobe control','Carries the separate visual warning command.'],
      ['Aux/Flt top','Fault upper','Fault loop side 1','Runs from the upper auxiliary fault terminal to the upper fault relay contact.'],
      ['Aux/Flt low','Fault lower','Fault loop side 2','Completes the fault relay pair. The relay opens during a test.'],
      ['OP','T · Test','Remote test','The dashed line is the optional remote sounder test input.']
    ])
  ],
  'texecom-031d1f7f736b-p13-eol': [
    circuit('Figure 3d · high security','Veritas zone','Single detector','One detector on this zone. Both options 3.2 and 3.3 are on in this figure. The 22k resistor spans alarm, with the lid switch in series.',[
      ['Zone left','10k side','Series resistor','The left lead reaches the fixed 10k resistor before the alarm branch.'],
      ['Zone right','Lid side','Lid return','The right lead completes the circuit through the lid tamper contact.']
    ]),
    identify('Compare the four zone modes','Figure 3','Resistor path','Examples apply to the R8 Plus and Excel drawing. The table above each circuit gives the matching 3.2 and 3.3 settings.',[
      ['3a · NC','None','Separate loops','Alarm and lid contacts each have their own pair.'],
      ['3b · US','10k','Series only','The single 10k resistor is in series with the alarm contact.'],
      ['3c · Europe','33k','Parallel only','The 33k resistor spans the alarm contact, with a separate series lid contact.'],
      ['3d · High','10k + 22k','Combined network','One resistor is in series and the other is across the alarm contact.']
    ])
  ],
  'texecom-031d1f7f736b-p15-sounder': [
    veritasSAB('6a','Azura / Tempest / Odyssey',['A · +12V','B · Bell −','C · Tamp −','D · 0V','S · Strb −'],'Azura 360, Tempest and Odyssey series in this edition.'),
    veritasSAB('6b','MAS Modular 3',['A','B','C','D','S'],'MAS Modular 3 only.'),
    veritasSAB('6c','Citadel Defender',['Hold off +','Siren −','Rtn signal −','Hold off −','Strobe −'],'The separate local COM to −Ve link is shown on the source.')
  ],
  'texecom-031d1f7f736b-p11-contacts': [
    circuit('Figure 1a · single contact','Veritas cable','Contact as drawn','The red and black wires form the zone pair. Yellow and blue meet at the same spare terminal and their panel ends are shown separately. See Figure 4 for the wider circuit.',[
      ['Red · zone L','Left switch','Zone side 1','Runs from the left zone terminal to the first contact screw.','#ff565d'],
      ['Black · Z R','Right switch','Zone side 2','Completes the magnetic switch pair at the right zone terminal.','#626976'],
      ['Yellow','Right spare','Auxiliary pair out','Runs to the shared spare screw at the right of the block.','#ffdf44'],
      ['Blue','Right spare','Auxiliary pair back','Meets the yellow wire at that same screw.','#3f9fff']
    ])
  ],
  'texecom-031d1f7f736b-p12-pir': [
    circuit('Figure 2a · single powered PIR','Veritas cable','PIR','Suggested colours in this example only. The panel ends of the tamper pair continue separately. See Figure 4 for their full circuit.',[
      ['Red · zone L','Alarm left','Zone side 1','Links the left zone terminal to the alarm contact.','#ff565d'],
      ['Black · Z R','Alarm right','Zone side 2','Returns from the other alarm terminal.','#626976'],
      ['White · AUX+','12V','Detector supply','The white core supplies positive power from AUX+.','#f0f4fa'],
      ['Green · AUX−','0V','Supply return','The green core returns to AUX−.','#38d988'],
      ['Blue','Tamp left','Tamper side 1','The blue core runs to the first tamper terminal.','#3f9fff'],
      ['Yellow','Tamp right','Tamper side 2','The yellow core completes the lid switch pair.','#ffdf44']
    ]),
    identify('Figure 2b · multiple detectors','Circuit','Arrangement','Compare the powered detector diagram with the note beneath it.',[
      ['AUX','Parallel','Power supply','Each detector has its own connection across the same supply.'],
      ['NC alarm','Series','Normally closed','The alarm path passes through the closed contacts in sequence.'],
      ['NO alarm','Parallel NO','Normally open','The page describes normally open alarm contacts as parallel branches.']
    ])
  ],
  'device-doc-the-fire-beam-company-ef8e716e192b-p8-beam-multiple-beams': fireBeam('BLUE',true),
  'device-doc-the-fire-beam-company-ef8e716e192b-p7-beam-single-head': fireBeam('BLUE',false),
  'device-doc-the-fire-beam-company-9ea9d54e1f2c-p6-beam-multiple-beams': fireBeam('Xtra',true),
  'device-doc-the-fire-beam-company-9ea9d54e1f2c-p5-beam-single-head': fireBeam('Xtra',false),
  'tunstall-31748186a127-p2-plug-connection': [
    identify('Image 2 · identify the sockets','Emfit D-1090','Label role','Photograph only. The guide pairs this control unit with the Tunstall 67005/65 radio module. It gives no pinout and excludes a direct mains connection.',[
      ['POWER','Supply','Control unit power','The left-hand socket is marked for the control unit supply.'],
      ['AUX','Auxiliary','Accessory socket','The middle socket carries the AUX marking in Image 2.'],
      ['SENSOR','Sensing pad','Sensor socket','The right-hand socket is labelled for the sensor.']
    ])
  ],
  'tynetec-ceeb9047ffe7-p1-controller': [
    identify('A00380 controller connectors','Advent XT','Board function','ZXT100 sheet 1. The termination board is A00381. These identifiers belong to the A00380 controller, including the optional Ethernet kit.',[
      ['CON1','Programming','Local programming','The controller legend marks this as the local programming port.'],
      ['CON2','BT line','Telephone input','The incoming telephone line lands at this port.'],
      ['CON3','Earth','Earth connection','The controller legend identifies the board earth point here.'],
      ['CON4','Ethernet','Network port','The optional ZXT122 interface provides the Ethernet connection.'],
      ['CON5','DECT','DECT line out','The cordless telephone line leaves the controller at this port.'],
      ['CON6','Audio','Audio link','Carries audio to the termination board.']
    ]),
    identify('A00380 power connectors','Advent XT','Board function','ZXT100 sheet 1. Identify connector roles from the bottom left key only.',[
      ['JP10','27 V input','Supply input','Receives the output from the switched-mode supply.'],
      ['JP11','24 V battery','Battery connection','The legend identifies this connector for the standby battery.'],
      ['JP12','Power out','Termination feed','Supplies power to the termination board.']
    ])
  ],
  'tynetec-0bf0ff779621-p1-safelink': [
    circuit('Controller to DualCom SafeLink','A00381','W01900 SafeLink','WD0296 revision B changed the 0 V and 12 V connections. The source shows OP4 COM sharing 0 V and a 4k7, 0.25 W resistor between 3 and +. PSTN wiring is separate.',[
      ['12V','+','Supply positive','The lower right bank provides 12 V to the communicator.'],
      ['0V','−','Supply return','The return shares a node with the common of output 4.'],
      ['OP4 NO','3','Line fault signal','The normally open side of the controller line fault relay runs to input 3.']
    ])
  ],
  'tynetec-ceeb9047ffe7-p3-door-telephone': [
    circuit('Master telephone · control and power','XT intercom','ZFT220','ZXT100 sheet 3. Single handset with LK3 at A and LK1 / LK2 set for SDATA / SCLK. See the source for the separate C1 and C2 pair, door release protection and earthing.',[
      ['18','SDATA','Serial data','Carries data to the telephone in the paired data and clock link.'],
      ['19','SCLK','Serial clock','Provides the companion clock line.'],
      ['15','10V','Handset supply','Feeds the 10 V terminal of the handset.'],
      ['0V','0V','Supply return','Completes the handset supply pair.']
    ]),
    circuit('Optional door entry strobe','ZFT220','ZSL041','The sheet limits the installation to two strobes per flat. The adjacent ZSL045 warden call strobe uses a different interface.',[
      ['10V','+','Strobe supply','The door entry strobe shares the handset 10 V line.'],
      ['STROBE','−','Strobe control','The other side runs to the handset strobe terminal.']
    ])
  ],
  'tynetec-ceeb9047ffe7-p2-intercom': [
    circuit('Normally open ceiling pullcord','XT intercom','S00600','ZXT100 sheet 2. Two pairs, up to five pullcords with LED and a 4k7 end-of-line resistor at the last. See WD0285 for normally closed operation.',[
      ['1','24V','Indicator feed','The supply branch runs from the intercom 24 V line.'],
      ['8','LED−','Indicator return','The second indicator conductor runs to intercom terminal 8.'],
      ['9','NO','Call input','The normally open contact closes when the cord is operated.'],
      ['0V','COM','Contact common','Completes the supervised contact pair at the pullcord.']
    ]),
    circuit('Intercom network','XT system network','XT intercom','ZXT100 sheet 2. Keep twisted pairs throughout. The source limits this network to 225 devices and 1,200 m. Optional PA and auxiliary lines have separate conditions.',networkRows(false)),
    ...amplifier('A00381','ZXT155','The RS485 pair is required only with V2.0 firmware and A00415 issue E onwards.')
  ],
  'tynetec-b9c2d63d6565-p1-strobe': [
    circuit('Master strobe · two twisted pairs','Advent XT intercom','ZSL045 · A00452','ZSL045 drawing. One strobe per intercom. Data and clock form one pair, power and return the other.',[
      ['19','SCLK','Serial clock','The clock travels alongside the data signal.'],
      ['18','SDATA','Serial data','The data line carries the strobe control information.'],
      ['0V','0V','Supply return','Provides the common reference for the strobe.'],
      ['15','10V','Positive supply','Feeds the 10 V supply terminal of the strobe board.']
    ])
  ],
  'tynetec-ceeb9047ffe7-p4-remote-intercom': [
    circuit('Master to remote · network lines','Master intercom','ZXT221 / 226','ZXT100 sheet 4. Selected lines from the six-pair cable. The remote matches the master address with switch 5 on. Auxiliary inputs remain at the master. PA requires a ZXT155 per leg and a maximum of 80 intercoms per leg.',[
      ['1','1','24 V feed','The remote shares the master 24 V line.'],
      ['2','2','Supply return','The return continues to the remote zero-volt line.'],
      ['3','3','TX positive','The positive network data line continues to the remote.'],
      ['4','4','TX negative','The other member of the data pair continues beside it.'],
      ['5','5','Speaker line 1','The remote takes the first speaker line from the master branch.'],
      ['6','6','Speaker line 2','Completes the remote speaker pair.'],
      ['17','7','Remote link to 7','The drawing takes this line from master 17 to remote 7. It gives no signal name.'],
      ['9','8','Remote link to 8','The master terminal 9 branch reaches remote 8 in this arrangement.']
    ])
  ],
  'tynetec-cccbd788ab8a-p1-controller': [
    identify('A00496 communication ports','Advent XT2','Port role','ZXT900 sheet 1. These labels apply to A00496. The adjacent A00536 audio expander has its own connector numbering.',[
      ['CON1','USB host','Host port','The first USB connector acts as host.'],
      ['CON2','USB device','Device port','The second USB connector is the device port.'],
      ['CON3','Ethernet 1','First LAN port','The legend pairs this socket with the first Ethernet connection.'],
      ['CON4','Ethernet 2','Second LAN port','The second Ethernet socket sits beside the first.'],
      ['CON5','RS232 DECT','DECT serial','Carries the serial interface for DECT.'],
      ['CON6','RS232 pager','Pager serial','Provides a separate serial interface for the pager.'],
      ['CON7','DECT','DECT port','The key identifies this as the dedicated DECT connection.'],
      ['CON10','PSTN','Telephone line','Receives the public telephone line connection.']
    ]),
    identify('A00496 power connectors','Advent XT2','Port role','ZXT900 sheet 1. Board labels only. The mains supply is outside this exercise.',[
      ['CON11','Power in','Incoming power','Receives the power feed to the controller.'],
      ['CON12','Battery','Standby supply','The connector legend assigns this port to the battery.'],
      ['CON13','Power out','Outgoing power','The drawing marks the outgoing supply here.']
    ])
  ],
  'tynetec-cccbd788ab8a-p4-door-telephone': [
    circuit('Four pairs to the master handset','ZXT920 · A00499','ZXT955 · A00538','ZXT900 sheet 4. The diagram shows option 3 on, LK1 A for master and B for the optional second handset. The door release diode and fascia and backbox earthing are separate on this page.',[
      ['21','C1-CH1','Channel 1 · C1','First conductor of the channel 1 pair.'],
      ['22','C2-CH1','Channel 1 · C2','Completes the first channel pair.'],
      ['23','C1-CH2','Channel 2 · C1','First conductor of the channel 2 pair.'],
      ['24','C2-CH2','Channel 2 · C2','Completes the second channel pair.'],
      ['18','RS485+','Handset data +','Sheet 4 traces the handset positive data line back to 18.'],
      ['19','RS485−','Handset data −','Sheet 4 traces the handset negative data line back to 19.'],
      ['24V','24V','Handset supply','Feeds the handset from the intercom supply.'],
      ['0V','0V','Supply return','Completes the supply pair.']
    ]),
    circuit('Optional telephone strobe','ZXT955','ZSL041 / ZSL047','Sheet 4 allows a maximum of two door entry strobes per telephone. This is the separate handset connection.',[
      ['STROBE+','+','Positive strobe line','The handset provides a dedicated positive strobe connection.'],
      ['STROBE−','−','Negative strobe line','The other conductor returns to the matching strobe terminal.']
    ])
  ],
  'tynetec-cccbd788ab8a-p3-auxiliary-devices': [
    circuit('PIR and auxiliary supply','XT2 intercom','PIR','ZXT900 sheet 3, ZXT920 / 931. Option 4 is on. The drawing uses the A00557 output for detector power and an NC loop for further detectors.',[
      ['A00557 12V','12V','Detector supply','The adapter supplies 12 V on its output side.'],
      ['A00557 0V','0V','Detector return','Returns to the adapter output reference.'],
      ['20','NC','Normally closed input','Terminal 20 monitors the normally closed contact.'],
      ['0V','COM','Contact return','The detector contact common runs to the intercom zero-volt rail.']
    ]),
    circuit('Normally open ceiling pullcord','XT2 intercom','S00600','Sheet 3 shows option 7 off, a maximum of five with LEDs and a 4k7 end-of-line resistor on the final pullcord. See FM0806 for normally closed operation.',[
      ['24V','24V','Indicator feed','The supply feeds the 24 V indicator terminal.'],
      ['8','LED−','Indicator return','Returns the LED line to the intercom.'],
      ['9','NO','Call input','The normally open switch closes on operation.'],
      ['0V','COM','Contact return','The switch common returns to the intercom reference.']
    ]),
    identify('Additional inputs · resistor branches','Contact','Input / value','Sheet 3, additional input devices only. Each drawn branch has its own resistor. These are intercom inputs.',[
      ['Low temp','15 · 47k','Temperature branch','The low-temperature branch shares its input with door exit.'],
      ['Door exit','15 · 18k','Exit branch','The door exit branch has the lower resistor on this input.'],
      ['Gas','14 · 47k','Gas branch','The gas contact shares its input with the CO contact.'],
      ['CO','14 · 18k','CO branch','The carbon monoxide contact has the lower resistor on this input.']
    ])
  ],
  'tynetec-cccbd788ab8a-p2-intercom': [
    circuit('Main network and first audio channel','XT2 system network','ZXT920 / 931','ZXT900 sheet 2. Twisted pairs throughout, up to 255 devices and 1,200 m on the illustrated network. See source for binary addressing, second bus, options and extension links.',networkRows(true)),
    circuit('Second audio channel','XT2 system network','ZXT920 / 931','ZXT900 sheet 2. The second audio channel has its own speaker pair and microphone. The pink extension routes have separate switch and link requirements.',[
      ['SP1 · CH2','11','Second speaker line 1','The first side of channel 2 runs to terminal 11.'],
      ['SP2 · CH2','12','Second speaker line 2','Completes the second channel speaker pair.'],
      ['MIC2 · CH2','13','Second microphone','The microphone line for channel 2 ends at terminal 13.']
    ]),
    ...amplifier('A00498','ZXT901','ZXT900 sheet 2. The amplifier is shown separately from the intercom network.')
  ]
};

function networkRows(xt2) {
  return [
    ['24V','1','Intercom supply','The 24 V branch supplies the intercom.'],
    ['0V','2','Supply return','The 0 V branch provides the common reference.'],
    ['TX+','3','Data positive','Carries the positive side of the twisted network data pair.'],
    ['TX−','4','Data negative','Carries the negative side of the same pair.'],
    [xt2?'SP1 · CH1':'SP1','5','Speaker line 1','First conductor of the speaker pair.'],
    [xt2?'SP2 · CH1':'SP2','6','Speaker line 2','Completes the speaker pair.'],
    [xt2?'MIC1 · CH1':'MIC','7','Microphone','Carries the microphone signal.']
  ];
}
function amplifier(board,model,note) {
  return [
    circuit('PA amplifier · audio cable',board,model+' · A00415','The three-core cable is separate from the data pair and the 100 V output. '+note,[
      ['EN · Red','EN','Enable','The red core of the three-core lead carries the enable signal.','#ff565d'],
      ['AUD · Blue','AUD','Audio','The blue core carries audio to the amplifier.','#3f9fff'],
      ['0V · Green','0V','Reference','The green core carries the common reference for this link.','#38d988']
    ]),
    circuit('PA amplifier · data cable',board,model+' · A00415',note,[
      ['RS485+ Red','RS485+','Positive data','The red core of the two-core lead carries positive data.','#ff565d'],
      ['RS485− Black','RS485−','Negative data','The black core carries negative data in this pair.','#626976']
    ])
  ];
}

function fireBeam(model,multiple) {
  const note = 'Generic '+model+' example. FIRE and EOL components depend on the panel. '+(multiple?'The intermediate beam has a Schottky diode. Only the last beam has the EOL.':'The source shows the FIRE and EOL branches on this single head.');
  const sets = [
    circuit(multiple?'First beam · incoming leads':'Single head · panel leads','Panel cable','Fire Beam '+model,note,[
      ['Brown','+V','Supply feed','Provides power to the head on the positive supply conductor.','#bc8257'],
      ['Blue','−V','Supply return','Returns the supply separately from the detection zone.','#3f9fff'],
      ['Black','Fault C','Zone positive','The positive zone conductor arrives at the common of the fault relay.','#626976'],
      ['Grey','Fire C','Zone negative','The negative zone conductor reaches the common of the fire relay.','#c1c9d6'],
      ['Green','Earth','Screen','The green line marks the cable screen connection in this drawing.','#38d988']
    ])
  ];
  if(multiple) sets.push(circuit('Onward cable to final beam','Previous beam','Final beam',note+' See the drawing for the diode orientation and the FIRE branch at each head.',[
    ['+V','+V','Brown · supply','Continues the positive supply to the last beam.','#bc8257'],
    ['−V','−V','Blue · return','Continues the supply return to the last beam.','#3f9fff'],
    ['Fault NC','Fault C','Black · zone +','Continues from the normally closed fault contact to the next fault common.','#626976'],
    ['Fire NC','Fire C','Grey · zone −','Continues from the normally closed fire contact to the next fire common.','#c1c9d6'],
    ['Earth','Earth','Green · screen','Continues the screen between heads.','#38d988']
  ]));
  if(model==='Xtra') sets.push(circuit('Controller cable','Cable cores','Controller interface','Count the four controller terminals from left to right with the wiring labels upright. This drawing gives colour marks only. The screen runs to the earth point above.',[
    ['Brown','First','Interface core 1','The first controller terminal carries the brown mark.','#bc8257'],
    ['Blue','Second','Interface core 2','The next terminal carries the blue mark.','#3f9fff'],
    ['Black','Third','Interface core 3','The third terminal carries the black mark.','#626976'],
    ['Grey','Fourth','Interface core 4','The grey mark ends the interface group before the fire contact.','#c1c9d6'],
    ['Green','Earth','Screen','The controller cable screen runs to the same earth point as the panel cable.','#38d988']
  ]));
  return sets;
}
