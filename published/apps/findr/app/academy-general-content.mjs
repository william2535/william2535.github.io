import {networkCourse} from './academy-network-basics.mjs';
import {essentials} from './academy-general-essentials.mjs';
import {lifeCourses} from './academy-general-life.mjs';
import {securityCourses} from './academy-general-security.mjs';

const offices='https://www.gov.uk/government/publications/fire-safety-risk-assessment-offices-and-shops/fire-safety-risk-assessment-offices-and-shops-accessible';
const scotland='https://www.gov.scot/publications/practical-fire-safety-guidance-existing-non-residential-premises-2/pages/';
const sources={
 eml:[
  [offices,'GOV.UK · England','Offices and shops, sections 5 and 7.1. Escape lighting, testing and records.'],
  [scotland+'7/','Scottish Government · Chapter 7','Paragraphs 287–295. Escape route lighting and operating modes.']
 ],
 extinguishers:[
  [offices,'GOV.UK · England','Offices and shops, sections 3.1 and 7.1. Portable equipment, maintenance and records.'],
  [scotland+'9/','Scottish Government · Chapter 9','Paragraphs 352–355 and table 8. Ratings, classes and accessibility.']
 ],
 both:[scotland+'4/','Scottish Government · Chapter 4','Paragraphs 118–119. Examples of routine checks and maintenance.']
};

// The example choices describe observations. Each selection gets its own
// explanation, including partial answers that stop short of the evidence.
const courses={
 eml:{
  title:'Emergency lighting',site:'Riverside Books',
  scope:'Follow an escape route and read the lighting records. Use the drawings only. Leave real switches and supplies alone.',
  steps:[
   {
    tab:'Route',title:'Can you see the next step?',
    tutor:'Imagine leaving the bookshop after dark. You can see the final exit, but there’s a step on the way. Emergency escape lighting helps people find their way out if the ordinary lights fail.',
    picture:'route',views:['Usual lighting','Power cut'],
    captions:['The doorway and the edge of the step are easy to see. Compare the power cut picture.','The sign stays visible. The step disappears into shadow. We need to flag that change of level.'],
    ask:'The sign is still lit. What else needs attention in the power cut picture?',
    answers:[
     ['The exit sign only','Look down from the sign towards the floor. Someone following the route still needs to see the step.'],
     ['The step before the door','Yes. The sign gives the direction, but you can lose sight of the change in level. Flag the exact spot for review.'],
     ['The number of ceiling fittings','Counting fittings can’t tell us whether the step is visible. Follow the path a person would take.']
    ],correct:1,
    tip:'Trace the route past turns, stairs and changes of level, right through the final exit.'
   },
   {
    tab:'Modes',title:'Why is one lamp dark?',
    tutor:'Back upstairs, the shop has two different fittings. The maintained lamp in this example stays lit in normal use and during a power cut. The non-maintained lamp comes on when the ordinary lighting fails.',
    picture:'modes',views:['Usual lighting','Power cut'],
    captions:['Lamp A is lit. Lamp B is dark. Switch the drawing to Power cut to compare them.','Both lamps are lit. Only B has changed from dark to lit.'],
    ask:'Which lamp shows the non-maintained pattern?',
    answers:[
     ['Lamp B','Spot on. It was dark in normal use and lit in the power cut picture. You needed both views to tell.'],
     ['Lamp A','A was already lit and stayed lit. Compare B across the same two pictures.']
    ],correct:0,
    tip:'Check the expected mode before treating a dark lamp as faulty. A single photograph can mislead.'
   },
   {
    tab:'Log',title:'How long did it stay on?',
    tutor:'Now we’ve seen a lamp light up. A short function test checks that response. A duration test looks at how long the lamp stays on. Typical records include monthly function checks and an annual full-duration test.',
    picture:'duration',views:['Function record','Duration record'],
    captions:['EL14 lit during a brief check. The record gives no evidence beyond that check.','The record for EL14 says it stayed lit for the full three hours specified on this fictional site.'],
    ask:'The manager wants evidence for the whole three hours. Which sheet answers that?',
    answers:[
     ['The short function check','We know the lamp came on. We can’t tell from this entry how long it kept going.'],
     ['A photograph of the lit lamp','That catches a moment. The request is about the whole period, so look for a timed result.'],
     ['The duration record for EL14','Exactly. You have the right fitting, the expected duration and the recorded outcome. Other sites may specify a different duration.']
    ],correct:2,
    tip:'Check the fitting ID, the kind of test and the recorded result. Use the site’s specified duration.'
   },
   {
    tab:'Handover',title:'Give the duty manager an update',
    tutor:'A different fitting, EL15, is above the rear step. The visit sheet says it lit during a short check. The step was hard to see on the practice recording. There’s no duration result for EL15.',
    picture:'emlNote',views:['Visit sheet','File on hand'],
    captions:['EL15 at the rear step lit in a short check. The step edge was difficult to see.','This three-hour record belongs to EL14 upstairs. Compare the last digit of the reference.'],
    ask:'Which note would you hand over now?',
    answers:[
     ['EL15 ran for three hours','The duration record is for EL14. A similar reference can easily put a result against the wrong fitting.'],
     ['EL15 lit in a short check. Flag the dark step and missing duration evidence.','You kept the short check, the visibility concern and the missing record separate. Report the concern promptly to the person managing the site.'],
     ['EL15 needs a new battery','We haven’t established a cause. Describe what was hard to see and which evidence is missing.']
    ],correct:1,
    tip:'A useful note names the fitting and location, describes the concern and makes clear what still needs checking.'
   }
  ]
 },
 extinguishers:{
  title:'Portable fire extinguishers',site:'Hawthorn Stationers',
  scope:'Read labels, spot access problems and check site notes. This exercise covers observation only. Follow the site emergency plan in a fire.',
  steps:[
   {
    tab:'Label',title:'What does 13A mean?',
    tutor:'The shop has a red extinguisher by the paper store. You can see 6 litres and 13A on its label. The letter A refers to solid materials such as paper and wood. The number before it describes the size of test fire the rating covers.',
    picture:'rating',views:['Read the label','Look closer'],
    captions:['The extinguisher has a site tag, a contents marking and a fire rating. Each serves a different purpose.','13A is a fire rating. The separate 6 L describes the amount of agent inside.'],
    ask:'Which entry belongs in the fire rating box?',
    answers:[
     ['6 litres','That’s the stated contents. Look for the number paired with the fire class letter.'],
     ['EX08','That’s the shop’s asset tag. It helps us find this cylinder again, but gives no fire rating.'],
     ['13A','Yes. Keep the number and letter together. The rating alone cannot tell you whether the overall provision suits this shop.']
    ],correct:2,
    tip:'Read the printed rating separately from the contents and site ID. A red body alone tells you very little.'
   },
   {
    tab:'Access',title:'What changed after delivery?',
    tutor:'We’ve identified EX08. It’s still on its stand, and you can see the sign beside it. Now look at the space in front. An extinguisher needs to be easy to reach.',
    picture:'boxes',views:['Before delivery','After delivery'],
    captions:['The space in front of EX08 is clear in the first picture. Compare it with the delivery picture.','Two cartons now block access to the stand. You can still see the top of the extinguisher.'],
    ask:'What would you raise with the shop manager after the delivery?',
    answers:[
     ['EX08 is present but cartons block access','Exactly. You can identify the unit and describe the obstruction. Raise it promptly so the site can address it.'],
     ['EX08 has gone missing','Look above the cartons. The extinguisher is still there. The problem is getting to it.'],
     ['Access is fine because the sign is visible','The sign helps you find the equipment. It doesn’t remove the obstruction in front of it.']
    ],correct:0,
    tip:'Look at the approach as well as the equipment. A visible sign and a clear approach are separate observations.'
   },
   {
    tab:'Records',title:'Which visit was a service?',
    tutor:'The shop keeps two kinds of records. A routine visual check picks up obvious problems. A competent person carries out maintenance. A common schedule is a monthly visual check and annual maintenance. Local arrangements can vary.',
    picture:'service',views:['Visual check','Service record'],
    captions:['The May entry records a visual check of EX08 at the paper store. Access was clear that day.','The April entry identifies EX08 and records annual maintenance by the service technician.'],
    ask:'Which entry supports a statement about the last recorded maintenance visit?',
    answers:[
     ['May, because it’s the newer entry','The date is later, but the entry only describes a visual check. Read what the visit actually covered.'],
     ['April, because it records maintenance on EX08','That’s the right evidence for this unit. Keep the later observation separately so the manager has both records.']
    ],correct:1,
    tip:'A recent visual check and a maintenance record can sit side by side. Match the asset, date and work described.'
   },
   {
    tab:'Handover',title:'Take over at the stockroom',
    tutor:'One more job before we leave. At the stockroom, EX09 is behind a delivery trolley. The only service sheet you’ve been given belongs to EX08 in the paper store.',
    picture:'extNote',views:['Stockroom','Service file'],
    captions:['The trolley is in front of EX09. Its location and the obstruction both matter.','The available sheet says EX08, paper store. We still need the record for the stockroom unit.'],
    ask:'Which handover would help the manager act?',
    answers:[
     ['Report the trolley at EX09 and ask for its own service record.','That identifies the immediate access concern and the missing evidence. A missing sheet here doesn’t establish that a service never happened.'],
     ['Record EX09 as serviced using the April sheet.','That sheet belongs to EX08. The short distance between rooms can’t make the records interchangeable.'],
     ['Report that EX09 has never been serviced.','We only know its record hasn’t been supplied. We also need to tell the manager about the trolley.']
    ],correct:0,
    tip:'Report access concerns promptly. Give the location and asset ID, then identify any record that still needs checking.'
   }
  ]
 }
};


