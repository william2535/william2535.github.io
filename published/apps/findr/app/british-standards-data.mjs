export const checked='19 December 2026';
const bsi='https://knowledge.bsigroup.com/products/';
export const references={
 law:['UK workplace fire safety: duties and national guidance','https://www.gov.uk/workplace-fire-safety-your-responsibilities','Government guidance'],
 fire:['BS 5839-1:2025 · Non-domestic fire alarms',bsi+'fire-detection-and-fire-alarm-systems-for-buildings-design-installation-commissioning-and-maintenance-of-systems-in-non-domestic-premises-code-of-practice','Published'],
 fireChanges:['NSI Technical Bulletin 0070 · Changes in BS 5839-1:2025','https://members.nsi.org.uk/document/nsi-technical-bulletin-no-0070-revision-of-bs-5839-1/','Certification body guidance'],
 home:['BS 5839-6:2019+A1:2020 · Domestic fire alarms',bsi+'fire-detection-and-fire-alarm-systems-for-buildings-code-of-practice-for-the-design-installation-commissioning-and-maintenance-of-fire-detection-and-fire-alarm-systems-in-domestic-premises-1','Published'],
 compatibility:['BS EN 54-13 · System component compatibility',bsi+'fire-detection-and-fire-alarm-systems-compatibility-and-connectability-assessment-of-system-components','Published'],
 voice:['BS 5839-8:2023 · Voice alarms',bsi+'fire-detection-and-fire-alarm-systems-for-buildings-design-installation-commissioning-and-maintenance-of-voice-alarm-systems-code-of-practice','Published'],
 evc:['BS 5839-9:2021 · Emergency voice communication',bsi+'fire-detection-and-fire-alarm-systems-for-buildings-code-of-practice-for-the-design-installation-commissioning-and-maintenance-of-emergency-voice-communication-systems-1','Published'],
 flats:['BS 8629:2019+A1:2023 · Evacuation alert for fire and rescue services',bsi+'design-installation-commissioning-and-maintenance-of-evacuation-alert-systems-for-use-by-fire-and-rescue-services-in-buildings-containing-flats-code-of-practice','Published'],
 light:['BS 5266-1:2025 · Emergency lighting (UK code)',bsi+'emergency-lighting-emergency-lighting-of-premises-code-of-practice','Published'],
 lux:['BS EN 1838:2024 · Lighting performance',bsi+'lighting-applications-emergency-lighting-for-buildings','Published'],
 escape:['BS EN 50172:2024 · Emergency escape lighting systems',bsi+'emergency-escape-lighting-systems-1','Published'],
 iet:['BS 7671:2018+A4:2026 · IET Wiring Regulations','https://electrical.theiet.org/bs-7671-18th-edition-wiring-regulations/ensure-you-are-up-to-date-with-bs-7671/','Published'],
 ukintruder:['PD 6662:2017 · UK intruder and hold-up scheme',bsi+'scheme-for-the-application-of-european-standards-for-intrusion-and-hold-up-alarm-systems-1','Published document'],
 intruder:['BS EN 50131-1:2006+A3:2020 · Intruder and hold-up system requirements',bsi+'alarm-systems-intrusion-and-hold-up-systems-system-requirements','Published · under review'],
 confirm:['BS 8243:2021 · Confirmed intruder and hold-up alarms',bsi+'design-installation-and-configuration-of-intruder-and-hold-up-alarm-systems-designed-to-generate-confirmed-alarm-conditions-code-of-practice','Published'],
 transmission:['BS EN 50136-1:2012+A1:2018 · Alarm transmission',bsi+'alarm-systems-alarm-transmission-systems-and-equipment-general-requirements-for-alarm-transmission-systems','Published · under review'],
 arc:['BS 9518:2021 · Alarm receiving centre processing',bsi+'processing-of-alarm-signals-by-an-alarm-receiving-centre-code-of-practice','Published · under review'],
 cctv:['BS EN IEC 62676-4:2025 · Video surveillance application guidelines (BSI foreword)','https://webstore.ansi.org/preview-pages/BSI/preview_30485531.pdf#page=2','Published · transition to 30 November 2028'],
 remote:['BS 8418:2021 · Detection-activated video surveillance',bsi+'design-installation-commissioning-and-maintenance-of-detection-activated-video-surveillance-systems-vss-code-of-practice','Published · under review'],
 ico:['ICO · Data protection and video surveillance','https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/cctv-and-video-surveillance/guidance-on-video-surveillance-including-cctv/how-can-we-comply-with-the-data-protection-principles-when-using-surveillance-systems/','Regulator guidance · under review'],
 access:['BS EN 60839-11-1:2013 · Electronic access control requirements',bsi+'alarm-and-electronic-security-systems-electronic-access-control-systems-system-and-components-requirements','Published'],
 accessGuide:['BS EN 60839-11-2:2015 · Electronic access control applications',bsi+'alarm-and-electronic-security-systems-electronic-access-control-systems-application-guidelines','Published'],
 doors:['BS 7273-4:2015+A1:2021 · Fire-related door release',bsi+'code-of-practice-for-the-operation-of-fire-protection-measures-actuation-of-release-mechanisms-for-doors-3','Published'],
 sprinkler:['BS EN 12845:2015+A2:2026 · Automatic sprinkler systems',bsi+'fixed-firefighting-systems-automatic-sprinkler-systems-design-installation-and-maintenance-4','Published'],
 residential:['BS 9251:2021 · Domestic and residential sprinklers',bsi+'fire-sprinkler-systems-for-domestic-and-residential-occupancies-code-of-practice-1','Published'],
 position:['BS 5306-8:2023 · Extinguisher selection and positioning',bsi+'fire-extinguishing-installations-and-equipment-on-premises-selection-and-positioning-of-portable-fire-extinguishers-code-of-practice-1','Published'],
 service:['BS 5306-3:2017 · Extinguisher commissioning and maintenance',bsi+'fire-extinguishing-installations-and-equipment-on-premises-commissioning-and-maintenance-of-portable-fire-extinguishers-code-of-practice-1','Published'],
 draft:['Draft BS 9996 · Integrated fire safety systems','https://standardsdevelopment.bsigroup.com/projects/2024-01505','Draft · not published'],
 draftFia:['FIA · BS 9996 consultation dates','https://www.fia.uk.com/news/bsi-opens-consultation-process-focused-on-bs-9996.html','Consultation announcement'],
};
const q=(prompt,correct,other,another,why,...refs)=>({prompt,correct,options:[correct,other,another],why,refs});
export const units=[
{ id:'basics', title:'Which document actually applies?', brief:'Separate legislation, British Standards, project requirements and equipment instructions.', notes:[
'Find the premises, system type, job scope and UK nation first. The GOV.UK workplace guide links to separate Scottish and Northern Irish guidance. A BS number does not by itself tell you what legislation applies.',
'Read the year and any amendments as well as the number. Check the current publisher record and compare it with the project specification and the original installation records. A new edition is not, by itself, proof that an existing system must be rebuilt.',
'Use this course to pick the right reference and know what to record or escalate. Use the actual standard, site fire strategy, agreed specification and a competent person for design and live sign-off.'
],refs:['law','fire','iet','draft'],questions:[
 q('You are sent from England to a workplace job in Scotland. Where do you check the statutory fire safety duties first?','The Scottish guidance for the premises','The same England and Wales legislation without checking','The installation manual', 'Legislation and duties differ by jurisdiction. Start with the government guidance for the nation, then identify technical references.', 'law'),
 q('A drawing for a new non-domestic alarm cites BS 5839-1:2017. What do you do before adopting that reference?','Check the publisher’s current edition and flag the discrepancy with the design lead','Treat the issue date of the drawing as proof the edition is current','Silently alter the installation and sign against the old drawing','BSI lists the 2025 edition as the replacement. Record the conflict and get it resolved rather than changing the agreed design unilaterally.','fire'),
 q('A customer says passing this course means they can certify a design. What can the course actually do?','Build reference and handover skills, not grant competence or certification','Sign off a system if the final score is high enough','Replace the site’s risk assessment','A practice score does not establish legal compliance, professional competence or the condition of a real installation.','law','fire')
]},
{ id:'fire',title:'Fire alarms: commercial and domestic',brief:'Pick the right BS 5839 part and spot the gaps in a handover.',notes:[
'BS 5839-1:2025 covers systems in non-domestic premises and supersedes the 2017 edition. The 2025 edition revises call-point siting guidance, expands guidance on extensions and modifications, and clarifies which departures are not acceptable variations. Use the published edition to check the actual conditions rather than carrying across an old rule of thumb.',
'2025 examples: Clause 6 identifies missing suitable zone information in premises with multiple zones on a storey as a departure that should not be accepted. Clause 19.4 addresses call points in stairways where exits from different zones share the same stairway. Both need a design check, not a blanket retrofit instruction.',
'BS 5839-6:2019+A1:2020 concerns domestic premises. For buildings with flats or mixed uses, identify the particular system and areas served; do not select a part solely because the street address is residential.',
'BS EN 54 is a series, with individual parts for different components or system topics. A component marking does not prove the whole design, product combination, installation or commissioning is satisfactory.'
],refs:['fire','fireChanges','home','compatibility'],questions:[
 q('A new standalone detection and alarm design is for a conventional office. What is your main system code of practice?','BS 5839-1:2025','BS 5839-6:2019+A1:2020','BS 5839-9:2021','Part 1 covers non-domestic fire detection and alarms. Part 6 is domestic; Part 9 concerns emergency voice communication.','fire','home','evc'),
 q('A self-contained house needs its own domestic fire alarm system. Which part do you start with?','BS 5839-6:2019+A1:2020','BS 5839-1:2025 by default','BS 8629:2019+A1:2023','Part 6 is the starting point for a domestic system. BS 8629 serves a different evacuation-alert purpose.','home','flats'),
 q('A replacement device has an EN 54 marking but is absent from the panel’s compatibility information. What’s the next step?','Verify the exact device and panel combination before accepting it','Approve it because both labels say EN 54','Assume matching terminals prove it is compatible','Product conformity and compatibility are different checks. Verify the specific combination using the system and manufacturer evidence.','compatibility','fire'),
 q('On a new design, exits from different fire zones lead into one shared stairway. The drawing shows a manual call point on the shared landing. What should be checked?','The specific shared-stairway recommendation in current BS 5839-1 before approving the position','The CCTV retention policy','Only whether the same detail appeared on a previous job','The 2025 revision clarifies call-point siting for that shared-stairway arrangement. Confirm the actual design against clause 19.4 rather than copying the old detail.','fire','fireChanges')
]},
{ id:'evacuation',title:'Voice alarm, refuge calls and evacuation alerts',brief:'Three different systems that are easy to mix up on a drawing.',notes:[
'BS 5839-8:2023 is the voice alarm reference. It covers communicating emergency warnings and instructions by voice.',
'BS 5839-9:2021 is for emergency voice communication, such as a refuge outstation providing two-way communication. It does not decide whether a given building needs that system.',
'BS 8629:2019+A1:2023 covers evacuation alert systems for fire and rescue service use in buildings containing flats. Do not treat it as the building’s automatic fire detection system.'
],refs:['voice','evc','flats'],questions:[
 q('Which reference is the best starting point for an automated spoken evacuation message system?','BS 5839-8:2023','BS 5839-9:2021','BS 8629:2019+A1:2023','Voice alarms broadcast warnings and instructions; they are not the same as a two-way refuge communication system.','voice','evc'),
 q('An outstation lets someone at a refuge talk to the control point. Which reference covers the system type?','BS 5839-9:2021','BS EN 50172:2024','BS 5839-6:2019+A1:2020','This is an emergency voice communication function. The project fire strategy determines where provision is required.','evc'),
 q('A panel in a block of flats is provided for the fire and rescue service to issue evacuation alerts. What is it not a substitute for?','The building’s required fire detection and alarm provision','A set of written instructions for its intended operators','Its own documented commissioning check','An evacuation alert system has its own purpose and is not an automatic fire detection system.','flats')
]},
{ id:'lighting',title:'Emergency lighting and electrical work',brief:'Know where UK practice, lighting performance and wiring references fit.',notes:[
'Use BS 5266-1:2025 for UK emergency lighting practice alongside BS EN 1838:2024 for lighting performance and BS EN 50172:2024 for emergency escape lighting systems. The updated documents are complementary.',
'Where a design calls for measured lighting performance, a lamp turning on is not the whole test. Match the agreed acceptance checks to the route and conditions, and keep the results with the handover.',
'BS 7671:2018+A4:2026 is the current IET edition. The transition for the earlier edition with Amendments 2 and 3 ended on 15 October 2026. For new electrical work, check the current edition; do not change a live supply outside your competence or authority.'
],refs:['light','lux','escape','iet'],questions:[
 q('You need the emergency escape lighting performance criteria for a route. Which is the most direct reference?','BS EN 1838:2024','BS EN 50131-1:2006+A3:2020','BS 8418:2021','BS EN 1838 addresses the lighting performance. Read it with the UK application and system guidance.','lux','light','escape'),
 q('A spec being written now for new electrical installation work cites Amendment 3 only. What’s the current reference?','BS 7671:2018+A4:2026','BS 7671:2018+A2:2022 alone','BS 7671:2018 before amendments','The IET confirms Amendment 4 is current and the earlier transition ended on 15 October 2026.','iet'),
 q('An agreed emergency lighting acceptance check requires measurements at a staircase. The lamp lit, but nobody took the measurements. What goes in the record?','The function observed and the measurement still outstanding','All required checks passed','Copy readings from a different staircase','Record what was actually verified and keep the outstanding check visible. A basic function test is not proof of the specified performance.','lux','escape')
]},
{ id:'intruder',title:'Intruder alarms and monitored signalling',brief:'Separate system grade, alarm confirmation, the transmission path and ARC handling.',notes:[
'BS EN 50131-1 gives intruder and hold-up system requirements. PD 6662:2017 describes how the European standards are applied in the UK scheme. Grade and environmental suitability are different considerations, not a score assigned simply from the number of detectors.',
'BS 8243:2021 covers confirmed alarms in its scope: installations designed to generate confirmation, signalled to an alarm receiving centre (ARC) and requiring police response. Avoid treating a panel event or paired indications as proof of the agreed response.',
'BS EN 50136-1 covers alarm transmission system requirements. BS 9518 covers ARC processing. Think in stages: source event, transmission, receipt, then the agreed handling. Record exactly which stages the test established.'
],refs:['ukintruder','intruder','confirm','transmission','arc'],questions:[
 q('Which document describes the UK scheme for applying European intruder and hold-up standards?','PD 6662:2017','BS 5266-1:2025','BS EN 60839-11-1:2013','PD 6662 is the UK application scheme. BS EN 50131-1 remains a system-requirements reference.','ukintruder','intruder'),
 q('A monitored intruder system is designed to generate confirmed alarms for police response. Which UK code specifically addresses confirmation?','BS 8243:2021','BS EN 1838:2024','BS 5306-8:2023','The scope of BS 8243 fits that confirmation and response arrangement. Do not assume it applies to every audible-only installation.','confirm'),
 q('The log shows a test alarm, but nobody can confirm ARC receipt. What should the engineer report?','Local alarm observed; end-to-end receipt not verified','End-to-end monitoring passed','Cancel the ARC service','A panel log establishes a local event, not delivery or handling by the ARC. Arrange authorised verification and record the result separately.','transmission','arc')
]},
{ id:'video',title:'CCTV: useful images and lawful handling',brief:'Acceptance tests, detection-activated systems and UK data protection.',notes:[
'BS EN IEC 62676-4:2025 is the newer video surveillance application reference. The BSI foreword gives 30 November 2028 as the planned withdrawal date for the 2015 edition; check the documented basis rather than calling it already withdrawn. Start with what the system must achieve, then test recorded evidence in the lighting and scene conditions that matter.',
'BS 8418:2021 addresses detection-activated video surveillance within its scope. It is not the default reference for every standalone camera or recorder.',
'Where footage contains personal data, technical performance does not settle data protection. The ICO guidance covers purpose, access and retention; there is no universal UK GDPR CCTV retention period. Retention should be justified for the actual purpose.'
],refs:['cctv','remote','ico'],questions:[
 q('At handover, a daytime live image is sharp. The agreed use is to see sufficient detail in recordings overnight. Which check best answers the brief?','Review recorded overnight footage under representative conditions','Read the megapixel figure from the box','Approve it from the live daytime picture','Image usefulness depends on the outcome in actual conditions, including playback, not one daytime live view.','cctv'),
 q('Which reference specifically addresses detection-activated video surveillance within its scope?','BS 8418:2021','BS 5839-8:2023','BS 9251:2021','BS 8418 covers design through maintenance for detection-activated VSS in its scope.','remote'),
 q('A client asks for 30 days of CCTV footage because they heard that UK GDPR always requires it. What do you tell them?','Document and justify the period against the actual purpose','Keep footage for 30 days because it is the legal minimum','Keep all footage indefinitely by default','The ICO explains there is no prescribed minimum or maximum period applying to all CCTV under UK GDPR and the DPA 2018. Retention must be no longer than needed for the purpose.','ico')
]},
{ id:'doors',title:'Access control and fire interfaces',brief:'Test the actual door response rather than just a relay or reader.',notes:[
'BS EN 60839-11-1 covers electronic access control system and component requirements. Part 11-2 is the applications reference.',
'BS 7273-4:2015+A1:2021 concerns electrical arrangements for fire-related door release. A held-open fire door may need to release and shut, while a different door may need to unlock. Check which output and response the approved cause-and-effect schedule requires.',
'For authorised tests, record the stimulus, what each affected door actually did, any limitations and whether normal service was restored. A relay indication alone cannot establish that the door achieved the expected state.'
],refs:['access','accessGuide','doors'],questions:[
 q('What is the main reference here for the electrical arrangements that actuate a door release in a fire?','BS 7273-4:2015+A1:2021','BS EN 62676-4:2015','BS 9518:2021','Part 4 of BS 7273 addresses electrical release, unlock and opening arrangements in its scope.','doors'),
 q('The cause-and-effect schedule says a held-open fire door should release and close. The panel indicates the output operated, but the door stays open. What do you record?','Expected end-to-end action did not occur; record and escalate','Passed because the panel output lit','Passed because the reader accepted a fob','The result is judged by the actual scheduled response, not by an intermediate indication.','doors'),
 q('You are choosing a starting reference for electronic access control system and component requirements. Which fits?','BS EN 60839-11-1:2013','BS 8629:2019+A1:2023','BS 5306-3:2017','Part 11-1 covers access control requirements; Part 11-2 is the companion applications guide.','access','accessGuide')
]},
{ id:'suppression',title:'Sprinklers and portable extinguishers',brief:'Know the boundaries before you sign or advise.',notes:[
'BS EN 12845:2015+A2:2026 covers automatic sprinkler system design, installation and maintenance within its scope. BS 9251:2021 addresses domestic and residential sprinkler occupancies within its scope. Check the project’s actual use and specification; do not pick a standard solely from the building name.',
'BS 5306-8:2023 is the selection and positioning reference for portable fire extinguishers. BS 5306-3:2017 covers commissioning and maintenance. A revision project is not a published replacement.',
'A sprinkler waterflow indication on a fire panel is evidence about an interface, not a complete sprinkler maintenance or commissioning result. Keep the scope of the report honest.'
],refs:['sprinkler','residential','position','service'],questions:[
 q('Where do you start for a domestic sprinkler system that is within the residential code’s scope?','BS 9251:2021','BS 8243:2021','BS 5839-8:2023','BS 9251 is the domestic and residential sprinkler reference. The applicable scope and specification still need checking.','residential','sprinkler'),
 q('You are checking portable extinguisher selection and position, not servicing one. Which part directly covers that job?','BS 5306-8:2023','BS 5306-3:2017','BS EN 50172:2024','Part 8 covers selection and positioning. Part 3 deals with commissioning and maintenance.','position','service'),
 q('A sprinkler interface test correctly produced the agreed panel indication. Can you sign the entire sprinkler maintenance as complete on that basis?','No. Record the interface evidence and separate out the remaining scope','Yes, because the interface is the only relevant check','Yes, if the alarm was audible','The interface check only establishes that part of the test. Sprinkler system inspection and test work is a separate scope.','sprinkler','fire')
]},
{ id:'handover',title:'Final check: a messy handover',brief:'Work through a fictional mixed-use building without guessing.',notes:[
'Use a simple handover habit: expected outcome, observed outcome, limitation, who was told, and what action remains. Where systems interact, test the end result rather than assuming a relay or screen message proves it.',
'Watch list: draft BS 9996 concerns commissioning and maintenance of integrated fire safety systems. The announced consultation closes 6 January 2027. As of the course check date it is not a published standard, so this course does not score any draft clause as a requirement.'
],refs:['fire','doors','arc','draft','draftFia'],questions:[
 q('The ground floor has two alarm zones, and the handed-over plan shows only one. What should you do?','Flag the discrepancy, reconcile the plan with the verified zoning and record what remains unresolved','Assume the two zones can be combined by crossing out the legend','Sign it because the panel is in normal state','A healthy display is not evidence of a correct zone plan. Resolve or clearly report the mismatch against the current fire alarm reference and verified system records.','fire'),
 q('An alarm test identifies a failed door action, and you cannot verify ARC receipt before leaving. What belongs in the handover?','Separate the confirmed result, failed door action and unverified receipt; escalate through the agreed route','Mark both as passed because the panel logged an event','Leave both observations off the record until the next service','The operator needs to know exactly what did and did not work. A local event does not establish either physical door response or remote receipt.','fire','doors','arc'),
 q('Someone asks you to certify that a job complies with the December 2026 draft of BS 9996 as if it were final. What is the right response?','Distinguish the consultation draft from published requirements and confirm the actual project basis','Treat the draft as law because it is on the BSI site','Replace all existing published system references with it','A draft in public consultation may change. It is not a published standard and must not be presented as one.','draft','draftFia')
]}
];

