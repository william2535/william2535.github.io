// Each set is scoped to one illustrated example from the matching offline page.
// Identification rows indicate functions only. They must never be treated as pin-to-pin links.
const sets = {};
const map = (title, left, right, note, ...wires) => ({ title, left, right, note, wires });
const identify = (...args) => ({ ...map(...args), kind: 'identify' });
const screen = (a='SCRN', b='Screen') => [a, b, 'Cable screen', 'Continues the cable shielding to help reduce interference.'];
const contact = (v, n) => [v+n, ({NC:'Closed ',COM:'Common ',NO:'Open '})[v]+n,'Relay '+n+' · '+v,
  ({NC:'Normally closed contact.',COM:'Shared terminal of the changeover contact.',NO:'Normally open contact.'})[v]];
const relay = n => ['NC','COM','NO'].map(v=>contact(v,n));
const zone = (pos, neg, scr) => [
  ['Zone +', pos, 'Zone positive', 'Takes the positive side of the two-wire zone to the device.'],
  ['Zone −', neg, 'Zone return', 'Completes the zone pair at the device’s 0 V connection.'], screen('Screen',scr)
];
const onward = (a,b,c,d,s='SCRN') => [
  [a,c,'Zone positive','Continues the positive side of the radial to the next device.'],
  [b,d,'Zone return','Continues the negative side of the same zone.'],screen(s,s)
];

sets['fike-078df373e6a6-p3-twinflex-io-input-output'] = [
  identify('Monitored input','Contact circuit','Function','802-0006 input example with external EOL switch 6 off. Twinflex SRP excluded.',
    ['FIRE NO','Alarm','Fire contact','The volt-free normally open contact closes the alarm branch.'],
    ['680R','Alarm path','Alarm resistor','This resistor is in series with the fire contact.'],
    ['FAULT NC','Fault','Fault contact','Opening the normally closed contact interrupts the end-of-line path.'],
    ['3K3 EOL','Supervision','End of line','This resistor forms the monitored path with the fault contact.']),
  identify('Relay contacts','802-0006','Contact role','Check the panel version and monitoring option. The source prohibits mixing mains and low voltage on one module.',...relay(1),...relay(2))
];
sets['fike-078df373e6a6-p2-twinflex-io-zone'] = [
  map('Panel to I/O','Twinflex panel','802-0006','V3 or Pro only. The screen runs to the panel, separate from the back box earth.',...zone('+VE IN','−VE IN','SCREEN')),
  map('I/O to I/O','First module','Next module','Zone end-of-line signalling is switch 1 on the last device. Switch 6 is for the external circuit.',...onward('+VE OUT','0V OUT','+VE IN','−VE IN','SCREEN'))
];
sets['fike-44f428530108-p1-twinflex-multipoint'] = [
  map('Panel to Multipoint','Twinflex panel','ASD base','Fig. 1. The ASD cannot serve as the end-of-line device on older V3 panels.',...zone('2 · ZONE +','3 · 0V','SCRN')),
  map('Between bases','First ASD','Next ASD','Fig. 1. Shared zone terminals carry the pair onwards. Terminal 1 is for the remote LED.',...onward('2 · ZONE +','3 · 0V','2 · ZONE +','3 · 0V'))
];
sets['fike-538db8f6d1d5-p2-twinflex-vad-zone'] = [
  map('Panel to VAD','Panel','Sounder/VAD','The base table numbers the screen point 5. The drawing separates incoming and outgoing screens for clarity.',...zone('1 · + IN','2 · − IN','5 · SCRN')),
  map('Between VADs','First VAD','Next VAD','The diagram keeps the screen separate from building earth at the base.',...onward('4 · + OUT','3 · − OUT','1 · + IN','2 · − IN','5 · SCRN'))
];
sets['fike-fc894e8e5796-p11-twinflexpro-4-8-zone-terminal-overview'] = [
  identify('Field connections','TWINFLEXpro','Function','4/8-zone board in this edition. Its network terminals are reserved for future use.',
    ['MI1 +','Input +','Monitored input','The positive side of the monitored input.'],
    ['MI1 −','Input 0V','Input return','The 0 V side of the monitored input.'],
    ['Z +','Zone +','Device zone','Positive zone terminal for field devices.'],
    ['Z −','Zone 0V','Zone return','The matching zone return.'],
    ['MO +','Output +','Monitored output','Positive side of a monitored output.'],
    ['MO −','Output 0V','Output return','The matching monitored output return.'],
    ['SCRN','Shield','Field screen','Identifies the field cable screen point for the relevant group.']),
  identify('Board power','TWINFLEXpro','Function','Board labels for the illustrated 4/8-zone panel.',
    ['AUX +','Aux +','Auxiliary power','Positive side of the auxiliary supply.'],
    ['AUX −','Aux 0V','Auxiliary return','The 0 V side of the auxiliary supply.'],
    ['BATT +','Battery +','Standby positive','Positive standby battery connection.'],
    ['BATT −','Battery 0V','Standby return','The 0 V battery connection.'],
    ['24V IN','PSU +','PSU input','Positive supply from the switch-mode power unit.'],
    ['0V IN','PSU 0V','PSU return','The matching power unit return.'])
];
sets['fike-fc894e8e5796-p14-twinflexpro-device-zone-radial-wiring'] = [
  map('Zone 1 radial','Z1 on PCB','Field cable','Two-core radial with continuous screen. The final device uses SW1 for end of line, without a separate resistor.',
    ['Z1 +','Zone +','Positive core','Carries the positive side along the radial.'],
    ['Z1 −','Zone −','Negative core','Returns the zone circuit to the panel.'],screen('SCREEN'))
];
sets['facp-53d7f2b3-b7fd-495d-8711-13b42717beef-p13-twinflexpro-repeater-peripheral-bus'] = [
  map('RS-485 peripheral bus','Control panel','Repeater 1','Daisy chain. This figure has 120 Ω across A/B at the panel and the final repeater only.',
    ['NET A','A','RS-485 A','One half of the pair carrying panel messages.'],
    ['NET B','B','RS-485 B','The second data conductor works with A.'],screen())
];
sets['facp-53d7f2b3-b7fd-495d-8711-13b42717beef-p12-twinflexpro-repeater-supply-connections'] = [
  map('Panel-fed repeater','Panel AUX','Repeater power','This example uses panel power. The extra load affects standby time.',
    ['Aux+','+24V','Supply positive','Feeds the repeater’s 24 V DC power input.'],
    ['Aux−','0V','Supply return','Returns current to the panel auxiliary output.'],screen())
];

