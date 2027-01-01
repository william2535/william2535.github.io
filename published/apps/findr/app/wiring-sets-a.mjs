// Each key points to a specific reviewed page in data/wiring-diagrams.json.
// Names such as “First +” describe a leg in the diagram, not a physical pin number.
const circuit = (title, left, right, note, wires) => ({ title, left, right, note, wires });
const identify = (...args) => ({ ...circuit(...args), kind: 'identify' });

const loopLegs = [
  ['OUT +','First +','Outgoing positive','Carries the positive side of the loop from the panel to the first device.'],
  ['OUT −','First −','Outgoing negative','Completes the outgoing pair at the first device.'],
  ['IN +','Last +','Returning positive','Brings the positive side back from the last device on the same loop.'],
  ['IN −','Last −','Returning negative','Brings the negative side back to the loop driver.']
];
const advancedLoop = (name, section, reverse = false) => circuit('Detector loop', name, 'Device chain',
  section + ' · First and last legs only. See the full drawing for isolators, screen continuity, limits and voltage drop.',
  reverse ? [...loopLegs].reverse() : loopLegs);
const sounder = (name, out, end) => circuit('Sounder circuit A', name, 'First sounder',
  'First pair on the supervised circuit. The last sounder has a ' + end + ' end-of-line resistor in this example. Check the model and output limits.', [
    [out+' +','Sounder +','Alarm positive','Feeds the polarised sounder when the circuit operates. The blocking diode prevents operation during supervision.'],
    [out+' −','Sounder −','Alarm negative','Completes the pair. The panel checks the circuit for faults using reverse polarity.']
  ]);
const advancedSounders = name => [
  sounder(name, 'A', '6.2 kΩ ½ W'),
  circuit('Active end of line', 'Last sounder', 'MXP-505',
    'EN54-13 option in this manual. The configured outputs use an active end of line in place of the resistor. Reversed polarity risks opening a non-replaceable fuse.', [
      ['Sounder +','Red lead','Active EOL positive','The source identifies the red lead as the positive side of this polarised end device.','#ff5555'],
      ['Sounder −','Black lead','Active EOL negative','The other lead completes the monitoring path at the final sounder.','#566176']
    ])
];
const mainsLabels = [
  ['L','Live','Line supply','The L marking identifies the mains line conductor.','#bc7244'],
  ['N','Neutral','Neutral supply','The N marking identifies the neutral side of the mains supply.','#3b9eff'],
  ['IC','Interconnect','Alarm signal','Shares the alarm signal between compatible alarms. Treat the interconnect as live.','#566176']
];
const interconnect = (model, fig) => identify('Hard-wired interconnect', model, 'Function',
  fig + ' · Mains identification only. The manual limits this to a single family living unit. See the page for cable and length limits.', mainsLabels);

const apolloRemote = [
  ["R+","LED +","Indicator positive","Supplies the positive side of the remote indicator."],
  ["R−","LED −","Indicator negative","Returns the signal for the remote indicator."]
];
const commonLED = name => circuit("Common remote LED", name, "LED and base 2",
  "Three bases share an indicator. The first base supplies R+ and the drawing links the R− terminals in sequence.", [
    ["Base 1 R+","LED +","Indicator positive","Takes the positive feed from the first base only."],
    ["Base 1 R−","LED −","Indicator negative","Links the indicator to the first negative terminal."],
    ["Base 1 R−","Base 2 R−","Second base","Extends the shared indicator negative to the second base."],
    ["Base 3 R−","Base 2 R−","Third base","Extends the same path to the third base."]
  ]);

const dome = (name, fig) => circuit('Dome data and video', name, 'Camera / controller', fig+' · Trace the low-voltage signal paths only. Check the dome protocol and cable limits on the source.', [
  ['TX+','Dome data +','Data positive','Carries one side of the control pair to the dome.'],
  ['TX−','Dome data −','Data negative','Carries the other side of the control pair.'],
  ['Video in','Dome video','Camera image','Brings the video from the dome into the receiver.'],
  ['Video out','Controller','Video onward','Passes the picture to the control equipment.']
]);
const triTech = (name, step) => identify('Detector terminal strip', name, 'Terminal role', step+' · The diagram groups the two NC and two T screws as contact pairs. Refer to the full page for supply and contact limits.', [
  ['−','DC return','Negative supply','The negative side of the detector supply.'],
  ['+','DC feed','Positive supply','The positive side of the detector supply.'],
  ['NC / NC','Alarm pair','Alarm switch','A normally closed contact pair reports detector activation.'],
  ['T / T','Tamper pair','Tamper switch','A separate contact pair reports enclosure tamper.']
]);

const standby = (name, source) => circuit('Standby battery pair', name, 'Battery terminals',
  source+' · Series arrangement as viewed on the page. The link joins two different batteries. See the source for ratings and clearances.', [
    ['Black lead','Left −','Pack negative','The black panel lead meets the free negative terminal of the left battery.','#566176'],
    ['Left +','Right −','Series link','Joins the left battery positive to the right battery negative.','#48d897'],
    ['Red lead','Right +','Pack positive','The red panel lead meets the free positive terminal of the right battery.','#f04f56']
  ]);
const radial = (name, figure) => circuit('Conventional sounders', name, 'Sounder radial',
  figure+' · The pair continues through polarised sounders to a 6.8 kΩ resistor at the end. A spur would escape supervision.', [
    ['Sounder +','First +','Sounder feed','Carries the positive side of the alarm output to the first sounder.'],
    ['Sounder −','First −','Sounder return','Completes the pair through the sounder circuit.'],
    ['Last +','EOL top','End monitoring','The positive path reaches the upper side of the resistor as drawn.'],
    ['Last −','EOL bottom','Monitoring return','The negative path reaches the other side of the resistor. Its two leads have no polarity.']
  ]);
const network = (name, next, note) => circuit('Repeater network', name, next, note, [
  ['A','A','Network A','Continues the A leg of the communications pair.'],
  ['B','B','Network B','Continues the B leg of the same pair.'],
  ['Earth post','Next C','Network screen','The screen from the bonded panel reaches terminal C on the next card.'],
  ['Earth post','Own C','Local screen bond','On the bonded panel only, the C terminal links to its own earth post.']
]);

