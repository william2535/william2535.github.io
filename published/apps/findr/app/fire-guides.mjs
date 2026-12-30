// Original observation prompts. No intervals, pass thresholds or equipment commands.
// Editions and document scope are recorded in the release notes.
export const fields = {
 alarm:{
  name:'Fire alarms',course:'fire',revision:'fire',lesson:'Trace a zone mismatch',
  summary:'Identify a device or panel. Find the exact manual and any matching simulator.',
  reference:'BS 5839-1:2025 · Non-domestic systems',
  guide:[
   ['Panel or repeater?', 'Compare the cabinet label with the system records. Note the full model, variant and firmware where shown. A matching fascia alone cannot establish which instructions apply.'],
   ['Trace one point', 'Match the site reference, floor and room to the point description. Record an address and loop only where the system uses them. A zone can contain several devices.'],
   ['Keep evidence distinct', 'Record the displayed state, timestamp and the source of the entry. A historic event alone cannot tell you what is active now. Report any conflict between the plan and the observed location.']
  ],
  exercise:{
   site:'Bridge Mill · First floor',asset:'FA-24 · Optical detector',
   name:'Same zone, different rooms',
   scenario:'The plan shows FA-24 in the print room. The point list puts it in the store. Both entries say zone 3.',
   decisions:[
    ['Which note preserves the discrepancy?',['FA-24 is definitely in the store.','FA-24 has two room descriptions in zone 3.','The two devices must share an address.'],1,'Record both sources. A shared zone does not resolve a room mismatch.'],
    ['The event log also lists FA-24 yesterday. What does this prove?',['An entry exists for that time.','A fault is still active.','The current point description is correct.'],0,'A historic record gives you a time to investigate. It cannot confirm current status or location.'],
    ['What belongs in the handover?',['Replace the plan with the point list.','Mark both rooms as tested.','Flag the mismatch for a competent person to verify.'],2,'Keep the conflicting records and arrange authorised verification before changing the asset record.']
   ]
  }
 },
 eml:{
  name:'Emergency lighting',course:'eml',revision:'lighting',lesson:'Spot a dark step',
  summary:'Identify the fitting. Separate a functional observation from evidence of duration.',
  reference:'BS 5266-1:2025 · BS EN 50172:2024',
  guide:[
   ['Read the fitting label','Match the model to the installed arrangement. A maintained lamp may operate under normal supply. A non-maintained emergency lamp operates on loss of normal lighting supply. A lit status indicator is separate from the light output.'],
   ['Exit signs and routes','Check the sign face, viewing direction and visibility against the actual route and approved plan. Record damage or obstructions. A visible sign alone does not establish sufficient lighting on the route.'],
   ['Switches and central supply','Match the test group or circuit in the logbook. Identify whether the fitting has a local battery or relies on a central source. Keep a control or switch record separate from each luminaire result.'],
   ['Read the service record','Look for the exact fitting, test type, date and observed result. A functional check shows operation during that check. For duration evidence compare the recorded elapsed time with the applicable rating and test plan. Leave missing evidence open.'],
   ['After an authorised test','Confirm the restoration and indicator observations against that model’s instructions. A charging indication alone does not prove full recovery. Refer any loss of emergency cover to the responsible person immediately.']
  ],
  sources:[
   ['ESP · EMLED3WMHBULK','LED bulkhead · operating modes, indicator and test record','https://www.espuk.com/_data/Manuals/Emergency%20Lighting/EMLED3WMHBULK.pdf'],
   ['ESP · D520','Duceri self-test surface exit box · monitoring and test record','https://www.espuk.com/_data/Manuals/Emergency%20Lighting/D520%20Manual.pdf'],
   ['Eaton · EasiCheck 1.5 Slave','Central battery testing · planning guide, section 1.0','https://www.eaton.com/content/dam/eaton/products/safety-security-emergency-communications/emergency-lighting/central-battery-systems/systems/easicheck/en/eaton-ceag-el-cps-easicheck-planning-guide-en.pdf#page=4']
  ],
  exercise:{
   site:'Lark House · Rear stair',asset:'EML-14 · Exit box',
   name:'A gap in the logbook',
   scenario:'The box lit during a short functional check. The log shows a duration result for EML-41. The tag above this door reads EML-14.',
   decisions:[
    ['Which result can you attribute to EML-14?',['Both entries, because it is one staircase.','Only the observed functional check.','The duration result for EML-41.'],1,'Match the asset reference before using a result. The duration record belongs to a different fitting.'],
    ['The charge light is now on. What can you record?',['The observed indicator state.','Full battery capacity.','A completed duration test.'],0,'An indicator can show a charging state. It cannot establish how long the lamp operated.'],
    ['What should the handover say?',['Copy the last recorded duration.','Assume battery failure.','Duration evidence missing for EML-14. Arrange verification.'],2,'Name the fitting and the evidence gap. A competent person can check the correct records, cover and test plan.']
   ]
  }
 },
 ext:{
  name:'Extinguishers',course:'extinguishers',revision:'suppression',lesson:'Inspect a fire point',
  summary:'Read the cylinder label. Recognise access, condition and service record issues.',
  reference:'BS 5306-3:2017 · BS 5306-8:2023',
  guide:[
   ['Read the cylinder','Read the medium and stated charge, such as water in litres or CO₂ in kilograms. Check the model and serial number. A fire rating describes performance. Neither the rating nor the label colour identifies a unique cylinder.'],
   ['Check the fire point','Compare the designated position with the plan. Check visibility, access and the stand, cabinet or mounting. Record an empty station separately from the units expected there. Refer concerns about suitability or location to a competent person.'],
   ['Inspect what is visible','Look for damage, signs of discharge and missing tamper indicators. Note the gauge indication only where fitted and interpret it using the exact instructions. A normal gauge indication alone cannot establish serviceability.'],
   ['Follow the service history','Match the serial number on the cylinder to the service record. A replacement may keep the fire point reference. Keep the former cylinder’s history separate and request the correct commissioning or service evidence.'],
   ['Hand over concerns','Record what you saw, identify any loss of cover and alert the responsible person promptly. A visual check cannot substitute for competent servicing. Never discharge, open or dismantle equipment for this exercise.']
  ],
  sources:[
   ['Britannia · P50','How to maintain the P50 · manufacturer-specific visual checks','https://www.britannia-fire.co.uk/wp-content/uploads/2025/05/How-to-maintain-the-P50-.pdf'],
   ['LIFECO · Portable range','Model tables for powder, foam, water and CO₂. Older standards references. Use for identification only.','https://www.lifeco-uk.com/wp-content/uploads/2024/01/Fire-Extinguisher-Operation-Maintenance-Manual.pdf']
  ],
  exercise:{
   site:'Kite Works · Dispatch',asset:'EXT-08 · Water',
   name:'A different cylinder',
   scenario:'The fire point still says EXT-08. The cylinder now reads W702. The last service entry names W207. A pallet blocks access.',
   decisions:[
    ['What needs reporting now?',['Only the service date.','Nothing until the next visit.','The blocked access and identity mismatch.'],2,'Alert the responsible person promptly. The access problem and the serial mismatch need separate follow-up.'],
    ['The gauge looks normal. Can you mark the service complete?',['No. Record the indication if applicable.','Yes, that proves the cylinder is usable.','Yes, the station number matches.'],0,'A gauge indication is one observation. It cannot establish service history or confirm all checks.'],
    ['Which record should you request?',['The old W207 service entry again.','The commissioning or service record for W702.','Any record for the same capacity.'],1,'Keep W207’s history intact. Verify the installed unit with its own evidence and a competent person.']
   ]
  }
 }
};