const bases = name => map('Between bases',name+' 1',name+' 2','Trace the loop through the two bases. Follow the cable screen and earth detail in the source.',
  ['OUT5','IN4','Loop line','Takes the outgoing line from the first base to the next input.'],
  ['C3','C3','Loop common','Continues the 0 V side between the bases.'],screen('Screen'));
sets['gent-0ba4cfc5de7c-p2-squad-base-loop-io'] = [
  bases('S-Quad'),
  map('Remote LED','S4-700','Remote LED','Legacy S-Quad unmonitored output example. The 34703 slave units are excluded.',
    ['EM2','LED +','Indicator output','Drives the remote indicator when configured for LED output.'],
    ['C3','LED −','Indicator return','Completes the LED circuit through the base common.']),
  map('Monitored input','S4-700','Input network','Alternative I/O setup. The drawing shows 470 Ω in series with the switch and 10 kΩ across the input. The fire call-point example is non-UK only.',
    ['EM2','Top rail','Input sense','Watches the resistance of the external switching network.'],
    ['C3','Bottom rail','Input common','Provides the common path through both resistor branches.'])
];
sets['device-doc-gent-9c36c632ebd9-p2-mcp-loop'] = [
  map('Between call points','First MCP','Next MCP','S4-348XX diagram. Earth continuity is shown separately at the back box.',
    ['2 · OUT','1 · IN','Loop line','Takes the outgoing line to the next call point.'],
    ['3 · C','4 · C','Loop common','Carries the outgoing 0 V conductor to the next 0 V terminal.'],
    ['Box earth','Box earth','Earth continuity','Continues the cable earth between the back boxes.'])
];
const master = (name,prefix,n) => map('Master alarm '+n,prefix,'Sounder circuit',name+' master alarm '+n+'. The figure shows 10 kΩ at the last sounder.',
  ['MA'+n+'+','Positive','Sounder positive','Carries the alarm output along the sounder circuit.'],
  ['MA'+n+'−','Negative','Sounder return','Completes the matching master alarm pair.']);
sets['gent-c2e20b406444-p21-sentri-one-alarm-and-relay-circuits'] = [
  master('SenTRI ONE','PP6',1),master('SenTRI ONE','PP7',2),
  identify('Common fault','PP4','Function','The fault relay is drawn with power on and no active fault. It drops out on fault.',
    ['NC','N/C contact','Normally closed','One side of the voltage-free changeover.'],
    ['NO','N/O contact','Normally open','The other side of the changeover.'],
    ['C','Common','Relay common','Shared switching terminal of the fault relay.'],
    ['DRN','Cable drain','Screen','Drain connection for this cable.'])
];
const firstBase = (board,name,drain) => map('Start of loop',board,name,'First span only. The full figure includes later devices and a return to the panel.',
  ['L1','IN4','Loop start','Takes the first line from the panel to the base input.'],
  ['0V','C3','Loop common','Provides the matching loop common for this span.'],screen(drain));
const span = (title,left,right,outLine,inLine,outCommon,inCommon,note) => map(title,left,right,note,
  [outLine,inLine,'Loop line','Takes the outgoing loop line to the next device input.'],
  [outCommon,inCommon,'Loop common','Continues the 0 V path between the two devices.'],screen('Screen'));
const continuity = 'One span of the illustrated loop. The cable screen continues through each device. See the source for the earth points.';
sets['gent-c2e20b406444-p20-sentri-one-device-loop-circuit'] = [
  firstBase('PP1','SenTRI base','DRN'),bases('SenTRI'),
  span('Base to sounder','Second base','2-way strobe','OUT5','L1','C3','01',continuity),
  span('Between sounders','2-way strobe','3-way strobe','L2','L1','02','01',continuity),
  span('Sounder to call point','3-way strobe','Call point','L2','L1','02','0V by L1',continuity),
  map('Spur pair','3-way strobe','Spur cable','Only the three-way example shows this branch. See the manual for spur limits and screen continuity.',
    ['LC','Line','Spur line','The branch uses the line common connection.'],
    ['0C','0V','Spur common','The second branch conductor uses the matching common.'],screen('Screen')),
  map('Loop return','Call point','PP2','Return from the final call point as drawn. The screen is continuous along the loop.',
    ['L2','L2','Loop end','Brings the line to the second end of the panel loop.'],
    ['0V by L2','0V','Loop common','Returns the matching common to PP2.'],screen('Screen','DRN'))
];
const board = (title,left,note,...rows) => identify(title,left,'Function',note,...rows.map(([a,b,d])=>[a,b,b,d]));
sets['gent-c2e20b406444-p19-sentri-one-main-board-external-terminals'] = [
  board('Loop and outputs','SenTRI ONE','Main control board identifiers.',
    ['PP1','Loop end 1','L1, 0 V and drain at the start of the loop.'],['PP2','Loop end 2','L2, 0 V and drain at the return.'],
    ['PP4','Common fault','Fault relay contacts and drain.'],['PP5','Fire output','Fire relay contacts and drain.'],
    ['PP6','Alarm 1','First master alarm circuit.'],['PP7','Alarm 2','Second master alarm circuit.']),
  board('Inputs and communications','SenTRI ONE','Main control board identifiers.',
    ['PP3','RS-485','Data pair, drain and supply for the RS-485 connection.'],['PP8','Ext. evac','External evacuation input.'],
    ['PP9','Class change','Dedicated class change connection.'],['PP10','RS-232','Isolated serial interface with receive and transmit.'])
];

