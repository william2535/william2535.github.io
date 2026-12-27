// Each row follows the words in one lesson slide, including the exercise
// and handover. A <, > or = sends that phrase to the corresponding part
// of the evidence drawing. All other cues point to the words themselves.
// Offsets come from the original text, never from an assumed speaking rate.
export const phrases={
 basics:[
  'older certificate|new specification|BSI listing|different editions|before work',
  'historical evidence|scope|latest publication|design lead|project basis|Record the decision',
  'premises|system type|job scope|UK nation|GOV.UK|Scottish|Northern Irish|BS number|legislation',
  'year|amendments|number|publisher record|project specification|installation records|new edition|existing system',
  'right reference|record or escalate|actual standard|site fire strategy|agreed specification|competent person|live sign-off',
  'part number|subject|year|edition|+A1|amendment|draft|amendment|new edition|publisher’s status|search result|loose drawing',
  'refurbishment|existing certificate|publisher record|new work specification|all three|exact scope|design duty holder|past records|mixed system',
  'premises|UK nation|work boundary|technical document|amendment|risk-assessment|discrepancies|date|unanswered questions',
  'retail unit|<2017 certificate|>2026 extension|old edition|contract|latest applicable standard|existing design|current reference|open action',
  'Existing system|2017 certificate|historical evidence|Extension|BS 5839-1:2025|Open action|design lead|proposed work|interfaces|record their decision'
 ],
 fire:[
  'loop|detection zone|address|location text|drawing',
  'loop|physical circuit|zone|locate an event|address|device|actual device|intended zone|test evidence|records',
  'BS 5839-1:2025|non-domestic premises|2017 edition|2025 edition|call-point siting|extensions|modifications|departures|variations|published edition|actual conditions|old rule of thumb',
  'Clause 6|zone information|multiple zones|departure|not be accepted|Clause 19.4|call points|different zones|same stairway|design check|retrofit',
  'BS 5839-6:2019+A1:2020|domestic premises|flats|mixed uses|particular system|areas served|street address',
  'BS EN 54|individual parts|components|system topics|component marking|whole design|product combination|installation|commissioning',
  'M is manual|L categories|life safety|P categories|property protection|detector positions|stated category|protected areas|evacuation strategy|known variations|designer|mismatch',
  'zone|area grouping|loop|circuit|several zones|Address|allocated zone|location text|event|drawing|schedule|device address|plan label|do not assume',
  'design notes|variations|zone information|call-point locations|2025 revision|extensions|modifications|published standard|new work|design|installation|commissioning|panel reset|acceptance',
  '=one physical loop|two detection zones|handover drawing|<west wing|>east|not verified|authorised test|stays open',
  'physical test point|displayed address|zone|relevant signals|test arrangements|both sources|zone information|responsible party|reconciliation|as-fitted drawing|clean handover'
 ],
 evacuation:[
  'voice alarm|refuge communication|evacuation alert system|fire and rescue services',
  'Voice alarm|warnings|instructions|occupants|Refuge communication|outstation|control point|evacuation alert system|fire and rescue services|issue alerts',
  'BS 5839-8:2023|voice alarm|emergency warnings|instructions by voice',
  'BS 5839-9:2021|emergency voice communication|refuge outstation|two-way communication|given building',
  'BS 8629:2019+A1:2023|evacuation alert systems|fire and rescue service|flats|automatic fire detection',
  'Voice alarm|emergency instructions|Refuge communication|conversation|outstation|control point|evacuation alert system|BS 8629|fire and rescue service|issue alerts|different purpose',
  'voice alarm|agreed message|affected area|performance checks|refuge communication|call indication|successful communication|evacuation alert|approved design|test arrangements|fire alarm demonstration',
  'who can operate|area|outstation|expected response|evidence|another contractor|witnessed|reported',
  'sheltered housing|<speakers passed|>refuge panel lit|no location|test details|follow-up questions|actually tested',
  'Voice alarm|message|distribution areas|approved design|performance record|Refuge communication|outstations|two-way communication|call light'
 ],
 lighting:[
  'three separate claims|emergency lighting|one cannot prove',
  'Operation|duration|lighting performance|light and stay on|specified lighting performance|route',
  'BS 5266-1:2025|UK emergency lighting|BS EN 1838:2024|lighting performance|BS EN 50172:2024|escape lighting|complementary',
  'measured lighting performance|lamp turning on|whole test|acceptance checks|route|conditions|results|handover',
  'BS 7671:2018+A4:2026|IET edition|transition|Amendments 2 and 3|15 October 2026|new electrical work|current edition|live supply|competence|authority',
  'operational check|equipment responds|test arrangement|duration check|how long|lighting performance|design criteria|relevant area|others',
  'route|area|safety point|design|equipment records|agreed tests|measurement|test location|method|specification|suitable equipment|lighting value|photo|lumen rating',
  'fitting|route identity|test conditions|actual result|inaccessible fittings|missing records|follow-up|Electrical isolation|supply work|authorised scope|competence',
  'escape stair|<fitting lights|>duration record|measured lighting check|Neither|sample entry|whole stair',
  'Stair S1|fitting E-04|operation observed|function test|No duration record|lighting measurement|not performed|outstanding|project lead|No overall acceptance'
 ],
 intruder:[
  'local event|monitored response|local test log|on its own',
  'Local initiation|transmission|receipt|agreed handling|response|local log|locally recorded event',
  'BS EN 50131-1|intruder|hold-up|PD 6662:2017|European standards|UK scheme|Grade|environmental suitability|number of detectors',
  'BS 8243:2021|confirmed alarms|generate confirmation|alarm receiving centre|police response|panel event|paired indications|agreed response',
  'BS EN 50136-1|alarm transmission|BS 9518|ARC processing|source event|transmission|receipt|agreed handling|test established',
  'grade|security requirements|Environmental classification|suitable to operate|indoor|exposed installation|environmental review|security grade|certified component|correctly designed',
  'local event|transmission equipment|receipt at the ARC|response action|agreed arrangements|responsible parties|time|identity|type|generic acknowledgement|path or response',
  'receipt only|confirmation logic|specific response|authorised test|not verified|emergency service response|explicit evidence',
  'detector|outbuilding|security grade|<panel logs|>ARC record|unavailable|still to verify',
  'device|actual environment|system grade|local event|remote receipt|response|unverified|matched ARC evidence'
 ],
 video:[
  'CCTV acceptance test|camera works|identifiable footage',
  'intended image task|representative scene conditions|playback|authorised export|identifiable footage|handling arrangements',
  'BS EN IEC 62676-4:2025|video surveillance|BSI foreword|30 November 2028|withdrawal date|2015 edition|documented basis|must achieve|recorded evidence|lighting|scene conditions',
  'BS 8418:2021|detection-activated|video surveillance|standalone camera|recorder',
  'personal data|technical performance|data protection|ICO guidance|purpose|access|retention|no universal|retention period|actual purpose',
  'purpose|subject|area|times|conditions|image requirement|designer|Lens|angle|movement|installation height|light|pixel count|usable recorded image',
  'authorised test subject|representative conditions|live view|recorded playback|usable export|agreed handover|night performance|daytime|partial result|detection-activated',
  'justified purpose|access|authorised people|retention period|identifying footage|training point|purpose|audio|third-party areas|person responsible',
  'depot|recorded images|gate|>after dark|<daytime handover|copy test footage|personal messaging account|acceptance test|data-handling decision',
  'authorised|after-dark playback|gate|agreed task|untested condition|identifiable footage|personal account|authorised method|what is needed'
 ],
 doors:[
  'evidence|door-related|cause-and-effect test|pass',
  'authorised input|expected output|door state|schedule|physical outcome|limitations|restoration',
  'BS EN 60839-11-1|electronic access control|component requirements|Part 11-2|applications reference',
  'BS 7273-4:2015+A2:2023|electrical arrangements|fire-related door release|held-open fire door|release and shut|different door|unlock|output|response|cause-and-effect schedule',
  'authorised tests|stimulus|affected door|limitations|normal service|relay indication|expected state',
  'initiating event|controlled door|physical state|normal service|escape door|held-open fire door|different actions|approved design|test permissions|unlock|shut',
  'scheduled scenario|alarm indication|output command|physical movement|final state|fire-resisting door|output success|diagnostic evidence|end-to-end test|not passed|life-safety interface|authority',
  'responsible|restoring the system|evidence|normal condition|failed or skipped|responsible person|site arrangements|job notes',
  'Door FD12|held open|release and close|fire event|<output operates|>FD12 moves|=does not reach|evidence line',
  'FD12|fire event|output indicated|leaf released|fully closed state|not achieved|End-to-end result failed|site lead|interim arrangements|retest|restoration'
 ],
 suppression:[
  'sprinkler input|panel|sprinkler performance',
  'input|alarm-side indication|stimulus tested|sprinkler coverage|water supply performance|complete commissioning',
  'BS EN 12845:2015+A2:2026|automatic sprinkler|design|installation|maintenance|BS 9251:2021|domestic and residential|actual use|specification|building name',
  'BS 5306-8:2023|selection|positioning|portable fire extinguishers|BS 5306-3:2017|commissioning|maintenance|revision project|published replacement',
  'sprinkler waterflow|fire panel|interface|sprinkler maintenance|commissioning result|scope',
  'suppression contractor|fire alarm contractor|agreed interface|test method|cause-and-effect schedule|initiating condition|contact or signal|panel indication|downstream actions',
  'fire alarm display|receipt|mapping|waterflow test signal|water supply performance|coverage|complete sprinkler installation|competent party|separate record',
  'Selection|positioning|provided and where|commissioning|maintenance|installed equipment|equipment inventory|new label|documented work',
  'sprinkler contractor|<waterflow test|alarm log|>Sprinkler East|No suppression maintenance|defensible statement|alarm handover',
  'agreed test|alarm panel|received and displayed|East sprinkler|follow-on responses|Whole-system sprinkler|commissioning|maintenance|not verified'
 ],
 handover:[
  'hand over|failed door action|untested alarm path',
  'separately|witnessed failure|not tested|expected|observed outcome|responsible person|next action|owner',
  'handover habit|expected outcome|observed outcome|limitation|who was told|action remains|systems interact|end result|relay|screen message',
  'draft BS 9996|commissioning|maintenance|integrated fire safety|consultation|6 January 2027|course check date|not a published standard|draft clause',
  'one row|scenario|target|expected result|observed result|result status|responsible person|absent evidence|witnessed failure|evidence later|source|date|exact scope|what you witnessed',
  'wrong zone plan|door|missing communications result|third-party certificate|responsible person|project needs next|draft|integrated testing|published reference|agreed requirement',
  'unverified|failed result|speculative pass|temporary arrangements|authorised site parties|next action|normal condition',
  'first floor|two zones|<call point displays|>floor plan|held-open door|fails to close|ARC|one receipt|second required signal|not tested|three distinct results',
  'Zone indication|zone plan|outstanding|Door|action failed|site procedure|ARC|first signal|second not tested|passed end-to-end|untested signal'
 ],
 certification:[
  'sets the scheme|certifies a provider|verify|awarding work',
  'BAFE|scheme criteria|register|certification body|organisation|current listing|certification scope|contracted activity',
  'scheme|British Standard|SP203-1|organisational requirements|fire detection|fire alarm|BS 5839-1|non-domestic|BAFE|2025 edition|SP203-1|exact scope|project basis',
  'BAFE|SSAIB|licensed bodies|SP203-1|SSAIB certificate|different discipline|registration or scope|company’s registration|assessed scope|particular job',
  '<website|BAFE logo|>quote|different legal entity|design|installation|relying on the claim',
  'actual organisation|each activity|live register|Design|Installation scope|discrepancy|bidder|handover evidence'
 ],
 modules:[
  'four modules|example of evidence',
  'Design|design basis|drawings|Installation|what was fitted|Commissioning/Handover|functional checks|Maintenance|inspection|servicing|defect records|certificate checklist',
  'independently scoped|maintenance-only|design|installation|commissioning|protected areas|interfaces|work packages|design|fitting|acceptance checks|ongoing maintenance',
  'electrical installation|subcontracting|conditional exception|blanket permission|commissioning|current scheme|certifying body|actual arrangement',
  '<regular service contractor|extend the alarm|>new wing|SP203-1|<Maintenance only',
  'Design|Installation|Commissioning/Handover|maintenance|organisations|appropriate scope|extension|maintenance handover'
 ],
 evidence:[
  'job record|traceable|not evidence',
  'site|scope|test stimulus|expected outcome|observed|who performed|limitations|actions|not evidence|required qualification|Lead Individual',
  'BAFE|Level 3|qualification evidence|SP203-1|Lead Individuals|certification body|course content|module|BS 5839-1|generic award|certificate of attendance|suitability',
  'design intent|fitted equipment|demonstrated outcomes|local event|downstream interface|remote receipt|uncertainty|action ownership',
  '2025 call-point cover|new recommendation|automatic blanket retrofit|site conditions|applicable requirements|planned changes|competent party',
  'shop extension drawing|existing records|<panel shows|>linked door action|remote receipt|unconditional sign-off',
  'drawing discrepancy|panel indication|two unverified outcomes|follow-up|end-to-end acceptance'
 ],
 'job-certificates':[
  'BAFE register entry|ordinary service sheet|Certificate of Compliance|whole job',
  'No|scope|scheme certificate|British Standard|job evidence|service sheet|whole-project',
  'Clause 16|SP203-1|full system|modular|maintenance|modification|British Standard certificates|actual scope|type of job|right logo',
  'whole-system|Certificate of Compliance|certification body|traceable unique number|one certificated organisation|design|installation|commissioning/handover|full project certificate|satisfactory commissioning|work is split',
  'Three providers|design|installation|commissioning|BAFE logo|<installer’s form|>entire project’s certificate|right response',
  'scope|responsibilities|British Standard records|certification body|correct scheme route|installation evidence|whole-project compliance'
 ],
 boundaries:[
  'emergency lighting|fire-risk assessment|fire-service evacuation alert|portable extinguisher|scheme names',
  'SP203-4|SP205|SP207|SP101|activity|scope|SP203-1',
  'SP203-4|emergency lighting|SP207|evacuation alert systems|fire and rescue service|flats|SP205|fire risk assessment|scope checks',
  'SP203-1|Grade A|domestic option|SP101|organisations|technicians|portable extinguishers|exact provider|technician evidence|DS301|domestic scheme|specific system|premises|block of flats',
  'mixed-use building|<communal alarm|>emergency lighting|fire-service evacuation alert|fire risk assessment|<SP203-1 Maintenance',
  'four services|who is doing each|SP203-1 module|alarm work|SP203-4|SP207|SP205|Maintenance|new alarm system design|commissioning'
 ],
 scope:[
  'two separate records|firm|finished installation',
  'organisation listing|schedule|installation-specific|Certificate of Conformity|technical job evidence',
  'SSAIB|particular activities|legal entity|supplier directory|certification scope|requested discipline|Intruder|video surveillance|access control',
  'company schedule|organisation’s activities|Certificate of Conformity|that job|underlying job evidence|audit finding|specific problem|real evidence|same mistake',
  'quote|<intruder|>cameras|access control|contractor’s schedule|<only intruder|evidence note',
  'Intruder scope|CCTV|access scope|not evidenced|current schedule|each discipline|providers|relevant scope|job documents'
 ],
 'ssaib-intruder':[
  'local alarm|remote handling|unverified|record',
  'local event|observed|monitoring unverified|next action|app notification|remote handling|police response',
  'agreed specification|risk considerations|SSAIB’s scheme|design|installation|commissioning|maintenance|monitoring|competence|records|samples of actual work',
  'approved changes|agreed design|handover|as-fitted work|test results|limitations|maintenance arrangements|customer documentation|clear panel display',
  'monitored alarm|log entry|<client app notification|>no ARC record|acceptance result',
  'Local event|client app notification|remote receipt|handling|not established|authorised verification|responsible parties|requirement open'
 ],
 'video-access':[
  'camera live view|card reader beep|proper outcome test',
  'recorded video|scene task|doors|physical action|reader|controller indications',
  'CCTV|image must show|conditions|playback|export|daytime live image|moving subject|overnight playback',
  'access control|physical result|credential indication|intermediate step|normal access|fire-related interface|separate evidence|authorised testing|approved design',
  '<camera|midday|>overnight recordings|linked door test|output light|remains open',
  'Daytime live view|controller output|overnight playback|physical door action|verification'
 ],
 monitoring:[
  'three things|customer|police response',
  'actual certification|installation evidence|monitoring centre|applicable scope|contracted service|police force arrangements|URN/response status',
  'ARC|alarm signals|RVRC|transmitted video|response arrangements|local recorder|remote video service|ARC event|untested handling',
  'Installation certification|customer certificate|application|police response|Unique Reference Number|current response status|guarantee attendance|force policy|authorised parties',
  'quote|police response|monitoring record|<one alarm was received|no current URN|>response-status confirmation|tell the client',
  'event receipt|Police response|not confirmed|authorised provider|force arrangements|URN|current status'
 ],
 'fire-crossovers':[
  'SP203-1|provider’s|SSAIB-issued schedule',
  'BAFE|scheme|SSAIB|certify organisations|modules|scope|current certification',
  'SSAIB|certification body|BAFE SP203-1|design|installation|commissioning/handover|maintenance|scope|intruder listing|fire module',
  'Emergency lighting|portable extinguisher|fire risk assessment|evacuation alert systems|separate BAFE schemes|each scope|work package|handover responsibility',
  '<BAFE SP203-1 Maintenance|SSAIB|quote|>new fire alarm design|emergency lighting installation|evidenced',
  'fire alarm maintenance|separately scoped|fire alarm design|emergency lighting installation|current certification'
 ]
};