const xfpLoop = (name, note) => circuit(name.includes('CONN9') ? 'Analogue loop 2' : 'Analogue loop 1', name, 'Loop cables', 'Figure 5 · '+note+' See the panel diagram for separate screen bonding and short-circuit LEDs.', [
  ['A+','Leg A +','A positive','The positive conductor in the first leg of this loop.'],
  ['A−','Leg A −','A negative','The negative conductor paired with A+.'],
  ['B+','Leg B +','B positive','The other leg brings the positive line back to the same loop.'],
  ['B−','Leg B −','B negative','The negative conductor paired with B+.']
]);
const xfpInputs = name => circuit('Auxiliary inputs', name, 'Switches', 'Figure 7 · The two inputs are programmable and share the 0V reference.', [
  ['I/P1','Switch 1','First input','The upper contact changes the state of input 1.'],
  ['I/P2','Switch 2','Second input','The lower contact changes the state of input 2.'],
  ['0V','Common side','Shared reference','Both switches return to the same reference.']
]);

const cooper = name => [
  circuit('Loop 1 start and finish', name, 'Loop 1 devices', 'System overview · The start and finish belong to the same loop. Use the specific device sheet for base terminals.', [
    ['S+','First +','Start positive','Starts the positive path to the first detector.'],
    ['S−','First −','Start negative','Takes the negative to the first detector.'],
    ['F−','Last −','Finish negative','Returns the negative from the last detector.'],
    ['F+','Last +','Finish positive','Returns the positive from the last detector.']
  ]),
  circuit('Two sounder groups', name, 'First sounders', 'System overview · The drawing uses pair 1 in each of the two sounder groups. First span only.', [
    ['Cct 1 · 1+','Group 1 +','First group feed','Supplies the upper sounder chain shown on the page.'],
    ['Cct 1 · 1−','Group 1 −','First group return','Completes the upper sounder pair.'],
    ['Cct 2 · 1+','Group 2 +','Second group feed','Supplies the lower sounder chain shown on the page.'],
    ['Cct 2 · 1−','Group 2 −','Second group return','Completes the lower sounder pair.']
  ])
];
const bus9752 = (unit, note) => circuit('Four-core bus', '9752', unit, note, [
  ['0V','0V','Supply return','Provides the common reference for power and signalling.'],
  ['12V','12V','Bus supply','Feeds the peripheral from the control unit.'],
  ['CLK','CLK','Clock','Provides timing for communication on the bus.'],
  ['DATA','DATA','Data','Carries messages between the peripheral and control unit.']
]);
const sitaColours = name => circuit('Sita addressable loop', name, 'Loop conductors', 'The colours identify terminals in the Sita drawing. The incoming and outgoing positives are separate. E carries the loop screen only.', [
  ['R · red','In +','Red terminal','Takes the incoming positive leg.','#ef4444'],
  ['Y · yellow','Out +','Yellow terminal','Continues positive to the next position.','#facc15'],
  ['B · blue','In −','Blue terminal in','Brings the incoming negative to the shared point.','#339aff'],
  ['B · blue','Out −','Blue terminal out','Takes the outgoing negative from the same point.','#5cbfff'],
  ['E','Screen in','Incoming screen','Receives the incoming cable screen.'],
  ['E','Screen out','Outgoing screen','Maintains screen continuity to the next position.']
]);