sets['facp-7538be76-f958-46e4-99f6-c718601bb349-p28-vigilon-4-6-loop-terminal-card-layout'] = [
  board('Terminal card','Vigilon 4/6 loop','Control panel labelling only. The network node uses a different assignment.',
    ['P2','Loops 3–4','Two device loop groups, each with L1, 0 V, L2 and 0 V.'],
    ['P3','Loops 1–2','Connections for the first two device loops.'],
    ['P5','Master alarm','Two pairs of master alarm outputs.'],['P6','Clean C','NC, common and NO of the clean contact.'],
    ['P7','Aux relay 1','First auxiliary changeover relay.'],['P8','Aux relay 2','Second auxiliary changeover relay.'],
    ['P12','RS-232 0V','Serial common connections for the indicated I/O card arrangement.'])
];
sets['facp-d442a96b-9a39-4e76-b773-5f7676e175dc-p20-vigilon-compact-alarm-circuits-and-repeat-indicator'] = [
  map('Repeat data','PB15 · port 0','Indicator 1','Repeat mode. Only the data pair is shown here. The supply arrangement depends on indicator count.',
    ['B','b','RS-485 B','Links port 0 to the B side of the repeat data pair.'],
    ['A','a','RS-485 A','Links port 0 to the A side of the same pair.']),
  map('Repeat supply','External 24 V','Indicator 1','Multi-indicator illustration. The manual permits the board supply for one repeat indicator only.',
    ['+','24V +','Power positive','The external power unit feeds the indicator.'],
    ['−','24V −','Power return','Completes the external supply pair.']),
  master('Vigilon Compact','PB8',1),master('Vigilon Compact','PB8',2),
  board('Relay groups','Vigilon Compact','Consult the source for default energisation and programmable behaviour.',
    ['PB9','Clean relay','Operates on fire without delay.'],['PB10','Aux relay 1','Two contact sets for the first configurable relay.'],['PB11','Aux relay 2','Second configurable relay contact set.'])
];
sets['facp-d442a96b-9a39-4e76-b773-5f7676e175dc-p19-vigilon-compact-device-loop-circuit'] = [
  firstBase('PB7 · loop 1','S-Quad','Panel earth'),bases('S-Quad'),
  span('Base to S³','Second S-Quad','First S³','OUT5','L1','C3','01',continuity),
  span('S³ to two-way device','First S³','Two-way device','L2','L1','02','0V',continuity),
  span('Device to call point','Two-way device','Call point','L2','L1','0V','0V by L1','The source shows both 0 V points of the two-way terminal plate electrically connected.'),
  span('Call point to S³','Call point','Last S³','L2','L1','0V by L2','01',continuity),
  map('Loop return','Last S³','PB7 · loop 1','Last two-way device in the loop 1 drawing. The panel earth connection is shown outside PB7.',
    ['L2','L2','Return line','Takes the final device line to the second end of the loop.'],
    ['02','0V by L2','Loop common','Returns the common associated with L2.'],screen('Screen','Panel earth'))
];
sets['facp-7538be76-f958-46e4-99f6-c718601bb349-p37-vigilon-compact-master-control-board-terminals'] = [
  board('Loops and outputs','Compact MCB','Vigilon Compact master control board.',
    ['PB7','Loop 1','First loop start and return.'],['PB14','Loop 2','Second loop start and return.'],
    ['PB8','Alarms','Two master alarm output pairs.'],['PB9','MI / clean','Monitored input and clean fire contacts.'],
    ['PB10','Aux relay 1','Two sets of changeover contacts.'],['PB11','Aux relay 2','Second auxiliary relay.']),
  board('Serial interfaces','Compact MCB','Check the port configuration for the connected equipment.',
    ['PB6','RS-232','Transmit, receive and common for the illustrated serial ports.'],['PB15','Repeat panel','Port 0 repeat indicator connection with RS-485 and supply.'])
];
sets['gent-33fdf5de07b1-p8-xenex-panel-terminals-and-mains'] = [
  board('Field terminals','Xenex main panel','Fig. 12. Shaded groups are absent on the repeat panel. Mains excluded.',
    ['Zn+ / Zn−','Zone n','Detector circuit with n indicating the circuit number.'],['Sn+ / Sn−','Sounder n','Corresponding sounder circuit pair.'],
    ['CC1 / CC2','Class change','Class change input on P7.'],['CFT','Common fault','Common fault point on P7.'],['CFR','Common fire','Common fire point on P7.'],['R+ / R−','Repeater','Repeat panel pair.'])
];
sets['gent-33fdf5de07b1-p3-xenex-sounder-circuits-class-change-and-contacts'] = [
  map('Sounder circuit','Xenex panel','Sounder path','Fig. 3. Polarised, suppressed sounders with blocking diodes. The final sounder has a 10 kΩ end-of-line resistor.',
    ['S1+','Left rail','Sounder positive','The positive side of the first alarm circuit.'],
    ['S1−','Right rail','Sounder return','The other side of the monitored pair.']),
  map('Class change','Xenex panel','Switch','Fig. 4. Unmonitored class change input. Positions refer to the figure.',
    ['CC1','Lower side','Switch path','One side of the remote push button or relay.'],['CC2','Upper side','Switch return','Closing the contact joins the two class change terminals.'])
];

const supplyLabels = (panel,note) => board('Power unit labels',panel,note+' Label recognition only. Mains work excluded.',
  ['L','Line','AC line marking.'],['N','Neutral','AC neutral marking.'],['E','Earth','Protective earth on the power unit.'],
  ['V+','DC positive','Positive output on the DC side.'],['V−','DC negative','Negative output on the DC side.']);
const battery = panel => map('Standby leads',panel+' / link','Battery pair','Two 12 V batteries in series as illustrated. Batteries can deliver hazardous fault currents. Study only.',
  ['PCB +','Right +','Red lead','The red PCB lead reaches the positive end of the pair.','#ff5757'],
  ['PCB −','Left −','Black lead','The black PCB lead reaches the negative end of the pair.','#525966'],
  ['Left +','Right −','White link','The white jumper joins the two batteries in series.','#f4f6fc']);