export const workbook={
 basics:{
 goal:'Produce a job-basis record separating statutory duties, technical guidance and the agreed specification.',
 teaching:[
 ['Read the document number in full','The part number tells you which subject the document addresses. The year identifies its edition; a suffix such as +A1 identifies an amendment to read with that edition. A draft, an amendment to a standard and a published new edition are three different things. Check the publisher’s status and dates, not a search result title or the year printed on a loose drawing.'],
 ['Resolve competing instructions','On a refurbishment, the existing certificate, current publisher record and new work specification may name different editions. Write all three down and identify the exact scope being changed. Ask the design duty holder to resolve what applies to that scope. Do not rewrite past records or make one edition cover every part of a mixed system by default.'],
 ['Make the job basis traceable','Record the premises and UK nation, work boundary, technical document and amendment, design or risk-assessment reference, who resolved discrepancies, and the date. Flag unanswered questions before work or sign-off.']
 ],
 case:'A Manchester retail unit has a 2017 certificate. A 2026 extension drawing repeats the old edition, and the contract says to follow the latest applicable standard.',
 task:'Draft three entries: the existing design evidence, the current reference for the proposed extension and an open action.',
 model:'Existing system: retain the 2017 certificate as historical evidence. Extension: current publisher reference is BS 5839-1:2025. Open action: ask the design lead to confirm application to the proposed work and interfaces, then record their decision before acceptance.',
 refs:['law','fire','iet']
 },
 fire:{
 goal:'Separate system objective, coverage, zoning, equipment compatibility and acceptance evidence.',
 teaching:[
 ['Start with the design objective','M is manual initiation; L categories address life safety and P categories property protection. Do not read the label as a list of exact detector positions. Take the stated category, protected areas, evacuation strategy and known variations from the approved design. Ask the designer to resolve any mismatch.'],
 ['Read the drawing and panel together','A zone is an area grouping used to locate an event; a loop is a circuit and can serve devices from several zones. Address, allocated zone and location text are different evidence. Compare the relevant event with the drawing and schedule; if a device address and plan label disagree, do not assume which is correct.'],
 ['Check the 2025 changes deliberately','Start with the design notes for variations, the zone information, and the conditions around call-point locations. The 2025 revision also clarifies work on extensions and modifications. Cross-check the exact recommendations with the published standard. For new work, record design, installation and commissioning evidence in the proper scope rather than treating a panel reset as acceptance.']
 ],
 case:'An office has one physical loop. Its ground floor is divided into two detection zones. The handover drawing labels the west wing as east; the engineer has not verified which source is correct.',
 task:'List what you could establish from a controlled authorised test and what stays open until it is reconciled.',
 model:'Verify the physical test point, displayed address and zone, and relevant signals under the agreed test arrangements. Record both sources, mark the zone information mismatch and refer it to the responsible party for reconciliation. Do not amend the as-fitted drawing or report a clean handover based on a guess.',
 refs:['fire','fireChanges','home','compatibility']
 },
 evacuation:{
 goal:'Recognise three different life-safety systems and select the appropriate acceptance evidence.',
 teaching:[
 ['Identify who initiates and who receives the message','Voice alarm generally sends emergency instructions to people in the building. Refuge communication enables a conversation between an outstation and a control point. An evacuation alert system covered by BS 8629 is provided for the fire and rescue service to issue alerts. Equipment can look similar while serving a very different purpose.'],
 ['Check the result against the design','For a voice alarm, verify the agreed message and affected area, and confirm required performance checks are documented. For refuge communication, distinguish a call indication from successful communication. For an evacuation alert system, use the approved design and prescribed test arrangements, not a fire alarm demonstration as a substitute.'],
 ['Keep records separate','For each system identify who can operate it, which area or outstation was tested, what the expected response was, and what evidence is outstanding. If the tests depend on another contractor, note whether their result was witnessed or only reported.']
 ],
 case:'In a sheltered housing handover, one sheet says “speakers passed” and a second says “refuge panel lit”. There are no location or test details.',
 task:'Write two follow-up questions that would establish what was actually tested.',
 model:'Voice alarm: which message and distribution areas were checked against the approved design, and where is the performance record? Refuge communication: which outstations were tested and was intelligible two-way communication checked, or only the call light?',
 refs:['voice','evc','flats']
 },
 lighting:{
 goal:'Build a simple emergency-lighting evidence record without treating operation as proof of performance.',
 teaching:[
 ['Separate the three checks','An operational check shows that equipment responds as expected under the test arrangement. A duration check addresses how long the equipment continues to operate. A lighting performance check addresses whether the design criteria for the relevant area are achieved. One does not establish the others.'],
 ['Read the job specification before testing','Identify the route, area or safety point to be covered. Check the design and equipment records for the agreed tests and evidence. If a measurement is required, identify the test location and method from the specification and use suitable equipment. Never infer a lighting value from a photo or divide a fitting’s lumen rating across the floor.'],
 ['Write the result so someone can act on it','Record fitting or route identity, test conditions, actual result, any limits such as inaccessible fittings or missing records, and the person dealing with follow-up. Electrical isolation and supply work must stay within the authorised scope and competence for the job.']
 ],
 case:'On an escape stair a fitting lights on test. The project requires a duration record and a measured lighting check. Neither is available.',
 task:'Write a sample entry without marking the whole stair as passed.',
 model:'Stair S1, fitting E-04: operation observed during the agreed function test. No duration record seen; lighting measurement not performed on this visit. Both remain outstanding; referred to the project lead. No overall acceptance recorded.',
 refs:['light','lux','escape','iet']
 },
 intruder:{
 goal:'Explain the purpose of grade, environment, confirmation and end-to-end monitoring without mixing them up.',
 teaching:[
 ['Read the Grade and environmental information separately','A grade relates to security requirements. Environmental classification concerns where equipment is suitable to operate. A change from an indoor to an exposed installation needs an environmental review even if the project’s security grade has not changed. A certified component on its own does not prove the system is correctly designed.'],
 ['Follow the event through the chain','A local event, an alarm sent by the transmission equipment, receipt at the ARC and the response action are distinct things. Work through each in order, using agreed arrangements with the responsible parties. Reconcile events by time, identity and type rather than assuming a generic acknowledgement proves every intended path or response.'],
 ['Record the limitations','If a caller can confirm receipt only, say so. If confirmation logic or a specific response was not included in the authorised test, mark it not verified. Do not claim an emergency service response was tested or arranged without explicit evidence.']
 ],
 case:'A detector in an outbuilding is being replaced. The engineer is told its security grade is right. The panel logs the test, but the ARC record is unavailable.',
 task:'Identify two separate things still to verify.',
 model:'Check that the device is suitable for the outbuilding’s actual environment as well as the system grade. Record the local event, but keep remote receipt and response separate and unverified until there is matched ARC evidence.',
 refs:['ukintruder','intruder','confirm','transmission','arc']
 },
 video:{
 goal:'Turn a CCTV requirement into a playback test and hand over privacy questions separately.',
 teaching:[
 ['Describe the scene before counting pixels','Start with the purpose: which subject, which area, at what times and under what conditions? Set the agreed image requirement with the designer. Lens, angle, movement, installation height and light all affect the result. A pixel count alone cannot demonstrate a usable recorded image.'],
 ['Check the evidence a user will actually need','Use a lawful, authorised test subject and representative conditions. Compare live view, recorded playback and usable export where these form part of the agreed handover. If night performance is needed and you have only tested in daytime, record a partial result, not a pass. Check any stated detection-activated service separately.'],
 ['Protect the data in the test itself','The organisation needs a justified purpose, access limited to authorised people, and a retention period justified by that purpose. Avoid sending real identifying footage around merely to prove a training point. Refer uncertainties about purpose, audio or monitoring third-party areas to the person responsible for the system.']
 ],
 case:'A depot wants useful recorded images at the gate after dark. At daytime handover the client asks you to copy test footage to a personal messaging account.',
 task:'Write one acceptance test and one data-handling decision.',
 model:'Arrange an authorised after-dark playback check at the gate against the agreed task, keeping any untested condition open. Do not casually send identifiable footage to a personal account: use the organisation’s authorised method and record only what is needed.',
 refs:['cctv','remote','ico']
 },
 doors:{
 goal:'Read a cause-and-effect row and distinguish the commanded output from the physical door result.',
 teaching:[
 ['Read the row before the test','Identify the initiating event, the exact controlled door, the expected physical state and how normal service is to be restored. An access-controlled escape door and a held-open fire door may need different actions. Use the approved design and test permissions; never assume every door must unlock or every door must shut.'],
 ['Observe the end device','For the scheduled scenario, distinguish alarm indication, output command, physical movement and confirmed final state. If a fire-resisting door should close but does not, an output success may still be useful diagnostic evidence, but the end-to-end test has not passed. Do not override a real life-safety interface without authority.'],
 ['Include recovery','Identify who is responsible for restoring the system and what evidence verifies it is back in the agreed normal condition. Report failed or skipped actions immediately to the responsible person according to site arrangements, rather than leaving them buried in the job notes.']
 ],
 case:'Door FD12 is normally held open and is expected to release and close on the agreed fire event. The output operates. FD12 moves but does not reach the closed position.',
 task:'Write an evidence line that someone else could use.',
 model:'FD12, scheduled fire event: output indicated; leaf released and moved; fully closed state not achieved. End-to-end result failed. Report to site lead, record the agreed interim arrangements and retest after rectification. Report restoration separately.',
 refs:['access','accessGuide','doors','fire']
 },
 suppression:{
 goal:'Separate alarm interface evidence from suppression acceptance and select the relevant extinguisher reference.',
 teaching:[
 ['Define where the interface ends','The suppression contractor’s responsibilities and the fire alarm contractor’s responsibilities may meet at an agreed interface. Read the test method and cause-and-effect schedule before work. Record precisely whether you observed the initiating condition, its contact or signal, the panel indication and downstream actions.'],
 ['Do not infer suppression performance from a signal','A fire alarm display may establish receipt and mapping of a waterflow test signal; it cannot establish water supply performance, coverage, or the condition of the complete sprinkler installation. Refer those checks to the responsible competent party and retain the separate record.'],
 ['Keep portable extinguisher scopes clear','Selection and positioning answer what is provided and where; commissioning and maintenance answer whether the installed equipment has been checked appropriately. Neither a tidy equipment inventory nor a new label is a substitute for the documented work.']
 ],
 case:'The sprinkler contractor witnesses a waterflow test. FINDR’s fictional alarm log reads “Sprinkler East”, as expected. No suppression maintenance record has been supplied.',
 task:'Write the strongest defensible statement for your alarm handover.',
 model:'Under the agreed test, the alarm panel received and displayed the East sprinkler interface indication. List any independently observed follow-on responses separately. Whole-system sprinkler commissioning or maintenance was not verified under this alarm visit.',
 refs:['sprinkler','residential','position','service','fire']
 },
 handover:{
 goal:'Give a short, defensible handover covering agreed design, observed evidence and open safety issues.',
 teaching:[
 ['Use an acceptance matrix','Use one row per expected effect: scenario, target, expected result, observed result, result status and responsible person for anything outstanding. Put absent evidence in a separate status from a witnessed failure. If someone provides evidence later, record the source, date and exact scope rather than overwriting what you witnessed.'],
 ['Prioritise important gaps without speculating','A wrong zone plan, a door that does not act as scheduled, a missing communications result and a missing third-party certificate are distinct gaps. Tell the responsible person what happened and identify what the project needs next. A draft on integrated testing does not take precedence over a published reference or agreed requirement.'],
 ['Know when to leave a job open','A well-written unverified or failed result is more useful than a speculative pass. Document the temporary arrangements agreed by authorised site parties, who owns the next action and whether the system returned to its normal condition.']
 ],
 case:'The first floor has two zones. A call point displays the intended zone; the floor plan is wrong. One held-open door fails to close. The ARC confirms one receipt but a second required signal was not tested.',
 task:'Write three distinct results and identify what the client should not be told.',
 model:'Zone indication observed; zone plan reconciliation outstanding. Door: scheduled action failed; refer immediately under site procedure. ARC: receipt for the first signal confirmed, second not tested. Do not state the system passed end-to-end or that the untested signal failed.',
 refs:['fire','doors','arc','draft','draftFia']
 },
};