// The first three pairs cover the draft entries and reasons in file order,
// the fourth is the incoming evidence and its explanation. Remaining pairs
// cover scenario prompts and feedback. No cue ever selects an answer button.
export const reviews={
 basics:[
  ['certificate|earlier installation','year|certificate|earlier work|part of the job'],
  ['extension drawing|updated the edition','second sentence|newer drawing|old edition'],
  ['design lead|edition|extension','No decision|design lead|contract clause|recorded decision|evidence'],
  ['signed decision|design lead|edition|proposed extension|interfaces','decision|new work|earlier certificate|original system'],
  ['England|workplace job|Scotland|statutory fire safety duties','Legislation|duties|jurisdiction|government guidance|nation|technical references'],
  ['drawing|non-domestic alarm|BS 5839-1:2017|adopting that reference','BSI|2025 edition|replacement|conflict|resolved|agreed design'],
  ['customer|passing this course|certify a design|course actually do','practice score|legal compliance|professional competence|real installation']
 ],
 fire:[
  ['east label|keep','drawing|location|disagree|which source'],
  ['two detection zones|loop','one physical loop|two detection zones|yellow route|both areas'],
  ['engineer|verified|correct wing','file|verification|yet to happen|discrepancy'],
  ['reconciled site record|west wing|east label|error','verified location|east label|conflict'],
  ['standalone detection|alarm design|conventional office|main system code','Part 1|non-domestic|Part 6|domestic|Part 9|emergency voice communication'],
  ['self-contained house|domestic fire alarm|Which part','Part 6|domestic system|BS 8629|evacuation-alert'],
  ['replacement device|EN 54|compatibility information|next step','Product conformity|compatibility|specific combination|system|manufacturer evidence'],
  ['new design|different fire zones|shared stairway|manual call point|shared landing|checked','2025 revision|call-point siting|shared-stairway|actual design|clause 19.4|old detail']
 ],
 evacuation:[
  ['handover sheets|tested locations','Both entries|lack locations|general statement|area'],
  ['caller|refuge panel|hear each other','lit panel|visual observation|no account|conversation|either direction'],
  ['recorded|refuge panel|lit up','exact limit|second entry|wording|successful call'],
  ['outstation record|caller heard|operator could not hear','one direction|earlier light|intelligibility'],
  ['reference|automated spoken|evacuation message','Voice alarms|warnings|instructions|two-way|refuge communication'],
  ['outstation|refuge|control point|reference|system type','emergency voice communication|fire strategy|provision'],
  ['panel|block of flats|fire and rescue service|evacuation alerts|substitute','evacuation alert system|own purpose|automatic fire detection']
 ],
 lighting:[
  ['fitting|came on|test','direct observation|operation|record'],
  ['fitting|full required time','duration result|missing|light coming on|went out'],
  ['file|lighting measurement','project|measurement|neither record'],
  ['timed record|fitting|full specified duration','duration question|stair measurement|separate gap'],
  ['emergency escape lighting|performance criteria|route|direct reference','BS EN 1838|lighting performance|UK application|system guidance'],
  ['spec|electrical installation work|Amendment 3|current reference','IET|Amendment 4|current|earlier transition|15 October 2026'],
  ['emergency lighting|measurements|staircase|lamp lit|nobody took|record','actually verified|outstanding check|function test|specified performance']
 ],
 intruder:[
  ['replacement|suitable|conditions|outbuilding','claim|grade|no evidence|actual environment'],
  ['receiving centre record|available','file|ARC record|unavailable'],
  ['local event|panel log','local panel|test|separate|receiving centre'],
  ['product record|verified conditions|outbuilding|device|suitable|environment','environmental suitability|missing ARC record'],
  ['document|UK scheme|European intruder|hold-up standards','PD 6662|UK application scheme|BS EN 50131-1|system-requirements'],
  ['monitored intruder system|confirmed alarms|police response|UK code|confirmation','BS 8243|confirmation|response arrangement|audible-only installation'],
  ['log|test alarm|nobody can confirm|ARC receipt|report','panel log|local event|delivery|handling|ARC|authorised verification|result']
 ],
 video:[
  ['agreed task|daytime live view','brief|useful recordings|gate|after dark|time|evidence'],
  ['client|copy|personal messaging account','request only|no evidence|approved transfer route'],
  ['recording|useful detail|night','handover|day|no representative|night playback'],
  ['authorised night playback|gate detail|cannot be made out','condition|checked|detail was missing|observed shortfall'],
  ['handover|daytime live image|agreed use|sufficient detail|recordings overnight|brief','Image usefulness|outcome|actual conditions|playback|daytime live view'],
  ['reference|detection-activated|video surveillance|scope','BS 8418|design|maintenance|detection-activated VSS'],
  ['30 days|CCTV footage|UK GDPR|always requires','ICO|no prescribed minimum|maximum period|CCTV|UK GDPR|DPA 2018|Retention|purpose']
 ],
 doors:[
  ['leaf moved|output operated','two observations|output|movement'],
  ['FD12|fully closed position','leaf|stopped short|observed failure|end state'],
  ['later retest|defect|fixed','door short|closed position|No later result|evidence'],
  ['second witnessed test|repair|FD12|fully closed position','both results|retest|new outcome|first visit'],
  ['main reference|electrical arrangements|door release|fire','Part 4|BS 7273|electrical release|unlock|opening arrangements'],
  ['cause-and-effect schedule|held-open fire door|release and close|panel|output operated|door stays open|record','result|scheduled response|intermediate indication'],
  ['starting reference|electronic access control|component requirements','Part 11-1|access control requirements|Part 11-2|applications guide']
 ],
 suppression:[
  ['sprinkler contractor|all maintenance','Witnessing this event|maintenance|whole system|separate record'],
  ['panel|expected East indication','panel log|interface signal|exactly what appeared'],
  ['suppression maintenance record|supplied','case|record|not been supplied'],
  ['service record|maintenance|west section|outstanding','outstanding section|all maintenance|East indication'],
  ['domestic sprinkler system|residential code','BS 9251|domestic|residential sprinkler|scope|specification'],
  ['portable extinguisher|selection|position|servicing|Which part','Part 8|selection|positioning|Part 3|commissioning|maintenance'],
  ['sprinkler interface test|panel indication|entire sprinkler maintenance|complete','interface check|part of the test|inspection|test work|separate scope']
 ],
 handover:[
  ['held-open door|closing action','door|failing to close|definite result'],
  ['receiving centre|second signal','Nobody tested|second signal|outcome open|first one'],
  ['call point|intended zone','indication|plan discrepancy|One observation|the other'],
  ['follow-up test|receiving centre receipt|second signal','result|second signal|plan|door|separate attention'],
  ['ground floor|two alarm zones|handed-over plan|only one','healthy display|correct zone plan|mismatch|fire alarm reference|system records'],
  ['alarm test|failed door action|cannot verify|ARC receipt|handover','operator|did and did not work|local event|physical door response|remote receipt'],
  ['certify|December 2026 draft|BS 9996|final|right response','draft|public consultation|may change|published standard']
 ],
 certification:[
  ['quote|website|same legal entity','different organisations|similar trading name|resolve'],
  ['quote|design|installation','Both activities|quote|separate|provider'],
  ['bidder|registered|both activities','Nothing here|current register entry|either activity'],
  ['bidder|current registration|installation only|organisation|quote|entry','organisation|one doubt|entry|excludes|design work'],
  ['SSAIB intruder certificate|SP203-1|fire alarm scope|check','certification body|several schemes|certificate|relevant scheme|activity'],
  ['verified|specified door action|commissioning','Provider scope|project evidence|separate questions']
 ],
 modules:[
  ['contractor|maintenance entry|register','entry|exact scope|contractor'],
  ['organisation|commission|new wing','offer|extend|no verified|commissioning arrangement'],
  ['entry shown|design module','entry shown|maintenance only|contradicts|description'],
  ['client|signed commissioning appointment|relevant scope|appointed organisation','commissioning appointment|design|installation responsibilities'],
  ['organisation|Installation only|activity|not automatically included','Installation|Commissioning/Handover|separate module scopes'],
  ['electrical installation|subcontracting exception|next step','exception|specific activity|conditions|module|subcontract']
 ],
 evidence:[
  ['door|responded correctly|alarm','panel input|arrived|Nobody checked|linked action'],
  ['drawing|agrees|existing records','discrepancy|first sentence|handover'],
  ['panel|alarm input','observation|one result|panel|Remote receipt|separate question'],
  ['witnessed follow-up|door failed|specified action','physical result|earlier uncertainty|panel indication|separate observation'],
  ['nomination|attendance certificate|no regulated level|module-specific syllabus','Course attendance|evidence|regulated qualification|different'],
  ['2025 call-point recommendation|automatically require|blanket retrofit|existing installation','BAFE|rejects|automatic retrospective application|site-specific action']
 ],
 'job-certificates':[
  ['Three providers|project','different parties|design|installation|commissioning'],
  ['installer alone|all three activities','case|three providers'],
  ['certification body|agreed|proposed paperwork','suggestion|project|no decision|certification body'],
  ['certification body|exact proposal|rejected|in writing','decision|proposed paperwork|opposite|draft entry'],
  ['evidence|whole-system|Certificate of Compliance','Organisation scope|uniquely identified|scheme certificate|particular job'],
  ['scheme certificate|modification','Scheme documentation|route|modifications|other job types']
 ],
 boundaries:[
  ['enquiry|only|communal alarm','brief|emergency lighting|evacuation alert|risk assessment'],
  ['bidder|suitable scope|emergency lighting work','only evidence|alarm maintenance|lighting'],
  ['bidder|SP203-1 Maintenance','specific activity|other services|own evidence'],
  ['current schedule|same bidder|confirms scope|emergency lighting activity','support|activity|evidence|other services'],
  ['scheme|emergency lighting|commissioning','Emergency lighting|distinct scheme|commissioning module|scheme name'],
  ['servicing|portable extinguishers|right check','SP101|portable extinguisher scheme|fire alarm|fire risk assessment']
 ],
 scope:[
  ['scoped provider|allocated|cameras','quote|camera work|no matching|provider schedule'],
  ['schedule|intruder work','discipline|schedule shown'],
  ['schedule|access control|intruder','schedule|intruder only|extra discipline|quote'],
  ['named provider|camera work|current schedule|camera activity','allocation|scope|match|Access control|separate question'],
  ['schedule|intruder only|missing|CCTV','intruder listing|CCTV scope|relevant activity|organisation'],
  ['Several jobs|missing|commissioning record|prevent recurrence','affected evidence|process|fault|test results']
 ],
 'ssaib-intruder':[
  ['client notification|local event|available','two records|engineer|actually seen'],
  ['ARC record|available|comparison','case|record|missing'],
  ['monitoring service|handled|event','message|client|monitoring service|received or did'],
  ['investigation|notification|only reached the app|monitoring service|received nothing','direct evidence|remote handling|local|app observations'],
  ['agreed detector|removed|design|verbal request|conformity','Changes|reconciled|approved scope|agreed decision'],
  ['alarm|user app|no further evidence|claim','observation|what was seen|that point']
 ],
 'video-access':[
  ['door moved|design intended','observed light|output indication|physical movement|unknown'],
  ['client|only needs|clear midday picture','requirement|overnight recording|midday image|different question'],
  ['test record|output light','observation|retained|physical outcome|open'],
  ['specified door action|witnessed|recorded|designed','physical action|evidenced|overnight recording|own result'],
  ['brief|recorded footage|movement|dusk|evidence','evidence|defined task|conditions|hardware spec'],
  ['valid card|accepted|door|does not open|normal-access test|record','intermediate observation|actual failed outcome|separately']
 ],
 monitoring:[
  ['Current response status|confirmed|file','file|lacks|status confirmation|quote claims'],
  ['monitoring record|one alarm receipt','direct evidence|one received event|finding'],
  ['site|currently|quoted response arrangement','record|receipt only|current arrangements|checking|authorised provider'],
  ['authorised provider|quoted response arrangement|currently inactive','current status|does not change|alarm was received'],
  ['off-site operator|detector-activated video|response plan|scope|centre','RVRC scope|organisation|remote video activations'],
  ['statement|URN|defensible','Certification|monitoring|proof|current police response']
 ],
 'fire-crossovers':[
  ['contractor|fire alarm maintenance|scope','entry|SP203-1 Maintenance|activity'],
  ['provider|emergency lighting installation|suitably certified','quoted work|maintenance evidence|Nothing here|lighting scope'],
  ['quote|solely|routine alarm maintenance','quote|new design|lighting installation|activities|names'],
  ['provider|current certificate|emergency lighting installation|quote','new evidence|lighting activity|alarm design|open'],
  ['SSAIB|role|BAFE SP203-1','scheme owner|certification body|organisation'],
  ['SP203-1 Installation|commissioning|customer verify','Installation|Commissioning/Handover|distinct scopes']
 ]
};

// The final question may refer back to a drawing, e.g. the yellow loop or
// the daylight between the door leaf and the frame.
export const captions={
 basics:'Which edition|>extension drawing|specify',
 fire:'=Follow one loop|two zones|Which label|checking',
 evacuation:'Which two records|identify|locations',
 lighting:'Can a quick glance|>how long|<light stayed on',
 intruder:'Which end|journey|<panel log',
 video:'The depot|recording|>at night|ask to see',
 doors:'=Look at the gap|Which part|sequence|missing',
 suppression:'Which side|interface|>log',
 handover:'Start by comparing|two names|same spot',
 certification:'Which organisation|>quoting',
 modules:'Would you expect|>new work|listed separately',
 evidence:'How would someone|job sheet|what happened|>door',
 'job-certificates':'Who else|>this project',
 boundaries:'Look closely|contractor|offered to cover',
 scope:'Which part|quote|needs evidence',
 'ssaib-intruder':'Can you spot|>missing record',
 'video-access':'What did the client|>at night',
 monitoring:'Read the wording|actually confirmed',
 'fire-crossovers':'<Compare the scope|>work on the quote'
};