sets['haes-2ddf67adc24c-p16-alarmsense-plus-mains-and-panel-connection-layout'] = [supplyLabels('AlarmSense PLUS','Typical 12-zone cabinet.')];
sets['haes-2ddf67adc24c-p17-alarmsense-plus-standby-battery-connections'] = [battery('AlarmSense PLUS')];
sets['haes-2ddf67adc24c-p19-alarmsense-plus-zone-interface-connection-example'] = [
  map('Interface pair','Panel 1','Panel 2','Zone 4 in interface mode is non-latching, with no auxiliary operation or sounders on this zone. The pair alone omits the contact network.',
    ['Zone 4 +','FIRE NO','Positive path','Reaches the fire NO junction shared with the optional fault common.'],
    ['Zone 4 −','FIRE NC','Negative path','Reaches the fire NC junction shared by both resistor branches.']),
  board('Contact network','Panel 2','With the optional fault contact shown. The 470 Ω fire signal does not sound this interface zone.',
    ['470 Ω','Fire path','Across fire C and NC in this example.'],['3K3 Ω','Fault path','Between the fire NC junction and fault NC.'],
    ['FAULT C','Fire NO link','The fault common shares the zone-positive junction.'])
];
sets['haes-d04704a4ec15-p16-esento-eclipse-mains-and-panel-connection-layout'] = [supplyLabels('Esento Eclipse','Typical cabinet with two 3.2 Ah batteries.')];
const twin = (model,scope) => [
  map('Detector base',model,'Saw-wire base',scope+' The diagram shows a 4K7 end of line and requires compatible devices.',
    ['Zone +','Base +','Positive input','The detector base follows the zone polarity shown in standby.'],
    ['Zone −','Base −','Negative input','The other zone core reaches the negative side of the base.']),
  map('Sounder polarity','Zone pair','Sounder',scope+' The zone reverses polarity in alarm to operate the sounders.',
    ['Zone +','Sounder −','Reversing line','The line marked positive in standby reaches the sounder negative.'],
    ['Zone −','Sounder +','Reversing return','The line marked negative in standby reaches the sounder positive.'])
];
sets['haes-d04704a4ec15-p18-esento-eclipse-twin-wire-detector-base-wiring'] = twin('Esento Eclipse','Eclipse Twin Wire mode applies to all zones.');
sets['haes-cd2d5aa5d441-p18-esento-excel-mains-and-panel-connection-layout'] = [supplyLabels('Esento Excel','Typical 12-zone cabinet.')];
sets['haes-cd2d5aa5d441-p19-esento-excel-standby-battery-connections'] = [battery('Esento Excel')];
sets['haes-cd2d5aa5d441-p22-esento-excel-twin-wire-detector-base-wiring'] = twin('Esento Excel','Excel Twin Wire mode is set per zone.');
sets['haes-98aed045fb2f-p14-esento-repeater-loop-and-legacy-network-wiring'] = [
  map('Fault-tolerant loop','Main panel','Repeater 1','First span of the loop. The final panel returns to main Comms B.',
    ['Comms A +','Comms B +','Positive data','Takes the positive side of A to the next panel’s B pair.'],
    ['Comms A −','Comms B −','Negative data','Completes this communications span.']),
  map('Legacy radial','Main panel','Repeater 1','Legacy monitoring only. The lower diagram shows 120 Ω across B at the main and last panels.',
    ['Comms A +','Comms A +','Positive data','The positive route continues along A in this radial drawing.'],
    ['Comms A −','Comms A −','Negative data','The matching negative route continues on A.'])
];
sets['haes-98aed045fb2f-p12-esento-repeater-mains-and-terminal-layout'] = [supplyLabels('Esento repeater','The communications loop uses a separate board.')];
sets['haes-c83f3256011b-p54-fusion-can-network-wiring'] = [
  map('CAN data pair','Fusion panel','Next panel','Open CAN bus with 120 Ω at the two furthest ends. This network is separate from detection circuits.',
    ['A','A','CAN A','Common A conductor for the networked panels.'],['B','B','CAN B','Common B conductor completes the data pair.'])
];
sets['haes-c83f3256011b-p15-fusion-mains-and-protective-earth-connection'] = [
  identify('Power supply markings','PSUFUSION 3A','Function','Label recognition only. Mains work excluded. The protective earth is shown green/yellow.',
    ['L','Line','Brown','Incoming AC line marking in the diagram.','#ad7547'],
    ['N','Neutral','Blue','Incoming AC neutral marking in the diagram.','#389cff'],
    ['Earth symbol','Earth','Green/yellow','Protective earth symbol. The stud is shown separately.','#4ecd77'],
    ['−V','DC negative','Negative output','Two negative terminals on the DC side.'],
    ['+V','DC positive','Positive output','Two positive terminals on the DC side.'])
];

const incoming = (name,pos,scr,note,...rest) => map(name+' · incoming','Fig. 2 cable',name,note,
  ['A',pos,'Loop positive','Incoming positive core of the addressable loop.'],
  ['B','6','Loop negative','Incoming negative side of the loop.'],screen('C',scr),...rest);
const between = (name,posOut,posIn,scr,note) => map(name+' · next base','First '+name,'Next '+name,note,
  [posOut,posIn,'Loop positive','Continues the positive line between these bases.'],
  ['5','6','Loop negative','Takes the negative line to the next base.'],screen(scr,scr));