export default {
  'act-6137ac1ea5e1-p7-system-schematic': [
    identify('System overview', 'ACT10', 'System role', 'Figure 2 groups signals by function. Use figure 1 on page 6 for individual terminals.', [
      ['PSU','Supply','Keypad power','The power supply provides the low-voltage input to the keypad.'],
      ['Tamper','Case switch','Tamper contacts','The separate contact pair reports interference with the housing.'],
      ['3 inputs','Sense','Input group','These carry information to the keypad.'],
      ['3 outputs','Control','Output group','These carry control signals away from the keypad.'],
      ['Exit','Release','Request to exit','The button requests a door release.'],
      ['Contact','Door state','Door monitor','The door contact reports a change of door position.'],
      ['Lock','Actuator','Lock control','The lock symbol represents the controlled door hardware.']
    ])
  ],
  'act-6137ac1ea5e1-p6-typical-wiring': [
    circuit('Door 1 inputs', 'ACT10 inputs', 'Door 1', 'Figure 1 · Shared 0V is shown once per contact. The second-door and lock circuits are separate.', [
      ['Push Button','Exit switch','Exit request','The first release button signals a request to exit.'],
      ['0V','Exit common','Button common','The other side of the release button shares the input reference.'],
      ['Door Contact','Door switch','Door status','The door contact signals a change in door position.'],
      ['0V','Door common','Contact common','The other side of the door contact uses the same 0V reference.']
    ]),
    identify('Two lock examples', 'ACT10 relays', 'Figure 1', 'Contact identification only. See the two different normal states, varistors and separate supplies on the complete drawing.', [
      ['Door 1 C','Strike feed','Common contact','The first common takes the supply for the strike example.'],
      ['Door 1 N/O','Strike','Normally open','The strike example is normally de-energised.'],
      ['Door 2 C','Lock feed','Second common','The second common uses the door 2 supply in this drawing.'],
      ['Door 2 N/C','Magnet','Normally closed','The normally energised example includes an optional break-glass unit.']
    ])
  ],
  'advanced-c1f080ef94b1-p28-axis-en-detector-loop-wiring': [advancedLoop('Axis EN', '§2.5.3')],
  'advanced-c1f080ef94b1-p29-axis-en-sounder-circuits-and-active-eol': advancedSounders('Axis EN'),
  'advanced-9e6af4fbfd7d-p24-mxpro-4-detector-loop-wiring': [advancedLoop('MxPro 4', '§2.7.3', true)],
  'advanced-9e6af4fbfd7d-p25-mxpro-4-sounder-and-relay-circuits': [
    sounder('MxPro 4', 'SND A', '10 kΩ ½ W'),
    identify('Relay 1 changeover', 'Relay 1', 'Contact role', '§2.7.5 · Relay 1 is failsafe as standard. The contact labels describe the unenergised relay. See the source for routing limitations.', [
      ['COM','Common','Moving contact','The common switches between the two fixed contacts.'],
      ['NO','Open','Normally open','Open to common when the relay coil is unenergised.'],
      ['NC','Closed','Normally closed','Closed to common when the relay coil is unenergised.']
    ])
  ],
  'advanced-a18ea5cccf04-p28-mxpro-5-detector-loop-wiring': [advancedLoop('MxPro 5', '§2.5.3')],
  'advanced-a18ea5cccf04-p33-mxpro-5-monitored-fire-fault-routing': [
    identify('Fire and fault routing', 'Routing interface', 'Role', '§2.5.12.1 · Top example only. Each OUT or IN represents a monitored pair. See the source for monitoring, diode and polarity conditions.', [
      ['FS','Failsafe','Backup input','The drawing shows a separate panel as the source for the failsafe input.'],
      ['FIRE 1 OUT','Primary','Primary routing','Carries the monitored fire output to the first remote relay.'],
      ['FIRE 1 IN','Confirm 1','First confirmation','Supervises the return signal for the first fire circuit.'],
      ['FIRE 2 OUT','Secondary','Second routing','Feeds the second fire-routing relay shown in the example.'],
      ['FIRE 2 IN','Confirm 2','Second confirmation','Supervises the return signal for the second fire circuit.'],
      ['FAULT OUT','Fault relay','Fault routing','Normally energised in the healthy state, this output drops on fault or power loss.'],
      ['FAULT IN','Feedback','Fault confirmation','The example shows a supervised confirmation circuit with an end-of-line network.']
    ])
  ],
  'advanced-a18ea5cccf04-p29-mxpro-5-sounder-circuits-and-active-eol': advancedSounders('MxPro 5'),
  'device-doc-aico-8f8b5876b06d-p15-ei140e-interconnect': [interconnect('Ei144e / Ei146e', 'Fig. 7')],
  'device-doc-aico-6c128c0b705a-p26-ei3000-interconnect': [interconnect('Ei3014 / 3016 / 3024', 'Fig. 9')],
  'device-doc-aico-7dbcfdf98ccb-p24-ei3030-interconnect': [interconnect('Ei3030', 'Fig. 8')],
  'device-doc-aico-7dbcfdf98ccb-p20-ei3030-base-terminals': [
    identify('Easi-Fit base', 'Ei3030', 'Terminal role', 'Figure 4 · Mains identification only. The interconnect must stay separate from line, neutral and earth.', [
      ...mainsLabels,
      ['Earth','Parking','Earth parking point','Provides a safe termination for a present earth conductor. The alarm itself does not require earthing.']
    ])
  ],
  'aico-3940aa649cda-p1-mcp401rc-interconnect': [
    identify('Call-point terminals', 'MCP401RC', 'Terminal role', 'Figures 2–3 · Mains identification only. Compatibility is limited to the alarm models listed on this sheet.', [
      ['EARTH','Earth','Earth terminal','The drawing keeps earth separate from the alarm control signal.'],
      ['NEUTRAL','N','Supply neutral','Identifies the neutral conductor shared by the illustrated system.'],
      ['IC / Control','Signal','Alarm interconnect','Operating the call point signals the compatible alarms over this line.'],
      ['LIVE','L','Supply line','Identifies the live supply to the call point.']
    ])
  ],
  'apollo-e4ec6992b586-p4-beam-controller': [
    circuit('Loop connector', 'Addressable loop', 'Beam controller', 'Section 3 · Position 3 is blank. DET 1 and DET 2 have separate connectors.', [
      ['In +','1 · +L2','Incoming positive','Brings positive to the first numbered loop terminal.'],
      ['In −','2 · −L1 IN','Incoming negative','Brings the incoming negative to the L1 input.'],
      ['Out +','4 · +L2','Outgoing positive','Continues the positive line on the other side of the space.'],
      ['Out −','5 · −L1 OUT','Outgoing negative','Continues the negative line from the L1 output.']
    ]),
    circuit('Beam heads', 'Controller', 'Detector leads', 'Section 3 · The drawing shows both heads. A single head is also supported. Addressing is separate.', [
      ['DET 1 +','Head 1 +','First positive','Positive leg of the first detector pair.'],
      ['DET 1 −','Head 1 −','First negative','Negative leg paired with detector 1.'],
      ['DET 2 +','Head 2 +','Second positive','Positive leg of the optional second detector pair.'],
      ['DET 2 −','Head 2 −','Second negative','Negative leg paired with detector 2.']
    ])
  ],
  'apollo-7e9f50267330-p2-io-input-examples': [
    circuit('Resistive input', 'SA4700-102APO', 'Contact network', 'Figure 1 · The 20 kΩ end of line sits across the input. A normally open contact and 1 kΩ resistor form a second branch. See protocol limits. No mains switching.', [
      ['IP−','Switch end','Input negative','Reaches the contact side of the switched branch and the top of the end-of-line resistor.'],
      ['IP+','Resistor end','Input positive','Reaches the 1 kΩ side of the switched branch and the other end of the 20 kΩ resistor.']
    ]),
    identify('Input and relay roles', 'I/O unit', 'Function', 'Figures 2 and 3 show normally open and normally closed inputs for CoreProtocol only. The relay is separate. No mains switching.', [
      ['NC','Closed','Relay NC','Contacts common when the relay is unenergised.'],
      ['COM','Common','Relay common','The moving side of the changeover contact.'],
      ['NO','Open','Relay NO','Makes contact with common when the relay energises.'],
      ['IP−','Input −','Monitored negative','One side of the external input circuit.'],
      ['IP+','Input +','Monitored positive','The other side of the external input circuit.']
    ])
  ],
  'apollo-33c5f6586bfd-p1-intelligent-mcp-loop': [
    circuit('Four-way connector', 'Loop cables', 'SA5900 call point', 'Step 4 · Left and right refer to the drawing as printed. Observe the marine mounting conditions where applicable.', [
      ['Left −','Left L−','Left negative','The left-hand negative lands on the outer terminal of the first pair.'],
      ['Left +','Left L+','Left positive','The left-hand positive lands on the inner terminal of the first pair.'],
      ['Right +','Right L+','Right positive','The right-hand positive uses the other inner terminal.'],
      ['Right −','Right L−','Right negative','The right-hand negative uses the other outer terminal.']
    ])
  ],
  'apollo-d632a36424b9-p3-ir3-base': [
    circuit('IR3 loop and indicator', 'IR3 base', 'Field connections', 'Figure 4 · Applies to the base shown. The page excludes isolator base 45681-321. EARTH is a separate functional screen terminal.', [
      ['L2','Panel +','Positive from panel','Takes the incoming positive line from the panel.'],
      ['L1','Panel −','Negative from panel','Takes the incoming negative line from the panel.'],
      ['L2','Next +','Positive onward','Continues the positive line to the next device.'],
      ['L1','Next −','Negative onward','Continues the negative line to the next device.'],
      ...apolloRemote
    ])
  ],
  'apollo-ae612a27ea60-p1-minidisc-terminals': [
    circuit('MiniDisc A and C', 'Indicator leads', 'MiniDisc', 'Series 60, Series 60 IS, XP95, Discovery and Orbis. Check the source table for range-specific limits.', [
      ['Positive','A','A supply path','The positive lead uses the A input for these ranges.'],
      ['Negative','C','Indicator return','The negative lead uses C in both options.']
    ]),
    circuit('MiniDisc B and C', 'Indicator leads', 'MiniDisc', 'XP95 intrinsically safe and AlarmSense rows only. Check the separate current limit for this option.', [
      ['Positive','B','B supply path','The positive lead uses the B input for these ranges.'],
      ['Negative','C','Indicator return','The negative lead uses C in both options.']
    ])
  ],
  'apollo-9739bb7328db-p2-orbis-base-led': [
    circuit('Single remote LED', 'TimeSaver base', 'Field connections', 'Figure 2 · One remote LED. Figure 3 separately identifies factory-fitted diode versions.', [
      ['IN +','Panel +','Zone positive','Brings the positive line to the base.'],
      ['OUT +','Next +','Onward positive','Takes the positive line to the next base.'],
      ['COM −','Panel −','Zone negative','The incoming negative shares the common terminal.'],
      ['COM −','Next −','Onward negative','The outgoing negative also uses the common terminal.'],
      ['IN +','LED +','Indicator feed','The remote LED takes its positive feed from the incoming side.'],
      ['LED −','LED −','Indicator return','The dedicated LED terminal controls the negative side of the indicator.'],
      ['4','Screen','Functional earth','Keeps the cable screen separate from the signal pair.']
    ])
  ],
  'apollo-9739bb7328db-p1-orbis-base-terminals': [
    identify('TimeSaver base markings', 'Orbis base', 'Terminal role', 'Figure 1 · The LX and diode-base LX models omit the continuity link.', [
      ['OUT +','Next +','Onward positive','Feeds the next position on the zone.'],
      ['IN +','Feed +','Incoming positive','Receives the zone positive at this base.'],
      ['IN & OUT −','Common −','Shared negative','Takes both negative legs at one terminal.'],
      ['LED −','Indicator','Remote LED','Provides the dedicated negative for the remote indicator.'],
      ['4','Screen','Functional earth','Identifies the separate screen termination.']
    ])
  ],
  'apollo-00c3936bf0fc-p7-reach-loop-terminals': [
    circuit('Wired loop interface', 'Loop cable', 'RW1700-030APO', 'Only the wired side of the wireless interface is shown. The source places OUT on the left and IN on the right.', [
      ['Onward +','LOOP OUT +','Outgoing positive','Continues the positive line towards the next loop device.'],
      ['Onward −','LOOP OUT −','Outgoing negative','Continues the corresponding negative line.'],
      ['Out screen','Left SCREEN','Outgoing screen','Takes the screen for the outgoing cable.'],
      ['Incoming +','LOOP IN +','Incoming positive','Brings the positive leg to the interface.'],
      ['Incoming −','LOOP IN −','Incoming negative','Brings the negative leg to the interface.'],
      ['In screen','Right SCREEN','Incoming screen','Takes the screen for the incoming cable.']
    ])
  ],
  'apollo-0f80e75d8a7b-p1-xp95-discovery-base': [
    circuit('Loop and remote LED', 'XP95 / Discovery', 'Last base connections', 'Upper schematic · Final base in the chain. Two L1 and two L2 positions carry the loop through the base.', [
      ['L1','Previous −','Incoming negative','Brings the negative from the preceding base.'],
      ['L2','Previous +','Incoming positive','Brings the positive from the preceding base.'],
      ['L1','Panel IN −','Loop return −','Takes the negative back to the panel.'],
      ['L2','Panel IN +','Loop return +','Takes the positive back to the panel.'],
      ...apolloRemote
    ]),
    commonLED('XP95 / Discovery')
  ],
  'apollo-f27ce8642ca3-p2-xpander-loop': [
    circuit('Single XPander module', 'Control panel', 'Loop module 1', 'Section 7 · The return screen is shown unconnected at the panel in this specific drawing.', [
      ['Loop OUT +','Loop IN +','Outgoing positive','Feeds the positive line from panel to module.'],
      ['Loop OUT −','Loop IN −','Outgoing negative','Feeds the negative line from panel to module.'],
      ['Screen','IN Scr','Cable screen','The panel screen reaches the screen contact on the input side.'],
      ['Loop IN +','Loop OUT +','Return positive','Brings the module positive back to the panel.'],
      ['Loop IN −','Loop OUT −','Return negative','Brings the module negative back to the panel.']
    ]),
    circuit('Between XPander modules', 'Loop module 1', 'Loop module 2', 'Section 7 · One span of the multiple-module diagram. The source allows up to five modules on the loop.', [
      ['OUT +','IN +','Positive onward','Links the positive path across this span.'],
      ['OUT −','IN −','Negative onward','Links the negative path across this span.'],
      ['OUT Scr','IN Scr','Screen onward','Continues the cable screen between modules.']
    ])
  ],
  'apollo-1288f40f26a2-p2-xpert8-base-loop': [
    circuit('Separate L1 positions', 'XPERT 8', 'Field connections', 'Figure 1 · The incoming L1 uses the side position. See figure 2 for the different non-isolated arrangement.', [
      ['L1 IN','Previous −','Incoming negative','Uses the L1 position on the left of the printed base.'],
      ['L1 OUT','Return −','Returning negative','Leaves from the lower L1 OUT terminal on the final base.'],
      ['L2','Previous +','Incoming positive','Brings the positive to the final base.'],
      ['L2','Return +','Returning positive','Continues the positive from the final base shown.'],
      ...apolloRemote
    ]),
    circuit('Non-isolated detector', 'XPERT 8', 'Field connections', 'Figure 2 · Both L1 legs share the lower position in this non-isolated example. Check the detector variant.', [
      ['Lower L1','Previous −','Incoming negative','The negative reaches the lower L1 position.'],
      ['Lower L1','Return −','Returning negative','The negative leaves from the same lower L1 position.'],
      ['L2','Previous +','Incoming positive','Brings the positive to the final base.'],
      ['L2','Return +','Returning positive','Continues the positive from the final base shown.'],
      ...apolloRemote
    ]),
    commonLED('XPERT 8 non-isolated')
  ],
  'bbv-0aa95402bc61-p15-control': [
    circuit('Coax control', 'Rx10X', 'Camera / controller', 'Figure 5 · Select the correct dome protocol. The drawing gives separate limits for the dome link and controller coax.', [
      ['TxA','Data A','First serial leg','One side of the control pair to the dome.'],
      ['TxB','Data B','Second serial leg','The other side of the control pair to the dome.'],
      ['Video in','Dome video','Camera picture','Brings the image from the dome into the receiver.'],
      ['Video out','Controller','Coax link','Carries the video towards the controller in this coax-control example.']
    ]),
    identify('20 mA control', 'Figure 6', 'Signal paths', 'The separate current loop carries control while video goes directly to the display in this drawing.', [
      ['20 mA IN ×2','Controller','Telemetry pair','The two input contacts take the current-loop signal from the control equipment.'],
      ['TxA / TxB','Dome data','Dome control','This pair carries the translated control signal to the dome.'],
      ['Dome video','Display','Video bypass','The video goes to the display outside the Rx10X.']
    ])
  ],
  'bbv-0aa95402bc61-p9-pcb': [
    identify('Standard receiver', 'Rx10X', 'Connector roles', 'Figure 2 · Upper PCB only. The lower board uses different references.', [
      ['J2','Power','Receiver supply','The coaxial power socket supplies the upper board.'],
      ['J3','Video in','Dome input','This BNC receives the image from the camera.'],
      ['J5','Video out','Controller output','This BNC passes the image to the controller.'],
      ['J6 1–2','Telemetry','Current loop','These two pins form the 20 mA telemetry input.'],
      ['J6 3–5','Dome data','Serial group','These three pins group the serial data path and its reference.']
    ]),
    identify('AL and WBX variants', 'Lower PCB', 'Connector roles', 'Lower drawing · Identify connector groups on the variant shown. Use the specific AL or WBX drawing for fitted functions.', [
      ['J2','Relay','Auxiliary relay','The variant drawing shows a coloured relay connector.'],
      ['J5','Power','Receiver supply','This version labels the supply socket J5.'],
      ['J10 1–2','Telemetry','Current loop','The 20 mA pair occupies the first two positions in the table.'],
      ['J10 3–5','Dome data','Serial group','The serial path and reference use the rest of this connector.'],
      ['J14 1–2','Alarm out','Alarm output','The table assigns this pair to the alarm output.'],
      ['J14 3–8','Alarm inputs','Alarm input group','The other positions cover the alarm inputs and ground contacts.']
    ])
  ],
  'bbv-0aa95402bc61-p16-alarm': [
    circuit('Normally closed alarms', 'Rx10X/AL', 'PIR bank', 'Figure 7 · Numbering the four contacts from left to right on the printed page. All four share one ground path.', [
      ['Alarm 1','PIR 4','Brown path','The rightmost contact signals alarm input 1.','#bc663f'],
      ['Alarm 2','PIR 3','Red path','The third contact signals alarm input 2.','#ff4343'],
      ['Alarm 3','PIR 2','Orange path','The second contact signals alarm input 3.','#ff9527'],
      ['Alarm 4','PIR 1','Purple path','The leftmost contact signals alarm input 4.','#c166ea'],
      ['Ground','PIR common','Green path','The opposite sides of all four contacts share the same ground.','#2abb67']
    ]),
    dome('Rx10X/AL', 'Figure 7')
  ],
  'bbv-0aa95402bc61-p17-auxiliary': [
    dome('Rx10X/WBX', 'Figure 8'),
    identify('Auxiliary terminals', 'WBX relay', 'Terminal roles', 'Mains identification only. Refer to figure 8 for the fused supply, load limit and double-pole switching.', [
      ['NEUTRAL','Neutral pair','Load neutral','The two blue positions represent the neutral path.'],
      ['GND','Earth pair','Protective earth','The green positions show the protective earth path.'],
      ['LIVE','Line feed','Incoming line','The figure shows a fused line feeding this contact.'],
      ['SW LIVE','Lamp line','Switched output','This contact supplies the switched line to the floodlight.']
    ])
  ],
  'bosch-3d8651b2effe-p1-terminals': [triTech('Blue Line Gen2', 'Step 6')],
  'bosch-0ba92138ab30-p2-terminals': [triTech('Blue Line Gen2 WP', 'Step 5')],
  'device-doc-c-tec-1a72f739e6d0-p1-cast-base': [
    circuit('Loop through the base', 'CA408', 'CAST loop', 'Middle base in the diagram. Terminal numbers refer to the CA408 only.', [
      ['1','Previous 2','Positive in','Receives the positive from the previous base via the analogue switch path.'],
      ['2','Next 1','Positive out','Continues the positive to the next base.'],
      ['5','Previous 4','Incoming 0V','Receives the 0V leg from the previous base.'],
      ['4','Next 5','Outgoing 0V','Continues the 0V leg to the next base.'],
      ['7','Previous 6','Incoming screen','Receives the cable screen from the preceding base.'],
      ['6','Next 7','Outgoing screen','Continues the screen to the next base.']
    ]),
    circuit('Optional BF318', 'CA408', 'Remote LED', 'The last base in the drawing has the optional remote indicator.', [
      ['3','LED +','Indicator feed','Provides the dedicated positive for the remote LED.'],
      ['4','LED −','Indicator return','The indicator shares the 0V point shown at terminal 4.']
    ])
  ],
  'device-doc-c-tec-cb5ba501ef82-p1-cast-call-point': [
    circuit('CAST call point', 'CA470', 'Loop as drawn', 'Left and right describe cable sides in the printed diagram. The terminal block reads 4 to 1 from left to right.', [
      ['4 −','Left −','Left negative','The left cable negative reaches the outside terminal.'],
      ['3 −','Right −','Right negative','The right cable negative crosses the opposite positive without joining it.'],
      ['2 +','Left +','Left positive','The left cable positive reaches the inner positive terminal.'],
      ['1 +','Right +','Right positive','The right cable positive reaches the outside positive terminal.']
    ])
  ],
  'device-doc-c-tec-f18a6fbbfbc7-p1-cast-io-zone': [
    circuit('CAST loop', 'CA730 CONN1', 'Loop as drawn', 'Count the two unnumbered negative terminals from the left. The relay and zone use separate blocks.', [
      ['L1 +','Left +','First positive','The left-hand positive reaches the L1 terminal.'],
      ['L2 +','Right +','Second positive','The right-hand positive reaches the L2 terminal.'],
      ['First −','Left −','First negative','Pairs with the left-hand positive.'],
      ['Second −','Right −','Second negative','Pairs with the right-hand positive.']
    ]),
    circuit('Switch monitor', 'CA730 CONN3', 'Switch circuit', 'Configuration 2 only. The drawing shows the supplied end-of-line capacitor across the circuit and a 470 Ω trigger resistor in series with a normally open contact.', [
      ['ZONE +','Resistor end','Trigger path','Supplies the resistor side of the monitored branch.'],
      ['ZONE −','Contact end','Trigger return','Returns from the contact side of the branch.']
    ]),
    identify('Zone and relay', 'CA730', 'Terminal role', 'Configuration 1 uses compatible conventional devices and the specified end-of-line capacitor. CONN4 is a separate unmonitored relay.', [
      ['ZONE +','Zone feed','Zone positive','Feeds the conventional detector circuit shown in configuration 1.'],
      ['ZONE −','Zone return','Zone negative','Completes the supervised detector pair.'],
      ['NC','Closed','Normally closed','Touches common with the relay unenergised.'],
      ['C','Common','Relay common','The changeover contact moves between NC and NO.'],
      ['NO','Open','Normally open','Touches common when the relay energises.']
    ])
  ],
  'device-doc-c-tec-df7988f16dc3-p2-cast-base-sounder': [
    circuit('Base sounder loop', 'CAST base device', 'Loop cable', 'Figure 1 · Screen positions shown as drawn. Refer to the specified quick connect plate and the model list.', [
      ['1','In −','Blue in','The blue incoming conductor carries the negative leg.','#3594ff'],
      ['2','In +','Brown in','The brown incoming conductor carries the positive leg.','#bc7244'],
      ['3','In screen','Incoming screen','Receives the first cable screen.'],
      ['4','Out screen','Outgoing screen','Continues the screen path.'],
      ['5','Out −','Blue out','The blue outgoing conductor carries the negative leg.','#63c5ff'],
      ['6','Out +','Brown out','The brown outgoing conductor carries the positive leg.','#d48e55']
    ]),
    circuit('Optional detector links', 'CAST base device', 'Detector base', 'Figure 2 · The loop continues from the detector base. The source prohibits a spur and shows screen continuity separately.', [
      ['6 +','1','Brown link','Carries positive from the base device to the detector base.','#bc7244'],
      ['5 −','5','Blue link','Carries negative from the base device to the detector base.','#3594ff']
    ])
  ],
  'c-tec-71e2d26e5669-p12-cfp-repeater-network-wiring': [network('Master CFP','CFP network','Figure 9 · Master post only. Repeater screens meet at C only. “Own C” is on the master.')],
  'c-tec-4b1267f3fefc-p13-cfp-standard-detector-and-sounder-terminals': [
    circuit('Zone and sounder cables', 'Main control PCB', 'Field cables', 'Figure 11 · Zone 1 and sounder 1 only. See the source for the separate insulated screen terminations.', [
      ['Z1 +','Detector +','Zone positive','Feeds the detector radial from CONN2.'],
      ['Z1 −','Detector −','Zone negative','Returns the detector radial to CONN2.'],
      ['SC1 +','Sounder +','Sounder positive','Feeds the first sounder circuit from CONN6.'],
      ['SC1 −','Sounder −','Sounder negative','Returns the sounder circuit to CONN6.']
    ])
  ],
  'c-tec-4b1267f3fefc-p7-cfp-standard-detector-zone-wiring': [
    circuit('Detector radial', 'CFP detector circuit', 'First call point', 'Figure 4 · First span only. The radial uses resistor-equipped call points, diode bases and the supplied capacitor across the final device. No spurs.', [
      ['+','MCP +','Zone feed','Starts the positive path through the call point towards the detector bases.'],
      ['−','MCP −','Zone return','Starts the corresponding negative path to the end of the monitored radial.']
    ])
  ],
  'c-tec-4b1267f3fefc-p11-cfp-standard-mains-and-standby-batteries': [
    standby('CFP supply','Figure 9, small batteries'),
    identify('Power supply PCB', 'CFP supply', 'Functions', 'Figure 8 · Mains identification only. The source distinguishes the protective earth terminal from the base post and warns of retained charge.', [
      ['L','Live','Mains line','The live terminal is part of CONN1.'],
      ['N','Neutral','Mains neutral','The neutral terminal is part of CONN1.'],
      ['Earth','Protective','Protective earth','The supply earth has its own terminal on CONN1.'],
      ['F1','Mains fuse','Mains protection','Protects the mains side of the supply.'],
      ['F2','Battery fuse','Standby protection','Protects the battery circuit.']
    ])
  ],
  'c-tec-4b1267f3fefc-p8-cfp-standard-sounders-relays-and-inputs': [
    radial('CFP','Figure 5'),
    circuit('Auxiliary inputs', 'CFP inputs', 'External switches', 'Figure 6 · Both are non-latching. Neither operates the remote or auxiliary fire outputs.', [
      ['ALERT','Alert switch','Intermittent sound','Closing the alert switch to common gives intermittent operation.'],
      ['CC','Timer switch','Class change','Closing the class-change switch to common gives continuous operation.'],
      ['0V','Shared side','Common reference','The switches share the 0V side of the circuit.']
    ])
  ],
  'c-tec-44b03d254ee3-p9-xfp-16-zone-analogue-loop-connections': [xfpLoop('XFP 16-zone', 'Single-loop model.')],
  'c-tec-44b03d254ee3-p10-xfp-16-zone-sounders-relays-and-inputs': [radial('XFP 16-zone','Figure 6'), xfpInputs('XFP 16-zone')],
  'c-tec-ba3f93b60d06-p9-xfp-32-zone-analogue-loop-connections': [
    xfpLoop('XFP 32-zone · CONN8', 'Loop 1 only.'),
    xfpLoop('XFP 32-zone · CONN9', 'Loop 2 on equipped models only.')
  ],
  'c-tec-ba3f93b60d06-p11-xfp-32-zone-pc-link-and-battery-connections': [
    standby('XFP 32-zone','Figure 10'),
    identify('External connections', 'XFP 32-zone', 'Roles', 'Figure 9 and adjacent text · Connector identification only. The sheet gives separate interface, isolation and output limits.', [
      ['PL2','PC serial','Programming link','This RS232 connector takes the programming lead shown in figure 9.'],
      ['CONN1','Printer','Printer port','A separate serial connector serves the optional printer kit.'],
      ['Aux. 24V','Ancillaries','Auxiliary supply','The fused DC output can supply suitable ancillary equipment. The manual excludes door retainers.']
    ])
  ],
  'c-tec-ec140ad546f0-p7-xfp-32-zone-repeater-batteries-relay-and-network': [
    network('Bonded panel','Network cards','Figure 5 · No spurs. One panel only bonds screens to its side post and C. “Own C” is on that panel. Other screens terminate at C only.'),
    standby('XFP 32-zone repeater','Figure 4')
  ],
  'c-tec-ba3f93b60d06-p10-xfp-32-zone-sounders-inputs-and-relay-wiring': [
    radial('XFP 32-zone · CONN7','Figure 6'),
    xfpInputs('XFP 32-zone · CONN2'),
    identify('Default relay behaviour', 'XFP 32-zone', 'Default role', 'Figure 8 · Each group has NC, C and NO contacts. The three auxiliary relays are programmable. No mains switching.', [
      ['Relay 1','To silence','Fire until silenced','Changes on a fire and returns when the panel is silenced.'],
      ['Relay 2','To reset','Fire until reset','Changes on a fire and returns when the panel is reset.'],
      ['Relay 3','Unassigned','No default action','Its operation depends on programming.'],
      ['Fault','Failsafe','Fault indication','The fault output changes on a fault condition.']
    ])
  ],
  'eaton-cooper-053a993a0c8b-p83-cf1100-cf1200-system-wiring-overview': cooper('CF1100 / CF1200'),
  'eaton-cooper-d30026e0a49d-p109-cf3000-system-wiring-overview': cooper('CF3000'),
  'eaton-scantronic-105c389dba94-p27-closed-circuit': [
    circuit('Closed-circuit loops', '9752 zone strip', 'Alarm contacts', 'Figure 15 · Four-wire CCL example. The two zone pairs share a middle terminal. The global tamper loop is separate.', [
      ['Z1 outer','Zone 1 end A','First alarm path','The top zone terminal goes to the zone 1 alarm contact.'],
      ['Z1/Z2 centre','Zone 1 end B','First common','Returns from zone 1 to the middle terminal.'],
      ['Z1/Z2 centre','Zone 2 end A','Second common','The second contact shares the middle terminal.'],
      ['Z2 outer','Zone 2 end B','Second alarm path','The bottom terminal completes the zone 2 alarm circuit.'],
      ['Tamper top','Loop start','Global tamper','One side of the independent anti-tamper loop.'],
      ['Tamper lower','Loop end','Tamper return','The other side returns to the second global tamper terminal.']
    ])
  ],
  'eaton-scantronic-105c389dba94-p28-fully-supervised': [
    circuit('Fully supervised zones', '9752 zone strip', 'Detector circuits', 'Figure 16 · Trace the ends as drawn. Each detector has 4.7 kΩ across its alarm contact, with 2.2 kΩ and the tamper contact in series.', [
      ['Z1 outer','Z1 alarm','Alarm side 1','The upper terminal reaches the first alarm contact and its parallel resistor.'],
      ['Z1/Z2 centre','Z1 tamper','Tamper side 1','The first tamper contact returns to the shared terminal.'],
      ['Z1/Z2 centre','Z2 alarm','Alarm side 2','The shared terminal reaches the second alarm contact and its parallel resistor.'],
      ['Z2 outer','Z2 tamper','Tamper side 2','The second tamper contact returns to the bottom terminal.']
    ]),
    identify('Resistor identification', 'Figure 17', 'Resistor role', 'The source shows gold as the fourth band. Y V R stands for yellow, violet, red. R R R stands for three red bands.', [
      ['Y V R','4k7 alarm','Across the alarm','The 4.7 kΩ resistor sits across the alarm contact.'],
      ['R R R','2k2 EOL','Series resistance','The 2.2 kΩ resistor is in series with the detector circuit.']
    ])
  ],
  'eaton-scantronic-105c389dba94-p18-keypad-bus': [
    identify('Star or bus layout', 'Figure 4', 'Topology', 'Cable routes only. Use the source table for item count and cable limits. Each square represents a keypad or expander.', [
      ['Separate','Star','Individual branches','A separate cable runs from the control unit to each device shown on the left.'],
      ['Spaced out','Bus','Distributed load','The right-hand example spreads the devices along the same cable.'],
      ['All at end','Cluster','End-loaded run','The middle example groups the devices at the far end. See the length table for this case.']
    ])
  ],
  'eaton-scantronic-105c389dba94-p24-keypad': [
    bus9752('9930 keypad','Figure 11 · ET is a separate connection for a lock switch or exit terminate button.'),
    identify('External panic button', '9940 keypad', 'Contact groups', 'Figure 12 · 9940 only. Each label covers a pair of contacts. Refer to the drawing for equipment variants.', [
      ['PANIC I/P','Panic switch','Panic input','The first pair takes the external panic button contact.'],
      ['EXT TAMPER','Tamper','Tamper input','The second pair monitors the external tamper switch where fitted.']
    ])
  ],
  'eaton-scantronic-105c389dba94-p25-sounder': [
    identify('Bell box and speaker', '9752 outputs', 'Figure 14', 'Identify the panel side only. This drawing gives no bell-box pin names. See the manual for the tamper resistor option and speaker load.', [
      ['NO1','Output 1','First relay line','The first normally open contact runs to the bell box.'],
      ['NO2','Output 2','Second relay line','The second normally open contact runs separately to the bell box.'],
      ['TR','Tamper','Tamper return','The bell-box tamper signal returns here.'],
      ['12V AUX','Supply','Auxiliary feed','Provides the positive supply to the external unit.'],
      ['0V','Common','Supply return','The bell-box return shares 0V with relay contacts C1 and C2 in this drawing.'],
      ['+ / LS','Speaker','Internal sounder','The optional internal loudspeaker uses this separate pair.']
    ]),
    identify('Keypad addresses', 'Figure 13', 'Active link', 'Each keypad needs a distinct address. The backlight link is separate.', [
      ['Keypad 1','None','First address','All three address links are open.'],
      ['Keypad 2','LK2','Second address','Only the position marked 2 has a link.'],
      ['Keypad 3','LK3','Third address','Only the position marked 3 has a link.'],
      ['Keypad 4','LK4','Fourth address','Only the position marked 4 has a link.']
    ])
  ],
  'eaton-scantronic-105c389dba94-p30-9954-expander': [bus9752('9954 expander','Figure 20 · Lower diagram only. The upper drawing shows a different radio expander.')],
  'fike-594585b67819-p2-sita-call-point-terminals': [sitaColours('Sita call point')],
  'fike-1b2de37e6684-p2-sita-io-examples': [
    circuit('Fault-monitored input', '803-0006 AL', 'Input network', 'Bottom example only. Input mode, EOL switch OFF. The module supports input or output use, one at a time.', [
      ['AL +','Resistors','Resistor side','Feeds both branches. The fire branch has 680 Ω and the fault branch has 3.3 kΩ.'],
      ['AL −','Contacts','Contact side','The normally open fire contact and normally closed fault contact share this return.']
    ]),
    identify('Relay monitoring options', '803-0006', 'Monitoring', 'Compare the top and middle drawings. Contact ratings differ between relays. This exercise covers monitoring only.', [
      ['EOL ON','Internal','Simple changeover','The top example uses the onboard end of line without external fault monitoring.'],
      ['EOL OFF','External','Monitored relay','The middle example shows a 3.3 kΩ end of line with a normally closed volt-free fault contact.']
    ])
  ],
  'fike-1b2de37e6684-p1-sita-io-loop': [
    circuit('Loop ends', 'Control panel', 'I/O modules', 'First and last module connections. The screened loop returns to the panel with no spurs. SCRN carries the screen only.', [
      ['CE1 +VE','First +VE IN','Outgoing positive','Feeds the positive input of the first module.'],
      ['CE1 −VE','First 0V IN','Outgoing negative','Feeds the first module negative.'],
      ['Screen 1','First SCRN','Outgoing screen','Brings the outgoing screen to the first module.'],
      ['CE2 +VE','Last +VE OUT','Return positive','Takes the final positive back to loop end 2.'],
      ['CE2 −VE','Last 0V OUT','Return negative','Takes the final negative back to loop end 2.'],
      ['Screen 2','Last SCRN','Return screen','Returns the last screen to the second loop end.']
    ]),
    circuit('Between modules', 'First I/O module', 'Last I/O module', 'Middle span of the two-module example. The first module appears on the right of the printed schematic.', [
      ['+VE OUT','+VE IN','Positive link','Carries positive onwards between modules.'],
      ['0V OUT','0V IN','Negative link','Continues the negative side of the loop.'],
      ['SCRN','SCRN','Screen link','Maintains screen continuity between modules.']
    ])
  ],
  'fike-77a5c9cbeaa2-p1-sita-multipoint-terminals': [
    identify('Sita Multipoint base', 'Base terminal', 'Function', 'Terminal table · Auxiliary functions depend on the equipment. The screened loop returns to the panel without spurs.', [
      ['1','Loop 0V','Negative common','Takes the incoming and outgoing negative conductors.'],
      ['2','Loop +IN','Incoming positive','Brings the positive to the base.'],
      ['3','Loop +OUT','Outgoing positive','Takes the positive onwards.'],
      ['4','Auxiliary +','Accessory positive','Optional positive auxiliary terminal.'],
      ['5','Auxiliary −','Accessory negative','Optional negative auxiliary terminal.'],
      ['SCRN','Screen','Cable screen','Maintains the loop screen separately from building earth.']
    ]),
    circuit('Remote LED', 'Multipoint base', 'Indicator', 'Remote LED note beneath the Sita base table. Uses loop terminals 1 and 3.', [
      ['1','LED −','Negative return','Shares the loop 0V terminal.'],
      ['3','LED +','Positive feed','Shares the outgoing loop positive.']
    ])
  ],
  'fike-0a81dc0dbbc1-p1-sita-soundpoint-terminals': [sitaColours('Sita SoundPoint')],
  'fike-6fec87fdf63f-p2-twinflex-call-point': [
    circuit('Twinflex zone radial', 'First call point', 'Zone cable', 'Twinflex only. The final device uses its EOL signal. The manual excludes extra end resistors or capacitors. The screen is earthed at the panel only.', [
      ['R','Panel +','Red incoming','Receives the zone positive from the panel.','#ef4444'],
      ['B','Panel −','Blue incoming','Receives the zone negative from the panel.','#339aff'],
      ['E','Panel screen','Incoming screen','Receives the zone cable screen.'],
      ['R','Next R','Red onward','Continues the positive to the next call point.','#ff6969'],
      ['B','Next B','Blue onward','Continues the negative to the next call point.','#5cbfff'],
      ['E','Next E','Outgoing screen','Continues the screen to the next call point.']
    ])
  ]
};
