// Match the four illustrated visits in academy-general.mjs by lesson index.
// Keep the original spoken passages intact for existing offline recordings.
const bsi='https://knowledge.bsigroup.com/products/';
const records=['https://www.ddfire.gov.uk/maintenance-and-recording','County Durham and Darlington Fire and Rescue Service','Examples of routine checks and records of findings and action taken.'];

export const essentials={
 eml:{
  refs:[
   [bsi+'emergency-lighting-emergency-lighting-of-premises-code-of-practice','BS 5266-1:2025','UK code of practice for emergency lighting in premises.'],
   [bsi+'lighting-applications-emergency-lighting-for-buildings','BS EN 1838:2024','Lighting performance, including the width of an escape route and how light levels are measured.'],
   [bsi+'emergency-escape-lighting-systems-1','BS EN 50172:2024','Emergency escape lighting installation, verification, testing and records.'],
   ['https://knowledge.bsigroup.com/articles/lighting-the-way-forward-what-you-need-to-know-about-bs-5266-1-2025','BSI guide to BS 5266-1:2025','How escape lighting, local area lighting and standby lighting serve different purposes.'],
   records
  ],
  lessons:[
   {
    reference:'BS EN 1838:2024',
    takeaway:'The 2024 edition looks across the required width of the escape route. A reading down the centre alone can miss a dark patch beside a turn or a step. Flag the spot for a competent person to check the light levels.',
    memory:'Follow the floor all the way out.'
   },
   {
    reference:'BS 5266-1:2025',
    takeaway:'The 2025 UK code also covers local area lighting for people who can safely stay in a particular area, and standby lighting for normal work to continue. Either could look like escape lighting in a photo. Check the design brief for the purpose.',
    memory:'When does it light? What job does it do?'
   },
   {
    reference:'BS EN 50172:2024',
    takeaway:'Read the monthly function entry and the annual duration entry against the site schedule. After a full discharge, batteries need time to recharge. The site team needs full emergency cover restored or suitable alternative arrangements before people return.',
    memory:'Did it start? Did it last? Is it ready again?'
   },
   {
    reference:'BS EN 50172:2024',
    takeaway:'Record the fitting, location, date, type of test and actual result. Report any dark patch promptly, record who is following it up and add the outcome when checked. A duration pass tells you how long a fitting ran. The light level at the step is a separate question.',
    memory:'Match the fitting. Name the gap. Follow it up.'
   }
  ],
  exam:[
   {
    ask:'A refit adds shelving beside a turn on the escape route. The file only has centre-line readings. What would you ask for under the 2024 lighting guidance?',
    choices:['A reading directly below the nearest lamp','A check across the required width at the turn','A photo of the sign from the far end'],
    correct:1,step:0,
    why:'Shelving can cast a shadow into the route. BS EN 1838:2024 brings the required width into the check. One bright spot cannot describe the whole turn.'
   },
   {
    ask:'A print room has lighting designed to keep normal printing work going during a power cut. Which purpose in the 2025 UK code fits that brief?',
    choices:['Standby lighting','Escape route lighting','Local area lighting for people waiting safely'],
    correct:0,step:1,
    why:'Continuing normal work is the clue for standby lighting. Check the arrangements for escape separately.'
   },
   {
    ask:'A fitting has a three-hour rating. Its record shows twelve monthly function checks, each lasting one minute. What does that establish?',
    choices:['The three-hour rating has been verified on site','The battery needs replacing after twelve checks','The fitting responded during the recorded checks'],
    correct:2,step:2,
    why:'Each entry shows a brief response. Adding those minutes together cannot demonstrate one continuous run for the specified duration.'
   },
   {
    ask:'A full discharge test ends just before the shop opens. The mains lights are back. What does the duty manager still need to confirm before admitting people?',
    choices:['That emergency cover is restored or suitable alternatives are in place','That the normal lighting has stayed on for at least five minutes','That every emergency lamp lit at the start of the test'],
    correct:0,step:2,
    why:'The normal supply can return while the emergency batteries are still charging. The site team needs to account for protection during that period.'
   },
   {
    ask:'The correct three-hour result for the rear fitting has arrived. The step still disappears in the emergency view. What remains open?',
    choices:['The run time, because every dark step means early discharge','The step lighting, with the location and follow-up recorded','Nothing, because the correct duration entry has been found'],
    correct:1,step:3,
    why:'The timed result resolves the records question. The visible hazard still needs prompt attention and a recorded outcome.'
   }
  ]
 },
 extinguishers:{
  refs:[
   [bsi+'fire-extinguishing-installations-and-equipment-on-premises-selection-and-positioning-of-portable-fire-extinguishers-code-of-practice-1','BS 5306-8:2023','Selecting portable extinguishers for the hazards and deciding where to position them.'],
   [bsi+'fire-extinguishing-installations-and-equipment-on-premises-commissioning-and-maintenance-of-portable-fire-extinguishers-code-of-practice-1','BS 5306-3:2017','Commissioning and maintenance. BSI lists this edition as current and under review.'],
   [bsi+'portable-fire-extinguishers-characteristics-performance-requirements-and-test-methods','BS EN 3-7:2004+A1:2007','Product performance and test methods. BSI lists this edition as current and under review.'],
   ['https://www.bafe.org.uk/bafe-fire-safety-guidance/faqs/how-often-should-i-be-servicing-my-fire-extinguishers','BAFE guide to BS 5306-3','Visual inspections and the service intervals for different types of extinguisher.'],
   records
  ],
  lessons:[
   {
    reference:'BS 5306-8:2023',
    takeaway:'Start with what could burn. Paper is a Class A risk, a flammable liquid such as petrol is Class B, and cooking oil in a deep-fat fryer is Class F. A change of use, such as adding a café, calls for a fresh look at the hazards and ratings.',
    memory:'Name the fuel, then read the rating.'
   },
   {
    reference:'BS 5306-8:2023',
    takeaway:'For general Class A risks, look along escape routes near exits. Trace the actual approach around displays and check that staff can reach and lift the unit from its stand or bracket. Raise any obstruction promptly with the site manager.',
    memory:'Can you spot it, reach it and lift it?'
   },
   {
    reference:'BS 5306-3:2017',
    takeaway:'Plan visual checks at least monthly, more often if needed. The usual schedule for a conventional water extinguisher includes an annual basic service and a five-year extended service. A carbon dioxide unit typically has a ten-year overhaul alongside annual servicing. Check the exact type and manufacturer’s instructions.',
    memory:'Read the type before you count the years.'
   },
   {
    reference:'BS 5306-3:2017',
    takeaway:'A new unit at the same fire point has its own history. Ask for the replacement’s identity and evidence that a competent person commissioned it on site. Record who will deal with any obstruction and when clear access was confirmed.',
    memory:'The stand can stay. The cylinder can change.'
   }
  ],
  exam:[
   {
    ask:'A stationer adds a deep-fat fryer to its café. The existing paperwork lists only 13A ratings for the shop. Which risk needs specific review?',
    choices:['Class B because the oil is a liquid','Class A because the café is in the shop','Class F because the oil is used in a fryer'],
    correct:2,step:0,
    why:'Cooking oils and fats in cooking appliances are a Class F hazard. Ask a competent person to review the new provision against the risk assessment.'
   },
   {
    ask:'Two cylinders both show six litres. One has a 13A marking and the other 21A. What do those markings tell you?',
    choices:['They have different rated performance on Class A test fires','They need servicing after different numbers of months','They protect fixed floor areas of 13 and 21 square metres'],
    correct:0,step:0,
    why:'The number in a Class A rating refers to test fire size. Equal volumes can have different ratings. Selecting protection for a room also depends on its hazards and layout.'
   },
   {
    ask:'A new counter leaves the fire point visible, but staff now have to go through a locked gate to reach it. Which issue should the manager review first?',
    choices:['Whether a second sign would make the unit easier to spot','Whether the location still allows ready access','Whether the new counter changes the room’s floor area'],
    correct:1,step:1,
    why:'Walk the actual route to the equipment. A barrier changes access even when the fire point stays in sight.'
   },
   {
    ask:'A conventional water unit and a carbon dioxide unit both have annual service entries. Which longer-term work would you look for in their usual schedules?',
    choices:['Five-year extended services for both types','Ten-year overhauls for both types','Water extended service at five years and carbon dioxide overhaul at ten'],
    correct:2,step:2,
    why:'The type determines the additional work. Compare the history and manufacturer’s instructions with the relevant maintenance schedule.'
   },
   {
    ask:'The stockroom stand is clear again. A replacement cylinder arrived yesterday, but the service sheet shows the old serial number. Which evidence do you request?',
    choices:['The previous cylinder’s last annual service sheet','The new cylinder’s on-site commissioning record','A delivery note for the same size of extinguisher'],
    correct:1,step:3,
    why:'The service history follows the cylinder. A delivery note records arrival. The commissioning record should identify the replacement checked on site.'
   }
  ]
 }
};