const basePair = (name,note,...extra) => {
  const sci = name==='YBO-R/SCI';
  const scr = name==='CHQ-BS'||sci?'7':'3';
  return [incoming(name,sci?'2':'1',scr,note,...extra),between(name,sci?'1':'2',sci?'2':'1',scr,note)];
};
const beacon = 'CHQ-AB supplementary indication only. This is not an EN 54-23 visual alarm device.';
sets['hochiki-85ce4a38f43c-p2-chq-ab-bases'] = [...basePair('YBO-R/3',beacon),...basePair('YBO-R/SCI',beacon)];
const remote = 'CHQ-ARI(CLR), Fig. 2 in this edition. Optional remote indicator limited to 10 mA.';
sets['hochiki-ea524f5d80ee-p2-chq-ari-bases'] = ['YBN-R/3','CHQ-BS','YBO-R/SCI'].flatMap(name => [
  ...basePair(name,remote),
  map(name+' · LED',name,'Remote LED',remote,
    [name==='YBO-R/SCI'?'3':'1','Anode','LED positive','Positive side of the remote indicator symbol.'],
    ['4','Cathode','LED return','The bar side of the symbol returns to terminal 4.'])
]);
const external = 'CHQ-CB with optional 20–28 V DC supply. Remote indication is unavailable with this option. The next-base view isolates the loop and screen only.';
sets['hochiki-872585639bed-p2-chq-cb-bases'] = [
  ...['YBN-R/3','YBO-R/SCI'].flatMap(name=>basePair(name,external,
    ['D','4','External positive','Positive conductor of the optional supply.'],
    ['E','6','External negative','The figure shows this return at the same terminal as B.'])),
  map('YBN-R/3(SCI) · LED','YBN-R/3(SCI)','Indicator','Right-hand example only. No external supply is illustrated here.',
    ['2','Anode','LED positive','Leads to the top of the vertical indicator symbol.'],
    ['4','Cathode','LED return','Returns from the bar side of the indicator symbol.'])
];
sets['hochiki-7547f36e3e7f-p3-chq-relay-controllers'] = [
  identify('Dual relay contacts','CHQ-DRC2','Function','Fig. 5. Contact states can be indeterminate until powered. Check module type against the monitoring table.',...relay(1),...relay(2)),
  board('Single relay contacts','CHQ-MRC2','Fig. 6. Identification only. The output is unfused and requires external protection. Contact state may be indeterminate until powered.',
    ['NC','Closed','Normally closed contact label.'],['NO','Open','Normally open contact label.'],['COM','Common','Shared switching terminal.'],
    ['INPUT +/−','Local input','Local monitoring circuit with its own switch setting.'])
];
sets['hochiki-7547f36e3e7f-p2-chq-dsc-sounder'] = [
  map('Incoming loop','Field cable','CHQ-DSC IN','Fig. 4. The controller also requires auxiliary 24 V DC.',
    ['Positive','+','Loop positive','Positive line of the ESP loop.'],['Negative','−','Loop negative','Negative line of the ESP loop.'],screen('Screen','S')),
  board('Controller terminals','CHQ-DSC','Fig. 4. Check the separate CHQ and DIN monitoring tables. Input and sounder end-of-line values differ.',
    ['24V IN','Supply','Required auxiliary DC power input.'],['24V OUT','Power out','The onward 24 V terminal pair.'],
    ['INPUT','Signal in','Local input with optional monitoring.'],
    ['SNDR 1','Sounder 1','First independent sounder output.'],['SNDR 2','Sounder 2','Second independent sounder output.'])
];
sets['hochiki-f97bdbde045d-p1-esp-sensor-bases'] = [
  map('YBN-R/3 incoming','ESP loop','YBN-R/3','Standard YBN-R/3 example. The SCI version has separate instructions.',
    ['+','1','Loop positive','Incoming positive line on the base.'],['−','6','Loop negative','Incoming negative line on the base.'],screen('S','3')),
  map('YBV-R/4 incoming','ESP loop','YBV-R/4','The YBV-R/4 figure uses a different positive connection from the YBN-R/3.',
    ['+','2','Loop positive','Incoming positive line on this base.'],['−','6','Loop negative','Incoming negative line on this base.'],screen('S','3')),
  ...[['YBN-R/3','2','1'],['YBV-R/4','7','2']].flatMap(([name,out,led])=>[
    map(name+' outgoing',name,'Onward cable','Outgoing lines in this base drawing. The SCI version has separate instructions.',
      [out,'+','Outgoing positive','Takes loop positive to the onward cable.'],
      ['5','−','Outgoing negative','Maintains the negative path to the next device.'],screen('3','S')),
    map(name+' remote LED',name,'Remote LED','The remote indicator limit in this sheet is 10 mA.',
      [led,'Anode','LED positive','The positive side shares the incoming loop positive point.'],
      ['4','Cathode','LED return','The bar side of the LED symbol returns to terminal 4.'])
  ]),
  map('ACB-EW flying leads','ESP loop','ACB-EW','The screen passes alongside the sensor in this drawing.',
    ['+','R','Positive lead','The positive loop side goes to the R leads.'],['−','B','Negative lead','The negative side goes to the B leads.'])
];
sets['hochiki-2e3c913355f8-p10-latitude-loop-terminal-connection-photograph'] = [
  board('Loop labels','Latitude PCB','Board photograph only. Read the printed polarity markings at the individual loop group.',
    ['OUT +','Line out +','Outgoing positive side.'],['OUT −','Line out −','Outgoing negative side.'],
    ['IN +','Return +','Returning positive side.'],['IN −','Return −','Returning negative side.'])
];

const zoneRoute = (option,fig,mask,balanced) => map(fig+' · '+(mask?'Separate mask':'Combined signal'),'Zone / contacts','Next connection',
  'Option '+option+'. '+(balanced?'1 kΩ across alarm. ':'No parallel alarm resistor here. ')+'3 kΩ across fault.'+(mask?' 12 kΩ across anti-mask.':' Combined fault and mask signalling.'),
  ['Zone top','Alarm in','Zone start','The upper zone conductor enters the normally closed alarm section.'],
  ['Alarm out','Tamper in','Alarm to tamper','Leads from the alarm section to the series tamper contact.'],
  ['Tamper out','Fault in','Tamper to fault','A closed tamper contact continues the path to the fault section.'],
  ...(mask?[['Fault out','Mask in','Anti-mask branch','The separate anti-mask section follows the fault contact.']]:[]),
  [mask?'Mask out':'Fault out','1k EOL in','End of line','The last contact section leads to the 1 kΩ series resistor.'],
  ['1k EOL out','Zone bottom','Zone return','Returns from the far end of the resistor to the lower zone terminal.']);