export const finalQuestions=[
 q('A new project in Wales reuses a fire safety template headed “Scottish duties”. What is the first correction to make?','Identify the jurisdiction and use government guidance for duties in Wales','Keep the template because building standards are interchangeable across the UK','Remove all statutory references and use only a panel manual','The legal framework is jurisdiction-specific; the technical document is a distinct choice.','law'),
 q('A revised office floor plan contains two zones, but the installed diagram still shows one. The panel is normal. Which evidence is still needed?','Reconciled zone information that reflects the verified installation','A photograph of the panel’s normal display','A fresh intruder alarm certificate','A normal display does not prove zone information is adequate or correct. Check the conditional recommendations in the current reference.','fire','fireChanges'),
 q('A block has standalone domestic detection within a flat and a distinct building evacuation-alert system for fire service use. Which pair applies to those two purposes?','BS 5839-6 and BS 8629','BS 5839-8 and BS 5839-9','BS 5306-3 and BS 5306-8','A domestic alarm and an evacuation-alert system have different intended purposes. Confirm the actual agreed building scope separately.','home','flats'),
 q('During a refuge test the controller shows a call, but the two people cannot talk. What should be recorded?','Call indication observed; two-way communication did not work','Pass because a call light came on','Not applicable because the voice evacuation speakers can work','The indication alone is not evidence of the two-way communication function.','evc'),
 q('The existing emergency lighting record contains a satisfactory measured reading. No duration test was done where required. What is the best entry?','Lighting reading recorded; duration not verified','Full pass based on the light level','Duration failed, regardless of whether it was tested','The measurement and duration check answer different questions. Not tested is not the same as failed.','light','lux','escape'),
 q('A contractor offers an electrical certificate for new work against the superseded Amendment 3 edition. Which publisher should you check for the transition and current edition?','The IET Wiring Regulations edition checker','The ICO CCTV guide','The manufacturer’s intruder detector manual','The IET confirms the previous transition ended on 15 October 2026 and gives the current reference.','iet'),
 q('A monitored hold-up project has an agreed confirmation requirement. Which pairing covers confirmation and general transmission requirements respectively?','BS 8243 and BS EN 50136-1','PD 6662 and BS EN 1838','BS 9518 and BS 5839-6','The confirmation design and the technical transmission requirements are separate parts of the system.','confirm','transmission'),
 q('A CCTV contract needs usable exports at dusk. The live daytime image passed. What next?','Test representative dusk recordings and an authorised export against the brief','Treat the daytime live result as approval of recording and export','Increase the retention period instead of testing the recording','The acceptance check should match the required conditions and how evidence will actually be used.','cctv','ico'),
 q('A door’s reader and normal access work, but the agreed fire test does not unlock it. How should the two results be recorded?','Normal access observed; separate fire-release action failed','Full pass because cards work','The fire-release action is automatically outside scope','Normal access and a scheduled life-safety release are distinct outcomes.','access','doors'),
 q('A visit only checks newly supplied extinguisher types and positions. Which reference best fits the visited scope?','BS 5306-8:2023','BS 5306-3:2017 alone','BS EN 12845:2015+A2:2026','Selection and positioning are different from commissioning or servicing. Record only work actually completed.','position','service'),
 q('An alarm engineer is given the expected waterflow signal but did not witness any suppression-side testing. What can they confirm after a successful alarm test?','The observed alarm-side response, not that suppression passed commissioning','The entire sprinkler system passed commissioning','The water supply capacity without measurements','Evidence has a boundary. The signal and its handling can be evidenced, but cannot prove wider sprinkler performance.','sprinkler','fire'),
 q('Which source would establish that BS 9996 has become a published standard, rather than just that a comment period ended?','A BSI publication record identifying the issued standard','A screenshot showing the draft consultation closed','An installer’s note saying it is expected soon','Publication must be verified with the publisher. A scheduled or completed consultation is not publication.','draft','draftFia')
];