for(const [topic,details] of Object.entries(essentials)){
 const c=courses[topic];
 c.refs=[...details.refs,...sources[topic],sources.both];
 c.exam=details.exam;
 c.steps=c.steps.map((step,i)=>({...step,...details.lessons[i]}));
}
export const generalCourses={...courses,...lifeCourses,...securityCourses,network:networkCourse};
export const checked='27 December 2026';
export const revisionTopic={eml:'lighting',fire:'fire',cctv:'video',network:'video',intruder:'intruder',access:'doors',extinguishers:'suppression'};
export const speakable=text=>text.replace(/\b(EL|EX)(\d)(\d)\b/g,(_,prefix,a,b)=>prefix.split('').join(' ')+' '+a+' '+b)
 .replace(/\b13A\b/g,'thirteen A').replace(/\b6 L\b/g,'six litres').replaceAll(' · ','. ');
export function introduction(step){
 return [step.title,step.tutor,step.captions[0],step.ask,...step.answers.map(([option],i)=>'Option '+(i+1)+'. '+option.replace(/([^.!?])$/,'$1.'))].join(' ');
}

export function standardReading(step){
 return [step.reference+'.',step.takeaway,step.memory].filter(Boolean).join(' ');
}
export const endReading=[
 'Have another look at the decisions you missed. Read the feedback and try a fresh check when you’re ready.',
 'Five out of five. You’ve earned your FINDR certificate of completion. You can save a copy with your name on it.'
];
export function examReading(q,order){
 return [q.ask,...order.map((n,i)=>'Option '+(i+1)+'. '+q.choices[n].replace(/([^.!?])$/,'$1.'))].join(' ');
}
export const orders=[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[1,0,2],[0,2,1]];