sets['honeywell-18a74589d3d1-p25-zones'] = [zoneRoute('09','Fig. 2-10',false,true),zoneRoute('09','Fig. 2-11',true,true)];
sets['honeywell-18a74589d3d1-p26-option-10'] = [zoneRoute('10','Fig. 2-12',true,false)];
sets['honeywell-18a74589d3d1-p27-multiple-detectors'] = [
  map('Four alarm contacts','Zone / contacts','Next connection','Preset 1, Fig. 2-13. The four alarm contacts shown each have a 1 kΩ parallel resistor. One tamper and a series 1 kΩ complete the drawing.',
    ['Zone top','Alarm 1 in','Zone start','The first conductor reaches the first normally closed alarm contact.'],
    ...[1,2,3].map(n=>['Alarm '+n+' out','Alarm '+(n+1)+' in','Alarm link '+n,'Carries the monitored path to the next contact and its resistor.']),
    ['Alarm 4 out','Tamper in','Tamper path','The final illustrated alarm section leads to the normally closed tamper.'],
    ['Tamper out','1k EOL in','End of line','The series resistor follows the tamper.'],
    ['1k EOL out','Zone bottom','Zone return','The second conductor takes the monitored path back to the panel.'])
];
sets['honeywell-18a74589d3d1-p20-rs485'] = [
  map('RS-485 daisy chain','Galaxy panel','First module','Fig. 2-6. The panel link is fitted for this single chain. The last module has 680 Ω across A/B.',
    ['A','A','Data A','First conductor of the communications pair, continued to A on each module.'],
    ['B','B','Data B','Second conductor, continued to B on each module.'])
];
sets['honeywell-18a74589d3d1-p21-twin-rs485'] = [
  map('Twin AB chain','Galaxy panel','End modules','Fig. 2-7. The panel lies between the two ends. The relevant LK3/LK5 link is removed and each far end has 680 Ω. No star or spurs.',
    ['A','Left A','A left','First direction of the shared A conductor.'],['B','Left B','B left','B side of the same left-hand pair.'],
    ['A','Right A','A right','Second direction of the shared A conductor.'],['B','Right B','B right','B side of the right-hand pair.'])
];
const recorder = vga => map(vga?'VGA display':'Composite display','Equipment','HRDE4X4','Channel 1 example. Select only one display type. The guide specifies the supplied 12 V DC adaptor.',
  ['Camera','VIDEO IN 1','Picture in','The camera supplies video to the channel 1 BNC connector.'],
  ['Amp mic','AUDIO IN 1','Audio in','The amplified microphone feeds the channel 1 RCA input.'],
  ['Amp speaker','AUDIO OUT','Audio out','The recorder sends playback or selected audio to an amplified speaker.'],
  [vga?'VGA monitor':'Composite',vga?'VGA':'VIDEO OUT','Monitor feed',vga?'The VGA connector drives the selected VGA monitor.':'Composite output goes to the composite monitor input.'],
  ['DC adaptor','DC 12V','Power','The supplied adaptor powers the recorder through its DC plug.']);
sets['honeywell-4f5136f7b0f1-p1-rear-connections'] = [recorder(false),recorder(true)];

const cpRepeater = (name,alarm) => [
  map('DC supply','24 V DC',name,'E version only. Polarity matters. The source calls for fault monitoring on a separate supply.',
    ['Supply +','24V +','Supply positive','Feeds the positive DC input.'],
    ['Supply −','24V −','Supply return','Completes the supply at the negative terminal, separate from E.']),
  board('Signalling contacts',name,'Volt-free contacts for signalling only. The fault relay is normally energised and drops out on fault or loss of power.',
    ['FAULT NC','Fault N/C','Normally closed marking of the fault contact.'],['FAULT C','Fault common','Shared switching contact of the fault relay.'],
    ['FAULT NO','Fault N/O','Normally open marking of the fault contact.'],
    [alarm+' NC','Event N/C','Normally closed marking of the '+alarm+' relay.'],[alarm+' C','Event common','Common of the '+alarm+' relay.'],
    [alarm+' NO','Event N/O','Normally open marking of the '+alarm+' relay.'])
];
sets['kentec-07eb8f5458c5-p7-hydrosense-cp-r-relay-contacts-and-dc-supply'] = cpRepeater('Hydrosense CP-R','ALARM');
sets['kentec-0d82d93522c3-p10-sigma-cp-circuit-board-terminal-layout'] = [
  board('Field groups','Sigma CP','The terminal row shown includes eight zone pairs. Check the K or T panel version.',
    ['AUX 24V','Power','Auxiliary supply.'],['ROV to RST','Control','Remote control group.'],['RS485','Data','Communications pair.'],
    ['S1 / S2','Sounders','Common sounder output pairs.'],['ZONE 1–8','Detection','Individual zone pairs.'],
    ['FAULT RLY','Fault','Fault changeover contacts.'],['LOCAL FIRE','Local event','Local fire changeover group.'],['FIRE RLY','Fire','Fire changeover contacts.'])
];
const detection = (name,note) => map('Detector feed · '+name,name,'Detector',note,
  ['Zone +','+ IN','Detection positive','Takes zone positive to the first detector input.'],
  ['Zone −','− IN','Detection return','Completes the pair at the negative input.']);
sets['kentec-0d82d93522c3-p11-sigma-cp-k-series-and-t-series-zone-wiring'] = [
  detection('K series','Fig. 4. The drawing shows 6K8 at the end. See the separate conditional LCMU provision in the text.'),
  detection('T series','Fig. 5. Two-wire example with SA-WIRE bases, a reversed sounder and a 6K8 end of line.'),
  map('T series sounder','Detector','Zone sounder','Fig. 5 only. This is a polarised zone sounder in the two-wire circuit.',
    ['+ OUT','− IN','Reversed positive','Detector positive continues to the negative sounder input.'],
    ['− OUT','+ IN','Reversed negative','Detector negative continues to the positive sounder input.'])
];
const sounderFeed = (name,note) => map('Sounder feed',name,'Sounder 1',note,
  ['S1 +','+ IN','Alarm positive','Takes S1 positive to the polarised sounder.'],
  ['S1 −','− IN','Alarm return','The negative core completes the S1 pair.']);
const sounderSpan = note => map('Between sounders','Sounder 1','Sounder 2',note,
  ['+ OUT','+ IN','Positive link','Continues the alarm feed to the second sounder.'],
  ['− OUT','− IN','Negative link','Continues the matching negative core.']);
sets['kentec-0d82d93522c3-p12-sigma-cp-sounders-and-remote-controls'] = [
  sounderFeed('Sigma CP','Fig. 6. S1 is a common sounder radial on standard or T series panels. The last device has 10 kΩ.'),
  sounderSpan('Fig. 6. The 10 kΩ resistor spans the last device’s output terminals.'),
  board('Remote controls','Sigma CP','Section 10. The source requires access level 2 control of these non-latching inputs.',
    ['ROV','Common 0V','Remote reference for the contacts.'],['SIL','Silence','Silence alarm input.'],['AL','Sound','Sound alarm input.'],
    ['FLT','Fault','Remote fault input.'],['RST','Reset','Remote reset input.'])
];
sets['kentec-922756f21680-p6-sigma-cp-r-dc-terminal-layout'] = [
  board('DC version board','Sigma CP-R','Fig. 3 shows the upper field terminals and cable routing.',
    ['24V DC','Supply','Power group marked +, E and −.'],['RS485','Data','Two labelled communication pairs.'],
    ['FAULT RELAY','Fault','Fault signalling contacts.'],['FIRE RELAY','Fire','Fire signalling contacts.'])
];
sets['kentec-922756f21680-p7-sigma-cp-r-relay-contacts-and-dc-supply'] = cpRepeater('Sigma CP-R','FIRE');

sets['kentec-001fd3365756-p13-sigma-xt-detector-zones-and-sounder-circuits'] = [
  detection('Sigma XT','Fig. 6. This drawing shows 6K8 at the call point. Section 6 describes conditional detector-removal arrangements.'),
  map('Detector to call point','Detector','Call point','Fig. 6. Upper and lower refer to the page. The end-of-line component sits at the call point.',
    ['+ OUT','Upper','Positive feed','Continues detector positive to the upper branch.'],['− OUT','Lower','Negative return','Continues the negative line to the lower branch.']),
  sounderFeed('Sigma XT','Fig. 7. IN denotes the left pair in the drawing. The final sounder has 10 kΩ.'),
  sounderSpan('Fig. 7. OUT denotes the right pair and IN the left pair. The end-of-line resistor sits at the final device.')
];
sets['kentec-001fd3365756-p14-sigma-xt-intrinsically-safe-barrier-examples'] = [
  board('Barrier identification','Sigma XT','Recognition only. Hazardous-area arrangements depend on the approved system diagram, certified equipment, barrier and area classification.',
    ['MTL5561','Zone barrier','Fig. 8 separates the detector circuit from the safe-area panel.'],
    ['MTL7778ac','Sounder path','Fig. 9 shows the barrier for the illustrated sounder circuit.'],
    ['I.S. earth','Earth point','Earth symbol beneath the sounder barrier in Fig. 9.'],
    ['6K8','Zone EOL','End-of-line marking in Fig. 8. Power rating depends on classification.'],
    ['10K','Sounder EOL','End-of-line marking in Fig. 9. Power rating depends on classification.'])
];
sets['kentec-001fd3365756-p15-sigma-xt-monitored-inputs-and-solenoid-connection'] = [
  board('Monitored input','Fig. 10','Identification only. This example is the released pressure switch input.',
    ['REL PRES SW','Input','Monitored pressure switch circuit.'],
    ['470 Ω','Trigger','Series resistor in the switched branch.'],['6K8','End of line','Monitoring path across the input.']),
  board('Solenoid symbols','Fig. 11','Recognition only. This page distinguishes solenoids from igniting actuators.',
    ['EXTING','Output','The panel output shown in the diagram.'],['Solenoid','Coil','Electromagnetic load shown in the example.'],
    ['1N4004','Diode','Suppression and end-of-line monitoring component.'])
];
const solo = name => [
  map('Communications cable','Cable legend',name,'Annex 2, X1. The drawing shows SW3 line termination on at the last repeater only.',
    ['Blue','COMMS +','Blue core','Positive side of the repeater data pair in this example.','#368bff'],
    ['White','COMMS −','White core','Negative side of the same data pair.','#f4f6fc'],screen('Shield','SHD')),
  board('Board identifiers',name,'Annex 2. Labels on this board only.',
    ['SW3','Termination','End-of-line switch for the last repeater.'],['SW4','Address','Hexadecimal repeater address selector.'],
    ['X2','Printer','Printer connector.'],['F1','Battery fuse','Battery protection.'],['F2','System fuse','System protection.'])
];
sets['kentec-e2d68c942c86-p7-solo-2-response-k5003-terminal-layout'] = solo('Solo 2 Response');
const legacyLoop = (model,positive='S',negative='SC',shield='E1') => map(model+' loop','Solo panel',model,'1999 drawing only. The two loop terminals of each polarity are shown separately in the source.',
  ['Loop +',positive,'Loop positive','Incoming positive side of the addressable loop.'],
  ['Loop −',negative,'Loop negative','Incoming negative side of the same loop.'],screen('Screen',shield));
sets['kentec-be1af1c20d35-p35-solo-esp-chq-mz-chq-s-chq-r-examples'] = [
  legacyLoop('CHQ-MZ'),
  map('Mini-zone','CHQ-MZ','Detector zone','Annex 5. Upper L/C pair on the legacy module. The figure shows TE-RH-E end of line.',
    ['Upper L','Top rail','Zone line','Feeds the conventional detector section.'],['C','Bottom rail','Zone common','Completes the conventional zone path.']),
  map('Indicator','CHQ-MZ','Remote indicator','Annex 5. Lower L/H pair on this module.',
    ['H','+','Indicator positive','The H line reaches the positive side of the indicator.'],['Lower L','−','Indicator return','The other side of the indicator returns to the lower L point.']),
  legacyLoop('CHQ-S'),
  map('Dual switch inputs','CHQ-S','Contacts','Annex 5 shows the upper input normally open and the lower normally closed. Each can be configured.',
    ['Upper L','NO left','Input 1 line','First switch connection.'],['C','NO right','Input 1 return','Return side of the normally open example.'],
    ['Lower L','NC left','Input 2 line','Second switch connection.'],['H','NC right','Input 2 return','Return side of the normally closed example.']),
  legacyLoop('CHQ-R','+','−','EARTH'),
  map('Dual relay input','CHQ-R','Switch network','Annex 5. The drawing shows a 10 kΩ end-of-line path and 470 Ω in the switch branch.',
    ['DA','Top rail','Input line','Leads to the resistor junction.'],['DAC','Bottom rail','Input common','Returns from the switch and monitoring resistor.'])
];
sets['kentec-be1af1c20d35-p34-solo-esp-detector-base-and-chq-b-chq-z-examples'] = [
  map('Detector base','Solo panel','First base','Annex 4. Legacy ESP detector-base drawing.',
    ['Loop +','L','Loop line','Positive line reaches the L group.'],['Loop −','C','Loop common','Negative side reaches the C group.']),
  map('Remote indicator','Middle base','Indicator','Annex 4. Indicator on the middle detector base.',
    ['S','+','Indicator feed','S supplies the positive indicator side.'],['C','−','Indicator common','C is the indicator return.']),
  legacyLoop('CHQ-B'),
  map('Sounder outputs','CHQ-B','Sounder groups','Legacy module with local 24 V supply. The source shows 10 kΩ across each sounder circuit and a separate PSU fault network.',
    ['B1','Group 1 +','Sounder 1 feed','Upper sounder circuit positive.'],['BC1','Group 1 −','Sounder 1 return','Upper circuit common.'],
    ['B2','Group 2 +','Sounder 2 feed','Lower sounder circuit positive.'],['BC2','Group 2 −','Sounder 2 return','Lower circuit common.']),
  legacyLoop('CHQ-Z','+','−','Earth'),
  map('Dual zone monitor','CHQ-Z','Detector zones','Annex 4. This drawing includes separate DC power and TE-RH-E end-of-line devices.',
    ['Zone 1 +','Top 1','Zone 1 line','Upper conductor of the first zone.'],['Zone 1 −','Bottom 1','Zone 1 return','Lower conductor of the first zone.'],
    ['Zone 2 +','Top 2','Zone 2 line','Upper conductor of the second zone.'],['Zone 2 −','Bottom 2','Zone 2 return','Lower conductor of the second zone.'])
];
sets['kentec-579029878abe-p7-solo-response-repeater-terminal-layout'] = solo('Solo Response');
sets['kentec-21f0fd797fe0-p16-syncro-monitored-routing-outputs'] = [
  ...['Fire routing','Monitored aux'].map(output=>map(output,output,'Remote equipment','Section 14. Voltage-reversing example with a polarising diode, suppression diode and 10 kΩ across the receiving end.',
    ['+','Upper node','Signal line','Reaches the junction of the end-of-line resistor and polarising diode.'],
    ['−','Lower node','Signal return','Returns from the common side of the resistor, relay and suppression diode.'])),
  board('Receiving circuit','Remote equipment','The same receiving arrangement is shown for each output.',
    ['10K','Monitoring','End-of-line resistor enables supervision of the field wiring.'],
    ['Series diode','Polarising','Keeps the relay from operating under normal supervision.'],
    ['Coil diode','Suppression','Reduces interference from the relay coil.'])
];
sets['kentec-21f0fd797fe0-p28-syncro-network-loop-connections'] = [
  map('Three-node network','Network OUT','Network IN','Section 21. The diagram runs A to C to B to A. Each span is limited to 1,200 m in this example.',
    ...[['A','C'],['C','B'],['B','A']].flatMap(([a,b])=>['+','−'].map(sign=>[
      a+' OUT '+sign,b+' IN '+sign,a+' to '+b+' · '+sign,
      (sign==='+'?'Positive':'Negative')+' network line from panel '+a+' to panel '+b+'.'
    ])))
];
sets['kentec-21f0fd797fe0-p7-syncro-terminal-plate-layout'] = [
  board('Terminal plate','Syncro','The source prohibits connecting or disconnecting powered circuits. Label recognition only.',
    ['LOOP 1–4','Detection','Each loop has separate OUT and IN pairs.'],['SNDR 1–4','Sounders','Four labelled sounder output pairs.'],
    ['FIRE ROUTING','Routing','Dedicated monitored fire routing pair.'],['AUX O/P','Aux output','Monitored auxiliary output pair.'],
    ['COMMS','I/O boards','Communications for additional I/O boards.'],['AUX 24V','I/O supply','Auxiliary supply for the additional boards.'],
    ['NETWORK IN','Data in','Incoming panel network pair.'],['NETWORK OUT','Data out','Outgoing panel network pair.']),
  board('Remote PSU','Syncro','Status lines shown beside the lower 24 V DC group.',
    ['BATT.DISCONN','Disconnected','Battery disconnection signal.'],['BATT.LOW','Low battery','Low battery signal.'],
    ['MAINS FAIL','Supply loss','Loss of incoming power.'],['EARTH FAULT','Earth','Earth fault status.'],['CHARGER FLT','Charger','Battery charger fault status.'])
];

export default sets;
